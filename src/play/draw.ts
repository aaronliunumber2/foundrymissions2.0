// Draws the map on a canvas: a sensor-display view from straight above, with z pointing up the screen.
import type { Item, MapData } from './types.ts';
import { isBarrier, isUnseen, isWall, type Layout, type Point } from './layout.ts';

export const COLORS = { bg: '#070b14', floor: '#16243a', edge: '#5f7fa8', you: '#ffcc66', person: '#66ccff', enemy: '#ff6b5e', use: '#7ee0a1', prop: '#4b6485', dim: '#7f95b1', text: '#dbe7f5' };
export interface View { width: number; height: number; scale: number; x: number; z: number }
export interface Scene {
  map: MapData; layout: Layout; items: Item[]; spots: Map<number, Point>; view: View; time: number;
  player: Point; heading: number; targets: Set<number>; usable: Set<number>; route: Point[]; destination: Point | null;
  fight: { id: number; progress: number } | null;
  battles: Map<number, Item>;
}

const random = (seed: number) => { let q = (Math.abs(seed) * 97 + 5) % 2147483647 || 1; return () => (q = (q * 16807) % 2147483647) / 2147483647; };
let cave: { layout: Layout; shapes: Path2D[] } | null = null;

/** Rough-edged cave shapes, largest first: outer rock, rim, floor. */
function caveShapes(layout: Layout): Path2D[] {
  if (cave?.layout === layout) return cave.shapes;
  const centres: Point[] = [...layout.spots];
  for (const [a, b] of layout.tunnels) { const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 7); for (let i = 1; i < n; i++) centres.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); }
  const shapes = [11, 4, 1.4].map((extra) => {
    const path = new Path2D();
    centres.forEach(([x, z], k) => {
      const next = random(k + 1), wobble = Array.from({ length: 10 }, () => layout.width + 1 + next() * 4);
      wobble.forEach((r, i) => { const a = (i / 10) * Math.PI * 2; path[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * (r + extra), z + Math.sin(a) * (r + extra)); });
      path.closePath();
    });
    return path;
  });
  cave = { layout, shapes };
  return shapes;
}

