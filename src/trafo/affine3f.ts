// Do not edit; generated from src/trafo/affine3d.ts by tools/mirror/gen-float.mjs.
// Affine3f — general affine 3D transformation: linear M33f plus
// translation V3f. Action on a point: `transform(p) = linear * p + trans`.

import { V3f } from "../vector/v3f.js";
import { V4f } from "../vector/v4f.js";
import { M33f } from "../matrix/m33f.js";
import { M44f } from "../matrix/m44f.js";
import { Rot3f } from "../rotation/rot3f.js";
import { Shift3f } from "./shift3f.js";
import { Scale3f } from "./scale3f.js";
import { Euclidean3f } from "./euclidean3f.js";
import { Similarity3f } from "./similarity3f.js";
import { combineHash } from "../internal/hash.js";
import { Trafo3f } from "./trafo3f.js";
// <generated imports>
import { M34f } from "../matrix/m34f.js";
import { Affine3d } from "../trafo/affine3d.js";
import { TINY, isMatrix, isTransformation, compose, transformationTimesMatrix, matrixTimesTransformation } from "./opsf.js";
// </generated imports>

const DEG_TO_RAD = Math.PI / 180;

export class Affine3f {
  static readonly __aardworxMathBrand: "Affine3f" = "Affine3f";

  /** @internal */
  readonly _linear: M33f;
  /** @internal */
  readonly _trans: V3f;


  // Made on first use: the trafo classes import one another, so nothing of another class may be needed while a module loads.
  private static _identity: Affine3f | undefined;
  static get identity(): Affine3f { return Affine3f._identity ??= new Affine3f(M33f.identity, V3f.zero); }

  static fromLinearAndTranslation(m: M33f, t: V3f): Affine3f {
    return new Affine3f(m, t);
  }

  // ---------- translation ----------

  static translation(v: V3f): Affine3f;
  static translation(tx: number, ty: number, tz: number): Affine3f;
  static translation(shift: Shift3f): Affine3f;
  static translation(a: V3f | number | Shift3f, b?: number, c?: number): Affine3f {
    let v: V3f;
    if (typeof a === "number") v = new V3f(a, b!, c!);
    else if (a instanceof Shift3f) v = a.offset;
    else v = a;
    return new Affine3f(M33f.identity, v);
  }

  // ---------- scaling ----------

  static scaling(v: V3f): Affine3f;
  static scaling(sx: number, sy: number, sz: number): Affine3f;
  static scaling(s: number): Affine3f;
  static scaling(scale: Scale3f): Affine3f;
  static scaling(a: V3f | number | Scale3f, b?: number, c?: number): Affine3f {
    let v: V3f;
    if (typeof a === "number") {
      v = b === undefined ? new V3f(a, a, a) : new V3f(a, b, c!);
    } else if (a instanceof Scale3f) {
      v = a.scale;
    } else {
      v = a;
    }
    return new Affine3f(M33f.diagonal(v), V3f.zero);
  }

  // ---------- rotation ----------

  static rotation(axis: V3f, rad: number): Affine3f;
  static rotation(rot: Rot3f): Affine3f;
  static rotation(a: V3f | Rot3f, rad?: number): Affine3f {
    if (a instanceof Rot3f) return new Affine3f(a.toMatrix(), V3f.zero);
    return new Affine3f(Rot3f.rotation(a, rad!).toMatrix(), V3f.zero);
  }
  static rotationInDegrees(axis: V3f, deg: number): Affine3f {
    return Affine3f.rotation(axis, deg * DEG_TO_RAD);
  }
  static rotationX(rad: number): Affine3f {
    return new Affine3f(M33f.fromRotationAxisAngle(new V3f(1, 0, 0), rad), V3f.zero);
  }
  static rotationXInDegrees(deg: number): Affine3f { return Affine3f.rotationX(deg * DEG_TO_RAD); }
  static rotationY(rad: number): Affine3f {
    return new Affine3f(M33f.fromRotationAxisAngle(new V3f(0, 1, 0), rad), V3f.zero);
  }
  static rotationYInDegrees(deg: number): Affine3f { return Affine3f.rotationY(deg * DEG_TO_RAD); }
  static rotationZ(rad: number): Affine3f {
    return new Affine3f(M33f.fromRotationAxisAngle(new V3f(0, 0, 1), rad), V3f.zero);
  }
  static rotationZInDegrees(deg: number): Affine3f { return Affine3f.rotationZ(deg * DEG_TO_RAD); }

