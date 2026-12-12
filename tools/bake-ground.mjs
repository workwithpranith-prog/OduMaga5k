// Saves the hilly routes' ground heights into js/data/ground.js, so phones don't work them out on every load.
// Run it after changing a route's path, hills or ground: `npm run bake`. (If you forget, the game notices the
// saved heights no longer fit and works them out as before, just slower; a test also fails.)
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const THREE_JS = readFileSync(require.resolve('three/build/three.min.js'));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route('**/three.min.js', r =>
  r.fulfill({ body: THREE_JS, contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' } })
);
await page.route('**/*supabase.co/**', r => r.abort());
await page.goto('file://' + path.join(ROOT, 'index.html'));
await page.waitForSelector('#startBtn:enabled', { timeout: 120_000 });
const baked = await page.evaluate(() => {
  GROUND_LIVE = true; // work every point out from scratch
  const out = {};
  for (const id of ROUTES) {
    for (const _ of courseSteps(id)); // eslint-disable-line no-unused-vars
    if (!HAS_ELEV) continue;
    const p = GB.mesh.geometry.attributes.position,
      d = [];
    for (let i = 0, last = 0; i < p.count; i++) {
      const q = Math.round(p.getZ(i) * 100);
      d.push(q - last);
      last = q;
    }
    out[id] = { segs: GB.segs, size: GB.size, cx: +GB.cx.toFixed(4), cz: +GB.cz.toFixed(4), d };
  }
  return out;
});
await browser.close();

let js =
  "'use strict';\n// Ground heights for the hilly routes. Made by tools/bake-ground.mjs (npm run bake): don't edit by hand.\n";
js += "// d: height in whole centimetres, each value a step from the one before, in the ground grid's vertex order.\n";
js += 'const GROUND_BAKED = {\n';
for (const [id, b] of Object.entries(baked))
  js += `  ${id}: { segs: ${b.segs}, size: ${b.size}, cx: ${b.cx}, cz: ${b.cz}, d: [${b.d.join(',')}] },\n`;
js += '};\n';
writeFileSync(path.join(ROOT, 'js/data/ground.js'), js);
for (const [id, b] of Object.entries(baked)) console.log(`${id}: ${b.d.length} points`);
console.log(`wrote js/data/ground.js (${(js.length / 1024).toFixed(0)} KB)`);
