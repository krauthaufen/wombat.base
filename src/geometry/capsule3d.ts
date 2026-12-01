// Capsule3d — all points within a radius of the segment P0-P1, as Aardvark.Base's Capsule3d (Capsule3_auto.cs).

import { V3d } from "../vector/v3d.js";
import { Box3d } from "../box/box3d.js";
import { Line3d } from "./line3d.js";
import { Cylinder3d } from "./cylinder3d.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY } from "./support3d.js";
import { Capsule3f } from "./capsule3f.js";

export class Capsule3d {
  p0: V3d;
  p1: V3d;
  radius: number;

  /** From the two end points of the axis (or the axis as a segment) and the radius, or a copy of a capsule. */
  constructor(p0: V3d, p1: V3d, radius: number);
  constructor(axis: Line3d, radius: number);
  constructor(capsule: Capsule3d);
  constructor(other: Capsule3f);
  constructor(a: V3d | Line3d | Capsule3d | Capsule3f, b?: V3d | number, c?: number) {
    // The Capsule3 of the other precision: its parts, converted.
    if (a instanceof Capsule3f) a = new Capsule3d(new V3d(a.p0), new V3d(a.p1), a.radius);
    if (a instanceof Capsule3d) { this.p0 = a.p0; this.p1 = a.p1; this.radius = a.radius; }
    else if (a instanceof Line3d) { this.p0 = a.p0; this.p1 = a.p1; this.radius = b as number; }
    else { this.p0 = a; this.p1 = b as V3d; this.radius = c!; }
  }

  static get invalid(): Capsule3d { return new Capsule3d(new V3d(NaN, NaN, NaN), new V3d(NaN, NaN, NaN), -1); }
  get isValid(): boolean { return this.radius >= 0; }
  get isInvalid(): boolean { return this.radius < 0; }

  get axis(): Line3d { return new Line3d(this.p0, this.p1); }
  /** The cylinder between the two end points (Aardvark.Base spells it Cylider). */
  get cylinder(): Cylinder3d { return new Cylinder3d(this.p0, this.p1, this.radius); }
  get cylider(): Cylinder3d { return this.cylinder; }

  /** The box around the spheres at both ends. */
  get boundingBox3d(): Box3d {
    const a = this.p0, b = this.p1, r = this.radius;
    const lo = (x: number, y: number) => (x < y ? x : y), hi = (x: number, y: number) => (x > y ? x : y);
    return new Box3d(lo(a.x - r, b.x - r), lo(a.y - r, b.y - r), lo(a.z - r, b.z - r), hi(a.x + r, b.x + r), hi(a.y + r, b.y + r), hi(a.z + r, b.z + r));
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Capsule3d)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1) && this.radius === other.radius;
  }

  approximateEquals(other: Capsule3d, tolerance: number = TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance) && Math.abs(this.radius - other.radius) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(this.p0.getHashCode(), this.p1.getHashCode()), hashNumber(this.radius));
  }

  toString(): string { return `[${this.p0.toString()}, ${this.p1.toString()}, ${this.radius}]`; }
}
