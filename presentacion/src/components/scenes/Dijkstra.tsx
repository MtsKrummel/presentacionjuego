"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCaption } from "@/components/stage/Shell";
import { C, RESISTENCIA as M } from "@/lib/data";
import { dijkstra } from "@/lib/graph";
import { Frame, useBeats } from "@/components/stage/stage";
import { GraphView, ini, spring } from "@/components/stage/primitives";

const SRC = "Villa Río Negro";
const DST = "UNNE";

export function Dijkstra() {
  const { steps, path } = useMemo(() => dijkstra(M, SRC, DST), []);
  // Pasos: inicio · 1.ª, 2.ª y 3.ª extracción (una por clic) · el resto · ruta final
  const ext = useMemo(() => steps.map((s, i) => (s.current && !s.relaxed ? i : -1)).filter((i) => i >= 0), [steps]);
  const groupEnd = (j: number) => (ext[j + 1] ?? steps.length) - 1;
  const ends = [0, groupEnd(0), groupEnd(1), groupEnd(2), steps.length - 1, steps.length];
  const { t: step, beat } = useBeats(ends, 450);
  const s = steps[Math.min(step, steps.length - 1)];
  const final = step >= steps.length;
  const group = (j: number) => {
    const e = steps[ext[j]];
    const rel = steps.slice(ext[j] + 1, groupEnd(j) + 1).map((x) => `${x.relaxed![1]} (${x.dist[x.relaxed![1]]} L)`);
    return `Se saca ${e.current} (${e.dist[e.current!]} L), el mínimo de la cola: esa distancia ya es definitiva. ` +
      (rel.length ? `Desde ahí se mejoran sus vecinos: ${rel.join(", ")}. Entran a la cola.` : "No mejora a ningún vecino.");
  };
  const cap = [
    "Inicio: Villa Río Negro (origen) tiene distancia 0. El resto todavía no tiene número: distancia infinita. La cola de prioridad (derecha) arranca solo con el origen.",
    group(0),
    group(1),
    group(2),
    "Se repite lo mismo con el resto: siempre sale el lugar con menos litros acumulados, y sus vecinos se mejoran si conviene. Termina al sacar el destino.",
    "Ruta mínima: Villa Río Negro → Catedral → Plaza 25 de Mayo → Fogón → UNNE = 6 + 2 + 4 + 5 = 17 litros.",
  ][beat];
  useCaption(cap, beat);

  return (
    <div className="grid w-full max-w-6xl items-stretch gap-5 lg:grid-cols-[1.6fr_1fr]">
      <Frame className="p-4 md:p-6">
        <GraphView
          map={M}
          weights
          className="w-full"
          node={(id) => {
            const d = s.dist[id];
            const onPath = final && path.includes(id);
            return {
              color: onPath ? C.blue : s.current === id ? C.amber : s.done.includes(id) ? "#1f6f43" : d < Infinity ? "#3a2f12" : undefined,
              ring: s.current === id && !final,
              badge: d < Infinity ? d : undefined,
              dim: final && !onPath,
            };
          }}
          edge={(a, b) => {
            if (final) {
              const i = path.indexOf(a);
              return i >= 0 && path[i + 1] === b ? C.blue : undefined;
            }
            return s.relaxed && s.relaxed[0] === a && s.relaxed[1] === b ? C.amber : undefined;
          }}
        />
      </Frame>
      <Frame className="flex flex-col gap-2 p-6">
        <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-white/35">
          <span className="size-1.5 rounded-full bg-amber-400" />
          min
        </div>
        <AnimatePresence mode="popLayout">
          {s.pq.slice(0, 8).map((e, i) => (
            <motion.div key={e.id + e.d} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={spring}
              className="flex h-10 items-center justify-between rounded-lg border px-3 font-mono text-sm"
              style={{ borderColor: i === 0 ? C.amber : "rgba(255,255,255,0.1)", background: i === 0 ? "rgba(245,158,11,0.1)" : "rgba(255,255,255,0.02)" }}>
              <span className="text-white/85">{ini(e.id)}</span>
              <span className="tabular-nums text-white/50">{e.d}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {final && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-auto flex items-center gap-1.5">
            {path.map((id, i) => (
              <motion.div key={id} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.12 }}
                className="flex h-8 flex-1 items-center justify-center rounded-md border border-blue-500/60 bg-blue-500/15 font-mono text-[11px] text-white">
                {ini(id)}
              </motion.div>
            ))}
          </motion.div>
        )}
      </Frame>
    </div>
  );
}
