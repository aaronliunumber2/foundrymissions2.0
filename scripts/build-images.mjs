// Makes web-sized WebP copies of mission images and records their sizes.
// Originals are only read. Existing copies are skipped; pass --force to redo them.
//   node scripts/build-images.mjs [originals folder] [added images folder]
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const force = process.argv.includes('--force');
const originals = path.resolve(args[0] ?? '../MissionImages');
const added = path.resolve(args[1] ?? '../AddedImages');
const outDir = path.resolve('public/images/missions');
const dataDir = path.resolve('src/data');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const missions = readJson(path.join(dataDir, 'missions.json'));
const overrides = readJson(path.join(dataDir, 'image-overrides.json'));
const slug = (s) => s.toLowerCase().replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'image';

const jobs = [];
for (const mission of missions) {
  const files = mission.images.map((name) => ({ name, dir: originals }));
  const addedDir = path.join(added, String(mission.id));
  if (fs.existsSync(addedDir)) for (const name of fs.readdirSync(addedDir).sort()) files.push({ name, dir: added });
  const main = overrides.main[mission.id];
  if (main) files.sort((a, b) => (b.name === main) - (a.name === main));
  const used = new Set();
  files.forEach((file, order) => {
    let base = slug(file.name);
    for (let n = 2; used.has(base); n++) base = `${slug(file.name)}-${n}`;
    used.add(base);
    jobs.push({ id: mission.id, order, base, original: file.name, source: path.join(file.dir, String(mission.id), file.name) });
  });
}

const result = {};
async function run(job) {
  const dir = path.join(outDir, String(job.id));
  fs.mkdirSync(dir, { recursive: true });
  const full = path.join(dir, `${job.base}.webp`);
  const small = path.join(dir, `${job.base}-640.webp`);
  if (force || !fs.existsSync(full)) await sharp(job.source).rotate().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 80 }).toFile(full);
  if (force || !fs.existsSync(small)) await sharp(job.source).rotate().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 76 }).toFile(small);
  const { width, height } = await sharp(full).metadata();
  const entry = { file: job.base, original: job.original, w: width, h: height };
  const focus = overrides.focus[`${job.id}/${job.original}`];
  if (focus) entry.focus = focus;
  (result[job.id] ??= [])[job.order] = entry;
}

const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await run(queue.shift()); }));
fs.writeFileSync(path.join(dataDir, 'images.json'), JSON.stringify(result, null, 1) + '\n');
const credits = path.join(added, 'credits.json');
if (fs.existsSync(credits)) fs.copyFileSync(credits, path.join(dataDir, 'credits.json'));
console.log(`${jobs.length} images for ${Object.keys(result).length} missions`);
