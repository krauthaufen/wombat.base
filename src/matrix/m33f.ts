// M33f — 3x3 float32 matrix. Row-major storage.
// See m44f.ts for conventions.

import { combineHash, hashNumber } from "../internal/hash.js";
import { unpackVecs } from "../internal/varargs.js";
import { V2f } from "../vector/v2f.js";
import { V3f } from "../vector/v3f.js";
import { initMatrix, type MatrixLike } from "./support.js";
// <generated imports>
import * as S from "./support.js";
import { M22f } from "./m22f.js";
import { M33d } from "./m33d.js";
import type { Rot2f } from "../rotation/rot2f.js";
import type { Rot3f } from "../rotation/rot3f.js";
import type { Scale2f } from "../trafo/scale2f.js";
import type { Scale3f } from "../trafo/scale3f.js";
import type { Shift2f } from "../trafo/shift2f.js";
import { V2i } from "../vector/v2i.js";
import { V4f } from "../vector/v4f.js";
// </generated imports>

const ROWS = 3;
const COLS = 3;
const COMPONENT_COUNT = ROWS * COLS;
const BYTES = COMPONENT_COUNT * 4;

export class M33f {
  static readonly __aardworxMathBrand: "M33f" = "M33f";

  /** @internal */
  readonly _data: Float32Array;

