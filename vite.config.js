import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
const sw = { name: 'sw', generateBundle(_, b) {
  const files = ['/', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png',
    ...Object.keys(b).filter(f => f !== 'index.html').map(f => '/' + f)]
  this.emitFile({ type: 'asset', fileName: 'sw.js', source: `
const C='rr-${Date.now()}',F=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return
e.respondWith(q.mode==='navigate'?fetch(q).catch(()=>caches.match('/')):caches.match(q).then(r=>r||fetch(q)))})` })
} }
export default defineConfig({ plugins: [react(), sw] })
