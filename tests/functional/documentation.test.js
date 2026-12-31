import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { before, describe, it } from 'node:test'
import { projectRoot } from '../support/app-server.js'

const slug = heading => heading.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-')
const documents = new Map()
before(async () => {
  const names = [...await fs.readdir(projectRoot), ...(await fs.readdir(path.join(projectRoot, 'docs'), { recursive: true })).map(name => path.join('docs', name)),
    path.join('knowledge', 'README.md'), path.join('apps', 'monster-manual', 'README.md')]
  for (const name of names.filter(item => item.endsWith('.md'))) {
    const file = path.join(projectRoot, name)
    documents.set(file, await fs.readFile(file, 'utf8'))
  }
})

describe('documentation', () => {
  it('has no broken links between documents', () => {
    for (const [file, text] of documents) {
      for (const [, target] of text.matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
        const [name, anchor] = target.split('#')
        const destination = name ? path.resolve(path.dirname(file), name) : file
        assert.ok(existsSync(destination), `${path.relative(projectRoot, file)} → ${target}`)
        if (anchor) assert.ok([...documents.get(destination).matchAll(/^#+ (.+)$/gm)].some(([, heading]) => slug(heading) === anchor), `${path.relative(projectRoot, file)} → ${target}`)
      }
    }
  })
  it('defines every requirement that the tests quote, and tests every functional one', async () => {
    const defined = new Set([...documents.get(path.join(projectRoot, 'docs', 'requirements.md')).matchAll(/^\| ((?:FR|NFR)-[A-Z]+(?:-\d)?) \|/gm)].map(match => match[1]))
    const quoted = new Set()
    for (const folder of ['functional', 'integration']) {
      for (const name of await fs.readdir(path.join(projectRoot, 'tests', folder))) {
        const text = await fs.readFile(path.join(projectRoot, 'tests', folder, name), 'utf8')
        for (const [, title] of text.matchAll(/describe\('([^']+)'/g)) for (const [id] of title.matchAll(/N?FR-[A-Z]+(?:-\d)?/g)) quoted.add(id)
      }
    }
    const matches = (one, others) => [...others].some(other => one === other || one.startsWith(`${other}-`) || other.startsWith(`${one}-`))
    assert.deepEqual([...quoted].filter(id => !matches(id, defined)), [])
    assert.deepEqual([...defined].filter(id => id.startsWith('FR-') && !matches(id, quoted)), [])
  })
})
