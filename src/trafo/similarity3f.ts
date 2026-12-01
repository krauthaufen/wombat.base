// Do not edit; generated from src/trafo/similarity3d.ts by tools/mirror/gen-float.mjs.
// Similarity3f — Euclidean3f composed with a uniform scalar scale.
//
// Action on a point: `transform(p) = euclidean.rot * (scale * p) + euclidean.trans`.
// I.e. scale-then-rotate-then-translate. This matches the convention
// where `Trafo3f.scaling(s) * euclidean.toMatrix()` is the homogeneous
// form, though we store the components rather than the matrix.

import { V3f } from "../vector/v3f.js";
import { V4f } from "../vector/v4f.js";
import { Rot3f } from "../rotation/rot3f.js";
import { M44f } from "../matrix/m44f.js";
import { Shift3f } from "./shift3f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { Euclidean3f } from "./euclidean3f.js";
import { Trafo3f } from "./trafo3f.js";
// <generated imports>
import { M33f } from "../matrix/m33f.js";
import { M34f } from "../matrix/m34f.js";
import { Affine3f } from "../trafo/affine3f.js";
import { Scale3f } from "../trafo/scale3f.js";
import { Similarity3d } from "../trafo/similarity3d.js";
import { TINY, isMatrix, isTransformation, compose, transformationTimesMatrix, matrixTimesTransformation } from "./opsf.js";
// </generated imports>

const DEG_TO_RAD = Math.PI / 180;

export class Similarity3f {
  static readonly __aardworxMathBrand: "Similarity3f" = "Similarity3f";

  /** @internal */
  readonly _euclidean: Euclidean3f;
  /** @internal */
  readonly _scale: number;


  // Lazy initialiser — resolved on first access so the field doesn't trigger
  // a cycle if Euclidean3f is still mid-load when this module evaluates.
  private static _identity: Similarity3f | undefined;
  static get identity(): Similarity3f {
    return Similarity3f._identity ??= new Similarity3f(Euclidean3f.identity, 1);
  }

  static fromEuclideanAndScale(e: Euclidean3f, s: number): Similarity3f {
    return new Similarity3f(e, s);
  }

  static translation(v: V3f): Similarity3f;
  static translation(tx: number, ty: number, tz: number): Similarity3f;
  static translation(shift: Shift3f): Similarity3f;
  static translation(a: V3f | number | Shift3f, b?: number, c?: number): Similarity3f {
    let v: V3f;
    if (typeof a === "number") v = new V3f(a, b!, c!);
    else if (a instanceof Shift3f) v = a.offset;
    else v = a;
    return new Similarity3f(Euclidean3f.fromTranslation(v), 1);
  }

  static rotation(axis: V3f, rad: number): Similarity3f;
  static rotation(rot: Rot3f): Similarity3f;
  static rotation(a: V3f | Rot3f, rad?: number): Similarity3f {
    if (a instanceof Rot3f) return new Similarity3f(Euclidean3f.fromRotation(a), 1);
    return new Similarity3f(Euclidean3f.fromRotation(Rot3f.rotation(a, rad!)), 1);
  }
  static rotationInDegrees(axis: V3f, deg: number): Similarity3f {
    return Similarity3f.rotation(axis, deg * DEG_TO_RAD);
  }
  static rotationX(rad: number): Similarity3f {
    return new Similarity3f(Euclidean3f.rotationX(rad), 1);
  }
  static rotationXInDegrees(deg: number): Similarity3f { return Similarity3f.rotationX(deg * DEG_TO_RAD); }
  static rotationY(rad: number): Similarity3f {
    return new Similarity3f(Euclidean3f.rotationY(rad), 1);
  }
  static rotationYInDegrees(deg: number): Similarity3f { return Similarity3f.rotationY(deg * DEG_TO_RAD); }
  static rotationZ(rad: number): Similarity3f {
    return new Similarity3f(Euclidean3f.rotationZ(rad), 1);
  }
  static rotationZInDegrees(deg: number): Similarity3f { return Similarity3f.rotationZ(deg * DEG_TO_RAD); }
  static rotateInto(from: V3f, into: V3f): Similarity3f {
    return new Similarity3f(Euclidean3f.fromRotation(Rot3f.rotateInto(from, into)), 1);
  }
  /** Uniform scaling. (Similarity is uniform-scale by definition.) */
  static scaling(s: number): Similarity3f {
    return new Similarity3f(Euclidean3f.identity, s);
  }

