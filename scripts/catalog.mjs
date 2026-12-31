/** Bestiary catalog: loading, validation, versioning and packaging of knowledge/. */
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CATALOG_FORMAT, CATALOG_SCHEMA_VERSION, catalogManifestSchema, maliceSchema, monsterSchema, validate,
} from '../packages/data/index.js'

export const projectRoot = fileURLToPath(new URL('..', import.meta.url))
export const knowledgeDir = path.join(projectRoot, 'knowledge')
const manifestFile = dir => path.join(dir, 'catalog.json')

const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'))
/** Hash of the parsed content, so line endings and indentation do not count as changes. */
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')

async function readFolder(dir) {
  const names = (await fs.readdir(dir)).filter(name => name.endsWith('.json')).sort()
  return Promise.all(names.map(async name => ({ fileId: name.slice(0, -5), value: await readJson(path.join(dir, name)) })))
}

/** Loads the catalog and returns every problem found; an empty `errors` list means it is consistent. */
export async function loadCatalog(dir = knowledgeDir) {
  const [monsters, malice, index] = await Promise.all([
    readFolder(path.join(dir, 'monsters')), readFolder(path.join(dir, 'malice')), readJson(path.join(dir, 'monster_index.json')),
  ])
  const errors = []
  const sha256 = { 'monster_index.json': hash(index) }
  for (const [folder, entries, schema] of [['monsters', monsters, monsterSchema], ['malice', malice, maliceSchema]]) {
    for (const { fileId, value } of entries) {
      const file = `${folder}/${fileId}.json`
      sha256[file] = hash(value)
      errors.push(...validate(value, schema).map(error => `${file}: ${error.path} ${error.message}`))
      if (value.id !== fileId) errors.push(`${file}: $.id does not match the file name`)
    }
  }
  const compare = (label, indexed, entries) => {
    const known = new Set(entries.map(entry => entry.fileId))
    for (const id of Object.keys(indexed)) if (!known.has(id)) errors.push(`monster_index.json: ${label} "${id}" has no file`)
    for (const id of known) if (!Object.hasOwn(indexed, id)) errors.push(`monster_index.json: ${label} "${id}" is not indexed`)
  }
  compare('monster', index.card, monsters)
  compare('malice', index.malice, malice)
  return { monsters: monsters.map(entry => entry.value), malice: malice.map(entry => entry.value), index, sha256, errors }
}

export function createManifest(catalog, dataVersion) {
  return {
    format: CATALOG_FORMAT, schemaVersion: CATALOG_SCHEMA_VERSION, dataVersion,
    counts: { monsters: catalog.monsters.length, malice: catalog.malice.length }, sha256: catalog.sha256,
  }
}

export const readManifest = (dir = knowledgeDir) => readJson(manifestFile(dir))
export const writeManifest = (manifest, dir = knowledgeDir) =>
  fs.writeFile(manifestFile(dir), JSON.stringify(manifest, null, 2) + '\n')

/** Problems between the manifest and the files: any undeclared data change is reported. */
export function compareManifest(manifest, catalog) {
  const errors = validate(manifest, catalogManifestSchema).map(error => `catalog.json: ${error.path} ${error.message}`)
  if (errors.length) return errors
  for (const file of new Set([...Object.keys(manifest.sha256), ...Object.keys(catalog.sha256)])) {
    if (!catalog.sha256[file]) errors.push(`${file}: listed in catalog.json but missing`)
    else if (!manifest.sha256[file]) errors.push(`${file}: not listed in catalog.json`)
    else if (manifest.sha256[file] !== catalog.sha256[file]) errors.push(`${file}: changed since data version ${manifest.dataVersion}`)
  }
  return errors
}

/** Loads and checks everything; throws with a readable list when something is wrong. */
export async function loadVerifiedCatalog(dir = knowledgeDir) {
  const [catalog, manifest] = await Promise.all([loadCatalog(dir), readManifest(dir)])
  const errors = [...catalog.errors, ...compareManifest(manifest, catalog)]
  if (errors.length) {
    throw new Error(`The bestiary has ${errors.length} problem(s):\n${errors.slice(0, 20).map(error => `  - ${error}`).join('\n')}`)
  }
  return { ...catalog, dataVersion: manifest.dataVersion }
}

const byId = entries => Object.fromEntries(entries.map(entry => [entry.id, entry]))

/** Single file read by the Director application. */
export const directorBundle = catalog => JSON.stringify({
  format: CATALOG_FORMAT, schemaVersion: CATALOG_SCHEMA_VERSION, dataVersion: catalog.dataVersion,
  license: 'DRAW STEEL Creator License', monsters: catalog.monsters, malice: catalog.malice,
  maliceMappings: catalog.index.maliceMappings,
})

/** Module compiled into the Monster Manual. It has no timestamp, so equal data gives an equal build. */
const manualBundle = catalog => `// Generated from knowledge/ by scripts/build.mjs (data version ${catalog.dataVersion}). Do not edit.
export const monsterIndex = ${JSON.stringify(catalog.index)}
export const monsters = ${JSON.stringify(byId(catalog.monsters))}
export const maliceFeatures = ${JSON.stringify(byId(catalog.malice))}
export const getMonsterIndex = () => monsterIndex
export const getAllMonsters = () => monsters
export const getMonster = id => (Object.hasOwn(monsters, id) ? monsters[id] : null)
export const getMaliceFeature = id => (Object.hasOwn(maliceFeatures, id) ? maliceFeatures[id] : null)
export const getMaliceForMonster = monsterId => {
  const entry = Object.entries(monsterIndex.maliceMappings).find(([, monsterIds]) => monsterIds.includes(monsterId))
  return entry ? getMaliceFeature(entry[0]) : null
}
`

export const writeManualBundle = catalog =>
  fs.writeFile(path.join(projectRoot, 'apps', 'monster-manual', 'src', 'data', 'monsters-bundle.js'), manualBundle(catalog))
