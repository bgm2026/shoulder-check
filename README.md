# Shoulder check

A chess-style soccer tactics trainer for young defenders. See the field from above, work out what the other team wants, pick the next move, and see why it works. Play as the center back or the defensive mid (6), in 9v9 or 11v11, on defense and offense.

Play it: https://bgm2026.github.io/shoulder-check/

## Work on it

    npm install
    npm run dev       # http://localhost:5173, rebuilds on refresh
    npm test          # solves every position, then checks it against plain soccer rules
    npm run test:ui   # real browser; first run: npx playwright install chromium
    npm run build     # writes index.html

GitHub Pages serves `index.html` and `data/` from the root of `main`. Run the build and commit `index.html` with every change. Opening `index.html` straight from a folder does not work, because the browser blocks it from loading `data/`.

Four players can each save progress. It is stored in the browser and does not sync between devices.
