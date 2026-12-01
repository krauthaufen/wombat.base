// Ray2d — origin + direction in 2D.
//
// Every `intersection(...)` method returns the **ray parameter `t`**
// (a single `number`) of the first hit, or `undefined` on miss.
// "First hit" means the smallest `t >= 0`. For closed shapes (box,
// circle, triangle, polygon, quad), an origin already inside the
// shape yields the exit `t`. Use `ray.pointAt(t)` to recover the
// hit point.

import { V2d } from "../vector/v2d.js";
import { Trafo2d } from "../trafo/trafo2d.js";
import { Box2d } from "../box/box2d.js";
import { Circle2d } from "./circle2d.js";
import { Triangle2d } from "./triangle2d.js";
import { Line2d } from "./line2d.js";
import { Polygon2d } from "./polygon2d.js";
import { Quad2d } from "./quad2d.js";
import { combineHash } from "../internal/hash.js";
import { Plane2d } from "./plane2d.js";
import type { Range1d } from "../box/range1d.js";
import * as G from "./fun2d.js";
import { Ray2f } from "./ray2f.js";

type RayHittable2d =
  | Ray2d | Box2d | Circle2d | Triangle2d
  | Line2d | Polygon2d | Quad2d;

export class Ray2d {
  readonly origin: V2d;
  readonly direction: V2d;

  /** (origin, direction), or a copy of a ray. */
  constructor(origin: V2d | Ray2d | Ray2f, direction?: V2d) {
    // The Ray2 of the other precision: its parts, converted.
    if (origin instanceof Ray2f) origin = new Ray2d(new V2d(origin.origin), new V2d(origin.direction));
    if (origin instanceof Ray2d) { this.origin = origin.origin; this.direction = origin.direction; return; }
    this.origin = origin;
    this.direction = direction!;
  }

  static fromPoints(from: V2d, to: V2d): Ray2d {
    return new Ray2d(from, to.sub(from).normalize());
  }

  pointAt(t: number): V2d {
    return this.origin.add(this.direction.mul(t));
  }

  /**
   * Closest point on the **infinite line** through this ray to `p`.
   * Use {@link closestPointOnRay} for the half-infinite (t >= 0) case.
   */
  closestPoint(p: V2d): V2d {
    const t = p.sub(this.origin).dot(this.direction) / this.direction.lengthSquared();
    return this.pointAt(t);
  }

  /** Closest point on the half-infinite ray (t >= 0). */
  closestPointOnRay(p: V2d): V2d {
    let t = p.sub(this.origin).dot(this.direction) / this.direction.lengthSquared();
    if (t < 0) t = 0;
    return this.pointAt(t);
  }

  distance(p: V2d): number {
    return p.sub(this.closestPoint(p)).length();
  }

  /**
   * Aardvark.Base: against a segment or another ray it is this ray's whole LINE that is tested (both ways from the
   * origin); two rays meet unless parallel and apart. Other shapes: a hit at t >= 0 ({@link intersection}).
   */
  intersects(other: RayHittable2d): boolean {
    if (other instanceof Line2d) return this.intersectsLine(other.p0, other.p1);
    if (other instanceof Ray2d) {
      if (!this.direction.isParallelTo(other.direction)) return true;
      return G.isTiny(-this.direction.y * (other.origin.x - this.origin.x) + this.direction.x * (other.origin.y - this.origin.y));
    }
    return this.intersection(other) !== undefined;
  }

  /**
   * Returns the ray parameter `t` of the first hit (smallest `t >= 0`),
   * or `undefined` on miss.
   *
   * - Ray2d: solves `o1 + t1 d1 = o2 + t2 d2`; undefined if parallel
   *   or if the hit on this ray has `t1 < 0`.
   * - Box2d: slab method.
   * - Circle2d: ray–disc boundary.
   * - Triangle2d / Polygon2d / Quad2d: Cyrus-Beck clipping; for an
   *   origin inside the shape the exit `t` is returned.
   * - Line2d: parametric, with hit clamped to `t1 >= 0` along the
   *   ray and `t2 ∈ [0, 1]` along the segment.
   */
  intersection(other: RayHittable2d): number | undefined {
    if (other instanceof Ray2d) return rayRayIntersect(this, other);
    if (other instanceof Box2d) return rayBoxIntersect(this, other);
    if (other instanceof Circle2d) return rayCircleIntersect(this, other);
    if (other instanceof Triangle2d) {
      return rayConvexPolyIntersect(this, [other.p0, other.p1, other.p2]);
    }
    if (other instanceof Line2d) return rayLineIntersect(this, other);
    if (other instanceof Polygon2d) {
      return rayConvexPolyIntersect(this, other.points as readonly V2d[]);
    }
    if (other instanceof Quad2d) {
      return rayConvexPolyIntersect(this, [other.p0, other.p1, other.p2, other.p3]);
    }
    return undefined;
  }

