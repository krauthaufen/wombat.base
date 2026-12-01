// Do not edit; generated from src/geometry/plane2d.ts by tools/mirror/gen-float.mjs.
// Plane2f of Aardvark.Base: an infinite line in 2D given by its normal and its distance from the origin
// (normal · p = distance on the line). Ported from Aardvark.Base 5.3.24 (Plane2_auto.cs, IntersectionTests,
// SpecialPoints). Most relations assume a normalized normal, as in Aardvark.Base.

import { V2f } from "../vector/v2f.js";
import { V3f } from "../vector/v3f.js";
import { Plane3f } from "./plane3f.js";
import type { Line2f } from "./line2f.js";
import type { Ray2f } from "./ray2f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import * as G from "./fun2f.js";
import { Plane2d } from "./plane2d.js";

export class Plane2f {
  normal: V2f;
  distance: number;

  /** (normal, distance), (normal, a point on the line), or a copy. */
  constructor(normal: V2f | Plane2f | Plane2d, distanceOrPoint?: number | V2f) {
    // The Plane2 of the other precision: its parts, converted.
    if (normal instanceof Plane2d) normal = new Plane2f(new V2f(normal.normal), normal.distance);
    if (normal instanceof Plane2f) { this.normal = normal.normal; this.distance = Math.fround(normal.distance); return; }
    this.normal = normal;
    this.distance = Math.fround(typeof distanceOrPoint === "number" ? distanceOrPoint
      : distanceOrPoint === undefined ? 0 : normal.x * distanceOrPoint.x + normal.y * distanceOrPoint.y);
  }

  /** The x-axis as a line: normal (0, 1). */
  static get xAxis(): Plane2f { return new Plane2f(new V2f(0, 1), 0); }
  /** The y-axis as a line: normal (-1, 0). */
  static get yAxis(): Plane2f { return new Plane2f(new V2f(-1, 0), 0); }
  static get invalid(): Plane2f { return new Plane2f(new V2f(0, 0), 0); }

  /** The point of the line closest to the origin (for a normalized normal); setting it moves the line through the point. */
  get point(): V2f { return new V2f(this.normal.x * this.distance, this.normal.y * this.distance); }
  set point(p: V2f) { this.distance = Math.fround(this.normal.x * p.x + this.normal.y * p.y); }

  get isValid(): boolean { return this.normal.x !== 0 || this.normal.y !== 0; }
  get isInvalid(): boolean { return this.normal.x === 0 && this.normal.y === 0; }

  /** The plane in 3D whose normal is (x, y, 0). */
  get planeXY(): Plane3f { return new Plane3f(new V3f(this.normal.x, this.normal.y, 0), this.distance); }
  /** The plane in 3D whose normal is (x, 0, y). */
  get planeXZ(): Plane3f { return new Plane3f(new V3f(this.normal.x, 0, this.normal.y), this.distance); }
  /** The plane in 3D whose normal is (0, x, y). */
  get planeYZ(): Plane3f { return new Plane3f(new V3f(0, this.normal.x, this.normal.y), this.distance); }

  get normalized(): Plane2f { const s = this.normal.length(); return new Plane2f(new V2f(this.normal.x / s, this.normal.y / s), this.distance / s); }
  get reversed(): Plane2f { return new Plane2f(new V2f(-this.normal.x, -this.normal.y), -this.distance); }
  /** (normal.x, normal.y, -distance). */
  get coefficients(): V3f { return new V3f(this.normal.x, this.normal.y, -this.distance); }

  /** Normalizes this plane in place. */
  normalize(): void { const s = this.normal.length(); this.normal = new V2f(this.normal.x / s, this.normal.y / s); this.distance /= s; }
  /** Turns this plane around in place. */
  reverse(): void { this.normal = new V2f(-this.normal.x, -this.normal.y); this.distance = Math.fround(-this.distance); }

  /** The signed height of a point above the line. */
  height(p: V2f): number { return Math.fround(G.planeHeight(this.normal, this.distance, p)); }
  /** -1, 0 or 1: the side of the line a point lies on. */
  sign(p: V2f): number { return G.sign(this.height(p)); }
  nearestPoint(x: V2f): V2f {
    const p = this.point, n = this.normal, h = n.x * (x.x - p.x) + n.y * (x.y - p.y);
    return new V2f(x.x - h * n.x, x.y - h * n.y);
  }
  /** As nearestPoint, also for a normal that is not normalized. */
  getClosestPointOn(point: V2f): V2f {
    const n = this.normal, p = this.point, k = (n.x * (point.x - p.x) + n.y * (point.y - p.y)) / (n.x * n.x + n.y * n.y);
    return new V2f(point.x - k * n.x, point.y - k * n.y);
  }

