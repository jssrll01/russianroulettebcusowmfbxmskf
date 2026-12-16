import { useState } from 'react'
import { load, save } from '../game'
export default function Stats() {
  const [stats, setStats] = useState(() => load('stats', {}, v => v && typeof v === 'object'))
  const [hist, setHist] = useState(() => load('history', [], Array.isArray))
  const [sure, setSure] = useState(false)
  const list = Object.entries(stats).sort((a, b) => b[1].wins - a[1].wins)
  const clear = () => {
    if (!sure) return setSure(true)
    save('stats', {}); save('history', []); setStats({}); setHist([]); setSure(false)
  }
  return <main className="page"><h1>Stats</h1>
    {!list.length && <p>Finish a match to see players here.</p>}
    {list.map(([n, s]) => <div className="row" key={n}><b>{n}</b>
      <span>{s.wins} of {s.games} won ({Math.round(100 * s.wins / s.games)}%)</span></div>)}
    {hist.length > 0 && <h2>Recent matches</h2>}
    {hist.map(h => <div className="row" key={h.at}><span>{h.winner}, {h.rounds} rounds</span>
      <span>{new Date(h.at).toLocaleDateString()}</span></div>)}
    {list.length > 0 && <button onClick={clear}>{sure ? 'Tap again to clear' : 'Clear stats'}</button>}
  </main>
}
