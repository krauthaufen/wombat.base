// Ray3d — origin + direction. Direction is unit-length by convention
// (factories normalise) but not enforced; some intersection routines
// rely on |direction| = 1, others (slab box test) parameterise by
// direction-scaled t.
//
// Every `intersection(...)` method returns the **ray parameter `t`**
// (a single `number`) of the first hit, or `undefined` on miss.
// "First hit" means: the smallest `t >= 0`. For volumes (sphere,
// box), if the ray's origin is inside the volume, the entry `t` is
// negative and the exit `t` is returned instead. Use `ray.pointAt(t)`
// to recover the hit point.

import { V3d } from "../vector/v3d.js";
import { Sphere3d } from "./sphere3d.js";
import { Triangle3d } from "./triangle3d.js";
import { Box3d } from "../box/box3d.js";
import { Plane3d } from "./plane3d.js";
import { Quad3d } from "./quad3d.js";
import { Circle3d } from "./circle3d.js";
import { Polygon3d } from "./polygon3d.js";
import { Line3d } from "./line3d.js";
import { combineHash } from "../internal/hash.js";
import { TINY, MAX, isTiny, rayTriangleT, triangulationOfConcavePolygon, transformPos, transformDir, boxOfPoints, type Transform3d, unit } from "./support3d.js";

type RayHittable3d =
  | Sphere3d | Triangle3d | Box3d | Plane3d
  | Quad3d | Circle3d | Polygon3d;

export class Ray3d {
  readonly origin: V3d;
  readonly direction: V3d;

  constructor(origin: V3d, direction: V3d) {
    this.origin = origin;
    this.direction = direction;
  }

  /** Ray from `from` to `to`, unit direction. */
  static fromPoints(from: V3d, to: V3d): Ray3d {
    return new Ray3d(from, to.sub(from).normalize());
  }

  pointAt(t: number): V3d {
    return this.origin.add(this.direction.mul(t));
  }

  /**
   * Closest point on the **infinite line** through this ray to `p`.
   * Allows negative `t` (i.e. behind the origin). Use
   * {@link closestPointOnRay} to clamp to the half-infinite ray.
   */
  closestPoint(p: V3d): V3d {
    const t = p.sub(this.origin).dot(this.direction) / this.direction.lengthSquared();
    return this.pointAt(t);
  }

  /**
   * Closest point on the **half-infinite ray** (t >= 0) to `p`. Points
   * "behind" the ray's origin clamp to the origin itself.
   */
  closestPointOnRay(p: V3d): V3d {
    let t = p.sub(this.origin).dot(this.direction) / this.direction.lengthSquared();
    if (t < 0) t = 0;
    return this.pointAt(t);
  }

  /** Unsigned distance from the (infinite) line of this ray to `p`. */
  distance(p: V3d): number {
    return p.sub(this.closestPoint(p)).length();
  }

  /**
   * Returns the ray parameter `t` of the first hit (smallest `t >= 0`),
   * or `undefined` on miss. For volumes (Sphere3d, Box3d), an origin
   * inside the volume yields the exit `t` (since the entry is
   * behind, with `t < 0`).
   *
   * - Sphere3d: analytic quadratic.
   * - Triangle3d: Möller–Trumbore.
   * - Box3d: slab method.
   * - Plane3d: parametric, undefined when parallel.
   * - Quad3d: nearest hit across the two diagonal triangles.
   * - Circle3d: hit on the supporting plane within the disk.
   * - Polygon3d: nearest hit across a fan-triangulation around `points[0]`.
   */
  intersection(other: RayHittable3d): number | undefined {
    if (other instanceof Sphere3d) return rayIntersectSphere(this, other);
    if (other instanceof Triangle3d) return rayIntersectTriangle(this, other);
    if (other instanceof Box3d) return rayIntersectBox(this, other);
    if (other instanceof Plane3d) return rayIntersectPlane(this, other);
    if (other instanceof Quad3d) return rayIntersectQuad(this, other);
    if (other instanceof Circle3d) return rayIntersectCircle(this, other);
    if (other instanceof Polygon3d) return rayIntersectPolygon(this, other);
    return undefined;
  }

