import { useState } from 'react'
import { Plus, Minus, Play } from 'lucide-react'
import { load, save, newMatch } from '../game'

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
  const start = () => {
    const names = Array.from({ length: c.count }, (_, i) => name(i).trim() || 'Player ' + (i + 1))
    const unique = names.map((n, i) => names.indexOf(n) === i ? n : n + ' ' + (i + 1))
    onStart(newMatch(unique, c.slots, c.outs))
  }
  return <main className="page">
    <h1>Russian Roulette</h1>
    <p>Pass the phone. Last player standing wins.</p>
    <Step label="Players" value={c.count} min={2} max={8} onChange={count => set({ count })} />
    <Step label="Slots" value={c.slots} min={4} max={12} onChange={slots => set({ slots, outs: Math.min(c.outs, slots - 1) })} />
    <Step label="Out slots" value={c.outs} min={1} max={c.slots - 1} onChange={outs => set({ outs })} />
    {Array.from({ length: c.count }, (_, i) =>
      <input key={i} maxLength={14} placeholder={'Player ' + (i + 1)} value={name(i)}
        onChange={e => { const names = [...c.names]; names[i] = e.target.value; set({ names }) }} />)}
    <button className="main" onClick={start}><Play size={18} />Start match</button>
  </main>
}
