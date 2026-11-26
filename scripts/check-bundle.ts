// After `npm run build`: the JS the page loads up front (entry + modulepreloads in dist/index.html)
// must stay < 200 KB gzip and must not contain three.js — the 3D scene has to be its own lazy chunk.
// Usage: node scripts/check-bundle.ts   (exits 1 on failure)
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const DIST = 'dist'
const LIMIT_KB = 200
const html = readFileSync(join(DIST, 'index.html'), 'utf8')
const initial = [...html.matchAll(/(?:src|href)="\/sudokjo\/(assets\/[^"]+\.js)"/g)].map((m) => m[1])
const all = readdirSync(join(DIST, 'assets')).filter((f) => f.endsWith('.js'))

// three.js leaves this string in any chunk that contains its renderer
const isThree = (src: string) => src.includes('WebGLRenderer')
const gz = (f: string) => gzipSync(readFileSync(join(DIST, f))).length / 1024

let fail = false
let total = 0
for (const f of initial) {
  const kb = gz(f)
  total += kb
  const three = isThree(readFileSync(join(DIST, f), 'utf8'))
  console.log(`initial  ${f}  ${kb.toFixed(1)} KB gz${three ? '  ← contains three.js' : ''}`)
  if (three) fail = true
}
const lazy = all.filter((f) => !initial.includes(`assets/${f}`))
const threeChunks = lazy.filter((f) => isThree(readFileSync(join(DIST, 'assets', f), 'utf8')))
for (const f of lazy) console.log(`lazy     assets/${f}  ${gz(join('assets', f)).toFixed(1)} KB gz`)
console.log(`initial JS total ${total.toFixed(1)} KB gz (limit ${LIMIT_KB})`)
if (total >= LIMIT_KB) fail = true
if (threeChunks.length === 0) console.log('note: no lazy chunk contains three.js (scene not built?)')
if (fail) {
  console.log('FAIL')
  process.exit(1)
}
console.log('ok')