  /**
   * With the shape alone (sphere, triangle, box, plane, quad, circle, polygon): whether {@link intersection}
   * finds a hit at t >= 0. Aardvark.Base's other forms:
   * - a Line3d or Ray3d (and a tolerance, four machine epsilons by default): they come closer than the tolerance;
   * - a triangle, quad or polygon with (tmin, tmax): the ray meets it at a parameter in [tmin, tmax);
   * - a polygon with its triangulation (three indices per triangle) and (tmin, tmax);
   * - a sphere with (tmin, tmax): the ray's part between the two parameters (and not before its origin) meets it.
   */
  intersects(other: Line3d | Ray3d, absoluteEpsilon?: number): boolean;
  intersects(other: Triangle3d | Quad3d | Polygon3d | Sphere3d, tmin: number, tmax: number): boolean;
  intersects(other: Polygon3d, triangulation: ArrayLike<number>, tmin: number, tmax: number): boolean;
  intersects(other: RayHittable3d): boolean;
  intersects(other: RayHittable3d | Line3d | Ray3d, a?: number | ArrayLike<number>, b?: number, c?: number): boolean {
    if (other instanceof Line3d) return this.getMinimalDistanceTo(other) < ((a as number | undefined) ?? TINY);
    if (other instanceof Ray3d) return this.minimalDistanceToRay(other).distance < ((a as number | undefined) ?? TINY);
    if (a === undefined) {
      // Aardvark.Base: with no interval the whole line counts, both ways from the origin; a plane is hit unless parallel.
      if (other instanceof Plane3d) return !other.normal.isOrthogonalTo(this.direction);
      if (other instanceof Triangle3d || other instanceof Quad3d || other instanceof Sphere3d) return this.intersects(other, -Number.MAX_VALUE, Number.MAX_VALUE);
      return this.intersection(other) !== undefined;
    }
    if (other instanceof Polygon3d && typeof a !== "number") return this.intersectsPolygon(other.points, a, b!, c!);
    if (other instanceof Sphere3d) {
      const tmin = a as number, tmax = b!;
      let t = this.direction.dot(other.center.sub(this.origin)) / this.direction.lengthSquared();
      if (t < 0) t = 0;
      if (t < tmin) t = tmin;
      if (t > tmax) t = tmax;
      return this.origin.add(this.direction.mul(t)).sub(other.center).lengthSquared() <= other.radius * other.radius;
    }
    return this.intersectsAt(other as Triangle3d | Quad3d | Polygon3d, a as number, b!) !== undefined;
  }

  /**
   * The ray parameter at which this ray (as a whole line, unless limited by tmin and tmax) meets a triangle, quad,
   * polygon (in [tmin, tmax)) or plane; undefined when it does not. The value Aardvark.Base's Intersects returns
   * through its out parameter.
   */
  intersectsAt(other: Triangle3d | Quad3d | Polygon3d | Plane3d, tmin: number = -MAX, tmax: number = MAX): number | undefined {
    const o = this.origin, d = this.direction;
    let t = NaN;
    if (other instanceof Triangle3d) t = rayTriangleT(o, d, other.p0, other.p1.sub(other.p0), other.p2.sub(other.p0), tmin, tmax);
    else if (other instanceof Quad3d) {
      const edge02 = other.p2.sub(other.p0);
      t = rayTriangleT(o, d, other.p0, other.p1.sub(other.p0), edge02, tmin, tmax);
      if (Number.isNaN(t)) t = rayTriangleT(o, d, other.p0, edge02, other.p3.sub(other.p0), tmin, tmax);
    } else if (other instanceof Polygon3d) {
      const pts = other.points as V3d[];
      const tris = triangulationOfConcavePolygon(pts, 1e-5);
      for (let i = 0; i < tris.length && Number.isNaN(t); i += 3) t = this.intersectsTriangleAt(pts[tris[i]!]!, pts[tris[i + 1]!]!, pts[tris[i + 2]!]!, tmin, tmax) ?? NaN;
    } else {
      const dot = d.dot(other.normal);
      if (!isTiny(dot)) t = -(other.normal.dot(o) - other.distance) / dot;
    }
    return Number.isNaN(t) ? undefined : t;
  }

