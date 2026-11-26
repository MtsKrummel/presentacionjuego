"use client";

import { useEffect, useRef, useState } from "react";
import { createDrawable, createTimeline, stagger, utils } from "animejs";
import { animate, motion } from "motion/react";
import { Fuel, MapPin } from "lucide-react";
import { useCaption } from "@/components/stage/Shell";
import { C, MICROCENTRO as M } from "@/lib/data";
import { dijkstra, pathD, streets, vmap } from "@/lib/graph";
import { Frame, useActive, useStep } from "@/components/stage/stage";

const SRC = "Hospital Perrando";
const DST = "Casa de Gobierno";
const V = vmap(M);
const S = streets(M);
const { path: PATH, cost: COST } = dijkstra(M, SRC, DST);
const W = PATH.slice(1).map((b, i) => M.edges.find((e) => e.from === PATH[i] && e.to === b)!.w); // litros por tramo

const dirOf = (dx: number, dy: number) =>
  Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "derecha" : "izquierda") : dy > 0 ? "abajo" : "arriba";
const SIZE: Record<string, [number, number]> = { derecha: [50, 24], izquierda: [50, 24], abajo: [28, 26], arriba: [28, 26] };

// Pasos: 0 mapa · 1 ruta calculada · 2..n un tramo por clic
const CAP = [
  "Este es el mapa de Microcentro: cada punto es un lugar real de Resistencia y cada línea, una calle que gasta cierta cantidad de litros. Las punteadas son de una sola mano.",
  "El GPS calcula con Dijkstra la ruta más barata del Hospital Perrando (verde) a la Casa de Gobierno (azul), pasando por la Plaza 25 de Mayo. Carga 11 litros: lo justo.",
  "Primer tramo: Hospital Perrando → Plaza 25 de Mayo gasta 6 litros. Quedan 5.",
  "Segundo tramo: Plaza 25 de Mayo → Casa de Gobierno gasta 5 litros. Llegó con el tanque en 0: con cualquier otra ruta se habría quedado sin nafta.",
];

