/** Usage: node scripts/data.mjs check | bundle | node scripts/data.mjs release <major.minor.patch> */
import { compareManifest, createManifest, loadCatalog, loadVerifiedCatalog, readManifest, writeManifest, writeManualBundle } from './catalog.mjs'

const [command, version] = process.argv.slice(2)
const isNewer = (next, current) => {
  const [a, b] = [next, current].map(value => value.split('.').map(Number))
  const index = a.findIndex((part, position) => part !== b[position])
  return index >= 0 && a[index] > b[index]
}

try {
  if (command === 'check') {
    const catalog = await loadVerifiedCatalog()
    console.log(`Bestiary ${catalog.dataVersion}: ${catalog.monsters.length} monsters and ${catalog.malice.length} Malice blocks are valid.`)
  } else if (command === 'bundle') {
    await writeManualBundle(await loadVerifiedCatalog())
    console.log('Generated the data module of the Monster Manual.')
  } else if (command === 'release' && /^\d+\.\d+\.\d+$/.test(version ?? '')) {
    const catalog = await loadCatalog()
    if (catalog.errors.length) throw new Error(catalog.errors.slice(0, 20).join('\n'))
    const current = await readManifest().catch(error => {
      if (error.code === 'ENOENT') return null
      throw error
    })
    if (current && !isNewer(version, current.dataVersion)) throw new Error(`The new version must be greater than ${current.dataVersion}.`)
    if (current && !compareManifest(current, catalog).length) throw new Error('Nothing changed since the last data release.')
    await writeManifest(createManifest(catalog, version))
    console.log(`Released bestiary ${version}. Describe the change in CHANGELOG.md.`)
  } else {
    throw new Error('Usage: data.mjs check | bundle | data.mjs release <major.minor.patch>')
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
