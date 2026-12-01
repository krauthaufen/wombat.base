// V3i — 3-component int32 vector.
//
// Backed by an `Int32Array` of length 3. Components are truncated
// toward zero on assignment (TypedArray semantics — no manual `| 0`).
// length/distance return plain JS numbers (floats); that's fine.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2i } from "./v2i.js";
import { V3b } from "./v3b.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V4i } from "./v4i.js";
import { V2f } from "./v2f.js";
import { V2d } from "./v2d.js";
import { V3f } from "./v3f.js";
import { V3d } from "./v3d.js";
import { V4f } from "./v4f.js";
import { V4d } from "./v4d.js";
import { V3ui } from "./v3ui.js";
// </generated imports>

const I32_BYTES = 4;
const COMPONENT_COUNT = 3;
const BYTES = COMPONENT_COUNT * I32_BYTES;

export class V3i {
  static readonly __aardworxMathBrand: "V3i" = "V3i";

  /** @internal */
  readonly _data: Int32Array;

  /** Three scalars or `(V2i, scalar)` / `(scalar, V2i)` promotion. */
  constructor(x?: number, y?: number, z?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0, z: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || arguments.length === 1) [x, y, z] = vectorArgs(3, arguments, true) as [number, number, number];
    this._data = new Int32Array([x, y, z] as number[]);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V3i {
    const v = Object.create(V3i.prototype) as { _data: Int32Array };
    v._data = new Int32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V3i;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly zero: V3i = new V3i(0, 0, 0);
  static readonly one: V3i = new V3i(1, 1, 1);
  static readonly unitX: V3i = new V3i(1, 0, 0);
  static readonly unitY: V3i = new V3i(0, 1, 0);
  static readonly unitZ: V3i = new V3i(0, 0, 1);

  static splat(s: number): V3i { return new V3i(s, s, s); }

  static copy(other: V3i): V3i {
    return new V3i(other._data[0]!, other._data[1]!, other._data[2]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V3i {
    return new V3i(arr[offset]!, arr[offset + 1]!, arr[offset + 2]!);
  }

  // ---------- component access ----------

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }
  get z(): number { return this._data[2]!; }
  set z(v: number) { this._data[2] = v; }

  // ---------- additive group ----------

  add(other: V3i): V3i {
    return new V3i(
      this._data[0]! + other._data[0]!,
      this._data[1]! + other._data[1]!,
      this._data[2]! + other._data[2]!,
    );
  }

  sub(other: V3i): V3i {
    return new V3i(
      this._data[0]! - other._data[0]!,
      this._data[1]! - other._data[1]!,
      this._data[2]! - other._data[2]!,
    );
  }

  neg(): V3i {
    return new V3i(-this._data[0]!, -this._data[1]!, -this._data[2]!);
  }

  // ---------- vector space ----------

  mul(other: V3i | number): V3i {
    if (typeof other === "number") {
      return new V3i(this._data[0]! * other, this._data[1]! * other, this._data[2]! * other);
    }
    return new V3i(
      this._data[0]! * other._data[0]!,
      this._data[1]! * other._data[1]!,
      this._data[2]! * other._data[2]!,
    );
  }

  div(other: V3i | number): V3i {
    if (typeof other === "number") {
      return new V3i(this._data[0]! / other, this._data[1]! / other, this._data[2]! / other);
    }
    return new V3i(
      this._data[0]! / other._data[0]!,
      this._data[1]! / other._data[1]!,
      this._data[2]! / other._data[2]!,
    );
  }

  mod(other: V3i | number): V3i {
    if (typeof other === "number") {
      return new V3i(this._data[0]! % other, this._data[1]! % other, this._data[2]! % other);
    }
    return new V3i(
      this._data[0]! % other._data[0]!,
      this._data[1]! % other._data[1]!,
      this._data[2]! % other._data[2]!,
    );
  }

  // ---------- bitwise ----------

  bitAnd(other: V3i | number): V3i {
    if (typeof other === "number") {
      return new V3i(this._data[0]! & other, this._data[1]! & other, this._data[2]! & other);
    }
    return new V3i(
      this._data[0]! & other._data[0]!,
      this._data[1]! & other._data[1]!,
      this._data[2]! & other._data[2]!,
    );
  }

  bitOr(other: V3i | number): V3i {
    if (typeof other === "number") {
      return new V3i(this._data[0]! | other, this._data[1]! | other, this._data[2]! | other);
    }
    return new V3i(
      this._data[0]! | other._data[0]!,
      this._data[1]! | other._data[1]!,
      this._data[2]! | other._data[2]!,
    );
  }

  bitXor(other: V3i | number): V3i {
    if (typeof other === "number") {
      return new V3i(this._data[0]! ^ other, this._data[1]! ^ other, this._data[2]! ^ other);
    }
    return new V3i(
      this._data[0]! ^ other._data[0]!,
      this._data[1]! ^ other._data[1]!,
      this._data[2]! ^ other._data[2]!,
    );
  }

  bitNot(): V3i {
    return new V3i(~this._data[0]!, ~this._data[1]!, ~this._data[2]!);
  }

  shiftLeft(s: number): V3i {
    return new V3i(this._data[0]! << s, this._data[1]! << s, this._data[2]! << s);
  }

  shiftRight(s: number): V3i {
    return new V3i(this._data[0]! >> s, this._data[1]! >> s, this._data[2]! >> s);
  }

  // ---------- vector geometry ----------

  dot(other: V3i): number {
    return (
      this._data[0]! * other._data[0]! +
      this._data[1]! * other._data[1]! +
      this._data[2]! * other._data[2]!
    );
  }

  cross(other: V3i): V3i {
    const ax = this._data[0]!, ay = this._data[1]!, az = this._data[2]!;
    const bx = other._data[0]!, by = other._data[1]!, bz = other._data[2]!;
    return new V3i(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx);
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!, z = this._data[2]!;
    return x * x + y * y + z * z;
  }

  length(): number {
    return Math.sqrt(this.lengthSquared());
  }

  distanceSquared(other: V3i): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    const dz = this._data[2]! - other._data[2]!;
    return dx * dx + dy * dy + dz * dz;
  }

  distance(other: V3i): number {
    return Math.sqrt(this.distanceSquared(other));
  }

  // ---------- component-wise math ----------

  abs(): V3i {
    return new V3i(Math.abs(this._data[0]!), Math.abs(this._data[1]!), Math.abs(this._data[2]!));
  }

  floor(): V3i { return V3i.copy(this); }
  ceil(): V3i { return V3i.copy(this); }
  round(): V3i { return V3i.copy(this); }
  /** Integers have no fractional part; returns zero. */
  fract(): V3i { return V3i.zero; }

  sign(): V3i {
    return new V3i(Math.sign(this._data[0]!), Math.sign(this._data[1]!), Math.sign(this._data[2]!));
  }

  min(other: V3i): V3i {
    return new V3i(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
    );
  }

  max(other: V3i): V3i {
    return new V3i(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
    );
  }

  clamp(lo: V3i, hi: V3i): V3i {
    return new V3i(
      Math.min(Math.max(this._data[0]!, lo._data[0]!), hi._data[0]!),
      Math.min(Math.max(this._data[1]!, lo._data[1]!), hi._data[1]!),
      Math.min(Math.max(this._data[2]!, lo._data[2]!), hi._data[2]!),
    );
  }

  // ---------- reductions ----------

  minComp(): number { return Math.min(this._data[0]!, this._data[1]!, this._data[2]!); }
  maxComp(): number { return Math.max(this._data[0]!, this._data[1]!, this._data[2]!); }
  sumComp(): number { return this._data[0]! + this._data[1]! + this._data[2]!; }

  // ---------- component-wise comparison ----------

  lt(other: V3i): V3b {
    return new V3b(
      this._data[0]! < other._data[0]!,
      this._data[1]! < other._data[1]!,
      this._data[2]! < other._data[2]!,
    );
  }
  le(other: V3i): V3b {
    return new V3b(
      this._data[0]! <= other._data[0]!,
      this._data[1]! <= other._data[1]!,
      this._data[2]! <= other._data[2]!,
    );
  }
  gt(other: V3i): V3b {
    return new V3b(
      this._data[0]! > other._data[0]!,
      this._data[1]! > other._data[1]!,
      this._data[2]! > other._data[2]!,
    );
  }
  ge(other: V3i): V3b {
    return new V3b(
      this._data[0]! >= other._data[0]!,
      this._data[1]! >= other._data[1]!,
      this._data[2]! >= other._data[2]!,
    );
  }
  eq(other: V3i): V3b {
    return new V3b(
      this._data[0]! === other._data[0]!,
      this._data[1]! === other._data[1]!,
      this._data[2]! === other._data[2]!,
    );
  }
  neq(other: V3i): V3b {
    return new V3b(
      this._data[0]! !== other._data[0]!,
      this._data[1]! !== other._data[1]!,
      this._data[2]! !== other._data[2]!,
    );
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V3i)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2]
    );
  }

  approxEqual(other: V3i, eps: number): boolean {
    return (
      Math.abs(this._data[0]! - other._data[0]!) <= eps &&
      Math.abs(this._data[1]! - other._data[1]!) <= eps &&
      Math.abs(this._data[2]! - other._data[2]!) <= eps
    );
  }

  getHashCode(): number {
    let h = hashNumber(this._data[0]!);
    h = combineHash(h, hashNumber(this._data[1]!));
    h = combineHash(h, hashNumber(this._data[2]!));
    return h;
  }

  toString(): string {
    return `V3i(${this._data[0]}, ${this._data[1]}, ${this._data[2]})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield this._data[0]!;
    yield this._data[1]!;
    yield this._data[2]!;
  }

  toArray(): [number, number, number] {
    return [this._data[0]!, this._data[1]!, this._data[2]!];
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


  // ---------- in-place / static-target variants (alloc-free) ----------

  static addInto(a: V3i, b: V3i, target: V3i): V3i {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    target._data[2] = a._data[2]! + b._data[2]!;
    return target;
  }

  static subInto(a: V3i, b: V3i, target: V3i): V3i {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    target._data[2] = a._data[2]! - b._data[2]!;
    return target;
  }

  static mulInto(a: V3i, b: V3i | number, target: V3i): V3i {
    if (typeof b === "number") {
      target._data[0] = a._data[0]! * b;
      target._data[1] = a._data[1]! * b;
      target._data[2] = a._data[2]! * b;
    } else {
      target._data[0] = a._data[0]! * b._data[0]!;
      target._data[1] = a._data[1]! * b._data[1]!;
      target._data[2] = a._data[2]! * b._data[2]!;
    }
    return target;
  }

  static copyInto(from: V3i, target: V3i): V3i {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V3i): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
  }
  "-="(o: V3i): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
  }
  "*="(o: V3i): void;
  "*="(o: number): void;
  "*="(o: V3i | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; this._data[2]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
    this._data[2]! *= o._data[2]!;
  }
  }
  "/="(o: V3i): void;
  "/="(o: number): void;
  "/="(o: V3i | number): void {
    if (typeof o === "number") { const inv = 1 / o; this._data[0]! *= inv; this._data[1]! *= inv; this._data[2]! *= inv; }
    else {
    this._data[0]! /= o._data[0]!;
    this._data[1]! /= o._data[1]!;
    this._data[2]! /= o._data[2]!;
  }
  }
  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get p_X(): number { return this.x; }
  get p_Y(): number { return this.y; }
  get p_Z(): number { return this.z; }
  get majorDim(): number { return ((a) => a.indexOf(Math.max(...a)))([this.x, this.y, this.z]); }
  get minorDim(): number { return ((a) => a.indexOf(Math.min(...a)))([this.x, this.y, this.z]); }
  get minElement(): number { return Math.min(this.x, this.y, this.z); }
  get maxElement(): number { return Math.max(this.x, this.y, this.z); }
  static get maxValue(): V3i { return new V3i(2147483647, 2147483647, 2147483647); }
  static get minValue(): V3i { return new V3i(-2147483648, -2147483648, -2147483648); }
  static get xAxis(): V3i { return new V3i(1, 0, 0); }
  static get yAxis(): V3i { return new V3i(0, 1, 0); }
  static get zAxis(): V3i { return new V3i(0, 0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z)); }
  static get opn(): V3i { return new V3i(0, 1, -1); }
  static get onp(): V3i { return new V3i(0, -1, 1); }
  static get pon(): V3i { return new V3i(1, 0, -1); }
  static get ppn(): V3i { return new V3i(1, 1, -1); }
  static get pno(): V3i { return new V3i(1, -1, 0); }
  static get pnp(): V3i { return new V3i(1, -1, 1); }
  static get pnn(): V3i { return new V3i(1, -1, -1); }
  get pnx(): V3i { return new V3i(1, -1, this.x); }
  get pny(): V3i { return new V3i(1, -1, this.y); }
  get pnz(): V3i { return new V3i(1, -1, this.z); }
  get pxn(): V3i { return new V3i(1, this.x, -1); }
  get pyn(): V3i { return new V3i(1, this.y, -1); }
  get pzn(): V3i { return new V3i(1, this.z, -1); }
  static get nop(): V3i { return new V3i(-1, 0, 1); }
  static get npo(): V3i { return new V3i(-1, 1, 0); }
  static get npp(): V3i { return new V3i(-1, 1, 1); }
  static get npn(): V3i { return new V3i(-1, 1, -1); }
  get npx(): V3i { return new V3i(-1, 1, this.x); }
  get npy(): V3i { return new V3i(-1, 1, this.y); }
  get npz(): V3i { return new V3i(-1, 1, this.z); }
  static get nnp(): V3i { return new V3i(-1, -1, 1); }
  get nxp(): V3i { return new V3i(-1, this.x, 1); }
  get nyp(): V3i { return new V3i(-1, this.y, 1); }
  get nzp(): V3i { return new V3i(-1, this.z, 1); }
  get xpn(): V3i { return new V3i(this.x, 1, -1); }
  get xnp(): V3i { return new V3i(this.x, -1, 1); }
  get ypn(): V3i { return new V3i(this.y, 1, -1); }
  get ynp(): V3i { return new V3i(this.y, -1, 1); }
  get zpn(): V3i { return new V3i(this.z, 1, -1); }
  get znp(): V3i { return new V3i(this.z, -1, 1); }
  get opnx(): V4i { return new V4i(0, 1, -1, this.x); }
  get opny(): V4i { return new V4i(0, 1, -1, this.y); }
  get opnz(): V4i { return new V4i(0, 1, -1, this.z); }
  get opxn(): V4i { return new V4i(0, 1, this.x, -1); }
  get opyn(): V4i { return new V4i(0, 1, this.y, -1); }
  get opzn(): V4i { return new V4i(0, 1, this.z, -1); }
  get onpx(): V4i { return new V4i(0, -1, 1, this.x); }
  get onpy(): V4i { return new V4i(0, -1, 1, this.y); }
  get onpz(): V4i { return new V4i(0, -1, 1, this.z); }
  get onxp(): V4i { return new V4i(0, -1, this.x, 1); }
  get onyp(): V4i { return new V4i(0, -1, this.y, 1); }
  get onzp(): V4i { return new V4i(0, -1, this.z, 1); }
  get oxpn(): V4i { return new V4i(0, this.x, 1, -1); }
  get oxnp(): V4i { return new V4i(0, this.x, -1, 1); }
  get oypn(): V4i { return new V4i(0, this.y, 1, -1); }
  get oynp(): V4i { return new V4i(0, this.y, -1, 1); }
  get ozpn(): V4i { return new V4i(0, this.z, 1, -1); }
  get oznp(): V4i { return new V4i(0, this.z, -1, 1); }
  get ponx(): V4i { return new V4i(1, 0, -1, this.x); }
  get pony(): V4i { return new V4i(1, 0, -1, this.y); }
  get ponz(): V4i { return new V4i(1, 0, -1, this.z); }
  get poxn(): V4i { return new V4i(1, 0, this.x, -1); }
  get poyn(): V4i { return new V4i(1, 0, this.y, -1); }
  get pozn(): V4i { return new V4i(1, 0, this.z, -1); }
  get ppnx(): V4i { return new V4i(1, 1, -1, this.x); }
  get ppny(): V4i { return new V4i(1, 1, -1, this.y); }
  get ppnz(): V4i { return new V4i(1, 1, -1, this.z); }
  get ppxn(): V4i { return new V4i(1, 1, this.x, -1); }
  get ppyn(): V4i { return new V4i(1, 1, this.y, -1); }
  get ppzn(): V4i { return new V4i(1, 1, this.z, -1); }
  get pnox(): V4i { return new V4i(1, -1, 0, this.x); }
  get pnoy(): V4i { return new V4i(1, -1, 0, this.y); }
  get pnoz(): V4i { return new V4i(1, -1, 0, this.z); }
  get pnpx(): V4i { return new V4i(1, -1, 1, this.x); }
  get pnpy(): V4i { return new V4i(1, -1, 1, this.y); }
  get pnpz(): V4i { return new V4i(1, -1, 1, this.z); }
  get pnnx(): V4i { return new V4i(1, -1, -1, this.x); }
  get pnny(): V4i { return new V4i(1, -1, -1, this.y); }
  get pnnz(): V4i { return new V4i(1, -1, -1, this.z); }
  get pnxo(): V4i { return new V4i(1, -1, this.x, 0); }
  get pnxp(): V4i { return new V4i(1, -1, this.x, 1); }
  get pnxn(): V4i { return new V4i(1, -1, this.x, -1); }
  get pnxx(): V4i { return new V4i(1, -1, this.x, this.x); }
  get pnxy(): V4i { return new V4i(1, -1, this.x, this.y); }
  get pnxz(): V4i { return new V4i(1, -1, this.x, this.z); }
  get pnyo(): V4i { return new V4i(1, -1, this.y, 0); }
  get pnyp(): V4i { return new V4i(1, -1, this.y, 1); }
  get pnyn(): V4i { return new V4i(1, -1, this.y, -1); }
  get pnyx(): V4i { return new V4i(1, -1, this.y, this.x); }
  get pnyy(): V4i { return new V4i(1, -1, this.y, this.y); }
  get pnyz(): V4i { return new V4i(1, -1, this.y, this.z); }
  get pnzo(): V4i { return new V4i(1, -1, this.z, 0); }
  get pnzp(): V4i { return new V4i(1, -1, this.z, 1); }
  get pnzn(): V4i { return new V4i(1, -1, this.z, -1); }
  get pnzx(): V4i { return new V4i(1, -1, this.z, this.x); }
  get pnzy(): V4i { return new V4i(1, -1, this.z, this.y); }
  get pnzz(): V4i { return new V4i(1, -1, this.z, this.z); }
  get pxon(): V4i { return new V4i(1, this.x, 0, -1); }
  get pxpn(): V4i { return new V4i(1, this.x, 1, -1); }
  get pxno(): V4i { return new V4i(1, this.x, -1, 0); }
  get pxnp(): V4i { return new V4i(1, this.x, -1, 1); }
  get pxnn(): V4i { return new V4i(1, this.x, -1, -1); }
  get pxnx(): V4i { return new V4i(1, this.x, -1, this.x); }
  get pxny(): V4i { return new V4i(1, this.x, -1, this.y); }
  get pxnz(): V4i { return new V4i(1, this.x, -1, this.z); }
  get pxxn(): V4i { return new V4i(1, this.x, this.x, -1); }
  get pxyn(): V4i { return new V4i(1, this.x, this.y, -1); }
  get pxzn(): V4i { return new V4i(1, this.x, this.z, -1); }
  get pyon(): V4i { return new V4i(1, this.y, 0, -1); }
  get pypn(): V4i { return new V4i(1, this.y, 1, -1); }
  get pyno(): V4i { return new V4i(1, this.y, -1, 0); }
  get pynp(): V4i { return new V4i(1, this.y, -1, 1); }
  get pynn(): V4i { return new V4i(1, this.y, -1, -1); }
  get pynx(): V4i { return new V4i(1, this.y, -1, this.x); }
  get pyny(): V4i { return new V4i(1, this.y, -1, this.y); }
  get pynz(): V4i { return new V4i(1, this.y, -1, this.z); }
  get pyxn(): V4i { return new V4i(1, this.y, this.x, -1); }
  get pyyn(): V4i { return new V4i(1, this.y, this.y, -1); }
  get pyzn(): V4i { return new V4i(1, this.y, this.z, -1); }
  get pzon(): V4i { return new V4i(1, this.z, 0, -1); }
  get pzpn(): V4i { return new V4i(1, this.z, 1, -1); }
  get pzno(): V4i { return new V4i(1, this.z, -1, 0); }
  get pznp(): V4i { return new V4i(1, this.z, -1, 1); }
  get pznn(): V4i { return new V4i(1, this.z, -1, -1); }
  get pznx(): V4i { return new V4i(1, this.z, -1, this.x); }
  get pzny(): V4i { return new V4i(1, this.z, -1, this.y); }
  get pznz(): V4i { return new V4i(1, this.z, -1, this.z); }
  get pzxn(): V4i { return new V4i(1, this.z, this.x, -1); }
  get pzyn(): V4i { return new V4i(1, this.z, this.y, -1); }
  get pzzn(): V4i { return new V4i(1, this.z, this.z, -1); }
  get nopx(): V4i { return new V4i(-1, 0, 1, this.x); }
  get nopy(): V4i { return new V4i(-1, 0, 1, this.y); }
  get nopz(): V4i { return new V4i(-1, 0, 1, this.z); }
  get noxp(): V4i { return new V4i(-1, 0, this.x, 1); }
  get noyp(): V4i { return new V4i(-1, 0, this.y, 1); }
  get nozp(): V4i { return new V4i(-1, 0, this.z, 1); }
  get npox(): V4i { return new V4i(-1, 1, 0, this.x); }
  get npoy(): V4i { return new V4i(-1, 1, 0, this.y); }
  get npoz(): V4i { return new V4i(-1, 1, 0, this.z); }
  get nppx(): V4i { return new V4i(-1, 1, 1, this.x); }
  get nppy(): V4i { return new V4i(-1, 1, 1, this.y); }
  get nppz(): V4i { return new V4i(-1, 1, 1, this.z); }
  get npnx(): V4i { return new V4i(-1, 1, -1, this.x); }
  get npny(): V4i { return new V4i(-1, 1, -1, this.y); }
  get npnz(): V4i { return new V4i(-1, 1, -1, this.z); }
  get npxo(): V4i { return new V4i(-1, 1, this.x, 0); }
  get npxp(): V4i { return new V4i(-1, 1, this.x, 1); }
  get npxn(): V4i { return new V4i(-1, 1, this.x, -1); }
  get npxx(): V4i { return new V4i(-1, 1, this.x, this.x); }
  get npxy(): V4i { return new V4i(-1, 1, this.x, this.y); }
  get npxz(): V4i { return new V4i(-1, 1, this.x, this.z); }
  get npyo(): V4i { return new V4i(-1, 1, this.y, 0); }
  get npyp(): V4i { return new V4i(-1, 1, this.y, 1); }
  get npyn(): V4i { return new V4i(-1, 1, this.y, -1); }
  get npyx(): V4i { return new V4i(-1, 1, this.y, this.x); }
  get npyy(): V4i { return new V4i(-1, 1, this.y, this.y); }
  get npyz(): V4i { return new V4i(-1, 1, this.y, this.z); }
  get npzo(): V4i { return new V4i(-1, 1, this.z, 0); }
  get npzp(): V4i { return new V4i(-1, 1, this.z, 1); }
  get npzn(): V4i { return new V4i(-1, 1, this.z, -1); }
  get npzx(): V4i { return new V4i(-1, 1, this.z, this.x); }
  get npzy(): V4i { return new V4i(-1, 1, this.z, this.y); }
  get npzz(): V4i { return new V4i(-1, 1, this.z, this.z); }
  get nnpx(): V4i { return new V4i(-1, -1, 1, this.x); }
  get nnpy(): V4i { return new V4i(-1, -1, 1, this.y); }
  get nnpz(): V4i { return new V4i(-1, -1, 1, this.z); }
  get nnxp(): V4i { return new V4i(-1, -1, this.x, 1); }
  get nnyp(): V4i { return new V4i(-1, -1, this.y, 1); }
  get nnzp(): V4i { return new V4i(-1, -1, this.z, 1); }
  get nxop(): V4i { return new V4i(-1, this.x, 0, 1); }
  get nxpo(): V4i { return new V4i(-1, this.x, 1, 0); }
  get nxpp(): V4i { return new V4i(-1, this.x, 1, 1); }
  get nxpn(): V4i { return new V4i(-1, this.x, 1, -1); }
  get nxpx(): V4i { return new V4i(-1, this.x, 1, this.x); }
  get nxpy(): V4i { return new V4i(-1, this.x, 1, this.y); }
  get nxpz(): V4i { return new V4i(-1, this.x, 1, this.z); }
  get nxnp(): V4i { return new V4i(-1, this.x, -1, 1); }
  get nxxp(): V4i { return new V4i(-1, this.x, this.x, 1); }
  get nxyp(): V4i { return new V4i(-1, this.x, this.y, 1); }
  get nxzp(): V4i { return new V4i(-1, this.x, this.z, 1); }
  get nyop(): V4i { return new V4i(-1, this.y, 0, 1); }
  get nypo(): V4i { return new V4i(-1, this.y, 1, 0); }
  get nypp(): V4i { return new V4i(-1, this.y, 1, 1); }
  get nypn(): V4i { return new V4i(-1, this.y, 1, -1); }
  get nypx(): V4i { return new V4i(-1, this.y, 1, this.x); }
  get nypy(): V4i { return new V4i(-1, this.y, 1, this.y); }
  get nypz(): V4i { return new V4i(-1, this.y, 1, this.z); }
  get nynp(): V4i { return new V4i(-1, this.y, -1, 1); }
  get nyxp(): V4i { return new V4i(-1, this.y, this.x, 1); }
  get nyyp(): V4i { return new V4i(-1, this.y, this.y, 1); }
  get nyzp(): V4i { return new V4i(-1, this.y, this.z, 1); }
  get nzop(): V4i { return new V4i(-1, this.z, 0, 1); }
  get nzpo(): V4i { return new V4i(-1, this.z, 1, 0); }
  get nzpp(): V4i { return new V4i(-1, this.z, 1, 1); }
  get nzpn(): V4i { return new V4i(-1, this.z, 1, -1); }
  get nzpx(): V4i { return new V4i(-1, this.z, 1, this.x); }
  get nzpy(): V4i { return new V4i(-1, this.z, 1, this.y); }
  get nzpz(): V4i { return new V4i(-1, this.z, 1, this.z); }
  get nznp(): V4i { return new V4i(-1, this.z, -1, 1); }
  get nzxp(): V4i { return new V4i(-1, this.z, this.x, 1); }
  get nzyp(): V4i { return new V4i(-1, this.z, this.y, 1); }
  get nzzp(): V4i { return new V4i(-1, this.z, this.z, 1); }
  get xopn(): V4i { return new V4i(this.x, 0, 1, -1); }
  get xonp(): V4i { return new V4i(this.x, 0, -1, 1); }
  get xpon(): V4i { return new V4i(this.x, 1, 0, -1); }
  get xppn(): V4i { return new V4i(this.x, 1, 1, -1); }
  get xpno(): V4i { return new V4i(this.x, 1, -1, 0); }
  get xpnp(): V4i { return new V4i(this.x, 1, -1, 1); }
  get xpnn(): V4i { return new V4i(this.x, 1, -1, -1); }
  get xpnx(): V4i { return new V4i(this.x, 1, -1, this.x); }
  get xpny(): V4i { return new V4i(this.x, 1, -1, this.y); }
  get xpnz(): V4i { return new V4i(this.x, 1, -1, this.z); }
  get xpxn(): V4i { return new V4i(this.x, 1, this.x, -1); }
  get xpyn(): V4i { return new V4i(this.x, 1, this.y, -1); }
  get xpzn(): V4i { return new V4i(this.x, 1, this.z, -1); }
  get xnop(): V4i { return new V4i(this.x, -1, 0, 1); }
  get xnpo(): V4i { return new V4i(this.x, -1, 1, 0); }
  get xnpp(): V4i { return new V4i(this.x, -1, 1, 1); }
  get xnpn(): V4i { return new V4i(this.x, -1, 1, -1); }
  get xnpx(): V4i { return new V4i(this.x, -1, 1, this.x); }
  get xnpy(): V4i { return new V4i(this.x, -1, 1, this.y); }
  get xnpz(): V4i { return new V4i(this.x, -1, 1, this.z); }
  get xnnp(): V4i { return new V4i(this.x, -1, -1, 1); }
  get xnxp(): V4i { return new V4i(this.x, -1, this.x, 1); }
  get xnyp(): V4i { return new V4i(this.x, -1, this.y, 1); }
  get xnzp(): V4i { return new V4i(this.x, -1, this.z, 1); }
  get xxpn(): V4i { return new V4i(this.x, this.x, 1, -1); }
  get xxnp(): V4i { return new V4i(this.x, this.x, -1, 1); }
  get xypn(): V4i { return new V4i(this.x, this.y, 1, -1); }
  get xynp(): V4i { return new V4i(this.x, this.y, -1, 1); }
  get xzpn(): V4i { return new V4i(this.x, this.z, 1, -1); }
  get xznp(): V4i { return new V4i(this.x, this.z, -1, 1); }
  get yopn(): V4i { return new V4i(this.y, 0, 1, -1); }
  get yonp(): V4i { return new V4i(this.y, 0, -1, 1); }
  get ypon(): V4i { return new V4i(this.y, 1, 0, -1); }
  get yppn(): V4i { return new V4i(this.y, 1, 1, -1); }
  get ypno(): V4i { return new V4i(this.y, 1, -1, 0); }
  get ypnp(): V4i { return new V4i(this.y, 1, -1, 1); }
  get ypnn(): V4i { return new V4i(this.y, 1, -1, -1); }
  get ypnx(): V4i { return new V4i(this.y, 1, -1, this.x); }
  get ypny(): V4i { return new V4i(this.y, 1, -1, this.y); }
  get ypnz(): V4i { return new V4i(this.y, 1, -1, this.z); }
  get ypxn(): V4i { return new V4i(this.y, 1, this.x, -1); }
  get ypyn(): V4i { return new V4i(this.y, 1, this.y, -1); }
  get ypzn(): V4i { return new V4i(this.y, 1, this.z, -1); }
  get ynop(): V4i { return new V4i(this.y, -1, 0, 1); }
  get ynpo(): V4i { return new V4i(this.y, -1, 1, 0); }
  get ynpp(): V4i { return new V4i(this.y, -1, 1, 1); }
  get ynpn(): V4i { return new V4i(this.y, -1, 1, -1); }
  get ynpx(): V4i { return new V4i(this.y, -1, 1, this.x); }
  get ynpy(): V4i { return new V4i(this.y, -1, 1, this.y); }
  get ynpz(): V4i { return new V4i(this.y, -1, 1, this.z); }
  get ynnp(): V4i { return new V4i(this.y, -1, -1, 1); }
  get ynxp(): V4i { return new V4i(this.y, -1, this.x, 1); }
  get ynyp(): V4i { return new V4i(this.y, -1, this.y, 1); }
  get ynzp(): V4i { return new V4i(this.y, -1, this.z, 1); }
  get yxpn(): V4i { return new V4i(this.y, this.x, 1, -1); }
  get yxnp(): V4i { return new V4i(this.y, this.x, -1, 1); }
  get yypn(): V4i { return new V4i(this.y, this.y, 1, -1); }
  get yynp(): V4i { return new V4i(this.y, this.y, -1, 1); }
  get yzpn(): V4i { return new V4i(this.y, this.z, 1, -1); }
  get yznp(): V4i { return new V4i(this.y, this.z, -1, 1); }
  get zopn(): V4i { return new V4i(this.z, 0, 1, -1); }
  get zonp(): V4i { return new V4i(this.z, 0, -1, 1); }
  get zpon(): V4i { return new V4i(this.z, 1, 0, -1); }
  get zppn(): V4i { return new V4i(this.z, 1, 1, -1); }
  get zpno(): V4i { return new V4i(this.z, 1, -1, 0); }
  get zpnp(): V4i { return new V4i(this.z, 1, -1, 1); }
  get zpnn(): V4i { return new V4i(this.z, 1, -1, -1); }
  get zpnx(): V4i { return new V4i(this.z, 1, -1, this.x); }
  get zpny(): V4i { return new V4i(this.z, 1, -1, this.y); }
  get zpnz(): V4i { return new V4i(this.z, 1, -1, this.z); }
  get zpxn(): V4i { return new V4i(this.z, 1, this.x, -1); }
  get zpyn(): V4i { return new V4i(this.z, 1, this.y, -1); }
  get zpzn(): V4i { return new V4i(this.z, 1, this.z, -1); }
  get znop(): V4i { return new V4i(this.z, -1, 0, 1); }
  get znpo(): V4i { return new V4i(this.z, -1, 1, 0); }
  get znpp(): V4i { return new V4i(this.z, -1, 1, 1); }
  get znpn(): V4i { return new V4i(this.z, -1, 1, -1); }
  get znpx(): V4i { return new V4i(this.z, -1, 1, this.x); }
  get znpy(): V4i { return new V4i(this.z, -1, 1, this.y); }
  get znpz(): V4i { return new V4i(this.z, -1, 1, this.z); }
  get znnp(): V4i { return new V4i(this.z, -1, -1, 1); }
  get znxp(): V4i { return new V4i(this.z, -1, this.x, 1); }
  get znyp(): V4i { return new V4i(this.z, -1, this.y, 1); }
  get znzp(): V4i { return new V4i(this.z, -1, this.z, 1); }
  get zxpn(): V4i { return new V4i(this.z, this.x, 1, -1); }
  get zxnp(): V4i { return new V4i(this.z, this.x, -1, 1); }
  get zypn(): V4i { return new V4i(this.z, this.y, 1, -1); }
  get zynp(): V4i { return new V4i(this.z, this.y, -1, 1); }
  get zzpn(): V4i { return new V4i(this.z, this.z, 1, -1); }
  get zznp(): V4i { return new V4i(this.z, this.z, -1, 1); }
  get size3i(): V3i { return this; }
  get dim(): number { return 3; }
  static get dimension(): number { return 3; }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(this.x, this.y, this.z, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  static fromV3ui(v: V3ui): V3i { return new V3i(v); }
  static fromV3f(v: V3f): V3i { return new V3i(v); }
  static fromV3d(v: V3d): V3i { return new V3i(v); }
  static abs(v: V3i): V3i { return new V3i(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)); }
  static linearInterp(...a: unknown[]): V3i { return new V3i((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static min(...a: unknown[]): V3i { return new V3i((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static max(...a: unknown[]): V3i { return new V3i((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static saturate(v: V3i): V3i { return new V3i(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z))); }
  static divideByInt(...a: unknown[]): V3i { return new V3i((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  set(x: number, y: number, z: number): void { return (this.x = x, this.y = y, this.z = z, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  clampWrap(...a: unknown[]): V3i { return new V3i((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  saturate(): V3i { return new V3i(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z))); }
  signumi(...a: unknown[]): V3i { return new V3i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.signumi as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  signum(): V3i { return new V3i(Math.sign(this.x), Math.sign(this.y), Math.sign(this.z)); }
  square(): V3i { return new V3i((this.x * this.x), (this.y * this.y), (this.z * this.z)); }
  pown(...a: unknown[]): V3i { return new V3i((F.pown as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pown as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pown as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  log2Int(...a: unknown[]): V3i { return new V3i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2Int as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  modP(...a: unknown[]): V3i { return new V3i((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.modP as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  step(...a: unknown[]): V3i { return new V3i((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p), 1 / p); }
  distance1(o: V3i): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z); }
  distanceMax(o: V3i): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  distanceMin(o: V3i): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  allSmaller(o: V3i | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)) && (this.z < (typeof o === "number" ? o : o.z)); }
  anySmaller(o: V3i | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)) || (this.z < (typeof o === "number" ? o : o.z)); }
  allGreater(o: V3i | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)) && (this.z > (typeof o === "number" ? o : o.z)); }
  anyGreater(o: V3i | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)) || (this.z > (typeof o === "number" ? o : o.z)); }
  allSmallerOrEqual(o: V3i | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)) && (this.z <= (typeof o === "number" ? o : o.z)); }
  anySmallerOrEqual(o: V3i | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)) || (this.z <= (typeof o === "number" ? o : o.z)); }
  allGreaterOrEqual(o: V3i | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)) && (this.z >= (typeof o === "number" ? o : o.z)); }
  anyGreaterOrEqual(o: V3i | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)) || (this.z >= (typeof o === "number" ? o : o.z)); }
  allEqual(o: V3i | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)) && (this.z === (typeof o === "number" ? o : o.z)); }
  anyEqual(o: V3i | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)) || (this.z === (typeof o === "number" ? o : o.z)); }
  allDifferent(o: V3i | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)) && (this.z !== (typeof o === "number" ? o : o.z)); }
  anyDifferent(o: V3i | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)) || (this.z !== (typeof o === "number" ? o : o.z)); }
  lexicalCompare(o: V3i): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : this.z < o.z ? -1 : this.z > o.z ? 1 : 0; }
  static { const p = V3i.prototype as any;
    p.clamp = function (this: V3i, a: unknown, b: unknown) { return new V3i((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z)); };
    p.min = function (this: V3i, ...a: unknown[]) { const all = a.flat(); return new V3i(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2)))); };
    p.max = function (this: V3i, ...a: unknown[]) { const all = a.flat(); return new V3i(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2)))); };
    { const own = p.distance; p.distance = function (this: V3i, o: V3i, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power) + Math.pow(Math.abs(this.z - o.z), power), 1 / power); }; }
  }
  static "+"(a: V3i, b: V3i): V3i;
  static "+"(a: V3i, b: number): V3i;
  static "+"(a: number, b: V3i): V3i;
  static "+"(a: any, b?: any): V3i {
    if (typeof a === "number") return new V3i(a + b.x, a + b.y, a + b.z);
    if (typeof b === "number") return new V3i(a.x + b, a.y + b, a.z + b);
    return a.add(b);
  }
  static "-"(a: V3i, b: V3i): V3i;
  static "-"(a: V3i, b: number): V3i;
  static "-"(a: number, b: V3i): V3i;
  static "-"(a: V3i): V3i;
  static "-"(a: any, b?: any): V3i {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V3i(a - b.x, a - b.y, a - b.z);
    if (typeof b === "number") return new V3i(a.x - b, a.y - b, a.z - b);
    return a.sub(b);
  }
  static "*"(a: V3i, b: V3i): V3i;
  static "*"(a: V3i, b: number): V3i;
  static "*"(a: number, b: V3i): V3i;
  static "*"(a: any, b?: any): V3i {
    if (typeof a === "number") return new V3i(a * b.x, a * b.y, a * b.z);
    return a.mul(b);
  }
  static "/"(a: V3i, b: V3i): V3i;
  static "/"(a: V3i, b: number): V3i;
  static "/"(a: number, b: V3i): V3i;
  static "/"(a: any, b?: any): V3i {
    if (typeof a === "number") return new V3i(Math.trunc(a / b.x), Math.trunc(a / b.y), Math.trunc(a / b.z));
    return a.div(b);
  }
  static "%"(a: V3i, b: V3i): V3i;
  static "%"(a: V3i, b: number): V3i;
  static "%"(a: number, b: V3i): V3i;
  static "%"(a: any, b?: any): V3i {
    if (typeof a === "number") return new V3i(a % b.x, a % b.y, a % b.z);
    return a.mod(b);
  }
  // </generated>
}
