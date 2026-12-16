import { useEffect, useState } from 'react'
import { RotateCw, X, Trophy, ShieldCheck, CircleSlash } from 'lucide-react'
import { spin, resolve, odds, newMatch } from '../game'
import { prefs, beep, Avatar } from '../prefs'

export default function Game({ match: m, update, quit }) {
  const [count, setCount] = useState(0)
  const busy = m.pending !== null
  const p = prefs()
  const [leaving, setLeaving] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    let w
    const on = () => { if (p.awake && !document.hidden) navigator.wakeLock?.request('screen').then(x => { w = x }).catch(() => {}) }
    on(); document.addEventListener('visibilitychange', on)
    return () => { document.removeEventListener('visibilitychange', on); w?.release() }
  }, [])
  const share = () => {
    const text = `${m.names[m.winner]} won Russian Roulette after ${m.round} rounds`
    if (navigator.share) navigator.share({ text }).catch(() => {})
    else navigator.clipboard.writeText(text).then(() => setCopied(true)).catch(() => {})
  }
  useEffect(() => {
    if (!busy) return
    let n = p.countdown
    setCount(n)
    const t = setInterval(() => {
      n -= 1; if (n > 0) beep(p, 520)
      setCount(n)
      if (n <= 0) { clearInterval(t); const lost = m.marked.includes(m.pending); beep(p, lost ? 180 : 880)
        if (p.vibe) navigator.vibrate?.(lost ? [120, 60, 120] : 40); update(resolve) }
    }, 1000)
    return () => clearInterval(t)
  }, [busy])
  const won = m.winner !== null
  return <main className="page center">
    <header><span>Round {m.round}</span><button aria-label="Quit match" onClick={() => leaving ? quit() : setLeaving(true)}>{leaving ? 'Tap to quit' : <X size={20} />}</button></header>
    <h2>{won ? m.names[m.winner] + ' wins' : m.names[m.alive[m.turn]]}</h2>
    <div className={'dial' + (busy && p.pulse ? ' pulse' : '')} onClick={() => p.tapDial && !busy && !won && update(spin)}>
      <i className="pin" />
      <div className={"ring " + p.wheel} style={{ transform: `rotate(${m.rotation}deg)`, transitionDuration: Math.min(p.speed, p.countdown - .2) + "s" }}>
        {[...Array(m.slots).keys()].map(i =>
          <span key={i} className={m.used.includes(i) ? 'used' : ''}
            style={{ '--a': i * 360 / m.slots + 'deg' }}>{i + 1}</span>)}
      </div>
      <strong key={count}>{busy ? count || '' : won ? <Trophy size={48} /> : p.odds ? odds(m) + '%' : 'Go'}</strong>
    </div>
    <div className="note" aria-live="polite">
      {m.last && <p className={m.last.out ? 'out' : 'safe'}>
        {m.last.out ? <CircleSlash size={20} /> : <ShieldCheck size={20} />}
        {m.last.name} is {m.last.out ? 'eliminated' : 'safe'}</p>}
      {p.odds && !won && !busy && <p>Chance of being eliminated: {odds(m)}%</p>}
    </div>
    {!won && <p>Next: {m.names[m.alive[(m.turn + 1) % m.alive.length]]}. Spins: {m.spins || 0}</p>}
    {m.outOrder?.length > 0 && <p>Out so far: {m.outOrder.join(', ')}</p>}
    <div className="chips">{m.names.map((n, i) =>
      <em key={i} className={m.alive.includes(i) ? '' : 'gone'}><Avatar k={m.looks?.[i]} /> {n}</em>)}</div>
    {won
      ? <><button className="main" onClick={() => update(() => ({ ...newMatch(m.names, m.slots, m.outs), looks: m.looks }))}><RotateCw size={18} />Rematch</button>
          <button onClick={share}>{copied ? 'Copied' : 'Share result'}</button>
          <button onClick={quit}>New setup</button></>
      : <button className="main" disabled={busy} onClick={() => update(spin)}><RotateCw size={18} />Spin</button>}
  </main>
}