  // ---------- Aardvark.Base's members (Ray2_auto.cs and the Ray2d extensions of GeometryFun) ----------
  // As in Aardvark.Base, these take the ray as its whole line (any t), and the direction as it is (not normalized).

  /** From the origin towards a target: the direction is their difference, not normalized. */
  static fromEndPoints(origin: V2d, target: V2d): Ray2d { return new Ray2d(origin, target.sub(origin)); }
  static get invalid(): Ray2d { return new Ray2d(new V2d(NaN, NaN), new V2d(0, 0)); }

  /** The direction is not zero. */
  get isValid(): boolean { return this.direction.x !== 0 || this.direction.y !== 0; }
  get isInvalid(): boolean { return this.direction.x === 0 && this.direction.y === 0; }
  get anyNaN(): boolean { return Number.isNaN(this.origin.x) || Number.isNaN(this.origin.y) || Number.isNaN(this.direction.x) || Number.isNaN(this.direction.y); }
  /** The segment from the origin to origin + direction. */
  get line2d(): Line2d { return new Line2d(this.origin, this.origin.add(this.direction)); }
  /** The ray's line by normal (the direction turned a quarter left) and distance. */
  get plane2d(): Plane2d { return new Plane2d(new V2d(-this.direction.y, this.direction.x), this.origin); }
  get reversed(): Ray2d { return new Ray2d(this.origin, this.direction.neg()); }
  get normalized(): Ray2d { return new Ray2d(this.origin, this.direction.normalize()); }
  /** The box around the origin and origin + direction. */
  get boundingBox2d(): Box2d { return Box2d.fromPoints([this.origin, this.origin.add(this.direction)]); }

  getPointOnRay(t: number): V2d { return new V2d(this.origin.x + this.direction.x * t, this.origin.y + this.direction.y * t); }
  /** The segment between two ray parameters, or over a range of them. */
  getLine2dOnRay(tMin: number | Range1d, tMax?: number): Line2d {
    return typeof tMin === "number" ? new Line2d(this.getPointOnRay(tMin), this.getPointOnRay(tMax!)) : new Line2d(this.getPointOnRay(tMin.min), this.getPointOnRay(tMin.max));
  }
  /** The parameter of a point that lies on the ray. */
  getT(p: V2d): number { return G.rayT(this.origin, this.direction, p); }
  /** The closest point on the ray's line, for a normalized direction (getClosestPointOn takes any direction). */
  getClosestPointOnRay(p: V2d): V2d { return this.getPointOnRay(this.direction.x * (p.x - this.origin.x) + this.direction.y * (p.y - this.origin.y)); }
  getDistanceToRay(p: V2d): number { return this.getClosestPointOnRay(p).sub(p).length(); }
  /** The closest point on the ray's line. */
  getClosestPointOn(query: V2d): V2d { return this.getPointOnRay(G.closestPointTOnRay(query, this.origin, this.direction)); }
  /** The ray parameter of the closest point on the ray's line. */
  getClosestPointTOn(query: V2d): number { return G.closestPointTOnRay(query, this.origin, this.direction); }

  /** Where this ray's line meets another ray's, or the line through the world origin along a direction; NaN when parallel. */
  intersect(other: Ray2d | V2d): V2d {
    const d = this.direction;
    if (other instanceof Ray2d) {
      const ax = other.origin.x - this.origin.x, ay = other.origin.y - this.origin.y;
      if (Math.abs(ax) < G.TINY && Math.abs(ay) < G.TINY) return this.origin;
      const cross = d.x * other.direction.y - d.y * other.direction.x;
      if (G.isTiny(cross)) return new V2d(NaN, NaN);
      return this.getPointOnRay((other.direction.y * ax - other.direction.x * ay) / cross);
    }
    if (Math.abs(this.origin.x) < G.TINY && Math.abs(this.origin.y) < G.TINY) return this.origin;
    const cross = d.x * other.y - d.y * other.x;
    if (G.isTiny(cross)) return new V2d(NaN, NaN);
    return this.getPointOnRay((other.x * this.origin.y - other.y * this.origin.x) / cross);
  }