  constructor();
  /** The value on the diagonal, zero elsewhere. */
  constructor(value: number);
  /** All elements, row by row. */
  constructor(...elements: number[]);
  constructor(elements: ArrayLike<number>, start?: number);
  /** From a matrix of any shape and precision: copied where the shapes overlap, identity elsewhere. */
  constructor(m: MatrixLike);
  constructor(...args: unknown[]) {
    this._data = new Float32Array(COMPONENT_COUNT);
    if (args.length > 0) initMatrix(this._data, ROWS, COLS, args);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): M33f {
    const m = Object.create(M33f.prototype) as { _data: Float32Array };
    m._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return m as M33f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;
  static readonly rows = ROWS;
  static readonly cols = COLS;

  static readonly zero: M33f = new M33f();
  static readonly identity: M33f = (() => {
    const m = new M33f();
    m._data[0] = 1; m._data[4] = 1; m._data[8] = 1;
    return m;
  })();

  /** Build from a flat row-major array. */
  static fromArray(flat: ArrayLike<number>): M33f {
    const m = new M33f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = flat[i]!;
    return m;
  }

  static diagonal(v: V3f): M33f {
    const m = new M33f();
    m._data[0] = v._data[0]!;
    m._data[4] = v._data[1]!;
    m._data[8] = v._data[2]!;
    return m;
  }

  static copy(other: M33f): M33f {
    const m = new M33f();
    m._data.set(other._data);
    return m;
  }

  /** Rodrigues' rotation formula: rotation matrix from a unit axis and angle. */
  static fromRotationAxisAngle(axis: V3f, rad: number): M33f {
    const x = axis._data[0]!, y = axis._data[1]!, z = axis._data[2]!;
    const c = Math.cos(rad), s = Math.sin(rad), t = 1 - c;
    const m = new M33f();
    const d = m._data;
    // row-major: index = r*3 + c
    d[0] = t * x * x + c;        // M00
    d[1] = t * x * y - s * z;    // M01
    d[2] = t * x * z + s * y;    // M02
    d[3] = t * x * y + s * z;    // M10
    d[4] = t * y * y + c;        // M11
    d[5] = t * y * z - s * x;    // M12
    d[6] = t * x * z - s * y;    // M20
    d[7] = t * y * z + s * x;    // M21
    d[8] = t * z * z + c;        // M22
    return m;
  }

  // ---------- 2D-homogeneous factories (M33 used as a 2D transform) ----------

  static scaling(v: V2f): M33f;
  static scaling(sx: number, sy: number): M33f;
  static scaling(a: V2f | number, b?: number): M33f {
    const m = new M33f();
    if (typeof a === "number") { m._data[0] = a; m._data[4] = b!; }
    else { m._data[0] = a._data[0]!; m._data[4] = a._data[1]!; }
    m._data[8] = 1;
    return m;
  }

  static scalingUniform(s: number): M33f {
    const m = new M33f();
    m._data[0] = s; m._data[4] = s; m._data[8] = 1;
    return m;
  }

  // element accessors (row-major: index = r*3 + c)
  get M00(): number { return this._data[0]!; }   set M00(v: number) { this._data[0] = v; }
  get M01(): number { return this._data[1]!; }   set M01(v: number) { this._data[1] = v; }
  get M02(): number { return this._data[2]!; }   set M02(v: number) { this._data[2] = v; }
  get M10(): number { return this._data[3]!; }   set M10(v: number) { this._data[3] = v; }
  get M11(): number { return this._data[4]!; }   set M11(v: number) { this._data[4] = v; }
  get M12(): number { return this._data[5]!; }   set M12(v: number) { this._data[5] = v; }
  get M20(): number { return this._data[6]!; }   set M20(v: number) { this._data[6] = v; }
  get M21(): number { return this._data[7]!; }   set M21(v: number) { this._data[7] = v; }
  get M22(): number { return this._data[8]!; }   set M22(v: number) { this._data[8] = v; }

  row(r: number): V3f {
    const o = r * COLS;
    return new V3f(this._data[o]!, this._data[o + 1]!, this._data[o + 2]!);
  }

  col(c: number): V3f {
    return new V3f(
      this._data[0 * COLS + c]!,
      this._data[1 * COLS + c]!,
      this._data[2 * COLS + c]!,
    );
  }

  // Direct row/column accessors — see m22f.ts.
  get R0(): V3f { return this.row(0); }
  get R1(): V3f { return this.row(1); }
  get R2(): V3f { return this.row(2); }
  get C0(): V3f { return this.col(0); }
  get C1(): V3f { return this.col(1); }
  get C2(): V3f { return this.col(2); }

  add(other: M33f): M33f {
    const m = new M33f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! + other._data[i]!;
    return m;
  }

  sub(other: M33f): M33f {
    const m = new M33f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! - other._data[i]!;
    return m;
  }

  neg(): M33f {
    const m = new M33f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = -this._data[i]!;
    return m;
  }

  mul(scalar: number): M33f;
  mul(v: V3f): V3f;
  mul(other: M33f): M33f;
  mul(other: M33f | V3f | number): M33f | V3f {
    if (typeof other === "number") {
      const m = new M33f();
      for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! * other;
      return m;
    }
    if (other instanceof V3f) {
      const a = this._data;
      const x = other._data[0]!, y = other._data[1]!, z = other._data[2]!;
      return new V3f(
        a[0]! * x + a[1]! * y + a[2]! * z,
        a[3]! * x + a[4]! * y + a[5]! * z,
        a[6]! * x + a[7]! * y + a[8]! * z,
      );
    }
    const a = this._data, b = other._data;
    const m = new M33f();
    const r = m._data;
    for (let row = 0; row < 3; row++) {
      const a0 = a[row * 3 + 0]!, a1 = a[row * 3 + 1]!, a2 = a[row * 3 + 2]!;
      r[row * 3 + 0] = a0 * b[0]! + a1 * b[3]! + a2 * b[6]!;
      r[row * 3 + 1] = a0 * b[1]! + a1 * b[4]! + a2 * b[7]!;
      r[row * 3 + 2] = a0 * b[2]! + a1 * b[5]! + a2 * b[8]!;
    }
    return m;
  }

  transpose(): M33f {
    const m = new M33f();
    const a = this._data, r = m._data;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        r[col * 3 + row] = a[row * 3 + col]!;
      }
    }
    return m;
  }

  determinant(): number {
    const a = this._data;
    // m{r}{c} = a[r*3+c]
    const m00 = a[0]!, m01 = a[1]!, m02 = a[2]!;
    const m10 = a[3]!, m11 = a[4]!, m12 = a[5]!;
    const m20 = a[6]!, m21 = a[7]!, m22 = a[8]!;
    return (
      m00 * (m11 * m22 - m21 * m12) -
      m01 * (m10 * m22 - m20 * m12) +
      m02 * (m10 * m21 - m20 * m11)
    );
  }

  inverse(): M33f {
    const a = this._data;
    const m00 = a[0]!, m01 = a[1]!, m02 = a[2]!;
    const m10 = a[3]!, m11 = a[4]!, m12 = a[5]!;
    const m20 = a[6]!, m21 = a[7]!, m22 = a[8]!;
    const c00 =  (m11 * m22 - m21 * m12);
    const c01 = -(m10 * m22 - m20 * m12);
    const c02 =  (m10 * m21 - m20 * m11);
    const det = m00 * c00 + m01 * c01 + m02 * c02;
    if (det === 0) throw new Error("[M33f] inverse: singular matrix");
    const inv = 1 / det;
    const c10 = -(m01 * m22 - m21 * m02);
    const c11 =  (m00 * m22 - m20 * m02);
    const c12 = -(m00 * m21 - m20 * m01);
    const c20 =  (m01 * m12 - m11 * m02);
    const c21 = -(m00 * m12 - m10 * m02);
    const c22 =  (m00 * m11 - m10 * m01);
    const m = new M33f();
    const d = m._data;
    // adjugate = transpose of cofactor matrix; row-major: d[r*3+c] = cof(c,r)/det
    d[0] = c00 * inv;  d[1] = c10 * inv;  d[2] = c20 * inv;
    d[3] = c01 * inv;  d[4] = c11 * inv;  d[5] = c21 * inv;
    d[6] = c02 * inv;  d[7] = c12 * inv;  d[8] = c22 * inv;
    return m;
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof M33f)) return false;
    for (let i = 0; i < COMPONENT_COUNT; i++) {
      if (this._data[i] !== other._data[i]) return false;
    }
    return true;
  }

  approxEqual(other: M33f, eps: number): boolean {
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
    return `M33f(${Array.from(this._data).join(", ")})`;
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

  static addInto(a: M33f, b: M33f, target: M33f): M33f {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! + b._data[i]!;
    return target;
  }

  static subInto(a: M33f, b: M33f, target: M33f): M33f {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! - b._data[i]!;
    return target;
  }

  static mulInto(a: M33f, b: M33f, target: M33f): M33f;
  static mulInto(a: M33f, b: V3f, target: V3f): V3f;
  static mulInto(a: M33f, b: number, target: M33f): M33f;
  static mulInto(a: M33f, b: M33f | V3f | number, target: M33f | V3f): M33f | V3f {
    if (typeof b === "number") {
      const t = target as M33f;
      for (let i = 0; i < COMPONENT_COUNT; i++) t._data[i] = a._data[i]! * b;
      return t;
    }
    if (b instanceof V3f) {
      const t = target as V3f;
      const ad = a._data;
      const x = b._data[0]!, y = b._data[1]!, z = b._data[2]!;
      const r0 = ad[0]! * x + ad[1]! * y + ad[2]! * z;
      const r1 = ad[3]! * x + ad[4]! * y + ad[5]! * z;
      const r2 = ad[6]! * x + ad[7]! * y + ad[8]! * z;
      t._data[0] = r0; t._data[1] = r1; t._data[2] = r2;
      return t;
    }
    const t = target as M33f;
    const ad = a._data, bd = b._data;
    const tmp = new Float32Array(COMPONENT_COUNT);
    for (let row = 0; row < 3; row++) {
      const a0 = ad[row * 3 + 0]!, a1 = ad[row * 3 + 1]!, a2 = ad[row * 3 + 2]!;
      tmp[row * 3 + 0] = a0 * bd[0]! + a1 * bd[3]! + a2 * bd[6]!;
      tmp[row * 3 + 1] = a0 * bd[1]! + a1 * bd[4]! + a2 * bd[7]!;
      tmp[row * 3 + 2] = a0 * bd[2]! + a1 * bd[5]! + a2 * bd[8]!;
    }
    t._data.set(tmp);
    return t;
  }

  static copyInto(from: M33f, target: M33f): M33f {
    target._data.set(from._data);
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: M33f): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
    this._data[4]! += o._data[4]!;
    this._data[5]! += o._data[5]!;
    this._data[6]! += o._data[6]!;
    this._data[7]! += o._data[7]!;
    this._data[8]! += o._data[8]!;
  }
  "-="(o: M33f): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
    this._data[3]! -= o._data[3]!;
    this._data[4]! -= o._data[4]!;
    this._data[5]! -= o._data[5]!;
    this._data[6]! -= o._data[6]!;
    this._data[7]! -= o._data[7]!;
    this._data[8]! -= o._data[8]!;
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
  }
  // <generated by tools/mirror/gen-matrices.mjs: do not edit>
  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get elements(): number[] { return Array.from(this._data); }
  get rows(): V3f[] { return [this.row(0), this.row(1), this.row(2)]; }
  get columns(): V3f[] { return [this.col(0), this.col(1), this.col(2)]; }
  get r0(): V3f { return this.row(0); }   set r0(v: V3f) { this._data[0] = v._data[0]!; this._data[1] = v._data[1]!; this._data[2] = v._data[2]!; }
  get r1(): V3f { return this.row(1); }   set r1(v: V3f) { this._data[3] = v._data[0]!; this._data[4] = v._data[1]!; this._data[5] = v._data[2]!; }
  get r2(): V3f { return this.row(2); }   set r2(v: V3f) { this._data[6] = v._data[0]!; this._data[7] = v._data[1]!; this._data[8] = v._data[2]!; }
  get c0(): V3f { return this.col(0); }   set c0(v: V3f) { this._data[0] = v._data[0]!; this._data[3] = v._data[1]!; this._data[6] = v._data[2]!; }
  get c1(): V3f { return this.col(1); }   set c1(v: V3f) { this._data[1] = v._data[0]!; this._data[4] = v._data[1]!; this._data[7] = v._data[2]!; }
  get c2(): V3f { return this.col(2); }   set c2(v: V3f) { this._data[2] = v._data[0]!; this._data[5] = v._data[1]!; this._data[8] = v._data[2]!; }
  get diagonal(): V3f { const d = this._data; return new V3f(d[0]!, d[4]!, d[8]!); }
  get antiDiagonal(): V3f { const d = this._data; return new V3f(d[2]!, d[4]!, d[6]!); }
  get minElement(): number { let e = Infinity; for (let i = 0; i < 9; i++) e = Math.min(e, this._data[i]!); return e; }
  get maxElement(): number { let e = -Infinity; for (let i = 0; i < 9; i++) e = Math.max(e, this._data[i]!); return e; }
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
  anyTiny(epsilon: number = S.TINY_F): boolean { return S.test(this._data, false, (x) => Math.abs(x) < epsilon); }
  /** Whether every element is smaller in magnitude than epsilon (by default four machine epsilons). */
  allTiny(epsilon: number = S.TINY_F): boolean { return S.test(this._data, true, (x) => Math.abs(x) < epsilon); }
  isTiny(epsilon: number = S.TINY_F): boolean { return this.allTiny(epsilon); }
  get isNaN(): boolean { return this.anyNaN; }
  get isInfinity(): boolean { return this.anyInfinity; }
  get isPositiveInfinity(): boolean { return this.anyPositiveInfinity; }
  get isNegativeInfinity(): boolean { return this.anyNegativeInfinity; }
  get isFinite(): boolean { return !(this.isInfinity || this.isNaN); }
  /** (rows, columns). */
  static get dimensions(): V2i { return new V2i(3, 3); }
  get norm1(): number { return S.normP(this._data, undefined, 1); }
  get norm2(): number { return S.normP(this._data, undefined, 2); }
  get normMax(): number { return S.absExtreme(this._data, undefined, true); }
  get normMin(): number { return S.absExtreme(this._data, undefined, false); }
  /** The adjoint: the transposed matrix of cofactors. */
  get adjoint(): M33f { const m = new M33f(); S.adjoint(m._data, this._data, 3); return m; }
  get trace(): number { const d = this._data; return d[0]! + d[4]! + d[8]!; }
  get invertible(): boolean { return this.determinant() !== 0; }
  get singular(): boolean { return this.determinant() === 0; }
  get transposed(): M33f { return this.transpose(); }
  /** (rows, columns). */
  get dim(): V2i { return new V2i(3, 3); }
  get m00(): number { return this._data[0]!; }   set m00(v: number) { this._data[0] = v; }
  get m01(): number { return this._data[1]!; }   set m01(v: number) { this._data[1] = v; }
  get m02(): number { return this._data[2]!; }   set m02(v: number) { this._data[2] = v; }
  get m10(): number { return this._data[3]!; }   set m10(v: number) { this._data[3] = v; }
  get m11(): number { return this._data[4]!; }   set m11(v: number) { this._data[4] = v; }
  get m12(): number { return this._data[5]!; }   set m12(v: number) { this._data[5] = v; }
  get m20(): number { return this._data[6]!; }   set m20(v: number) { this._data[6] = v; }
  get m21(): number { return this._data[7]!; }   set m21(v: number) { this._data[7] = v; }
  get m22(): number { return this._data[8]!; }   set m22(v: number) { this._data[8] = v; }
  static readonly rowCount = 3;
  static readonly columnCount = 3;
  static readonly elementCount = 9;
  /** A frame whose third column is the normalized vector n (branchless construction). */
  static normalFrame(n: V3f): M33f {
    const x = n._data[0]!, y = n._data[1]!, z = n._data[2]!, sg = z >= 0 ? 1 : -1, a = -1 / (sg + z), b = x * y * a;
    return new M33f(1 + sg * x * x * a, b, x, sg * b, sg + y * y * a, y, -sg * x, -y, z);
  }
  /** A frame (as columns) whose z axis is the normal: the local-to-global rotation. */
  static normalFrameLocal2Global(normal: V3f): M33f {
    const nx = normal._data[0]!, ny = normal._data[1]!, nz = normal._data[2]!, x = Math.abs(nx), y = Math.abs(ny), z = Math.abs(nz);
    const k = x < y ? (x < z ? 0 : 2) : y < z ? 1 : 2, mx = k === 0 ? 1 : 0, my = k === 1 ? 1 : 0, mz = k === 2 ? 1 : 0;
    let ax = ny * mz - nz * my, ay = nz * mx - nx * mz, az = nx * my - ny * mx, l = Math.sqrt(ax * ax + ay * ay + az * az);
    ax /= l; ay /= l; az /= l;
    let bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;
    l = Math.sqrt(bx * bx + by * by + bz * bz); bx /= l; by /= l; bz /= l;
    l = Math.sqrt(nx * nx + ny * ny + nz * nz);
    return new M33f(ax, bx, nx / l, ay, by, ny / l, az, bz, nz / l);
  }
  /** A copy with every element replaced by f(element, row, column). */
  copy(f: (value: number, row: number, column: number) => number): M33f { const m = new M33f(); for (let i = 0; i < 9; i++) m._data[i] = f(this._data[i]!, (i / 3) | 0, i % 3); return m; }
  /** A copy of the upper left sub matrix. */
  upperLeftM22(): M22f { return new M22f(this); }
  static fromCols(cols: ReadonlyArray<V3f>): M33f;
  static fromCols(c0: V3f, c1: V3f, c2: V3f): M33f;
  static fromCols(...args: V3f[] | [ReadonlyArray<V3f>]): M33f {
    const cols = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V3f>;
    const m = new M33f();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m._data[r * 3 + c] = cols[c]!._data[r]!;
    return m;
  }
  static fromRows(rows: ReadonlyArray<V3f>): M33f;
  static fromRows(r0: V3f, r1: V3f, r2: V3f): M33f;
  static fromRows(...args: V3f[] | [ReadonlyArray<V3f>]): M33f {
    const rows = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V3f>;
    const m = new M33f();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m._data[r * 3 + c] = rows[r]!._data[c]!;
    return m;
  }
  /** The diagonal from one value, from 3 values or from a vector; zero elsewhere. */
  static fromDiagonal(value: number): M33f;
  static fromDiagonal(m0: number, m1: number, m2: number): M33f;
  static fromDiagonal(v: V3f): M33f;
  static fromDiagonal(...args: number[] | [V3f]): M33f { const v = S.values(args, 3); const m = new M33f(); for (let i = 0; i < 3; i++) m._data[i * 4] = v[i]!; return m; }
  /** The anti-diagonal (top right to bottom left) from one value, from 3 values or from a vector. */
  static fromAntiDiagonal(value: number): M33f;
  static fromAntiDiagonal(m0: number, m1: number, m2: number): M33f;
  static fromAntiDiagonal(v: V3f): M33f;
  static fromAntiDiagonal(...args: number[] | [V3f]): M33f { const v = S.values(args, 3); const m = new M33f(); for (let i = 0; i < 3; i++) m._data[i * 3 + 2 - i] = v[i]!; return m; }
  /** A scaling matrix from factors, a vector or a Scale; with one factor less than columns (or a single one) the last diagonal element is 1. */
  static scale(...args: number[] | [V3f | Scale3f | V2f | Scale2f]): M33f { const v = S.values(args, 3); const m = new M33f(); for (let i = 0; i < 3; i++) m._data[i * 4] = args.length === 1 && typeof args[0] === "number" ? (i === 2 ? 1 : args[0]) : i < v.length ? v[i]! : 1; return m; }
  /** The identity with the translation in the last column: from 2 numbers, a vector or a Shift. */
  static translation(v: V2f | Shift2f): M33f;
  static translation(t0: number, t1: number): M33f;
  static translation(...args: number[] | [V2f | Shift2f]): M33f { const t = S.values(args, 2); const m = new M33f(); S.setIdentity(m._data, 3, 3); for (let i = 0; i < 2; i++) m._data[i * 3 + 2] = t[i]!; return m; }
  /** A rotation matrix: by an angle in radians (2D), from a Rot, or about a normalized axis by an angle in radians. */
  static rotation(angleInRadians: number): M33f;
  static rotation(r: Rot3f | Rot2f): M33f;
  static rotation(normalizedAxis: V3f, angleInRadians: number): M33f;
  static rotation(a: number | Rot3f | Rot2f | V3f, angle?: number): M33f {
    const m = new M33f(); S.setIdentity(m._data, 3, 3);
    if (typeof a === "number") { S.setRotation2(m._data, 3, a); return m; }
    const q = S.comps(a);
    if (q.length === 1) { S.setRotation2(m._data, 3, q[0]!); return m; }
    if (angle !== undefined) { const [w, x, y, z] = S.axisAngleQuat(q, angle); S.setRotation(m._data, 3, w, x, y, z); return m; }
    S.setRotation(m._data, 3, q[0]!, q[1]!, q[2]!, q[3]!);
    return m;
  }
  static rotationInDegrees(angleInDegrees: number): M33f;
  static rotationInDegrees(normalizedAxis: V3f, angleInDegrees: number): M33f;
  static rotationInDegrees(a: number | V3f, angle?: number): M33f {
    return typeof a === "number" ? M33f.rotation(a * (Math.PI / 180)) : M33f.rotation(a, angle! * (Math.PI / 180));
  }
  /** From roll (X), pitch (Y) and yaw (Z) in radians, or a vector of them; the rotation order is Z, Y, X. */
  static rotationEuler(rollInRadians: number, pitchInRadians: number, yawInRadians: number): M33f;
  static rotationEuler(rollPitchYawInRadians: V3f): M33f;
  static rotationEuler(a: number | V3f, pitch?: number, yaw?: number): M33f {
    const [w, x, y, z] = typeof a === "number" ? S.eulerQuat(a, pitch!, yaw!) : S.eulerQuat(a._data[0]!, a._data[1]!, a._data[2]!);
    const m = new M33f(); S.setIdentity(m._data, 3, 3); S.setRotation(m._data, 3, w, x, y, z); return m;
  }
  /** From roll (X), pitch (Y) and yaw (Z) in degrees, or a vector of them; the rotation order is Z, Y, X. */
  static rotationEulerInDegrees(rollInDegrees: number, pitchInDegrees: number, yawInDegrees: number): M33f;
  static rotationEulerInDegrees(rollPitchYawInDegrees: V3f): M33f;
  static rotationEulerInDegrees(a: number | V3f, pitch?: number, yaw?: number): M33f {
    const [w, x, y, z] = typeof a === "number" ? S.eulerQuat(a * (Math.PI / 180), pitch! * (Math.PI / 180), yaw! * (Math.PI / 180)) : S.eulerQuat(a._data[0]! * (Math.PI / 180), a._data[1]! * (Math.PI / 180), a._data[2]! * (Math.PI / 180));
    const m = new M33f(); S.setIdentity(m._data, 3, 3); S.setRotation(m._data, 3, w, x, y, z); return m;
  }
  /** The rotation that turns one normalized vector into another. */
  static rotateInto(from: V3f, into: V3f): M33f { const [w, x, y, z] = S.rotateIntoQuat(from._data, into._data, S.TINY_F); const m = new M33f(); S.setIdentity(m._data, 3, 3); S.setRotation(m._data, 3, w, x, y, z); return m; }
  static rotationX(angleRadians: number): M33f { const a = Math.cos(angleRadians), b = Math.sin(angleRadians); const m = new M33f(); S.setIdentity(m._data, 3, 3); m._data[4] = a; m._data[5] = -b; m._data[7] = b; m._data[8] = a; return m; }
  static rotationXInDegrees(angleDegrees: number): M33f { return M33f.rotationX(angleDegrees * (Math.PI / 180)); }
  static rotationY(angleRadians: number): M33f { const a = Math.cos(angleRadians), b = Math.sin(angleRadians); const m = new M33f(); S.setIdentity(m._data, 3, 3); m._data[0] = a; m._data[2] = b; m._data[6] = -b; m._data[8] = a; return m; }
  static rotationYInDegrees(angleDegrees: number): M33f { return M33f.rotationY(angleDegrees * (Math.PI / 180)); }
  static rotationZ(angleRadians: number): M33f { const a = Math.cos(angleRadians), b = Math.sin(angleRadians); const m = new M33f(); S.setIdentity(m._data, 3, 3); m._data[0] = a; m._data[1] = -b; m._data[3] = b; m._data[4] = a; return m; }
  static rotationZInDegrees(angleDegrees: number): M33f { return M33f.rotationZ(angleDegrees * (Math.PI / 180)); }
  static shearXY(factorX: number, factorY: number): M33f { const m = new M33f(); S.setIdentity(m._data, 3, 3); m._data[2] = factorX; m._data[5] = factorY; return m; }
  static shearXZ(factorX: number, factorZ: number): M33f { const m = new M33f(); S.setIdentity(m._data, 3, 3); m._data[1] = factorX; m._data[7] = factorZ; return m; }
  static shearYZ(factorY: number, factorZ: number): M33f { const m = new M33f(); S.setIdentity(m._data, 3, 3); m._data[3] = factorY; m._data[6] = factorZ; return m; }
  static divideByInt(m: M33f, x: number): M33f { return S.elementwise(new M33f(), m, x, (a, b) => a / b); }
  static neg(a: M33f): M33f { return a.neg(); }
  static "+"(a: M33f, b: M33f): M33f;
  static "+"(a: M33f, b: number): M33f;
  static "+"(a: number, b: M33f): M33f;
  static "+"(a: M33f, b: M33d): M33d;
  static "+"(a: M33f | number, b: M33f | number | M33d): M33f | M33d {
    if (a instanceof M33f && b instanceof M33f) return a.add(b);
    if (b instanceof M33d) return S.elementwise(new M33d(), a, b, (x, y) => x + y);
    return S.elementwise(new M33f(), a, b, (x, y) => x + y);
  }
  static "-"(a: M33f, b: M33f): M33f;
  static "-"(a: M33f, b: number): M33f;
  static "-"(a: number, b: M33f): M33f;
  static "-"(a: M33f, b: M33d): M33d;
  static "-"(a: M33f): M33f;
  static "-"(a: M33f | number, b?: M33f | number | M33d): M33f | M33d {
    if (b === undefined) return (a as M33f).neg();
    if (a instanceof M33f && b instanceof M33f) return a.sub(b);
    if (b instanceof M33d) return S.elementwise(new M33d(), a, b, (x, y) => x - y);
    return S.elementwise(new M33f(), a, b, (x, y) => x - y);
  }
  static "%"(a: M33f, b: M33f): M33f;
  static "%"(a: M33f, b: number): M33f;
  static "%"(a: number, b: M33f): M33f;
  static "%"(a: M33f, b: M33d): M33d;
  static "%"(a: M33f | number, b: M33f | number | M33d): M33f | M33d {
    if (b instanceof M33d) return S.elementwise(new M33d(), a, b, (x, y) => x % y);
    return S.elementwise(new M33f(), a, b, (x, y) => x % y);
  }
  static "/"(a: M33f, b: M33f): M33f;
  static "/"(a: M33f, b: number): M33f;
  static "/"(a: number, b: M33f): M33f;
  static "/"(a: M33f, b: M33d): M33d;
  static "/"(a: M33f | number, b: M33f | number | M33d): M33f | M33d {
    if (b instanceof M33d) return S.elementwise(new M33d(), a, b, (x, y) => x / y);
    return S.elementwise(new M33f(), a, b, (x, y) => x / y);
  }
  static "*"(a: M33f, b: V3f): V3f;
  static "*"(a: M33f, b: M33f): M33f;
  static "*"(a: M33f, b: number): M33f;
  static "*"(a: number, b: M33f): M33f;
  static "*"(a: V3f, b: M33f): V3f;
  static "*"(a: M33f | number | V3f, b: M33f | V3f | number): M33f | V3f {
    if (typeof a === "number") return (b as M33f).mul(a);
    if (a instanceof M33f) {
      return (a as { mul(o: M33f | V3f | number): M33f | V3f }).mul(b as M33f | V3f | number);
    }
    const o = S.xform((b as M33f)._data, 3, a._data, 3, 3, true, false);
    return new V3f(o[0]!, o[1]!, o[2]!);
  }
  /** Whether all elements are equal; with a number, whether all elements equal it. */
  static "=="(a: M33f, b: M33f): boolean;
  static "=="(a: M33f, b: number): boolean;
  static "=="(a: number, b: M33f): boolean;
  static "=="(a: M33f | number, b: M33f | number): boolean { return typeof a === "number" ? S.compare((b as M33f)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y); }
  static "!="(a: M33f, b: M33f): boolean;
  static "!="(a: M33f, b: number): boolean;
  static "!="(a: number, b: M33f): boolean;
  static "!="(a: M33f | number, b: M33f | number): boolean { return !(typeof a === "number" ? S.compare((b as M33f)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y)); }
  /** Inverts in place by LU factorization; false, and nothing changed, when singular. */
  luInvert(): boolean { const x = S.luInverse(this._data, 3); if (x === undefined) return false; for (let i = 0; i < 9; i++) this._data[i] = x[i]!; return true; }
  /** The inverse by LU factorization (computed in double precision); the zero matrix when singular. */
  luInverse(): M33f { const x = S.luInverse(this._data, 3); const m = new M33f(); if (x !== undefined) for (let i = 0; i < 9; i++) m._data[i] = x[i]!; return m; }
  /** The element in row x, column y (as IMatrix.GetValue); also with a vector (x, y). */
  getValueAt(x: number | { x: number | bigint; y: number | bigint }, y?: number): number { return typeof x === "number" ? this._data[x * 3 + y!]! : this._data[Number(x.x) * 3 + Number(x.y)]!; }
  /** Sets the element in row x, column y (as IMatrix.SetValue); also with a vector (x, y). */
  setValue(value: number, x: number | { x: number; y: number }, y?: number): void { if (typeof x === "number") this._data[x * 3 + y!] = value; else this._data[x.x * 3 + x.y] = value; }
  /** Whether no element differs by more than epsilon (by default four machine epsilons). */
  approximateEquals(b: M33f, epsilon: number = S.TINY_F): boolean { return S.absExtreme(this._data, b._data, true) <= epsilon; }
  /** The average length of the basis vectors. */
  getScale(): number { return (S.colLength(this._data, 3, 0, 3) + S.colLength(this._data, 3, 1, 3) + S.colLength(this._data, 3, 2, 3)) / 3; }
  /** The lengths of the basis vectors. */
  getScaleVector(): V3f { return new V3f(S.colLength(this._data, 3, 0, 3), S.colLength(this._data, 3, 1, 3), S.colLength(this._data, 3, 2, 3)); }
  /** The average length of the 2D basis vectors. */
  getScale2(): number { return (S.colLength(this._data, 3, 0, 2) + S.colLength(this._data, 3, 1, 2)) / 2; }
  /** The lengths of the 2D basis vectors. */
  getScaleVector2(): V2f { return new V2f(S.colLength(this._data, 3, 0, 2), S.colLength(this._data, 3, 1, 2)); }
  /** The p-norm: (|M00|^p + |M01|^p + ...)^(1/p). */
  norm(p: number): number { return S.normP(this._data, undefined, p); }
  distance1(b: M33f): number { return S.normP(this._data, b._data, 1); }
  distance2(b: M33f): number { return S.normP(this._data, b._data, 2); }
  /** The p-distance of the two matrices. */
  distance(b: M33f, p: number): number { return S.normP(this._data, b._data, p); }
  distanceMax(b: M33f): number { return S.absExtreme(this._data, b._data, true); }
  distanceMin(b: M33f): number { return S.absExtreme(this._data, b._data, false); }
  /** M * v; of a longer vector the components past the matrix's columns are kept as they are. */
  transform(v: V3f): V3f;
  transform(v: V4f): V4f;
  transform(v: V3f | V4f): V3f | V4f {
    const x = v._data;
    if (x.length === 3) return this.mul(v as V3f);
    const o = S.xform(this._data, 3, x, 3, 3, false, false);
    return new V4f(o[0]!, o[1]!, o[2]!, x[3]!);
  }
  /** v * M, the vector transformed by the transposed matrix; of a longer vector the further components are kept. */
  transposedTransform(v: V3f): V3f;
  transposedTransform(v: V4f): V4f;
  transposedTransform(v: V3f | V4f): V3f | V4f {
    const x = v._data, o = S.xform(this._data, 3, x, 3, 3, true, false);
    if (x.length === 4) return new V4f(o[0]!, o[1]!, o[2]!, x[3]!);
    return new V3f(o[0]!, o[1]!, o[2]!);
  }
  /** Transforms a direction (the last component is taken as 0). */
  transformDir(v: V2f): V2f { const o = S.xform(this._data, 3, v._data, 2, 2, false, false); return new V2f(o[0]!, o[1]!); }
  /** Transforms a point (the last component is taken as 1); no perspective division. */
  transformPos(p: V2f): V2f { const o = S.xform(this._data, 3, p._data, 2, 2, false, true); return new V2f(o[0]!, o[1]!); }
  /** Transforms a point (last component 1) with perspective division. */
  transformPosProj(p: V2f): V2f { const o = S.xform(this._data, 3, p._data, 2, 3, false, true), s = 1 / o[2]!; return new V2f(o[0]! * s, o[1]! * s); }
  /** Transforms a point (last component 1); the homogeneous result, undivided. */
  transformPosProjFull(p: V2f): V3f { const o = S.xform(this._data, 3, p._data, 2, 3, false, true); return new V3f(o[0]!, o[1]!, o[2]!); }
  /** Transforms a direction by the transposed matrix. */
  transposedTransformDir(v: V2f): V2f { const o = S.xform(this._data, 3, v._data, 2, 2, true, false); return new V2f(o[0]!, o[1]!); }
  /** Transforms a point by the transposed matrix; no perspective division. */
  transposedTransformPos(p: V2f): V2f { const o = S.xform(this._data, 3, p._data, 2, 2, true, true); return new V2f(o[0]!, o[1]!); }
  /** Transforms a point by the transposed matrix, with perspective division. */
  transposedTransformPosProj(p: V2f): V2f { const o = S.xform(this._data, 3, p._data, 2, 3, true, true), s = 1 / o[2]!; return new V2f(o[0]! * s, o[1]! * s); }
  /** Obsolete in Aardvark.Base: the same as transposedTransformPosProj. */
  transposedTransformProj(p: V2f): V2f { const o = S.xform(this._data, 3, p._data, 2, 3, true, true), s = 1 / o[2]!; return new V2f(o[0]! * s, o[1]! * s); }
  /** Transforms a point by the transposed matrix; the homogeneous result, undivided. */
  transposedTransformPosProjFull(p: V2f): V3f { const o = S.xform(this._data, 3, p._data, 2, 3, true, true); return new V3f(o[0]!, o[1]!, o[2]!); }
  /** Obsolete in Aardvark.Base: the same as transposedTransformPosProjFull. */
  transposedTransformProjFull(p: V2f): V3f { const o = S.xform(this._data, 3, p._data, 2, 3, true, true); return new V3f(o[0]!, o[1]!, o[2]!); }
  /** The matrix left when the row and the column are deleted. */
  minor(row: number, column: number): M22f { return M22f.fromArray(S.minor(this._data, 3, row, column)); }
  /** The index-th column. */
  column(index: number): V3f { return this.col(index); }
  isIdentity(epsilon: number = S.TINY_F): boolean { return S.isIdentity(this._data, 3, epsilon); }
  /** Whether M * M^T is the identity (within epsilon). */
  isOrthonormal(epsilon: number = S.TINY_F): boolean { return S.isIdentity(S.gram(this._data, 3), 3, epsilon); }
  /** Whether all off-diagonal elements of M * M^T are zero (within epsilon). */
  isOrthogonal(epsilon: number = S.TINY_F): boolean { const g = S.gram(this._data, 3); for (let i = 0; i < 3; i++) g[i * 4] = 1; return S.isIdentity(g, 3, epsilon); }
  allSmaller(o: M33f | number): boolean { return S.compare(this._data, o, true, (x, y) => x < y); }
  anySmaller(o: M33f | number): boolean { return S.compare(this._data, o, false, (x, y) => x < y); }
  allGreater(o: M33f | number): boolean { return S.compare(this._data, o, true, (x, y) => x > y); }
  anyGreater(o: M33f | number): boolean { return S.compare(this._data, o, false, (x, y) => x > y); }
  allSmallerOrEqual(o: M33f | number): boolean { return S.compare(this._data, o, true, (x, y) => x <= y); }
  anySmallerOrEqual(o: M33f | number): boolean { return S.compare(this._data, o, false, (x, y) => x <= y); }
  allGreaterOrEqual(o: M33f | number): boolean { return S.compare(this._data, o, true, (x, y) => x >= y); }
  anyGreaterOrEqual(o: M33f | number): boolean { return S.compare(this._data, o, false, (x, y) => x >= y); }
  allEqual(o: M33f | number): boolean { return S.compare(this._data, o, true, (x, y) => x === y); }
  anyEqual(o: M33f | number): boolean { return S.compare(this._data, o, false, (x, y) => x === y); }
  allDifferent(o: M33f | number): boolean { return S.compare(this._data, o, true, (x, y) => x !== y); }
  anyDifferent(o: M33f | number): boolean { return S.compare(this._data, o, false, (x, y) => x !== y); }
  /** -1, 0 or +1: the first differing element in row-major order decides. */
  lexicalCompare(o: M33f): number { for (let i = 0; i < 9; i++) { const a = this._data[i]!, b = o._data[i]!; if (a < b) return -1; if (a > b) return 1; } return 0; }
  /** The columns orthogonalized (modified Gram-Schmidt with a second pass). */
  orthogonalized(): M33f { const m = M33f.copy(this); S.orthogonalize(m._data, 3, false); return m; }
  /** The columns orthonormalized (modified Gram-Schmidt with a second pass). */
  orthonormalized(): M33f { const m = M33f.copy(this); S.orthogonalize(m._data, 3, true); return m; }
  static { const p = M33f.prototype as any, own = p.equals; p.equals = function (this: M33f, o: unknown) { return typeof o === "number" ? this._data.every((x) => x === o) : own.call(this, o); }; }
  // </generated>
}
