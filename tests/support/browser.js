/**
 * Drives an installed Edge or Chrome through the DevTools protocol, without extra packages.
 * Input events are real mouse and keyboard events, not synthetic DOM events.
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const CANDIDATES = [
  process.env.DRAWSTEEL_BROWSER_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
]
const WAIT_LIMIT = 10_000
const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds))

export async function launchBrowser() {
  const executable = CANDIDATES.find(candidate => candidate && existsSync(candidate))
  if (!executable) throw new Error('Edge or Chrome is required. Set DRAWSTEEL_BROWSER_PATH.')
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'drawsteel-test-'))
  const child = spawn(executable, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-background-networking', '--disable-sync', '--window-size=1360,900', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] })
  const endpoint = await new Promise((resolve, reject) => {
    let output = ''
    child.stderr.on('data', chunk => {
      output += chunk
      const match = /DevTools listening on (ws:\/\/\S+)/.exec(output)
      if (match) resolve(match[1])
    })
    child.on('exit', code => reject(new Error(`The browser exited with code ${code}: ${output}`)))
  })
  const socket = new WebSocket(endpoint)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })

  let lastId = 0
  const pending = new Map()
  const sessions = new Map()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) {
      const { resolve, reject } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) reject(new Error(message.error.message))
      else resolve(message.result)
    } else sessions.get(message.sessionId)?.(message)
  }
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    pending.set(++lastId, { resolve, reject })
    socket.send(JSON.stringify({ id: lastId, method, params, sessionId }))
  })

  /** `sibling`: another page whose storage the new one shares, like two windows of the same browser. */
  async function openPage(downloadDir, sibling) {
    const { browserContextId } = sibling ?? await send('Target.createBrowserContext')
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId })
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
    const call = (method, params) => send(method, params, sessionId)
    /** Everything a test may want to assert about the page's behaviour. */
    const log = { requests: [], errors: [] }
    sessions.set(sessionId, ({ method, params }) => {
      if (method === 'Network.requestWillBeSent') log.requests.push(params.request.url)
      if (method === 'Runtime.exceptionThrown') log.errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text)
      if (method === 'Runtime.consoleAPICalled' && params.type === 'error') log.errors.push(params.args.map(arg => arg.value ?? arg.description).join(' '))
      if (method === 'Log.entryAdded' && params.entry.level === 'error') log.errors.push(params.entry.text)
    })
    await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable', 'Log.enable'].map(method => call(method)))
    if (downloadDir) await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, browserContextId })

    const page = {
      log, call, browserContextId,
      async evaluate(expression) {
        const { result, exceptionDetails } = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
        return result.value
      },
      /** Waits until the expression is truthy and returns its value. */
      async waitFor(expression) {
        const limit = Date.now() + WAIT_LIMIT
        for (;;) {
          const value = await page.evaluate(expression)
          if (value) return value
          if (Date.now() > limit) throw new Error(`Timed out waiting for: ${expression}\nPage errors: ${log.errors.join('\n')}`)
          await pause(25)
        }
      },
      async goto(url) {
        await call('Page.navigate', { url })
        await page.waitFor(`location.href.startsWith(${JSON.stringify(new URL(url).origin)}) && document.readyState === 'complete'`)
      },
      /** Finds a visible element by selector and, optionally, by its text. */
      async locate(selector, text) {
        const find = `[...document.querySelectorAll(${JSON.stringify(selector)})].find(item => item.checkVisibility() && (${text === undefined} || item.textContent.includes(${JSON.stringify(text ?? '')})))`
        return page.waitFor(`(() => { const item = ${find}; if (!item || item.disabled) return null; item.scrollIntoView({ block: 'center' }); const box = item.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 } })()`)
      },
      async press(point) {
        await call('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 })
        await pause(20)
        await call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 })
        await pause(20)
      },
      click: async (selector, text) => page.press(await page.locate(selector, text)),
      /** Replaces the content of a text or number field by typing, leaving the field focused. */
      async type(selector, value) {
        await page.click(selector)
        await page.evaluate('document.activeElement.select()')
        await call('Input.insertText', { text: String(value) })
      },
      choose: (selector, value) => page.evaluate(`(() => { const item = document.querySelector(${JSON.stringify(selector)}); item.value = ${JSON.stringify(value)}; item.dispatchEvent(new Event('change', { bubbles: true })) })()`),
      text: selector => page.waitFor(`document.querySelector(${JSON.stringify(selector)})?.textContent`),
      async upload(selector, file) {
        const { root } = await call('DOM.getDocument')
        const { nodeId } = await call('DOM.querySelector', { nodeId: root.nodeId, selector })
        await call('DOM.setFileInputFiles', { nodeId, files: [file] })
      },
      async screenshot(file) {
        const { data } = await call('Page.captureScreenshot', { format: 'png' })
        await fs.writeFile(file, Buffer.from(data, 'base64'))
      },
      resize: (width, height) => call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 }),
    }
    return page
  }

  return {
    openPage,
    async close() {
      const exited = new Promise(resolve => child.once('exit', resolve))
      child.removeAllListeners('exit').once('exit', () => {})
      await send('Browser.close').catch(() => child.kill())
      await Promise.race([new Promise(resolve => (child.exitCode === null ? child.once('exit', resolve) : resolve())), exited, pause(5000)])
      socket.close()
      await fs.rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
    },
  }
}