  /** Whether the ray's line separates the two points (or both lie on it). */
  intersectsLine(p0: V2d, p1: V2d): boolean { return G.rayIntersectsLine(this.origin, this.direction, p0, p1); }
  /**
   * The parameter where the ray's line meets the segment p0-p1 (Aardvark.Base's IntersectsLine(p0, p1, out t));
   * undefined when it does not. A segment lying in the line counts only with `overlapping`.
   */
  getIntersectsLineT(p0: V2d, p1: V2d, overlapping: boolean = false): number | undefined { return G.rayIntersectsLineT(this.origin, this.direction, p0, p1, overlapping); }
  /**
   * The parameter along this ray where its line meets a segment, another ray's line, or a line given by normal and
   * distance (Aardvark.Base's Intersects(x, out t)); undefined when they do not meet.
   */
  getIntersectionT(other: Line2d | Ray2d | Plane2d): number | undefined {
    if (other instanceof Line2d) return G.rayIntersectsLineT(this.origin, this.direction, other.p0, other.p1);
    if (other instanceof Plane2d) return other.getIntersectionT(this);
    const ax = other.origin.x - this.origin.x, ay = other.origin.y - this.origin.y;
    if (Math.abs(ax) < G.TINY && Math.abs(ay) < G.TINY) return 0;
    const cross = this.direction.x * other.direction.y - this.direction.y * other.direction.x;
    return G.isTiny(cross) ? undefined : (other.direction.y * ax - other.direction.x * ay) / cross;
  }
  /** The two parameters where the ray's line crosses a circle (Aardvark.Base's Intersects(circle, out t0, out t1)): the larger first. */
  getCircleIntersectionTs(circle: Circle2d): [number, number] | undefined {
    const px = this.origin.x - circle.center.x, py = this.origin.y - circle.center.y, d = this.direction;
    const a = d.x * d.x + d.y * d.y, b = 2 * d.x * px + 2 * d.y * py, c = px * px + py * py - circle.radius * circle.radius;
    let disc = b * b - 4 * a * c;
    if (disc < 0) return undefined;
    const div = 1 / (a + a);
    disc = Math.sqrt(disc);
    return [(-b + disc) * div, (-b - disc) * div];
  }

  /** The distance between this ray's line and another's (0 unless they are parallel). */
  getMinimalDistanceTo(other: Ray2d): number { return G.rayMinimalDistance(this.origin, this.direction, other.origin, other.direction).distance; }

  /** The angle between the directions, which have to be normalized. */
  angleBetweenFast(r: Ray2d): number { return Math.acos(Math.min(1, Math.max(-1, this.direction.dot(r.direction)))); }
  /** The angle between the directions, which have to be normalized; numerically stable. */
  angleBetween(r: Ray2d): number { return 2 * Math.atan2(this.direction.sub(r.direction).length(), this.direction.add(r.direction).length()); }
  /** The signed angle from this direction to the other's (counter-clockwise positive). */
  angleBetweenSigned(r: Ray2d): number {
    const x = this.direction, y = r.direction;
    return Math.atan2(x.x * y.y - x.y * y.x, x.x * y.x + x.y * y.y);
  }
  /** Which side of the ray a point lies on: negative left of it, positive right of it, zero on its line. */
  getPointSide(p: V2d): number { return this.direction.y * (p.x - this.origin.x) - this.direction.x * (p.y - this.origin.y); }

  isOrthogonalTo(other: V2d | Ray2d): boolean {
    const v = other instanceof Ray2d ? other.direction : other;
    return G.isTiny(this.direction.x * v.x + this.direction.y * v.y);
  }
  isParallelTo(other: V2d | Ray2d, epsilon?: number): boolean { return G.isParallel(this.direction, other instanceof Ray2d ? other.direction : other, epsilon); }

  /** Orders by origin, then by direction, each by x then y. */
  lexicalCompare(other: Ray2d): number {
    const c = this.origin.lexicalCompare(other.origin);
    return c !== 0 ? c : this.direction.lexicalCompare(other.direction);
  }
  approximateEquals(other: Ray2d, tolerance: number = G.TINY): boolean {
    return this.origin.approximateEquals(other.origin, tolerance) && this.direction.approximateEquals(other.direction, tolerance);
  }

  // ---------- transform, equality ----------

  transformed(t: Trafo2d): Ray2d {
    return new Ray2d(t.transformPos(this.origin), t.transformDir(this.direction));
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Ray2d)) return false;
    return this.origin.equals(other.origin) && this.direction.equals(other.direction);
  }

  approxEqual(other: Ray2d, eps: number): boolean {
    return this.origin.approxEqual(other.origin, eps) && this.direction.approxEqual(other.direction, eps);
  }

  getHashCode(): number {
    return combineHash(this.origin.getHashCode(), this.direction.getHashCode());
  }

  toString(): string {
    return `Ray2d(o=${this.origin.toString()}, d=${this.direction.toString()})`;
  }
}

