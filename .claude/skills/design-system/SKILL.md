---
name: design-system
description: Visual direction, tokens and component rules for Sudokjo. Load for any UI work (Phases 2, 3, 6).
---
# Design direction: "Depth" (chosen 2026-11-26, study C)

Lacquer & Paper materials, staged in real depth. A dark lacquered tray rests on a table at a gentle tilt,
holding thick paper tiles with ink digits; the coach is an angled card with a vermilion seal; controls are
physical keys. Calm, tactile, expensive. Not a dashboard, not a chat app.

## Palette (tokens in `src/styles/tokens.css`)
- `--lacquer` #12100E background · `--lacquer-2` #1C1916 raised surfaces · `--lacquer-edge` #2B2622
- Board = a printed newspaper puzzle on the black table (updated 2026-11-26):
  `--paper` #EDE6D6 newsprint tiles · `--paper-shade` #E6DEC9 empty tiles · `--paper-edge` #B9AA90 ·
  `--newsprint-tray` #D6CAB2 tray margin · `--print-line` #1B1714 grid lines (tile gaps) + tray border ·
  `--ink` #1B1714 printed black
- Texture: feTurbulence grain + faint halftone dots, rasterised ONCE to a PNG at startup
  (`src/ui/paperTexture.ts`) and installed as one stylesheet rule (background-image on .tray/.tile-body,
  per-cell offsets). Never a live filter, never a data URI inside a CSS variable (re-parsed per element).
- `--vermilion` #D9432A coach seal, selection, mistakes (sparingly)
- `--jade` #6E9E86 confirmed/solved/source · `--gold` #C49A45 technique highlights (pivot/pincers)
- `--ink-blue` #2A4670 user-entered digits (distinct from printed givens)
- Light theme (Phase 6): `[data-theme='morning']` in tokens.css (pale cypress tray, white tiles, same accents).
- Never hard-code colours, fonts, radii or durations in components: tokens only (`color-mix` on tokens is fine).

## Type
- Board digits: **Newsreader** (`--font-print`). Givens bold 700 in `--ink`, as printed; user digits
  *italic* 500 in `--ink-blue`. Instrument Serif stays for headings, pad keys and the coach.
  Candidates: **JetBrains Mono** 500, tiny, `--ink` at 55%.
- UI text: **Schibsted Grotesk**. Coach voice: Instrument Serif for the first line of a hint, Grotesk for the rest.

## Board (Depth)
- Tray: darker newsprint margin with a thin printed border (1.5px `--print-line`), soft cast shadow below.
- Grid lines are the gaps: the grid background is `--print-line`, 2px between cells, 6px between boxes.
- Tiles have a hint of thickness (hard 1–3px `--paper-edge` edges, no blur). Inside the board nothing uses
  preserve-3d (perf): moving tiles project depth via `perspective` on their parent + z-index while lifted.
- **Tilt:** resting `rotateX` 9° under `perspective: 1600px`, origin centred (no rotateZ). On select/type the
  board eases to 3° (~300 ms spring) and settles back after 4 s idle. Puzzle complete → flattens to 0°.
  **Rule:** top-row digits render at ≥ 92% of bottom-row size (`src/ui/tilt.ts` + test). Off on phones
  (≤ 700px) and with reduced motion — but tiles keep their depth (perspective stays, rotation 0).
- Selection: vermilion 2px inset ring. Peers: dimmed overlay. Same digit: brief gold glow.
- Coach level 3 roles: pivot lifts highest (translateZ ~30px, gold fill), pincers lift less (~16px, gold ring),
  targets lift slightly with candidates struck by a drawn vermilion line, source/base = jade ring.
- Conflicts: digit in vermilion + one gentle shake on entry. Never flash.

## Coach card + keys
- Paper card beside the tray, angled (`rotateY(-14deg)` from its left edge) with a large vermilion seal stamp
  (technique initials HS, NP, XY…). Flat on phones (Phase 3: bottom sheet with drag handle).
- Controls are physical keys: lacquer key caps with a 3px under-edge (`--shadow-key`); primary key vermilion.
  Number pad: 9 keys under the board with remaining-count; tool keys: Notes, Erase, Undo, Redo, Hint.
- No emoji, no sparkle icons, no robot.

## Banned (generic AI look)
Purple/blue gradients, glassmorphism, neon glows, emoji, sparkle ✨ AI icons, chat bubbles with avatars,
Inter/Roboto everywhere, rounded-2xl card grids, drop shadows on everything, centred hero with gradient text.

## Layout
Desktop: tray centred-left, coach card + keys right, max width 1200. Tablet: card under board.
Phone: board full width (16px gutter), number pad under board, tool keys, then coach. Thumb-reachable.
Home: giant vertical wordmark, four level keys as thick paper tiles, resume key when a game is saved.
