import { C } from "@/lib/data";
import { Frame } from "@/components/stage/stage";

// Paquetes según el informe técnico (§1) y sus imports reales en src/.
// Regla del informe: las dependencias van en una sola dirección (hacia abajo);
// estructuras no depende de nadie y juego.reglas no conoce pantallas ni persistencia.
type P = { id: string; x: number; y: number; kit?: boolean; base?: boolean };
const P: P[] = [
  { id: "juego.pantallas", x: 450, y: 60 },
  { id: "motor (kit)", x: 180, y: 160, kit: true },
  { id: "persistencia", x: 720, y: 160 },
  { id: "juego.reglas", x: 450, y: 260 },
  { id: "grafos", x: 195, y: 360 },
  { id: "arboles", x: 365, y: 360 },
  { id: "markov", x: 535, y: 360 },
  { id: "tokens", x: 705, y: 360 },
  { id: "estructuras", x: 450, y: 460, base: true },
];
const E: [string, string][] = [
  ["juego.pantallas", "motor (kit)"],
  ["juego.pantallas", "persistencia"],
  ["juego.pantallas", "juego.reglas"],
  ["persistencia", "juego.reglas"],
  ["persistencia", "grafos"],
  ["persistencia", "arboles"],
  ["juego.reglas", "grafos"],
  ["juego.reglas", "arboles"],
  ["juego.reglas", "markov"],
  ["juego.reglas", "tokens"],
  ["markov", "arboles"],
  ["grafos", "estructuras"],
  ["arboles", "estructuras"],
  ["markov", "estructuras"],
  ["tokens", "estructuras"],
];
const byId = new Map(P.map((p) => [p.id, p]));
const H = 16;
const width = (id: string) => id.length * 7.8 + 34;

function curve(a: P, b: P) {
  if (a.y === b.y) {
    const s = Math.sign(b.x - a.x);
    return `M${a.x + (s * width(a.id)) / 2} ${a.y} L${b.x - (s * width(b.id)) / 2 - s * 4} ${b.y}`;
  }
  const y1 = a.y + H;
  const y2 = b.y - H - 4;
  const m = (y1 + y2) / 2;
  return `M${a.x} ${y1} C${a.x} ${m} ${b.x} ${m} ${b.x} ${y2}`;
}

export function Architecture() {
  return (
    <Frame className="w-full max-w-6xl p-4 md:p-8">
      <svg viewBox="0 0 900 500" className="w-full">
        <defs>
          <marker id="dep" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1L9 5L0 9z" fill="rgba(255,255,255,0.4)" />
          </marker>
        </defs>
        {E.map(([a, b]) => (
          <path key={a + b} d={curve(byId.get(a)!, byId.get(b)!)} fill="none" stroke={C.lineStrong} strokeWidth={1.25} markerEnd="url(#dep)" />
        ))}
        {P.map((p) => {
          const w = width(p.id);
          return (
            <g key={p.id} transform={`translate(${p.x} ${p.y})`}>
              <rect x={-w / 2} y={-H} width={w} height={H * 2} rx={8}
                fill={p.base ? "rgba(59,130,246,0.12)" : "#0d0d0d"}
                stroke={p.base ? C.blue : p.kit ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.3)"}
                strokeWidth={1.25} strokeDasharray={p.kit ? "4 3" : undefined} />
              <text y={4.5} textAnchor="middle" fontSize={13} className={p.kit ? "fill-white/55 font-mono" : "fill-white/90 font-mono"}>{p.id}</text>
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}
