// Sphere3d — center + radius.

import { V3d } from "../vector/v3d.js";
import { Box3d } from "../box/box3d.js";
import { Trafo3d } from "../trafo/trafo3d.js";
import { Ray3d } from "./ray3d.js";
import { Plane3d } from "./plane3d.js";
import { Circle3d } from "./circle3d.js";
import { Triangle3d } from "./triangle3d.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY } from "./support3d.js";
import { Sphere3f } from "./sphere3f.js";

export class Sphere3d {
  center: V3d;
  radius: number;

  /** From the center and the radius, or a point on the surface; from a sequence of these two points; or a copy of a sphere. */
  constructor(center: V3d, radius: number);
  constructor(center: V3d, pointOnSurface: V3d);
  constructor(centerAndPointOnSurface: Iterable<V3d>);
  constructor(sphere: Sphere3d);
  constructor(other: Sphere3f);
  constructor(a: V3d | Sphere3d | Iterable<V3d> | Sphere3f, b?: number | V3d) {
    // The Sphere3 of the other precision: its parts, converted.
    if (a instanceof Sphere3f) a = new Sphere3d(new V3d(a.center), a.radius);
    if (b === undefined) {
      if (a instanceof Sphere3d) { this.center = a.center; this.radius = a.radius; }
      else { const va = Array.from(a as Iterable<V3d>); this.center = va[0]!; this.radius = va[1]!.sub(va[0]!).length(); }
    } else {
      this.center = a as V3d;
      this.radius = typeof b === "number" ? b : b.sub(this.center).length();
    }
  }

  // ── Aardvark.Base's Sphere3d ──

  static fromRadius(radius: number): Sphere3d { return new Sphere3d(new V3d(0, 0, 0), radius); }
  static fromCenterAndRadius(center: V3d, radius: number): Sphere3d { return new Sphere3d(center, radius); }
  static get zero(): Sphere3d { return new Sphere3d(new V3d(0, 0, 0), 0); }
  static get unit(): Sphere3d { return new Sphere3d(new V3d(0, 0, 0), 1); }
  static get invalid(): Sphere3d { return new Sphere3d(new V3d(NaN, NaN, NaN), -1); }
  get isValid(): boolean { return this.radius >= 0; }
  get isInvalid(): boolean { return this.radius < 0; }
  get radiusSquared(): number { return this.radius * this.radius; }
  get surfaceArea(): number { return 4 * this.radiusSquared * Math.PI; }
  get volume(): number { return (4 / 3) * Math.PI * this.radius * this.radius * this.radius; }
  get boundingBox3d(): Box3d { const c = this.center, r = this.radius; return new Box3d(c.x - r, c.y - r, c.z - r, c.x + r, c.y + r, c.z + r); }
  /** The point of the surface closest to a point. */
  getClosestPointOn(query: V3d): V3d { return query.getClosestPointOn(this); }
  approximateEquals(other: Sphere3d, tolerance: number = TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && Math.abs(this.radius - other.radius) <= tolerance;
  }

  /**
   * A bounding sphere of the points: centroid + max distance.
   * **Suboptimal** (not the minimum enclosing sphere; that would
   * require Welzl's algorithm). Returned sphere is correct (encloses
   * all points) but typically larger than the minimum.
   */
  static fromPoints(points: V3d[]): Sphere3d {
    if (points.length === 0) return new Sphere3d(V3d.zero, 0);
    let cx = 0, cy = 0, cz = 0;
    for (const p of points) { cx += p.x; cy += p.y; cz += p.z; }
    const inv = 1 / points.length;
    const center = new V3d(cx * inv, cy * inv, cz * inv);
    let r2 = 0;
    for (const p of points) {
      const d2 = p.distanceSquared(center);
      if (d2 > r2) r2 = d2;
    }
    return new Sphere3d(center, Math.sqrt(r2));
  }

  contains(p: V3d): boolean {
    return p.distanceSquared(this.center) <= this.radius * this.radius;
  }

  closestPoint(p: V3d): V3d {
    const d = p.sub(this.center);
    const len = d.length();
    if (len === 0) return this.center.add(new V3d(this.radius, 0, 0));
    return this.center.add(d.mul(this.radius / len));
  }

  distance(p: V3d): number {
    return Math.max(0, p.distance(this.center) - this.radius);
  }

