// M34f — 3 rows x 4 cols float32 matrix. Row-major storage.
// Notation matches Aardvark.Base: M{rows}{cols}{elem}.
// See m44f.ts for conventions.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V4f } from "../vector/v4f.js";
import { V3f } from "../vector/v3f.js";
import { M43f } from "./m43f.js";
import { initMatrix, type HasData, type MatrixLike } from "./support.js";
// <generated imports>
import * as S from "./support.js";
import { M33f } from "./m33f.js";
import { M34d } from "./m34d.js";
import { M44f } from "./m44f.js";
import type { Scale3f } from "../trafo/scale3f.js";
import type { Shift3f } from "../trafo/shift3f.js";
import { V2i } from "../vector/v2i.js";
// </generated imports>

const ROWS = 3;
const COLS = 4;
const COMPONENT_COUNT = ROWS * COLS;
const BYTES = COMPONENT_COUNT * 4;

export class M34f {
  static readonly __aardworxMathBrand: "M34f" = "M34f";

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
  /** From a 3x3 matrix and the last column. */
  constructor(m: MatrixLike, v: HasData);
  constructor(...args: unknown[]) {
    this._data = new Float32Array(COMPONENT_COUNT);
    if (args.length > 0) initMatrix(this._data, ROWS, COLS, args);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): M34f {
    const m = Object.create(M34f.prototype) as { _data: Float32Array };
    m._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return m as M34f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;
  static readonly rows = ROWS;
  static readonly cols = COLS;

  static readonly zero: M34f = new M34f();

  /** Build from a flat row-major array. */
  static fromArray(flat: ArrayLike<number>): M34f {
    const m = new M34f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = flat[i]!;
    return m;
  }

  static copy(other: M34f): M34f {
    const m = new M34f();
    m._data.set(other._data);
    return m;
  }

  // element accessors (row-major: index = r*4 + c)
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
  get M22(): number { return this._data[10]!; }   set M22(v: number) { this._data[10] = v; }
  get M23(): number { return this._data[11]!; }   set M23(v: number) { this._data[11] = v; }

  /** Returns row r as a V4f (length = cols). */
  row(r: number): V4f {
    const o = r * COLS;
    return new V4f(this._data[o + 0]!, this._data[o + 1]!, this._data[o + 2]!, this._data[o + 3]!);
  }

  /** Returns column c as a V3f (length = rows). */
  col(c: number): V3f {
    return new V3f(this._data[0 + c]!, this._data[4 + c]!, this._data[8 + c]!);
  }

  add(other: M34f): M34f {
    const m = new M34f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! + other._data[i]!;
    return m;
  }

  sub(other: M34f): M34f {
    const m = new M34f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! - other._data[i]!;
    return m;
  }

  neg(): M34f {
    const m = new M34f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = -this._data[i]!;
    return m;
  }

  mul(scalar: number): M34f;
  mul(v: V4f): V3f;
  mul(other: V4f | number): M34f | V3f {
    if (typeof other === "number") {
      const m = new M34f();
      for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! * other;
      return m;
    }
    const a = this._data;
    const x = other._data[0]!, y = other._data[1]!, z = other._data[2]!, w = other._data[3]!;
    return new V3f(
      a[0]! * x + a[1]! * y + a[2]! * z + a[3]! * w,
      a[4]! * x + a[5]! * y + a[6]! * z + a[7]! * w,
      a[8]! * x + a[9]! * y + a[10]! * z + a[11]! * w,
    );
  }

  transpose(): M43f {
    const out = new M43f();
    const a = this._data, r = out._data;
    // dst M43f has 4 rows, 3 cols; row-major dst index = row * 3 + col_dst.
    // src element at (row_src, col_src) -> dst at (col_src, row_src).
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        r[col * 3 + row] = a[row * 4 + col]!;
      }
    }
    return out;
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof M34f)) return false;
    for (let i = 0; i < COMPONENT_COUNT; i++) {
      if (this._data[i] !== other._data[i]) return false;
    }
    return true;
  }

  approxEqual(other: M34f, eps: number): boolean {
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
    return `M34f(${Array.from(this._data).join(", ")})`;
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

  static addInto(a: M34f, b: M34f, target: M34f): M34f {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! + b._data[i]!;
    return target;
  }

  static subInto(a: M34f, b: M34f, target: M34f): M34f {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! - b._data[i]!;
    return target;
  }

  static mulInto(a: M34f, b: V4f, target: V3f): V3f;
  static mulInto(a: M34f, b: number, target: M34f): M34f;
  static mulInto(a: M34f, b: V4f | number, target: M34f | V3f): M34f | V3f {
    if (typeof b === "number") {
      const t = target as M34f;
      for (let i = 0; i < COMPONENT_COUNT; i++) t._data[i] = a._data[i]! * b;
      return t;
    }
    const t = target as V3f;
    const ad = a._data;
    const x = b._data[0]!, y = b._data[1]!, z = b._data[2]!, w = b._data[3]!;
    const r0 = ad[0]! * x + ad[1]! * y + ad[2]! * z + ad[3]! * w;
    const r1 = ad[4]! * x + ad[5]! * y + ad[6]! * z + ad[7]! * w;
    const r2 = ad[8]! * x + ad[9]! * y + ad[10]! * z + ad[11]! * w;
    t._data[0] = r0; t._data[1] = r1; t._data[2] = r2;
    return t;
  }

  static copyInto(from: M34f, target: M34f): M34f {
    target._data.set(from._data);
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: M34f): void {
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
  }
  "-="(o: M34f): void {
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
  }
  // <generated by tools/mirror/gen-matrices.mjs: do not edit>
  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get elements(): number[] { return Array.from(this._data); }
  get rows(): V4f[] { return [this.row(0), this.row(1), this.row(2)]; }
  get columns(): V3f[] { return [this.col(0), this.col(1), this.col(2), this.col(3)]; }
  get r0(): V4f { return this.row(0); }   set r0(v: V4f) { this._data[0] = v._data[0]!; this._data[1] = v._data[1]!; this._data[2] = v._data[2]!; this._data[3] = v._data[3]!; }
  get r1(): V4f { return this.row(1); }   set r1(v: V4f) { this._data[4] = v._data[0]!; this._data[5] = v._data[1]!; this._data[6] = v._data[2]!; this._data[7] = v._data[3]!; }
  get r2(): V4f { return this.row(2); }   set r2(v: V4f) { this._data[8] = v._data[0]!; this._data[9] = v._data[1]!; this._data[10] = v._data[2]!; this._data[11] = v._data[3]!; }
  get c0(): V3f { return this.col(0); }   set c0(v: V3f) { this._data[0] = v._data[0]!; this._data[4] = v._data[1]!; this._data[8] = v._data[2]!; }
  get c1(): V3f { return this.col(1); }   set c1(v: V3f) { this._data[1] = v._data[0]!; this._data[5] = v._data[1]!; this._data[9] = v._data[2]!; }
  get c2(): V3f { return this.col(2); }   set c2(v: V3f) { this._data[2] = v._data[0]!; this._data[6] = v._data[1]!; this._data[10] = v._data[2]!; }
  get c3(): V3f { return this.col(3); }   set c3(v: V3f) { this._data[3] = v._data[0]!; this._data[7] = v._data[1]!; this._data[11] = v._data[2]!; }
  get diagonal(): V3f { const d = this._data; return new V3f(d[0]!, d[5]!, d[10]!); }
  get minElement(): number { let e = Infinity; for (let i = 0; i < 12; i++) e = Math.min(e, this._data[i]!); return e; }
  get maxElement(): number { let e = -Infinity; for (let i = 0; i < 12; i++) e = Math.max(e, this._data[i]!); return e; }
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
  static get dimensions(): V2i { return new V2i(3, 4); }
  get norm1(): number { return S.normP(this._data, undefined, 1); }
  get norm2(): number { return S.normP(this._data, undefined, 2); }
  get normMax(): number { return S.absExtreme(this._data, undefined, true); }
  get normMin(): number { return S.absExtreme(this._data, undefined, false); }
  /** (rows, columns). */
  get dim(): V2i { return new V2i(3, 4); }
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
  static readonly rowCount = 3;
  static readonly columnCount = 4;
  static readonly elementCount = 12;
  /** A copy with every element replaced by f(element, row, column). */
  copy(f: (value: number, row: number, column: number) => number): M34f { const m = new M34f(); for (let i = 0; i < 12; i++) m._data[i] = f(this._data[i]!, (i / 4) | 0, i % 4); return m; }
  static fromCols(cols: ReadonlyArray<V3f>): M34f;
  static fromCols(c0: V3f, c1: V3f, c2: V3f, c3: V3f): M34f;
  static fromCols(...args: V3f[] | [ReadonlyArray<V3f>]): M34f {
    const cols = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V3f>;
    const m = new M34f();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) m._data[r * 4 + c] = cols[c]!._data[r]!;
    return m;
  }
  static fromRows(rows: ReadonlyArray<V4f>): M34f;
  static fromRows(r0: V4f, r1: V4f, r2: V4f): M34f;
  static fromRows(...args: V4f[] | [ReadonlyArray<V4f>]): M34f {
    const rows = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V4f>;
    const m = new M34f();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) m._data[r * 4 + c] = rows[r]!._data[c]!;
    return m;
  }
  /** The diagonal from one value, from 3 values or from a vector; zero elsewhere. */
  static fromDiagonal(value: number): M34f;
  static fromDiagonal(m0: number, m1: number, m2: number): M34f;
  static fromDiagonal(v: V3f): M34f;
  static fromDiagonal(...args: number[] | [V3f]): M34f { const v = S.values(args, 3); const m = new M34f(); for (let i = 0; i < 3; i++) m._data[i * 5] = v[i]!; return m; }
  /** A scaling matrix from factors, a vector or a Scale; with one factor less than columns (or a single one) the last diagonal element is 1. */
  static scale(...args: number[] | [V3f | Scale3f]): M34f { const v = S.values(args, 4); const m = new M34f(); for (let i = 0; i < 3; i++) m._data[i * 5] = args.length === 1 && typeof args[0] === "number" ? (i === 3 ? 1 : args[0]) : i < v.length ? v[i]! : 1; return m; }
  /** The identity with the translation in the last column: from 3 numbers, a vector or a Shift. */
  static translation(v: V3f | Shift3f): M34f;
  static translation(t0: number, t1: number, t2: number): M34f;
  static translation(...args: number[] | [V3f | Shift3f]): M34f { const t = S.values(args, 3); const m = new M34f(); S.setIdentity(m._data, 3, 4); for (let i = 0; i < 3; i++) m._data[i * 4 + 3] = t[i]!; return m; }
  /** A rotation matrix: or about a normalized axis by an angle in radians. */
  static rotation(normalizedAxis: V3f, angleInRadians: number): M34f;
  static rotation(a: V3f, angle?: number): M34f {
    const m = new M34f(); S.setIdentity(m._data, 3, 4);
    const q = S.comps(a);
    if (angle !== undefined) { const [w, x, y, z] = S.axisAngleQuat(q, angle); S.setRotation(m._data, 4, w, x, y, z); return m; }
    S.setRotation(m._data, 4, q[0]!, q[1]!, q[2]!, q[3]!);
    return m;
  }
  static rotationInDegrees(a: V3f, angle: number): M34f {
    return M34f.rotation(a, angle * (Math.PI / 180));
  }
  /** From roll (X), pitch (Y) and yaw (Z) in radians, or a vector of them; the rotation order is Z, Y, X. */
  static rotationEuler(rollInRadians: number, pitchInRadians: number, yawInRadians: number): M34f;
  static rotationEuler(rollPitchYawInRadians: V3f): M34f;
  static rotationEuler(a: number | V3f, pitch?: number, yaw?: number): M34f {
    const [w, x, y, z] = typeof a === "number" ? S.eulerQuat(a, pitch!, yaw!) : S.eulerQuat(a._data[0]!, a._data[1]!, a._data[2]!);
    const m = new M34f(); S.setIdentity(m._data, 3, 4); S.setRotation(m._data, 4, w, x, y, z); return m;
  }
  /** From roll (X), pitch (Y) and yaw (Z) in degrees, or a vector of them; the rotation order is Z, Y, X. */
  static rotationEulerInDegrees(rollInDegrees: number, pitchInDegrees: number, yawInDegrees: number): M34f;
  static rotationEulerInDegrees(rollPitchYawInDegrees: V3f): M34f;
  static rotationEulerInDegrees(a: number | V3f, pitch?: number, yaw?: number): M34f {
    const [w, x, y, z] = typeof a === "number" ? S.eulerQuat(a * (Math.PI / 180), pitch! * (Math.PI / 180), yaw! * (Math.PI / 180)) : S.eulerQuat(a._data[0]! * (Math.PI / 180), a._data[1]! * (Math.PI / 180), a._data[2]! * (Math.PI / 180));
    const m = new M34f(); S.setIdentity(m._data, 3, 4); S.setRotation(m._data, 4, w, x, y, z); return m;
  }
  /** The rotation that turns one normalized vector into another. */
  static rotateInto(from: V3f, into: V3f): M34f { const [w, x, y, z] = S.rotateIntoQuat(from._data, into._data, S.TINY_F); const m = new M34f(); S.setIdentity(m._data, 3, 4); S.setRotation(m._data, 4, w, x, y, z); return m; }
  static rotationX(angleRadians: number): M34f { const a = Math.cos(angleRadians), b = Math.sin(angleRadians); const m = new M34f(); S.setIdentity(m._data, 3, 4); m._data[5] = a; m._data[6] = -b; m._data[9] = b; m._data[10] = a; return m; }
  static rotationXInDegrees(angleDegrees: number): M34f { return M34f.rotationX(angleDegrees * (Math.PI / 180)); }
  static rotationY(angleRadians: number): M34f { const a = Math.cos(angleRadians), b = Math.sin(angleRadians); const m = new M34f(); S.setIdentity(m._data, 3, 4); m._data[0] = a; m._data[2] = b; m._data[8] = -b; m._data[10] = a; return m; }
  static rotationYInDegrees(angleDegrees: number): M34f { return M34f.rotationY(angleDegrees * (Math.PI / 180)); }
  static rotationZ(angleRadians: number): M34f { const a = Math.cos(angleRadians), b = Math.sin(angleRadians); const m = new M34f(); S.setIdentity(m._data, 3, 4); m._data[0] = a; m._data[1] = -b; m._data[4] = b; m._data[5] = a; return m; }
  static rotationZInDegrees(angleDegrees: number): M34f { return M34f.rotationZ(angleDegrees * (Math.PI / 180)); }
  static shearXY(factorX: number, factorY: number): M34f { const m = new M34f(); S.setIdentity(m._data, 3, 4); m._data[2] = factorX; m._data[6] = factorY; return m; }
  static shearXZ(factorX: number, factorZ: number): M34f { const m = new M34f(); S.setIdentity(m._data, 3, 4); m._data[1] = factorX; m._data[9] = factorZ; return m; }
  static shearYZ(factorY: number, factorZ: number): M34f { const m = new M34f(); S.setIdentity(m._data, 3, 4); m._data[4] = factorY; m._data[8] = factorZ; return m; }
  static divideByInt(m: M34f, x: number): M34f { return S.elementwise(new M34f(), m, x, (a, b) => a / b); }
  static neg(a: M34f): M34f { return a.neg(); }
  static "+"(a: M34f, b: M34f): M34f;
  static "+"(a: M34f, b: number): M34f;
  static "+"(a: number, b: M34f): M34f;
  static "+"(a: M34f, b: M34d): M34d;
  static "+"(a: M34f | number, b: M34f | number | M34d): M34f | M34d {
    if (a instanceof M34f && b instanceof M34f) return a.add(b);
    if (b instanceof M34d) return S.elementwise(new M34d(), a, b, (x, y) => x + y);
    return S.elementwise(new M34f(), a, b, (x, y) => x + y);
  }
  static "-"(a: M34f, b: M34f): M34f;
  static "-"(a: M34f, b: number): M34f;
  static "-"(a: number, b: M34f): M34f;
  static "-"(a: M34f, b: M34d): M34d;
  static "-"(a: M34f): M34f;
  static "-"(a: M34f | number, b?: M34f | number | M34d): M34f | M34d {
    if (b === undefined) return (a as M34f).neg();
    if (a instanceof M34f && b instanceof M34f) return a.sub(b);
    if (b instanceof M34d) return S.elementwise(new M34d(), a, b, (x, y) => x - y);
    return S.elementwise(new M34f(), a, b, (x, y) => x - y);
  }
  static "%"(a: M34f, b: M34f): M34f;
  static "%"(a: M34f, b: number): M34f;
  static "%"(a: number, b: M34f): M34f;
  static "%"(a: M34f, b: M34d): M34d;
  static "%"(a: M34f | number, b: M34f | number | M34d): M34f | M34d {
    if (b instanceof M34d) return S.elementwise(new M34d(), a, b, (x, y) => x % y);
    return S.elementwise(new M34f(), a, b, (x, y) => x % y);
  }
  static "/"(a: M34f, b: M34f): M34f;
  static "/"(a: M34f, b: number): M34f;
  static "/"(a: number, b: M34f): M34f;
  static "/"(a: M34f, b: M34d): M34d;
  static "/"(a: M34f | number, b: M34f | number | M34d): M34f | M34d {
    if (b instanceof M34d) return S.elementwise(new M34d(), a, b, (x, y) => x / y);
    return S.elementwise(new M34f(), a, b, (x, y) => x / y);
  }
  static "*"(a: M34f, b: V4f): V3f;
  static "*"(a: M34f, b: number): M34f;
  static "*"(a: number, b: M34f): M34f;
  static "*"(a: V3f, b: M34f): V4f;
  static "*"(a: M34f, b: M44f): M34f;
  static "*"(a: M33f, b: M34f): M34f;
  static "*"(a: M34f | number | V3f | M33f, b: M34f | V4f | number | M44f): M34f | V3f | V4f {
    if (typeof a === "number") return (b as M34f).mul(a);
    if (a instanceof M34f) {
      if (b instanceof M44f) { const m = new M34f(); S.matMul(m._data, a._data, 3, 4, b._data, 4); return m; }
      return (a as { mul(o: V4f | number): M34f | V3f }).mul(b as V4f | number);
    }
    if (a instanceof M33f) { const m = new M34f(); S.matMul(m._data, a._data, 3, 3, (b as M34f)._data, 4); return m; }
    const o = S.xform((b as M34f)._data, 4, a._data, 3, 4, true, false);
    return new V4f(o[0]!, o[1]!, o[2]!, o[3]!);
  }
  /** Whether all elements are equal; with a number, whether all elements equal it. */
  static "=="(a: M34f, b: M34f): boolean;
  static "=="(a: M34f, b: number): boolean;
  static "=="(a: number, b: M34f): boolean;
  static "=="(a: M34f | number, b: M34f | number): boolean { return typeof a === "number" ? S.compare((b as M34f)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y); }
  static "!="(a: M34f, b: M34f): boolean;
  static "!="(a: M34f, b: number): boolean;
  static "!="(a: number, b: M34f): boolean;
  static "!="(a: M34f | number, b: M34f | number): boolean { return !(typeof a === "number" ? S.compare((b as M34f)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y)); }
  /** The element in row x, column y (as IMatrix.GetValue); also with a vector (x, y). */
  getValueAt(x: number | { x: number | bigint; y: number | bigint }, y?: number): number { return typeof x === "number" ? this._data[x * 4 + y!]! : this._data[Number(x.x) * 4 + Number(x.y)]!; }
  /** Sets the element in row x, column y (as IMatrix.SetValue); also with a vector (x, y). */
  setValue(value: number, x: number | { x: number; y: number }, y?: number): void { if (typeof x === "number") this._data[x * 4 + y!] = value; else this._data[x.x * 4 + x.y] = value; }
  /** Whether no element differs by more than epsilon (by default four machine epsilons). */
  approximateEquals(b: M34f, epsilon: number = S.TINY_F): boolean { return S.absExtreme(this._data, b._data, true) <= epsilon; }
  /** The average length of the basis vectors. */
  getScale(): number { return (S.colLength(this._data, 4, 0, 3) + S.colLength(this._data, 4, 1, 3) + S.colLength(this._data, 4, 2, 3)) / 3; }
  /** The lengths of the basis vectors. */
  getScaleVector(): V3f { return new V3f(S.colLength(this._data, 4, 0, 3), S.colLength(this._data, 4, 1, 3), S.colLength(this._data, 4, 2, 3)); }
  /** The forward vector of a left-handed view matrix (its z axis). */
  getViewDirectionLH(): V3f { const d = this._data, x = d[8]!, y = d[9]!, z = d[10]!, l = Math.sqrt(x * x + y * y + z * z); return new V3f(x / l, y / l, z / l); }
  /** The forward vector of a right-handed view matrix (opposite its z axis). */
  getViewDirectionRH(): V3f { const d = this._data, x = d[8]!, y = d[9]!, z = d[10]!, l = -Math.sqrt(x * x + y * y + z * z); return new V3f(x / l, y / l, z / l); }
  /** The translation: the model origin of a model matrix. */
  getModelOrigin(): V3f { const d = this._data; return new V3f(d[3]!, d[7]!, d[11]!); }
  /** The p-norm: (|M00|^p + |M01|^p + ...)^(1/p). */
  norm(p: number): number { return S.normP(this._data, undefined, p); }
  distance1(b: M34f): number { return S.normP(this._data, b._data, 1); }
  distance2(b: M34f): number { return S.normP(this._data, b._data, 2); }
  /** The p-distance of the two matrices. */
  distance(b: M34f, p: number): number { return S.normP(this._data, b._data, p); }
  distanceMax(b: M34f): number { return S.absExtreme(this._data, b._data, true); }
  distanceMin(b: M34f): number { return S.absExtreme(this._data, b._data, false); }
  /** M * v; of a longer vector the components past the matrix's columns are kept as they are. */
  transform(v: V4f): V3f {
    return this.mul(v);
  }
  /** v * M, the vector transformed by the transposed matrix. */
  transposedTransform(v: V3f): V4f {
    const x = v._data, o = S.xform(this._data, 4, x, 3, 4, true, false);
    return new V4f(o[0]!, o[1]!, o[2]!, o[3]!);
  }
  /** Transforms a direction (the last component is taken as 0). */
  transformDir(v: V3f): V3f { const o = S.xform(this._data, 4, v._data, 3, 3, false, false); return new V3f(o[0]!, o[1]!, o[2]!); }
  /** Transforms a point (the last component is taken as 1); no perspective division. */
  transformPos(p: V3f): V3f { const o = S.xform(this._data, 4, p._data, 3, 3, false, true); return new V3f(o[0]!, o[1]!, o[2]!); }
  /** The product of the two matrices taken as 4x4 matrices with a last row (0, ..., 0, 1). */
  multiplyAffine(b: M34f): M34f {
    const m = new M34f(), a = this._data, o = b._data;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { let s = c === 3 ? a[r * 4 + c]! : 0; for (let j = 0; j < 3; j++) s += a[r * 4 + j]! * o[j * 4 + c]!; m._data[r * 4 + c] = s; }
    return m;
  }
  /** The index-th column. */
  column(index: number): V3f { return this.col(index); }
  allSmaller(o: M34f | number): boolean { return S.compare(this._data, o, true, (x, y) => x < y); }
  anySmaller(o: M34f | number): boolean { return S.compare(this._data, o, false, (x, y) => x < y); }
  allGreater(o: M34f | number): boolean { return S.compare(this._data, o, true, (x, y) => x > y); }
  anyGreater(o: M34f | number): boolean { return S.compare(this._data, o, false, (x, y) => x > y); }
  allSmallerOrEqual(o: M34f | number): boolean { return S.compare(this._data, o, true, (x, y) => x <= y); }
  anySmallerOrEqual(o: M34f | number): boolean { return S.compare(this._data, o, false, (x, y) => x <= y); }
  allGreaterOrEqual(o: M34f | number): boolean { return S.compare(this._data, o, true, (x, y) => x >= y); }
  anyGreaterOrEqual(o: M34f | number): boolean { return S.compare(this._data, o, false, (x, y) => x >= y); }
  allEqual(o: M34f | number): boolean { return S.compare(this._data, o, true, (x, y) => x === y); }
  anyEqual(o: M34f | number): boolean { return S.compare(this._data, o, false, (x, y) => x === y); }
  allDifferent(o: M34f | number): boolean { return S.compare(this._data, o, true, (x, y) => x !== y); }
  anyDifferent(o: M34f | number): boolean { return S.compare(this._data, o, false, (x, y) => x !== y); }
  /** -1, 0 or +1: the first differing element in row-major order decides. */
  lexicalCompare(o: M34f): number { for (let i = 0; i < 12; i++) { const a = this._data[i]!, b = o._data[i]!; if (a < b) return -1; if (a > b) return 1; } return 0; }
  static { const p = M34f.prototype as any, own = p.equals; p.equals = function (this: M34f, o: unknown) { return typeof o === "number" ? this._data.every((x) => x === o) : own.call(this, o); }; }
  // </generated>
}
