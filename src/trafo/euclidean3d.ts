// Euclidean3d — rigid-body transformation: rotation followed by
// translation. Stored as a Rot3d (unit quaternion) plus a V3d offset.
//
// Action on a point: `transform(p) = rot * p + trans`.
// Composition: `a.mul(b).transform(v) = a.transform(b.transform(v))`,
// which yields `rot = a.rot * b.rot` and `trans = a.rot * b.trans + a.trans`.

import { V3d } from "../vector/v3d.js";
import { V4d } from "../vector/v4d.js";
import { Rot3d } from "../rotation/rot3d.js";
import { M44d } from "../matrix/m44d.js";
import { Shift3d } from "./shift3d.js";
import { combineHash } from "../internal/hash.js";
import { Trafo3d } from "./trafo3d.js";
// <generated imports>
import { M33d } from "../matrix/m33d.js";
import { M34d } from "../matrix/m34d.js";
import { Similarity3d } from "../trafo/similarity3d.js";
import { Affine3d } from "../trafo/affine3d.js";
import { Euclidean3f } from "../trafo/euclidean3f.js";
import { TINY, isMatrix, isTransformation, compose, transformationTimesMatrix, matrixTimesTransformation } from "./ops.js";
// </generated imports>

const DEG_TO_RAD = Math.PI / 180;

export class Euclidean3d {
  static readonly __aardworxMathBrand: "Euclidean3d" = "Euclidean3d";

  /** @internal */
  readonly _rot: Rot3d;
  /** @internal */
  readonly _trans: V3d;


  // Made on first use: the trafo classes import one another, so nothing of another class may be needed while a module loads.
  private static _identity: Euclidean3d | undefined;
  static get identity(): Euclidean3d { return Euclidean3d._identity ??= new Euclidean3d(Rot3d.identity, V3d.zero); }

  static fromRotation(r: Rot3d): Euclidean3d { return new Euclidean3d(r, V3d.zero); }
  static fromTranslation(t: V3d): Euclidean3d { return new Euclidean3d(Rot3d.identity, t); }
  static fromRotationAndTranslation(r: Rot3d, t: V3d): Euclidean3d {
    return new Euclidean3d(r, t);
  }

  // ---------- translation ----------

  static translation(v: V3d): Euclidean3d;
  static translation(tx: number, ty: number, tz: number): Euclidean3d;
  static translation(shift: Shift3d): Euclidean3d;
  static translation(a: V3d | number | Shift3d, b?: number, c?: number): Euclidean3d {
    let v: V3d;
    if (typeof a === "number") v = new V3d(a, b!, c!);
    else if (a instanceof Shift3d) v = a.offset;
    else v = a;
    return new Euclidean3d(Rot3d.identity, v);
  }

  // ---------- rotation ----------

  static rotation(axis: V3d, rad: number): Euclidean3d;
  static rotation(rot: Rot3d): Euclidean3d;
  static rotation(a: V3d | Rot3d, rad?: number): Euclidean3d {
    if (a instanceof Rot3d) return new Euclidean3d(a, V3d.zero);
    return new Euclidean3d(Rot3d.rotation(a, rad!), V3d.zero);
  }
  static rotationInDegrees(axis: V3d, deg: number): Euclidean3d {
    return Euclidean3d.rotation(axis, deg * DEG_TO_RAD);
  }
  static rotationX(rad: number): Euclidean3d { return new Euclidean3d(Rot3d.rotationX(rad), V3d.zero); }
  static rotationXInDegrees(deg: number): Euclidean3d { return Euclidean3d.rotationX(deg * DEG_TO_RAD); }
  static rotationY(rad: number): Euclidean3d { return new Euclidean3d(Rot3d.rotationY(rad), V3d.zero); }
  static rotationYInDegrees(deg: number): Euclidean3d { return Euclidean3d.rotationY(deg * DEG_TO_RAD); }
  static rotationZ(rad: number): Euclidean3d { return new Euclidean3d(Rot3d.rotationZ(rad), V3d.zero); }
  static rotationZInDegrees(deg: number): Euclidean3d { return Euclidean3d.rotationZ(deg * DEG_TO_RAD); }

