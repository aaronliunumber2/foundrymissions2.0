// Exports only say where things stand, so this works out a floor plan: boxes and right-angle corridors, or caves.
import type { Item, MapData, Playable } from './types.ts';

export type Point = [number, number];
interface Room { items: Item[]; x0: number; x1: number; z0: number; z1: number; name?: string; doors: { x: number; z: number }[] }
export interface Barrier { at: Point; along: Point; from: number; to: number }
export interface Layout { barriers: Map<number, Barrier>; rooms: Room[]; corridors: Point[][]; tunnels: [Point, Point][]; spots: Point[]; width: number; walkable(x: number, z: number): boolean; path(a: Point, b: Point, blocked?: (a: Point, b: Point) => boolean): Point[] | null; nearest(p: Point): Point; clear(a: Point, b: Point, blocked?: (a: Point, b: Point) => boolean): boolean; walk(a: Point, b: Point, blocked: (a: Point, b: Point) => boolean): Point[] }

const CELL = 4, HALF = 8, PAD = 14, LINK = 45, WALL = 24, GAP = 3, CAVE = 13, FIELD = 17, BESIDE = 40, SPAN = 150;
export const isWall = (i: Item) => i.type === 'OBJECT' && /^(Wall\b.*|.*\bWall( \d+)?)$/.test(i.name) && !/invisible/i.test(i.name);
export const isBarrier = (i: Item) => i.type === 'OBJECT' && /^Force ?field/i.test(i.name) && !/console/i.test(i.name);
export const isUnseen = (i: Item) => /invisible/i.test(i.name);
/** Fields that go away are gates on the way through. The others only block where they stand. */
export const isGate = (i: Item) => isBarrier(i) && !!i.hide;

/** Which way a field runs, at a right angle to the way it faces. */
const along = (i: Item): Point => { const a = (i.rot * Math.PI) / 180; return [Math.cos(a), -Math.sin(a)]; };
/** Where a point is, measured along a field and in front of it. */
const measure = ([x, z]: Point, at: Point, [ax, az]: Point): Point => [(x - at[0]) * ax + (z - at[1]) * az, (z - at[1]) * ax - (x - at[0]) * az];
/** How far along the field the line from a to b passes through it, or null if both ends are on one side. */
function meets(a: Point, b: Point, at: Point, line: Point): number | null {
  const [p, q] = [measure(a, at, line), measure(b, at, line)];
  return p[1] >= 0 === q[1] >= 0 ? null : p[0] + ((q[0] - p[0]) * p[1]) / (p[1] - q[1]);
}
export const crosses = (b: Barrier | undefined, p: Point, q: Point): boolean => { const t = b ? meets(p, q, b.at, b.along) : null; return t !== null && t >= b!.from && t <= b!.to; };
/** How close the player must be to use, fight or arrive at something. */
export const reachOf = (i: Item, style: MapData['style']) => (i.type === 'ROOM_MARKER' ? Math.max(i.radius ?? 0, 10) : style === 'space' ? (i.type === 'KILL' ? 190 : 95) : i.type === 'KILL' ? 42 : 17);

class Heap {
  costs: number[] = []; values: number[] = []; size = 0; cost = 0;
  push(cost: number, value: number) {
    const { costs, values } = this;
    let i = this.size++;
    while (i) { const p = (i - 1) >> 1; if (costs[p] <= cost) break; costs[i] = costs[p]; values[i] = values[p]; i = p; }
    costs[i] = cost; values[i] = value;
  }
  /** Returns the cheapest value and leaves its cost in `cost`. */
  pop(): number {
    const { costs, values } = this, top = values[0], n = --this.size, cost = costs[n], value = values[n];
    this.cost = costs[0];
    let i = 0;
    for (let c = 1; c < n; c = 2 * i + 1) { if (c + 1 < n && costs[c + 1] < costs[c]) c++; if (costs[c] >= cost) break; costs[i] = costs[c]; values[i] = values[c]; i = c; }
    costs[i] = cost; values[i] = value;
    return top;
  }
}

