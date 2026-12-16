import { Star, Crown, Zap, Moon, Anchor, Gem, Flame, Leaf } from 'lucide-react'
import { load } from './game'
export const defaults = { countdown: 3, speed: 3, wheel: 'silver', layout: 'roomy', sound: true, vibe: true, odds: true, shuffle: false, awake: true, pulse: true, tapDial: true, volume: 'mid', tone: 'sine', text: 'normal', motion: 'full' }
export const prefs = () => ({ ...defaults, ...load('prefs', {}) })
export const applyLook = p => Object.assign(document.body.dataset, { layout: p.layout, text: p.text, motion: p.motion })
const icons = [Star, Crown, Zap, Moon, Anchor, Gem, Flame, Leaf]
const colors = ['#eef0f4', '#e0586f', '#aeb2bb', '#c22743', '#d8c9cc', '#f08a9b', '#8f96a8', '#b86b78']
export function Avatar({ k = 0 }) { const I = icons[k % 8]; return <I size={18} color={colors[k % 8]} /> }
let ac
export function beep(p, f) {
  if (!p.sound) return
  try {
    ac ||= new AudioContext()
    const o = ac.createOscillator(), g = ac.createGain()
    o.frequency.value = f; o.type = p.tone; g.gain.setValueAtTime({ low: .03, mid: .08, high: .25 }[p.volume] || .08, ac.currentTime)
    g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .25)
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .25)
  } catch {}
}
