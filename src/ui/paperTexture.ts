// Newsprint texture: paper grain (SVG feTurbulence) + very faint halftone dots, rendered ONCE to a
// small PNG and installed as ONE stylesheet rule (background-image on tray + tiles). Never a live
// filter, and never a custom property: var() re-parses its value per element, and a 100 KB data URI
// in a variable made each tile restyle cost milliseconds (profiled: 96 ms for 45 elements).
// Colours are baked into the asset (ink at a few % alpha), not UI styling.
const SIZE = 192

const SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='${SIZE}' height='${SIZE}'>
<filter id='g' x='0' y='0'>
<feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' seed='7' stitchTiles='stitch'/>
<feColorMatrix values='0 0 0 0 0.11  0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 0.11 0'/>
</filter>
<pattern id='h' width='5' height='5' patternUnits='userSpaceOnUse' patternTransform='rotate(15)'>
<circle cx='2.5' cy='2.5' r='0.75' fill='rgb(27,23,20)' fill-opacity='0.06'/>
</pattern>
<rect width='100%' height='100%' filter='url(#g)'/>
<rect width='100%' height='100%' fill='url(#h)'/>
</svg>`

export const PAPER_SVG_URI = `data:image/svg+xml,${encodeURIComponent(SVG)}`

/** Rasterise the texture once and install it as a stylesheet rule. Safe to call anywhere. */
export async function installPaperTexture(): Promise<void> {
  try {
    const img = new Image()
    img.src = PAPER_SVG_URI
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = SIZE
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(img, 0, 0)
    const style = document.createElement('style')
    style.dataset.texture = 'paper'
    style.textContent = `.tray, .tile-body, .coach-paper { background-image: url(${canvas.toDataURL('image/png')}); }`
    document.head.append(style)
  } catch {
    // no texture: plain newsprint colour still looks right
  }
}
