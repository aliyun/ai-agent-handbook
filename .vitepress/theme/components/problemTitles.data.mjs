import { readFileSync } from 'node:fs'
import { basename } from 'node:path'

// VitePress runs this loader on the server and sends only titles to the client.
export default {
  watch: '../../../en/problems/q*.md',
  load(files) {
    return Object.fromEntries(files.map(file => {
      const slug = basename(file, '.md')
      const id = slug.split('-')[0].toUpperCase()
      const source = readFileSync(file, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
      const heading = /^#\s+([^\r\n]+)/m.exec(source)?.[1]
      if (!heading) throw new Error(`Missing Markdown H1 in ${file}`)
      // IDs already have a separate column (and an anchor) in the catalog.
      const title = heading.replace(new RegExp(`^${id}\\s*[:·–—-]\\s*`), '').trim()
      return [slug, title]
    }))
  },
}
