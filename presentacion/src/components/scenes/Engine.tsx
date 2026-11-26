"use client";

import { motion } from "motion/react";
import { Car, FlaskConical, Flag, Home, Keyboard, MousePointer2, Paintbrush, RefreshCw, Trophy, type LucideIcon } from "lucide-react";
import { useCaption } from "@/components/stage/Shell";
import { C } from "@/lib/data";
import { Frame, useStep, useTicker } from "@/components/stage/stage";

type S = { id: string; icon: LucideIcon; x: number; y: number; c: string };
const S: S[] = [
  { id: "menu", icon: Home, x: 120, y: 200, c: C.fg },
  { id: "partida", icon: Car, x: 330, y: 90, c: C.blue },
  { id: "fin", icon: Flag, x: 540, y: 200, c: C.green },
  { id: "ranking", icon: Trophy, x: 330, y: 310, c: C.amber },
  { id: "lab", icon: FlaskConical, x: 120, y: 380, c: C.pink },
];
const T: [string, string][] = [
  ["menu", "partida"], ["partida", "fin"], ["fin", "ranking"], ["ranking", "menu"], ["menu", "lab"], ["lab", "menu"], ["fin", "menu"], ["menu", "ranking"],
];
const TOUR = ["menu", "partida", "partida", "partida", "fin", "ranking", "menu", "lab", "menu"];
const byId = new Map(S.map((s) => [s.id, s]));

function arc(a: S, b: S, bend = 28) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
  const cx = mx - (dy / L) * bend, cy = my + (dx / L) * bend;
  const r = 38;
  const t0 = r / L, t1 = 1 - r / L;
  const q = (t: number) => [
    (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x,
    (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y,
  ];
  const [x0, y0] = q(t0), [x1, y1] = q(t1);
  return `M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`;
}

export function Engine() {
  const t = useStep(TOUR.length);
  const cur = TOUR[t];
  const prev = TOUR[(t - 1 + TOUR.length) % TOUR.length];
  const ev = useTicker(3, 650);
  const rounds = TOUR.slice(0, t + 1).filter((x) => x === "partida").length;
  const CAPS: Record<string, string> = {
    menu: t === 0 ? "Menú: se elige la ciudad con 1, 2 o 3 y Enter empieza. Mientras, el bucle sigue: actualizar → dibujar, una y otra vez." : t === 6 ? "De vuelta en el menú. Con la tecla M se abre el Laboratorio." : "Laboratorio → Esc vuelve al menú, y el ciclo empieza de nuevo.",
    partida: `Partida: ronda ${rounds}. EscenaJuego recibe cada tecla o clic como un evento y se lo pasa a la escena.`,
    fin: "Fin: la campaña llegó a una hoja del árbol. Se muestran los puntos.",
    ranking: "Ranking: el puntaje se guarda en el ABB y se escribe en ranking.txt.",
    lab: "Laboratorio: pantalla para probar Markov con distintos k y ver la altura del ABB.",
  };
  useCaption(CAPS[cur], t);

  return (
    <div className="grid w-full max-w-6xl items-stretch gap-5 lg:grid-cols-[1fr_1.5fr]">
      <Frame className="flex flex-col items-center justify-center gap-8 p-8">
        <div className="relative size-64">
          <svg viewBox="0 0 200 200" className="absolute inset-0">
            <circle cx={100} cy={100} r={80} fill="none" stroke={C.line} strokeWidth={1.5} />
            <path d="M100 20 A80 80 0 0 1 100 180" fill="none" stroke={C.blue} strokeOpacity={0.5} strokeWidth={2} />
            <path d="M100 180 A80 80 0 0 1 100 20" fill="none" stroke={C.violet} strokeOpacity={0.5} strokeWidth={2} />
          </svg>
          <motion.div className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}>
            <div className="absolute left-1/2 top-[8%] size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_16px_4px_rgba(255,255,255,0.6)]" />
          </motion.div>
          <div className="absolute right-0 top-1/2 flex size-11 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-xl border border-blue-500/50 bg-black">
            <RefreshCw className="size-4 text-blue-400" strokeWidth={1.75} />
          </div>
          <div className="absolute left-0 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border border-violet-500/50 bg-black">
            <Paintbrush className="size-4 text-violet-400" strokeWidth={1.75} />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex size-20 items-center justify-center rounded-2xl border border-white/10 bg-[#0d0d0d]">
              {(() => {
                const s = byId.get(cur)!;
                return (
                  <motion.div key={cur} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 20 }}>
                    <s.icon className="size-7" style={{ color: s.c }} strokeWidth={1.5} />
                  </motion.div>
                );
              })()}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {[Keyboard, MousePointer2, Keyboard].map((I, i) => (
            <motion.div key={i} animate={{ borderColor: ev === i ? C.cyan : "rgba(255,255,255,0.1)", backgroundColor: ev === i ? "rgba(6,182,212,0.12)" : "rgba(0,0,0,0)" }}
              className="flex size-10 items-center justify-center rounded-lg border">
              <I className="size-4 text-white/70" strokeWidth={1.75} />
            </motion.div>
          ))}
        </div>
      </Frame>

      <Frame className="p-4 md:p-8">
        <svg viewBox="0 0 660 470" className="w-full">
          <defs>
            <marker id="ea" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1L9 5L0 9z" fill="rgba(255,255,255,0.35)" />
            </marker>
          </defs>
          {T.map(([a, b]) => {
            const d = arc(byId.get(a)!, byId.get(b)!);
            const on = prev === a && cur === b;
            return (
              <g key={a + b}>
                <path d={d} fill="none" stroke={C.lineStrong} strokeWidth={1.25} markerEnd="url(#ea)" />
                <motion.path d={d} fill="none" stroke={byId.get(b)!.c} strokeWidth={2.5} initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.6 }} />
              </g>
            );
          })}
          {(() => {
            const p = byId.get("partida")!;
            const on = prev === "partida" && cur === "partida";
            return (
              <motion.path d={`M${p.x - 18} ${p.y - 34} C${p.x - 50} ${p.y - 100} ${p.x + 50} ${p.y - 100} ${p.x + 18} ${p.y - 34}`} fill="none"
                stroke={on ? C.blue : C.lineStrong} strokeWidth={on ? 2.5 : 1.25} markerEnd="url(#ea)" />
            );
          })()}
          {S.map((s) => {
            const on = cur === s.id;
            return (
              <motion.g key={s.id} style={{ x: s.x, y: s.y }} animate={{ scale: on ? 1.12 : 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
                {on && <motion.circle r={44} fill="none" stroke={s.c} initial={{ opacity: 0.8, scale: 0.8 }} animate={{ opacity: 0, scale: 1.4 }} transition={{ duration: 1.2, repeat: Infinity }} />}
                <motion.rect x={-34} y={-34} width={68} height={68} rx={18} initial={false} animate={{ fill: on ? s.c + "22" : "#0d0d0d", stroke: on ? s.c : "rgba(255,255,255,0.14)" }} strokeWidth={1.25} />
                <s.icon x={-13} y={-13} width={26} height={26} color={on ? s.c : "rgba(255,255,255,0.55)"} strokeWidth={1.5} />
              </motion.g>
            );
          })}
        </svg>
      </Frame>
    </div>
  );
}
