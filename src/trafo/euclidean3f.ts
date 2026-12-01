// Do not edit; generated from src/trafo/euclidean3d.ts by tools/mirror/gen-float.mjs.
// Euclidean3f — rigid-body transformation: rotation followed by
// translation. Stored as a Rot3f (unit quaternion) plus a V3f offset.
//
// Action on a point: `transform(p) = rot * p + trans`.
// Composition: `a.mul(b).transform(v) = a.transform(b.transform(v))`,
// which yields `rot = a.rot * b.rot` and `trans = a.rot * b.trans + a.trans`.

import { V3f } from "../vector/v3f.js";
import { V4f } from "../vector/v4f.js";
import { Rot3f } from "../rotation/rot3f.js";
import { M44f } from "../matrix/m44f.js";
import { Shift3f } from "./shift3f.js";
import { combineHash } from "../internal/hash.js";
import { Trafo3f } from "./trafo3f.js";
// <generated imports>
import { M33f } from "../matrix/m33f.js";
import { M34f } from "../matrix/m34f.js";
import { Similarity3f } from "../trafo/similarity3f.js";
import { Affine3f } from "../trafo/affine3f.js";
import { Euclidean3d } from "../trafo/euclidean3d.js";
import { TINY, isMatrix, isTransformation, compose, transformationTimesMatrix, matrixTimesTransformation } from "./opsf.js";
// </generated imports>

const DEG_TO_RAD = Math.PI / 180;

export class Euclidean3f {
  static readonly __aardworxMathBrand: "Euclidean3f" = "Euclidean3f";

  /** @internal */
  readonly _rot: Rot3f;
  /** @internal */
  readonly _trans: V3f;


  // Made on first use: the trafo classes import one another, so nothing of another class may be needed while a module loads.
  private static _identity: Euclidean3f | undefined;
  static get identity(): Euclidean3f { return Euclidean3f._identity ??= new Euclidean3f(Rot3f.identity, V3f.zero); }

  static fromRotation(r: Rot3f): Euclidean3f { return new Euclidean3f(r, V3f.zero); }
  static fromTranslation(t: V3f): Euclidean3f { return new Euclidean3f(Rot3f.identity, t); }
  static fromRotationAndTranslation(r: Rot3f, t: V3f): Euclidean3f {
    return new Euclidean3f(r, t);
  }

  // ---------- translation ----------

  static translation(v: V3f): Euclidean3f;
  static translation(tx: number, ty: number, tz: number): Euclidean3f;
  static translation(shift: Shift3f): Euclidean3f;
  static translation(a: V3f | number | Shift3f, b?: number, c?: number): Euclidean3f {
    let v: V3f;
    if (typeof a === "number") v = new V3f(a, b!, c!);
    else if (a instanceof Shift3f) v = a.offset;
    else v = a;
    return new Euclidean3f(Rot3f.identity, v);
  }

  // ---------- rotation ----------

  static rotation(axis: V3f, rad: number): Euclidean3f;
  static rotation(rot: Rot3f): Euclidean3f;
  static rotation(a: V3f | Rot3f, rad?: number): Euclidean3f {
    if (a instanceof Rot3f) return new Euclidean3f(a, V3f.zero);
    return new Euclidean3f(Rot3f.rotation(a, rad!), V3f.zero);
  }
  static rotationInDegrees(axis: V3f, deg: number): Euclidean3f {
    return Euclidean3f.rotation(axis, deg * DEG_TO_RAD);
  }
  static rotationX(rad: number): Euclidean3f { return new Euclidean3f(Rot3f.rotationX(rad), V3f.zero); }
  static rotationXInDegrees(deg: number): Euclidean3f { return Euclidean3f.rotationX(deg * DEG_TO_RAD); }
  static rotationY(rad: number): Euclidean3f { return new Euclidean3f(Rot3f.rotationY(rad), V3f.zero); }
  static rotationYInDegrees(deg: number): Euclidean3f { return Euclidean3f.rotationY(deg * DEG_TO_RAD); }
  static rotationZ(rad: number): Euclidean3f { return new Euclidean3f(Rot3f.rotationZ(rad), V3f.zero); }
  static rotationZInDegrees(deg: number): Euclidean3f { return Euclidean3f.rotationZ(deg * DEG_TO_RAD); }

