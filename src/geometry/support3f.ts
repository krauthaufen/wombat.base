// Do not edit; generated from src/geometry/support3d.ts by tools/mirror/gen-float.mjs.
// What the 3D geometry classes share when they mirror Aardvark.Base: its tolerance, a point under any of its
// transformation types, M44f.NormalFrame, boxes around points, the ray-triangle test of IntersectionTests_auto.cs
// and the polygon triangulation of SubPrimitives_auto.cs. No geometry class is imported here.

import { V3f } from "../vector/v3f.js";
import { M44f } from "../matrix/m44f.js";
import { Box3f } from "../box/box3f.js";
import type { M33f } from "../matrix/m33f.js";
import type { Rot3f } from "../rotation/rot3f.js";
import type { Scale3f } from "../trafo/scale3f.js";
import type { Shift3f } from "../trafo/shift3f.js";
import type { Euclidean3f } from "../trafo/euclidean3f.js";
import type { Similarity3f } from "../trafo/similarity3f.js";
import type { Affine3f } from "../trafo/affine3f.js";
import type { Trafo3f } from "../trafo/trafo3f.js";

/** Constant<double>.PositiveTinyValue: four machine epsilons. */
export const TINY = 4 * 1.1920928955078125e-7;
export const isTiny = (x: number): boolean => Math.abs(x) < TINY;
/** double.MaxValue, Aardvark.Base's "no limit" for ray parameters. */
export const MAX = 3.4028234663852886e+38;

/** Every type Aardvark.Base's Transformed takes; a Trafo3f applies its forward matrix. */
export type Transform3f = Trafo3f | M44f | M33f | Rot3f | Scale3f | Shift3f | Euclidean3f | Similarity3f | Affine3f;
/** The types Aardvark.Base's InvTransformed takes. */
export type InvertibleTransform3f = Rot3f | Scale3f | Shift3f | Euclidean3f | Similarity3f;

const isTrafo = (t: any): boolean => t.forward !== undefined && t.backward !== undefined;
const isMatrix = (t: any): boolean => t._data !== undefined && typeof t.transposedTransform === "function";

/** A point under a transformation (M33f: the matrix times the point). */
export function transformPos(t: Transform3f, p: V3f): V3f {
  const a = t as any;
  if (isTrafo(a)) return a.forward.transformPos(p);
  if (isMatrix(a)) return a._data.length === 9 ? a.transform(p) : a.transformPos(p);
  return typeof a.transformPos === "function" ? a.transformPos(p) : a.transform(p);
}

/** A direction under a transformation: without its translation. */
export function transformDir(t: Transform3f, v: V3f): V3f {
  const a = t as any;
  if (isTrafo(a)) return a.forward.transformDir(v);
  if (isMatrix(a)) return a._data.length === 9 ? a.transform(v) : a.transformDir(v);
  return typeof a.transformDir === "function" ? a.transformDir(v) : a.transform(v);
}

/** A point under the inverse of a transformation. */
export function invTransformPos(t: InvertibleTransform3f | Trafo3f, p: V3f): V3f {
  const a = t as any;
  if (isTrafo(a)) return a.backward.transformPos(p);
  if (typeof a.invTransformPos === "function") return a.invTransformPos(p);
  if (typeof a.invTransform === "function") return a.invTransform(p);
  const inverse = typeof a.inverse === "function" ? a.inverse() : a.inverse;
  return transformPos(inverse, p);
}

/** M44f.NormalFrame: the frame at origin whose z axis is normal, and its inverse. */
export function normalFrame(origin: V3f, normal: V3f): { local2global: M44f; global2local: M44f } {
  const x = Math.abs(normal.x), y = Math.abs(normal.y), z = Math.abs(normal.z);
  const min = x < y ? (x < z ? new V3f(1, 0, 0) : new V3f(0, 0, 1)) : (y < z ? new V3f(0, 1, 0) : new V3f(0, 0, 1));
  const xVec = unit(normal.cross(min));
  const yVec = unit(normal.cross(xVec));
  const zVec = unit(normal);
  const local2global = new M44f(
    xVec.x, yVec.x, zVec.x, origin.x,
    xVec.y, yVec.y, zVec.y, origin.y,
    xVec.z, yVec.z, zVec.z, origin.z,
    0, 0, 0, 1);
  // The rotation's transpose times the shift back to the origin.
  const tx = -origin.x, ty = -origin.y, tz = -origin.z;
  const global2local = new M44f(
    xVec.x, xVec.y, xVec.z, xVec.x * tx + xVec.y * ty + xVec.z * tz,
    yVec.x, yVec.y, yVec.z, yVec.x * tx + yVec.y * ty + yVec.z * tz,
    zVec.x, zVec.y, zVec.z, zVec.x * tx + zVec.y * ty + zVec.z * tz,
    0, 0, 0, 1);
  return { local2global, global2local };
}

