// Real browser: saves, reset and delete, then every field, position, style and idea played through.
// First run: npx playwright install chromium. Test another copy with URL=https://... node tests/play.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../build.mjs';
const server = process.env.URL ? null : await serve(0), url = process.env.URL || `http://localhost:${server.address().port}/`;
const browser = await chromium.launch(), errs = [];
async function open(size = { width: 1000, height: 820 }) {
  const pg = await (await browser.newContext({ viewport: size })).newPage();
  pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto(url); await pg.waitForSelector('.slot'); return pg;
}
async function create(pg, slot, name, field, role) {
  await pg.click(`[data-slot="${slot}"]`); await pg.fill('#nm', name); await pg.click(`[data-field="${field}"]`); await pg.click(`[data-role=${role}]`);
  await pg.click('#commit'); await pg.waitForFunction("game.V.mode=='home'");
}
const play = (pg, n) => pg.evaluate(n => {
  game.begin('def', {});
  for (let i = 0; i < n; i++) { let d = 0; while (game.V.mode !== 'result' && d++ < 6) { game.choose(game.V.A.best); let k = 0; while (game.V.mode === 'play' && k++ < 999) game.tick(.05); } game.nextPos(); }
}, n);
const slot = (pg, i) => pg.evaluate(i => game.saves.slots[i], i);

// saves
let pg = await open();
await create(pg, 0, 'Player A', 9, 'cb'); await play(pg, 4); await pg.evaluate(() => game.home()); await pg.click('#players');
await create(pg, 1, 'Player B', 11, 'dm');
await pg.reload(); await pg.waitForSelector('.slot');
assert.deepEqual([(await slot(pg, 0)).done > 0, (await slot(pg, 1)).name], [true, 'Player B'], 'saves survive a reload');
await pg.click('[data-edit="0"]'); await pg.click('#askr'); await pg.click('#yes');
assert.deepEqual([(await slot(pg, 0)).done, (await slot(pg, 0)).prog], [0, {}], 'reset clears progress');
await pg.click('#start'); await pg.click('[data-edit="1"]'); await pg.click('#askd'); await pg.click('#yes');
assert.match(await pg.locator('.slot').nth(1).innerText(), /New player/, 'delete frees the save');
console.log('saves, reset, delete: ok');

// every combination
for (const f of [9, 11]) for (const r of ['cb', 'dm']) {
  pg = await open(); await create(pg, 0, 'Test', f, r);
  const o = await pg.evaluate(() => {
    const g = game, o = { played: 0, wrong: 0, text: 0 };
    for (const s of ['def', 'off']) {
      g.side(s);
      const sets = [{}, ...Object.keys(g.STYLES[s]).map(style => ({ style })), ...[...document.querySelectorAll('[data-idea]')].map(b => ({ idea: b.dataset.idea }))];
      for (const sel of sets) {
        g.side(s); g.begin(s, sel);
        for (let k = 0; k < 5; k++) {
          if (sel.idea && g.V.A.tag !== sel.idea) o.wrong++;
          let d = 0; while (g.V.mode !== 'result' && d++ < 6) { g.choose(g.V.A.best); let n = 0; while (g.V.mode === 'play' && n++ < 999) g.tick(.04); }
          o.played++; if (g.V.res && !g.V.res.ok) o.wrong++; if (/undefined|NaN/.test(document.body.innerText)) o.text++; g.nextPos();
        }
      }
    }
    return o;
  });
  assert.ok(o.played > 50 && !o.wrong && !o.text, `${f}v${f} ${r}: ${JSON.stringify(o)}`); console.log(`${f}v${f} ${r}: ${o.played} positions played, best move always worked`);
}

// phone: nothing wider than the screen
pg = await open({ width: 390, height: 844 }); await create(pg, 0, 'Test', 11, 'dm'); await pg.evaluate(() => game.begin('off', {}));
assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits a phone');
assert.deepEqual(errs, []); console.log('phone layout, no page errors: ok');
await browser.close(); server?.close();
