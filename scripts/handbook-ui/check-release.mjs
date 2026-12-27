import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// Pages already runs npm test before uploading dist. Keep ordinary local
// browser runs on the raw VitePress build unless test:release is requested.
if (process.argv.includes('--on-github-actions') && process.env.GITHUB_ACTIONS !== 'true') {
  process.exit(0)
}

const cwd = fileURLToPath(new URL('../../', import.meta.url))
const playwright = fileURLToPath(import.meta.resolve('@playwright/test/cli'))
for (const [entry, ...args] of [
  ['scripts/handbook-ui/assemble.mjs'],
  ['scripts/check-build.mjs', '--assembled'],
  [playwright, 'test', '--config', 'scripts/handbook-ui/playwright.config.mjs'],
]) {
  const result = spawnSync(process.execPath, [entry, ...args], { cwd, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