const lower = (a: number, b: number) => (a < b ? a : b);
const upper = (a: number, b: number) => (a > b ? a : b);

/** The box around points (Aardvark.Base's Box3f of two to four points). */
export function boxOfPoints(...points: V3f[]): Box3f {
  let p = points[0]!;
  let minX = p.x, minY = p.y, minZ = p.z, maxX = p.x, maxY = p.y, maxZ = p.z;
  for (let i = 1; i < points.length; i++) {
    p = points[i]!;
    minX = lower(minX, p.x); minY = lower(minY, p.y); minZ = lower(minZ, p.z);
    maxX = upper(maxX, p.x); maxY = upper(maxY, p.y); maxZ = upper(maxZ, p.z);
  }
  return new Box3f(minX, minY, minZ, maxX, maxY, maxZ);
}

/** The box around two boxes. */
export function boxOfBoxes(a: Box3f, b: Box3f): Box3f {
  const a0 = a.min, a1 = a.max, b0 = b.min, b1 = b.max;
  return new Box3f(lower(a0.x, b0.x), lower(a0.y, b0.y), lower(a0.z, b0.z), upper(a1.x, b1.x), upper(a1.y, b1.y), upper(a1.z, b1.z));
}

/**
 * Where a ray meets the triangle at p0 with edges edge01 and edge02, as the ray's parameter in [tmin, tmax);
 * NaN when it does not (IntersectsTrianglePointAndEdges).
 */
export function rayTriangleT(origin: V3f, direction: V3f, p0: V3f, edge01: V3f, edge02: V3f, tmin: number, tmax: number): number {
  let plane = direction.cross(edge02);
  let det = edge01.dot(plane);
  if (det > -1e-4 && det < 1e-4) return NaN;
  const tv = origin.sub(p0);
  det = 1 / det;
  const u = tv.dot(plane) * det;
  if (u < 0 || u > 1) return NaN;
  plane = tv.cross(edge01);
  const v = direction.dot(plane) * det;
  if (v < 0 || u + v > 1) return NaN;
  const t = edge02.dot(plane) * det;
  if (t < tmin || t >= tmax) return NaN;
  return t;
}

// ── Polygons: non-concave parts and triangulation (SubPrimitives_auto.cs) ──

type XY = { x: number; y: number };

/** The height of p over the line from a to b: positive to its left (Line2f.Plane2f.Normalized.Height). */
function heightOver(a: XY, b: XY, p: XY): number {
  const nx = -(b.y - a.y), ny = b.x - a.x;
  const scale = Math.sqrt(nx * nx + ny * ny);
  const ux = nx / scale, uy = ny / scale;
  return ux * p.x + uy * p.y - (nx * a.x + ny * a.y) / scale;
}

