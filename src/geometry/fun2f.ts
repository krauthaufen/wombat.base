// Do not edit; generated from src/geometry/fun2d.ts by tools/mirror/gen-float.mjs.
// The 2D relations of Aardvark.Base's GeometryFun (IntersectionTests, SpecialPoints) on plain points, shared by
// the 2D geometry classes and the 2D vectors. Ported from Aardvark.Base 5.3.24. Not exported from the package:
// the classes offer these under Aardvark.Base's member names.

import { V2f } from "../vector/v2f.js";

/** Constant<double>.PositiveTinyValue. */
export const TINY = 4 * 1.1920928955078125e-7;
export const isTiny = (x: number, eps: number = TINY): boolean => Math.abs(x) < eps;
/** Fun.Sign: -1, 0 or 1. */
export const sign = (x: number): number => (x > 0 ? 1 : x < 0 ? -1 : 0);
export const nan2 = (): V2f => new V2f(NaN, NaN);

/** A point under a transform of any kind: the trafo types have transformPos, a rotation, scale, shift or M22 only transform. */
export function xformPos(t: any, p: V2f): V2f { return typeof t.transformPos === "function" ? t.transformPos(p) : t.transform(p); }
export function invXformPos(t: any, p: V2f): V2f { return typeof t.invTransformPos === "function" ? t.invTransformPos(p) : t.invTransform(p); }

/** Anything that takes a point somewhere: the trafo types (transformPos), or a Rot2f, Scale2f, Shift2f or M22f (transform). */
export type Transform2 = { transformPos(p: V2f): V2f } | { transform(p: V2f): V2f };
/** Anything that takes a point back: Euclidean2f, Similarity2f, Trafo2f (invTransformPos), or a Rot2f, Scale2f or Shift2f (invTransform). */
export type InvTransform2 = { invTransformPos(p: V2f): V2f } | { invTransform(p: V2f): V2f };

/** Points about a center (or the origin) times a factor or a factor per axis. */
export function scalePoint(p: V2f, center: V2f | undefined, scale: number | V2f): V2f {
  const sx = typeof scale === "number" ? scale : scale.x, sy = typeof scale === "number" ? scale : scale.y;
  return center === undefined ? new V2f(p.x * sx, p.y * sy) : new V2f(center.x + (p.x - center.x) * sx, center.y + (p.y - center.y) * sy);
}

// ---------------------------------------------------------------------------------------------- lines

export const leftValueOfDir = (p0: V2f, p1: V2f, v: V2f): number => v.x * (p0.y - p1.y) + v.y * (p1.x - p0.x);
export const rightValueOfDir = (p0: V2f, p1: V2f, v: V2f): number => v.x * (p1.y - p0.y) + v.y * (p0.x - p1.x);
export const leftValueOfPos = (p0: V2f, p1: V2f, p: V2f): number => (p.x - p0.x) * (p0.y - p1.y) + (p.y - p0.y) * (p1.x - p0.x);
export const rightValueOfPos = (p0: V2f, p1: V2f, p: V2f): number => (p.x - p0.x) * (p1.y - p0.y) + (p.y - p0.y) * (p0.x - p1.x);

/**
 * Line2f.IntersectsLine: where the segment a0-a1 meets the segment p0-p1; undefined when it does not. Parallel
 * segments meet only with `overlapping` (then the first shared point along a0-a1). With `absoluteEpsilon` the
 * segments are that much longer at both ends.
 */
export function lineIntersectsLine(a0: V2f, a1: V2f, p0: V2f, p1: V2f, overlapping: boolean = false, absoluteEpsilon?: number): V2f | undefined {
  const ax = a0.x - p0.x, ay = a0.y - p0.y;
  if (isTiny(ax * ax + ay * ay)) return p0;
  const ux = a1.x - a0.x, uy = a1.y - a0.y, vx = p1.x - p0.x, vy = p1.y - p0.y;
  const lu = Math.sqrt(ux * ux + uy * uy);
  const eu = absoluteEpsilon === undefined ? 0 : absoluteEpsilon / lu;
  const ev = absoluteEpsilon === undefined ? 0 : absoluteEpsilon / Math.sqrt(vx * vx + vy * vy);
  let cross = ux * vy - uy * vx;
  if (!isTiny(cross)) {
    cross = 1 / cross;
    const t0 = (ay * vx - ax * vy) * cross;
    if (t0 > 1 + eu || t0 < -eu) return undefined;
    const t1 = (ay * ux - ax * uy) * cross;
    if (t1 > 1 + ev || t1 < -ev) return undefined;
    return new V2f(a0.x + ux * t0, a0.y + uy * t0);
  }
  if (!overlapping) return undefined;
  const nx = ux / lu, ny = uy / lu;
  let r0 = (p0.x - a0.x) * nx + (p0.y - a0.y) * ny, r1 = (p1.x - a0.x) * nx + (p1.y - a0.y) * ny;
  if (r0 > r1) { const s = r0; r0 = r1; r1 = s; }
  const eps = absoluteEpsilon ?? 0;
  // Range1f.Intersects(range, eps, out result) of [0, lu] and [r0, r1].
  if (0 - eps > r1 || lu + eps < r0) return undefined;
  const min = Math.max(0, r0);
  return new V2f(a0.x + nx * min, a0.y + ny * min);
}