  get euclidean(): Euclidean3f { return this._euclidean; }
  get scale(): number { return Math.fround(this._scale); }
  get rot(): Rot3f { return this._euclidean.rot; }
  get trans(): V3f { return this._euclidean.trans; }

  // ---------- transformations ----------

  transformPos(p: V3f): V3f { return this.transform(p); }
  transformDir(d: V3f): V3f {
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
  mul(other: Similarity3f): Similarity3f {
    const a = this, b = other;
    const newRot = a._euclidean.rot.mul(b._euclidean.rot);
    const newTrans = a._euclidean.rot.transform(b._euclidean.trans).mul(a._scale).add(a._euclidean.trans);
    return new Similarity3f(
      Euclidean3f.fromRotationAndTranslation(newRot, newTrans),
      a._scale * b._scale,
    );
  }

  then(other: Similarity3f): Similarity3f { return other.mul(this); }

  inverse(): Similarity3f {
    const invScale = 1 / this._scale;
    const invRot = this._euclidean.rot.inverse();
    const invTrans = invRot.transform(this._euclidean.trans).mul(-invScale);
    return new Similarity3f(
      Euclidean3f.fromRotationAndTranslation(invRot, invTrans),
      invScale,
    );
  }

  // ---------- conversions ----------

  toMatrix(): M44f {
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

  toTrafo3f(): Trafo3f {
    return Trafo3f.fromMatrices(this.toMatrix(), this.inverse().toMatrix());
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Similarity3f)) return false;
    return this._euclidean.equals(other._euclidean) && this._scale === other._scale;
  }

  approxEqual(other: Similarity3f, eps: number): boolean {
    return this._euclidean.approxEqual(other._euclidean, eps)
        && Math.abs(this._scale - other._scale) <= eps;
  }

  getHashCode(): number {
    return combineHash(this._euclidean.getHashCode(), hashNumber(this._scale));
  }

