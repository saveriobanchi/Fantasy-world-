/**
 * node scripts/assets/optimize_svg.mjs <in-dir> <out-dir>
 * Optimises traced vintage SVGs for use as CSS masks. Falls back to a lighter
 * pass when svgo's path optimiser trips on a malformed path.
 */
import fs from 'node:fs';
import path from 'node:path';
import { optimize } from 'svgo';

const [inDir, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const base = (convert) => ({
  multipass: true,
  floatPrecision: 1,
  plugins: [
    {
      name: 'preset-default',
      params: { overrides: { removeViewBox: false, ...(convert ? {} : { convertPathData: false }) } },
    },
    'removeDimensions',
    { name: 'removeAttrs', params: { attrs: ['class', 'style', 'data-name'] } },
  ],
});
// round numbers inside path data ourselves when svgo cannot
const roundPaths = (svg) => svg.replace(/\sd="([^"]+)"/g, (_m, d) => ` d="${d.replace(/-?\d*\.\d+/g, (n) => String(Math.round(parseFloat(n) * 10) / 10))}"`);
let total = 0;
for (const f of fs.readdirSync(inDir).filter((x) => x.endsWith('.svg'))) {
  const src = fs.readFileSync(path.join(inDir, f), 'utf8');
  let out;
  try {
    out = optimize(src, base(true)).data;
  } catch {
    out = roundPaths(optimize(src, base(false)).data);
  }
  fs.writeFileSync(path.join(outDir, f), out);
  total += out.length;
  console.log(f.padEnd(18), `${(src.length / 1024).toFixed(0)}KB → ${(out.length / 1024).toFixed(0)}KB`);
}
console.log(`total ${(total / 1024).toFixed(0)}KB`);
