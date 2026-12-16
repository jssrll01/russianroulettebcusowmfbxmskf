import { useState } from 'react'
import { save } from '../game'
import { prefs, applyLook } from '../prefs'
import { Tools } from '../extras'
const rows = [['countdown', 'Countdown seconds', [2, 3, 5]], ['speed', 'Spin seconds', [1.5, 3, 4.5]],
  ['wheel', 'Wheel style', ['silver', 'crimson', 'matte']], ['layout', 'Layout', ['roomy', 'compact']],
  ['sound', 'Sound', [true, false]], ['vibe', 'Vibration', [true, false]],
  ['odds', 'Show odds', [true, false]], ['shuffle', 'Shuffle turn order', [true, false]], ['awake', 'Keep screen awake', [true, false]],
  ['pulse', 'Suspense pulse', [true, false]], ['tapDial', 'Tap wheel to spin', [true, false]], ['volume', 'Volume', ['low', 'mid', 'high']],
  ['tone', 'Tone', ['sine', 'triangle', 'square']], ['text', 'Text size', ['normal', 'large']], ['motion', 'Motion', ['full', 'calm']]]
export default function Settings() {
  const [p, setP] = useState(prefs)
  const [sure, setSure] = useState(false)
  const set = (k, v) => { const n = { ...p, [k]: v }; setP(n); save('prefs', n); applyLook(n) }
  const wipe = () => {
    if (!sure) return setSure(true)
    Object.keys(localStorage).filter(k => k.startsWith('rr_')).forEach(k => localStorage.removeItem(k))
    location.reload()
  }
  return <main className="page"><h1>Settings</h1>
    {rows.map(([k, label, opts]) => <div key={k}><p>{label}</p><div className="seg">
      {opts.map(v => <button key={String(v)} aria-pressed={p[k] === v} onClick={() => set(k, v)}>
        {v === true ? 'On' : v === false ? 'Off' : v}</button>)}</div></div>)}
    <Tools />
    <button onClick={wipe}>{sure ? 'Tap again to erase everything' : 'Erase all data'}</button>
  </main>
}
