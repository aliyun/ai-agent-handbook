import css from './atlas.css?inline'
import { terrain } from './terrain.mjs'

// The map owns its SVG, pointer events and dialog. The VitePress catalog
// owns the search, URL, pagination and filter state for both views.
export function mountAtlas(host, DATA, isEnglish, root, onFilter) {
  const dom = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
  dom.innerHTML = `<style>${css}</style><div id="mapHome"><section id="atlas" aria-label="Agent 工程难题分布图">
<div class="atlasNav"><div id="modes"></div><div id="navTools"></div></div>
<div class="middle">
<div class="viewport" id="stage">
<svg aria-hidden="true" id="field" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="mesh" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M18 20h4M20 18v4" stroke="#9bbfff" stroke-opacity=".14" stroke-width=".9"/></pattern></defs><rect width="100%" height="100%" fill="url(#mesh)"/><g id="art"></g></svg>
<div id="nodes"></div><div id="tip" hidden></div>
</div>
<aside id="side" hidden></aside>
</div>
<div class="mapFoot"><div id="legend"></div><div id="zoom"></div></div>
<div id="picker" hidden></div>
</section></div><dialog id="expandedMap" aria-label="工程难题分布图"></dialog><dialog id="method" aria-labelledby="rules-heading"><div class="dialogHead"></div><div id="tabs"></div><div id="methodBody"></div></dialog>`
  const listeners = new AbortController()
  const { signal } = listeners
  const listen = (target, name, handler) => target.addEventListener(name, handler, { signal })
  for (const row of DATA.layout) row[4] = terrain(row[3], row[0])
  let allowed = new Set(DATA.qs.map((q) => q.i))
  const matches = (q) => allowed.has(q.i)
  const filtered = () => Q.filter(matches)
  const hasFilters = () => group >= 0 || key >= 0 || !!(project || channel || query)
  let previousOverflow
  function lockScroll() {
    if (wide || $('#method').open) {
      previousOverflow ??= document.body.style.overflow
      document.body.style.overflow = 'hidden'
    } else if (previousOverflow !== undefined) {
      document.body.style.overflow = previousOverflow
      previousOverflow = undefined
    }
  }
  const $ = (s) => dom.querySelector(s),
    $$ = (s) => Array.from(dom.querySelectorAll(s)),
    { qs: Q, groups: G, mechanisms: M, palette: C, src: S, info: I, labels: L } = DATA
  const repo = 'https://github.com/aliyun/ai-agent-handbook'
  const ic = {
    globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M2 12h20M12 2C6 8 6 16 12 22M12 2c6 6 6 14 0 20',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2.2 5.3L21 21',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
    close: 'M5 5l14 14M5 19 19 5',
    down: 'M5 9l7 7 7-7',
    layers: 'm2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    diamond: 'm12 2 10 10-10 10L2 12ZM12 8l4 4-4 4-4-4Z',
    box: 'm12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6M3 15v6h6',
    shrink: 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
    reset: 'M8 3H4v4m12-4h4v4M4 17v4h4m8 0h4v-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    book: 'M12 6c-2-2-6-2-10-2v15c6-1 8 0 10 1 2-1 4-2 10-1V4c-4 0-8 0-10 2Zm0 0v14',
    terrain:
      'M2 14Q1 7 9 4Q18 0 21 10T12 21Q3 22 2 14ZM6 14Q5 9 12 7T18 14Q16 18 12 17T6 14ZM10 13q-1-2 2-2t2 2q-1 2-4 0',
    list: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  }
  const icon = (i, c = '') =>
    `<svg aria-hidden="true" class="icon ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${ic[i]}"/></svg>`
  let lang = Number(isEnglish),
    wide = false,
    active = null,
    group = -1,
    key = -1,
    project = '',
    channel = '',
    query = '',
    pick = '',
    hover = null,
    panelDismissed = false,
    returnFocus = null,
    methodLang = lang,
    methodTab = 0,
    sourceQuery = '',
    sourceKind = '',
    sourceCheck = ''
  const t = (a, b) => (lang ? b : a),
    tr = (s) => esc(lang ? L[s] || s : s),
    esc = (s) =>
      String(s ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('"', '&quot;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
  const ext = (u, s, c = '') =>
    `<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${s}</a>`
  const byID = Object.fromEntries(Q.map((q) => [q.i, q])),
    keys = Object.keys(S),
    projects = [...new Set(keys.map((k) => S[k][1]))],
    projectName = (p) => (lang ? S[keys.find((k) => S[k][1] === p)]?.[4] || p : p)
  const options = (name, items, v, aria) =>
    `<label class="select"><select aria-label="${aria}" id="${name}">${items.map(([id, s]) => `<option value="${esc(id)}" ${id == v ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>${icon('down')}</label>`
  const terms = (s) => s.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const btn = (id, i, txt, caption = false) =>
    `<button id="${id}" title="${txt}" aria-label="${txt}">${icon(i)}${caption ? '<span class="smhide">' + txt + '</span>' : ''}</button>`
  const pc = (n) => t(n + ' 道题', n + ' problem' + (n === 1 ? '' : 's')),
    home = () => root + t('', 'en/'),
    url = (q) => home() + 'problems/' + q.slug + '.html'
  const short = () => innerWidth < 620,
    slim = () => $('#stage').clientWidth < 630

  function clearAll() {
    group = key = -1
    project = channel = query = ''
    active = null
    panelDismissed = false
    allowed = new Set(Q.map((q) => q.i))
    closePick()
    reset()
    onFilter(group, key, project)
  }
  // Controls are regenerated for translated labels and filter changes. Keep the
  // keyboard position on the equivalent control, not on the shadow host.
  function focusKey(el) {
    if (el?.id) return '#' + CSS.escape(el.id)
    for (const k of ['mode', 'idx', 'tab']) {
      if (el?.dataset[k] !== undefined) return `[data-${k}="${CSS.escape(el.dataset[k])}"]`
    }
    return null
  }
  const focus = (selector, preventScroll = true) => {
    const element = selector && $(selector)
    if (!element || element.disabled) return false
    element.focus({ preventScroll })
    return dom.activeElement === element
  }
  function setLang() {
    lang = 1 - lang
    closePick()
    hideTip()
    refresh()
  }
  function controls() {
    const focused = focusKey(dom.activeElement)
    let modes = [
      ['all', 'layers', t('全景', 'Overview')],
      ['g', 'grid', t('工程领域', 'Domain')],
      ['m', 'diamond', t('排查要点', 'Checks')],
      ['p', 'box', t('来源项目', 'Project')],
    ]
    if (short())
      modes.forEach(
        (x, i) => (x[2] = t(['全景', '领域', '要点', '项目'][i], ['All', 'Area', 'Check', 'Project'][i])),
      )
    $('#modes').innerHTML = modes
      .map(
        ([k, i, s]) =>
          `<button data-mode="${k}"  ${k !== 'all' ? `aria-controls="picker" aria-expanded="${pick === k}"` : ''} class="${(k === 'all' ? !hasFilters() && !active : k === 'g' ? group >= 0 : k === 'm' ? key >= 0 : !!project) ? 'on' : ''} ${pick === k ? 'open' : ''}">${icon(i, 'modeIcon')}${s}${k === 'all' ? '' : icon('down', 'down')}</button>`,
      )
      .join('')
    $('#navTools').innerHTML =
      (wide
        ? `<button class="langMap" id="wideLang">${t('EN', '中文')}</button>` +
          btn('wideHow', 'info', t('选题规则与数据来源', 'Selection criteria & data sources'))
        : '') +
      btn(
        'size',
        wide ? 'shrink' : 'expand',
        wide ? t('退出全屏', 'Exit map') : t('展开地图', 'Expand map'),
        true,
      )
    $('#legend').innerHTML =
      `<span class="domainExplain">${icon('terrain', 'terrain')}${t('工程领域', 'Domain')}</span><span><i></i>${t('工程难题', 'Problem')}</span><span><i class="gold"></i>${t('排查要点', 'Check')}</span><span class="lineExplain"><i class="link"></i>${t('排查关联', 'Connection')}</span><span class="hint">${t('点击节点查看详情，拖动画布探索', 'Select a node for details or drag to explore')}</span>`
    $('#zoom').innerHTML =
      btn('out', 'minus', t('缩小', 'Zoom out')) +
      '<button class="percent" id="percent" aria-label="' +
      t('重置缩放', 'Reset zoom') +
      '"></button>' +
      btn('in', 'plus', t('放大', 'Zoom in')) +
      btn('reset', 'reset', t('地图归位', 'Recenter'))
    $('#size').onclick = toggleWide
    $('#wideLang')?.addEventListener('click', setLang)
    $('#wideHow')?.addEventListener('click', () => openMethod(0))
    $('#in').onclick = () => zoomAt(scale * 1.38)
    $('#out').onclick = () => zoomAt(scale / 1.38)
    $('#reset').onclick = $('#percent').onclick = () => {
      reset()
      position()
    }
    updateZoom()
    if (focused && !dom.activeElement) focus(focused)
  }
  function toggleWide() {
    const panel = $('#atlas'), modal = $('#expandedMap')
    wide = !wide
    closePick()
    hideTip()
    panel.classList.toggle('wide', wide)
    if (wide) {
      modal.append(panel)
      modal.showModal()
    } else {
      modal.close()
      $('#mapHome').append(panel)
      lang = Number(isEnglish)
    }
    lockScroll()
    refresh()
    focus('#size')
  }
  function closePick(restoreFocus = false) {
    const previously = pick
    pick = ''
    $('#picker').hidden = true
    $$('#modes button.open').forEach((b) => {
      b.classList.remove('open')
      b.setAttribute('aria-expanded', 'false')
    })
    if (restoreFocus && previously) focus(`[data-mode="${previously}"]`)
  }
  function openPick(k, el) {
    if (k === 'all') {
      clearAll()
      refresh()
      focus('[data-mode=all]')
      return
    }
    if (pick === k) {
      closePick()
      return
    }
    closePick()
    pick = k
    el.classList.add('open')
    el.setAttribute('aria-expanded', 'true')
    const p = $('#picker')
    p.hidden = false
    p.innerHTML = `<input id="pfind" placeholder="${t('搜索', 'Search')}" aria-label="${t('搜索筛选项', 'Search options')}"><div id="pickList"></div>`
    p.style.left = Math.min(el.offsetLeft, $('#atlas').clientWidth - p.offsetWidth - 12) + 'px'
    let list =
      k === 'g'
        ? G.map((n, i) => [i, n[lang], C[i], Q.filter((q) => q.g === i).length])
        : k === 'm'
          ? M.map((m, i) => [i, m.n[lang], '#ffda86', m.ids.length]).filter((row) => row[3])
          : projects
              .map((x) => [
                x,
                projectName(x),
                '#a4bdde',
                Q.filter((q) => q.r.some((s) => S[s][1] === x)).length,
              ])
              .sort((a, b) => b[3] - a[3] || a[1].localeCompare(b[1]))
    const draw = () => {
      $('#pickList').innerHTML =
        list
          .filter((x) => x[1].toLowerCase().includes($('#pfind').value.trim().toLowerCase()))
          .map(
            ([id, s, c, n]) =>
              `<button data-choose="${esc(id)}" class="${(k === 'g' ? group : k === 'm' ? key : project) === id ? 'act' : ''}"><i class="dot" style="--c:${c}"></i>${esc(s)}<small>${n}</small></button>`,
          )
          .join('') || `<div class="empty">${t('无匹配项', 'No matches')}</div>`
    }
    draw()
    $('#pfind').oninput = draw
    $('#pfind').onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) $('#pickList button')?.click()
    }
    if (!short() || el.matches(':focus-visible')) focus('#pfind')
  }

  function choose(k, id, trigger, go = false) {
    panelDismissed = false
    if (k === 'q') {
      if (!byID[id]) return
      active = byID[id]
    } else {
      active = null
      reset()
      group = k === 'g' ? +id : -1
      key = k === 'm' ? +id : -1
      project = k === 'p' ? id : ''
      query = channel = ''
      allowed = new Set(onFilter(group, key, project))
    }
    returnFocus = focusKey(trigger) || (pick ? `[data-mode="${pick}"]` : null) || returnFocus
    closePick()
    hideTip()
    refresh()
    if (go && !wide) $('#atlas').scrollIntoView({ block: 'start' })
    focus('#side-title')
  }
  function dismissPanel() {
    active = null
    panelDismissed = true
    hideTip()
    refresh()
    focus(returnFocus) || focus('[data-mode=all]')
    returnFocus = null
  }
  listen(document, 'pointerdown', (e) => {
    if (!e.composedPath().includes(host)) closePick()
  })
  listen(dom, 'click', (e) => {
    let b = e.target.closest('button,a')
    if (!e.target.closest('#picker,#modes')) closePick()
    if (!b) return
    let x = b.dataset
    if ('mode' in x) openPick(x.mode, b)
    if ('choose' in x) choose(pick, x.choose, b)
    if ('method' in x) openMethod(+x.method)
    if ('q' in x) {
      const fromMethod = $('#method').open
      if (fromMethod) $('#method').close()
      choose('q', x.q, b, fromMethod)
    }
    if ('mech' in x) choose('m', x.mech, b)
    if ('area' in x) choose('g', x.area, b)
    if ('clear' in x) {
      clearAll()
      refresh()
      focus('[data-mode=all]')
    }
    if ('tab' in x) {
      methodTab = +x.tab
      drawMethod()
    }
  })

  listen(window, 'keydown', (e) => {
    if (e.defaultPrevented || e.key !== 'Escape' || $('#method').open) return
    if (pick) {
      e.preventDefault()
      closePick(true)
    } else if (wide) {
      e.preventDefault()
      toggleWide()
    } else if (e.composedPath().includes(host) && !$('#side').hidden) {
      e.preventDefault()
      dismissPanel()
    }
  })
  $('#expandedMap').oncancel = (event) => {
    event.preventDefault()
    if (wide) toggleWide()
  }
  const stage = $('#stage'),
    art = $('#art'),
    nodes = $('#nodes'),
    tip = $('#tip')
  let scale = 1,
    panX = 0,
    panY = 0,
    w = 0,
    h = 0,
    points = [],
    links = [],
    land = [],
    touches = new Map(),
    dragged = false,
    started = null,
    prevPinch = 0
  function reset() {
    scale = 1
    panX = panY = 0
  }
  function updateZoom() {
    if (!$('#percent')) return
    $('#percent').textContent = Math.round(scale * 100) + '%'
    $('#out').disabled = scale <= 1
    $('#in').disabled = scale >= 4.2
  }
  function map() {
    hideTip()
    w = stage.clientWidth
    h = stage.clientHeight
    if (!w || !h) return
    stage.classList.toggle('compact', w < 980)
    stage.classList.toggle('tiny', w < 560)
    stage.classList.toggle('zh', !lang)
    const cols = w < 580 ? 2 : w < 782 ? 3 : 4,
      rows = Math.ceil(DATA.layout.length / cols)
    const edgeX = w < 610 ? 13 : 20,
      edgeY = cols === 4 ? 22 : 14,
      dx = (w - 2 * edgeX) / (cols * 325),
      dy = (h - 2 * edgeY) / (rows * 175),
      positions = {},
      gs = [],
      ps = [],
      ms = []
    const useBase = cols === 4 && DATA.originalGrid
    for (let [j, [g, x, y, ds, lines]] of DATA.layout.entries()) {
      const col = j % cols,
        row = Math.floor(j / cols)
      const u = edgeX + (useBase ? x * dx : (col * 325 + 163 + (j === 0 ? 12 : ((j % 3) - 1) * 11)) * dx),
        v = edgeY + (useBase ? y * dy : (row * 175 + 87 + (((j + row) % 3) - 1) * 8) * dy)
      gs[g] = [u, v]
      Q.filter((q) => q.g === g).forEach((q, i) => {
        let [a, b] = ds[i]
        let X = u + a * dx,
          Y = v + b * dy
        positions[q.i] = [X, Y]
        ps.push({ type: 'q', id: q.i, x: X, y: Y, c: C[g], g, q })
      })
    }
    // Fit unlabeled junctions in the gaps for tablet and portrait layouts.
    for (let [k, [x, y]] of DATA.gold.entries()) {
      if (!M[k].ids.length) continue
      let targets = M[k].ids.map((id) => positions[id]),
        [ux, uy] = [0, 1].map((n) => targets.reduce((a, b) => a + b[n], 0) / targets.length)
      let xx = edgeX + x * dx,
        yy = edgeY + y * dy
      if (!useBase || ps.some((p) => Math.hypot(p.x - xx, p.y - yy) < 23)) {
        let best = Infinity
        for (let a = 18; a < w - 12; a += 12)
          for (let b = 19; b < h - 12; b += 12) {
            let ds = (a - ux) ** 2 + (b - uy) ** 2
            if (gs.some(([j, i]) => Math.abs(a - j) < 71 && Math.abs(b - i) < 24)) continue
            const gap = Math.min(...ps.map((p) => Math.hypot(p.x - a, p.y - b))),
              mg = Math.min(...ms.map((p) => Math.hypot(p.x - a, p.y - b)))
            ds += Math.max(0, 31 - gap) ** 2 * 95 + Math.max(0, (cols === 2 ? 54 : 75) - mg) ** 2 * 72
            if (ds < best) {
              best = ds
              xx = a
              yy = b
            }
          }
      }
      ms.push({ type: 'm', id: k, x: xx, y: yy, c: '#ffda87' })
    }
    const gs2 = gs.map(([x, y], g) => ({ type: 'g', id: g, x, y, c: C[g], g }))
    let maps = DATA.layout
      .map(
        ([g, x, y, ds, paths]) =>
          `<g class="isle" data-g="${g}" transform="translate(${gs[g]}) scale(${dx} ${dy})" stroke="${C[g]}" fill="${C[g]}" stroke-linejoin="round">${paths.map((p, i) => `<path d="${p}" fill-opacity="${i < 4 ? 0.021 : 0.032}" stroke-opacity="${i % 4 === 2 ? 0.53 : i < 3 ? 0.17 : 0.32}" stroke-width="${i % 4 === 2 ? 1.05 : 0.68}" vector-effect="non-scaling-stroke"/>`).join('')}</g>`,
      )
      .join('')
    let paths = '',
      rays = '',
      flow = ''
    for (let m of ms)
      for (let id of M[m.id].ids) {
        let [x, y] = positions[id],
          u = m.x,
          v = m.y,
          sg = (+id.slice(1) + m.id) % 2 === 0 ? 0.1 : -0.1
        let d = `M${x} ${y}Q${(x + u) / 2 + (v - y) * sg} ${(y + v) / 2 - (u - x) * sg} ${u} ${v}`
        if (
          m.id % 2 === 0 &&
          M[m.id].ids[Math.floor(M[m.id].ids.length / 2)] === id &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          const dur = 6 + (m.id % 7) * 0.69
          flow += `<circle r="1.7" fill="${C[byID[id].g]}"><animateMotion dur="${dur}s" path="${d}" begin="-${0.7 * m.id}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.95;.95;0" keyTimes="0;.2;.72;1" dur="${dur}s" begin="-${0.7 * m.id}s" repeatCount="indefinite"/></circle>`
        }
        paths += `<path data-q="${id}" data-m="${m.id}" ${byID[id].auto ? 'stroke-dasharray="5 4"' : ''} d="${d}" stroke="${C[byID[id].g]}" vector-effect="non-scaling-stroke"/>`
      }
    for (let p of ps)
      for (let j = 0; j < p.q.r.length; j++) {
        let a = (j - (p.q.r.length - 1) / 2) * 0.33
        rays += `<circle cx="${p.x + 11 * Math.cos(a)}" cy="${p.y + 11 * Math.sin(a)}" r=".94" fill="${p.c}"/>`
      }
    art.innerHTML =
      maps +
      `<g id="wires" fill="none">${paths}</g><g id="flow">${flow}</g><g id="rays" opacity=".76">${rays}</g>`
    links = $$('#wires path').map((e) => [e, e.dataset.q, +e.dataset.m])
    land = $$('.isle')
    points = [...gs2, ...ps, ...ms]
    const focused = nodes.contains(dom.activeElement) ? focusKey(dom.activeElement) : null
    nodes.innerHTML = points
      .map((p, i) => {
        const g = p.type === 'g',
          q = p.type === 'q',
          label = g ? G[p.id][lang] : q ? p.id + ' ' + p.q.t[lang] : M[p.id].n[lang]
        const n = g ? (lang ? (slim() ? DATA.mini[p.id][1] : DATA.names[p.id]) : G[p.id][0]) : ''
        return `<button class="hit ${g ? 'group' : p.type}" style="--c:${p.c}" aria-label="${esc(label)}" data-id="${p.id}" data-idx="${i}">${g ? esc(n) + '<em>' + Q.filter((v) => v.g === p.g).length + '</em>' : '<i></i><span class="tag">' + esc(q ? p.id : lang ? DATA.men[p.id] : M[p.id].n[0]) + '</span>' + (q ? '<span class="name">' + esc(p.q.s[lang]) + '</span>' : '')}</button>`
      })
      .join('')
    points.forEach((p, i) => {
      const el = (p.el = nodes.children[i])
      p.tag = el.querySelector('.tag')
      p.name = el.querySelector('.name')
      el.onpointermove = (e) => {
        if (e.pointerType === 'mouse' && !touches.size && hover !== p) hint(p)
      }
      el.onpointerleave = hideTip
      el.onfocus = () => {
        if (el.matches(':focus-visible')) hint(p)
      }
      el.onblur = hideTip
      el.onclick = (e) => {
        if (!dragged || e.detail === 0) choose(p.type, p.id, el)
      }
    })
    position()
    paint()
    if (focused) {
      const el = $(focused)
      if (el?.tabIndex === 0) focus(focused)
      else focus('#side-title') || focus('[data-mode=all]')
    }
  }
  function paint() {
    let focus = hover,
      which = focus?.type,
      id = focus?.id,
      all = filtered()
    if (!focus && active) {
      which = 'q'
      id = active.i
    }
    const ids = new Set(
      (which === 'q'
        ? [byID[id]]
        : which === 'm'
          ? Q.filter((q) => q.keys.includes(id))
          : which === 'g'
            ? Q.filter((q) => q.g === id)
            : all
      ).map((x) => x.i),
    )
    const color = which || hasFilters(),
      specific = which === 'm' ? id : !which ? key : -1
    const ok = (m) => (specific >= 0 ? m === specific : M[m].ids.some((q) => ids.has(q)))
    for (let [el, q, k] of links) {
      let lit = ids.has(q) && (specific < 0 || specific === k)
      el.setAttribute('stroke-opacity', color ? (lit ? 0.87 : 0.043) : w < 650 ? 0.19 : 0.32)
      el.setAttribute('stroke-width', color && lit ? 1.55 : 0.8)
    }
    for (const island of land)
      island.setAttribute(
        'opacity',
        !color || Q.some((q) => q.g === +island.dataset.g && ids.has(q.i)) ? 1 : 0.32,
      )
    for (let p of points) {
      let lit =
        !color ||
        (p.type === 'q'
          ? ids.has(p.id)
          : p.type === 'm'
            ? ok(p.id)
            : Q.some((q) => q.g === p.id && ids.has(q.i)))
      p.el.classList.toggle('off', !lit)
      p.el.classList.toggle(
        'isFocus',
        (which === p.type && id === p.id) ||
          (!which && ((p.type === 'g' && p.id === group) || (p.type === 'm' && p.id === key))),
      )
      p.highlight = !!color && lit
    }
    $('#flow').setAttribute('opacity', color ? 0 : 0.85)
    $('#rays').setAttribute('opacity', color ? 0.12 : w < 600 ? 0.36 : 0.86)
    showLabels()
  }
  function showLabels() {
    let boxes = [],
      compact = w < 950,
      tagLimit = compact ? 1.9 : 1.35
    // Keep full names and labels clear of other nodes at every zoom.
    const box = (x, y, ww, hh) => [x - ww / 2, y - hh / 2, x + ww / 2, y + hh / 2]
    const add = (r, force = false) => {
      if (
        !force &&
        (r[0] < 0 ||
          r[2] > w ||
          r[1] < 0 ||
          r[3] > h ||
          boxes.some((b) => b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1]))
      )
        return false
      boxes.push(r)
      return true
    }
    for (let p of points) {
      if (p.type === 'g') {
        add(box(p.u, p.v, p.el.offsetWidth, 26), true)
      } else {
        add(box(p.u, p.v, 18, 18), true)
        p.tag.hidden = true
        if (p.name) p.name.hidden = true
      }
    }
    for (let p of points.filter((p) => p.type === 'm')) {
      if (scale < tagLimit && !p.highlight && (compact || ![0, 1, 3, 5, 7, 9, 12, 14, 15].includes(p.id)))
        continue
      let ww = lang ? DATA.men[p.id].length * 7.3 + 11 : 66
      p.tag.hidden = !add(box(p.u, p.v + 20, ww, 18))
    }
    for (let p of points.filter((p) => p.type === 'q')) {
      if (scale >= tagLimit || p.highlight || (!compact && w > 1080))
        p.tag.hidden = !add(box(p.u, p.v - 18, 33, 15))
      if (scale >= tagLimit + 0.4 || p.highlight)
        p.name.hidden = !add(box(p.u, p.v + 23, (lang ? 7.6 : 14.5) * p.q.s[lang].length + 12, 22))
    }
  }
  function position() {
    stage.classList.toggle('zoomed', scale > 1)
    panX = Math.max(-(scale - 1) * w, Math.min(0, panX))
    panY = Math.max(-(scale - 1) * h, Math.min(0, panY))
    art.setAttribute('transform', `translate(${panX} ${panY}) scale(${scale})`)
    const pane = $('#side')
    const coveredAt = !pane.hidden && getComputedStyle(pane).position === 'absolute'
      ? pane.getBoundingClientRect().top - stage.getBoundingClientRect().top - 18 : h
    for (let p of points) {
      p.u = p.x * scale + panX
      p.v = p.y * scale + panY
      p.el.style.left = p.u + 'px'
      p.el.style.top = p.v + 'px'
      p.el.tabIndex = p.u < 0 || p.v < 0 || p.u > w || p.v > coveredAt ? -1 : 0
    }
    showLabels()
    updateZoom()
  }
  function hint(p) {
    hover = p
    paint()
    tip.hidden = false
    tip.style.setProperty('--c', p.c)
    tip.innerHTML =
      p.type === 'g'
        ? `<b>${esc(G[p.id][lang])}</b>${pc(Q.filter((q) => q.g === p.id).length)} · ${t('点击查看关联难题', 'Select to view problems')}`
        : p.type === 'q'
          ? `<b>${p.id} · ${esc(G[p.g][lang])}</b>${esc(p.q.t[lang])}`
          : `<b>${esc(M[p.id].n[lang])} · ${pc(M[p.id].ids.length)}</b>${esc(M[p.id].d[lang])}`
    tip.style.left = Math.max(6, Math.min(w - tip.offsetWidth - 7, p.u - tip.offsetWidth / 2)) + 'px'
    tip.style.top =
      (p.v > tip.offsetHeight + 32
        ? p.v - tip.offsetHeight - 21
        : Math.min(h - tip.offsetHeight - 8, p.v + 23)) + 'px'
  }
  function hideTip() {
    if (!hover) return
    hover = null
    tip.hidden = true
    paint()
  }
  function zoomAt(n, x = w / 2, y = h / 2) {
    hideTip()
    let z = Math.max(1, Math.min(4.2, n))
    panX = x - ((x - panX) * z) / scale
    panY = y - ((y - panY) * z) / scale
    scale = z
    position()
  }
  stage.onwheel = (e) => {
    if (e.ctrlKey || e.metaKey || (!wide && !e.altKey)) return
    e.preventDefault()
    let r = stage.getBoundingClientRect()
    zoomAt(scale * Math.exp(-e.deltaY * 0.002), e.clientX - r.left, e.clientY - r.top)
  }
  stage.ondblclick = (e) => {
    if (e.target.closest('button')) return
    let r = stage.getBoundingClientRect()
    zoomAt(scale >= 2.8 ? 1 : scale * 1.8, e.clientX - r.left, e.clientY - r.top)
  }
  stage.onpointerdown = (e) => {
    if (e.button !== 0) return
    hideTip()
    dragged = false
    started = [e.clientX, e.clientY]
    touches.set(e.pointerId, started)
    prevPinch = 0
  }
  stage.onpointermove = (e) => {
    let old = touches.get(e.pointerId)
    if (!old) return
    let x = e.clientX,
      y = e.clientY
    if (touches.size === 1 && !dragged && Math.hypot(x - started[0], y - started[1]) < 5) return
    dragged = true
    stage.classList.add('drag')
    try {
      stage.setPointerCapture(e.pointerId)
    } catch {}
    touches.set(e.pointerId, [x, y])
    if (touches.size === 2) {
      let [a, b] = [...touches.values()],
        dist = Math.hypot(a[0] - b[0], a[1] - b[1]),
        r = stage.getBoundingClientRect()
      if (prevPinch) zoomAt((scale * dist) / prevPinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top)
      prevPinch = dist
    } else if (scale > 1) {
      panX += x - old[0]
      panY += y - old[1]
      position()
    }
  }
  for (let k of ['pointerup', 'pointercancel'])
    listen(window, k, (e) => {
      touches.delete(e.pointerId)
      if (!touches.size) stage.classList.remove('drag')
    })

  function smallQ(q) {
    return `<button class="smallQ" data-q="${q.i}"><code style="color:${C[q.g]}">${q.i}</code><span>${esc(q.t[lang])}</span></button>`
  }
  function refName(k) {
    return esc(S[k][lang * 3])
  }
  function refDetails(k, q) {
    let f = I[k]
    return `<details><summary>${refName(k)}<small>${tr(q.rel[k])}</small></summary><p>${esc(f[4 + lang])}</p><p>${tr(f[3])} · ${esc(f[6 + lang])}</p>${ext(S[k][2], t('查看原始来源', 'Open source'))}</details>`
  }
  function side() {
    let pane = $('#side'),
      q = active
    pane.hidden = panelDismissed || (!q && !hasFilters())
    if (pane.hidden) {
      pane.innerHTML = ''
      return
    }
    let title = q
      ? q.i
      : group >= 0
        ? esc(G[group][lang])
        : key >= 0
          ? esc(M[key].n[lang])
          : project
            ? esc(projectName(project))
            : t('筛选结果', 'Results')
    let close = btn('sideClose', 'close', t('关闭详情', 'Close details'))
    let heading = `<div class="sideTop">${q && hasFilters() ? '<button id="backList">' + icon('list') + t('返回结果', 'Back to results') + '</button>' : '<b>' + (q ? esc(G[q.g][lang]) : pc(filtered().length)) + '</b>'}${close}</div>`
    let inside
    if (q) {
      const sharedSources = Q.filter((x) => x !== q && x.r.some((source) => q.r.includes(source))).slice(0, 3)
      const similar = Q.filter((x) => x !== q)
        .map((x) => [x, x.keys.filter((k) => q.keys.includes(k)).length])
        .filter((a) => a[1])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
      inside = `<h2 id="side-title" tabindex="-1"><code style="color:${C[q.g]}">${title}</code>　${esc(q.t[lang])}</h2>
  ${!matches(q) ? '<p>' + t('此题不在当前筛选结果中，筛选条件未改变。', 'This problem is outside the current results. Your filters are unchanged.') + '</p>' : ''}
  ${ext(url(q), icon('book') + t('阅读完整解答', 'Read full answer'), 'primary')}
  <h3>${t('关联排查要点', 'Related checks')}</h3>${q.auto ? '<p class="match-status">' + (q.keys.length ? t('按关键词自动匹配，待复核', 'Keyword match · pending review') : t('暂未匹配到排查要点，待复核', 'No matching check yet · pending review')) + '</p>' : ''}<div class="sideTags">${q.keys.map((k) => `<button data-mech="${k}">${esc(M[k].n[lang])}</button>`).join('')}</div>
  <h3>${t('排查建议', 'How to investigate')}</h3><p>${esc(q.first[lang])}</p>
  <h3>${t('如何验证', 'How to verify')}</h3><p>${esc(q.test[lang])}</p>
  <h3>${t('参考来源', 'Sources')} · ${q.r.length}</h3>${q.r.map((k) => refDetails(k, q)).join('')}
  ${sharedSources.length ? '<h3>' + t('引用相同来源的难题', 'Problems citing the same sources') + '</h3>' + sharedSources.map(smallQ).join('') : ''}
  ${similar.length ? '<h3>' + t('共享排查要点的难题', 'Problems with shared checks') + '</h3>' + similar.map((v) => smallQ(v[0])).join('') : ''}`
    } else {
      let r = filtered()
      inside = `<h2 id="side-title" tabindex="-1">${title}</h2>${key >= 0 ? '<p>' + esc(M[key].d[lang]) + '</p>' : ''}${project ? '<p>' + t('这些题目引用了该项目的资料。引用不代表项目存在相应故障。', 'These problems cite this project. A citation does not imply the project has the fault.') + '</p>' : ''}${!r.length ? `<p>${t('未找到匹配的难题，请尝试其他关键词。', 'No matching problems. Try broadening your search.')}</p><button class="primary" data-clear>${t('返回全景', 'Return to overview')}</button>` : ''}<div style="margin-top:14px">${r.map(smallQ).join('')}</div>`
    }
    pane.innerHTML = '<div class="sheet">' + heading + inside + '</div>'
    $('#sideClose').onclick = dismissPanel
    $('#backList')?.addEventListener('click', () => {
      active = null
      refresh()
      focus('#side-title')
    })
  }

  function refresh() {
    const language = t('zh-CN', 'en')
    const languageChanged = $('#atlas').lang !== language
    $('#atlas').lang = language
    controls()
    side()
    // Search input and combined filters only need a repaint if the panel
    // dimensions and the current locale are unchanged.
    if (languageChanged || !points.length || w !== stage.clientWidth || h !== stage.clientHeight) {
      map()
    } else {
      position()
      paint()
    }
  }
  function openMethod(n = 0) {
    if ($('#method').open) return
    methodLang = lang
    closePick()
    methodTab = n
    sourceQuery = sourceKind = sourceCheck = ''
    drawMethod()
    $('#method').showModal()
    lockScroll()
    $('#methodBody').scrollTop = 0
    focus('#methodClose')
  }
  function drawMethod() {
    const t = (a, b) => methodLang ? b : a
    const label = (s) => methodLang ? L[s] || s : s
    const focused = $('#method').contains(dom.activeElement) ? focusKey(dom.activeElement) : null
    $('#method').lang = t('zh-CN', 'en')
    $('.dialogHead').innerHTML =
      `<h2 id="rules-heading">${t('选题规则与数据来源', 'Selection criteria & data sources')}</h2><button class="tool" id="methodLang">${icon('globe')}${t('EN', '中文')}</button><button id="methodClose" class="tool" aria-label="${t('关闭', 'Close')}">${icon('close')}</button>`
    $('#methodClose').onclick = () => $('#method').close()
    $('#methodLang').onclick = () => {
      methodLang = 1 - methodLang
      drawMethod()
    }
    $('#tabs').innerHTML = [
      t('选题规则', 'Criteria'),
      t('来源目录', 'Sources') + ' · ' + keys.length,
      t('抽样汇总', 'Sample summary'),
    ]
      .map((s, i) => `<button data-tab="${i}" aria-pressed="${i === methodTab}" class="${i === methodTab ? 'act' : ''}">${s}</button>`)
      .join('')
    let b = $('#methodBody')
    b.scrollTop = 0
    if (methodTab === 0) {
      b.innerHTML = `<div class="meta">${t('难题库每周更新', 'Updated weekly')}　·　${t('本版数据截至', 'Data as of')} ${esc(DATA.date.replaceAll('-', '.'))}</div>
 <h3>${t('哪些工程难题会被收录？', 'Which problems do we include?')}</h3>
 <p>${t('我们从开源项目的 GitHub Issues、开发者社区和企业一线实践中收集问题，优先关注开发者能观察到、能定位、能验证修复效果的故障。', 'We collect problems from GitHub issues, developer communities and engineering teams. We prioritize failures that developers can observe, diagnose and test after a fix.')}</p>
 <dl class="criteria">
 <div><dt>${t('普遍性', 'Recurrence')}</dt><dd>${t('不同项目中是否反复出现相似症状？', 'Do similar symptoms recur across projects?')}</dd></div>
 <div><dt>${t('影响程度', 'Impact')}</dt><dd>${t('即使很少发生，是否也可能造成重复扣款、越权操作等严重后果？', 'Could even a rare failure cause duplicate charges or unauthorized actions?')}</dd></div>
 <div><dt>${t('覆盖范围', 'Coverage')}</dt><dd>${t('现有解答是否遗漏了关键的触发条件或排查步骤？', 'Do existing answers miss a critical trigger or diagnostic step?')}</dd></div>
 <div><dt>${t('可验证性', 'Testability')}</dt><dd>${t('能否用日志、回执或回归测试确认问题已经解决？', 'Can logs, receipts or regression tests confirm the fix?')}</dd></div>
 </dl>
 <h3>${t('每周如何更新？', 'How do weekly updates work?')}</h3>
 <p>${t('每周复核新报告和实践案例，比较出错环节、触发条件和修复方法。排查路径相同的，补充到已有题目中。需要不同排查步骤或验证方法的，单独立题。', 'Each week we review new reports and case studies, comparing the failing step, trigger and fix. We add evidence to an existing entry when the diagnostic steps match. A distinct investigation or verification method warrants a separate entry.')}</p>
 <h3>${t('如何核对来源？', 'How do we assess sources?')}</h3>
 <p>${t('同一链接只计一次，可以被多道题引用。每条材料都注明查阅范围。故障报告直接对应题目的核心症状，相邻案例只涉及部分现象，技术文档和研究资料用于解释原理或提供验证方法。', 'Each URL counts once, even when several entries cite it. We record what we reviewed. Failure reports match the core symptom, related cases illustrate part of it, and technical documentation and research help explain mechanisms or tests.')}</p>
 <div class="rulelinks"><button data-tab="1" class="textLink">${icon('book')}${t('浏览来源目录', 'Browse sources')}</button><button data-tab="2" class="textLink">${icon('list')}${t('查看初始抽样汇总', 'View the initial sample summary')}</button></div>
 <h3>${t('怎样读这张图？', 'How to read the map')}</h3>
 <p>${t('等高线把同一领域的题目放在一起。亮点代表难题，周围的微点表示引用数量。金色菱形代表从解答中归纳的排查要点，点击后可沿连线找到适用的题目。', 'Contours group problems by domain. Bright dots represent problems, with a tiny dot for each citation. Select a gold diamond to see which problems share a check drawn from the answers.')}</p>
 <p>${t('连线来自编辑归纳或关键词匹配。虚线表示按关键词自动匹配的要点，题目详情会标注待复核。位置和面积为阅读布局服务。题目数量仅反映本期收录情况，不能用来估算故障发生率或比较项目质量。', 'Editors assign checks or suggest them through keyword matching. Dashed links indicate keyword matches awaiting review. The problem details flag these suggestions. Position and area serve the layout. Counts describe catalog coverage and cannot estimate incident rates or compare project quality.')}</p>
 <p>${ext(repo + '/blob/main/problems/catalog.json', t('查看题库原始数据', 'View catalog data'))}　·　${ext(repo + '/issues/new', t('提交新案例', 'Suggest a case'))}</p>`
    } else if (methodTab === 1) {
      const kinds = [...new Set(keys.map((k) => I[k][0]))]
      const github = (k) => I[k][1] === 'GitHub Issues'
      const nGit = keys.filter(github).length,
        nRelated = Q.filter((q) => q.r.some(github)).length,
        nDirect = Q.filter((q) => q.r.some((k) => github(k) && q.rel[k] === '故障报告')).length
      b.innerHTML = `<p class="lead">${t('每条来源具体支持什么？', 'What does each source support?')}</p>
 <p>${t('展开查看原始链接、查阅范围和所关联的题号。故障报告对应核心症状，相邻案例仅覆盖部分现象。引用资料不代表已独立复现，也不代表项目当前仍有该问题。', 'Expand a source for the original link, review scope and related questions. A failure report matches the core symptom. A related case covers only part of it. Citations do not establish independent reproduction or a current defect.')}</p>
 <details><summary>${t('来源构成与证据覆盖', 'Source breakdown and evidence coverage')}</summary>
 <p>${[...new Set(keys.map((k) => I[k][2]))].map((o) => esc(label(o)) + ' · ' + keys.filter((k) => I[k][2] === o).length).join('　/　')}</p>
 <p>${t(`${nGit} 条 GitHub Issue 关联 ${nRelated} 道题，其中 ${nDirect} 道题至少有一份报告直接对应核心症状。`, `${nGit} GitHub issues relate to ${nRelated} problems. For ${nDirect} of those problems, at least one report directly matches the core symptom.`)}</p></details>
 <div class="filters"><label class="search">${icon('search')}<input id="sfind" value="${esc(sourceQuery)}" placeholder="${t('搜索项目、题号或来源', 'Project, ID or source')}" aria-label="${t('搜索来源', 'Find sources')}"></label>
 ${options('kind', [['', t('全部类型', 'All types')], ...kinds.map((s) => [s, label(s) + ' · ' + keys.filter((k) => I[k][0] === s).length])], sourceKind, t('来源类型', 'Type'))}
 ${options('check', [['', t('全部查阅范围', 'Review scope')], ...[...new Set(keys.map((k) => I[k][3]))].map((s) => [s, label(s)])], sourceCheck, t('查阅范围', 'Review scope'))}</div>
 <div id="directory"></div>`
      $('#sfind').oninput = (e) => {
        sourceQuery = e.target.value
        directory()
      }
      $('#kind').onchange = (e) => {
        sourceKind = e.target.value
        directory()
      }
      $('#check').onchange = (e) => {
        sourceCheck = e.target.value
        directory()
      }
      directory()
    } else {
      const found = DATA.repos.reduce((total, row) => total + row[1], 0)
      const included = DATA.repos.reduce((total, row) => total + row[2], 0)
      const perRepo = 40, sampled = DATA.repos.length * perRepo
      b.innerHTML = `<p class="lead">${t('初始调研如何抽样？', 'How was the initial sample drawn?')}</p>
 <p>${t('以下是附件提供的历史调研汇总，与本版题库正式引用的来源不是同一口径。逐题使用的材料和查阅范围见「来源目录」。', 'These historical totals describe the initial study, not the set of references cited by the live catalog. See Sources for cited references and their review scope.')}</p>
 <div class="facts"><div><b>${found.toLocaleString('en-US')}</b>${t('检索到的 Issue', 'Issues found')}</div><div><b>${sampled}</b>${t('分层随机样本', 'Issues sampled')}</div><div><b>${included}</b>${t('纳入分析的报告', 'Reports included')}</div></div>
 <p>${t('调研记录覆盖 2026 年 11 月 23 日至 12 月 22 日（UTC）创建的 Issue，包含开放和已关闭状态。为避免大仓库主导结果，调研按项目分层，每个仓库取 40 条。纳入分析不代表已逐条独立复现。', 'The study covers open and closed issues created November 23 to December 22, 2026 (UTC). It sampled 40 issues per repository to limit the effect of repository size. Inclusion does not imply independent reproduction.')}</p>
 <table id="sampleSummary"><thead><tr>${[t('GitHub 仓库', 'Repository'), t('检索到', 'Found'), t('抽样', 'Sampled'), t('纳入', 'Included')].map((s) => '<th scope="col">' + s + '</th>').join('')}</tr></thead>
 <tbody>${DATA.repos.map(([name, n, used]) => `<tr><td>${ext('https://github.com/' + name + '/issues', esc(name))}</td><td>${n.toLocaleString('en-US')}</td><td>${perRepo}</td><td>${used}</td></tr>`).join('')}</tbody></table>`
    }
    if (focused) focus(focused) || focus(`[data-tab="${methodTab}"]`)
  }
  function directory() {
    const t = (a, b) => methodLang ? b : a
    const tr = (s) => esc(methodLang ? L[s] || s : s)
    const r = keys.filter((k) => {
      let f = I[k],
        str = [...S[k], f[1], tr(f[1]), ...Q.filter((q) => q.r.includes(k)).map((q) => q.i)]
          .join(' ')
          .toLowerCase()
      return (
        (!sourceKind || sourceKind === f[0]) &&
        (!sourceCheck || sourceCheck === f[3]) &&
        terms(sourceQuery).every((t) => str.includes(t))
      )
    })
    $('#directory').innerHTML =
      `<div class="meta">${r.length} / ${keys.length} ${t('条来源', 'sources')}</div>` +
      r
        .map((k) => {
          let f = I[k],
            qs = Q.filter((q) => q.r.includes(k))
          return `<details><summary>${esc(S[k][methodLang * 3])}<small>${tr(f[0])} · ${qs.map((q) => q.i).join(' / ')}</small></summary><p>${esc(f[4 + methodLang])}</p><small>${tr(f[1])} · ${tr(f[2])} · ${tr(f[3])}</small><p>${esc(f[6 + methodLang])}</p><p>${ext(S[k][2], t('查看原文', 'Open original'))}</p>${qs.map((q) => `<button data-q="${q.i}">${q.i} · ${tr(q.rel[k])}</button>`).join('')}</details>`
        })
        .join('')
  }
  $('#method').onclick = (e) => {
    if (e.target === $('#method')) {
      let b = e.target.getBoundingClientRect()
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        e.target.close()
    }
  }

  $('#method').onclose = lockScroll
  const observer = new ResizeObserver(() => {
    if (stage.clientWidth !== w || stage.clientHeight !== h) map()
  })
  observer.observe(stage)
  listen(window, 'resize', () => {
    closePick()
    controls()
  })
  return {
    openMethod,
    isOverlayOpen() {
      return wide || $('#method').open
    },
    sync(state) {
      group = state.group
      key = state.key
      project = state.project
      channel = state.channel
      query = state.query
      allowed = new Set(state.ids)
      active = null
      panelDismissed = false
      returnFocus = null
      reset()
      hideTip()
      closePick()
      refresh()
    },
    destroy() {
      listeners.abort()
      observer.disconnect()
      wide = false
      $('#method').onclose = null
      $('#method').close()
      $('#expandedMap').close()
      lockScroll()
      dom.replaceChildren()
    },
  }
}
