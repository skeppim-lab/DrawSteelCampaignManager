/** Local HTTP server: read-only, loopback-only, serves the build output. */
import { createReadStream, realpathSync } from 'node:fs'
import fs from 'node:fs/promises'
import http from 'node:http'
import { isLoopbackHost, securityHeaders } from './security.js'
import { findRedirect, resolveFile } from './static-files.js'

export const APP_ID = 'drawsteel-director-table'
export const HEALTH_PATH = '/health'

export function createServer({ root, version }) {
  const realRoot = realpathSync(root)

  const send = (response, status, contentType, body, extra = {}) => {
    response.writeHead(status, { ...securityHeaders(contentType), 'Content-Type': contentType, ...extra })
    response.end(body)
  }
  const sendText = (response, status, body, extra) => send(response, status, 'text/plain; charset=utf-8', body, extra)

  async function handle(request, response) {
    if (!isLoopbackHost(request.headers.host, request.socket.localPort)) return sendText(response, 421, 'Unknown host')
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return sendText(response, 405, 'Method not allowed', { Allow: 'GET, HEAD' })
    }
    let pathname
    try { pathname = decodeURIComponent(request.url.split(/[?#]/, 1)[0]) }
    catch { return sendText(response, 400, 'Bad request') }

    // One canonical origin: browsers keep separate campaign data for each host name.
    if (request.headers.host.startsWith('localhost:')) {
      const target = new URL(request.url, `http://127.0.0.1:${request.socket.localPort}`)
      if (target.hostname !== '127.0.0.1') return sendText(response, 400, 'Bad request')
      return sendText(response, 308, 'Moved', { Location: target.href })
    }
    if (pathname === HEALTH_PATH) {
      return send(response, 200, 'application/json; charset=utf-8', JSON.stringify({ app: APP_ID, version, pid: process.pid }))
    }
    const redirect = findRedirect(pathname)
    if (redirect && redirect !== pathname) return sendText(response, 308, 'Moved', { Location: redirect })

    const found = await resolveFile(realRoot, pathname)
    if (!found) return sendText(response, 404, 'Not found')
    const { size } = await fs.stat(found.file)
    response.writeHead(200, { ...securityHeaders(found.contentType), 'Content-Type': found.contentType, 'Content-Length': size })
    if (request.method === 'HEAD') return response.end()
    createReadStream(found.file).on('error', error => response.destroy(error)).pipe(response)
  }

  return http.createServer((request, response) => {
    handle(request, response).catch(error => {
      console.error('Request failed:', error.message)
      if (response.headersSent) response.destroy()
      else sendText(response, 500, 'Internal error')
    })
  })
}
