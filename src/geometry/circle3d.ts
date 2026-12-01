// Circle3d — oriented disk: center + unit normal + radius, as Aardvark.Base's Circle3d (Circle3_auto.cs).

import { V3d } from "../vector/v3d.js";
import { Box3d } from "../box/box3d.js";
import { Trafo3d } from "../trafo/trafo3d.js";
import { Plane3d } from "./plane3d.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, boxOfPoints, unit } from "./support3d.js";
import { Circle3f } from "./circle3f.js";

export class Circle3d {
  center: V3d;
  radius: number;
  normal: V3d;

  /** Aardvark.Base's order: center, normal, radius; a copy of a circle. */
  constructor(center: V3d, normal: V3d, radius: number);
  /** This library's earlier order: center, radius, normal. */
  constructor(center: V3d, radius: number, normal: V3d);
  constructor(circle: Circle3d);
  constructor(other: Circle3f);
  constructor(a: V3d | Circle3d | Circle3f, b?: V3d | number, c?: V3d | number) {
    // The Circle3 of the other precision: its parts, converted.
    if (a instanceof Circle3f) a = new Circle3d(new V3d(a.center), new V3d(a.normal), a.radius);
    if (a instanceof Circle3d) { this.center = a.center; this.normal = a.normal; this.radius = a.radius; }
    else if (typeof b === "number") { this.center = a; this.radius = b; this.normal = c as V3d; }
    else { this.center = a; this.normal = b as V3d; this.radius = c as number; }
  }

  static get zero(): Circle3d { return new Circle3d(new V3d(0, 0, 0), new V3d(0, 0, 1), 0); }
  static get invalid(): Circle3d { return new Circle3d(new V3d(NaN, NaN, NaN), new V3d(NaN, NaN, NaN), -1); }
  get isValid(): boolean { return this.radius >= 0; }
  get isInvalid(): boolean { return this.radius < 0; }

  get radiusSquared(): number { return this.radius * this.radius; }
  area(): number { return Math.PI * this.radius * this.radius; }
  circumference(): number { return 2 * Math.PI * this.radius; }

  /** A vector of the circle's plane from the center to its rim; with {@link axisV} it spans the circle. */
  get axisU(): V3d {
    const dir = Math.abs(this.normal.x) > 0.9 ? new V3d(0, 1, 0) : new V3d(1, 0, 0);
    return unit(this.normal.cross(dir)).mul(this.radius);
  }
  /** The vector of the circle's plane normal to {@link axisU}, from the center to the rim. */
  get axisV(): V3d { return unit(this.axisU.cross(this.normal)).mul(this.radius); }
  /**
   * The center moved along {@link axisU} by the radius. As in Aardvark.Base, where AxisU already has the radius's
   * length, this lies on the circle only for a radius of 1.
   */
  get point(): V3d { return this.center.add(this.axisU.mul(this.radius)); }
  /** The plane the circle lies in. */
  get plane(): Plane3d { return new Plane3d(this.normal, this.center); }
  /** The point of the circle at an angle from {@link axisU} towards {@link axisV}. */
  getPoint(angle: number): V3d { return this.center.add(this.axisU.mul(Math.cos(angle))).add(this.axisV.mul(Math.sin(angle))); }

  /** tesselation points evenly around the circle; the first one once more at the end when asked. */
  points(tesselation: number, duplicateClosePoint: boolean = false): V3d[] {
    if (tesselation < 3) throw new RangeError("tesselation must be at least 3.");
    const u = this.axisU, v = this.axisV, result: V3d[] = [];
    for (let i = 0; i < tesselation + (duplicateClosePoint ? 1 : 0); i++) {
      const angle = i / tesselation * (2 * Math.PI);
      result.push(this.center.add(u.mul(Math.cos(angle))).add(v.mul(Math.sin(angle))));
    }
    return result;
  }

  /** The box around the four points of the circle along its two axes. */
  get boundingBox3d(): Box3d {
    const u = this.axisU, v = this.axisV, c = this.center;
    return boxOfPoints(c.add(u), c.sub(u), c.add(v), c.sub(v));
  }

  /**
   * Closest point on the disk (interior + boundary). Projects `p`
   * onto the plane, then clamps the in-plane offset to `radius`.
   */
  closestPoint(p: V3d): V3d {
    const d = p.sub(this.center);
    const onPlane = d.sub(this.normal.mul(d.dot(this.normal)));
    const l = onPlane.length();
    if (l <= this.radius) return this.center.add(onPlane);
    return this.center.add(onPlane.mul(this.radius / l));
  }

  distance(p: V3d): number {
    return p.sub(this.closestPoint(p)).length();
  }

  transformed(t: Trafo3d): Circle3d {
    const c = t.forward.transformPos(this.center);
    const n = t.forward.transformDir(this.normal).normalize();
    const sx = t.forward.transformDir(V3d.unitX).length();
    const sy = t.forward.transformDir(V3d.unitY).length();
    const sz = t.forward.transformDir(V3d.unitZ).length();
    return new Circle3d(c, this.radius * Math.max(sx, sy, sz), n);
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Circle3d)) return false;
    return this.center.equals(other.center) && this.radius === other.radius && this.normal.equals(other.normal);
  }

  approxEqual(other: Circle3d, eps: number): boolean {
    return this.center.approxEqual(other.center, eps)
        && Math.abs(this.radius - other.radius) <= eps
        && this.normal.approxEqual(other.normal, eps);
  }

  approximateEquals(other: Circle3d, tolerance: number = TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && this.normal.approximateEquals(other.normal, tolerance)
        && Math.abs(this.radius - other.radius) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(this.center.getHashCode(), hashNumber(this.radius)), this.normal.getHashCode());
  }

  toString(): string {
    return `Circle3d(c=${this.center.toString()}, r=${this.radius}, n=${this.normal.toString()})`;
  }
}
