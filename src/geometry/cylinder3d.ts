// Cylinder3d — finite cylinder defined by two endpoints (axis caps) and a radius, as Aardvark.Base's Cylinder3d
// (Cylinder3_auto.cs).
//
// `p0` and `p1` are the centres of the two end caps; `radius` is the
// (orthogonal) distance from the axis to the side surface.

import { V3d } from "../vector/v3d.js";
import { Box3d } from "../box/box3d.js";
import { Line3d } from "./line3d.js";
import { Circle3d } from "./circle3d.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, boxOfBoxes, unit } from "./support3d.js";
import { Cylinder3f } from "./cylinder3f.js";

export class Cylinder3d {
  p0: V3d;
  p1: V3d;
  radius: number;

  /** From the two cap centres (or the axis as a segment) and the radius, or a copy of a cylinder. */
  constructor(p0: V3d, p1: V3d, radius: number);
  constructor(axis: Line3d, radius: number);
  constructor(cylinder: Cylinder3d);
  constructor(other: Cylinder3f);
  constructor(a: V3d | Line3d | Cylinder3d | Cylinder3f, b?: V3d | number, c?: number) {
    // The Cylinder3 of the other precision: its parts, converted.
    if (a instanceof Cylinder3f) a = new Cylinder3d(new V3d(a.p0), new V3d(a.p1), a.radius);
    if (a instanceof Cylinder3d) { this.p0 = a.p0; this.p1 = a.p1; this.radius = a.radius; }
    else if (a instanceof Line3d) { this.p0 = a.p0; this.p1 = a.p1; this.radius = b as number; }
    else { this.p0 = a; this.p1 = b as V3d; this.radius = c!; }
  }

  static get invalid(): Cylinder3d { return new Cylinder3d(new V3d(NaN, NaN, NaN), new V3d(NaN, NaN, NaN), -1); }
  get isValid(): boolean { return this.radius >= 0; }
  get isInvalid(): boolean { return this.radius < 0; }

  /** The axis as the segment from P0 to P1 (Aardvark.Base's Axis). */
  get axis(): Line3d { return new Line3d(this.p0, this.p1); }

  /** Length of the cylinder along its axis. */
  height(): number { return this.p1.sub(this.p0).length(); }
  get center(): V3d { return this.p0.add(this.p1).mul(0.5); }
  /** The cap at P0, facing away from P1. */
  get circle0(): Circle3d { return new Circle3d(this.p0, unit(this.p0.sub(this.p1)), this.radius); }
  /** The cap at P1, facing away from P0. */
  get circle1(): Circle3d { return new Circle3d(this.p1, unit(this.p1.sub(this.p0)), this.radius); }
  /** The area of the shell and both caps. */
  get area(): number { return this.radius * (2 * Math.PI) * (this.radius + this.height()); }
  get volume(): number { return this.radius * this.radius * Math.PI * this.height(); }

  /** How far along the axis from P0 (towards P1) a point lies. */
  getHeight(p: V3d): number {
    const dir = unit(this.p1.sub(this.p0));
    const t = p.sub(this.p0).dot(dir) / dir.lengthSquared();
    const pp = this.p0.add(dir.mul(t));
    return pp.sub(this.p0).dot(dir);
  }

  /** The cross-section at a height along the axis from P0. */
  getCircle(height: number): Circle3d {
    const dir = unit(this.p1.sub(this.p0));
    return new Circle3d(this.p0.add(dir.mul(height)), dir, this.radius);
  }

  /** The point of the infinite shell closest to a point. */
  getClosestPointOn(query: V3d): V3d { return query.getClosestPointOn(this); }

  /** The box around the two caps (Aardvark.Base's BoundingBox3d). */
  get boundingBox3d(): Box3d { return boxOfBoxes(this.circle0.boundingBox3d, this.circle1.boundingBox3d); }

  /**
   * Conservative axis-aligned bounding box: covers both end-cap discs
   * by adding `radius` along each axis. This is loose for slanted axes
   * but cheap and correct (encloses the entire cylinder).
   */
  get boundingBox(): Box3d {
    const r = this.radius;
    const minx = Math.min(this.p0.x, this.p1.x) - r;
    const miny = Math.min(this.p0.y, this.p1.y) - r;
    const minz = Math.min(this.p0.z, this.p1.z) - r;
    const maxx = Math.max(this.p0.x, this.p1.x) + r;
    const maxy = Math.max(this.p0.y, this.p1.y) + r;
    const maxz = Math.max(this.p0.z, this.p1.z) + r;
    return new Box3d(minx, miny, minz, maxx, maxy, maxz);
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Cylinder3d)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1) && this.radius === other.radius;
  }

  approxEqual(other: Cylinder3d, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps)
        && this.p1.approxEqual(other.p1, eps)
        && Math.abs(this.radius - other.radius) <= eps;
  }

  approximateEquals(other: Cylinder3d, tolerance: number = TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance)
        && Math.abs(this.radius - other.radius) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(this.p0.getHashCode(), this.p1.getHashCode()), hashNumber(this.radius));
  }

  toString(): string {
    return `Cylinder3d(p0=${this.p0.toString()}, p1=${this.p1.toString()}, r=${this.radius})`;
  }
}