  toString(): string {
    return `Similarity3f(${this._euclidean.toString()}, ${this._scale})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._euclidean;
    yield this._scale;
  }

  // ---------- operator overloads (boperators) ----------
  // <generated by tools/mirror/gen-trafos.mjs: do not edit>
  /** (scale, euclidean); (scale, rot, trans); (scale, rot, tx, ty, ...); the same without the scale (1); a scale; another Similarity3f; and (euclidean, scale). */
  constructor(euclidean?: Euclidean3f, scale?: number);
  constructor(scale: number, euclidean?: Euclidean3f);
  constructor(scale: number, rot: Rot3f, trans: V3f);
  constructor(scale: number, rot: Rot3f, tX: number, tY: number, tZ: number);
  constructor(rot: Rot3f, trans: V3f);
  constructor(rot: Rot3f, tX: number, tY: number, tZ: number);
  constructor(s: Similarity3f | Similarity3d);
  constructor(a?: unknown, b?: unknown, c?: unknown, e?: number, f?: number, g?: number) {
    if (a instanceof Similarity3f) { this._scale = Math.fround(a._scale); this._euclidean = a._euclidean; }
    else if (a instanceof Similarity3d) { this._scale = Math.fround(a._scale); this._euclidean = new Euclidean3f(a._euclidean); }
    else if (typeof a === "number") { this._scale = Math.fround(a); this._euclidean = b === undefined ? Euclidean3f.identity : b instanceof Euclidean3f ? b : c instanceof V3f ? new Euclidean3f(b as Rot3f, c) : new Euclidean3f(b as Rot3f, c as number, e!, f!); }
    else if (a instanceof Euclidean3f) { this._euclidean = a; this._scale = Math.fround(typeof b === "number" ? b : 1); }
    else if (a instanceof Rot3f) { this._scale = 1; this._euclidean = b instanceof V3f ? new Euclidean3f(a, b) : new Euclidean3f(a, b as number, c as number, e!); }
    else if (a === undefined) { this._euclidean = Euclidean3f.identity; this._scale = Math.fround(typeof b === "number" ? b : 1); }
    else throw new Error("Similarity3f: unsupported constructor arguments");
  }
  /** With the rotation normalized. */
  get normalized(): Similarity3f { return new Similarity3f(this._scale, this._euclidean.normalized); }
  static "=="(a: Similarity3f, b: Similarity3f): boolean { return a._scale === b._scale && Euclidean3f["=="](a._euclidean, b._euclidean); }
  static "!="(a: Similarity3f, b: Similarity3f): boolean { return !Similarity3f["=="](a, b); }
  /** Within the tolerance; with three tolerances they are for the rotation's angle, the translation and the scale. */
  approximateEquals(o: Similarity3f, tolerance: number = TINY, posTolerance: number = tolerance, scaleTolerance: number = tolerance): boolean {
    return Math.abs(this._scale - o._scale) <= scaleTolerance && this._euclidean.approximateEquals(o._euclidean, tolerance, posTolerance);
  }
  /** From a rotation matrix times a uniform scale (within epsilon, else it throws) and a translation. */
  static fromM33fAndV3f(m: M33f, trans: V3f, epsilon: number = 1e-5): Similarity3f {
    const a = m._data;
    const s0 = Math.sqrt(a[0]! * a[0]! + a[3]! * a[3]! + a[6]! * a[6]!); const s1 = Math.sqrt(a[1]! * a[1]! + a[4]! * a[4]! + a[7]! * a[7]!); const s2 = Math.sqrt(a[2]! * a[2]! + a[5]! * a[5]! + a[8]! * a[8]!);
    const s = Math.pow(s0 * s1 * s2, 1 / 3); // geometric mean of the scales
    if (!(Math.abs(s0 / s - 1) < epsilon && Math.abs(s1 / s - 1) < epsilon && Math.abs(s2 / s - 1) < epsilon)) throw new Error("Matrix features non-uniform scaling");
    return new Similarity3f(s, Euclidean3f.fromM33fAndV3f(M33f.fromArray(Array.from(a, (x) => x / s)), trans, epsilon));
  }
  static fromM34f(m: M34f, epsilon: number = 1e-5): Similarity3f {
    const a = m._data;
    return Similarity3f.fromM33fAndV3f(M33f.fromArray([a[0]!, a[1]!, a[2]!, a[4]!, a[5]!, a[6]!, a[8]!, a[9]!, a[10]!]), new V3f(a[3]!, a[7]!, a[11]!), epsilon);
  }
  /** From a homogeneous matrix without perspective; throws otherwise. */
  static fromM44f(m: M44f, epsilon: number = 1e-5): Similarity3f {
    const h = m._data;
    if (!(Math.abs(h[12]!) < epsilon && Math.abs(h[13]!) < epsilon && Math.abs(h[14]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (Math.abs(h[15]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    const w = h[15]!;
    return Similarity3f.fromM33fAndV3f(M33f.fromArray([h[0]! / w, h[1]! / w, h[2]! / w, h[4]! / w, h[5]! / w, h[6]! / w, h[8]! / w, h[9]! / w, h[10]! / w]), new V3f(h[3]!, h[7]!, h[11]!), epsilon);
  }
  /** From a scale with the same factor on every axis (within epsilon, else it throws). */
  static fromScale3f(scale: Scale3f, epsilon: number = 1e-5): Similarity3f {
    const s = Math.pow(scale.x * scale.y * scale.z, 1 / 3);
    if (!(Math.abs(scale.x - s) <= epsilon && Math.abs(scale.y - s) <= epsilon && Math.abs(scale.z - s) <= epsilon)) throw new Error("Matrix features non-uniform scaling");
    return new Similarity3f(s, Euclidean3f.identity);
  }
  static fromAffine3f(affine: Affine3f, epsilon: number = 1e-5): Similarity3f { return Similarity3f.fromM44f(affine.toMatrix(), epsilon); }
  static fromTrafo3f(trafo: Trafo3f, epsilon: number = 1e-5): Similarity3f { return Similarity3f.fromM44f(trafo.forward, epsilon); }
  /** A point (scaled, rotated, then translated); for a homogeneous vector the translation counts with its last component. */
  transform(p: V3f): V3f;
  transform(p: V4f): V4f;
  transform(p: V3f | V4f): V3f | V4f {
    const s = this._scale;
    if (p instanceof V3f) return this._euclidean.transform(new V3f(p.x * s, p.y * s, p.z * s));
    return this._euclidean.transform(new V4f(p.x * s, p.y * s, p.z * s, p.w));
  }
  invTransformDir(v: V3f): V3f { const r = this._euclidean.invTransformDir(v), s = this._scale; return new V3f(r.x / s, r.y / s, r.z / s); }
  invTransformPos(p: V3f): V3f { const r = this._euclidean.invTransformPos(p), s = this._scale; return new V3f(r.x / s, r.y / s, r.z / s); }
  static rotationEuler(rollPitchYaw: V3f): Similarity3f;
  static rotationEuler(roll: number, pitch: number, yaw: number): Similarity3f;
  static rotationEuler(a: number | V3f, b?: number, c?: number): Similarity3f { return new Similarity3f(typeof a === "number" ? Rot3f.rotationEuler(a, b!, c!) : Rot3f.rotationEuler(a), new V3f(0, 0, 0)); }
  static rotationEulerInDegrees(rollPitchYaw: V3f): Similarity3f;
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Similarity3f;
  static rotationEulerInDegrees(a: number | V3f, b?: number, c?: number): Similarity3f { return new Similarity3f(typeof a === "number" ? Rot3f.rotationEulerInDegrees(a, b!, c!) : Rot3f.rotationEulerInDegrees(a), new V3f(0, 0, 0)); }
  static "*"(a: Similarity3f, b: Similarity3f): Similarity3f;
  static "*"(a: Similarity3f, v: V4f): V4f;
  static "*"(a: Similarity3f, b: M33f): M34f;
  static "*"(a: M33f, b: Similarity3f): M34f;
  static "*"(a: Similarity3f, b: M34f): M34f;
  static "*"(a: M34f, b: Similarity3f): M34f;
  static "*"(a: Similarity3f, b: M44f): M44f;
  static "*"(a: M44f, b: Similarity3f): M44f;
  static "*"(a: Similarity3f, b: Rot3f): Similarity3f;
  static "*"(a: Rot3f, b: Similarity3f): Similarity3f;
  static "*"(a: Similarity3f, b: Shift3f): Similarity3f;
  static "*"(a: Shift3f, b: Similarity3f): Similarity3f;
  static "*"(a: Similarity3f, b: Euclidean3f): Similarity3f;
  static "*"(a: Euclidean3f, b: Similarity3f): Similarity3f;
  static "*"(a: unknown, b: unknown): unknown {
    if (a instanceof Similarity3f) {
      if (b instanceof Similarity3f) return a.mul(b);
      if (b instanceof V4f) return a.transform(b);
      if (isMatrix(b)) return transformationTimesMatrix(a, b);
      if (isTransformation(b)) return compose(a, b);
    } else if (b instanceof Similarity3f) {
      if (isMatrix(a)) return matrixTimesTransformation(a, b);
      if (isTransformation(a)) return compose(a, b);
    }
    throw new Error("Similarity3f *: unsupported operands");
  }
  // </generated>
}
