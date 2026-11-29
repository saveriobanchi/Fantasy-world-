/**
 * npm run artifact — build with React from cdnjs into dist-artifact/, then turn it into artifact/ for publishing as a hosted page:
 * the HTML loses its document skeleton (the host adds one) and the bundle,
 * styles and codex data sit beside it as separate files.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist-artifact');
const out = path.join(root, 'artifact');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? '';
const body = html.match(/<body>([\s\S]*?)<\/body>/i)?.[1] ?? '';
const title = head.match(/<title>[\s\S]*?<\/title>/i)?.[0] ?? '<title>Eskar Codex</title>';
const rest = head
  .replace(/<title>[\s\S]*?<\/title>/i, '')
  .replace(/<meta charset[^>]*>/i, '')
  .replace(/<meta name="viewport"[^>]*>/i, '');
html = `${title}\n${rest.trim()}\n${body.trim()}\n`;
fs.writeFileSync(path.join(out, 'index.html'), html);
for (const f of ['app.js', 'app.css', 'codex.json']) fs.copyFileSync(path.join(dist, f), path.join(out, f));
console.log('artifact/ ready:', fs.readdirSync(out).map((f) => `${f} ${(fs.statSync(path.join(out, f)).size / 1024).toFixed(0)}KB`).join(', '));
