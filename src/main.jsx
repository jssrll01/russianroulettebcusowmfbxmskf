import { Component, lazy, Suspense, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { load, save } from './game'
import './style.css'
import { Play, BarChart3, Settings2 } from 'lucide-react'
import { prefs } from './prefs'
const Stats = lazy(() => import('./pages/Stats'))
const Settings = lazy(() => import('./pages/Settings'))
document.body.dataset.layout = prefs().layout
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js')
const Setup = lazy(() => import('./pages/Setup'))
const Game = lazy(() => import('./pages/Game'))

const stop = e => { if (!e.target.closest?.('input')) e.preventDefault() }
for (const t of ['contextmenu', 'selectstart', 'gesturestart', 'dblclick']) document.addEventListener(t, stop)
document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase()
  if (k === 'f12' || ((e.ctrlKey || e.metaKey) && (k === 'u' || ((e.shiftKey || e.altKey) && 'ijc'.includes(k))))) e.preventDefault()
})

const valid = m => m && Array.isArray(m.names) && Array.isArray(m.alive) && Array.isArray(m.used) &&
  Array.isArray(m.marked) && m.alive.length > 0 && m.slots >= 4 && m.used.length < m.slots

function App() {
  const [match, setMatch] = useState(() => load('match', null, valid))
  useEffect(() => save('match', match), [match])
  const [tab, setTab] = useState(0)
  const update = fn => setMatch(m => m && fn(m))
  return <Suspense fallback={<main className="page"><div className="skel" /><div className="skel tall" /></main>}>
    {match ? <Game match={match} update={update} quit={() => setMatch(null)} /> : <>
      {tab === 0 ? <Setup onStart={setMatch} /> : tab === 1 ? <Stats /> : <Settings />}
      <nav>{[[Play, 'Play'], [BarChart3, 'Stats'], [Settings2, 'Settings']].map(([I, t], i) =>
        <button key={t} aria-pressed={tab === i} onClick={() => setTab(i)}><I size={20} />{t}</button>)}</nav>
    </>}
  </Suspense>
}

class Guard extends Component {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() {
    if (!this.state.bad) return this.props.children
    return <main className="page"><h2>The game could not load</h2>
      <button className="main" onClick={() => { save('match', null); location.reload() }}>Reset match</button></main>
  }
}
createRoot(document.getElementById('root')).render(<Guard><App /></Guard>)
