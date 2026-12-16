import { useState } from 'react'
export function Rules() {
  const [open, setOpen] = useState(false)
  return <><button aria-expanded={open} onClick={() => setOpen(!open)}>How to play</button>
    {open && <p>Take turns spinning. Landing on a hidden out slot removes you from the match. Safe slots are used up, so the odds rise. Each elimination starts a new round.</p>}</>
}
export function Tools() {
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const copy = () => {
    const data = Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('rr_')))
    navigator.clipboard.writeText(JSON.stringify(data)).then(() => setMsg('Backup copied')).catch(() => setMsg('Copy was blocked'))
  }
  const restore = () => {
    try {
      const d = Object.entries(JSON.parse(text)).filter(([k, v]) => k.startsWith('rr_') && JSON.parse(v) !== undefined)
      if (!d.length) throw 0
      d.forEach(([k, v]) => localStorage.setItem(k, v))
      location.reload()
    } catch { setMsg('That backup is not valid') }
  }
  return <>
    <button onClick={() => { localStorage.removeItem('rr_prefs'); location.reload() }}>Reset settings</button>
    <button onClick={copy}>Copy backup</button>
    <input placeholder="Paste backup here" value={text} onChange={e => setText(e.target.value)} />
    <button onClick={restore}>Restore backup</button>
    <p aria-live="polite">{msg}</p>
  </>
}
