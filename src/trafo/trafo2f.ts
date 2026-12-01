// Do not edit; generated from src/trafo/trafo2d.ts by tools/mirror/gen-float.mjs.
// Trafo2f — full 2D transformation, stored as a forward M33f (homogeneous)
// together with its inverse.
//
// Composition uses the Aardvark Trafo convention:
//   `a.mul(b).transform(v) === b.transform(a.transform(v))`
// — i.e. "do a first, then b" (the opposite of Euclidean2f/Affine2f/etc.).
// See `trafo3f.ts` for the rationale.

import { V2f } from "../vector/v2f.js";
import { V3f } from "../vector/v3f.js";
import { M33f } from "../matrix/m33f.js";
import { Rot2f } from "../rotation/rot2f.js";
import { Shift2f } from "./shift2f.js";
import { Scale2f } from "./scale2f.js";
import { combineHash } from "../internal/hash.js";
import type { Transformation2 } from "./opsf.js";
import { Trafo2d } from "./trafo2d.js";

const DEG_TO_RAD = Math.PI / 180;

function transformPos2(m: M33f, p: V2f): V2f {
  const a = m._data;
  const x = p.x, y = p.y;
  const ox = a[0]! * x + a[1]! * y + a[2]!;
  const oy = a[3]! * x + a[4]! * y + a[5]!;
  const ow = a[6]! * x + a[7]! * y + a[8]!;
  const inv = ow !== 0 ? 1 / ow : 1;
  return new V2f(ox * inv, oy * inv);
}

function transformDir2(m: M33f, d: V2f): V2f {
  const a = m._data;
  const x = d.x, y = d.y;
  return new V2f(a[0]! * x + a[1]! * y, a[3]! * x + a[4]! * y);
}

