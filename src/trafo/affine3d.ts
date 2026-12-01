// Affine3d — general affine 3D transformation: linear M33d plus
// translation V3d. Action on a point: `transform(p) = linear * p + trans`.

import { V3d } from "../vector/v3d.js";
import { V4d } from "../vector/v4d.js";
import { M33d } from "../matrix/m33d.js";
import { M44d } from "../matrix/m44d.js";
import { Rot3d } from "../rotation/rot3d.js";
import { Shift3d } from "./shift3d.js";
import { Scale3d } from "./scale3d.js";
import { Euclidean3d } from "./euclidean3d.js";
import { Similarity3d } from "./similarity3d.js";
import { combineHash } from "../internal/hash.js";
import { Trafo3d } from "./trafo3d.js";
// <generated imports>
import { M34d } from "../matrix/m34d.js";
import { TINY, isMatrix, isTransformation, compose, transformationTimesMatrix, matrixTimesTransformation } from "./ops.js";
// </generated imports>

const DEG_TO_RAD = Math.PI / 180;

export class Affine3d {
  static readonly __aardworxMathBrand: "Affine3d" = "Affine3d";

  /** @internal */
  readonly _linear: M33d;
  /** @internal */
  readonly _trans: V3d;


  // Made on first use: the trafo classes import one another, so nothing of another class may be needed while a module loads.
  private static _identity: Affine3d | undefined;
  static get identity(): Affine3d { return Affine3d._identity ??= new Affine3d(M33d.identity, V3d.zero); }

  static fromLinearAndTranslation(m: M33d, t: V3d): Affine3d {
    return new Affine3d(m, t);
  }

  // ---------- translation ----------

  static translation(v: V3d): Affine3d;
  static translation(tx: number, ty: number, tz: number): Affine3d;
  static translation(shift: Shift3d): Affine3d;
  static translation(a: V3d | number | Shift3d, b?: number, c?: number): Affine3d {
    let v: V3d;
    if (typeof a === "number") v = new V3d(a, b!, c!);
    else if (a instanceof Shift3d) v = a.offset;
    else v = a;
    return new Affine3d(M33d.identity, v);
  }

  // ---------- scaling ----------

  static scaling(v: V3d): Affine3d;
  static scaling(sx: number, sy: number, sz: number): Affine3d;
  static scaling(s: number): Affine3d;
  static scaling(scale: Scale3d): Affine3d;
  static scaling(a: V3d | number | Scale3d, b?: number, c?: number): Affine3d {
    let v: V3d;
    if (typeof a === "number") {
      v = b === undefined ? new V3d(a, a, a) : new V3d(a, b, c!);
    } else if (a instanceof Scale3d) {
      v = a.scale;
    } else {
      v = a;
    }
    return new Affine3d(M33d.diagonal(v), V3d.zero);
  }

  // ---------- rotation ----------

  static rotation(axis: V3d, rad: number): Affine3d;
  static rotation(rot: Rot3d): Affine3d;
  static rotation(a: V3d | Rot3d, rad?: number): Affine3d {
    if (a instanceof Rot3d) return new Affine3d(a.toMatrix(), V3d.zero);
    return new Affine3d(Rot3d.rotation(a, rad!).toMatrix(), V3d.zero);
  }
  static rotationInDegrees(axis: V3d, deg: number): Affine3d {
    return Affine3d.rotation(axis, deg * DEG_TO_RAD);
  }
  static rotationX(rad: number): Affine3d {
    return new Affine3d(M33d.fromRotationAxisAngle(new V3d(1, 0, 0), rad), V3d.zero);
  }
  static rotationXInDegrees(deg: number): Affine3d { return Affine3d.rotationX(deg * DEG_TO_RAD); }
  static rotationY(rad: number): Affine3d {
    return new Affine3d(M33d.fromRotationAxisAngle(new V3d(0, 1, 0), rad), V3d.zero);
  }
  static rotationYInDegrees(deg: number): Affine3d { return Affine3d.rotationY(deg * DEG_TO_RAD); }
  static rotationZ(rad: number): Affine3d {
    return new Affine3d(M33d.fromRotationAxisAngle(new V3d(0, 0, 1), rad), V3d.zero);
  }
  static rotationZInDegrees(deg: number): Affine3d { return Affine3d.rotationZ(deg * DEG_TO_RAD); }

