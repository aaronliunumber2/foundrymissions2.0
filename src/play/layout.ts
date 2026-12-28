// Exports only say where things stand, so this works out a floor plan: boxes and right-angle corridors, or caves.
import type { Item, MapData } from './types.ts';

export type Point = [number, number];
interface Room { items: Item[]; x0: number; x1: number; z0: number; z1: number; name?: string; doors: { x: number; z: number }[] }
export interface Layout { rooms: Room[]; corridors: Point[][]; tunnels: [Point, Point][]; spots: Point[]; width: number; walkable(x: number, z: number): boolean; path(a: Point, b: Point, blocked?: (a: Point, b: Point) => boolean): Point[] | null; nearest(p: Point): Point }

const CELL = 4, HALF = 8, PAD = 14, LINK = 45, WALL = 24, GAP = 3, CAVE = 13;
export const isWall = (i: Item) => i.type === 'OBJECT' && /^(Wall\b.*|.*\bWall( \d+)?)$/.test(i.name) && !/invisible/i.test(i.name);
export const isBarrier = (i: Item) => i.type === 'OBJECT' && /^Force ?field/i.test(i.name) && !/console/i.test(i.name);
export const isUnseen = (i: Item) => /invisible/i.test(i.name);
export const barrierHalf = WALL;

class Heap {
  items: [number, number][] = [];
  push(cost: number, value: number) {
    const h = this.items; h.push([cost, value]);
    for (let i = h.length - 1; i;) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; }
  }
  pop(): [number, number] {
    const h = this.items, top = h[0], last = h.pop()!;
    if (h.length) {
      h[0] = last;
      for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && h[c][0] < h[m][0]) m = c; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; }
    }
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

export function buildLayout(map: MapData): Layout {
  const items = map.items.filter((i) => !isUnseen(i) || i.use);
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
  if (map.style === 'rooms') rooms = findRooms(items, points);
  const [X0, X1] = range(0), [Z0, Z1] = range(1);
  const NX = Math.ceil((X1 - X0) / CELL), NZ = Math.ceil((Z1 - Z0) / CELL), N = NX * NZ;
  const cx = (i: number) => X0 + ((i % NX) + 0.5) * CELL, cz = (i: number) => Z0 + (Math.floor(i / NX) + 0.5) * CELL;
  const cell = (x: number, z: number) => Math.min(NX - 1, Math.max(0, Math.floor((x - X0) / CELL))) + NX * Math.min(NZ - 1, Math.max(0, Math.floor((z - Z0) / CELL)));
  const open = new Uint8Array(N);

  if (map.style === 'cave') {
    const caps = items.filter(isWall);
    spots = [...points.map((i): Point => [i.x, i.z]), ...patrols];
    tunnels = spanning(spots, (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])).map(([, a, b]) => [a, b]);
    // Tunnels run on until they meet the walls that close them off.
    for (const w of caps) { const near = spots.slice().sort((a, b) => Math.hypot(a[0] - w.x, a[1] - w.z) - Math.hypot(b[0] - w.x, b[1] - w.z))[0]; tunnels.push([near, [w.x, w.z]]); }
    for (let i = 0; i < N; i++) open[i] = Number(tunnels.some(([a, b]) => toSegment(cx(i), cz(i), a, b) <= CAVE) && !caps.some((w) => Math.hypot(cx(i) - w.x, cz(i) - w.z) < 8));
  } else if (map.style === 'rooms') {
    const gates = items.filter(isBarrier);
    const own = new Int16Array(N).fill(-1), near = new Uint8Array(N), used = new Uint8Array(N);
    for (let i = 0; i < N; i++) rooms.forEach((r, k) => { const d = outside(r, cx(i), cz(i)); if (d === 0) own[i] = k; else if (d < HALF + 5) near[i] = 1; });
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
        if (gates.some((g) => (cz(i) - g.z) * (cz(j) - g.z) <= 0 && Math.abs(cx(j) - g.x) > CELL && Math.abs(cx(j) - g.x) < 150)) cost += 500;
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
    for (let i = 0; i < N; i++) open[i] = Number(own[i] >= 0 || corridors.some((c) => c.some((p, k) => k > 0 && toSegment(cx(i), cz(i), c[k - 1], p) <= HALF)));
  }

  function rightAngles(from: number, to: number, cost: (i: number, j: number) => number): number[] | null {
    const steps = [1, -1, NX, -NX], best = new Float64Array(N * 4).fill(Infinity), previous = new Int32Array(N * 4).fill(-1), heap = new Heap();
    for (let d = 0; d < 4; d++) { best[from * 4 + d] = 0; heap.push(0, from * 4 + d); }
    while (heap.items.length) {
      const [c, v] = heap.pop();
      if (c > best[v]) continue;
      const i = v >> 2, d = v & 3;
      if (i === to) { const out: number[] = []; for (let q = v; q >= 0; q = previous[q]) if (out[0] !== q >> 2) out.unshift(q >> 2); return out; }
      for (let e = 0; e < 4; e++) {
        const j = i + steps[e];
        if (j < 0 || j >= N || (e < 2 && Math.floor(j / NX) !== Math.floor(i / NX))) continue;
        const next = c + cost(i, j) + (e !== d ? 6 : 0);
        if (next < best[j * 4 + e]) { best[j * 4 + e] = next; previous[j * 4 + e] = v; heap.push(next, j * 4 + e); }
      }
    }
    return null;
  }

  const free = map.style === 'space';
  const walkable = (x: number, z: number) => free || (x >= X0 && x < X1 && z >= Z0 && z < Z1 && open[cell(x, z)] === 1);
  const nearest = (p: Point): Point => {
    if (walkable(...p)) return p;
    let best = p, distance = Infinity;
    for (let i = 0; i < N; i++) if (open[i]) { const d = Math.hypot(cx(i) - p[0], cz(i) - p[1]); if (d < distance) { distance = d; best = [cx(i), cz(i)]; } }
    return best;
  };
  const clear = (a: Point, b: Point, blocked?: (a: Point, b: Point) => boolean) => {
    if (blocked?.(a, b)) return false;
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
    while (heap.items.length) {
      const [, i] = heap.pop();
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
  return { rooms, corridors, tunnels, spots, width: map.style === 'cave' ? CAVE : HALF, walkable, path, nearest };
}

export function toSegment(x: number, z: number, a: Point, b: Point): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
}
const outside = (r: Room, x: number, z: number) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));

