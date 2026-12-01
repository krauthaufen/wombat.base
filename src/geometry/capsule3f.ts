// Do not edit; generated from src/geometry/capsule3d.ts by tools/mirror/gen-float.mjs.
// Capsule3f — all points within a radius of the segment P0-P1, as Aardvark.Base's Capsule3f (Capsule3_auto.cs).

import { V3f } from "../vector/v3f.js";
import { Box3f } from "../box/box3f.js";
import { Line3f } from "./line3f.js";
import { Cylinder3f } from "./cylinder3f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY } from "./support3f.js";
import { Capsule3d } from "./capsule3d.js";

export class Capsule3f {
  p0: V3f;
  p1: V3f;
  radius: number;

  /** From the two end points of the axis (or the axis as a segment) and the radius, or a copy of a capsule. */
  constructor(p0: V3f, p1: V3f, radius: number);
  constructor(axis: Line3f, radius: number);
  constructor(capsule: Capsule3f);
  constructor(other: Capsule3d);
  constructor(a: V3f | Line3f | Capsule3f | Capsule3d, b?: V3f | number, c?: number) {
    // The Capsule3 of the other precision: its parts, converted.
    if (a instanceof Capsule3d) a = new Capsule3f(new V3f(a.p0), new V3f(a.p1), a.radius);
    if (a instanceof Capsule3f) { this.p0 = a.p0; this.p1 = a.p1; this.radius = Math.fround(a.radius); }
    else if (a instanceof Line3f) { this.p0 = a.p0; this.p1 = a.p1; this.radius = Math.fround(b as number); }
    else { this.p0 = a; this.p1 = b as V3f; this.radius = Math.fround(c!); }
  }

  static get invalid(): Capsule3f { return new Capsule3f(new V3f(NaN, NaN, NaN), new V3f(NaN, NaN, NaN), -1); }
  get isValid(): boolean { return this.radius >= 0; }
  get isInvalid(): boolean { return this.radius < 0; }

  get axis(): Line3f { return new Line3f(this.p0, this.p1); }
  /** The cylinder between the two end points (Aardvark.Base spells it Cylider). */
  get cylinder(): Cylinder3f { return new Cylinder3f(this.p0, this.p1, this.radius); }
  get cylider(): Cylinder3f { return this.cylinder; }

  /** The box around the spheres at both ends. */
  get boundingBox3f(): Box3f {
    const a = this.p0, b = this.p1, r = this.radius;
    const lo = (x: number, y: number) => (x < y ? x : y), hi = (x: number, y: number) => (x > y ? x : y);
    return new Box3f(lo(a.x - r, b.x - r), lo(a.y - r, b.y - r), lo(a.z - r, b.z - r), hi(a.x + r, b.x + r), hi(a.y + r, b.y + r), hi(a.z + r, b.z + r));
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Capsule3f)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1) && this.radius === other.radius;
  }

  approximateEquals(other: Capsule3f, tolerance: number = TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance) && Math.abs(this.radius - other.radius) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(this.p0.getHashCode(), this.p1.getHashCode()), hashNumber(this.radius));
  }

  toString(): string { return `[${this.p0.toString()}, ${this.p1.toString()}, ${this.radius}]`; }
}
