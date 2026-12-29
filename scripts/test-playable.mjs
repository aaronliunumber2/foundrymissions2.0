// Plays every playable mission from start to finish and fails if one gets stuck. Run with: npm run test:play
import { readdirSync, readFileSync } from 'node:fs';
import { Game } from '../src/play/game.ts';
import { buildLayout, crosses, isBarrier, isGate, reachOf, targetsOf } from '../src/play/layout.ts';

const folder = new URL('../public/play/', import.meta.url);
const settings = JSON.parse(readFileSync(new URL('../src/data/playable.json', import.meta.url), 'utf8'));
let failed = false;
for (const file of readdirSync(folder).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
  const known = settings[data.id]?.problem, problems = [], targets = targetsOf(data);
  let game = new Game(data), prompts = 0, steps = 0;
  const chosen = new Map(), turns = new Map(), layouts = {};
  let at = null, act = -1;
  const stuck = (why) => { problems.push(`${game.map.name}: ${why}`); };
  while (!game.complete && ++steps < 3000 && !problems.length) {
    if (steps % 10 === 0 && !game.talking) game = new Game(data, JSON.parse(JSON.stringify(game.save()))); // saving and loading must not lose anything
    const layout = (layouts[game.data.acts[game.act].map] ??= buildLayout(game.map, targets));
    if (act !== game.act) { act = game.act; const s = game.map.items.find((i) => i.type === 'SPAWN'); if (!s) { stuck('no starting point'); break; } at = layout.nearest([s.x, s.z]); }
    if (game.talking) {
      const options = game.choices();
      prompts++;
      if (!game.prompt.body) problems.push(`Empty text in conversation ${game.talking.id}`);
      // Prefer whatever has been picked least, so every branch gets a turn and loops end.
      const key = (a) => `${game.talking.id}:${game.talking.prompt}:${game.prompt.actions.indexOf(a)}`;
      // Some conversations are puzzles, such as entering a code. After a while, take the shortest way out.
      const asked = (turns.get(game.talking.id) ?? 0) + 1, { prompts: pages } = data.dialogs[game.talking.id];
      turns.set(game.talking.id, asked);
      const exit = (a) => { let edge = [a.next]; const seen = new Set(edge); for (let n = 0; edge.length; n++) { if (edge.some((p) => !pages[p])) return n; edge = edge.flatMap((p) => pages[p].actions.map((b) => b.next)).filter((p) => !seen.has(p) && seen.add(p)); } return Infinity; };
      const pick = options.sort((a, b) => (asked > 100 ? exit(a) - exit(b) : 0) || (chosen.get(key(a)) ?? 0) - (chosen.get(key(b)) ?? 0))[0];
      if (pick) chosen.set(key(pick), (chosen.get(key(pick)) ?? 0) + 1);
      game.choose(pick);
      continue;
    }
    if (game.canLeave) { game.leave(); continue; }
    const items = game.items();
    const walls = items.filter(isBarrier);
    const blocked = (a, b) => walls.some((w) => crosses(layout.barriers.get(w.id), a, b));
    const go = (i) => { const end = layout.walk(at, [i.x, i.z], blocked).at(-1), near = Math.hypot(end[0] - i.x, end[1] - i.z) <= reachOf(i, game.map.style); if (near) at = end; return near; };
    const touch = (i) => { if (i.type === 'ROOM_MARKER') game.reach(i); else game.use(i); };
    const wanted = game.active().flatMap((o) => { const t = game.targets(o); if (!t.length) stuck(`"${o.text}" has nothing to act on`); return t; });
    const target = wanted.find(go);
    if (target) { touch(target); continue; }
    const other = items.filter((i) => (i.type === 'ROOM_MARKER' ? !game.reached.has(i.id) : game.usable(i)?.kind === 'use')).find(go) ?? items.filter((i) => game.usable(i)?.kind === 'fight').find(go);
    if (other) touch(other); else stuck(`cannot get to "${game.active()[0]?.text}"`);
  }
  if (!game.complete && !problems.length) stuck('ran out of steps');
  // Every person, enemy and usable object must stand somewhere the player can get to.
  const met = (i) => game.reached.has(i.id) || game.finished.has(i.id);
  for (const [id, map] of Object.entries(data.maps)) {
    const layout = (layouts[id] ??= buildLayout(map, targets)), start = map.items.find((i) => i.type === 'SPAWN');
    for (const i of map.items) if ((['CONTACT', 'KILL', 'ROOM_MARKER'].includes(i.type) || i.use) && !(i.friendly) && !met(i) && !layout.path([start.x, start.z], [i.x, i.z])) problems.push(`${map.name}: no way to ${i.name}`);
    for (const w of map.items.filter(isGate)) {
      // Fields that go away together make one barrier.
      const group = map.items.filter((i) => isGate(i) && JSON.stringify([i.when, i.hide]) === JSON.stringify([w.when, w.hide]));
      const blocked = (a, b) => group.some((g) => crosses(layout.barriers.get(g.id), a, b));
      const { along: [ax, az] } = layout.barriers.get(w.id), [front, back] = [10, -10].map((d) => [w.x - az * d, w.z + ax * d]);
      if (!layout.path(front, back)) problems.push(`${map.name}: no way through ${w.name} once it is down`);
      if (layout.path(front, back, blocked)) problems.push(`${map.name}: ${w.name} can be walked around`);
    }
    for (const c of layout.corridors) c.forEach((p, k) => { if (k && p[0] !== c[k - 1][0] && p[1] !== c[k - 1][1]) problems.push(`${map.name}: a corridor is not at a right angle`); });
  }
  const total = data.acts.flatMap((a) => a.steps.flatMap((s) => (s.branches ? s.branches.flat() : [s]))).length;
  console.log(`${problems.length ? (known ? 'known' : 'FAILED') : 'ok'}  ${data.name}: ${game.done.size} of ${total} objectives, ${prompts} prompts read, ${steps} steps`);
  for (const p of problems) console.log(`        ${p}`);
  // A mission with a "problem" setting warns players on its page, so it is expected to fail.
  if (known && !problems.length) console.log('        It passes now, so its "problem" setting can go');
  failed ||= problems.length > 0 && !known;
}
process.exit(failed ? 1 : 0);