  static rotationEuler(roll: number, pitch: number, yaw: number): Affine3d;
  static rotationEuler(rollPitchYaw: V3d): Affine3d;
  static rotationEuler(a: number | V3d, pitch?: number, yaw?: number): Affine3d {
    let r: number, p: number, y: number;
    if (typeof a === "number") { r = a; p = pitch!; y = yaw!; }
    else { r = a.x; p = a.y; y = a.z; }
    return Affine3d.rotationZ(y).mul(Affine3d.rotationY(p)).mul(Affine3d.rotationX(r));
  }
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Affine3d;
  static rotationEulerInDegrees(rollPitchYaw: V3d): Affine3d;
  static rotationEulerInDegrees(a: number | V3d, pitch?: number, yaw?: number): Affine3d {
    if (typeof a === "number") {
      return Affine3d.rotationEuler(a * DEG_TO_RAD, pitch! * DEG_TO_RAD, yaw! * DEG_TO_RAD);
    }
    return Affine3d.rotationEuler(a.mul(DEG_TO_RAD));
  }
  static rotateInto(from: V3d, into: V3d): Affine3d {
    return Affine3d.rotation(Rot3d.rotateInto(from, into));
  }

  // ---------- shear ----------

  static shearYZ(factorY: number, factorZ: number): Affine3d {
    const m = M33d.copy(M33d.identity);
    m._data[1] = factorY; m._data[2] = factorZ;
    return new Affine3d(m, V3d.zero);
  }
  static shearXZ(factorX: number, factorZ: number): Affine3d {
    const m = M33d.copy(M33d.identity);
    m._data[3] = factorX; m._data[5] = factorZ;
    return new Affine3d(m, V3d.zero);
  }
  static shearXY(factorX: number, factorY: number): Affine3d {
    const m = M33d.copy(M33d.identity);
    m._data[6] = factorX; m._data[7] = factorY;
    return new Affine3d(m, V3d.zero);
  }

  get linear(): M33d { return this._linear; }
  get trans(): V3d { return this._trans; }

  // ---------- transformations ----------

  transformPos(p: V3d): V3d { return this.transform(p); }
  transformDir(d: V3d): V3d { return this._linear.transform(d); }

  // ---------- algebra ----------

  mul(other: Affine3d): Affine3d {
    // (a.linear * b.linear) and (a.linear * b.trans + a.trans)
    return new Affine3d(
      this._linear.mul(other._linear),
      this._linear.transform(other._trans).add(this._trans),
    );
  }

  then(other: Affine3d): Affine3d { return other.mul(this); }

  inverse(): Affine3d {
    const li = this._linear.inverse();
    return new Affine3d(li, li.transform(this._trans).neg());
  }

  // ---------- conversions ----------

  toMatrix(): M44d {
    const m = new M44d();
    const ld = this._linear._data, md = m._data;
    md[0]  = ld[0]!; md[1]  = ld[1]!; md[2]  = ld[2]!; md[3]  = this._trans.x;
    md[4]  = ld[3]!; md[5]  = ld[4]!; md[6]  = ld[5]!; md[7]  = this._trans.y;
    md[8]  = ld[6]!; md[9]  = ld[7]!; md[10] = ld[8]!; md[11] = this._trans.z;
    md[12] = 0;      md[13] = 0;      md[14] = 0;      md[15] = 1;
    return m;
  }

