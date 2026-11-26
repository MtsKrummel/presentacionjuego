"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Cap = { text: ReactNode; key: string };
const CaptionCtx = createContext<(c: Cap) => void>(() => {});

/** Cambia el subtítulo "Ahora:" del panel explicativo de la filmina. */
export function useCaption(text: ReactNode, key: string | number) {
  const set = useContext(CaptionCtx);
  useEffect(() => {
    set({ text, key: String(key) });
    // `key` identifica el paso; el texto se recalcula en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, set]);
}

export type LegendItem = { label: ReactNode; color?: string; kind?: "dot" | "line" | "dash" | "ring" | "square"; icon?: LucideIcon };

function Swatch({ item }: { item: LegendItem }) {
  const c = item.color ?? "#fff";
  if (item.icon) return <item.icon className="size-3.5 shrink-0" style={{ color: c }} strokeWidth={1.75} />;
  switch (item.kind) {
    case "line":
      return <span className="h-[3px] w-4 shrink-0 rounded-full" style={{ background: c }} />;
    case "dash":
      return <span className="w-4 shrink-0 border-t-2 border-dashed" style={{ borderColor: c }} />;
    case "ring":
      return <span className="size-3 shrink-0 rounded-full border-2" style={{ borderColor: c }} />;
    case "square":
      return <span className="size-3 shrink-0 rounded-[3px]" style={{ background: c }} />;
    default:
      return <span className="size-2.5 shrink-0 rounded-full" style={{ background: c }} />;
  }
}

export function Shell({
  kicker,
  title,
  concept,
  game,
  legend = [],
  children,
  className,
}: {
  kicker: string;
  title: ReactNode;
  concept: ReactNode;
  game?: ReactNode;
  legend?: LegendItem[];
  children: ReactNode;
  className?: string;
}) {
  const [caption, setCaption] = useState<Cap | null>(null);
  return (
    <CaptionCtx.Provider value={setCaption}>
      <div className={cn("grid w-full max-w-[1480px] items-center gap-6 lg:grid-cols-[minmax(300px,370px)_minmax(0,1fr)] xl:gap-10", className)}>
        <aside className="flex flex-col gap-4 text-[13.5px] leading-relaxed text-white/65 xl:text-[14.5px]">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-blue-400">{kicker}</span>
            <h2 className="text-balance text-2xl font-semibold leading-tight tracking-tight text-white xl:text-[28px]">{title}</h2>
          </div>
          <p className="text-pretty">{concept}</p>
          {game && (
            <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
              <div className="mb-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/40">En el juego</div>
              <p className="text-pretty">{game}</p>
            </div>
          )}
          {legend.length > 0 && (
            <ul className="flex flex-col gap-1.5">
              {legend.map((l, i) => (
                <li key={i} className="flex items-center gap-2.5 text-[12.5px] text-white/60 xl:text-[13px]">
                  <Swatch item={l} />
                  <span>{l.label}</span>
                </li>
              ))}
            </ul>
          )}
          {caption !== null && (
            <div className="relative min-h-[76px] overflow-hidden rounded-lg border border-blue-500/30 bg-blue-500/[0.06] p-3">
              <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-blue-300/80">
                <span className="size-1.5 animate-pulse rounded-full bg-blue-400" />
                Ahora
              </div>
              <AnimatePresence mode="wait">
                <motion.p key={caption.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }} className="text-pretty text-white">
                  {caption.text}
                </motion.p>
              </AnimatePresence>
            </div>
          )}
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </CaptionCtx.Provider>
  );
}

/** Código en línea para nombres de clases/métodos dentro del texto. */
export function K({ children }: { children: ReactNode }) {
  return <code className="rounded bg-white/[0.07] px-1 py-px font-mono text-[0.9em] text-white/90">{children}</code>;
}
