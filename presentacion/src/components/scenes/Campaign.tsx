"use client";

import { motion } from "motion/react";
import { useCaption } from "@/components/stage/Shell";
import { CAMPANIA_PREORDEN, C } from "@/lib/data";
import { Frame, useBeats } from "@/components/stage/stage";
import { layoutBinary, type BNode } from "@/components/stage/primitives";

type Et = { name: string; secs: number; mult: number; fog: number };
type Tok = { kind: "node"; id: string } | { kind: "null"; parent: string; side: -1 | 1 };

// ArbolBinario.desdePreOrden(): cada llamada consume una línea; '#' → null (caso base).
function build() {
  let i = 0;
  let n = 0;
  const go = (): BNode<Et> | null => {
    const line = CAMPANIA_PREORDEN[i++];
    if (line === "#") return null;
    const [name, s, m, f] = line.split(";");
    const node: BNode<Et> = { id: "n" + n++, data: { name, secs: +s, mult: +m, fog: +f } };
    node.l = go();
    node.r = go();
    return node;
  };
  return go()!;
}
const ROOT = build();
const NODES = layoutBinary(ROOT, { dx: 58, dy: 100, x0: 40, y0: 36 });
const POS = new Map(NODES.map((n) => [n.id, n]));
const TOKENS: Tok[] = [];
(function pre(n: BNode<Et> | null | undefined, parent?: string, side?: -1 | 1) {
  if (!n) {
    TOKENS.push({ kind: "null", parent: parent!, side: side! });
    return;
  }
  TOKENS.push({ kind: "node", id: n.id });
  pre(n.l, n.id, -1);
  pre(n.r, n.id, 1);
})(ROOT);
const ETAPA = new Map(NODES.map((n) => [n.id, n.data]));

// Partida: acertar → derecho, fallar → izquierdo.
const MOVES: (1 | -1)[] = [1, -1, 1];
const PLAY: string[] = [ROOT.id];
{
  let c: BNode<Et> = ROOT;
  for (const m of MOVES) {
    c = (m === 1 ? c.r : c.l)!;
    PLAY.push(c.id);
  }
}
const T_PLAY = PLAY.length, T_SER = T_PLAY + TOKENS.length, T_HOLD = T_SER + 1, T_REB = T_HOLD + TOKENS.length;
const MULT = ["", C.blue, C.violet, C.pink, C.amber];

