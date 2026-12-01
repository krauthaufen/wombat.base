// Cone3d — apex + axis (pointing from apex toward base) + half-angle, as Aardvark.Base's Cone3d (Cone3_auto.cs).
//
// `direction` is **not** required to be unit-length. `angle` is the half-angle between the
// axis and the slant surface.

import { V3d } from "../vector/v3d.js";
import { Circle3d } from "./circle3d.js";
import { Ray3d } from "./ray3d.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, unit } from "./support3d.js";
import { Cone3f } from "./cone3f.js";

export class Cone3d {
  origin: V3d;
  direction: V3d;
  /** Half-angle (radians) between the axis and the slant surface. */
  angle: number;

  constructor(origin: V3d, direction: V3d, angle: number);
  constructor(cone: Cone3d);
  constructor(other: Cone3f);
  constructor(a: V3d | Cone3d | Cone3f, direction?: V3d, angle?: number) {
    // The Cone3 of the other precision: its parts, converted.
    if (a instanceof Cone3f) a = new Cone3d(new V3d(a.origin), new V3d(a.direction), a.angle);
    if (a instanceof Cone3d) { this.origin = a.origin; this.direction = a.direction; this.angle = a.angle; }
    else { this.origin = a; this.direction = direction!; this.angle = angle!; }
  }

  static get invalid(): Cone3d { return new Cone3d(new V3d(NaN, NaN, NaN), new V3d(0, 0, 0), 0); }
  /** A cone is valid when its direction is not zero. */
  get isValid(): boolean { const d = this.direction; return d.x !== 0 || d.y !== 0 || d.z !== 0; }
  get isInvalid(): boolean { return !this.isValid; }

  /** The axis as a ray from the apex. */
  getAxis(): Ray3d { return new Ray3d(this.origin, this.direction); }

  /** How far along the axis a point lies, in lengths of the direction. */
  getHeight(position: V3d): number { return position.sub(this.origin).dot(this.direction) / this.direction.lengthSquared(); }

  /** Radius of the cross-section at axial distance `h` from the apex. */
  getRadius(h: number): number {
    return h * Math.sin(this.angle) / Math.cos(this.angle);
  }

  /**
   * The cross-section at axial distance `h` from the apex. Its normal points away from the apex: along the
   * direction, and against it for a negative `h` (as in Aardvark.Base).
   */
  getCircle(h: number): Circle3d {
    const dl = this.direction.length();
    const n = dl === 0 ? V3d.unitZ : this.direction.mul(1 / dl);
    return new Circle3d(this.origin.add(n.mul(h)), h < 0 ? n.neg() : n, this.getRadius(h));
  }

  /** The point of the cone's surface closest to a point. */
  getClosestPoint(point: V3d): V3d {
    const cp = point.getClosestPointOn(this.getAxis());
    const radius = this.getRadius(this.getHeight(point));
    const dir = unit(point.sub(cp)).mul(radius);
    const p0 = cp.add(dir);
    const p1 = point.getClosestPointOn(new Ray3d(this.origin, unit(p0.sub(this.origin))));
    return point.distance(p1) < point.distance(p0) ? p1 : p0;
  }

  getDistance(point: V3d): number { return point.distance(this.getClosestPoint(point)); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Cone3d)) return false;
    return this.origin.equals(other.origin) && this.direction.equals(other.direction) && this.angle === other.angle;
  }

  approxEqual(other: Cone3d, eps: number): boolean {
    return this.origin.approxEqual(other.origin, eps)
        && this.direction.approxEqual(other.direction, eps)
        && Math.abs(this.angle - other.angle) <= eps;
  }

  approximateEquals(other: Cone3d, tolerance: number = TINY): boolean {
    return this.origin.approximateEquals(other.origin, tolerance) && this.direction.approximateEquals(other.direction, tolerance)
        && Math.abs(this.angle - other.angle) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(this.origin.getHashCode(), this.direction.getHashCode()), hashNumber(this.angle));
  }

  toString(): string {
    return `Cone3d(o=${this.origin.toString()}, d=${this.direction.toString()}, angle=${this.angle})`;
  }
}
