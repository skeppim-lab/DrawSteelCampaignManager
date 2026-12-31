/** The HTTP server together with the build output. */
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import http from 'node:http'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { distDir, startServer } from '../support/app-server.js'

let server
before(async () => { server = await startServer() })
after(() => server?.close())

/** node:http sends the path exactly as given; fetch would normalise "..". */
const request = (pathname, { method = 'GET', host = `127.0.0.1:${server.port}`, port = server.port } = {}) => new Promise((resolve, reject) => {
  http.request({ host: '127.0.0.1', port, path: pathname, method, headers: { host } }, response => {
    let body = ''
    response.setEncoding('utf8').on('data', chunk => { body += chunk }).on('end', () => resolve({ status: response.statusCode, headers: response.headers, body }))
  }).on('error', reject).end()
})

describe('NFR-SEC server', () => {
  it('serves every section and the client-side routes', async () => {
    for (const [pathname, content] of [['/', 'id="app"'], ['/monsters', 'id="app"'], ['/monster/goblin-warrior', 'id="app"'], ['/apps/director/', 'director.css'], ['/apps/resources/', 'resources.css'], ['/apps/player/', 'player.css'], ['/data/bestiary.json', 'goblin-warrior']]) {
      const { status, body } = await request(pathname)
      assert.equal(status, 200, pathname)
      assert.ok(body.includes(content), pathname)
    }
  })
  it('keeps the addresses of earlier releases working', async () => {
    for (const [from, to] of [['/director-v1/', '/apps/director/'], ['/recursos.html', '/apps/resources/']]) {
      const { status, headers } = await request(from)
      assert.deepEqual([status, headers.location], [308, to])
    }
  })
  it('sends the security headers with every kind of answer', async () => {
    for (const [pathname, options] of [['/', {}], ['/missing.js', {}], ['/', { method: 'POST' }], ['/health', {}]]) {
      const { headers } = await request(pathname, options)
      assert.match(headers['content-security-policy'], /default-src 'none'.*script-src 'self';.*connect-src 'self'/)
      assert.doesNotMatch(headers['content-security-policy'], /https?:|script-src[^;]*unsafe/)
      assert.equal(headers['x-content-type-options'], 'nosniff')
      assert.equal(headers['referrer-policy'], 'no-referrer')
      assert.equal(headers['access-control-allow-origin'], undefined)
    }
  })
  it('refuses foreign host names (DNS rebinding) and unifies localhost', async () => {
    for (const host of ['evil.example', `evil.example:${server.port}`, `127.0.0.1.evil.example:${server.port}`, `192.168.1.5:${server.port}`]) {
      assert.equal((await request('/', { host })).status, 421, host)
    }
    const { status, headers } = await request('/monsters?a=1', { host: `localhost:${server.port}` })
    assert.deepEqual([status, headers.location], [308, `http://127.0.0.1:${server.port}/monsters?a=1`])
    assert.equal((await request('//evil.example/', { host: `localhost:${server.port}` })).status, 400)
  })
  it('only reads: other methods are refused', async () => {
    for (const method of ['POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']) assert.equal((await request('/', { method })).status, 405, method)
  })
  it('never serves anything outside the build output', async () => {
    const attempts = ['/../package.json', '/..%2fpackage.json', '/%2e%2e/package.json', '/..%5cpackage.json', '/apps/..%5c..%5cpackage.json', '/C:/Windows/win.ini', '/.git/config', '/apps/server/server.js',
      '/apps/monster-manual/package.json', '/knowledge/catalog.json', '/index.html::$DATA', '/index.html%00.js', '/package.json', '/README.md', `/${'a'.repeat(5000)}.js`]
    for (const pathname of attempts) assert.equal((await request(pathname)).status, 404, pathname)
    assert.equal((await request('/%E0%A4%A')).status, 400)
  })
  it('does not follow links that leave the folder', async context => {
    const temporary = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'drawsteel-root-')))
    context.after(() => fs.rm(temporary, { recursive: true }))
    await fs.mkdir(path.join(temporary, 'outside'))
    await fs.mkdir(path.join(temporary, 'root'))
    await fs.writeFile(path.join(temporary, 'outside', 'secret.html'), 'secret')
    await fs.writeFile(path.join(temporary, 'root', 'index.html'), 'fine')
    // A junction does not need administrator rights on Windows.
    await fs.symlink(path.join(temporary, 'outside'), path.join(temporary, 'root', 'link'), 'junction')
    const other = await startServer(path.join(temporary, 'root'))
    context.after(() => other.close())
    const get = pathname => request(pathname, { port: other.port, host: `127.0.0.1:${other.port}` })
    assert.equal((await get('/')).status, 200)
    assert.equal((await get('/link/secret.html')).status, 404)
  })
  it('listens on the loopback address only', async context => {
    const lan = Object.values(os.networkInterfaces()).flat().find(item => item.family === 'IPv4' && !item.internal)
    if (!lan) return context.skip('this computer has no network interface')
    await assert.rejects(new Promise((resolve, reject) => {
      const socket = net.connect({ host: lan.address, port: server.port, timeout: 2000 }, () => { socket.destroy(); resolve() })
      socket.on('error', reject).on('timeout', () => { socket.destroy(); reject(new Error('timeout')) })
    }))
  })
})

describe('build output', () => {
  it('contains only what the application needs', async () => {
    const files = (await fs.readdir(distDir, { recursive: true, withFileTypes: true })).filter(entry => entry.isFile())
    const extensions = new Set(files.map(entry => path.extname(entry.name)))
    assert.deepEqual([...extensions].sort(), ['.css', '.html', '.js', '.json', '.pdf', '.png', '.ttf', '.webp'].filter(extension => extension !== '.pdf' || extensions.has('.pdf')))
    assert.deepEqual(files.filter(entry => entry.name.endsWith('.json')).map(entry => entry.name), ['bestiary.json'])
  })
})
