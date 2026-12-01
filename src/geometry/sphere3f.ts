// Do not edit; generated from src/geometry/sphere3d.ts by tools/mirror/gen-float.mjs.
// Sphere3f — center + radius.

import { V3f } from "../vector/v3f.js";
import { Box3f } from "../box/box3f.js";
import { Trafo3f } from "../trafo/trafo3f.js";
import { Ray3f } from "./ray3f.js";
import { Plane3f } from "./plane3f.js";
import { Circle3f } from "./circle3f.js";
import { Triangle3f } from "./triangle3f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY } from "./support3f.js";
import { Sphere3d } from "./sphere3d.js";

export class Sphere3f {
  center: V3f;
  radius: number;

  /** From the center and the radius, or a point on the surface; from a sequence of these two points; or a copy of a sphere. */
  constructor(center: V3f, radius: number);
  constructor(center: V3f, pointOnSurface: V3f);
  constructor(centerAndPointOnSurface: Iterable<V3f>);
  constructor(sphere: Sphere3f);
  constructor(other: Sphere3d);
  constructor(a: V3f | Sphere3f | Iterable<V3f> | Sphere3d, b?: number | V3f) {
    // The Sphere3 of the other precision: its parts, converted.
    if (a instanceof Sphere3d) a = new Sphere3f(new V3f(a.center), a.radius);
    if (b === undefined) {
      if (a instanceof Sphere3f) { this.center = a.center; this.radius = Math.fround(a.radius); }
      else { const va = Array.from(a as Iterable<V3f>); this.center = va[0]!; this.radius = Math.fround(va[1]!.sub(va[0]!).length()); }
    } else {
      this.center = a as V3f;
      this.radius = Math.fround(typeof b === "number" ? b : b.sub(this.center).length());
    }
  }

  // ── Aardvark.Base's Sphere3f ──

  static fromRadius(radius: number): Sphere3f { return new Sphere3f(new V3f(0, 0, 0), radius); }
  static fromCenterAndRadius(center: V3f, radius: number): Sphere3f { return new Sphere3f(center, radius); }
  static get zero(): Sphere3f { return new Sphere3f(new V3f(0, 0, 0), 0); }
  static get unit(): Sphere3f { return new Sphere3f(new V3f(0, 0, 0), 1); }
  static get invalid(): Sphere3f { return new Sphere3f(new V3f(NaN, NaN, NaN), -1); }
  get isValid(): boolean { return this.radius >= 0; }
  get isInvalid(): boolean { return this.radius < 0; }
  get radiusSquared(): number { return Math.fround(this.radius * this.radius); }
  get surfaceArea(): number { return Math.fround(4 * this.radiusSquared * Math.PI); }
  get volume(): number { return Math.fround((4 / 3) * Math.PI * this.radius * this.radius * this.radius); }
  get boundingBox3f(): Box3f { const c = this.center, r = this.radius; return new Box3f(c.x - r, c.y - r, c.z - r, c.x + r, c.y + r, c.z + r); }
  /** The point of the surface closest to a point. */
  getClosestPointOn(query: V3f): V3f { return query.getClosestPointOn(this); }
  approximateEquals(other: Sphere3f, tolerance: number = TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && Math.abs(this.radius - other.radius) <= tolerance;
  }

  /**
   * A bounding sphere of the points: centroid + max distance.
   * **Suboptimal** (not the minimum enclosing sphere; that would
   * require Welzl's algorithm). Returned sphere is correct (encloses
   * all points) but typically larger than the minimum.
   */
  static fromPoints(points: V3f[]): Sphere3f {
    if (points.length === 0) return new Sphere3f(V3f.zero, 0);
    let cx = 0, cy = 0, cz = 0;
    for (const p of points) { cx += p.x; cy += p.y; cz += p.z; }
    const inv = 1 / points.length;
    const center = new V3f(cx * inv, cy * inv, cz * inv);
    let r2 = 0;
    for (const p of points) {
      const d2 = p.distanceSquared(center);
      if (d2 > r2) r2 = d2;
    }
    return new Sphere3f(center, Math.sqrt(r2));
  }

