"use client";

import { motion } from "motion/react";
import { CornerDownLeft, Keyboard } from "lucide-react";
import { useCaption } from "@/components/stage/Shell";
import { C } from "@/lib/data";
import { Frame, useBeats } from "@/components/stage/stage";

const WORDS = ["a", "al", "de", "domo", "casa", "catedral", "club", "ir", "utn", "unne"];
type TN = { id: string; ch: string; x: number; y: number; parent?: string; end: boolean };

function buildTrie() {
  const kids = new Map<string, string[]>([["", []]]);
  const end = new Set<string>();
  for (const w of WORDS) {
    for (let i = 1; i <= w.length; i++) {
      const p = w.slice(0, i);
      if (!kids.has(p)) {
        kids.set(p, []);
        kids.get(w.slice(0, i - 1))!.push(p);
      }
    }
    end.add(w);
  }
  const out: TN[] = [];
  let leaf = 0;
  const DX = 66, DY = 34;
  const go = (id: string, parent?: string): number => {
    const ks = kids.get(id)!;
    let y: number;
    if (!ks.length) y = 30 + leaf++ * DY;
    else {
      const ys = ks.map((k) => go(k, id));
      y = (ys[0] + ys[ys.length - 1]) / 2;
    }
    out.push({ id, ch: id.slice(-1), x: 30 + id.length * DX, y, parent, end: end.has(id) });
    return y;
  };
  go("");
  return { nodes: out, height: 30 + leaf * DY };
}
const { nodes: NODES, height: HT } = buildTrie();
const POS = new Map(NODES.map((n) => [n.id, n]));

// Fase A: autocompletar "ca" → catedral. Fase B: tokenizar "ir al domo" (coincidencia más larga).
const PREFIX = "ca";
const DONE = "catedral";
const SENT = "ir al domo";
const TOKENS = [
  [0, 2],
  [3, 5],
  [6, 10],
];
const A_LEN = 9;

