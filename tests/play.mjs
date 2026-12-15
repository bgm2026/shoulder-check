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

// quiz: a tap selects without playing, grades stay hidden, Submit plays, then every move is reviewed
pg = await open(); await create(pg, 0, 'Quiz', 9, 'cb');
assert.equal(await pg.evaluate(() => game.saves.slots[0].guide), false, 'new players start with answers hidden');
const ticks = () => pg.evaluate(() => { let n = 0; while (game.V.mode === 'play' && n++ < 999) game.tick(.05); return game.V.mode; });
let seen = { review: 0, result: 0 };
for (let k = 0; k < 40 && !(seen.review && seen.result); k++) {
  // find a position with a move that works but is not the best, so both review paths get exercised
  const l = await pg.evaluate(k => { game.saves.slots[0].guide = true; /* an older save that had answers on */ game.begin(k % 2 ? 'off' : 'def', {}); const o = game.V.A.opts.find(o => o.g === 'good' || o.g === 'safe') || game.V.A.best; return o.l; }, k);
  assert.equal(await pg.locator('#card .opt em, #card .opt small, #card .sec.best, #guide').count(), 0, 'no grades, reasons or tips before submitting');
  assert.doesNotMatch(await pg.locator('#card').innerText(), /Best|Ask yourself|Game plan/, 'nothing gives the answer away');
  assert.ok(await pg.locator('#submit').isDisabled(), 'submit waits for a pick');
  await pg.click(`#card [data-o="${l}"]`);
  assert.equal(await pg.evaluate(() => game.V.mode), 'think', 'a tap only selects');
  assert.equal(await pg.getAttribute(`#card [data-o="${l}"]`, 'aria-pressed'), 'true', 'the pick is marked');
  await pg.click('#submit'); const m = await ticks();
  assert.ok(['review', 'result', 'think'].includes(m), m);
  if (m === 'think') continue; // the best move, which goes straight on
  seen[m]++;
  const n = await pg.evaluate(() => game.V.before.A.opts.length);
  assert.equal(await pg.locator('#card .opt[data-o] em').count(), n, 'every move is graded after submitting');
  assert.equal(await pg.locator('#card .opt.mine').count(), 1, 'your pick is marked');
  await pg.click(`#card [data-o="${l}"]`); assert.equal(await pg.evaluate(() => game.V.hot), l, 'a move can be seen on the field');
  if (m === 'review') { await pg.click('#nextm'); assert.equal(await pg.evaluate(() => game.V.mode), 'think', 'next move goes on'); }
}
assert.ok(seen.review && seen.result, 'quiz reached both reviews'); console.log(`quiz: select, submit, review all moves: ok ${JSON.stringify(seen)}`);

// lessons: a set of different questions, a summary, then Next lesson goes on to the next section
{
  const r = await pg.evaluate(() => {
    game.side('def'); const sec = [...document.querySelectorAll('[data-idea]')][0].dataset.idea; game.begin('def', { idea: sec });
    const n = game.V.les.n, keys = new Set();
    for (let q = 0; q < 30 && game.V.mode !== 'done'; q++) {
      keys.add(JSON.stringify(game.V.S.P));
      let d = 0; while (!['result', 'done'].includes(game.V.mode) && d++ < 6) { game.choose(game.V.A.best); let k = 0; while (game.V.mode === 'play' && k++ < 999) game.tick(.05); }
      game.nextPos();
    }
    return { n, played: keys.size, mode: game.V.mode, sec };
  });
  assert.ok(r.n >= 5 && r.n <= 10, `lesson has 5 to 10 questions: ${r.n}`);
  assert.equal(r.mode, 'done', 'lesson ends with a summary'); assert.equal(r.played, r.n, 'every question in a lesson is different');
  assert.match(await pg.locator('#over').innerText(), /Lesson done/);
  await pg.click('#over #nextl');
  const next = await pg.evaluate(() => [game.V.mode, game.V.sel && (game.V.sel.idea || game.V.sel.style)]);
  assert.ok(next[0] === 'intro' && next[1] && next[1] !== r.sec, `next lesson is a new section: ${next}`);
  console.log(`lessons: ${r.n} different questions, summary, next lesson: ok`);
}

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
