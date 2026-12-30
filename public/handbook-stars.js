// The reader, standalone landing pages, labs and games share a single display rule.
const repo = 'aliyun/ai-agent-handbook'
const interval = 120_000
const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact', minimumFractionDigits: 1, maximumFractionDigits: 1,
})

function format(count, approximate = false) {
  const display = count < 1000 ? String(count) : compact.format(count)
  const exact = count.toLocaleString('en-US')
  return {
    display,
    zh: `GitHub 项目仓库，${approximate ? '约 ' + display : exact} 个 Star`,
    en: `GitHub repository, ${approximate ? 'about ' + display : exact} ${count === 1 ? 'star' : 'stars'}`,
  }
}

async function get(url) {
  const response = await fetch(url, {
    credentials: 'omit', cache: 'no-cache', signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error('Star count unavailable')
  return response
}

async function readStars() {
  try {
    const response = await get('https://api.github.com/repos/' + repo)
    const { stargazers_count: count } = await response.json()
    if (Number.isSafeInteger(count) && count >= 0) return format(count)
  } catch { /* Fall through to the shared badge cache. */ }

  // Parse numeric text only. Never insert third-party SVG into the page.
  const response = await get('https://img.shields.io/github/stars/' + repo + '?label=')
  const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml')
  if (doc.documentElement.localName !== 'svg') return
  for (const node of doc.getElementsByTagNameNS('http://www.w3.org/2000/svg', 'text')) {
    const match = /^(\d+(?:\.\d+)?)([kmbt]?)$/i.exec(node.textContent.trim())
    if (!match) continue
    const [, digits, unit] = match
    if (!unit && digits.includes('.')) continue
    const scale = { '': 1, K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[unit.toUpperCase()]
    const count = Math.round(Number(digits) * scale)
    if (Number.isSafeInteger(count)) return format(count, !!unit)
  }
}

export function watchStars(render) {
  let timer, next = 0, stopped = false
  function refresh() {
    clearTimeout(timer)
    if (document.hidden || stopped) return
    const now = Date.now()
    if (now >= next) {
      next = now + interval
      readStars().then(value => {
        if (!stopped && value) render(value)
      }).catch(() => {}) // Keep the last successful count, or the original link.
    }
    timer = setTimeout(refresh, next - now)
  }
  document.addEventListener('visibilitychange', refresh)
  refresh()
  return () => {
    stopped = true
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', refresh)
  }
}

// Static pages have no Vue lifecycle. The map's desktop and mobile links share one request.
const counters = document.querySelectorAll('[data-star-count]')
if (counters.length) {
  let current
  function render() {
    const english = document.documentElement.lang.startsWith('en')
    const label = english ? current?.en ?? 'GitHub repository' : current?.zh ?? 'GitHub 项目仓库'
    for (const counter of counters) {
      const link = counter.closest('a')
      if (current) {
        counter.textContent = current.display
        counter.hidden = false
      }
      link.title = label
      link.setAttribute('aria-label', label)
    }
  }
  render()
  watchStars(value => { current = value; render() })
  // The games launcher switches languages without navigating away.
  new MutationObserver(render).observe(document.documentElement, { attributeFilter: ['lang'] })
}
