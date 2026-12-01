// Similarity3d — Euclidean3d composed with a uniform scalar scale.
//
// Action on a point: `transform(p) = euclidean.rot * (scale * p) + euclidean.trans`.
// I.e. scale-then-rotate-then-translate. This matches the convention
// where `Trafo3d.scaling(s) * euclidean.toMatrix()` is the homogeneous
// form, though we store the components rather than the matrix.

import { V3d } from "../vector/v3d.js";
import { V4d } from "../vector/v4d.js";
import { Rot3d } from "../rotation/rot3d.js";
import { M44d } from "../matrix/m44d.js";
import { Shift3d } from "./shift3d.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { Euclidean3d } from "./euclidean3d.js";
import { Trafo3d } from "./trafo3d.js";
// <generated imports>
import { M33d } from "../matrix/m33d.js";
import { M34d } from "../matrix/m34d.js";
import { Affine3d } from "../trafo/affine3d.js";
import { Scale3d } from "../trafo/scale3d.js";
import { Similarity3f } from "../trafo/similarity3f.js";
import { TINY, isMatrix, isTransformation, compose, transformationTimesMatrix, matrixTimesTransformation } from "./ops.js";
// </generated imports>

const DEG_TO_RAD = Math.PI / 180;

export class Similarity3d {
  static readonly __aardworxMathBrand: "Similarity3d" = "Similarity3d";

  /** @internal */
  readonly _euclidean: Euclidean3d;
  /** @internal */
  readonly _scale: number;


  // Lazy initialiser — resolved on first access so the field doesn't trigger
  // a cycle if Euclidean3d is still mid-load when this module evaluates.
  private static _identity: Similarity3d | undefined;
  static get identity(): Similarity3d {
    return Similarity3d._identity ??= new Similarity3d(Euclidean3d.identity, 1);
  }

  static fromEuclideanAndScale(e: Euclidean3d, s: number): Similarity3d {
    return new Similarity3d(e, s);
  }

  static translation(v: V3d): Similarity3d;
  static translation(tx: number, ty: number, tz: number): Similarity3d;
  static translation(shift: Shift3d): Similarity3d;
  static translation(a: V3d | number | Shift3d, b?: number, c?: number): Similarity3d {
    let v: V3d;
    if (typeof a === "number") v = new V3d(a, b!, c!);
    else if (a instanceof Shift3d) v = a.offset;
    else v = a;
    return new Similarity3d(Euclidean3d.fromTranslation(v), 1);
  }

  static rotation(axis: V3d, rad: number): Similarity3d;
  static rotation(rot: Rot3d): Similarity3d;
  static rotation(a: V3d | Rot3d, rad?: number): Similarity3d {
    if (a instanceof Rot3d) return new Similarity3d(Euclidean3d.fromRotation(a), 1);
    return new Similarity3d(Euclidean3d.fromRotation(Rot3d.rotation(a, rad!)), 1);
  }
  static rotationInDegrees(axis: V3d, deg: number): Similarity3d {
    return Similarity3d.rotation(axis, deg * DEG_TO_RAD);
  }
  static rotationX(rad: number): Similarity3d {
    return new Similarity3d(Euclidean3d.rotationX(rad), 1);
  }
  static rotationXInDegrees(deg: number): Similarity3d { return Similarity3d.rotationX(deg * DEG_TO_RAD); }
  static rotationY(rad: number): Similarity3d {
    return new Similarity3d(Euclidean3d.rotationY(rad), 1);
  }
  static rotationYInDegrees(deg: number): Similarity3d { return Similarity3d.rotationY(deg * DEG_TO_RAD); }
  static rotationZ(rad: number): Similarity3d {
    return new Similarity3d(Euclidean3d.rotationZ(rad), 1);
  }
  static rotationZInDegrees(deg: number): Similarity3d { return Similarity3d.rotationZ(deg * DEG_TO_RAD); }
  static rotateInto(from: V3d, into: V3d): Similarity3d {
    return new Similarity3d(Euclidean3d.fromRotation(Rot3d.rotateInto(from, into)), 1);
  }
  /** Uniform scaling. (Similarity is uniform-scale by definition.) */
  static scaling(s: number): Similarity3d {
    return new Similarity3d(Euclidean3d.identity, s);
  }

