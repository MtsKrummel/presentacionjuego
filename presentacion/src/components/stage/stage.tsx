"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useInView } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const ActiveCtx = createContext(false);
export const useActive = () => useContext(ActiveCtx);
export const ActiveProvider = ActiveCtx.Provider;

/* ───────────── Control de pasos ─────────────
 * Cada filmina tiene N pasos. Clic derecho = siguiente paso, clic izquierdo = paso anterior
 * (lo maneja Nav). Dentro de un paso puede correr una micro-animación, pero se detiene sola
 * al llegar al estado final del paso: nada avanza sin un clic.
 */
export type Mode = "step" | "jump";
type DeckApi = {
  steps: Record<string, number>;
  counts: Record<string, number>;
  modes: Record<string, Mode>;
  register: (id: string, n: number) => void;
  setStep: (id: string, n: number, mode?: Mode) => void;
};
const DeckCtx = createContext<DeckApi | null>(null);
export const useDeck = () => useContext(DeckCtx)!;

export function DeckProvider({ children }: { children: ReactNode }) {
  const [steps, setSteps] = useState<Record<string, number>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [modes, setModes] = useState<Record<string, Mode>>({});
  const register = useCallback((id: string, n: number) => setCounts((c) => (c[id] === n ? c : { ...c, [id]: n })), []);
  const setStep = useCallback((id: string, n: number, mode: Mode = "step") => {
    setSteps((s) => ({ ...s, [id]: n }));
    setModes((m) => ({ ...m, [id]: mode }));
  }, []);
  const api = useMemo(() => ({ steps, counts, modes, register, setStep }), [steps, counts, modes, register, setStep]);
  return <DeckCtx.Provider value={api}>{children}</DeckCtx.Provider>;
}

/** Alcance de pasos: una filmina, o el gráfico ampliado de la defensa (que tiene sus propios pasos). */
type Scope = { step: number; mode: Mode; register: (n: number) => void; reset?: () => void };
const ScopeCtx = createContext<Scope>({ step: 0, mode: "step", register: () => {} });
export const StepScope = ScopeCtx.Provider;
export const useScope = () => useContext(ScopeCtx);

/** Paso actual de la filmina (0..count-1). Solo cambia con un clic. */
export function useStep(count: number) {
  const sc = useContext(ScopeCtx);
  const { register } = sc;
  useEffect(() => register(count), [register, count]);
  return Math.max(0, Math.min(sc.step, count - 1));
}

/**
 * Pasos con micro-animación: `ends[i]` es el "tick" final del paso i. Al avanzar,
 * los ticks corren solos cada `ms` hasta ese final y se detienen. Al retroceder, salta directo.
 */
export function useBeats(ends: number[], ms = 400) {
  const beat = useStep(ends.length);
  const { mode } = useContext(ScopeCtx);
  const active = useActive();
  const target = ends[beat];
  const [t, setT] = useState(0);
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    if (!active) id = setTimeout(() => setT(0), 0);
    else if (t > target || (mode === "jump" && t !== target)) id = setTimeout(() => setT(target), 0);
    else if (t < target) id = setTimeout(() => setT((v) => v + 1), ms);
    return () => clearTimeout(id);
  }, [t, target, ms, active, mode]);
  return { t, beat, settled: t === target };
}

/** Animación decorativa en bucle (no cambia el estado de la explicación). */
export function useTicker(count: number, ms: number) {
  const active = useActive();
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setS((v) => (v + 1) % count), ms);
    return () => clearInterval(id);
  }, [active, count, ms]);
  return s;
}

function SectionScope({ id, children }: { id: string; children: ReactNode }) {
  const deck = useDeck();
  const { register: reg } = deck;
  const register = useCallback((n: number) => reg(id, n), [reg, id]);
  const scope = useMemo(() => ({ step: deck.steps[id] ?? 0, mode: deck.modes[id] ?? "step", register }), [deck.steps, deck.modes, id, register]);
  return <StepScope value={scope}>{children}</StepScope>;
}

export function Section({
  id,
  index,
  icon: Icon,
  children,
  className,
}: {
  id: string;
  index: string;
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.55 });
  return (
    <section
      ref={ref}
      id={id}
      data-section
      className={cn(
        "relative flex min-h-svh w-full snap-start snap-always items-center justify-center px-4 py-16 md:px-10 lg:h-svh lg:overflow-hidden",
        className,
      )}
    >
      <div className="pointer-events-none absolute left-4 top-5 flex items-center gap-2.5 font-mono text-[11px] tracking-widest text-white/40 md:left-10 md:top-8">
        <span className="flex size-7 items-center justify-center rounded-md border border-white/10 bg-white/[0.03]">
          <Icon className="size-3.5 text-white/70" strokeWidth={1.75} />
        </span>
        {index}
      </div>
      <SectionScope id={id}>
        <ActiveProvider value={inView}>{children}</ActiveProvider>
      </SectionScope>
    </section>
  );
}

/** Panel con borde y cruces en las esquinas (estética Vercel). */
export function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative rounded-xl border border-white/[0.08] bg-[#0a0a0a]/80 backdrop-blur-sm", className)}>
      {[
        "-left-[5px] -top-[5px]",
        "-right-[5px] -top-[5px]",
        "-left-[5px] -bottom-[5px]",
        "-right-[5px] -bottom-[5px]",
      ].map((p) => (
        <svg key={p} className={cn("pointer-events-none absolute size-[9px] text-white/30", p)} viewBox="0 0 9 9">
          <path d="M4.5 0v9M0 4.5h9" stroke="currentColor" strokeWidth="1" />
        </svg>
      ))}
      {children}
    </div>
  );
}
