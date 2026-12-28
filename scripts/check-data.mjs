// Checks src/data before the site is built, so a mistake stops the build instead of going live.
//   npm run check-data
import fs from 'node:fs';

const read = (name) => JSON.parse(fs.readFileSync(`src/data/${name}.json`, 'utf8'));
const missions = read('missions'), images = read('images'), credits = read('credits');
const overrides = read('image-overrides'), series = read('series'), topImages = read('top-images');
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const problems = [];
const check = (ok, message) => { if (!ok) problems.push(message); };
const text = (v) => typeof v === 'string' && v.trim() !== '';
const between = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

const ids = new Map(), links = new Map(), crypticIds = new Map(), authorSlugs = new Map();
const unique = (seen, key, name, what) => {
  check(!seen.has(key), `${name}: ${what} "${key}" is already used by ${seen.get(key)}`);
  seen.set(key, name);
};

for (const m of missions) {
  const name = `Mission ${m.id} (${m.name})`;
  // The old database went up to 8194. New missions start at 10001 so they can't clash with it.
  check(between(m.id, 1, 8194) || between(m.id, 10001, 99999), `${name}: id must be 10001 or higher for a new mission`);
  unique(ids, m.id, name, 'id');
  check(/^[a-z0-9_-]+$/.test(m.link), `${name}: link "${m.link}" can only use a-z, 0-9 and hyphens`);
  unique(links, m.link, name, 'link');
  check(text(m.name), `${name}: name is missing`);
  check(text(m.description), `${name}: description is missing`);
  check(text(m.author), `${name}: author is missing`);
  if (text(m.author)) {
    const slug = slugify(m.author), other = authorSlugs.get(slug);
    check(slug, `${name}: author "${m.author}" has no letters or numbers for a page address`);
    check(!other || other === m.author, `${name}: author "${m.author}" is also written "${other}"`);
    authorSlugs.set(slug, m.author);
  }
  check(between(m.faction, 0, 1), `${name}: faction must be 0 (Federation) or 1 (Klingon)`);
  check(between(m.length, 0, 4), `${name}: length must be 0 to 4`);
  check(between(m.minLevel, 0, 65), `${name}: minLevel must be 0 to 65 (1 means any level)`);
  check(m.crypticId === '' || /^[A-Z0-9]+$/.test(m.crypticId), `${name}: crypticId must be capitals and numbers without "ST-", or "" if unknown`);
  if (m.crypticId) unique(crypticIds, m.crypticId, name, 'crypticId');
  for (const list of ['tags', 'videos', 'images']) {
    check(Array.isArray(m[list]), `${name}: ${list} must be a list`);
    check(new Set(m[list]).size === (m[list] ?? []).length, `${name}: ${list} has the same entry twice`);
  }
  for (const tag of m.tags ?? []) check(fs.existsSync(`public/icons/tags/${slugify(tag)}.jpg`), `${name}: tag "${tag}" has no icon`);
  for (const video of m.videos ?? []) check(/^[\w-]{11}$/.test(video), `${name}: "${video}" isn't a YouTube video id`);
  for (const file of m.images ?? []) check(images[m.id]?.some((i) => i.original === file), `${name}: image "${file}" isn't in images.json. Run npm run images`);
}

const imageKeys = new Set(), originals = new Set();
for (const [id, list] of Object.entries(images)) {
  check(ids.has(Number(id)), `images.json: there is no mission ${id}`);
  for (const image of list) {
    imageKeys.add(`${id}/${image.file}`);
    originals.add(`${id}/${image.original}`);
    for (const size of ['', '-640']) {
      const file = `public/images/missions/${id}/${image.file}${size}.webp`;
      check(fs.existsSync(file), `${file} is missing. Run npm run images`);
    }
  }
}
for (const [id, value] of Object.entries(credits)) {
  check(images[id], `credits.json: mission ${id} has no images`);
  for (const credit of [value].flat()) {
    check(text(credit.uploader), `credits.json: mission ${id} has a credit without an uploader`);
    check(credit.files?.length, `credits.json: mission ${id} has a credit without files`);
    for (const file of credit.files ?? []) check(originals.has(`${id}/${file}`), `credits.json: mission ${id} has no image "${file}"`);
  }
}
for (const [id, file] of Object.entries(overrides.main)) check(originals.has(`${id}/${file}`), `image-overrides.json: mission ${id} has no image "${file}"`);
for (const key of Object.keys(overrides.focus)) check(originals.has(key), `image-overrides.json: there is no image "${key}"`);

const isMission = (link, where) => check(links.has(link), `${where}: there is no mission "${link}"`);
const slugs = new Map();
for (const s of [...series.series, ...series.collections]) {
  const where = `series.json, ${s.name}`;
  unique(slugs, s.slug, where, 'slug');
  for (const link of [...s.parts, ...(s.related ?? [])]) isMission(link, where);
  if (s.groups) check(s.groups.reduce((n, g) => n + g.count, 0) === s.parts.length, `${where}: the group counts don't add up to the number of parts`);
}
for (const link of series.factionVersions.flat()) isMission(link, 'series.json, factionVersions');
for (const top of topImages) {
  check(imageKeys.has(top.image), `top-images.json: there is no image "${top.image}"`);
  for (const link of top.missions) isMission(link, 'top-images.json');
}

if (problems.length) {
  console.error(`${problems.length} problem${problems.length === 1 ? '' : 's'} in the site data:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Site data is OK: ${missions.length} missions, ${imageKeys.size} images`);
