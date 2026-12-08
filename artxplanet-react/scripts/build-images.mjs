// Pre-compresses the store's images into public/img as WebP at a few widths, so the site
// serves them straight from Vercel's CDN. Run again after adding products: npm run images
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'public/img');
const mapFile = path.join(root, 'src/data/imgmap.json');
const read = async (f) => (await fs.readFile(path.join(root, f), 'utf8'));

const products = JSON.parse(await read('src/data/products.snapshot.json'));
const looksSrc = await read('src/data/looks.js');
const homeSrc = await read('src/data/home.js');
const U = 'https://artxplanet.com/wp-content/uploads';

const jobs = new Map(); // url -> widths
const want = (url, widths) => { if (!url) return; const s = jobs.get(url) || new Set(); widths.forEach((w) => s.add(w)); jobs.set(url, s); };
for (const m of looksSrc.matchAll(/\$\{U\}([^`]+)/g)) want(U + m[1], [750, 1080, 1600]);
for (const m of homeSrc.matchAll(/"image": "([^"]+)"/g)) want(m[1], [256]);
for (const p of products) {
  want(p.images?.[0]?.src, [256, 480, 750]);
  for (const im of (p.images || []).slice(1, 4)) want(im.src, [256, 750]);
}

await fs.mkdir(out, { recursive: true });
let old = {};
try { old = JSON.parse(await fs.readFile(mapFile, 'utf8')); } catch { /* first run */ }
const map = {};
const list = [...jobs];
let done = 0, failed = 0;

async function one([url, widths]) {
  const h = crypto.createHash('sha1').update(url).digest('hex').slice(0, 12);
  const ws = [...widths].sort((a, b) => a - b);
  const have = old[url] && ws.every((w) => old[url].w.includes(w));
  if (have) { map[url] = old[url]; return; }
  try {
    const res = await fetch(encodeURI(decodeURI(url)));
    if (!res.ok) throw new Error(res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    const meta = await sharp(buf).metadata();
    const made = [];
    for (const w of ws) {
      const tw = Math.min(w, meta.width || w);
      if (made.length && tw === made[made.length - 1].real) continue;
      await sharp(buf).rotate().resize({ width: tw, withoutEnlargement: true }).webp({ quality: 72, effort: 5 }).toFile(path.join(out, `${h}-${w}.webp`));
      made.push({ w, real: tw });
    }
    map[url] = { h, w: made.map((m) => m.w) };
  } catch (e) { failed++; console.warn('skip', url, e.message); }
  if (++done % 25 === 0) console.log(done, '/', list.length);
}

for (let i = 0; i < list.length; i += 6) await Promise.all(list.slice(i, i + 6).map(one));
await fs.writeFile(mapFile, JSON.stringify(map));
console.log('images:', Object.keys(map).length, 'failed:', failed);
