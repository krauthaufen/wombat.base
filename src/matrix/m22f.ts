// M22f — 2x2 float32 matrix. Row-major storage.
// See m44f.ts for conventions.

import { combineHash, hashNumber } from "../internal/hash.js";
import { unpackVecs } from "../internal/varargs.js";
import { V2f } from "../vector/v2f.js";
import { initMatrix, type MatrixLike } from "./support.js";
// <generated imports>
import * as S from "./support.js";
import { M22d } from "./m22d.js";
import type { Rot2f } from "../rotation/rot2f.js";
import type { Scale2f } from "../trafo/scale2f.js";
import { V2i } from "../vector/v2i.js";
import { V3f } from "../vector/v3f.js";
import { V4f } from "../vector/v4f.js";
// </generated imports>

const ROWS = 2;
const COLS = 2;
const COMPONENT_COUNT = ROWS * COLS;
const BYTES = COMPONENT_COUNT * 4;

export class M22f {
  static readonly __aardworxMathBrand: "M22f" = "M22f";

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

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): M22f {
    const m = Object.create(M22f.prototype) as { _data: Float32Array };
    m._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return m as M22f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;
  static readonly rows = ROWS;
  static readonly cols = COLS;

  static readonly zero: M22f = new M22f();
  static readonly identity: M22f = (() => {
    const m = new M22f();
    m._data[0] = 1; m._data[3] = 1;
    return m;
  })();

  /** Build from a flat row-major array. */
  static fromArray(flat: ArrayLike<number>): M22f {
    const m = new M22f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = flat[i]!;
    return m;
  }

  static diagonal(v: V2f): M22f {
    const m = new M22f();
    m._data[0] = v._data[0]!;
    m._data[3] = v._data[1]!;
    return m;
  }

  static copy(other: M22f): M22f {
    const m = new M22f();
    m._data.set(other._data);
    return m;
  }

  // element accessors (row-major: index = r*2 + c)
  get M00(): number { return this._data[0]!; }   set M00(v: number) { this._data[0] = v; }
  get M01(): number { return this._data[1]!; }   set M01(v: number) { this._data[1] = v; }
  get M10(): number { return this._data[2]!; }   set M10(v: number) { this._data[2] = v; }
  get M11(): number { return this._data[3]!; }   set M11(v: number) { this._data[3] = v; }

  row(r: number): V2f {
    const o = r * COLS;
    return new V2f(this._data[o]!, this._data[o + 1]!);
  }

  col(c: number): V2f {
    return new V2f(this._data[0 * COLS + c]!, this._data[1 * COLS + c]!);
  }

  // Direct row/column accessors. `R0` / `C0` etc. are recognised by
  // the wombat.shader frontend and lower to `MatrixRow`/`MatrixCol`
  // IR. WGSL/GLSL emit accounts for the row-major-on-GPU upload
  // convention so a CPU `m.R0` and a shader `m.R0` resolve to the
  // same numerical row in both worlds.
  get R0(): V2f { return this.row(0); }
  get R1(): V2f { return this.row(1); }
  get C0(): V2f { return this.col(0); }
  get C1(): V2f { return this.col(1); }

  add(other: M22f): M22f {
    const m = new M22f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! + other._data[i]!;
    return m;
  }

  sub(other: M22f): M22f {
    const m = new M22f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! - other._data[i]!;
    return m;
  }

  neg(): M22f {
    const m = new M22f();
    for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = -this._data[i]!;
    return m;
  }

  mul(scalar: number): M22f;
  mul(v: V2f): V2f;
  mul(other: M22f): M22f;
  mul(other: M22f | V2f | number): M22f | V2f {
    if (typeof other === "number") {
      const m = new M22f();
      for (let i = 0; i < COMPONENT_COUNT; i++) m._data[i] = this._data[i]! * other;
      return m;
    }
    if (other instanceof V2f) {
      const a = this._data;
      const x = other._data[0]!, y = other._data[1]!;
      return new V2f(a[0]! * x + a[1]! * y, a[2]! * x + a[3]! * y);
    }
    const a = this._data, b = other._data;
    const m = new M22f();
    const r = m._data;
    // r[r*2+k] = sum_c a[r*2+c] * b[c*2+k]
    const a00 = a[0]!, a01 = a[1]!, a10 = a[2]!, a11 = a[3]!;
    const b00 = b[0]!, b01 = b[1]!, b10 = b[2]!, b11 = b[3]!;
    r[0] = a00 * b00 + a01 * b10;
    r[1] = a00 * b01 + a01 * b11;
    r[2] = a10 * b00 + a11 * b10;
    r[3] = a10 * b01 + a11 * b11;
    return m;
  }

  transpose(): M22f {
    const m = new M22f();
    m._data[0] = this._data[0]!;
    m._data[1] = this._data[2]!;
    m._data[2] = this._data[1]!;
    m._data[3] = this._data[3]!;
    return m;
  }

  determinant(): number {
    // M00*M11 - M01*M10
    return this._data[0]! * this._data[3]! - this._data[1]! * this._data[2]!;
  }

  inverse(): M22f {
    const det = this.determinant();
    if (det === 0) throw new Error("[M22f] inverse: singular matrix");
    const inv = 1 / det;
    const m = new M22f();
    // inverse = (1/det) * [[ M11, -M01], [-M10, M00]]
    m._data[0] =  this._data[3]! * inv;
    m._data[1] = -this._data[1]! * inv;
    m._data[2] = -this._data[2]! * inv;
    m._data[3] =  this._data[0]! * inv;
    return m;
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof M22f)) return false;
    for (let i = 0; i < COMPONENT_COUNT; i++) {
      if (this._data[i] !== other._data[i]) return false;
    }
    return true;
  }

  approxEqual(other: M22f, eps: number): boolean {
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
    return `M22f(${Array.from(this._data).join(", ")})`;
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

  static addInto(a: M22f, b: M22f, target: M22f): M22f {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! + b._data[i]!;
    return target;
  }

  static subInto(a: M22f, b: M22f, target: M22f): M22f {
    for (let i = 0; i < COMPONENT_COUNT; i++) target._data[i] = a._data[i]! - b._data[i]!;
    return target;
  }

  static mulInto(a: M22f, b: M22f, target: M22f): M22f;
  static mulInto(a: M22f, b: V2f, target: V2f): V2f;
  static mulInto(a: M22f, b: number, target: M22f): M22f;
  static mulInto(a: M22f, b: M22f | V2f | number, target: M22f | V2f): M22f | V2f {
    if (typeof b === "number") {
      const t = target as M22f;
      for (let i = 0; i < COMPONENT_COUNT; i++) t._data[i] = a._data[i]! * b;
      return t;
    }
    if (b instanceof V2f) {
      const t = target as V2f;
      const ad = a._data;
      const x = b._data[0]!, y = b._data[1]!;
      const r0 = ad[0]! * x + ad[1]! * y;
      const r1 = ad[2]! * x + ad[3]! * y;
      t._data[0] = r0; t._data[1] = r1;
      return t;
    }
    const t = target as M22f;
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

  static copyInto(from: M22f, target: M22f): M22f {
    target._data.set(from._data);
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: M22f): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
  }
  "-="(o: M22f): void {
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
  get rows(): V2f[] { return [this.row(0), this.row(1)]; }
  get columns(): V2f[] { return [this.col(0), this.col(1)]; }
  get r0(): V2f { return this.row(0); }   set r0(v: V2f) { this._data[0] = v._data[0]!; this._data[1] = v._data[1]!; }
  get r1(): V2f { return this.row(1); }   set r1(v: V2f) { this._data[2] = v._data[0]!; this._data[3] = v._data[1]!; }
  get c0(): V2f { return this.col(0); }   set c0(v: V2f) { this._data[0] = v._data[0]!; this._data[2] = v._data[1]!; }
  get c1(): V2f { return this.col(1); }   set c1(v: V2f) { this._data[1] = v._data[0]!; this._data[3] = v._data[1]!; }
  get diagonal(): V2f { const d = this._data; return new V2f(d[0]!, d[3]!); }
  get antiDiagonal(): V2f { const d = this._data; return new V2f(d[1]!, d[2]!); }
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
  static get dimensions(): V2i { return new V2i(2, 2); }
  get norm1(): number { return S.normP(this._data, undefined, 1); }
  get norm2(): number { return S.normP(this._data, undefined, 2); }
  get normMax(): number { return S.absExtreme(this._data, undefined, true); }
  get normMin(): number { return S.absExtreme(this._data, undefined, false); }
  /** The adjoint: the transposed matrix of cofactors. */
  get adjoint(): M22f { const m = new M22f(); S.adjoint(m._data, this._data, 2); return m; }
  get trace(): number { const d = this._data; return d[0]! + d[3]!; }
  get invertible(): boolean { return this.determinant() !== 0; }
  get singular(): boolean { return this.determinant() === 0; }
  get transposed(): M22f { return this.transpose(); }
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
  copy(f: (value: number, row: number, column: number) => number): M22f { const m = new M22f(); for (let i = 0; i < 4; i++) m._data[i] = f(this._data[i]!, (i / 2) | 0, i % 2); return m; }
  static fromCols(cols: ReadonlyArray<V2f>): M22f;
  static fromCols(c0: V2f, c1: V2f): M22f;
  static fromCols(...args: V2f[] | [ReadonlyArray<V2f>]): M22f {
    const cols = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V2f>;
    const m = new M22f();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) m._data[r * 2 + c] = cols[c]!._data[r]!;
    return m;
  }
  static fromRows(rows: ReadonlyArray<V2f>): M22f;
  static fromRows(r0: V2f, r1: V2f): M22f;
  static fromRows(...args: V2f[] | [ReadonlyArray<V2f>]): M22f {
    const rows = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<V2f>;
    const m = new M22f();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) m._data[r * 2 + c] = rows[r]!._data[c]!;
    return m;
  }
  /** The diagonal from one value, from 2 values or from a vector; zero elsewhere. */
  static fromDiagonal(value: number): M22f;
  static fromDiagonal(m0: number, m1: number): M22f;
  static fromDiagonal(v: V2f): M22f;
  static fromDiagonal(...args: number[] | [V2f]): M22f { const v = S.values(args, 2); const m = new M22f(); for (let i = 0; i < 2; i++) m._data[i * 3] = v[i]!; return m; }
  /** The anti-diagonal (top right to bottom left) from one value, from 2 values or from a vector. */
  static fromAntiDiagonal(value: number): M22f;
  static fromAntiDiagonal(m0: number, m1: number): M22f;
  static fromAntiDiagonal(v: V2f): M22f;
  static fromAntiDiagonal(...args: number[] | [V2f]): M22f { const v = S.values(args, 2); const m = new M22f(); for (let i = 0; i < 2; i++) m._data[i * 2 + 1 - i] = v[i]!; return m; }
  /** A scaling matrix from factors, a vector or a Scale. */
  static scale(...args: number[] | [V2f | Scale2f]): M22f { const v = S.values(args, 2); const m = new M22f(); for (let i = 0; i < 2; i++) m._data[i * 3] = i < v.length ? v[i]! : 1; return m; }
  /** A rotation matrix: by an angle in radians (2D), from a Rot,. */
  static rotation(angleInRadians: number): M22f;
  static rotation(r: Rot2f): M22f;
  static rotation(a: number | Rot2f): M22f {
    const m = new M22f(); S.setIdentity(m._data, 2, 2);
    if (typeof a === "number") { S.setRotation2(m._data, 2, a); return m; }
    const q = S.comps(a);
    if (q.length === 1) { S.setRotation2(m._data, 2, q[0]!); return m; }
    return m;
  }
  static rotationInDegrees(a: number): M22f {
    return M22f.rotation(a * (Math.PI / 180));
  }
  static divideByInt(m: M22f, x: number): M22f { return S.elementwise(new M22f(), m, x, (a, b) => a / b); }
  static neg(a: M22f): M22f { return a.neg(); }
  static "+"(a: M22f, b: M22f): M22f;
  static "+"(a: M22f, b: number): M22f;
  static "+"(a: number, b: M22f): M22f;
  static "+"(a: M22f, b: M22d): M22d;
  static "+"(a: M22f | number, b: M22f | number | M22d): M22f | M22d {
    if (a instanceof M22f && b instanceof M22f) return a.add(b);
    if (b instanceof M22d) return S.elementwise(new M22d(), a, b, (x, y) => x + y);
    return S.elementwise(new M22f(), a, b, (x, y) => x + y);
  }
  static "-"(a: M22f, b: M22f): M22f;
  static "-"(a: M22f, b: number): M22f;
  static "-"(a: number, b: M22f): M22f;
  static "-"(a: M22f, b: M22d): M22d;
  static "-"(a: M22f): M22f;
  static "-"(a: M22f | number, b?: M22f | number | M22d): M22f | M22d {
    if (b === undefined) return (a as M22f).neg();
    if (a instanceof M22f && b instanceof M22f) return a.sub(b);
    if (b instanceof M22d) return S.elementwise(new M22d(), a, b, (x, y) => x - y);
    return S.elementwise(new M22f(), a, b, (x, y) => x - y);
  }
  static "%"(a: M22f, b: M22f): M22f;
  static "%"(a: M22f, b: number): M22f;
  static "%"(a: number, b: M22f): M22f;
  static "%"(a: M22f, b: M22d): M22d;
  static "%"(a: M22f | number, b: M22f | number | M22d): M22f | M22d {
    if (b instanceof M22d) return S.elementwise(new M22d(), a, b, (x, y) => x % y);
    return S.elementwise(new M22f(), a, b, (x, y) => x % y);
  }
  static "/"(a: M22f, b: M22f): M22f;
  static "/"(a: M22f, b: number): M22f;
  static "/"(a: number, b: M22f): M22f;
  static "/"(a: M22f, b: M22d): M22d;
  static "/"(a: M22f | number, b: M22f | number | M22d): M22f | M22d {
    if (b instanceof M22d) return S.elementwise(new M22d(), a, b, (x, y) => x / y);
    return S.elementwise(new M22f(), a, b, (x, y) => x / y);
  }
  static "*"(a: M22f, b: V2f): V2f;
  static "*"(a: M22f, b: M22f): M22f;
  static "*"(a: M22f, b: number): M22f;
  static "*"(a: number, b: M22f): M22f;
  static "*"(a: V2f, b: M22f): V2f;
  static "*"(a: M22f | number | V2f, b: M22f | V2f | number): M22f | V2f {
    if (typeof a === "number") return (b as M22f).mul(a);
    if (a instanceof M22f) {
      return (a as { mul(o: M22f | V2f | number): M22f | V2f }).mul(b as M22f | V2f | number);
    }
    const o = S.xform((b as M22f)._data, 2, a._data, 2, 2, true, false);
    return new V2f(o[0]!, o[1]!);
  }
  /** Whether all elements are equal; with a number, whether all elements equal it. */
  static "=="(a: M22f, b: M22f): boolean;
  static "=="(a: M22f, b: number): boolean;
  static "=="(a: number, b: M22f): boolean;
  static "=="(a: M22f | number, b: M22f | number): boolean { return typeof a === "number" ? S.compare((b as M22f)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y); }
  static "!="(a: M22f, b: M22f): boolean;
  static "!="(a: M22f, b: number): boolean;
  static "!="(a: number, b: M22f): boolean;
  static "!="(a: M22f | number, b: M22f | number): boolean { return !(typeof a === "number" ? S.compare((b as M22f)._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y)); }
  /** Inverts in place by LU factorization; false, and nothing changed, when singular. */
  luInvert(): boolean { const x = S.luInverse(this._data, 2); if (x === undefined) return false; for (let i = 0; i < 4; i++) this._data[i] = x[i]!; return true; }
  /** The inverse by LU factorization (computed in double precision); the zero matrix when singular. */
  luInverse(): M22f { const x = S.luInverse(this._data, 2); const m = new M22f(); if (x !== undefined) for (let i = 0; i < 4; i++) m._data[i] = x[i]!; return m; }
  /** The element in row x, column y (as IMatrix.GetValue); also with a vector (x, y). */
  getValueAt(x: number | { x: number | bigint; y: number | bigint }, y?: number): number { return typeof x === "number" ? this._data[x * 2 + y!]! : this._data[Number(x.x) * 2 + Number(x.y)]!; }
  /** Sets the element in row x, column y (as IMatrix.SetValue); also with a vector (x, y). */
  setValue(value: number, x: number | { x: number; y: number }, y?: number): void { if (typeof x === "number") this._data[x * 2 + y!] = value; else this._data[x.x * 2 + x.y] = value; }
  /** Whether no element differs by more than epsilon (by default four machine epsilons). */
  approximateEquals(b: M22f, epsilon: number = S.TINY_F): boolean { return S.absExtreme(this._data, b._data, true) <= epsilon; }
  /** The (signed) angle in radians of a rotation matrix. */
  getRotation(): number { return Math.atan2(this._data[2]!, this._data[0]!); }
  /** The average length of the basis vectors. */
  getScale(): number { return (S.colLength(this._data, 2, 0, 2) + S.colLength(this._data, 2, 1, 2)) / 2; }
  /** The lengths of the basis vectors. */
  getScaleVector(): V2f { return new V2f(S.colLength(this._data, 2, 0, 2), S.colLength(this._data, 2, 1, 2)); }
  /** The p-norm: (|M00|^p + |M01|^p + ...)^(1/p). */
  norm(p: number): number { return S.normP(this._data, undefined, p); }
  distance1(b: M22f): number { return S.normP(this._data, b._data, 1); }
  distance2(b: M22f): number { return S.normP(this._data, b._data, 2); }
  /** The p-distance of the two matrices. */
  distance(b: M22f, p: number): number { return S.normP(this._data, b._data, p); }
  distanceMax(b: M22f): number { return S.absExtreme(this._data, b._data, true); }
  distanceMin(b: M22f): number { return S.absExtreme(this._data, b._data, false); }
  /** M * v; of a longer vector the components past the matrix's columns are kept as they are. */
  transform(v: V2f): V2f;
  transform(v: V3f): V3f;
  transform(v: V4f): V4f;
  transform(v: V2f | V3f | V4f): V2f | V3f | V4f {
    const x = v._data;
    if (x.length === 2) return this.mul(v as V2f);
    const o = S.xform(this._data, 2, x, 2, 2, false, false);
    if (x.length === 3) return new V3f(o[0]!, o[1]!, x[2]!);
    return new V4f(o[0]!, o[1]!, x[2]!, x[3]!);
  }
  /** v * M, the vector transformed by the transposed matrix; of a longer vector the further components are kept. */
  transposedTransform(v: V2f): V2f;
  transposedTransform(v: V3f): V3f;
  transposedTransform(v: V4f): V4f;
  transposedTransform(v: V2f | V3f | V4f): V2f | V3f | V4f {
    const x = v._data, o = S.xform(this._data, 2, x, 2, 2, true, false);
    if (x.length === 3) return new V3f(o[0]!, o[1]!, x[2]!);
    if (x.length === 4) return new V4f(o[0]!, o[1]!, x[2]!, x[3]!);
    return new V2f(o[0]!, o[1]!);
  }
  /** The element left when the row and the column are deleted. */
  minor(row: number, column: number): number { return this._data[(1 - row) * 2 + (1 - column)]!; }
  /** The index-th column. */
  column(index: number): V2f { return this.col(index); }
  isIdentity(epsilon: number = S.TINY_F): boolean { return S.isIdentity(this._data, 2, epsilon); }
  /** Whether M * M^T is the identity (within epsilon). */
  isOrthonormal(epsilon: number = S.TINY_F): boolean { return S.isIdentity(S.gram(this._data, 2), 2, epsilon); }
  /** Whether all off-diagonal elements of M * M^T are zero (within epsilon). */
  isOrthogonal(epsilon: number = S.TINY_F): boolean { const g = S.gram(this._data, 2); for (let i = 0; i < 2; i++) g[i * 3] = 1; return S.isIdentity(g, 2, epsilon); }
  allSmaller(o: M22f | number): boolean { return S.compare(this._data, o, true, (x, y) => x < y); }
  anySmaller(o: M22f | number): boolean { return S.compare(this._data, o, false, (x, y) => x < y); }
  allGreater(o: M22f | number): boolean { return S.compare(this._data, o, true, (x, y) => x > y); }
  anyGreater(o: M22f | number): boolean { return S.compare(this._data, o, false, (x, y) => x > y); }
  allSmallerOrEqual(o: M22f | number): boolean { return S.compare(this._data, o, true, (x, y) => x <= y); }
  anySmallerOrEqual(o: M22f | number): boolean { return S.compare(this._data, o, false, (x, y) => x <= y); }
  allGreaterOrEqual(o: M22f | number): boolean { return S.compare(this._data, o, true, (x, y) => x >= y); }
  anyGreaterOrEqual(o: M22f | number): boolean { return S.compare(this._data, o, false, (x, y) => x >= y); }
  allEqual(o: M22f | number): boolean { return S.compare(this._data, o, true, (x, y) => x === y); }
  anyEqual(o: M22f | number): boolean { return S.compare(this._data, o, false, (x, y) => x === y); }
  allDifferent(o: M22f | number): boolean { return S.compare(this._data, o, true, (x, y) => x !== y); }
  anyDifferent(o: M22f | number): boolean { return S.compare(this._data, o, false, (x, y) => x !== y); }
  /** -1, 0 or +1: the first differing element in row-major order decides. */
  lexicalCompare(o: M22f): number { for (let i = 0; i < 4; i++) { const a = this._data[i]!, b = o._data[i]!; if (a < b) return -1; if (a > b) return 1; } return 0; }
  /** The columns orthogonalized (modified Gram-Schmidt with a second pass). */
  orthogonalized(): M22f { const m = M22f.copy(this); S.orthogonalize(m._data, 2, false); return m; }
  /** The columns orthonormalized (modified Gram-Schmidt with a second pass). */
  orthonormalized(): M22f { const m = M22f.copy(this); S.orthogonalize(m._data, 2, true); return m; }
  static { const p = M22f.prototype as any, own = p.equals; p.equals = function (this: M22f, o: unknown) { return typeof o === "number" ? this._data.every((x) => x === o) : own.call(this, o); }; }
  // </generated>
}