export function TrieScene() {
  const { t } = useBeats([0, 1, 2, 3, 5, A_LEN + 2, A_LEN + 5, A_LEN + 10], 260);
  const phaseA = t < A_LEN;
  let typed = "";
  let hot = new Set<string>();
  let glow = new Set<string>();
  let ok = new Set<string>();
  let cursor = -1;
  let matched: number[][] = [];
  let ghost = "";
  if (phaseA) {
    typed = PREFIX.slice(0, Math.min(t + 1, PREFIX.length));
    for (let i = 1; i <= typed.length; i++) hot.add(typed.slice(0, i));
    hot.add("");
    if (t >= 2) glow = new Set(NODES.filter((n) => n.id.startsWith(PREFIX) && n.id.length > PREFIX.length).map((n) => n.id));
    if (t >= 3) ghost = DONE.slice(PREFIX.length);
    if (t >= 5) {
      ok = new Set(Array.from({ length: DONE.length + 1 }, (_, i) => DONE.slice(0, i)));
      typed = DONE;
      ghost = "";
      glow = new Set();
      hot = new Set();
    }
  } else {
    const b = t - A_LEN;
    cursor = Math.min(b, SENT.length - 1);
    typed = SENT;
    matched = TOKENS.filter(([, e]) => e <= b);
    const tok = TOKENS.find(([s, e]) => cursor >= s && cursor < e);
    if (tok && b < SENT.length) {
      const pre = SENT.slice(tok[0], cursor + 1);
      for (let i = 0; i <= pre.length; i++) hot.add(pre.slice(0, i));
    }
    matched.forEach(([s, e]) => ok.add(SENT.slice(s, e)));
  }
  const steps = phaseA ? 0 : Math.min(t - A_LEN + 1, SENT.length);
  const tokNow = matched.length;
  const capKey = phaseA ? (t < 2 ? "a0" : t < 3 ? "a1" : t < 5 ? "a2" : "a3") : "b" + tokNow;
  const cap = {
    a0: "El jugador escribe «ca». Cada letra baja un nivel desde la raíz (·): primero «c», después «a».",
    a1: "conPrefijo(«ca»): todo lo que cuelga debajo de «ca» son palabras posibles: «casa» y «catedral».",
    a2: "Aparece la sugerencia en gris. Si aprieta la flecha →, se completa.",
    a3: "Autocompletado: «catedral». Llegó a un doble círculo, o sea, a una palabra completa.",
    b0: "tokenizar(«ir al domo»): separa la frase en palabras. Avanza letra por letra bajando por el trie (el número de arriba cuenta los pasos).",
    b1: "Token «ir»: un comando. Sigue con el resto de la frase.",
    b2: "Token «al»: aunque «a» ya es una palabra, sigue bajando y se queda con la coincidencia MÁS LARGA.",
    b3: "Token «domo»: un lugar del mapa. 10 letras = 10 pasos: el costo crece con el largo del texto.",
  }[capKey];
  useCaption(cap, capKey);

  return (
    <div className="flex w-full max-w-6xl flex-col gap-5">
      <Frame className="flex items-center gap-3 px-5 py-4">
        <Keyboard className="size-4 shrink-0 text-white/40" strokeWidth={1.75} />
        <div className="flex flex-1 items-center font-mono text-lg tracking-wide md:text-xl">
          {typed.split("").map((ch, i) => {
            const inTok = matched.find(([s, e]) => i >= s && i < e);
            return (
              <motion.span key={i + typed} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className={`relative px-[1px] ${cursor === i ? "text-amber-300" : "text-white"}`}>
                {ch === " " ? " " : ch}
                {inTok && <motion.span layoutId={"u" + inTok[0]} className="absolute -bottom-1 left-0 right-0 h-0.5 rounded bg-green-500" />}
                {cursor === i && <motion.span layoutId="cur" className="absolute -inset-x-0.5 -inset-y-1 rounded bg-amber-400/15 ring-1 ring-amber-400/50" />}
              </motion.span>
            );
          })}
          <span className="text-white/25">{ghost}</span>
          {phaseA && <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="ml-0.5 h-6 w-px bg-white" />}
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-white/40">
          {!phaseA && <span className="tabular-nums text-amber-300">{steps}</span>}
          <span className="flex h-7 items-center gap-1 rounded-md border border-white/10 px-2">
            {phaseA ? "→" : <CornerDownLeft className="size-3.5" />}
          </span>
        </div>
      </Frame>
      <Frame className="p-4 md:p-6">
        <svg viewBox={`0 0 ${30 + 9 * 66} ${HT}`} className="mx-auto max-h-[54svh] w-full">
          {NODES.map((n) => {
            if (n.parent === undefined) return null;
            const p = POS.get(n.parent)!;
            const col = ok.has(n.id) ? C.green : hot.has(n.id) ? C.amber : glow.has(n.id) ? C.blue : null;
            const d = `M${p.x} ${p.y} C${(p.x + n.x) / 2} ${p.y} ${(p.x + n.x) / 2} ${n.y} ${n.x} ${n.y}`;
            return (
              <g key={"e" + n.id}>
                <path d={d} fill="none" stroke={C.line} strokeWidth={1.25} />
                <motion.path d={d} fill="none" stroke={col ?? C.blue} strokeWidth={2.5} initial={false}
                  animate={{ pathLength: col ? 1 : 0, opacity: col ? 1 : 0 }} transition={{ duration: 0.35 }} />
              </g>
            );
          })}
          {NODES.map((n) => {
            const col = ok.has(n.id) ? C.green : hot.has(n.id) ? C.amber : glow.has(n.id) ? C.blue : null;
            return (
              <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
                <motion.circle r={12} initial={false} animate={{ fill: col ? col + "33" : "#0d0d0d", stroke: col ?? C.lineStrong, scale: hot.has(n.id) && n.id.length === hot.size - 1 ? 1.2 : 1 }} strokeWidth={1.25} />
                {n.end && <circle r={16} fill="none" stroke={col ?? "rgba(255,255,255,0.25)"} strokeWidth={1} />}
                <text y={4} textAnchor="middle" fontSize={12} className="fill-white font-mono">{n.id === "" ? "·" : n.ch}</text>
              </g>
            );
          })}
        </svg>
      </Frame>
    </div>
  );
}
