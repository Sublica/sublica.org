import { spawnSync } from 'node:child_process'
const failures = []
function check(label, args) {
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' })
  if (result.status === 0) return true
  failures.push(label)
  if (result.error) console.error(result.error.message)
  return false
}
check('Formatting', [
  'node_modules/prettier/bin/prettier.cjs',
  '--check',
  'src',
  'tools',
  'test',
  'docs',
  'package.json',
  'README.md',
])
check('Unit tests', ['--test', 'test/*.test.mjs'])
if (check('Production build', ['tools/build.mjs'])) {
  check('Chrome', ['tools/browser.mjs'])
} else failures.push('Chrome (blocked by build)')
if (failures.length) {
  console.error(failures.join(', '))
  process.exitCode = 1
}
