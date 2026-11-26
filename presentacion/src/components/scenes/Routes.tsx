"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion } from "motion/react";
import { Check, Fuel, MapPin, Route, Shuffle, X, Zap, type LucideIcon } from "lucide-react";
import { useCaption } from "@/components/stage/Shell";
import { C, RESISTENCIA as M } from "@/lib/data";
import { cost, pathD, vmap } from "@/lib/graph";
import { Frame, useStep } from "@/components/stage/stage";
import { GraphView, spring } from "@/components/stage/primitives";

const L = "Laguna Argüello", CA = "Catedral", P = "Plaza 25 de Mayo", F = "Fogón de los Arrieros", H = "Hospital Perrando", U = "UTN", G = "Casa de Gobierno";
type R = { id: string; icon: LucideIcon; path: string[]; color: string; offered: boolean };
const ROUTES: R[] = [
  { id: "corta", icon: Zap, path: [L, CA, P, F], color: C.blue, offered: true },
  { id: "calles", icon: Route, path: [L, P, F], color: C.pink, offered: true },
  { id: "parada", icon: MapPin, path: [L, CA, H, F], color: C.violet, offered: true },
  { id: "desvio", icon: Shuffle, path: [L, U, G, P, F], color: C.cyan, offered: false },
];
const TANK = cost(M, ROUTES[0].path);
const V = vmap(M);

function segments(path: string[]) {
  return path.slice(0, -1).map((a, i) => {
    const b = path[i + 1];
    return { a: V.get(a)!, b: V.get(b)!, w: M.edges.find((e) => e.from === a && e.to === b)!.w };
  });
}
function at(path: string[], c: number) {
  let acc = 0;
  for (const s of segments(path)) {
    if (c <= acc + s.w) {
      const t = (c - acc) / s.w;
      return { x: s.a.x + (s.b.x - s.a.x) * t, y: s.a.y + (s.b.y - s.a.y) * t, dx: s.b.x - s.a.x, dy: s.b.y - s.a.y };
    }
    acc += s.w;
  }
  const last = V.get(path[path.length - 1])!;
  return { x: last.x, y: last.y, dx: 1, dy: 0 };
}
const dirOf = (dx: number, dy: number) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "derecha" : "izquierda") : dy > 0 ? "abajo" : "arriba");

const CAP = [
  "Partida tiene una lista con las 4 estrategias de ruta. Las cuatro implementan la misma interfaz GeneradorRuta.",
  "La lista se mezcla al azar: el orden cambia, pero Partida llama a generar() en cada una igual, sin saber cuál es cuál. Eso es polimorfismo.",
  "Se ofrecen 3 rutas: 9, 15 y 13 litros. El GPS llena el tanque con 9 litros: lo justo para la más corta.",
  "El jugador elige «menos calles» (15 L): tiene solo 2 calles, pero una es una avenida de una mano que gasta 11 L…",
  "¡Sin nafta! Gastó los 9 litros a mitad de la avenida. Elegir mal = no llegar.",
  "Ahora elige la más corta (9 L): Laguna Argüello → Catedral → Plaza → Fogón = 3 + 2 + 4.",
  "Llegó con el tanque en 0: acertó. Por eso la nafta justa obliga a pensar la ruta.",
];
const SHUFFLED = [1, 2, 0, 3];

