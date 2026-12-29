// Works out which side each of the Foundry's stock squads is on, and writes src/data/squads.json.
// Run with: node scripts/build-squads.mjs. Only needed if exports are added or these rules change.
// An export gives a squad's stock squad only as a number (ObjectID). Its side has to be learnt from how authors used it.
import { writeFileSync } from 'node:fs';
import { all, child, ids, load, parse, value } from './export.mjs';

const CROWD = /citizen|civilian|local|visitor|tourist|bystander|pedestrian|patron|people|passers|folk|dancer|children|beachgoer|rubberneck|spectator/i;
const uses = new Map(), seen = new Set();
for (const id of ids) {
  const text = load(id);
  if (seen.has(text)) continue; // some missions were exported twice
  seen.add(text);
  const tree = parse(text), side = /^\s*Faction Allegiance_(\w+)/m.exec(text)[1], targets = new Set();
  const walk = (n) => { for (const o of n.children) if (o.key === 'Objective' || o.key === 'Children') { for (const k of ['ComponentID', 'ExtraComponentID']) for (const v of (value(o, k) ?? '').split(',')) targets.add(v.trim()); walk(o); } };
  walk(child(tree, 'Mission'));
  for (const c of all(child(tree, 'Components'), 'Component')) {
    if (value(c, 'Type') !== 'KILL') continue;
    const stock = value(c, 'ObjectID'), name = (value(c, 'VisibleName') ?? '').replace(/^("|<&)|("|&>)$/g, '');
    uses.set(stock, [...(uses.get(stock) ?? []), { side, name, target: targets.has(c.value.split(' ')[0]) }]);
  }
}

const result = {};
for (const [stock, list] of [...uses].sort((a, b) => a[0] - b[0])) {
  const races = {};
  for (const { name } of list) { const race = /^(.+?) (?:enemy )?squad(?:ron)? - \w/.exec(name)?.[1].replace(/ D7$/, ''); if (race) races[race] = (races[race] ?? 0) + 1; }
  const race = Object.entries(races).sort((a, b) => b[1] - a[1])[0]?.[0];
  const count = (side, test) => list.filter((u) => u.side === side && test(u)).length;
  const enemy = (side) => count(side, (u) => u.target || /^hst/.test(u.name));
  // Authors rename squads, so a default name is dropped if the squad is a target in missions for its own side.
  if (race === 'Federation' && !count('Starfleet', (u) => u.target)) { result[stock] = 'Starfleet'; continue; }
  if ((race === 'Klingon' || race === 'Federation') && !count('Klingon', (u) => u.target)) { result[stock] = 'Klingon'; continue; }
  if (race) { result[stock] = /neutral/.test(race) ? 'everyone' : 'nobody'; continue; }
  if (!list.some((u) => u.target) && list.some((u) => CROWD.test(u.name))) { result[stock] = 'everyone'; continue; }
  const friends = ['Starfleet', 'Klingon'].filter((s) => count(s, (u) => /^frn/.test(u.name)) > enemy(s));
  if (friends.length) result[stock] = friends.length === 2 ? 'everyone' : friends[0];
  else if (enemy('Starfleet') && enemy('Klingon')) result[stock] = 'nobody';
  else if (enemy('Starfleet')) result[stock] = 'not Starfleet';
  else if (enemy('Klingon')) result[stock] = 'not Klingon';
}
writeFileSync(new URL('../src/data/squads.json', import.meta.url), `${JSON.stringify(result, null, 1)}\n`);
const totals = {};
for (const [stock, list] of uses) { const k = result[stock] ?? 'unknown'; totals[k] = [(totals[k]?.[0] ?? 0) + 1, (totals[k]?.[1] ?? 0) + list.length]; }
for (const [k, [stocks, squads]] of Object.entries(totals)) console.log(`${k}: ${stocks} stock squads, used ${squads} times`);
