// Hit-test every board cell in a real browser: for each viewport × board state, elementFromPoint at
// the centre of each of the 81 tiles must land inside that tile (nothing covering it).
// Usage: node scripts/hit-test.ts [url]   (default http://localhost:4173/sudokjo/ — `npm run preview`)
// Browser: $BROWSER, else Edge/Chrome at their usual paths. Exits 1 and lists covered cells on failure.
// Talks to the browser over the DevTools protocol with Node's built-in WebSocket (no dependency).
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const URL_ = process.argv[2] ?? 'http://localhost:4173/sudokjo/'
const PORT = 9333
const VIEWPORTS = [
  [1904, 830],
  [1440, 900],
  [1280, 720],
  [390, 844],
] as const
// hint = how many times H is pressed (1: coach note open; 3: role tiles lifted, marks struck)
const STATES = [
  { name: 'tilted, coach empty', flat: false, hint: 0 },
  { name: 'tilted, hint open', flat: false, hint: 1 },
  { name: 'tilted, hint level 3', flat: false, hint: 3 },
  { name: 'flat, coach empty', flat: true, hint: 0 },
  { name: 'flat, hint open', flat: true, hint: 1 },
  { name: 'flat, hint level 3', flat: true, hint: 3 },
] as const

const CANDIDATES = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/microsoft-edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
]
const browserPath = CANDIDATES.find((p): p is string => !!p && existsSync(p))
if (!browserPath) throw new Error('No Edge/Chrome found; set BROWSER=/path/to/browser')

const profile = mkdtempSync(join(tmpdir(), 'sudokjo-hit-'))
const proc = spawn(
  browserPath,
  ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--disable-gpu',
    // Ubuntu 24.04 CI runners block Chrome's user-namespace sandbox (AppArmor)
    ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'],
  { stdio: 'ignore' },
)
/** The whole tree: on Windows killing the parent leaves Edge's child processes running. */
function killBrowser() {
  if (proc.exitCode !== null) return
  if (process.platform === 'win32' && proc.pid)
    spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' })
  else proc.kill()
}
process.on('exit', killBrowser) // also on a crash before the try below
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function pageSocket(): Promise<string> {
  for (let k = 0; k < 150; k++) {
    try {
      // our own fresh tab (Edge may start with other page targets, e.g. a welcome page)
      const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })
      const page = (await res.json()) as { webSocketDebuggerUrl?: string }
      if (page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl
    } catch {
      /* not up yet */
    }
    await wait(200)
  }
  throw new Error('browser did not start')
}

const ws = new WebSocket(await pageSocket())
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map<number, (v: { result?: unknown; error?: { message: string } }) => void>()
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(String(m.data)) as { id?: number; result?: unknown; error?: { message: string } }
  if (msg.id !== undefined) pending.get(msg.id)?.(msg)
})
async function send(method: string, params: object = {}): Promise<unknown> {
  const n = ++id
  ws.send(JSON.stringify({ id: n, method, params }))
  const r = await new Promise<{ result?: unknown; error?: { message: string } }>((res, rej) => {
    const timer = setTimeout(() => rej(new Error(`${method}: no reply in 15 s`)), 15000)
    pending.set(n, (v) => (clearTimeout(timer), pending.delete(n), res(v)))
  })
  if (r.error) throw new Error(`${method}: ${r.error.message}`)
  return r.result
}
async function evaluate<T>(expr: string): Promise<T> {
  const r = (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })) as
    { result: { value: T }; exceptionDetails?: { text: string; exception?: { description?: string } } }
  if (r.exceptionDetails)
    throw new Error(`eval: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text} in ${expr.slice(0, 80)}`)
  return r.result.value
}
async function until(expr: string, what: string): Promise<void> {
  for (let k = 0; k < 200; k++) {
    if (await evaluate<boolean>(expr)) return
    await wait(100)
  }
  throw new Error(`timed out waiting for ${what}`)
}