/** Ray2f.IntersectsLine(p0, p1): whether the ray's whole line separates the two points (or both lie on it). */
export function rayIntersectsLine(origin: V2f, direction: V2f, p0: V2f, p1: V2f): boolean {
  const nx = -direction.y, ny = direction.x;
  const d0 = nx * (p0.x - origin.x) + ny * (p0.y - origin.y);
  const d1 = nx * (p1.x - origin.x) + ny * (p1.y - origin.y);
  if (sign(d0) !== sign(d1)) return true;
  return isTiny(d0) && isTiny(d1);
}

/** Ray2f.IntersectsLine(p0, p1, overlapping, out t): the ray parameter where its line meets the segment. */
export function rayIntersectsLineT(origin: V2f, direction: V2f, p0: V2f, p1: V2f, overlapping: boolean = false): number | undefined {
  const ax = p0.x - origin.x, ay = p0.y - origin.y, ux = p1.x - p0.x, uy = p1.y - p0.y, vx = direction.x, vy = direction.y;
  const lv2 = vx * vx + vy * vy;
  let cross = ux * vy - uy * vx;
  const n = ay * ux - ax * uy;
  if (!isTiny(cross)) {
    cross = 1 / cross;
    const t0 = (ay * vx - ax * vy) * cross;
    return t0 >= 0 && t0 <= 1 ? n * cross : undefined;
  }
  if (isTiny(n) && overlapping) {
    const ta = (vx * ax + vy * ay) / lv2, tb = (vx * (p1.x - origin.x) + vy * (p1.y - origin.y)) / lv2;
    if ((ta < 0 && tb > 0) || (ta > 0 && tb < 0)) return 0;
    return ta >= 0 ? Math.min(ta, tb) : Math.max(ta, tb);
  }
  return undefined;
}

/** V2f.IsParallelTo(v): the cross product is tiny; with epsilon, the normalized vectors are equal or opposite within it. */
export function isParallel(u: V2f, v: V2f, epsilon?: number): boolean {
  if (epsilon === undefined) return isTiny(u.x * v.y - u.y * v.x);
  const lu = Math.sqrt(u.x * u.x + u.y * u.y), lv = Math.sqrt(v.x * v.x + v.y * v.y);
  const ux = u.x / lu, uy = u.y / lu, vx = v.x / lv, vy = v.y / lv;
  return Math.hypot(ux - vx, uy - vy) < epsilon || Math.hypot(ux + vx, uy + vy) < epsilon;
}

// ---------------------------------------------------------------------------------------------- distances and closest points

/** Vec.DistanceToLine: to the segment p0-p1. */
export function distanceToLine(q: V2f, p0: V2f, p1: V2f): number {
  const px = p1.x - p0.x, py = p1.y - p0.y, ax = q.x - p0.x, ay = q.y - p0.y;
  let t = ax * px + ay * py;
  if (t <= 0) return Math.sqrt(ax * ax + ay * ay);
  const l2 = px * px + py * py;
  if (t >= l2) return Math.hypot(q.x - p1.x, q.y - p1.y);
  t /= l2;
  return Math.hypot(ax - t * px, ay - t * py);
}

/** Vec.DistanceToInfiniteLine: to the line through p0 and p1. */
export function distanceToInfiniteLine(q: V2f, p0: V2f, p1: V2f): number {
  const px = p1.x - p0.x, py = p1.y - p0.y, ax = q.x - p0.x, ay = q.y - p0.y;
  const t = (ax * px + ay * py) / (px * px + py * py);
  return Math.hypot(ax - t * px, ay - t * py);
}

/** GetClosestPointOn(query, Line2f, out t): the closest point of the segment and its parameter. */
export function closestPointOnLine(q: V2f, p0: V2f, p1: V2f): { point: V2f; t: number } {
  const dx = p1.x - p0.x, dy = p1.y - p0.y;
  let t = (q.x - p0.x) * dx + (q.y - p0.y) * dy;
  if (t <= 0) return { point: p0, t: 0 };
  const l2 = dx * dx + dy * dy;
  if (t >= l2) return { point: p1, t: 1 };
  t /= l2;
  return { point: new V2f(p0.x + t * dx, p0.y + t * dy), t };
}