  get euclidean(): Euclidean3d { return this._euclidean; }
  get scale(): number { return this._scale; }
  get rot(): Rot3d { return this._euclidean.rot; }
  get trans(): V3d { return this._euclidean.trans; }

  // ---------- transformations ----------

  transformPos(p: V3d): V3d { return this.transform(p); }
  transformDir(d: V3d): V3d {
    return this._euclidean.rot.transform(d.mul(this._scale));
  }

  // ---------- algebra ----------

  /**
   * Composition `a.mul(b)`: do `b` first, then `a`.
   * Result components:
   *   rot   = a.rot * b.rot
   *   scale = a.scale * b.scale
   *   trans = a.scale * (a.rot * b.trans) + a.trans
   * (Note the `a.scale` factor on the translated `b.trans` because the
   * outer transform's scale is applied after `b` is fully evaluated.)
   */
  mul(other: Similarity3d): Similarity3d {
    const a = this, b = other;
    const newRot = a._euclidean.rot.mul(b._euclidean.rot);
    const newTrans = a._euclidean.rot.transform(b._euclidean.trans).mul(a._scale).add(a._euclidean.trans);
    return new Similarity3d(
      Euclidean3d.fromRotationAndTranslation(newRot, newTrans),
      a._scale * b._scale,
    );
  }

  then(other: Similarity3d): Similarity3d { return other.mul(this); }

  inverse(): Similarity3d {
    const invScale = 1 / this._scale;
    const invRot = this._euclidean.rot.inverse();
    const invTrans = invRot.transform(this._euclidean.trans).mul(-invScale);
    return new Similarity3d(
      Euclidean3d.fromRotationAndTranslation(invRot, invTrans),
      invScale,
    );
  }

  // ---------- conversions ----------

  toMatrix(): M44d {
    const m = this._euclidean.rot.toMatrixHomogeneous();
    const d = m._data;
    const s = this._scale;
    d[0] = d[0]! * s; d[1] = d[1]! * s; d[2]  = d[2]!  * s;
    d[4] = d[4]! * s; d[5] = d[5]! * s; d[6]  = d[6]!  * s;
    d[8] = d[8]! * s; d[9] = d[9]! * s; d[10] = d[10]! * s;
    d[3]  = this._euclidean.trans.x;
    d[7]  = this._euclidean.trans.y;
    d[11] = this._euclidean.trans.z;
    return m;
  }