// Runs in the page: for every tile, which element is on top at its centre?
const PROBE = `(() => {
  const describe = (el) => {
    if (!el) return 'nothing'
    const parts = []
    for (let e = el; e && e !== document.body && parts.length < 4; e = e.parentElement) {
      const cls = typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).join('.') : ''
      parts.push(e.tagName.toLowerCase() + cls)
    }
    return parts.join(' < ')
  }
  return [...document.querySelectorAll('[role=gridcell]')].map((tile) => {
    const b = tile.getBoundingClientRect()
    const x = b.left + b.width / 2, y = b.top + b.height / 2
    const top = document.elementFromPoint(x, y)
    return { cell: tile.getAttribute('aria-label').split(',')[0], ok: tile.contains(top), x: Math.round(x), y: Math.round(y),
      offscreen: y < 0 || y > innerHeight || x < 0 || x > innerWidth, top: describe(top) }
  })
})()`

type Hit = { cell: string; ok: boolean; x: number; y: number; offscreen: boolean; top: string }
const failures: string[] = []
try {
  await send('Page.enable')
  await send('Runtime.enable')
  // a background tab gets throttled timers and frames: make ours the focused, visible one
  await send('Page.bringToFront')
  await send('Emulation.setFocusEmulationEnabled', { enabled: true })
  for (const [w, h] of VIEWPORTS) {
    for (const st of STATES) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 500 })
      await send('Emulation.setTouchEmulationEnabled', { enabled: w <= 500 })
      await send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: st.flat ? 'reduce' : 'no-preference' }],
      })
      // fresh start every time: load, wipe storage, reload (the marker proves the reload happened)
      await send('Page.navigate', { url: URL_ })
      await until(`location.href.startsWith(${JSON.stringify(URL_)}) && document.readyState === 'complete'`, 'app')
      // reload after replying (a reload inside the call can swallow the reply)
      await evaluate(`localStorage.clear(); window.__stale = 1; setTimeout(() => location.reload(), 0); true`)
      await until(`!window.__stale && !!document.querySelector('.home-level:not(:disabled)')`, 'home + puzzle bank')
      await evaluate(`document.querySelector('.home-level:not(:disabled)').click(); true`)
      await until(`document.querySelectorAll('[role=gridcell]').length === 81`, 'board')
      for (let k = 0; k < st.hint; k++) {
        await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true })); true`)
        await wait(150)
      }
      // diagnosis aid: HIT_CSS='...' injects a stylesheet before probing
      if (process.env.HIT_CSS)
        await evaluate(`(() => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(process.env.HIT_CSS)}; document.head.append(s); return true })()`)
      await wait(1200) // springs settle (tilt rest, coach sheet, hint lift)
      // diagnosis aid: HIT_SHOT=dir saves a PNG of each state
      if (process.env.HIT_SHOT) {
        const shot = (await send('Page.captureScreenshot', { format: 'png' })) as { data: string }
        const name = `${w}x${h}-${st.name.replace(/\W+/g, '-')}.png`
        writeFileSync(join(process.env.HIT_SHOT, name), Buffer.from(shot.data, 'base64'))
      }
      const hits = await evaluate<Hit[]>(PROBE)
      const bad = hits.filter((x) => !x.ok)
      const tag = `${w}×${h} ${st.name}`
      // the lazy 3D backdrop must be mounted (when allowed) and still never cover a cell
      const scene = await evaluate<string>(
        `document.querySelector('.scene canvas') ? '3D on' : '3D off'`,
      )
      console.log(`${bad.length === 0 ? 'ok  ' : 'FAIL'} ${tag} [${scene}]${bad.length ? `: ${bad.length} covered` : ''}`)
      for (const b of bad) {
        const line = `  ${b.cell} @${b.x},${b.y}${b.offscreen ? ' (off-screen)' : ''} → ${b.top}`
        console.log(line)
        failures.push(`${tag} ${line.trim()}`)
      }
    }
  }
} finally {
  ws.close()
  killBrowser()
  await wait(800)
  try {
    rmSync(profile, { recursive: true, force: true })
  } catch {
    /* browser may still hold files on Windows */
  }
}
if (failures.length) {
  console.log(`\n${failures.length} covered cell checks`)
  process.exit(1)
}
console.log('\nall 81 cells hit-testable in every state')
