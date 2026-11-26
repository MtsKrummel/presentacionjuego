"use client";

import { AnimatePresence, motion } from "motion/react";
import { Bug, Check, FileText, FileX, Gamepad2, Layers, TriangleAlert, Undo2 } from "lucide-react";
import { C, RESISTENCIA } from "@/lib/data";
import { bstFrom, searchPath } from "@/lib/bst";
import { useBeats } from "@/components/stage/stage";
import { layoutBinary, TreeView, type BNode } from "@/components/stage/primitives";

const box = "w-full h-full";

/* 01 · Caso base: if (n == null) return; */
const T7 = bstFrom([4, 2, 6, 1, 3, 5, 7]);
const T7N = layoutBinary(T7, { dx: 40, dy: 50, x0: 40, y0: 30 });
type Visit = { id?: string; nul?: { x: number; y: number } };
const VISITS: Visit[] = [];
(function pre(n: BNode<number> | null | undefined, px = 0, py = 0, side = 0) {
  if (!n) {
    VISITS.push({ nul: { x: px + side * 12, y: py + 38 } });
    return;
  }
  VISITS.push({ id: n.id });
  const p = T7N.find((k) => k.id === n.id)!;
  pre(n.l, p.x, p.y, -1);
  pre(n.r, p.x, p.y, 1);
})(T7);
const FIRST_NULL = VISITS.findIndex((v) => v.nul);