  // ── Aardvark.Base's Ray3d ──

  /** The ray from origin whose direction reaches target at t = 1 (not normalised). */
  static fromEndPoints(origin: V3d, target: V3d): Ray3d { return new Ray3d(origin, target.sub(origin)); }
  static get invalid(): Ray3d { return new Ray3d(new V3d(NaN, NaN, NaN), new V3d(0, 0, 0)); }
  /** A ray is valid when its direction is not zero. */
  get isValid(): boolean { const d = this.direction; return d.x !== 0 || d.y !== 0 || d.z !== 0; }
  get isInvalid(): boolean { return !this.isValid; }
  get anyNaN(): boolean { return this.origin.anyNaN || this.direction.anyNaN; }
  /** The segment from the origin to origin + direction. */
  get line3d(): Line3d { return new Line3d(this.origin, this.origin.add(this.direction)); }
  get reversed(): Ray3d { return new Ray3d(this.origin, this.direction.neg()); }
  get normalized(): Ray3d { return new Ray3d(this.origin, unit(this.direction)); }
  get boundingBox3d(): Box3d { return boxOfPoints(this.origin, this.direction.add(this.origin)); }

  getPointOnRay(t: number): V3d { return this.origin.add(this.direction.mul(t)); }

  /** The parameter of a point on the ray, read off the direction's largest component. */
  getT(p: V3d): number {
    const v = p.sub(this.origin), dir = this.direction;
    const dx = Math.abs(dir.x), dy = Math.abs(dir.y), dz = Math.abs(dir.z);
    if (dx > dy) return dx > dz ? v.x / dir.x : v.z / dir.z;
    return dy > dz ? v.y / dir.y : v.z / dir.z;
  }

  /** The parameter of the ray's point closest to p. */
  getTOfProjectedPoint(p: V3d): number { return p.sub(this.origin).dot(this.direction) / this.direction.lengthSquared(); }

  angleBetweenFast(r: Ray3d): number { return this.direction.angleBetweenFast(r.direction); }
  angleBetween(r: Ray3d): number { return this.direction.angleBetween(r.direction); }

  lexicalCompare(other: Ray3d): number {
    const cmp = this.origin.lexicalCompare(other.origin);
    return cmp !== 0 ? cmp : this.direction.lexicalCompare(other.direction);
  }

  approximateEquals(other: Ray3d, tolerance: number = TINY): boolean {
    return this.origin.approximateEquals(other.origin, tolerance) && this.direction.approximateEquals(other.direction, tolerance);
  }

  /** Whether the ray meets the triangle p0, p1, p2 at a parameter in [tmin, tmax). */
  intersectsTriangle(p0: V3d, p1: V3d, p2: V3d, tmin: number, tmax: number): boolean { return this.intersectsTriangleAt(p0, p1, p2, tmin, tmax) !== undefined; }
  /** The parameter at which the ray meets the triangle, within [tmin, tmax); undefined when it does not. */
  intersectsTriangleAt(p0: V3d, p1: V3d, p2: V3d, tmin: number, tmax: number): number | undefined {
    return this.intersectsTrianglePointAndEdgesAt(p0, p1.sub(p0), p2.sub(p0), tmin, tmax);
  }
  /** The same for a triangle given as a corner and the two edges leaving it. */
  intersectsTrianglePointAndEdges(p0: V3d, edge01: V3d, edge02: V3d, tmin: number, tmax: number): boolean {
    return this.intersectsTrianglePointAndEdgesAt(p0, edge01, edge02, tmin, tmax) !== undefined;
  }
  intersectsTrianglePointAndEdgesAt(p0: V3d, edge01: V3d, edge02: V3d, tmin: number, tmax: number): number | undefined {
    const t = rayTriangleT(this.origin, this.direction, p0, edge01, edge02, tmin, tmax);
    return Number.isNaN(t) ? undefined : t;
  }
  /** Whether the ray meets the quad p0..p3 (as the triangles p0 p1 p2 and p0 p2 p3) in [tmin, tmax). */
  intersectsQuad(p0: V3d, p1: V3d, p2: V3d, p3: V3d, tmin: number, tmax: number): boolean {
    const edge02 = p2.sub(p0);
    return this.intersectsTrianglePointAndEdges(p0, p1.sub(p0), edge02, tmin, tmax)
        || this.intersectsTrianglePointAndEdges(p0, edge02, p3.sub(p0), tmin, tmax);
  }
  /** Whether the ray meets the polygon of the vertices in [tmin, tmax); with a triangulation, three indices per triangle. */
  intersectsPolygon(vertices: ArrayLike<V3d>, tmin: number, tmax: number): boolean;
  intersectsPolygon(vertices: ArrayLike<V3d>, triangulation: ArrayLike<number>, tmin: number, tmax: number): boolean;
  intersectsPolygon(vertices: ArrayLike<V3d>, a: number | ArrayLike<number>, b: number, c?: number): boolean {
    if (typeof a === "number") return this.intersectsAt(new Polygon3d(Array.from(vertices)), a, b) !== undefined;
    for (let i = 0; i < a.length; i += 3) if (this.intersectsTriangle(vertices[a[i]!]!, vertices[a[i + 1]!]!, vertices[a[i + 2]!]!, b, c!)) return true;
    return false;
  }