export function draw(ctx: CanvasRenderingContext2D, s: Scene): void {
  const { view, map, layout } = s;
  const X = (x: number) => view.width / 2 + (x - view.x) * view.scale, Y = (z: number) => view.height / 2 - (z - view.z) * view.scale;
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, view.width, view.height);
  background(ctx, s);

  if (map.style !== 'space') {
    ctx.save();
    ctx.translate(view.width / 2, view.height / 2);
    ctx.scale(view.scale, -view.scale);
    ctx.translate(-view.x, -view.z);
    if (map.style === 'cave') caveShapes(layout).forEach((p, i) => { ctx.fillStyle = ['#17140f', '#6f5f48', '#262b2c'][i]; ctx.fill(p); });
    else for (const [extra, color] of [[2.4 / view.scale, COLORS.edge], [0, COLORS.floor]] as const) {
      ctx.fillStyle = ctx.strokeStyle = color;
      ctx.lineWidth = 2 * (layout.width + extra); ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
      for (const c of layout.corridors) { ctx.beginPath(); c.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.stroke(); }
      for (const r of layout.rooms) ctx.fillRect(r.x0 - extra, r.z0 - extra, r.x1 - r.x0 + 2 * extra, r.z1 - r.z0 + 2 * extra);
    }
    ctx.restore();
    ctx.font = '600 13px "Barlow Condensed", sans-serif'; ctx.fillStyle = COLORS.dim; ctx.textAlign = 'left';
    for (const r of layout.rooms) if (r.name) ctx.fillText(r.name.toUpperCase(), X(r.x0) + 10, Y(r.z1) + 20);
  }

  if (map.style === 'place') {
    const cx = view.width / 2, cy = view.height / 2, r = Math.min(view.width * 0.44, 270);
    const light = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); light.addColorStop(0, COLORS.floor); light.addColorStop(1, 'rgba(22,36,58,0)');
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.font = `600 ${Math.min(54, view.width / 8)}px "Barlow Condensed", sans-serif`; ctx.fillStyle = COLORS.text; ctx.textAlign = 'center'; ctx.fillText(map.name, cx, cy - 165);
  }

  if (s.route.length) {
    ctx.strokeStyle = COLORS.you; ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.setLineDash([2, 9]);
    ctx.beginPath(); ctx.moveTo(X(s.player[0]), Y(s.player[1])); for (const p of s.route) ctx.lineTo(X(p[0]), Y(p[1])); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }

  const labels: { x: number; y: number; text: string; color: string; rank: number }[] = [];
  const order = (i: Item) => (s.targets.has(i.id) ? 3 : i.type === 'CONTACT' || i.type === 'KILL' ? 2 : s.usable.has(i.id) ? 1 : 0);
  for (const i of s.items.slice().sort((a, b) => order(a) - order(b))) {
    const p = s.spots.get(i.id) ?? [i.x, i.z], x = X(p[0]), y = Y(p[1]);
    if (x < -150 || y < -150 || x > view.width + 150 || y > view.height + 150) continue;
    const target = s.targets.has(i.id), usable = s.usable.has(i.id);
    ctx.save(); ctx.translate(x, y);
    const size = drawItem(ctx, i, s, target || usable);
    ctx.restore();
    if (target) {
      const pulse = i.type === 'ROOM_MARKER' ? 0 : 5 + Math.sin(s.time / 260) * 3;
      if (pulse) { ctx.strokeStyle = COLORS.you; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, size + 6 + pulse, 0, 7); ctx.stroke(); }
    }
    if (i.name && !isUnseen(i) && (i.type === 'CONTACT' || i.type === 'PLANET' || (i.type === 'KILL' && i.members) || (i.type === 'OBJECT' && (target || usable || isShip(i))))) {
      const color = i.type === 'CONTACT' || i.friendly || isShip(i) ? COLORS.person : i.type === 'KILL' ? COLORS.enemy : i.type === 'PLANET' ? COLORS.dim : COLORS.use;
      labels.push({ x, y: y + size + 16, text: i.name, color, rank: target ? 0 : usable ? 1 : 2 });
    }
  }

  // Each squad fires at the one it is facing, one member at a time.
  for (const [id, foe] of s.battles) {
    const squad = s.items.find((i) => i.id === id), at = (i: Item) => { const p = s.spots.get(i.id) ?? [i.x, i.z]; return [X(p[0]), Y(p[1])]; };
    if (!squad) continue;
    const [ax, ay] = at(squad), [bx, by] = at(foe);
    if (Math.max(ax, bx) < -100 || Math.max(ay, by) < -100 || Math.min(ax, bx) > view.width + 100 || Math.min(ay, by) > view.height + 100) continue;
    const from = members(squad, s), to = members(foe, s);
    for (let gun = 0; gun < Math.min(3, from.length); gun++) {
      const clock = s.time + id * 137 + gun * 610, turn = Math.floor(clock / 1500), age = (clock % 1500) / 260;
      if (age > 1) continue;
      const next = random(id * 31 + turn * 7 + gun); next();
      const a = from[Math.floor(next() * from.length)], b = to[Math.floor(next() * to.length)], color = squad.friendly ? COLORS.person : COLORS.enemy;
      const [x, y] = [bx + b[0] + (next() - 0.5) * 10, by + b[1] + (next() - 0.5) * 10];
      ctx.globalAlpha = 1 - age; ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax + a[0], ay + a[1]); ctx.lineTo(x, y); ctx.stroke();
      dot(ctx, x, y, 2 + age * 6, color); ctx.globalAlpha = 1;
    }
  }

  const [px, py] = [X(s.player[0]), Y(s.player[1])];
  ctx.save(); ctx.translate(px, py);
  ctx.strokeStyle = COLORS.you; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.stroke();
  ctx.rotate(s.heading); arrow(ctx, COLORS.you, 11); ctx.restore();

  ctx.font = '14px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const taken: number[][] = [[px - 20, py - 20, px + 20, py + 20]];
  for (const l of labels.sort((a, b) => a.rank - b.rank)) {
    const w = ctx.measureText(l.text).width / 2 + 4;
    for (const y of [l.y, l.y + 17, l.y - 48]) {
      const box = [l.x - w, y - 13, l.x + w, y + 4];
      if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
      taken.push(box);
      ctx.strokeStyle = COLORS.bg; ctx.lineWidth = 4; ctx.strokeText(l.text, l.x, y); ctx.fillStyle = l.color; ctx.fillText(l.text, l.x, y);
      break;
    }
  }
  if (s.destination) pointer(ctx, view, X(s.destination[0]), Y(s.destination[1]));
}