  static rotationEuler(roll: number, pitch: number, yaw: number): Affine3f;
  static rotationEuler(rollPitchYaw: V3f): Affine3f;
  static rotationEuler(a: number | V3f, pitch?: number, yaw?: number): Affine3f {
    let r: number, p: number, y: number;
    if (typeof a === "number") { r = a; p = pitch!; y = yaw!; }
    else { r = a.x; p = a.y; y = a.z; }
    return Affine3f.rotationZ(y).mul(Affine3f.rotationY(p)).mul(Affine3f.rotationX(r));
  }
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Affine3f;
  static rotationEulerInDegrees(rollPitchYaw: V3f): Affine3f;
  static rotationEulerInDegrees(a: number | V3f, pitch?: number, yaw?: number): Affine3f {
    if (typeof a === "number") {
      return Affine3f.rotationEuler(a * DEG_TO_RAD, pitch! * DEG_TO_RAD, yaw! * DEG_TO_RAD);
    }
    return Affine3f.rotationEuler(a.mul(DEG_TO_RAD));
  }
  static rotateInto(from: V3f, into: V3f): Affine3f {
    return Affine3f.rotation(Rot3f.rotateInto(from, into));
  }

  // ---------- shear ----------

  static shearYZ(factorY: number, factorZ: number): Affine3f { return new Affine3f(M33f.shearYZ(factorY, factorZ), V3f.zero); }
  static shearXZ(factorX: number, factorZ: number): Affine3f { return new Affine3f(M33f.shearXZ(factorX, factorZ), V3f.zero); }
  static shearXY(factorX: number, factorY: number): Affine3f { return new Affine3f(M33f.shearXY(factorX, factorY), V3f.zero); }

  get linear(): M33f { return this._linear; }
  get trans(): V3f { return this._trans; }

  // ---------- transformations ----------

  transformPos(p: V3f): V3f { return this.transform(p); }
  transformDir(d: V3f): V3f { return this._linear.transform(d); }

  // ---------- algebra ----------

  mul(other: Affine3f): Affine3f {
    // (a.linear * b.linear) and (a.linear * b.trans + a.trans)
    return new Affine3f(
      this._linear.mul(other._linear),
      this._linear.transform(other._trans).add(this._trans),
    );
  }

  then(other: Affine3f): Affine3f { return other.mul(this); }

  inverse(): Affine3f {
    const li = this._linear.inverse();
    return new Affine3f(li, li.transform(this._trans).neg());
  }

  // ---------- conversions ----------

  toMatrix(): M44f {
    const m = new M44f();
    const ld = this._linear._data, md = m._data;
    md[0]  = ld[0]!; md[1]  = ld[1]!; md[2]  = ld[2]!; md[3]  = this._trans.x;
    md[4]  = ld[3]!; md[5]  = ld[4]!; md[6]  = ld[5]!; md[7]  = this._trans.y;
    md[8]  = ld[6]!; md[9]  = ld[7]!; md[10] = ld[8]!; md[11] = this._trans.z;
    md[12] = 0;      md[13] = 0;      md[14] = 0;      md[15] = 1;
    return m;
  }

