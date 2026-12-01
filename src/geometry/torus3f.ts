// Do not edit; generated from src/geometry/torus3d.ts by tools/mirror/gen-float.mjs.
// Torus3f — a position, the direction of its axis, and the radii of the ring and of the tube, as Aardvark.Base's
// Torus3f (Torus3_auto.cs).

import { V3f } from "../vector/v3f.js";
import { Box3f } from "../box/box3f.js";
import { Circle3f } from "./circle3f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, unit } from "./support3f.js";
import { Torus3d } from "./torus3d.js";

export class Torus3f {
  position: V3f;
  direction: V3f;
  majorRadius: number;
  minorRadius: number;

  constructor(position: V3f, direction: V3f, majorRadius: number, minorRadius: number);
  constructor(torus: Torus3f);
  constructor(other: Torus3d);
  constructor(a: V3f | Torus3f | Torus3d, direction?: V3f, majorRadius?: number, minorRadius?: number) {
    // The Torus3 of the other precision: its parts, converted.
    if (a instanceof Torus3d) a = new Torus3f(new V3f(a.position), new V3f(a.direction), a.majorRadius, a.minorRadius);
    if (a instanceof Torus3f) { this.position = a.position; this.direction = a.direction; this.majorRadius = Math.fround(a.majorRadius); this.minorRadius = Math.fround(a.minorRadius); }
    else { this.position = a; this.direction = direction!; this.majorRadius = Math.fround(majorRadius!); this.minorRadius = Math.fround(minorRadius!); }
  }

  /** The circle the tube runs along. */
  get majorCircle(): Circle3f { return this.getMajorCircle(); }
  get area(): number { return Math.fround(4 * Math.PI * Math.PI * this.majorRadius * this.minorRadius); }
  get volume(): number { return Math.fround(2 * Math.PI * Math.PI * this.majorRadius * this.minorRadius * this.minorRadius); }

  getMajorCircle(): Circle3f { return new Circle3f(this.position, this.direction, this.majorRadius); }
  /** The tube's cross-section at an angle around the ring. */
  getMinorCircle(angle: number): Circle3f {
    const p = this.getMajorCircle().getPoint(angle);
    const dir = unit(unit(p.sub(this.position)).cross(this.direction));
    return new Circle3f(p, dir, this.minorRadius);
  }

  /** The distance from a point to the torus's surface. */
  getMinimalDistance(p: V3f): number { return Math.fround(Torus3f.getMinimalDistance(p, this.position, this.direction, this.majorRadius, this.minorRadius)); }
  static getMinimalDistance(p: V3f, position: V3f, direction: V3f, majorRadius: number, minorRadius: number): number {
    // The plane of the ring: its (unit) normal through the position.
    const height = direction.dot(p) - direction.dot(position);
    const planePoint = p.sub(direction.mul(height));
    const distanceOnPlane = Math.abs(planePoint.distance(position) - majorRadius);
    const distanceToCircle = Math.sqrt(planePoint.distanceSquared(p) + distanceOnPlane * distanceOnPlane);
    return Math.fround(Math.abs(distanceToCircle - minorRadius));
  }

  /** The box around the ring, enlarged by the tube's radius. */
  get boundingBox3f(): Box3f {
    const b = this.getMajorCircle().boundingBox3f, min = b.min, max = b.max, r = this.minorRadius;
    return new Box3f(min.x - r, min.y - r, min.z - r, max.x + r, max.y + r, max.z + r);
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Torus3f)) return false;
    return this.position.equals(other.position) && this.direction.equals(other.direction) && this.majorRadius === other.majorRadius && this.minorRadius === other.minorRadius;
  }

  approximateEquals(other: Torus3f, tolerance: number = TINY): boolean {
    return this.position.approximateEquals(other.position, tolerance) && this.direction.approximateEquals(other.direction, tolerance)
        && Math.abs(this.majorRadius - other.majorRadius) <= tolerance && Math.abs(this.minorRadius - other.minorRadius) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(combineHash(this.position.getHashCode(), this.direction.getHashCode()), hashNumber(this.majorRadius)), hashNumber(this.minorRadius));
  }

  toString(): string { return `[${this.position.toString()}, ${this.direction.toString()}, ${this.majorRadius}, ${this.minorRadius}]`; }
}
