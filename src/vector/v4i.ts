// V4i — 4-component int32 vector.
//
// Backed by an `Int32Array` of length 4. Components are truncated
// toward zero on assignment (TypedArray semantics).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2i } from "./v2i.js";
import { V3i } from "./v3i.js";
import { V4b } from "./v4b.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V2f } from "./v2f.js";
import { V2d } from "./v2d.js";
import { V3f } from "./v3f.js";
import { V3d } from "./v3d.js";
import { V4f } from "./v4f.js";
import { V4d } from "./v4d.js";
import { V4ui } from "./v4ui.js";
// </generated imports>

const I32_BYTES = 4;
const COMPONENT_COUNT = 4;
const BYTES = COMPONENT_COUNT * I32_BYTES;

export class V4i {
  static readonly __aardworxMathBrand: "V4i" = "V4i";

  /** @internal */
  readonly _data: Int32Array;

  /**
   * Four scalars or any combination of scalars + V2i + V3i totalling
   * four components. Mirrors GLSL/WGSL `ivec4(...)` promotion.
   */
  constructor(x?: number, y?: number, z?: number, w?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0, z: number | VectorArg = 0, w: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || typeof w !== "number" || arguments.length === 1) [x, y, z, w] = vectorArgs(4, arguments, true) as [number, number, number, number];
    this._data = new Int32Array([x, y, z, w] as number[]);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V4i {
    const v = Object.create(V4i.prototype) as { _data: Int32Array };
    v._data = new Int32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V4i;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  static readonly zero: V4i = new V4i(0, 0, 0, 0);
  static readonly one: V4i = new V4i(1, 1, 1, 1);
  static readonly unitX: V4i = new V4i(1, 0, 0, 0);
  static readonly unitY: V4i = new V4i(0, 1, 0, 0);
  static readonly unitZ: V4i = new V4i(0, 0, 1, 0);
  static readonly unitW: V4i = new V4i(0, 0, 0, 1);

  static splat(s: number): V4i { return new V4i(s, s, s, s); }

  static copy(other: V4i): V4i {
    return new V4i(other._data[0]!, other._data[1]!, other._data[2]!, other._data[3]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V4i {
    return new V4i(arr[offset]!, arr[offset + 1]!, arr[offset + 2]!, arr[offset + 3]!);
  }

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }
  get z(): number { return this._data[2]!; }
  set z(v: number) { this._data[2] = v; }
  get w(): number { return this._data[3]!; }
  set w(v: number) { this._data[3] = v; }

  add(other: V4i): V4i {
    return new V4i(
      this._data[0]! + other._data[0]!,
      this._data[1]! + other._data[1]!,
      this._data[2]! + other._data[2]!,
      this._data[3]! + other._data[3]!,
    );
  }
  sub(other: V4i): V4i {
    return new V4i(
      this._data[0]! - other._data[0]!,
      this._data[1]! - other._data[1]!,
      this._data[2]! - other._data[2]!,
      this._data[3]! - other._data[3]!,
    );
  }
  neg(): V4i {
    return new V4i(-this._data[0]!, -this._data[1]!, -this._data[2]!, -this._data[3]!);
  }

  mul(other: V4i | number): V4i {
    if (typeof other === "number") {
      return new V4i(
        this._data[0]! * other, this._data[1]! * other,
        this._data[2]! * other, this._data[3]! * other,
      );
    }
    return new V4i(
      this._data[0]! * other._data[0]!,
      this._data[1]! * other._data[1]!,
      this._data[2]! * other._data[2]!,
      this._data[3]! * other._data[3]!,
    );
  }

  div(other: V4i | number): V4i {
    if (typeof other === "number") {
      return new V4i(
        this._data[0]! / other, this._data[1]! / other,
        this._data[2]! / other, this._data[3]! / other,
      );
    }
    return new V4i(
      this._data[0]! / other._data[0]!,
      this._data[1]! / other._data[1]!,
      this._data[2]! / other._data[2]!,
      this._data[3]! / other._data[3]!,
    );
  }

  mod(other: V4i | number): V4i {
    if (typeof other === "number") {
      return new V4i(
        this._data[0]! % other, this._data[1]! % other,
        this._data[2]! % other, this._data[3]! % other,
      );
    }
    return new V4i(
      this._data[0]! % other._data[0]!,
      this._data[1]! % other._data[1]!,
      this._data[2]! % other._data[2]!,
      this._data[3]! % other._data[3]!,
    );
  }

  // ---------- bitwise ----------

  bitAnd(other: V4i | number): V4i {
    if (typeof other === "number") {
      return new V4i(
        this._data[0]! & other, this._data[1]! & other,
        this._data[2]! & other, this._data[3]! & other,
      );
    }
    return new V4i(
      this._data[0]! & other._data[0]!,
      this._data[1]! & other._data[1]!,
      this._data[2]! & other._data[2]!,
      this._data[3]! & other._data[3]!,
    );
  }
  bitOr(other: V4i | number): V4i {
    if (typeof other === "number") {
      return new V4i(
        this._data[0]! | other, this._data[1]! | other,
        this._data[2]! | other, this._data[3]! | other,
      );
    }
    return new V4i(
      this._data[0]! | other._data[0]!,
      this._data[1]! | other._data[1]!,
      this._data[2]! | other._data[2]!,
      this._data[3]! | other._data[3]!,
    );
  }
  bitXor(other: V4i | number): V4i {
    if (typeof other === "number") {
      return new V4i(
        this._data[0]! ^ other, this._data[1]! ^ other,
        this._data[2]! ^ other, this._data[3]! ^ other,
      );
    }
    return new V4i(
      this._data[0]! ^ other._data[0]!,
      this._data[1]! ^ other._data[1]!,
      this._data[2]! ^ other._data[2]!,
      this._data[3]! ^ other._data[3]!,
    );
  }
  bitNot(): V4i {
    return new V4i(~this._data[0]!, ~this._data[1]!, ~this._data[2]!, ~this._data[3]!);
  }
  shiftLeft(s: number): V4i {
    return new V4i(
      this._data[0]! << s, this._data[1]! << s,
      this._data[2]! << s, this._data[3]! << s,
    );
  }
  shiftRight(s: number): V4i {
    return new V4i(
      this._data[0]! >> s, this._data[1]! >> s,
      this._data[2]! >> s, this._data[3]! >> s,
    );
  }

  dot(other: V4i): number {
    return (
      this._data[0]! * other._data[0]! +
      this._data[1]! * other._data[1]! +
      this._data[2]! * other._data[2]! +
      this._data[3]! * other._data[3]!
    );
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!, z = this._data[2]!, w = this._data[3]!;
    return x * x + y * y + z * z + w * w;
  }
  length(): number { return Math.sqrt(this.lengthSquared()); }
  distanceSquared(other: V4i): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    const dz = this._data[2]! - other._data[2]!;
    const dw = this._data[3]! - other._data[3]!;
    return dx * dx + dy * dy + dz * dz + dw * dw;
  }
  distance(other: V4i): number { return Math.sqrt(this.distanceSquared(other)); }

  abs(): V4i {
    return new V4i(
      Math.abs(this._data[0]!), Math.abs(this._data[1]!),
      Math.abs(this._data[2]!), Math.abs(this._data[3]!),
    );
  }
  floor(): V4i { return V4i.copy(this); }
  ceil(): V4i { return V4i.copy(this); }
  round(): V4i { return V4i.copy(this); }
  fract(): V4i { return V4i.zero; }
  sign(): V4i {
    return new V4i(
      Math.sign(this._data[0]!), Math.sign(this._data[1]!),
      Math.sign(this._data[2]!), Math.sign(this._data[3]!),
    );
  }

  min(other: V4i): V4i {
    return new V4i(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
      Math.min(this._data[3]!, other._data[3]!),
    );
  }
  max(other: V4i): V4i {
    return new V4i(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
      Math.max(this._data[3]!, other._data[3]!),
    );
  }
  clamp(lo: V4i, hi: V4i): V4i {
    return new V4i(
      Math.min(Math.max(this._data[0]!, lo._data[0]!), hi._data[0]!),
      Math.min(Math.max(this._data[1]!, lo._data[1]!), hi._data[1]!),
      Math.min(Math.max(this._data[2]!, lo._data[2]!), hi._data[2]!),
      Math.min(Math.max(this._data[3]!, lo._data[3]!), hi._data[3]!),
    );
  }

  minComp(): number {
    return Math.min(this._data[0]!, this._data[1]!, this._data[2]!, this._data[3]!);
  }
  maxComp(): number {
    return Math.max(this._data[0]!, this._data[1]!, this._data[2]!, this._data[3]!);
  }
  sumComp(): number {
    return this._data[0]! + this._data[1]! + this._data[2]! + this._data[3]!;
  }

  lt(other: V4i): V4b {
    return new V4b(
      this._data[0]! < other._data[0]!, this._data[1]! < other._data[1]!,
      this._data[2]! < other._data[2]!, this._data[3]! < other._data[3]!,
    );
  }
  le(other: V4i): V4b {
    return new V4b(
      this._data[0]! <= other._data[0]!, this._data[1]! <= other._data[1]!,
      this._data[2]! <= other._data[2]!, this._data[3]! <= other._data[3]!,
    );
  }
  gt(other: V4i): V4b {
    return new V4b(
      this._data[0]! > other._data[0]!, this._data[1]! > other._data[1]!,
      this._data[2]! > other._data[2]!, this._data[3]! > other._data[3]!,
    );
  }
  ge(other: V4i): V4b {
    return new V4b(
      this._data[0]! >= other._data[0]!, this._data[1]! >= other._data[1]!,
      this._data[2]! >= other._data[2]!, this._data[3]! >= other._data[3]!,
    );
  }
  eq(other: V4i): V4b {
    return new V4b(
      this._data[0]! === other._data[0]!, this._data[1]! === other._data[1]!,
      this._data[2]! === other._data[2]!, this._data[3]! === other._data[3]!,
    );
  }
  neq(other: V4i): V4b {
    return new V4b(
      this._data[0]! !== other._data[0]!, this._data[1]! !== other._data[1]!,
      this._data[2]! !== other._data[2]!, this._data[3]! !== other._data[3]!,
    );
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V4i)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2] &&
      this._data[3] === other._data[3]
    );
  }

  approxEqual(other: V4i, eps: number): boolean {
    return (
      Math.abs(this._data[0]! - other._data[0]!) <= eps &&
      Math.abs(this._data[1]! - other._data[1]!) <= eps &&
      Math.abs(this._data[2]! - other._data[2]!) <= eps &&
      Math.abs(this._data[3]! - other._data[3]!) <= eps
    );
  }

  getHashCode(): number {
    let h = hashNumber(this._data[0]!);
    h = combineHash(h, hashNumber(this._data[1]!));
    h = combineHash(h, hashNumber(this._data[2]!));
    h = combineHash(h, hashNumber(this._data[3]!));
    return h;
  }

  toString(): string {
    return `V4i(${this._data[0]}, ${this._data[1]}, ${this._data[2]}, ${this._data[3]})`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield this._data[0]!;
    yield this._data[1]!;
    yield this._data[2]!;
    yield this._data[3]!;
  }

  toArray(): [number, number, number, number] {
    return [this._data[0]!, this._data[1]!, this._data[2]!, this._data[3]!];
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


  static addInto(a: V4i, b: V4i, target: V4i): V4i {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    target._data[2] = a._data[2]! + b._data[2]!;
    target._data[3] = a._data[3]! + b._data[3]!;
    return target;
  }
  static subInto(a: V4i, b: V4i, target: V4i): V4i {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    target._data[2] = a._data[2]! - b._data[2]!;
    target._data[3] = a._data[3]! - b._data[3]!;
    return target;
  }
  static mulInto(a: V4i, b: V4i | number, target: V4i): V4i {
    if (typeof b === "number") {
      target._data[0] = a._data[0]! * b;
      target._data[1] = a._data[1]! * b;
      target._data[2] = a._data[2]! * b;
      target._data[3] = a._data[3]! * b;
    } else {
      target._data[0] = a._data[0]! * b._data[0]!;
      target._data[1] = a._data[1]! * b._data[1]!;
      target._data[2] = a._data[2]! * b._data[2]!;
      target._data[3] = a._data[3]! * b._data[3]!;
    }
    return target;
  }
  static copyInto(from: V4i, target: V4i): V4i {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    target._data[3] = from._data[3]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V4i): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
  }
  "-="(o: V4i): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
    this._data[3]! -= o._data[3]!;
  }
  "*="(o: V4i): void;
  "*="(o: number): void;
  "*="(o: V4i | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; this._data[2]! *= o; this._data[3]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
    this._data[2]! *= o._data[2]!;
    this._data[3]! *= o._data[3]!;
  }
  }
  "/="(o: V4i): void;
  "/="(o: number): void;
  "/="(o: V4i | number): void {
    if (typeof o === "number") { const inv = 1 / o; this._data[0]! *= inv; this._data[1]! *= inv; this._data[2]! *= inv; this._data[3]! *= inv; }
    else {
    this._data[0]! /= o._data[0]!;
    this._data[1]! /= o._data[1]!;
    this._data[2]! /= o._data[2]!;
    this._data[3]! /= o._data[3]!;
  }
  }
  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get p_X(): number { return this.x; }
  get p_Y(): number { return this.y; }
  get p_Z(): number { return this.z; }
  get p_W(): number { return this.w; }
  get majorDim(): number { return ((a) => a.indexOf(Math.max(...a)))([this.x, this.y, this.z, this.w]); }
  get minorDim(): number { return ((a) => a.indexOf(Math.min(...a)))([this.x, this.y, this.z, this.w]); }
  get minElement(): number { return Math.min(this.x, this.y, this.z, this.w); }
  get maxElement(): number { return Math.max(this.x, this.y, this.z, this.w); }
  static get maxValue(): V4i { return new V4i(2147483647, 2147483647, 2147483647, 2147483647); }
  static get minValue(): V4i { return new V4i(-2147483648, -2147483648, -2147483648, -2147483648); }
  static get xAxis(): V4i { return new V4i(1, 0, 0, 0); }
  static get yAxis(): V4i { return new V4i(0, 1, 0, 0); }
  static get zAxis(): V4i { return new V4i(0, 0, 1, 0); }
  static get wAxis(): V4i { return new V4i(0, 0, 0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w)); }
  get pnx(): V3i { return new V3i(1, -1, this.x); }
  get pny(): V3i { return new V3i(1, -1, this.y); }
  get pnz(): V3i { return new V3i(1, -1, this.z); }
  get pnw(): V3i { return new V3i(1, -1, this.w); }
  get pxn(): V3i { return new V3i(1, this.x, -1); }
  get pyn(): V3i { return new V3i(1, this.y, -1); }
  get pzn(): V3i { return new V3i(1, this.z, -1); }
  get pwn(): V3i { return new V3i(1, this.w, -1); }
  get npx(): V3i { return new V3i(-1, 1, this.x); }
  get npy(): V3i { return new V3i(-1, 1, this.y); }
  get npz(): V3i { return new V3i(-1, 1, this.z); }
  get npw(): V3i { return new V3i(-1, 1, this.w); }
  get nxp(): V3i { return new V3i(-1, this.x, 1); }
  get nyp(): V3i { return new V3i(-1, this.y, 1); }
  get nzp(): V3i { return new V3i(-1, this.z, 1); }
  get nwp(): V3i { return new V3i(-1, this.w, 1); }
  get xpn(): V3i { return new V3i(this.x, 1, -1); }
  get xnp(): V3i { return new V3i(this.x, -1, 1); }
  get ypn(): V3i { return new V3i(this.y, 1, -1); }
  get ynp(): V3i { return new V3i(this.y, -1, 1); }
  get zpn(): V3i { return new V3i(this.z, 1, -1); }
  get znp(): V3i { return new V3i(this.z, -1, 1); }
  get wpn(): V3i { return new V3i(this.w, 1, -1); }
  get wnp(): V3i { return new V3i(this.w, -1, 1); }
  static get oopn(): V4i { return new V4i(0, 0, 1, -1); }
  static get oonp(): V4i { return new V4i(0, 0, -1, 1); }
  static get opon(): V4i { return new V4i(0, 1, 0, -1); }
  static get oppn(): V4i { return new V4i(0, 1, 1, -1); }
  static get opno(): V4i { return new V4i(0, 1, -1, 0); }
  static get opnp(): V4i { return new V4i(0, 1, -1, 1); }
  static get opnn(): V4i { return new V4i(0, 1, -1, -1); }
  get opnx(): V4i { return new V4i(0, 1, -1, this.x); }
  get opny(): V4i { return new V4i(0, 1, -1, this.y); }
  get opnz(): V4i { return new V4i(0, 1, -1, this.z); }
  get opnw(): V4i { return new V4i(0, 1, -1, this.w); }
  get opxn(): V4i { return new V4i(0, 1, this.x, -1); }
  get opyn(): V4i { return new V4i(0, 1, this.y, -1); }
  get opzn(): V4i { return new V4i(0, 1, this.z, -1); }
  get opwn(): V4i { return new V4i(0, 1, this.w, -1); }
  static get onop(): V4i { return new V4i(0, -1, 0, 1); }
  static get onpo(): V4i { return new V4i(0, -1, 1, 0); }
  static get onpp(): V4i { return new V4i(0, -1, 1, 1); }
  static get onpn(): V4i { return new V4i(0, -1, 1, -1); }
  get onpx(): V4i { return new V4i(0, -1, 1, this.x); }
  get onpy(): V4i { return new V4i(0, -1, 1, this.y); }
  get onpz(): V4i { return new V4i(0, -1, 1, this.z); }
  get onpw(): V4i { return new V4i(0, -1, 1, this.w); }
  static get onnp(): V4i { return new V4i(0, -1, -1, 1); }
  get onxp(): V4i { return new V4i(0, -1, this.x, 1); }
  get onyp(): V4i { return new V4i(0, -1, this.y, 1); }
  get onzp(): V4i { return new V4i(0, -1, this.z, 1); }
  get onwp(): V4i { return new V4i(0, -1, this.w, 1); }
  get oxpn(): V4i { return new V4i(0, this.x, 1, -1); }
  get oxnp(): V4i { return new V4i(0, this.x, -1, 1); }
  get oypn(): V4i { return new V4i(0, this.y, 1, -1); }
  get oynp(): V4i { return new V4i(0, this.y, -1, 1); }
  get ozpn(): V4i { return new V4i(0, this.z, 1, -1); }
  get oznp(): V4i { return new V4i(0, this.z, -1, 1); }
  get owpn(): V4i { return new V4i(0, this.w, 1, -1); }
  get ownp(): V4i { return new V4i(0, this.w, -1, 1); }
  static get poon(): V4i { return new V4i(1, 0, 0, -1); }
  static get popn(): V4i { return new V4i(1, 0, 1, -1); }
  static get pono(): V4i { return new V4i(1, 0, -1, 0); }
  static get ponp(): V4i { return new V4i(1, 0, -1, 1); }
  static get ponn(): V4i { return new V4i(1, 0, -1, -1); }
  get ponx(): V4i { return new V4i(1, 0, -1, this.x); }
  get pony(): V4i { return new V4i(1, 0, -1, this.y); }
  get ponz(): V4i { return new V4i(1, 0, -1, this.z); }
  get ponw(): V4i { return new V4i(1, 0, -1, this.w); }
  get poxn(): V4i { return new V4i(1, 0, this.x, -1); }
  get poyn(): V4i { return new V4i(1, 0, this.y, -1); }
  get pozn(): V4i { return new V4i(1, 0, this.z, -1); }
  get pown(): V4i { return new V4i(1, 0, this.w, -1); }
  static get ppon(): V4i { return new V4i(1, 1, 0, -1); }
  static get pppn(): V4i { return new V4i(1, 1, 1, -1); }
  static get ppno(): V4i { return new V4i(1, 1, -1, 0); }
  static get ppnp(): V4i { return new V4i(1, 1, -1, 1); }
  static get ppnn(): V4i { return new V4i(1, 1, -1, -1); }
  get ppnx(): V4i { return new V4i(1, 1, -1, this.x); }
  get ppny(): V4i { return new V4i(1, 1, -1, this.y); }
  get ppnz(): V4i { return new V4i(1, 1, -1, this.z); }
  get ppnw(): V4i { return new V4i(1, 1, -1, this.w); }
  get ppxn(): V4i { return new V4i(1, 1, this.x, -1); }
  get ppyn(): V4i { return new V4i(1, 1, this.y, -1); }
  get ppzn(): V4i { return new V4i(1, 1, this.z, -1); }
  get ppwn(): V4i { return new V4i(1, 1, this.w, -1); }
  static get pnoo(): V4i { return new V4i(1, -1, 0, 0); }
  static get pnop(): V4i { return new V4i(1, -1, 0, 1); }
  static get pnon(): V4i { return new V4i(1, -1, 0, -1); }
  get pnox(): V4i { return new V4i(1, -1, 0, this.x); }
  get pnoy(): V4i { return new V4i(1, -1, 0, this.y); }
  get pnoz(): V4i { return new V4i(1, -1, 0, this.z); }
  get pnow(): V4i { return new V4i(1, -1, 0, this.w); }
  static get pnpo(): V4i { return new V4i(1, -1, 1, 0); }
  static get pnpp(): V4i { return new V4i(1, -1, 1, 1); }
  static get pnpn(): V4i { return new V4i(1, -1, 1, -1); }
  get pnpx(): V4i { return new V4i(1, -1, 1, this.x); }
  get pnpy(): V4i { return new V4i(1, -1, 1, this.y); }
  get pnpz(): V4i { return new V4i(1, -1, 1, this.z); }
  get pnpw(): V4i { return new V4i(1, -1, 1, this.w); }
  static get pnno(): V4i { return new V4i(1, -1, -1, 0); }
  static get pnnp(): V4i { return new V4i(1, -1, -1, 1); }
  static get pnnn(): V4i { return new V4i(1, -1, -1, -1); }
  get pnnx(): V4i { return new V4i(1, -1, -1, this.x); }
  get pnny(): V4i { return new V4i(1, -1, -1, this.y); }
  get pnnz(): V4i { return new V4i(1, -1, -1, this.z); }
  get pnnw(): V4i { return new V4i(1, -1, -1, this.w); }
  get pnxo(): V4i { return new V4i(1, -1, this.x, 0); }
  get pnxp(): V4i { return new V4i(1, -1, this.x, 1); }
  get pnxn(): V4i { return new V4i(1, -1, this.x, -1); }
  get pnxx(): V4i { return new V4i(1, -1, this.x, this.x); }
  get pnxy(): V4i { return new V4i(1, -1, this.x, this.y); }
  get pnxz(): V4i { return new V4i(1, -1, this.x, this.z); }
  get pnxw(): V4i { return new V4i(1, -1, this.x, this.w); }
  get pnyo(): V4i { return new V4i(1, -1, this.y, 0); }
  get pnyp(): V4i { return new V4i(1, -1, this.y, 1); }
  get pnyn(): V4i { return new V4i(1, -1, this.y, -1); }
  get pnyx(): V4i { return new V4i(1, -1, this.y, this.x); }
  get pnyy(): V4i { return new V4i(1, -1, this.y, this.y); }
  get pnyz(): V4i { return new V4i(1, -1, this.y, this.z); }
  get pnyw(): V4i { return new V4i(1, -1, this.y, this.w); }
  get pnzo(): V4i { return new V4i(1, -1, this.z, 0); }
  get pnzp(): V4i { return new V4i(1, -1, this.z, 1); }
  get pnzn(): V4i { return new V4i(1, -1, this.z, -1); }
  get pnzx(): V4i { return new V4i(1, -1, this.z, this.x); }
  get pnzy(): V4i { return new V4i(1, -1, this.z, this.y); }
  get pnzz(): V4i { return new V4i(1, -1, this.z, this.z); }
  get pnzw(): V4i { return new V4i(1, -1, this.z, this.w); }
  get pnwo(): V4i { return new V4i(1, -1, this.w, 0); }
  get pnwp(): V4i { return new V4i(1, -1, this.w, 1); }
  get pnwn(): V4i { return new V4i(1, -1, this.w, -1); }
  get pnwx(): V4i { return new V4i(1, -1, this.w, this.x); }
  get pnwy(): V4i { return new V4i(1, -1, this.w, this.y); }
  get pnwz(): V4i { return new V4i(1, -1, this.w, this.z); }
  get pnww(): V4i { return new V4i(1, -1, this.w, this.w); }
  get pxon(): V4i { return new V4i(1, this.x, 0, -1); }
  get pxpn(): V4i { return new V4i(1, this.x, 1, -1); }
  get pxno(): V4i { return new V4i(1, this.x, -1, 0); }
  get pxnp(): V4i { return new V4i(1, this.x, -1, 1); }
  get pxnn(): V4i { return new V4i(1, this.x, -1, -1); }
  get pxnx(): V4i { return new V4i(1, this.x, -1, this.x); }
  get pxny(): V4i { return new V4i(1, this.x, -1, this.y); }
  get pxnz(): V4i { return new V4i(1, this.x, -1, this.z); }
  get pxnw(): V4i { return new V4i(1, this.x, -1, this.w); }
  get pxxn(): V4i { return new V4i(1, this.x, this.x, -1); }
  get pxyn(): V4i { return new V4i(1, this.x, this.y, -1); }
  get pxzn(): V4i { return new V4i(1, this.x, this.z, -1); }
  get pxwn(): V4i { return new V4i(1, this.x, this.w, -1); }
  get pyon(): V4i { return new V4i(1, this.y, 0, -1); }
  get pypn(): V4i { return new V4i(1, this.y, 1, -1); }
  get pyno(): V4i { return new V4i(1, this.y, -1, 0); }
  get pynp(): V4i { return new V4i(1, this.y, -1, 1); }
  get pynn(): V4i { return new V4i(1, this.y, -1, -1); }
  get pynx(): V4i { return new V4i(1, this.y, -1, this.x); }
  get pyny(): V4i { return new V4i(1, this.y, -1, this.y); }
  get pynz(): V4i { return new V4i(1, this.y, -1, this.z); }
  get pynw(): V4i { return new V4i(1, this.y, -1, this.w); }
  get pyxn(): V4i { return new V4i(1, this.y, this.x, -1); }
  get pyyn(): V4i { return new V4i(1, this.y, this.y, -1); }
  get pyzn(): V4i { return new V4i(1, this.y, this.z, -1); }
  get pywn(): V4i { return new V4i(1, this.y, this.w, -1); }
  get pzon(): V4i { return new V4i(1, this.z, 0, -1); }
  get pzpn(): V4i { return new V4i(1, this.z, 1, -1); }
  get pzno(): V4i { return new V4i(1, this.z, -1, 0); }
  get pznp(): V4i { return new V4i(1, this.z, -1, 1); }
  get pznn(): V4i { return new V4i(1, this.z, -1, -1); }
  get pznx(): V4i { return new V4i(1, this.z, -1, this.x); }
  get pzny(): V4i { return new V4i(1, this.z, -1, this.y); }
  get pznz(): V4i { return new V4i(1, this.z, -1, this.z); }
  get pznw(): V4i { return new V4i(1, this.z, -1, this.w); }
  get pzxn(): V4i { return new V4i(1, this.z, this.x, -1); }
  get pzyn(): V4i { return new V4i(1, this.z, this.y, -1); }
  get pzzn(): V4i { return new V4i(1, this.z, this.z, -1); }
  get pzwn(): V4i { return new V4i(1, this.z, this.w, -1); }
  get pwon(): V4i { return new V4i(1, this.w, 0, -1); }
  get pwpn(): V4i { return new V4i(1, this.w, 1, -1); }
  get pwno(): V4i { return new V4i(1, this.w, -1, 0); }
  get pwnp(): V4i { return new V4i(1, this.w, -1, 1); }
  get pwnn(): V4i { return new V4i(1, this.w, -1, -1); }
  get pwnx(): V4i { return new V4i(1, this.w, -1, this.x); }
  get pwny(): V4i { return new V4i(1, this.w, -1, this.y); }
  get pwnz(): V4i { return new V4i(1, this.w, -1, this.z); }
  get pwnw(): V4i { return new V4i(1, this.w, -1, this.w); }
  get pwxn(): V4i { return new V4i(1, this.w, this.x, -1); }
  get pwyn(): V4i { return new V4i(1, this.w, this.y, -1); }
  get pwzn(): V4i { return new V4i(1, this.w, this.z, -1); }
  get pwwn(): V4i { return new V4i(1, this.w, this.w, -1); }
  static get noop(): V4i { return new V4i(-1, 0, 0, 1); }
  static get nopo(): V4i { return new V4i(-1, 0, 1, 0); }
  static get nopp(): V4i { return new V4i(-1, 0, 1, 1); }
  static get nopn(): V4i { return new V4i(-1, 0, 1, -1); }
  get nopx(): V4i { return new V4i(-1, 0, 1, this.x); }
  get nopy(): V4i { return new V4i(-1, 0, 1, this.y); }
  get nopz(): V4i { return new V4i(-1, 0, 1, this.z); }
  get nopw(): V4i { return new V4i(-1, 0, 1, this.w); }
  static get nonp(): V4i { return new V4i(-1, 0, -1, 1); }
  get noxp(): V4i { return new V4i(-1, 0, this.x, 1); }
  get noyp(): V4i { return new V4i(-1, 0, this.y, 1); }
  get nozp(): V4i { return new V4i(-1, 0, this.z, 1); }
  get nowp(): V4i { return new V4i(-1, 0, this.w, 1); }
  static get npoo(): V4i { return new V4i(-1, 1, 0, 0); }
  static get npop(): V4i { return new V4i(-1, 1, 0, 1); }
  static get npon(): V4i { return new V4i(-1, 1, 0, -1); }
  get npox(): V4i { return new V4i(-1, 1, 0, this.x); }
  get npoy(): V4i { return new V4i(-1, 1, 0, this.y); }
  get npoz(): V4i { return new V4i(-1, 1, 0, this.z); }
  get npow(): V4i { return new V4i(-1, 1, 0, this.w); }
  static get nppo(): V4i { return new V4i(-1, 1, 1, 0); }
  static get nppp(): V4i { return new V4i(-1, 1, 1, 1); }
  static get nppn(): V4i { return new V4i(-1, 1, 1, -1); }
  get nppx(): V4i { return new V4i(-1, 1, 1, this.x); }
  get nppy(): V4i { return new V4i(-1, 1, 1, this.y); }
  get nppz(): V4i { return new V4i(-1, 1, 1, this.z); }
  get nppw(): V4i { return new V4i(-1, 1, 1, this.w); }
  static get npno(): V4i { return new V4i(-1, 1, -1, 0); }
  static get npnp(): V4i { return new V4i(-1, 1, -1, 1); }
  static get npnn(): V4i { return new V4i(-1, 1, -1, -1); }
  get npnx(): V4i { return new V4i(-1, 1, -1, this.x); }
  get npny(): V4i { return new V4i(-1, 1, -1, this.y); }
  get npnz(): V4i { return new V4i(-1, 1, -1, this.z); }
  get npnw(): V4i { return new V4i(-1, 1, -1, this.w); }
  get npxo(): V4i { return new V4i(-1, 1, this.x, 0); }
  get npxp(): V4i { return new V4i(-1, 1, this.x, 1); }
  get npxn(): V4i { return new V4i(-1, 1, this.x, -1); }
  get npxx(): V4i { return new V4i(-1, 1, this.x, this.x); }
  get npxy(): V4i { return new V4i(-1, 1, this.x, this.y); }
  get npxz(): V4i { return new V4i(-1, 1, this.x, this.z); }
  get npxw(): V4i { return new V4i(-1, 1, this.x, this.w); }
  get npyo(): V4i { return new V4i(-1, 1, this.y, 0); }
  get npyp(): V4i { return new V4i(-1, 1, this.y, 1); }
  get npyn(): V4i { return new V4i(-1, 1, this.y, -1); }
  get npyx(): V4i { return new V4i(-1, 1, this.y, this.x); }
  get npyy(): V4i { return new V4i(-1, 1, this.y, this.y); }
  get npyz(): V4i { return new V4i(-1, 1, this.y, this.z); }
  get npyw(): V4i { return new V4i(-1, 1, this.y, this.w); }
  get npzo(): V4i { return new V4i(-1, 1, this.z, 0); }
  get npzp(): V4i { return new V4i(-1, 1, this.z, 1); }
  get npzn(): V4i { return new V4i(-1, 1, this.z, -1); }
  get npzx(): V4i { return new V4i(-1, 1, this.z, this.x); }
  get npzy(): V4i { return new V4i(-1, 1, this.z, this.y); }
  get npzz(): V4i { return new V4i(-1, 1, this.z, this.z); }
  get npzw(): V4i { return new V4i(-1, 1, this.z, this.w); }
  get npwo(): V4i { return new V4i(-1, 1, this.w, 0); }
  get npwp(): V4i { return new V4i(-1, 1, this.w, 1); }
  get npwn(): V4i { return new V4i(-1, 1, this.w, -1); }
  get npwx(): V4i { return new V4i(-1, 1, this.w, this.x); }
  get npwy(): V4i { return new V4i(-1, 1, this.w, this.y); }
  get npwz(): V4i { return new V4i(-1, 1, this.w, this.z); }
  get npww(): V4i { return new V4i(-1, 1, this.w, this.w); }
  static get nnop(): V4i { return new V4i(-1, -1, 0, 1); }
  static get nnpo(): V4i { return new V4i(-1, -1, 1, 0); }
  static get nnpp(): V4i { return new V4i(-1, -1, 1, 1); }
  static get nnpn(): V4i { return new V4i(-1, -1, 1, -1); }
  get nnpx(): V4i { return new V4i(-1, -1, 1, this.x); }
  get nnpy(): V4i { return new V4i(-1, -1, 1, this.y); }
  get nnpz(): V4i { return new V4i(-1, -1, 1, this.z); }
  get nnpw(): V4i { return new V4i(-1, -1, 1, this.w); }
  static get nnnp(): V4i { return new V4i(-1, -1, -1, 1); }
  get nnxp(): V4i { return new V4i(-1, -1, this.x, 1); }
  get nnyp(): V4i { return new V4i(-1, -1, this.y, 1); }
  get nnzp(): V4i { return new V4i(-1, -1, this.z, 1); }
  get nnwp(): V4i { return new V4i(-1, -1, this.w, 1); }
  get nxop(): V4i { return new V4i(-1, this.x, 0, 1); }
  get nxpo(): V4i { return new V4i(-1, this.x, 1, 0); }
  get nxpp(): V4i { return new V4i(-1, this.x, 1, 1); }
  get nxpn(): V4i { return new V4i(-1, this.x, 1, -1); }
  get nxpx(): V4i { return new V4i(-1, this.x, 1, this.x); }
  get nxpy(): V4i { return new V4i(-1, this.x, 1, this.y); }
  get nxpz(): V4i { return new V4i(-1, this.x, 1, this.z); }
  get nxpw(): V4i { return new V4i(-1, this.x, 1, this.w); }
  get nxnp(): V4i { return new V4i(-1, this.x, -1, 1); }
  get nxxp(): V4i { return new V4i(-1, this.x, this.x, 1); }
  get nxyp(): V4i { return new V4i(-1, this.x, this.y, 1); }
  get nxzp(): V4i { return new V4i(-1, this.x, this.z, 1); }
  get nxwp(): V4i { return new V4i(-1, this.x, this.w, 1); }
  get nyop(): V4i { return new V4i(-1, this.y, 0, 1); }
  get nypo(): V4i { return new V4i(-1, this.y, 1, 0); }
  get nypp(): V4i { return new V4i(-1, this.y, 1, 1); }
  get nypn(): V4i { return new V4i(-1, this.y, 1, -1); }
  get nypx(): V4i { return new V4i(-1, this.y, 1, this.x); }
  get nypy(): V4i { return new V4i(-1, this.y, 1, this.y); }
  get nypz(): V4i { return new V4i(-1, this.y, 1, this.z); }
  get nypw(): V4i { return new V4i(-1, this.y, 1, this.w); }
  get nynp(): V4i { return new V4i(-1, this.y, -1, 1); }
  get nyxp(): V4i { return new V4i(-1, this.y, this.x, 1); }
  get nyyp(): V4i { return new V4i(-1, this.y, this.y, 1); }
  get nyzp(): V4i { return new V4i(-1, this.y, this.z, 1); }
  get nywp(): V4i { return new V4i(-1, this.y, this.w, 1); }
  get nzop(): V4i { return new V4i(-1, this.z, 0, 1); }
  get nzpo(): V4i { return new V4i(-1, this.z, 1, 0); }
  get nzpp(): V4i { return new V4i(-1, this.z, 1, 1); }
  get nzpn(): V4i { return new V4i(-1, this.z, 1, -1); }
  get nzpx(): V4i { return new V4i(-1, this.z, 1, this.x); }
  get nzpy(): V4i { return new V4i(-1, this.z, 1, this.y); }
  get nzpz(): V4i { return new V4i(-1, this.z, 1, this.z); }
  get nzpw(): V4i { return new V4i(-1, this.z, 1, this.w); }
  get nznp(): V4i { return new V4i(-1, this.z, -1, 1); }
  get nzxp(): V4i { return new V4i(-1, this.z, this.x, 1); }
  get nzyp(): V4i { return new V4i(-1, this.z, this.y, 1); }
  get nzzp(): V4i { return new V4i(-1, this.z, this.z, 1); }
  get nzwp(): V4i { return new V4i(-1, this.z, this.w, 1); }
  get nwop(): V4i { return new V4i(-1, this.w, 0, 1); }
  get nwpo(): V4i { return new V4i(-1, this.w, 1, 0); }
  get nwpp(): V4i { return new V4i(-1, this.w, 1, 1); }
  get nwpn(): V4i { return new V4i(-1, this.w, 1, -1); }
  get nwpx(): V4i { return new V4i(-1, this.w, 1, this.x); }
  get nwpy(): V4i { return new V4i(-1, this.w, 1, this.y); }
  get nwpz(): V4i { return new V4i(-1, this.w, 1, this.z); }
  get nwpw(): V4i { return new V4i(-1, this.w, 1, this.w); }
  get nwnp(): V4i { return new V4i(-1, this.w, -1, 1); }
  get nwxp(): V4i { return new V4i(-1, this.w, this.x, 1); }
  get nwyp(): V4i { return new V4i(-1, this.w, this.y, 1); }
  get nwzp(): V4i { return new V4i(-1, this.w, this.z, 1); }
  get nwwp(): V4i { return new V4i(-1, this.w, this.w, 1); }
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
  get xpnw(): V4i { return new V4i(this.x, 1, -1, this.w); }
  get xpxn(): V4i { return new V4i(this.x, 1, this.x, -1); }
  get xpyn(): V4i { return new V4i(this.x, 1, this.y, -1); }
  get xpzn(): V4i { return new V4i(this.x, 1, this.z, -1); }
  get xpwn(): V4i { return new V4i(this.x, 1, this.w, -1); }
  get xnop(): V4i { return new V4i(this.x, -1, 0, 1); }
  get xnpo(): V4i { return new V4i(this.x, -1, 1, 0); }
  get xnpp(): V4i { return new V4i(this.x, -1, 1, 1); }
  get xnpn(): V4i { return new V4i(this.x, -1, 1, -1); }
  get xnpx(): V4i { return new V4i(this.x, -1, 1, this.x); }
  get xnpy(): V4i { return new V4i(this.x, -1, 1, this.y); }
  get xnpz(): V4i { return new V4i(this.x, -1, 1, this.z); }
  get xnpw(): V4i { return new V4i(this.x, -1, 1, this.w); }
  get xnnp(): V4i { return new V4i(this.x, -1, -1, 1); }
  get xnxp(): V4i { return new V4i(this.x, -1, this.x, 1); }
  get xnyp(): V4i { return new V4i(this.x, -1, this.y, 1); }
  get xnzp(): V4i { return new V4i(this.x, -1, this.z, 1); }
  get xnwp(): V4i { return new V4i(this.x, -1, this.w, 1); }
  get xxpn(): V4i { return new V4i(this.x, this.x, 1, -1); }
  get xxnp(): V4i { return new V4i(this.x, this.x, -1, 1); }
  get xypn(): V4i { return new V4i(this.x, this.y, 1, -1); }
  get xynp(): V4i { return new V4i(this.x, this.y, -1, 1); }
  get xzpn(): V4i { return new V4i(this.x, this.z, 1, -1); }
  get xznp(): V4i { return new V4i(this.x, this.z, -1, 1); }
  get xwpn(): V4i { return new V4i(this.x, this.w, 1, -1); }
  get xwnp(): V4i { return new V4i(this.x, this.w, -1, 1); }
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
  get ypnw(): V4i { return new V4i(this.y, 1, -1, this.w); }
  get ypxn(): V4i { return new V4i(this.y, 1, this.x, -1); }
  get ypyn(): V4i { return new V4i(this.y, 1, this.y, -1); }
  get ypzn(): V4i { return new V4i(this.y, 1, this.z, -1); }
  get ypwn(): V4i { return new V4i(this.y, 1, this.w, -1); }
  get ynop(): V4i { return new V4i(this.y, -1, 0, 1); }
  get ynpo(): V4i { return new V4i(this.y, -1, 1, 0); }
  get ynpp(): V4i { return new V4i(this.y, -1, 1, 1); }
  get ynpn(): V4i { return new V4i(this.y, -1, 1, -1); }
  get ynpx(): V4i { return new V4i(this.y, -1, 1, this.x); }
  get ynpy(): V4i { return new V4i(this.y, -1, 1, this.y); }
  get ynpz(): V4i { return new V4i(this.y, -1, 1, this.z); }
  get ynpw(): V4i { return new V4i(this.y, -1, 1, this.w); }
  get ynnp(): V4i { return new V4i(this.y, -1, -1, 1); }
  get ynxp(): V4i { return new V4i(this.y, -1, this.x, 1); }
  get ynyp(): V4i { return new V4i(this.y, -1, this.y, 1); }
  get ynzp(): V4i { return new V4i(this.y, -1, this.z, 1); }
  get ynwp(): V4i { return new V4i(this.y, -1, this.w, 1); }
  get yxpn(): V4i { return new V4i(this.y, this.x, 1, -1); }
  get yxnp(): V4i { return new V4i(this.y, this.x, -1, 1); }
  get yypn(): V4i { return new V4i(this.y, this.y, 1, -1); }
  get yynp(): V4i { return new V4i(this.y, this.y, -1, 1); }
  get yzpn(): V4i { return new V4i(this.y, this.z, 1, -1); }
  get yznp(): V4i { return new V4i(this.y, this.z, -1, 1); }
  get ywpn(): V4i { return new V4i(this.y, this.w, 1, -1); }
  get ywnp(): V4i { return new V4i(this.y, this.w, -1, 1); }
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
  get zpnw(): V4i { return new V4i(this.z, 1, -1, this.w); }
  get zpxn(): V4i { return new V4i(this.z, 1, this.x, -1); }
  get zpyn(): V4i { return new V4i(this.z, 1, this.y, -1); }
  get zpzn(): V4i { return new V4i(this.z, 1, this.z, -1); }
  get zpwn(): V4i { return new V4i(this.z, 1, this.w, -1); }
  get znop(): V4i { return new V4i(this.z, -1, 0, 1); }
  get znpo(): V4i { return new V4i(this.z, -1, 1, 0); }
  get znpp(): V4i { return new V4i(this.z, -1, 1, 1); }
  get znpn(): V4i { return new V4i(this.z, -1, 1, -1); }
  get znpx(): V4i { return new V4i(this.z, -1, 1, this.x); }
  get znpy(): V4i { return new V4i(this.z, -1, 1, this.y); }
  get znpz(): V4i { return new V4i(this.z, -1, 1, this.z); }
  get znpw(): V4i { return new V4i(this.z, -1, 1, this.w); }
  get znnp(): V4i { return new V4i(this.z, -1, -1, 1); }
  get znxp(): V4i { return new V4i(this.z, -1, this.x, 1); }
  get znyp(): V4i { return new V4i(this.z, -1, this.y, 1); }
  get znzp(): V4i { return new V4i(this.z, -1, this.z, 1); }
  get znwp(): V4i { return new V4i(this.z, -1, this.w, 1); }
  get zxpn(): V4i { return new V4i(this.z, this.x, 1, -1); }
  get zxnp(): V4i { return new V4i(this.z, this.x, -1, 1); }
  get zypn(): V4i { return new V4i(this.z, this.y, 1, -1); }
  get zynp(): V4i { return new V4i(this.z, this.y, -1, 1); }
  get zzpn(): V4i { return new V4i(this.z, this.z, 1, -1); }
  get zznp(): V4i { return new V4i(this.z, this.z, -1, 1); }
  get zwpn(): V4i { return new V4i(this.z, this.w, 1, -1); }
  get zwnp(): V4i { return new V4i(this.z, this.w, -1, 1); }
  get wopn(): V4i { return new V4i(this.w, 0, 1, -1); }
  get wonp(): V4i { return new V4i(this.w, 0, -1, 1); }
  get wpon(): V4i { return new V4i(this.w, 1, 0, -1); }
  get wppn(): V4i { return new V4i(this.w, 1, 1, -1); }
  get wpno(): V4i { return new V4i(this.w, 1, -1, 0); }
  get wpnp(): V4i { return new V4i(this.w, 1, -1, 1); }
  get wpnn(): V4i { return new V4i(this.w, 1, -1, -1); }
  get wpnx(): V4i { return new V4i(this.w, 1, -1, this.x); }
  get wpny(): V4i { return new V4i(this.w, 1, -1, this.y); }
  get wpnz(): V4i { return new V4i(this.w, 1, -1, this.z); }
  get wpnw(): V4i { return new V4i(this.w, 1, -1, this.w); }
  get wpxn(): V4i { return new V4i(this.w, 1, this.x, -1); }
  get wpyn(): V4i { return new V4i(this.w, 1, this.y, -1); }
  get wpzn(): V4i { return new V4i(this.w, 1, this.z, -1); }
  get wpwn(): V4i { return new V4i(this.w, 1, this.w, -1); }
  get wnop(): V4i { return new V4i(this.w, -1, 0, 1); }
  get wnpo(): V4i { return new V4i(this.w, -1, 1, 0); }
  get wnpp(): V4i { return new V4i(this.w, -1, 1, 1); }
  get wnpn(): V4i { return new V4i(this.w, -1, 1, -1); }
  get wnpx(): V4i { return new V4i(this.w, -1, 1, this.x); }
  get wnpy(): V4i { return new V4i(this.w, -1, 1, this.y); }
  get wnpz(): V4i { return new V4i(this.w, -1, 1, this.z); }
  get wnpw(): V4i { return new V4i(this.w, -1, 1, this.w); }
  get wnnp(): V4i { return new V4i(this.w, -1, -1, 1); }
  get wnxp(): V4i { return new V4i(this.w, -1, this.x, 1); }
  get wnyp(): V4i { return new V4i(this.w, -1, this.y, 1); }
  get wnzp(): V4i { return new V4i(this.w, -1, this.z, 1); }
  get wnwp(): V4i { return new V4i(this.w, -1, this.w, 1); }
  get wxpn(): V4i { return new V4i(this.w, this.x, 1, -1); }
  get wxnp(): V4i { return new V4i(this.w, this.x, -1, 1); }
  get wypn(): V4i { return new V4i(this.w, this.y, 1, -1); }
  get wynp(): V4i { return new V4i(this.w, this.y, -1, 1); }
  get wzpn(): V4i { return new V4i(this.w, this.z, 1, -1); }
  get wznp(): V4i { return new V4i(this.w, this.z, -1, 1); }
  get wwpn(): V4i { return new V4i(this.w, this.w, 1, -1); }
  get wwnp(): V4i { return new V4i(this.w, this.w, -1, 1); }
  get size4i(): V4i { return this; }
  get dim(): number { return 4; }
  static get dimension(): number { return 4; }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), Math.fround(this.w)); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, this.w); }
  static fromV4ui(v: V4ui): V4i { return new V4i(v); }
  static fromV4f(v: V4f): V4i { return new V4i(v); }
  static fromV4d(v: V4d): V4i { return new V4i(v); }
  static abs(v: V4i): V4i { return new V4i(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z), Math.abs(v.w)); }
  static linearInterp(...a: unknown[]): V4i { return new V4i((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static min(...a: unknown[]): V4i { return new V4i((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static max(...a: unknown[]): V4i { return new V4i((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static saturate(v: V4i): V4i { return new V4i(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z)), Math.min(1, Math.max(0, v.w))); }
  static divideByInt(...a: unknown[]): V4i { return new V4i((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  set(x: number, y: number, z: number, w: number): void { return (this.x = x, this.y = y, this.z = z, this.w = w, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  clampWrap(...a: unknown[]): V4i { return new V4i((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.clampWrap as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  saturate(): V4i { return new V4i(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z)), Math.min(1, Math.max(0, this.w))); }
  signumi(...a: unknown[]): V4i { return new V4i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.signumi as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.signumi as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  signum(): V4i { return new V4i(Math.sign(this.x), Math.sign(this.y), Math.sign(this.z), Math.sign(this.w)); }
  square(): V4i { return new V4i((this.x * this.x), (this.y * this.y), (this.z * this.z), (this.w * this.w)); }
  log2Int(...a: unknown[]): V4i { return new V4i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2Int as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.log2Int as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  modP(...a: unknown[]): V4i { return new V4i((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.modP as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.modP as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  step(...a: unknown[]): V4i { return new V4i((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.step as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))) && (F.approximateEquals as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p) + Math.pow(Math.abs(this.w), p), 1 / p); }
  distance1(o: V4i): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z) + Math.abs(this.w - o.w); }
  distanceMax(o: V4i): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  distanceMin(o: V4i): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  allSmaller(o: V4i | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)) && (this.z < (typeof o === "number" ? o : o.z)) && (this.w < (typeof o === "number" ? o : o.w)); }
  anySmaller(o: V4i | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)) || (this.z < (typeof o === "number" ? o : o.z)) || (this.w < (typeof o === "number" ? o : o.w)); }
  allGreater(o: V4i | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)) && (this.z > (typeof o === "number" ? o : o.z)) && (this.w > (typeof o === "number" ? o : o.w)); }
  anyGreater(o: V4i | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)) || (this.z > (typeof o === "number" ? o : o.z)) || (this.w > (typeof o === "number" ? o : o.w)); }
  allSmallerOrEqual(o: V4i | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)) && (this.z <= (typeof o === "number" ? o : o.z)) && (this.w <= (typeof o === "number" ? o : o.w)); }
  anySmallerOrEqual(o: V4i | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)) || (this.z <= (typeof o === "number" ? o : o.z)) || (this.w <= (typeof o === "number" ? o : o.w)); }
  allGreaterOrEqual(o: V4i | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)) && (this.z >= (typeof o === "number" ? o : o.z)) && (this.w >= (typeof o === "number" ? o : o.w)); }
  anyGreaterOrEqual(o: V4i | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)) || (this.z >= (typeof o === "number" ? o : o.z)) || (this.w >= (typeof o === "number" ? o : o.w)); }
  allEqual(o: V4i | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)) && (this.z === (typeof o === "number" ? o : o.z)) && (this.w === (typeof o === "number" ? o : o.w)); }
  anyEqual(o: V4i | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)) || (this.z === (typeof o === "number" ? o : o.z)) || (this.w === (typeof o === "number" ? o : o.w)); }
  allDifferent(o: V4i | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)) && (this.z !== (typeof o === "number" ? o : o.z)) && (this.w !== (typeof o === "number" ? o : o.w)); }
  anyDifferent(o: V4i | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)) || (this.z !== (typeof o === "number" ? o : o.z)) || (this.w !== (typeof o === "number" ? o : o.w)); }
  lexicalCompare(o: V4i): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : this.z < o.z ? -1 : this.z > o.z ? 1 : this.w < o.w ? -1 : this.w > o.w ? 1 : 0; }
  static { const p = V4i.prototype as any;
    p.clamp = function (this: V4i, a: unknown, b: unknown) { return new V4i((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z), (this.w < comp(a, 3) ? comp(a, 3) : this.w > comp(b, 3) ? comp(b, 3) : this.w)); };
    p.min = function (this: V4i, ...a: unknown[]) { const all = a.flat(); return new V4i(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2))), Math.min(this.w, ...all.map((v) => comp(v, 3)))); };
    p.max = function (this: V4i, ...a: unknown[]) { const all = a.flat(); return new V4i(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2))), Math.max(this.w, ...all.map((v) => comp(v, 3)))); };
    { const own = p.distance; p.distance = function (this: V4i, o: V4i, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power) + Math.pow(Math.abs(this.z - o.z), power) + Math.pow(Math.abs(this.w - o.w), power), 1 / power); }; }
  }
  static "+"(a: V4i, b: V4i): V4i;
  static "+"(a: V4i, b: number): V4i;
  static "+"(a: number, b: V4i): V4i;
  static "+"(a: any, b?: any): V4i {
    if (typeof a === "number") return new V4i(a + b.x, a + b.y, a + b.z, a + b.w);
    if (typeof b === "number") return new V4i(a.x + b, a.y + b, a.z + b, a.w + b);
    return a.add(b);
  }
  static "-"(a: V4i, b: V4i): V4i;
  static "-"(a: V4i, b: number): V4i;
  static "-"(a: number, b: V4i): V4i;
  static "-"(a: V4i): V4i;
  static "-"(a: any, b?: any): V4i {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V4i(a - b.x, a - b.y, a - b.z, a - b.w);
    if (typeof b === "number") return new V4i(a.x - b, a.y - b, a.z - b, a.w - b);
    return a.sub(b);
  }
  static "*"(a: V4i, b: V4i): V4i;
  static "*"(a: V4i, b: number): V4i;
  static "*"(a: number, b: V4i): V4i;
  static "*"(a: any, b?: any): V4i {
    if (typeof a === "number") return new V4i(a * b.x, a * b.y, a * b.z, a * b.w);
    return a.mul(b);
  }
  static "/"(a: V4i, b: V4i): V4i;
  static "/"(a: V4i, b: number): V4i;
  static "/"(a: number, b: V4i): V4i;
  static "/"(a: any, b?: any): V4i {
    if (typeof a === "number") return new V4i(Math.trunc(a / b.x), Math.trunc(a / b.y), Math.trunc(a / b.z), Math.trunc(a / b.w));
    return a.div(b);
  }
  static "%"(a: V4i, b: V4i): V4i;
  static "%"(a: V4i, b: number): V4i;
  static "%"(a: number, b: V4i): V4i;
  static "%"(a: any, b?: any): V4i {
    if (typeof a === "number") return new V4i(a % b.x, a % b.y, a % b.z, a % b.w);
    return a.mod(b);
  }
  // </generated>
}
