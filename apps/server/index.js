/** Command line entry point: node apps/server/index.js [port] */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from './server.js'

/** The address is a constant on purpose: exposing the application to a network is not supported. */
const HOST = '127.0.0.1'
const DEFAULT_PORT = 4173

const root = fileURLToPath(new URL('../../dist', import.meta.url))
const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))
const port = Number(process.argv[2] ?? DEFAULT_PORT)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('The port must be a number from 1 to 65535.')
  process.exit(1)
}
if (!existsSync(root)) {
  console.error('dist/ is missing. Run "npm run setup" and "npm run build" first.')
  process.exit(1)
}

createServer({ root, version })
  .on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use.` : error.message)
    process.exitCode = 1
  })
  .listen(port, HOST, () => console.log(`Draw Steel Director Table ${version}: http://${HOST}:${port}/`))
