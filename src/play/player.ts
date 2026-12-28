// The playable mission: connects the rules (game.ts), the map (draw.ts) and the page.
import { escapeHtml } from '../lib/card';
import { Game, type Save } from './game.ts';
import { barrierHalf, buildLayout, isBarrier, type Layout, type Point } from './layout.ts';
import { draw, type View } from './draw.ts';
import type { Item, Playable } from './types.ts';

interface Character { rank: string; first: string; last: string; ship: string }
const ISSUES = 'https://github.com/aaronliunumber2/foundrymissions2.0/issues/new';
const read = <T>(key: string): T | null => { try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; } };
const write = (key: string, value: unknown) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing: play without saving */ } };

export async function open(link: string): Promise<void> {
  const root = document.getElementById('player') as HTMLDialogElement;
  const $ = <T extends HTMLElement = HTMLElement>(name: string) => root.querySelector<T>(`[data-play="${name}"]`)!;
  root.showModal();
  if (root.dataset.ready) return;
  const response = await fetch(`/play/${link}.json`).catch(() => null);
  if (!response?.ok) { $('start').innerHTML = '<div class="play-card"><h2>The mission could not be loaded</h2><p>Check your connection, then close this and try again.</p></div>'; return; }
  const data: Playable = await response.json();
  root.dataset.ready = 'true';

  const canvas = $<HTMLCanvasElement>('map'), ctx = canvas.getContext('2d')!;
  const saveKey = `play:${link}`;
  let hero = read<Character>('play:character') ?? { rank: 'Captain', first: 'Sam', last: 'Reyes', ship: 'Endeavour' };
  let game: Game, layout: Layout, act = -1, player: Point = [0, 0], heading = 0, route: Point[] = [], goal: Item | null = null;
  let spots = new Map<number, Point>(), items: Item[] = [], near: Item | null = null, fight: { id: number; start: number } | null = null;
  let running = false, last = 0, notesShown = 0, noteUntil = 0, staying = false;
  const keys = new Set<string>();
  const view: View = { width: 0, height: 0, scale: 1, x: 0, z: 0 };

  // --- Text ---
  const values = (): Record<string, string> => ({ rank: hero.rank, firstname: hero.first, lastname: hero.last, nickname: hero.first, shipname: hero.ship, shipfullname: `U.S.S. ${hero.ship}`, shipregistry: 'NCC-93001' });
  const plain = (text: string) => text.replace(/\[(\w+)\]/g, (all, tag: string) => values()[tag.toLowerCase()] ?? all);
  const rich = (text: string) => escapeHtml(plain(text)).replace(/\[(\/?)(ooc|missioninfo)\]/gi, (_, close, tag: string) => (close ? '</span>' : `<span class="${tag.toLowerCase()}">`));

  // --- Start screen ---
  const saved = read<{ version: number; save: Save; at: Point }>(saveKey);
  const canResume = saved?.version === data.version;
  $('intro').innerHTML = rich(data.intro);
  const form = $<HTMLFormElement>('form');
  for (const [k, v] of Object.entries(hero)) (form.elements.namedItem(k) as HTMLInputElement).value = v;
  $('resume').hidden = !canResume;
  $('begin').textContent = canResume ? 'Start over' : 'Begin mission';
  $('begin').classList.toggle('quiet', canResume);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form), get = (k: string, d: string) => String(f.get(k) ?? '').trim() || d;
    hero = { rank: get('rank', 'Captain'), first: get('first', 'Sam'), last: get('last', 'Reyes'), ship: get('ship', 'Endeavour').replace(/^U\.?S\.?S\.?\s+/i, '') };
    write('play:character', hero);
    const resume = (e as SubmitEvent).submitter === $('resume') && canResume;
    game = new Game(data, resume ? saved!.save : undefined);
    $('start').hidden = true;
    enter(resume ? saved!.at : undefined);
    if (!resume) transition(data.acts[0], () => { running = true; changed(); });
    else { running = true; changed(); }
    canvas.focus();
    last = performance.now();
    requestAnimationFrame(frame);
  });

  // --- Maps ---
  function enter(at?: Point) {
    act = game.act;
    layout = buildLayout(game.map);
    const spawn = game.map.items.find((i) => i.type === 'SPAWN')!;
    player = at ?? layout.nearest([spawn.x, spawn.z]);
    heading = (spawn.rot * Math.PI) / 180;
    route = []; goal = null; fight = null; staying = false;
    resize();
    [view.x, view.z] = player;
    // Move people and objects that share a spot apart, so each can be seen and picked.
    spots = new Map();
    const apart = (game.map.style === 'space' ? 74 : 30) / view.scale, crowd = game.map.items.filter((i) => i.type === 'CONTACT' || i.type === 'KILL' || (i.type === 'OBJECT' && (i.use || /^(USS|I\.?K\.?S)/.test(i.name))));
    const places: Point[] = [];
    for (const i of crowd) {
      const same = crowd.find((o) => o !== i && spots.has(o.id) && o.x === i.x && o.z === i.z && o.name === i.name);
      if (same) { spots.set(i.id, spots.get(same.id)!); continue; }
      let place: Point = [i.x, i.z];
      for (let k = 1; k < 40 && places.some((p) => Math.hypot(p[0] - place[0], p[1] - place[1]) < apart); k++) { const a = k * 2.4, r = (apart * Math.sqrt(k)) / 1.6; place = [i.x + Math.cos(a) * r, i.z + Math.sin(a) * r]; if (!layout.walkable(...place)) place = [i.x, i.z]; }
      spots.set(i.id, place); places.push(place);
    }
  }
  const spot = (i: Item): Point => spots.get(i.id) ?? [i.x, i.z];
  function resize() {
    const box = canvas.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
    view.width = box.width; view.height = box.height;
    canvas.width = Math.round(box.width * ratio); canvas.height = Math.round(box.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const small = Math.min(box.width, box.height * 1.4) < 700;
    view.scale = game?.map.style === 'space' ? (small ? 0.5 : 0.75) : small ? 2.1 : 2.9;
  }
  new ResizeObserver(() => { if (game && root.open) resize(); }).observe(canvas);

  const blocked = (a: Point, b: Point) => items.some((w) => isBarrier(w) && (a[1] - w.z) * (b[1] - w.z) <= 0 && Math.abs((a[0] + b[0]) / 2 - w.x) < barrierHalf);
  const reach = (i: Item) => (game.map.style === 'space' ? (i.type === 'KILL' ? 190 : 95) : i.type === 'KILL' ? 42 : 17);

  // --- Moving ---
  function walkTo(p: Point, item: Item | null = null) {
    // If something is in the way, walk up to it.
    let found = layout.path(player, p, blocked);
    if (!found) { const full = layout.path(player, p) ?? []; found = full.length ? cut(full) : []; }
    route = found.slice(1); goal = item;
  }
  function cut(path: Point[]): Point[] {
    const out: Point[] = [path[0]];
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]], n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 3);
      for (let k = 1; k <= n; k++) { const q: Point = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; if (blocked(out.at(-1)!, q)) return out; out.push(q); }
    }
    return out;
  }
  /** Where to go next: the objective, or whatever opens the way to it. */
  function lead(): Item | null {
    const targets = game.active().flatMap((o) => game.targets(o)).sort((a, b) => far(a) - far(b));
    if (!targets.length) return null;
    if (layout.path(player, spot(targets[0]), blocked)) return targets[0];
    return items.filter((i) => (i.type === 'ROOM_MARKER' ? !game.reached.has(i.id) : game.usable(i)?.kind === 'use') && layout.path(player, spot(i), blocked)).sort((a, b) => far(a) - far(b))[0] ?? targets[0];
  }
  const far = (i: Item) => { const p = spot(i); return Math.hypot(p[0] - player[0], p[1] - player[1]); };

  function move(seconds: number) {
    const speed = (game.map.style === 'space' ? 330 : 75) * seconds;
    let dx = Number(keys.has('right')) - Number(keys.has('left')), dz = Number(keys.has('up')) - Number(keys.has('down'));
    if (dx || dz) {
      route = []; goal = null;
      const n = Math.hypot(dx, dz); dx = (dx / n) * speed; dz = (dz / n) * speed;
      heading = Math.atan2(dx, dz);
      for (const next of [[player[0] + dx, player[1] + dz], [player[0] + dx, player[1]], [player[0], player[1] + dz]] as Point[]) if ((next[0] !== player[0] || next[1] !== player[1]) && layout.walkable(...next) && !blocked(player, next)) { player = next; break; }
      return;
    }
    let left = speed;
    while (route.length && left > 0) {
      const to = route[0], d = Math.hypot(to[0] - player[0], to[1] - player[1]);
      if (goal && goal.type !== 'ROOM_MARKER' && far(goal) < reach(goal) * 0.8) { route = []; break; }
      if (blocked(player, to) && d < 6) { route = []; break; }
      if (d > 0.01) heading = Math.atan2(to[0] - player[0], to[1] - player[1]);
      if (d <= left) { player = to; route.shift(); left -= d; } else { player = [player[0] + ((to[0] - player[0]) * left) / d, player[1] + ((to[1] - player[1]) * left) / d]; left = 0; }
    }
  }

  // --- Each frame ---
  function frame(now: number) {
    if (!root.open) return; // closing pauses the game
    requestAnimationFrame(frame);
    const seconds = Math.min(0.05, (now - last) / 1000); last = now;
    const free = running && !game.talking && !fight && $('panel').hidden;
    if (free) {
      move(seconds);
      for (const i of items) if (i.type === 'ROOM_MARKER' && !game.reached.has(i.id) && Math.hypot(i.x - player[0], i.z - player[1]) <= Math.max(i.radius ?? 0, 10)) { game.reach(i); changed(); break; }
    }
    if (fight && now - fight.start > 2600) { const foe = items.find((i) => i.id === fight!.id); fight = null; if (foe) game.use(foe); changed(); }
    const best = free ? items.filter((i) => game.usable(i) && far(i) <= reach(i)).sort((a, b) => Number(wanted.has(b.id)) - Number(wanted.has(a.id)) || far(a) - far(b))[0] ?? null : null;
    if (best !== near) { near = best; const what = near && game.usable(near); $('use').hidden = !what; if (what) $('use-text').textContent = plain(what.text); }
    const ease = 1 - Math.exp(-seconds * 6);
    view.x += (player[0] - view.x) * ease; view.z += (player[1] - view.z) * ease;
    const beam = fight && items.find((i) => i.id === fight!.id);
    draw(ctx, { map: game.map, layout, items, spots, view, time: now, player, heading, targets: wanted, usable: usableIds, route, destination, fight: fight && { id: fight.id, progress: Math.min(1, (now - fight.start) / 2600) } });
    if (beam && Math.floor(now / 110) % 3) {
      const X = (x: number) => view.width / 2 + (x - view.x) * view.scale, Y = (z: number) => view.height / 2 - (z - view.z) * view.scale, p = spot(beam);
      ctx.strokeStyle = '#ffb060'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(player[0]), Y(player[1])); ctx.lineTo(X(p[0]) + (Math.random() - 0.5) * 26, Y(p[1]) + (Math.random() - 0.5) * 26); ctx.stroke();
    }
    if (noteUntil && now > noteUntil) { noteUntil = 0; $('note').hidden = true; }
    saveSoon(now);
  }
  let savedAt = 0;
  function saveSoon(now: number) { if (running && now - savedAt > 2000) { savedAt = now; write(saveKey, game.complete ? null : { version: data.version, save: game.save(), at: player }); } }

  // --- After anything changes ---
  let wanted = new Set<number>(), usableIds = new Set<number>(), destination: Point | null = null;
  function changed() {
    if (act !== game.act) enter();
    items = game.items();
    wanted = new Set(game.active().flatMap((o) => game.targets(o)).map((i) => i.id));
    usableIds = new Set(items.filter((i) => game.usable(i)).map((i) => i.id));
    const next = items.find((i) => wanted.has(i.id));
    destination = next ? spot(next) : null;
    near = null; $('use').hidden = true;
    $('place').textContent = game.map.name;
    const open = new Set(game.active().map((o) => o.id));
    $('objectives').innerHTML = game.objectives().filter((o) => o.text && (game.done.has(o.id) || open.has(o.id))).map((o) => `<li class="${game.done.has(o.id) ? 'done' : 'now'}">${escapeHtml(plain(o.text))}${game.done.has(o.id) ? '<span class="sr"> (done)</span>' : ''}</li>`).join('');
    $('objectives').querySelector('.now')?.scrollIntoView({ block: 'nearest' });
    $('go').hidden = !running || !open.size;
    $('leave').hidden = !(running && game.canLeave && !game.complete && staying);
    if (game.notes.length > notesShown) { notesShown = game.notes.length; $('note').textContent = plain(game.notes.at(-1)!); $('note').hidden = false; noteUntil = performance.now() + 4000; }
    if (!running) return;
    if (game.talking) talk();
    else if (game.complete) finish();
    else if (game.canLeave && !staying) nextMap();
    else hidePanel();
    savedAt = 0;
  }

  // --- Conversations ---
  function show(speaker: string, body: string, buttons: [string, () => void, boolean?][]) {
    $('speaker').textContent = plain(speaker); $('speaker').hidden = !speaker;
    $('body').innerHTML = rich(body);
    $('choices').replaceChildren(...buttons.map(([label, act, quiet], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = `button${quiet ? ' quiet' : ''}`; b.innerHTML = rich(label || 'Continue'); b.dataset.key = String(i + 1); b.addEventListener('click', act); return b; }));
    $('panel').hidden = false; $('body').scrollTop = 0; keys.clear();
    $('panel').focus();
  }
  function hidePanel() { if ($('panel').hidden) return; $('panel').hidden = true; canvas.focus(); }
  function talk() {
    const p = game.prompt!, options = game.choices();
    show(p.speaker, p.body, options.length ? options.map((a) => [a.text, () => { game.choose(a); changed(); }]) : [['Continue', () => { game.choose(); changed(); }]]);
  }
  function transition(to: Playable['acts'][0], then: () => void, stay?: () => void) { show(to.entry.speaker, to.entry.body, [[to.entry.button, then], ...(stay ? [['Not yet', stay, true] as [string, () => void, boolean]] : [])]); }
  function nextMap() { transition(data.acts[game.act + 1], () => { hidePanel(); game.leave(); changed(); }, () => { staying = true; hidePanel(); changed(); }); }
  function finish() {
    write(saveKey, null); running = false; $('go').hidden = true;
    show('Mission complete', `You finished ${data.name}. Thank you for testing it! If anything seemed wrong or confusing, please send feedback.`, [['Send feedback', feedback], ['Close', () => root.close(), true]]);
  }

  // --- Buttons and keys ---
  function act_() {
    if (!near || fight || game.talking) return;
    if (game.usable(near)?.kind === 'fight') { fight = { id: near.id, start: performance.now() }; route = []; near = null; $('use').hidden = true; } else { game.use(near); changed(); }
  }
  $('use').addEventListener('click', act_);
  $('go').addEventListener('click', () => { const to = lead(); if (to) walkTo(spot(to), to); canvas.focus(); });
  $('leave').addEventListener('click', nextMap);
  canvas.addEventListener('pointerdown', (e) => {
    if (!running || fight || game.talking || !$('panel').hidden) return;
    const box = canvas.getBoundingClientRect(), p: Point = [view.x + (e.clientX - box.left - view.width / 2) / view.scale, view.z - (e.clientY - box.top - view.height / 2) / view.scale];
    const hit = items.filter((i) => game.usable(i)).map((i) => { const s = spot(i); return { i, d: Math.hypot(s[0] - p[0], s[1] - p[1]) * view.scale }; }).filter((h) => h.d < 34).sort((a, b) => a.d - b.d)[0]?.i;
    if (hit && hit === near) act_(); else walkTo(hit ? spot(hit) : p, hit ?? null);
  });
  const directions: Record<string, string> = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  root.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!$('panel').hidden) { const b = $('choices').querySelector<HTMLButtonElement>(`[data-key="${e.key}"]`); if (b) { e.preventDefault(); b.click(); } return; }
    if (directions[e.code]) { keys.add(directions[e.code]); e.preventDefault(); }
    else if (e.code === 'KeyE' || (e.code === 'Space' && e.target === canvas)) { act_(); e.preventDefault(); }
  });
  root.addEventListener('keyup', (e) => keys.delete(directions[e.code]));
  addEventListener('blur', () => keys.clear());
  root.addEventListener('close', () => { keys.clear(); if (running) write(saveKey, { version: data.version, save: game.save(), at: player }); });
  document.addEventListener('play:reopened', () => { if (game) { last = performance.now(); requestAnimationFrame(frame); } });

  // --- Feedback ---
  const report = $<HTMLFormElement>('report');
  const where = () => (game ? `${game.map.name}, ${game.active()[0]?.text ?? (game.complete ? 'finished' : 'all objectives done')}` : 'Start screen');
  function feedback() { $('where').textContent = where(); $('report-box').hidden = false; report.querySelector('textarea')!.focus(); }
  const message = () => `${String(new FormData(report).get('text')).trim()}\n\n---\nMission: ${data.name} (version ${data.version})\nWhere: ${where()}${game?.talking ? `\nConversation: ${game.talking.id}, prompt ${game.talking.prompt}` : ''}`;
  $('feedback').addEventListener('click', feedback);
  $('report-close').addEventListener('click', () => { $('report-box').hidden = true; });
  $('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(message()); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Could not copy'; } setTimeout(() => { $('copy').textContent = 'Copy instead'; }, 2500); });
  report.addEventListener('submit', (e) => { e.preventDefault(); window.open(`${ISSUES}?${new URLSearchParams({ title: `Playtest: ${data.name}`, body: message() })}`, '_blank', 'noopener'); $('report-box').hidden = true; });
}
