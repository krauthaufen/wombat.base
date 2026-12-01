// A point against a shape, as Aardvark.Base's GeometryFun and Vec have it (SpecialPoints_auto.cs, Vector_auto.cs,
// Parallelism_auto.cs), on plain coordinates: V3d and V3f build their members of the same names on these. The
// shapes are read by their parts only (min/max, p0/p1/p2, origin/direction, normal/distance, center/radius), so
// that the vectors need not import the geometry classes that import them.

export type Triple = [number, number, number];
type P = { readonly x: number; readonly y: number; readonly z: number };

const sub = (a: P, b: P): Triple => [a.x - b.x, a.y - b.y, a.z - b.z];
const dot = (a: Triple, b: Triple): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Triple, b: Triple): Triple => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: Triple): number => Math.sqrt(dot(a, a));
const tri = (p: P): Triple => [p.x, p.y, p.z];
/** Aardvark.Base's Normalized: at length 1; a zero vector stays zero. */
const unit = (a: Triple): Triple => { const l = len(a); if (l === 0) return [0, 0, 0]; const s = 1 / l; return [a[0] * s, a[1] * s, a[2] * s]; };

export type ShapeKind = "box" | "line" | "triangle" | "cylinder" | "ray" | "plane" | "sphere";

// The shapes by their parts, for a vector type V (V3d: Box3d, Line3d, Triangle3d, Ray3d, Plane3d, Sphere3d, Cylinder3d).
export type BoxLike<V> = { readonly min: V; readonly max: V };
export type LineLike<V> = { readonly p0: V; readonly p1: V };
export type TriangleLike<V> = { readonly p0: V; readonly p1: V; readonly p2: V };
export type RayLike<V> = { readonly origin: V; readonly direction: V };
export type PlaneLike<V> = { readonly normal: V; readonly distance: number };
export type SphereLike<V> = { readonly center: V; readonly radius: number };
export type CylinderLike<V> = { readonly p0: V; readonly p1: V; readonly radius: number };
/** What GetClosestPointOn of a point takes. */
export type ClosestPointShape<V> = BoxLike<V> | LineLike<V> | TriangleLike<V> | RayLike<V> | PlaneLike<V> | SphereLike<V> | CylinderLike<V>;
/** What GetMinimalDistanceTo of a point takes. */
export type DistanceShape<V> = BoxLike<V> | LineLike<V> | TriangleLike<V> | RayLike<V> | PlaneLike<V>;

/** Which of Aardvark.Base's shapes a value is, by the parts it has. */
export function shapeKind(o: any): ShapeKind {
  if (o.min !== undefined && o.max !== undefined) return "box";
  if (o.p3 !== undefined) throw new Error("not a shape a point can be measured against");
  if (o.p0 !== undefined && o.p1 !== undefined) return o.p2 !== undefined ? "triangle" : o.radius !== undefined ? "cylinder" : "line";
  if (o.origin !== undefined && o.direction !== undefined) return "ray";
  if (o.normal !== undefined && typeof o.distance === "number") return "plane";
  if (o.center !== undefined && typeof o.radius === "number") return "sphere";
  throw new Error("not a shape a point can be measured against");
}

/** The closest point of the segment p0-p1, and its parameter in [0, 1]. */
export function closestPointOnLine(q: P, p0: P, p1: P): { point: Triple; t: number } {
  const dir = sub(p1, p0), p0q = sub(q, p0);
  let t = dot(p0q, dir);
  if (t <= 0) return { point: tri(p0), t: 0 };
  const denom = dot(dir, dir);
  if (t >= denom) return { point: tri(p1), t: 1 };
  t /= denom;
  return { point: [p0.x + t * dir[0], p0.y + t * dir[1], p0.z + t * dir[2]], t };
}

/** The closest point of the line through origin along direction, and its parameter. */
export function closestPointOnRay(q: P, origin: P, direction: P): { point: Triple; t: number } {
  const d = tri(direction);
  const t = dot(sub(q, origin), d) / dot(d, d);
  return { point: [origin.x + t * d[0], origin.y + t * d[1], origin.z + t * d[2]], t };
}

