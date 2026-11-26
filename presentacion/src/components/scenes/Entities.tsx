"use client";

import { motion } from "motion/react";
import { useCaption } from "@/components/stage/Shell";
import { C } from "@/lib/data";
import { Frame, useActive, useStep } from "@/components/stage/stage";
import { ease } from "@/components/stage/primitives";

type N = { id: string; x: number; y: number; c: string; small?: boolean; hub?: boolean };
const N: N[] = [
  { id: "Partida", x: 450, y: 285, c: C.blue, hub: true },
  { id: "PartidaEscena", x: 450, y: 80, c: C.fg },
  { id: "Repositorio", x: 720, y: 80, c: C.amber },
  { id: "InterpreteDestino", x: 205, y: 170, c: C.cyan },
  { id: "Trie", x: 70, y: 170, c: C.cyan },
  { id: "ArbolBinario<Etapa>", x: 705, y: 185, c: C.green },
  { id: "Nivel", x: 190, y: 335, c: C.violet },
  { id: "Grafo<Barrio>", x: 80, y: 445, c: C.violet },
  { id: "ModeloMarkov", x: 710, y: 350, c: C.pink },
  { id: "ABB<Entrada>", x: 820, y: 455, c: C.pink },
  { id: "GeneradorRuta", x: 335, y: 470, c: C.violet },
  { id: "Ranking", x: 590, y: 470, c: C.amber },
  { id: "ABB<Puntaje>", x: 760, y: 545, c: C.amber },
  { id: "s1", x: 230, y: 550, c: C.violet, small: true },
  { id: "s2", x: 300, y: 550, c: C.violet, small: true },
  { id: "s3", x: 370, y: 550, c: C.violet, small: true },
  { id: "s4", x: 440, y: 550, c: C.violet, small: true },
];
const L: [string, string][] = [
  ["PartidaEscena", "Partida"], ["PartidaEscena", "Repositorio"], ["Partida", "InterpreteDestino"], ["InterpreteDestino", "Trie"],
  ["Partida", "ArbolBinario<Etapa>"], ["Partida", "Nivel"], ["Nivel", "Grafo<Barrio>"], ["Partida", "ModeloMarkov"],
  ["ModeloMarkov", "ABB<Entrada>"], ["Partida", "GeneradorRuta"], ["GeneradorRuta", "Grafo<Barrio>"], ["Partida", "Ranking"],
  ["Ranking", "ABB<Puntaje>"], ["GeneradorRuta", "s1"], ["GeneradorRuta", "s2"], ["GeneradorRuta", "s3"], ["GeneradorRuta", "s4"],
];
// Una ronda: qué se activa, en orden.
const ROUND: [string, string][][] = [
  [["PartidaEscena", "Partida"]],
  [["Partida", "InterpreteDestino"], ["InterpreteDestino", "Trie"]],
  [["Partida", "Nivel"], ["Nivel", "Grafo<Barrio>"]],
  [["Partida", "GeneradorRuta"], ["GeneradorRuta", "s1"], ["GeneradorRuta", "s2"], ["GeneradorRuta", "s3"], ["GeneradorRuta", "s4"], ["GeneradorRuta", "Grafo<Barrio>"]],
  [["Partida", "ModeloMarkov"], ["ModeloMarkov", "ABB<Entrada>"]],
  [["Partida", "ArbolBinario<Etapa>"]],
  [["Partida", "Ranking"], ["Ranking", "ABB<Puntaje>"]],
  [["PartidaEscena", "Repositorio"]],
];
const CAP = [
  "Partida es el centro: guarda la etapa actual y el lugar donde está el auto, y coordina a las demás clases.",
  "1. El jugador escribe un destino: PartidaEscena (la pantalla) se lo pasa a Partida.",
  "2. InterpreteDestino entiende el texto usando el Trie (ej.: «llevame a la catedral» → Catedral).",
  "3. Nivel entrega el mapa de la ciudad elegida: un Grafo de Barrios.",
  "4. Los 4 generadores de ruta calculan alternativas sobre el grafo (más corta, menos calles, con parada, desvío).",
  "5. ModeloMarkov inventa el nombre de cada ruta; busca sus contextos en un ABB.",
  "6. Según acierto o fallo, el ArbolBinario de etapas decide la próxima etapa.",
  "7. Al terminar, Ranking guarda el Puntaje en un ABB ordenado.",
  "8. Repositorio escribe todo en los archivos .txt para la próxima vez.",
];
const byId = new Map(N.map((n) => [n.id, n]));

export function Entities() {
  const active = useActive();
  const step = useStep(ROUND.length + 1);
  useCaption(CAP[step], step);
  const hot = step === 0 ? [] : ROUND[step - 1];
  const hotNodes = new Set(hot.flat());
  const isHot = (a: string, b: string) => hot.some(([x, y]) => x === a && y === b);

  return (
    <Frame className="w-full max-w-6xl p-4 md:p-8">
      <svg viewBox="0 0 900 590" className="w-full">
        {L.map(([a, b], i) => {
          const A = byId.get(a)!;
          const B = byId.get(b)!;
          const h = isHot(a, b);
          return (
            <g key={a + b}>
              <motion.line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={C.line} strokeWidth={1.25}
                initial={{ pathLength: 0 }} animate={{ pathLength: active ? 1 : 0 }} transition={{ duration: 0.8, delay: active ? 0.3 + i * 0.04 : 0, ease }} />
              <motion.line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={B.c} strokeWidth={2} initial={false}
                animate={{ opacity: h ? 0.9 : 0 }} transition={{ duration: 0.3 }} />
              {h && (
                <motion.circle r={4} fill="#fff" initial={{ cx: A.x, cy: A.y, opacity: 0 }} animate={{ cx: B.x, cy: B.y, opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1, ease: "easeInOut" }} style={{ filter: `drop-shadow(0 0 6px ${B.c})` }} />
              )}
            </g>
          );
        })}
        {N.map((n, i) => {
          const on = hotNodes.has(n.id);
          if (n.small)
            return (
              <motion.circle key={n.id} cx={n.x} cy={n.y} r={9} initial={{ opacity: 0 }} animate={{ opacity: active ? 1 : 0, fill: on ? n.c : "#111" }}
                stroke={C.lineStrong} transition={{ delay: active && !on ? 0.4 + i * 0.03 : 0 }} />
            );
          const w = n.hub ? 130 : n.id.length * 7.2 + 26;
          const h = n.hub ? 58 : 30;
          return (
            <motion.g key={n.id} initial={{ opacity: 0, scale: 0.8, x: n.x, y: n.y }} animate={{ opacity: active ? 1 : 0, scale: on ? 1.06 : 1, x: n.x, y: n.y }}
              transition={{ type: "spring", stiffness: 300, damping: 22, delay: active && step === 0 ? 0.1 + i * 0.04 : 0 }}>
              {n.hub && (
                <motion.rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} rx={18} fill="none" stroke={C.blue}
                  animate={{ opacity: [0.5, 0, 0.5] }} transition={{ duration: 2.4, repeat: Infinity }} />
              )}
              <motion.rect x={-w / 2} y={-h / 2} width={w} height={h} rx={n.hub ? 14 : 8} initial={false}
                animate={{ fill: on || n.hub ? n.c + "22" : "#0d0d0d", stroke: on || n.hub ? n.c : C.lineStrong }} strokeWidth={1.25} />
              <text y={n.hub ? 5 : 4} textAnchor="middle" fontSize={n.hub ? 15 : 11.5} className="fill-white/85 font-mono">{n.id}</text>
            </motion.g>
          );
        })}
      </svg>
    </Frame>
  );
}