export function Q1() {
  const { t } = useBeats([VISITS.length - 1, VISITS.length + 3 + FIRST_NULL], 200);
  const crash = t >= VISITS.length + 3;
  const i = crash ? Math.min(t - VISITS.length - 3, FIRST_NULL) : Math.min(t, VISITS.length - 1);
  const visited = new Set(VISITS.slice(0, i + 1).filter((v) => v.id).map((v) => v.id!));
  const boom = crash && i >= FIRST_NULL;
  return (
    <div className="relative">
      <TreeView nodes={T7N} r={11} fs={10} viewBox="0 0 360 200" className={box}
        look={(id) => ({ color: visited.has(id) ? (crash ? (boom ? C.red + "77" : C.violet) : C.green) : undefined, ring: VISITS[i]?.id === id })}
        edgeColor={(id) => (visited.has(id) ? (crash ? C.violet : C.green) : undefined)}>
        {VISITS.map((v, k) =>
          v.nul ? (
            <g key={k} transform={`translate(${v.nul.x} ${v.nul.y})`}>
              <motion.rect x={-5} y={-5} width={10} height={10} rx={2} fill="none" initial={false}
                animate={{ stroke: k <= i ? (crash && k === FIRST_NULL ? C.red : C.green) : "rgba(255,255,255,0.2)", scale: k === i ? 1.4 : 1 }}
                strokeDasharray="2 2" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
            </g>
          ) : null,
        )}
      </TreeView>
      <AnimatePresence>
        {boom && (
          <motion.div initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1, x: [0, -4, 4, -2, 0] }} exit={{ opacity: 0 }}
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-red-500/90">
            <Bug className="size-4 text-black" />
          </motion.div>
        )}
        {!crash && t >= VISITS.length - 1 && (
          <motion.div initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-green-500/90">
            <Check className="size-4 text-black" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* 02 · ABB degenerado vs balanceado */
const SORTED = [1, 2, 3, 4, 5, 6, 7];
export function Q2() {
  const { t } = useBeats([6, 14], 330);
  const n = Math.min(t + 1, 7);
  const chain = layoutBinary(bstFrom(SORTED.slice(0, n)), { dx: 22, dy: 24, x0: 20, y0: 18 });
  const bal = layoutBinary(bstFrom([4, 2, 6, 1, 3, 5, 7].slice(0, n)), { dx: 22, dy: 34, x0: 200, y0: 30 });
  const probe = t >= 7 ? Math.min(t - 7, 7) : -1;
  const pathChain = searchPath(bstFrom(SORTED), 7).slice(0, probe + 1);
  const pathBal = searchPath(bstFrom([4, 2, 6, 1, 3, 5, 7]), 7).slice(0, probe + 1);
  return (
    <div className="flex h-full flex-col">
      <TreeView nodes={[...chain, ...bal.map((b) => ({ ...b, id: "b" + b.id, parent: b.parent ? "b" + b.parent : undefined }))]} r={8} viewBox="0 0 360 200" className="w-full flex-1"
        look={(id) => {
          const isB = id.startsWith("b");
          const v = +(isB ? id.slice(1) : id);
          const p = isB ? pathBal : pathChain;
          return { color: p.includes(v) ? (isB ? C.green : C.red) : isB ? "#14532d" : "#4c1d1d" };
        }}
        edgeColor={(id) => {
          const isB = id.startsWith("b");
          const v = +(isB ? id.slice(1) : id);
          return (isB ? pathBal : pathChain).includes(v) ? (isB ? C.green : C.red) : undefined;
        }} />
      <div className="grid grid-cols-2 gap-6 px-4 pb-1 font-mono text-[10px] text-white/50">
        <div className="flex items-center gap-2"><span className="h-1 rounded bg-red-500" style={{ width: pathChain.length * 12 }} />{pathChain.length || ""}</div>
        <div className="flex items-center gap-2"><span className="h-1 rounded bg-green-500" style={{ width: pathBal.length * 12 }} />{pathBal.length || ""}</div>
      </div>
    </div>
  );
}

/* 03 · Lista de adyacencia vs matriz */
const IDS = RESISTENCIA.vertices.map((v) => v.id);
const EDGE = new Set(RESISTENCIA.edges.map((e) => IDS.indexOf(e.from) * 12 + IDS.indexOf(e.to)));
export function Q3() {
  const { t } = useBeats([8, 9], 150);
  const fill = Math.min(t / 8, 1);
  const V = 12, E = RESISTENCIA.edges.length;
  return (
    <div className="flex h-full items-center gap-5 px-4">
      <div className="grid grid-cols-12 gap-[2px]">
        {Array.from({ length: 144 }, (_, k) => (
          <motion.div key={k} className="size-2.5 rounded-[2px] md:size-3" initial={false}
            animate={{ backgroundColor: EDGE.has(k) && k / 144 <= fill ? C.blue : k / 144 <= fill ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.02)" }} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-3">
        {[{ v: V * V, c: "rgba(255,255,255,0.3)" }, { v: V + E, c: C.blue }].map((b, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="h-5 flex-1 overflow-hidden rounded bg-white/[0.03]">
              <motion.div className="h-full rounded" style={{ background: b.c }} initial={false} animate={{ width: t >= 9 ? `${(b.v / 144) * 100}%` : "0%" }} transition={{ duration: 0.8, delay: i * 0.2 }} />
            </div>
            <span className="w-7 font-mono text-[11px] tabular-nums text-white/60">{t >= 9 ? b.v : ""}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 04 · Markov sin sucesores */
export function Q4() {
  const { t } = useBeats([3, 4, 5, 6, 7, 9], 400);
  const letters = "bris".split("");
  const n = Math.min(t + 1, 4);
  const stuck = t >= 4;
  const k = t >= 5 ? (t >= 6 ? 1 : 2) : 3;
  const end = t >= 7;
  const reset = t >= 9;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 px-3">
      <div className="flex items-center gap-1.5">
        {letters.slice(0, reset ? 0 : n).map((ch, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="flex size-9 items-center justify-center rounded-md border font-mono text-sm text-white"
            style={{ borderColor: stuck && !end && i >= 4 - k ? C.pink : "rgba(255,255,255,0.12)", background: stuck && !end && i >= 4 - k ? C.pink + "20" : "transparent" }}>
            {ch}
          </motion.div>
        ))}
        {end && !reset && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex size-9 items-center justify-center rounded-md border border-green-500/70 bg-green-500/15 font-mono text-sm text-green-300">$</motion.div>}
        {reset && <motion.div initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}><Undo2 className="size-6 text-blue-400" /></motion.div>}
      </div>
      <div className="flex h-10 items-center gap-1">
        {stuck && !end ? (
          <motion.div key={k} initial={{ opacity: 0 }} animate={{ opacity: 1, x: k === 3 ? [0, -3, 3, 0] : 0 }}
            className="flex h-9 w-28 items-center justify-center gap-1 rounded-md border border-dashed font-mono text-[11px]"
            style={{ borderColor: k === 3 ? C.red : C.amber, color: k === 3 ? C.red : C.amber }}>
            k={k} {k === 3 ? "∅" : "→"}
          </motion.div>
        ) : (
          <div className="h-9" />
        )}
      </div>
    </div>
  );
}

/* 05 · Tokenizar con trie: O(n) */
export function Q5() {
  const { t } = useBeats([20], 110);
  const n = Math.min(t, 20);
  const W = 300, H = 140;
  const pts = (f: (x: number) => number) => Array.from({ length: 21 }, (_, i) => `${i ? "L" : "M"}${20 + (i / 20) * W} ${H - f(i)}`).join(" ");
  return (
    <svg viewBox="0 0 340 170" className={box}>
      <line x1={20} y1={H} x2={330} y2={H} stroke={C.line} />
      <line x1={20} y1={10} x2={20} y2={H} stroke={C.line} />
      <motion.path d={pts((i) => i * 6.2)} fill="none" stroke={C.amber} strokeOpacity={0.4} strokeDasharray="4 4" strokeWidth={1.5} initial={{ pathLength: 0 }} animate={{ pathLength: n / 20 }} />
      <motion.path d={pts((i) => i * 1.5 * 4)} fill="none" stroke="transparent" />
      <motion.path d={pts((i) => i * 4)} fill="none" stroke={C.cyan} strokeWidth={2.5} initial={{ pathLength: 0 }} animate={{ pathLength: n / 20 }} style={{ filter: `drop-shadow(0 0 4px ${C.cyan})` }} />
      <motion.circle r={4} fill={C.cyan} initial={{ cx: 20, cy: H }} animate={{ cx: 20 + (n / 20) * W, cy: H - n * 4 }} transition={{ duration: 0.15 }} />
      {Array.from({ length: 20 }, (_, i) => (
        <rect key={i} x={22 + i * 15.2} y={H + 10} width={12} height={12} rx={2} fill={i < n ? C.cyan + "55" : "rgba(255,255,255,0.05)"} />
      ))}
      <text x={326} y={H - 86} textAnchor="end" fontSize={10} className="fill-cyan-300 font-mono">n</text>
      <text x={326} y={H - 124} textAnchor="end" fontSize={10} className="fill-amber-300/60 font-mono">n·L</text>
    </svg>
  );
}

/* 06 · Archivo inexistente / línea rota */
export function Q6() {
  const { t } = useBeats([6, 9], 380);
  const missing = t >= 9;
  const row = Math.min(t, 6);
  return (
    <div className="flex h-full items-center justify-center gap-6 px-4">
      <div className="relative flex h-32 w-28 flex-col gap-1.5 rounded-lg border p-3" style={{ borderColor: missing ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.12)", borderStyle: missing ? "dashed" : "solid" }}>
        {missing ? (
          <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} className="flex h-full items-center justify-center"><FileX className="size-8 text-white/30" /></motion.div>
        ) : (
          [0, 1, 2, 3, 4, 5].map((r) => {
            const broken = r === 3;
            return (
              <motion.div key={r} className="h-2 rounded-full" initial={false}
                animate={{ width: `${[80, 60, 90, 70, 55, 85][r]}%`, backgroundColor: broken && row >= 3 ? C.red : r < row ? C.green : r === row ? C.blue : "rgba(255,255,255,0.15)", x: broken && row > 3 ? 70 : 0, opacity: broken && row > 4 ? 0 : 1 }} />
            );
          })
        )}
        {!missing && row === 3 && <TriangleAlert className="absolute -right-3 top-[52px] size-5 text-red-500" />}
      </div>
      <motion.svg width="40" height="12" animate={{ opacity: 1 }}><path d="M0 6h36m-5-5l5 5-5 5" stroke="rgba(255,255,255,0.3)" fill="none" /></motion.svg>
      <motion.div animate={{ borderColor: missing ? C.green : C.blue, backgroundColor: missing ? "rgba(34,197,94,0.1)" : "rgba(59,130,246,0.08)" }}
        className="flex size-16 items-center justify-center rounded-xl border">
        {missing ? <Layers className="size-6 text-green-400" /> : <FileText className="size-6 text-blue-400" />}
      </motion.div>
    </div>
  );
}

/* 07 · Persistencia vs reglas: cambios aislados */
function Box({ on, icon: I, c, t }: { on: boolean; icon: typeof FileText; c: string; t: number }) {
  return (
    <div className="relative flex size-24 items-center justify-center rounded-2xl border border-white/10 bg-[#0d0d0d]">
      {on && [0, 1, 2].map((k) => (
        <motion.div key={k + "-" + t} className="absolute inset-0 rounded-2xl border" style={{ borderColor: c }} initial={{ opacity: 0.8, scale: 1 }} animate={{ opacity: 0, scale: 1.25 }} transition={{ duration: 1.1, delay: k * 0.25 }} />
      ))}
      <motion.div animate={{ rotate: on ? [0, -8, 8, 0] : 0 }} transition={{ duration: 0.5 }}><I className="size-8" style={{ color: on ? c : "rgba(255,255,255,0.5)" }} strokeWidth={1.5} /></motion.div>
      {!on && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-green-500"><Check className="size-3.5 text-black" /></motion.div>}
    </div>
  );
}

export function Q7() {
  const { t } = useBeats([0, 4], 200);
  const left = t < 4;
  return (
    <div className="flex h-full items-center justify-center gap-6">
      <Box on={left} icon={FileText} c={C.amber} t={t} />
      <div className="flex flex-col gap-1">
        {[0, 1, 2].map((k) => <span key={k} className="h-px w-10 bg-white/20" />)}
      </div>
      <Box on={!left} icon={Gamepad2} c={C.blue} t={t} />
    </div>
  );
}
