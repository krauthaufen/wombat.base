// M44d — 4x4 float64 matrix.
//
// Backed by a `Float64Array` of length 16. Storage is ROW-MAJOR:
// element at row `r`, column `c` lives at `_data[r*4 + c]`.
// This matches Aardvark.Base.M44d.
//
// Multiplication convention: `M·v` with `v` as a column vector.
// Same conventions as V3d (see v3f.ts for the long-form rationale).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V3d } from "../vector/v3d.js";
import { V4d } from "../vector/v4d.js";
import { M33d } from "./m33d.js";
import { initMatrix, type MatrixLike } from "./support.js";
import { Hull3d } from "../geometry/hull3d.js";
import { Plane3d } from "../geometry/plane3d.js";
// <generated imports>
import * as S from "./support.js";
import type { Rot3d } from "../rotation/rot3d.js";
import type { Scale3d } from "../trafo/scale3d.js";
import type { Shift3d } from "../trafo/shift3d.js";
import { V2d } from "../vector/v2d.js";
import { V2i } from "../vector/v2i.js";
// </generated imports>

const F64_BYTES = 8;
const ROWS = 4;
const COLS = 4;
const COMPONENT_COUNT = ROWS * COLS;
const BYTES = COMPONENT_COUNT * F64_BYTES;

export class M44d {
  static readonly __aardworxMathBrand: "M44d" = "M44d";

  /** @internal */
  readonly _data: number[];

