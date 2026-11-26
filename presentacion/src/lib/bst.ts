import type { BNode } from "@/components/stage/primitives";

/** ABB por inserción sucesiva; cmp(a,b) < 0 → a va a la izquierda. */
export function bstFrom(values: number[], cmp = (a: number, b: number) => a - b) {
  let root: BNode<number> | null = null;
  for (const v of values) {
    const node: BNode<number> = { id: String(v), data: v };
    if (!root) {
      root = node;
      continue;
    }
    let c: BNode<number> = root;
    for (;;) {
      if (cmp(v, c.data) < 0) {
        if (!c.l) { c.l = node; break; }
        c = c.l;
      } else {
        if (!c.r) { c.r = node; break; }
        c = c.r;
      }
    }
  }
  return root;
}

export function searchPath(root: BNode<number> | null, v: number, cmp = (a: number, b: number) => a - b) {
  const p: number[] = [];
  let c = root;
  while (c) {
    p.push(c.data);
    if (c.data === v) break;
    c = cmp(v, c.data) < 0 ? c.l ?? null : c.r ?? null;
  }
  return p;
}

export function inorder(root: BNode<number> | null | undefined, out: number[] = []) {
  if (!root) return out;
  inorder(root.l, out);
  out.push(root.data);
  inorder(root.r, out);
  return out;
}
