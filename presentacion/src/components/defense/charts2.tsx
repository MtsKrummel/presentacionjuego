"use client";

import { AnimatePresence, motion } from "motion/react";
import { Ban, Box, Grid3x3, Infinity as Inf, List } from "lucide-react";
import { C } from "@/lib/data";
import { bstFrom, inorder, searchPath } from "@/lib/bst";
import { useBeats } from "@/components/stage/stage";
import { layoutBinary, spring, TreeView } from "@/components/stage/primitives";

const box = "w-full h-full";

/* E1 · TAD: interfaz fija, implementación oculta e intercambiable */
export function E1() {
  const { t } = useBeats([0, 4], 200);
  const impl = t < 4 ? "list" : "matrix";
  return (
    <div className="flex h-full items-center justify-center gap-0">
      <div className="flex flex-col gap-4">
        {[0, 1].map((k) => (
          <div key={k} className="relative h-px w-20 bg-white/15">
            <motion.span className="absolute -top-[3px] size-[7px] rounded-full bg-blue-400 shadow-[0_0_8px_#60a5fa]"
              animate={{ left: ["0%", "100%"] }} transition={{ duration: 1.1, repeat: Infinity, delay: k * 0.5, ease: "easeIn" }} />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        {[0, 1].map((k) => <span key={k} className="block h-3 w-1.5 rounded-sm bg-blue-500" />)}
      </div>
      <div className="relative flex size-28 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.03)_0_6px,transparent_6px_12px)]" />
        <AnimatePresence mode="wait">
          <motion.div key={impl} initial={{ opacity: 0, scale: 0.6, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6, rotate: 20 }} transition={spring}>
            {impl === "list" ? <List className="size-9 text-violet-400" strokeWidth={1.5} /> : <Grid3x3 className="size-9 text-pink-400" strokeWidth={1.5} />}
          </motion.div>
        </AnimatePresence>
        <Box className="absolute bottom-2 right-2 size-3.5 text-white/20" />
      </div>
    </div>
  );
}

/* E2 · In-orden → ordenado */
const B7 = bstFrom([4, 2, 6, 1, 3, 5, 7]);
const B7N = layoutBinary(B7, { dx: 40, dy: 46, x0: 60, y0: 26 }).map((n) => ({ ...n, label: n.data }));
const IN = inorder(B7);
export function E2() {
  const { t } = useBeats([7], 450);
  const n = Math.min(t, IN.length);
  return (
    <div className="flex h-full flex-col">
      <TreeView nodes={B7N} r={12} fs={11} viewBox="0 0 360 150" className="w-full flex-1"
        look={(id) => (IN.slice(0, n).includes(+id) ? { color: IN[n - 1] === +id ? C.amber : "#163a6b", ring: IN[n - 1] === +id } : {})} />
      <div className="flex justify-center gap-1.5 pb-2">
        {IN.map((v, i) => (
          <motion.div key={v} initial={false} animate={{ opacity: i < n ? 1 : 0.15, y: i < n ? 0 : 6 }}
            className="flex size-7 items-center justify-center rounded-md border border-blue-500/50 bg-blue-500/10 font-mono text-[11px] text-white">
            {v}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* E3 · Insertar cuesta la altura */
const INS = [50, 30, 70, 20, 40, 60, 80, 35];
export function E3() {
  const { t } = useBeats([3, 4], 420);
  const base = bstFrom(INS.slice(0, 7));
  const p = searchPath(base, 35);
  const k = Math.min(t, p.length);
  const placed = t > p.length;
  const nodes = layoutBinary(bstFrom(placed ? INS : INS.slice(0, 7)), { dx: 40, dy: 44, x0: 30, y0: 24 }).map((n) => ({ ...n, label: n.data }));
  return (
    <div className="flex h-full items-center">
      <TreeView nodes={nodes} r={12} fs={10} viewBox="0 0 360 170" className="w-full flex-1"
        look={(id) => (+id === 35 ? { color: C.green, ring: true } : p.slice(0, k).includes(+id) ? { color: C.amber } : {})}
        edgeColor={(id) => (p.slice(0, k).includes(+id) || (+id === 35 && placed) ? C.amber : undefined)} />
      <div className="flex h-36 w-8 flex-col-reverse gap-1 pr-3">
        {Array.from({ length: 4 }, (_, i) => (
          <motion.div key={i} className="flex-1 rounded-sm" initial={false} animate={{ backgroundColor: i < k ? C.amber : "rgba(255,255,255,0.06)" }} />
        ))}
      </div>
    </div>
  );
}

/* E4 · Eliminar con dos hijos: sucesor */
const D0 = [50, 30, 70, 20, 40, 60, 80, 65];
export function E4() {
  const { t } = useBeats([0, 1, 2, 3, 4, 5], 300);
  const after = t >= 5;
  const vals = after ? [60, 30, 70, 20, 40, 65, 80] : D0;
  const nodes = layoutBinary(bstFrom(vals), { dx: 40, dy: 44, x0: 30, y0: 24 }).map((n) => ({ ...n, id: n.data === 60 && after ? "60" : String(n.data), label: n.data }));
  const look = (id: string) => {
    const v = +id;
    if (after) return v === 60 ? { color: C.green, ring: t === 5 } : {};
    if (v === 50) return { color: t >= 1 ? C.red : undefined, ring: t === 1 };
    if (v === 70 && t >= 2) return { color: "#3a2f12" };
    if (v === 60 && t >= 3) return { color: C.amber, ring: t >= 3 };
    if (v === 65 && t >= 4) return { color: C.violet };
    return {};
  };
  return (
    <TreeView nodes={nodes} r={12} fs={10} viewBox="0 0 360 170" className={box} look={look}
      edgeColor={(id) => (!after && ((+id === 70 && t >= 2) || (+id === 60 && t >= 3)) ? C.amber : undefined)} />
  );
}

/* E5 · BFS (capas) vs DFS (profundidad) */
const G = { a: [60, 85], b: [130, 40], c: [130, 85], d: [130, 130], e: [200, 25], f: [200, 60], g: [200, 105], h: [200, 145], i: [270, 85] } as Record<string, [number, number]>;
const GE: [string, string][] = [["a", "b"], ["a", "c"], ["a", "d"], ["b", "e"], ["b", "f"], ["c", "g"], ["d", "h"], ["f", "i"], ["g", "i"]];
const BFS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];
const DFS = ["a", "b", "e", "f", "i", "g", "c", "d", "h"];
const LVL: Record<string, number> = { a: 0, b: 1, c: 1, d: 1, e: 2, f: 2, g: 2, h: 2, i: 3 };
const LC = [C.blue, C.cyan, C.violet, C.pink];
function Mini({ order, n, colorBy, dx }: { order: string[]; n: number; colorBy: (id: string, i: number) => string; dx: number }) {
  const seen = order.slice(0, n);
  return (
    <g transform={`translate(${dx} 0)`}>
      {GE.map(([a, b]) => {
        const on = seen.includes(a) && seen.includes(b);
        return <line key={a + b} x1={G[a][0] * 0.55} y1={G[a][1]} x2={G[b][0] * 0.55} y2={G[b][1]} stroke={on ? "rgba(255,255,255,0.5)" : C.line} strokeWidth={on ? 1.8 : 1.2} />;
      })}
      {Object.entries(G).map(([id, [x, y]]) => {
        const i = seen.indexOf(id);
        return <motion.circle key={id} cx={x * 0.55} cy={y} r={8} initial={false} animate={{ fill: i >= 0 ? colorBy(id, i) : "#111", scale: i === n - 1 ? 1.25 : 1 }} stroke={C.lineStrong} />;
      })}
    </g>
  );
}
export function E5() {
  const { t } = useBeats([8], 350);
  const n = Math.min(t + 1, 9);
  return (
    <svg viewBox="0 0 360 170" className={box}>
      <Mini order={BFS} n={n} dx={10} colorBy={(id) => LC[LVL[id]]} />
      <line x1={180} y1={20} x2={180} y2={150} stroke={C.line} strokeDasharray="3 4" />
      <Mini order={DFS} n={n} dx={190} colorBy={(_, i) => `rgba(245,158,11,${0.3 + (i / 9) * 0.7})`} />
    </svg>
  );
}

/* E6 · Sin visitados: bucle infinito */
const RING = [0, 1, 2, 3].map((i) => [180 + Math.cos((i / 4) * Math.PI * 2 - Math.PI / 2) * 55, 85 + Math.sin((i / 4) * Math.PI * 2 - Math.PI / 2) * 55]);
export function E6() {
  const { t } = useBeats([15, 19], 200);
  const safe = t >= 16;
  const pos = safe ? Math.min(t - 16, 3) : t % 4;
  const depth = safe ? Math.min(t - 16 + 1, 4) : Math.min(t + 1, 16);
  return (
    <div className="flex h-full items-center">
      <svg viewBox="80 10 200 150" className="h-full flex-1">
        {RING.map(([x, y], i) => {
          const [x2, y2] = RING[(i + 1) % 4];
          return <line key={i} x1={x} y1={y} x2={x2} y2={y2} stroke={C.lineStrong} />;
        })}
        {RING.map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r={11} initial={false}
            animate={{ fill: safe && i <= pos ? C.green + "55" : pos === i ? (safe ? C.green : C.red) : "#111", stroke: pos === i ? (safe ? C.green : C.red) : C.lineStrong }} />
        ))}
      </svg>
      <div className="flex h-36 w-10 flex-col-reverse gap-[2px] pr-4">
        {Array.from({ length: 16 }, (_, i) => (
          <motion.div key={i} className="flex-1 rounded-[2px]" initial={false} animate={{ backgroundColor: i < depth ? (safe ? C.green : i > 11 ? C.red : C.amber) : "rgba(255,255,255,0.05)" }} />
        ))}
      </div>
      <div className="w-8">{!safe && t > 10 && <Inf className="size-5 animate-pulse text-red-400" />}</div>
    </div>
  );
}

/* E7 · Grafo no conexo: inalcanzables = -1 */
const CA = [[60, 50], [120, 30], [110, 100], [170, 75]];
const CB = [[250, 60], [310, 40], [300, 120]];
export function E7() {
  const { t } = useBeats([4, 6], 400);
  const n = Math.min(t, 4);
  return (
    <svg viewBox="0 0 360 160" className={box}>
      {[[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b]) => <line key={a + "" + b} x1={CA[a][0]} y1={CA[a][1]} x2={CA[b][0]} y2={CA[b][1]} stroke={C.lineStrong} />)}
      {[[0, 1], [1, 2], [0, 2]].map(([a, b]) => <line key={"b" + a + b} x1={CB[a][0]} y1={CB[a][1]} x2={CB[b][0]} y2={CB[b][1]} stroke={C.lineStrong} />)}
      {CA.map(([x, y], i) => (
        <g key={i}>
          <motion.circle cx={x} cy={y} r={11} initial={false} animate={{ fill: i < n ? LC[[0, 1, 1, 2][i]] : "#111" }} stroke={C.lineStrong} />
          {i < n && <text x={x} y={y + 4} textAnchor="middle" fontSize={10} className="fill-white font-mono">{[0, 1, 1, 2][i]}</text>}
        </g>
      ))}
      {CB.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={11} fill="#111" stroke="rgba(255,255,255,0.4)" strokeDasharray="3 2" />
          {t >= 6 && <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} x={x} y={y + 4} textAnchor="middle" fontSize={10} className="fill-red-400 font-mono">-1</motion.text>}
        </g>
      ))}
      {t >= 6 && <motion.line initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1={200} y1={20} x2={215} y2={140} stroke={C.red} strokeDasharray="4 4" />}
    </svg>
  );
}

/* E8 · Dirigido vs no dirigido */
export function E8() {
  const { t } = useBeats([0, 2, 4, 6], 300);
  const back = t % 4 >= 2;
  const directed = t >= 4;
  const blocked = directed && back;
  return (
    <svg viewBox="0 0 360 160" className={box}>
      <defs>
        <marker id="e8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill={C.blue} /></marker>
      </defs>
      <motion.line x1={95} y1={80} x2={265} y2={80} stroke={C.blue} strokeWidth={2} markerEnd={directed ? "url(#e8)" : undefined} animate={{ strokeDasharray: directed ? "6 5" : "0 0" }} />
      {!directed && <line x1={95} y1={88} x2={265} y2={88} stroke={C.blue} strokeOpacity={0.35} strokeWidth={1} />}
      <circle cx={80} cy={80} r={16} fill="#111" stroke={C.lineStrong} />
      <circle cx={280} cy={80} r={16} fill="#111" stroke={C.lineStrong} />
      <motion.circle r={6} fill={blocked ? C.red : C.green} initial={{ cx: back ? 280 : 80, cy: 80 }}
        animate={{ cx: back ? (blocked ? [280, 240, 250] : [280, 80]) : [80, 280], cy: 80 }} transition={{ duration: 1.1, ease: "easeInOut" }} key={t} style={{ filter: "drop-shadow(0 0 6px currentColor)" }} />
      {blocked && <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center" }}><Ban x={170} y={30} width={22} height={22} color={C.red} /></motion.g>}
    </svg>
  );
}

/* E9 · Markov: el próximo depende solo del actual */
const MS = [[90, 50], [270, 50], [180, 135]];
const SEQ = [0, 1, 1, 2, 0, 2, 1, 0];
export function E9() {
  const { t } = useBeats([0, 1, 2, 3, 4, 5, 6, 7], 300);
  const cur = SEQ[t];
  const prev = SEQ[(t - 1 + SEQ.length) % SEQ.length];
  return (
    <svg viewBox="0 0 360 170" className={box}>
      {MS.map(([x, y], i) => MS.map(([x2, y2], j) => (i < j ? (
        <line key={i + "" + j} x1={x} y1={y} x2={x2} y2={y2} stroke={(prev === i && cur === j) || (prev === j && cur === i) ? C.pink : C.line} strokeWidth={(prev === i && cur === j) || (prev === j && cur === i) ? 2.5 : 1.25} />
      ) : null)))}
      {MS.map(([x, y], i) => (
        <g key={i}>
          <motion.circle cx={x} cy={y} r={20} initial={false} animate={{ fill: cur === i ? C.pink + "44" : "#111", stroke: cur === i ? C.pink : C.lineStrong, scale: cur === i ? 1.15 : 1 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }} />
          {prev === i && cur !== i && <motion.circle cx={x} cy={y} r={20} fill="none" stroke={C.pink} initial={{ opacity: 0.7 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }} />}
        </g>
      ))}
    </svg>
  );
}

/* E10 · Pila (LIFO) vs Cola (FIFO) */
export function E10() {
  const { t } = useBeats([3, 8], 400);
  const inN = Math.min(t + 1, 4);
  const outN = Math.max(0, Math.min(t - 4, 4));
  const stack = [1, 2, 3, 4].slice(0, inN).slice(0, inN - outN);
  const stackOut = [4, 3, 2, 1].slice(0, outN);
  const queue = [1, 2, 3, 4].slice(0, inN).slice(outN);
  const queueOut = [1, 2, 3, 4].slice(0, outN);
  const chip = (v: number, c: string) => (
    <motion.div key={v} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring}
      className="flex size-7 items-center justify-center rounded-md border font-mono text-[11px] text-white" style={{ borderColor: c + "99", background: c + "1f" }}>
      {v}
    </motion.div>
  );
  return (
    <div className="grid h-full grid-cols-2 items-center gap-2 px-2">
      <div className="flex items-end justify-center gap-3">
        <div className="flex h-36 w-11 flex-col-reverse items-center gap-1 rounded-b-lg border-x border-b border-white/15 p-1.5">
          <AnimatePresence>{stack.map((v) => chip(v, C.amber))}</AnimatePresence>
        </div>
        <div className="flex flex-col gap-1"><AnimatePresence>{stackOut.map((v) => chip(v, C.amber))}</AnimatePresence></div>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-11 w-full max-w-[9.5rem] items-center gap-1 overflow-hidden rounded-lg border-y border-white/15 px-1.5">
          <AnimatePresence mode="popLayout">{queue.map((v) => chip(v, C.cyan))}</AnimatePresence>
        </div>
        <div className="flex gap-1"><AnimatePresence>{queueOut.map((v) => chip(v, C.cyan))}</AnimatePresence></div>
      </div>
    </div>
  );
}