  contains(p: V3f): boolean {
    return p.distanceSquared(this.center) <= this.radius * this.radius;
  }

  closestPoint(p: V3f): V3f {
    const d = p.sub(this.center);
    const len = d.length();
    if (len === 0) return this.center.add(new V3f(this.radius, 0, 0));
    return this.center.add(d.mul(this.radius / len));
  }

  distance(p: V3f): number {
    return Math.fround(Math.max(0, p.distance(this.center) - this.radius));
  }

  intersects(other: Sphere3f | Box3f | Ray3f | Plane3f | Triangle3f): boolean {
    if (other instanceof Triangle3f) {
      // The triangle's point closest to the center is within the radius.
      return this.radius * this.radius >= this.center.getClosestPointOnTriangle(other.p0, other.p1, other.p2).sub(this.center).lengthSquared();
    }
    if (other instanceof Sphere3f) {
      const r = this.radius + other.radius;
      return this.center.distanceSquared(other.center) <= r * r;
    }
    if (other instanceof Box3f) {
      // closest point on box to center
      const c = this.center;
      const cx = Math.max(other.min.x, Math.min(c.x, other.max.x));
      const cy = Math.max(other.min.y, Math.min(c.y, other.max.y));
      const cz = Math.max(other.min.z, Math.min(c.z, other.max.z));
      const dx = c.x - cx, dy = c.y - cy, dz = c.z - cz;
      return dx * dx + dy * dy + dz * dz <= this.radius * this.radius;
    }
    if (other instanceof Plane3f) {
      return Math.abs(other.signedDistance(this.center)) <= this.radius;
    }
    // Ray3f — `intersection` returns the first non-negative t, so any
    // defined result already means the ray hits the sphere ahead of
    // its origin.
    return other.intersection(this) !== undefined;
  }

  /**
   * Intersection with another sphere or a plane.
   *
   * - `Sphere3f`: returns a circle (general case), a single point
   *   (external tangent — coincident centers excluded), or undefined
   *   (disjoint or one fully contained in the other).
   * - `Plane3f`: returns a `Circle3f` for proper intersection, a tangent
   *   point when the plane just grazes the sphere, or undefined.
   */
  intersection(other: Sphere3f):
    | { kind: "circle"; circle: Circle3f }
    | { kind: "point"; point: V3f }
    | undefined;
  intersection(other: Plane3f): Circle3f | { kind: "tangent"; point: V3f } | undefined;
  intersection(other: Sphere3f | Plane3f):
    | { kind: "circle"; circle: Circle3f }
    | { kind: "point"; point: V3f }
    | { kind: "tangent"; point: V3f }
    | Circle3f
    | undefined {
    if (other instanceof Sphere3f) {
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
      return { kind: "circle", circle: new Circle3f(center, h, axis) };
    }
    // Plane3f
    const sd = other.signedDistance(this.center);
    const abs = Math.abs(sd);
    if (abs > this.radius) return undefined;
    const projected = this.center.sub(other.normal.mul(sd));
    if (abs === this.radius) {
      return { kind: "tangent", point: projected };
    }
    const r = Math.sqrt(this.radius * this.radius - sd * sd);
    return new Circle3f(projected, r, other.normal);
  }

  transformed(t: Trafo3f): Sphere3f {
    // Conservative: scale radius by max axis-scale of forward.
    const c = t.forward.transformPos(this.center);
    const sx = t.forward.transformDir(V3f.unitX).length();
    const sy = t.forward.transformDir(V3f.unitY).length();
    const sz = t.forward.transformDir(V3f.unitZ).length();
    return new Sphere3f(c, this.radius * Math.max(sx, sy, sz));
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Sphere3f)) return false;
    return this.center.equals(other.center) && this.radius === other.radius;
  }

  approxEqual(other: Sphere3f, eps: number): boolean {
    return this.center.approxEqual(other.center, eps) && Math.abs(this.radius - other.radius) <= eps;
  }

  getHashCode(): number {
    return combineHash(this.center.getHashCode(), hashNumber(this.radius));
  }

  toString(): string {
    return `Sphere3f(c=${this.center.toString()}, r=${this.radius})`;
  }
}
