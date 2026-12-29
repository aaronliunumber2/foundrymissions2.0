// Works out what each of the Foundry's stock squads is, and which side it is on.
// Run with: npm run squads. Needed when exports are added, or after editing src/data/squad-corrections.json.
// It reads ../MissionExports and the corrections, and writes src/data/squads.json (for the game) and docs/SQUADS.md (to read).
// An export gives a squad's stock squad only as a number (ObjectID). The rest has to be learnt from how authors used it.
import { readFileSync, writeFileSync } from 'node:fs';
import { all, child, ids, load, parse, value } from './export.mjs';

const root = new URL('../', import.meta.url);
const corrections = JSON.parse(readFileSync(new URL('src/data/squad-corrections.json', root), 'utf8'));
const titles = new Map(Object.values(JSON.parse(readFileSync(new URL('src/data/missions.json', root), 'utf8'))).map((m) => [String(m.id), m.name]));
const SIDES = ['Starfleet', 'Klingon', 'everyone', 'nobody', 'ally of Starfleet', 'ally of Klingon', 'not Starfleet', 'not Klingon'];
const CROWD = /citizen|civilian|local|visitor|tourist|bystander|pedestrian|patron|people|passers|folk|dancer|children|beachgoer|rubberneck|spectator/i;
const DEFAULT = /^(.+?) (?:enemy )?squad(?:ron)? - \w/;
const clean = (text) => (text ?? '').replace(/^("|<&)|("|&>)$/g, '').replace(/\\n/g, ' ').replace(/\s+/g, ' ').trim();
const race = (name) => DEFAULT.exec(name)?.[1].replace(/ D7$/, '').replace(/^(Plaza|Lobby) /, '');
const most = (list) => [...Map.groupBy(list.filter(Boolean), (x) => x)].sort((a, b) => b[1].length - a[1].length).map(([x]) => x);

