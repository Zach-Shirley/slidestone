# Slidestone

**Status: Finished (v1.1, December 2026).** Playable on desktop and phones, installable, plays offline.

A sliding stone puzzle in a hidden temple. Join carved channels so water runs across a mossy tray, slide rune stones until they read 1, 2, 3… in order, or rebuild one of three ancient murals. 18 trays from 3×3 to 5×5.

**Play:** https://slidestone.vercel.app · also in the [Foundry Arcade](https://foundry-arcade.vercel.app)

![Slidestone: a 3×3 tray with stones 1, 2 and 6 glowing green in their home spots](docs/screenshot.png)

## How to play

- The tray has one empty spot. Tap or click a stone next to it to slide it in. Tap a stone further along the same row or column and the whole line slides at once.
- **12 water trays**: slide the carved stones until water runs from the drop to the lily. Any route counts. Later trays add bolted stones that cannot move and lily buds the water must pass through.
- Number trays: put the stones in order, left to right and top to bottom, with the empty spot last. Mural trays rebuild a picture instead; each stone has a small number to help.
- Stones glow green when they're in their home spot. Tap **Peek** to see the finished tray for a moment, or hold it.
- Each stone you slide is one move. Fewer moves earn more stars. Your stars, best moves and best time are saved for each tray.
- **6 number and mural trays**: Apprentice Runes and Sun Temple (3×3), Adept Runes and Moon Owl (4×4), Master Runes and Koi Pond (5×5). All are open from the start.
- Keyboard: arrows or WASD slide the stone next to the gap in that direction. Hold Space or H to peek, N deals again, Esc goes back. Enter starts the next tray on the end screen.

## Run it locally

```
npm install
npm run dev        # http://127.0.0.1:5491
npm test
npm run build      # base "/"
BASE_PATH=/play/slidestone/ npm run build   # or: npx vite build --base=/play/slidestone/
```

On Git Bash for Windows, set `MSYS_NO_PATHCONV=1` before passing `BASE_PATH`. When previewing a base-path build, pass the same `BASE_PATH` to `vite preview`.

## How it works

Vite and TypeScript with no runtime dependencies. The stones are real buttons that slide with CSS transforms. `src/engine.ts` holds the rules apart from the page. Every deal is made by walking the empty spot randomly away from the solved tray, so every puzzle can be solved. It also handles tapping a whole row or column, arrow pushes and stars. `src/water.ts` holds the water rules, and `scripts/water-levels.mjs` made the 12 water trays and found the fewest moves for each by a full search. `src/art.ts` draws the three murals as SVG once; each mural stone shows its own window onto the same picture. All music and sound effects are synthesised in code with Web Audio (`src/audio.ts`): an original wooden-marimba tune over a soft temple drone, stone-scrape slides and a chime when a stone reaches home. `build/pwa-plugin.ts` writes a service worker that precaches the build relative to its own scope.

## Verification

- `npm test` (12 tests): water follows the channels, bolted stones never move, dry buds keep a tray unfinished, every water tray can be finished and its fewest moves match a full search; every size deals a solvable, scrambled tray (40 seeds each, checked with the inversion-parity rule), whole-line slides and move counts, taps off the gap's lines do nothing, arrow pushes and edge bumps, solving reports once and then locks, and a breadth-first solver finishes five 3×3 deals through the game's own taps in the fewest moves. Sound settings still work when the browser blocks storage.
- Headless Chromium (Playwright): how-to, tray list and 5×5 trays at 1280×720, 390×844 and 844×390 with no page scroll; a 3×3 solved through real clicks in the fewest moves (14), with a bump and a held peek; the end screen (Space can't press a button, Enter starts the next tray); a mural finished with an arrow key; a whole-row slide on 4×4; records saved after reload. No console errors.
- A separate AI agent play-tested the live site in a browser (a 3×3 solved with real clicks, a mural, multi-stone slides, keyboard, saving, three screen sizes). Fixed in v1.1 from its report: a quick tap on Peek now shows the finished tray (before, it only worked while held), the tray list fits a phone screen, mural numbers sit on dark tags so they read on pale sky, a blocked move nudges the tray, and the tip line no longer clips at 1280×720.
- Not tested: real phones and how the music sounds on phone speakers.

## Known limitations

- There are no hints. 5×5 trays take a while, and Peek is the only help.
- Records are stored per device (localStorage). There's no online leaderboard.

## Story

Part of Foundry's Arcade Classics set: quick, original takes on well-known genres for the Foundry Arcade, a hub of browser games aimed at roughly 11 to 13 year olds. Sliding tile puzzles are an old idea. Slidestone's own pieces are the temple tray, the rune stones that glow when they're home, the three hand-drawn murals and the marimba soundtrack.

## AI assistance and Zach's role

Claude Code (Anthropic) wrote the code, art, synthesised audio and tests. Zach Shirley chose to build a quick set of original genre games for his arcade, set the rules for originality and publication, and owns the project.

## Attribution

- No third-party assets. Fonts come from the visitor's own system.

## License

All rights reserved; source is public to read.