export function closestPointOnTriangle(q: P, p0: P, p1: P, p2: P): Triple {
  const e01 = sub(p1, p0), e02 = sub(p2, p0);
  const p0q = sub(q, p0);
  const d1 = dot(e01, p0q), d2 = dot(e02, p0q);
  if (d1 <= 0 && d2 <= 0) return tri(p0);
  const p1q = sub(q, p1);
  const d3 = dot(e01, p1q), d4 = dot(e02, p1q);
  if (d3 >= 0 && d4 <= d3) return tri(p1);
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const t = d1 / (d1 - d3);
    return [p0.x + t * e01[0], p0.y + t * e01[1], p0.z + t * e01[2]];
  }
  const p2q = sub(q, p2);
  const d5 = dot(e01, p2q), d6 = dot(e02, p2q);
  if (d6 >= 0 && d5 <= d6) return tri(p2);
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const t = d2 / (d2 - d6);
    return [p0.x + t * e02[0], p0.y + t * e02[1], p0.z + t * e02[2]];
  }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const t = (d4 - d3) / (d4 - d3 + (d5 - d6));
    return [p1.x + t * (p2.x - p1.x), p1.y + t * (p2.y - p1.y), p1.z + t * (p2.z - p1.z)];
  }
  const denom = 1 / (va + vb + vc);
  const v = vb * denom, w = vc * denom;
  return [p0.x + v * e01[0] + w * e02[0], p0.y + v * e01[1] + w * e02[1], p0.z + v * e01[2] + w * e02[2]];
}

/** GetClosestPointOn of a point for a box, line, ray, plane, sphere, cylinder or triangle. */
export function closestPointOn(q: P, o: any): Triple {
  switch (shapeKind(o)) {
    case "box": {
      const min = o.min as P, max = o.max as P;
      const c = tri(q);
      if (q.x < min.x) c[0] = min.x; if (q.x > max.x) c[0] = max.x;
      if (q.y < min.y) c[1] = min.y; if (q.y > max.y) c[1] = max.y;
      if (q.z < min.z) c[2] = min.z; if (q.z > max.z) c[2] = max.z;
      return c;
    }
    case "line": return closestPointOnLine(q, o.p0, o.p1).point;
    case "triangle": return closestPointOnTriangle(q, o.p0, o.p1, o.p2);
    case "ray": return closestPointOnRay(q, o.origin, o.direction).point;
    case "plane": {
      const n = o.normal as P, h = n.x * q.x + n.y * q.y + n.z * q.z - o.distance;
      return [q.x - h * n.x, q.y - h * n.y, q.z - h * n.z];
    }
    case "sphere": {
      const c = o.center as P, d = unit(sub(q, c)), r = o.radius as number;
      return [c.x + r * d[0], c.y + r * d[1], c.z + r * d[2]];
    }
    case "cylinder": {
      // The closest point of the axis, moved out to the shell.
      const p0 = o.p0 as P, p1 = o.p1 as P;
      const p = closestPointOnRay(q, p0, { x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z }).point;
      const d = unit([q.x - p[0], q.y - p[1], q.z - p[2]]), r = o.radius as number;
      return [p[0] + r * d[0], p[1] + r * d[1], p[2] + r * d[2]];
    }
  }
}

const sq = (x: number) => x * x;

export function distanceSquaredToBox(q: P, b: { min: P; max: P }): number {
  const min = b.min, max = b.max;
  return (q.x < min.x ? sq(min.x - q.x) : q.x > max.x ? sq(q.x - max.x) : 0)
       + (q.y < min.y ? sq(min.y - q.y) : q.y > max.y ? sq(q.y - max.y) : 0)
       + (q.z < min.z ? sq(min.z - q.z) : q.z > max.z ? sq(q.z - max.z) : 0);
}

export function distanceToLine(q: P, p0: P, p1: P): number {
  const p0p1 = sub(p1, p0), p0q = sub(q, p0);
  let t = dot(p0q, p0p1);
  if (t <= 0) return len(p0q);
  const denom = dot(p0p1, p0p1);
  if (t >= denom) return len(sub(q, p1));
  t /= denom;
  return len([p0q[0] - t * p0p1[0], p0q[1] - t * p0p1[1], p0q[2] - t * p0p1[2]]);
}

export function distanceToInfiniteLine(q: P, p0: P, p1: P): number {
  const p0p1 = sub(p1, p0), p0q = sub(q, p0);
  const t = dot(p0q, p0p1) / dot(p0p1, p0p1);
  return len([p0q[0] - t * p0p1[0], p0q[1] - t * p0p1[1], p0q[2] - t * p0p1[2]]);
}

/** GetMinimalDistanceTo of a point for a box, line, ray, plane or triangle. */
export function minimalDistanceTo(q: P, o: any): number {
  switch (shapeKind(o)) {
    case "box": return Math.sqrt(distanceSquaredToBox(q, o));
    case "line": return distanceToLine(q, o.p0, o.p1);
    case "ray": {
      const d = tri(o.direction as P), a = sub(q, o.origin);
      const c = cross(a, d);
      return Math.sqrt(dot(c, c) / dot(d, d));
    }
    case "plane": { const n = o.normal as P; return Math.abs(n.x * q.x + n.y * q.y + n.z * q.z - o.distance); }
    case "triangle": { const c = closestPointOnTriangle(q, o.p0, o.p1, o.p2); return len([c[0] - q.x, c[1] - q.y, c[2] - q.z]); }
    default: throw new Error("Aardvark.Base has no GetMinimalDistanceTo of a point for this shape");
  }
}