  /**
   * Whether a segment crosses the line (with eps: or lies within eps of it), a ray is not parallel to it, or another
   * line is not parallel to it.
   */
  intersects(other: Line2f | Ray2f | Plane2f, absoluteEpsilon?: number): boolean {
    const o = other as any;
    if (o.p0 !== undefined) {
      const h0 = this.height(o.p0), h1 = this.height(o.p1);
      return absoluteEpsilon === undefined ? h0 * h1 <= 0 : h0 * h1 < absoluteEpsilon * absoluteEpsilon * this.normal.lengthSquared();
    }
    if (o.origin !== undefined) return !G.isTiny(this.normal.x * o.direction.x + this.normal.y * o.direction.y);
    return G.planeIntersectsPlane(this.normal, this.distance, o.normal, o.distance) !== undefined;
  }
  intersectsLine(p0: V2f, p1: V2f): boolean { return this.height(p0) * this.height(p1) <= 0; }

  /** Where a ray meets the line; (Infinity, Infinity) for a parallel ray. */
  intersect(ray: Ray2f): V2f {
    const t = this.getIntersectionT(ray);
    return t === undefined ? new V2f(Infinity, Infinity) : new V2f(ray.origin.x + ray.direction.x * t, ray.origin.y + ray.direction.y * t);
  }
  /** The ray parameter where a ray meets the line (Aardvark.Base's Intersects(ray, out t)); undefined for a parallel ray. */
  getIntersectionT(ray: Ray2f): number | undefined {
    const dot = this.normal.x * ray.direction.x + this.normal.y * ray.direction.y;
    return G.isTiny(dot) ? undefined : -this.height(ray.origin) / dot;
  }
  /**
   * The point where a segment (within eps: its centroid when it lies in the line, an end that does), a ray or
   * another line meets this line (Aardvark.Base's Intersects(x, out point)); undefined when they do not meet.
   */
  getIntersectionPoint(other: Line2f | Ray2f | Plane2f, absoluteEpsilon: number = 0): V2f | undefined {
    const o = other as any;
    if (o.p0 !== undefined) {
      const p0 = o.p0 as V2f, p1 = o.p1 as V2f, h0 = this.height(p0), h1 = this.height(p1);
      const s0 = h0 > -absoluteEpsilon ? (h0 < absoluteEpsilon ? 0 : 1) : -1, s1 = h1 > -absoluteEpsilon ? (h1 < absoluteEpsilon ? 0 : 1) : -1;
      if (s0 === s1) return s0 !== 0 ? undefined : new V2f((p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
      if (s0 === 0) return p0;
      if (s1 === 0) return p1;
      const dx = p1.x - p0.x, dy = p1.y - p0.y;
      const t = (this.distance - (this.normal.x * p0.x + this.normal.y * p0.y)) / (this.normal.x * dx + this.normal.y * dy);
      return new V2f(p0.x + t * dx, p0.y + t * dy);
    }
    if (o.origin !== undefined) { const t = this.getIntersectionT(o); return t === undefined ? undefined : new V2f(o.origin.x + o.direction.x * t, o.origin.y + o.direction.y * t); }
    return G.planeIntersectsPlane(this.normal, this.distance, o.normal, o.distance);
  }

  /** Whether the points do not all lie on the same side of the line. */
  divides(points: Iterable<V2f>): boolean { return G.planeDivides(this.normal, this.distance, points); }

  equals(other: unknown): boolean {
    return other instanceof Plane2f && this.normal.equals(other.normal) && this.distance === other.distance;
  }
  approximateEquals(other: Plane2f, tolerance: number = G.TINY): boolean {
    return Math.abs(this.normal.x - other.normal.x) <= tolerance && Math.abs(this.normal.y - other.normal.y) <= tolerance && Math.abs(this.distance - other.distance) <= tolerance;
  }
  getHashCode(): number { return combineHash(this.normal.getHashCode(), hashNumber(this.distance)); }
  toString(): string { return `[${this.normal.toString()}, ${this.distance}]`; }
}