function sameElements(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
function closeElements(a: ArrayLike<number>, b: ArrayLike<number>, epsilon: number): boolean {
  for (let i = 0; i < a.length; i++) if (!(Math.abs(a[i]! - b[i]!) <= epsilon)) return false;
  return true;
}
function posProjFull(m: ArrayLike<number>, p: V2f): V3f {
  return new V3f(m[0]! * p.x + m[1]! * p.y + m[2]!, m[3]! * p.x + m[4]! * p.y + m[5]!, m[6]! * p.x + m[7]! * p.y + m[8]!);
}
function posProj(m: ArrayLike<number>, p: V2f): V2f { const v = posProjFull(m, p), s = 1 / v.z; return new V2f(v.x * s, v.y * s); }
function transposedDir(m: ArrayLike<number>, v: V2f): V2f { return new V2f(m[0]! * v.x + m[3]! * v.y, m[1]! * v.x + m[4]! * v.y); }

export class Trafo2f {
  static readonly __aardworxMathBrand: "Trafo2f" = "Trafo2f";

  /** @internal */
  readonly _forward: M33f;
  /** @internal */
  readonly _backward: M33f;

  /**
   * The identity; (forward, backward), trusted to be inverses of each other; another Trafo2f; or one of the other
   * transformations (Affine2f, Euclidean2f, Similarity2f, Rot2f, Scale2f, Shift2f) with its inverse.
   */
  constructor();
  constructor(forward: M33f, backward: M33f);
  constructor(trafo: Trafo2f | Trafo2d | Transformation2);
  constructor(a?: M33f | Trafo2f | Trafo2d | Transformation2, b?: M33f) {
    if (a === undefined) { this._forward = M33f.copy(M33f.identity); this._backward = M33f.copy(M33f.identity); }
    else if (a instanceof M33f) { this._forward = M33f.copy(a); this._backward = M33f.copy(b!); }
    else if (a instanceof Trafo2f) { this._forward = M33f.copy(a._forward); this._backward = M33f.copy(a._backward); }
    else if (a instanceof Trafo2d) { this._forward = new M33f(a._forward); this._backward = new M33f(a._backward); }
    else if (a instanceof Rot2f) { this._forward = a.toMatrixHomogeneous(); this._backward = a.inverse().toMatrixHomogeneous(); }
    else { this._forward = a.toMatrix(); this._backward = a.inverse().toMatrix(); }
  }

  // Made on first use: the trafo classes import one another, so nothing of another class may be needed while a module loads.
  private static _identity: Trafo2f | undefined;
  static get identity(): Trafo2f { return Trafo2f._identity ??= new Trafo2f(); }

  static fromMatrix(m: M33f): Trafo2f {
    return Trafo2f.fromMatrices(m, m.inverse());
  }

  static fromMatrices(forward: M33f, backward: M33f): Trafo2f {
    const t = Object.create(Trafo2f.prototype) as { _forward: M33f; _backward: M33f };
    t._forward = M33f.copy(forward);
    t._backward = M33f.copy(backward);
    return t as Trafo2f;
  }

  // ---------- translation ----------

  static translation(v: V2f): Trafo2f;
  static translation(tx: number, ty: number): Trafo2f;
  static translation(shift: Shift2f): Trafo2f;
  static translation(a: V2f | number | Shift2f, b?: number): Trafo2f {
    let v: V2f;
    if (typeof a === "number") v = new V2f(a, b!);
    else if (a instanceof Shift2f) v = a.offset;
    else v = a;
    return Trafo2f.fromMatrices(M33f.translation(v), M33f.translation(v.neg()));
  }

  // ---------- scaling ----------

  static scaling(v: V2f): Trafo2f;
  static scaling(sx: number, sy: number): Trafo2f;
  static scaling(s: number): Trafo2f;
  static scaling(scale: Scale2f): Trafo2f;
  static scaling(a: V2f | number | Scale2f, b?: number): Trafo2f {
    if (typeof a === "number") {
      if (b === undefined) {
        return Trafo2f.fromMatrices(M33f.scalingUniform(a), M33f.scalingUniform(1 / a));
      }
      return Trafo2f.fromMatrices(M33f.scaling(a, b), M33f.scaling(1 / a, 1 / b));
    }
    const v = a instanceof Scale2f ? a.scale : a;
    return Trafo2f.fromMatrices(
      M33f.scaling(v),
      M33f.scaling(new V2f(1 / v.x, 1 / v.y)),
    );
  }

  // ---------- rotation ----------

  static rotation(rad: number): Trafo2f;
  static rotation(r: Rot2f): Trafo2f;
  static rotation(a: number | Rot2f): Trafo2f {
    const rad = typeof a === "number" ? a : a.radians;
    return Trafo2f.fromMatrices(M33f.rotation(rad), M33f.rotation(-rad));
  }
  static rotationInDegrees(deg: number): Trafo2f {
    return Trafo2f.rotation(deg * DEG_TO_RAD);
  }

  // ---------- frame / basis ----------

  /** Trafo whose forward maps `(0,0) → origin` and the standard basis to `(xAxis, yAxis)`. */
  static fromBasis(xAxis: V2f, yAxis: V2f, origin: V2f): Trafo2f {
    const fwd = M33f.fromArray([
      xAxis.x, yAxis.x, origin.x,
      xAxis.y, yAxis.y, origin.y,
      0, 0, 1,
    ]);
    return Trafo2f.fromMatrix(fwd);
  }

  static fromOrthoNormalBasis(xAxis: V2f, yAxis: V2f): Trafo2f {
    const fwd = M33f.fromArray([
      xAxis.x, yAxis.x, 0,
      xAxis.y, yAxis.y, 0,
      0, 0, 1,
    ]);
    const bwd = M33f.fromArray([
      xAxis.x, xAxis.y, 0,
      yAxis.x, yAxis.y, 0,
      0, 0, 1,
    ]);
    return Trafo2f.fromMatrices(fwd, bwd);
  }

  /** Builds Scale * Rotation * Translation, in that order. */
  static fromComponents(scale: V2f, rotationRad: number, translation: V2f): Trafo2f {
    return Trafo2f.scaling(scale)
      .mul(Trafo2f.rotation(rotationRad))
      .mul(Trafo2f.translation(translation));
  }

  get forward(): M33f { return this._forward; }
  get backward(): M33f { return this._backward; }

  /** A point (as `transformPos`), or a homogeneous vector times the forward matrix. */
  transform(p: V2f): V2f;
  transform(v: V3f): V3f;
  transform(p: V2f | V3f): V2f | V3f { return p instanceof V3f ? this._forward.transform(p) : transformPos2(this._forward, p); }
  transformPos(p: V2f): V2f { return transformPos2(this._forward, p); }
  transformDir(d: V2f): V2f { return transformDir2(this._forward, d); }
  transformHom(v: V3f): V3f { return this._forward.transform(v); }

  inverseTransform(p: V2f): V2f { return transformPos2(this._backward, p); }
  inverseTransformPos(p: V2f): V2f { return transformPos2(this._backward, p); }
  inverseTransformDir(d: V2f): V2f { return transformDir2(this._backward, d); }

  /** Aardvark Trafo convention: `a.mul(b)` = "do a first, then b". */
  mul(other: Trafo2f): Trafo2f {
    return Trafo2f.fromMatrices(
      other._forward.mul(this._forward),
      this._backward.mul(other._backward),
    );
  }

  /** Alias for `mul` — both read "do this first, then other" for Trafo2f. */
  then(other: Trafo2f): Trafo2f { return this.mul(other); }

  inverse(): Trafo2f { return Trafo2f.fromMatrices(this._backward, this._forward); }

  toMatrix(): M33f { return this._forward; }
  toTrafo2f(): Trafo2f { return this; }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Trafo2f)) return false;
    return this._forward.equals(other._forward) && this._backward.equals(other._backward);
  }

  approxEqual(other: Trafo2f, eps: number): boolean {
    return this._forward.approxEqual(other._forward, eps)
        && this._backward.approxEqual(other._backward, eps);
  }

  getHashCode(): number {
    return combineHash(this._forward.getHashCode(), this._backward.getHashCode());
  }

  toString(): string {
    return `Trafo2f(forward=${this._forward.toString()}, backward=${this._backward.toString()})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._forward;
    yield* this._backward;
  }

  // ---------- operator overloads (boperators) ----------

  static "*"(a: Trafo2f, b: Trafo2f): Trafo2f { return a.mul(b); }
  static "=="(a: Trafo2f, b: Trafo2f): boolean { return sameElements(a._forward._data, b._forward._data) && sameElements(a._backward._data, b._backward._data); }
  static "!="(a: Trafo2f, b: Trafo2f): boolean { return !Trafo2f["=="](a, b); }

  // ---------- further members of Aardvark.Base's Trafo2f ----------

  /** A scale (Aardvark.Base's name of `scaling`): one factor, a factor per axis, a vector of factors, or a Scale2f. */
  static scale(v: V2f | Scale2f): Trafo2f;
  static scale(s: number): Trafo2f;
  static scale(sx: number, sy: number): Trafo2f;
  static scale(a: V2f | Scale2f | number, b?: number): Trafo2f {
    return typeof a === "number" ? (b === undefined ? Trafo2f.scaling(a) : Trafo2f.scaling(a, b)) : Trafo2f.scaling(a as V2f);
  }

  /** Every element of both matrices differs by at most epsilon. */
  approximateEquals(o: Trafo2f, epsilon: number): boolean { return closeElements(this._forward._data, o._forward._data, epsilon) && closeElements(this._backward._data, o._backward._data, epsilon); }

  /** The average length of the two axes of the forward matrix. */
  getScale(): number { const s = this.getScaleVector(); return Math.fround((s.x + s.y) / 2); }
  /** The lengths of the two axes (columns) of the forward matrix. */
  getScaleVector(): V2f { const m = this._forward._data; return new V2f(Math.hypot(m[0]!, m[3]!), Math.hypot(m[1]!, m[4]!)); }

  /** A point times the forward matrix, divided by the resulting w. */
  transformPosProj(p: V2f): V2f { return posProj(this._forward._data, p); }
  /** A point times the forward matrix, with the resulting w. */
  transformPosProjFull(p: V2f): V3f { return posProjFull(this._forward._data, p); }
  /** A normal: times the transposed backward matrix. */
  transformNormal(n: V2f): V2f { return transposedDir(this._backward._data, n); }
  /** A homogeneous vector times the backward matrix. */
  invTransform(v: V3f): V3f { return this._backward.transform(v); }
  invTransformDir(v: V2f): V2f { return transformDir2(this._backward, v); }
  invTransformPos(p: V2f): V2f { return transformPos2(this._backward, p); }
  invTransformPosProj(p: V2f): V2f { return posProj(this._backward._data, p); }
  invTransformPosProjFull(p: V2f): V3f { return posProjFull(this._backward._data, p); }
  invTransformNormal(n: V2f): V2f { return transposedDir(this._forward._data, n); }
}
