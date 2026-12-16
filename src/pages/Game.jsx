import { useEffect, useState } from 'react'
import { RotateCw, X, Trophy, ShieldCheck, CircleSlash } from 'lucide-react'
import { spin, resolve, odds, newMatch } from '../game'

export default function Game({ match: m, update, quit }) {
  const [count, setCount] = useState(0)
  const busy = m.pending !== null
  useEffect(() => {
    if (!busy) return
    let n = 3
    setCount(n)
    const t = setInterval(() => {
      n -= 1
      setCount(n)
      if (n <= 0) { clearInterval(t); update(resolve) }
    }, 1000)
    return () => clearInterval(t)
  }, [busy])
  const won = m.winner !== null
  return <main className="page center">
    <header><span>Round {m.round}</span><button aria-label="Quit match" onClick={quit}><X size={20} /></button></header>
    <h2>{won ? m.names[m.winner] + ' wins' : m.names[m.alive[m.turn]]}</h2>
    <div className="dial">
      <i className="pin" />
      <div className="ring" style={{ transform: `rotate(${m.rotation}deg)` }}>
        {[...Array(m.slots).keys()].map(i =>
          <span key={i} className={m.used.includes(i) ? 'used' : ''}
            style={{ '--a': i * 360 / m.slots + 'deg' }}>{i + 1}</span>)}
      </div>
      <strong key={count}>{busy ? count || '' : won ? <Trophy size={48} /> : odds(m) + '%'}</strong>
    </div>
    <div className="note" aria-live="polite">
      {m.last && <p className={m.last.out ? 'out' : 'safe'}>
        {m.last.out ? <CircleSlash size={20} /> : <ShieldCheck size={20} />}
        {m.last.name} is {m.last.out ? 'eliminated' : 'safe'}</p>}
      {!won && !busy && <p>Chance of being eliminated: {odds(m)}%</p>}
    </div>
    <div className="chips">{m.names.map((n, i) =>
      <em key={i} className={m.alive.includes(i) ? '' : 'gone'}>{n}</em>)}</div>
    {won
      ? <><button className="main" onClick={() => update(() => newMatch(m.names, m.slots, m.outs))}><RotateCw size={18} />Rematch</button>
          <button onClick={quit}>New setup</button></>
      : <button className="main" disabled={busy} onClick={() => update(spin)}><RotateCw size={18} />Spin</button>}
  </main>
}