  constructor();
  /** The value on the diagonal, zero elsewhere. */
  constructor(value: number);
  /** All elements, row by row. */
  constructor(...elements: number[]);
  constructor(elements: ArrayLike<number>, start?: number);
  /** From a matrix of any shape and precision: copied where the shapes overlap, identity elsewhere. */
  constructor(m: MatrixLike);
  constructor(...args: unknown[]) {
    this._data = new Array<number>(COMPONENT_COUNT).fill(0);
    if (args.length > 0) initMatrix(this._data, ROWS, COLS, args);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): M44d {
    const m = Object.create(M44d.prototype) as { _data: number[] };
    m._data = Array.from(new Float64Array(buffer, byteOffset, COMPONENT_COUNT));
    return m as M44d;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;
  static readonly rows = ROWS;
  static readonly cols = COLS;

  // ---------- factories ----------

  static readonly zero: M44d = new M44d();
  static readonly identity: M44d = (() => {
    const m = new M44d();
    m._data[0] = 1; m._data[5] = 1; m._data[10] = 1; m._data[15] = 1;
    return m;
  })();

  /** Build from a flat row-major array. */
  static fromArray(flat: ArrayLike<number>): M44d {
    const m = new M44d();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = flat[i]!;
    return m;
  }

  static diagonal(v: V4d): M44d {
    const m = new M44d();
    m._data[0] = v._data[0]!;
    m._data[5] = v._data[1]!;
    m._data[10] = v._data[2]!;
    m._data[15] = v._data[3]!;
    return m;
  }

  static copy(other: M44d): M44d {
    const m = new M44d();
    for (let _i = 0; _i < other._data.length; _i++) m._data[_i] = other._data[_i]!;
    return m;
  }

  // ---------- geometric construction ----------

  static scaling(v: V3d): M44d;
  static scaling(sx: number, sy: number, sz: number): M44d;
  static scaling(a: V3d | number, b?: number, c?: number): M44d {
    const m = new M44d();
    if (typeof a === "number") {
      m._data[0] = a; m._data[5] = b!; m._data[10] = c!;
    } else {
      m._data[0] = a._data[0]!; m._data[5] = a._data[1]!; m._data[10] = a._data[2]!;
    }
    m._data[15] = 1;
    return m;
  }

  static scalingUniform(s: number): M44d {
    const m = new M44d();
    m._data[0] = s; m._data[5] = s; m._data[10] = s; m._data[15] = 1;
    return m;
  }

  static rotationX(rad: number): M44d {
    const c = Math.cos(rad), s = Math.sin(rad);
    const m = new M44d();
    m._data[0] = 1;
    m._data[5] = c;  m._data[6] = -s;
    m._data[9] = s;  m._data[10] = c;
    m._data[15] = 1;
    return m;
  }

  static rotationY(rad: number): M44d {
    const c = Math.cos(rad), s = Math.sin(rad);
    const m = new M44d();
    m._data[0] = c;  m._data[2] = s;
    m._data[5] = 1;
    m._data[8] = -s; m._data[10] = c;
    m._data[15] = 1;
    return m;
  }

  static rotationZ(rad: number): M44d {
    const c = Math.cos(rad), s = Math.sin(rad);
    const m = new M44d();
    m._data[0] = c;  m._data[1] = -s;
    m._data[4] = s;  m._data[5] = c;
    m._data[10] = 1;
    m._data[15] = 1;
    return m;
  }

  /**
   * Right-handed view matrix looking from `eye` toward `target` with
   * the given world-up vector. View looks down -Z in eye space.
   *
   * Row-major layout: rows are [right; upn; -forward; 0,0,0,1] with
   * translation in the last column.
   */
  static lookAt(eye: V3d, target: V3d, up: V3d): M44d {
    const fx = target._data[0]! - eye._data[0]!;
    const fy = target._data[1]! - eye._data[1]!;
    const fz = target._data[2]! - eye._data[2]!;
    let fl = Math.sqrt(fx * fx + fy * fy + fz * fz);
    if (fl === 0) fl = 1;
    const fnx = fx / fl, fny = fy / fl, fnz = fz / fl;

    const ux = up._data[0]!, uy = up._data[1]!, uz = up._data[2]!;
    let rx = fny * uz - fnz * uy;
    let ry = fnz * ux - fnx * uz;
    let rz = fnx * uy - fny * ux;
    let rl = Math.sqrt(rx * rx + ry * ry + rz * rz);
    if (rl === 0) rl = 1;
    rx /= rl; ry /= rl; rz /= rl;

    const uxn = ry * fnz - rz * fny;
    const uyn = rz * fnx - rx * fnz;
    const uzn = rx * fny - ry * fnx;

    const ex = eye._data[0]!, ey = eye._data[1]!, ez = eye._data[2]!;
    const m = new M44d();
    const d = m._data;
    // row 0: right
    d[0]  = rx;   d[1]  = ry;   d[2]  = rz;   d[3]  = -(rx * ex + ry * ey + rz * ez);
    // row 1: up
    d[4]  = uxn;  d[5]  = uyn;  d[6]  = uzn;  d[7]  = -(uxn * ex + uyn * ey + uzn * ez);
    // row 2: -forward
    d[8]  = -fnx; d[9]  = -fny; d[10] = -fnz; d[11] =  (fnx * ex + fny * ey + fnz * ez);
    // row 3: 0 0 0 1
    d[12] = 0;    d[13] = 0;    d[14] = 0;    d[15] = 1;
    return m;
  }

  /**
   * Right-handed perspective projection mapping eye-space depth
   * `[-near, -far]` to NDC z `[-1, 1]` (OpenGL convention).
   */
  static perspectiveProjection(
    fovY: number,
    aspect: number,
    near: number,
    far: number,
  ): M44d {
    const f = 1 / Math.tan(fovY / 2);
    const nf = 1 / (near - far);
    const m = new M44d();
    const d = m._data;
    // Row-major: M00 at 0, M11 at 5, M22 at 10, M23 at 11, M32 at 14, M33 at 15.
    d[0]  = f / aspect;          // M00
    d[5]  = f;                   // M11
    d[10] = (far + near) * nf;   // M22
    d[11] = 2 * far * near * nf; // M23
    d[14] = -1;                  // M32
    return m;
  }

  /**
   * Right-handed orthographic projection mapping the box
   * `[left, right] x [bottom, top] x [-near, -far]` to the NDC cube
   * `[-1, 1]^3` (OpenGL convention).
   */
  static orthographicProjection(
    left: number,
    right: number,
    bottom: number,
    top: number,
    near: number,
    far: number,
  ): M44d {
    const lr = 1 / (left - right);
    const bt = 1 / (bottom - top);
    const nf = 1 / (near - far);
    const m = new M44d();
    const d = m._data;
    // Row-major: row 0 = [-2*lr, 0, 0, (l+r)*lr]; row 1 = [0, -2*bt, 0, (t+b)*bt];
    // row 2 = [0, 0, 2*nf, (f+n)*nf]; row 3 = [0,0,0,1].
    d[0]  = -2 * lr;
    d[3]  = (left + right) * lr;
    d[5]  = -2 * bt;
    d[7]  = (top + bottom) * bt;
    d[10] = 2 * nf;
    d[11] = (far + near) * nf;
    d[15] = 1;
    return m;
  }

  // ---------- element accessors (row-major: index = r*4 + c) ----------

  get M00(): number { return this._data[0]!; }   set M00(v: number) { this._data[0] = v; }
  get M01(): number { return this._data[1]!; }   set M01(v: number) { this._data[1] = v; }
  get M02(): number { return this._data[2]!; }   set M02(v: number) { this._data[2] = v; }
  get M03(): number { return this._data[3]!; }   set M03(v: number) { this._data[3] = v; }
  get M10(): number { return this._data[4]!; }   set M10(v: number) { this._data[4] = v; }
  get M11(): number { return this._data[5]!; }   set M11(v: number) { this._data[5] = v; }
  get M12(): number { return this._data[6]!; }   set M12(v: number) { this._data[6] = v; }
  get M13(): number { return this._data[7]!; }   set M13(v: number) { this._data[7] = v; }
  get M20(): number { return this._data[8]!; }   set M20(v: number) { this._data[8] = v; }
  get M21(): number { return this._data[9]!; }   set M21(v: number) { this._data[9] = v; }
  get M22(): number { return this._data[10]!; }  set M22(v: number) { this._data[10] = v; }
  get M23(): number { return this._data[11]!; }  set M23(v: number) { this._data[11] = v; }
  get M30(): number { return this._data[12]!; }  set M30(v: number) { this._data[12] = v; }
  get M31(): number { return this._data[13]!; }  set M31(v: number) { this._data[13] = v; }
  get M32(): number { return this._data[14]!; }  set M32(v: number) { this._data[14] = v; }
  get M33(): number { return this._data[15]!; }  set M33(v: number) { this._data[15] = v; }

  // ---------- row / col access ----------

  row(r: number): V4d {
    const o = r * COLS;
    return new V4d(
      this._data[o + 0]!,
      this._data[o + 1]!,
      this._data[o + 2]!,
      this._data[o + 3]!,
    );
  }

  col(c: number): V4d {
    return new V4d(
      this._data[0 * COLS + c]!,
      this._data[1 * COLS + c]!,
      this._data[2 * COLS + c]!,
      this._data[3 * COLS + c]!,
    );
  }

  // ---------- additive group ----------

  add(other: M44d): M44d {
    const m = new M44d();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! + other._data[i]!;
    return m;
  }

  sub(other: M44d): M44d {
    const m = new M44d();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! - other._data[i]!;
    return m;
  }

  neg(): M44d {
    const m = new M44d();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = -this._data[i]!;
    return m;
  }

  // ---------- multiplication ----------

  /** Element-wise scalar multiply. */
  mul(scalar: number): M44d;
  /** Matrix-times-column-vector. */
  mul(v: V4d): V4d;
  /** Matrix-matrix multiply. */
  mul(other: M44d): M44d;
  mul(other: M44d | V4d | number): M44d | V4d {
    if (typeof other === "number") {
      const m = new M44d();
      for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! * other;
      return m;
    }
    if (other instanceof V4d) {
      const a = this._data;
      const x = other._data[0]!, y = other._data[1]!, z = other._data[2]!, w = other._data[3]!;
      return new V4d(
        a[0]!  * x + a[1]!  * y + a[2]!  * z + a[3]!  * w,
        a[4]!  * x + a[5]!  * y + a[6]!  * z + a[7]!  * w,
        a[8]!  * x + a[9]!  * y + a[10]! * z + a[11]! * w,
        a[12]! * x + a[13]! * y + a[14]! * z + a[15]! * w,
      );
    }
    // M * M
    const a = this._data, b = other._data;
    const m = new M44d();
    const r = m._data;
    for (let row = 0; row < 4; row++) {
      const a0 = a[row * 4 + 0]!, a1 = a[row * 4 + 1]!, a2 = a[row * 4 + 2]!, a3 = a[row * 4 + 3]!;
      r[row * 4 + 0] = a0 * b[0]! + a1 * b[4]! + a2 * b[8]!  + a3 * b[12]!;
      r[row * 4 + 1] = a0 * b[1]! + a1 * b[5]! + a2 * b[9]!  + a3 * b[13]!;
      r[row * 4 + 2] = a0 * b[2]! + a1 * b[6]! + a2 * b[10]! + a3 * b[14]!;
      r[row * 4 + 3] = a0 * b[3]! + a1 * b[7]! + a2 * b[11]! + a3 * b[15]!;
    }
    return m;
  }

  /** Transforms a 3D point: implicit w=1, divides by output w. */
  transformPos(v: V3d): V3d {
    const a = this._data;
    const x = v._data[0]!, y = v._data[1]!, z = v._data[2]!;
    const ox = a[0]!  * x + a[1]!  * y + a[2]!  * z + a[3]!;
    const oy = a[4]!  * x + a[5]!  * y + a[6]!  * z + a[7]!;
    const oz = a[8]!  * x + a[9]!  * y + a[10]! * z + a[11]!;
    const ow = a[12]! * x + a[13]! * y + a[14]! * z + a[15]!;
    const inv = ow !== 0 ? 1 / ow : 1;
    return new V3d(ox * inv, oy * inv, oz * inv);
  }

  /** Transforms a 3D direction: implicit w=0, ignores translation. */
  transformDir(v: V3d): V3d {
    const a = this._data;
    const x = v._data[0]!, y = v._data[1]!, z = v._data[2]!;
    return new V3d(
      a[0]! * x + a[1]! * y + a[2]!  * z,
      a[4]! * x + a[5]! * y + a[6]!  * z,
      a[8]! * x + a[9]! * y + a[10]! * z,
    );
  }

  // ---------- transpose / determinant / inverse ----------

  transpose(): M44d {
    const m = new M44d();
    const a = this._data, r = m._data;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        r[col * 4 + row] = a[row * 4 + col]!;
      }
    }
    return m;
  }

  determinant(): number {
    const a = this._data;
    const m00 = a[0]!,  m01 = a[1]!,  m02 = a[2]!,  m03 = a[3]!;
    const m10 = a[4]!,  m11 = a[5]!,  m12 = a[6]!,  m13 = a[7]!;
    const m20 = a[8]!,  m21 = a[9]!,  m22 = a[10]!, m23 = a[11]!;
    const m30 = a[12]!, m31 = a[13]!, m32 = a[14]!, m33 = a[15]!;

    const s0 = m00 * m11 - m10 * m01;
    const s1 = m00 * m21 - m20 * m01;
    const s2 = m00 * m31 - m30 * m01;
    const s3 = m10 * m21 - m20 * m11;
    const s4 = m10 * m31 - m30 * m11;
    const s5 = m20 * m31 - m30 * m21;
    const c5 = m22 * m33 - m32 * m23;
    const c4 = m12 * m33 - m32 * m13;
    const c3 = m12 * m23 - m22 * m13;
    const c2 = m02 * m33 - m32 * m03;
    const c1 = m02 * m23 - m22 * m03;
    const c0 = m02 * m13 - m12 * m03;

    return s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0;
  }

  inverse(): M44d {
    const a = this._data;
    const m00 = a[0]!,  m01 = a[1]!,  m02 = a[2]!,  m03 = a[3]!;
    const m10 = a[4]!,  m11 = a[5]!,  m12 = a[6]!,  m13 = a[7]!;
    const m20 = a[8]!,  m21 = a[9]!,  m22 = a[10]!, m23 = a[11]!;
    const m30 = a[12]!, m31 = a[13]!, m32 = a[14]!, m33 = a[15]!;

    const s0 = m00 * m11 - m10 * m01;
    const s1 = m00 * m21 - m20 * m01;
    const s2 = m00 * m31 - m30 * m01;
    const s3 = m10 * m21 - m20 * m11;
    const s4 = m10 * m31 - m30 * m11;
    const s5 = m20 * m31 - m30 * m21;
    const c5 = m22 * m33 - m32 * m23;
    const c4 = m12 * m33 - m32 * m13;
    const c3 = m12 * m23 - m22 * m13;
    const c2 = m02 * m33 - m32 * m03;
    const c1 = m02 * m23 - m22 * m03;
    const c0 = m02 * m13 - m12 * m03;

    const det = s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0;
    if (det === 0) throw new Error("[M44d] inverse: singular matrix");
    const inv = 1 / det;

    const r = new M44d();
    const d = r._data;
    // d[r*4 + c] = inverse[r][c]
    d[0]  = ( m11 * c5 - m21 * c4 + m31 * c3) * inv;
    d[1]  = (-m01 * c5 + m21 * c2 - m31 * c1) * inv;
    d[2]  = ( m01 * c4 - m11 * c2 + m31 * c0) * inv;
    d[3]  = (-m01 * c3 + m11 * c1 - m21 * c0) * inv;

    d[4]  = (-m10 * c5 + m20 * c4 - m30 * c3) * inv;
    d[5]  = ( m00 * c5 - m20 * c2 + m30 * c1) * inv;
    d[6]  = (-m00 * c4 + m10 * c2 - m30 * c0) * inv;
    d[7]  = ( m00 * c3 - m10 * c1 + m20 * c0) * inv;

    d[8]  = ( m13 * s5 - m23 * s4 + m33 * s3) * inv;
    d[9]  = (-m03 * s5 + m23 * s2 - m33 * s1) * inv;
    d[10] = ( m03 * s4 - m13 * s2 + m33 * s0) * inv;
    d[11] = (-m03 * s3 + m13 * s1 - m23 * s0) * inv;

    d[12] = (-m12 * s5 + m22 * s4 - m32 * s3) * inv;
    d[13] = ( m02 * s5 - m22 * s2 + m32 * s1) * inv;
    d[14] = (-m02 * s4 + m12 * s2 - m32 * s0) * inv;
    d[15] = ( m02 * s3 - m12 * s1 + m22 * s0) * inv;

    return r;
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof M44d)) return false;
    for (let i = 0; i < COMPONENT_COUNT; i++) {
      if (this._data[i] !== other._data[i]) return false;
    }
    return true;
  }

  approxEqual(other: M44d, eps: number): boolean {
    for (let i = 0; i < COMPONENT_COUNT; i++) {
      if (Math.abs(this._data[i]! - other._data[i]!) > eps) return false;
    }
    return true;
  }

  getHashCode(): number {
    let h = hashNumber(this._data[0]!);
    for (let i = 1; i < COMPONENT_COUNT; i++) h = combineHash(h, hashNumber(this._data[i]!));
    return h;
  }

  toString(): string {
    return `M44d(${Array.from(this._data).join(", ")})`;
  }

  /** Yields elements in flat row-major order. */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < COMPONENT_COUNT; i++) yield this._data[i]!;
  }

  /** Returns a flat row-major array. */
  toArray(): number[] {
    return Array.from(this._data);
  }
  /** Write the backing components (flat) into `dst` starting at
   *  `offset`, without allocating. A typed-array `dst` — e.g. a
   *  packed-uniform `Float32Array` view — narrows the values on store. */
  copyTo(dst: Float32Array | Float64Array | number[], offset = 0): void {
    const d = this._data;
    if (Array.isArray(dst)) {
      for (let i = 0; i < d.length; i++) dst[offset + i] = d[i]!;
    } else {
      dst.set(d, offset);
    }
  }

  // ---------- in-place / static-target variants ----------

  static addInto(a: M44d, b: M44d, target: M44d): M44d {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! + b._data[i]!;
    return target;
  }

  static subInto(a: M44d, b: M44d, target: M44d): M44d {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! - b._data[i]!;
    return target;
  }

  static mulInto(a: M44d, b: M44d, target: M44d): M44d;
  static mulInto(a: M44d, b: V4d, target: V4d): V4d;
  static mulInto(a: M44d, b: number, target: M44d): M44d;
  static mulInto(a: M44d, b: M44d | V4d | number, target: M44d | V4d): M44d | V4d {
    if (typeof b === "number") {
      const t = target as M44d;
      for (let i = 0; i < COMPONENT_COUNT; i++) t._data[i] = a._data[i]! * b;
      return t;
    }
    if (b instanceof V4d) {
      const t = target as V4d;
      const ad = a._data;
      const x = b._data[0]!, y = b._data[1]!, z = b._data[2]!, w = b._data[3]!;
      const r0 = ad[0]!  * x + ad[1]!  * y + ad[2]!  * z + ad[3]!  * w;
      const r1 = ad[4]!  * x + ad[5]!  * y + ad[6]!  * z + ad[7]!  * w;
      const r2 = ad[8]!  * x + ad[9]!  * y + ad[10]! * z + ad[11]! * w;
      const r3 = ad[12]! * x + ad[13]! * y + ad[14]! * z + ad[15]! * w;
      t._data[0] = r0; t._data[1] = r1; t._data[2] = r2; t._data[3] = r3;
      return t;
    }
    const t = target as M44d;
    const ad = a._data, bd = b._data;
    const tmp = new Array<number>(COMPONENT_COUNT).fill(0);
    for (let row = 0; row < 4; row++) {
      const a0 = ad[row * 4 + 0]!, a1 = ad[row * 4 + 1]!, a2 = ad[row * 4 + 2]!, a3 = ad[row * 4 + 3]!;
      tmp[row * 4 + 0] = a0 * bd[0]! + a1 * bd[4]! + a2 * bd[8]!  + a3 * bd[12]!;
      tmp[row * 4 + 1] = a0 * bd[1]! + a1 * bd[5]! + a2 * bd[9]!  + a3 * bd[13]!;
      tmp[row * 4 + 2] = a0 * bd[2]! + a1 * bd[6]! + a2 * bd[10]! + a3 * bd[14]!;
      tmp[row * 4 + 3] = a0 * bd[3]! + a1 * bd[7]! + a2 * bd[11]! + a3 * bd[15]!;
    }
    for (let _i = 0; _i < tmp.length; _i++) t._data[_i] = tmp[_i]!;
    return t;
  }

  static copyInto(from: M44d, target: M44d): M44d {
    for (let _i = 0; _i < from._data.length; _i++) target._data[_i] = from._data[_i]!;
    return target;
  }

  static transformPosInto(m: M44d, v: V3d, target: V3d): V3d {
    const a = m._data;
    const x = v._data[0]!, y = v._data[1]!, z = v._data[2]!;
    const ox = a[0]!  * x + a[1]!  * y + a[2]!  * z + a[3]!;
    const oy = a[4]!  * x + a[5]!  * y + a[6]!  * z + a[7]!;
    const oz = a[8]!  * x + a[9]!  * y + a[10]! * z + a[11]!;
    const ow = a[12]! * x + a[13]! * y + a[14]! * z + a[15]!;
    const inv = ow !== 0 ? 1 / ow : 1;
    target._data[0] = ox * inv;
    target._data[1] = oy * inv;
    target._data[2] = oz * inv;
    return target;
  }

  static transformDirInto(m: M44d, v: V3d, target: V3d): V3d {
    const a = m._data;
    const x = v._data[0]!, y = v._data[1]!, z = v._data[2]!;
    target._data[0] = a[0]! * x + a[1]! * y + a[2]!  * z;
    target._data[1] = a[4]! * x + a[5]! * y + a[6]!  * z;
    target._data[2] = a[8]! * x + a[9]! * y + a[10]! * z;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: M44d): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
    this._data[4]! += o._data[4]!;
    this._data[5]! += o._data[5]!;
    this._data[6]! += o._data[6]!;
    this._data[7]! += o._data[7]!;
    this._data[8]! += o._data[8]!;
    this._data[9]! += o._data[9]!;
    this._data[10]! += o._data[10]!;
    this._data[11]! += o._data[11]!;
    this._data[12]! += o._data[12]!;
    this._data[13]! += o._data[13]!;
    this._data[14]! += o._data[14]!;
    this._data[15]! += o._data[15]!;
  }
  "-="(o: M44d): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
    this._data[3]! -= o._data[3]!;
    this._data[4]! -= o._data[4]!;
    this._data[5]! -= o._data[5]!;
    this._data[6]! -= o._data[6]!;
    this._data[7]! -= o._data[7]!;
    this._data[8]! -= o._data[8]!;
    this._data[9]! -= o._data[9]!;
    this._data[10]! -= o._data[10]!;
    this._data[11]! -= o._data[11]!;
    this._data[12]! -= o._data[12]!;
    this._data[13]! -= o._data[13]!;
    this._data[14]! -= o._data[14]!;
    this._data[15]! -= o._data[15]!;
  }
  "*="(o: number): void {
    this._data[0]! *= o;
    this._data[1]! *= o;
    this._data[2]! *= o;
    this._data[3]! *= o;
    this._data[4]! *= o;
    this._data[5]! *= o;
    this._data[6]! *= o;
    this._data[7]! *= o;
    this._data[8]! *= o;
    this._data[9]! *= o;
    this._data[10]! *= o;
    this._data[11]! *= o;
    this._data[12]! *= o;
    this._data[13]! *= o;
    this._data[14]! *= o;
    this._data[15]! *= o;
  }
  /**
   * The hull of what this view-projection matrix shows: the six planes (left, right, bottom, top, near, far) of the
   * unit cube in normalized device coordinates, brought back through the matrix; their normals point outwards.
   */
  getVisualHull(): Hull3d {
    const d = this._data;
    // -(r3 + sign * r) as a plane: normal (x, y, z), distance -w.
    const plane = (r: number, sign: number) => new Plane3d(new V4d(-(d[12]! + sign * d[r]!), -(d[13]! + sign * d[r + 1]!), -(d[14]! + sign * d[r + 2]!), -(d[15]! + sign * d[r + 3]!))).normalized;
    return new Hull3d([plane(0, 1), plane(0, -1), plane(4, 1), plane(4, -1), plane(8, 1), plane(8, -1)]);
  }
  // <generated by tools/mirror/gen-matrices.mjs: do not edit>
  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get elements(): number[] { return Array.from(this._data); }
  get rows(): V4d[] { return [this.row(0), this.row(1), this.row(2), this.row(3)]; }
  get columns(): V4d[] { return [this.col(0), this.col(1), this.col(2), this.col(3)]; }
  get r0(): V4d { return this.row(0); }   set r0(v: V4d) { this._data[0] = v._data[0]!; this._data[1] = v._data[1]!; this._data[2] = v._data[2]!; this._data[3] = v._data[3]!; }
  get r1(): V4d { return this.row(1); }   set r1(v: V4d) { this._data[4] = v._data[0]!; this._data[5] = v._data[1]!; this._data[6] = v._data[2]!; this._data[7] = v._data[3]!; }
  get r2(): V4d { return this.row(2); }   set r2(v: V4d) { this._data[8] = v._data[0]!; this._data[9] = v._data[1]!; this._data[10] = v._data[2]!; this._data[11] = v._data[3]!; }
  get r3(): V4d { return this.row(3); }   set r3(v: V4d) { this._data[12] = v._data[0]!; this._data[13] = v._data[1]!; this._data[14] = v._data[2]!; this._data[15] = v._data[3]!; }
  get c0(): V4d { return this.col(0); }   set c0(v: V4d) { this._data[0] = v._data[0]!; this._data[4] = v._data[1]!; this._data[8] = v._data[2]!; this._data[12] = v._data[3]!; }
  get c1(): V4d { return this.col(1); }   set c1(v: V4d) { this._data[1] = v._data[0]!; this._data[5] = v._data[1]!; this._data[9] = v._data[2]!; this._data[13] = v._data[3]!; }
  get c2(): V4d { return this.col(2); }   set c2(v: V4d) { this._data[2] = v._data[0]!; this._data[6] = v._data[1]!; this._data[10] = v._data[2]!; this._data[14] = v._data[3]!; }
  get c3(): V4d { return this.col(3); }   set c3(v: V4d) { this._data[3] = v._data[0]!; this._data[7] = v._data[1]!; this._data[11] = v._data[2]!; this._data[15] = v._data[3]!; }
  get diagonal(): V4d { const d = this._data; return new V4d(d[0]!, d[5]!, d[10]!, d[15]!); }
  get antiDiagonal(): V4d { const d = this._data; return new V4d(d[3]!, d[6]!, d[9]!, d[12]!); }
  get minElement(): number { let e = Infinity; for (let i = 0; i < 16; i++) e = Math.min(e, this._data[i]!); return e; }
  get maxElement(): number { let e = -Infinity; for (let i = 0; i < 16; i++) e = Math.max(e, this._data[i]!); return e; }
  get anyFinite(): boolean { return S.test(this._data, false, Number.isFinite); }
  get allFinite(): boolean { return S.test(this._data, true, Number.isFinite); }
  get anyNaN(): boolean { return S.test(this._data, false, Number.isNaN); }
  get allNaN(): boolean { return S.test(this._data, true, Number.isNaN); }
  get anyInfinity(): boolean { return S.test(this._data, false, (x) => x === Infinity || x === -Infinity); }
  get allInfinity(): boolean { return S.test(this._data, true, (x) => x === Infinity || x === -Infinity); }
  get anyPositiveInfinity(): boolean { return S.test(this._data, false, (x) => x === Infinity); }
  get allPositiveInfinity(): boolean { return S.test(this._data, true, (x) => x === Infinity); }
  get anyNegativeInfinity(): boolean { return S.test(this._data, false, (x) => x === -Infinity); }
  get allNegativeInfinity(): boolean { return S.test(this._data, true, (x) => x === -Infinity); }
  /** Whether any element is smaller in magnitude than epsilon (by default four machine epsilons). */
  anyTiny(epsilon: number = S.TINY_D): boolean { return S.test(this._data, false, (x) => Math.abs(x) < epsilon); }
  /** Whether every element is smaller in magnitude than epsilon (by default four machine epsilons). */
  allTiny(epsilon: number = S.TINY_D): boolean { return S.test(this._data, true, (x) => Math.abs(x) < epsilon); }
  isTiny(epsilon: number = S.TINY_D): boolean { return this.allTiny(epsilon); }
  get isNaN(): boolean { return this.anyNaN; }
  get isInfinity(): boolean { return this.anyInfinity; }
  get isPositiveInfinity(): boolean { return this.anyPositiveInfinity; }
  get isNegativeInfinity(): boolean { return this.anyNegativeInfinity; }
  get isFinite(): boolean { return !(this.isInfinity || this.isNaN); }
  /** (rows, columns). */
  static get dimensions(): V2i { return new V2i(4, 4); }
  get norm1(): number { return S.normP(this._data, undefined, 1); }
  get norm2(): number { return S.normP(this._data, undefined, 2); }
  get normMax(): number { return S.absExtreme(this._data, undefined, true); }
  get normMin(): number { return S.absExtreme(this._data, undefined, false); }
  /** The adjoint: the transposed matrix of cofactors. */
  get adjoint(): M44d { const m = new M44d(); S.adjoint(m._data, this._data, 4); return m; }
  get trace(): number { const d = this._data; return d[0]! + d[5]! + d[10]! + d[15]!; }
  get invertible(): boolean { return this.determinant() !== 0; }
  get singular(): boolean { return this.determinant() === 0; }
  get transposed(): M44d { return this.transpose(); }
  /** (rows, columns). */
  get dim(): V2i { return new V2i(4, 4); }
  get m00(): number { return this._data[0]!; }   set m00(v: number) { this._data[0] = v; }
  get m01(): number { return this._data[1]!; }   set m01(v: number) { this._data[1] = v; }
  get m02(): number { return this._data[2]!; }   set m02(v: number) { this._data[2] = v; }
  get m03(): number { return this._data[3]!; }   set m03(v: number) { this._data[3] = v; }
  get m10(): number { return this._data[4]!; }   set m10(v: number) { this._data[4] = v; }
  get m11(): number { return this._data[5]!; }   set m11(v: number) { this._data[5] = v; }
  get m12(): number { return this._data[6]!; }   set m12(v: number) { this._data[6] = v; }
  get m13(): number { return this._data[7]!; }   set m13(v: number) { this._data[7] = v; }
  get m20(): number { return this._data[8]!; }   set m20(v: number) { this._data[8] = v; }
  get m21(): number { return this._data[9]!; }   set m21(v: number) { this._data[9] = v; }
  get m22(): number { return this._data[10]!; }   set m22(v: number) { this._data[10] = v; }
  get m23(): number { return this._data[11]!; }   set m23(v: number) { this._data[11] = v; }
  get m30(): number { return this._data[12]!; }   set m30(v: number) { this._data[12] = v; }
  get m31(): number { return this._data[13]!; }   set m31(v: number) { this._data[13] = v; }
  get m32(): number { return this._data[14]!; }   set m32(v: number) { this._data[14] = v; }
  get m33(): number { return this._data[15]!; }   set m33(v: number) { this._data[15] = v; }
  static readonly rowCount = 4;
  static readonly columnCount = 4;
  static readonly elementCount = 16;
  /** A right-handed perspective projection: from (fov angle, aspect, near, far), (near-plane size, near, far) or (left, right, top, bottom, near, far). */
  static perspectiveProjectionTransformRH(a: number, r: number, n: number, f: number): M44d;
  static perspectiveProjectionTransformRH(size: V2d, n: number, f: number): M44d;
  static perspectiveProjectionTransformRH(l: number, r: number, t: number, b: number, n: number, f: number): M44d;
  static perspectiveProjectionTransformRH(a: number | V2d, b: number, c: number, d?: number, e?: number, g?: number): M44d {
    if (typeof a !== "number") { const n = b, f = c; return new M44d(2 * n / a._data[0]!, 0, 0, 0, 0, 2 * n / a._data[1]!, 0, 0, 0, 0, f / (n - f), n * f / (n - f), 0, 0, -1, 0); }
    if (e === undefined) { const n = c, f = d!, F = 1 / Math.tan(a / 2); return new M44d(F / b, 0, 0, 0, 0, F, 0, 0, 0, 0, f / (n - f), f * n / (n - f), 0, 0, -1, 0); }
    const l = a, r = b, t = c, bo = d!, n = e, f = g!;
    return new M44d(2 * n / (r - l), 0, (l + r) / (r - l), 0, 0, 2 * n / (t - bo), (t + bo) / (t - bo), 0, 0, 0, f / (n - f), n * f / (n - f), 0, 0, -1, 0);
  }
  static fromBasis(xAxis: V3d, yAxis: V3d, zAxis: V3d, origin: V3d): M44d {
    return new M44d(xAxis._data[0]!, yAxis._data[0]!, zAxis._data[0]!, origin._data[0]!, xAxis._data[1]!, yAxis._data[1]!, zAxis._data[1]!, origin._data[1]!, xAxis._data[2]!, yAxis._data[2]!, zAxis._data[2]!, origin._data[2]!, 0, 0, 0, 1);
  }
  /** The view transformation of a camera at location with the given (orthonormal) axes as rows. */
  static viewTrafo(location: V3d, right: V3d, up: V3d, normal: V3d): M44d {
    const p = location._data, dot = (v: V3d) => p[0]! * v._data[0]! + p[1]! * v._data[1]! + p[2]! * v._data[2]!;
    return new M44d(right._data[0]!, right._data[1]!, right._data[2]!, -dot(right), up._data[0]!, up._data[1]!, up._data[2]!, -dot(up), normal._data[0]!, normal._data[1]!, normal._data[2]!, -dot(normal), 0, 0, 0, 1);
  }
  static invViewTrafo(location: V3d, right: V3d, up: V3d, normal: V3d): M44d {
    return new M44d(right._data[0]!, up._data[0]!, normal._data[0]!, location._data[0]!, right._data[1]!, up._data[1]!, normal._data[1]!, location._data[1]!, right._data[2]!, up._data[2]!, normal._data[2]!, location._data[2]!, 0, 0, 0, 1);
  }
  /** A copy with every element replaced by f(element, row, column). */
  copy(f: (value: number, row: number, column: number) => number): M44d { const m = new M44d(); for (let i = 0; i < 16; i++) m._data[i] = f(this._data[i]!, (i / 4) | 0, i % 4); return m; }
  /** A copy of the upper left sub matrix. */
  upperLeftM33(): M33d { return new M33d(this); }
  static fromCols(cols: ReadonlyArray<V4d>): M44d;
  static fromCols(c0: V4d, c1: V4d, c2: V4d, c3: V4d): M44d;
  static fromCols(...args: V4d[] | [ReadonlyArray<V4d>]): M44d {
    const cols = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V4d>;
    const m = new M44d();
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) m._data[r * 4 + c] = cols[c]!._data[r]!;
    return m;
  }
  static fromRows(rows: ReadonlyArray<V4d>): M44d;
  static fromRows(r0: V4d, r1: V4d, r2: V4d, r3: V4d): M44d;
  static fromRows(...args: V4d[] | [ReadonlyArray<V4d>]): M44d {
    const rows = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V4d>;
    const m = new M44d();
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) m._data[r * 4 + c] = rows[r]!._data[c]!;
    return m;
  }
  /** The diagonal from one value, from 4 values or from a vector; zero elsewhere. */
  static fromDiagonal(value: number): M44d;
  static fromDiagonal(m0: number, m1: number, m2: number, m3: number): M44d;
  static fromDiagonal(v: V4d): M44d;
  static fromDiagonal(...args: number[] | [V4d]): M44d { const v = S.values(args, 4); const m = new M44d(); for (let i = 0; i < 4; i++) m._data[i * 5] = v[i]!; return m; }
  /** The anti-diagonal (top right to bottom left) from one value, from 4 values or from a vector. */
  static fromAntiDiagonal(value: number): M44d;
  static fromAntiDiagonal(m0: number, m1: number, m2: number, m3: number): M44d;
  static fromAntiDiagonal(v: V4d): M44d;
  static fromAntiDiagonal(...args: number[] | [V4d]): M44d { const v = S.values(args, 4); const m = new M44d(); for (let i = 0; i < 4; i++) m._data[i * 4 + 3 - i] = v[i]!; return m; }
  /** A scaling matrix from factors, a vector or a Scale; with one factor less than columns (or a single one) the last diagonal element is 1. */
  static scale(...args: number[] | [V4d | V3d | Scale3d]): M44d { const v = S.values(args, 4); const m = new M44d(); for (let i = 0; i < 4; i++) m._data[i * 5] = args.length === 1 && typeof args[0] === "number" ? (i === 3 ? 1 : args[0]) : i < v.length ? v[i]! : 1; return m; }
  /** The identity with the translation in the last column: from 3 numbers, a vector or a Shift. */
  static translation(v: V3d | Shift3d): M44d;
  static translation(t0: number, t1: number, t2: number): M44d;
  static translation(...args: number[] | [V3d | Shift3d]): M44d { const t = S.values(args, 3); const m = new M44d(); S.setIdentity(m._data, 4, 4); for (let i = 0; i < 3; i++) m._data[i * 4 + 3] = t[i]!; return m; }
  /** A rotation matrix: from a Rot, or about a normalized axis by an angle in radians. */
  static rotation(r: Rot3d): M44d;
  static rotation(normalizedAxis: V3d, angleInRadians: number): M44d;
  static rotation(a: Rot3d | V3d, angle?: number): M44d {
    const m = new M44d(); S.setIdentity(m._data, 4, 4);
    const q = S.comps(a);
    if (angle !== undefined) { const [w, x, y, z] = S.axisAngleQuat(q, angle); S.setRotation(m._data, 4, w, x, y, z); return m; }
    S.setRotation(m._data, 4, q[0]!, q[1]!, q[2]!, q[3]!);
    return m;
  }
  static rotationInDegrees(a: V3d, angle: number): M44d {
    return M44d.rotation(a, angle * (Math.PI / 180));
  }
  /** From roll (X), pitch (Y) and yaw (Z) in radians, or a vector of them; the rotation order is Z, Y, X. */
  static rotationEuler(rollInRadians: number, pitchInRadians: number, yawInRadians: number): M44d;
  static rotationEuler(rollPitchYawInRadians: V3d): M44d;
  static rotationEuler(a: number | V3d, pitch?: number, yaw?: number): M44d {
    const [w, x, y, z] = typeof a === "number" ? S.eulerQuat(a, pitch!, yaw!) : S.eulerQuat(a._data[0]!, a._data[1]!, a._data[2]!);
    const m = new M44d(); S.setIdentity(m._data, 4, 4); S.setRotation(m._data, 4, w, x, y, z); return m;
  }
  /** From roll (X), pitch (Y) and yaw (Z) in degrees, or a vector of them; the rotation order is Z, Y, X. */
  static rotationEulerInDegrees(rollInDegrees: number, pitchInDegrees: number, yawInDegrees: number): M44d;
  static rotationEulerInDegrees(rollPitchYawInDegrees: V3d): M44d;
  static rotationEulerInDegrees(a: number | V3d, pitch?: number, yaw?: number): M44d {
    const [w, x, y, z] = typeof a === "number" ? S.eulerQuat(a * (Math.PI / 180), pitch! * (Math.PI / 180), yaw! * (Math.PI / 180)) : S.eulerQuat(a._data[0]! * (Math.PI / 180), a._data[1]! * (Math.PI / 180), a._data[2]! * (Math.PI / 180));
    const m = new M44d(); S.setIdentity(m._data, 4, 4); S.setRotation(m._data, 4, w, x, y, z); return m;
  }
  /** The rotation that turns one normalized vector into another. */
  static rotateInto(from: V3d, into: V3d): M44d { const [w, x, y, z] = S.rotateIntoQuat(from._data, into._data, S.TINY_D); const m = new M44d(); S.setIdentity(m._data, 4, 4); S.setRotation(m._data, 4, w, x, y, z); return m; }
  static rotationXInDegrees(angleDegrees: number): M44d { return M44d.rotationX(angleDegrees * (Math.PI / 180)); }
  static rotationYInDegrees(angleDegrees: number): M44d { return M44d.rotationY(angleDegrees * (Math.PI / 180)); }
  static rotationZInDegrees(angleDegrees: number): M44d { return M44d.rotationZ(angleDegrees * (Math.PI / 180)); }
  static shearXY(factorX: number, factorY: number): M44d { const m = new M44d(); S.setIdentity(m._data, 4, 4); m._data[2] = factorX; m._data[6] = factorY; return m; }
  static shearXZ(factorX: number, factorZ: number): M44d { const m = new M44d(); S.setIdentity(m._data, 4, 4); m._data[1] = factorX; m._data[9] = factorZ; return m; }
  static shearYZ(factorY: number, factorZ: number): M44d { const m = new M44d(); S.setIdentity(m._data, 4, 4); m._data[4] = factorY; m._data[8] = factorZ; return m; }
  static divideByInt(m: M44d, x: number): M44d { return S.elementwise(new M44d(), m, x, (a, b) => a / b); }
  static neg(a: M44d): M44d { return a.neg(); }
  static "+"(a: M44d, b: M44d): M44d;
  static "+"(a: M44d, b: number): M44d;
  static "+"(a: number, b: M44d): M44d;
  static "+"(a: M44d | number, b: M44d | number): M44d {
    if (a instanceof M44d && b instanceof M44d) return a.add(b);
    return S.elementwise(new M44d(), a, b, (x, y) => x + y);
  }
  static "-"(a: M44d, b: M44d): M44d;
  static "-"(a: M44d, b: number): M44d;
  static "-"(a: number, b: M44d): M44d;
  static "-"(a: M44d): M44d;
  static "-"(a: M44d | number, b?: M44d | number): M44d {
    if (b === undefined) return (a as M44d).neg();
    if (a instanceof M44d && b instanceof M44d) return a.sub(b);
    return S.elementwise(new M44d(), a, b, (x, y) => x - y);
  }
  static "%"(a: M44d, b: M44d): M44d;
  static "%"(a: M44d, b: number): M44d;
  static "%"(a: number, b: M44d): M44d;
  static "%"(a: M44d | number, b: M44d | number): M44d {
    return S.elementwise(new M44d(), a, b, (x, y) => x % y);
  }
  static "/"(a: M44d, b: M44d): M44d;
  static "/"(a: M44d, b: number): M44d;
  static "/"(a: number, b: M44d): M44d;
  static "/"(a: M44d | number, b: M44d | number): M44d {
    return S.elementwise(new M44d(), a, b, (x, y) => x / y);
  }
  static "*"(a: M44d, b: V4d): V4d;
  static "*"(a: M44d, b: M44d): M44d;
  static "*"(a: M44d, b: number): M44d;
  static "*"(a: number, b: M44d): M44d;
  static "*"(a: V4d, b: M44d): V4d;
  static "*"(a: M44d | number | V4d, b: M44d | V4d | number): M44d | V4d {
    if (typeof a === "number") return (b as M44d).mul(a);
    if (a instanceof M44d) {
      return (a as { mul(o: M44d | V4d | number): M44d | V4d }).mul(b as M44d | V4d | number);
    }
    const o = S.xform((b as M44d)._data, 4, a._data, 4, 4, true, false);
    return new V4d(o[0]!, o[1]!, o[2]!, o[3]!);
  }
  /** Whether all elements are equal; with a number, whether all elements equal it. */
  static "=="(a: M44d, b: M44d): boolean;
  static "=="(a: M44d, b: number): boolean;
  static "=="(a: number, b: M44d): boolean;
  static "=="(a: M44d | number, b: M44d | number): boolean { return typeof a === "number" ? S.compare((b as M44d)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y); }
  static "!="(a: M44d, b: M44d): boolean;
  static "!="(a: M44d, b: number): boolean;
  static "!="(a: number, b: M44d): boolean;
  static "!="(a: M44d | number, b: M44d | number): boolean { return !(typeof a === "number" ? S.compare((b as M44d)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y)); }
  /** Inverts in place by LU factorization; false, and nothing changed, when singular. */
  luInvert(): boolean { const x = S.luInverse(this._data, 4); if (x === undefined) return false; for (let i = 0; i < 16; i++) this._data[i] = x[i]!; return true; }
  /** The inverse by LU factorization (computed in double precision); the zero matrix when singular. */
  luInverse(): M44d { const x = S.luInverse(this._data, 4); const m = new M44d(); if (x !== undefined) for (let i = 0; i < 16; i++) m._data[i] = x[i]!; return m; }
  /** The element in row x, column y (as IMatrix.GetValue); also with a vector (x, y). */
  getValueAt(x: number | { x: number | bigint; y: number | bigint }, y?: number): number { return typeof x === "number" ? this._data[x * 4 + y!]! : this._data[Number(x.x) * 4 + Number(x.y)]!; }
  /** Sets the element in row x, column y (as IMatrix.SetValue); also with a vector (x, y). */
  setValue(value: number, x: number | { x: number; y: number }, y?: number): void { if (typeof x === "number") this._data[x * 4 + y!] = value; else this._data[x.x * 4 + x.y] = value; }
  /** Whether no element differs by more than epsilon (by default four machine epsilons). */
  approximateEquals(b: M44d, epsilon: number = S.TINY_D): boolean { return S.absExtreme(this._data, b._data, true) <= epsilon; }
  transformedPosArray(points: Iterable<V3d>): V3d[] { return Array.from(points, (p) => { const o = S.xform(this._data, 4, p._data, 3, 3, false, true); return new V3d(o[0]!, o[1]!, o[2]!); }); }
  transformedDirArray(directions: ReadonlyArray<V3d>): V3d[] { return directions.map((v) => { const o = S.xform(this._data, 4, v._data, 3, 3, false, false); return new V3d(o[0]!, o[1]!, o[2]!); }); }
  /** The average length of the basis vectors. */
  getScale(): number { return (S.colLength(this._data, 4, 0, 4) + S.colLength(this._data, 4, 1, 4) + S.colLength(this._data, 4, 2, 4) + S.colLength(this._data, 4, 3, 4)) / 4; }
  /** The lengths of the basis vectors. */
  getScaleVector(): V4d { return new V4d(S.colLength(this._data, 4, 0, 4), S.colLength(this._data, 4, 1, 4), S.colLength(this._data, 4, 2, 4), S.colLength(this._data, 4, 3, 4)); }
  /** The average length of the 3D basis vectors. */
  getScale3(): number { return (S.colLength(this._data, 4, 0, 3) + S.colLength(this._data, 4, 1, 3) + S.colLength(this._data, 4, 2, 3)) / 3; }
  /** The lengths of the 3D basis vectors. */
  getScaleVector3(): V3d { return new V3d(S.colLength(this._data, 4, 0, 3), S.colLength(this._data, 4, 1, 3), S.colLength(this._data, 4, 2, 3)); }
  /** The forward vector of a left-handed view matrix (its z axis). */
  getViewDirectionLH(): V3d { const d = this._data, x = d[8]!, y = d[9]!, z = d[10]!, l = Math.sqrt(x * x + y * y + z * z); return new V3d(x / l, y / l, z / l); }
  /** The forward vector of a right-handed view matrix (opposite its z axis). */
  getViewDirectionRH(): V3d { const d = this._data, x = d[8]!, y = d[9]!, z = d[10]!, l = -Math.sqrt(x * x + y * y + z * z); return new V3d(x / l, y / l, z / l); }
  /** The translation: the model origin of a model matrix. */
  getModelOrigin(): V3d { const d = this._data; return new V3d(d[3]!, d[7]!, d[11]!); }
  /** The p-norm: (|M00|^p + |M01|^p + ...)^(1/p). */
  norm(p: number): number { return S.normP(this._data, undefined, p); }
  distance1(b: M44d): number { return S.normP(this._data, b._data, 1); }
  distance2(b: M44d): number { return S.normP(this._data, b._data, 2); }
  /** The p-distance of the two matrices. */
  distance(b: M44d, p: number): number { return S.normP(this._data, b._data, p); }
  distanceMax(b: M44d): number { return S.absExtreme(this._data, b._data, true); }
  distanceMin(b: M44d): number { return S.absExtreme(this._data, b._data, false); }
  /** M * v; of a longer vector the components past the matrix's columns are kept as they are. */
  transform(v: V4d): V4d {
    return this.mul(v);
  }
  /** v * M, the vector transformed by the transposed matrix. */
  transposedTransform(v: V4d): V4d {
    const x = v._data, o = S.xform(this._data, 4, x, 4, 4, true, false);
    return new V4d(o[0]!, o[1]!, o[2]!, o[3]!);
  }
  /** Transforms a point (last component 1) with perspective division. */
  transformPosProj(p: V3d): V3d { const o = S.xform(this._data, 4, p._data, 3, 4, false, true), s = 1 / o[3]!; return new V3d(o[0]! * s, o[1]! * s, o[2]! * s); }
  /** Transforms a point (last component 1); the homogeneous result, undivided. */
  transformPosProjFull(p: V3d): V4d { const o = S.xform(this._data, 4, p._data, 3, 4, false, true); return new V4d(o[0]!, o[1]!, o[2]!, o[3]!); }
  /** Transforms a direction by the transposed matrix. */
  transposedTransformDir(v: V3d): V3d { const o = S.xform(this._data, 4, v._data, 3, 3, true, false); return new V3d(o[0]!, o[1]!, o[2]!); }
  /** Transforms a point by the transposed matrix; no perspective division. */
  transposedTransformPos(p: V3d): V3d { const o = S.xform(this._data, 4, p._data, 3, 3, true, true); return new V3d(o[0]!, o[1]!, o[2]!); }
  /** Transforms a point by the transposed matrix, with perspective division. */
  transposedTransformPosProj(p: V3d): V3d { const o = S.xform(this._data, 4, p._data, 3, 4, true, true), s = 1 / o[3]!; return new V3d(o[0]! * s, o[1]! * s, o[2]! * s); }
  /** Obsolete in Aardvark.Base: the same as transposedTransformPosProj. */
  transposedTransformProj(p: V3d): V3d { const o = S.xform(this._data, 4, p._data, 3, 4, true, true), s = 1 / o[3]!; return new V3d(o[0]! * s, o[1]! * s, o[2]! * s); }
  /** Transforms a point by the transposed matrix; the homogeneous result, undivided. */
  transposedTransformPosProjFull(p: V3d): V4d { const o = S.xform(this._data, 4, p._data, 3, 4, true, true); return new V4d(o[0]!, o[1]!, o[2]!, o[3]!); }
  /** Obsolete in Aardvark.Base: the same as transposedTransformPosProjFull. */
  transposedTransformProjFull(p: V3d): V4d { const o = S.xform(this._data, 4, p._data, 3, 4, true, true); return new V4d(o[0]!, o[1]!, o[2]!, o[3]!); }
  /** The matrix left when the row and the column are deleted. */
  minor(row: number, column: number): M33d { return M33d.fromArray(S.minor(this._data, 4, row, column)); }
  /** The index-th column. */
  column(index: number): V4d { return this.col(index); }
  isIdentity(epsilon: number = S.TINY_D): boolean { return S.isIdentity(this._data, 4, epsilon); }
  /** Whether M * M^T is the identity (within epsilon). */
  isOrthonormal(epsilon: number = S.TINY_D): boolean { return S.isIdentity(S.gram(this._data, 4), 4, epsilon); }
  /** Whether all off-diagonal elements of M * M^T are zero (within epsilon). */
  isOrthogonal(epsilon: number = S.TINY_D): boolean { const g = S.gram(this._data, 4); for (let i = 0; i < 4; i++) g[i * 5] = 1; return S.isIdentity(g, 4, epsilon); }
  allSmaller(o: M44d | number): boolean { return S.compare(this._data, o, true, (x, y) => x < y); }
  anySmaller(o: M44d | number): boolean { return S.compare(this._data, o, false, (x, y) => x < y); }
  allGreater(o: M44d | number): boolean { return S.compare(this._data, o, true, (x, y) => x > y); }
  anyGreater(o: M44d | number): boolean { return S.compare(this._data, o, false, (x, y) => x > y); }
  allSmallerOrEqual(o: M44d | number): boolean { return S.compare(this._data, o, true, (x, y) => x <= y); }
  anySmallerOrEqual(o: M44d | number): boolean { return S.compare(this._data, o, false, (x, y) => x <= y); }
  allGreaterOrEqual(o: M44d | number): boolean { return S.compare(this._data, o, true, (x, y) => x >= y); }
  anyGreaterOrEqual(o: M44d | number): boolean { return S.compare(this._data, o, false, (x, y) => x >= y); }
  allEqual(o: M44d | number): boolean { return S.compare(this._data, o, true, (x, y) => x === y); }
  anyEqual(o: M44d | number): boolean { return S.compare(this._data, o, false, (x, y) => x === y); }
  allDifferent(o: M44d | number): boolean { return S.compare(this._data, o, true, (x, y) => x !== y); }
  anyDifferent(o: M44d | number): boolean { return S.compare(this._data, o, false, (x, y) => x !== y); }
  /** -1, 0 or +1: the first differing element in row-major order decides. */
  lexicalCompare(o: M44d): number { for (let i = 0; i < 16; i++) { const a = this._data[i]!, b = o._data[i]!; if (a < b) return -1; if (a > b) return 1; } return 0; }
  /** The columns orthogonalized (modified Gram-Schmidt with a second pass). */
  orthogonalized(): M44d { const m = M44d.copy(this); S.orthogonalize(m._data, 4, false); return m; }
  /** The columns orthonormalized (modified Gram-Schmidt with a second pass). */
  orthonormalized(): M44d { const m = M44d.copy(this); S.orthogonalize(m._data, 4, true); return m; }
  static { const p = M44d.prototype as any, own = p.equals; p.equals = function (this: M44d, o: unknown) { return typeof o === "number" ? this._data.every((x) => x === o) : own.call(this, o); }; }
  // </generated>
}