/** GetClosestPointTOn(query, Ray2f). */
export const closestPointTOnRay = (q: V2f, origin: V2f, direction: V2f): number =>
  ((q.x - origin.x) * direction.x + (q.y - origin.y) * direction.y) / (direction.x * direction.x + direction.y * direction.y);

/** GetClosestPointOnTriangle(query, a, b, c): the query itself when it lies inside. */
export function closestPointOnTriangle(q: V2f, a: V2f, b: V2f, c: V2f): V2f {
  const abx = b.x - a.x, aby = b.y - a.y, acx = c.x - a.x, acy = c.y - a.y;
  const d1 = abx * (q.x - a.x) + aby * (q.y - a.y), d2 = acx * (q.x - a.x) + acy * (q.y - a.y);
  if (d1 <= 0 && d2 <= 0) return a;
  const d3 = abx * (q.x - b.x) + aby * (q.y - b.y), d4 = acx * (q.x - b.x) + acy * (q.y - b.y);
  if (d3 >= 0 && d4 <= d3) return b;
  if (d1 * d4 - d3 * d2 <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return new V2f(a.x + v * abx, a.y + v * aby); }
  const d5 = abx * (q.x - c.x) + aby * (q.y - c.y), d6 = acx * (q.x - c.x) + acy * (q.y - c.y);
  if (d6 >= 0 && d5 <= d6) return c;
  if (d5 * d2 - d1 * d6 <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return new V2f(a.x + w * acx, a.y + w * acy); }
  if (d3 * d6 - d5 * d4 <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + (d5 - d6)); return new V2f(b.x + w * (c.x - b.x), b.y + w * (c.y - b.y)); }
  return q;
}

/** The closest of the closest points on a closed loop's edges (GetClosestPointOn for a quad or polygon). */
export function closestPointOnLoop(q: V2f, points: readonly V2f[]): V2f {
  let best = new V2f(Infinity, Infinity), bestD = Infinity;
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const c = closestPointOnLine(q, points[i]!, points[(i + 1) % n]!).point;
    const d = (c.x - q.x) * (c.x - q.x) + (c.y - q.y) * (c.y - q.y);
    if (i === 0 || d < bestD) { best = c; bestD = d; }
  }
  return best;
}

/** Ray2f.GetT: the parameter of a point on the ray. */
export const rayT = (origin: V2f, direction: V2f, p: V2f): number =>
  Math.abs(direction.x) > Math.abs(direction.y) ? (p.x - origin.x) / direction.x : (p.y - origin.y) / direction.y;

/** GetMinimalDistanceTo(Ray2f, Ray2f, out t0, out t1): the distance between two rays' lines and the parameters where it is taken. */
export function rayMinimalDistance(o0: V2f, d0: V2f, o1: V2f, d1: V2f): { distance: number; t0: number; t1: number } {
  const ax = o0.x - o1.x, ay = o0.y - o1.y;
  const l0 = Math.sqrt(d0.x * d0.x + d0.y * d0.y), l1 = Math.sqrt(d1.x * d1.x + d1.y * d1.y);
  const ux = d0.x / l0, uy = d0.y / l0, vx = d1.x / l1, vy = d1.y / l1;
  const d = ux * vx + uy * vy;
  let t0: number, t1: number;
  if (Math.abs(Math.abs(d) - 1) <= TINY) { t1 = 0; t0 = rayT(o0, d0, o1); }
  else {
    t1 = ((ax * ux + ay * uy) * d - (ax * vx + ay * vy)) / (d * d - 1);
    t0 = (t1 * d - (ax * ux + ay * uy)) / l0;
    t1 /= l1;
  }
  return { distance: Math.hypot(t1 * d1.x - ax - t0 * d0.x, t1 * d1.y - ay - t0 * d0.y), t0, t1 };
}

// ---------------------------------------------------------------------------------------------- containment

/** Triangle2f.Contains(V2f): inside or on the edges of a counter-clockwise triangle. */
export function triangleContains(p0: V2f, p1: V2f, p2: V2f, p: V2f): boolean {
  const v = new V2f(p.x - p0.x, p.y - p0.y);
  return leftValueOfDir(p0, p1, v) >= 0 && rightValueOfDir(p0, p2, v) >= 0 && leftValueOfPos(p1, p2, p) >= 0;
}

/** Quad2f.Contains(V2f): inside or on the edges of a counter-clockwise convex quad. */
export function quadContains(p0: V2f, p1: V2f, p2: V2f, p3: V2f, p: V2f): boolean {
  return leftValueOfPos(p0, p1, p) >= 0 && leftValueOfPos(p1, p2, p) >= 0 && leftValueOfPos(p2, p3, p) >= 0 && leftValueOfPos(p3, p0, p) >= 0;
}

