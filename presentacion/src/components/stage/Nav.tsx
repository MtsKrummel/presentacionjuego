"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, ChevronUp, Maximize, MousePointer2 } from "lucide-react";
import { useDeck } from "./stage";

/**
 * Navegación tipo presentación:
 *  - clic DERECHO (o → ↓ espacio): siguiente paso de la animación; en el último paso, siguiente filmina.
 *  - clic IZQUIERDO (o ← ↑): paso anterior; en el primer paso, filmina anterior (en su último paso).
 */
export function Nav({ root }: { root: React.RefObject<HTMLElement | null> }) {
  const deck = useDeck();
  const [ids, setIds] = useState<string[]>([]);
  const [cur, setCur] = useState(0);
  const deckRef = useRef(deck);
  const curRef = useRef(0);
  useLayoutEffect(() => {
    deckRef.current = deck;
    curRef.current = cur;
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const secs = [...el.querySelectorAll<HTMLElement>("[data-section]")];
    const raf = requestAnimationFrame(() => setIds(secs.map((s) => s.id)));
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setCur(secs.indexOf(e.target as HTMLElement))),
      { root: el, threshold: 0.55 },
    );
    secs.forEach((s) => io.observe(s));
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [root]);

  const goSection = (i: number, atEnd = false) => {
    const d = deckRef.current;
    const id = ids[i];
    if (!id) return;
    if (atEnd) d.setStep(id, Math.max(0, (d.counts[id] ?? 1) - 1), "jump");
    else d.setStep(id, 0, "step");
    setCur(i);
    root.current?.querySelectorAll<HTMLElement>("[data-section]")[i]?.scrollIntoView({ behavior: "smooth" });
  };

  const next = () => {
    const d = deckRef.current;
    const i = curRef.current;
    const id = ids[i];
    if (!id) return;
    const step = d.steps[id] ?? 0;
    const count = d.counts[id] ?? 1;
    if (step < count - 1) d.setStep(id, step + 1, "step");
    else if (i < ids.length - 1) goSection(i + 1);
  };

  const prev = () => {
    const d = deckRef.current;
    const i = curRef.current;
    const id = ids[i];
    if (!id) return;
    const step = Math.min(d.steps[id] ?? 0, (d.counts[id] ?? 1) - 1);
    if (step > 0) d.setStep(id, step - 1, "step");
    else if (i > 0) goSection(i - 1, true);
  };

  useEffect(() => {
    const blocked = (t: EventTarget | null) =>
      !!(t as HTMLElement | null)?.closest?.("button,a,input,textarea,[role=slider],[role=dialog],[data-no-nav],[data-slot=dialog-overlay]") ||
      !!document.querySelector("[data-slot=dialog-content]");
    const onContext = (e: MouseEvent) => {
      if (document.querySelector("[data-slot=dialog-content]")) return; // el diálogo maneja sus propios pasos
      e.preventDefault();
      next();
    };
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || blocked(e.target)) return;
      prev();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,[role=slider]") || document.querySelector("[data-slot=dialog-content]")) return;
      if (["ArrowDown", "PageDown", " ", "ArrowRight"].includes(e.key)) { e.preventDefault(); next(); }
      if (["ArrowUp", "PageUp", "ArrowLeft"].includes(e.key)) { e.preventDefault(); prev(); }
      if (e.key === "Home") goSection(0);
      if (e.key === "End") goSection(ids.length - 1);
      if (e.key === "f") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      }
    };
    // la rueda no cambia de filmina: así ninguna animación avanza sin clic
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("[role=dialog]")) return;
      e.preventDefault();
    };
    window.addEventListener("contextmenu", onContext);
    window.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    const el = root.current;
    el?.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("contextmenu", onContext);
      window.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKey);
      el?.removeEventListener("wheel", onWheel);
    };
  }, [next, prev, goSection, ids.length, root]);

  const id = ids[cur];
  const count = id ? deck.counts[id] ?? 1 : 1;
  const step = id ? Math.min(deck.steps[id] ?? 0, count - 1) : 0;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 h-px bg-white/[0.06]">
        <motion.div className="h-full bg-gradient-to-r from-blue-500 via-violet-500 to-pink-500" animate={{ width: `${ids.length ? ((cur + 1) / ids.length) * 100 : 0}%` }} transition={{ type: "spring", stiffness: 120, damping: 24 }} />
      </div>
      <nav className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-2 md:flex">
        {ids.map((sid, i) => (
          <button key={sid} onClick={() => goSection(i)} aria-label={sid} className="group flex h-4 w-4 items-center justify-center">
            <motion.span className="block rounded-full bg-white" animate={{ width: i === cur ? 6 : 4, height: i === cur ? 18 : 4, opacity: i === cur ? 1 : 0.25 }} transition={{ type: "spring", stiffness: 400, damping: 30 }} />
          </button>
        ))}
      </nav>
      <div className="fixed bottom-5 right-4 z-40 flex items-center gap-1 rounded-full border border-white/10 bg-black/70 p-1 backdrop-blur md:right-8">
        <span className="flex items-center gap-1.5 pl-3 pr-1 font-mono text-[11px] text-white/45">
          <MousePointer2 className="size-3" /> izq. ◀ · der. ▶
        </span>
        {count > 1 && (
          <div className="mx-1 flex items-center gap-1" aria-label={`paso ${step + 1} de ${count}`}>
            {Array.from({ length: count }, (_, i) => (
              <motion.span key={i} className="h-1.5 rounded-full" animate={{ width: i === step ? 14 : 6, backgroundColor: i <= step ? "#3b82f6" : "rgba(255,255,255,0.18)" }} />
            ))}
          </div>
        )}
        <button onClick={() => goSection(Math.max(cur - 1, 0))} aria-label="filmina anterior" className="flex size-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white">
          <ChevronUp className="size-4" />
        </button>
        <span className="w-12 text-center font-mono text-[11px] tabular-nums text-white/50">
          {String(cur + 1).padStart(2, "0")}/{String(ids.length).padStart(2, "0")}
        </span>
        <button onClick={() => goSection(Math.min(cur + 1, ids.length - 1))} aria-label="filmina siguiente" className="flex size-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white">
          <ChevronDown className="size-4" />
        </button>
        <button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())} aria-label="pantalla completa"
          className="flex size-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white">
          <Maximize className="size-3.5" />
        </button>
      </div>
    </>
  );
}