/** Splits one non-concave polygon off the polygon the indices describe; null when none can be found. */
function nonConcaveSubPolygon(poly: XY[], indices: number[], eps: number): { sub: number[]; rest: number[] } | null {
  const count = indices.length;
  if (count <= 3) return { sub: indices, rest: [] };
  const addFun = (i: number) => (i + 1) % count;
  const subFun = (i: number) => (i + count - 1) % count;
  for (let vi = 0; vi < count; vi++) {
    let nowMinIndex = vi, nowMaxIndex = vi;
    let nowMinPoint = poly[indices[nowMinIndex]!]!;
    let nowMaxPoint = poly[indices[nowMaxIndex]!]!;
    let oldMinPoint = poly[indices[addFun(nowMinIndex)]!]!;
    let oldMaxPoint = poly[indices[subFun(nowMinIndex)]!]!;
    let subCount = 1;
    let add = true;
    for (let pass = 0, goodPass = 0; pass - goodPass < 3; pass++, add = !add) {
      const nextFun = add ? addFun : subFun;
      const lastIndex = add ? nowMinIndex : nowMaxIndex;
      const newIndex = add ? addFun(nowMaxIndex) : subFun(nowMinIndex);
      if (newIndex === lastIndex) return { sub: indices, rest: [] };
      const newPoint = poly[indices[newIndex]!]!;
      const hMax = heightOver(oldMaxPoint, nowMaxPoint, newPoint);
      const hMin = heightOver(oldMinPoint, nowMinPoint, newPoint);
      if (hMax >= -eps && hMin <= eps) {
        let good = true;
        if (nowMinIndex !== nowMaxIndex) {
          for (let i = nextFun(newIndex); i !== lastIndex; i = nextFun(i)) {
            const point = poly[indices[i]!]!;
            if (heightOver(nowMinPoint, nowMaxPoint, point) > -eps
                && heightOver(nowMaxPoint, newPoint, point) >= eps
                && heightOver(newPoint, nowMinPoint, point) >= eps) { good = false; break; }
          }
        }
        if (good) {
          if (add) { nowMaxIndex = newIndex; oldMaxPoint = nowMaxPoint; nowMaxPoint = newPoint; }
          else { nowMinIndex = newIndex; oldMinPoint = nowMinPoint; nowMinPoint = newPoint; }
          goodPass = pass;
          ++subCount;
        }
      }
    }
    if (subCount < 3) continue;
    const sub = new Array<number>(subCount);
    for (let i = 0, ni = nowMinIndex; i < subCount; i++, ni = addFun(ni)) sub[i] = indices[ni]!;
    const newCount = 2 + count - subCount;
    const rest = new Array<number>(newCount);
    for (let i = 0, ni = nowMaxIndex; i < newCount; i++, ni = addFun(ni)) rest[i] = indices[ni]!;
    return { sub, rest };
  }
  return null;
}

/** The non-concave polygons a planar polygon in 2D splits into, each as indices into its points. */
export function nonConcaveSubPolygons2d(poly: XY[], eps: number): number[][] {
  const list: number[][] = [];
  let indices = poly.map((_, i) => i);
  while (indices.length > 0) {
    const r = nonConcaveSubPolygon(poly, indices, eps);
    if (r === null) break; // a degenerate polygon that cannot be split
    indices = r.rest;
    if (r.sub.length < 3) continue;
    list.push(r.sub);
  }
  return list;
}

/** Twice the area of a polygon times its normal. */
export function doubleAreaNormal(points: ArrayLike<V3f>, count: number = points.length): V3f {
  if (count < 3) return new V3f(0, 0, 0);
  const p0 = points[0]!;
  let e0 = points[1]!.sub(p0);
  let nx = 0, ny = 0, nz = 0;
  for (let pi = 2; pi < count; pi++) {
    const e1 = points[pi]!.sub(p0);
    const c = e0.cross(e1);
    nx += c.x; ny += c.y; nz += c.z;
    e0 = e1;
  }
  return new V3f(nx, ny, nz);
}

/** The non-concave polygons a polygon in space splits into (seen along its normal), as indices into its points. */
export function nonConcaveSubPolygons(points: V3f[], eps: number): number[][] {
  const normal = doubleAreaNormal(points);
  const len2 = normal.lengthSquared();
  if (len2 < eps * eps) return [points.map((_, i) => i)];
  const { global2local } = normalFrame(new V3f(0, 0, 0), normal.mul(1 / Math.sqrt(len2)));
  return nonConcaveSubPolygons2d(points.map((p) => global2local.transformPos(p)), eps);
}

function simpleTriangulation(pia: number[], via: number[], tvi: number, tia: number[]): number {
  const fvi = via[pia[0]!]!;
  let vi1 = via[pia[1]!]!;
  const count = pia.length;
  for (let ii = 2; ii < count; ii++) {
    const vi0 = vi1;
    vi1 = via[pia[ii]!]!;
    tia[tvi] = fvi; tia[tvi + 1] = vi0; tia[tvi + 2] = vi1;
    tvi += 3;
  }
  return count - 2;
}