  toTrafo3d(): Trafo3d {
    return Trafo3d.fromMatrices(this.toMatrix(), this.inverse().toMatrix());
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Similarity3d)) return false;
    return this._euclidean.equals(other._euclidean) && this._scale === other._scale;
  }

  approxEqual(other: Similarity3d, eps: number): boolean {
    return this._euclidean.approxEqual(other._euclidean, eps)
        && Math.abs(this._scale - other._scale) <= eps;
  }

  getHashCode(): number {
    return combineHash(this._euclidean.getHashCode(), hashNumber(this._scale));
  }

  toString(): string {
    return `Similarity3d(${this._euclidean.toString()}, ${this._scale})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._euclidean;
    yield this._scale;
  }

  // ---------- operator overloads (boperators) ----------
  // <generated by tools/mirror/gen-trafos.mjs: do not edit>
  /** (scale, euclidean); (scale, rot, trans); (scale, rot, tx, ty, ...); the same without the scale (1); a scale; another Similarity3d; and (euclidean, scale). */
  constructor(euclidean?: Euclidean3d, scale?: number);
  constructor(scale: number, euclidean?: Euclidean3d);
  constructor(scale: number, rot: Rot3d, trans: V3d);
  constructor(scale: number, rot: Rot3d, tX: number, tY: number, tZ: number);
  constructor(rot: Rot3d, trans: V3d);
  constructor(rot: Rot3d, tX: number, tY: number, tZ: number);
  constructor(s: Similarity3d | Similarity3f);
  constructor(a?: unknown, b?: unknown, c?: unknown, e?: number, f?: number, g?: number) {
    if (a instanceof Similarity3d) { this._scale = a._scale; this._euclidean = a._euclidean; }
    else if (a instanceof Similarity3f) { this._scale = a._scale; this._euclidean = new Euclidean3d(a._euclidean); }
    else if (typeof a === "number") { this._scale = a; this._euclidean = b === undefined ? Euclidean3d.identity : b instanceof Euclidean3d ? b : c instanceof V3d ? new Euclidean3d(b as Rot3d, c) : new Euclidean3d(b as Rot3d, c as number, e!, f!); }
    else if (a instanceof Euclidean3d) { this._euclidean = a; this._scale = typeof b === "number" ? b : 1; }
    else if (a instanceof Rot3d) { this._scale = 1; this._euclidean = b instanceof V3d ? new Euclidean3d(a, b) : new Euclidean3d(a, b as number, c as number, e!); }
    else if (a === undefined) { this._euclidean = Euclidean3d.identity; this._scale = typeof b === "number" ? b : 1; }
    else throw new Error("Similarity3d: unsupported constructor arguments");
  }
  /** With the rotation normalized. */
  get normalized(): Similarity3d { return new Similarity3d(this._scale, this._euclidean.normalized); }
  static "=="(a: Similarity3d, b: Similarity3d): boolean { return a._scale === b._scale && Euclidean3d["=="](a._euclidean, b._euclidean); }
  static "!="(a: Similarity3d, b: Similarity3d): boolean { return !Similarity3d["=="](a, b); }
  /** Within the tolerance; with three tolerances they are for the rotation's angle, the translation and the scale. */
  approximateEquals(o: Similarity3d, tolerance: number = TINY, posTolerance: number = tolerance, scaleTolerance: number = tolerance): boolean {
    return Math.abs(this._scale - o._scale) <= scaleTolerance && this._euclidean.approximateEquals(o._euclidean, tolerance, posTolerance);
  }
  /** From a rotation matrix times a uniform scale (within epsilon, else it throws) and a translation. */
  static fromM33dAndV3d(m: M33d, trans: V3d, epsilon: number = 1e-12): Similarity3d {
    const a = m._data;
    const s0 = Math.sqrt(a[0]! * a[0]! + a[3]! * a[3]! + a[6]! * a[6]!); const s1 = Math.sqrt(a[1]! * a[1]! + a[4]! * a[4]! + a[7]! * a[7]!); const s2 = Math.sqrt(a[2]! * a[2]! + a[5]! * a[5]! + a[8]! * a[8]!);
    const s = Math.pow(s0 * s1 * s2, 1 / 3); // geometric mean of the scales
    if (!(Math.abs(s0 / s - 1) < epsilon && Math.abs(s1 / s - 1) < epsilon && Math.abs(s2 / s - 1) < epsilon)) throw new Error("Matrix features non-uniform scaling");
    return new Similarity3d(s, Euclidean3d.fromM33dAndV3d(M33d.fromArray(Array.from(a, (x) => x / s)), trans, epsilon));
  }
  static fromM34d(m: M34d, epsilon: number = 1e-12): Similarity3d {
    const a = m._data;
    return Similarity3d.fromM33dAndV3d(M33d.fromArray([a[0]!, a[1]!, a[2]!, a[4]!, a[5]!, a[6]!, a[8]!, a[9]!, a[10]!]), new V3d(a[3]!, a[7]!, a[11]!), epsilon);
  }
  /** From a homogeneous matrix without perspective; throws otherwise. */
  static fromM44d(m: M44d, epsilon: number = 1e-12): Similarity3d {
    const h = m._data;
    if (!(Math.abs(h[12]!) < epsilon && Math.abs(h[13]!) < epsilon && Math.abs(h[14]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (Math.abs(h[15]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    const w = h[15]!;
    return Similarity3d.fromM33dAndV3d(M33d.fromArray([h[0]! / w, h[1]! / w, h[2]! / w, h[4]! / w, h[5]! / w, h[6]! / w, h[8]! / w, h[9]! / w, h[10]! / w]), new V3d(h[3]!, h[7]!, h[11]!), epsilon);
  }
  /** From a scale with the same factor on every axis (within epsilon, else it throws). */
  static fromScale3d(scale: Scale3d, epsilon: number = 1e-12): Similarity3d {
    const s = Math.pow(scale.x * scale.y * scale.z, 1 / 3);
    if (!(Math.abs(scale.x - s) <= epsilon && Math.abs(scale.y - s) <= epsilon && Math.abs(scale.z - s) <= epsilon)) throw new Error("Matrix features non-uniform scaling");
    return new Similarity3d(s, Euclidean3d.identity);
  }
  static fromAffine3d(affine: Affine3d, epsilon: number = 1e-12): Similarity3d { return Similarity3d.fromM44d(affine.toMatrix(), epsilon); }
  static fromTrafo3d(trafo: Trafo3d, epsilon: number = 1e-12): Similarity3d { return Similarity3d.fromM44d(trafo.forward, epsilon); }
  /** A point (scaled, rotated, then translated); for a homogeneous vector the translation counts with its last component. */
  transform(p: V3d): V3d;
  transform(p: V4d): V4d;
  transform(p: V3d | V4d): V3d | V4d {
    const s = this._scale;
    if (p instanceof V3d) return this._euclidean.transform(new V3d(p.x * s, p.y * s, p.z * s));
    return this._euclidean.transform(new V4d(p.x * s, p.y * s, p.z * s, p.w));
  }
  invTransformDir(v: V3d): V3d { const r = this._euclidean.invTransformDir(v), s = this._scale; return new V3d(r.x / s, r.y / s, r.z / s); }
  invTransformPos(p: V3d): V3d { const r = this._euclidean.invTransformPos(p), s = this._scale; return new V3d(r.x / s, r.y / s, r.z / s); }
  static rotationEuler(rollPitchYaw: V3d): Similarity3d;
  static rotationEuler(roll: number, pitch: number, yaw: number): Similarity3d;
  static rotationEuler(a: number | V3d, b?: number, c?: number): Similarity3d { return new Similarity3d(typeof a === "number" ? Rot3d.rotationEuler(a, b!, c!) : Rot3d.rotationEuler(a), new V3d(0, 0, 0)); }
  static rotationEulerInDegrees(rollPitchYaw: V3d): Similarity3d;
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Similarity3d;
  static rotationEulerInDegrees(a: number | V3d, b?: number, c?: number): Similarity3d { return new Similarity3d(typeof a === "number" ? Rot3d.rotationEulerInDegrees(a, b!, c!) : Rot3d.rotationEulerInDegrees(a), new V3d(0, 0, 0)); }
  static "*"(a: Similarity3d, b: Similarity3d): Similarity3d;
  static "*"(a: Similarity3d, v: V4d): V4d;
  static "*"(a: Similarity3d, b: M33d): M34d;
  static "*"(a: M33d, b: Similarity3d): M34d;
  static "*"(a: Similarity3d, b: M34d): M34d;
  static "*"(a: M34d, b: Similarity3d): M34d;
  static "*"(a: Similarity3d, b: M44d): M44d;
  static "*"(a: M44d, b: Similarity3d): M44d;
  static "*"(a: Similarity3d, b: Rot3d): Similarity3d;
  static "*"(a: Rot3d, b: Similarity3d): Similarity3d;
  static "*"(a: Similarity3d, b: Shift3d): Similarity3d;
  static "*"(a: Shift3d, b: Similarity3d): Similarity3d;
  static "*"(a: Similarity3d, b: Euclidean3d): Similarity3d;
  static "*"(a: Euclidean3d, b: Similarity3d): Similarity3d;
  static "*"(a: unknown, b: unknown): unknown {
    if (a instanceof Similarity3d) {
      if (b instanceof Similarity3d) return a.mul(b);
      if (b instanceof V4d) return a.transform(b);
      if (isMatrix(b)) return transformationTimesMatrix(a, b);
      if (isTransformation(b)) return compose(a, b);
    } else if (b instanceof Similarity3d) {
      if (isMatrix(a)) return matrixTimesTransformation(a, b);
      if (isTransformation(a)) return compose(a, b);
    }
    throw new Error("Similarity3d *: unsupported operands");
  }
  // </generated>
}
