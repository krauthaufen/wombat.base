// M23f — 2 rows x 3 cols float32 matrix. Row-major storage.
// Notation matches Aardvark.Base: M{rows}{cols}{elem}.
// See m44f.ts for conventions.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V3f } from "../vector/v3f.js";
import { V2f } from "../vector/v2f.js";
import { M32f } from "./m32f.js";
import { initMatrix, type HasData, type MatrixLike } from "./support.js";
// <generated imports>
import * as S from "./support.js";
import { M22f } from "./m22f.js";
import { M23d } from "./m23d.js";
import { M33f } from "./m33f.js";
import type { Rot2f } from "../rotation/rot2f.js";
import type { Shift2f } from "../trafo/shift2f.js";
import { V2i } from "../vector/v2i.js";
import { V4f } from "../vector/v4f.js";
// </generated imports>

const ROWS = 2;
const COLS = 3;
const COMPONENT_COUNT = ROWS * COLS;
const BYTES = COMPONENT_COUNT * 4;

export class M23f {
  static readonly __aardworxMathBrand: "M23f" = "M23f";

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
  /** From a 2x2 matrix and the last column. */
  constructor(m: MatrixLike, v: HasData);
  constructor(...args: unknown[]) {
    this._data = new Float32Array(COMPONENT_COUNT);
    if (args.length > 0) initMatrix(this._data, ROWS, COLS, args);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): M23f {
    const m = Object.create(M23f.prototype) as { _data: Float32Array };
    m._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return m as M23f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;
  static readonly rows = ROWS;
  static readonly cols = COLS;

  static readonly zero: M23f = new M23f();

  /** Build from a flat row-major array. */
  static fromArray(flat: ArrayLike<number>): M23f {
    const m = new M23f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = flat[i]!;
    return m;
  }

  static copy(other: M23f): M23f {
    const m = new M23f();
    m._data.set(other._data);
    return m;
  }

  // element accessors (row-major: index = r*3 + c)
  get M00(): number { return this._data[0]!; }   set M00(v: number) { this._data[0] = v; }
  get M01(): number { return this._data[1]!; }   set M01(v: number) { this._data[1] = v; }
  get M02(): number { return this._data[2]!; }   set M02(v: number) { this._data[2] = v; }
  get M10(): number { return this._data[3]!; }   set M10(v: number) { this._data[3] = v; }
  get M11(): number { return this._data[4]!; }   set M11(v: number) { this._data[4] = v; }
  get M12(): number { return this._data[5]!; }   set M12(v: number) { this._data[5] = v; }

  /** Returns row r as a V3f (length = cols). */
  row(r: number): V3f {
    const o = r * COLS;
    return new V3f(this._data[o + 0]!, this._data[o + 1]!, this._data[o + 2]!);
  }

  /** Returns column c as a V2f (length = rows). */
  col(c: number): V2f {
    return new V2f(this._data[0 + c]!, this._data[3 + c]!);
  }

  add(other: M23f): M23f {
    const m = new M23f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! + other._data[i]!;
    return m;
  }

  sub(other: M23f): M23f {
    const m = new M23f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! - other._data[i]!;
    return m;
  }

  neg(): M23f {
    const m = new M23f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = -this._data[i]!;
    return m;
  }

  mul(scalar: number): M23f;
  mul(v: V3f): V2f;
  mul(other: V3f | number): M23f | V2f {
    if (typeof other === "number") {
      const m = new M23f();
      for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! * other;
      return m;
    }
    const a = this._data;
    const x = other._data[0]!, y = other._data[1]!, z = other._data[2]!;
    return new V2f(
      a[0]! * x + a[1]! * y + a[2]! * z,
      a[3]! * x + a[4]! * y + a[5]! * z,
    );
  }

  transpose(): M32f {
    const out = new M32f();
    const a = this._data, r = out._data;
    // dst M32f has 3 rows, 2 cols; row-major dst index = row * 2 + col_dst.
    // src element at (row_src, col_src) -> dst at (col_src, row_src).
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        r[col * 2 + row] = a[row * 3 + col]!;
      }
    }
    return out;
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof M23f)) return false;
    for (let i = 0; i < COMPONENT_COUNT; i++) {
      if (this._data[i] !== other._data[i]) return false;
    }
    return true;
  }

  approxEqual(other: M23f, eps: number): boolean {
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
    return `M23f(${Array.from(this._data).join(", ")})`;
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

  static addInto(a: M23f, b: M23f, target: M23f): M23f {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! + b._data[i]!;
    return target;
  }

  static subInto(a: M23f, b: M23f, target: M23f): M23f {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! - b._data[i]!;
    return target;
  }

  static mulInto(a: M23f, b: V3f, target: V2f): V2f;
  static mulInto(a: M23f, b: number, target: M23f): M23f;
  static mulInto(a: M23f, b: V3f | number, target: M23f | V2f): M23f | V2f {
    if (typeof b === "number") {
      const t = target as M23f;
      for (let i = 0; i < COMPONENT_COUNT; i++) t._data[i] = a._data[i]! * b;
      return t;
    }
    const t = target as V2f;
    const ad = a._data;
    const x = b._data[0]!, y = b._data[1]!, z = b._data[2]!;
    const r0 = ad[0]! * x + ad[1]! * y + ad[2]! * z;
    const r1 = ad[3]! * x + ad[4]! * y + ad[5]! * z;
    t._data[0] = r0; t._data[1] = r1;
    return t;
  }

  static copyInto(from: M23f, target: M23f): M23f {
    target._data.set(from._data);
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: M23f): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
    this._data[4]! += o._data[4]!;
    this._data[5]! += o._data[5]!;
  }
  "-="(o: M23f): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
    this._data[3]! -= o._data[3]!;
    this._data[4]! -= o._data[4]!;
    this._data[5]! -= o._data[5]!;
  }
  "*="(o: number): void {
    this._data[0]! *= o;
    this._data[1]! *= o;
    this._data[2]! *= o;
    this._data[3]! *= o;
    this._data[4]! *= o;
    this._data[5]! *= o;
  }
  // <generated by tools/mirror/gen-matrices.mjs: do not edit>
  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get elements(): number[] { return Array.from(this._data); }
  get rows(): V3f[] { return [this.row(0), this.row(1)]; }
  get columns(): V2f[] { return [this.col(0), this.col(1), this.col(2)]; }
  get r0(): V3f { return this.row(0); }   set r0(v: V3f) { this._data[0] = v._data[0]!; this._data[1] = v._data[1]!; this._data[2] = v._data[2]!; }
  get r1(): V3f { return this.row(1); }   set r1(v: V3f) { this._data[3] = v._data[0]!; this._data[4] = v._data[1]!; this._data[5] = v._data[2]!; }
  get c0(): V2f { return this.col(0); }   set c0(v: V2f) { this._data[0] = v._data[0]!; this._data[3] = v._data[1]!; }
  get c1(): V2f { return this.col(1); }   set c1(v: V2f) { this._data[1] = v._data[0]!; this._data[4] = v._data[1]!; }
  get c2(): V2f { return this.col(2); }   set c2(v: V2f) { this._data[2] = v._data[0]!; this._data[5] = v._data[1]!; }
  get diagonal(): V2f { const d = this._data; return new V2f(d[0]!, d[4]!); }
  get minElement(): number { let e = Infinity; for (let i = 0; i < 6; i++) e = Math.min(e, this._data[i]!); return e; }
  get maxElement(): number { let e = -Infinity; for (let i = 0; i < 6; i++) e = Math.max(e, this._data[i]!); return e; }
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
  static get dimensions(): V2i { return new V2i(2, 3); }
  get norm1(): number { return S.normP(this._data, undefined, 1); }
  get norm2(): number { return S.normP(this._data, undefined, 2); }
  get normMax(): number { return S.absExtreme(this._data, undefined, true); }
  get normMin(): number { return S.absExtreme(this._data, undefined, false); }
  /** (rows, columns). */
  get dim(): V2i { return new V2i(2, 3); }
  get m00(): number { return this._data[0]!; }   set m00(v: number) { this._data[0] = v; }
  get m01(): number { return this._data[1]!; }   set m01(v: number) { this._data[1] = v; }
  get m02(): number { return this._data[2]!; }   set m02(v: number) { this._data[2] = v; }
  get m10(): number { return this._data[3]!; }   set m10(v: number) { this._data[3] = v; }
  get m11(): number { return this._data[4]!; }   set m11(v: number) { this._data[4] = v; }
  get m12(): number { return this._data[5]!; }   set m12(v: number) { this._data[5] = v; }
  static readonly rowCount = 2;
  static readonly columnCount = 3;
  static readonly elementCount = 6;
  /** A copy with every element replaced by f(element, row, column). */
  copy(f: (value: number, row: number, column: number) => number): M23f { const m = new M23f(); for (let i = 0; i < 6; i++) m._data[i] = f(this._data[i]!, (i / 3) | 0, i % 3); return m; }
  static fromCols(cols: ReadonlyArray<V2f>): M23f;
  static fromCols(c0: V2f, c1: V2f, c2: V2f): M23f;
  static fromCols(...args: V2f[] | [ReadonlyArray<V2f>]): M23f {
    const cols = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V2f>;
    const m = new M23f();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) m._data[r * 3 + c] = cols[c]!._data[r]!;
    return m;
  }
  static fromRows(rows: ReadonlyArray<V3f>): M23f;
  static fromRows(r0: V3f, r1: V3f): M23f;
  static fromRows(...args: V3f[] | [ReadonlyArray<V3f>]): M23f {
    const rows = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V3f>;
    const m = new M23f();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) m._data[r * 3 + c] = rows[r]!._data[c]!;
    return m;
  }
  /** The diagonal from one value, from 2 values or from a vector; zero elsewhere. */
  static fromDiagonal(value: number): M23f;
  static fromDiagonal(m0: number, m1: number): M23f;
  static fromDiagonal(v: V2f): M23f;
  static fromDiagonal(...args: number[] | [V2f]): M23f { const v = S.values(args, 2); const m = new M23f(); for (let i = 0; i < 2; i++) m._data[i * 4] = v[i]!; return m; }
  /** The identity with the translation in the last column: from 2 numbers, a vector or a Shift. */
  static translation(v: V2f | Shift2f): M23f;
  static translation(t0: number, t1: number): M23f;
  static translation(...args: number[] | [V2f | Shift2f]): M23f { const t = S.values(args, 2); const m = new M23f(); S.setIdentity(m._data, 2, 3); for (let i = 0; i < 2; i++) m._data[i * 3 + 2] = t[i]!; return m; }
  /** A rotation matrix: by an angle in radians (2D), from a Rot,. */
  static rotation(angleInRadians: number): M23f;
  static rotation(r: Rot2f): M23f;
  static rotation(a: number | Rot2f): M23f {
    const m = new M23f(); S.setIdentity(m._data, 2, 3);
    if (typeof a === "number") { S.setRotation2(m._data, 3, a); return m; }
    const q = S.comps(a);
    if (q.length === 1) { S.setRotation2(m._data, 3, q[0]!); return m; }
    return m;
  }
  static rotationInDegrees(a: number): M23f {
    return M23f.rotation(a * (Math.PI / 180));
  }
  static divideByInt(m: M23f, x: number): M23f { return S.elementwise(new M23f(), m, x, (a, b) => a / b); }
  static neg(a: M23f): M23f { return a.neg(); }
  static "+"(a: M23f, b: M23f): M23f;
  static "+"(a: M23f, b: number): M23f;
  static "+"(a: number, b: M23f): M23f;
  static "+"(a: M23f, b: M23d): M23d;
  static "+"(a: M23f | number, b: M23f | number | M23d): M23f | M23d {
    if (a instanceof M23f && b instanceof M23f) return a.add(b);
    if (b instanceof M23d) return S.elementwise(new M23d(), a, b, (x, y) => x + y);
    return S.elementwise(new M23f(), a, b, (x, y) => x + y);
  }
  static "-"(a: M23f, b: M23f): M23f;
  static "-"(a: M23f, b: number): M23f;
  static "-"(a: number, b: M23f): M23f;
  static "-"(a: M23f, b: M23d): M23d;
  static "-"(a: M23f): M23f;
  static "-"(a: M23f | number, b?: M23f | number | M23d): M23f | M23d {
    if (b === undefined) return (a as M23f).neg();
    if (a instanceof M23f && b instanceof M23f) return a.sub(b);
    if (b instanceof M23d) return S.elementwise(new M23d(), a, b, (x, y) => x - y);
    return S.elementwise(new M23f(), a, b, (x, y) => x - y);
  }
  static "%"(a: M23f, b: M23f): M23f;
  static "%"(a: M23f, b: number): M23f;
  static "%"(a: number, b: M23f): M23f;
  static "%"(a: M23f, b: M23d): M23d;
  static "%"(a: M23f | number, b: M23f | number | M23d): M23f | M23d {
    if (b instanceof M23d) return S.elementwise(new M23d(), a, b, (x, y) => x % y);
    return S.elementwise(new M23f(), a, b, (x, y) => x % y);
  }
  static "/"(a: M23f, b: M23f): M23f;
  static "/"(a: M23f, b: number): M23f;
  static "/"(a: number, b: M23f): M23f;
  static "/"(a: M23f, b: M23d): M23d;
  static "/"(a: M23f | number, b: M23f | number | M23d): M23f | M23d {
    if (b instanceof M23d) return S.elementwise(new M23d(), a, b, (x, y) => x / y);
    return S.elementwise(new M23f(), a, b, (x, y) => x / y);
  }
  static "*"(a: M23f, b: V3f): V2f;
  static "*"(a: M23f, b: number): M23f;
  static "*"(a: number, b: M23f): M23f;
  static "*"(a: V2f, b: M23f): V3f;
  static "*"(a: M23f, b: M33f): M23f;
  static "*"(a: M22f, b: M23f): M23f;
  static "*"(a: M23f | number | V2f | M22f, b: M23f | V3f | number | M33f): M23f | V2f | V3f {
    if (typeof a === "number") return (b as M23f).mul(a);
    if (a instanceof M23f) {
      if (b instanceof M33f) { const m = new M23f(); S.matMul(m._data, a._data, 2, 3, b._data, 3); return m; }
      return (a as { mul(o: V3f | number): M23f | V2f }).mul(b as V3f | number);
    }
    if (a instanceof M22f) { const m = new M23f(); S.matMul(m._data, a._data, 2, 2, (b as M23f)._data, 3); return m; }
    const o = S.xform((b as M23f)._data, 3, a._data, 2, 3, true, false);
    return new V3f(o[0]!, o[1]!, o[2]!);
  }
  /** Whether all elements are equal; with a number, whether all elements equal it. */
  static "=="(a: M23f, b: M23f): boolean;
  static "=="(a: M23f, b: number): boolean;
  static "=="(a: number, b: M23f): boolean;
  static "=="(a: M23f | number, b: M23f | number): boolean { return typeof a === "number" ? S.compare((b as M23f)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y); }
  static "!="(a: M23f, b: M23f): boolean;
  static "!="(a: M23f, b: number): boolean;
  static "!="(a: number, b: M23f): boolean;
  static "!="(a: M23f | number, b: M23f | number): boolean { return !(typeof a === "number" ? S.compare((b as M23f)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y)); }
  /** The element in row x, column y (as IMatrix.GetValue); also with a vector (x, y). */
  getValueAt(x: number | { x: number | bigint; y: number | bigint }, y?: number): number { return typeof x === "number" ? this._data[x * 3 + y!]! : this._data[Number(x.x) * 3 + Number(x.y)]!; }
  /** Sets the element in row x, column y (as IMatrix.SetValue); also with a vector (x, y). */
  setValue(value: number, x: number | { x: number; y: number }, y?: number): void { if (typeof x === "number") this._data[x * 3 + y!] = value; else this._data[x.x * 3 + x.y] = value; }
  /** Whether no element differs by more than epsilon (by default four machine epsilons). */
  approximateEquals(b: M23f, epsilon: number = S.TINY_F): boolean { return S.absExtreme(this._data, b._data, true) <= epsilon; }
  /** The (signed) angle in radians of a rotation matrix. */
  getRotation(): number { return Math.atan2(this._data[3]!, this._data[0]!); }
  /** The average length of the basis vectors. */
  getScale(): number { return (S.colLength(this._data, 3, 0, 2) + S.colLength(this._data, 3, 1, 2)) / 2; }
  /** The lengths of the basis vectors. */
  getScaleVector(): V2f { return new V2f(S.colLength(this._data, 3, 0, 2), S.colLength(this._data, 3, 1, 2)); }
  /** The p-norm: (|M00|^p + |M01|^p + ...)^(1/p). */
  norm(p: number): number { return S.normP(this._data, undefined, p); }
  distance1(b: M23f): number { return S.normP(this._data, b._data, 1); }
  distance2(b: M23f): number { return S.normP(this._data, b._data, 2); }
  /** The p-distance of the two matrices. */
  distance(b: M23f, p: number): number { return S.normP(this._data, b._data, p); }
  distanceMax(b: M23f): number { return S.absExtreme(this._data, b._data, true); }
  distanceMin(b: M23f): number { return S.absExtreme(this._data, b._data, false); }
  /** M * v; of a longer vector the components past the matrix's columns are kept as they are. */
  transform(v: V3f): V2f;
  transform(v: V4f): V3f;
  transform(v: V3f | V4f): V2f | V3f {
    const x = v._data;
    if (x.length === 3) return this.mul(v as V3f);
    const o = S.xform(this._data, 3, x, 3, 2, false, false);
    return new V3f(o[0]!, o[1]!, x[3]!);
  }
  /** v * M, the vector transformed by the transposed matrix. */
  transposedTransform(v: V2f): V3f {
    const x = v._data, o = S.xform(this._data, 3, x, 2, 3, true, false);
    return new V3f(o[0]!, o[1]!, o[2]!);
  }
  /** Transforms a direction (the last component is taken as 0). */
  transformDir(v: V2f): V2f { const o = S.xform(this._data, 3, v._data, 2, 2, false, false); return new V2f(o[0]!, o[1]!); }
  /** Transforms a point (the last component is taken as 1); no perspective division. */
  transformPos(p: V2f): V2f { const o = S.xform(this._data, 3, p._data, 2, 2, false, true); return new V2f(o[0]!, o[1]!); }
  /** The product of the two matrices taken as 3x3 matrices with a last row (0, ..., 0, 1). */
  multiplyAffine(b: M23f): M23f {
    const m = new M23f(), a = this._data, o = b._data;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { let s = c === 2 ? a[r * 3 + c]! : 0; for (let j = 0; j < 2; j++) s += a[r * 3 + j]! * o[j * 3 + c]!; m._data[r * 3 + c] = s; }
    return m;
  }
  /** The index-th column. */
  column(index: number): V2f { return this.col(index); }
  allSmaller(o: M23f | number): boolean { return S.compare(this._data, o, true, (x, y) => x < y); }
  anySmaller(o: M23f | number): boolean { return S.compare(this._data, o, false, (x, y) => x < y); }
  allGreater(o: M23f | number): boolean { return S.compare(this._data, o, true, (x, y) => x > y); }
  anyGreater(o: M23f | number): boolean { return S.compare(this._data, o, false, (x, y) => x > y); }
  allSmallerOrEqual(o: M23f | number): boolean { return S.compare(this._data, o, true, (x, y) => x <= y); }
  anySmallerOrEqual(o: M23f | number): boolean { return S.compare(this._data, o, false, (x, y) => x <= y); }
  allGreaterOrEqual(o: M23f | number): boolean { return S.compare(this._data, o, true, (x, y) => x >= y); }
  anyGreaterOrEqual(o: M23f | number): boolean { return S.compare(this._data, o, false, (x, y) => x >= y); }
  allEqual(o: M23f | number): boolean { return S.compare(this._data, o, true, (x, y) => x === y); }
  anyEqual(o: M23f | number): boolean { return S.compare(this._data, o, false, (x, y) => x === y); }
  allDifferent(o: M23f | number): boolean { return S.compare(this._data, o, true, (x, y) => x !== y); }
  anyDifferent(o: M23f | number): boolean { return S.compare(this._data, o, false, (x, y) => x !== y); }
  /** -1, 0 or +1: the first differing element in row-major order decides. */
  lexicalCompare(o: M23f): number { for (let i = 0; i < 6; i++) { const a = this._data[i]!, b = o._data[i]!; if (a < b) return -1; if (a > b) return 1; } return 0; }
  static { const p = M23f.prototype as any, own = p.equals; p.equals = function (this: M23f, o: unknown) { return typeof o === "number" ? this._data.every((x) => x === o) : own.call(this, o); }; }
  // </generated>
}