  toTrafo3d(): Trafo3d {
    return Trafo3d.fromMatrices(this.toMatrix(), this.inverse().toMatrix());
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Affine3d)) return false;
    return this._linear.equals(other._linear) && this._trans.equals(other._trans);
  }

  approxEqual(other: Affine3d, eps: number): boolean {
    return this._linear.approxEqual(other._linear, eps)
        && this._trans.approxEqual(other._trans, eps);
  }

  getHashCode(): number {
    return combineHash(this._linear.getHashCode(), this._trans.getHashCode());
  }

  toString(): string {
    return `Affine3d(${this._linear.toString()}, ${this._trans.toString()})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._linear;
    yield* this._trans;
  }

  // ---------- operator overloads (boperators) ----------
  // <generated by tools/mirror/gen-trafos.mjs: do not edit>
  /** (linear, trans); (linear, tx, ty, ...); a linear map; another Affine3d. */
  constructor(linear?: M33d, trans?: V3d);
  constructor(linear: M33d, tX: number, tY: number, tZ: number);
  constructor(affine: Affine3d);
  constructor(a?: M33d | Affine3d, b?: V3d | number, c?: number, e?: number) {
    if (a instanceof Affine3d) { this._linear = M33d.copy(a._linear); this._trans = V3d.copy(a._trans); }
    else {
      this._linear = M33d.copy(a ?? M33d.identity);
      this._trans = b === undefined ? new V3d(0, 0, 0) : typeof b === "number" ? new V3d(b, c!, e!) : V3d.copy(b);
    }
  }
  /** The linear map is invertible (its determinant is not 0). */
  get isValid(): boolean { const l = this._linear._data; return (l[0]! * l[4]! * l[8]! - l[0]! * l[5]! * l[7]! + l[1]! * l[5]! * l[6]! - l[1]! * l[3]! * l[8]! + l[2]! * l[3]! * l[7]! - l[2]! * l[4]! * l[6]!) !== 0; }
  get isInvalid(): boolean { return !this.isValid; }
  static "=="(a: Affine3d, b: Affine3d): boolean {
    const x = a._linear._data, y = b._linear._data;
    for (let i = 0; i < 9; i++) if (x[i] !== y[i]) return false;
    return a._trans.x === b._trans.x && a._trans.y === b._trans.y && a._trans.z === b._trans.z;
  }
  static "!="(a: Affine3d, b: Affine3d): boolean { return !Affine3d["=="](a, b); }
  /** Every element of the linear map and of the translation differs by at most the tolerance. */
  approximateEquals(o: Affine3d, tolerance: number = TINY): boolean {
    const x = this._linear._data, y = o._linear._data;
    for (let i = 0; i < 9; i++) if (!(Math.abs(x[i]! - y[i]!) <= tolerance)) return false;
    return Math.abs(this._trans.x - o._trans.x) <= tolerance && Math.abs(this._trans.y - o._trans.y) <= tolerance && Math.abs(this._trans.z - o._trans.z) <= tolerance;
  }
  /** From a matrix whose linear part is invertible (determinant not within epsilon of 0, else it throws). */
  static fromM34d(m: M34d, epsilon: number = 1e-12): Affine3d {
    const a = m._data, l = [a[0]!, a[1]!, a[2]!, a[4]!, a[5]!, a[6]!, a[8]!, a[9]!, a[10]!];
    if (Math.abs(l[0]! * l[4]! * l[8]! - l[0]! * l[5]! * l[7]! + l[1]! * l[5]! * l[6]! - l[1]! * l[3]! * l[8]! + l[2]! * l[3]! * l[7]! - l[2]! * l[4]! * l[6]!) < epsilon) throw new Error("Matrix must be invertible");
    return new Affine3d(M33d.fromArray(l), new V3d(a[3]!, a[7]!, a[11]!));
  }
  /** From a homogeneous matrix without perspective and with an invertible linear part; throws otherwise. */
  static fromM44d(m: M44d, epsilon: number = 1e-12): Affine3d {
    const h = m._data;
    if (!(Math.abs(h[12]!) < epsilon && Math.abs(h[13]!) < epsilon && Math.abs(h[14]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (Math.abs(h[15]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    const w = h[15]!, l = [h[0]! / w, h[1]! / w, h[2]! / w, h[4]! / w, h[5]! / w, h[6]! / w, h[8]! / w, h[9]! / w, h[10]! / w];
    if (Math.abs(l[0]! * l[4]! * l[8]! - l[0]! * l[5]! * l[7]! + l[1]! * l[5]! * l[6]! - l[1]! * l[3]! * l[8]! + l[2]! * l[3]! * l[7]! - l[2]! * l[4]! * l[6]!) < epsilon) throw new Error("Matrix must be invertible");
    return new Affine3d(M33d.fromArray(l), new V3d(h[3]! / w, h[7]! / w, h[11]! / w));
  }
  static fromTrafo3d(trafo: Trafo3d, epsilon: number = 1e-12): Affine3d { return Affine3d.fromM44d(trafo.forward, epsilon); }
  /** A scale: one factor, a factor per axis, a vector of factors, or a Scale3d. */
  static scale(factor: number): Affine3d;
  static scale(sX: number, sY: number, sZ: number): Affine3d;
  static scale(factors: V3d | Scale3d): Affine3d;
  static scale(a: number | V3d | Scale3d, y?: number, z?: number): Affine3d {
    const f = typeof a === "number" ? (y === undefined ? [a, a, a] : [a, y!, z!]) : [a.x, a.y, a.z];
    return new Affine3d(M33d.fromArray([f[0]!, 0, 0, 0, f[1]!, 0, 0, 0, f[2]!]));
  }
  /** A point (linear map, then translation); for a homogeneous vector the translation counts with its last component. */
  transform(p: V3d): V3d;
  transform(p: V4d): V4d;
  transform(p: V3d | V4d): V3d | V4d {
    const l = this._linear._data, t = this._trans;
    if (p instanceof V3d) return new V3d(l[0]! * p.x + l[1]! * p.y + l[2]! * p.z + t.x, l[3]! * p.x + l[4]! * p.y + l[5]! * p.z + t.y, l[6]! * p.x + l[7]! * p.y + l[8]! * p.z + t.z);
    return new V4d(l[0]! * p.x + l[1]! * p.y + l[2]! * p.z + t.x * p.w, l[3]! * p.x + l[4]! * p.y + l[5]! * p.z + t.y * p.w, l[6]! * p.x + l[7]! * p.y + l[8]! * p.z + t.z * p.w, p.w);
  }
  /** The vector times the matrix of this transformation (the vector as a row). */
  transposedTransform(v: V3d): V3d;
  transposedTransform(v: V4d): V4d;
  transposedTransform(v: V3d | V4d): V3d | V4d {
    const l = this._linear._data, t = this._trans;
    if (v instanceof V3d) return new V3d(v.x * l[0]! + v.y * l[3]! + v.z * l[6]!, v.x * l[1]! + v.y * l[4]! + v.z * l[7]!, v.x * l[2]! + v.y * l[5]! + v.z * l[8]!);
    return new V4d(v.x * l[0]! + v.y * l[3]! + v.z * l[6]!, v.x * l[1]! + v.y * l[4]! + v.z * l[7]!, v.x * l[2]! + v.y * l[5]! + v.z * l[8]!, v.x * t.x + v.y * t.y + v.z * t.z + v.w);
  }
  /** `transposedTransform` of the point (last component 1), divided by the resulting last component. */
  transposedTransformPosProj(v: V3d): V3d {
    const l = this._linear._data, t = this._trans, s = 1 / (v.x * t.x + v.y * t.y + v.z * t.z + 1);
    return new V3d((v.x * l[0]! + v.y * l[3]! + v.z * l[6]!) * s, (v.x * l[1]! + v.y * l[4]! + v.z * l[7]!) * s, (v.x * l[2]! + v.y * l[5]! + v.z * l[8]!) * s);
  }
  static "*"(a: Affine3d, b: Affine3d): Affine3d;
  static "*"(a: Affine3d, v: V4d): V4d;
  static "*"(a: Affine3d, b: M33d): M34d;
  static "*"(a: M33d, b: Affine3d): M34d;
  static "*"(a: Affine3d, b: M34d): M34d;
  static "*"(a: M34d, b: Affine3d): M34d;
  static "*"(a: Affine3d, b: M44d): M44d;
  static "*"(a: M44d, b: Affine3d): M44d;
  static "*"(a: Affine3d, b: Euclidean3d): Affine3d;
  static "*"(a: Euclidean3d, b: Affine3d): Affine3d;
  static "*"(a: Affine3d, b: Rot3d): Affine3d;
  static "*"(a: Rot3d, b: Affine3d): Affine3d;
  static "*"(a: Affine3d, b: Scale3d): Affine3d;
  static "*"(a: Scale3d, b: Affine3d): Affine3d;
  static "*"(a: Affine3d, b: Shift3d): Affine3d;
  static "*"(a: Shift3d, b: Affine3d): Affine3d;
  static "*"(a: Affine3d, b: Similarity3d): Affine3d;
  static "*"(a: Similarity3d, b: Affine3d): Affine3d;
  static "*"(a: unknown, b: unknown): unknown {
    if (a instanceof Affine3d) {
      if (b instanceof Affine3d) return a.mul(b);
      if (b instanceof V4d) return a.transform(b);
      if (isMatrix(b)) return transformationTimesMatrix(a, b);
      if (isTransformation(b)) return compose(a, b);
    } else if (b instanceof Affine3d) {
      if (isMatrix(a)) return matrixTimesTransformation(a, b);
      if (isTransformation(a)) return compose(a, b);
    }
    throw new Error("Affine3d *: unsupported operands");
  }
  // </generated>
}
