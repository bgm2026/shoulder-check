# Shoulder check

Soccer strategy trainer, plain JavaScript and canvas. `build.mjs` joins `src/` into `index.html`. GitHub Pages serves it from the root of `main`: https://bgm2026.github.io/shoulder-check/

## Rules
- Never edit `index.html` by hand. Edit `src/`, run `npm test`, `npm run test:ui` and `npm run build`, then commit both.
- It is training, not an arcade game. Treat it like chess: look only at the next move, and explain what the other team is trying to do.
- The best move shown must never fail. `tests/engine.cjs` proves this for every position; keep it passing.
- Soccer sense comes first. `tests/soccer.cjs` judges positions without using the engine's scoring. When you find bad advice, add a rule there, then fix the engine. Do not loosen a rule to make it pass.
- Top-down view only. A 3D view was tried and dropped.
- The player is always the center back (4) or the defensive mid (6). Show position names along with numbers.
- Default to the zoomed half of the field; the full field is always one tap away.
- Opacity carries focus: key players full, nearby players softer, everyone else faint. Before a choice is made, it must not give away the best move.
- Written for a 10 or 11 year old: short sentences, plain words, nothing in the way of playing.
- No em dashes or emojis in any text. The build fails on an em dash.
- No backend, no API keys, and no real names of children, coaches or teams. The repo is public.

## Map
The files in `src/` share one scope, joined in this order.
- `src/engine.js`: the chess part. Field and role setup (`useGame`), defense (`threats`, `scoreD`, `bestSpot`, `solveD`, `replyD`), offense (`passO`, `carryO`, `solveO`, `replyO`), soundness gates (`soundD`, `soundO`), and `unpack`, which can mirror a position. Grades are best, good, safe, no.
- `src/maker.js`: lays out new positions (`makeD`, `makeO`).
- `src/styles.js`: team shapes, opponent styles, core ideas and game plans.
- `src/app.js`: drawing, focus opacity (`focus`), zoom, screens and saves.
- `src/template.html`, `src/style.css`: page shell, notes for parents, styles.
- `data/bank-<field><role>.json`: the checked positions, such as `bank-9cb.json`. Each is used both ways round.
- `tools/generate.cjs`: makes more positions. See the note at its top for the steps.

## Saves
localStorage key `shoulder-check-saves`, four slots. Keep the key and shape compatible. The `window.claude` code syncs the claude.ai copy and does nothing on Pages.

The claude.ai artifact is a separate copy and does not update from this repo.

## Known gap
Few No. 6 defense positions have "Block the passing lane" as the best move: about 5 percent in 9v9 and 3 percent in 11v11.
