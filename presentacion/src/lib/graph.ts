import type { E, MapData, V } from "./data";

export function adj(m: MapData) {
  const a = new Map<string, E[]>();
  m.vertices.forEach((v) => a.set(v.id, []));
  m.edges.forEach((e) => a.get(e.from)!.push(e));
  return a;
}

export function vmap(m: MapData) {
  return new Map<string, V>(m.vertices.map((v) => [v.id, v]));
}

/** Calles fusionadas: un trazo por par {a,b}; oneWay = solo existe a→b. */
export function streets(m: MapData) {
  const out: { a: string; b: string; w: number; oneWay: boolean }[] = [];
  const seen = new Set<string>();
  for (const e of m.edges) {
    const k = [e.from, e.to].sort().join("|");
    if (seen.has(k)) continue;
    seen.add(k);
    const back = m.edges.some((x) => x.from === e.to && x.to === e.from);
    out.push({ a: e.from, b: e.to, w: e.w, oneWay: !back });
  }
  return out;
}

export type DijkstraStep = {
  current: string | null;
  dist: Record<string, number>;
  pq: { id: string; d: number }[];
  done: string[];
  relaxed: [string, string] | null;
};

export function dijkstra(m: MapData, src: string, dst: string) {
  const A = adj(m);
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  m.vertices.forEach((v) => {
    dist[v.id] = Infinity;
    prev[v.id] = null;
  });
  dist[src] = 0;
  let pq: { id: string; d: number }[] = [{ id: src, d: 0 }];
  const done: string[] = [];
  const steps: DijkstraStep[] = [
    { current: null, dist: { ...dist }, pq: [...pq], done: [], relaxed: null },
  ];
  while (pq.length) {
    const { id: u, d } = pq.shift()!;
    if (done.includes(u) || d > dist[u]) continue;
    done.push(u);
    steps.push({ current: u, dist: { ...dist }, pq: [...pq], done: [...done], relaxed: null });
    if (u === dst) break;
    for (const e of A.get(u)!) {
      const nd = dist[u] + e.w;
      if (nd < dist[e.to]) {
        dist[e.to] = nd;
        prev[e.to] = u;
        pq.push({ id: e.to, d: nd });
        pq = pq.sort((x, y) => x.d - y.d);
        steps.push({ current: u, dist: { ...dist }, pq: [...pq], done: [...done], relaxed: [u, e.to] });
      }
    }
  }
  const path: string[] = [];
  for (let c: string | null = dst; c; c = prev[c]) path.unshift(c);
  return { steps, path, cost: dist[dst], prev };
}

export function bfs(m: MapData, src: string) {
  const A = adj(m);
  const level: Record<string, number> = { [src]: 0 };
  const prev: Record<string, string | null> = { [src]: null };
  const q = [src];
  const order: { visit: string; queue: string[]; level: Record<string, number> }[] = [];
  while (q.length) {
    const u = q.shift()!;
    for (const e of A.get(u)!) {
      if (level[e.to] === undefined) {
        level[e.to] = level[u] + 1;
        prev[e.to] = u;
        q.push(e.to);
      }
    }
    order.push({ visit: u, queue: [...q], level: { ...level } });
  }
  return { order, level, prev };
}

export function pathFromPrev(prev: Record<string, string | null>, dst: string) {
  const p: string[] = [];
  for (let c: string | null = dst; c; c = prev[c] ?? null) p.unshift(c);
  return p;
}

export function cost(m: MapData, path: string[]) {
  let s = 0;
  for (let i = 0; i + 1 < path.length; i++) {
    s += m.edges.find((e) => e.from === path[i] && e.to === path[i + 1])!.w;
  }
  return s;
}

export function pathD(m: MapData, path: string[]) {
  const V = vmap(m);
  return path.map((id, i) => `${i ? "L" : "M"}${V.get(id)!.x} ${V.get(id)!.y}`).join(" ");
}