  intersects(other: Sphere3d | Box3d | Ray3d | Plane3d | Triangle3d): boolean {
    if (other instanceof Triangle3d) {
      // The triangle's point closest to the center is within the radius.
      return this.radius * this.radius >= this.center.getClosestPointOnTriangle(other.p0, other.p1, other.p2).sub(this.center).lengthSquared();
    }
    if (other instanceof Sphere3d) {
      const r = this.radius + other.radius;
      return this.center.distanceSquared(other.center) <= r * r;
    }
    if (other instanceof Box3d) {
      // closest point on box to center
      const c = this.center;
      const cx = Math.max(other.min.x, Math.min(c.x, other.max.x));
      const cy = Math.max(other.min.y, Math.min(c.y, other.max.y));
      const cz = Math.max(other.min.z, Math.min(c.z, other.max.z));
      const dx = c.x - cx, dy = c.y - cy, dz = c.z - cz;
      return dx * dx + dy * dy + dz * dz <= this.radius * this.radius;
    }
    if (other instanceof Plane3d) {
      return Math.abs(other.signedDistance(this.center)) <= this.radius;
    }
    // Ray3d — `intersection` returns the first non-negative t, so any
    // defined result already means the ray hits the sphere ahead of
    // its origin.
    return other.intersection(this) !== undefined;
  }

  /**
   * Intersection with another sphere or a plane.
   *
   * - `Sphere3d`: returns a circle (general case), a single point
   *   (external tangent — coincident centers excluded), or undefined
   *   (disjoint or one fully contained in the other).
   * - `Plane3d`: returns a `Circle3d` for proper intersection, a tangent
   *   point when the plane just grazes the sphere, or undefined.
   */
  intersection(other: Sphere3d):
    | { kind: "circle"; circle: Circle3d }
    | { kind: "point"; point: V3d }
    | undefined;
  intersection(other: Plane3d): Circle3d | { kind: "tangent"; point: V3d } | undefined;
  intersection(other: Sphere3d | Plane3d):
    | { kind: "circle"; circle: Circle3d }
    | { kind: "point"; point: V3d }
    | { kind: "tangent"; point: V3d }
    | Circle3d
    | undefined {
    if (other instanceof Sphere3d) {
      const d2 = this.center.distanceSquared(other.center);
      const d = Math.sqrt(d2);
      const rSum = this.radius + other.radius;
      const rDiff = Math.abs(this.radius - other.radius);
      if (d > rSum) return undefined;          // disjoint
      if (d < rDiff) return undefined;         // one inside the other (no intersection curve)
      if (d === 0) return undefined;           // concentric (rDiff==0 also handled): no curve
      // Distance from this.center along axis to circle plane.
      const a = (d2 + this.radius * this.radius - other.radius * other.radius) / (2 * d);
      const axis = other.center.sub(this.center).mul(1 / d);
      const center = this.center.add(axis.mul(a));
      const h2 = this.radius * this.radius - a * a;
      if (h2 <= 0) {
        // Tangent — single point (external or internal tangency)
        return { kind: "point", point: center };
      }
      const h = Math.sqrt(h2);
      return { kind: "circle", circle: new Circle3d(center, h, axis) };
    }
    // Plane3d
    const sd = other.signedDistance(this.center);
    const abs = Math.abs(sd);
    if (abs > this.radius) return undefined;
    const projected = this.center.sub(other.normal.mul(sd));
    if (abs === this.radius) {
      return { kind: "tangent", point: projected };
    }
    const r = Math.sqrt(this.radius * this.radius - sd * sd);
    return new Circle3d(projected, r, other.normal);
  }

  transformed(t: Trafo3d): Sphere3d {
    // Conservative: scale radius by max axis-scale of forward.
    const c = t.forward.transformPos(this.center);
    const sx = t.forward.transformDir(V3d.unitX).length();
    const sy = t.forward.transformDir(V3d.unitY).length();
    const sz = t.forward.transformDir(V3d.unitZ).length();
    return new Sphere3d(c, this.radius * Math.max(sx, sy, sz));
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Sphere3d)) return false;
    return this.center.equals(other.center) && this.radius === other.radius;
  }

  approxEqual(other: Sphere3d, eps: number): boolean {
    return this.center.approxEqual(other.center, eps) && Math.abs(this.radius - other.radius) <= eps;
  }

  getHashCode(): number {
    return combineHash(this.center.getHashCode(), hashNumber(this.radius));
  }

  toString(): string {
    return `Sphere3d(c=${this.center.toString()}, r=${this.radius})`;
  }
}
