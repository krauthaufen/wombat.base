// M22d — 2x2 float64 matrix. Row-major storage.
// See m44f.ts for conventions.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2d } from "../vector/v2d.js";
import { initMatrix, type MatrixLike } from "./support.js";
// <generated imports>
import * as S from "./support.js";
import type { Rot2d } from "../rotation/rot2d.js";
import type { Scale2d } from "../trafo/scale2d.js";
import { V2i } from "../vector/v2i.js";
import { V3d } from "../vector/v3d.js";
import { V4d } from "../vector/v4d.js";
// </generated imports>

const ROWS = 2;
const COLS = 2;
const COMPONENT_COUNT = ROWS * COLS;
const BYTES = COMPONENT_COUNT * 8;

export class M22d {
  static readonly __aardworxMathBrand: "M22d" = "M22d";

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

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): M22d {
    const m = Object.create(M22d.prototype) as { _data: number[] };
    m._data = Array.from(new Float64Array(buffer, byteOffset, COMPONENT_COUNT));
    return m as M22d;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;
  static readonly rows = ROWS;
  static readonly cols = COLS;

  static readonly zero: M22d = new M22d();
  static readonly identity: M22d = (() => {
    const m = new M22d();
    m._data[0] = 1; m._data[3] = 1;
    return m;
  })();

  /** Build from a flat row-major array. */
  static fromArray(flat: ArrayLike<number>): M22d {
    const m = new M22d();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = flat[i]!;
    return m;
  }

  static diagonal(v: V2d): M22d {
    const m = new M22d();
    m._data[0] = v._data[0]!;
    m._data[3] = v._data[1]!;
    return m;
  }

  static copy(other: M22d): M22d {
    const m = new M22d();
    for (let _i = 0; _i < other._data.length; _i++) m._data[_i] = other._data[_i]!;
    return m;
  }

  // element accessors (row-major: index = r*2 + c)
  get M00(): number { return this._data[0]!; }   set M00(v: number) { this._data[0] = v; }
  get M01(): number { return this._data[1]!; }   set M01(v: number) { this._data[1] = v; }
  get M10(): number { return this._data[2]!; }   set M10(v: number) { this._data[2] = v; }
  get M11(): number { return this._data[3]!; }   set M11(v: number) { this._data[3] = v; }

  row(r: number): V2d {
    const o = r * COLS;
    return new V2d(this._data[o]!, this._data[o + 1]!);
  }

  col(c: number): V2d {
    return new V2d(this._data[0 * COLS + c]!, this._data[1 * COLS + c]!);
  }

  add(other: M22d): M22d {
    const m = new M22d();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! + other._data[i]!;
    return m;
  }

  sub(other: M22d): M22d {
    const m = new M22d();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! - other._data[i]!;
    return m;
  }

  neg(): M22d {
    const m = new M22d();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = -this._data[i]!;
    return m;
  }

  mul(scalar: number): M22d;
  mul(v: V2d): V2d;
  mul(other: M22d): M22d;
  mul(other: M22d | V2d | number): M22d | V2d {
    if (typeof other === "number") {
      const m = new M22d();
      for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! * other;
      return m;
    }
    if (other instanceof V2d) {
      const a = this._data;
      const x = other._data[0]!, y = other._data[1]!;
      return new V2d(a[0]! * x + a[1]! * y, a[2]! * x + a[3]! * y);
    }
    const a = this._data, b = other._data;
    const m = new M22d();
    const r = m._data;
    const a00 = a[0]!, a01 = a[1]!, a10 = a[2]!, a11 = a[3]!;
    const b00 = b[0]!, b01 = b[1]!, b10 = b[2]!, b11 = b[3]!;
    r[0] = a00 * b00 + a01 * b10;
    r[1] = a00 * b01 + a01 * b11;
    r[2] = a10 * b00 + a11 * b10;
    r[3] = a10 * b01 + a11 * b11;
    return m;
  }

  transpose(): M22d {
    const m = new M22d();
    m._data[0] = this._data[0]!;
    m._data[1] = this._data[2]!;
    m._data[2] = this._data[1]!;
    m._data[3] = this._data[3]!;
    return m;
  }

  determinant(): number {
    return this._data[0]! * this._data[3]! - this._data[1]! * this._data[2]!;
  }

  inverse(): M22d {
    const det = this.determinant();
    if (det === 0) throw new Error("[M22d] inverse: singular matrix");
    const inv = 1 / det;
    const m = new M22d();
    m._data[0] =  this._data[3]! * inv;
    m._data[1] = -this._data[1]! * inv;
    m._data[2] = -this._data[2]! * inv;
    m._data[3] =  this._data[0]! * inv;
    return m;
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof M22d)) return false;
    for (let i = 0; i < COMPONENT_COUNT; i++) {
      if (this._data[i] !== other._data[i]) return false;
    }
    return true;
  }

  approxEqual(other: M22d, eps: number): boolean {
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
    return `M22d(${Array.from(this._data).join(", ")})`;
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

  static addInto(a: M22d, b: M22d, target: M22d): M22d {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! + b._data[i]!;
    return target;
  }

  static subInto(a: M22d, b: M22d, target: M22d): M22d {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! - b._data[i]!;
    return target;
  }

  static mulInto(a: M22d, b: M22d, target: M22d): M22d;
  static mulInto(a: M22d, b: V2d, target: V2d): V2d;
  static mulInto(a: M22d, b: number, target: M22d): M22d;
  static mulInto(a: M22d, b: M22d | V2d | number, target: M22d | V2d): M22d | V2d {
    if (typeof b === "number") {
      const t = target as M22d;
      for (let i = 0; i < COMPONENT_COUNT; i++) t._data[i] = a._data[i]! * b;
      return t;
    }
    if (b instanceof V2d) {
      const t = target as V2d;
      const ad = a._data;
      const x = b._data[0]!, y = b._data[1]!;
      const r0 = ad[0]! * x + ad[1]! * y;
      const r1 = ad[2]! * x + ad[3]! * y;
      t._data[0] = r0; t._data[1] = r1;
      return t;
    }
    const t = target as M22d;
    const ad = a._data, bd = b._data;
    const a00 = ad[0]!, a01 = ad[1]!, a10 = ad[2]!, a11 = ad[3]!;
    const b00 = bd[0]!, b01 = bd[1]!, b10 = bd[2]!, b11 = bd[3]!;
    const r0 = a00 * b00 + a01 * b10;
    const r1 = a00 * b01 + a01 * b11;
    const r2 = a10 * b00 + a11 * b10;
    const r3 = a10 * b01 + a11 * b11;
    t._data[0] = r0; t._data[1] = r1; t._data[2] = r2; t._data[3] = r3;
    return t;
  }

  static copyInto(from: M22d, target: M22d): M22d {
    for (let _i = 0; _i < from._data.length; _i++) target._data[_i] = from._data[_i]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: M22d): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
  }
  "-="(o: M22d): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
    this._data[3]! -= o._data[3]!;
  }
  "*="(o: number): void {
    this._data[0]! *= o;
    this._data[1]! *= o;
    this._data[2]! *= o;
    this._data[3]! *= o;
  }
  // <generated by tools/mirror/gen-matrices.mjs: do not edit>
  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get elements(): number[] { return Array.from(this._data); }
  get rows(): V2d[] { return [this.row(0), this.row(1)]; }
  get columns(): V2d[] { return [this.col(0), this.col(1)]; }
  get r0(): V2d { return this.row(0); }   set r0(v: V2d) { this._data[0] = v._data[0]!; this._data[1] = v._data[1]!; }
  get r1(): V2d { return this.row(1); }   set r1(v: V2d) { this._data[2] = v._data[0]!; this._data[3] = v._data[1]!; }
  get c0(): V2d { return this.col(0); }   set c0(v: V2d) { this._data[0] = v._data[0]!; this._data[2] = v._data[1]!; }
  get c1(): V2d { return this.col(1); }   set c1(v: V2d) { this._data[1] = v._data[0]!; this._data[3] = v._data[1]!; }
  get diagonal(): V2d { const d = this._data; return new V2d(d[0]!, d[3]!); }
  get antiDiagonal(): V2d { const d = this._data; return new V2d(d[1]!, d[2]!); }
  get minElement(): number { let e = Infinity; for (let i = 0; i < 4; i++) e = Math.min(e, this._data[i]!); return e; }
  get maxElement(): number { let e = -Infinity; for (let i = 0; i < 4; i++) e = Math.max(e, this._data[i]!); return e; }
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
  static get dimensions(): V2i { return new V2i(2, 2); }
  get norm1(): number { return S.normP(this._data, undefined, 1); }
  get norm2(): number { return S.normP(this._data, undefined, 2); }
  get normMax(): number { return S.absExtreme(this._data, undefined, true); }
  get normMin(): number { return S.absExtreme(this._data, undefined, false); }
  /** The adjoint: the transposed matrix of cofactors. */
  get adjoint(): M22d { const m = new M22d(); S.adjoint(m._data, this._data, 2); return m; }
  get trace(): number { const d = this._data; return d[0]! + d[3]!; }
  get invertible(): boolean { return this.determinant() !== 0; }
  get singular(): boolean { return this.determinant() === 0; }
  get transposed(): M22d { return this.transpose(); }
  /** (rows, columns). */
  get dim(): V2i { return new V2i(2, 2); }
  get m00(): number { return this._data[0]!; }   set m00(v: number) { this._data[0] = v; }
  get m01(): number { return this._data[1]!; }   set m01(v: number) { this._data[1] = v; }
  get m10(): number { return this._data[2]!; }   set m10(v: number) { this._data[2] = v; }
  get m11(): number { return this._data[3]!; }   set m11(v: number) { this._data[3] = v; }
  static readonly rowCount = 2;
  static readonly columnCount = 2;
  static readonly elementCount = 4;
  /** A copy with every element replaced by f(element, row, column). */
  copy(f: (value: number, row: number, column: number) => number): M22d { const m = new M22d(); for (let i = 0; i < 4; i++) m._data[i] = f(this._data[i]!, (i / 2) | 0, i % 2); return m; }
  static fromCols(cols: ReadonlyArray<V2d>): M22d;
  static fromCols(c0: V2d, c1: V2d): M22d;
  static fromCols(...args: V2d[] | [ReadonlyArray<V2d>]): M22d {
    const cols = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V2d>;
    const m = new M22d();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) m._data[r * 2 + c] = cols[c]!._data[r]!;
    return m;
  }
  static fromRows(rows: ReadonlyArray<V2d>): M22d;
  static fromRows(r0: V2d, r1: V2d): M22d;
  static fromRows(...args: V2d[] | [ReadonlyArray<V2d>]): M22d {
    const rows = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V2d>;
    const m = new M22d();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) m._data[r * 2 + c] = rows[r]!._data[c]!;
    return m;
  }
  /** The diagonal from one value, from 2 values or from a vector; zero elsewhere. */
  static fromDiagonal(value: number): M22d;
  static fromDiagonal(m0: number, m1: number): M22d;
  static fromDiagonal(v: V2d): M22d;
  static fromDiagonal(...args: number[] | [V2d]): M22d { const v = S.values(args, 2); const m = new M22d(); for (let i = 0; i < 2; i++) m._data[i * 3] = v[i]!; return m; }
  /** The anti-diagonal (top right to bottom left) from one value, from 2 values or from a vector. */
  static fromAntiDiagonal(value: number): M22d;
  static fromAntiDiagonal(m0: number, m1: number): M22d;
  static fromAntiDiagonal(v: V2d): M22d;
  static fromAntiDiagonal(...args: number[] | [V2d]): M22d { const v = S.values(args, 2); const m = new M22d(); for (let i = 0; i < 2; i++) m._data[i * 2 + 1 - i] = v[i]!; return m; }
  /** A scaling matrix from factors, a vector or a Scale. */
  static scale(...args: number[] | [V2d | Scale2d]): M22d { const v = S.values(args, 2); const m = new M22d(); for (let i = 0; i < 2; i++) m._data[i * 3] = i < v.length ? v[i]! : 1; return m; }
  /** A rotation matrix: by an angle in radians (2D), from a Rot,. */
  static rotation(angleInRadians: number): M22d;
  static rotation(r: Rot2d): M22d;
  static rotation(a: number | Rot2d): M22d {
    const m = new M22d(); S.setIdentity(m._data, 2, 2);
    if (typeof a === "number") { S.setRotation2(m._data, 2, a); return m; }
    const q = S.comps(a);
    if (q.length === 1) { S.setRotation2(m._data, 2, q[0]!); return m; }
    return m;
  }
  static rotationInDegrees(a: number): M22d {
    return M22d.rotation(a * (Math.PI / 180));
  }
  static divideByInt(m: M22d, x: number): M22d { return S.elementwise(new M22d(), m, x, (a, b) => a / b); }
  static neg(a: M22d): M22d { return a.neg(); }
  static "+"(a: M22d, b: M22d): M22d;
  static "+"(a: M22d, b: number): M22d;
  static "+"(a: number, b: M22d): M22d;
  static "+"(a: M22d | number, b: M22d | number): M22d {
    if (a instanceof M22d && b instanceof M22d) return a.add(b);
    return S.elementwise(new M22d(), a, b, (x, y) => x + y);
  }
  static "-"(a: M22d, b: M22d): M22d;
  static "-"(a: M22d, b: number): M22d;
  static "-"(a: number, b: M22d): M22d;
  static "-"(a: M22d): M22d;
  static "-"(a: M22d | number, b?: M22d | number): M22d {
    if (b === undefined) return (a as M22d).neg();
    if (a instanceof M22d && b instanceof M22d) return a.sub(b);
    return S.elementwise(new M22d(), a, b, (x, y) => x - y);
  }
  static "%"(a: M22d, b: M22d): M22d;
  static "%"(a: M22d, b: number): M22d;
  static "%"(a: number, b: M22d): M22d;
  static "%"(a: M22d | number, b: M22d | number): M22d {
    return S.elementwise(new M22d(), a, b, (x, y) => x % y);
  }
  static "/"(a: M22d, b: M22d): M22d;
  static "/"(a: M22d, b: number): M22d;
  static "/"(a: number, b: M22d): M22d;
  static "/"(a: M22d | number, b: M22d | number): M22d {
    return S.elementwise(new M22d(), a, b, (x, y) => x / y);
  }
  static "*"(a: M22d, b: V2d): V2d;
  static "*"(a: M22d, b: M22d): M22d;
  static "*"(a: M22d, b: number): M22d;
  static "*"(a: number, b: M22d): M22d;
  static "*"(a: V2d, b: M22d): V2d;
  static "*"(a: M22d | number | V2d, b: M22d | V2d | number): M22d | V2d {
    if (typeof a === "number") return (b as M22d).mul(a);
    if (a instanceof M22d) {
      return (a as { mul(o: M22d | V2d | number): M22d | V2d }).mul(b as M22d | V2d | number);
    }
    const o = S.xform((b as M22d)._data, 2, a._data, 2, 2, true, false);
    return new V2d(o[0]!, o[1]!);
  }
  /** Whether all elements are equal; with a number, whether all elements equal it. */
  static "=="(a: M22d, b: M22d): boolean;
  static "=="(a: M22d, b: number): boolean;
  static "=="(a: number, b: M22d): boolean;
  static "=="(a: M22d | number, b: M22d | number): boolean { return typeof a === "number" ? S.compare((b as M22d)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y); }
  static "!="(a: M22d, b: M22d): boolean;
  static "!="(a: M22d, b: number): boolean;
  static "!="(a: number, b: M22d): boolean;
  static "!="(a: M22d | number, b: M22d | number): boolean { return !(typeof a === "number" ? S.compare((b as M22d)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y)); }
  /** Inverts in place by LU factorization; false, and nothing changed, when singular. */
  luInvert(): boolean { const x = S.luInverse(this._data, 2); if (x === undefined) return false; for (let i = 0; i < 4; i++) this._data[i] = x[i]!; return true; }
  /** The inverse by LU factorization (computed in double precision); the zero matrix when singular. */
  luInverse(): M22d { const x = S.luInverse(this._data, 2); const m = new M22d(); if (x !== undefined) for (let i = 0; i < 4; i++) m._data[i] = x[i]!; return m; }
  /** The element in row x, column y (as IMatrix.GetValue); also with a vector (x, y). */
  getValueAt(x: number | { x: number | bigint; y: number | bigint }, y?: number): number { return typeof x === "number" ? this._data[x * 2 + y!]! : this._data[Number(x.x) * 2 + Number(x.y)]!; }
  /** Sets the element in row x, column y (as IMatrix.SetValue); also with a vector (x, y). */
  setValue(value: number, x: number | { x: number; y: number }, y?: number): void { if (typeof x === "number") this._data[x * 2 + y!] = value; else this._data[x.x * 2 + x.y] = value; }
  /** Whether no element differs by more than epsilon (by default four machine epsilons). */
  approximateEquals(b: M22d, epsilon: number = S.TINY_D): boolean { return S.absExtreme(this._data, b._data, true) <= epsilon; }
  /** The (signed) angle in radians of a rotation matrix. */
  getRotation(): number { return Math.atan2(this._data[2]!, this._data[0]!); }
  /** The average length of the basis vectors. */
  getScale(): number { return (S.colLength(this._data, 2, 0, 2) + S.colLength(this._data, 2, 1, 2)) / 2; }
  /** The lengths of the basis vectors. */
  getScaleVector(): V2d { return new V2d(S.colLength(this._data, 2, 0, 2), S.colLength(this._data, 2, 1, 2)); }
  /** The p-norm: (|M00|^p + |M01|^p + ...)^(1/p). */
  norm(p: number): number { return S.normP(this._data, undefined, p); }
  distance1(b: M22d): number { return S.normP(this._data, b._data, 1); }
  distance2(b: M22d): number { return S.normP(this._data, b._data, 2); }
  /** The p-distance of the two matrices. */
  distance(b: M22d, p: number): number { return S.normP(this._data, b._data, p); }
  distanceMax(b: M22d): number { return S.absExtreme(this._data, b._data, true); }
  distanceMin(b: M22d): number { return S.absExtreme(this._data, b._data, false); }
  /** M * v; of a longer vector the components past the matrix's columns are kept as they are. */
  transform(v: V2d): V2d;
  transform(v: V3d): V3d;
  transform(v: V4d): V4d;
  transform(v: V2d | V3d | V4d): V2d | V3d | V4d {
    const x = v._data;
    if (x.length === 2) return this.mul(v as V2d);
    const o = S.xform(this._data, 2, x, 2, 2, false, false);
    if (x.length === 3) return new V3d(o[0]!, o[1]!, x[2]!);
    return new V4d(o[0]!, o[1]!, x[2]!, x[3]!);
  }
  /** v * M, the vector transformed by the transposed matrix; of a longer vector the further components are kept. */
  transposedTransform(v: V2d): V2d;
  transposedTransform(v: V3d): V3d;
  transposedTransform(v: V4d): V4d;
  transposedTransform(v: V2d | V3d | V4d): V2d | V3d | V4d {
    const x = v._data, o = S.xform(this._data, 2, x, 2, 2, true, false);
    if (x.length === 3) return new V3d(o[0]!, o[1]!, x[2]!);
    if (x.length === 4) return new V4d(o[0]!, o[1]!, x[2]!, x[3]!);
    return new V2d(o[0]!, o[1]!);
  }
  /** The element left when the row and the column are deleted. */
  minor(row: number, column: number): number { return this._data[(1 - row) * 2 + (1 - column)]!; }
  /** The index-th column. */
  column(index: number): V2d { return this.col(index); }
  isIdentity(epsilon: number = S.TINY_D): boolean { return S.isIdentity(this._data, 2, epsilon); }
  /** Whether M * M^T is the identity (within epsilon). */
  isOrthonormal(epsilon: number = S.TINY_D): boolean { return S.isIdentity(S.gram(this._data, 2), 2, epsilon); }
  /** Whether all off-diagonal elements of M * M^T are zero (within epsilon). */
  isOrthogonal(epsilon: number = S.TINY_D): boolean { const g = S.gram(this._data, 2); for (let i = 0; i < 2; i++) g[i * 3] = 1; return S.isIdentity(g, 2, epsilon); }
  allSmaller(o: M22d | number): boolean { return S.compare(this._data, o, true, (x, y) => x < y); }
  anySmaller(o: M22d | number): boolean { return S.compare(this._data, o, false, (x, y) => x < y); }
  allGreater(o: M22d | number): boolean { return S.compare(this._data, o, true, (x, y) => x > y); }
  anyGreater(o: M22d | number): boolean { return S.compare(this._data, o, false, (x, y) => x > y); }
  allSmallerOrEqual(o: M22d | number): boolean { return S.compare(this._data, o, true, (x, y) => x <= y); }
  anySmallerOrEqual(o: M22d | number): boolean { return S.compare(this._data, o, false, (x, y) => x <= y); }
  allGreaterOrEqual(o: M22d | number): boolean { return S.compare(this._data, o, true, (x, y) => x >= y); }
  anyGreaterOrEqual(o: M22d | number): boolean { return S.compare(this._data, o, false, (x, y) => x >= y); }
  allEqual(o: M22d | number): boolean { return S.compare(this._data, o, true, (x, y) => x === y); }
  anyEqual(o: M22d | number): boolean { return S.compare(this._data, o, false, (x, y) => x === y); }
  allDifferent(o: M22d | number): boolean { return S.compare(this._data, o, true, (x, y) => x !== y); }
  anyDifferent(o: M22d | number): boolean { return S.compare(this._data, o, false, (x, y) => x !== y); }
  /** -1, 0 or +1: the first differing element in row-major order decides. */
  lexicalCompare(o: M22d): number { for (let i = 0; i < 4; i++) { const a = this._data[i]!, b = o._data[i]!; if (a < b) return -1; if (a > b) return 1; } return 0; }
  /** The columns orthogonalized (modified Gram-Schmidt with a second pass). */
  orthogonalized(): M22d { const m = M22d.copy(this); S.orthogonalize(m._data, 2, false); return m; }
  /** The columns orthonormalized (modified Gram-Schmidt with a second pass). */
  orthonormalized(): M22d { const m = M22d.copy(this); S.orthogonalize(m._data, 2, true); return m; }
  static { const p = M22d.prototype as any, own = p.equals; p.equals = function (this: M22d, o: unknown) { return typeof o === "number" ? this._data.every((x) => x === o) : own.call(this, o); }; }
  // </generated>
}
