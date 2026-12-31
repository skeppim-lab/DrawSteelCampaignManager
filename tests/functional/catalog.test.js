import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { compareManifest, createManifest, loadCatalog, loadVerifiedCatalog } from '../../scripts/catalog.mjs'

describe('FR-DAT-4 bestiary catalogue', () => {
  let dir
  before(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), 'drawsteel-catalog-'))
    await Promise.all(['monsters', 'malice'].map(folder => fs.mkdir(path.join(dir, folder))))
    const { monsters, malice } = await loadCatalog()
    const goblin = monsters.find(monster => monster.id === 'goblin-warrior')
    const block = malice.find(item => item.id === 'goblin-malice')
    await write('monsters/goblin-warrior.json', goblin)
    await write('malice/goblin-malice.json', block)
    await write('monster_index.json', { card: { 'goblin-warrior': {} }, malice: { 'goblin-malice': {} }, maliceMappings: {} })
  })
  after(() => fs.rm(dir, { recursive: true }))
  const write = (file, value) => fs.writeFile(path.join(dir, file), typeof value === 'string' ? value : JSON.stringify(value))

  it('has every published monster and Malice block, unchanged since its release', async () => {
    const catalog = await loadVerifiedCatalog()
    assert.deepEqual([catalog.monsters.length, catalog.malice.length], [437, 64])
  })
  it('detects invalid, missing, unindexed and undeclared data', async () => {
    const original = await loadCatalog(dir)
    assert.deepEqual(original.errors, [])
    const manifest = createManifest(original, '1.0.0')
    assert.deepEqual(compareManifest(manifest, original), [])

    await write('monsters/goblin-warrior.json', { ...original.monsters[0], stamina: 'lots' })
    await write('monsters/stray.json', { ...original.monsters[0], id: 'stray' })
    const changed = await loadCatalog(dir)
    assert.ok(changed.errors.some(error => error.includes('goblin-warrior.json: $.stamina')))
    assert.ok(changed.errors.some(error => error.includes('"stray" is not indexed')))
    const differences = compareManifest(manifest, changed)
    assert.ok(differences.some(error => error.includes('changed since data version 1.0.0')))
    assert.ok(differences.some(error => error.includes('stray.json: not listed')))
  })
  it('ignores differences of line endings and indentation', async () => {
    const before = await loadCatalog(dir)
    await write('malice/goblin-malice.json', JSON.stringify(before.malice[0], null, 4).replaceAll('\n', '\r\n'))
    assert.equal((await loadCatalog(dir)).sha256['malice/goblin-malice.json'], before.sha256['malice/goblin-malice.json'])
  })
})