export function Routes() {
  // Pasos: 0 estrategias · 1 se mezclan · 2 rutas y tanque · 3 ruta equivocada · 4 ruta correcta
  const step = useStep(5);
  const [order, setOrder] = useState([0, 1, 2, 3]);
  const [done, setDone] = useState(false);
  const phase = step <= 1 ? 0 : step === 2 ? 1 : step === 3 ? (done ? 3 : 2) : done ? 5 : 4;
  useCaption(CAP[step <= 1 ? step : phase + 1], step <= 1 ? "s" + step : "p" + phase);
  const car = useRef<SVGGElement>(null);
  const img = useRef<SVGImageElement>(null);
  const fuel = useRef<HTMLDivElement>(null);
  const lit = useRef<HTMLSpanElement>(null);
  const prev = useRef(step);
  const pos = useRef({ c: 0, f: 0 });
  const moving = useRef(false);
  const dir = useRef("derecha");

  useEffect(() => {
    const spr = setInterval(() => {
      if (!moving.current) return;
      const frame = Math.floor(performance.now() / 90) % 6;
      const d = dir.current;
      const wide = d === "derecha" || d === "izquierda";
      img.current?.setAttribute("href", `/sprites/falcon_verde_${d}_0${frame}.png`);
      img.current?.setAttribute("width", wide ? "44" : "26");
      img.current?.setAttribute("height", wide ? "22" : "24");
      img.current?.setAttribute("x", wide ? "-22" : "-13");
      img.current?.setAttribute("y", wide ? "-11" : "-12");
    }, 90);
    return () => clearInterval(spr);
  }, []);

  useEffect(() => {
    const fwd = step === prev.current + 1;
    prev.current = step;
    const path = step === 4 ? ROUTES[0].path : ROUTES[1].path;
    const draw = () => {
      const p = at(path, pos.current.c);
      dir.current = dirOf(p.dx, p.dy);
      car.current?.setAttribute("transform", `translate(${p.x} ${p.y})`);
      if (fuel.current) fuel.current.style.width = `${(pos.current.f / TANK) * 100}%`;
      if (lit.current) lit.current.textContent = pos.current.f.toFixed(1);
    };
    const timers: ReturnType<typeof setTimeout>[] = [];
    const anims: { stop: () => void }[] = [];
    const run = (to: { c: number; f: number }, duration: number, onDone?: () => void) => {
      const from = { ...pos.current };
      moving.current = to.c !== from.c;
      anims.push(
        animate(0, 1, {
          duration,
          ease: "easeInOut",
          onUpdate: (k) => {
            pos.current = { c: from.c + (to.c - from.c) * k, f: from.f + (to.f - from.f) * k };
            draw();
          },
          onComplete: () => {
            moving.current = false;
            onDone?.();
          },
        }),
      );
    };
    const set = (c: number, f: number) => {
      pos.current = { c, f };
      draw();
    };

    // orden de las tarjetas
    if (step === 0) timers.push(setTimeout(() => setOrder([0, 1, 2, 3]), 0));
    else if (step === 1 && fwd) {
      timers.push(setTimeout(() => setOrder([2, 0, 3, 1]), 0), setTimeout(() => setOrder([3, 1, 0, 2]), 800), setTimeout(() => setOrder(SHUFFLED), 1600));
    } else timers.push(setTimeout(() => setOrder(SHUFFLED), 0));

    // tanque y auto
    timers.push(setTimeout(() => setDone(!fwd && step >= 3), 0));
    if (step <= 1) set(0, 0);
    else if (step === 2) {
      if (fwd) { pos.current.c = 0; run({ c: 0, f: TANK }, 1.2); } else set(0, TANK);
    } else if (fwd) {
      set(0, TANK);
      run({ c: TANK, f: 0 }, 4.5, () => setDone(true));
    } else set(TANK, 0);

    return () => {
      timers.forEach(clearTimeout);
      anims.forEach((a) => a.stop());
      moving.current = false;
    };
  }, [step]);

  const showRoutes = phase >= 1;
  const end = (phase === 3 ? at(ROUTES[1].path, TANK) : V.get(F)!) as { x: number; y: number };

  return (
    <div className="grid w-full max-w-6xl items-stretch gap-5 lg:grid-cols-[1fr_1.7fr]">
      <Frame className="flex flex-col justify-center gap-3 p-6">
        {order.map((i) => {
          const r = ROUTES[i];
          const Icon = r.icon;
          const lit = showRoutes && r.offered;
          return (
            <motion.div key={r.id} layout transition={spring}
              animate={{ opacity: showRoutes && !r.offered ? 0.25 : 1, borderColor: lit ? r.color : "rgba(255,255,255,0.1)", backgroundColor: lit ? r.color + "14" : "rgba(255,255,255,0.02)" }}
              className="flex h-16 items-center gap-4 rounded-xl border px-4">
              <div className="flex size-9 items-center justify-center rounded-lg border border-white/10 bg-black">
                <Icon className="size-4" style={{ color: lit ? r.color : "rgba(255,255,255,0.6)" }} strokeWidth={1.75} />
              </div>
              <div className="flex flex-1 items-center gap-1">
                {r.path.map((_, k) => (
                  <div key={k} className="flex flex-1 items-center gap-1">
                    <span className="size-2 rounded-full" style={{ background: lit ? r.color : "rgba(255,255,255,0.25)" }} />
                    {k < r.path.length - 1 && <span className="h-px flex-1" style={{ background: lit ? r.color + "88" : "rgba(255,255,255,0.12)" }} />}
                  </div>
                ))}
              </div>
              <motion.span animate={{ opacity: showRoutes ? 1 : 0 }} className="w-6 text-right font-mono text-sm tabular-nums" style={{ color: lit ? r.color : "#666" }}>
                {cost(M, r.path)}
              </motion.span>
            </motion.div>
          );
        })}
        <div className="mt-4 flex items-center gap-3 font-mono text-xs">
          <Fuel className="size-4 text-amber-400" strokeWidth={1.75} />
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div ref={fuel} className="h-full w-0 rounded-full bg-gradient-to-r from-amber-500 to-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.6)]" />
          </div>
          <span ref={lit} className="w-8 text-right tabular-nums text-white">0</span>
        </div>
      </Frame>
      <Frame className="p-4 md:p-6">
        <GraphView map={M} className="w-full" node={(id) => ({ color: id === L ? C.green : id === F ? C.fg : undefined, dim: showRoutes && !ROUTES.some((r) => r.offered && r.path.includes(id)) })}>
          {ROUTES.filter((r) => r.offered).map((r, i) => (
            <motion.path key={r.id} d={pathD(M, r.path)} fill="none" stroke={r.color} strokeWidth={phase >= 2 && ((phase < 4 && r.id === "calles") || (phase >= 4 && r.id === "corta")) ? 6 : 3.5}
              strokeLinecap="round" strokeLinejoin="round" initial={false}
              animate={{ pathLength: showRoutes ? 1 : 0, opacity: showRoutes ? (phase >= 2 && !((phase < 4 && r.id === "calles") || (phase >= 4 && r.id === "corta")) ? 0.18 : 0.9) : 0 }}
              transition={{ duration: 0.9, delay: phase === 1 ? i * 0.2 : 0 }} style={{ filter: `drop-shadow(0 0 6px ${r.color})` }}
              transform={`translate(${(i - 1) * 4} ${(i - 1) * 4})`} />
          ))}
          <motion.g initial={false} animate={{ opacity: phase >= 2 ? 1 : 0 }}>
            <g ref={car}>
              <image ref={img} href="/sprites/falcon_verde_derecha_00.png" width={44} height={22} x={-22} y={-11} style={{ imageRendering: "pixelated" }} />
            </g>
          </motion.g>
          {(phase === 3 || phase === 5) && (
            <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14 }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              <circle cx={end.x} cy={end.y - 34} r={14} fill={phase === 3 ? C.red : C.green} />
              {phase === 3 ? <X x={end.x - 9} y={end.y - 43} width={18} height={18} color="#000" strokeWidth={3} /> : <Check x={end.x - 9} y={end.y - 43} width={18} height={18} color="#000" strokeWidth={3} />}
            </motion.g>
          )}
        </GraphView>
      </Frame>
    </div>
  );
}
