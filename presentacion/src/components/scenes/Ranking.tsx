"use client";

import { AnimatePresence, motion } from "motion/react";
import { Trophy } from "lucide-react";
import { useCaption } from "@/components/stage/Shell";
import { C } from "@/lib/data";
import { bstFrom, searchPath } from "@/lib/bst";
import { Frame, useBeats } from "@/components/stage/stage";
import { layoutBinary, spring, TreeView, type BNode } from "@/components/stage/primitives";

// Puntaje.compareTo: más puntos → más a la izquierda. El "máximo" del ABB es el PEOR puntaje.
const cmp = (a: number, b: number) => b - a;
const VALUES = [2475, 3390, 1350, 4100, 640, 1800, 2900, 300];
const CAP = 7;

type F = { list: number[]; hl: number[]; probe?: number; kill?: number; stack: number[]; out: number[]; cur?: number };
const FR: F[] = [];
{
  const list: number[] = [];
  for (const v of VALUES) {
    const root = bstFrom(list, cmp);
    const path = list.length ? searchPath(root, v, cmp) : [];
    path.forEach((_, i) => FR.push({ list: [...list], hl: path.slice(0, i + 1), probe: v, stack: [], out: [] }));
    list.push(v);
    FR.push({ list: [...list], hl: [], cur: v, stack: [], out: [] });
    if (list.length > CAP) {
      const worst = Math.min(...list);
      FR.push({ list: [...list], hl: [], kill: worst, stack: [], out: [] });
      FR.push({ list: [...list], hl: [], kill: worst, stack: [], out: [] });
      list.splice(list.indexOf(worst), 1);
      FR.push({ list: [...list], hl: [], stack: [], out: [] });
    }
  }
  // in-orden iterativo con Pila
  const root = bstFrom(list, cmp);
  const stack: BNode<number>[] = [];
  const out: number[] = [];
  let c: BNode<number> | null | undefined = root;
  while (c || stack.length) {
    while (c) {
      stack.push(c);
      FR.push({ list: [...list], hl: [], cur: c.data, stack: stack.map((s) => s.data), out: [...out] });
      c = c.l;
    }
    const n = stack.pop()!;
    out.push(n.data);
    FR.push({ list: [...list], hl: [], cur: n.data, stack: stack.map((s) => s.data), out: [...out] });
    c = n.r;
  }
  for (let i = 0; i < 6; i++) FR.push({ list: [...list], hl: [], stack: [], out: [...out] });
}

// Pasos: los 3 primeros puntajes · cada inserción siguiente · eliminar el peor · in-orden completo
const PLACED = FR.map((f, i) => (f.cur !== undefined && f.probe === undefined && f.stack.length === 0 && f.out.length === 0 && f.kill === undefined ? i : -1)).filter((i) => i >= 0);
const KILL_END = FR.findIndex((f, i) => i > 0 && FR[i - 1].kill !== undefined && f.kill === undefined);
const ENDS = [...PLACED.slice(2, VALUES.length), KILL_END, FR.length - 1];

export function Ranking() {
  const { t } = useBeats(ENDS, 600);
  const f = FR[t];
  const inorder = f.stack.length > 0 || f.out.length > 0;
  const cap =
    f.kill !== undefined
      ? `Hay ${f.list.length} puntajes y el tope es ${CAP}: se elimina el máximo del ABB, que es el PEOR puntaje (${f.kill}).`
      : f.probe !== undefined
        ? `Insertar ${f.probe}: se compara nodo por nodo. Si tiene más puntos va a la izquierda; si tiene menos, a la derecha.`
        : inorder
          ? f.out.length === 7 && f.stack.length === 0
            ? "Recorrido in-orden terminado: la tabla sale ordenada de mayor a menor sin ordenar nada aparte."
            : `In-orden con pila: se apila bajando a la izquierda; al desapilar, ese puntaje es el puesto ${Math.max(f.out.length, 1)} del ranking.`
          : f.cur !== undefined
            ? `${f.cur} quedó ubicado. Solo se recorrió un camino de la raíz hacia abajo: O(altura).`
            : "Árbol de puntajes listo.";
  useCaption(cap, f.kill !== undefined ? "k" + f.kill : f.probe !== undefined ? "p" + f.probe : inorder ? "o" + f.out.length + (f.stack.length ? "" : "x") : "c" + f.cur);
  const x0 = (660 - (f.list.length - 1) * 76) / 2;
  const nodes = layoutBinary(bstFrom(f.list, cmp), { dx: 76, dy: 78, x0, y0: 40 }).map((n) => ({ ...n, label: n.data }));

  return (
    <div className="grid w-full max-w-6xl items-stretch gap-5 lg:grid-cols-[1.7fr_auto_1fr]">
      <Frame className="flex flex-col items-center justify-center p-4 md:p-6">
        <div className="flex h-10 items-center">
          <AnimatePresence>
            {f.probe !== undefined && (
              <motion.div key={f.probe} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                className="rounded-full border border-amber-400/60 bg-amber-400/10 px-3 py-1 font-mono text-xs text-amber-200">
                {f.probe}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <TreeView nodes={nodes} r={22} fs={11} viewBox="0 0 660 320" className="w-full"
          look={(id) => {
            const v = +id;
            if (f.kill === v) return { color: C.red, ring: true };
            if (f.hl.includes(v)) return { color: f.hl[f.hl.length - 1] === v ? C.amber : "#3a2f12" };
            if (f.cur === v) return { color: f.stack.length || f.out.length ? (f.out.includes(v) ? C.blue : C.violet) : C.green, ring: true };
            if (f.out.includes(v)) return { color: "#163a6b" };
            if (f.stack.includes(v)) return { color: "#3b1f5c" };
            return {};
          }}
          edgeColor={(id) => (f.hl.includes(+id) ? C.amber : undefined)} />
      </Frame>
      <Frame className="flex w-full flex-col-reverse items-center gap-2 p-4 lg:w-28">
        <AnimatePresence>
          {f.stack.map((v) => (
            <motion.div key={v} layout initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={spring}
              className="flex h-9 w-full items-center justify-center rounded-lg border border-violet-500/50 bg-violet-500/10 font-mono text-xs text-white">
              {v}
            </motion.div>
          ))}
        </AnimatePresence>
      </Frame>
      <Frame className="flex flex-col gap-2 p-5">
        <Trophy className="mb-1 size-4 text-amber-400" strokeWidth={1.75} />
        <AnimatePresence>
          {f.out.map((v, i) => (
            <motion.div key={v} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={spring} className="flex items-center gap-2">
              <span className="w-4 font-mono text-[11px] text-white/30">{i + 1}</span>
              <div className="h-7 flex-1 overflow-hidden rounded-md bg-white/[0.03]">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(v / 4100) * 100}%` }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-full items-center justify-end rounded-md bg-gradient-to-r from-blue-600/40 to-blue-400/70 pr-2 font-mono text-[11px] text-white">
                  {v}
                </motion.div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </Frame>
    </div>
  );
}
