"use client";

import { useCallback, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { motion } from "motion/react";
import { Eye, Maximize2, MessageCircleQuestion } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ActiveProvider, StepScope, useActive } from "@/components/stage/stage";
import { cn } from "@/lib/utils";
import { EXTRA_QA, PROFE_QA, type QA } from "@/content/defense";
import { Q1, Q2, Q3, Q4, Q5, Q6, Q7 } from "./charts1";
import { E1, E10, E2, E3, E4, E5, E6, E7, E8, E9 } from "./charts2";

type Item = QA & { n: string; C: ComponentType };
export const PROFE: Item[] = [Q1, Q2, Q3, Q4, Q5, Q6, Q7].map((C, i) => ({ n: String(i + 1).padStart(2, "0"), C, ...PROFE_QA[i] }));
export const EXTRA: Item[] = [E1, E2, E3, E4, E5, E6, E7, E8, E9, E10].map((C, i) => ({ n: "+" + String(i + 1).padStart(2, "0"), C, ...EXTRA_QA[i] }));

// Tarjetas: muestran el estado final del gráfico (sin animar solas).
const FINAL = { step: 999, mode: "jump" as const, register: () => {} };

/** Gráfico ampliado: tiene sus propios pasos (clic derecho avanza, izquierdo retrocede). */
function Expanded({ C }: { C: ComponentType }) {
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(1);
  const register = useCallback((n: number) => setCount(n), []);
  const scope = useMemo(() => ({ step, mode: "step" as const, register }), [step, register]);
  return (
    <div className="flex h-full flex-col"
      onContextMenu={(e) => { e.preventDefault(); setStep((s) => Math.min(s + 1, count - 1)); }}
      onClick={(e) => { if (e.button === 0) setStep((s) => Math.max(s - 1, 0)); }}>
      <div className="min-h-0 flex-1">
        <StepScope value={scope}>
          <ActiveProvider value>{<C />}</ActiveProvider>
        </StepScope>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] px-3 py-2 font-mono text-[11px] text-white/45">
        <span>clic izq. ◀ · clic der. ▶</span>
        <div className="flex items-center gap-1">
          {Array.from({ length: count }, (_, i) => (
            <motion.span key={i} className="h-1.5 rounded-full" animate={{ width: i === step ? 14 : 6, backgroundColor: i <= step ? "#3b82f6" : "rgba(255,255,255,0.18)" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function DefenseGrid({
  items,
  className,
  itemClass,
  kicker,
  title,
  intro,
}: {
  items: Item[];
  className?: string;
  itemClass?: string;
  kicker: string;
  title: string;
  intro: ReactNode;
}) {
  const active = useActive();
  const [open, setOpen] = useState<number | null>(null);
  const it = open !== null ? items[open] : null;
  return (
    <div className={cn("flex w-full flex-col gap-5", className)}>
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-blue-400">{kicker}</span>
        <h2 className="text-2xl font-semibold tracking-tight text-white xl:text-[28px]">{title}</h2>
        <p className="max-w-3xl text-[14px] text-white/60">{intro}</p>
      </div>
      <div className="flex w-full flex-wrap justify-center gap-3">
        {items.map((q, i) => (
          <motion.div key={q.n} data-no-nav className={cn("w-full", itemClass)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: active ? 1 : 0, y: active ? 0 : 16 }}
            transition={{ duration: 0.6, delay: active ? i * 0.05 : 0, ease: [0.22, 1, 0.36, 1] }}>
            <SpotlightCard spotlightColor="rgba(59,130,246,0.6)" intensity={0.12} className="group flex h-full cursor-pointer flex-col !rounded-xl !p-0" onClick={() => setOpen(i)}>
              <div className="flex items-start gap-2 px-4 pt-3">
                <span className="mt-[2px] font-mono text-[11px] tracking-widest text-blue-400">{q.n}</span>
                <p className="line-clamp-2 flex-1 text-[13px] leading-snug text-white/85">{q.q}</p>
                <Maximize2 className="mt-[2px] size-3.5 shrink-0 text-white/20 transition-colors group-hover:text-white/70" />
              </div>
              <div className="h-[clamp(110px,17svh,180px)] w-full px-2 pb-2">
                <StepScope value={FINAL}>
                  <q.C />
                </StepScope>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92svh] overflow-y-auto border border-white/10 bg-[#0a0a0a] p-6 sm:max-w-5xl">
          <DialogTitle className="flex items-start gap-3 pr-8 text-lg font-semibold leading-snug text-white">
            <span className="mt-1 font-mono text-xs tracking-widest text-blue-400">{it?.n}</span>
            {it?.q}
          </DialogTitle>
          <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
            <div className="h-[46svh] w-full rounded-lg border border-white/[0.06] bg-black/40">
              {it && <Expanded key={it.n} C={it.C} />}
            </div>
            <div className="flex flex-col gap-4 text-[14.5px] leading-relaxed">
              <div>
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-green-400/90">
                  <MessageCircleQuestion className="size-3.5" /> Respuesta
                </div>
                <p className="text-pretty text-white/90">{it?.a}</p>
              </div>
              <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/45">
                  <Eye className="size-3.5" /> Qué muestra el gráfico
                </div>
                <p className="text-pretty text-white/65">{it?.look}</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
