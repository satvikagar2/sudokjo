// Newsprint texture: paper grain (SVG feTurbulence) + very faint halftone dots, rendered ONCE to a
// small PNG and exposed as the CSS variable --paper-grain. Tiles use it as a background image, never
// as a live filter. Colours are baked into the asset (ink at a few % alpha), not UI styling.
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

/** Rasterise the texture once and publish it as --paper-grain on :root. Safe to call anywhere. */
export async function installPaperTexture(root: HTMLElement = document.documentElement): Promise<void> {
  try {
    const img = new Image()
    img.src = PAPER_SVG_URI
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = SIZE
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(img, 0, 0)
    root.style.setProperty('--paper-grain', `url(${canvas.toDataURL('image/png')})`)
  } catch {
    // no texture: plain newsprint colour still looks right
  }
}
