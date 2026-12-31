/**
 * Builds dist/, the only folder the server exposes.
 * The new output replaces the old one only after every step has succeeded.
 */
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { directorBundle, loadVerifiedCatalog, projectRoot, writeManualBundle } from './catalog.mjs'

const at = (...parts) => path.join(projectRoot, ...parts)
const manual = at('apps', 'monster-manual')
const staging = at('dist.new')
const output = at('dist')

const vite = path.join(manual, 'node_modules', 'vite', 'bin', 'vite.js')
if (!existsSync(vite)) {
  console.error('Build dependencies are missing. Run "npm run setup" once (it needs internet access).')
  process.exit(1)
}

console.log('1/4 Checking the bestiary')
const catalog = await loadVerifiedCatalog()

console.log('2/4 Generating data bundles')
await writeManualBundle(catalog)

console.log('3/4 Compiling the Monster Manual')
await fs.rm(staging, { recursive: true, force: true })
const result = spawnSync(process.execPath, [vite, 'build', '--outDir', staging, '--emptyOutDir', '--logLevel', 'warn'], { cwd: manual, stdio: 'inherit' })
if (result.status !== 0) process.exit(result.status ?? 1)

console.log('4/4 Assembling dist/')
for (const folder of ['apps/director', 'apps/player', 'apps/resources', 'packages/rules', 'packages/data', 'packages/theme', 'packages/i18n', 'pdfs']) {
  if (folder === 'pdfs' && !existsSync(at(folder))) continue
  await fs.cp(at(folder), path.join(staging, folder), {
    recursive: true,
    filter: source => !path.extname(source) || ['.html', '.js', '.css', '.pdf'].includes(path.extname(source)),
  })
}
await fs.mkdir(path.join(staging, 'data'), { recursive: true })
await fs.writeFile(path.join(staging, 'data', 'bestiary.json'), directorBundle(catalog))

await fs.rm(output, { recursive: true, force: true })
await fs.rename(staging, output)
console.log(`Built dist/ with bestiary ${catalog.dataVersion}.`)
