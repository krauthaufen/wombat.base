// V4d — 4-component float64 vector.
//
// Backed by a `Float64Array` of length 4. Same conventions as V3f
// (see v3f.ts for the long-form rationale).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V4b } from "./v4b.js";
import type { M44d } from "../matrix/m44d.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V3d } from "./v3d.js";
import { V2i } from "./v2i.js";
import { V2f } from "./v2f.js";
import { V3i } from "./v3i.js";
import { V3f } from "./v3f.js";
import { V4i } from "./v4i.js";
import { V4f } from "./v4f.js";
import { V4ui } from "./v4ui.js";
import { M44d as GenM44d } from "../matrix/m44d.js";
// </generated imports>

const F64_BYTES = 8;
const COMPONENT_COUNT = 4;
const BYTES = COMPONENT_COUNT * F64_BYTES;

export class V4d {
  static readonly __aardworxMathBrand: "V4d" = "V4d";

  /** @internal */
  readonly _data: number[];

  constructor(x?: number, y?: number, z?: number, w?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0, z: number | VectorArg = 0, w: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || typeof w !== "number" || arguments.length === 1) [x, y, z, w] = vectorArgs(4, arguments, false) as [number, number, number, number];
    this._data = [x, y, z, w] as number[];
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V4d {
    const v = Object.create(V4d.prototype) as { _data: number[] };
    v._data = Array.from(new Float64Array(buffer, byteOffset, COMPONENT_COUNT));
    return v as V4d;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly zero: V4d = new V4d(0, 0, 0, 0);
  static readonly one: V4d = new V4d(1, 1, 1, 1);
  static readonly unitX: V4d = new V4d(1, 0, 0, 0);
  static readonly unitY: V4d = new V4d(0, 1, 0, 0);
  static readonly unitZ: V4d = new V4d(0, 0, 1, 0);
  static readonly unitW: V4d = new V4d(0, 0, 0, 1);

  static splat(s: number): V4d { return new V4d(s, s, s, s); }

  static copy(other: V4d): V4d {
    return new V4d(other._data[0]!, other._data[1]!, other._data[2]!, other._data[3]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V4d {
    return new V4d(arr[offset]!, arr[offset + 1]!, arr[offset + 2]!, arr[offset + 3]!);
  }

  // ---------- component access ----------

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }
  get z(): number { return this._data[2]!; }
  set z(v: number) { this._data[2] = v; }
  get w(): number { return this._data[3]!; }
  set w(v: number) { this._data[3] = v; }

  // ---------- additive group ----------

  add(other: V4d): V4d {
    return new V4d(
      this._data[0]! + other._data[0]!,
      this._data[1]! + other._data[1]!,
      this._data[2]! + other._data[2]!,
      this._data[3]! + other._data[3]!,
    );
  }

  sub(other: V4d): V4d {
    return new V4d(
      this._data[0]! - other._data[0]!,
      this._data[1]! - other._data[1]!,
      this._data[2]! - other._data[2]!,
      this._data[3]! - other._data[3]!,
    );
  }

  neg(): V4d {
    return new V4d(-this._data[0]!, -this._data[1]!, -this._data[2]!, -this._data[3]!);
  }

  // ---------- vector space ----------

  mul(other: V4d | number): V4d;
  mul(m: M44d): V4d;
  mul(other: V4d | number | M44d): V4d {
    if (typeof other === "number") {
      return new V4d(
        this._data[0]! * other, this._data[1]! * other,
        this._data[2]! * other, this._data[3]! * other,
      );
    }
    if (other._data.length === 16) {
      const m = other._data;
      const v0 = this._data[0]!, v1 = this._data[1]!, v2 = this._data[2]!, v3 = this._data[3]!;
      return new V4d(
        v0 * m[0]!  + v1 * m[4]!  + v2 * m[8]!   + v3 * m[12]!,
        v0 * m[1]!  + v1 * m[5]!  + v2 * m[9]!   + v3 * m[13]!,
        v0 * m[2]!  + v1 * m[6]!  + v2 * m[10]!  + v3 * m[14]!,
        v0 * m[3]!  + v1 * m[7]!  + v2 * m[11]!  + v3 * m[15]!,
      );
    }
    return new V4d(
      this._data[0]! * other._data[0]!,
      this._data[1]! * other._data[1]!,
      this._data[2]! * other._data[2]!,
      this._data[3]! * other._data[3]!,
    );
  }

  div(other: V4d | number): V4d {
    if (typeof other === "number") {
      const inv = 1 / other;
      return new V4d(
        this._data[0]! * inv, this._data[1]! * inv,
        this._data[2]! * inv, this._data[3]! * inv,
      );
    }
    return new V4d(
      this._data[0]! / other._data[0]!,
      this._data[1]! / other._data[1]!,
      this._data[2]! / other._data[2]!,
      this._data[3]! / other._data[3]!,
    );
  }

  mod(other: V4d | number): V4d {
    if (typeof other === "number") {
      return new V4d(
        this._data[0]! % other, this._data[1]! % other,
        this._data[2]! % other, this._data[3]! % other,
      );
    }
    return new V4d(
      this._data[0]! % other._data[0]!,
      this._data[1]! % other._data[1]!,
      this._data[2]! % other._data[2]!,
      this._data[3]! % other._data[3]!,
    );
  }

  // ---------- vector geometry ----------

  dot(other: V4d): number {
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

  length(): number {
    return Math.sqrt(this.lengthSquared());
  }

  distanceSquared(other: V4d): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    const dz = this._data[2]! - other._data[2]!;
    const dw = this._data[3]! - other._data[3]!;
    return dx * dx + dy * dy + dz * dz + dw * dw;
  }

  distance(other: V4d): number {
    return Math.sqrt(this.distanceSquared(other));
  }

  normalize(): V4d { return this.div(this.length()); }

  normalizeSafe(fallback: V4d = V4d.zero): V4d {
    const len = this.length();
    return len > 0 ? this.div(len) : fallback;
  }

  lerp(other: V4d, t: number): V4d {
    return new V4d(
      this._data[0]! + (other._data[0]! - this._data[0]!) * t,
      this._data[1]! + (other._data[1]! - this._data[1]!) * t,
      this._data[2]! + (other._data[2]! - this._data[2]!) * t,
      this._data[3]! + (other._data[3]! - this._data[3]!) * t,
    );
  }

  // ---------- component-wise math ----------

  abs(): V4d {
    return new V4d(
      Math.abs(this._data[0]!), Math.abs(this._data[1]!),
      Math.abs(this._data[2]!), Math.abs(this._data[3]!),
    );
  }

  floor(): V4d {
    return new V4d(
      Math.floor(this._data[0]!), Math.floor(this._data[1]!),
      Math.floor(this._data[2]!), Math.floor(this._data[3]!),
    );
  }

  ceil(): V4d {
    return new V4d(
      Math.ceil(this._data[0]!), Math.ceil(this._data[1]!),
      Math.ceil(this._data[2]!), Math.ceil(this._data[3]!),
    );
  }

  round(): V4d {
    return new V4d(
      Math.round(this._data[0]!), Math.round(this._data[1]!),
      Math.round(this._data[2]!), Math.round(this._data[3]!),
    );
  }

  fract(): V4d {
    return new V4d(
      this._data[0]! - Math.floor(this._data[0]!),
      this._data[1]! - Math.floor(this._data[1]!),
      this._data[2]! - Math.floor(this._data[2]!),
      this._data[3]! - Math.floor(this._data[3]!),
    );
  }

  sign(): V4d {
    return new V4d(
      Math.sign(this._data[0]!), Math.sign(this._data[1]!),
      Math.sign(this._data[2]!), Math.sign(this._data[3]!),
    );
  }

  min(other: V4d): V4d {
    return new V4d(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
      Math.min(this._data[3]!, other._data[3]!),
    );
  }

  max(other: V4d): V4d {
    return new V4d(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
      Math.max(this._data[3]!, other._data[3]!),
    );
  }

  clamp(lo: V4d, hi: V4d): V4d {
    return new V4d(
      Math.min(Math.max(this._data[0]!, lo._data[0]!), hi._data[0]!),
      Math.min(Math.max(this._data[1]!, lo._data[1]!), hi._data[1]!),
      Math.min(Math.max(this._data[2]!, lo._data[2]!), hi._data[2]!),
      Math.min(Math.max(this._data[3]!, lo._data[3]!), hi._data[3]!),
    );
  }

  // ---------- reductions ----------

  minComp(): number {
    return Math.min(this._data[0]!, this._data[1]!, this._data[2]!, this._data[3]!);
  }

  maxComp(): number {
    return Math.max(this._data[0]!, this._data[1]!, this._data[2]!, this._data[3]!);
  }

  sumComp(): number {
    return this._data[0]! + this._data[1]! + this._data[2]! + this._data[3]!;
  }

  // ---------- component-wise comparison ----------

  lt(other: V4d): V4b {
    return new V4b(
      this._data[0]! < other._data[0]!, this._data[1]! < other._data[1]!,
      this._data[2]! < other._data[2]!, this._data[3]! < other._data[3]!,
    );
  }
  le(other: V4d): V4b {
    return new V4b(
      this._data[0]! <= other._data[0]!, this._data[1]! <= other._data[1]!,
      this._data[2]! <= other._data[2]!, this._data[3]! <= other._data[3]!,
    );
  }
  gt(other: V4d): V4b {
    return new V4b(
      this._data[0]! > other._data[0]!, this._data[1]! > other._data[1]!,
      this._data[2]! > other._data[2]!, this._data[3]! > other._data[3]!,
    );
  }
  ge(other: V4d): V4b {
    return new V4b(
      this._data[0]! >= other._data[0]!, this._data[1]! >= other._data[1]!,
      this._data[2]! >= other._data[2]!, this._data[3]! >= other._data[3]!,
    );
  }
  eq(other: V4d): V4b {
    return new V4b(
      this._data[0]! === other._data[0]!, this._data[1]! === other._data[1]!,
      this._data[2]! === other._data[2]!, this._data[3]! === other._data[3]!,
    );
  }
  neq(other: V4d): V4b {
    return new V4b(
      this._data[0]! !== other._data[0]!, this._data[1]! !== other._data[1]!,
      this._data[2]! !== other._data[2]!, this._data[3]! !== other._data[3]!,
    );
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V4d)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2] &&
      this._data[3] === other._data[3]
    );
  }

  approxEqual(other: V4d, eps: number): boolean {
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
    return `V4d(${this._data[0]}, ${this._data[1]}, ${this._data[2]}, ${this._data[3]})`;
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


  // ---------- in-place / static-target variants (alloc-free) ----------

  static addInto(a: V4d, b: V4d, target: V4d): V4d {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    target._data[2] = a._data[2]! + b._data[2]!;
    target._data[3] = a._data[3]! + b._data[3]!;
    return target;
  }

  static subInto(a: V4d, b: V4d, target: V4d): V4d {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    target._data[2] = a._data[2]! - b._data[2]!;
    target._data[3] = a._data[3]! - b._data[3]!;
    return target;
  }

  static mulInto(a: V4d, b: V4d | number, target: V4d): V4d {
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

  static copyInto(from: V4d, target: V4d): V4d {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    target._data[3] = from._data[3]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V4d): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
  }
  "-="(o: V4d): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
    this._data[3]! -= o._data[3]!;
  }
  "*="(o: V4d): void;
  "*="(o: number): void;
  "*="(o: V4d | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; this._data[2]! *= o; this._data[3]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
    this._data[2]! *= o._data[2]!;
    this._data[3]! *= o._data[3]!;
  }
  }
  "/="(o: V4d): void;
  "/="(o: number): void;
  "/="(o: V4d | number): void {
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
  get anyFinite(): boolean { return Number.isFinite(this.x) || Number.isFinite(this.y) || Number.isFinite(this.z) || Number.isFinite(this.w); }
  get allFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(this.z) && Number.isFinite(this.w); }
  get anyNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y) || Number.isNaN(this.z) || Number.isNaN(this.w); }
  get allNaN(): boolean { return Number.isNaN(this.x) && Number.isNaN(this.y) && Number.isNaN(this.z) && Number.isNaN(this.w); }
  get anyInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity) || (this.z === Infinity || this.z === -Infinity) || (this.w === Infinity || this.w === -Infinity); }
  get allInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) && (this.y === Infinity || this.y === -Infinity) && (this.z === Infinity || this.z === -Infinity) && (this.w === Infinity || this.w === -Infinity); }
  get anyPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity) || (this.z === Infinity) || (this.w === Infinity); }
  get allPositiveInfinity(): boolean { return (this.x === Infinity) && (this.y === Infinity) && (this.z === Infinity) && (this.w === Infinity); }
  get anyNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity) || (this.z === -Infinity) || (this.w === -Infinity); }
  get allNegativeInfinity(): boolean { return (this.x === -Infinity) && (this.y === -Infinity) && (this.z === -Infinity) && (this.w === -Infinity); }
  anyTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon || Math.abs(this.z) < epsilon || Math.abs(this.w) < epsilon; }
  allTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon && Math.abs(this.w) < epsilon; }
  isTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon && Math.abs(this.w) < epsilon; }
  get isNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y) || Number.isNaN(this.z) || Number.isNaN(this.w); }
  get isInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity) || (this.z === Infinity || this.z === -Infinity) || (this.w === Infinity || this.w === -Infinity); }
  get isPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity) || (this.z === Infinity) || (this.w === Infinity); }
  get isNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity) || (this.z === -Infinity) || (this.w === -Infinity); }
  get isFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(this.z) && Number.isFinite(this.w); }
  static get half(): V4d { return new V4d(0.5, 0.5, 0.5, 0.5); }
  static get maxValue(): V4d { return new V4d(1.79769312587385e+308, 1.79769312587385e+308, 1.79769312587385e+308, 1.79769312587385e+308); }
  static get minValue(): V4d { return new V4d(-1.79769312587385e+308, -1.79769312587385e+308, -1.79769312587385e+308, -1.79769312587385e+308); }
  static get negativeInfinity(): V4d { return new V4d(-Infinity, -Infinity, -Infinity, -Infinity); }
  static get positiveInfinity(): V4d { return new V4d(Infinity, Infinity, Infinity, Infinity); }
  static get naN(): V4d { return new V4d(NaN, NaN, NaN, NaN); }
  static get xAxis(): V4d { return new V4d(1, 0, 0, 0); }
  static get yAxis(): V4d { return new V4d(0, 1, 0, 0); }
  static get zAxis(): V4d { return new V4d(0, 0, 1, 0); }
  static get wAxis(): V4d { return new V4d(0, 0, 0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w)); }
  get normalized(): V4d { return ((l) => new V4d(this.x / l, this.y / l, this.z / l, this.w / l))(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w)); }
  reciprocal(): V4d { return new V4d((1 / this.x), (1 / this.y), (1 / this.z), (1 / this.w)); }
  get pnx(): V3d { return new V3d(1, -1, this.x); }
  get pny(): V3d { return new V3d(1, -1, this.y); }
  get pnz(): V3d { return new V3d(1, -1, this.z); }
  get pnw(): V3d { return new V3d(1, -1, this.w); }
  get pxn(): V3d { return new V3d(1, this.x, -1); }
  get pyn(): V3d { return new V3d(1, this.y, -1); }
  get pzn(): V3d { return new V3d(1, this.z, -1); }
  get pwn(): V3d { return new V3d(1, this.w, -1); }
  get npx(): V3d { return new V3d(-1, 1, this.x); }
  get npy(): V3d { return new V3d(-1, 1, this.y); }
  get npz(): V3d { return new V3d(-1, 1, this.z); }
  get npw(): V3d { return new V3d(-1, 1, this.w); }
  get nxp(): V3d { return new V3d(-1, this.x, 1); }
  get nyp(): V3d { return new V3d(-1, this.y, 1); }
  get nzp(): V3d { return new V3d(-1, this.z, 1); }
  get nwp(): V3d { return new V3d(-1, this.w, 1); }
  get xpn(): V3d { return new V3d(this.x, 1, -1); }
  get xnp(): V3d { return new V3d(this.x, -1, 1); }
  get ypn(): V3d { return new V3d(this.y, 1, -1); }
  get ynp(): V3d { return new V3d(this.y, -1, 1); }
  get zpn(): V3d { return new V3d(this.z, 1, -1); }
  get znp(): V3d { return new V3d(this.z, -1, 1); }
  get wpn(): V3d { return new V3d(this.w, 1, -1); }
  get wnp(): V3d { return new V3d(this.w, -1, 1); }
  static get oopn(): V4d { return new V4d(0, 0, 1, -1); }
  static get oonp(): V4d { return new V4d(0, 0, -1, 1); }
  static get opon(): V4d { return new V4d(0, 1, 0, -1); }
  static get oppn(): V4d { return new V4d(0, 1, 1, -1); }
  static get opno(): V4d { return new V4d(0, 1, -1, 0); }
  static get opnp(): V4d { return new V4d(0, 1, -1, 1); }
  static get opnn(): V4d { return new V4d(0, 1, -1, -1); }
  get opnx(): V4d { return new V4d(0, 1, -1, this.x); }
  get opny(): V4d { return new V4d(0, 1, -1, this.y); }
  get opnz(): V4d { return new V4d(0, 1, -1, this.z); }
  get opnw(): V4d { return new V4d(0, 1, -1, this.w); }
  get opxn(): V4d { return new V4d(0, 1, this.x, -1); }
  get opyn(): V4d { return new V4d(0, 1, this.y, -1); }
  get opzn(): V4d { return new V4d(0, 1, this.z, -1); }
  get opwn(): V4d { return new V4d(0, 1, this.w, -1); }
  static get onop(): V4d { return new V4d(0, -1, 0, 1); }
  static get onpo(): V4d { return new V4d(0, -1, 1, 0); }
  static get onpp(): V4d { return new V4d(0, -1, 1, 1); }
  static get onpn(): V4d { return new V4d(0, -1, 1, -1); }
  get onpx(): V4d { return new V4d(0, -1, 1, this.x); }
  get onpy(): V4d { return new V4d(0, -1, 1, this.y); }
  get onpz(): V4d { return new V4d(0, -1, 1, this.z); }
  get onpw(): V4d { return new V4d(0, -1, 1, this.w); }
  static get onnp(): V4d { return new V4d(0, -1, -1, 1); }
  get onxp(): V4d { return new V4d(0, -1, this.x, 1); }
  get onyp(): V4d { return new V4d(0, -1, this.y, 1); }
  get onzp(): V4d { return new V4d(0, -1, this.z, 1); }
  get onwp(): V4d { return new V4d(0, -1, this.w, 1); }
  get oxpn(): V4d { return new V4d(0, this.x, 1, -1); }
  get oxnp(): V4d { return new V4d(0, this.x, -1, 1); }
  get oypn(): V4d { return new V4d(0, this.y, 1, -1); }
  get oynp(): V4d { return new V4d(0, this.y, -1, 1); }
  get ozpn(): V4d { return new V4d(0, this.z, 1, -1); }
  get oznp(): V4d { return new V4d(0, this.z, -1, 1); }
  get owpn(): V4d { return new V4d(0, this.w, 1, -1); }
  get ownp(): V4d { return new V4d(0, this.w, -1, 1); }
  static get poon(): V4d { return new V4d(1, 0, 0, -1); }
  static get popn(): V4d { return new V4d(1, 0, 1, -1); }
  static get pono(): V4d { return new V4d(1, 0, -1, 0); }
  static get ponp(): V4d { return new V4d(1, 0, -1, 1); }
  static get ponn(): V4d { return new V4d(1, 0, -1, -1); }
  get ponx(): V4d { return new V4d(1, 0, -1, this.x); }
  get pony(): V4d { return new V4d(1, 0, -1, this.y); }
  get ponz(): V4d { return new V4d(1, 0, -1, this.z); }
  get ponw(): V4d { return new V4d(1, 0, -1, this.w); }
  get poxn(): V4d { return new V4d(1, 0, this.x, -1); }
  get poyn(): V4d { return new V4d(1, 0, this.y, -1); }
  get pozn(): V4d { return new V4d(1, 0, this.z, -1); }
  get pown(): V4d { return new V4d(1, 0, this.w, -1); }
  static get ppon(): V4d { return new V4d(1, 1, 0, -1); }
  static get pppn(): V4d { return new V4d(1, 1, 1, -1); }
  static get ppno(): V4d { return new V4d(1, 1, -1, 0); }
  static get ppnp(): V4d { return new V4d(1, 1, -1, 1); }
  static get ppnn(): V4d { return new V4d(1, 1, -1, -1); }
  get ppnx(): V4d { return new V4d(1, 1, -1, this.x); }
  get ppny(): V4d { return new V4d(1, 1, -1, this.y); }
  get ppnz(): V4d { return new V4d(1, 1, -1, this.z); }
  get ppnw(): V4d { return new V4d(1, 1, -1, this.w); }
  get ppxn(): V4d { return new V4d(1, 1, this.x, -1); }
  get ppyn(): V4d { return new V4d(1, 1, this.y, -1); }
  get ppzn(): V4d { return new V4d(1, 1, this.z, -1); }
  get ppwn(): V4d { return new V4d(1, 1, this.w, -1); }
  static get pnoo(): V4d { return new V4d(1, -1, 0, 0); }
  static get pnop(): V4d { return new V4d(1, -1, 0, 1); }
  static get pnon(): V4d { return new V4d(1, -1, 0, -1); }
  get pnox(): V4d { return new V4d(1, -1, 0, this.x); }
  get pnoy(): V4d { return new V4d(1, -1, 0, this.y); }
  get pnoz(): V4d { return new V4d(1, -1, 0, this.z); }
  get pnow(): V4d { return new V4d(1, -1, 0, this.w); }
  static get pnpo(): V4d { return new V4d(1, -1, 1, 0); }
  static get pnpp(): V4d { return new V4d(1, -1, 1, 1); }
  static get pnpn(): V4d { return new V4d(1, -1, 1, -1); }
  get pnpx(): V4d { return new V4d(1, -1, 1, this.x); }
  get pnpy(): V4d { return new V4d(1, -1, 1, this.y); }
  get pnpz(): V4d { return new V4d(1, -1, 1, this.z); }
  get pnpw(): V4d { return new V4d(1, -1, 1, this.w); }
  static get pnno(): V4d { return new V4d(1, -1, -1, 0); }
  static get pnnp(): V4d { return new V4d(1, -1, -1, 1); }
  static get pnnn(): V4d { return new V4d(1, -1, -1, -1); }
  get pnnx(): V4d { return new V4d(1, -1, -1, this.x); }
  get pnny(): V4d { return new V4d(1, -1, -1, this.y); }
  get pnnz(): V4d { return new V4d(1, -1, -1, this.z); }
  get pnnw(): V4d { return new V4d(1, -1, -1, this.w); }
  get pnxo(): V4d { return new V4d(1, -1, this.x, 0); }
  get pnxp(): V4d { return new V4d(1, -1, this.x, 1); }
  get pnxn(): V4d { return new V4d(1, -1, this.x, -1); }
  get pnxx(): V4d { return new V4d(1, -1, this.x, this.x); }
  get pnxy(): V4d { return new V4d(1, -1, this.x, this.y); }
  get pnxz(): V4d { return new V4d(1, -1, this.x, this.z); }
  get pnxw(): V4d { return new V4d(1, -1, this.x, this.w); }
  get pnyo(): V4d { return new V4d(1, -1, this.y, 0); }
  get pnyp(): V4d { return new V4d(1, -1, this.y, 1); }
  get pnyn(): V4d { return new V4d(1, -1, this.y, -1); }
  get pnyx(): V4d { return new V4d(1, -1, this.y, this.x); }
  get pnyy(): V4d { return new V4d(1, -1, this.y, this.y); }
  get pnyz(): V4d { return new V4d(1, -1, this.y, this.z); }
  get pnyw(): V4d { return new V4d(1, -1, this.y, this.w); }
  get pnzo(): V4d { return new V4d(1, -1, this.z, 0); }
  get pnzp(): V4d { return new V4d(1, -1, this.z, 1); }
  get pnzn(): V4d { return new V4d(1, -1, this.z, -1); }
  get pnzx(): V4d { return new V4d(1, -1, this.z, this.x); }
  get pnzy(): V4d { return new V4d(1, -1, this.z, this.y); }
  get pnzz(): V4d { return new V4d(1, -1, this.z, this.z); }
  get pnzw(): V4d { return new V4d(1, -1, this.z, this.w); }
  get pnwo(): V4d { return new V4d(1, -1, this.w, 0); }
  get pnwp(): V4d { return new V4d(1, -1, this.w, 1); }
  get pnwn(): V4d { return new V4d(1, -1, this.w, -1); }
  get pnwx(): V4d { return new V4d(1, -1, this.w, this.x); }
  get pnwy(): V4d { return new V4d(1, -1, this.w, this.y); }
  get pnwz(): V4d { return new V4d(1, -1, this.w, this.z); }
  get pnww(): V4d { return new V4d(1, -1, this.w, this.w); }
  get pxon(): V4d { return new V4d(1, this.x, 0, -1); }
  get pxpn(): V4d { return new V4d(1, this.x, 1, -1); }
  get pxno(): V4d { return new V4d(1, this.x, -1, 0); }
  get pxnp(): V4d { return new V4d(1, this.x, -1, 1); }
  get pxnn(): V4d { return new V4d(1, this.x, -1, -1); }
  get pxnx(): V4d { return new V4d(1, this.x, -1, this.x); }
  get pxny(): V4d { return new V4d(1, this.x, -1, this.y); }
  get pxnz(): V4d { return new V4d(1, this.x, -1, this.z); }
  get pxnw(): V4d { return new V4d(1, this.x, -1, this.w); }
  get pxxn(): V4d { return new V4d(1, this.x, this.x, -1); }
  get pxyn(): V4d { return new V4d(1, this.x, this.y, -1); }
  get pxzn(): V4d { return new V4d(1, this.x, this.z, -1); }
  get pxwn(): V4d { return new V4d(1, this.x, this.w, -1); }
  get pyon(): V4d { return new V4d(1, this.y, 0, -1); }
  get pypn(): V4d { return new V4d(1, this.y, 1, -1); }
  get pyno(): V4d { return new V4d(1, this.y, -1, 0); }
  get pynp(): V4d { return new V4d(1, this.y, -1, 1); }
  get pynn(): V4d { return new V4d(1, this.y, -1, -1); }
  get pynx(): V4d { return new V4d(1, this.y, -1, this.x); }
  get pyny(): V4d { return new V4d(1, this.y, -1, this.y); }
  get pynz(): V4d { return new V4d(1, this.y, -1, this.z); }
  get pynw(): V4d { return new V4d(1, this.y, -1, this.w); }
  get pyxn(): V4d { return new V4d(1, this.y, this.x, -1); }
  get pyyn(): V4d { return new V4d(1, this.y, this.y, -1); }
  get pyzn(): V4d { return new V4d(1, this.y, this.z, -1); }
  get pywn(): V4d { return new V4d(1, this.y, this.w, -1); }
  get pzon(): V4d { return new V4d(1, this.z, 0, -1); }
  get pzpn(): V4d { return new V4d(1, this.z, 1, -1); }
  get pzno(): V4d { return new V4d(1, this.z, -1, 0); }
  get pznp(): V4d { return new V4d(1, this.z, -1, 1); }
  get pznn(): V4d { return new V4d(1, this.z, -1, -1); }
  get pznx(): V4d { return new V4d(1, this.z, -1, this.x); }
  get pzny(): V4d { return new V4d(1, this.z, -1, this.y); }
  get pznz(): V4d { return new V4d(1, this.z, -1, this.z); }
  get pznw(): V4d { return new V4d(1, this.z, -1, this.w); }
  get pzxn(): V4d { return new V4d(1, this.z, this.x, -1); }
  get pzyn(): V4d { return new V4d(1, this.z, this.y, -1); }
  get pzzn(): V4d { return new V4d(1, this.z, this.z, -1); }
  get pzwn(): V4d { return new V4d(1, this.z, this.w, -1); }
  get pwon(): V4d { return new V4d(1, this.w, 0, -1); }
  get pwpn(): V4d { return new V4d(1, this.w, 1, -1); }
  get pwno(): V4d { return new V4d(1, this.w, -1, 0); }
  get pwnp(): V4d { return new V4d(1, this.w, -1, 1); }
  get pwnn(): V4d { return new V4d(1, this.w, -1, -1); }
  get pwnx(): V4d { return new V4d(1, this.w, -1, this.x); }
  get pwny(): V4d { return new V4d(1, this.w, -1, this.y); }
  get pwnz(): V4d { return new V4d(1, this.w, -1, this.z); }
  get pwnw(): V4d { return new V4d(1, this.w, -1, this.w); }
  get pwxn(): V4d { return new V4d(1, this.w, this.x, -1); }
  get pwyn(): V4d { return new V4d(1, this.w, this.y, -1); }
  get pwzn(): V4d { return new V4d(1, this.w, this.z, -1); }
  get pwwn(): V4d { return new V4d(1, this.w, this.w, -1); }
  static get noop(): V4d { return new V4d(-1, 0, 0, 1); }
  static get nopo(): V4d { return new V4d(-1, 0, 1, 0); }
  static get nopp(): V4d { return new V4d(-1, 0, 1, 1); }
  static get nopn(): V4d { return new V4d(-1, 0, 1, -1); }
  get nopx(): V4d { return new V4d(-1, 0, 1, this.x); }
  get nopy(): V4d { return new V4d(-1, 0, 1, this.y); }
  get nopz(): V4d { return new V4d(-1, 0, 1, this.z); }
  get nopw(): V4d { return new V4d(-1, 0, 1, this.w); }
  static get nonp(): V4d { return new V4d(-1, 0, -1, 1); }
  get noxp(): V4d { return new V4d(-1, 0, this.x, 1); }
  get noyp(): V4d { return new V4d(-1, 0, this.y, 1); }
  get nozp(): V4d { return new V4d(-1, 0, this.z, 1); }
  get nowp(): V4d { return new V4d(-1, 0, this.w, 1); }
  static get npoo(): V4d { return new V4d(-1, 1, 0, 0); }
  static get npop(): V4d { return new V4d(-1, 1, 0, 1); }
  static get npon(): V4d { return new V4d(-1, 1, 0, -1); }
  get npox(): V4d { return new V4d(-1, 1, 0, this.x); }
  get npoy(): V4d { return new V4d(-1, 1, 0, this.y); }
  get npoz(): V4d { return new V4d(-1, 1, 0, this.z); }
  get npow(): V4d { return new V4d(-1, 1, 0, this.w); }
  static get nppo(): V4d { return new V4d(-1, 1, 1, 0); }
  static get nppp(): V4d { return new V4d(-1, 1, 1, 1); }
  static get nppn(): V4d { return new V4d(-1, 1, 1, -1); }
  get nppx(): V4d { return new V4d(-1, 1, 1, this.x); }
  get nppy(): V4d { return new V4d(-1, 1, 1, this.y); }
  get nppz(): V4d { return new V4d(-1, 1, 1, this.z); }
  get nppw(): V4d { return new V4d(-1, 1, 1, this.w); }
  static get npno(): V4d { return new V4d(-1, 1, -1, 0); }
  static get npnp(): V4d { return new V4d(-1, 1, -1, 1); }
  static get npnn(): V4d { return new V4d(-1, 1, -1, -1); }
  get npnx(): V4d { return new V4d(-1, 1, -1, this.x); }
  get npny(): V4d { return new V4d(-1, 1, -1, this.y); }
  get npnz(): V4d { return new V4d(-1, 1, -1, this.z); }
  get npnw(): V4d { return new V4d(-1, 1, -1, this.w); }
  get npxo(): V4d { return new V4d(-1, 1, this.x, 0); }
  get npxp(): V4d { return new V4d(-1, 1, this.x, 1); }
  get npxn(): V4d { return new V4d(-1, 1, this.x, -1); }
  get npxx(): V4d { return new V4d(-1, 1, this.x, this.x); }
  get npxy(): V4d { return new V4d(-1, 1, this.x, this.y); }
  get npxz(): V4d { return new V4d(-1, 1, this.x, this.z); }
  get npxw(): V4d { return new V4d(-1, 1, this.x, this.w); }
  get npyo(): V4d { return new V4d(-1, 1, this.y, 0); }
  get npyp(): V4d { return new V4d(-1, 1, this.y, 1); }
  get npyn(): V4d { return new V4d(-1, 1, this.y, -1); }
  get npyx(): V4d { return new V4d(-1, 1, this.y, this.x); }
  get npyy(): V4d { return new V4d(-1, 1, this.y, this.y); }
  get npyz(): V4d { return new V4d(-1, 1, this.y, this.z); }
  get npyw(): V4d { return new V4d(-1, 1, this.y, this.w); }
  get npzo(): V4d { return new V4d(-1, 1, this.z, 0); }
  get npzp(): V4d { return new V4d(-1, 1, this.z, 1); }
  get npzn(): V4d { return new V4d(-1, 1, this.z, -1); }
  get npzx(): V4d { return new V4d(-1, 1, this.z, this.x); }
  get npzy(): V4d { return new V4d(-1, 1, this.z, this.y); }
  get npzz(): V4d { return new V4d(-1, 1, this.z, this.z); }
  get npzw(): V4d { return new V4d(-1, 1, this.z, this.w); }
  get npwo(): V4d { return new V4d(-1, 1, this.w, 0); }
  get npwp(): V4d { return new V4d(-1, 1, this.w, 1); }
  get npwn(): V4d { return new V4d(-1, 1, this.w, -1); }
  get npwx(): V4d { return new V4d(-1, 1, this.w, this.x); }
  get npwy(): V4d { return new V4d(-1, 1, this.w, this.y); }
  get npwz(): V4d { return new V4d(-1, 1, this.w, this.z); }
  get npww(): V4d { return new V4d(-1, 1, this.w, this.w); }
  static get nnop(): V4d { return new V4d(-1, -1, 0, 1); }
  static get nnpo(): V4d { return new V4d(-1, -1, 1, 0); }
  static get nnpp(): V4d { return new V4d(-1, -1, 1, 1); }
  static get nnpn(): V4d { return new V4d(-1, -1, 1, -1); }
  get nnpx(): V4d { return new V4d(-1, -1, 1, this.x); }
  get nnpy(): V4d { return new V4d(-1, -1, 1, this.y); }
  get nnpz(): V4d { return new V4d(-1, -1, 1, this.z); }
  get nnpw(): V4d { return new V4d(-1, -1, 1, this.w); }
  static get nnnp(): V4d { return new V4d(-1, -1, -1, 1); }
  get nnxp(): V4d { return new V4d(-1, -1, this.x, 1); }
  get nnyp(): V4d { return new V4d(-1, -1, this.y, 1); }
  get nnzp(): V4d { return new V4d(-1, -1, this.z, 1); }
  get nnwp(): V4d { return new V4d(-1, -1, this.w, 1); }
  get nxop(): V4d { return new V4d(-1, this.x, 0, 1); }
  get nxpo(): V4d { return new V4d(-1, this.x, 1, 0); }
  get nxpp(): V4d { return new V4d(-1, this.x, 1, 1); }
  get nxpn(): V4d { return new V4d(-1, this.x, 1, -1); }
  get nxpx(): V4d { return new V4d(-1, this.x, 1, this.x); }
  get nxpy(): V4d { return new V4d(-1, this.x, 1, this.y); }
  get nxpz(): V4d { return new V4d(-1, this.x, 1, this.z); }
  get nxpw(): V4d { return new V4d(-1, this.x, 1, this.w); }
  get nxnp(): V4d { return new V4d(-1, this.x, -1, 1); }
  get nxxp(): V4d { return new V4d(-1, this.x, this.x, 1); }
  get nxyp(): V4d { return new V4d(-1, this.x, this.y, 1); }
  get nxzp(): V4d { return new V4d(-1, this.x, this.z, 1); }
  get nxwp(): V4d { return new V4d(-1, this.x, this.w, 1); }
  get nyop(): V4d { return new V4d(-1, this.y, 0, 1); }
  get nypo(): V4d { return new V4d(-1, this.y, 1, 0); }
  get nypp(): V4d { return new V4d(-1, this.y, 1, 1); }
  get nypn(): V4d { return new V4d(-1, this.y, 1, -1); }
  get nypx(): V4d { return new V4d(-1, this.y, 1, this.x); }
  get nypy(): V4d { return new V4d(-1, this.y, 1, this.y); }
  get nypz(): V4d { return new V4d(-1, this.y, 1, this.z); }
  get nypw(): V4d { return new V4d(-1, this.y, 1, this.w); }
  get nynp(): V4d { return new V4d(-1, this.y, -1, 1); }
  get nyxp(): V4d { return new V4d(-1, this.y, this.x, 1); }
  get nyyp(): V4d { return new V4d(-1, this.y, this.y, 1); }
  get nyzp(): V4d { return new V4d(-1, this.y, this.z, 1); }
  get nywp(): V4d { return new V4d(-1, this.y, this.w, 1); }
  get nzop(): V4d { return new V4d(-1, this.z, 0, 1); }
  get nzpo(): V4d { return new V4d(-1, this.z, 1, 0); }
  get nzpp(): V4d { return new V4d(-1, this.z, 1, 1); }
  get nzpn(): V4d { return new V4d(-1, this.z, 1, -1); }
  get nzpx(): V4d { return new V4d(-1, this.z, 1, this.x); }
  get nzpy(): V4d { return new V4d(-1, this.z, 1, this.y); }
  get nzpz(): V4d { return new V4d(-1, this.z, 1, this.z); }
  get nzpw(): V4d { return new V4d(-1, this.z, 1, this.w); }
  get nznp(): V4d { return new V4d(-1, this.z, -1, 1); }
  get nzxp(): V4d { return new V4d(-1, this.z, this.x, 1); }
  get nzyp(): V4d { return new V4d(-1, this.z, this.y, 1); }
  get nzzp(): V4d { return new V4d(-1, this.z, this.z, 1); }
  get nzwp(): V4d { return new V4d(-1, this.z, this.w, 1); }
  get nwop(): V4d { return new V4d(-1, this.w, 0, 1); }
  get nwpo(): V4d { return new V4d(-1, this.w, 1, 0); }
  get nwpp(): V4d { return new V4d(-1, this.w, 1, 1); }
  get nwpn(): V4d { return new V4d(-1, this.w, 1, -1); }
  get nwpx(): V4d { return new V4d(-1, this.w, 1, this.x); }
  get nwpy(): V4d { return new V4d(-1, this.w, 1, this.y); }
  get nwpz(): V4d { return new V4d(-1, this.w, 1, this.z); }
  get nwpw(): V4d { return new V4d(-1, this.w, 1, this.w); }
  get nwnp(): V4d { return new V4d(-1, this.w, -1, 1); }
  get nwxp(): V4d { return new V4d(-1, this.w, this.x, 1); }
  get nwyp(): V4d { return new V4d(-1, this.w, this.y, 1); }
  get nwzp(): V4d { return new V4d(-1, this.w, this.z, 1); }
  get nwwp(): V4d { return new V4d(-1, this.w, this.w, 1); }
  get xopn(): V4d { return new V4d(this.x, 0, 1, -1); }
  get xonp(): V4d { return new V4d(this.x, 0, -1, 1); }
  get xpon(): V4d { return new V4d(this.x, 1, 0, -1); }
  get xppn(): V4d { return new V4d(this.x, 1, 1, -1); }
  get xpno(): V4d { return new V4d(this.x, 1, -1, 0); }
  get xpnp(): V4d { return new V4d(this.x, 1, -1, 1); }
  get xpnn(): V4d { return new V4d(this.x, 1, -1, -1); }
  get xpnx(): V4d { return new V4d(this.x, 1, -1, this.x); }
  get xpny(): V4d { return new V4d(this.x, 1, -1, this.y); }
  get xpnz(): V4d { return new V4d(this.x, 1, -1, this.z); }
  get xpnw(): V4d { return new V4d(this.x, 1, -1, this.w); }
  get xpxn(): V4d { return new V4d(this.x, 1, this.x, -1); }
  get xpyn(): V4d { return new V4d(this.x, 1, this.y, -1); }
  get xpzn(): V4d { return new V4d(this.x, 1, this.z, -1); }
  get xpwn(): V4d { return new V4d(this.x, 1, this.w, -1); }
  get xnop(): V4d { return new V4d(this.x, -1, 0, 1); }
  get xnpo(): V4d { return new V4d(this.x, -1, 1, 0); }
  get xnpp(): V4d { return new V4d(this.x, -1, 1, 1); }
  get xnpn(): V4d { return new V4d(this.x, -1, 1, -1); }
  get xnpx(): V4d { return new V4d(this.x, -1, 1, this.x); }
  get xnpy(): V4d { return new V4d(this.x, -1, 1, this.y); }
  get xnpz(): V4d { return new V4d(this.x, -1, 1, this.z); }
  get xnpw(): V4d { return new V4d(this.x, -1, 1, this.w); }
  get xnnp(): V4d { return new V4d(this.x, -1, -1, 1); }
  get xnxp(): V4d { return new V4d(this.x, -1, this.x, 1); }
  get xnyp(): V4d { return new V4d(this.x, -1, this.y, 1); }
  get xnzp(): V4d { return new V4d(this.x, -1, this.z, 1); }
  get xnwp(): V4d { return new V4d(this.x, -1, this.w, 1); }
  get xxpn(): V4d { return new V4d(this.x, this.x, 1, -1); }
  get xxnp(): V4d { return new V4d(this.x, this.x, -1, 1); }
  get xypn(): V4d { return new V4d(this.x, this.y, 1, -1); }
  get xynp(): V4d { return new V4d(this.x, this.y, -1, 1); }
  get xzpn(): V4d { return new V4d(this.x, this.z, 1, -1); }
  get xznp(): V4d { return new V4d(this.x, this.z, -1, 1); }
  get xwpn(): V4d { return new V4d(this.x, this.w, 1, -1); }
  get xwnp(): V4d { return new V4d(this.x, this.w, -1, 1); }
  get yopn(): V4d { return new V4d(this.y, 0, 1, -1); }
  get yonp(): V4d { return new V4d(this.y, 0, -1, 1); }
  get ypon(): V4d { return new V4d(this.y, 1, 0, -1); }
  get yppn(): V4d { return new V4d(this.y, 1, 1, -1); }
  get ypno(): V4d { return new V4d(this.y, 1, -1, 0); }
  get ypnp(): V4d { return new V4d(this.y, 1, -1, 1); }
  get ypnn(): V4d { return new V4d(this.y, 1, -1, -1); }
  get ypnx(): V4d { return new V4d(this.y, 1, -1, this.x); }
  get ypny(): V4d { return new V4d(this.y, 1, -1, this.y); }
  get ypnz(): V4d { return new V4d(this.y, 1, -1, this.z); }
  get ypnw(): V4d { return new V4d(this.y, 1, -1, this.w); }
  get ypxn(): V4d { return new V4d(this.y, 1, this.x, -1); }
  get ypyn(): V4d { return new V4d(this.y, 1, this.y, -1); }
  get ypzn(): V4d { return new V4d(this.y, 1, this.z, -1); }
  get ypwn(): V4d { return new V4d(this.y, 1, this.w, -1); }
  get ynop(): V4d { return new V4d(this.y, -1, 0, 1); }
  get ynpo(): V4d { return new V4d(this.y, -1, 1, 0); }
  get ynpp(): V4d { return new V4d(this.y, -1, 1, 1); }
  get ynpn(): V4d { return new V4d(this.y, -1, 1, -1); }
  get ynpx(): V4d { return new V4d(this.y, -1, 1, this.x); }
  get ynpy(): V4d { return new V4d(this.y, -1, 1, this.y); }
  get ynpz(): V4d { return new V4d(this.y, -1, 1, this.z); }
  get ynpw(): V4d { return new V4d(this.y, -1, 1, this.w); }
  get ynnp(): V4d { return new V4d(this.y, -1, -1, 1); }
  get ynxp(): V4d { return new V4d(this.y, -1, this.x, 1); }
  get ynyp(): V4d { return new V4d(this.y, -1, this.y, 1); }
  get ynzp(): V4d { return new V4d(this.y, -1, this.z, 1); }
  get ynwp(): V4d { return new V4d(this.y, -1, this.w, 1); }
  get yxpn(): V4d { return new V4d(this.y, this.x, 1, -1); }
  get yxnp(): V4d { return new V4d(this.y, this.x, -1, 1); }
  get yypn(): V4d { return new V4d(this.y, this.y, 1, -1); }
  get yynp(): V4d { return new V4d(this.y, this.y, -1, 1); }
  get yzpn(): V4d { return new V4d(this.y, this.z, 1, -1); }
  get yznp(): V4d { return new V4d(this.y, this.z, -1, 1); }
  get ywpn(): V4d { return new V4d(this.y, this.w, 1, -1); }
  get ywnp(): V4d { return new V4d(this.y, this.w, -1, 1); }
  get zopn(): V4d { return new V4d(this.z, 0, 1, -1); }
  get zonp(): V4d { return new V4d(this.z, 0, -1, 1); }
  get zpon(): V4d { return new V4d(this.z, 1, 0, -1); }
  get zppn(): V4d { return new V4d(this.z, 1, 1, -1); }
  get zpno(): V4d { return new V4d(this.z, 1, -1, 0); }
  get zpnp(): V4d { return new V4d(this.z, 1, -1, 1); }
  get zpnn(): V4d { return new V4d(this.z, 1, -1, -1); }
  get zpnx(): V4d { return new V4d(this.z, 1, -1, this.x); }
  get zpny(): V4d { return new V4d(this.z, 1, -1, this.y); }
  get zpnz(): V4d { return new V4d(this.z, 1, -1, this.z); }
  get zpnw(): V4d { return new V4d(this.z, 1, -1, this.w); }
  get zpxn(): V4d { return new V4d(this.z, 1, this.x, -1); }
  get zpyn(): V4d { return new V4d(this.z, 1, this.y, -1); }
  get zpzn(): V4d { return new V4d(this.z, 1, this.z, -1); }
  get zpwn(): V4d { return new V4d(this.z, 1, this.w, -1); }
  get znop(): V4d { return new V4d(this.z, -1, 0, 1); }
  get znpo(): V4d { return new V4d(this.z, -1, 1, 0); }
  get znpp(): V4d { return new V4d(this.z, -1, 1, 1); }
  get znpn(): V4d { return new V4d(this.z, -1, 1, -1); }
  get znpx(): V4d { return new V4d(this.z, -1, 1, this.x); }
  get znpy(): V4d { return new V4d(this.z, -1, 1, this.y); }
  get znpz(): V4d { return new V4d(this.z, -1, 1, this.z); }
  get znpw(): V4d { return new V4d(this.z, -1, 1, this.w); }
  get znnp(): V4d { return new V4d(this.z, -1, -1, 1); }
  get znxp(): V4d { return new V4d(this.z, -1, this.x, 1); }
  get znyp(): V4d { return new V4d(this.z, -1, this.y, 1); }
  get znzp(): V4d { return new V4d(this.z, -1, this.z, 1); }
  get znwp(): V4d { return new V4d(this.z, -1, this.w, 1); }
  get zxpn(): V4d { return new V4d(this.z, this.x, 1, -1); }
  get zxnp(): V4d { return new V4d(this.z, this.x, -1, 1); }
  get zypn(): V4d { return new V4d(this.z, this.y, 1, -1); }
  get zynp(): V4d { return new V4d(this.z, this.y, -1, 1); }
  get zzpn(): V4d { return new V4d(this.z, this.z, 1, -1); }
  get zznp(): V4d { return new V4d(this.z, this.z, -1, 1); }
  get zwpn(): V4d { return new V4d(this.z, this.w, 1, -1); }
  get zwnp(): V4d { return new V4d(this.z, this.w, -1, 1); }
  get wopn(): V4d { return new V4d(this.w, 0, 1, -1); }
  get wonp(): V4d { return new V4d(this.w, 0, -1, 1); }
  get wpon(): V4d { return new V4d(this.w, 1, 0, -1); }
  get wppn(): V4d { return new V4d(this.w, 1, 1, -1); }
  get wpno(): V4d { return new V4d(this.w, 1, -1, 0); }
  get wpnp(): V4d { return new V4d(this.w, 1, -1, 1); }
  get wpnn(): V4d { return new V4d(this.w, 1, -1, -1); }
  get wpnx(): V4d { return new V4d(this.w, 1, -1, this.x); }
  get wpny(): V4d { return new V4d(this.w, 1, -1, this.y); }
  get wpnz(): V4d { return new V4d(this.w, 1, -1, this.z); }
  get wpnw(): V4d { return new V4d(this.w, 1, -1, this.w); }
  get wpxn(): V4d { return new V4d(this.w, 1, this.x, -1); }
  get wpyn(): V4d { return new V4d(this.w, 1, this.y, -1); }
  get wpzn(): V4d { return new V4d(this.w, 1, this.z, -1); }
  get wpwn(): V4d { return new V4d(this.w, 1, this.w, -1); }
  get wnop(): V4d { return new V4d(this.w, -1, 0, 1); }
  get wnpo(): V4d { return new V4d(this.w, -1, 1, 0); }
  get wnpp(): V4d { return new V4d(this.w, -1, 1, 1); }
  get wnpn(): V4d { return new V4d(this.w, -1, 1, -1); }
  get wnpx(): V4d { return new V4d(this.w, -1, 1, this.x); }
  get wnpy(): V4d { return new V4d(this.w, -1, 1, this.y); }
  get wnpz(): V4d { return new V4d(this.w, -1, 1, this.z); }
  get wnpw(): V4d { return new V4d(this.w, -1, 1, this.w); }
  get wnnp(): V4d { return new V4d(this.w, -1, -1, 1); }
  get wnxp(): V4d { return new V4d(this.w, -1, this.x, 1); }
  get wnyp(): V4d { return new V4d(this.w, -1, this.y, 1); }
  get wnzp(): V4d { return new V4d(this.w, -1, this.z, 1); }
  get wnwp(): V4d { return new V4d(this.w, -1, this.w, 1); }
  get wxpn(): V4d { return new V4d(this.w, this.x, 1, -1); }
  get wxnp(): V4d { return new V4d(this.w, this.x, -1, 1); }
  get wypn(): V4d { return new V4d(this.w, this.y, 1, -1); }
  get wynp(): V4d { return new V4d(this.w, this.y, -1, 1); }
  get wzpn(): V4d { return new V4d(this.w, this.z, 1, -1); }
  get wznp(): V4d { return new V4d(this.w, this.z, -1, 1); }
  get wwpn(): V4d { return new V4d(this.w, this.w, 1, -1); }
  get wwnp(): V4d { return new V4d(this.w, this.w, -1, 1); }
  get size4d(): V4d { return this; }
  get dim(): number { return 4; }
  static get dimension(): number { return 4; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), Math.trunc(this.w)); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), Math.fround(this.w)); }
  toV3iInhomo(): V3i { return new V3i(Math.trunc(this.x / this.w), Math.trunc(this.y / this.w), Math.trunc(this.z / this.w)); }
  toV3fInhomo(): V3f { return new V3f(Math.fround(this.x / this.w), Math.fround(this.y / this.w), Math.fround(this.z / this.w)); }
  toV3dInhomo(): V3d { return new V3d(this.x / this.w, this.y / this.w, this.z / this.w); }
  static fromV4i(v: V4i): V4d { return new V4d(v); }
  static fromV4ui(v: V4ui): V4d { return new V4d(v); }
  static fromV4f(v: V4f): V4d { return new V4d(v); }
  static abs(v: V4d): V4d { return new V4d(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z), Math.abs(v.w)); }
  static floor(v: V4d): V4d { return new V4d(Math.floor(v.x), Math.floor(v.y), Math.floor(v.z), Math.floor(v.w)); }
  static ceiling(v: V4d): V4d { return new V4d(Math.ceil(v.x), Math.ceil(v.y), Math.ceil(v.z), Math.ceil(v.w)); }
  static round(...a: unknown[]): V4d { return new V4d((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static truncate(v: V4d): V4d { return new V4d(Math.trunc(v.x), Math.trunc(v.y), Math.trunc(v.z), Math.trunc(v.w)); }
  static acos(v: V4d): V4d { return new V4d(Math.acos(v.x), Math.acos(v.y), Math.acos(v.z), Math.acos(v.w)); }
  static acoshb(...a: unknown[]): V4d { return new V4d((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static cos(v: V4d): V4d { return new V4d(Math.cos(v.x), Math.cos(v.y), Math.cos(v.z), Math.cos(v.w)); }
  static cosh(v: V4d): V4d { return new V4d(Math.cosh(v.x), Math.cosh(v.y), Math.cosh(v.z), Math.cosh(v.w)); }
  static asin(v: V4d): V4d { return new V4d(Math.asin(v.x), Math.asin(v.y), Math.asin(v.z), Math.asin(v.w)); }
  static asinhb(...a: unknown[]): V4d { return new V4d((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static sin(v: V4d): V4d { return new V4d(Math.sin(v.x), Math.sin(v.y), Math.sin(v.z), Math.sin(v.w)); }
  static sinh(v: V4d): V4d { return new V4d(Math.sinh(v.x), Math.sinh(v.y), Math.sinh(v.z), Math.sinh(v.w)); }
  static atan(v: V4d): V4d { return new V4d(Math.atan(v.x), Math.atan(v.y), Math.atan(v.z), Math.atan(v.w)); }
  static atanhb(...a: unknown[]): V4d { return new V4d((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static atan2(...a: unknown[]): V4d { return new V4d((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static tan(v: V4d): V4d { return new V4d(Math.tan(v.x), Math.tan(v.y), Math.tan(v.z), Math.tan(v.w)); }
  static tanh(v: V4d): V4d { return new V4d(Math.tanh(v.x), Math.tanh(v.y), Math.tanh(v.z), Math.tanh(v.w)); }
  static sqrt(v: V4d): V4d { return new V4d(Math.sqrt(v.x), Math.sqrt(v.y), Math.sqrt(v.z), Math.sqrt(v.w)); }
  static cubeRoot(...a: unknown[]): V4d { return new V4d((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static exp(v: V4d): V4d { return new V4d(Math.exp(v.x), Math.exp(v.y), Math.exp(v.z), Math.exp(v.w)); }
  static log(v: V4d): V4d { return new V4d(Math.log(v.x), Math.log(v.y), Math.log(v.z), Math.log(v.w)); }
  static logBinary(...a: unknown[]): V4d { return new V4d((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static log10(v: V4d): V4d { return new V4d(Math.log10(v.x), Math.log10(v.y), Math.log10(v.z), Math.log10(v.w)); }
  static copySgn(...a: unknown[]): V4d { return new V4d((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static linearInterp(...a: unknown[]): V4d { return new V4d((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static min(...a: unknown[]): V4d { return new V4d((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static max(...a: unknown[]): V4d { return new V4d((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static saturate(v: V4d): V4d { return new V4d(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z)), Math.min(1, Math.max(0, v.w))); }
  static divideByInt(...a: unknown[]): V4d { return new V4d((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  set(x: number, y: number, z: number, w: number): void { return (this.x = x, this.y = y, this.z = z, this.w = w, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  ceiling(): V4d { return new V4d(Math.ceil(this.x), Math.ceil(this.y), Math.ceil(this.z), Math.ceil(this.w)); }
  truncate(): V4d { return new V4d(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), Math.trunc(this.w)); }
  frac(): V4d { return new V4d((this.x - Math.floor(this.x)), (this.y - Math.floor(this.y)), (this.z - Math.floor(this.z)), (this.w - Math.floor(this.w))); }
  clampWrap(...a: unknown[]): V4d { return new V4d((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.clampWrap as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  saturate(): V4d { return new V4d(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z)), Math.min(1, Math.max(0, this.w))); }
  mapToUnitInterval(...a: unknown[]): V4d { return new V4d((F.mapToUnitInterval as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.mapToUnitInterval as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.mapToUnitInterval as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.mapToUnitInterval as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  signumi(...a: unknown[]): V4i { return new V4i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.signumi as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.signumi as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  signum(): V4d { return new V4d(Math.sign(this.x), Math.sign(this.y), Math.sign(this.z), Math.sign(this.w)); }
  sqrt(): V4d { return new V4d(Math.sqrt(this.x), Math.sqrt(this.y), Math.sqrt(this.z), Math.sqrt(this.w)); }
  cbrt(): V4d { return new V4d(Math.cbrt(this.x), Math.cbrt(this.y), Math.cbrt(this.z), Math.cbrt(this.w)); }
  square(): V4d { return new V4d((this.x * this.x), (this.y * this.y), (this.z * this.z), (this.w * this.w)); }
  pow(...a: unknown[]): V4d { return new V4d((F.pow as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pow as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pow as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.pow as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  power(...a: unknown[]): V4d { return new V4d((F.power as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.power as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.power as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.power as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  exp(): V4d { return new V4d(Math.exp(this.x), Math.exp(this.y), Math.exp(this.z), Math.exp(this.w)); }
  log(base?: number): V4d { return new V4d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base)), (base === undefined ? Math.log(this.z) : Math.log(this.z) / Math.log(base)), (base === undefined ? Math.log(this.w) : Math.log(this.w) / Math.log(base))); }
  log2(): V4d { return new V4d(Math.log2(this.x), Math.log2(this.y), Math.log2(this.z), Math.log2(this.w)); }
  log2Int(...a: unknown[]): V4i { return new V4i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2Int as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.log2Int as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  log10(): V4d { return new V4d(Math.log10(this.x), Math.log10(this.y), Math.log10(this.z), Math.log10(this.w)); }
  modP(...a: unknown[]): V4d { return new V4d((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.modP as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.modP as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  powerOfTwo(): V4d { return new V4d(Math.pow(2, this.x), Math.pow(2, this.y), Math.pow(2, this.z), Math.pow(2, this.w)); }
  sin(): V4d { return new V4d(Math.sin(this.x), Math.sin(this.y), Math.sin(this.z), Math.sin(this.w)); }
  cos(): V4d { return new V4d(Math.cos(this.x), Math.cos(this.y), Math.cos(this.z), Math.cos(this.w)); }
  tan(): V4d { return new V4d(Math.tan(this.x), Math.tan(this.y), Math.tan(this.z), Math.tan(this.w)); }
  asin(): V4d { return new V4d(Math.asin(this.x), Math.asin(this.y), Math.asin(this.z), Math.asin(this.w)); }
  asinClamped(): V4d { return new V4d(Math.asin(Math.min(1, Math.max(-1, this.x))), Math.asin(Math.min(1, Math.max(-1, this.y))), Math.asin(Math.min(1, Math.max(-1, this.z))), Math.asin(Math.min(1, Math.max(-1, this.w)))); }
  acos(): V4d { return new V4d(Math.acos(this.x), Math.acos(this.y), Math.acos(this.z), Math.acos(this.w)); }
  acosClamped(): V4d { return new V4d(Math.acos(Math.min(1, Math.max(-1, this.x))), Math.acos(Math.min(1, Math.max(-1, this.y))), Math.acos(Math.min(1, Math.max(-1, this.z))), Math.acos(Math.min(1, Math.max(-1, this.w)))); }
  atan(): V4d { return new V4d(Math.atan(this.x), Math.atan(this.y), Math.atan(this.z), Math.atan(this.w)); }
  sinh(): V4d { return new V4d(Math.sinh(this.x), Math.sinh(this.y), Math.sinh(this.z), Math.sinh(this.w)); }
  cosh(): V4d { return new V4d(Math.cosh(this.x), Math.cosh(this.y), Math.cosh(this.z), Math.cosh(this.w)); }
  tanh(): V4d { return new V4d(Math.tanh(this.x), Math.tanh(this.y), Math.tanh(this.z), Math.tanh(this.w)); }
  asinh(): V4d { return new V4d(Math.asinh(this.x), Math.asinh(this.y), Math.asinh(this.z), Math.asinh(this.w)); }
  acosh(): V4d { return new V4d(Math.acosh(this.x), Math.acosh(this.y), Math.acosh(this.z), Math.acosh(this.w)); }
  atanh(): V4d { return new V4d(Math.atanh(this.x), Math.atanh(this.y), Math.atanh(this.z), Math.atanh(this.w)); }
  step(...a: unknown[]): V4d { return new V4d((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.step as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  linearstep(...a: unknown[]): V4d { return new V4d((F.linearstep as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.linearstep as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.linearstep as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.linearstep as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  smoothstep(...a: unknown[]): V4d { return new V4d((F.smoothstepOf as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.smoothstepOf as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.smoothstepOf as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.smoothstepOf as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  invLerp(...a: unknown[]): V4d { return new V4d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.invLerp as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.invLerp as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))) && (F.approximateEquals as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))); }
  radiansFromDegrees(): V4d { return new V4d((this.x * (Math.PI / 180)), (this.y * (Math.PI / 180)), (this.z * (Math.PI / 180)), (this.w * (Math.PI / 180))); }
  radiansFromGons(): V4d { return new V4d((this.x * (Math.PI / 200)), (this.y * (Math.PI / 200)), (this.z * (Math.PI / 200)), (this.w * (Math.PI / 200))); }
  degreesFromRadians(): V4d { return new V4d((this.x * (180 / Math.PI)), (this.y * (180 / Math.PI)), (this.z * (180 / Math.PI)), (this.w * (180 / Math.PI))); }
  degreesFromGons(): V4d { return new V4d((this.x * 0.9), (this.y * 0.9), (this.z * 0.9), (this.w * 0.9)); }
  gonsFromRadians(): V4d { return new V4d((this.x * (200 / Math.PI)), (this.y * (200 / Math.PI)), (this.z * (200 / Math.PI)), (this.w * (200 / Math.PI))); }
  gonsFromDegrees(): V4d { return new V4d((this.x / 0.9), (this.y / 0.9), (this.z / 0.9), (this.w / 0.9)); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p) + Math.pow(Math.abs(this.w), p), 1 / p); }
  distance1(o: V4d): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z) + Math.abs(this.w - o.w); }
  distanceMax(o: V4d): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  distanceMin(o: V4d): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  outer(o: V4d): GenM44d { return GenM44d.fromArray([this.x * o.x, this.x * o.y, this.x * o.z, this.x * o.w, this.y * o.x, this.y * o.y, this.y * o.z, this.y * o.w, this.z * o.x, this.z * o.y, this.z * o.z, this.z * o.w, this.w * o.x, this.w * o.y, this.w * o.z, this.w * o.w]); }
  allSmaller(o: V4d | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)) && (this.z < (typeof o === "number" ? o : o.z)) && (this.w < (typeof o === "number" ? o : o.w)); }
  anySmaller(o: V4d | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)) || (this.z < (typeof o === "number" ? o : o.z)) || (this.w < (typeof o === "number" ? o : o.w)); }
  allGreater(o: V4d | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)) && (this.z > (typeof o === "number" ? o : o.z)) && (this.w > (typeof o === "number" ? o : o.w)); }
  anyGreater(o: V4d | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)) || (this.z > (typeof o === "number" ? o : o.z)) || (this.w > (typeof o === "number" ? o : o.w)); }
  allSmallerOrEqual(o: V4d | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)) && (this.z <= (typeof o === "number" ? o : o.z)) && (this.w <= (typeof o === "number" ? o : o.w)); }
  anySmallerOrEqual(o: V4d | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)) || (this.z <= (typeof o === "number" ? o : o.z)) || (this.w <= (typeof o === "number" ? o : o.w)); }
  allGreaterOrEqual(o: V4d | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)) && (this.z >= (typeof o === "number" ? o : o.z)) && (this.w >= (typeof o === "number" ? o : o.w)); }
  anyGreaterOrEqual(o: V4d | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)) || (this.z >= (typeof o === "number" ? o : o.z)) || (this.w >= (typeof o === "number" ? o : o.w)); }
  allEqual(o: V4d | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)) && (this.z === (typeof o === "number" ? o : o.z)) && (this.w === (typeof o === "number" ? o : o.w)); }
  anyEqual(o: V4d | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)) || (this.z === (typeof o === "number" ? o : o.z)) || (this.w === (typeof o === "number" ? o : o.w)); }
  allDifferent(o: V4d | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)) && (this.z !== (typeof o === "number" ? o : o.z)) && (this.w !== (typeof o === "number" ? o : o.w)); }
  anyDifferent(o: V4d | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)) || (this.z !== (typeof o === "number" ? o : o.z)) || (this.w !== (typeof o === "number" ? o : o.w)); }
  lexicalCompare(o: V4d): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : this.z < o.z ? -1 : this.z > o.z ? 1 : this.w < o.w ? -1 : this.w > o.w ? 1 : 0; }
  static { const p = V4d.prototype as any;
    p.clamp = function (this: V4d, a: unknown, b: unknown) { return new V4d((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z), (this.w < comp(a, 3) ? comp(a, 3) : this.w > comp(b, 3) ? comp(b, 3) : this.w)); };
    p.min = function (this: V4d, ...a: unknown[]) { const all = a.flat(); return new V4d(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2))), Math.min(this.w, ...all.map((v) => comp(v, 3)))); };
    p.max = function (this: V4d, ...a: unknown[]) { const all = a.flat(); return new V4d(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2))), Math.max(this.w, ...all.map((v) => comp(v, 3)))); };
    p.round = function (this: V4d, digits: number = 0) { return new V4d(F.roundHalfEven(this.x, digits), F.roundHalfEven(this.y, digits), F.roundHalfEven(this.z, digits), F.roundHalfEven(this.w, digits)); };
    { const own = p.lerp; p.lerp = function (this: V4d, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, a._data[0], b._data[0])) : F.lerpOf(this.x, a._data[0], b._data[0])), (whole ? F.roundHalfEven(F.lerpOf(this.y, a._data[1], b._data[1])) : F.lerpOf(this.y, a._data[1], b._data[1])), (whole ? F.roundHalfEven(F.lerpOf(this.z, a._data[2], b._data[2])) : F.lerpOf(this.z, a._data[2], b._data[2])), (whole ? F.roundHalfEven(F.lerpOf(this.w, a._data[3], b._data[3])) : F.lerpOf(this.w, a._data[3], b._data[3]))); }; }
    { const own = p.distance; p.distance = function (this: V4d, o: V4d, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power) + Math.pow(Math.abs(this.z - o.z), power) + Math.pow(Math.abs(this.w - o.w), power), 1 / power); }; }
  }
  static "+"(a: V4d, b: V4d): V4d;
  static "+"(a: V4d, b: number): V4d;
  static "+"(a: number, b: V4d): V4d;
  static "+"(a: any, b?: any): V4d {
    if (typeof a === "number") return new V4d(a + b.x, a + b.y, a + b.z, a + b.w);
    if (typeof b === "number") return new V4d(a.x + b, a.y + b, a.z + b, a.w + b);
    return a.add(b);
  }
  static "-"(a: V4d, b: V4d): V4d;
  static "-"(a: V4d, b: number): V4d;
  static "-"(a: number, b: V4d): V4d;
  static "-"(a: V4d): V4d;
  static "-"(a: any, b?: any): V4d {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V4d(a - b.x, a - b.y, a - b.z, a - b.w);
    if (typeof b === "number") return new V4d(a.x - b, a.y - b, a.z - b, a.w - b);
    return a.sub(b);
  }
  static "*"(a: V4d, b: V4d): V4d;
  static "*"(a: V4d, b: number): V4d;
  static "*"(a: number, b: V4d): V4d;
  static "*"(a: any, b?: any): V4d {
    if (typeof a === "number") return new V4d(a * b.x, a * b.y, a * b.z, a * b.w);
    return a.mul(b);
  }
  static "/"(a: V4d, b: V4d): V4d;
  static "/"(a: V4d, b: number): V4d;
  static "/"(a: number, b: V4d): V4d;
  static "/"(a: any, b?: any): V4d {
    if (typeof a === "number") return new V4d(a / b.x, a / b.y, a / b.z, a / b.w);
    return a.div(b);
  }
  static "%"(a: V4d, b: V4d): V4d;
  static "%"(a: V4d, b: number): V4d;
  static "%"(a: number, b: V4d): V4d;
  static "%"(a: any, b?: any): V4d {
    if (typeof a === "number") return new V4d(a % b.x, a % b.y, a % b.z, a % b.w);
    return a.mod(b);
  }
  // </generated>
}

