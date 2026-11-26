"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { C, type MapData } from "@/lib/data";
import { streets, vmap } from "@/lib/graph";

export const spring = { type: "spring", stiffness: 260, damping: 26 } as const;
export const ease = [0.22, 1, 0.36, 1] as const;

export type NodeLook = { color?: string; ring?: boolean; scale?: number; dim?: boolean; badge?: ReactNode };

/** Grafo del mapa: calles fusionadas, mano única con flecha, nodos con estado animado. */
export function GraphView({
  map,
  node = () => ({}),
  edge = () => undefined,
  weights = false,
  children,
  className,
  r = 11,
}: {
  map: MapData;
  node?: (id: string) => NodeLook;
  edge?: (a: string, b: string) => string | undefined;
  weights?: boolean;
  children?: ReactNode;
  className?: string;
  r?: number;
}) {
  const V = vmap(map);
  const S = streets(map);
  return (
    <svg viewBox={map.viewBox} className={className}>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill={C.lineStrong} />
        </marker>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {S.map((s) => {
        const a = V.get(s.a)!;
        const b = V.get(s.b)!;
        const col = edge(s.a, s.b) ?? edge(s.b, s.a);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const L = Math.hypot(dx, dy);
        const ex = b.x - (dx / L) * (r + 4);
        const ey = b.y - (dy / L) * (r + 4);
        return (
          <g key={s.a + s.b}>
            <line x1={a.x} y1={a.y} x2={s.oneWay ? ex : b.x} y2={s.oneWay ? ey : b.y} stroke={C.line} strokeWidth={1.5}
              strokeDasharray={s.oneWay ? "4 4" : undefined} markerEnd={s.oneWay ? "url(#arr)" : undefined} />
            <motion.line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={col ?? C.blue} strokeWidth={3} strokeLinecap="round"
              initial={false} animate={{ pathLength: col ? 1 : 0, opacity: col ? 1 : 0 }}
              transition={{ duration: 0.5, ease }} filter={col ? "url(#glow)" : undefined} />
            {weights && (
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle" className="fill-white/35 font-mono" fontSize={11}>
                {s.w}
              </text>
            )}
          </g>
        );
      })}
      {map.vertices.map((v) => {
        const n = node(v.id);
        return (
          <g key={v.id} transform={`translate(${v.x} ${v.y})`}>
            <title>{v.id}</title>
            <motion.circle r={r + 7} fill="none" stroke={n.color ?? C.blue} strokeWidth={1.5} initial={false}
              animate={{ opacity: n.ring ? [0.9, 0] : 0, scale: n.ring ? [0.8, 1.7] : 1 }}
              transition={n.ring ? { duration: 1.4, repeat: Infinity, ease: "easeOut" } : { duration: 0.2 }} />
            <motion.circle r={r} initial={false} animate={{ fill: n.color ?? "#111", scale: n.scale ?? 1, opacity: n.dim ? 0.3 : 1 }}
              stroke={n.color ? "transparent" : C.lineStrong} strokeWidth={1.5} transition={spring} />
            {n.badge !== undefined && (
              <motion.g initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} key={String(n.badge)}>
                <rect x={-17} y={-r - 24} width={34} height={17} rx={8.5} fill="#000" stroke={C.lineStrong} />
                <text y={-r - 12} textAnchor="middle" fontSize={11} className="fill-white font-mono">{n.badge}</text>
              </motion.g>
            )}
          </g>
        );
      })}
      {children}
    </svg>
  );
}

/** Ficha cuadrada para pilas/colas/listas. */
export function Chip({ color = C.blue, children, className = "" }: { color?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex size-9 items-center justify-center rounded-lg border font-mono text-xs text-white ${className}`}
      style={{ borderColor: color + "66", background: color + "1f", boxShadow: `0 0 24px -8px ${color}` }}>
      {children}
    </div>
  );
}

/** Iniciales de un lugar: "Plaza 25 de Mayo" → "P2". */
export const ini = (s: string) => {
  const w = s.split(" ").filter((x) => x.length > 2 || /\d/.test(x));
  return (w.length > 1 ? w.slice(0, 2).map((x) => x[0]).join("") : s.slice(0, 2)).toUpperCase();
};

export type TNode = { id: string; x: number; y: number; label?: ReactNode; parent?: string };

/** Árbol genérico con posiciones ya calculadas. */
export function TreeView({
  nodes,
  look = () => ({}),
  edgeColor = () => undefined,
  className,
  viewBox,
  r = 14,
  fs,
  children,
}: {
  fs?: number;
  nodes: TNode[];
  look?: (id: string) => NodeLook;
  edgeColor?: (child: string) => string | undefined;
  className?: string;
  viewBox: string;
  r?: number;
  children?: ReactNode;
}) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return (
    <svg viewBox={viewBox} className={className}>
      {nodes.map((n) => {
        if (!n.parent) return null;
        const p = byId.get(n.parent)!;
        const col = edgeColor(n.id);
        return (
          <g key={"e" + n.id}>
            <motion.line initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke={C.line} strokeWidth={1.5} />
            <motion.line x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke={col ?? C.blue} strokeWidth={2.5} strokeLinecap="round"
              initial={false} animate={{ pathLength: col ? 1 : 0, opacity: col ? 1 : 0 }} transition={{ duration: 0.4, ease }} />
          </g>
        );
      })}
      {nodes.map((n) => {
        const l = look(n.id);
        return (
          <motion.g key={n.id} initial={{ opacity: 0, scale: 0.4, x: n.x, y: n.y }} animate={{ opacity: l.dim ? 0.25 : 1, scale: l.scale ?? 1, x: n.x, y: n.y }} transition={spring}>
            <motion.circle r={r + 6} fill="none" stroke={l.color ?? C.blue} initial={false}
              animate={{ opacity: l.ring ? [0.9, 0] : 0, scale: l.ring ? [0.8, 1.6] : 1 }}
              transition={l.ring ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 }} />
            <motion.circle r={r} initial={false} animate={{ fill: l.color ?? "#111" }} stroke={l.color ? "transparent" : C.lineStrong} strokeWidth={1.5} />
            {n.label !== undefined && (
              <text y={4} textAnchor="middle" fontSize={fs ?? r * 0.8} className="fill-white font-mono">{n.label}</text>
            )}
          </motion.g>
        );
      })}
      {children}
    </svg>
  );
}

/** Layout por in-orden para árboles binarios. */
export type BNode<T = unknown> = { id: string; data: T; l?: BNode<T> | null; r?: BNode<T> | null };

export function layoutBinary<T>(root: BNode<T> | null | undefined, opts: { dx: number; dy: number; x0?: number; y0?: number }) {
  const out: (TNode & { data: T; depth: number })[] = [];
  let i = 0;
  const go = (n: BNode<T> | null | undefined, d: number, parent?: string) => {
    if (!n) return;
    const slot = { id: n.id, x: 0, y: (opts.y0 ?? 0) + d * opts.dy, parent, data: n.data, depth: d };
    go(n.l, d + 1, n.id);
    slot.x = (opts.x0 ?? 0) + i++ * opts.dx;
    out.push(slot);
    go(n.r, d + 1, n.id);
  };
  go(root, 0);
  return out;
}
