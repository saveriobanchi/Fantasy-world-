/**
 * npm run validate — check every entry in content/ and report problems.
 * Exits with code 1 if there are errors. Add --stats for a content summary.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCodex } from './codex/build';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { codex, errors, warnings } = buildCodex(root);

const gold = (s: string) => `\x1b[33m${s}\x1b[0m`;
const red = (s: string) => `\x1b[31m${s}\x1b[0m`;
const dim = (s: string) => `\x1b[2m${s}\x1b[0m`;

console.log(gold('\n  ESKAR · codex validation\n'));
for (const w of warnings) console.log(dim('  warn  ') + w);
for (const e of errors) console.log(red('  error ') + e);

const counts = Object.entries(codex.meta.counts)
  .map(([k, v]) => `${k} ${v}`)
  .join(' · ');
console.log(`\n  ${counts}`);
console.log(`  ${codex.meta.words.toLocaleString()} words of lore\n`);

if (process.argv.includes('--stats')) {
  const entries = Object.values(codex.entries).sort((a, b) => a.words - b.words);
  console.log('  shortest entries:');
  for (const e of entries.slice(0, 12)) console.log(`    ${String(e.words).padStart(5)}  ${e.collection}/${e.slug}`);
  const orphans = entries.filter((e) => !codex.backlinks[e.slug]?.length && e.collection !== 'lore');
  console.log(`\n  entries nothing links to (${orphans.length}):`);
  for (const e of orphans) console.log(`    ${e.collection}/${e.slug}`);
  console.log('');
}

if (errors.length) {
  console.log(red(`  ${errors.length} error(s). The codex will not build until they are fixed.\n`));
  process.exit(1);
}
console.log(gold(`  ✓ ${Object.keys(codex.entries).length} entries are coherent.\n`));
