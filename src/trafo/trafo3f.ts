// Do not edit; generated from src/trafo/trafo3d.ts by tools/mirror/gen-float.mjs.
// Trafo3f — full 3D transformation, stored as a forward M44f together
// with its inverse (`backward`). This is the workhorse type used by
// cameras and scene graphs: keeping both matrices avoids recomputing
// the inverse on every `inverseTransform` call.
//
// COMPOSITION ORDER. Trafo3f sits on the boundary between the strict
// math types (M44f, Rot3f, Euclidean3f, …) and the "human-universe"
// transformations users actually compose to describe scenes. The
// math types use the standard mathematical convention — `a * b`
// applied to a vector means "do `b` first, then `a`", because that's
// what matrix multiplication says. Trafo3f intentionally inverts
// that and reads left-to-right:
//
//   `a.mul(b).transform(v) === b.transform(a.transform(v))`
//
// "do `a` first, then `b`". This matches Aardvark.Base.Trafo3f in F#
// — chains like `model * view * projection` apply model first, then
// view, then projection, in the order a human would speak them.
// Code ported from the F# stack stays correct without re-reading
// every multiplication.
//
// In matrix terms: `(a.mul(b)).forward = b.forward · a.forward` and
// `(a.mul(b)).backward = a.backward · b.backward`. The other types
// in this library keep the standard `a · b = do b then a` convention.

import { V3f } from "../vector/v3f.js";
import { V4f } from "../vector/v4f.js";
import { M44f } from "../matrix/m44f.js";
import { Rot3f } from "../rotation/rot3f.js";
import { Shift3f } from "./shift3f.js";
import { Scale3f } from "./scale3f.js";
import { combineHash } from "../internal/hash.js";
import type { Transformation3 } from "./opsf.js";
import type { Hull3f } from "../geometry/hull3f.js";
import { Trafo3d } from "./trafo3d.js";

const DEG_TO_RAD = Math.PI / 180;

