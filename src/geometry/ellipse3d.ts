// Ellipse3d — a centre, the normal of its plane and two axes (conjugate half diameters), as Aardvark.Base's
// Ellipse3d (Ellipse_auto.cs, Ellipse3_auto.cs).

import { V3d } from "../vector/v3d.js";
import { combineHash } from "../internal/hash.js";
import { TINY, isTiny } from "./support3d.js";
import { Ellipse3f } from "./ellipse3f.js";

export class Ellipse3d {
  center: V3d;
  normal: V3d;
  axis0: V3d;
  axis1: V3d;

  constructor(center: V3d, normal: V3d, axis0: V3d, axis1: V3d);
  constructor(ellipse: Ellipse3d);
  constructor(other: Ellipse3f);
  constructor(a: V3d | Ellipse3d | Ellipse3f, normal?: V3d, axis0?: V3d, axis1?: V3d) {
    // The Ellipse3 of the other precision: its parts, converted.
    if (a instanceof Ellipse3f) a = new Ellipse3d(new V3d(a.center), new V3d(a.normal), new V3d(a.axis0), new V3d(a.axis1));
    if (a instanceof Ellipse3d) { this.center = a.center; this.normal = a.normal; this.axis0 = a.axis0; this.axis1 = a.axis1; }
    else { this.center = a; this.normal = normal!; this.axis0 = axis0!; this.axis1 = axis1!; }
  }

  /** The ellipse with the conjugate half diameters a and b, its axes turned so that they are its major and minor axis. */
  static fromConjugateDiameters(center: V3d, normal: V3d, a: V3d, b: V3d): Ellipse3d {
    return Ellipse3d.fromConjugateDiametersWithLengths(center, normal, a, b).ellipse;
  }

  /** The same, with the squared lengths of the major and the minor axis. */
  static fromConjugateDiametersWithLengths(center: V3d, normal: V3d, a: V3d, b: V3d): { ellipse: Ellipse3d; major2: number; minor2: number } {
    const ab = a.dot(b);
    let a2 = a.lengthSquared(), b2 = b.lengthSquared();
    if (isTiny(ab)) {
      return a2 >= b2 ? { ellipse: new Ellipse3d(center, normal, a, b), major2: a2, minor2: b2 } : { ellipse: new Ellipse3d(center, normal, b, a), major2: b2, minor2: a2 };
    }
    const t = 0.5 * Math.atan2(2 * ab, a2 - b2);
    const ct = Math.cos(t), st = Math.sin(t);
    const v0 = a.mul(ct).add(b.mul(st)), v1 = b.mul(ct).sub(a.mul(st));
    a2 = v0.lengthSquared(); b2 = v1.lengthSquared();
    return a2 >= b2 ? { ellipse: new Ellipse3d(center, normal, v0, v1), major2: a2, minor2: b2 } : { ellipse: new Ellipse3d(center, normal, v1, v0), major2: b2, minor2: a2 };
  }

  static get zero(): Ellipse3d { return new Ellipse3d(new V3d(0, 0, 0), new V3d(0, 0, 0), new V3d(0, 0, 0), new V3d(0, 0, 0)); }
  static get invalid(): Ellipse3d { return new Ellipse3d(new V3d(NaN, NaN, NaN), new V3d(0, 0, 0), new V3d(NaN, NaN, NaN), new V3d(NaN, NaN, NaN)); }
  /** An ellipse is valid when its normal is not zero. */
  get isValid(): boolean { const n = this.normal; return n.x !== 0 || n.y !== 0 || n.z !== 0; }
  get isInvalid(): boolean { return !this.isValid; }
  get area(): number { return this.axis0.cross(this.axis1).length() * Math.PI; }

  /** The vector from the centre to the point at the angle alpha. */
  getVector(alpha: number): V3d { return this.axis0.mul(Math.cos(alpha)).add(this.axis1.mul(Math.sin(alpha))); }
  getPoint(alpha: number): V3d { return this.center.add(this.axis0.mul(Math.cos(alpha))).add(this.axis1.mul(Math.sin(alpha))); }

  /** Calls the action with count vectors from the centre to points evenly spread (by angle) around the ellipse. */
  forEachVector(count: number, indexVectorAct: (index: number, vector: V3d) => void): void {
    const d = 2 * Math.PI / count;
    const sh = Math.sin(d * 0.5);
    const a = sh * sh * 2, b = Math.sin(d); // the trigonometric recurrence
    let ct = 1, st = 0;
    indexVectorAct(0, this.axis0);
    for (let i = 1; i < count; i++) {
      const dct = a * ct + b * st, dst = a * st - b * ct;
      ct -= dct; st -= dst; // cos (t + d), sin (t + d)
      indexVectorAct(i, this.axis0.mul(ct).add(this.axis1.mul(st)));
    }
  }

  /** count points evenly spread (by angle) around the ellipse. */
  getPoints(count: number): V3d[] {
    const array = new Array<V3d>(count);
    const c = this.center;
    this.forEachVector(count, (i, v) => { array[i] = c.add(v); });
    return array;
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Ellipse3d)) return false;
    return this.center.equals(other.center) && this.normal.equals(other.normal) && this.axis0.equals(other.axis0) && this.axis1.equals(other.axis1);
  }

  approximateEquals(other: Ellipse3d, tolerance: number = TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && this.normal.approximateEquals(other.normal, tolerance)
        && this.axis0.approximateEquals(other.axis0, tolerance) && this.axis1.approximateEquals(other.axis1, tolerance);
  }

  getHashCode(): number {
    return combineHash(combineHash(combineHash(this.center.getHashCode(), this.normal.getHashCode()), this.axis0.getHashCode()), this.axis1.getHashCode());
  }

  toString(): string { return `[${this.center.toString()}, ${this.normal.toString()}, ${this.axis0.toString()}, ${this.axis1.toString()}]`; }
}