  static rotationEuler(roll: number, pitch: number, yaw: number): Euclidean3d;
  static rotationEuler(rollPitchYaw: V3d): Euclidean3d;
  static rotationEuler(a: number | V3d, pitch?: number, yaw?: number): Euclidean3d {
    let r: number, p: number, y: number;
    if (typeof a === "number") { r = a; p = pitch!; y = yaw!; }
    else { r = a.x; p = a.y; y = a.z; }
    return Euclidean3d.rotationZ(y).mul(Euclidean3d.rotationY(p)).mul(Euclidean3d.rotationX(r));
  }
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Euclidean3d;
  static rotationEulerInDegrees(rollPitchYaw: V3d): Euclidean3d;
  static rotationEulerInDegrees(a: number | V3d, pitch?: number, yaw?: number): Euclidean3d {
    if (typeof a === "number") {
      return Euclidean3d.rotationEuler(a * DEG_TO_RAD, pitch! * DEG_TO_RAD, yaw! * DEG_TO_RAD);
    }
    return Euclidean3d.rotationEuler(a.mul(DEG_TO_RAD));
  }
  static rotateInto(from: V3d, into: V3d): Euclidean3d {
    return new Euclidean3d(Rot3d.rotateInto(from, into), V3d.zero);
  }

  get rot(): Rot3d { return this._rot; }
  get trans(): V3d { return this._trans; }

  // ---------- transformations ----------

  transformPos(p: V3d): V3d { return this.transform(p); }
  transformDir(d: V3d): V3d { return this._rot.transform(d); }

  // ---------- algebra ----------

  mul(other: Euclidean3d): Euclidean3d {
    return new Euclidean3d(
      this._rot.mul(other._rot),
      this._rot.transform(other._trans).add(this._trans),
    );
  }

  /** `a.then(b) === b.mul(a)`: do `this` first, then `other`. */
  then(other: Euclidean3d): Euclidean3d { return other.mul(this); }

  inverse(): Euclidean3d {
    const ri = this._rot.inverse();
    return new Euclidean3d(ri, ri.transform(this._trans).neg());
  }

  // ---------- conversions ----------

  toMatrix(): M44d {
    const m = this._rot.toMatrixHomogeneous();
    m._data[3]  = this._trans.x;
    m._data[7]  = this._trans.y;
    m._data[11] = this._trans.z;
    return m;
  }

