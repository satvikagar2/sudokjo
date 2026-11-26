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
- `--paper` #EFE6D6 tiles · `--paper-shade` #D9CDB8 · `--paper-edge` #B9AA90 tile thickness · `--ink` #221D18
- `--vermilion` #D9432A coach seal, selection, mistakes (sparingly)
- `--jade` #6E9E86 confirmed/solved/source · `--gold` #C49A45 technique highlights (pivot/pincers)
- `--ink-blue` #2F4B6E user-entered digits (distinct from printed givens)
- Light theme (Phase 6): `[data-theme='morning']` in tokens.css (pale cypress tray, white tiles, same accents).
- Never hard-code colours, fonts, radii or durations in components: tokens only (`color-mix` on tokens is fine).

## Type
- Givens: **Instrument Serif**, upright, as if printed. User digits: Instrument Serif *italic* in `--ink-blue`.
  Candidates: **JetBrains Mono** 500, tiny, `--ink` at 55%.
- UI text: **Schibsted Grotesk**. Coach voice: Instrument Serif for the first line of a hint, Grotesk for the rest.

## Board (Depth)
- Tray: 18px padding (8px on phones), lacquer with a cut edge (stacked shadows) and a soft cast shadow below.
- Tiles have thickness: stacked `box-shadow` edges in `--paper-edge`. Givens/entries sit up (translateZ 2px),
  empty tiles sit flush and slightly recessed. 2px gaps, 6px between boxes, no drawn lines.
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