const isShip = (i: Item) => /^(U\.?S\.?S\.?|I\.?K\.?S\.?|R\.?R\.?W\.?)\s/i.test(i.name);
function arrow(ctx: CanvasRenderingContext2D, color: string, r: number) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.72, r * 0.85); ctx.lineTo(0, r * 0.4); ctx.lineTo(-r * 0.72, r * 0.85); ctx.closePath(); ctx.fill();
}
const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const glow = (ctx: CanvasRenderingContext2D, r: number, rgb: string, alpha: number) => { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); };

/** Where each member of a squad is drawn, in pixels from its centre. */
function members(i: Item, s: Scene): Point[] {
  const list = i.members ?? [[i.x, i.z]], { scale } = s.view, spread = list.length > 1 ? 20 : 0;
  return list.map(([x, z], k) => { const a = (k / list.length) * Math.PI * 2; return s.map.style === 'space' ? [Math.cos(a) * spread, Math.sin(a) * spread] : [(x - i.x) * scale, -(z - i.z) * scale]; });
}

/** Draws one thing at the origin and returns its size in pixels. */
function drawItem(ctx: CanvasRenderingContext2D, i: Item, s: Scene, important: boolean): number {
  const { scale } = s.view, space = s.map.style === 'space', turn = (i.rot * Math.PI) / 180, n = i.name;
  if (i.type === 'ROOM_MARKER') {
    if (!s.targets.has(i.id)) return 0;
    const r = Math.max(10, (i.radius ?? 10) * scale);
    ctx.strokeStyle = COLORS.you; ctx.fillStyle = 'rgba(255,204,102,.08)'; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -s.time / 60; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    return r;
  }
  if (i.type === 'KILL') {
    const places = members(i, s), fight = s.fight?.id === i.id ? s.fight.progress : 0, foe = s.battles.get(i.id);
    const facing = foe ? Math.atan2(foe.x - i.x, foe.z - i.z) : i.friendly ? turn : Math.atan2(s.player[0] - i.x, s.player[1] - i.z);
    places.slice(0, Math.ceil(places.length * (1 - fight))).forEach(([dx, dy]) => {
      ctx.save(); ctx.translate(dx, dy);
      if (space) { ctx.rotate(facing); arrow(ctx, i.friendly ? COLORS.person : COLORS.enemy, 10); } else dot(ctx, 0, 0, 6, i.friendly ? COLORS.person : COLORS.enemy);
      ctx.restore();
    });
    return space ? 28 : 18;
  }
  if (i.type === 'CONTACT' || isShip(i)) {
    ctx.rotate(turn);
    if (space) arrow(ctx, COLORS.person, 14);
    else { ctx.fillStyle = COLORS.person; ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(0, -15); ctx.lineTo(5, -6); ctx.fill(); dot(ctx, 0, 0, 8, COLORS.person); }
    return 14;
  }
  if (i.type === 'PLANET') { const r = 90; const g = ctx.createRadialGradient(-30, -30, 8, 0, 0, r); g.addColorStop(0, '#5d7fa6'); g.addColorStop(1, '#141f33'); dot(ctx, 0, 0, r, '#000'); ctx.fillStyle = g; ctx.fill(); return r; }
  if (i.type !== 'OBJECT' && i.type !== 'BUILDING') return 0;
  if (important) { ctx.rotate(Math.PI / 4); ctx.fillStyle = COLORS.use; ctx.fillRect(-8, -8, 16, 16); return 11; }
  if (isUnseen(i)) return 0;
  const next = random(i.id);
  if (/^Asteroid/.test(n)) {
    const r = / XL /.test(n) ? 42 : / L /.test(n) ? 30 : /Wreckage/.test(n) ? 13 : 19;
    ctx.fillStyle = '#3a4250'; ctx.strokeStyle = '#5b6678'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, d = r * (0.72 + 0.4 * next()); ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); return r;
  }
  if (/Nebula/.test(n)) { glow(ctx, 190, '217,184,74', 0.4); return 0; }
  if (/Energy Cloud/.test(n)) { glow(ctx, 22 * scale, '88,166,255', 0.45); return 0; }
  if (/Gas Cloud/.test(n)) { glow(ctx, 22 * scale, '185,194,106', 0.3); return 0; }
  if (/Fog|Dust|Steam/.test(n)) { glow(ctx, 24 * scale, '196,212,220', 0.22); return 0; }
  if (isWall(i)) { ctx.rotate(turn); ctx.fillStyle = '#8fb0d8'; ctx.fillRect(-20 * scale, -3, 40 * scale, 6); return 5; }
  if (isBarrier(i)) { ctx.rotate(turn); ctx.fillStyle = `rgba(120,190,255,${0.55 + 0.25 * Math.sin(s.time / 200)})`; const b = s.layout.barriers.get(i.id)!; ctx.fillRect(b.from * scale, -4, (b.to - b.from) * scale, 8); return 5; }
  if (/^Mound/.test(n)) { ctx.fillStyle = '#6d5b43'; ctx.strokeStyle = '#8f7a5b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 4, 11, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); return 10; }
  if (/Fung|Plant/.test(n)) { ctx.strokeStyle = '#79a86b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -2); ctx.moveTo(0, 2); ctx.lineTo(-7, -6); ctx.moveTo(0, 2); ctx.lineTo(7, -6); ctx.stroke(); return 8; }
  if (/Bug Swarm/.test(n)) { for (let k = 0; k < 7; k++) { const a = next() * 7 + s.time / (400 + 300 * next()), r = 4 + next() * 12; dot(ctx, Math.cos(a) * r, Math.sin(a) * r, 1.6, '#a7a98a'); } return 0; }
  if (/Water Drips/.test(n)) { dot(ctx, 0, 0, 4, '#6fa8c9'); return 5; }
  if (space) { dot(ctx, 0, 0, 5, COLORS.prop); return 5; }
  ctx.rotate(turn); ctx.fillStyle = COLORS.prop;
  const [w, h] = /Table/.test(n) ? [26, 14] : /Crates|Crate - Group/.test(n) ? [20, 20] : /Console/.test(n) ? [18, 8] : /Transporter Pad/.test(n) ? [18, 10] : /Generator/.test(n) ? [22, 22] : /Cup/.test(n) ? [4, 4] : [11, 11];
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 2); ctx.fill();
  return Math.max(w, h) / 2;
}

