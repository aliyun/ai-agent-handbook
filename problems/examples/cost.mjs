// #region cost
// One settled row per input task. Charges include all attempts, even failures.
export function summarize(ids, rows) {
  const remaining = new Set(ids)
  if (!ids.length || remaining.size !== ids.length) throw Error('invalid cohort')
  let total = 0, passed = 0
  for (const { id, accepted, charges } of rows) {
    if (!remaining.delete(id) || typeof accepted !== 'boolean' ||
        !Array.isArray(charges) || !charges.length) throw Error('invalid row')
    for (const charge of charges) {
      if (!Number.isSafeInteger(charge) || charge < 0) throw Error('invalid charge')
      total += charge
      if (!Number.isSafeInteger(total)) throw Error('total overflow')
    }
    if (accepted) passed++
  }
  if (remaining.size) throw Error('missing tasks')
  return { total, passed, unit: passed ? total / passed : null }
}
// #endregion cost

export function simulate(retried, failed) {
  if (![retried, failed].every(Number.isInteger) ||
      failed < 0 || failed > retried || retried > 10) throw Error('invalid counts')
  const ids = Array.from({ length: 10 }, (_, index) => index)
  return summarize(ids, ids.map(id => ({
    id, accepted: id >= failed,
    charges: id < retried ? [2, 2, 8, 2] : [2, 2],
  })))
}
