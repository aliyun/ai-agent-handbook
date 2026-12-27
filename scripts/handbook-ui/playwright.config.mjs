import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'
const base=process.env.SITE_BASE||'/ai-agent-handbook/'
const port=Number(process.env.HANDBOOK_UI_PORT||4174)
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid HANDBOOK_UI_PORT')
const origin='http://127.0.0.1:'+port
export default defineConfig({
  testDir:'.',testMatch:'release.spec.mjs',workers:1,retries:process.env.CI?1:0,
  timeout:45000,expect:{timeout:10000},reporter:'list',
  use:{baseURL:origin+base,browserName:'chromium',channel:process.env.PLAYWRIGHT_CHANNEL},
  webServer:{command:`npm run preview -- --port ${port}`,cwd:fileURLToPath(new URL('../../',import.meta.url)),url:origin+base,reuseExistingServer:false}
})
