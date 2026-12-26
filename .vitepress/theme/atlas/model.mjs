import checks from './checks.json' with { type: 'json' }
import design from './design.json' with { type: 'json' }
import labels from './labels.json' with { type: 'json' }
import sample from './initial-sample.json' with { type: 'json' }

// Editorial overrides always take precedence. The rules below only suggest
// connections when no review has been recorded. Keys are stable across locales.
const rules = {
  receipt: /回执|查单|对账|receipt|reconcil/i,
  arguments:
    /参数校验|参数类型|入参|必填字段|字段类型|参数缺失|arguments?|parameter validation|required field/i,
  completion:
    /终态|完成状态|结果未知|任务完成|假成功|terminal state|unknown outcome|false success|completion status/i,
  recovery:
    /检查点|断点|恢复执行|任务恢复|状态恢复|重启后|持久化|checkpoint|resume|restor(?:e|ing) state|recovery/i,
  correlation: /业务号|调用号|操作号|请求号|关联标识|(?:request|operation|call|branch|correlation)[ _-]?id/i,
  access: /权限|鉴权|授权|越权|访问控制|permission|authoriz|access control|privilege/i,
  retrieval: /检索|召回|向量库|retriev|recall|vector store/i,
  context: /上下文|交接|记忆|context|handoff|memory/i,
  protocol: /协议|工具声明|消息格式|事件顺序|protocol|tool schema|message format|event order|\bmcp\b/i,
  evidence: /证据|原始记录|原始查询|可重执行|来源核验|evidence|grounding|citation/i,
  tracing: /链路|追踪|时间线|调用栈|trace|tracing|timeline|\bspan\b/i,
  budget: /预算|成本|计费|费用|budget|billing|costs?|token usage/i,
  comparison: /基线|对照|对比实验|baseline|controlled comparison|a\/b test/i,
  acceptance: /验收|阈值|评分|标准答案|评测|判分|acceptance|threshold|scoring|ground truth|evaluation/i,
  version: /版本|环境差异|依赖冲突|version|dependency conflict|release mismatch/i,
  isolation: /隔离|租户|脱敏|跨用户|isolation|tenant|redact/i,
  risk: /人工核验|人工审批|人工接管|阻断|熔断|human review|manual approval|circuit break|escalation/i,
  idempotency:
    /幂等|去重|重复(?:写入|扣款|退款|提交|执行|消费)|idempoten|deduplicat|duplicate (?:write|charge|refund|request)/i,
}

export function resolveChecks(q, en, englishTitle) {
  const reviewed = checks.filter((m) => m.ids.includes(q.id)).map((m) => m.key)
  const auto = q.atlasChecks === undefined && !reviewed.length
  const text = [q.title, q.first, q.test, q.terms, englishTitle, en.first, en.test, en.terms]
    .join(' ')
    .normalize('NFKC')
  const selected =
    q.atlasChecks !== undefined ? q.atlasChecks : (auto ? checks.filter((m) => rules[m.key].test(text)).map((m) => m.key) : reviewed)
  if (
    !Array.isArray(selected) ||
    new Set(selected).size !== selected.length ||
    selected.some((key) => !checks.some((m) => m.key === key))
  ) {
    throw new Error(`${q.id}: invalid or duplicate atlasChecks`)
  }
  return { auto, keys: selected.map((key) => checks.findIndex((m) => m.key === key)) }
}

function short(text, size) {
  return text.length <= size ? text : text.slice(0, size - 1) + '…'
}

