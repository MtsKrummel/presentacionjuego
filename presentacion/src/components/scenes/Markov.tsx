"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { C, MARKOV_K } from "@/lib/data";
import { Frame, useBeats } from "@/components/stage/stage";
import { useCaption } from "@/components/stage/Shell";
import { Slider } from "@/components/ui/slider";
import { layoutBinary, TreeView } from "@/components/stage/primitives";
import { bstFrom } from "@/lib/bst";

const ABC = "aeioulnrsmtdc";
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
/** Bolsa de sucesores (con repetición) para cada letra del nombre. */
function bags(name: string, seed: number) {
  const r = rng(seed);
  return (name + "$").split("").map((ch) => {
    const n = 5 + Math.floor(r() * 4);
    const bag = Array.from({ length: n }, () => ABC[Math.floor(r() * ABC.length)]);
    const reps = 1 + Math.floor(r() * 3);
    for (let i = 0; i < reps; i++) bag.splice(Math.floor(r() * bag.length), 0, ch.toLowerCase());
    return { bag, pick: bag.indexOf(ch.toLowerCase()) };
  });
}
const MINI = layoutBinary(bstFrom([40, 20, 60, 10, 30, 50, 70, 25, 55]), { dx: 34, dy: 40, x0: 20, y0: 20 });
const MINI_PATHS = [[40, 20, 30, 25], [40, 60, 50, 55], [40, 20, 10], [40, 60, 70], [40, 20, 30], [40, 60, 50]];

function Gen({ k }: { k: number }) {
  const cfg = MARKOV_K[k - 1];
  const B = useMemo(() => bags(cfg.sample, k * 7), [cfg.sample, k]);
  const len = cfg.sample.length + 1;
  const { t: step } = useBeats([0, 3, 4, len], 500);
  const shown = Math.min(step, cfg.sample.length);
  const cur = Math.min(step, len - 1);
  const done = step >= len;
  useCaption(
    done
      ? `Salió «$» (fin de nombre): nació «${cfg.sample}». ` +
          ["Con k = 1 solo mira una letra: salen grupos raros y nombres que no terminan.", "Con k = 2 ya arma sílabas: es el más creativo.", "Con k = 3 suena a ciudad real y copia el corpus 1 de cada 4 veces: por eso lo usa el juego.", "Con k = 4 casi siempre copia un nombre del corpus (88 %)."][k - 1]
      : `k = ${k}: se miran las últimas ${k} letras (rosa), se busca ese contexto en el ABB (mini árbol) y se sortea la próxima letra entre las fichas de abajo.`,
    (done ? "d" : "g") + k,
  );
  const path = MINI_PATHS[cur % MINI_PATHS.length];
  return (
      <Frame className="flex flex-col justify-between gap-8 p-6 md:p-8">
        <div className="flex min-h-16 flex-wrap items-center gap-1.5">
          <AnimatePresence mode="popLayout">
            {cfg.sample.slice(0, shown).split("").map((ch, i) => {
              const inCtx = !done && i >= shown - k;
              return (
                <motion.div key={k + "-" + i} layout initial={{ opacity: 0, y: 30, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: "spring", stiffness: 380, damping: 24 }}
                  className="flex h-14 w-11 items-center justify-center rounded-lg border font-mono text-2xl"
                  style={{ borderColor: inCtx ? C.pink : done ? C.green + "88" : "rgba(255,255,255,0.12)", background: inCtx ? C.pink + "1c" : done ? C.green + "12" : "#0d0d0d", color: "#fff" }}>
                  {ch}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {done && (
            <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="ml-1 flex h-14 w-11 items-center justify-center rounded-lg border border-dashed border-white/20 font-mono text-xl text-white/40">
              $
            </motion.div>
          )}
        </div>

        <div className="flex items-end gap-6">
          <div className="flex-1">
            <div className="flex min-h-10 flex-wrap gap-1">
              <AnimatePresence mode="popLayout">
                {!done && B[cur].bag.map((ch, i) => (
                  <motion.div key={cur + "-" + i + k} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0, scale: i === B[cur].pick ? 1.12 : 1 }} exit={{ opacity: 0 }}
                    transition={{ delay: i * 0.025 }}
                    className="flex size-8 items-center justify-center rounded-md border font-mono text-sm"
                    style={{ borderColor: i === B[cur].pick ? C.pink : "rgba(255,255,255,0.08)", color: i === B[cur].pick ? "#fff" : "rgba(255,255,255,0.45)", background: i === B[cur].pick ? C.pink + "26" : "transparent", boxShadow: i === B[cur].pick ? `0 0 20px -4px ${C.pink}` : undefined }}>
                    {ch}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
          <div className="w-40 shrink-0 rounded-lg border border-white/[0.06] p-1">
            <TreeView nodes={MINI} r={8} viewBox="0 0 340 150" className="w-full"
              look={(id) => (path.includes(+id) ? { color: path[path.length - 1] === +id ? C.pink : "#4a1d3a" } : {})}
              edgeColor={(id) => (path.includes(+id) ? C.pink : undefined)} />
          </div>
        </div>
      </Frame>
  );
}

export function Markov() {
  const [k, setK] = useState(3);
  const maxC = 1032;

  return (
    <div className="grid w-full max-w-6xl items-stretch gap-5 lg:grid-cols-[1.5fr_1fr]">
      <Gen key={k} k={k} />
      <Frame className="flex flex-col gap-6 p-6 md:p-8">
        <div className="flex flex-1 items-end gap-4">
          {MARKOV_K.map((m) => {
            const sel = m.k === k;
            const opt = Math.ceil(Math.log2(m.contexts + 1));
            return (
              <div key={m.k} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <div className="relative flex h-56 w-full items-end justify-center gap-1.5">
                  <motion.div initial={{ height: 0 }} whileInView={{ height: `${(m.contexts / maxC) * 100}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                    className="w-1/2 rounded-t-md" style={{ background: sel ? `linear-gradient(to top, ${C.pink}55, ${C.pink})` : "rgba(255,255,255,0.12)" }} />
                  <motion.div initial={{ height: 0 }} whileInView={{ height: `${(m.height / 45) * 100}%` }} transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="relative w-1/4 rounded-t-md" style={{ background: sel ? C.violet : "rgba(255,255,255,0.07)" }}>
                    <div className="absolute inset-x-[-3px] h-px bg-green-400 shadow-[0_0_8px_#22c55e]" style={{ bottom: `${(opt / m.height) * 100}%` }} />
                  </motion.div>
                </div>
                <div className="flex w-full justify-between font-mono text-[10px] tabular-nums text-white/40">
                  <span style={{ color: sel ? C.pink : undefined }}>{m.contexts}</span>
                  <span style={{ color: sel ? C.violet : undefined }}>{m.height}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div data-no-nav className="flex items-center gap-4">
          <span className="font-mono text-xs text-white/40">k</span>
          <Slider min={1} max={4} step={1} value={[k]} onValueChange={(v) => setK(Array.isArray(v) ? v[0] : (v as number))} className="flex-1" />
          <span className="w-4 font-mono text-sm text-white tabular-nums">{k}</span>
        </div>
      </Frame>
    </div>
  );
}