function triangulateNonConcave(ia: number[], via: number[], va: V3f[], edgeArray: V3f[], straightArray: boolean[], tvi: number, tia: number[]): number {
  const count = ia.length;
  if (count < 3) throw new RangeError("a polygon needs three points");
  if (count === 3) {
    tia[tvi] = via[ia[0]!]!; tia[tvi + 1] = via[ia[1]!]!; tia[tvi + 2] = via[ia[2]!]!;
    return 1;
  }
  let ii = 0;
  while (ii < ia.length && straightArray[ia[ii]!]) ii++;
  let bii = ii; ii = (ii + 1) % count;
  while (ii !== bii && !straightArray[ia[ii]!]) ii = (ii + 1) % count;
  if (ii === bii) return simpleTriangulation(ia, via, tvi, tia); // no straight corner
  bii = ii;
  let eii = ii;
  let straightCount = 0;
  while (straightArray[ia[ii]!]) { eii = ii; ii = (ii + 1) % count; ++straightCount; }
  if (count - straightCount < 3) return simpleTriangulation(ia, via, tvi, tia); // numeric problem
  let hii = ii, height = 0;
  const li = ia[eii]!;
  const edge = edgeArray[li]!;
  const vertex = va[via[li]!]!;
  let rightCount = 2;
  let rc = 2;
  ii = (ii + 1) % count;
  while (ii !== bii) {
    const i = ia[ii]!;
    const h = edge.cross(va[via[i]!]!.sub(vertex)).lengthSquared();
    ++rc;
    if (h > height) { height = h; hii = ii; rightCount = rc; }
    ii = (ii + 1) % count;
  }
  straightArray[ia[bii]!] = false;
  straightArray[ia[eii]!] = false;
  straightArray[ia[hii]!] = false;
  const leftCount = count - straightCount - rightCount + 3;
  const lia = new Array<number>(leftCount);
  ii = hii;
  for (let lii = 0; lii < leftCount; lii++, ii = (ii + 1) % count) lia[lii] = ia[ii]!;
  if (leftCount > 2) triangulateNonConcave(lia, via, va, edgeArray, straightArray, tvi, tia);
  tvi += 3 * (leftCount - 2);
  if (straightCount > 1) {
    const hvi = via[ia[hii]!]!;
    let vi1 = via[ia[bii]!]!;
    ii = bii;
    for (let sii = 0; sii < straightCount - 1; sii++) {
      ii = (ii + 1) % count;
      const vi0 = vi1;
      vi1 = via[ia[ii]!]!;
      tia[tvi] = hvi; tia[tvi + 1] = vi0; tia[tvi + 2] = vi1;
      tvi += 3;
    }
  }
  const ria = new Array<number>(rightCount);
  ii = eii;
  for (let rii = 0; rii < rightCount; rii++, ii = (ii + 1) % count) ria[rii] = ia[ii]!;
  if (rightCount > 2) triangulateNonConcave(ria, via, va, edgeArray, straightArray, tvi, tia);
  return count - 2;
}

/** Triangulates the non-concave polygon via (indices into va) into tia from tvi on; the number of triangles. */
function triangulationOfNonConcavePolygon(va: V3f[], via: number[], eps: number, tvi: number, tia: number[]): number {
  const count = via.length;
  if (count <= 2) throw new RangeError("a polygon needs three points");
  const straightArray = new Array<boolean>(count).fill(false);
  const normalizedEdgeArray = new Array<V3f>(count);
  const eps2 = eps * eps;
  const ea = new Array<V3f>(count);
  let oi = count - 1;
  let oldVertex = va[via[oi]!]!;
  for (let i = 0; i < count; i++) {
    const vertex = va[via[i]!]!;
    ea[oi] = vertex.sub(oldVertex);
    oi = i; oldVertex = vertex;
  }
  oi = count - 1;
  let oldEdge = unit(ea[oi]!);
  for (let i = 0; i < count; i++) {
    const edge = unit(ea[i]!);
    normalizedEdgeArray[oi] = oldEdge;
    straightArray[i] = edge.sub(oldEdge).lengthSquared() < eps2;
    oi = i; oldEdge = edge;
  }
  return triangulateNonConcave(via.map((_, i) => i), via, va, normalizedEdgeArray, straightArray, tvi, tia);
}

/** The triangles of a polygon that may be concave: three indices into its points per triangle. */
export function triangulationOfConcavePolygon(points: V3f[], eps: number): number[] {
  const tia = new Array<number>(3 * (points.length - 2)).fill(0);
  let tvi = 0;
  for (const pia of nonConcaveSubPolygons(points, eps)) tvi += 3 * triangulationOfNonConcavePolygon(points, pia, eps, tvi, tia);
  return tia;
}

/** Aardvark.Base's Normalized: the vector at length 1; a zero vector stays zero. */
export function unit(v: V3f): V3f {
  const l = v.length();
  if (l === 0) return new V3f(0, 0, 0);
  const s = 1 / l;
  return new V3f(v.x * s, v.y * s, v.z * s);
}
