"use client";

import { motion } from "motion/react";
import { FileText, GitBranch, ListTree, Network, Rows3, TriangleAlert, Database, Layers } from "lucide-react";
import { useCaption } from "@/components/stage/Shell";
import { C } from "@/lib/data";
import { Frame, useBeats } from "@/components/stage/stage";

const FILES = [
  { icon: Network, col: C.violet, lines: [5, 7, 6, 8, 6, 7], out: Network },
  { icon: GitBranch, col: C.green, lines: [6, 4, 3, 3, 5, 3], out: GitBranch },
  { icon: ListTree, col: C.amber, lines: [5, 6, 4, 7, 5, 6], broken: 3, out: ListTree },
  { icon: Rows3, col: C.pink, lines: [], missing: true, out: Rows3 },
];
const ROWS = 6;
const Y0 = 50, FH = 108;

export function Persistence() {
  const { t } = useBeats([2, 5, 7, 11, 13], 450);
  const scan = t < ROWS ? t : -1;
  const loaded = t >= ROWS + 1;
  const saving = t >= 12;
  const fallback = t >= 3;
  const capKey = t < 3 ? "scan" : t < 6 ? "bad" : t < 8 ? "fb" : t < 12 ? "ok" : "bak";
  const cap = {
    scan: "cargar(): se abren los 4 archivos con try-with-resources y se leen línea por línea. Cada línea viaja a ArchivoTexto, que la convierte en dato.",
    bad: "La 4.ª línea de ranking.txt está dañada (rojo): se avisa en el menú (archivo, línea y motivo), se descarta y se siguen leyendo las demás.",
    fb: "corpus_ciudades.txt no existe (borde punteado): no se cae el juego, se usan los datos iniciales (verde) y el archivo se vuelve a crear.",
    ok: "Repositorio entrega cada estructura: el grafo del mapa, el árbol de campaña, el ABB del ranking y la lista de nombres para Markov.",
    bak: "guardar(): antes de sobrescribir, cada archivo se copia a .bak (los marcos punteados de atrás). Si algo falla, queda el respaldo.",
  }[capKey];
  useCaption(cap, capKey);

  return (
    <Frame className="w-full max-w-6xl p-4 md:p-8">
      <svg viewBox="0 0 1000 490" className="w-full">
        {FILES.map((f, i) => {
          const y = Y0 + i * FH;
          return (
            <g key={i}>
              {/* .bak */}
              <g transform={`translate(34 ${y - 4})`}>
                <motion.rect width={190} height={86} rx={10} fill="#0a0a0a" stroke={f.col} strokeOpacity={0.35} strokeDasharray="3 3"
                  initial={false} animate={{ opacity: saving && !f.missing ? 1 : 0, x: saving && !f.missing ? -14 : 0, y: saving && !f.missing ? -8 : 0 }} transition={{ duration: 0.6 }} />
              </g>
              <rect x={40} y={y} width={190} height={86} rx={10} fill="#0d0d0d" stroke={f.missing && !(saving) ? "rgba(255,255,255,0.18)" : f.col + "66"}
                strokeDasharray={f.missing && !saving ? "5 4" : undefined} />
              <f.icon x={52} y={y + 10} width={16} height={16} color={f.col} strokeWidth={1.75} />
              {(f.missing ? (saving ? [6, 5, 7, 4, 6, 5] : []) : f.lines).map((w, r) => {
                const isScan = scan === r && !f.missing;
                const broken = f.broken === r;
                const dropped = broken && t > r;
                return (
                  <g key={r} transform={`translate(78 ${y + 12 + r * 11})`}>
                  <motion.rect height={6} rx={3} initial={false}
                    animate={{
                      width: w * 17,
                      fill: broken && t >= r ? C.red : isScan ? f.col : "rgba(255,255,255,0.18)",
                      x: dropped ? [0, 4, -4, 0, 70] : 0,
                      opacity: dropped && t > r + 2 ? 0 : 1,
                    }}
                    transition={{ duration: dropped ? 0.8 : 0.25 }} />
                  </g>
                );
              })}
              {f.broken !== undefined && t >= f.broken + 1 && t < f.broken + 4 && (
                <motion.g initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
                  <TriangleAlert x={238} y={y + 40} width={18} height={18} color={C.red} />
                </motion.g>
              )}
              {/* flujo hacia ArchivoTexto */}
              <path d={`M232 ${y + 43} C330 ${y + 43} 330 245 420 245`} fill="none" stroke={C.line} strokeWidth={1.25} />
              {scan >= 0 && !f.missing && f.broken !== scan && (
                <motion.circle key={"p" + t} r={3.5} fill={f.col} initial={{ offsetDistance: "0%" }} animate={{ offsetDistance: "100%" }} transition={{ duration: 0.45, ease: "easeIn" }}
                  style={{ offsetPath: `path("M232 ${y + 43} C330 ${y + 43} 330 245 420 245")`, filter: `drop-shadow(0 0 4px ${f.col})` }} />
              )}
            </g>
          );
        })}

        {/* DatosIniciales → corpus faltante */}
        <g>
          <rect x={250} y={418} width={110} height={44} rx={10} fill="#0d0d0d" stroke={C.green + "66"} />
          <Layers x={262} y={430} width={18} height={18} color={C.green} />
          {[0, 1, 2].map((k) => (
            <rect key={k} x={288} y={428 + k * 9} width={56 - k * 10} height={5} rx={2.5} fill="rgba(34,197,94,0.45)" />
          ))}
          <motion.path d="M250 440 C240 440 240 418 232 418" fill="none" stroke={C.green} strokeWidth={1.5} strokeDasharray="3 4" className="flow" initial={false} animate={{ opacity: fallback ? 1 : 0.15 }} />
        </g>

        {/* ArchivoTexto<D> */}
        <motion.g animate={{ scale: scan >= 0 ? [1, 1.02, 1] : 1 }} transition={{ duration: 0.42, repeat: scan >= 0 ? Infinity : 0 }} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <rect x={420} y={170} width={170} height={150} rx={14} fill="rgba(59,130,246,0.07)" stroke={C.blue} strokeOpacity={0.6} />
          <FileText x={436} y={184} width={18} height={18} color={C.blue} />
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x={436} y={220 + k * 30} width={138} height={22} rx={6} fill="#0b0b0b" stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
              <g transform={`translate(442 ${227 + k * 30})`}>
                <motion.rect height={8} rx={4} fill={C.blue} initial={false} animate={{ width: scan >= 0 ? [20, 110, 20] : 40, opacity: scan >= 0 ? 1 : 0.3 }}
                  transition={{ duration: 0.9, delay: k * 0.15, repeat: scan >= 0 ? Infinity : 0 }} />
              </g>
            </g>
          ))}
        </motion.g>

        {/* Repositorio */}
        <path d="M590 245 L680 245" stroke={C.lineStrong} strokeWidth={1.5} />
        <motion.path d="M590 245 L680 245" stroke={C.blue} strokeWidth={2} strokeDasharray="3 6" className="flow" initial={false} animate={{ opacity: loaded ? 1 : 0 }} />
        <rect x={680} y={205} width={80} height={80} rx={14} fill="#0d0d0d" stroke={C.amber + "88"} />
        <Database x={706} y={231} width={28} height={28} color={C.amber} strokeWidth={1.5} />

        {FILES.map((f, i) => {
          const y = 70 + i * 100;
          return (
            <g key={"o" + i}>
              <path d={`M760 245 C810 245 810 ${y + 20} 860 ${y + 20}`} fill="none" stroke={C.line} />
              <motion.path d={`M760 245 C810 245 810 ${y + 20} 860 ${y + 20}`} fill="none" stroke={f.col} strokeWidth={1.75} initial={false}
                animate={{ pathLength: loaded ? 1 : 0 }} transition={{ duration: 0.6, delay: loaded ? i * 0.12 : 0 }} />
              <motion.g initial={false} animate={{ opacity: loaded ? 1 : 0.2, x: loaded ? 0 : -8 }} transition={{ delay: loaded ? 0.3 + i * 0.12 : 0 }}>
                <rect x={860} y={y} width={72} height={40} rx={10} fill={f.col + "18"} stroke={f.col + "88"} />
                <f.out x={884} y={y + 8} width={24} height={24} color={f.col} strokeWidth={1.5} />
              </motion.g>
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}
