import { useState } from 'react'
import { load, save } from '../game'
export default function Stats() {
  const [stats, setStats] = useState(() => load('stats', {}, v => v && typeof v === 'object'))
  const [hist, setHist] = useState(() => load('history', [], Array.isArray))
  const [sure, setSure] = useState('')
  const [find, setFind] = useState('')
  const [byName, setByName] = useState(false)
  const all = Object.entries(stats)
  const list = all.filter(([n]) => n.toLowerCase().includes(find.toLowerCase()))
    .sort((a, b) => byName ? a[0].localeCompare(b[0]) : b[1].wins - a[1].wins)
  const clear = () => {
    if (sure !== '*') return setSure('*')
    save('stats', {}); save('history', []); setStats({}); setHist([]); setSure('')
  }
  const drop = n => {
    if (sure !== 'p' + n) return setSure('p' + n)
    const next = { ...stats }; delete next[n]; save('stats', next); setStats(next); setSure('')
  }
  return <main className="page"><h1>Stats</h1>
    {!all.length && <p>Finish a match to see players here.</p>}
    {hist.length > 0 && <p>{hist.length} recent matches, {(hist.reduce((s, h) => s + h.rounds, 0) / hist.length).toFixed(1)} rounds on average, longest {Math.max(...hist.map(h => h.rounds))}.</p>}
    {all.length > 0 && <><input placeholder="Search players" value={find} onChange={e => setFind(e.target.value)} />
      <button onClick={() => setByName(!byName)}>Sorted by {byName ? 'name' : 'wins'}</button></>}
    {list.map(([n, s]) => <div className="row" key={n}><b>{n}</b>
      <span>{s.wins} of {s.games} ({Math.round(100 * s.wins / s.games)}%)</span>
      <button onClick={() => drop(n)}>{sure === 'p' + n ? 'Confirm' : 'Remove'}</button></div>)}
    {hist.length > 0 && <h2>Recent matches</h2>}
    {hist.map(h => <div className="row" key={h.at}><span>{h.winner}, {h.rounds} rounds</span>
      <span>{new Date(h.at).toLocaleDateString()}</span></div>)}
    {all.length > 0 && <button onClick={clear}>{sure === '*' ? 'Tap again to clear' : 'Clear stats'}</button>}
  </main>
}
