// Torus3d — a position, the direction of its axis, and the radii of the ring and of the tube, as Aardvark.Base's
// Torus3d (Torus3_auto.cs).

import { V3d } from "../vector/v3d.js";
import { Box3d } from "../box/box3d.js";
import { Circle3d } from "./circle3d.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, unit } from "./support3d.js";
import { Torus3f } from "./torus3f.js";

export class Torus3d {
  position: V3d;
  direction: V3d;
  majorRadius: number;
  minorRadius: number;

  constructor(position: V3d, direction: V3d, majorRadius: number, minorRadius: number);
  constructor(torus: Torus3d);
  constructor(other: Torus3f);
  constructor(a: V3d | Torus3d | Torus3f, direction?: V3d, majorRadius?: number, minorRadius?: number) {
    // The Torus3 of the other precision: its parts, converted.
    if (a instanceof Torus3f) a = new Torus3d(new V3d(a.position), new V3d(a.direction), a.majorRadius, a.minorRadius);
    if (a instanceof Torus3d) { this.position = a.position; this.direction = a.direction; this.majorRadius = a.majorRadius; this.minorRadius = a.minorRadius; }
    else { this.position = a; this.direction = direction!; this.majorRadius = majorRadius!; this.minorRadius = minorRadius!; }
  }

  /** The circle the tube runs along. */
  get majorCircle(): Circle3d { return this.getMajorCircle(); }
  get area(): number { return 4 * Math.PI * Math.PI * this.majorRadius * this.minorRadius; }
  get volume(): number { return 2 * Math.PI * Math.PI * this.majorRadius * this.minorRadius * this.minorRadius; }

  getMajorCircle(): Circle3d { return new Circle3d(this.position, this.direction, this.majorRadius); }
  /** The tube's cross-section at an angle around the ring. */
  getMinorCircle(angle: number): Circle3d {
    const p = this.getMajorCircle().getPoint(angle);
    const dir = unit(unit(p.sub(this.position)).cross(this.direction));
    return new Circle3d(p, dir, this.minorRadius);
  }

  /** The distance from a point to the torus's surface. */
  getMinimalDistance(p: V3d): number { return Torus3d.getMinimalDistance(p, this.position, this.direction, this.majorRadius, this.minorRadius); }
  static getMinimalDistance(p: V3d, position: V3d, direction: V3d, majorRadius: number, minorRadius: number): number {
    // The plane of the ring: its (unit) normal through the position.
    const height = direction.dot(p) - direction.dot(position);
    const planePoint = p.sub(direction.mul(height));
    const distanceOnPlane = Math.abs(planePoint.distance(position) - majorRadius);
    const distanceToCircle = Math.sqrt(planePoint.distanceSquared(p) + distanceOnPlane * distanceOnPlane);
    return Math.abs(distanceToCircle - minorRadius);
  }

  /** The box around the ring, enlarged by the tube's radius. */
  get boundingBox3d(): Box3d {
    const b = this.getMajorCircle().boundingBox3d, min = b.min, max = b.max, r = this.minorRadius;
    return new Box3d(min.x - r, min.y - r, min.z - r, max.x + r, max.y + r, max.z + r);
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Torus3d)) return false;
    return this.position.equals(other.position) && this.direction.equals(other.direction) && this.majorRadius === other.majorRadius && this.minorRadius === other.minorRadius;
  }

  approximateEquals(other: Torus3d, tolerance: number = TINY): boolean {
    return this.position.approximateEquals(other.position, tolerance) && this.direction.approximateEquals(other.direction, tolerance)
        && Math.abs(this.majorRadius - other.majorRadius) <= tolerance && Math.abs(this.minorRadius - other.minorRadius) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(combineHash(this.position.getHashCode(), this.direction.getHashCode()), hashNumber(this.majorRadius)), hashNumber(this.minorRadius));
  }

  toString(): string { return `[${this.position.toString()}, ${this.direction.toString()}, ${this.majorRadius}, ${this.minorRadius}]`; }
}
