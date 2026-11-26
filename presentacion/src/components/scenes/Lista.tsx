"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useCaption } from "@/components/stage/Shell";
import { C, MICROCENTRO as M } from "@/lib/data";
import { adj } from "@/lib/graph";
import { Frame, useBeats } from "@/components/stage/stage";
import { ini, spring } from "@/components/stage/primitives";

const FRAMES = [0, 1, 2, 3, 4, 5];

function Pointer({ color, up }: { color: string; up?: boolean }) {
  return (
    <motion.div layout transition={spring} className={`absolute left-1/2 -translate-x-1/2 ${up ? "-top-7" : "-bottom-7"}`}>
      <svg width="14" height="12" viewBox="0 0 14 12" className={up ? "rotate-180" : ""}>
        <path d="M7 0L14 12H0z" fill={color} />
      </svg>
    </motion.div>
  );
}

export function Lista() {
  // ticks: 0 = un nodo · 1–5 agregar · 6–11 iterador · 12–17 vecinos de la Plaza
  const { t: step, beat } = useBeats([0, 5, 11, 17], 550);
  const built = Math.min(step + 1, 6);
  const cursor = step >= 6 && step < 12 ? step - 6 : -1;
  const preview = cursor >= 0 ? cursor : built - 1;
  const A = adj(M);
  useCaption(
    [
      "La lista arranca con un solo nodo (el cuadro 0 del auto): la flecha verde (primero) y la naranja (último) apuntan al mismo nodo.",
      "agregar(cuadro): cada cuadro nuevo se engancha después del último y la flecha naranja pasa a él. No hace falta recorrer la lista: O(1).",
      "El iterador (recuadro azul) salta de un nodo al siguiente siguiendo las flechas. Cada cuadro que lee se dibuja arriba: así se anima el auto.",
      "Lista de adyacencia: la fila P2 (Plaza 25 de Mayo) es la lista de sus 5 vecinos con los litros de cada calle. BFS, DFS y Dijkstra recorren estas listas.",
    ][beat],
    beat,
  );
  const row = step >= 12 ? 0 : -1; // fila de la Plaza 25 de Mayo
  const col = step - 12;

  return (
    <div className="grid w-full max-w-6xl gap-5 lg:grid-cols-[1.1fr_1fr]">
      <Frame className="flex flex-col items-center justify-center gap-10 p-8">
        <div className="flex h-36 w-56 items-center justify-center rounded-xl border border-white/[0.06] bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.12),transparent_70%)]">
          <img src={`/sprites/falcon_verde_derecha_0${preview}.png`} alt="" className="w-40 [image-rendering:pixelated]" />
        </div>
        <div className="flex items-center gap-1.5 py-8">
          <AnimatePresence>
            {FRAMES.slice(0, built).map((f, i) => (
              <motion.div key={f} layout initial={{ opacity: 0, x: 24, scale: 0.8 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={spring} className="flex items-center gap-1.5">
                <div className="relative">
                  <motion.div animate={{ borderColor: cursor === i ? C.blue : "rgba(255,255,255,0.12)", backgroundColor: cursor === i ? "rgba(59,130,246,0.12)" : "#0d0d0d" }}
                    className="flex h-12 w-14 items-center justify-center rounded-lg border md:w-16">
                    <img src={`/sprites/falcon_verde_derecha_0${f}.png`} alt="" className="w-10 [image-rendering:pixelated]" />
                  </motion.div>
                  {i === 0 && <Pointer color={C.green} up />}
                  {i === built - 1 && <Pointer color={C.amber} up={false} />}
                  <motion.div initial={false} animate={{ opacity: cursor === i ? 1 : 0, scale: cursor === i ? 1 : 0.9 }} transition={{ duration: 0.2 }}
                    className="pointer-events-none absolute -inset-1.5 rounded-xl border border-blue-500/60 shadow-[0_0_24px_-4px_rgba(59,130,246,0.8)]" />
                </div>
                {i < built - 1 && <ArrowRight className="size-3.5 text-white/30" />}
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="ml-1 font-mono text-xs text-white/25">∅</div>
        </div>
      </Frame>

      <Frame className="flex flex-col justify-center gap-3 p-6 md:p-8">
        {M.vertices.map((v, r) => {
          const ns = A.get(v.id)!;
          return (
            <motion.div key={v.id} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: r * 0.08 }} className="flex items-center gap-2">
              <div className={`flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border font-mono text-xs transition-colors duration-300 ${row === r ? "border-violet-500 bg-violet-500/15 text-white" : "border-white/15 bg-white/[0.03] text-white/60"}`}>
                {ini(v.id)}
              </div>
              <div className="h-px w-3 bg-white/20" />
              {ns.map((e, c) => {
                const on = row === r && c <= col;
                return (
                  <div key={e.to} className="flex items-center gap-1.5">
                    <motion.div animate={{ borderColor: on ? C.blue : "rgba(255,255,255,0.1)", backgroundColor: on ? "rgba(59,130,246,0.14)" : "rgba(255,255,255,0.02)" }}
                      className="flex h-9 items-center gap-1.5 rounded-lg border px-2 font-mono text-[11px]">
                      <span className="text-white/80">{ini(e.to)}</span>
                      <span className="text-white/30">{e.w}</span>
                    </motion.div>
                    {c < ns.length - 1 && <ArrowRight className="size-3 text-white/20" />}
                  </div>
                );
              })}
            </motion.div>
          );
        })}
      </Frame>
    </div>
  );
}