function background(ctx: CanvasRenderingContext2D, { map, view }: Scene) {
  if (map.style !== 'space') {
    ctx.strokeStyle = '#0f1a2b'; ctx.lineWidth = 1; ctx.beginPath();
    const step = 40 * view.scale, ox = (view.width / 2 - view.x * view.scale) % step, oy = (view.height / 2 + view.z * view.scale) % step;
    for (let x = ox; x < view.width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, view.height); }
    for (let y = oy; y < view.height; y += step) { ctx.moveTo(0, y); ctx.lineTo(view.width, y); }
    ctx.stroke(); return;
  }
  const next = random(11);
  for (let i = 0; i < 260; i++) {
    const depth = 0.05 + next() * 0.3, wrap = (v: number, size: number) => ((v % size) + size) % size;
    ctx.globalAlpha = 0.2 + depth * 2;
    dot(ctx, wrap(next() * 2000 - view.x * view.scale * depth, view.width), wrap(next() * 2000 + view.z * view.scale * depth, view.height), 0.5 + depth * 3, '#9fb4d0');
  }
  ctx.globalAlpha = 1;
}

/** An arrow at the edge of the screen when the objective is out of view. */
function pointer(ctx: CanvasRenderingContext2D, view: View, x: number, y: number) {
  const m = 46;
  if (x > m && y > m && x < view.width - m && y < view.height - m) return;
  const dx = x - view.width / 2, dy = y - view.height / 2, k = Math.min((view.width / 2 - m) / Math.abs(dx || 1), (view.height / 2 - m) / Math.abs(dy || 1));
  ctx.save(); ctx.translate(view.width / 2 + dx * k, view.height / 2 + dy * k); ctx.rotate(Math.atan2(dx, -dy)); dot(ctx, 0, 0, 20, 'rgba(10,13,19,.8)'); arrow(ctx, COLORS.you, 13); ctx.restore();
}
