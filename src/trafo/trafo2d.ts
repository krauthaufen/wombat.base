// Trafo2d — full 2D transformation, stored as a forward M33d (homogeneous)
// together with its inverse.
//
// Composition uses the Aardvark Trafo convention:
//   `a.mul(b).transform(v) === b.transform(a.transform(v))`
// — i.e. "do a first, then b" (the opposite of Euclidean2d/Affine2d/etc.).
// See `trafo3d.ts` for the rationale.

import { V2d } from "../vector/v2d.js";
import { V3d } from "../vector/v3d.js";
import { M33d } from "../matrix/m33d.js";
import { Rot2d } from "../rotation/rot2d.js";
import { Shift2d } from "./shift2d.js";
import { Scale2d } from "./scale2d.js";
import { combineHash } from "../internal/hash.js";
import type { Transformation2 } from "./ops.js";
import { Trafo2f } from "./trafo2f.js";

const DEG_TO_RAD = Math.PI / 180;

function transformPos2(m: M33d, p: V2d): V2d {
  const a = m._data;
  const x = p.x, y = p.y;
  const ox = a[0]! * x + a[1]! * y + a[2]!;
  const oy = a[3]! * x + a[4]! * y + a[5]!;
  const ow = a[6]! * x + a[7]! * y + a[8]!;
  const inv = ow !== 0 ? 1 / ow : 1;
  return new V2d(ox * inv, oy * inv);
}

function transformDir2(m: M33d, d: V2d): V2d {
  const a = m._data;
  const x = d.x, y = d.y;
  return new V2d(a[0]! * x + a[1]! * y, a[3]! * x + a[4]! * y);
}

