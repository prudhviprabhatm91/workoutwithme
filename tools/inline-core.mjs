// Copies each core/*.mjs file into index.html between its markers, so the web app stays one file
// while the same pure code can be imported by the React Native app later.
// Usage: node tools/inline-core.mjs   (run after editing anything in core/, then run the tests)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname, page = root + 'index.html';
let html = readFileSync(page, 'utf8'), n = 0;
for (const f of readdirSync(root + 'core').filter(f => f.endsWith('.mjs') && !f.endsWith('.test.mjs'))) {
  const name = f.replace('.mjs', ''), open = `// <core:${name}>`, close = `// </core:${name}>`;
  const a = html.indexOf(open), b = html.indexOf(close);
  if (a < 0 || b < a) { console.error(`no markers for core/${f} in index.html`); process.exitCode = 1; continue; }
  const body = readFileSync(root + 'core/' + f, 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '').trim();
  html = html.slice(0, a + open.length) + '\n' + body + '\n' + html.slice(b); n++;
}
writeFileSync(page, html); console.log(`inlined ${n} core file(s)`);