function sameElements(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
function closeElements(a: ArrayLike<number>, b: ArrayLike<number>, epsilon: number): boolean {
  for (let i = 0; i < a.length; i++) if (!(Math.abs(a[i]! - b[i]!) <= epsilon)) return false;
  return true;
}
function posProjFull(m: ArrayLike<number>, p: V3f): V4f {
  return new V4f(
    m[0]! * p.x + m[1]! * p.y + m[2]! * p.z + m[3]!, m[4]! * p.x + m[5]! * p.y + m[6]! * p.z + m[7]!,
    m[8]! * p.x + m[9]! * p.y + m[10]! * p.z + m[11]!, m[12]! * p.x + m[13]! * p.y + m[14]! * p.z + m[15]!);
}
function posProj(m: ArrayLike<number>, p: V3f): V3f { const v = posProjFull(m, p), s = 1 / v.w; return new V3f(v.x * s, v.y * s, v.z * s); }
function transposedDir(m: ArrayLike<number>, v: V3f): V3f {
  return new V3f(m[0]! * v.x + m[4]! * v.y + m[8]! * v.z, m[1]! * v.x + m[5]! * v.y + m[9]! * v.z, m[2]! * v.x + m[6]! * v.y + m[10]! * v.z);
}

export class Trafo3f {
  static readonly __aardworxMathBrand: "Trafo3f" = "Trafo3f";

  /** @internal */
  readonly _forward: M44f;
  /** @internal */
  readonly _backward: M44f;

  /**
   * The identity; (forward, backward), trusted to be inverses of each other; another Trafo3f; or one of the other
   * transformations (Affine3f, Euclidean3f, Similarity3f, Rot3f, Scale3f, Shift3f) with its inverse.
   */
  constructor();
  constructor(forward: M44f, backward: M44f);
  constructor(trafo: Trafo3f | Trafo3d | Transformation3);
  constructor(a?: M44f | Trafo3f | Trafo3d | Transformation3, b?: M44f) {
    if (a === undefined) { this._forward = M44f.copy(M44f.identity); this._backward = M44f.copy(M44f.identity); }
    else if (a instanceof M44f) { this._forward = M44f.copy(a); this._backward = M44f.copy(b!); }
    else if (a instanceof Trafo3f) { this._forward = M44f.copy(a._forward); this._backward = M44f.copy(a._backward); }
    else if (a instanceof Trafo3d) { this._forward = new M44f(a._forward); this._backward = new M44f(a._backward); }
    else if (a instanceof Rot3f) { this._forward = a.toMatrixHomogeneous(); this._backward = a.inverse().toMatrixHomogeneous(); }
    else { this._forward = a.toMatrix(); this._backward = a.inverse().toMatrix(); }
  }

  // Made on first use: the trafo classes import one another, so nothing of another class may be needed while a module loads.
  private static _identity: Trafo3f | undefined;
  static get identity(): Trafo3f { return Trafo3f._identity ??= new Trafo3f(); }

  /** Computes the inverse via `m.inverse()`. */
  static fromMatrix(m: M44f): Trafo3f {
    return Trafo3f.fromMatrices(m, m.inverse());
  }

  /**
   * Trusts the caller that `forward` and `backward` are inverses of
   * each other. Used to skip the inverse computation when both
   * matrices are already known (e.g. the closed-form inverse of a
   * Euclidean3f is cheaper than a generic 4x4 inversion).
   */
  static fromMatrices(forward: M44f, backward: M44f): Trafo3f {
    const t = Object.create(Trafo3f.prototype) as { _forward: M44f; _backward: M44f };
    t._forward = M44f.copy(forward);
    t._backward = M44f.copy(backward);
    return t as Trafo3f;
  }

  // ---------- translation ----------

  static translation(v: V3f): Trafo3f;
  static translation(tx: number, ty: number, tz: number): Trafo3f;
  static translation(shift: Shift3f): Trafo3f;
  static translation(a: V3f | number | Shift3f, b?: number, c?: number): Trafo3f {
    let v: V3f;
    if (typeof a === "number") v = new V3f(a, b!, c!);
    else if (a instanceof Shift3f) v = a.offset;
    else v = a;
    return Trafo3f.fromMatrices(M44f.translation(v), M44f.translation(v.neg()));
  }

  // ---------- scaling ----------

  /** Non-uniform per-axis scaling. */
  static scaling(v: V3f): Trafo3f;
  /** Per-component scaling. */
  static scaling(sx: number, sy: number, sz: number): Trafo3f;
  /** Uniform scaling. */
  static scaling(s: number): Trafo3f;
  /** Scaling from a Scale3f. */
  static scaling(scale: Scale3f): Trafo3f;
  static scaling(a: V3f | number | Scale3f, b?: number, c?: number): Trafo3f {
    if (typeof a === "number") {
      if (b === undefined) {
        return Trafo3f.fromMatrices(M44f.scalingUniform(a), M44f.scalingUniform(1 / a));
      }
      return Trafo3f.fromMatrices(
        M44f.scaling(a, b, c!),
        M44f.scaling(1 / a, 1 / b, 1 / c!),
      );
    }
    const v = a instanceof Scale3f ? a.scale : a;
    return Trafo3f.fromMatrices(
      M44f.scaling(v),
      M44f.scaling(new V3f(1 / v.x, 1 / v.y, 1 / v.z)),
    );
  }

  // ---------- rotation ----------

  /** Rotation around `axis` by `rad` (right-handed). Axis must be normalized. */
  static rotation(axis: V3f, rad: number): Trafo3f;
  /** Rotation from a Rot3f. */
  static rotation(rot: Rot3f): Trafo3f;
  static rotation(a: V3f | Rot3f, rad?: number): Trafo3f {
    if (a instanceof Rot3f) {
      const fwd = a.toMatrixHomogeneous();
      const bwd = a.inverse().toMatrixHomogeneous();
      return Trafo3f.fromMatrices(fwd, bwd);
    }
    return Trafo3f.fromMatrices(Rot3f.rotation(a, rad!).toMatrixHomogeneous(), Rot3f.rotation(a, -rad!).toMatrixHomogeneous());
  }

  /** Rotation around `axis` by `deg` degrees. Axis must be normalized. */
  static rotationInDegrees(axis: V3f, deg: number): Trafo3f {
    return Trafo3f.rotation(axis, deg * DEG_TO_RAD);
  }

  static rotationX(rad: number): Trafo3f {
    return Trafo3f.fromMatrices(M44f.rotationX(rad), M44f.rotationX(-rad));
  }
  static rotationXInDegrees(deg: number): Trafo3f { return Trafo3f.rotationX(deg * DEG_TO_RAD); }
  static rotationY(rad: number): Trafo3f {
    return Trafo3f.fromMatrices(M44f.rotationY(rad), M44f.rotationY(-rad));
  }
  static rotationYInDegrees(deg: number): Trafo3f { return Trafo3f.rotationY(deg * DEG_TO_RAD); }
  static rotationZ(rad: number): Trafo3f {
    return Trafo3f.fromMatrices(M44f.rotationZ(rad), M44f.rotationZ(-rad));
  }
  static rotationZInDegrees(deg: number): Trafo3f { return Trafo3f.rotationZ(deg * DEG_TO_RAD); }

  /** Rotation from roll (X), pitch (Y), yaw (Z) in radians. Order: Z·Y·X. */
  static rotationEuler(roll: number, pitch: number, yaw: number): Trafo3f;
  /** Rotation from a roll/pitch/yaw vector in radians. Order: Z·Y·X. */
  static rotationEuler(rollPitchYaw: V3f): Trafo3f;
  static rotationEuler(a: number | V3f, pitch?: number, yaw?: number): Trafo3f {
    // The matrix is Z(yaw) * Y(pitch) * X(roll): roll is applied first (as Rot3f.rotationEuler and Aardvark.Base).
    return Trafo3f.rotation(typeof a === "number" ? Rot3f.rotationEuler(a, pitch!, yaw!) : Rot3f.rotationEuler(a));
  }
  /** Rotation from roll/pitch/yaw in degrees. Order: Z·Y·X. */
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Trafo3f;
  static rotationEulerInDegrees(rollPitchYaw: V3f): Trafo3f;
  static rotationEulerInDegrees(a: number | V3f, pitch?: number, yaw?: number): Trafo3f {
    if (typeof a === "number") {
      return Trafo3f.rotationEuler(a * DEG_TO_RAD, pitch! * DEG_TO_RAD, yaw! * DEG_TO_RAD);
    }
    return Trafo3f.rotationEuler(a.mul(DEG_TO_RAD));
  }

  /** Rotation that takes the unit vector `from` to `into`. */
  static rotateInto(from: V3f, into: V3f): Trafo3f {
    return Trafo3f.rotation(Rot3f.rotateInto(from, into));
  }

  // ---------- shear ----------

  /** As Aardvark.Base: y and z get x times the factors. */
  static shearYZ(factorY: number, factorZ: number): Trafo3f {
    return Trafo3f.fromMatrices(M44f.shearYZ(factorY, factorZ), M44f.shearYZ(-factorY, -factorZ));
  }
  /** As Aardvark.Base: x and z get y times the factors. */
  static shearXZ(factorX: number, factorZ: number): Trafo3f {
    return Trafo3f.fromMatrices(M44f.shearXZ(factorX, factorZ), M44f.shearXZ(-factorX, -factorZ));
  }
  /** As Aardvark.Base: x and y get z times the factors. */
  static shearXY(factorX: number, factorY: number): Trafo3f {
    return Trafo3f.fromMatrices(M44f.shearXY(factorX, factorY), M44f.shearXY(-factorX, -factorY));
  }

  // ---------- view ----------

  /**
   * View transformation from explicit basis vectors.
   * `u`, `v`, `z` are the right, up, and view-plane-normal vectors.
   * For a right-handed view, `z` points away from the scene (opposite to forward).
   */
  static viewTrafo(location: V3f, u: V3f, v: V3f, z: V3f): Trafo3f {
    const uDl = u.dot(location), vDl = v.dot(location), zDl = z.dot(location);
    const fwd = M44f.fromArray([
      u.x, u.y, u.z, -uDl,
      v.x, v.y, v.z, -vDl,
      z.x, z.y, z.z, -zDl,
      0, 0, 0, 1,
    ]);
    const bwd = M44f.fromArray([
      u.x, v.x, z.x, location.x,
      u.y, v.y, z.y, location.y,
      u.z, v.z, z.z, location.z,
      0, 0, 0, 1,
    ]);
    return Trafo3f.fromMatrices(fwd, bwd);
  }

  /** Right-handed view trafo (z-negative points into the scene). */
  static viewTrafoRH(location: V3f, up: V3f, forward: V3f): Trafo3f {
    return Trafo3f.viewTrafo(location, forward.cross(up), up, forward.neg());
  }
  /** Left-handed view trafo (z-positive points into the scene). */
  static viewTrafoLH(location: V3f, up: V3f, forward: V3f): Trafo3f {
    return Trafo3f.viewTrafo(location, up.cross(forward), up, forward);
  }

  // ---------- projection ----------

  /**
   * Right-handed perspective projection. Maps eye-space depth `[-near, -far]`
   * to NDC z `[0, 1]` (D3D / Vulkan convention). `far` may be `Infinity`.
   */
  static perspectiveProjectionRH(l: number, r: number, b: number, t: number, n: number, f?: number): Trafo3f;
  /** From the horizontal field of view in radians, the aspect ratio (width / height), near and far. */
  static perspectiveProjectionRH(horizontalFovRad: number, aspect: number, n: number, f?: number): Trafo3f;
  static perspectiveProjectionRH(
    l: number, r: number, b: number, t: number = Infinity, n?: number, f: number = Infinity,
  ): Trafo3f {
    if (n === undefined) { const d = Math.tan(0.5 * l) * b; return Trafo3f.perspectiveProjectionRH(-d, d, -d / r, d / r, b, t); }
    let m22: number, m23: number, m32i: number;
    if (!Number.isFinite(f)) {
      m22 = -1; m23 = -n; m32i = -1 / n;
    } else {
      m22 = f / (n - f); m23 = (f * n) / (n - f); m32i = (n - f) / (f * n);
    }
    const fwd = M44f.fromArray([
      (2 * n) / (r - l), 0, (r + l) / (r - l), 0,
      0, (2 * n) / (t - b), (t + b) / (t - b), 0,
      0, 0, m22, m23,
      0, 0, -1, 0,
    ]);
    const bwd = M44f.fromArray([
      (r - l) / (2 * n), 0, 0, (r + l) / (2 * n),
      0, (t - b) / (2 * n), 0, (t + b) / (2 * n),
      0, 0, 0, -1,
      0, 0, m32i, 1 / n,
    ]);
    return Trafo3f.fromMatrices(fwd, bwd);
  }

  /** Right-handed perspective from horizontal FoV (radians) and aspect (w/h). */
  static perspectiveProjectionRHFov(horizontalFovRad: number, aspect: number, n: number, f: number = Infinity): Trafo3f {
    const r = Math.tan(horizontalFovRad / 2) * n;
    const t = r / aspect;
    return Trafo3f.perspectiveProjectionRH(-r, r, -t, t, n, f);
  }

  /**
   * REVERSED-Z right-handed perspective projection: maps eye-space depth
   * `[-near, -far]` to NDC z `[1, 0]`. `far` may be `Infinity` (the default —
   * the classic reverse-infinite projection). Use with `depthCompare:
   * "greater"` and depth clear 0. Reversed-Z distributes f32 depth precision
   * near-uniformly in view space, eliminating far-field z-fighting.
   */
  static perspectiveProjectionReversedRH(l: number, r: number, b: number, t: number, n: number, f?: number): Trafo3f;
  /** From the horizontal field of view in radians, the aspect ratio (width / height), near and far. */
  static perspectiveProjectionReversedRH(horizontalFovRad: number, aspect: number, n: number, f?: number): Trafo3f;
  static perspectiveProjectionReversedRH(
    l: number, r: number, b: number, t: number = Infinity, n?: number, f: number = Infinity,
  ): Trafo3f {
    if (n === undefined) { const d = Math.tan(0.5 * l) * b; return Trafo3f.perspectiveProjectionReversedRH(-d, d, -d / r, d / r, b, t); }
    // want z_ndc(-n) = 1, z_ndc(-f) = 0 with w = -z_e:
    //   finite:   m22 = n/(f-n), m23 = f*n/(f-n)
    //   infinite: m22 = 0,       m23 = n
    let m22: number, m23: number;
    if (!Number.isFinite(f)) {
      m22 = 0; m23 = n;
    } else {
      m22 = n / (f - n); m23 = (f * n) / (f - n);
    }
    const fwd = M44f.fromArray([
      (2 * n) / (r - l), 0, (r + l) / (r - l), 0,
      0, (2 * n) / (t - b), (t + b) / (t - b), 0,
      0, 0, m22, m23,
      0, 0, -1, 0,
    ]);
    // exact inverse of the z/w block [[m22, m23], [-1, 0]] (det = m23):
    const bwd = M44f.fromArray([
      (r - l) / (2 * n), 0, 0, (r + l) / (2 * n),
      0, (t - b) / (2 * n), 0, (t + b) / (2 * n),
      0, 0, 0, -1,
      0, 0, 1 / m23, m22 / m23,
    ]);
    return Trafo3f.fromMatrices(fwd, bwd);
  }

  /** Reversed-Z right-handed perspective from horizontal FoV (radians). */
  static perspectiveProjectionReversedRHFov(horizontalFovRad: number, aspect: number, n: number, f: number = Infinity): Trafo3f {
    const r = Math.tan(horizontalFovRad / 2) * n;
    const t = r / aspect;
    return Trafo3f.perspectiveProjectionReversedRH(-r, r, -t, t, n, f);
  }

  /**
   * OpenGL-convention perspective projection (NDC z in `[-1, 1]`).
   */
  static perspectiveProjectionGL(l: number, r: number, b: number, t: number, n: number, f?: number): Trafo3f;
  /** From the horizontal field of view in radians, the aspect ratio (width / height), near and far. */
  static perspectiveProjectionGL(horizontalFovRad: number, aspect: number, n: number, f?: number): Trafo3f;
  static perspectiveProjectionGL(
    l: number, r: number, b: number, t: number = Infinity, n?: number, f: number = Infinity,
  ): Trafo3f {
    if (n === undefined) { const d = Math.tan(0.5 * l) * b; return Trafo3f.perspectiveProjectionGL(-d, d, -d / r, d / r, b, t); }
    let m22: number, m23: number, m32i: number;
    if (!Number.isFinite(f)) {
      m22 = -1; m23 = -2 * n; m32i = -1 / (2 * n);
    } else {
      m22 = (f + n) / (n - f); m23 = (2 * f * n) / (n - f); m32i = (n - f) / (2 * f * n);
    }
    const fwd = M44f.fromArray([
      (2 * n) / (r - l), 0, (r + l) / (r - l), 0,
      0, (2 * n) / (t - b), (t + b) / (t - b), 0,
      0, 0, m22, m23,
      0, 0, -1, 0,
    ]);
    const bwd = M44f.fromArray([
      (r - l) / (2 * n), 0, 0, (r + l) / (2 * n),
      0, (t - b) / (2 * n), 0, (t + b) / (2 * n),
      0, 0, 0, -1,
      0, 0, m32i, (f + n) / (2 * f * n),
    ]);
    return Trafo3f.fromMatrices(fwd, bwd);
  }
  static perspectiveProjectionGLFov(horizontalFovRad: number, aspect: number, n: number, f: number = Infinity): Trafo3f {
    const r = Math.tan(horizontalFovRad / 2) * n;
    const t = r / aspect;
    return Trafo3f.perspectiveProjectionGL(-r, r, -t, t, n, f);
  }

  /** Right-handed orthographic projection (NDC z in `[0, 1]`). */
  static orthoProjectionRH(l: number, r: number, b: number, t: number, n: number, f: number): Trafo3f {
    const fwd = M44f.fromArray([
      2 / (r - l), 0, 0, -(r + l) / (r - l),
      0, 2 / (t - b), 0, -(t + b) / (t - b),
      0, 0, 1 / (n - f), n / (n - f),
      0, 0, 0, 1,
    ]);
    return Trafo3f.fromMatrix(fwd);
  }
  /** OpenGL orthographic projection (NDC z in `[-1, 1]`). */
  static orthoProjectionGL(l: number, r: number, b: number, t: number, n: number, f: number): Trafo3f {
    const fwd = M44f.fromArray([
      2 / (r - l), 0, 0, -(r + l) / (r - l),
      0, 2 / (t - b), 0, -(t + b) / (t - b),
      0, 0, 2 / (n - f), (n + f) / (n - f),
      0, 0, 0, 1,
    ]);
    return Trafo3f.fromMatrix(fwd);
  }

  // ---------- frame / basis ----------

  /** Trafo whose forward maps `(0,0,0) → origin` and the standard basis to `(xAxis, yAxis, zAxis)`. */
  static fromBasis(xAxis: V3f, yAxis: V3f, zAxis: V3f, origin: V3f): Trafo3f {
    const fwd = M44f.fromArray([
      xAxis.x, yAxis.x, zAxis.x, origin.x,
      xAxis.y, yAxis.y, zAxis.y, origin.y,
      xAxis.z, yAxis.z, zAxis.z, origin.z,
      0, 0, 0, 1,
    ]);
    return Trafo3f.fromMatrix(fwd);
  }

  /** Same as fromBasis but assumes the basis is orthonormal (faster inverse). */
  static fromOrthoNormalBasis(xAxis: V3f, yAxis: V3f, zAxis: V3f): Trafo3f {
    const fwd = M44f.fromArray([
      xAxis.x, yAxis.x, zAxis.x, 0,
      xAxis.y, yAxis.y, zAxis.y, 0,
      xAxis.z, yAxis.z, zAxis.z, 0,
      0, 0, 0, 1,
    ]);
    const bwd = M44f.fromArray([
      xAxis.x, xAxis.y, xAxis.z, 0,
      yAxis.x, yAxis.y, yAxis.z, 0,
      zAxis.x, zAxis.y, zAxis.z, 0,
      0, 0, 0, 1,
    ]);
    return Trafo3f.fromMatrices(fwd, bwd);
  }

  /** Builds Scale * Rotation(Euler) * Translation, in that order. */
  static fromComponents(scale: V3f, rotationEulerRad: V3f, translation: V3f): Trafo3f {
    return Trafo3f.scaling(scale)
      .mul(Trafo3f.rotationEuler(rotationEulerRad))
      .mul(Trafo3f.translation(translation));
  }

  get forward(): M44f { return this._forward; }
  /** The hull of what this view-projection trafo shows (see M44f.getVisualHull). */
  getVisualHull(): Hull3f { return this._forward.getVisualHull(); }
  get backward(): M44f { return this._backward; }

  // ---------- transformations ----------

  /** A point (as `transformPos`), or a homogeneous vector times the forward matrix. */
  transform(p: V3f): V3f;
  transform(v: V4f): V4f;
  transform(p: V3f | V4f): V3f | V4f { return p instanceof V4f ? this._forward.transform(p) : this._forward.transformPos(p); }
  transformPos(p: V3f): V3f { return this._forward.transformPos(p); }
  transformDir(d: V3f): V3f { return this._forward.transformDir(d); }
  transformHom(v: V4f): V4f { return this._forward.transform(v); }

  inverseTransform(p: V3f): V3f { return this._backward.transformPos(p); }
  inverseTransformPos(p: V3f): V3f { return this._backward.transformPos(p); }
  inverseTransformDir(d: V3f): V3f { return this._backward.transformDir(d); }

  // ---------- algebra ----------

  /**
   * Aardvark Trafo convention: `a.mul(b)` means "do `a` first, then
   * `b`". So `(a.mul(b)).transform(v) = b.transform(a.transform(v))`.
   * In matrix terms: forward = b.forward · a.forward; backward =
   * a.backward · b.backward.
   */
  mul(other: Trafo3f): Trafo3f {
    return Trafo3f.fromMatrices(
      other._forward.mul(this._forward),
      this._backward.mul(other._backward),
    );
  }

  /** Alias for `mul` — both read "do this first, then other" for Trafo3f. */
  then(other: Trafo3f): Trafo3f { return this.mul(other); }

  /** Constant-time: just swap forward and backward. */
  inverse(): Trafo3f {
    return Trafo3f.fromMatrices(this._backward, this._forward);
  }

  // ---------- conversions ----------

  toMatrix(): M44f { return this._forward; }
  toTrafo3f(): Trafo3f { return this; }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Trafo3f)) return false;
    return this._forward.equals(other._forward) && this._backward.equals(other._backward);
  }

  approxEqual(other: Trafo3f, eps: number): boolean {
    return this._forward.approxEqual(other._forward, eps)
        && this._backward.approxEqual(other._backward, eps);
  }

  getHashCode(): number {
    return combineHash(this._forward.getHashCode(), this._backward.getHashCode());
  }

  toString(): string {
    return `Trafo3f(forward=${this._forward.toString()}, backward=${this._backward.toString()})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield* this._forward;
    yield* this._backward;
  }

  // ---------- operator overloads (boperators) ----------

  static "*"(a: Trafo3f, b: Trafo3f): Trafo3f { return a.mul(b); }
  static "=="(a: Trafo3f, b: Trafo3f): boolean { return sameElements(a._forward._data, b._forward._data) && sameElements(a._backward._data, b._backward._data); }
  static "!="(a: Trafo3f, b: Trafo3f): boolean { return !Trafo3f["=="](a, b); }

  // ---------- further members of Aardvark.Base's Trafo3f ----------

  /** A scale (Aardvark.Base's name of `scaling`): one factor, a factor per axis, a vector of factors, or a Scale3f. */
  static scale(v: V3f | Scale3f): Trafo3f;
  static scale(s: number): Trafo3f;
  static scale(sx: number, sy: number, sz: number): Trafo3f;
  static scale(a: V3f | Scale3f | number, b?: number, c?: number): Trafo3f {
    return typeof a === "number" ? (b === undefined ? Trafo3f.scaling(a) : Trafo3f.scaling(a, b, c!)) : Trafo3f.scaling(a as V3f);
  }

  /** A frame at the origin whose Z axis is the normal; X and Y are some normals of it. */
  static fromNormalFrame(origin: V3f, normal: V3f): Trafo3f {
    const ax = Math.abs(normal.x), ay = Math.abs(normal.y), az = Math.abs(normal.z);
    const min = ax < ay ? (ax < az ? new V3f(1, 0, 0) : new V3f(0, 0, 1)) : (ay < az ? new V3f(0, 1, 0) : new V3f(0, 0, 1));
    const x = normal.cross(min).normalize(), y = normal.cross(x).normalize(), z = normal.normalize();
    const forward = M44f.fromArray([x.x, y.x, z.x, origin.x, x.y, y.y, z.y, origin.y, x.z, y.z, z.z, origin.z, 0, 0, 0, 1]);
    const backward = M44f.fromArray([
      x.x, x.y, x.z, -x.dot(origin),
      y.x, y.y, y.z, -y.dot(origin),
      z.x, z.y, z.z, -z.dot(origin),
      0, 0, 0, 1]);
    return Trafo3f.fromMatrices(forward, backward);
  }

  /** REVERSED-Z OpenGL-convention perspective projection (NDC z in `[1, -1]`); also from field of view, aspect, near, far. */
  static perspectiveProjectionReversedGL(l: number, r: number, b: number, t: number, n: number, f?: number): Trafo3f;
  static perspectiveProjectionReversedGL(horizontalFovRad: number, aspect: number, n: number, f?: number): Trafo3f;
  static perspectiveProjectionReversedGL(l: number, r: number, b: number, t: number = Infinity, n?: number, f: number = Infinity): Trafo3f {
    if (n === undefined) { const d = Math.tan(0.5 * l) * b; return Trafo3f.perspectiveProjectionReversedGL(-d, d, -d / r, d / r, b, t); }
    let m22: number, m23: number, m32i: number, m33i: number;
    if (f === Infinity) { m22 = 1; m23 = 2 * n; m32i = 1 / (2 * n); m33i = m32i; }
    else { m22 = (f + n) / (f - n); m23 = (2 * f * n) / (f - n); m32i = (f - n) / (2 * f * n); m33i = (f + n) / (2 * f * n); }
    return Trafo3f.fromMatrices(
      M44f.fromArray([(2 * n) / (r - l), 0, (r + l) / (r - l), 0, 0, (2 * n) / (t - b), (t + b) / (t - b), 0, 0, 0, m22, m23, 0, 0, -1, 0]),
      M44f.fromArray([(r - l) / (2 * n), 0, 0, (r + l) / (2 * n), 0, (t - b) / (2 * n), 0, (t + b) / (2 * n), 0, 0, 0, -1, 0, 0, m32i, m33i]));
  }

  /** Every element of both matrices differs by at most epsilon. */
  approximateEquals(o: Trafo3f, epsilon: number): boolean { return closeElements(this._forward._data, o._forward._data, epsilon) && closeElements(this._backward._data, o._backward._data, epsilon); }

  /** The average length of the three axes of the forward matrix. */
  getScale(): number { const s = this.getScaleVector(); return Math.fround((s.x + s.y + s.z) / 3); }
  /** The lengths of the three axes (columns) of the forward matrix. */
  getScaleVector(): V3f { const m = this._forward._data; return new V3f(Math.hypot(m[0]!, m[4]!, m[8]!), Math.hypot(m[1]!, m[5]!, m[9]!), Math.hypot(m[2]!, m[6]!, m[10]!)); }
  /** Of a view transformation: the position of the camera. */
  getViewPosition(): V3f { const m = this._backward._data; return new V3f(m[3]!, m[7]!, m[11]!); }
  /** Of a left-handed view transformation: the direction of view. */
  getViewDirectionLH(): V3f { const m = this._forward._data; return new V3f(m[8]!, m[9]!, m[10]!).normalize(); }
  /** Of a right-handed view transformation: the direction of view. */
  getViewDirectionRH(): V3f { const m = this._forward._data; return new V3f(m[8]!, m[9]!, m[10]!).normalize().neg(); }
  /** The translation of the forward matrix. */
  getModelOrigin(): V3f { const m = this._forward._data; return new V3f(m[3]!, m[7]!, m[11]!); }
  /** The orientation without scale and shear: X kept, Y and Z made orthonormal to it. */
  getOrthoNormalOrientation(): Trafo3f {
    const m = this._forward._data;
    const x = new V3f(m[0]!, m[4]!, m[8]!).normalize();
    const y = new V3f(m[2]!, m[6]!, m[10]!).cross(x).normalize();
    return Trafo3f.fromOrthoNormalBasis(x, y, x.cross(y).normalize());
  }

  /** A point times the forward matrix, divided by the resulting w. */
  transformPosProj(p: V3f): V3f { return posProj(this._forward._data, p); }
  /** A point times the forward matrix, with the resulting w. */
  transformPosProjFull(p: V3f): V4f { return posProjFull(this._forward._data, p); }
  /** A normal: times the transposed backward matrix. */
  transformNormal(n: V3f): V3f { return transposedDir(this._backward._data, n); }
  /** A homogeneous vector times the backward matrix. */
  invTransform(v: V4f): V4f { return this._backward.transform(v); }
  invTransformDir(v: V3f): V3f { return this._backward.transformDir(v); }
  invTransformPos(p: V3f): V3f { return this._backward.transformPos(p); }
  invTransformPosProj(p: V3f): V3f { return posProj(this._backward._data, p); }
  invTransformPosProjFull(p: V3f): V4f { return posProjFull(this._backward._data, p); }
  invTransformNormal(n: V3f): V3f { return transposedDir(this._forward._data, n); }
}