  static rotationEuler(roll: number, pitch: number, yaw: number): Euclidean3f;
  static rotationEuler(rollPitchYaw: V3f): Euclidean3f;
  static rotationEuler(a: number | V3f, pitch?: number, yaw?: number): Euclidean3f {
    let r: number, p: number, y: number;
    if (typeof a === "number") { r = a; p = pitch!; y = yaw!; }
    else { r = a.x; p = a.y; y = a.z; }
    return Euclidean3f.rotationZ(y).mul(Euclidean3f.rotationY(p)).mul(Euclidean3f.rotationX(r));
  }
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Euclidean3f;
  static rotationEulerInDegrees(rollPitchYaw: V3f): Euclidean3f;
  static rotationEulerInDegrees(a: number | V3f, pitch?: number, yaw?: number): Euclidean3f {
    if (typeof a === "number") {
      return Euclidean3f.rotationEuler(a * DEG_TO_RAD, pitch! * DEG_TO_RAD, yaw! * DEG_TO_RAD);
    }
    return Euclidean3f.rotationEuler(a.mul(DEG_TO_RAD));
  }
  static rotateInto(from: V3f, into: V3f): Euclidean3f {
    return new Euclidean3f(Rot3f.rotateInto(from, into), V3f.zero);
  }

  get rot(): Rot3f { return this._rot; }
  get trans(): V3f { return this._trans; }

  // ---------- transformations ----------

  transformPos(p: V3f): V3f { return this.transform(p); }
  transformDir(d: V3f): V3f { return this._rot.transform(d); }

  // ---------- algebra ----------

  mul(other: Euclidean3f): Euclidean3f {
    return new Euclidean3f(
      this._rot.mul(other._rot),
      this._rot.transform(other._trans).add(this._trans),
    );
  }

  /** `a.then(b) === b.mul(a)`: do `this` first, then `other`. */
  then(other: Euclidean3f): Euclidean3f { return other.mul(this); }

  inverse(): Euclidean3f {
    const ri = this._rot.inverse();
    return new Euclidean3f(ri, ri.transform(this._trans).neg());
  }

  // ---------- conversions ----------

  toMatrix(): M44f {
    const m = this._rot.toMatrixHomogeneous();
    m._data[3]  = this._trans.x;
    m._data[7]  = this._trans.y;
    m._data[11] = this._trans.z;
    return m;
  }

