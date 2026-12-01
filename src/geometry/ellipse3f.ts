// Do not edit; generated from src/geometry/ellipse3d.ts by tools/mirror/gen-float.mjs.
// Ellipse3f — a centre, the normal of its plane and two axes (conjugate half diameters), as Aardvark.Base's
// Ellipse3f (Ellipse_auto.cs, Ellipse3_auto.cs).

import { V3f } from "../vector/v3f.js";
import { combineHash } from "../internal/hash.js";
import { TINY, isTiny } from "./support3f.js";
import { Ellipse3d } from "./ellipse3d.js";

export class Ellipse3f {
  center: V3f;
  normal: V3f;
  axis0: V3f;
  axis1: V3f;

  constructor(center: V3f, normal: V3f, axis0: V3f, axis1: V3f);
  constructor(ellipse: Ellipse3f);
  constructor(other: Ellipse3d);
  constructor(a: V3f | Ellipse3f | Ellipse3d, normal?: V3f, axis0?: V3f, axis1?: V3f) {
    // The Ellipse3 of the other precision: its parts, converted.
    if (a instanceof Ellipse3d) a = new Ellipse3f(new V3f(a.center), new V3f(a.normal), new V3f(a.axis0), new V3f(a.axis1));
    if (a instanceof Ellipse3f) { this.center = a.center; this.normal = a.normal; this.axis0 = a.axis0; this.axis1 = a.axis1; }
    else { this.center = a; this.normal = normal!; this.axis0 = axis0!; this.axis1 = axis1!; }
  }

  /** The ellipse with the conjugate half diameters a and b, its axes turned so that they are its major and minor axis. */
  static fromConjugateDiameters(center: V3f, normal: V3f, a: V3f, b: V3f): Ellipse3f {
    return Ellipse3f.fromConjugateDiametersWithLengths(center, normal, a, b).ellipse;
  }

  /** The same, with the squared lengths of the major and the minor axis. */
  static fromConjugateDiametersWithLengths(center: V3f, normal: V3f, a: V3f, b: V3f): { ellipse: Ellipse3f; major2: number; minor2: number } {
    const ab = a.dot(b);
    let a2 = a.lengthSquared(), b2 = b.lengthSquared();
    if (isTiny(ab)) {
      return a2 >= b2 ? { ellipse: new Ellipse3f(center, normal, a, b), major2: a2, minor2: b2 } : { ellipse: new Ellipse3f(center, normal, b, a), major2: b2, minor2: a2 };
    }
    const t = 0.5 * Math.atan2(2 * ab, a2 - b2);
    const ct = Math.cos(t), st = Math.sin(t);
    const v0 = a.mul(ct).add(b.mul(st)), v1 = b.mul(ct).sub(a.mul(st));
    a2 = v0.lengthSquared(); b2 = v1.lengthSquared();
    return a2 >= b2 ? { ellipse: new Ellipse3f(center, normal, v0, v1), major2: a2, minor2: b2 } : { ellipse: new Ellipse3f(center, normal, v1, v0), major2: b2, minor2: a2 };
  }

  static get zero(): Ellipse3f { return new Ellipse3f(new V3f(0, 0, 0), new V3f(0, 0, 0), new V3f(0, 0, 0), new V3f(0, 0, 0)); }
  static get invalid(): Ellipse3f { return new Ellipse3f(new V3f(NaN, NaN, NaN), new V3f(0, 0, 0), new V3f(NaN, NaN, NaN), new V3f(NaN, NaN, NaN)); }
  /** An ellipse is valid when its normal is not zero. */
  get isValid(): boolean { const n = this.normal; return n.x !== 0 || n.y !== 0 || n.z !== 0; }
  get isInvalid(): boolean { return !this.isValid; }
  get area(): number { return Math.fround(this.axis0.cross(this.axis1).length() * Math.PI); }

  /** The vector from the centre to the point at the angle alpha. */
  getVector(alpha: number): V3f { return this.axis0.mul(Math.cos(alpha)).add(this.axis1.mul(Math.sin(alpha))); }
  getPoint(alpha: number): V3f { return this.center.add(this.axis0.mul(Math.cos(alpha))).add(this.axis1.mul(Math.sin(alpha))); }

  /** Calls the action with count vectors from the centre to points evenly spread (by angle) around the ellipse. */
  forEachVector(count: number, indexVectorAct: (index: number, vector: V3f) => void): void {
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
  getPoints(count: number): V3f[] {
    const array = new Array<V3f>(count);
    const c = this.center;
    this.forEachVector(count, (i, v) => { array[i] = c.add(v); });
    return array;
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Ellipse3f)) return false;
    return this.center.equals(other.center) && this.normal.equals(other.normal) && this.axis0.equals(other.axis0) && this.axis1.equals(other.axis1);
  }

  approximateEquals(other: Ellipse3f, tolerance: number = TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && this.normal.approximateEquals(other.normal, tolerance)
        && this.axis0.approximateEquals(other.axis0, tolerance) && this.axis1.approximateEquals(other.axis1, tolerance);
  }

  getHashCode(): number {
    return combineHash(combineHash(combineHash(this.center.getHashCode(), this.normal.getHashCode()), this.axis0.getHashCode()), this.axis1.getHashCode());
  }

  toString(): string { return `[${this.center.toString()}, ${this.normal.toString()}, ${this.axis0.toString()}, ${this.axis1.toString()}]`; }
}
