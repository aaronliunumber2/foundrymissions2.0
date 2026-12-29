// Turns Foundry exports into the data the browser game reads: public/play/<link>.json.
// Run with: npm run playable. Missions and their settings are listed in src/data/playable.json.
// The export format is described in docs/FORMAT.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

const root = new URL('../', import.meta.url);
const settings = JSON.parse(readFileSync(new URL('src/data/playable.json', root), 'utf8'));
const squads = JSON.parse(readFileSync(new URL('src/data/squads.json', root), 'utf8'));
const missions = JSON.parse(readFileSync(new URL('src/data/missions.json', root), 'utf8'));

function unzip(buffer) {
  let entry = buffer.readUInt32LE(buffer.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1')) + 16);
  while (buffer.readUInt32LE(entry) === 0x02014b50) {
    const [method, size, nameLength, extra, comment, start] = [buffer.readUInt16LE(entry + 10), buffer.readUInt32LE(entry + 20), buffer.readUInt16LE(entry + 28), buffer.readUInt16LE(entry + 30), buffer.readUInt16LE(entry + 32), buffer.readUInt32LE(entry + 42)];
    if (buffer.toString('utf8', entry + 46, entry + 46 + nameLength) === 'export.txt') {
      const from = start + 30 + buffer.readUInt16LE(start + 26) + buffer.readUInt16LE(start + 28);
      const data = buffer.subarray(from, from + size);
      return (method === 8 ? inflateRawSync(data) : data).toString('utf8');
    }
    entry += 46 + nameLength + extra + comment;
  }
  throw new Error('export.txt not found in the zip');
}

// --- Parsing ---
const END_BLOCKS = new Set(['SkyGroup', 'ExternVar', 'SpecificValue']);
function parse(text) {
  const lines = text.split('\r\n').map((l) => l.replace(/^\t+/, '')).filter((l) => l !== '');
  let i = 1;
  const body = (close) => {
    const nodes = [];
    while (lines[i] !== close) {
      if (i >= lines.length) throw new Error('The export ends in the middle of a block');
      const [, key, value] = /^(\S+)(?: (.*))?$/.exec(lines[i++]);
      const node = { key, value: value ?? null, children: [] };
      if (END_BLOCKS.has(key)) node.children = body('End');
      else if (lines[i] === '{') { i++; node.children = body('}'); }
      nodes.push(node);
    }
    i++;
    return nodes;
  };
  return { children: body('}') };
}
const child = (n, key) => n?.children.find((c) => c.key === key);
const all = (n, key) => n.children.filter((c) => c.key === key);
const raw = (n, key) => child(n, key)?.value?.trim();
const string = (value) => {
  if (value == null) return '';
  if (value.startsWith('<&')) return value.slice(2, -2).replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c));
  return (value.startsWith('"') ? value.slice(1, -1) : value).replace(/\\n/g, '\n');
};
const text = (n, key) => string(raw(n, key));
const ids = (value) => (value ?? '').split(',').map((s) => s.trim()).filter(Boolean).map(Number);
const localName = (value) => value.split(':')[1];

