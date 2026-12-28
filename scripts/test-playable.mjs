// Plays every playable mission from start to finish and fails if one gets stuck. Run with: npm run test:play
import { readdirSync, readFileSync } from 'node:fs';
import { Game } from '../src/play/game.ts';
import { barrierHalf, buildLayout, isBarrier } from '../src/play/layout.ts';

const folder = new URL('../public/play/', import.meta.url);
let failed = false;
for (const file of readdirSync(folder).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
  const problems = [];
  let game = new Game(data), prompts = 0, steps = 0;
  const chosen = new Map(), layouts = {};
  let at = null, act = -1;
  const stuck = (why) => { problems.push(`${game.map.name}: ${why}`); };
  while (!game.complete && ++steps < 3000 && !problems.length) {
    if (steps % 10 === 0 && !game.talking) game = new Game(data, JSON.parse(JSON.stringify(game.save()))); // saving and loading must not lose anything
    const layout = (layouts[game.data.acts[game.act].map] ??= buildLayout(game.map));
    if (act !== game.act) { act = game.act; const s = game.map.items.find((i) => i.type === 'SPAWN'); if (!s) { stuck('no starting point'); break; } at = layout.nearest([s.x, s.z]); }
    if (game.talking) {
      const options = game.choices();
      prompts++;
      if (!game.prompt.body) problems.push(`Empty text in conversation ${game.talking.id}`);
      // Prefer whatever has been picked least, so every branch gets a turn and loops end.
      const key = (a) => `${game.talking.id}:${game.talking.prompt}:${game.prompt.actions.indexOf(a)}`;
      const pick = options.sort((a, b) => (chosen.get(key(a)) ?? 0) - (chosen.get(key(b)) ?? 0))[0];
      if (pick) chosen.set(key(pick), (chosen.get(key(pick)) ?? 0) + 1);
      game.choose(pick);
      continue;
    }
    if (game.canLeave) { game.leave(); continue; }
    const items = game.items();
    const walls = items.filter(isBarrier);
    const blocked = (a, b) => walls.some((w) => (a[1] - w.z) * (b[1] - w.z) <= 0 && Math.abs((a[0] + b[0]) / 2 - w.x) < barrierHalf);
    const go = (i) => { const p = layout.path(at, [i.x, i.z], blocked); if (p) at = p.at(-1); return !!p; };
    const touch = (i) => { if (i.type === 'ROOM_MARKER') game.reach(i); else game.use(i); };
    const wanted = game.active().flatMap((o) => { const t = game.targets(o); if (!t.length) stuck(`"${o.text}" has nothing to act on`); return t; });
    const target = wanted.find(go);
    if (target) { touch(target); continue; }
    const other = items.filter((i) => (i.type === 'ROOM_MARKER' ? !game.reached.has(i.id) : game.usable(i)?.kind === 'use')).find(go);
    if (other) touch(other); else stuck(`cannot get to "${game.active()[0]?.text}"`);
  }
  if (!game.complete && !problems.length) stuck('ran out of steps');
  // Every person, enemy and usable object must stand somewhere the player can get to.
  for (const [id, map] of Object.entries(data.maps)) {
    const layout = (layouts[id] ??= buildLayout(map)), start = map.items.find((i) => i.type === 'SPAWN');
    for (const i of map.items) if ((['CONTACT', 'KILL', 'ROOM_MARKER'].includes(i.type) || i.use) && !(i.friendly) && !layout.path([start.x, start.z], [i.x, i.z])) problems.push(`${map.name}: no way to ${i.name}`);
    for (const w of map.items.filter(isBarrier)) {
      const blocked = (a, b) => (a[1] - w.z) * (b[1] - w.z) <= 0 && Math.abs((a[0] + b[0]) / 2 - w.x) < barrierHalf;
      if (!layout.path([w.x, w.z - 10], [w.x, w.z + 10])) problems.push(`${map.name}: no way through ${w.name} once it is down`);
      if (layout.path([w.x, w.z - 10], [w.x, w.z + 10], blocked)) problems.push(`${map.name}: ${w.name} can be walked around`);
    }
    for (const c of layout.corridors) c.forEach((p, k) => { if (k && p[0] !== c[k - 1][0] && p[1] !== c[k - 1][1]) problems.push(`${map.name}: a corridor is not at a right angle`); });
  }
  const total = data.acts.flatMap((a) => a.steps.flatMap((s) => (s.branches ? s.branches.flat() : [s]))).length;
  console.log(`${problems.length ? 'FAILED' : 'ok'}  ${data.name}: ${game.done.size} of ${total} objectives, ${prompts} prompts read, ${steps} steps`);
  for (const p of problems) console.log(`        ${p}`);
  failed ||= problems.length > 0;
}
process.exit(failed ? 1 : 0);