  toTrafo3f(): Trafo3f {
    return Trafo3f.fromMatrices(this.toMatrix(), this.inverse().toMatrix());
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Euclidean3f)) return false;
    return this._rot.equals(other._rot) && this._trans.equals(other._trans);
  }

  approxEqual(other: Euclidean3f, eps: number): boolean {
    return this._rot.approxEqual(other._rot, eps)
        && this._trans.approxEqual(other._trans, eps);
  }

  getHashCode(): number {
    return combineHash(this._rot.getHashCode(), this._trans.getHashCode());
  }

  toString(): string {
    return `Euclidean3f(${this._rot.toString()}, ${this._trans.toString()})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._rot;
    yield* this._trans;
  }

  // ---------- operator overloads (boperators) ----------
  // <generated by tools/mirror/gen-trafos.mjs: do not edit>
  /** (rot, trans); (rot, tx, ty, ...); a rotation; a translation as a vector or as numbers; another Euclidean3f. */
  constructor(rot?: Rot3f, trans?: V3f);
  constructor(rot: Rot3f, tX: number, tY: number, tZ: number);
  constructor(trans: V3f);
  constructor(tX: number, tY: number, tZ: number);
  constructor(e: Euclidean3f | Euclidean3d);
  constructor(a?: unknown, b?: unknown, c?: number, e?: number) {
    if (a instanceof Euclidean3f) { this._rot = new Rot3f(a._rot); this._trans = V3f.copy(a._trans); }
    else if (a instanceof Euclidean3d) { this._rot = new Rot3f(a._rot); this._trans = new V3f(a._trans); }
    else if (a instanceof Rot3f) { this._rot = new Rot3f(a); this._trans = b === undefined ? new V3f(0, 0, 0) : b instanceof V3f ? V3f.copy(b) : new V3f(b as number, c!, e!); }
    else if (a instanceof V3f) { this._rot = new Rot3f(); this._trans = V3f.copy(a); }
    else if (typeof a === "number") { this._rot = new Rot3f(); this._trans = new V3f(a, b as number, c!); }
    else if (a === undefined) { this._rot = new Rot3f(); this._trans = b instanceof V3f ? V3f.copy(b) : new V3f(0, 0, 0); }
    else throw new Error("Euclidean3f: unsupported constructor arguments");
  }
  /** With the rotation normalized. */
  get normalized(): Euclidean3f { return new Euclidean3f(this._rot.normalized, this._trans); }
  /** The same rotation (the distance of the rotations is 0) and the same translation. */
  static "=="(a: Euclidean3f, b: Euclidean3f): boolean { return a._rot.distance(b._rot) === 0 && a._trans.x === b._trans.x && a._trans.y === b._trans.y && a._trans.z === b._trans.z; }
  static "!="(a: Euclidean3f, b: Euclidean3f): boolean { return !Euclidean3f["=="](a, b); }
  /** Within the tolerance; with two tolerances the first is for the rotation's angle, the second for the translation. */
  approximateEquals(o: Euclidean3f, tolerance: number = TINY, posTolerance: number = tolerance): boolean {
    return Math.abs(this._trans.x - o._trans.x) <= posTolerance && Math.abs(this._trans.y - o._trans.y) <= posTolerance && Math.abs(this._trans.z - o._trans.z) <= posTolerance && this._rot.approximateEquals(o._rot, tolerance);
  }
  /** From a rotation matrix (orthonormal within epsilon, else it throws) and a translation. */
  static fromM33fAndV3f(rot: M33f, trans: V3f, epsilon: number = 1e-5): Euclidean3f { return new Euclidean3f(Rot3f.fromM33f(rot, epsilon), trans); }
  static fromM34f(m: M34f, epsilon: number = 1e-5): Euclidean3f {
    const a = m._data, rot = M33f.fromArray([a[0]!, a[1]!, a[2]!, a[4]!, a[5]!, a[6]!, a[8]!, a[9]!, a[10]!]);
    return new Euclidean3f(Rot3f.fromM33f(rot, epsilon), new V3f(a[3]!, a[7]!, a[11]!));
  }
  /** From a homogeneous matrix without perspective; throws otherwise. */
  static fromM44f(m: M44f, epsilon: number = 1e-5): Euclidean3f {
    const h = m._data;
    if (!(Math.abs(h[12]!) < epsilon && Math.abs(h[13]!) < epsilon && Math.abs(h[14]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (Math.abs(h[15]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    const w = h[15]!, rot = M33f.fromArray([h[0]! / w, h[1]! / w, h[2]! / w, h[4]! / w, h[5]! / w, h[6]! / w, h[8]! / w, h[9]! / w, h[10]! / w]);
    return new Euclidean3f(Rot3f.fromM33f(rot, epsilon), new V3f(h[3]! / w, h[7]! / w, h[11]! / w));
  }
  static fromSimilarity3f(similarity: Similarity3f, epsilon: number = 1e-5): Euclidean3f {
    if (!(Math.abs(similarity.scale - 1) <= epsilon)) throw new Error("Similarity transformation contains scaling component");
    return similarity.euclidean;
  }
  static fromAffine3f(affine: Affine3f, epsilon: number = 1e-5): Euclidean3f { return Euclidean3f.fromM44f(affine.toMatrix(), epsilon); }
  static fromTrafo3f(trafo: Trafo3f, epsilon: number = 1e-5): Euclidean3f { return Euclidean3f.fromM44f(trafo.forward, epsilon); }
  /** A point (rotated, then translated); for a homogeneous vector the translation counts with its last component. */
  transform(p: V3f): V3f;
  transform(p: V4f): V4f;
  transform(p: V3f | V4f): V3f | V4f {
    if (p instanceof V3f) return this._rot.transform(p).add(this._trans);
    const r = this._rot.transform(new V3f(p.x, p.y, p.z)), w = p.w;
    return new V4f(r.x + this._trans.x * w, r.y + this._trans.y * w, r.z + this._trans.z * w, w);
  }
  invTransformDir(v: V3f): V3f { return this._rot.invTransform(v); }
  invTransformPos(p: V3f): V3f { return this._rot.invTransform(new V3f(p.x - this._trans.x, p.y - this._trans.y, p.z - this._trans.z)); }
  static "*"(a: Euclidean3f, b: Euclidean3f): Euclidean3f;
  static "*"(a: Euclidean3f, v: V4f): V4f;
  static "*"(a: Euclidean3f, b: M33f): M34f;
  static "*"(a: M33f, b: Euclidean3f): M34f;
  static "*"(a: Euclidean3f, b: M34f): M34f;
  static "*"(a: M34f, b: Euclidean3f): M34f;
  static "*"(a: Euclidean3f, b: M44f): M44f;
  static "*"(a: M44f, b: Euclidean3f): M44f;
  static "*"(a: Euclidean3f, b: Rot3f): Euclidean3f;
  static "*"(a: Rot3f, b: Euclidean3f): Euclidean3f;
  static "*"(a: Euclidean3f, b: Shift3f): Euclidean3f;
  static "*"(a: Shift3f, b: Euclidean3f): Euclidean3f;
  static "*"(a: unknown, b: unknown): unknown {
    if (a instanceof Euclidean3f) {
      if (b instanceof Euclidean3f) return a.mul(b);
      if (b instanceof V4f) return a.transform(b);
      if (isMatrix(b)) return transformationTimesMatrix(a, b);
      if (isTransformation(b)) return compose(a, b);
    } else if (b instanceof Euclidean3f) {
      if (isMatrix(a)) return matrixTimesTransformation(a, b);
      if (isTransformation(a)) return compose(a, b);
    }
    throw new Error("Euclidean3f *: unsupported operands");
  }
  // </generated>
}