  /** Where the ray's line meets the plane; (Infinity, Infinity, Infinity) when it is parallel to it. */
  intersect(plane: Plane3d): V3d {
    const dot = this.direction.dot(plane.normal);
    if (isTiny(dot)) return new V3d(Infinity, Infinity, Infinity);
    return this.getPointOnRay(-(plane.normal.dot(this.origin) - plane.distance) / dot);
  }

  /** The point halfway between the closest points of the two rays' lines. */
  getMiddlePoint(ray1: Ray3d): V3d {
    const a = this.origin.sub(ray1.origin);
    const u = unit(this.direction), v = unit(ray1.direction);
    const uDotv = u.dot(v);
    const my = (a.dot(u) * uDotv - a.dot(v)) / (uDotv * uDotv - 1);
    const la = my * uDotv - a.dot(u);
    return this.origin.add(u.mul(la)).add(ray1.origin.add(v.mul(my))).mul(0.5);
  }

  /** The point of this ray's line closest to a point; for a ray, the point of that other ray's line closest to this one. */
  getClosestPointOn(query: V3d | Ray3d): V3d {
    if (query instanceof V3d) return query.getClosestPointOn(this);
    const a = this.origin.sub(query.origin);
    const u = unit(this.direction), v = unit(query.direction);
    const uDotv = u.dot(v);
    const n = uDotv * uDotv - 1;
    if (!isTiny(Math.abs(n))) return query.origin.add(v.mul((a.dot(u) * uDotv - a.dot(v)) / n));
    return query.origin;
  }

  /** The distance between this ray's line and another one's, and the parameters of the closest points on both. */
  minimalDistanceToRay(ray1: Ray3d): { distance: number; t0: number; t1: number } {
    const a = this.origin.sub(ray1.origin);
    const u = unit(this.direction), v = unit(ray1.direction);
    const uDotv = u.dot(v);
    let t0: number, t1: number;
    if (Math.abs(Math.abs(uDotv) - 1) <= TINY) { // parallel
      t1 = 0;
      t0 = this.getTOfProjectedPoint(ray1.origin);
    } else {
      t1 = (a.dot(u) * uDotv - a.dot(v)) / (uDotv * uDotv - 1);
      t0 = (t1 * uDotv - a.dot(u)) / this.direction.length();
      t1 = t1 / ray1.direction.length();
    }
    return { distance: ray1.direction.mul(t1).sub(a).sub(this.direction.mul(t0)).length(), t0, t1 };
  }

  /** The distance of this ray's line to a point, a segment, or another ray's line. */
  getMinimalDistanceTo(other: V3d | Line3d | Ray3d): number {
    if (other instanceof V3d) return other.getMinimalDistanceTo(this);
    if (other instanceof Ray3d) return this.minimalDistanceToRay(other).distance;
    const r1 = new Ray3d(other.p0, other.p1.sub(other.p0));
    const { distance, t1 } = this.minimalDistanceToRay(r1);
    if (t1 >= 0 && t1 <= 1) return distance;
    return r1.getPointOnRay(t1 < 0 ? 0 : 1).getMinimalDistanceTo(this);
  }

