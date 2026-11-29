/**
 * npm run new -- <collection> <slug>
 * Copies content/_templates/<collection>.md (or a minimal stub) to content/<collection>/<slug>.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLLECTIONS, SLUG } from './codex/collections';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [collection, slug] = process.argv.slice(2);
const ids = COLLECTIONS.map((c) => c.id as string);

if (!collection || !slug || !ids.includes(collection)) {
  console.error(`usage: npm run new -- <collection> <slug>\ncollections: ${ids.join(', ')}`);
  process.exit(1);
}
if (!SLUG.test(slug) || slug.includes('--')) {
  console.error(`"${slug}" is not a valid slug: use lowercase letters, digits and single hyphens.`);
  process.exit(1);
}
const target = path.join(root, 'content', collection, `${slug}.md`);
if (fs.existsSync(target)) {
  console.error(`${path.relative(root, target)} already exists.`);
  process.exit(1);
}
const tpl = path.join(root, 'content', '_templates', `${collection}.md`);
const body = fs.existsSync(tpl)
  ? fs.readFileSync(tpl, 'utf8')
  : `---\ntitle: ${slug}\nsummary: "Write a one- or two-sentence summary here."\naspects: []\nrelated: []\n---\n\nWrite the entry here. See docs/LORE-GUIDE.md for the fields this collection needs.\n`;
fs.writeFileSync(target, body);
console.log(`Created ${path.relative(root, target)}. Fill it in, then run npm run validate.`);