// --- Converting ---
const unknown = [];
// Places in the normal game world where a mission sends the player to talk to someone.
const PLACES = { Dom_Bajor_Ground: 'Bajor', Crd_Ds9_Promenade_Ground: 'Deep Space 9', Klg_Qonos_Ground_02: "Qo'noS", Neu_Bar_Ground: 'Drozana Station', Kfr_Vulcan_Ground: 'Vulcan' };
function convert(id, tree, options) {
  const mission = missions.find((m) => m.id === id);
  const story = child(tree, 'Mission');
  const components = new Map(all(child(tree, 'Components'), 'Component').map((c) => [parseInt(c.value), c]));
  const costumes = new Map(all(tree, 'Costume').map((c) => [raw(c, 'Name'), text(c, 'DisplayName')]));

  const condition = (node, self, objective) => {
    if (!node) return undefined;
    const type = node.value ?? 'OBJECTIVE_IN_PROGRESS';
    let list = ids(raw(node, 'ObjectiveID') ?? raw(node, 'ComponentID'));
    if (objective !== undefined) list = list.map((n) => (n === -1 ? objective : n));
    const result = [type, list];
    // Triggers can carry leftover prompts that don't belong to them; only this type uses them.
    if (type === 'DIALOG_PROMPT_REACHED') result.push(all(node, 'DialogPrompt').map((p) => `${raw(p, 'DialogID') ?? self}:${raw(p, 'PromptID') ?? 'root'}`));
    return result;
  };
  const when = (node, self) => { const c = condition(node, self); return !c || c[0] === 'MAP_START' ? undefined : c; };
  const hide = (node, self) => { const c = condition(node, self); return !c || c[0] === 'MANUAL' ? undefined : c; };
  // Characters without a name of their own go by the name of their costume, minus any number the author gave it.
  const nameOf = (cid) => {
    const c = components.get(cid);
    return text(c, 'VisibleName') || (costumes.get(raw(c, 'CostumeName')) ?? '').replace(/(?<=[a-z]{3}) ?\d+$/, '');
  };
  const speaker = (n, actor) => {
    if (text(n, 'PromptTitle')) return text(n, 'PromptTitle');
    if (actor) return nameOf(actor);
    const costume = raw(n, 'PromptCostume');
    if (costume && costumes.has(costume)) return costumes.get(costume);
    const officer = raw(n, 'PromptPetCostume');
    return officer ? `${officer.split('_')[0]} officer` : '';
  };

  const dialogs = {};
  for (const [cid, c] of components) {
    if (raw(c, 'Type') !== 'DIALOG_TREE') continue;
    const actor = raw(c, 'ActorID') && Number(raw(c, 'ActorID'));
    const objective = raw(c, 'ObjectiveID') && Number(raw(c, 'ObjectiveID'));
    const prompt = (n) => ({
      speaker: speaker(n, actor), body: text(n, 'PromptBody'),
      actions: all(n, 'Action').map((a) => ({
        text: string(a.value), next: raw(a, 'NextPromptID') === '-1' ? 'root' : raw(a, 'NextPromptID'),
        when: when(child(a, 'ShowWhen'), cid), hide: hide(child(a, 'HideWhen'), cid),
      })),
    });
    dialogs[cid] = {
      map: raw(child(c, 'Placement'), 'MapName'), actor: actor || undefined, objective: objective || undefined, isDefault: raw(c, 'IsDefault') === '1' || undefined,
      when: condition(child(c, 'When'), cid, objective || undefined),
      prompts: Object.fromEntries([['root', prompt(c)], ...all(c, 'Prompt').map((p) => [p.value, prompt(p)])]),
    };
  }

  const kinds = { OBJECT: 'use', BUILDING: 'use', ROOM_MARKER: 'reach', KILL: 'fight', DIALOG_TREE: 'talk', WHOLE_MAP: 'arrive' };
  const objective = (o) => {
    const target = Number(raw(o, 'ComponentID'));
    return { id: Number(o.value), text: text(o, 'UIString'), kind: kinds[raw(components.get(target), 'Type')], targets: [target, ...ids(raw(o, 'ExtraComponentID'))], use: text(o, 'InteractText') || undefined, note: text(o, 'SuccessFloaterText') || undefined };
  };
  const place = (cid) => raw(child(components.get(cid), 'Placement'), 'ExternalMap');
  const firstMap = (o) => {
    const target = Number(raw(o, 'ComponentID'));
    return raw(o, 'ComponentMapName') ?? place(target) ?? place(Number(raw(components.get(target), 'ActorID'))) ?? all(o, 'Children').map(firstMap).find(Boolean);
  };
  // Transitions are stored out of order, so the play order comes from the objectives.
  const links = all(story, 'MapLink');
  const acts = [];
  for (const o of all(story, 'Objective')) {
    const map = firstMap(o) ?? acts.at(-1)?.map;
    if (acts.at(-1)?.map !== map) {
      const i = links.findIndex((l) => raw(l, 'SpawnInternalMapName') === map);
      const block = i >= 0 ? child(links.splice(i, 1)[0], 'DialogBlock') : { children: [] };
      acts.push({ map, entry: { speaker: speaker(block), body: text(block, 'PromptBody'), button: text(block, 'Action') || 'Continue' }, steps: [] });
    }
    acts.at(-1).steps.push(raw(o, 'Type') === 'ALL_OF' ? { branches: all(o, 'Children').map((b) => all(b, 'Children').map(objective)) } : objective(o));
  }

  // Which squads are on the player's side. Needing to defeat one settles it, then the author's label, then its stock squad.
  const side = raw(child(child(tree, 'Project'), 'RestrictionProperties'), 'Faction');
  const needed = new Set([...acts.flatMap((a) => a.steps.flatMap((s) => (s.branches ? s.branches.flat() : [s]))).flatMap((o) => o.targets)]);
  for (const c of components.values()) for (const n of [c, ...all(c, 'Action'), ...all(c, 'Prompt').flatMap((p) => all(p, 'Action'))]) for (const k of ['When', 'HideWhen', 'ShowWhen']) if (child(n, k)?.value === 'COMPONENT_COMPLETE') ids(raw(child(n, k), 'ComponentID')).forEach((i) => needed.add(i));
  const isFriendly = (cid, c) => {
    if (options.friendly?.includes(cid) || options.bystanders?.includes(cid)) return true;
    if (options.hostile?.includes(cid) || needed.has(cid)) return false;
    const label = /^(frn|ext|hst)/.exec(text(c, 'VisibleName'))?.[1];
    if (label) return label !== 'hst';
    const stock = squads[raw(c, 'ObjectID')]?.side;
    // "not Klingon" and "ally of Klingon" say nothing about a Starfleet mission, and the other way round.
    if (!stock || (/^(not|ally of) /.test(stock) && `Allegiance_${stock.split(' ').at(-1)}` !== side)) unknown.push({ mission: mission.name, map: raw(child(c, 'Placement'), 'MapName'), id: cid, name: text(c, 'VisibleName'), stock: raw(c, 'ObjectID') });
    return stock === 'everyone' || `Allegiance_${stock?.replace('ally of ', '')}` === side;
  };

  // Crowds, extras and anyone playing an animation stay out of the fighting.
  const isIdle = (cid, c) => {
    const stock = squads[raw(c, 'ObjectID')]?.side;
    return /animate|timid|chat/i.test(raw(c, 'FSMRef') ?? '') || stock === 'everyone' || /^ext/.test(text(c, 'VisibleName')) || options.bystanders?.includes(cid);
  };

  // The editor numbers its default names: "Klingon enemy squadron 3 - Cruiser" becomes "Klingon squadron".
  const label = (type, name) => { const plain = name.replace(/ #\d+$/, ''); return type === 'KILL' ? plain.replace(/(?: enemy)? (squad(?:ron)?)\b.*/i, ' $1') : plain; };
  const contactName = (cid) => nameOf(cid) || Object.values(dialogs).find((d) => d.actor === cid)?.prompts.root.speaker || '';

  const maps = {};
  // The export has no layout for these, so they are only a name and the people to talk to, side by side.
  for (const { map: id } of acts) {
    if (maps[id] || all(tree, 'Map').some((m) => localName(raw(m, 'Name')) === id)) continue;
    if (!PLACES[id]) throw new Error(`Add a name for ${id} to PLACES`);
    const people = [...components.keys()].filter((cid) => raw(components.get(cid), 'Type') === 'CONTACT' && place(cid) === id);
        maps[id] = { name: PLACES[id], style: 'place', items: [{ id: 0, type: 'SPAWN', name: '', x: 0, z: 0, y: 0, rot: 0 }, ...people.map((cid, i) => ({ id: cid, type: 'CONTACT', name: contactName(cid), x: (i - (people.length - 1) / 2) * 14, z: 14, y: 0, rot: 180 }))] };
  }
  for (const m of all(tree, 'Map')) {
    const mapId = localName(raw(m, 'Name'));
    if (!acts.some((a) => a.map === mapId)) continue;
    const stock = raw(child(m, 'Prefab'), 'MapName') ?? '';
    const style = options.mapStyles?.[mapId] ?? (child(m, 'Space') || /space|system|sector/i.test(stock) ? 'space' : /cave/i.test(stock) ? 'cave' : 'rooms');
    const items = [];
    for (const [cid, c] of components) {
      const place = child(c, 'Placement');
      const type = raw(c, 'Type') ?? 'SPAWN';
      if (raw(place, 'MapName') !== mapId || ['ACTOR', 'DIALOG_TREE', 'RESPAWN', 'PATROL_POINT', 'WHOLE_MAP'].includes(type)) continue;
      const [x, y, z] = (raw(place, 'Position') ?? '0,0,0').split(',').map((n) => Math.round(Number(n) * 10) / 10);
      const members = ids(raw(c, 'ChildIDs')).map((n) => raw(child(components.get(n), 'Placement'), 'Position')).filter(Boolean).map((p) => p.split(',').map((n) => Math.round(Number(n) * 10) / 10)).map((p) => [p[0], p[2]]);
      items.push({
        id: cid, type, name: type === 'CONTACT' ? label(type, contactName(cid)) : label(type, text(c, 'VisibleName')), x, z, y, rot: Math.round(Number(raw(place, 'Rotation') ?? 0)),
        when: when(child(c, 'When'), cid), hide: hide(child(c, 'HideWhen'), cid),
        radius: raw(c, 'VolumeRadius') ? Math.round(Number(raw(c, 'VolumeRadius'))) : undefined,
        use: child(c, 'InteractTriggerGroup') && type !== 'ROOM_MARKER' ? text(child(c, 'InteractTriggerGroup'), 'InteractText') || 'Interact' : undefined,
        friendly: (type === 'KILL' && isFriendly(cid, c)) || undefined, idle: (type === 'KILL' && isIdle(cid, c)) || undefined, members: members.length ? members : undefined,
      });
    }
    maps[mapId] = { name: text(m, 'DisplayName'), style, items };
  }
  return { id, link: mission.link, name: mission.name, version: options.version, intro: text(child(story, 'GrantBlock'), 'PromptBody'), acts, maps, dialogs };
}

mkdirSync(new URL('public/play/', root), { recursive: true });
for (const [id, options] of Object.entries(settings)) {
  const zip = readFileSync(new URL(`../MissionExports/${id}/exports/export.zip`, root));
  const data = convert(Number(id), parse(unzip(zip)), options);
  const json = JSON.stringify(data);
  writeFileSync(new URL(`public/play/${data.link}.json`, root), json);
  console.log(`${data.name}: ${data.acts.length} maps, ${Object.keys(data.dialogs).length} conversations, ${Math.round(json.length / 1024)} KB`);
}
console.log(`${unknown.length} squads are treated as hostile because their side isn't known`);
if (process.argv[2] === '--unknown') console.log(JSON.stringify(unknown));
