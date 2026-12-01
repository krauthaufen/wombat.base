// Compiled against the BUILT package (dist/*.d.ts, where @internal members are stripped), not against src: what a
// consumer writes must type-check with the published types. Run by `npm run typecheck:dist`.
import { V2f, V3f, V4f, V2d, V3d, V4d, V3i, V4i, V3l, M44d, M44f, Trafo3d, Similarity3d, Euclidean3d, Rot3d, Box3d, Hull3d, FastHull3d, Ray3d, Plane3d, Cell } from "../../dist/index.js";

export const a = new V4f(new V3f(1, 2, 3), 0);
export const b = new V4d(new V3d(1, 2, 3), 1);
export const c = new V4f(new V2f(1, 2), 3, 4);
export const d = new V3d(new V2d(1, 2), 3);
export const e = new V3f(1, new V2f(2, 3));
export const f = new V4i(new V3i(1, 2, 3), 4);
export const g = new V3d(new V3f(1, 2, 3));
export const h = new V3l(new V3i(1, 2, 3));
export const i = V3l.fromV3d(new V3d(1, 2, 3));
export const j = new M44f(M44d.identity);
export const k = new Similarity3d(2, new Euclidean3d(Rot3d.identity, new V3d(1, 2, 3)));
export const l = k.transformPos(new V3d(1, 0, 0));
export const m = new FastHull3d(new Hull3d(Box3d.unit)).intersects(Box3d.unit);
export const n = new Ray3d(V3d.zero, V3d.xAxis).transformed(Trafo3d.identity);
export const o = new Plane3d(V3d.zAxis, 0).transformed(Trafo3d.identity);
export const p = new Cell(new V3l(1n, 2n, 3n), 0);
export const q = V3d["+"](1, new V3d(1, 2, 3)).min(new V3d(0, 0, 0));