  toTrafo3d(): Trafo3d {
    return Trafo3d.fromMatrices(this.toMatrix(), this.inverse().toMatrix());
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Euclidean3d)) return false;
    return this._rot.equals(other._rot) && this._trans.equals(other._trans);
  }

  approxEqual(other: Euclidean3d, eps: number): boolean {
    return this._rot.approxEqual(other._rot, eps)
        && this._trans.approxEqual(other._trans, eps);
  }

  getHashCode(): number {
    return combineHash(this._rot.getHashCode(), this._trans.getHashCode());
  }

  toString(): string {
    return `Euclidean3d(${this._rot.toString()}, ${this._trans.toString()})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._rot;
    yield* this._trans;
  }

  // ---------- operator overloads (boperators) ----------
  // <generated by tools/mirror/gen-trafos.mjs: do not edit>
  /** (rot, trans); (rot, tx, ty, ...); a rotation; a translation as a vector or as numbers; another Euclidean3d. */
  constructor(rot?: Rot3d, trans?: V3d);
  constructor(rot: Rot3d, tX: number, tY: number, tZ: number);
  constructor(trans: V3d);
  constructor(tX: number, tY: number, tZ: number);
  constructor(e: Euclidean3d | Euclidean3f);
  constructor(a?: unknown, b?: unknown, c?: number, e?: number) {
    if (a instanceof Euclidean3d) { this._rot = new Rot3d(a._rot); this._trans = V3d.copy(a._trans); }
    else if (a instanceof Euclidean3f) { this._rot = new Rot3d(a._rot); this._trans = new V3d(a._trans); }
    else if (a instanceof Rot3d) { this._rot = new Rot3d(a); this._trans = b === undefined ? new V3d(0, 0, 0) : b instanceof V3d ? V3d.copy(b) : new V3d(b as number, c!, e!); }
    else if (a instanceof V3d) { this._rot = new Rot3d(); this._trans = V3d.copy(a); }
    else if (typeof a === "number") { this._rot = new Rot3d(); this._trans = new V3d(a, b as number, c!); }
    else if (a === undefined) { this._rot = new Rot3d(); this._trans = b instanceof V3d ? V3d.copy(b) : new V3d(0, 0, 0); }
    else throw new Error("Euclidean3d: unsupported constructor arguments");
  }
  /** With the rotation normalized. */
  get normalized(): Euclidean3d { return new Euclidean3d(this._rot.normalized, this._trans); }
  /** The same rotation (the distance of the rotations is 0) and the same translation. */
  static "=="(a: Euclidean3d, b: Euclidean3d): boolean { return a._rot.distance(b._rot) === 0 && a._trans.x === b._trans.x && a._trans.y === b._trans.y && a._trans.z === b._trans.z; }
  static "!="(a: Euclidean3d, b: Euclidean3d): boolean { return !Euclidean3d["=="](a, b); }
  /** Within the tolerance; with two tolerances the first is for the rotation's angle, the second for the translation. */
  approximateEquals(o: Euclidean3d, tolerance: number = TINY, posTolerance: number = tolerance): boolean {
    return Math.abs(this._trans.x - o._trans.x) <= posTolerance && Math.abs(this._trans.y - o._trans.y) <= posTolerance && Math.abs(this._trans.z - o._trans.z) <= posTolerance && this._rot.approximateEquals(o._rot, tolerance);
  }
  /** From a rotation matrix (orthonormal within epsilon, else it throws) and a translation. */
  static fromM33dAndV3d(rot: M33d, trans: V3d, epsilon: number = 1e-12): Euclidean3d { return new Euclidean3d(Rot3d.fromM33d(rot, epsilon), trans); }
  static fromM34d(m: M34d, epsilon: number = 1e-12): Euclidean3d {
    const a = m._data, rot = M33d.fromArray([a[0]!, a[1]!, a[2]!, a[4]!, a[5]!, a[6]!, a[8]!, a[9]!, a[10]!]);
    return new Euclidean3d(Rot3d.fromM33d(rot, epsilon), new V3d(a[3]!, a[7]!, a[11]!));
  }
  /** From a homogeneous matrix without perspective; throws otherwise. */
  static fromM44d(m: M44d, epsilon: number = 1e-12): Euclidean3d {
    const h = m._data;
    if (!(Math.abs(h[12]!) < epsilon && Math.abs(h[13]!) < epsilon && Math.abs(h[14]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (Math.abs(h[15]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    const w = h[15]!, rot = M33d.fromArray([h[0]! / w, h[1]! / w, h[2]! / w, h[4]! / w, h[5]! / w, h[6]! / w, h[8]! / w, h[9]! / w, h[10]! / w]);
    return new Euclidean3d(Rot3d.fromM33d(rot, epsilon), new V3d(h[3]! / w, h[7]! / w, h[11]! / w));
  }
  static fromSimilarity3d(similarity: Similarity3d, epsilon: number = 1e-12): Euclidean3d {
    if (!(Math.abs(similarity.scale - 1) <= epsilon)) throw new Error("Similarity transformation contains scaling component");
    return similarity.euclidean;
  }
  static fromAffine3d(affine: Affine3d, epsilon: number = 1e-12): Euclidean3d { return Euclidean3d.fromM44d(affine.toMatrix(), epsilon); }
  static fromTrafo3d(trafo: Trafo3d, epsilon: number = 1e-12): Euclidean3d { return Euclidean3d.fromM44d(trafo.forward, epsilon); }
  /** A point (rotated, then translated); for a homogeneous vector the translation counts with its last component. */
  transform(p: V3d): V3d;
  transform(p: V4d): V4d;
  transform(p: V3d | V4d): V3d | V4d {
    if (p instanceof V3d) return this._rot.transform(p).add(this._trans);
    const r = this._rot.transform(new V3d(p.x, p.y, p.z)), w = p.w;
    return new V4d(r.x + this._trans.x * w, r.y + this._trans.y * w, r.z + this._trans.z * w, w);
  }
  invTransformDir(v: V3d): V3d { return this._rot.invTransform(v); }
  invTransformPos(p: V3d): V3d { return this._rot.invTransform(new V3d(p.x - this._trans.x, p.y - this._trans.y, p.z - this._trans.z)); }
  static "*"(a: Euclidean3d, b: Euclidean3d): Euclidean3d;
  static "*"(a: Euclidean3d, v: V4d): V4d;
  static "*"(a: Euclidean3d, b: M33d): M34d;
  static "*"(a: M33d, b: Euclidean3d): M34d;
  static "*"(a: Euclidean3d, b: M34d): M34d;
  static "*"(a: M34d, b: Euclidean3d): M34d;
  static "*"(a: Euclidean3d, b: M44d): M44d;
  static "*"(a: M44d, b: Euclidean3d): M44d;
  static "*"(a: Euclidean3d, b: Rot3d): Euclidean3d;
  static "*"(a: Rot3d, b: Euclidean3d): Euclidean3d;
  static "*"(a: Euclidean3d, b: Shift3d): Euclidean3d;
  static "*"(a: Shift3d, b: Euclidean3d): Euclidean3d;
  static "*"(a: unknown, b: unknown): unknown {
    if (a instanceof Euclidean3d) {
      if (b instanceof Euclidean3d) return a.mul(b);
      if (b instanceof V4d) return a.transform(b);
      if (isMatrix(b)) return transformationTimesMatrix(a, b);
      if (isTransformation(b)) return compose(a, b);
    } else if (b instanceof Euclidean3d) {
      if (isMatrix(a)) return matrixTimesTransformation(a, b);
      if (isTransformation(a)) return compose(a, b);
    }
    throw new Error("Euclidean3d *: unsupported operands");
  }
  // </generated>
}
