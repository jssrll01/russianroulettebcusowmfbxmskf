import { useState } from 'react'
import { Plus, Minus, Play } from 'lucide-react'
import { load, save, newMatch, rand } from '../game'
import { prefs, Avatar } from '../prefs'
import { Rules } from '../extras'

function Step({ label, value, min, max, onChange }) {
  return <div className="row"><span>{label}</span><div className="step">
    <button aria-label={'Less ' + label} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={18} /></button>
    <b>{value}</b>
    <button aria-label={'More ' + label} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={18} /></button>
  </div></div>
}

export default function Setup({ onStart }) {
  const [c, setC] = useState(() => load('setup', { count: 2, slots: 6, outs: 1, names: [] },
    v => v && Array.isArray(v.names) && v.count >= 2 && v.count <= 8 && v.slots >= 4 && v.slots <= 12 && v.outs >= 1 && v.outs < v.slots))
  const set = p => setC(o => { const n = { ...o, ...p }; save('setup', n); return n })
  const name = i => c.names[i] ?? ''
  const look = i => c.looks?.[i] ?? i
  const start = () => {
    const names = Array.from({ length: c.count }, (_, i) => name(i).trim() || 'Player ' + (i + 1))
    const unique = names.map((n, i) => names.indexOf(n) === i ? n : n + ' ' + (i + 1))
    const pool = unique.map((n, i) => [n, look(i)])
    if (prefs().shuffle) for (let i = pool.length - 1; i > 0; i--) { const j = rand(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]] }
    onStart({ ...newMatch(pool.map(x => x[0]), c.slots, c.outs), looks: pool.map(x => x[1]) })
  }
  return <main className="page">
    <h1>Russian Roulette</h1>
    <p>Pass the phone. Last player standing wins.</p>
    <Rules />
    <div className="seg">{[['Classic', 6, 1], ['Tense', 6, 2], ['Marathon', 12, 1], ['Sudden', 6, 4]].map(([t, slots, outs]) =>
      <button key={t} aria-pressed={c.slots === slots && c.outs === outs} onClick={() => set({ slots, outs })}>{t}</button>)}</div>
    <Step label="Players" value={c.count} min={2} max={8} onChange={count => set({ count })} />
    <Step label="Slots" value={c.slots} min={4} max={12} onChange={slots => set({ slots, outs: Math.min(c.outs, slots - 1) })} />
    <Step label="Out slots" value={c.outs} min={1} max={c.slots - 1} onChange={outs => set({ outs })} />
    {Array.from({ length: c.count }, (_, i) =>
      <div className="row" key={i}><button aria-label="Change icon and color" onClick={() => {
        const looks = Array.from({ length: 8 }, (_, j) => look(j)); looks[i] = (looks[i] + 1) % 8; set({ looks }) }}><Avatar k={look(i)} /></button>
      <input maxLength={14} placeholder={'Player ' + (i + 1)} value={name(i)}
        onChange={e => { const names = [...c.names]; names[i] = e.target.value; set({ names }) }} /></div>)}
    <div className="seg">
      <button onClick={() => { const pool = ['Ace', 'Nova', 'Rook', 'Echo', 'Blaze', 'Orbit', 'Sage', 'Flint', 'Vale', 'Onyx']
        set({ names: Array.from({ length: c.count }, () => pool.splice(rand(pool.length), 1)[0]) }) }}>Random names</button>
      <button onClick={() => set({ names: [] })}>Clear names</button></div>
    <button className="main" onClick={start}><Play size={18} />Start match</button>
  </main>
}