export function Hero() {
  const active = useActive();
  const step = useStep(2 + W.length);
  const svg = useRef<SVGSVGElement>(null);
  const fuel = useRef<HTMLDivElement>(null);
  const litres = useRef<HTMLSpanElement>(null);
  const [frame, setFrame] = useState(0);
  const [moving, setMoving] = useState(false);
  useCaption(CAP[step], step);

  // Entrada: el mapa se dibuja al llegar a la filmina (una sola vez por visita).
  useEffect(() => {
    const root = svg.current;
    if (!active || !root) return;
    utils.set(root.querySelectorAll(".hnode"), { opacity: 0, scale: 0 });
    const tl = createTimeline();
    tl.add(createDrawable(root.querySelectorAll(".street")), { draw: ["0 0", "0 1"], duration: 1100, delay: stagger(45), ease: "inOutQuad" })
      .add(root.querySelectorAll(".hnode"), { opacity: [0, 1], scale: [0, 1], duration: 600, delay: stagger(70), ease: "outBack(2)" }, "-=700")
      .add(root.querySelectorAll(".pin"), { opacity: [0, 1], translateY: [-12, 0], duration: 500, ease: "outBack(3)" });
    return () => {
      tl.revert();
    };
  }, [active]);

  // Nafta: baja tramo por tramo según el paso.
  const left = step < 2 ? COST : COST - W.slice(0, step - 1).reduce((a, b) => a + b, 0);
  const shown = useRef(COST);
  useEffect(() => {
    const c = animate(shown.current, left, {
      duration: 1.6,
      ease: "easeInOut",
      onUpdate: (v) => {
        shown.current = v;
        if (fuel.current) fuel.current.style.width = `${(v / COST) * 100}%`;
        if (litres.current) litres.current.textContent = v.toFixed(1);
      },
    });
    return () => c.stop();
  }, [left]);

  // Animación del sprite solo mientras el auto se mueve.
  useEffect(() => {
    if (!moving) return;
    const id = setInterval(() => setFrame((f) => (f + 1) % 6), 90);
    return () => clearInterval(id);
  }, [moving]);

  const at = V.get(PATH[Math.max(0, step - 1)])!;
  const seg = Math.max(0, Math.min(step - 2, W.length - 1));
  const a = V.get(PATH[seg])!;
  const b = V.get(PATH[seg + 1])!;
  const dir = dirOf(b.x - a.x, b.y - a.y);
  const [w, h] = SIZE[dir];
  const src = V.get(SRC)!;
  const dst = V.get(DST)!;

  return (
    <div className="flex w-full max-w-5xl flex-col items-center gap-6">
      <Frame className="w-full overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_40%,rgba(59,130,246,0.12),transparent)]" />
        <svg ref={svg} viewBox={M.viewBox} className="relative aspect-[500/440] max-h-[64svh] w-full">
          {S.map((s) => {
            const p = V.get(s.a)!;
            const q = V.get(s.b)!;
            return <line key={s.a + s.b} className="street" x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={C.lineStrong} strokeWidth={1.5} strokeDasharray={s.oneWay ? "3 5" : undefined} />;
          })}
          {S.map((s) => {
            const p = V.get(s.a)!;
            const q = V.get(s.b)!;
            const w = M.edges.find((e) => (e.from === s.a && e.to === s.b) || (e.from === s.b && e.to === s.a))!.w;
            return (
              <text key={"w" + s.a + s.b} x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 - 6} textAnchor="middle" fontSize={11} className="fill-white/40 font-mono">{w}</text>
            );
          })}
          <motion.path d={pathD(M, PATH)} fill="none" stroke={C.blue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
            style={{ filter: `drop-shadow(0 0 8px ${C.blue})` }} initial={false} animate={{ pathLength: step >= 1 ? 1 : 0, opacity: step >= 1 ? 1 : 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }} />
          {M.vertices.map((v) => (
            <g key={v.id} transform={`translate(${v.x} ${v.y})`}>
              <g className="hnode" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
                <title>{v.id}</title>
                <circle r={13} fill="#0b0b0b" stroke={C.lineStrong} strokeWidth={1.5} />
                <circle r={4} fill={v.id === SRC ? C.green : v.id === DST ? C.blue : "rgba(255,255,255,0.5)"} />
              </g>
            </g>
          ))}
          <g transform={`translate(${src.x} ${src.y - 30})`}><g className="pin"><MapPin x={-10} y={-10} width={20} height={20} color={C.green} /></g></g>
          <g transform={`translate(${dst.x} ${dst.y - 30})`}><g className="pin"><MapPin x={-10} y={-10} width={20} height={20} color={C.blue} /></g></g>
          {step === 1 + W.length && (
            <motion.circle cx={dst.x} cy={dst.y} r={18} fill="none" stroke={C.blue} strokeWidth={2} initial={{ opacity: 0.9, scale: 0.6 }} animate={{ opacity: 0, scale: 1.8 }}
              transition={{ duration: 1.2, delay: 1.6, repeat: Infinity, repeatDelay: 0.6 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
          )}
          <motion.g initial={false} animate={{ x: at.x, y: at.y }} transition={{ duration: 1.6, ease: "easeInOut" }}
            onAnimationStart={() => setMoving(true)} onAnimationComplete={() => setMoving(false)}>
            <image href={`/sprites/falcon_verde_${dir}_0${frame}.png`} width={w * 1.1} height={h * 1.1} x={(-w * 1.1) / 2} y={(-h * 1.1) / 2} style={{ imageRendering: "pixelated" }} />
          </motion.g>
        </svg>
      </Frame>
      <div className="flex w-full max-w-md items-center gap-3 font-mono text-xs text-white/60">
        <Fuel className="size-4 text-amber-400" strokeWidth={1.75} />
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
          <div ref={fuel} className="h-full w-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.6)]" />
        </div>
        <span ref={litres} className="w-10 text-right tabular-nums text-white">{COST}</span>
        <span className="text-white/40">L</span>
      </div>
    </div>
  );
}