function findRooms(items: Item[], points: Item[]): Room[] {
  const walls = items.filter(isWall), barriers = items.filter(isBarrier);
  const blocks = [...walls, ...barriers].map((i) => ({ x0: i.x - WALL, x1: i.x + WALL, z: i.z }));
  const separated = (a: Item, b: Item) => blocks.some((s) => {
    if ((a.z - s.z) * (b.z - s.z) >= 0) return false;
    const x = a.x + ((b.x - a.x) * (s.z - a.z)) / (b.z - a.z);
    return x >= s.x0 && x <= s.x1;
  });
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
  const middle = (r: Room) => r.items.reduce((a, i) => a + i.z, 0) / r.items.length;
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
  for (const r of rooms) for (const s of blocks) if (s.x1 >= r.x0 && s.x0 <= r.x1 && s.z > r.z0 && s.z < r.z1) { if (middle(r) < s.z) r.z1 = s.z; else r.z0 = s.z; }
  for (let pass = 0; pass < 4; pass++) for (const a of rooms) for (const b of rooms) {
    if (a === b) continue;
    const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oz = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0);
    if (ox <= -GAP || oz <= -GAP) continue;
    if (ox < oz) { const [l, r] = a.x0 + a.x1 < b.x0 + b.x1 ? [a, b] : [b, a], m = (l.x1 + r.x0) / 2; l.x1 = m - GAP / 2; r.x0 = m + GAP / 2; }
    else { const [l, r] = a.z0 + a.z1 < b.z0 + b.z1 ? [a, b] : [b, a], m = (l.z1 + r.z0) / 2; l.z1 = m - GAP / 2; r.z0 = m + GAP / 2; }
  }
  return rooms;
}