// Preserve the chosen composition at the current scale. Fill the largest
// remaining gaps deterministically when a domain receives new questions.
function slotsFor(seed, count) {
  const slots = seed.slice(0, count)
  const candidates = []
  for (let x = -115; x <= 115; x += 10) {
    for (let y = -50; y <= 50; y += 10) {
      if ((Math.abs(y) >= 35 || Math.abs(x) >= 100) && !slots.some(([u, v]) => x === u && y === v))
        candidates.push([x, y])
    }
  }
  while (slots.length < count && candidates.length) {
    let best = 0,
      max = -1
    candidates.forEach(([x, y], index) => {
      let score = Math.hypot(x, y)
      for (const [u, v] of slots) score = Math.min(score, Math.hypot(x - u, y - v))
      if (score > max) {
        best = index
        max = score
      }
    })
    slots.push(candidates.splice(best, 1)[0])
  }
  // Very dense domains still have a distinct position for each question.
  if (slots.length < count) {
    const columns = Math.ceil(count / 2)
    return Array.from({ length: count }, (_, i) => [
      -118 + ((i % columns) * 236) / columns,
      i < columns ? -45 : 45,
    ])
  }
  return slots
}

export function buildAtlas(catalog, english, answers, titles) {
  const groups = catalog.topics.map(({ name }) => [name, english.topics[name]])
  const mechanisms = checks.map((m) => ({ ...m, ids: [] }))
  const qs = [...catalog.questions]
    .sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)))
    .map((q) => {
      const g = groups.findIndex(([name]) => name === q.topic)
      const slug = answers[q.id]?.slug
      const en = english.questions[q.id]
      if (g < 0 || !slug || !titles[slug] || !en || !/^Q\d{2,}$/.test(q.id))
        throw new Error(`Incomplete atlas entry ${q.id}`)
      const t = [q.title, titles[slug]]
      const { auto, keys } = resolveChecks(q, en, t[1])
      for (const k of keys) mechanisms[k].ids.push(q.id)
      return {
        i: q.id,
        g,
        t,
        slug,
        auto,
        keys,
        s: labels[q.id] ?? [short(t[0], 9), short(t[1], 22)],
        first: [q.first, en.first],
        test: [q.test, en.test],
        r: q.refs.map((ref) => ref.key),
        rel: Object.fromEntries(q.refs.map((ref) => [ref.key, ref.rel])),
      }
    })
  const src = Object.create(null),
    info = Object.create(null)
  const englishProjects = new Map()
  for (const [k, s] of Object.entries(english.sources))
    if (s.project && catalog.sources[k]) englishProjects.set(catalog.sources[k].project, s.project)
  for (const [k, s] of Object.entries(catalog.sources)) {
    const en = english.sources[k] ?? {}
    const url = new URL(s.url)
    if (url.protocol !== 'https:' || url.username || url.password)
      throw new Error(`Invalid atlas source ${k}`)
    src[k] = [s.label, s.project, url.href, en.label ?? s.label, englishProjects.get(s.project) ?? s.project]
    info[k] = [s.kind, s.channel, s.origin, s.verification, s.note, en.note ?? s.note, s.scope, en.scope ?? s.scope]
  }
  const styles = catalog.topics.map(({ icon }) => design.find((d) => d.icon === icon))
  const order = groups
    .map((_, g) => g)
    .sort(
      (a, b) =>
        (styles[a] ? design.indexOf(styles[a]) : design.length) -
        (styles[b] ? design.indexOf(styles[b]) : design.length),
    )
  const layout = order.map((g) => [
    g,
    ...(styles[g]?.center ?? [0, 0]),
    slotsFor(styles[g]?.slots ?? [], qs.filter((q) => q.g === g).length),
  ])
  return {
    date: catalog.asOf,
    qs,
    groups,
    src,
    info,
    mechanisms,
    layout,
    labels: { ...english.labels, ...english.channels },
    originalGrid: groups.length === design.length && new Set(styles.filter(Boolean)).size === design.length,
    palette: styles.map((d, g) => d?.color ?? `hsl(${(g * 137) % 360} 88% 76%)`),
    names: styles.map((d, g) => d?.name ?? short(groups[g][1], 18)),
    mini: styles.map((d, g) => [groups[g][0], d?.small ?? short(groups[g][1], 12)]),
    men: checks.map((m) => m.short),
    gold: checks.map((m) => m.anchor),
    repos: sample.repos,
  }
}