/** IsParallelTo without a tolerance: the cross product's sum of magnitudes is tiny. */
export function isParallel(u: P, v: P, tiny: number, round: (x: number) => number): boolean {
  const cx = round(round(u.y * v.z) - round(u.z * v.y)), cy = round(round(u.z * v.x) - round(u.x * v.z)), cz = round(round(u.x * v.y) - round(u.y * v.x));
  return round(Math.abs(cx) + Math.abs(cy) + Math.abs(cz)) < tiny;
}

/** IsParallelTo with a tolerance: the unit vectors are the same or opposite within it. */
export function isParallelWithin(u: P, v: P, epsilon: number): boolean {
  const a = unit(tri(u)), b = unit(tri(v));
  return len([a[0] - b[0], a[1] - b[1], a[2] - b[2]]) < epsilon || len([a[0] + b[0], a[1] + b[1], a[2] + b[2]]) < epsilon;
}

export function isOrthogonal(u: P, v: P, tiny: number, round: (x: number) => number): boolean {
  return Math.abs(round(round(round(u.x * v.x) + round(u.y * v.y)) + round(u.z * v.z))) < tiny;
}

export function crossOf(u: P, v: P): Triple { return cross(tri(u), tri(v)); }

export function axisAlignedNormal(v: P): Triple {
  const x = Math.abs(v.x), y = Math.abs(v.y), z = Math.abs(v.z);
  const axis: Triple = x < y ? (x < z ? [1, 0, 0] : [0, 0, 1]) : (y < z ? [0, 1, 0] : [0, 0, 1]);
  return unit(cross(tri(v), axis));
}

export function cubeMapped(v: P): Triple {
  const x = Math.abs(v.x), y = Math.abs(v.y), z = Math.abs(v.z);
  if (x > y) {
    if (x > z) { const s = 1 / x; return [Math.sign(v.x), v.y * s, v.z * s]; }
    const s = 1 / z; return [v.x * s, v.y * s, Math.sign(v.z)];
  }
  if (y > z) { const s = 1 / y; return [v.x * s, Math.sign(v.y), v.z * s]; }
  const s = 1 / z; return [v.x * s, v.y * s, Math.sign(v.z)];
}

export function cubeFaceCode(v: P): number {
  const x = Math.abs(v.x), y = Math.abs(v.y), z = Math.abs(v.z);
  let c: number, value: number;
  if (x > y) { if (x > z) { c = 0; value = v.x; } else { c = 2; value = v.z; } }
  else { if (y > z) { c = 1; value = v.y; } else { c = 2; value = v.z; } }
  return value < 0 ? c : c + 3;
}

/** The directions of the cube's faces by their code: -x, -y, -z, +x, +y, +z. */
export const cubeFaces: readonly Triple[] = [[-1, 0, 0], [0, -1, 0], [0, 0, -1], [1, 0, 0], [0, 1, 0], [0, 0, 1]];

export function reflect(v: P, n: P): Triple {
  const d = 2 * (v.x * n.x + v.y * n.y + v.z * n.z);
  return [v.x - d * n.x, v.y - d * n.y, v.z - d * n.z];
}

export function refract(v: P, n: P, eta: number): Triple {
  const t = v.x * n.x + v.y * n.y + v.z * n.z;
  const k = 1 - eta * eta * (1 - t * t);
  if (k < 0) return [0, 0, 0];
  const f = eta * t + Math.sqrt(k);
  return [eta * v.x - f * n.x, eta * v.y - f * n.y, eta * v.z - f * n.z];
}

export function angleBetween(x: P, y: P): number {
  return 2 * Math.atan2(len(sub(x, y)), len([x.x + y.x, x.y + y.y, x.z + y.z]));
}

export function angleBetweenFast(x: P, y: P): number {
  const d = x.x * y.x + x.y * y.y + x.z * y.z;
  return Math.acos(d < -1 ? -1 : d > 1 ? 1 : d);
}

/** phi (around z, from x) and theta (up from the xy plane). */
export function sphericalFromCartesian(v: P): [number, number] {
  return [Math.atan2(v.y, v.x), Math.atan2(v.z, Math.sqrt(v.x * v.x + v.y * v.y))];
}

/** The rounding of double arithmetic: none (single precision passes Math.fround). */
export const exact = (x: number): number => x;
