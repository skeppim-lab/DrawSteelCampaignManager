/** Full check: build, then every independent check at the same time. Exit code 0 means releasable. */
import { spawn } from 'node:child_process'
import path from 'node:path'
import { projectRoot } from './catalog.mjs'

const manual = path.join(projectRoot, 'apps', 'monster-manual')
const tool = (...parts) => path.join(manual, 'node_modules', ...parts)

function run(name, args, cwd = projectRoot) {
  const started = Date.now()
  return new Promise(resolve => {
    let output = ''
    const child = spawn(process.execPath, args, { cwd })
    child.stdout.on('data', chunk => { output += chunk })
    child.stderr.on('data', chunk => { output += chunk })
    child.on('close', code => {
      console.log(`${code === 0 ? 'PASS' : 'FAIL'}  ${name} (${((Date.now() - started) / 1000).toFixed(1)} s)`)
      if (code !== 0) console.log(output)
      resolve(code === 0)
    })
  })
}

if (!await run('build', ['scripts/build.mjs'])) process.exit(1)
const results = await Promise.all([
  run('functional tests', ['--test', 'tests/functional/*.test.js']),
  run('integration tests', ['--test', 'tests/integration/*.test.js']),
  run('Monster Manual tests', [tool('vitest', 'vitest.mjs'), 'run'], manual),
  run('Monster Manual types', [tool('vue-tsc', 'bin', 'vue-tsc.js'), '--build'], manual),
  run('Monster Manual lint', [tool('eslint', 'bin', 'eslint.js'), 'src', 'tests'], manual),
])
const failed = results.filter(passed => !passed).length
console.log(failed ? `\n${failed} check(s) failed.` : '\nEverything passed.')
process.exitCode = failed ? 1 : 0
