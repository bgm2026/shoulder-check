// Joins src/ into index.html at the repo root, which GitHub Pages serves. Positions stay in data/ and load when needed.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
export function build() {
  const js = ['engine.js', 'maker.js', 'styles.js', 'app.js'].map(src).join('\n');
  const html = src('template.html').replace('/*CSS*/', () => src('style.css')).replace('/*JS*/', () => js);
  if (/—/.test(html)) throw Error('Em dash found in src/. See CLAUDE.md.');
  fs.writeFileSync(path.join(root, 'index.html'), html);
  console.log('index.html', Math.round(html.length / 1024) + ' KB');
  return html;
}
export function serve(port = 5173) {
  return new Promise(done => {
    const s = http.createServer((q, r) => {
      const u = q.url.split('?')[0], m = /^\/data\/(bank-\d+(?:cb|dm)\.json)$/.exec(u);
      try {
        if (u === '/') r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(build());
        else if (m) r.writeHead(200, { 'content-type': 'application/json' }).end(fs.readFileSync(path.join(root, 'data', m[1])));
        else r.writeHead(404).end();
      } catch (e) { r.writeHead(500).end(String(e)); }
    }).listen(port, '127.0.0.1', () => { console.log(`http://localhost:${s.address().port} (rebuilds on every refresh)`); done(s); });
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { if (process.argv.includes('--serve')) await serve(); else build(); }