const uses = new Map(), seen = new Set();
for (const id of ids) {
  const text = load(id);
  if (seen.has(text)) continue; // some missions were exported twice
  seen.add(text);
  const tree = parse(text), side = /^\s*Faction Allegiance_(\w+)/m.exec(text)[1], targets = new Set();
  const walk = (n) => { for (const o of n.children) if (o.key === 'Objective' || o.key === 'Children') { for (const k of ['ComponentID', 'ExtraComponentID']) for (const v of (value(o, k) ?? '').split(',')) targets.add(v.trim()); walk(o); } };
  walk(child(tree, 'Mission'));
  const components = new Map(all(child(tree, 'Components'), 'Component').map((c) => [c.value.split(' ')[0], c]));
  for (const [cid, c] of components) {
    if (value(c, 'Type') !== 'KILL') continue;
    const stock = value(c, 'ObjectID'), members = (value(c, 'ChildIDs') ?? '').split(',').map((k) => components.get(k.trim())).filter(Boolean);
    uses.set(stock, [...(uses.get(stock) ?? []), { side, name: clean(value(c, 'VisibleName')).replace(/ #\d+$/, ''), target: targets.has(cid), mission: titles.get(id) ?? `Mission ${id}`, members: members.map((m) => clean(value(m, 'VisibleName'))) }]);
  }
}

/** What the exports say about one stock squad: { side, faction, why }. */
function learn(list) {
  const count = (side, test) => list.filter((u) => u.side === side && test(u)).length;
  const enemy = (side) => count(side, (u) => u.target || /^hst/.test(u.name));
  const [faction] = most(list.map((u) => race(u.name)));
  if (faction) {
    // Authors rename squads, so a default name is not believed if the squad is a target in missions for its own side.
    const own = faction === 'Federation' && count('Starfleet', (u) => u.target) ? 'Klingon' : faction;
    if (own !== faction) return { side: 'Klingon', faction: own, why: 'default name, and a target in Starfleet missions' };
    return { side: { Federation: 'Starfleet', Klingon: 'Klingon' }[faction] ?? (/neutral/.test(faction) ? 'everyone' : 'nobody'), faction, why: 'default name' };
  }
  if (!list.some((u) => u.target) && list.some((u) => CROWD.test(u.name))) return { side: 'everyone', why: 'used as a crowd' };
  const friends = ['Starfleet', 'Klingon'].filter((s) => count(s, (u) => /^frn/.test(u.name)) > enemy(s));
  if (friends.length) return { side: friends.length === 2 ? 'everyone' : `ally of ${friends[0]}`, why: 'labelled friendly' };
  const enemies = ['Starfleet', 'Klingon'].filter(enemy);
  if (!enemies.length) return {};
  return { side: enemies.length === 2 ? 'nobody' : `not ${enemies[0]}`, why: list.some((u) => u.target) ? 'has to be defeated' : 'labelled hostile' };
}

const squads = {};
for (const [stock, list] of [...uses].sort((a, b) => a[0] - b[0])) {
  const found = learn(list), fix = corrections[stock];
  const name = most(list.filter((u) => race(u.name) === found.faction && found.faction).map((u) => u.name))[0];
  squads[stock] = { ...found, name, uses: list.length };
  if (!fix) continue;
  const side = fix.side ?? (fix.faction && ({ Federation: 'Starfleet', Klingon: 'Klingon' }[fix.faction] ?? 'nobody'));
  if (side && !SIDES.includes(side)) throw new Error(`${stock}: "${side}" is not a side. Use one of: ${SIDES.join(', ')}`);
  Object.assign(squads[stock], fix.faction && { faction: fix.faction }, fix.name && { name: fix.name }, side && { side }, { why: `correction${fix.note ? `: ${fix.note}` : ''}` });
}
for (const stock of Object.keys(corrections)) if (!uses.has(stock)) throw new Error(`${stock} is in squad-corrections.json, but no mission uses it`);
writeFileSync(new URL('src/data/squads.json', root), `{\n${Object.entries(squads).map(([k, v]) => `  "${k}": ${JSON.stringify(v)}`).join(',\n')}\n}\n`);

// --- The table to read ---
const cell = (text) => String(text ?? '').replace(/\|/g, '\\|').replace(/[<>]/g, '');
const some = (list, n) => { const names = most(list); return names.slice(0, n).join(', ') + (names.length > n ? ` and ${names.length - n} more` : ''); };
const row = ([stock, s]) => {
  const list = uses.get(stock), missions = most(list.map((u) => u.mission));
  return `| ${[stock, s.faction, s.name, s.why, some(list.map((u) => u.name).filter((n) => n !== s.name), 4), some(list.flatMap((u) => u.members), 4), `${s.uses} in ${missions.length === 1 ? missions[0] : `${missions.length} missions`}`].map(cell).join(' | ')} |`;
};
const groups = [
  ['Starfleet', 'Starfleet squads', 'Friendly in Starfleet missions, hostile in Klingon ones.'],
  ['Klingon', 'Klingon squads', 'Friendly in Klingon missions, hostile in Starfleet ones.'],
  ['ally of Starfleet', 'Allies in Starfleet missions', 'Friendly in Starfleet missions, not known for Klingon ones. Many look like Romulan Republic or allied Klingon squads.'],
  ['ally of Klingon', 'Allies in Klingon missions', 'Friendly in Klingon missions, not known for Starfleet ones.'],
  ['everyone', 'Crowds and neutrals', 'Friendly in every mission.'],
  ['nobody', 'Always hostile', 'Hostile in every mission.'],
  ['not Starfleet', 'Hostile in Starfleet missions', 'Not known for Klingon missions. Some of these are probably Klingon squads.'],
  ['not Klingon', 'Hostile in Klingon missions', 'Not known for Starfleet missions. Some of these are probably Starfleet squads.'],
  [undefined, 'Unknown', 'No evidence either way. The game treats them as hostile.'],
];
const entries = Object.entries(squads).sort((a, b) => !a[1].faction - !b[1].faction || (a[1].faction ?? '').localeCompare(b[1].faction ?? '') || !a[1].name - !b[1].name || (a[1].name ?? '').localeCompare(b[1].name ?? '') || b[1].uses - a[1].uses);
writeFileSync(new URL('docs/SQUADS.md', root), `# Stock squads

The Foundry's ready-made squads, by the number an export gives them (\`ObjectID\`). ${entries.length} are used in ${seen.size} different exports. An export never names the stock squad, so everything here was worked out from how authors used it.

**Don't edit this file.** \`npm run squads\` writes it. To correct or fill in a squad, add it to \`src/data/squad-corrections.json\`, then run \`npm run squads\` and \`npm run playable\`:

\`\`\`json
{ "-1234567890": { "faction": "Romulan", "name": "Romulan squadron - Cruiser 01", "note": "how you know" } }
\`\`\`

Every part is optional. Giving a faction sets the side: Federation is friendly in Starfleet missions, Klingon in Klingon missions, and anything else is hostile. To say otherwise, add \`"side"\` with one of: ${SIDES.map((s) => `\`${s}\``).join(', ')}.

Decisions about one squad in one mission are in \`src/data/playable.json\` instead.

${groups.filter(([side]) => entries.some(([, s]) => s.side === side)).map(([, title]) => `- [${title}](#${title.toLowerCase().replace(/ /g, '-')})`).join('\n')}
${groups.map(([side, title, about]) => { const list = entries.filter(([, s]) => s.side === side); return !list.length ? '' : `\n## ${title}\n\n${about} ${list.length} stock squads.\n\n| Number | Faction | Default name | How we know | Names authors gave it | Members | Used |\n|---|---|---|---|---|---|---|\n${list.map(row).join('\n')}\n`; }).join('')}`);
for (const [side, title] of groups) console.log(`${title}: ${entries.filter(([, s]) => s.side === side).length}`);
