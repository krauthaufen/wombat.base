// Rot2d — 2D rotation as a single scalar `radians`.
//
// Backed by a `Float64Array` of length 1 so the storage layout is
// uniform with the rest of the package and arrays of Rot2d can pack.

import { hashNumber } from "../internal/hash.js";
import { V2d } from "../vector/v2d.js";
import { M22d } from "../matrix/m22d.js";
import { M33d } from "../matrix/m33d.js";
// <generated imports>
import { V3d } from "../vector/v3d.js";
import { V4d } from "../vector/v4d.js";
import { M23d } from "../matrix/m23d.js";
import { Rot2f } from "../rotation/rot2f.js";
import { Euclidean2d } from "../trafo/euclidean2d.js";
import { Similarity2d } from "../trafo/similarity2d.js";
import { Affine2d } from "../trafo/affine2d.js";
import { Scale2d } from "../trafo/scale2d.js";
import { Shift2d } from "../trafo/shift2d.js";
import { Trafo2d } from "../trafo/trafo2d.js";
// </generated imports>

const F64_BYTES = 8;
const COMPONENT_COUNT = 1;
const BYTES = COMPONENT_COUNT * F64_BYTES;

export class Rot2d {
  static readonly __aardworxMathBrand: "Rot2d" = "Rot2d";

  /** @internal */
  readonly _data: number[];

