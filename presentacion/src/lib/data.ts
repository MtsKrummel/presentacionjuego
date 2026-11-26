// Datos reales del juego (copiados de RutaDeMapa-TUP/datos).

export type V = { id: string; x: number; y: number };
export type E = { from: string; to: string; w: number };
export type MapData = { vertices: V[]; edges: E[]; viewBox: string };

function parse(src: string, viewBox: string): MapData {
  const vertices: V[] = [];
  const edges: E[] = [];
  for (const raw of src.trim().split("\n")) {
    const p = raw.trim().split(";");
    if (p[0] === "V") vertices.push({ id: p[1], x: +p[2], y: +p[3] });
    if (p[0] === "A") edges.push({ from: p[1], to: p[2], w: +p[3] });
  }
  return { vertices, edges, viewBox };
}

export const MICROCENTRO = parse(
  `V;Plaza 25 de Mayo;360;320
V;Catedral;190;200
V;UTN;370;120
V;Casa de Gobierno;560;200
V;Fogón de los Arrieros;560;460
V;Hospital Perrando;170;460
A;Plaza 25 de Mayo;Catedral;4
A;Plaza 25 de Mayo;UTN;3
A;Plaza 25 de Mayo;Casa de Gobierno;5
A;Plaza 25 de Mayo;Fogón de los Arrieros;5
A;Plaza 25 de Mayo;Hospital Perrando;6
A;Catedral;Plaza 25 de Mayo;4
A;Catedral;UTN;7
A;Catedral;Hospital Perrando;7
A;UTN;Plaza 25 de Mayo;3
A;UTN;Catedral;7
A;UTN;Casa de Gobierno;8
A;UTN;Hospital Perrando;14
A;Casa de Gobierno;Plaza 25 de Mayo;5
A;Casa de Gobierno;UTN;8
A;Casa de Gobierno;Fogón de los Arrieros;5
A;Fogón de los Arrieros;Plaza 25 de Mayo;5
A;Fogón de los Arrieros;Casa de Gobierno;5
A;Fogón de los Arrieros;Hospital Perrando;8
A;Fogón de los Arrieros;UTN;14
A;Hospital Perrando;Plaza 25 de Mayo;6
A;Hospital Perrando;Fogón de los Arrieros;8
A;Hospital Perrando;Catedral;7`,
  "120 70 500 440",
);

export const RESISTENCIA = parse(
  `V;Plaza 25 de Mayo;335;350
V;Villa Río Negro;100;150
V;Laguna Argüello;300;110
V;UTN;460;150
V;Domo del Centenario;600;110
V;Catedral;210;260
V;Casa de Gobierno;460;260
V;Parque 2 de Febrero;600;290
V;Terminal de Ómnibus;90;430
V;Hospital Perrando;220;480
V;Fogón de los Arrieros;450;460
V;UNNE;610;490
A;Plaza 25 de Mayo;Catedral;2
A;Plaza 25 de Mayo;Casa de Gobierno;3
A;Plaza 25 de Mayo;Fogón de los Arrieros;4
A;Plaza 25 de Mayo;Hospital Perrando;5
A;Villa Río Negro;Laguna Argüello;6
A;Villa Río Negro;Catedral;6
A;Villa Río Negro;Terminal de Ómnibus;5
A;Laguna Argüello;Villa Río Negro;6
A;Laguna Argüello;UTN;5
A;Laguna Argüello;Catedral;3
A;Laguna Argüello;Plaza 25 de Mayo;11
A;UTN;Laguna Argüello;5
A;UTN;Domo del Centenario;5
A;UTN;Casa de Gobierno;5
A;Domo del Centenario;UTN;5
A;Domo del Centenario;Parque 2 de Febrero;5
A;Domo del Centenario;Casa de Gobierno;7
A;Catedral;Villa Río Negro;6
A;Catedral;Laguna Argüello;3
A;Catedral;Plaza 25 de Mayo;2
A;Catedral;Hospital Perrando;6
A;Casa de Gobierno;UTN;5
A;Casa de Gobierno;Domo del Centenario;7
A;Casa de Gobierno;Plaza 25 de Mayo;3
A;Casa de Gobierno;Parque 2 de Febrero;5
A;Parque 2 de Febrero;Domo del Centenario;5
A;Parque 2 de Febrero;Casa de Gobierno;5
A;Parque 2 de Febrero;UNNE;5
A;Terminal de Ómnibus;Villa Río Negro;5
A;Terminal de Ómnibus;Hospital Perrando;6
A;Terminal de Ómnibus;Plaza 25 de Mayo;9
A;Hospital Perrando;Catedral;6
A;Hospital Perrando;Plaza 25 de Mayo;5
A;Hospital Perrando;Fogón de los Arrieros;4
A;Hospital Perrando;Terminal de Ómnibus;6
A;Fogón de los Arrieros;Plaza 25 de Mayo;4
A;Fogón de los Arrieros;UNNE;5
A;Fogón de los Arrieros;Hospital Perrando;4
A;UNNE;Parque 2 de Febrero;5
A;UNNE;Fogón de los Arrieros;5
A;UNNE;Casa de Gobierno;14`,
  "50 70 600 460",
);

// Campaña (pre-orden con '#'): nombre;segundos;multiplicador;niebla
export const CAMPANIA_PREORDEN = [
  "Primer viaje;60;1;0",
  "Paseo tranquilo;75;1;0",
  "Vuelta a casa;80;1;0",
  "Domingo;90;1;0",
  "#",
  "#",
  "Recuperación;70;1;10",
  "#",
  "#",
  "Segunda chance;60;1;10",
  "Repaso;60;2;10",
  "#",
  "#",
  "Revancha;50;2;20",
  "#",
  "#",
  "Hora pico;45;2;15",
  "Niebla ligera;45;2;25",
  "Atajo dudoso;50;2;25",
  "#",
  "#",
  "Niebla espesa;40;3;40",
  "#",
  "#",
  "Tormenta mágica;35;3;35",
  "Luna llena;35;3;45",
  "#",
  "#",
  "Gran final;30;4;50",
  "#",
  "#",
];

export type Etapa = { name: string; secs: number; mult: number; fog: number };

// Informe_Tecnico_Ruta_en_Mapa_Magico.docx §4 — Markov con distinto k (semilla 2026)
export const MARKOV_K = [
  { k: 1, contexts: 26, height: 10, sample: "Steguclar" },
  { k: 2, contexts: 198, height: 21, sample: "Cedrandelmara" },
  { k: 3, contexts: 568, height: 32, sample: "Centesol" },
  { k: 4, contexts: 1032, height: 41, sample: "Piedralba" },
];

export const C = {
  blue: "#3b82f6",
  blueSoft: "#60a5fa",
  green: "#22c55e",
  red: "#ef4444",
  amber: "#f59e0b",
  violet: "#a855f7",
  pink: "#ec4899",
  cyan: "#06b6d4",
  line: "rgba(255,255,255,0.12)",
  lineStrong: "rgba(255,255,255,0.28)",
  dim: "rgba(255,255,255,0.45)",
  fg: "#ededed",
  surface: "#0a0a0a",
};
