"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useCaption } from "@/components/stage/Shell";
import { C, RESISTENCIA as M } from "@/lib/data";
import { bfs } from "@/lib/graph";
import { Frame, useBeats } from "@/components/stage/stage";
import { GraphView, ini, spring } from "@/components/stage/primitives";

const SRC = "Plaza 25 de Mayo";
export const LAYER = [C.blue, C.cyan, C.violet, C.pink, C.amber];

export function Cola() {
  const { order, prev } = useMemo(() => bfs(M, SRC), []);
  const { t: step, beat } = useBeats([0, 1, 5, order.length], 750);
  const i = Math.min(step, order.length) - 1; // -1 = solo la fuente en cola
  const cur = i >= 0 ? order[i] : null;
  const queue = cur ? cur.queue : [SRC];
  const level = cur ? cur.level : { [SRC]: 0 };
  const visited = new Set(order.slice(0, i + 1).map((o) => o.visit));
  const before = i > 0 ? order[i - 1].queue : [SRC];
  const nuevos = cur ? cur.queue.filter((q) => !before.includes(q)) : [];
  void nuevos;
  const cap = [
    "Empieza el BFS: la Plaza 25 de Mayo entra a la cola. Es la capa 0 (a 0 calles de sí misma).",
    "desencolar() → Plaza 25 de Mayo. Se encolan sus 4 vecinos: Catedral, Casa de Gobierno, Fogón y Hospital (capa 1, celeste).",
    "Se desencolan uno por uno los 4 de la capa 1 (sale siempre el de la izquierda). Cada uno encola a sus vecinos que todavía no se vieron: son la capa 2 (violeta).",
    "Se desencolan los 7 de la capa 2: ya no aparecen vecinos nuevos y la cola queda vacía. BFS terminó: cada lugar quedó con su cantidad mínima de calles desde la Plaza.",
  ][beat];
  useCaption(cap, beat);

  return (
    <div className="flex w-full max-w-5xl flex-col gap-5">
      <Frame className="p-4 md:p-6">
        <GraphView
          map={M}
          className="mx-auto max-h-[56svh] w-full"
          node={(id) => {
            const l = level[id];
            if (l === undefined) return {};
            return { color: LAYER[l % LAYER.length], ring: cur?.visit === id, dim: !visited.has(id) && !queue.includes(id), badge: l };
          }}
          edge={(a, b) => (visited.has(a) && prev[b] === a && level[b] !== undefined ? LAYER[(level[b] ?? 0) % LAYER.length] + "aa" : visited.has(b) && prev[a] === b ? LAYER[(level[a] ?? 0) % LAYER.length] + "aa" : undefined)}
        />
      </Frame>
      <Frame className="flex items-center gap-4 overflow-hidden px-5 py-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 font-mono text-xs text-white/40">
          <AnimatePresence mode="popLayout">
            {cur && (
              <motion.span key={cur.visit} initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} transition={spring}
                className="text-white" style={{ color: LAYER[(level[cur.visit] ?? 0) % LAYER.length] }}>
                {ini(cur.visit)}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <svg width="28" height="12" className="shrink-0 text-white/30"><path d="M28 6H2m5-5L2 6l5 5" stroke="currentColor" fill="none" /></svg>
        <div className="flex min-h-12 flex-1 items-center gap-2 rounded-lg border border-dashed border-white/10 px-2">
          <AnimatePresence mode="popLayout">
            {queue.map((id) => (
              <motion.div key={id} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40, scale: 0.7 }} transition={spring}
                className="flex h-9 w-11 items-center justify-center rounded-lg border font-mono text-xs text-white"
                style={{ borderColor: LAYER[(level[id] ?? 0) % LAYER.length] + "88", background: LAYER[(level[id] ?? 0) % LAYER.length] + "1c" }}>
                {ini(id)}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Frame>
    </div>
  );
}
