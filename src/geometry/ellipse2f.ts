// Do not edit; generated from src/geometry/ellipse2d.ts by tools/mirror/gen-float.mjs.
// Ellipse2f of Aardvark.Base: a center and two conjugate half-axes (any two conjugate half-diameters describe an
// ellipse; fromConjugateDiameters gives the perpendicular ones, major first). Ported from Aardvark.Base 5.3.24.

import { V2f } from "../vector/v2f.js";
import { combineHash } from "../internal/hash.js";
import { Ellipse2d } from "./ellipse2d.js";

const TINY = 4 * 1.1920928955078125e-7;

export class Ellipse2f {
  center: V2f;
  axis0: V2f;
  axis1: V2f;

  /** (center, axis0, axis1), or a copy. */
  constructor(center: V2f | Ellipse2f | Ellipse2d, axis0?: V2f, axis1?: V2f) {
    // The Ellipse2 of the other precision: its parts, converted.
    if (center instanceof Ellipse2d) center = new Ellipse2f(new V2f(center.center), new V2f(center.axis0), new V2f(center.axis1));
    if (center instanceof Ellipse2f) { this.center = center.center; this.axis0 = center.axis0; this.axis1 = center.axis1; return; }
    this.center = center;
    this.axis0 = axis0!;
    this.axis1 = axis1!;
  }

  static get zero(): Ellipse2f { return new Ellipse2f(new V2f(0, 0), new V2f(0, 0), new V2f(0, 0)); }

  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get area(): number { return Math.fround(Math.abs(this.axis0.x * this.axis1.y - this.axis0.y * this.axis1.x) * Math.PI); }

  /** The ellipse with the conjugate half-diameters a and b, as its perpendicular half-axes: the major one first. */
  static fromConjugateDiameters(center: V2f, a: V2f, b: V2f): Ellipse2f { return Ellipse2f.fromConjugateDiametersWithAxes(center, a, b).ellipse; }
  /** As fromConjugateDiameters, with the squared lengths of the major and the minor half-axis (Aardvark.Base's out parameters). */
  static fromConjugateDiametersWithAxes(center: V2f, a: V2f, b: V2f): { ellipse: Ellipse2f; major2: number; minor2: number } {
    const ab = a.dot(b);
    let a2 = a.lengthSquared(), b2 = b.lengthSquared();
    if (Math.abs(ab) < TINY) {
      return a2 >= b2 ? { ellipse: new Ellipse2f(center, a, b), major2: a2, minor2: b2 } : { ellipse: new Ellipse2f(center, b, a), major2: b2, minor2: a2 };
    }
    const t = 0.5 * Math.atan2(2 * ab, a2 - b2), ct = Math.cos(t), st = Math.sin(t);
    const v0 = new V2f(a.x * ct + b.x * st, a.y * ct + b.y * st), v1 = new V2f(b.x * ct - a.x * st, b.y * ct - a.y * st);
    a2 = v0.lengthSquared(); b2 = v1.lengthSquared();
    return a2 >= b2 ? { ellipse: new Ellipse2f(center, v0, v1), major2: a2, minor2: b2 } : { ellipse: new Ellipse2f(center, v1, v0), major2: b2, minor2: a2 };
  }

  /** The vector from the center to the point at the angle alpha. */
  getVector(alpha: number): V2f { const c = Math.cos(alpha), s = Math.sin(alpha); return new V2f(this.axis0.x * c + this.axis1.x * s, this.axis0.y * c + this.axis1.y * s); }
  /** The point at the angle alpha. */
  getPoint(alpha: number): V2f { const v = this.getVector(alpha); return new V2f(this.center.x + v.x, this.center.y + v.y); }

  /** Calls the action with `count` vectors from the center, evenly spaced in angle from axis0 on, and their indices. */
  forEachVector(count: number, action: (index: number, vector: V2f) => void): void {
    const d = (Math.PI * 2) / count;
    const sh = Math.sin(d * 0.5), a = sh * sh * 2, b = Math.sin(d);
    let ct = 1, st = 0;
    action(0, this.axis0);
    for (let i = 1; i < count; i++) {
      const dct = a * ct + b * st, dst = a * st - b * ct;
      ct -= dct; st -= dst;
      action(i, new V2f(this.axis0.x * ct + this.axis1.x * st, this.axis0.y * ct + this.axis1.y * st));
    }
  }
  /** `count` points of the ellipse, evenly spaced in angle from center + axis0 on. */
  getPoints(count: number): V2f[] {
    const out = new Array<V2f>(count);
    this.forEachVector(count, (i, v) => { out[i] = new V2f(this.center.x + v.x, this.center.y + v.y); });
    return out;
  }

  equals(other: unknown): boolean {
    return other instanceof Ellipse2f && this.center.equals(other.center) && this.axis0.equals(other.axis0) && this.axis1.equals(other.axis1);
  }
  approximateEquals(other: Ellipse2f, tolerance: number = TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && this.axis0.approximateEquals(other.axis0, tolerance) && this.axis1.approximateEquals(other.axis1, tolerance);
  }
  getHashCode(): number { return combineHash(combineHash(this.center.getHashCode(), this.axis0.getHashCode()), this.axis1.getHashCode()); }
  toString(): string { return `[${this.center.toString()}, ${this.axis0.toString()}, ${this.axis1.toString()}]`; }
}
