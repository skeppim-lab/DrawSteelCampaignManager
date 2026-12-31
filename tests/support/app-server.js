/** Starts the real server on a free loopback port for one test file. */
import { fileURLToPath } from 'node:url'
import { createServer } from '../../apps/server/server.js'

export const projectRoot = fileURLToPath(new URL('../..', import.meta.url))
export const distDir = fileURLToPath(new URL('../../dist', import.meta.url))

export async function startServer(root = distDir) {
  const server = createServer({ root, version: 'test' })
  await new Promise((resolve, reject) => server.on('error', reject).listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  return { port, url: `http://127.0.0.1:${port}`, close: () => new Promise(resolve => { server.close(resolve); server.closeAllConnections() }) }
}
