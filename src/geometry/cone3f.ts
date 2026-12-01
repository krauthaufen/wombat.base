// Do not edit; generated from src/geometry/cone3d.ts by tools/mirror/gen-float.mjs.
// Cone3f — apex + axis (pointing from apex toward base) + half-angle, as Aardvark.Base's Cone3f (Cone3_auto.cs).
//
// `direction` is **not** required to be unit-length. `angle` is the half-angle between the
// axis and the slant surface.

import { V3f } from "../vector/v3f.js";
import { Circle3f } from "./circle3f.js";
import { Ray3f } from "./ray3f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, unit } from "./support3f.js";
import { Cone3d } from "./cone3d.js";

export class Cone3f {
  origin: V3f;
  direction: V3f;
  /** Half-angle (radians) between the axis and the slant surface. */
  angle: number;

  constructor(origin: V3f, direction: V3f, angle: number);
  constructor(cone: Cone3f);
  constructor(other: Cone3d);
  constructor(a: V3f | Cone3f | Cone3d, direction?: V3f, angle?: number) {
    // The Cone3 of the other precision: its parts, converted.
    if (a instanceof Cone3d) a = new Cone3f(new V3f(a.origin), new V3f(a.direction), a.angle);
    if (a instanceof Cone3f) { this.origin = a.origin; this.direction = a.direction; this.angle = Math.fround(a.angle); }
    else { this.origin = a; this.direction = direction!; this.angle = Math.fround(angle!); }
  }

  static get invalid(): Cone3f { return new Cone3f(new V3f(NaN, NaN, NaN), new V3f(0, 0, 0), 0); }
  /** A cone is valid when its direction is not zero. */
  get isValid(): boolean { const d = this.direction; return d.x !== 0 || d.y !== 0 || d.z !== 0; }
  get isInvalid(): boolean { return !this.isValid; }

  /** The axis as a ray from the apex. */
  getAxis(): Ray3f { return new Ray3f(this.origin, this.direction); }

  /** How far along the axis a point lies, in lengths of the direction. */
  getHeight(position: V3f): number { return Math.fround(position.sub(this.origin).dot(this.direction) / this.direction.lengthSquared()); }

  /** Radius of the cross-section at axial distance `h` from the apex. */
  getRadius(h: number): number {
    return Math.fround(h * Math.sin(this.angle) / Math.cos(this.angle));
  }

  /**
   * The cross-section at axial distance `h` from the apex. Its normal points away from the apex: along the
   * direction, and against it for a negative `h` (as in Aardvark.Base).
   */
  getCircle(h: number): Circle3f {
    const dl = this.direction.length();
    const n = dl === 0 ? V3f.unitZ : this.direction.mul(1 / dl);
    return new Circle3f(this.origin.add(n.mul(h)), h < 0 ? n.neg() : n, this.getRadius(h));
  }

  /** The point of the cone's surface closest to a point. */
  getClosestPoint(point: V3f): V3f {
    const cp = point.getClosestPointOn(this.getAxis());
    const radius = this.getRadius(this.getHeight(point));
    const dir = unit(point.sub(cp)).mul(radius);
    const p0 = cp.add(dir);
    const p1 = point.getClosestPointOn(new Ray3f(this.origin, unit(p0.sub(this.origin))));
    return point.distance(p1) < point.distance(p0) ? p1 : p0;
  }

  getDistance(point: V3f): number { return Math.fround(point.distance(this.getClosestPoint(point))); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Cone3f)) return false;
    return this.origin.equals(other.origin) && this.direction.equals(other.direction) && this.angle === other.angle;
  }

  approxEqual(other: Cone3f, eps: number): boolean {
    return this.origin.approxEqual(other.origin, eps)
        && this.direction.approxEqual(other.direction, eps)
        && Math.abs(this.angle - other.angle) <= eps;
  }

  approximateEquals(other: Cone3f, tolerance: number = TINY): boolean {
    return this.origin.approximateEquals(other.origin, tolerance) && this.direction.approximateEquals(other.direction, tolerance)
        && Math.abs(this.angle - other.angle) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(this.origin.getHashCode(), this.direction.getHashCode()), hashNumber(this.angle));
  }

  toString(): string {
    return `Cone3f(o=${this.origin.toString()}, d=${this.direction.toString()}, angle=${this.angle})`;
  }
}