/** Shortest set of links joining every point. */
function spanning<T>(nodes: T[], distance: (a: T, b: T) => number): [number, T, T][] {
  const links: [number, T, T][] = [];
  const rest = nodes.slice(1).map((n) => ({ n, from: nodes[0], d: distance(nodes[0], n) }));
  while (rest.length) {
    let k = 0;
    rest.forEach((r, i) => { if (r.d < rest[k].d) k = i; });
    const [next] = rest.splice(k, 1);
    links.push([next.d, next.from, next.n]);
    for (const r of rest) { const d = distance(next.n, r.n); if (d < r.d) { r.d = d; r.from = next.n; } }
  }
  return links;
}

/** Everything an objective sends the player to. */
export const targetsOf = (data: Playable) => new Set(data.acts.flatMap((a) => a.steps.flatMap((s) => ('branches' in s ? s.branches.flat() : [s]))).flatMap((o) => o.targets));

export function buildLayout(map: MapData, targets: Set<number>): Layout {
  const items = map.items.filter((i) => !isUnseen(i) || i.use || targets.has(i.id));
  const patrols: Point[] = [];
  const points: Item[] = [];
  for (const i of items) {
    if (isWall(i) || isBarrier(i)) continue;
    if (i.type === 'KILL' && i.members) {
      const near = i.members.map((a) => Math.min(...i.members!.filter((b) => b !== a).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])))).sort((a, b) => a - b);
      // Members spread far apart are walking the corridors.
      if (near.length > 1 && near[near.length >> 1] > LINK) { patrols.push(...i.members); continue; }
      points.push(...i.members.map(([x, z]) => ({ ...i, x, z })));
    }
    points.push(i);
  }
  const everything: Point[] = [...items.map((i): Point => [i.x, i.z]), ...points.map((i): Point => [i.x, i.z]), ...patrols];

  let rooms: Room[] = [], corridors: Point[][] = [], tunnels: [Point, Point][] = [], spots: Point[] = [];
  const range = (k: 0 | 1) => { const v = [...everything.map((p) => p[k]), ...rooms.flatMap((r) => (k ? [r.z0, r.z1] : [r.x0, r.x1]))]; return [Math.min(...v) - 40, Math.max(...v) + 40]; };
  if (map.style === 'rooms') rooms = findRooms(items, points, targets);
  const [X0, X1] = range(0), [Z0, Z1] = range(1);
  const NX = Math.ceil((X1 - X0) / CELL), NZ = Math.ceil((Z1 - Z0) / CELL), N = NX * NZ;
  const cx = (i: number) => X0 + ((i % NX) + 0.5) * CELL, cz = (i: number) => Z0 + (Math.floor(i / NX) + 0.5) * CELL;
  const cell = (x: number, z: number) => Math.min(NX - 1, Math.max(0, Math.floor((x - X0) / CELL))) + NX * Math.min(NZ - 1, Math.max(0, Math.floor((z - Z0) / CELL)));
  const open = new Uint8Array(N), touched: number[] = [];
  let best: Float64Array | undefined, previous: Int32Array | undefined;
  /** Visits only the cells near a box, since big maps have hundreds of thousands. */
  const cellsNear = (x0: number, x1: number, z0: number, z1: number, by: number, visit: (i: number) => void) => {
    const from = cell(x0 - by, z0 - by), to = cell(x1 + by, z1 + by), width = (to % NX) - (from % NX);
    for (let row = from; row <= to; row += NX) for (let i = row; i <= row + width; i++) visit(i);
  };

  if (map.style === 'cave') {
    const caps = items.filter(isWall);
    spots = [...points.map((i): Point => [i.x, i.z]), ...patrols];
    tunnels = spanning(spots, (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])).map(([, a, b]) => [a, b]);
    // Tunnels run on until they meet the walls that close them off.
    for (const w of caps) { const near = spots.slice().sort((a, b) => Math.hypot(a[0] - w.x, a[1] - w.z) - Math.hypot(b[0] - w.x, b[1] - w.z))[0]; tunnels.push([near, [w.x, w.z]]); }
    for (let i = 0; i < N; i++) open[i] = Number(tunnels.some(([a, b]) => toSegment(cx(i), cz(i), a, b) <= CAVE) && !caps.some((w) => Math.hypot(cx(i) - w.x, cz(i) - w.z) < 8));
  } else if (map.style === 'rooms') {
    const gates = items.filter(isGate).map((g) => ({ at: [g.x, g.z] as Point, line: along(g) }));
    const own = new Int16Array(N).fill(-1), near = new Uint8Array(N), used = new Uint8Array(N);
    rooms.forEach((r, k) => cellsNear(r.x0, r.x1, r.z0, r.z1, HALF + 5, (i) => { const d = outside(r, cx(i), cz(i)); if (d === 0) own[i] = k; else if (d < HALF + 5) near[i] = 1; }));
    const nodes = [
      ...rooms.map((r, k) => ({ k, x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, c: cell((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2) })),
      ...patrols.filter((p) => own[cell(...p)] < 0).map(([x, z]) => ({ k: -1, x0: x, x1: x, z0: z, z1: z, c: cell(x, z) })),
    ];
    const gap = (a: (typeof nodes)[0], b: (typeof nodes)[0]) => Math.max(0, a.x0 - b.x1, b.x0 - a.x1) + Math.max(0, a.z0 - b.z1, b.z0 - a.z1);
    for (const [, a, b] of spanning(nodes, gap).sort((p, q) => p[0] - q[0])) {
      const route = rightAngles(a.c, b.c, (i, j) => {
        const o = own[j];
        if (o >= 0 && o !== a.k && o !== b.k) return Infinity;
        let cost = o >= 0 ? 1 : used[j] ? 0.35 : near[j] ? 4 : 1;
        for (const k of own[i] !== o ? [o, own[i]] : []) if (k >= 0 && rooms[k].doors.length && !rooms[k].doors.some((d) => Math.abs(cx(j) - d.x) < CELL && Math.abs(cz(j) - d.z) < CELL * 2.5)) cost += 60;
        // A force field is the only way between the two sides of it.
        const ts = gates.map((g) => Math.abs(meets([cx(i), cz(i)], [cx(j), cz(j)], g.at, g.line) ?? Infinity));
        if (ts.some((t) => t > CELL && t < SPAN) && !ts.some((t) => t <= CELL)) cost += 500;
        return cost;
      });
      if (!route) continue;
      for (const c of route) used[c] = 1;
      let s = 0, e = route.length - 1;
      while (s < e && own[route[s + 1]] >= 0 && own[route[s + 1]] === own[route[s]]) s++;
      while (e > s && own[route[e - 1]] >= 0 && own[route[e - 1]] === own[route[e]]) e--;
      const part = route.slice(s, e + 1);
      corridors.push(part.filter((c, i) => !i || i === part.length - 1 || c - part[i - 1] !== part[i + 1] - c).map((c): Point => [cx(c), cz(c)]));
    }
    // Anything that matters but was left outside gets a passage to its room.
    for (const p of points) {
      if (!(['CONTACT', 'KILL', 'ROOM_MARKER'].includes(p.type) || p.use || targets.has(p.id)) || own[cell(p.x, p.z)] >= 0) continue;
      if (corridors.some((c) => c.some((q, k) => k > 0 && toSegment(p.x, p.z, c[k - 1], q) <= HALF))) continue;
      const room = rooms.find((r) => r.items.includes(p));
      if (!room) continue;
      const inside = (v: number, a: number, b: number) => (b - a < 2 * HALF ? (a + b) / 2 : Math.min(b - HALF, Math.max(a + HALF, v)));
      const x = inside(p.x, room.x0, room.x1), z = inside(p.z, room.z0, room.z1);
      corridors.push([[p.x, p.z], [p.x, z], [x, z]]);
    }
    for (let i = 0; i < N; i++) open[i] = Number(own[i] >= 0);
    for (const c of corridors) c.forEach((p, k) => {
      if (!k) return;
      const q = c[k - 1];
      cellsNear(Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), HALF, (i) => { if (toSegment(cx(i), cz(i), q, p) <= HALF) open[i] = 1; });
    });
  }

  function rightAngles(from: number, to: number, cost: (i: number, j: number) => number): number[] | null {
    const steps = [1, -1, NX, -NX], heap = new Heap();
    // Reused from one corridor to the next, clearing only what the last one touched.
    best ??= new Float64Array(N * 4).fill(Infinity); previous ??= new Int32Array(N * 4).fill(-1);
    for (const q of touched) { best[q] = Infinity; previous[q] = -1; }
    touched.length = 0;
    // On big maps, search towards the target first. The cheapest cell costs 0.35, so this never overestimates what is left.
    // It can pick a different corridor of equal length, so small maps, which are fast anyway, keep the plans people have seen.
    const tx = to % NX, tz = Math.floor(to / NX), left = (i: number) => N < 100000 ? 0 : 0.35 * (Math.abs((i % NX) - tx) + Math.abs(Math.floor(i / NX) - tz));
    for (let d = 0; d < 4; d++) { touched.push(from * 4 + d); best[from * 4 + d] = 0; heap.push(left(from), from * 4 + d); }
    while (heap.size) {
      const v = heap.pop(), i = v >> 2, d = v & 3, c = best[v];
      if (heap.cost > c + left(i) + 1e-6) continue;
      if (i === to) { const out: number[] = []; for (let q = v; q >= 0; q = previous[q]) if (out[0] !== q >> 2) out.unshift(q >> 2); return out; }
      for (let e = 0; e < 4; e++) {
        const j = i + steps[e];
        if (j < 0 || j >= N || (e < 2 && Math.floor(j / NX) !== Math.floor(i / NX))) continue;
        const next = c + cost(i, j) + (e !== d ? 6 : 0);
        if (next < best[j * 4 + e]) { if (best[j * 4 + e] === Infinity) touched.push(j * 4 + e); best[j * 4 + e] = next; previous[j * 4 + e] = v; heap.push(next + left(j), j * 4 + e); }
      }
    }
    return null;
  }

  const free = map.style === 'space' || map.style === 'place';
  const walkable = (x: number, z: number) => free || (x >= X0 && x < X1 && z >= Z0 && z < Z1 && open[cell(x, z)] === 1);
  const nearest = (p: Point): Point => {
    if (walkable(...p)) return p;
    let best = p, distance = Infinity;
    for (let i = 0; i < N; i++) if (open[i]) { const d = Math.hypot(cx(i) - p[0], cz(i) - p[1]); if (d < distance) { distance = d; best = [cx(i), cz(i)]; } }
    return best;
  };
  const clear = (a: Point, b: Point, blocked?: (a: Point, b: Point) => boolean) => {
    if (blocked?.(a, b)) return false;
    if (free) return true;
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.5);
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n;
      if (n && !walkable(x, z)) return false;
    }
    return true;
  };
  const path = (a: Point, b: Point, blocked?: (a: Point, b: Point) => boolean): Point[] | null => {
    if (free) return [a, b];
    const from = cell(...nearest(a)), to = cell(...nearest(b));
    const best = new Float64Array(N).fill(Infinity), previous = new Int32Array(N).fill(-1), heap = new Heap();
    best[from] = 0; heap.push(0, from);
    while (heap.size) {
      const i = heap.pop();
      if (i === to) break;
      const x = i % NX, z = Math.floor(i / NX);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dz) || x + dx < 0 || x + dx >= NX || z + dz < 0 || z + dz >= NZ) continue;
        const j = i + dx + dz * NX;
        if (!open[j] || (dx && dz && (!open[i + dx] || !open[i + dz * NX])) || blocked?.([cx(i), cz(i)], [cx(j), cz(j)])) continue;
        const cost = best[i] + (dx && dz ? 1.414 : 1);
        if (cost < best[j]) { best[j] = cost; previous[j] = i; heap.push(cost + Math.hypot(cx(j) - cx(to), cz(j) - cz(to)) / CELL, j); }
      }
    }
    if (best[to] === Infinity) return null;
    const cells: Point[] = [];
    for (let q = to; q >= 0; q = previous[q]) cells.unshift([cx(q), cz(q)]);
    // Cut corners wherever there is a clear line.
    const out: Point[] = [a];
    for (let i = 0; i < cells.length - 1;) { let j = cells.length - 1; while (j > i + 1 && !clear(cells[i], cells[j], blocked)) j--; out.push(cells[j]); i = j; }
    if (walkable(...b)) out.push(b);
    return out;
  };
  /** The way there, or as far along it as the barriers allow. */
  const walk = (a: Point, b: Point, blocked: (a: Point, b: Point) => boolean): Point[] => {
    const whole = path(a, b, blocked);
    if (whole) return whole;
    const full = path(a, b) ?? [a], out: Point[] = [full[0]];
    for (let i = 1; i < full.length; i++) {
      const [p, q] = [full[i - 1], full[i]], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 3);
      for (let k = 1; k <= n; k++) { const next: Point = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]; if (blocked(out.at(-1)!, next)) return out; out.push(next); }
    }
    return out;
  };

  // Fields standing side by side join up. Gates also run on to the walls, so there is no way round.
  const barriers = new Map<number, Barrier>(), fields = items.filter(isBarrier);
  for (const f of fields) {
    const at: Point = [f.x, f.z], line = along(f);
    const beside = fields.filter((o) => o !== f && Math.abs(measure(along(o), [0, 0], line)[1]) < 0.1).map((o) => measure([o.x, o.z], at, line)).filter(([t, d]) => Math.abs(d) < 3 && Math.abs(t) > 1).map(([t]) => t);
    const end = (side: 1 | -1) => {
      const next = Math.min(...beside.map((t) => t * side).filter((t) => t > 0));
      if (next <= BESIDE) return next / 2;
      let t = FIELD;
      if (isGate(f) && !free && walkable(...at)) while (t < Math.min(SPAN, next / 2) && walkable(at[0] + line[0] * side * t, at[1] + line[1] * side * t)) t += 2;
      return t;
    };
    barriers.set(f.id, { at, along: line, from: -end(-1), to: end(1) });
  }
  return { barriers, clear, walk, rooms, corridors, tunnels, spots, width: map.style === 'cave' ? CAVE : HALF, walkable, path, nearest };
}

