---
name: design-system
description: Visual direction, tokens and component rules for Sudokjo. Load for any UI work (Phases 2, 3, 6).
---
# Design direction: "Lacquer & Paper"

Sudoku got its name and modern form in Japan. The app should feel like a physical object: a dark lacquered
tray holding paper tiles, ink digits, and a vermilion seal for the coach. Calm, tactile, expensive.
Not a dashboard, not a chat app.

## Palette (tokens in `src/styles/tokens.css`)
- `--lacquer` #12100E background · `--lacquer-2` #1C1916 raised surfaces · `--lacquer-edge` #2B2622
- `--paper` #EFE6D6 tiles · `--paper-shade` #D9CDB8 · `--ink` #221D18 digits on paper
- `--vermilion` #D9432A coach seal, selection, mistakes (sparingly)
- `--jade` #6E9E86 confirmed/solved · `--gold` #C49A45 technique highlights (pivot/pincers)
- `--ink-blue` #2F4B6E user-entered digits (distinct from printed givens)
Light theme (Phase 6): swap tray to pale cypress #E8E1D3, tiles to white paper; same accents.

## Type
- Givens: **Instrument Serif**, upright, as if printed. User digits: Instrument Serif *italic* in `--ink-blue`,
  as if written. Candidates: **JetBrains Mono** 500, tiny, `--ink` at 55%.
- UI text: **Schibsted Grotesk**. Coach voice: Instrument Serif for the first line of a hint, Grotesk for the rest.
- Load via Google Fonts with `display=swap`; preconnect.

## Board
- Tray with 18px padding, inner shadow; 81 paper tiles with 2px gaps, 6px gaps between boxes (no drawn lines).
- Givens look pressed into the paper (subtle inner shadow). Empty tiles slightly lower.
- Selection: vermilion 2px inset ring. Peers: tile tinted 6% darker. Same digit: gold underline under digit.
- Coach level 3 roles: pivot = gold fill 25%, pincers = gold ring, targets = candidate struck in vermilion,
  source/base = jade ring.

## Coach slip
- A paper slip clipped to the right of the tray (bottom sheet on mobile), slightly rotated −0.6°.
- Hints appear as handwritten-feel notes in sequence; each technique gets a small vermilion square seal with
  its initials (HS, NP, XY). Collecting seals = the progress system.
- Chips under the slip: Hint · Why? · How do I choose? · Check my work. No emoji, no sparkle icons, no robot.

## Banned (generic AI look)
Purple/blue gradients, glassmorphism, neon glows, emoji, sparkle ✨ AI icons, chat bubbles with avatars,
Inter/Roboto everywhere, rounded-2xl card grids, drop shadows on everything, centred hero with gradient text.

## Workflow for Phase 2 direction studies
Build 3 variations at `/lab` before the real board, each a single static screen (board + slip):
A) Lacquer & Paper as specified, B) same palette but brighter "morning paper" light theme,
C) a bolder take: board floating in 3D-feeling depth with stronger perspective.
User picks; record the choice in CLAUDE.md State Log; delete `/lab` afterwards.

## Layout
Desktop: tray centred-left, slip right, max width 1200. Tablet: slip under board. Phone: board full width,
number pad under board, slip as bottom sheet (drag handle). Everything thumb-reachable.
