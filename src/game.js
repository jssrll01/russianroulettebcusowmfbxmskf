export const load = (k, d, ok = v => v != null) => {
  try { const v = JSON.parse(localStorage.getItem('rr_' + k)); return ok(v) ? v : d } catch { return d }
}
export const save = (k, v) => { try { localStorage.setItem('rr_' + k, JSON.stringify(v)) } catch {} }
export const rand = n => {
  const a = new Uint32Array(1), max = Math.floor(4294967296 / n) * n
  do crypto.getRandomValues(a); while (a[0] >= max)
  return a[0] % n
}
const pickOuts = (slots, n) => {
  const pool = [...Array(slots).keys()]
  return Array.from({ length: n }, () => pool.splice(rand(pool.length), 1)[0])
}
export const newMatch = (names, slots, outs) => ({
  names, slots, outs, alive: names.map((_, i) => i), turn: 0, round: 1,
  used: [], marked: pickOuts(slots, outs), pending: null, last: null, rotation: 0, winner: null
})
export const odds = m => Math.round(100 * m.outs / (m.slots - m.used.length))
export const spin = m => {
  if (m.pending !== null || m.winner !== null) return m
  const free = [...Array(m.slots).keys()].filter(i => !m.used.includes(i))
  const slot = free[rand(free.length)]
  const target = (360 - slot * 360 / m.slots) % 360
  const rotation = m.rotation - (m.rotation % 360) + 1440 + target
  return { ...m, spins: (m.spins || 0) + 1, pending: slot, last: null, rotation }
}
const record = m => {
  const s = load('stats', {}, v => v && typeof v === 'object')
  m.names.forEach((n, i) => {
    const p = s[n] || { games: 0, wins: 0 }
    s[n] = { games: p.games + 1, wins: p.wins + (i === m.winner ? 1 : 0) }
  })
  save('stats', s)
  const h = load('history', [], Array.isArray)
  save('history', [{ at: Date.now(), names: m.names, winner: m.names[m.winner], rounds: m.round }, ...h].slice(0, 50))
}
export const resolve = m => {
  if (m.pending === null) return m
  const out = m.marked.includes(m.pending), who = m.alive[m.turn]
  const last = { name: m.names[who], out }
  if (!out) return { ...m, used: [...m.used, m.pending], pending: null, last, turn: (m.turn + 1) % m.alive.length }
  const alive = m.alive.filter(i => i !== who)
  const next = { ...m, outOrder: [...(m.outOrder || []), last.name], alive, pending: null, last, turn: m.turn % alive.length, used: [],
    marked: pickOuts(m.slots, m.outs), round: alive.length > 1 ? m.round + 1 : m.round,
    winner: alive.length === 1 ? alive[0] : null }
  if (next.winner !== null) record(next)
  return next
}