  toTrafo3f(): Trafo3f {
    return Trafo3f.fromMatrices(this.toMatrix(), this.inverse().toMatrix());
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Affine3f)) return false;
    return this._linear.equals(other._linear) && this._trans.equals(other._trans);
  }

  approxEqual(other: Affine3f, eps: number): boolean {
    return this._linear.approxEqual(other._linear, eps)
        && this._trans.approxEqual(other._trans, eps);
  }

  getHashCode(): number {
    return combineHash(this._linear.getHashCode(), this._trans.getHashCode());
  }

  toString(): string {
    return `Affine3f(${this._linear.toString()}, ${this._trans.toString()})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._linear;
    yield* this._trans;
  }

  // ---------- operator overloads (boperators) ----------
  // <generated by tools/mirror/gen-trafos.mjs: do not edit>
  /** (linear, trans); (linear, tx, ty, ...); a linear map; another Affine3f. */
  constructor(linear?: M33f, trans?: V3f);
  constructor(linear: M33f, tX: number, tY: number, tZ: number);
  constructor(affine: Affine3f | Affine3d);
  constructor(a?: M33f | Affine3f | Affine3d, b?: V3f | number, c?: number, e?: number) {
    if (a instanceof Affine3f) { this._linear = M33f.copy(a._linear); this._trans = V3f.copy(a._trans); }
    else if (a instanceof Affine3d) { this._linear = new M33f(a._linear); this._trans = new V3f(a._trans); }
    else {
      this._linear = M33f.copy(a ?? M33f.identity);
      this._trans = b === undefined ? new V3f(0, 0, 0) : typeof b === "number" ? new V3f(b, c!, e!) : V3f.copy(b);
    }
  }
  /** The linear map is invertible (its determinant is not 0). */
  get isValid(): boolean { const l = this._linear._data; return (l[0]! * l[4]! * l[8]! - l[0]! * l[5]! * l[7]! + l[1]! * l[5]! * l[6]! - l[1]! * l[3]! * l[8]! + l[2]! * l[3]! * l[7]! - l[2]! * l[4]! * l[6]!) !== 0; }
  get isInvalid(): boolean { return !this.isValid; }
  static "=="(a: Affine3f, b: Affine3f): boolean {
    const x = a._linear._data, y = b._linear._data;
    for (let i = 0; i < 9; i++) if (x[i] !== y[i]) return false;
    return a._trans.x === b._trans.x && a._trans.y === b._trans.y && a._trans.z === b._trans.z;
  }
  static "!="(a: Affine3f, b: Affine3f): boolean { return !Affine3f["=="](a, b); }
  /** Every element of the linear map and of the translation differs by at most the tolerance. */
  approximateEquals(o: Affine3f, tolerance: number = TINY): boolean {
    const x = this._linear._data, y = o._linear._data;
    for (let i = 0; i < 9; i++) if (!(Math.abs(x[i]! - y[i]!) <= tolerance)) return false;
    return Math.abs(this._trans.x - o._trans.x) <= tolerance && Math.abs(this._trans.y - o._trans.y) <= tolerance && Math.abs(this._trans.z - o._trans.z) <= tolerance;
  }
  /** From a matrix whose linear part is invertible (determinant not within epsilon of 0, else it throws). */
  static fromM34f(m: M34f, epsilon: number = 1e-5): Affine3f {
    const a = m._data, l = [a[0]!, a[1]!, a[2]!, a[4]!, a[5]!, a[6]!, a[8]!, a[9]!, a[10]!];
    if (Math.abs(l[0]! * l[4]! * l[8]! - l[0]! * l[5]! * l[7]! + l[1]! * l[5]! * l[6]! - l[1]! * l[3]! * l[8]! + l[2]! * l[3]! * l[7]! - l[2]! * l[4]! * l[6]!) < epsilon) throw new Error("Matrix must be invertible");
    return new Affine3f(M33f.fromArray(l), new V3f(a[3]!, a[7]!, a[11]!));
  }
  /** From a homogeneous matrix without perspective and with an invertible linear part; throws otherwise. */
  static fromM44f(m: M44f, epsilon: number = 1e-5): Affine3f {
    const h = m._data;
    if (!(Math.abs(h[12]!) < epsilon && Math.abs(h[13]!) < epsilon && Math.abs(h[14]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (Math.abs(h[15]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    const w = h[15]!, l = [h[0]! / w, h[1]! / w, h[2]! / w, h[4]! / w, h[5]! / w, h[6]! / w, h[8]! / w, h[9]! / w, h[10]! / w];
    if (Math.abs(l[0]! * l[4]! * l[8]! - l[0]! * l[5]! * l[7]! + l[1]! * l[5]! * l[6]! - l[1]! * l[3]! * l[8]! + l[2]! * l[3]! * l[7]! - l[2]! * l[4]! * l[6]!) < epsilon) throw new Error("Matrix must be invertible");
    return new Affine3f(M33f.fromArray(l), new V3f(h[3]! / w, h[7]! / w, h[11]! / w));
  }
  static fromTrafo3f(trafo: Trafo3f, epsilon: number = 1e-5): Affine3f { return Affine3f.fromM44f(trafo.forward, epsilon); }
  /** A scale: one factor, a factor per axis, a vector of factors, or a Scale3f. */
  static scale(factor: number): Affine3f;
  static scale(sX: number, sY: number, sZ: number): Affine3f;
  static scale(factors: V3f | Scale3f): Affine3f;
  static scale(a: number | V3f | Scale3f, y?: number, z?: number): Affine3f {
    const f = typeof a === "number" ? (y === undefined ? [a, a, a] : [a, y!, z!]) : [a.x, a.y, a.z];
    return new Affine3f(M33f.fromArray([f[0]!, 0, 0, 0, f[1]!, 0, 0, 0, f[2]!]));
  }
  /** A point (linear map, then translation); for a homogeneous vector the translation counts with its last component. */
  transform(p: V3f): V3f;
  transform(p: V4f): V4f;
  transform(p: V3f | V4f): V3f | V4f {
    const l = this._linear._data, t = this._trans;
    if (p instanceof V3f) return new V3f(l[0]! * p.x + l[1]! * p.y + l[2]! * p.z + t.x, l[3]! * p.x + l[4]! * p.y + l[5]! * p.z + t.y, l[6]! * p.x + l[7]! * p.y + l[8]! * p.z + t.z);
    return new V4f(l[0]! * p.x + l[1]! * p.y + l[2]! * p.z + t.x * p.w, l[3]! * p.x + l[4]! * p.y + l[5]! * p.z + t.y * p.w, l[6]! * p.x + l[7]! * p.y + l[8]! * p.z + t.z * p.w, p.w);
  }
  /** The vector times the matrix of this transformation (the vector as a row). */
  transposedTransform(v: V3f): V3f;
  transposedTransform(v: V4f): V4f;
  transposedTransform(v: V3f | V4f): V3f | V4f {
    const l = this._linear._data, t = this._trans;
    if (v instanceof V3f) return new V3f(v.x * l[0]! + v.y * l[3]! + v.z * l[6]!, v.x * l[1]! + v.y * l[4]! + v.z * l[7]!, v.x * l[2]! + v.y * l[5]! + v.z * l[8]!);
    return new V4f(v.x * l[0]! + v.y * l[3]! + v.z * l[6]!, v.x * l[1]! + v.y * l[4]! + v.z * l[7]!, v.x * l[2]! + v.y * l[5]! + v.z * l[8]!, v.x * t.x + v.y * t.y + v.z * t.z + v.w);
  }
  /** `transposedTransform` of the point (last component 1), divided by the resulting last component. */
  transposedTransformPosProj(v: V3f): V3f {
    const l = this._linear._data, t = this._trans, s = 1 / (v.x * t.x + v.y * t.y + v.z * t.z + 1);
    return new V3f((v.x * l[0]! + v.y * l[3]! + v.z * l[6]!) * s, (v.x * l[1]! + v.y * l[4]! + v.z * l[7]!) * s, (v.x * l[2]! + v.y * l[5]! + v.z * l[8]!) * s);
  }
  static "*"(a: Affine3f, b: Affine3f): Affine3f;
  static "*"(a: Affine3f, v: V4f): V4f;
  static "*"(a: Affine3f, b: M33f): M34f;
  static "*"(a: M33f, b: Affine3f): M34f;
  static "*"(a: Affine3f, b: M34f): M34f;
  static "*"(a: M34f, b: Affine3f): M34f;
  static "*"(a: Affine3f, b: M44f): M44f;
  static "*"(a: M44f, b: Affine3f): M44f;
  static "*"(a: Affine3f, b: Euclidean3f): Affine3f;
  static "*"(a: Euclidean3f, b: Affine3f): Affine3f;
  static "*"(a: Affine3f, b: Rot3f): Affine3f;
  static "*"(a: Rot3f, b: Affine3f): Affine3f;
  static "*"(a: Affine3f, b: Scale3f): Affine3f;
  static "*"(a: Scale3f, b: Affine3f): Affine3f;
  static "*"(a: Affine3f, b: Shift3f): Affine3f;
  static "*"(a: Shift3f, b: Affine3f): Affine3f;
  static "*"(a: Affine3f, b: Similarity3f): Affine3f;
  static "*"(a: Similarity3f, b: Affine3f): Affine3f;
  static "*"(a: unknown, b: unknown): unknown {
    if (a instanceof Affine3f) {
      if (b instanceof Affine3f) return a.mul(b);
      if (b instanceof V4f) return a.transform(b);
      if (isMatrix(b)) return transformationTimesMatrix(a, b);
      if (isTransformation(b)) return compose(a, b);
    } else if (b instanceof Affine3f) {
      if (isMatrix(a)) return matrixTimesTransformation(a, b);
      if (isTransformation(a)) return compose(a, b);
    }
    throw new Error("Affine3f *: unsupported operands");
  }
  // </generated>
}