  /** The direction is orthogonal to a vector or another ray's direction; for a plane: the ray is normal to it. */
  isOrthogonalTo(other: V3d | Ray3d | Plane3d): boolean {
    if (other instanceof V3d) return this.direction.isOrthogonalTo(other);
    if (other instanceof Ray3d) return this.direction.isOrthogonalTo(other.direction);
    return this.direction.isParallelTo(other.normal);
  }

  /** The direction is parallel to a vector or another ray's direction (within epsilon, when given); for a plane: the ray runs along it. */
  isParallelTo(other: V3d | Ray3d | Plane3d, epsilon?: number): boolean {
    if (other instanceof V3d) return this.direction.isParallelTo(other, epsilon);
    if (other instanceof Ray3d) return this.direction.isParallelTo(other.direction, epsilon);
    return this.direction.isOrthogonalTo(other.normal);
  }

  /**
   * Closest pair between this ray (t1 >= 0) and a line segment
   * (t2 in [0, 1]). Standard skew-lines minimisation; for parallel
   * configurations any consistent closest pair is returned.
   */
  closestPoints(other: Line3d): { p1: V3d; p2: V3d; t1: number; t2: number; distance: number } {
    const d1 = this.direction;
    const d2 = other.direction();
    const r = this.origin.sub(other.p0);
    const a = d1.lengthSquared();
    const e = d2.lengthSquared();
    const b = d1.dot(d2);
    const c = d1.dot(r);
    const f = d2.dot(r);
    const EPS = 1e-30;
    let t1: number, t2: number;
    if (a <= EPS && e <= EPS) {
      t1 = 0; t2 = 0;
    } else if (a <= EPS) {
      t1 = 0;
      t2 = clamp01(f / e);
    } else if (e <= EPS) {
      t2 = 0;
      t1 = Math.max(0, -c / a);
    } else {
      const denom = a * e - b * b;
      if (Math.abs(denom) < EPS) {
        // parallel: choose t1 = 0
        t1 = 0;
        t2 = clamp01(f / e);
      } else {
        t1 = (b * f - c * e) / denom;
        t2 = (a * f - b * c) / denom;
      }
      // clamp t2 to [0, 1] then recompute t1
      if (t2 < 0) {
        t2 = 0;
        t1 = -c / a;
      } else if (t2 > 1) {
        t2 = 1;
        t1 = (b - c) / a;
      }
      // clamp t1 to [0, ∞) then recompute t2
      if (t1 < 0) {
        t1 = 0;
        t2 = clamp01(f / e);
      }
    }
    const p1 = this.origin.add(d1.mul(t1));
    const p2 = other.p0.add(d2.mul(t2));
    return { p1, p2, t1, t2, distance: p1.distance(p2) };
  }

  /** The ray under a transformation: its origin as a point, its direction as a direction. */
  transformed(t: Transform3d): Ray3d {
    return new Ray3d(transformPos(t, this.origin), transformDir(t, this.direction));
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Ray3d)) return false;
    return this.origin.equals(other.origin) && this.direction.equals(other.direction);
  }

  approxEqual(other: Ray3d, eps: number): boolean {
    return this.origin.approxEqual(other.origin, eps) && this.direction.approxEqual(other.direction, eps);
  }

  getHashCode(): number {
    return combineHash(this.origin.getHashCode(), this.direction.getHashCode());
  }

  toString(): string {
    return `Ray3d(o=${this.origin.toString()}, d=${this.direction.toString()})`;
  }
}