function insideTriangleFlags(p0: V2f, p1: V2f, p2: V2f, p: V2f, t0In?: number): [number, number, number] {
  let t0 = t0In ?? sign((p0.y - p1.y) * (p.x - p0.x) + (p1.x - p0.x) * (p.y - p0.y));
  let t1 = sign((p1.y - p2.y) * (p.x - p1.x) + (p2.x - p1.x) * (p.y - p1.y));
  let t2 = sign((p2.y - p0.y) * (p.x - p2.x) + (p0.x - p2.x) * (p.y - p2.y));
  // As Aardvark.Base (which sets t1, not t0, for a point on the first edge).
  if (t0In === undefined && t0 === 0) t1 = 1;
  if (t1 === 0) t1 = 1;
  if (t2 === 0) t2 = 1;
  return [t0, t1, t2];
}

/** Polygon2f.Contains(V2f, CCW): by the signed fan of triangles from the first point; works for non-convex polygons. */
export function polygonContains(points: readonly V2f[], p: V2f, ccw: boolean = true): boolean {
  const pc = points.length;
  if (pc < 3) return false;
  let counter = 0;
  const p0 = points[0]!;
  let p1 = points[1]!, p2 = points[2]!;
  let f = insideTriangleFlags(p0, p1, p2, p);
  let cache = f[2];
  if (f[0] === f[1] && f[1] === f[2]) counter += f[0];
  for (let i = 3; i < pc; i++) {
    p1 = p2; p2 = points[i]!;
    f = insideTriangleFlags(p0, p1, p2, p, -cache);
    cache = f[2];
    if (f[0] === f[1] && f[1] === f[2]) counter += f[0];
  }
  return ccw ? counter > 0 : counter < 0;
}

// ---------------------------------------------------------------------------------------------- planes (lines by normal and distance)

export const planeHeight = (normal: V2f, distance: number, p: V2f): number => normal.x * p.x + normal.y * p.y - distance;

/** Plane2f.Divides: whether the points do not all lie on the same side (by the sign of their height). */
export function planeDivides(normal: V2f, distance: number, points: Iterable<V2f>): boolean {
  let first: number | undefined;
  for (const p of points) {
    const s = sign(planeHeight(normal, distance, p));
    if (first === undefined) first = s; else if (s !== first) return true;
  }
  return false;
}

/** Plane2f.Intersects(Plane2f, out point): where two lines given by normal and distance cross; undefined when parallel. */
export function planeIntersectsPlane(n0: V2f, d0: number, n1: V2f, d1: number): V2f | undefined {
  // Coefficients (n, -d) crossed.
  const x = n0.y * -d1 - -d0 * n1.y, y = -d0 * n1.x - n0.x * -d1, z = n0.x * n1.y - n0.y * n1.x;
  return isTiny(z) ? undefined : new V2f(x / z, y / z);
}

/** Ray2f.Plane2f: normal the direction turned a quarter left, through the origin. */
export const rayPlane = (origin: V2f, direction: V2f): { normal: V2f; distance: number } => {
  const normal = new V2f(-direction.y, direction.x);
  return { normal, distance: normal.x * origin.x + normal.y * origin.y };
};

// ---------------------------------------------------------------------------------------------- shapes against shapes

export function triangleIntersectsLine(t0: V2f, t1: V2f, t2: V2f, p0: V2f, p1: V2f): boolean {
  return triangleContains(t0, t1, t2, p0) || triangleContains(t0, t1, t2, p1)
    || lineIntersectsLine(t0, t1, p0, p1) !== undefined || lineIntersectsLine(t1, t2, p0, p1) !== undefined || lineIntersectsLine(t2, t0, p0, p1) !== undefined;
}

export function triangleIntersectsTriangle(a: readonly [V2f, V2f, V2f], b: readonly [V2f, V2f, V2f]): boolean {
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
    if (lineIntersectsLine(a[i]!, a[(i + 1) % 3]!, b[j]!, b[(j + 1) % 3]!) !== undefined) return true;
  return triangleContains(a[0], a[1], a[2], b[0]) || triangleContains(b[0], b[1], b[2], a[0]);
}

/** Quad2f.IntersectsLine: an end inside, or the segment (as the first line) meets an edge. */
export function quadIntersectsLine(q: readonly [V2f, V2f, V2f, V2f], p0: V2f, p1: V2f): boolean {
  if (quadContains(q[0], q[1], q[2], q[3], p0) || quadContains(q[0], q[1], q[2], q[3], p1)) return true;
  for (let i = 0; i < 4; i++) if (lineIntersectsLine(p0, p1, q[i]!, q[(i + 1) % 4]!) !== undefined) return true;
  return false;
}
