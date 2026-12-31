import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { describe, it } from 'node:test'
import { projectRoot } from '../support/app-server.js'

/** Folders that .gitignore keeps out of the repository. */
const IGNORED = new Set(['.git', 'node_modules', 'dist', 'dist.new', '.tools', 'pdfs'])
const PRIVATE = {
  'path of a computer': /[a-z]:[\\/]+Users[\\/]+\w|\/(?:home|Users)\/\w/i,
  'email address': /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/i,
  'private key': /-----BEGIN [A-Z ]*PRIVATE KEY/,
  'access token': /\b(?:gh[pousr]_\w{30,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|AIza[\w-]{30,}|sk-[\w-]{20,}|xox[abprs]-[\w-]{10,})/,
  'password or key': /(?:password|passwd|secret|api_?key|access_?token)["']?\s*[:=]\s*["'][^"'\s]{6,}["']/i,
}
const find = text => Object.keys(PRIVATE).filter(name => PRIVATE[name].test(text))

async function* files(folder) {
  for (const entry of await fs.readdir(folder, { withFileTypes: true })) {
    if (IGNORED.has(entry.name)) continue
    const target = path.join(folder, entry.name)
    if (entry.isDirectory()) yield* files(target)
    else yield target
  }
}

describe('NFR-PUB files to publish', () => {
  it('recognises private data', () => {
    // Joined here so that this file does not contain what it looks for.
    const samples = [['C:', 'Users', 'someone'].join('\\'), ['someone', 'example.com'].join('@'), `-----BEGIN ${'RSA'} PRIVATE KEY`, `ghp_${'a'.repeat(36)}`, `password = "${'x'.repeat(8)}"`]
    assert.deepEqual(samples.map(find), Object.keys(PRIVATE).map(name => [name]))
  })
  it('contain no private data, PDFs or files of secrets', async () => {
    const problems = []
    for await (const file of files(projectRoot)) {
      const name = path.relative(projectRoot, file)
      if (/\.(?:pdf|pem|key|pfx|p12|sqlite\d?|db)$|(?:^|[\\/])\.env/i.test(name)) problems.push(`${name}: must not be published`)
      // The value is not printed: the log of the repository is public too.
      for (const kind of find(await fs.readFile(file, 'latin1'))) problems.push(`${name}: ${kind}`)
    }
    assert.deepEqual(problems, [])
  })
})