function clamp01(x: number): number {
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

/** First non-negative t along [tMin, tMax], or undefined if both are negative. */
function firstNonNegative(tMin: number, tMax: number): number | undefined {
  if (tMax < 0) return undefined;
  return tMin >= 0 ? tMin : tMax;
}

function rayIntersectSphere(ray: Ray3d, sphere: Sphere3d): number | undefined {
  const oc = ray.origin.sub(sphere.center);
  const a = ray.direction.lengthSquared();
  const b = 2 * oc.dot(ray.direction);
  const c = oc.lengthSquared() - sphere.radius * sphere.radius;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return undefined;
  const s = Math.sqrt(disc);
  const inv2a = 1 / (2 * a);
  const t1 = (-b - s) * inv2a;
  const t2 = (-b + s) * inv2a;
  return firstNonNegative(Math.min(t1, t2), Math.max(t1, t2));
}

function rayIntersectTriangle(ray: Ray3d, tri: Triangle3d): number | undefined {
  // Möller–Trumbore.
  const EPS = 1e-12;
  const e1 = tri.p1.sub(tri.p0);
  const e2 = tri.p2.sub(tri.p0);
  const pvec = ray.direction.cross(e2);
  const det = e1.dot(pvec);
  if (Math.abs(det) < EPS) return undefined;
  const invDet = 1 / det;
  const tvec = ray.origin.sub(tri.p0);
  const u = tvec.dot(pvec) * invDet;
  if (u < 0 || u > 1) return undefined;
  const qvec = tvec.cross(e1);
  const v = ray.direction.dot(qvec) * invDet;
  if (v < 0 || u + v > 1) return undefined;
  const t = e2.dot(qvec) * invDet;
  if (t < 0) return undefined;
  return t;
}

function rayIntersectBox(ray: Ray3d, box: Box3d): number | undefined {
  const inv = new V3d(1 / ray.direction.x, 1 / ray.direction.y, 1 / ray.direction.z);
  const t1x = (box.min.x - ray.origin.x) * inv.x;
  const t2x = (box.max.x - ray.origin.x) * inv.x;
  const t1y = (box.min.y - ray.origin.y) * inv.y;
  const t2y = (box.max.y - ray.origin.y) * inv.y;
  const t1z = (box.min.z - ray.origin.z) * inv.z;
  const t2z = (box.max.z - ray.origin.z) * inv.z;
  const tMin = Math.max(Math.min(t1x, t2x), Math.min(t1y, t2y), Math.min(t1z, t2z));
  const tMax = Math.min(Math.max(t1x, t2x), Math.max(t1y, t2y), Math.max(t1z, t2z));
  if (tMin > tMax) return undefined;
  return firstNonNegative(tMin, tMax);
}

function rayIntersectPlane(ray: Ray3d, plane: Plane3d): number | undefined {
  const denom = plane.normal.dot(ray.direction);
  if (Math.abs(denom) < 1e-30) return undefined;
  const t = (plane.distance - plane.normal.dot(ray.origin)) / denom;
  if (t < 0) return undefined;
  return t;
}

function rayIntersectQuad(ray: Ray3d, quad: Quad3d): number | undefined {
  const tA = rayIntersectTriangle(ray, new Triangle3d(quad.p0, quad.p1, quad.p2));
  const tB = rayIntersectTriangle(ray, new Triangle3d(quad.p0, quad.p2, quad.p3));
  if (tA !== undefined && tB !== undefined) return Math.min(tA, tB);
  return tA ?? tB;
}

function rayIntersectCircle(ray: Ray3d, circle: Circle3d): number | undefined {
  const denom = circle.normal.dot(ray.direction);
  if (Math.abs(denom) < 1e-30) return undefined;
  const t = circle.normal.dot(circle.center.sub(ray.origin)) / denom;
  if (t < 0) return undefined;
  const point = ray.pointAt(t);
  if (point.sub(circle.center).lengthSquared() > circle.radius * circle.radius) return undefined;
  return t;
}

function rayIntersectPolygon(ray: Ray3d, polygon: Polygon3d): number | undefined {
  const pts = polygon.points;
  const n = pts.length;
  if (n < 3) return undefined;
  let best: number | undefined;
  const p0 = pts[0]!;
  for (let i = 1; i < n - 1; i++) {
    const tri = new Triangle3d(p0, pts[i]!, pts[i + 1]!);
    const t = rayIntersectTriangle(ray, tri);
    if (t !== undefined && (best === undefined || t < best)) best = t;
  }
  return best;
}
