---
name: motion-3d
description: Motion and 3D rules, performance budget. Load for Phase 4 and any animation work.
---
# Motion & 3D

## Principle
3D is atmosphere and feel, never the gameplay surface. The board stays DOM for crisp text, input speed and
accessibility. Input must never wait on WebGL.

## Scene (`src/scene/`, lazy-loaded with React.lazy + Suspense, after first paint)
- r3f `<Canvas>` fixed behind the app, `dpr={[1, 1.5]}`, `frameloop="demand"` except during transitions.
- Content: dim warm room light, slow drifting ink particles (instanced, ≤ 400), soft shadow under the tray.
- Optional hero: on the home screen, a 3×3 box of paper tiles in real 3D that assembles as you pick a level.
- Pause rendering on `visibilitychange` hidden. Skip scene on `prefers-reduced-motion` or if first 60 frames
  average < 45 fps (use a static CSS gradient + noise texture instead).

## Board motion (Motion library, `motion/react`)
- Tray tilt toward pointer: CSS 3D `rotateX/rotateY` ≤ 4°, spring (stiffness 120, damping 20). Off on touch.
- Tile press: scale 0.96 → 1 spring on input. Digit appear: opacity 0 → 1 + y 4px → 0, 180 ms.
- Elimination (coach level 3): vermilion strike line draws across candidate (220 ms), then candidate fades.
- Unit complete: tiles in the row/col/box brighten in sequence, 25 ms stagger.
- Puzzle complete: wave from last placed cell outward, then the tray lifts and the camera eases back.
- First time a technique is used: its seal stamps onto the slip (scale 1.4 → 1, slight rotate, thud).

## Budget
- Only `transform`/`opacity`. No layout animation on the 81 cells except via transforms.
- Main-thread input → paint < 16 ms. Lighthouse perf ≥ 90 on the deployed build.
- three/r3f/drei must be in a separate chunk; initial JS for the board < 200 KB gzip.