function sameElements(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
function closeElements(a: ArrayLike<number>, b: ArrayLike<number>, epsilon: number): boolean {
  for (let i = 0; i < a.length; i++) if (!(Math.abs(a[i]! - b[i]!) <= epsilon)) return false;
  return true;
}
function posProjFull(m: ArrayLike<number>, p: V2d): V3d {
  return new V3d(m[0]! * p.x + m[1]! * p.y + m[2]!, m[3]! * p.x + m[4]! * p.y + m[5]!, m[6]! * p.x + m[7]! * p.y + m[8]!);
}
function posProj(m: ArrayLike<number>, p: V2d): V2d { const v = posProjFull(m, p), s = 1 / v.z; return new V2d(v.x * s, v.y * s); }
function transposedDir(m: ArrayLike<number>, v: V2d): V2d { return new V2d(m[0]! * v.x + m[3]! * v.y, m[1]! * v.x + m[4]! * v.y); }

export class Trafo2d {
  static readonly __aardworxMathBrand: "Trafo2d" = "Trafo2d";

  /** @internal */
  readonly _forward: M33d;
  /** @internal */
  readonly _backward: M33d;

  /**
   * The identity; (forward, backward), trusted to be inverses of each other; another Trafo2d; or one of the other
   * transformations (Affine2d, Euclidean2d, Similarity2d, Rot2d, Scale2d, Shift2d) with its inverse.
   */
  constructor();
  constructor(forward: M33d, backward: M33d);
  constructor(trafo: Trafo2d | Trafo2f | Transformation2);
  constructor(a?: M33d | Trafo2d | Trafo2f | Transformation2, b?: M33d) {
    if (a === undefined) { this._forward = M33d.copy(M33d.identity); this._backward = M33d.copy(M33d.identity); }
    else if (a instanceof M33d) { this._forward = M33d.copy(a); this._backward = M33d.copy(b!); }
    else if (a instanceof Trafo2d) { this._forward = M33d.copy(a._forward); this._backward = M33d.copy(a._backward); }
    else if (a instanceof Trafo2f) { this._forward = new M33d(a._forward); this._backward = new M33d(a._backward); }
    else if (a instanceof Rot2d) { this._forward = a.toMatrixHomogeneous(); this._backward = a.inverse().toMatrixHomogeneous(); }
    else { this._forward = a.toMatrix(); this._backward = a.inverse().toMatrix(); }
  }

  // Made on first use: the trafo classes import one another, so nothing of another class may be needed while a module loads.
  private static _identity: Trafo2d | undefined;
  static get identity(): Trafo2d { return Trafo2d._identity ??= new Trafo2d(); }

  static fromMatrix(m: M33d): Trafo2d {
    return Trafo2d.fromMatrices(m, m.inverse());
  }

  static fromMatrices(forward: M33d, backward: M33d): Trafo2d {
    const t = Object.create(Trafo2d.prototype) as { _forward: M33d; _backward: M33d };
    t._forward = M33d.copy(forward);
    t._backward = M33d.copy(backward);
    return t as Trafo2d;
  }

  // ---------- translation ----------

  static translation(v: V2d): Trafo2d;
  static translation(tx: number, ty: number): Trafo2d;
  static translation(shift: Shift2d): Trafo2d;
  static translation(a: V2d | number | Shift2d, b?: number): Trafo2d {
    let v: V2d;
    if (typeof a === "number") v = new V2d(a, b!);
    else if (a instanceof Shift2d) v = a.offset;
    else v = a;
    return Trafo2d.fromMatrices(M33d.translation(v), M33d.translation(v.neg()));
  }

  // ---------- scaling ----------

  static scaling(v: V2d): Trafo2d;
  static scaling(sx: number, sy: number): Trafo2d;
  static scaling(s: number): Trafo2d;
  static scaling(scale: Scale2d): Trafo2d;
  static scaling(a: V2d | number | Scale2d, b?: number): Trafo2d {
    if (typeof a === "number") {
      if (b === undefined) {
        return Trafo2d.fromMatrices(M33d.scalingUniform(a), M33d.scalingUniform(1 / a));
      }
      return Trafo2d.fromMatrices(M33d.scaling(a, b), M33d.scaling(1 / a, 1 / b));
    }
    const v = a instanceof Scale2d ? a.scale : a;
    return Trafo2d.fromMatrices(
      M33d.scaling(v),
      M33d.scaling(new V2d(1 / v.x, 1 / v.y)),
    );
  }

  // ---------- rotation ----------

  static rotation(rad: number): Trafo2d;
  static rotation(r: Rot2d): Trafo2d;
  static rotation(a: number | Rot2d): Trafo2d {
    const rad = typeof a === "number" ? a : a.radians;
    return Trafo2d.fromMatrices(M33d.rotation(rad), M33d.rotation(-rad));
  }
  static rotationInDegrees(deg: number): Trafo2d {
    return Trafo2d.rotation(deg * DEG_TO_RAD);
  }

  // ---------- frame / basis ----------

  /** Trafo whose forward maps `(0,0) → origin` and the standard basis to `(xAxis, yAxis)`. */
  static fromBasis(xAxis: V2d, yAxis: V2d, origin: V2d): Trafo2d {
    const fwd = M33d.fromArray([
      xAxis.x, yAxis.x, origin.x,
      xAxis.y, yAxis.y, origin.y,
      0, 0, 1,
    ]);
    return Trafo2d.fromMatrix(fwd);
  }

  static fromOrthoNormalBasis(xAxis: V2d, yAxis: V2d): Trafo2d {
    const fwd = M33d.fromArray([
      xAxis.x, yAxis.x, 0,
      xAxis.y, yAxis.y, 0,
      0, 0, 1,
    ]);
    const bwd = M33d.fromArray([
      xAxis.x, xAxis.y, 0,
      yAxis.x, yAxis.y, 0,
      0, 0, 1,
    ]);
    return Trafo2d.fromMatrices(fwd, bwd);
  }

  /** Builds Scale * Rotation * Translation, in that order. */
  static fromComponents(scale: V2d, rotationRad: number, translation: V2d): Trafo2d {
    return Trafo2d.scaling(scale)
      .mul(Trafo2d.rotation(rotationRad))
      .mul(Trafo2d.translation(translation));
  }

  get forward(): M33d { return this._forward; }
  get backward(): M33d { return this._backward; }

  /** A point (as `transformPos`), or a homogeneous vector times the forward matrix. */
  transform(p: V2d): V2d;
  transform(v: V3d): V3d;
  transform(p: V2d | V3d): V2d | V3d { return p instanceof V3d ? this._forward.transform(p) : transformPos2(this._forward, p); }
  transformPos(p: V2d): V2d { return transformPos2(this._forward, p); }
  transformDir(d: V2d): V2d { return transformDir2(this._forward, d); }
  transformHom(v: V3d): V3d { return this._forward.transform(v); }

  inverseTransform(p: V2d): V2d { return transformPos2(this._backward, p); }
  inverseTransformPos(p: V2d): V2d { return transformPos2(this._backward, p); }
  inverseTransformDir(d: V2d): V2d { return transformDir2(this._backward, d); }

  /** Aardvark Trafo convention: `a.mul(b)` = "do a first, then b". */
  mul(other: Trafo2d): Trafo2d {
    return Trafo2d.fromMatrices(
      other._forward.mul(this._forward),
      this._backward.mul(other._backward),
    );
  }

  /** Alias for `mul` — both read "do this first, then other" for Trafo2d. */
  then(other: Trafo2d): Trafo2d { return this.mul(other); }

  inverse(): Trafo2d { return Trafo2d.fromMatrices(this._backward, this._forward); }

  toMatrix(): M33d { return this._forward; }
  toTrafo2d(): Trafo2d { return this; }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Trafo2d)) return false;
    return this._forward.equals(other._forward) && this._backward.equals(other._backward);
  }

  approxEqual(other: Trafo2d, eps: number): boolean {
    return this._forward.approxEqual(other._forward, eps)
        && this._backward.approxEqual(other._backward, eps);
  }

  getHashCode(): number {
    return combineHash(this._forward.getHashCode(), this._backward.getHashCode());
  }

  toString(): string {
    return `Trafo2d(forward=${this._forward.toString()}, backward=${this._backward.toString()})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._forward;
    yield* this._backward;
  }

  // ---------- operator overloads (boperators) ----------

  static "*"(a: Trafo2d, b: Trafo2d): Trafo2d { return a.mul(b); }
  static "=="(a: Trafo2d, b: Trafo2d): boolean { return sameElements(a._forward._data, b._forward._data) && sameElements(a._backward._data, b._backward._data); }
  static "!="(a: Trafo2d, b: Trafo2d): boolean { return !Trafo2d["=="](a, b); }

  // ---------- further members of Aardvark.Base's Trafo2d ----------

  /** A scale (Aardvark.Base's name of `scaling`): one factor, a factor per axis, a vector of factors, or a Scale2d. */
  static scale(v: V2d | Scale2d): Trafo2d;
  static scale(s: number): Trafo2d;
  static scale(sx: number, sy: number): Trafo2d;
  static scale(a: V2d | Scale2d | number, b?: number): Trafo2d {
    return typeof a === "number" ? (b === undefined ? Trafo2d.scaling(a) : Trafo2d.scaling(a, b)) : Trafo2d.scaling(a as V2d);
  }

  /** Every element of both matrices differs by at most epsilon. */
  approximateEquals(o: Trafo2d, epsilon: number): boolean { return closeElements(this._forward._data, o._forward._data, epsilon) && closeElements(this._backward._data, o._backward._data, epsilon); }

  /** The average length of the two axes of the forward matrix. */
  getScale(): number { const s = this.getScaleVector(); return (s.x + s.y) / 2; }
  /** The lengths of the two axes (columns) of the forward matrix. */
  getScaleVector(): V2d { const m = this._forward._data; return new V2d(Math.hypot(m[0]!, m[3]!), Math.hypot(m[1]!, m[4]!)); }

  /** A point times the forward matrix, divided by the resulting w. */
  transformPosProj(p: V2d): V2d { return posProj(this._forward._data, p); }
  /** A point times the forward matrix, with the resulting w. */
  transformPosProjFull(p: V2d): V3d { return posProjFull(this._forward._data, p); }
  /** A normal: times the transposed backward matrix. */
  transformNormal(n: V2d): V2d { return transposedDir(this._backward._data, n); }
  /** A homogeneous vector times the backward matrix. */
  invTransform(v: V3d): V3d { return this._backward.transform(v); }
  invTransformDir(v: V2d): V2d { return transformDir2(this._backward, v); }
  invTransformPos(p: V2d): V2d { return transformPos2(this._backward, p); }
  invTransformPosProj(p: V2d): V2d { return posProj(this._backward._data, p); }
  invTransformPosProjFull(p: V2d): V3d { return posProjFull(this._backward._data, p); }
  invTransformNormal(n: V2d): V2d { return transposedDir(this._forward._data, n); }
}
