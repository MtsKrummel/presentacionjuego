"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { useCaption } from "@/components/stage/Shell";
import { C, RESISTENCIA as M } from "@/lib/data";
import { dijkstra } from "@/lib/graph";
import { Frame, useStep } from "@/components/stage/stage";
import { GraphView, ini, spring } from "@/components/stage/primitives";

const SRC = "Terminal de Ómnibus";
const DST = "Domo del Centenario";

export function Pila() {
  const { path } = useMemo(() => dijkstra(M, SRC, DST), []);
  const k = path.length;
  const step = useStep(2 * k + 1);
  const pushing = step < k;
  const pushed = Math.min(step, k); // destino → origen
  const popped = Math.max(0, Math.min(step - k, k));
  const stack = path.slice().reverse().slice(0, pushed).slice(0, pushed - popped);
  const out = path.slice(0, popped);
  const rev = path.slice().reverse();
  const cap =
    step === 0
      ? "Dijkstra ya calculó la ruta: cada barrio recuerda desde cuál se llegó a él (su predecesor). Empezamos por el destino, el Domo."
      : step < k
        ? `apilar(${rev[step - 1]}). Se llegó a él desde ${rev[step]}: seguimos hacia atrás.`
        : step === k
          ? `apilar(${rev[k - 1]}): es el origen. La pila tiene la ruta al revés: el origen quedó arriba.`
          : popped < k
            ? `desapilar() → ${out[popped - 1]}. Sale el de arriba: es la parada n° ${popped} del viaje.`
            : "Ruta en orden de viaje: Terminal → Plaza 25 de Mayo → Casa de Gobierno → Domo = 9 + 3 + 7 = 19 litros.";
  useCaption(cap, popped >= k ? "fin" : step);

  return (
    <div className="grid w-full max-w-6xl items-stretch gap-5 lg:grid-cols-[1.5fr_1fr]">
      <Frame className="p-4 md:p-6">
        <GraphView
          map={M}
          weights
          className="w-full"
          node={(id) => {
            const iPush = path.slice().reverse().indexOf(id);
            if (out.includes(id)) return { color: C.blue };
            if (iPush >= 0 && iPush < pushed) return { color: C.amber, ring: iPush === pushed - 1 && pushing };
            return {};
          }}
          edge={(a, b) => {
            const i = out.indexOf(a);
            return i >= 0 && out[i + 1] === b ? C.blue : undefined;
          }}
        />
      </Frame>
      <Frame className="flex items-end justify-center gap-10 p-8">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-6 items-center gap-2 text-white/40">
            <motion.div animate={{ opacity: pushing ? 1 : 0.25, y: pushing ? [0, 3, 0] : 0 }} transition={{ repeat: Infinity, duration: 1 }}>
              <ArrowDownToLine className="size-4 text-amber-400" />
            </motion.div>
            <motion.div animate={{ opacity: !pushing ? 1 : 0.25, y: !pushing ? [0, -3, 0] : 0 }} transition={{ repeat: Infinity, duration: 1 }}>
              <ArrowUpFromLine className="size-4 text-blue-400" />
            </motion.div>
          </div>
          <div className="relative flex h-[340px] w-24 flex-col-reverse items-center gap-2 rounded-b-2xl border-x border-b border-white/15 p-3">
            <AnimatePresence>
              {stack.map((id, i) => (
                <motion.div key={id} layout initial={{ opacity: 0, y: -60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -60, scale: 0.8 }} transition={spring}
                  className="flex h-11 w-full items-center justify-center rounded-lg border font-mono text-sm text-white"
                  style={{ borderColor: i === stack.length - 1 ? C.amber : "rgba(245,158,11,0.35)", background: "rgba(245,158,11,0.1)" }}>
                  {ini(id)}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
        <div className="flex h-[340px] flex-col justify-end gap-2 pb-3">
          <AnimatePresence>
            {out.map((id) => (
              <motion.div key={id} layout initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={spring}
                className="flex h-11 w-20 items-center justify-center rounded-lg border border-blue-500/50 bg-blue-500/10 font-mono text-sm text-white">
                {ini(id)}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </Frame>
    </div>
  );
}