  /** From an angle in radians, or a rotation of either precision. */
  constructor(radians: number | { readonly _data: ArrayLike<number> } = 0) {
    this._data = new Array<number>(1).fill(0);
    this._data[0] = typeof radians === "number" ? radians : radians._data[0]!;
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): Rot2d {
    const r = Object.create(Rot2d.prototype) as { _data: number[] };
    r._data = Array.from(new Float64Array(buffer, byteOffset, COMPONENT_COUNT));
    return r as Rot2d;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly identity: Rot2d = new Rot2d(0);

  static fromRadians(rad: number): Rot2d { return new Rot2d(rad); }
  static fromDegrees(deg: number): Rot2d { return new Rot2d(deg * (Math.PI / 180)); }
  /** Alias for `fromRadians`. */
  static rotation(rad: number): Rot2d { return new Rot2d(rad); }

  // ---------- component access ----------

  get radians(): number { return this._data[0]!; }
  set radians(v: number) { this._data[0] = v; }

  // ---------- group ----------

  /** Composition: angle addition. */
  mul(other: Rot2d): Rot2d {
    return new Rot2d(this._data[0]! + other._data[0]!);
  }

  inverse(): Rot2d {
    return new Rot2d(-this._data[0]!);
  }

  // ---------- interpolation ----------

  /**
   * Spherical interpolation. For 2D rotations the shortest-path
   * angular interpolation is the same as linear interpolation across
   * the wrapped angle delta.
   */
  slerp(other: Rot2d, t: number): Rot2d {
    let d = other._data[0]! - this._data[0]!;
    // wrap into (-π, π] so we always take the shortest arc
    d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    return new Rot2d(this._data[0]! + d * t);
  }

  /** Linear interpolation across the raw angle (no shortest-path wrap). */
  lerp(other: Rot2d, t: number): Rot2d {
    return new Rot2d(this._data[0]! + (other._data[0]! - this._data[0]!) * t);
  }

  // ---------- conversions ----------

  toMatrix(): M22d {
    const a = this._data[0]!;
    const c = Math.cos(a), s = Math.sin(a);
    const m = new M22d();
    m._data[0] = c;  m._data[1] = -s;
    m._data[2] = s;  m._data[3] = c;
    return m;
  }

  /** Homogeneous 3x3 form for 2D affine pipelines. */
  toMatrixHomogeneous(): M33d {
    const a = this._data[0]!;
    const c = Math.cos(a), s = Math.sin(a);
    const m = new M33d();
    const d = m._data;
    d[0] = c;  d[1] = -s; d[2] = 0;
    d[3] = s;  d[4] =  c; d[5] = 0;
    d[6] = 0;  d[7] =  0; d[8] = 1;
    return m;
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Rot2d)) return false;
    return this._data[0] === other._data[0];
  }

  approxEqual(other: Rot2d, eps: number): boolean {
    return Math.abs(this._data[0]! - other._data[0]!) <= eps;
  }

  getHashCode(): number {
    return hashNumber(this._data[0]!);
  }

  toString(): string {
    return `Rot2d(${this._data[0]})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield this._data[0]!;
  }

  toArray(): [number] { return [this._data[0]!]; }

  // ---------- alloc-free static variants ----------

  static mulInto(a: Rot2d, b: Rot2d, target: Rot2d): Rot2d {
    target._data[0] = a._data[0]! + b._data[0]!;
    return target;
  }

  static inverseInto(a: Rot2d, target: Rot2d): Rot2d {
    target._data[0] = -a._data[0]!;
    return target;
  }

  static transformInto(r: Rot2d, v: V2d, target: V2d): V2d {
    const a = r._data[0]!;
    const c = Math.cos(a), s = Math.sin(a);
    const x = v._data[0]!, y = v._data[1]!;
    target._data[0] = c * x - s * y;
    target._data[1] = s * x + c * y;
    return target;
  }

  static copyInto(from: Rot2d, target: Rot2d): Rot2d {
    target._data[0] = from._data[0]!;
    return target;
  }
  // <generated by tools/mirror/gen-rotations.mjs: do not edit>
  /** The angle in radians. */
  get angle(): number { return this._data[0]!; }
  set angle(v: number) { this._data[0] = v; }
  static "=="(a: Rot2d, b: Rot2d): boolean { return a.distance(b) === 0; }
  static "!="(a: Rot2d, b: Rot2d): boolean { return a.distance(b) !== 0; }
  /** The absolute difference of the two angles, in [0, pi]. */
  distance(o: Rot2d): number { const phi = Math.abs(o._data[0]! - this._data[0]!) % (2 * Math.PI); return phi > Math.PI ? 2 * Math.PI - phi : phi; }
  /** The signed difference of the two angles (other minus this), in [-pi, pi). */
  difference(o: Rot2d): number { const phi = (o._data[0]! - this._data[0]! + Math.PI) % (2 * Math.PI) - Math.PI; return phi < -Math.PI ? phi + 2 * Math.PI : phi; }
  approximateEquals(o: Rot2d, tolerance: number = 8.881784197001252e-16): boolean { return this.distance(o) <= tolerance; }
  /** Rotates the X and Y of the vector; further components stay. */
  transform(v: V2d): V2d;
  transform(v: V3d): V3d;
  transform(v: V4d): V4d;
  transform(v: V2d | V3d | V4d): V2d | V3d | V4d {
    const a = Math.cos(this._data[0]!), b = Math.sin(this._data[0]!);
    const x = a * v.x + -b * v.y, y = b * v.x + a * v.y;
    return v instanceof V2d ? new V2d(x, y) : v instanceof V3d ? new V3d(x, y, v.z) : new V4d(x, y, v.z, v.w);
  }
  /** Rotates the X and Y of the vector by the inverse rotation. */
  invTransform(v: V2d): V2d;
  invTransform(v: V3d): V3d;
  invTransform(v: V4d): V4d;
  invTransform(v: V2d | V3d | V4d): V2d | V3d | V4d { return new Rot2d(-this._data[0]!).transform(v as V2d); }
  /** The rotation of a 2x2 matrix (the direction of its first column). */
  static fromM22d(m: M22d): Rot2d { return new Rot2d(Math.atan2(m._data[2]!, m._data[0]!)); }
  /** From a homogeneous matrix without translation and perspective; throws otherwise. */
  static fromM33d(m: M33d, epsilon: number = 1e-12): Rot2d {
    const d = m._data;
    if (!(Math.abs(d[6]!) < epsilon && Math.abs(d[7]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (!(Math.abs(d[2]!) <= epsilon && Math.abs(d[5]!) <= epsilon)) throw new Error("Matrix contains translational component.");
    if (Math.abs(d[8]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    return new Rot2d(Math.atan2(d[3]! / d[8]!, d[0]! / d[8]!));
  }
  static fromEuclidean2d(euclidean: Euclidean2d, epsilon: number = 1e-12): Rot2d {
    const t = euclidean.trans;
    if (!(Math.abs(t.x) <= epsilon && Math.abs(t.y) <= epsilon)) throw new Error("Euclidean transformation contains translational component");
    return euclidean.rot;
  }
  static fromSimilarity2d(similarity: Similarity2d, epsilon: number = 1e-12): Rot2d {
    if (!(Math.abs(similarity.scale - 1) <= epsilon)) throw new Error("Similarity transformation contains scaling component");
    const t = similarity.trans;
    if (!(Math.abs(t.x) <= epsilon && Math.abs(t.y) <= epsilon)) throw new Error("Similarity transformation contains translational component");
    return similarity.rot;
  }
  static fromAffine2d(affine: Affine2d, epsilon: number = 1e-12): Rot2d { return Rot2d.fromM33d(affine.toMatrix(), epsilon); }
  static fromTrafo2d(trafo: Trafo2d, epsilon: number = 1e-12): Rot2d { return Rot2d.fromM33d(trafo.forward, epsilon); }
  toM23d(): M23d { const a = Math.cos(this._data[0]!), b = Math.sin(this._data[0]!); return M23d.fromArray([a, -b, 0, b, a, 0]); }
  toRot2f(): Rot2f { return new Rot2f(this._data[0]!); }
  /** @internal [a -b; b a] times a matrix with 2 or 3 rows */
  static _rotMul(angle: number, m: ArrayLike<number>, cols: number): number[] {
    const a = Math.cos(angle), b = Math.sin(angle), out = Array.from(m);
    for (let j = 0; j < cols; j++) { out[j] = a * m[j]! + -b * m[cols + j]!; out[cols + j] = b * m[j]! + a * m[cols + j]!; }
    return out;
  }
  /** @internal a matrix times [a -b; b a] */
  static _mulRot(m: ArrayLike<number>, angle: number, cols: number): number[] {
    const a = Math.cos(angle), b = Math.sin(angle), out = Array.from(m), rows = m.length / cols;
    for (let i = 0; i < rows; i++) { out[i * cols] = m[i * cols]! * a + m[i * cols + 1]! * b; out[i * cols + 1] = m[i * cols]! * -b + m[i * cols + 1]! * a; }
    return out;
  }
  static "*"(a: Rot2d, b: Rot2d): Rot2d;
  static "*"(a: Rot2d, v: V2d): V2d;
  static "*"(a: Rot2d, b: M22d): M22d;
  static "*"(a: M22d, b: Rot2d): M22d;
  static "*"(a: Rot2d, b: M23d): M23d;
  static "*"(a: M23d, b: Rot2d): M23d;
  static "*"(a: Rot2d, b: M33d): M33d;
  static "*"(a: M33d, b: Rot2d): M33d;
  static "*"(a: Rot2d, b: Shift2d): Euclidean2d;
  static "*"(a: Rot2d, b: Scale2d): Affine2d;
  static "*"(a: Rot2d | M22d | M23d | M33d, b: unknown): unknown {
    if (a instanceof Rot2d) {
      const angle = a._data[0]!;
      if (b instanceof Rot2d) return a.mul(b);
      if (b instanceof V2d) return a.transform(b);
      if (b instanceof M22d) return M22d.fromArray(Rot2d._rotMul(angle, b._data, 2));
      if (b instanceof M23d) return M23d.fromArray(Rot2d._rotMul(angle, b._data, 3));
      if (b instanceof M33d) return M33d.fromArray(Rot2d._rotMul(angle, b._data, 3));
      if (b instanceof Shift2d) return new Euclidean2d(a, a.transform(b.v));
      if (b instanceof Scale2d) { const c = Math.cos(angle), s = Math.sin(angle), k = b.v; return new Affine2d(M22d.fromArray([c * k.x, -s * k.y, s * k.x, c * k.y]), new V2d(0, 0)); }
      throw new Error("Rot2d *: unsupported operand");
    }
    const angle = (b as Rot2d)._data[0]!;
    if (a instanceof M22d) return M22d.fromArray(Rot2d._mulRot(a._data, angle, 2));
    if (a instanceof M23d) return M23d.fromArray(Rot2d._mulRot(a._data, angle, 3));
    return M33d.fromArray(Rot2d._mulRot(a._data, angle, 3));
  }
  // </generated>
}