/** First non-negative t along [tMin, tMax], or undefined if both negative. */
function firstNonNegative(tMin: number, tMax: number): number | undefined {
  if (tMax < 0) return undefined;
  return tMin >= 0 ? tMin : tMax;
}

function rayRayIntersect(a: Ray2d, b: Ray2d): number | undefined {
  const det = a.direction.x * b.direction.y - a.direction.y * b.direction.x;
  if (Math.abs(det) < 1e-30) return undefined;
  const dx = b.origin.x - a.origin.x;
  const dy = b.origin.y - a.origin.y;
  const t1 = (dx * b.direction.y - dy * b.direction.x) / det;
  if (t1 < 0) return undefined;
  // also reject if hit is behind the other ray (t2 < 0)
  const t2 = (dx * a.direction.y - dy * a.direction.x) / det;
  if (t2 < 0) return undefined;
  return t1;
}

function rayBoxIntersect(ray: Ray2d, box: Box2d): number | undefined {
  const invX = 1 / ray.direction.x;
  const invY = 1 / ray.direction.y;
  const t1x = (box.min.x - ray.origin.x) * invX;
  const t2x = (box.max.x - ray.origin.x) * invX;
  const t1y = (box.min.y - ray.origin.y) * invY;
  const t2y = (box.max.y - ray.origin.y) * invY;
  const tMin = Math.max(Math.min(t1x, t2x), Math.min(t1y, t2y));
  const tMax = Math.min(Math.max(t1x, t2x), Math.max(t1y, t2y));
  if (tMin > tMax) return undefined;
  return firstNonNegative(tMin, tMax);
}

function rayCircleIntersect(ray: Ray2d, circle: Circle2d): number | undefined {
  const oc = ray.origin.sub(circle.center);
  const a = ray.direction.lengthSquared();
  const b = 2 * oc.dot(ray.direction);
  const c = oc.lengthSquared() - circle.radius * circle.radius;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return undefined;
  const s = Math.sqrt(disc);
  const inv2a = 1 / (2 * a);
  const t1 = (-b - s) * inv2a;
  const t2 = (-b + s) * inv2a;
  return firstNonNegative(Math.min(t1, t2), Math.max(t1, t2));
}

function rayLineIntersect(ray: Ray2d, line: Line2d): number | undefined {
  const d1 = ray.direction;
  const d2 = line.direction();
  const det = d1.x * d2.y - d1.y * d2.x;
  if (Math.abs(det) < 1e-30) return undefined;
  const dx = line.p0.x - ray.origin.x;
  const dy = line.p0.y - ray.origin.y;
  const t1 = (dx * d2.y - dy * d2.x) / det;
  const t2 = (dx * d1.y - dy * d1.x) / det;
  if (t1 < 0) return undefined;
  if (t2 < 0 || t2 > 1) return undefined;
  return t1;
}

/**
 * Cyrus-Beck clipping of a ray against a (convex) polygon's edges.
 * Reference: Cyrus & Beck, "Generalized two- and three-dimensional
 * clipping", Computers & Graphics 3 (1978).
 *
 * Returns the first non-negative ray-t at which the ray enters or
 * exits the polygon. For non-convex polygons the result reflects
 * the convex hull of the boundary tests and may be misleading.
 */
function rayConvexPolyIntersect(ray: Ray2d, points: readonly V2d[]): number | undefined {
  const n = points.length;
  if (n < 3) return undefined;
  // signed area to detect winding; CCW => outward normal is (dy, -dx)
  let signedArea = 0;
  for (let i = 0; i < n; i++) {
    const p = points[i]!;
    const q = points[(i + 1) % n]!;
    signedArea += p.x * q.y - q.x * p.y;
  }
  const sign = signedArea >= 0 ? 1 : -1;
  let tEnter = -Infinity;
  let tExit = Infinity;
  for (let i = 0; i < n; i++) {
    const p = points[i]!;
    const q = points[(i + 1) % n]!;
    const ex = q.x - p.x;
    const ey = q.y - p.y;
    const nx = ey * sign;
    const ny = -ex * sign;
    const denom = nx * ray.direction.x + ny * ray.direction.y;
    const num = nx * (p.x - ray.origin.x) + ny * (p.y - ray.origin.y);
    if (Math.abs(denom) < 1e-30) {
      if (num < 0) return undefined;
      continue;
    }
    const t = num / denom;
    if (denom < 0) {
      if (t > tEnter) tEnter = t;
    } else {
      if (t < tExit) tExit = t;
    }
    if (tEnter > tExit) return undefined;
  }
  if (!isFinite(tEnter) || !isFinite(tExit)) return undefined;
  return firstNonNegative(tEnter, tExit);
}
