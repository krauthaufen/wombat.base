// Do not edit; generated from src/geometry/circle3d.ts by tools/mirror/gen-float.mjs.
// Circle3f — oriented disk: center + unit normal + radius, as Aardvark.Base's Circle3f (Circle3_auto.cs).

import { V3f } from "../vector/v3f.js";
import { Box3f } from "../box/box3f.js";
import { Trafo3f } from "../trafo/trafo3f.js";
import { Plane3f } from "./plane3f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, boxOfPoints, unit } from "./support3f.js";
import { Circle3d } from "./circle3d.js";

export class Circle3f {
  center: V3f;
  radius: number;
  normal: V3f;

  /** Aardvark.Base's order: center, normal, radius; a copy of a circle. */
  constructor(center: V3f, normal: V3f, radius: number);
  /** This library's earlier order: center, radius, normal. */
  constructor(center: V3f, radius: number, normal: V3f);
  constructor(circle: Circle3f);
  constructor(other: Circle3d);
  constructor(a: V3f | Circle3f | Circle3d, b?: V3f | number, c?: V3f | number) {
    // The Circle3 of the other precision: its parts, converted.
    if (a instanceof Circle3d) a = new Circle3f(new V3f(a.center), new V3f(a.normal), a.radius);
    if (a instanceof Circle3f) { this.center = a.center; this.normal = a.normal; this.radius = Math.fround(a.radius); }
    else if (typeof b === "number") { this.center = a; this.radius = Math.fround(b); this.normal = c as V3f; }
    else { this.center = a; this.normal = b as V3f; this.radius = Math.fround(c as number); }
  }

  static get zero(): Circle3f { return new Circle3f(new V3f(0, 0, 0), new V3f(0, 0, 1), 0); }
  static get invalid(): Circle3f { return new Circle3f(new V3f(NaN, NaN, NaN), new V3f(NaN, NaN, NaN), -1); }
  get isValid(): boolean { return this.radius >= 0; }
  get isInvalid(): boolean { return this.radius < 0; }

  get radiusSquared(): number { return Math.fround(this.radius * this.radius); }
  area(): number { return Math.fround(Math.PI * this.radius * this.radius); }
  circumference(): number { return Math.fround(2 * Math.PI * this.radius); }

  /** A vector of the circle's plane from the center to its rim; with {@link axisV} it spans the circle. */
  get axisU(): V3f {
    const dir = Math.abs(this.normal.x) > 0.9 ? new V3f(0, 1, 0) : new V3f(1, 0, 0);
    return unit(this.normal.cross(dir)).mul(this.radius);
  }
  /** The vector of the circle's plane normal to {@link axisU}, from the center to the rim. */
  get axisV(): V3f { return unit(this.axisU.cross(this.normal)).mul(this.radius); }
  /**
   * The center moved along {@link axisU} by the radius. As in Aardvark.Base, where AxisU already has the radius's
   * length, this lies on the circle only for a radius of 1.
   */
  get point(): V3f { return this.center.add(this.axisU.mul(this.radius)); }
  /** The plane the circle lies in. */
  get plane(): Plane3f { return new Plane3f(this.normal, this.center); }
  /** The point of the circle at an angle from {@link axisU} towards {@link axisV}. */
  getPoint(angle: number): V3f { return this.center.add(this.axisU.mul(Math.cos(angle))).add(this.axisV.mul(Math.sin(angle))); }

  /** tesselation points evenly around the circle; the first one once more at the end when asked. */
  points(tesselation: number, duplicateClosePoint: boolean = false): V3f[] {
    if (tesselation < 3) throw new RangeError("tesselation must be at least 3.");
    const u = this.axisU, v = this.axisV, result: V3f[] = [];
    for (let i = 0; i < tesselation + (duplicateClosePoint ? 1 : 0); i++) {
      const angle = i / tesselation * (2 * Math.PI);
      result.push(this.center.add(u.mul(Math.cos(angle))).add(v.mul(Math.sin(angle))));
    }
    return result;
  }

  /** The box around the four points of the circle along its two axes. */
  get boundingBox3f(): Box3f {
    const u = this.axisU, v = this.axisV, c = this.center;
    return boxOfPoints(c.add(u), c.sub(u), c.add(v), c.sub(v));
  }

  /**
   * Closest point on the disk (interior + boundary). Projects `p`
   * onto the plane, then clamps the in-plane offset to `radius`.
   */
  closestPoint(p: V3f): V3f {
    const d = p.sub(this.center);
    const onPlane = d.sub(this.normal.mul(d.dot(this.normal)));
    const l = onPlane.length();
    if (l <= this.radius) return this.center.add(onPlane);
    return this.center.add(onPlane.mul(this.radius / l));
  }

  distance(p: V3f): number {
    return Math.fround(p.sub(this.closestPoint(p)).length());
  }

  transformed(t: Trafo3f): Circle3f {
    const c = t.forward.transformPos(this.center);
    const n = t.forward.transformDir(this.normal).normalize();
    const sx = t.forward.transformDir(V3f.unitX).length();
    const sy = t.forward.transformDir(V3f.unitY).length();
    const sz = t.forward.transformDir(V3f.unitZ).length();
    return new Circle3f(c, this.radius * Math.max(sx, sy, sz), n);
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Circle3f)) return false;
    return this.center.equals(other.center) && this.radius === other.radius && this.normal.equals(other.normal);
  }

  approxEqual(other: Circle3f, eps: number): boolean {
    return this.center.approxEqual(other.center, eps)
        && Math.abs(this.radius - other.radius) <= eps
        && this.normal.approxEqual(other.normal, eps);
  }

  approximateEquals(other: Circle3f, tolerance: number = TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && this.normal.approximateEquals(other.normal, tolerance)
        && Math.abs(this.radius - other.radius) <= tolerance;
  }

  getHashCode(): number {
    return combineHash(combineHash(this.center.getHashCode(), hashNumber(this.radius)), this.normal.getHashCode());
  }

  toString(): string {
    return `Circle3f(c=${this.center.toString()}, r=${this.radius}, n=${this.normal.toString()})`;
  }
}
