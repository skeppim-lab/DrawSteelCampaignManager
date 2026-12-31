/** Windows launcher together with the real server process. */
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import { describe, it } from 'node:test'
import { promisify } from 'node:util'
import { projectRoot } from '../support/app-server.js'

const run = promisify(execFile)
const launch = (...args) => run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(projectRoot, 'INICIAR_LOCAL.ps1'), '-NodePath', process.execPath, '-NoBrowser', ...args])
const freePort = () => new Promise(resolve => {
  const probe = net.createServer().listen(0, '127.0.0.1', () => { const { port } = probe.address(); probe.close(() => resolve(port)) })
})
const health = port => fetch(`http://127.0.0.1:${port}/health`).then(response => response.json())

describe('FR-LCH launcher', { skip: process.platform !== 'win32' && 'Windows only' }, () => {
  it('starts once, reuses the running server and stops it', async context => {
    const port = await freePort()
    context.after(() => launch('-Port', port, '-Stop'))
    assert.match((await launch('-Port', port)).stdout, new RegExp(`127\\.0\\.0\\.1:${port}`))
    const first = await health(port)
    await launch('-Port', port)
    assert.equal((await health(port)).pid, first.pid)
    assert.match((await launch('-Port', port, '-Stop')).stdout, /was stopped/)
    await assert.rejects(health(port))
  })
  it('explains that the port is taken instead of moving to another one', async context => {
    const other = http.createServer((_, response) => response.end('{}')).listen(0, '127.0.0.1')
    context.after(() => other.close())
    await new Promise(resolve => other.once('listening', resolve))
    await assert.rejects(launch('-Port', other.address().port), error => /used by another/.test(error.stderr.replace(/\s+/g, ' ')))
  })
})
