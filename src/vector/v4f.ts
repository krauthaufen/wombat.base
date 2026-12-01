// V4f — 4-component float32 vector.
//
// Backed by a `Float32Array` of length 4. Same conventions as V3f
// (see v3f.ts for the long-form rationale).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2f } from "./v2f.js";
import { V3f } from "./v3f.js";
import { V4b } from "./v4b.js";
import type { Sw4x2, Sw4x3, Sw4x4 } from "./swizzle.js";
import type { M44f } from "../matrix/m44f.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V2i } from "./v2i.js";
import { V2d } from "./v2d.js";
import { V3i } from "./v3i.js";
import { V3d } from "./v3d.js";
import { V4i } from "./v4i.js";
import { V4d } from "./v4d.js";
import { V4ui } from "./v4ui.js";
import { M44f as GenM44f } from "../matrix/m44f.js";
// </generated imports>

const F32_BYTES = 4;
const COMPONENT_COUNT = 4;
const BYTES = COMPONENT_COUNT * F32_BYTES;

export class V4f {
  static readonly __aardworxMathBrand: "V4f" = "V4f";

  /** @internal */
  readonly _data: Float32Array;

  /**
   * Construct a V4f from any combination of scalars and shorter
   * vectors that totals four components. Mirrors the GLSL/WGSL
   * `vec4(...)` promotion forms so users can write
   * `new V4f(v3, 1.0)` or `new V4f(uv, 0.0, 1.0)` from CPU or
   * shader code interchangeably.
   */
  constructor(x?: number, y?: number, z?: number, w?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0, z: number | VectorArg = 0, w: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || typeof w !== "number" || arguments.length === 1) [x, y, z, w] = vectorArgs(4, arguments, false) as [number, number, number, number];
    this._data = new Float32Array([x, y, z, w] as number[]);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V4f {
    const v = Object.create(V4f.prototype) as { _data: Float32Array };
    v._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V4f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly zero: V4f = new V4f(0, 0, 0, 0);
  static readonly one: V4f = new V4f(1, 1, 1, 1);
  static readonly unitX: V4f = new V4f(1, 0, 0, 0);
  static readonly unitY: V4f = new V4f(0, 1, 0, 0);
  static readonly unitZ: V4f = new V4f(0, 0, 1, 0);
  static readonly unitW: V4f = new V4f(0, 0, 0, 1);

  // I/O constants — see comment in v2f.ts. 16 combinations.
  static readonly OOOO: V4f = new V4f(0, 0, 0, 0);
  static readonly OOOI: V4f = new V4f(0, 0, 0, 1);
  static readonly OOIO: V4f = new V4f(0, 0, 1, 0);
  static readonly OOII: V4f = new V4f(0, 0, 1, 1);
  static readonly OIOO: V4f = new V4f(0, 1, 0, 0);
  static readonly OIOI: V4f = new V4f(0, 1, 0, 1);
  static readonly OIIO: V4f = new V4f(0, 1, 1, 0);
  static readonly OIII: V4f = new V4f(0, 1, 1, 1);
  static readonly IOOO: V4f = new V4f(1, 0, 0, 0);
  static readonly IOOI: V4f = new V4f(1, 0, 0, 1);
  static readonly IOIO: V4f = new V4f(1, 0, 1, 0);
  static readonly IOII: V4f = new V4f(1, 0, 1, 1);
  static readonly IIOO: V4f = new V4f(1, 1, 0, 0);
  static readonly IIOI: V4f = new V4f(1, 1, 0, 1);
  static readonly IIIO: V4f = new V4f(1, 1, 1, 0);
  static readonly IIII: V4f = new V4f(1, 1, 1, 1);

  static splat(s: number): V4f { return new V4f(s, s, s, s); }

  static copy(other: V4f): V4f {
    return new V4f(other._data[0]!, other._data[1]!, other._data[2]!, other._data[3]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V4f {
    return new V4f(arr[offset]!, arr[offset + 1]!, arr[offset + 2]!, arr[offset + 3]!);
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

  add(other: V4f): V4f {
    return new V4f(
      this._data[0]! + other._data[0]!,
      this._data[1]! + other._data[1]!,
      this._data[2]! + other._data[2]!,
      this._data[3]! + other._data[3]!,
    );
  }

  sub(other: V4f): V4f {
    return new V4f(
      this._data[0]! - other._data[0]!,
      this._data[1]! - other._data[1]!,
      this._data[2]! - other._data[2]!,
      this._data[3]! - other._data[3]!,
    );
  }

  neg(): V4f {
    return new V4f(-this._data[0]!, -this._data[1]!, -this._data[2]!, -this._data[3]!);
  }

  // ---------- vector space ----------

  mul(other: V4f | number): V4f;
  mul(m: M44f): V4f;
  mul(other: V4f | number | M44f): V4f {
    if (typeof other === "number") {
      return new V4f(
        this._data[0]! * other, this._data[1]! * other,
        this._data[2]! * other, this._data[3]! * other,
      );
    }
    // Row-vector × matrix: (v · M)[c] = Σ v[r] · M[r,c]. M44f is row-
    // major (M[r,c] = m._data[r*4 + c]), V4f._data length is 4.
    if (other._data.length === 16) {
      const m = other._data;
      const v0 = this._data[0]!, v1 = this._data[1]!, v2 = this._data[2]!, v3 = this._data[3]!;
      return new V4f(
        v0 * m[0]!  + v1 * m[4]!  + v2 * m[8]!   + v3 * m[12]!,
        v0 * m[1]!  + v1 * m[5]!  + v2 * m[9]!   + v3 * m[13]!,
        v0 * m[2]!  + v1 * m[6]!  + v2 * m[10]!  + v3 * m[14]!,
        v0 * m[3]!  + v1 * m[7]!  + v2 * m[11]!  + v3 * m[15]!,
      );
    }
    return new V4f(
      this._data[0]! * other._data[0]!,
      this._data[1]! * other._data[1]!,
      this._data[2]! * other._data[2]!,
      this._data[3]! * other._data[3]!,
    );
  }

  div(other: V4f | number): V4f {
    if (typeof other === "number") {
      const inv = 1 / other;
      return new V4f(
        this._data[0]! * inv, this._data[1]! * inv,
        this._data[2]! * inv, this._data[3]! * inv,
      );
    }
    return new V4f(
      this._data[0]! / other._data[0]!,
      this._data[1]! / other._data[1]!,
      this._data[2]! / other._data[2]!,
      this._data[3]! / other._data[3]!,
    );
  }

  mod(other: V4f | number): V4f {
    if (typeof other === "number") {
      return new V4f(
        this._data[0]! % other, this._data[1]! % other,
        this._data[2]! % other, this._data[3]! % other,
      );
    }
    return new V4f(
      this._data[0]! % other._data[0]!,
      this._data[1]! % other._data[1]!,
      this._data[2]! % other._data[2]!,
      this._data[3]! % other._data[3]!,
    );
  }

  // ---------- vector geometry ----------

  dot(other: V4f): number {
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

  distanceSquared(other: V4f): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    const dz = this._data[2]! - other._data[2]!;
    const dw = this._data[3]! - other._data[3]!;
    return dx * dx + dy * dy + dz * dz + dw * dw;
  }

  distance(other: V4f): number {
    return Math.sqrt(this.distanceSquared(other));
  }

  normalize(): V4f { return this.div(this.length()); }

  normalizeSafe(fallback: V4f = V4f.zero): V4f {
    const len = this.length();
    return len > 0 ? this.div(len) : fallback;
  }

  lerp(other: V4f, t: number): V4f {
    return new V4f(
      this._data[0]! + (other._data[0]! - this._data[0]!) * t,
      this._data[1]! + (other._data[1]! - this._data[1]!) * t,
      this._data[2]! + (other._data[2]! - this._data[2]!) * t,
      this._data[3]! + (other._data[3]! - this._data[3]!) * t,
    );
  }

  // ---------- component-wise math ----------

  abs(): V4f {
    return new V4f(
      Math.abs(this._data[0]!), Math.abs(this._data[1]!),
      Math.abs(this._data[2]!), Math.abs(this._data[3]!),
    );
  }

  floor(): V4f {
    return new V4f(
      Math.floor(this._data[0]!), Math.floor(this._data[1]!),
      Math.floor(this._data[2]!), Math.floor(this._data[3]!),
    );
  }

  ceil(): V4f {
    return new V4f(
      Math.ceil(this._data[0]!), Math.ceil(this._data[1]!),
      Math.ceil(this._data[2]!), Math.ceil(this._data[3]!),
    );
  }

  round(): V4f {
    return new V4f(
      Math.round(this._data[0]!), Math.round(this._data[1]!),
      Math.round(this._data[2]!), Math.round(this._data[3]!),
    );
  }

  fract(): V4f {
    return new V4f(
      this._data[0]! - Math.floor(this._data[0]!),
      this._data[1]! - Math.floor(this._data[1]!),
      this._data[2]! - Math.floor(this._data[2]!),
      this._data[3]! - Math.floor(this._data[3]!),
    );
  }

  sign(): V4f {
    return new V4f(
      Math.sign(this._data[0]!), Math.sign(this._data[1]!),
      Math.sign(this._data[2]!), Math.sign(this._data[3]!),
    );
  }

  min(other: V4f): V4f {
    return new V4f(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
      Math.min(this._data[3]!, other._data[3]!),
    );
  }

  max(other: V4f): V4f {
    return new V4f(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
      Math.max(this._data[3]!, other._data[3]!),
    );
  }

  clamp(lo: V4f, hi: V4f): V4f {
    return new V4f(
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

  lt(other: V4f): V4b {
    return new V4b(
      this._data[0]! < other._data[0]!, this._data[1]! < other._data[1]!,
      this._data[2]! < other._data[2]!, this._data[3]! < other._data[3]!,
    );
  }
  le(other: V4f): V4b {
    return new V4b(
      this._data[0]! <= other._data[0]!, this._data[1]! <= other._data[1]!,
      this._data[2]! <= other._data[2]!, this._data[3]! <= other._data[3]!,
    );
  }
  gt(other: V4f): V4b {
    return new V4b(
      this._data[0]! > other._data[0]!, this._data[1]! > other._data[1]!,
      this._data[2]! > other._data[2]!, this._data[3]! > other._data[3]!,
    );
  }
  ge(other: V4f): V4b {
    return new V4b(
      this._data[0]! >= other._data[0]!, this._data[1]! >= other._data[1]!,
      this._data[2]! >= other._data[2]!, this._data[3]! >= other._data[3]!,
    );
  }
  eq(other: V4f): V4b {
    return new V4b(
      this._data[0]! === other._data[0]!, this._data[1]! === other._data[1]!,
      this._data[2]! === other._data[2]!, this._data[3]! === other._data[3]!,
    );
  }
  neq(other: V4f): V4b {
    return new V4b(
      this._data[0]! !== other._data[0]!, this._data[1]! !== other._data[1]!,
      this._data[2]! !== other._data[2]!, this._data[3]! !== other._data[3]!,
    );
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V4f)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2] &&
      this._data[3] === other._data[3]
    );
  }

  approxEqual(other: V4f, eps: number): boolean {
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
    return `V4f(${this._data[0]}, ${this._data[1]}, ${this._data[2]}, ${this._data[3]})`;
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

  static addInto(a: V4f, b: V4f, target: V4f): V4f {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    target._data[2] = a._data[2]! + b._data[2]!;
    target._data[3] = a._data[3]! + b._data[3]!;
    return target;
  }

  static subInto(a: V4f, b: V4f, target: V4f): V4f {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    target._data[2] = a._data[2]! - b._data[2]!;
    target._data[3] = a._data[3]! - b._data[3]!;
    return target;
  }

  static mulInto(a: V4f, b: V4f | number, target: V4f): V4f {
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

  static copyInto(from: V4f, target: V4f): V4f {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    target._data[3] = from._data[3]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V4f): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
  }
  "-="(o: V4f): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
    this._data[3]! -= o._data[3]!;
  }
  "*="(o: V4f): void;
  "*="(o: number): void;
  "*="(o: V4f | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; this._data[2]! *= o; this._data[3]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
    this._data[2]! *= o._data[2]!;
    this._data[3]! *= o._data[3]!;
  }
  }
  "/="(o: V4f): void;
  "/="(o: number): void;
  "/="(o: V4f | number): void {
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
  anyTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon || Math.abs(this.z) < epsilon || Math.abs(this.w) < epsilon; }
  allTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon && Math.abs(this.w) < epsilon; }
  isTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon && Math.abs(this.w) < epsilon; }
  get isNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y) || Number.isNaN(this.z) || Number.isNaN(this.w); }
  get isInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity) || (this.z === Infinity || this.z === -Infinity) || (this.w === Infinity || this.w === -Infinity); }
  get isPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity) || (this.z === Infinity) || (this.w === Infinity); }
  get isNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity) || (this.z === -Infinity) || (this.w === -Infinity); }
  get isFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(this.z) && Number.isFinite(this.w); }
  static get half(): V4f { return new V4f(0.5, 0.5, 0.5, 0.5); }
  static get maxValue(): V4f { return new V4f(3.402820018375656e+38, 3.402820018375656e+38, 3.402820018375656e+38, 3.402820018375656e+38); }
  static get minValue(): V4f { return new V4f(-3.402820018375656e+38, -3.402820018375656e+38, -3.402820018375656e+38, -3.402820018375656e+38); }
  static get negativeInfinity(): V4f { return new V4f(-Infinity, -Infinity, -Infinity, -Infinity); }
  static get positiveInfinity(): V4f { return new V4f(Infinity, Infinity, Infinity, Infinity); }
  static get naN(): V4f { return new V4f(NaN, NaN, NaN, NaN); }
  static get xAxis(): V4f { return new V4f(1, 0, 0, 0); }
  static get yAxis(): V4f { return new V4f(0, 1, 0, 0); }
  static get zAxis(): V4f { return new V4f(0, 0, 1, 0); }
  static get wAxis(): V4f { return new V4f(0, 0, 0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w)); }
  get normalized(): V4f { return ((l) => new V4f(Math.fround(this.x / l), Math.fround(this.y / l), Math.fround(this.z / l), Math.fround(this.w / l)))(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w)); }
  reciprocal(): V4f { return new V4f(Math.fround((1 / this.x)), Math.fround((1 / this.y)), Math.fround((1 / this.z)), Math.fround((1 / this.w))); }
  get pnx(): V3f { return new V3f(1, -1, this.x); }
  get pny(): V3f { return new V3f(1, -1, this.y); }
  get pnz(): V3f { return new V3f(1, -1, this.z); }
  get pnw(): V3f { return new V3f(1, -1, this.w); }
  get pxn(): V3f { return new V3f(1, this.x, -1); }
  get pyn(): V3f { return new V3f(1, this.y, -1); }
  get pzn(): V3f { return new V3f(1, this.z, -1); }
  get pwn(): V3f { return new V3f(1, this.w, -1); }
  get npx(): V3f { return new V3f(-1, 1, this.x); }
  get npy(): V3f { return new V3f(-1, 1, this.y); }
  get npz(): V3f { return new V3f(-1, 1, this.z); }
  get npw(): V3f { return new V3f(-1, 1, this.w); }
  get nxp(): V3f { return new V3f(-1, this.x, 1); }
  get nyp(): V3f { return new V3f(-1, this.y, 1); }
  get nzp(): V3f { return new V3f(-1, this.z, 1); }
  get nwp(): V3f { return new V3f(-1, this.w, 1); }
  get xpn(): V3f { return new V3f(this.x, 1, -1); }
  get xnp(): V3f { return new V3f(this.x, -1, 1); }
  get ypn(): V3f { return new V3f(this.y, 1, -1); }
  get ynp(): V3f { return new V3f(this.y, -1, 1); }
  get zpn(): V3f { return new V3f(this.z, 1, -1); }
  get znp(): V3f { return new V3f(this.z, -1, 1); }
  get wpn(): V3f { return new V3f(this.w, 1, -1); }
  get wnp(): V3f { return new V3f(this.w, -1, 1); }
  static get oopn(): V4f { return new V4f(0, 0, 1, -1); }
  static get oonp(): V4f { return new V4f(0, 0, -1, 1); }
  static get opon(): V4f { return new V4f(0, 1, 0, -1); }
  static get oppn(): V4f { return new V4f(0, 1, 1, -1); }
  static get opno(): V4f { return new V4f(0, 1, -1, 0); }
  static get opnp(): V4f { return new V4f(0, 1, -1, 1); }
  static get opnn(): V4f { return new V4f(0, 1, -1, -1); }
  get opnx(): V4f { return new V4f(0, 1, -1, this.x); }
  get opny(): V4f { return new V4f(0, 1, -1, this.y); }
  get opnz(): V4f { return new V4f(0, 1, -1, this.z); }
  get opnw(): V4f { return new V4f(0, 1, -1, this.w); }
  get opxn(): V4f { return new V4f(0, 1, this.x, -1); }
  get opyn(): V4f { return new V4f(0, 1, this.y, -1); }
  get opzn(): V4f { return new V4f(0, 1, this.z, -1); }
  get opwn(): V4f { return new V4f(0, 1, this.w, -1); }
  static get onop(): V4f { return new V4f(0, -1, 0, 1); }
  static get onpo(): V4f { return new V4f(0, -1, 1, 0); }
  static get onpp(): V4f { return new V4f(0, -1, 1, 1); }
  static get onpn(): V4f { return new V4f(0, -1, 1, -1); }
  get onpx(): V4f { return new V4f(0, -1, 1, this.x); }
  get onpy(): V4f { return new V4f(0, -1, 1, this.y); }
  get onpz(): V4f { return new V4f(0, -1, 1, this.z); }
  get onpw(): V4f { return new V4f(0, -1, 1, this.w); }
  static get onnp(): V4f { return new V4f(0, -1, -1, 1); }
  get onxp(): V4f { return new V4f(0, -1, this.x, 1); }
  get onyp(): V4f { return new V4f(0, -1, this.y, 1); }
  get onzp(): V4f { return new V4f(0, -1, this.z, 1); }
  get onwp(): V4f { return new V4f(0, -1, this.w, 1); }
  get oxpn(): V4f { return new V4f(0, this.x, 1, -1); }
  get oxnp(): V4f { return new V4f(0, this.x, -1, 1); }
  get oypn(): V4f { return new V4f(0, this.y, 1, -1); }
  get oynp(): V4f { return new V4f(0, this.y, -1, 1); }
  get ozpn(): V4f { return new V4f(0, this.z, 1, -1); }
  get oznp(): V4f { return new V4f(0, this.z, -1, 1); }
  get owpn(): V4f { return new V4f(0, this.w, 1, -1); }
  get ownp(): V4f { return new V4f(0, this.w, -1, 1); }
  static get poon(): V4f { return new V4f(1, 0, 0, -1); }
  static get popn(): V4f { return new V4f(1, 0, 1, -1); }
  static get pono(): V4f { return new V4f(1, 0, -1, 0); }
  static get ponp(): V4f { return new V4f(1, 0, -1, 1); }
  static get ponn(): V4f { return new V4f(1, 0, -1, -1); }
  get ponx(): V4f { return new V4f(1, 0, -1, this.x); }
  get pony(): V4f { return new V4f(1, 0, -1, this.y); }
  get ponz(): V4f { return new V4f(1, 0, -1, this.z); }
  get ponw(): V4f { return new V4f(1, 0, -1, this.w); }
  get poxn(): V4f { return new V4f(1, 0, this.x, -1); }
  get poyn(): V4f { return new V4f(1, 0, this.y, -1); }
  get pozn(): V4f { return new V4f(1, 0, this.z, -1); }
  get pown(): V4f { return new V4f(1, 0, this.w, -1); }
  static get ppon(): V4f { return new V4f(1, 1, 0, -1); }
  static get pppn(): V4f { return new V4f(1, 1, 1, -1); }
  static get ppno(): V4f { return new V4f(1, 1, -1, 0); }
  static get ppnp(): V4f { return new V4f(1, 1, -1, 1); }
  static get ppnn(): V4f { return new V4f(1, 1, -1, -1); }
  get ppnx(): V4f { return new V4f(1, 1, -1, this.x); }
  get ppny(): V4f { return new V4f(1, 1, -1, this.y); }
  get ppnz(): V4f { return new V4f(1, 1, -1, this.z); }
  get ppnw(): V4f { return new V4f(1, 1, -1, this.w); }
  get ppxn(): V4f { return new V4f(1, 1, this.x, -1); }
  get ppyn(): V4f { return new V4f(1, 1, this.y, -1); }
  get ppzn(): V4f { return new V4f(1, 1, this.z, -1); }
  get ppwn(): V4f { return new V4f(1, 1, this.w, -1); }
  static get pnoo(): V4f { return new V4f(1, -1, 0, 0); }
  static get pnop(): V4f { return new V4f(1, -1, 0, 1); }
  static get pnon(): V4f { return new V4f(1, -1, 0, -1); }
  get pnox(): V4f { return new V4f(1, -1, 0, this.x); }
  get pnoy(): V4f { return new V4f(1, -1, 0, this.y); }
  get pnoz(): V4f { return new V4f(1, -1, 0, this.z); }
  get pnow(): V4f { return new V4f(1, -1, 0, this.w); }
  static get pnpo(): V4f { return new V4f(1, -1, 1, 0); }
  static get pnpp(): V4f { return new V4f(1, -1, 1, 1); }
  static get pnpn(): V4f { return new V4f(1, -1, 1, -1); }
  get pnpx(): V4f { return new V4f(1, -1, 1, this.x); }
  get pnpy(): V4f { return new V4f(1, -1, 1, this.y); }
  get pnpz(): V4f { return new V4f(1, -1, 1, this.z); }
  get pnpw(): V4f { return new V4f(1, -1, 1, this.w); }
  static get pnno(): V4f { return new V4f(1, -1, -1, 0); }
  static get pnnp(): V4f { return new V4f(1, -1, -1, 1); }
  static get pnnn(): V4f { return new V4f(1, -1, -1, -1); }
  get pnnx(): V4f { return new V4f(1, -1, -1, this.x); }
  get pnny(): V4f { return new V4f(1, -1, -1, this.y); }
  get pnnz(): V4f { return new V4f(1, -1, -1, this.z); }
  get pnnw(): V4f { return new V4f(1, -1, -1, this.w); }
  get pnxo(): V4f { return new V4f(1, -1, this.x, 0); }
  get pnxp(): V4f { return new V4f(1, -1, this.x, 1); }
  get pnxn(): V4f { return new V4f(1, -1, this.x, -1); }
  get pnxx(): V4f { return new V4f(1, -1, this.x, this.x); }
  get pnxy(): V4f { return new V4f(1, -1, this.x, this.y); }
  get pnxz(): V4f { return new V4f(1, -1, this.x, this.z); }
  get pnxw(): V4f { return new V4f(1, -1, this.x, this.w); }
  get pnyo(): V4f { return new V4f(1, -1, this.y, 0); }
  get pnyp(): V4f { return new V4f(1, -1, this.y, 1); }
  get pnyn(): V4f { return new V4f(1, -1, this.y, -1); }
  get pnyx(): V4f { return new V4f(1, -1, this.y, this.x); }
  get pnyy(): V4f { return new V4f(1, -1, this.y, this.y); }
  get pnyz(): V4f { return new V4f(1, -1, this.y, this.z); }
  get pnyw(): V4f { return new V4f(1, -1, this.y, this.w); }
  get pnzo(): V4f { return new V4f(1, -1, this.z, 0); }
  get pnzp(): V4f { return new V4f(1, -1, this.z, 1); }
  get pnzn(): V4f { return new V4f(1, -1, this.z, -1); }
  get pnzx(): V4f { return new V4f(1, -1, this.z, this.x); }
  get pnzy(): V4f { return new V4f(1, -1, this.z, this.y); }
  get pnzz(): V4f { return new V4f(1, -1, this.z, this.z); }
  get pnzw(): V4f { return new V4f(1, -1, this.z, this.w); }
  get pnwo(): V4f { return new V4f(1, -1, this.w, 0); }
  get pnwp(): V4f { return new V4f(1, -1, this.w, 1); }
  get pnwn(): V4f { return new V4f(1, -1, this.w, -1); }
  get pnwx(): V4f { return new V4f(1, -1, this.w, this.x); }
  get pnwy(): V4f { return new V4f(1, -1, this.w, this.y); }
  get pnwz(): V4f { return new V4f(1, -1, this.w, this.z); }
  get pnww(): V4f { return new V4f(1, -1, this.w, this.w); }
  get pxon(): V4f { return new V4f(1, this.x, 0, -1); }
  get pxpn(): V4f { return new V4f(1, this.x, 1, -1); }
  get pxno(): V4f { return new V4f(1, this.x, -1, 0); }
  get pxnp(): V4f { return new V4f(1, this.x, -1, 1); }
  get pxnn(): V4f { return new V4f(1, this.x, -1, -1); }
  get pxnx(): V4f { return new V4f(1, this.x, -1, this.x); }
  get pxny(): V4f { return new V4f(1, this.x, -1, this.y); }
  get pxnz(): V4f { return new V4f(1, this.x, -1, this.z); }
  get pxnw(): V4f { return new V4f(1, this.x, -1, this.w); }
  get pxxn(): V4f { return new V4f(1, this.x, this.x, -1); }
  get pxyn(): V4f { return new V4f(1, this.x, this.y, -1); }
  get pxzn(): V4f { return new V4f(1, this.x, this.z, -1); }
  get pxwn(): V4f { return new V4f(1, this.x, this.w, -1); }
  get pyon(): V4f { return new V4f(1, this.y, 0, -1); }
  get pypn(): V4f { return new V4f(1, this.y, 1, -1); }
  get pyno(): V4f { return new V4f(1, this.y, -1, 0); }
  get pynp(): V4f { return new V4f(1, this.y, -1, 1); }
  get pynn(): V4f { return new V4f(1, this.y, -1, -1); }
  get pynx(): V4f { return new V4f(1, this.y, -1, this.x); }
  get pyny(): V4f { return new V4f(1, this.y, -1, this.y); }
  get pynz(): V4f { return new V4f(1, this.y, -1, this.z); }
  get pynw(): V4f { return new V4f(1, this.y, -1, this.w); }
  get pyxn(): V4f { return new V4f(1, this.y, this.x, -1); }
  get pyyn(): V4f { return new V4f(1, this.y, this.y, -1); }
  get pyzn(): V4f { return new V4f(1, this.y, this.z, -1); }
  get pywn(): V4f { return new V4f(1, this.y, this.w, -1); }
  get pzon(): V4f { return new V4f(1, this.z, 0, -1); }
  get pzpn(): V4f { return new V4f(1, this.z, 1, -1); }
  get pzno(): V4f { return new V4f(1, this.z, -1, 0); }
  get pznp(): V4f { return new V4f(1, this.z, -1, 1); }
  get pznn(): V4f { return new V4f(1, this.z, -1, -1); }
  get pznx(): V4f { return new V4f(1, this.z, -1, this.x); }
  get pzny(): V4f { return new V4f(1, this.z, -1, this.y); }
  get pznz(): V4f { return new V4f(1, this.z, -1, this.z); }
  get pznw(): V4f { return new V4f(1, this.z, -1, this.w); }
  get pzxn(): V4f { return new V4f(1, this.z, this.x, -1); }
  get pzyn(): V4f { return new V4f(1, this.z, this.y, -1); }
  get pzzn(): V4f { return new V4f(1, this.z, this.z, -1); }
  get pzwn(): V4f { return new V4f(1, this.z, this.w, -1); }
  get pwon(): V4f { return new V4f(1, this.w, 0, -1); }
  get pwpn(): V4f { return new V4f(1, this.w, 1, -1); }
  get pwno(): V4f { return new V4f(1, this.w, -1, 0); }
  get pwnp(): V4f { return new V4f(1, this.w, -1, 1); }
  get pwnn(): V4f { return new V4f(1, this.w, -1, -1); }
  get pwnx(): V4f { return new V4f(1, this.w, -1, this.x); }
  get pwny(): V4f { return new V4f(1, this.w, -1, this.y); }
  get pwnz(): V4f { return new V4f(1, this.w, -1, this.z); }
  get pwnw(): V4f { return new V4f(1, this.w, -1, this.w); }
  get pwxn(): V4f { return new V4f(1, this.w, this.x, -1); }
  get pwyn(): V4f { return new V4f(1, this.w, this.y, -1); }
  get pwzn(): V4f { return new V4f(1, this.w, this.z, -1); }
  get pwwn(): V4f { return new V4f(1, this.w, this.w, -1); }
  static get noop(): V4f { return new V4f(-1, 0, 0, 1); }
  static get nopo(): V4f { return new V4f(-1, 0, 1, 0); }
  static get nopp(): V4f { return new V4f(-1, 0, 1, 1); }
  static get nopn(): V4f { return new V4f(-1, 0, 1, -1); }
  get nopx(): V4f { return new V4f(-1, 0, 1, this.x); }
  get nopy(): V4f { return new V4f(-1, 0, 1, this.y); }
  get nopz(): V4f { return new V4f(-1, 0, 1, this.z); }
  get nopw(): V4f { return new V4f(-1, 0, 1, this.w); }
  static get nonp(): V4f { return new V4f(-1, 0, -1, 1); }
  get noxp(): V4f { return new V4f(-1, 0, this.x, 1); }
  get noyp(): V4f { return new V4f(-1, 0, this.y, 1); }
  get nozp(): V4f { return new V4f(-1, 0, this.z, 1); }
  get nowp(): V4f { return new V4f(-1, 0, this.w, 1); }
  static get npoo(): V4f { return new V4f(-1, 1, 0, 0); }
  static get npop(): V4f { return new V4f(-1, 1, 0, 1); }
  static get npon(): V4f { return new V4f(-1, 1, 0, -1); }
  get npox(): V4f { return new V4f(-1, 1, 0, this.x); }
  get npoy(): V4f { return new V4f(-1, 1, 0, this.y); }
  get npoz(): V4f { return new V4f(-1, 1, 0, this.z); }
  get npow(): V4f { return new V4f(-1, 1, 0, this.w); }
  static get nppo(): V4f { return new V4f(-1, 1, 1, 0); }
  static get nppp(): V4f { return new V4f(-1, 1, 1, 1); }
  static get nppn(): V4f { return new V4f(-1, 1, 1, -1); }
  get nppx(): V4f { return new V4f(-1, 1, 1, this.x); }
  get nppy(): V4f { return new V4f(-1, 1, 1, this.y); }
  get nppz(): V4f { return new V4f(-1, 1, 1, this.z); }
  get nppw(): V4f { return new V4f(-1, 1, 1, this.w); }
  static get npno(): V4f { return new V4f(-1, 1, -1, 0); }
  static get npnp(): V4f { return new V4f(-1, 1, -1, 1); }
  static get npnn(): V4f { return new V4f(-1, 1, -1, -1); }
  get npnx(): V4f { return new V4f(-1, 1, -1, this.x); }
  get npny(): V4f { return new V4f(-1, 1, -1, this.y); }
  get npnz(): V4f { return new V4f(-1, 1, -1, this.z); }
  get npnw(): V4f { return new V4f(-1, 1, -1, this.w); }
  get npxo(): V4f { return new V4f(-1, 1, this.x, 0); }
  get npxp(): V4f { return new V4f(-1, 1, this.x, 1); }
  get npxn(): V4f { return new V4f(-1, 1, this.x, -1); }
  get npxx(): V4f { return new V4f(-1, 1, this.x, this.x); }
  get npxy(): V4f { return new V4f(-1, 1, this.x, this.y); }
  get npxz(): V4f { return new V4f(-1, 1, this.x, this.z); }
  get npxw(): V4f { return new V4f(-1, 1, this.x, this.w); }
  get npyo(): V4f { return new V4f(-1, 1, this.y, 0); }
  get npyp(): V4f { return new V4f(-1, 1, this.y, 1); }
  get npyn(): V4f { return new V4f(-1, 1, this.y, -1); }
  get npyx(): V4f { return new V4f(-1, 1, this.y, this.x); }
  get npyy(): V4f { return new V4f(-1, 1, this.y, this.y); }
  get npyz(): V4f { return new V4f(-1, 1, this.y, this.z); }
  get npyw(): V4f { return new V4f(-1, 1, this.y, this.w); }
  get npzo(): V4f { return new V4f(-1, 1, this.z, 0); }
  get npzp(): V4f { return new V4f(-1, 1, this.z, 1); }
  get npzn(): V4f { return new V4f(-1, 1, this.z, -1); }
  get npzx(): V4f { return new V4f(-1, 1, this.z, this.x); }
  get npzy(): V4f { return new V4f(-1, 1, this.z, this.y); }
  get npzz(): V4f { return new V4f(-1, 1, this.z, this.z); }
  get npzw(): V4f { return new V4f(-1, 1, this.z, this.w); }
  get npwo(): V4f { return new V4f(-1, 1, this.w, 0); }
  get npwp(): V4f { return new V4f(-1, 1, this.w, 1); }
  get npwn(): V4f { return new V4f(-1, 1, this.w, -1); }
  get npwx(): V4f { return new V4f(-1, 1, this.w, this.x); }
  get npwy(): V4f { return new V4f(-1, 1, this.w, this.y); }
  get npwz(): V4f { return new V4f(-1, 1, this.w, this.z); }
  get npww(): V4f { return new V4f(-1, 1, this.w, this.w); }
  static get nnop(): V4f { return new V4f(-1, -1, 0, 1); }
  static get nnpo(): V4f { return new V4f(-1, -1, 1, 0); }
  static get nnpp(): V4f { return new V4f(-1, -1, 1, 1); }
  static get nnpn(): V4f { return new V4f(-1, -1, 1, -1); }
  get nnpx(): V4f { return new V4f(-1, -1, 1, this.x); }
  get nnpy(): V4f { return new V4f(-1, -1, 1, this.y); }
  get nnpz(): V4f { return new V4f(-1, -1, 1, this.z); }
  get nnpw(): V4f { return new V4f(-1, -1, 1, this.w); }
  static get nnnp(): V4f { return new V4f(-1, -1, -1, 1); }
  get nnxp(): V4f { return new V4f(-1, -1, this.x, 1); }
  get nnyp(): V4f { return new V4f(-1, -1, this.y, 1); }
  get nnzp(): V4f { return new V4f(-1, -1, this.z, 1); }
  get nnwp(): V4f { return new V4f(-1, -1, this.w, 1); }
  get nxop(): V4f { return new V4f(-1, this.x, 0, 1); }
  get nxpo(): V4f { return new V4f(-1, this.x, 1, 0); }
  get nxpp(): V4f { return new V4f(-1, this.x, 1, 1); }
  get nxpn(): V4f { return new V4f(-1, this.x, 1, -1); }
  get nxpx(): V4f { return new V4f(-1, this.x, 1, this.x); }
  get nxpy(): V4f { return new V4f(-1, this.x, 1, this.y); }
  get nxpz(): V4f { return new V4f(-1, this.x, 1, this.z); }
  get nxpw(): V4f { return new V4f(-1, this.x, 1, this.w); }
  get nxnp(): V4f { return new V4f(-1, this.x, -1, 1); }
  get nxxp(): V4f { return new V4f(-1, this.x, this.x, 1); }
  get nxyp(): V4f { return new V4f(-1, this.x, this.y, 1); }
  get nxzp(): V4f { return new V4f(-1, this.x, this.z, 1); }
  get nxwp(): V4f { return new V4f(-1, this.x, this.w, 1); }
  get nyop(): V4f { return new V4f(-1, this.y, 0, 1); }
  get nypo(): V4f { return new V4f(-1, this.y, 1, 0); }
  get nypp(): V4f { return new V4f(-1, this.y, 1, 1); }
  get nypn(): V4f { return new V4f(-1, this.y, 1, -1); }
  get nypx(): V4f { return new V4f(-1, this.y, 1, this.x); }
  get nypy(): V4f { return new V4f(-1, this.y, 1, this.y); }
  get nypz(): V4f { return new V4f(-1, this.y, 1, this.z); }
  get nypw(): V4f { return new V4f(-1, this.y, 1, this.w); }
  get nynp(): V4f { return new V4f(-1, this.y, -1, 1); }
  get nyxp(): V4f { return new V4f(-1, this.y, this.x, 1); }
  get nyyp(): V4f { return new V4f(-1, this.y, this.y, 1); }
  get nyzp(): V4f { return new V4f(-1, this.y, this.z, 1); }
  get nywp(): V4f { return new V4f(-1, this.y, this.w, 1); }
  get nzop(): V4f { return new V4f(-1, this.z, 0, 1); }
  get nzpo(): V4f { return new V4f(-1, this.z, 1, 0); }
  get nzpp(): V4f { return new V4f(-1, this.z, 1, 1); }
  get nzpn(): V4f { return new V4f(-1, this.z, 1, -1); }
  get nzpx(): V4f { return new V4f(-1, this.z, 1, this.x); }
  get nzpy(): V4f { return new V4f(-1, this.z, 1, this.y); }
  get nzpz(): V4f { return new V4f(-1, this.z, 1, this.z); }
  get nzpw(): V4f { return new V4f(-1, this.z, 1, this.w); }
  get nznp(): V4f { return new V4f(-1, this.z, -1, 1); }
  get nzxp(): V4f { return new V4f(-1, this.z, this.x, 1); }
  get nzyp(): V4f { return new V4f(-1, this.z, this.y, 1); }
  get nzzp(): V4f { return new V4f(-1, this.z, this.z, 1); }
  get nzwp(): V4f { return new V4f(-1, this.z, this.w, 1); }
  get nwop(): V4f { return new V4f(-1, this.w, 0, 1); }
  get nwpo(): V4f { return new V4f(-1, this.w, 1, 0); }
  get nwpp(): V4f { return new V4f(-1, this.w, 1, 1); }
  get nwpn(): V4f { return new V4f(-1, this.w, 1, -1); }
  get nwpx(): V4f { return new V4f(-1, this.w, 1, this.x); }
  get nwpy(): V4f { return new V4f(-1, this.w, 1, this.y); }
  get nwpz(): V4f { return new V4f(-1, this.w, 1, this.z); }
  get nwpw(): V4f { return new V4f(-1, this.w, 1, this.w); }
  get nwnp(): V4f { return new V4f(-1, this.w, -1, 1); }
  get nwxp(): V4f { return new V4f(-1, this.w, this.x, 1); }
  get nwyp(): V4f { return new V4f(-1, this.w, this.y, 1); }
  get nwzp(): V4f { return new V4f(-1, this.w, this.z, 1); }
  get nwwp(): V4f { return new V4f(-1, this.w, this.w, 1); }
  get xopn(): V4f { return new V4f(this.x, 0, 1, -1); }
  get xonp(): V4f { return new V4f(this.x, 0, -1, 1); }
  get xpon(): V4f { return new V4f(this.x, 1, 0, -1); }
  get xppn(): V4f { return new V4f(this.x, 1, 1, -1); }
  get xpno(): V4f { return new V4f(this.x, 1, -1, 0); }
  get xpnp(): V4f { return new V4f(this.x, 1, -1, 1); }
  get xpnn(): V4f { return new V4f(this.x, 1, -1, -1); }
  get xpnx(): V4f { return new V4f(this.x, 1, -1, this.x); }
  get xpny(): V4f { return new V4f(this.x, 1, -1, this.y); }
  get xpnz(): V4f { return new V4f(this.x, 1, -1, this.z); }
  get xpnw(): V4f { return new V4f(this.x, 1, -1, this.w); }
  get xpxn(): V4f { return new V4f(this.x, 1, this.x, -1); }
  get xpyn(): V4f { return new V4f(this.x, 1, this.y, -1); }
  get xpzn(): V4f { return new V4f(this.x, 1, this.z, -1); }
  get xpwn(): V4f { return new V4f(this.x, 1, this.w, -1); }
  get xnop(): V4f { return new V4f(this.x, -1, 0, 1); }
  get xnpo(): V4f { return new V4f(this.x, -1, 1, 0); }
  get xnpp(): V4f { return new V4f(this.x, -1, 1, 1); }
  get xnpn(): V4f { return new V4f(this.x, -1, 1, -1); }
  get xnpx(): V4f { return new V4f(this.x, -1, 1, this.x); }
  get xnpy(): V4f { return new V4f(this.x, -1, 1, this.y); }
  get xnpz(): V4f { return new V4f(this.x, -1, 1, this.z); }
  get xnpw(): V4f { return new V4f(this.x, -1, 1, this.w); }
  get xnnp(): V4f { return new V4f(this.x, -1, -1, 1); }
  get xnxp(): V4f { return new V4f(this.x, -1, this.x, 1); }
  get xnyp(): V4f { return new V4f(this.x, -1, this.y, 1); }
  get xnzp(): V4f { return new V4f(this.x, -1, this.z, 1); }
  get xnwp(): V4f { return new V4f(this.x, -1, this.w, 1); }
  get xxpn(): V4f { return new V4f(this.x, this.x, 1, -1); }
  get xxnp(): V4f { return new V4f(this.x, this.x, -1, 1); }
  get xypn(): V4f { return new V4f(this.x, this.y, 1, -1); }
  get xynp(): V4f { return new V4f(this.x, this.y, -1, 1); }
  get xzpn(): V4f { return new V4f(this.x, this.z, 1, -1); }
  get xznp(): V4f { return new V4f(this.x, this.z, -1, 1); }
  get xwpn(): V4f { return new V4f(this.x, this.w, 1, -1); }
  get xwnp(): V4f { return new V4f(this.x, this.w, -1, 1); }
  get yopn(): V4f { return new V4f(this.y, 0, 1, -1); }
  get yonp(): V4f { return new V4f(this.y, 0, -1, 1); }
  get ypon(): V4f { return new V4f(this.y, 1, 0, -1); }
  get yppn(): V4f { return new V4f(this.y, 1, 1, -1); }
  get ypno(): V4f { return new V4f(this.y, 1, -1, 0); }
  get ypnp(): V4f { return new V4f(this.y, 1, -1, 1); }
  get ypnn(): V4f { return new V4f(this.y, 1, -1, -1); }
  get ypnx(): V4f { return new V4f(this.y, 1, -1, this.x); }
  get ypny(): V4f { return new V4f(this.y, 1, -1, this.y); }
  get ypnz(): V4f { return new V4f(this.y, 1, -1, this.z); }
  get ypnw(): V4f { return new V4f(this.y, 1, -1, this.w); }
  get ypxn(): V4f { return new V4f(this.y, 1, this.x, -1); }
  get ypyn(): V4f { return new V4f(this.y, 1, this.y, -1); }
  get ypzn(): V4f { return new V4f(this.y, 1, this.z, -1); }
  get ypwn(): V4f { return new V4f(this.y, 1, this.w, -1); }
  get ynop(): V4f { return new V4f(this.y, -1, 0, 1); }
  get ynpo(): V4f { return new V4f(this.y, -1, 1, 0); }
  get ynpp(): V4f { return new V4f(this.y, -1, 1, 1); }
  get ynpn(): V4f { return new V4f(this.y, -1, 1, -1); }
  get ynpx(): V4f { return new V4f(this.y, -1, 1, this.x); }
  get ynpy(): V4f { return new V4f(this.y, -1, 1, this.y); }
  get ynpz(): V4f { return new V4f(this.y, -1, 1, this.z); }
  get ynpw(): V4f { return new V4f(this.y, -1, 1, this.w); }
  get ynnp(): V4f { return new V4f(this.y, -1, -1, 1); }
  get ynxp(): V4f { return new V4f(this.y, -1, this.x, 1); }
  get ynyp(): V4f { return new V4f(this.y, -1, this.y, 1); }
  get ynzp(): V4f { return new V4f(this.y, -1, this.z, 1); }
  get ynwp(): V4f { return new V4f(this.y, -1, this.w, 1); }
  get yxpn(): V4f { return new V4f(this.y, this.x, 1, -1); }
  get yxnp(): V4f { return new V4f(this.y, this.x, -1, 1); }
  get yypn(): V4f { return new V4f(this.y, this.y, 1, -1); }
  get yynp(): V4f { return new V4f(this.y, this.y, -1, 1); }
  get yzpn(): V4f { return new V4f(this.y, this.z, 1, -1); }
  get yznp(): V4f { return new V4f(this.y, this.z, -1, 1); }
  get ywpn(): V4f { return new V4f(this.y, this.w, 1, -1); }
  get ywnp(): V4f { return new V4f(this.y, this.w, -1, 1); }
  get zopn(): V4f { return new V4f(this.z, 0, 1, -1); }
  get zonp(): V4f { return new V4f(this.z, 0, -1, 1); }
  get zpon(): V4f { return new V4f(this.z, 1, 0, -1); }
  get zppn(): V4f { return new V4f(this.z, 1, 1, -1); }
  get zpno(): V4f { return new V4f(this.z, 1, -1, 0); }
  get zpnp(): V4f { return new V4f(this.z, 1, -1, 1); }
  get zpnn(): V4f { return new V4f(this.z, 1, -1, -1); }
  get zpnx(): V4f { return new V4f(this.z, 1, -1, this.x); }
  get zpny(): V4f { return new V4f(this.z, 1, -1, this.y); }
  get zpnz(): V4f { return new V4f(this.z, 1, -1, this.z); }
  get zpnw(): V4f { return new V4f(this.z, 1, -1, this.w); }
  get zpxn(): V4f { return new V4f(this.z, 1, this.x, -1); }
  get zpyn(): V4f { return new V4f(this.z, 1, this.y, -1); }
  get zpzn(): V4f { return new V4f(this.z, 1, this.z, -1); }
  get zpwn(): V4f { return new V4f(this.z, 1, this.w, -1); }
  get znop(): V4f { return new V4f(this.z, -1, 0, 1); }
  get znpo(): V4f { return new V4f(this.z, -1, 1, 0); }
  get znpp(): V4f { return new V4f(this.z, -1, 1, 1); }
  get znpn(): V4f { return new V4f(this.z, -1, 1, -1); }
  get znpx(): V4f { return new V4f(this.z, -1, 1, this.x); }
  get znpy(): V4f { return new V4f(this.z, -1, 1, this.y); }
  get znpz(): V4f { return new V4f(this.z, -1, 1, this.z); }
  get znpw(): V4f { return new V4f(this.z, -1, 1, this.w); }
  get znnp(): V4f { return new V4f(this.z, -1, -1, 1); }
  get znxp(): V4f { return new V4f(this.z, -1, this.x, 1); }
  get znyp(): V4f { return new V4f(this.z, -1, this.y, 1); }
  get znzp(): V4f { return new V4f(this.z, -1, this.z, 1); }
  get znwp(): V4f { return new V4f(this.z, -1, this.w, 1); }
  get zxpn(): V4f { return new V4f(this.z, this.x, 1, -1); }
  get zxnp(): V4f { return new V4f(this.z, this.x, -1, 1); }
  get zypn(): V4f { return new V4f(this.z, this.y, 1, -1); }
  get zynp(): V4f { return new V4f(this.z, this.y, -1, 1); }
  get zzpn(): V4f { return new V4f(this.z, this.z, 1, -1); }
  get zznp(): V4f { return new V4f(this.z, this.z, -1, 1); }
  get zwpn(): V4f { return new V4f(this.z, this.w, 1, -1); }
  get zwnp(): V4f { return new V4f(this.z, this.w, -1, 1); }
  get wopn(): V4f { return new V4f(this.w, 0, 1, -1); }
  get wonp(): V4f { return new V4f(this.w, 0, -1, 1); }
  get wpon(): V4f { return new V4f(this.w, 1, 0, -1); }
  get wppn(): V4f { return new V4f(this.w, 1, 1, -1); }
  get wpno(): V4f { return new V4f(this.w, 1, -1, 0); }
  get wpnp(): V4f { return new V4f(this.w, 1, -1, 1); }
  get wpnn(): V4f { return new V4f(this.w, 1, -1, -1); }
  get wpnx(): V4f { return new V4f(this.w, 1, -1, this.x); }
  get wpny(): V4f { return new V4f(this.w, 1, -1, this.y); }
  get wpnz(): V4f { return new V4f(this.w, 1, -1, this.z); }
  get wpnw(): V4f { return new V4f(this.w, 1, -1, this.w); }
  get wpxn(): V4f { return new V4f(this.w, 1, this.x, -1); }
  get wpyn(): V4f { return new V4f(this.w, 1, this.y, -1); }
  get wpzn(): V4f { return new V4f(this.w, 1, this.z, -1); }
  get wpwn(): V4f { return new V4f(this.w, 1, this.w, -1); }
  get wnop(): V4f { return new V4f(this.w, -1, 0, 1); }
  get wnpo(): V4f { return new V4f(this.w, -1, 1, 0); }
  get wnpp(): V4f { return new V4f(this.w, -1, 1, 1); }
  get wnpn(): V4f { return new V4f(this.w, -1, 1, -1); }
  get wnpx(): V4f { return new V4f(this.w, -1, 1, this.x); }
  get wnpy(): V4f { return new V4f(this.w, -1, 1, this.y); }
  get wnpz(): V4f { return new V4f(this.w, -1, 1, this.z); }
  get wnpw(): V4f { return new V4f(this.w, -1, 1, this.w); }
  get wnnp(): V4f { return new V4f(this.w, -1, -1, 1); }
  get wnxp(): V4f { return new V4f(this.w, -1, this.x, 1); }
  get wnyp(): V4f { return new V4f(this.w, -1, this.y, 1); }
  get wnzp(): V4f { return new V4f(this.w, -1, this.z, 1); }
  get wnwp(): V4f { return new V4f(this.w, -1, this.w, 1); }
  get wxpn(): V4f { return new V4f(this.w, this.x, 1, -1); }
  get wxnp(): V4f { return new V4f(this.w, this.x, -1, 1); }
  get wypn(): V4f { return new V4f(this.w, this.y, 1, -1); }
  get wynp(): V4f { return new V4f(this.w, this.y, -1, 1); }
  get wzpn(): V4f { return new V4f(this.w, this.z, 1, -1); }
  get wznp(): V4f { return new V4f(this.w, this.z, -1, 1); }
  get wwpn(): V4f { return new V4f(this.w, this.w, 1, -1); }
  get wwnp(): V4f { return new V4f(this.w, this.w, -1, 1); }
  get size4f(): V4f { return this; }
  get dim(): number { return 4; }
  static get dimension(): number { return 4; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), Math.trunc(this.w)); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, this.w); }
  toV3iInhomo(): V3i { return new V3i(Math.trunc(this.x / this.w), Math.trunc(this.y / this.w), Math.trunc(this.z / this.w)); }
  toV3fInhomo(): V3f { return new V3f(Math.fround(this.x / this.w), Math.fround(this.y / this.w), Math.fround(this.z / this.w)); }
  toV3dInhomo(): V3d { return new V3d(this.x / this.w, this.y / this.w, this.z / this.w); }
  static fromV4i(v: V4i): V4f { return new V4f(v); }
  static fromV4ui(v: V4ui): V4f { return new V4f(v); }
  static fromV4d(v: V4d): V4f { return new V4f(v); }
  static abs(v: V4f): V4f { return new V4f(Math.fround(Math.abs(v.x)), Math.fround(Math.abs(v.y)), Math.fround(Math.abs(v.z)), Math.fround(Math.abs(v.w))); }
  static floor(v: V4f): V4f { return new V4f(Math.fround(Math.floor(v.x)), Math.fround(Math.floor(v.y)), Math.fround(Math.floor(v.z)), Math.fround(Math.floor(v.w))); }
  static ceiling(v: V4f): V4f { return new V4f(Math.fround(Math.ceil(v.x)), Math.fround(Math.ceil(v.y)), Math.fround(Math.ceil(v.z)), Math.fround(Math.ceil(v.w))); }
  static round(...a: unknown[]): V4f { return new V4f(Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static truncate(v: V4f): V4f { return new V4f(Math.fround(Math.trunc(v.x)), Math.fround(Math.trunc(v.y)), Math.fround(Math.trunc(v.z)), Math.fround(Math.trunc(v.w))); }
  static acos(v: V4f): V4f { return new V4f(Math.fround(Math.acos(v.x)), Math.fround(Math.acos(v.y)), Math.fround(Math.acos(v.z)), Math.fround(Math.acos(v.w))); }
  static acoshb(...a: unknown[]): V4f { return new V4f(Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static cos(v: V4f): V4f { return new V4f(Math.fround(Math.cos(v.x)), Math.fround(Math.cos(v.y)), Math.fround(Math.cos(v.z)), Math.fround(Math.cos(v.w))); }
  static cosh(v: V4f): V4f { return new V4f(Math.fround(Math.cosh(v.x)), Math.fround(Math.cosh(v.y)), Math.fround(Math.cosh(v.z)), Math.fround(Math.cosh(v.w))); }
  static asin(v: V4f): V4f { return new V4f(Math.fround(Math.asin(v.x)), Math.fround(Math.asin(v.y)), Math.fround(Math.asin(v.z)), Math.fround(Math.asin(v.w))); }
  static asinhb(...a: unknown[]): V4f { return new V4f(Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static sin(v: V4f): V4f { return new V4f(Math.fround(Math.sin(v.x)), Math.fround(Math.sin(v.y)), Math.fround(Math.sin(v.z)), Math.fround(Math.sin(v.w))); }
  static sinh(v: V4f): V4f { return new V4f(Math.fround(Math.sinh(v.x)), Math.fround(Math.sinh(v.y)), Math.fround(Math.sinh(v.z)), Math.fround(Math.sinh(v.w))); }
  static atan(v: V4f): V4f { return new V4f(Math.fround(Math.atan(v.x)), Math.fround(Math.atan(v.y)), Math.fround(Math.atan(v.z)), Math.fround(Math.atan(v.w))); }
  static atanhb(...a: unknown[]): V4f { return new V4f(Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static atan2(...a: unknown[]): V4f { return new V4f(Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static tan(v: V4f): V4f { return new V4f(Math.fround(Math.tan(v.x)), Math.fround(Math.tan(v.y)), Math.fround(Math.tan(v.z)), Math.fround(Math.tan(v.w))); }
  static tanh(v: V4f): V4f { return new V4f(Math.fround(Math.tanh(v.x)), Math.fround(Math.tanh(v.y)), Math.fround(Math.tanh(v.z)), Math.fround(Math.tanh(v.w))); }
  static sqrt(v: V4f): V4f { return new V4f(Math.fround(Math.sqrt(v.x)), Math.fround(Math.sqrt(v.y)), Math.fround(Math.sqrt(v.z)), Math.fround(Math.sqrt(v.w))); }
  static cubeRoot(...a: unknown[]): V4f { return new V4f(Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static exp(v: V4f): V4f { return new V4f(Math.fround(Math.exp(v.x)), Math.fround(Math.exp(v.y)), Math.fround(Math.exp(v.z)), Math.fround(Math.exp(v.w))); }
  static log(v: V4f): V4f { return new V4f(Math.fround(Math.log(v.x)), Math.fround(Math.log(v.y)), Math.fround(Math.log(v.z)), Math.fround(Math.log(v.w))); }
  static logBinary(...a: unknown[]): V4f { return new V4f(Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static log10(v: V4f): V4f { return new V4f(Math.fround(Math.log10(v.x)), Math.fround(Math.log10(v.y)), Math.fround(Math.log10(v.z)), Math.fround(Math.log10(v.w))); }
  static copySgn(...a: unknown[]): V4f { return new V4f(Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static linearInterp(...a: unknown[]): V4f { return new V4f(Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static min(...a: unknown[]): V4f { return new V4f(Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static max(...a: unknown[]): V4f { return new V4f(Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  static saturate(v: V4f): V4f { return new V4f(Math.fround(Math.min(1, Math.max(0, v.x))), Math.fround(Math.min(1, Math.max(0, v.y))), Math.fround(Math.min(1, Math.max(0, v.z))), Math.fround(Math.min(1, Math.max(0, v.w)))); }
  static divideByInt(...a: unknown[]): V4f { return new V4f(Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))), Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 3))))); }
  set(x: number, y: number, z: number, w: number): void { return (this.x = x, this.y = y, this.z = z, this.w = w, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  ceiling(): V4f { return new V4f(Math.fround(Math.ceil(this.x)), Math.fround(Math.ceil(this.y)), Math.fround(Math.ceil(this.z)), Math.fround(Math.ceil(this.w))); }
  truncate(): V4f { return new V4f(Math.fround(Math.trunc(this.x)), Math.fround(Math.trunc(this.y)), Math.fround(Math.trunc(this.z)), Math.fround(Math.trunc(this.w))); }
  frac(): V4f { return new V4f(Math.fround((this.x - Math.floor(this.x))), Math.fround((this.y - Math.floor(this.y))), Math.fround((this.z - Math.floor(this.z))), Math.fround((this.w - Math.floor(this.w)))); }
  clampWrap(...a: unknown[]): V4f { return new V4f(Math.fround((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.clampWrap as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  saturate(): V4f { return new V4f(Math.fround(Math.min(1, Math.max(0, this.x))), Math.fround(Math.min(1, Math.max(0, this.y))), Math.fround(Math.min(1, Math.max(0, this.z))), Math.fround(Math.min(1, Math.max(0, this.w)))); }
  mapToUnitInterval(...a: unknown[]): V4f { return new V4f(Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  signumi(...a: unknown[]): V4i { return new V4i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.signumi as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.signumi as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  signum(): V4f { return new V4f(Math.fround(Math.sign(this.x)), Math.fround(Math.sign(this.y)), Math.fround(Math.sign(this.z)), Math.fround(Math.sign(this.w))); }
  sqrt(): V4f { return new V4f(Math.fround(Math.sqrt(this.x)), Math.fround(Math.sqrt(this.y)), Math.fround(Math.sqrt(this.z)), Math.fround(Math.sqrt(this.w))); }
  cbrt(): V4f { return new V4f(Math.fround(Math.cbrt(this.x)), Math.fround(Math.cbrt(this.y)), Math.fround(Math.cbrt(this.z)), Math.fround(Math.cbrt(this.w))); }
  square(): V4f { return new V4f(Math.fround((this.x * this.x)), Math.fround((this.y * this.y)), Math.fround((this.z * this.z)), Math.fround((this.w * this.w))); }
  pow(...a: unknown[]): V4f { return new V4f(Math.fround((F.pow as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.pow as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.pow as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.pow as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  power(...a: unknown[]): V4f { return new V4f(Math.fround((F.power as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.power as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.power as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.power as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  exp(): V4f { return new V4f(Math.fround(Math.exp(this.x)), Math.fround(Math.exp(this.y)), Math.fround(Math.exp(this.z)), Math.fround(Math.exp(this.w))); }
  log(base?: number): V4f { return new V4f(Math.fround((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base))), Math.fround((base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base))), Math.fround((base === undefined ? Math.log(this.z) : Math.log(this.z) / Math.log(base))), Math.fround((base === undefined ? Math.log(this.w) : Math.log(this.w) / Math.log(base)))); }
  log2(): V4f { return new V4f(Math.fround(Math.log2(this.x)), Math.fround(Math.log2(this.y)), Math.fround(Math.log2(this.z)), Math.fround(Math.log2(this.w))); }
  log2Int(...a: unknown[]): V4i { return new V4i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2Int as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.log2Int as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  log10(): V4f { return new V4f(Math.fround(Math.log10(this.x)), Math.fround(Math.log10(this.y)), Math.fround(Math.log10(this.z)), Math.fround(Math.log10(this.w))); }
  modP(...a: unknown[]): V4f { return new V4f(Math.fround((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.modP as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.modP as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  powerOfTwo(): V4f { return new V4f(Math.fround(Math.pow(2, this.x)), Math.fround(Math.pow(2, this.y)), Math.fround(Math.pow(2, this.z)), Math.fround(Math.pow(2, this.w))); }
  sin(): V4f { return new V4f(Math.fround(Math.sin(this.x)), Math.fround(Math.sin(this.y)), Math.fround(Math.sin(this.z)), Math.fround(Math.sin(this.w))); }
  cos(): V4f { return new V4f(Math.fround(Math.cos(this.x)), Math.fround(Math.cos(this.y)), Math.fround(Math.cos(this.z)), Math.fround(Math.cos(this.w))); }
  tan(): V4f { return new V4f(Math.fround(Math.tan(this.x)), Math.fround(Math.tan(this.y)), Math.fround(Math.tan(this.z)), Math.fround(Math.tan(this.w))); }
  asin(): V4f { return new V4f(Math.fround(Math.asin(this.x)), Math.fround(Math.asin(this.y)), Math.fround(Math.asin(this.z)), Math.fround(Math.asin(this.w))); }
  asinClamped(): V4f { return new V4f(Math.fround(Math.asin(Math.min(1, Math.max(-1, this.x)))), Math.fround(Math.asin(Math.min(1, Math.max(-1, this.y)))), Math.fround(Math.asin(Math.min(1, Math.max(-1, this.z)))), Math.fround(Math.asin(Math.min(1, Math.max(-1, this.w))))); }
  acos(): V4f { return new V4f(Math.fround(Math.acos(this.x)), Math.fround(Math.acos(this.y)), Math.fround(Math.acos(this.z)), Math.fround(Math.acos(this.w))); }
  acosClamped(): V4f { return new V4f(Math.fround(Math.acos(Math.min(1, Math.max(-1, this.x)))), Math.fround(Math.acos(Math.min(1, Math.max(-1, this.y)))), Math.fround(Math.acos(Math.min(1, Math.max(-1, this.z)))), Math.fround(Math.acos(Math.min(1, Math.max(-1, this.w))))); }
  atan(): V4f { return new V4f(Math.fround(Math.atan(this.x)), Math.fround(Math.atan(this.y)), Math.fround(Math.atan(this.z)), Math.fround(Math.atan(this.w))); }
  sinh(): V4f { return new V4f(Math.fround(Math.sinh(this.x)), Math.fround(Math.sinh(this.y)), Math.fround(Math.sinh(this.z)), Math.fround(Math.sinh(this.w))); }
  cosh(): V4f { return new V4f(Math.fround(Math.cosh(this.x)), Math.fround(Math.cosh(this.y)), Math.fround(Math.cosh(this.z)), Math.fround(Math.cosh(this.w))); }
  tanh(): V4f { return new V4f(Math.fround(Math.tanh(this.x)), Math.fround(Math.tanh(this.y)), Math.fround(Math.tanh(this.z)), Math.fround(Math.tanh(this.w))); }
  asinh(): V4f { return new V4f(Math.fround(Math.asinh(this.x)), Math.fround(Math.asinh(this.y)), Math.fround(Math.asinh(this.z)), Math.fround(Math.asinh(this.w))); }
  acosh(): V4f { return new V4f(Math.fround(Math.acosh(this.x)), Math.fround(Math.acosh(this.y)), Math.fround(Math.acosh(this.z)), Math.fround(Math.acosh(this.w))); }
  atanh(): V4f { return new V4f(Math.fround(Math.atanh(this.x)), Math.fround(Math.atanh(this.y)), Math.fround(Math.atanh(this.z)), Math.fround(Math.atanh(this.w))); }
  step(...a: unknown[]): V4f { return new V4f(Math.fround((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.step as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  linearstep(...a: unknown[]): V4f { return new V4f(Math.fround((F.linearstep as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.linearstep as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.linearstep as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.linearstep as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  smoothstep(...a: unknown[]): V4f { return new V4f(Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  invLerp(...a: unknown[]): V4f { return new V4f(Math.fround((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.invLerp as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.invLerp as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))) && (F.approximateEquals as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))); }
  radiansFromDegrees(): V4f { return new V4f(Math.fround((this.x * (Math.PI / 180))), Math.fround((this.y * (Math.PI / 180))), Math.fround((this.z * (Math.PI / 180))), Math.fround((this.w * (Math.PI / 180)))); }
  radiansFromGons(): V4f { return new V4f(Math.fround((this.x * (Math.PI / 200))), Math.fround((this.y * (Math.PI / 200))), Math.fround((this.z * (Math.PI / 200))), Math.fround((this.w * (Math.PI / 200)))); }
  degreesFromRadians(): V4f { return new V4f(Math.fround((this.x * (180 / Math.PI))), Math.fround((this.y * (180 / Math.PI))), Math.fround((this.z * (180 / Math.PI))), Math.fround((this.w * (180 / Math.PI)))); }
  degreesFromGons(): V4f { return new V4f(Math.fround((this.x * 0.9)), Math.fround((this.y * 0.9)), Math.fround((this.z * 0.9)), Math.fround((this.w * 0.9))); }
  gonsFromRadians(): V4f { return new V4f(Math.fround((this.x * (200 / Math.PI))), Math.fround((this.y * (200 / Math.PI))), Math.fround((this.z * (200 / Math.PI))), Math.fround((this.w * (200 / Math.PI)))); }
  gonsFromDegrees(): V4f { return new V4f(Math.fround((this.x / 0.9)), Math.fround((this.y / 0.9)), Math.fround((this.z / 0.9)), Math.fround((this.w / 0.9))); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p) + Math.pow(Math.abs(this.w), p), 1 / p); }
  distance1(o: V4f): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z) + Math.abs(this.w - o.w); }
  distanceMax(o: V4f): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  distanceMin(o: V4f): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  outer(o: V4f): GenM44f { return GenM44f.fromArray([this.x * o.x, this.x * o.y, this.x * o.z, this.x * o.w, this.y * o.x, this.y * o.y, this.y * o.z, this.y * o.w, this.z * o.x, this.z * o.y, this.z * o.z, this.z * o.w, this.w * o.x, this.w * o.y, this.w * o.z, this.w * o.w]); }
  allSmaller(o: V4f | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)) && (this.z < (typeof o === "number" ? o : o.z)) && (this.w < (typeof o === "number" ? o : o.w)); }
  anySmaller(o: V4f | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)) || (this.z < (typeof o === "number" ? o : o.z)) || (this.w < (typeof o === "number" ? o : o.w)); }
  allGreater(o: V4f | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)) && (this.z > (typeof o === "number" ? o : o.z)) && (this.w > (typeof o === "number" ? o : o.w)); }
  anyGreater(o: V4f | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)) || (this.z > (typeof o === "number" ? o : o.z)) || (this.w > (typeof o === "number" ? o : o.w)); }
  allSmallerOrEqual(o: V4f | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)) && (this.z <= (typeof o === "number" ? o : o.z)) && (this.w <= (typeof o === "number" ? o : o.w)); }
  anySmallerOrEqual(o: V4f | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)) || (this.z <= (typeof o === "number" ? o : o.z)) || (this.w <= (typeof o === "number" ? o : o.w)); }
  allGreaterOrEqual(o: V4f | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)) && (this.z >= (typeof o === "number" ? o : o.z)) && (this.w >= (typeof o === "number" ? o : o.w)); }
  anyGreaterOrEqual(o: V4f | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)) || (this.z >= (typeof o === "number" ? o : o.z)) || (this.w >= (typeof o === "number" ? o : o.w)); }
  allEqual(o: V4f | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)) && (this.z === (typeof o === "number" ? o : o.z)) && (this.w === (typeof o === "number" ? o : o.w)); }
  anyEqual(o: V4f | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)) || (this.z === (typeof o === "number" ? o : o.z)) || (this.w === (typeof o === "number" ? o : o.w)); }
  allDifferent(o: V4f | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)) && (this.z !== (typeof o === "number" ? o : o.z)) && (this.w !== (typeof o === "number" ? o : o.w)); }
  anyDifferent(o: V4f | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)) || (this.z !== (typeof o === "number" ? o : o.z)) || (this.w !== (typeof o === "number" ? o : o.w)); }
  lexicalCompare(o: V4f): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : this.z < o.z ? -1 : this.z > o.z ? 1 : this.w < o.w ? -1 : this.w > o.w ? 1 : 0; }
  static { const p = V4f.prototype as any;
    p.clamp = function (this: V4f, a: unknown, b: unknown) { return new V4f(Math.fround((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x)), Math.fround((this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y)), Math.fround((this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z)), Math.fround((this.w < comp(a, 3) ? comp(a, 3) : this.w > comp(b, 3) ? comp(b, 3) : this.w))); };
    p.min = function (this: V4f, ...a: unknown[]) { const all = a.flat(); return new V4f(Math.fround(Math.min(this.x, ...all.map((v) => comp(v, 0)))), Math.fround(Math.min(this.y, ...all.map((v) => comp(v, 1)))), Math.fround(Math.min(this.z, ...all.map((v) => comp(v, 2)))), Math.fround(Math.min(this.w, ...all.map((v) => comp(v, 3))))); };
    p.max = function (this: V4f, ...a: unknown[]) { const all = a.flat(); return new V4f(Math.fround(Math.max(this.x, ...all.map((v) => comp(v, 0)))), Math.fround(Math.max(this.y, ...all.map((v) => comp(v, 1)))), Math.fround(Math.max(this.z, ...all.map((v) => comp(v, 2)))), Math.fround(Math.max(this.w, ...all.map((v) => comp(v, 3))))); };
    p.round = function (this: V4f, digits: number = 0) { return new V4f(Math.fround(F.roundHalfEven(this.x, digits)), Math.fround(F.roundHalfEven(this.y, digits)), Math.fround(F.roundHalfEven(this.z, digits)), Math.fround(F.roundHalfEven(this.w, digits))); };
    { const own = p.lerp; p.lerp = function (this: V4f, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, a._data[0], b._data[0])) : F.lerpOf(this.x, a._data[0], b._data[0])), (whole ? F.roundHalfEven(F.lerpOf(this.y, a._data[1], b._data[1])) : F.lerpOf(this.y, a._data[1], b._data[1])), (whole ? F.roundHalfEven(F.lerpOf(this.z, a._data[2], b._data[2])) : F.lerpOf(this.z, a._data[2], b._data[2])), (whole ? F.roundHalfEven(F.lerpOf(this.w, a._data[3], b._data[3])) : F.lerpOf(this.w, a._data[3], b._data[3]))); }; }
    { const own = p.distance; p.distance = function (this: V4f, o: V4f, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power) + Math.pow(Math.abs(this.z - o.z), power) + Math.pow(Math.abs(this.w - o.w), power), 1 / power); }; }
  }
  static "+"(a: V4f, b: V4f): V4f;
  static "+"(a: V4f, b: number): V4f;
  static "+"(a: number, b: V4f): V4f;
  static "+"(a: any, b?: any): V4f {
    if (typeof a === "number") return new V4f(Math.fround(a + b.x), Math.fround(a + b.y), Math.fround(a + b.z), Math.fround(a + b.w));
    if (typeof b === "number") return new V4f(Math.fround(a.x + b), Math.fround(a.y + b), Math.fround(a.z + b), Math.fround(a.w + b));
    return a.add(b);
  }
  static "-"(a: V4f, b: V4f): V4f;
  static "-"(a: V4f, b: number): V4f;
  static "-"(a: number, b: V4f): V4f;
  static "-"(a: V4f): V4f;
  static "-"(a: any, b?: any): V4f {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V4f(Math.fround(a - b.x), Math.fround(a - b.y), Math.fround(a - b.z), Math.fround(a - b.w));
    if (typeof b === "number") return new V4f(Math.fround(a.x - b), Math.fround(a.y - b), Math.fround(a.z - b), Math.fround(a.w - b));
    return a.sub(b);
  }
  static "*"(a: V4f, b: V4f): V4f;
  static "*"(a: V4f, b: number): V4f;
  static "*"(a: number, b: V4f): V4f;
  static "*"(a: any, b?: any): V4f {
    if (typeof a === "number") return new V4f(Math.fround(a * b.x), Math.fround(a * b.y), Math.fround(a * b.z), Math.fround(a * b.w));
    return a.mul(b);
  }
  static "/"(a: V4f, b: V4f): V4f;
  static "/"(a: V4f, b: number): V4f;
  static "/"(a: number, b: V4f): V4f;
  static "/"(a: any, b?: any): V4f {
    if (typeof a === "number") return new V4f(Math.fround(a / b.x), Math.fround(a / b.y), Math.fround(a / b.z), Math.fround(a / b.w));
    return a.div(b);
  }
  static "%"(a: V4f, b: V4f): V4f;
  static "%"(a: V4f, b: number): V4f;
  static "%"(a: number, b: V4f): V4f;
  static "%"(a: any, b?: any): V4f {
    if (typeof a === "number") return new V4f(Math.fround(a % b.x), Math.fround(a % b.y), Math.fround(a % b.z), Math.fround(a % b.w));
    return a.mod(b);
  }
  // </generated>
}

/** Convenience constructor alias: `V4fOf(x, y, z, w)`. */
export function V4fOf(x: number, y: number, z: number, w: number): V4f {
  return new V4f(x, y, z, w);
}

// Swizzle accessors — runtime install lives in `./install-swizzles.ts`.
type _V4fSwizzle2 = { readonly [K in Sw4x2]: V2f };
type _V4fSwizzle3 = { readonly [K in Sw4x3]: V3f };
type _V4fSwizzle4 = { readonly [K in Sw4x4]: V4f };
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface V4f extends _V4fSwizzle2, _V4fSwizzle3, _V4fSwizzle4 {}
