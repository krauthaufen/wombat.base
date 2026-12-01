// Do not edit; generated from src/geometry/cylinder3d.ts by tools/mirror/gen-float.mjs.
// Cylinder3f — finite cylinder defined by two endpoints (axis caps) and a radius, as Aardvark.Base's Cylinder3f
// (Cylinder3_auto.cs).
//
// `p0` and `p1` are the centres of the two end caps; `radius` is the
// (orthogonal) distance from the axis to the side surface.

import { V3f } from "../vector/v3f.js";
import { Box3f } from "../box/box3f.js";
import { Line3f } from "./line3f.js";
import { Circle3f } from "./circle3f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, boxOfBoxes, unit } from "./support3f.js";
import { Cylinder3d } from "./cylinder3d.js";

export class Cylinder3f {
  p0: V3f;
  p1: V3f;
  radius: number;

  /** From the two cap centres (or the axis as a segment) and the radius, or a copy of a cylinder. */
  constructor(p0: V3f, p1: V3f, radius: number);
  constructor(axis: Line3f, radius: number);
  constructor(cylinder: Cylinder3f);
  constructor(other: Cylinder3d);
  constructor(a: V3f | Line3f | Cylinder3f | Cylinder3d, b?: V3f | number, c?: number) {
    // The Cylinder3 of the other precision: its parts, converted.
    if (a instanceof Cylinder3d) a = new Cylinder3f(new V3f(a.p0), new V3f(a.p1), a.radius);
    if (a instanceof Cylinder3f) { this.p0 = a.p0; this.p1 = a.p1; this.radius = Math.fround(a.radius); }
    else if (a instanceof Line3f) { this.p0 = a.p0; this.p1 = a.p1; this.radius = Math.fround(b as number); }
    else { this.p0 = a; this.p1 = b as V3f; this.radius = Math.fround(c!); }
  }

  static get invalid(): Cylinder3f { return new Cylinder3f(new V3f(NaN, NaN, NaN), new V3f(NaN, NaN, NaN), -1); }
  get isValid(): boolean { return this.radius >= 0; }
  get isInvalid(): boolean { return this.radius < 0; }

  /** The axis as the segment from P0 to P1 (Aardvark.Base's Axis). */
  get axis(): Line3f { return new Line3f(this.p0, this.p1); }

  /** Length of the cylinder along its axis. */
  height(): number { return Math.fround(this.p1.sub(this.p0).length()); }
  get center(): V3f { return this.p0.add(this.p1).mul(0.5); }
  /** The cap at P0, facing away from P1. */
  get circle0(): Circle3f { return new Circle3f(this.p0, unit(this.p0.sub(this.p1)), this.radius); }
  /** The cap at P1, facing away from P0. */
  get circle1(): Circle3f { return new Circle3f(this.p1, unit(this.p1.sub(this.p0)), this.radius); }
  /** The area of the shell and both caps. */
  get area(): number { return Math.fround(this.radius * (2 * Math.PI) * (this.radius + this.height())); }
  get volume(): number { return Math.fround(this.radius * this.radius * Math.PI * this.height()); }

  /** How far along the axis from P0 (towards P1) a point lies. */
  getHeight(p: V3f): number {
    const dir = unit(this.p1.sub(this.p0));
    const t = p.sub(this.p0).dot(dir) / dir.lengthSquared();
    const pp = this.p0.add(dir.mul(t));
    return Math.fround(pp.sub(this.p0).dot(dir));
  }

  /** The cross-section at a height along the axis from P0. */
  getCircle(height: number): Circle3f {
    const dir = unit(this.p1.sub(this.p0));
    return new Circle3f(this.p0.add(dir.mul(height)), dir, this.radius);
  }

  /** The point of the infinite shell closest to a point. */
  getClosestPointOn(query: V3f): V3f { return query.getClosestPointOn(this); }

  /** The box around the two caps (Aardvark.Base's BoundingBox3f). */
  get boundingBox3f(): Box3f { return boxOfBoxes(this.circle0.boundingBox3f, this.circle1.boundingBox3f); }

  /**
   * Conservative axis-aligned bounding box: covers both end-cap discs
   * by adding `radius` along each axis. This is loose for slanted axes
   * but cheap and correct (encloses the entire cylinder).
   */
  get boundingBox(): Box3f {
    const r = this.radius;
    const minx = Math.min(this.p0.x, this.p1.x) - r;
    const miny = Math.min(this.p0.y, this.p1.y) - r;
    const minz = Math.min(this.p0.z, this.p1.z) - r;
    const maxx = Math.max(this.p0.x, this.p1.x) + r;
    const maxy = Math.max(this.p0.y, this.p1.y) + r;
    const maxz = Math.max(this.p0.z, this.p1.z) + r;
    return new Box3f(minx, miny, minz, maxx, maxy, maxz);
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Cylinder3f)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1) && this.radius === other.radius;
  }

  approxEqual(other: Cylinder3f, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps)
        && this.p1.approxEqual(other.p1, eps)
        && Math.abs(this.radius - other.radius) <= eps;
  }

  approximateEquals(other: Cylinder3f, tolerance: number = TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance)
        && Math.abs(this.radius - other.radius) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(this.p0.getHashCode(), this.p1.getHashCode()), hashNumber(this.radius));
  }

  toString(): string {
    return `Cylinder3f(p0=${this.p0.toString()}, p1=${this.p1.toString()}, r=${this.radius})`;
  }
}