export function Campaign() {
  const { t } = useBeats([0, 1, 2, 3, T_SER, T_REB], 150);
  const playIdx = t < T_PLAY ? t : PLAY.length - 1;
  const inPlay = t < T_PLAY;
  const serIdx = t >= T_PLAY && t < T_SER ? t - T_PLAY : t >= T_SER ? TOKENS.length : -1;
  const rebuilding = t >= T_HOLD;
  const rebIdx = rebuilding ? Math.min(t - T_HOLD, TOKENS.length) : -1;
  const linesShown = rebuilding ? TOKENS.length : Math.max(0, serIdx);
  const cursor = rebuilding ? rebIdx : serIdx;

  const visibleNode = (id: string) => {
    if (!rebuilding) return true;
    const k = TOKENS.findIndex((x) => x.kind === "node" && x.id === id);
    return k < rebIdx;
  };
  const etapa = ETAPA.get(PLAY[playIdx])!;
  const move = MOVES[playIdx - 1];
  const cap = inPlay
    ? playIdx === 0
      ? `Ronda 1: se juega la raíz, «${etapa.name}» (×${etapa.mult}, ${etapa.secs} s).`
      : `Ronda ${playIdx + 1}: ${move === 1 ? "acertó → baja al hijo DERECHO" : "falló → baja al hijo IZQUIERDO"}: «${etapa.name}» (×${etapa.mult}, ${etapa.secs} s, niebla ${etapa.fog} %).` +
        (playIdx === PLAY.length - 1 ? " Es una hoja: la partida termina." : "")
    : !rebuilding && serIdx < TOKENS.length
      ? "Guardar en PRE-ORDEN: primero la etapa, después todo su subárbol izquierdo y después el derecho. Cada hijo vacío se escribe como «#»."
      : !rebuilding
        ? "campania.txt quedó con 31 líneas: 15 etapas + 16 «#». Sin los «#» no se podría saber la forma del árbol."
        : rebIdx < TOKENS.length
          ? "Cargar: cada línea leída crea un nodo y después arma sus dos hijos (recursión). Si lee «#», devuelve null: es el caso base."
          : "Árbol reconstruido con exactamente la misma forma que antes de guardarlo.";
  useCaption(cap, inPlay ? "p" + playIdx : !rebuilding ? (serIdx < TOKENS.length ? "s" : "h") : rebIdx < TOKENS.length ? "r" : "e");
  const tokIdxOfNode = (id: string) => TOKENS.findIndex((x) => x.kind === "node" && x.id === id);

  return (
    <div className="grid w-full max-w-6xl items-stretch gap-5 lg:grid-cols-[2.6fr_1fr]">
      <Frame className="flex items-center p-4 md:p-6">
        <svg viewBox="0 0 900 400" className="w-full">
          {NODES.map((n) => {
            if (!n.parent) return null;
            const p = POS.get(n.parent)!;
            const onPlay = PLAY.indexOf(n.id) > 0 && PLAY.indexOf(n.id) <= playIdx;
            const right = p.x < n.x;
            return (
              <g key={"e" + n.id}>
                <motion.line x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke={C.line} strokeWidth={1.5} animate={{ opacity: visibleNode(n.id) ? 1 : 0 }} />
                <motion.line x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke={right ? C.green : C.red} strokeWidth={3} strokeLinecap="round" initial={false}
                  animate={{ pathLength: onPlay ? 1 : 0, opacity: onPlay && (inPlay || t < T_HOLD) ? 1 : 0 }} transition={{ duration: 0.5 }} />
              </g>
            );
          })}
          {TOKENS.map((tk, k) => {
            if (tk.kind !== "null") return null;
            const p = POS.get(tk.parent)!;
            const x = p.x + tk.side * 16;
            const y = p.y + 48;
            const show = rebuilding ? k < rebIdx : k < serIdx;
            return (
              <motion.g key={"z" + k} initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : -8 }}>
                <line x1={p.x} y1={p.y + 16} x2={x} y2={y - 7} stroke={C.line} strokeDasharray="2 3" />
                <rect x={x - 7} y={y - 7} width={14} height={14} rx={3} fill="none" stroke={k === cursor - 1 ? C.amber : "rgba(255,255,255,0.25)"} strokeDasharray="2 2" />
              </motion.g>
            );
          })}
          {NODES.map((n) => {
            const e = ETAPA.get(n.id)!;
            const k = tokIdxOfNode(n.id);
            const isCur = (inPlay && PLAY[playIdx] === n.id) || (!inPlay && k === cursor - 1);
            const onPath = PLAY.slice(0, playIdx + 1).includes(n.id) && t < T_HOLD;
            const ser = !inPlay && !rebuilding && k < serIdx;
            const vis = visibleNode(n.id);
            const col = MULT[e.mult];
            return (
              <motion.g key={n.id} initial={false} animate={{ opacity: vis ? 1 : 0, scale: vis ? (isCur ? 1.15 : 1) : 0.4 }}
                style={{ x: n.x, y: n.y }} transition={{ type: "spring", stiffness: 320, damping: 22 }}>
                <circle r={22} fill="none" stroke={col} strokeOpacity={0.25} strokeDasharray={`${(e.fog / 50) * 138} 200`} transform="rotate(-90)" strokeWidth={2} />
                <motion.circle r={16} initial={false}
                  animate={{ fill: isCur ? C.amber : onPath ? col : ser ? col + "55" : rebuilding ? col + "33" : "#111", stroke: isCur ? C.amber : col }}
                  strokeWidth={1.5} />
                <text y={4.5} textAnchor="middle" fontSize={12} className="fill-white font-mono">×{e.mult}</text>
              </motion.g>
            );
          })}
        </svg>
      </Frame>
      <Frame className="flex flex-col justify-center gap-[3px] p-5">
        {TOKENS.map((tk, k) => {
          const shown = k < linesShown;
          const cur = k === cursor - 1;
          const e = tk.kind === "node" ? ETAPA.get(tk.id)! : null;
          return (
            <motion.div key={k} initial={false} animate={{ opacity: shown ? (rebuilding && k >= rebIdx ? 0.35 : 1) : 0, x: shown ? 0 : 12 }}
              className={`flex h-[9px] items-center gap-1 rounded-sm ${cur ? "ring-1 ring-amber-400/80 ring-offset-2 ring-offset-black" : ""}`}>
              {e ? (
                <>
                  <span className="h-full rounded-sm bg-white/40" style={{ width: e.name.length * 4 }} />
                  <span className="h-full rounded-sm bg-white/20" style={{ width: e.secs / 2.5 }} />
                  <span className="h-full w-3 rounded-sm" style={{ background: MULT[e.mult] }} />
                  <span className="h-full rounded-sm bg-white/10" style={{ width: Math.max(2, e.fog / 2) }} />
                </>
              ) : (
                <span className="font-mono text-[9px] leading-none text-amber-400/70">#</span>
              )}
            </motion.div>
          );
        })}
      </Frame>
    </div>
  );
}