export function toSegment(x: number, z: number, a: Point, b: Point): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
}
const outside = (r: Room, x: number, z: number) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));

function findRooms(items: Item[], points: Item[], targets: Set<number>): Room[] {
  const walls = items.filter(isWall);
  const blocks = [...walls.map((i) => ({ at: [i.x, i.z] as Point, line: [1, 0] as Point })), ...items.filter(isGate).map((i) => ({ at: [i.x, i.z] as Point, line: along(i) }))];
  const separated = (a: Item, b: Item) => blocks.some((s) => Math.abs(meets([a.x, a.z], [b.x, b.z], s.at, s.line) ?? Infinity) <= WALL);
  const parent = points.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < points.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(points[i].x - points[j].x, points[i].z - points[j].z) <= LINK && !separated(points[i], points[j])) parent[find(i)] = find(j);
  const groups = new Map<number, Item[]>();
  points.forEach((p, i) => groups.set(find(i), [...(groups.get(find(i)) ?? []), p]));
  const rooms: Room[] = [...groups.values()].map((g) => {
    const xs = g.map((p) => p.x), zs = g.map((p) => p.z);
    const grow = (a: number, b: number): [number, number] => { const extra = Math.max(0, 44 - (b - a)) / 2; return [a - extra, b + extra]; };
    const [x0, x1] = grow(Math.min(...xs) - PAD, Math.max(...xs) + PAD), [z0, z1] = grow(Math.min(...zs) - PAD, Math.max(...zs) + PAD);
    return { items: g, x0, x1, z0, z1, doors: [] };
  });
  const middle = (r: Room, k: 'x' | 'z' = 'z') => r.items.reduce((a, i) => a + i[k], 0) / r.items.length;
  // "Barracks Wall 1" and "Barracks Wall 2" are the edges of one room, with a door between them.
  const named = new Map<string, Item[]>();
  for (const w of walls) { const name = w.name.replace(/\s*Wall.*$/, '').trim(); if (name) named.set(name, [...(named.get(name) ?? []), w]); }
  for (const [name, group] of named) {
    const x = group.reduce((a, i) => a + i.x, 0) / group.length, z = group.reduce((a, i) => a + i.z, 0) / group.length;
    const room = rooms.find((r) => r.items.some((i) => i.name.startsWith(name.split(' ')[0]))) ?? rooms.slice().sort((a, b) => outside(a, x, z) - outside(b, x, z))[0];
    if (!room) continue;
    room.name = name;
    const mid = middle(room);
    for (const w of group) { room.x0 = Math.min(room.x0, w.x - WALL); room.x1 = Math.max(room.x1, w.x + WALL); if (w.z > mid) room.z1 = w.z; else room.z0 = w.z; }
    const rows = new Map<number, Item[]>();
    for (const w of group) rows.set(Math.round(w.z), [...(rows.get(Math.round(w.z)) ?? []), w]);
    for (const row of rows.values()) { row.sort((a, b) => a.x - b.x); for (let i = 1; i < row.length; i++) room.doors.push({ x: (row[i].x + row[i - 1].x) / 2, z: row[i].z }); }
  }
  for (const r of rooms) for (const { at: [x, z], line } of blocks) {
    // Objects on both sides mean the room carries on past this one.
    const sides = r.items.filter((i) => ['CONTACT', 'KILL', 'ROOM_MARKER'].includes(i.type) || i.use || targets.has(i.id)).map((i) => measure([i.x, i.z], [x, z], line)[1]);
    if (sides.some((d) => d > 1) && sides.some((d) => d < -1)) continue;
    if (Math.abs(line[0]) > Math.abs(line[1])) { if (x + WALL >= r.x0 && x - WALL <= r.x1 && z > r.z0 && z < r.z1) { if (middle(r) < z) r.z1 = z; else r.z0 = z; } }
    else if (z + WALL >= r.z0 && z - WALL <= r.z1 && x > r.x0 && x < r.x1) { if (middle(r, 'x') < x) r.x1 = x; else r.x0 = x; }
  }
  for (let pass = 0; pass < 4; pass++) for (const a of rooms) for (const b of rooms) {
    if (a === b) continue;
    const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oz = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
    if (ox <= -GAP || oz <= -GAP) continue;
    if (ox < oz) { const [l, r] = a.x0 + a.x1 < b.x0 + b.x1 ? [a, b] : [b, a], m = (l.x1 + r.x0) / 2; l.x1 = m - GAP / 2; r.x0 = m + GAP / 2; }
    else { const [l, r] = a.z0 + a.z1 < b.z0 + b.z1 ? [a, b] : [b, a], m = (l.z1 + r.z0) / 2; l.z1 = m - GAP / 2; r.z0 = m + GAP / 2; }
  }
  return rooms;
}
