// V4d — 4-component float64 vector.
//
// Backed by a `Float64Array` of length 4. Same conventions as V3f
// (see v3f.ts for the long-form rationale).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V4b } from "./v4b.js";
import type { M44d } from "../matrix/m44d.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V2d } from "./v2d.js";
import { V3d } from "./v3d.js";
import { V2i } from "./v2i.js";
import { V2l } from "./v2l.js";
import { V2f } from "./v2f.js";
import { V3i } from "./v3i.js";
import { V3l } from "./v3l.js";
import { V3f } from "./v3f.js";
import { V4i } from "./v4i.js";
import { V4l } from "./v4l.js";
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
  get xx(): V2d { return new V2d(this.x, this.x); }
  get xy(): V2d { return new V2d(this.x, this.y); }
  get xz(): V2d { return new V2d(this.x, this.z); }
  get xw(): V2d { return new V2d(this.x, this.w); }
  get xo(): V2d { return new V2d(this.x, 0); }
  get xi(): V2d { return new V2d(this.x, 1); }
  get yx(): V2d { return new V2d(this.y, this.x); }
  get yy(): V2d { return new V2d(this.y, this.y); }
  get yz(): V2d { return new V2d(this.y, this.z); }
  get yw(): V2d { return new V2d(this.y, this.w); }
  get yo(): V2d { return new V2d(this.y, 0); }
  get yi(): V2d { return new V2d(this.y, 1); }
  get zx(): V2d { return new V2d(this.z, this.x); }
  get zy(): V2d { return new V2d(this.z, this.y); }
  get zz(): V2d { return new V2d(this.z, this.z); }
  get zw(): V2d { return new V2d(this.z, this.w); }
  get zo(): V2d { return new V2d(this.z, 0); }
  get zi(): V2d { return new V2d(this.z, 1); }
  get wx(): V2d { return new V2d(this.w, this.x); }
  get wy(): V2d { return new V2d(this.w, this.y); }
  get wz(): V2d { return new V2d(this.w, this.z); }
  get ww(): V2d { return new V2d(this.w, this.w); }
  get wo(): V2d { return new V2d(this.w, 0); }
  get wi(): V2d { return new V2d(this.w, 1); }
  get ox(): V2d { return new V2d(0, this.x); }
  get oy(): V2d { return new V2d(0, this.y); }
  get oz(): V2d { return new V2d(0, this.z); }
  get ow(): V2d { return new V2d(0, this.w); }
  get ix(): V2d { return new V2d(1, this.x); }
  get iy(): V2d { return new V2d(1, this.y); }
  get iz(): V2d { return new V2d(1, this.z); }
  get iw(): V2d { return new V2d(1, this.w); }
  get xn(): V2d { return new V2d(this.x, -1); }
  get yn(): V2d { return new V2d(this.y, -1); }
  get zn(): V2d { return new V2d(this.z, -1); }
  get wn(): V2d { return new V2d(this.w, -1); }
  get nx(): V2d { return new V2d(-1, this.x); }
  get ny(): V2d { return new V2d(-1, this.y); }
  get nz(): V2d { return new V2d(-1, this.z); }
  get nw(): V2d { return new V2d(-1, this.w); }
  get xxx(): V3d { return new V3d(this.x, this.x, this.x); }
  get xxy(): V3d { return new V3d(this.x, this.x, this.y); }
  get xxz(): V3d { return new V3d(this.x, this.x, this.z); }
  get xxw(): V3d { return new V3d(this.x, this.x, this.w); }
  get xxo(): V3d { return new V3d(this.x, this.x, 0); }
  get xxi(): V3d { return new V3d(this.x, this.x, 1); }
  get xyx(): V3d { return new V3d(this.x, this.y, this.x); }
  get xyy(): V3d { return new V3d(this.x, this.y, this.y); }
  get xyz(): V3d { return new V3d(this.x, this.y, this.z); }
  get xyw(): V3d { return new V3d(this.x, this.y, this.w); }
  get xyo(): V3d { return new V3d(this.x, this.y, 0); }
  get xyi(): V3d { return new V3d(this.x, this.y, 1); }
  get xzx(): V3d { return new V3d(this.x, this.z, this.x); }
  get xzy(): V3d { return new V3d(this.x, this.z, this.y); }
  get xzz(): V3d { return new V3d(this.x, this.z, this.z); }
  get xzw(): V3d { return new V3d(this.x, this.z, this.w); }
  get xzo(): V3d { return new V3d(this.x, this.z, 0); }
  get xzi(): V3d { return new V3d(this.x, this.z, 1); }
  get xwx(): V3d { return new V3d(this.x, this.w, this.x); }
  get xwy(): V3d { return new V3d(this.x, this.w, this.y); }
  get xwz(): V3d { return new V3d(this.x, this.w, this.z); }
  get xww(): V3d { return new V3d(this.x, this.w, this.w); }
  get xwo(): V3d { return new V3d(this.x, this.w, 0); }
  get xwi(): V3d { return new V3d(this.x, this.w, 1); }
  get xox(): V3d { return new V3d(this.x, 0, this.x); }
  get xoy(): V3d { return new V3d(this.x, 0, this.y); }
  get xoz(): V3d { return new V3d(this.x, 0, this.z); }
  get xow(): V3d { return new V3d(this.x, 0, this.w); }
  get xoo(): V3d { return new V3d(this.x, 0, 0); }
  get xoi(): V3d { return new V3d(this.x, 0, 1); }
  get xix(): V3d { return new V3d(this.x, 1, this.x); }
  get xiy(): V3d { return new V3d(this.x, 1, this.y); }
  get xiz(): V3d { return new V3d(this.x, 1, this.z); }
  get xiw(): V3d { return new V3d(this.x, 1, this.w); }
  get xio(): V3d { return new V3d(this.x, 1, 0); }
  get xii(): V3d { return new V3d(this.x, 1, 1); }
  get yxx(): V3d { return new V3d(this.y, this.x, this.x); }
  get yxy(): V3d { return new V3d(this.y, this.x, this.y); }
  get yxz(): V3d { return new V3d(this.y, this.x, this.z); }
  get yxw(): V3d { return new V3d(this.y, this.x, this.w); }
  get yxo(): V3d { return new V3d(this.y, this.x, 0); }
  get yxi(): V3d { return new V3d(this.y, this.x, 1); }
  get yyx(): V3d { return new V3d(this.y, this.y, this.x); }
  get yyy(): V3d { return new V3d(this.y, this.y, this.y); }
  get yyz(): V3d { return new V3d(this.y, this.y, this.z); }
  get yyw(): V3d { return new V3d(this.y, this.y, this.w); }
  get yyo(): V3d { return new V3d(this.y, this.y, 0); }
  get yyi(): V3d { return new V3d(this.y, this.y, 1); }
  get yzx(): V3d { return new V3d(this.y, this.z, this.x); }
  get yzy(): V3d { return new V3d(this.y, this.z, this.y); }
  get yzz(): V3d { return new V3d(this.y, this.z, this.z); }
  get yzw(): V3d { return new V3d(this.y, this.z, this.w); }
  get yzo(): V3d { return new V3d(this.y, this.z, 0); }
  get yzi(): V3d { return new V3d(this.y, this.z, 1); }
  get ywx(): V3d { return new V3d(this.y, this.w, this.x); }
  get ywy(): V3d { return new V3d(this.y, this.w, this.y); }
  get ywz(): V3d { return new V3d(this.y, this.w, this.z); }
  get yww(): V3d { return new V3d(this.y, this.w, this.w); }
  get ywo(): V3d { return new V3d(this.y, this.w, 0); }
  get ywi(): V3d { return new V3d(this.y, this.w, 1); }
  get yox(): V3d { return new V3d(this.y, 0, this.x); }
  get yoy(): V3d { return new V3d(this.y, 0, this.y); }
  get yoz(): V3d { return new V3d(this.y, 0, this.z); }
  get yow(): V3d { return new V3d(this.y, 0, this.w); }
  get yoo(): V3d { return new V3d(this.y, 0, 0); }
  get yoi(): V3d { return new V3d(this.y, 0, 1); }
  get yix(): V3d { return new V3d(this.y, 1, this.x); }
  get yiy(): V3d { return new V3d(this.y, 1, this.y); }
  get yiz(): V3d { return new V3d(this.y, 1, this.z); }
  get yiw(): V3d { return new V3d(this.y, 1, this.w); }
  get yio(): V3d { return new V3d(this.y, 1, 0); }
  get yii(): V3d { return new V3d(this.y, 1, 1); }
  get zxx(): V3d { return new V3d(this.z, this.x, this.x); }
  get zxy(): V3d { return new V3d(this.z, this.x, this.y); }
  get zxz(): V3d { return new V3d(this.z, this.x, this.z); }
  get zxw(): V3d { return new V3d(this.z, this.x, this.w); }
  get zxo(): V3d { return new V3d(this.z, this.x, 0); }
  get zxi(): V3d { return new V3d(this.z, this.x, 1); }
  get zyx(): V3d { return new V3d(this.z, this.y, this.x); }
  get zyy(): V3d { return new V3d(this.z, this.y, this.y); }
  get zyz(): V3d { return new V3d(this.z, this.y, this.z); }
  get zyw(): V3d { return new V3d(this.z, this.y, this.w); }
  get zyo(): V3d { return new V3d(this.z, this.y, 0); }
  get zyi(): V3d { return new V3d(this.z, this.y, 1); }
  get zzx(): V3d { return new V3d(this.z, this.z, this.x); }
  get zzy(): V3d { return new V3d(this.z, this.z, this.y); }
  get zzz(): V3d { return new V3d(this.z, this.z, this.z); }
  get zzw(): V3d { return new V3d(this.z, this.z, this.w); }
  get zzo(): V3d { return new V3d(this.z, this.z, 0); }
  get zzi(): V3d { return new V3d(this.z, this.z, 1); }
  get zwx(): V3d { return new V3d(this.z, this.w, this.x); }
  get zwy(): V3d { return new V3d(this.z, this.w, this.y); }
  get zwz(): V3d { return new V3d(this.z, this.w, this.z); }
  get zww(): V3d { return new V3d(this.z, this.w, this.w); }
  get zwo(): V3d { return new V3d(this.z, this.w, 0); }
  get zwi(): V3d { return new V3d(this.z, this.w, 1); }
  get zox(): V3d { return new V3d(this.z, 0, this.x); }
  get zoy(): V3d { return new V3d(this.z, 0, this.y); }
  get zoz(): V3d { return new V3d(this.z, 0, this.z); }
  get zow(): V3d { return new V3d(this.z, 0, this.w); }
  get zoo(): V3d { return new V3d(this.z, 0, 0); }
  get zoi(): V3d { return new V3d(this.z, 0, 1); }
  get zix(): V3d { return new V3d(this.z, 1, this.x); }
  get ziy(): V3d { return new V3d(this.z, 1, this.y); }
  get ziz(): V3d { return new V3d(this.z, 1, this.z); }
  get ziw(): V3d { return new V3d(this.z, 1, this.w); }
  get zio(): V3d { return new V3d(this.z, 1, 0); }
  get zii(): V3d { return new V3d(this.z, 1, 1); }
  get wxx(): V3d { return new V3d(this.w, this.x, this.x); }
  get wxy(): V3d { return new V3d(this.w, this.x, this.y); }
  get wxz(): V3d { return new V3d(this.w, this.x, this.z); }
  get wxw(): V3d { return new V3d(this.w, this.x, this.w); }
  get wxo(): V3d { return new V3d(this.w, this.x, 0); }
  get wxi(): V3d { return new V3d(this.w, this.x, 1); }
  get wyx(): V3d { return new V3d(this.w, this.y, this.x); }
  get wyy(): V3d { return new V3d(this.w, this.y, this.y); }
  get wyz(): V3d { return new V3d(this.w, this.y, this.z); }
  get wyw(): V3d { return new V3d(this.w, this.y, this.w); }
  get wyo(): V3d { return new V3d(this.w, this.y, 0); }
  get wyi(): V3d { return new V3d(this.w, this.y, 1); }
  get wzx(): V3d { return new V3d(this.w, this.z, this.x); }
  get wzy(): V3d { return new V3d(this.w, this.z, this.y); }
  get wzz(): V3d { return new V3d(this.w, this.z, this.z); }
  get wzw(): V3d { return new V3d(this.w, this.z, this.w); }
  get wzo(): V3d { return new V3d(this.w, this.z, 0); }
  get wzi(): V3d { return new V3d(this.w, this.z, 1); }
  get wwx(): V3d { return new V3d(this.w, this.w, this.x); }
  get wwy(): V3d { return new V3d(this.w, this.w, this.y); }
  get wwz(): V3d { return new V3d(this.w, this.w, this.z); }
  get www(): V3d { return new V3d(this.w, this.w, this.w); }
  get wwo(): V3d { return new V3d(this.w, this.w, 0); }
  get wwi(): V3d { return new V3d(this.w, this.w, 1); }
  get wox(): V3d { return new V3d(this.w, 0, this.x); }
  get woy(): V3d { return new V3d(this.w, 0, this.y); }
  get woz(): V3d { return new V3d(this.w, 0, this.z); }
  get wow(): V3d { return new V3d(this.w, 0, this.w); }
  get woo(): V3d { return new V3d(this.w, 0, 0); }
  get woi(): V3d { return new V3d(this.w, 0, 1); }
  get wix(): V3d { return new V3d(this.w, 1, this.x); }
  get wiy(): V3d { return new V3d(this.w, 1, this.y); }
  get wiz(): V3d { return new V3d(this.w, 1, this.z); }
  get wiw(): V3d { return new V3d(this.w, 1, this.w); }
  get wio(): V3d { return new V3d(this.w, 1, 0); }
  get wii(): V3d { return new V3d(this.w, 1, 1); }
  get oxx(): V3d { return new V3d(0, this.x, this.x); }
  get oxy(): V3d { return new V3d(0, this.x, this.y); }
  get oxz(): V3d { return new V3d(0, this.x, this.z); }
  get oxw(): V3d { return new V3d(0, this.x, this.w); }
  get oxo(): V3d { return new V3d(0, this.x, 0); }
  get oxi(): V3d { return new V3d(0, this.x, 1); }
  get oyx(): V3d { return new V3d(0, this.y, this.x); }
  get oyy(): V3d { return new V3d(0, this.y, this.y); }
  get oyz(): V3d { return new V3d(0, this.y, this.z); }
  get oyw(): V3d { return new V3d(0, this.y, this.w); }
  get oyo(): V3d { return new V3d(0, this.y, 0); }
  get oyi(): V3d { return new V3d(0, this.y, 1); }
  get ozx(): V3d { return new V3d(0, this.z, this.x); }
  get ozy(): V3d { return new V3d(0, this.z, this.y); }
  get ozz(): V3d { return new V3d(0, this.z, this.z); }
  get ozw(): V3d { return new V3d(0, this.z, this.w); }
  get ozo(): V3d { return new V3d(0, this.z, 0); }
  get ozi(): V3d { return new V3d(0, this.z, 1); }
  get owx(): V3d { return new V3d(0, this.w, this.x); }
  get owy(): V3d { return new V3d(0, this.w, this.y); }
  get owz(): V3d { return new V3d(0, this.w, this.z); }
  get oww(): V3d { return new V3d(0, this.w, this.w); }
  get owo(): V3d { return new V3d(0, this.w, 0); }
  get owi(): V3d { return new V3d(0, this.w, 1); }
  get oox(): V3d { return new V3d(0, 0, this.x); }
  get ooy(): V3d { return new V3d(0, 0, this.y); }
  get ooz(): V3d { return new V3d(0, 0, this.z); }
  get oow(): V3d { return new V3d(0, 0, this.w); }
  get oix(): V3d { return new V3d(0, 1, this.x); }
  get oiy(): V3d { return new V3d(0, 1, this.y); }
  get oiz(): V3d { return new V3d(0, 1, this.z); }
  get oiw(): V3d { return new V3d(0, 1, this.w); }
  get ixx(): V3d { return new V3d(1, this.x, this.x); }
  get ixy(): V3d { return new V3d(1, this.x, this.y); }
  get ixz(): V3d { return new V3d(1, this.x, this.z); }
  get ixw(): V3d { return new V3d(1, this.x, this.w); }
  get ixo(): V3d { return new V3d(1, this.x, 0); }
  get ixi(): V3d { return new V3d(1, this.x, 1); }
  get iyx(): V3d { return new V3d(1, this.y, this.x); }
  get iyy(): V3d { return new V3d(1, this.y, this.y); }
  get iyz(): V3d { return new V3d(1, this.y, this.z); }
  get iyw(): V3d { return new V3d(1, this.y, this.w); }
  get iyo(): V3d { return new V3d(1, this.y, 0); }
  get iyi(): V3d { return new V3d(1, this.y, 1); }
  get izx(): V3d { return new V3d(1, this.z, this.x); }
  get izy(): V3d { return new V3d(1, this.z, this.y); }
  get izz(): V3d { return new V3d(1, this.z, this.z); }
  get izw(): V3d { return new V3d(1, this.z, this.w); }
  get izo(): V3d { return new V3d(1, this.z, 0); }
  get izi(): V3d { return new V3d(1, this.z, 1); }
  get iwx(): V3d { return new V3d(1, this.w, this.x); }
  get iwy(): V3d { return new V3d(1, this.w, this.y); }
  get iwz(): V3d { return new V3d(1, this.w, this.z); }
  get iww(): V3d { return new V3d(1, this.w, this.w); }
  get iwo(): V3d { return new V3d(1, this.w, 0); }
  get iwi(): V3d { return new V3d(1, this.w, 1); }
  get iox(): V3d { return new V3d(1, 0, this.x); }
  get ioy(): V3d { return new V3d(1, 0, this.y); }
  get ioz(): V3d { return new V3d(1, 0, this.z); }
  get iow(): V3d { return new V3d(1, 0, this.w); }
  get iix(): V3d { return new V3d(1, 1, this.x); }
  get iiy(): V3d { return new V3d(1, 1, this.y); }
  get iiz(): V3d { return new V3d(1, 1, this.z); }
  get iiw(): V3d { return new V3d(1, 1, this.w); }
  get xxn(): V3d { return new V3d(this.x, this.x, -1); }
  get xyn(): V3d { return new V3d(this.x, this.y, -1); }
  get xzn(): V3d { return new V3d(this.x, this.z, -1); }
  get xwn(): V3d { return new V3d(this.x, this.w, -1); }
  get xnx(): V3d { return new V3d(this.x, -1, this.x); }
  get xny(): V3d { return new V3d(this.x, -1, this.y); }
  get xnz(): V3d { return new V3d(this.x, -1, this.z); }
  get xnw(): V3d { return new V3d(this.x, -1, this.w); }
  get xnn(): V3d { return new V3d(this.x, -1, -1); }
  get xno(): V3d { return new V3d(this.x, -1, 0); }
  get xnp(): V3d { return new V3d(this.x, -1, 1); }
  get xon(): V3d { return new V3d(this.x, 0, -1); }
  get xpn(): V3d { return new V3d(this.x, 1, -1); }
  get yxn(): V3d { return new V3d(this.y, this.x, -1); }
  get yyn(): V3d { return new V3d(this.y, this.y, -1); }
  get yzn(): V3d { return new V3d(this.y, this.z, -1); }
  get ywn(): V3d { return new V3d(this.y, this.w, -1); }
  get ynx(): V3d { return new V3d(this.y, -1, this.x); }
  get yny(): V3d { return new V3d(this.y, -1, this.y); }
  get ynz(): V3d { return new V3d(this.y, -1, this.z); }
  get ynw(): V3d { return new V3d(this.y, -1, this.w); }
  get ynn(): V3d { return new V3d(this.y, -1, -1); }
  get yno(): V3d { return new V3d(this.y, -1, 0); }
  get ynp(): V3d { return new V3d(this.y, -1, 1); }
  get yon(): V3d { return new V3d(this.y, 0, -1); }
  get ypn(): V3d { return new V3d(this.y, 1, -1); }
  get zxn(): V3d { return new V3d(this.z, this.x, -1); }
  get zyn(): V3d { return new V3d(this.z, this.y, -1); }
  get zzn(): V3d { return new V3d(this.z, this.z, -1); }
  get zwn(): V3d { return new V3d(this.z, this.w, -1); }
  get znx(): V3d { return new V3d(this.z, -1, this.x); }
  get zny(): V3d { return new V3d(this.z, -1, this.y); }
  get znz(): V3d { return new V3d(this.z, -1, this.z); }
  get znw(): V3d { return new V3d(this.z, -1, this.w); }
  get znn(): V3d { return new V3d(this.z, -1, -1); }
  get zno(): V3d { return new V3d(this.z, -1, 0); }
  get znp(): V3d { return new V3d(this.z, -1, 1); }
  get zon(): V3d { return new V3d(this.z, 0, -1); }
  get zpn(): V3d { return new V3d(this.z, 1, -1); }
  get wxn(): V3d { return new V3d(this.w, this.x, -1); }
  get wyn(): V3d { return new V3d(this.w, this.y, -1); }
  get wzn(): V3d { return new V3d(this.w, this.z, -1); }
  get wwn(): V3d { return new V3d(this.w, this.w, -1); }
  get wnx(): V3d { return new V3d(this.w, -1, this.x); }
  get wny(): V3d { return new V3d(this.w, -1, this.y); }
  get wnz(): V3d { return new V3d(this.w, -1, this.z); }
  get wnw(): V3d { return new V3d(this.w, -1, this.w); }
  get wnn(): V3d { return new V3d(this.w, -1, -1); }
  get wno(): V3d { return new V3d(this.w, -1, 0); }
  get wnp(): V3d { return new V3d(this.w, -1, 1); }
  get won(): V3d { return new V3d(this.w, 0, -1); }
  get wpn(): V3d { return new V3d(this.w, 1, -1); }
  get nxx(): V3d { return new V3d(-1, this.x, this.x); }
  get nxy(): V3d { return new V3d(-1, this.x, this.y); }
  get nxz(): V3d { return new V3d(-1, this.x, this.z); }
  get nxw(): V3d { return new V3d(-1, this.x, this.w); }
  get nxn(): V3d { return new V3d(-1, this.x, -1); }
  get nxo(): V3d { return new V3d(-1, this.x, 0); }
  get nxp(): V3d { return new V3d(-1, this.x, 1); }
  get nyx(): V3d { return new V3d(-1, this.y, this.x); }
  get nyy(): V3d { return new V3d(-1, this.y, this.y); }
  get nyz(): V3d { return new V3d(-1, this.y, this.z); }
  get nyw(): V3d { return new V3d(-1, this.y, this.w); }
  get nyn(): V3d { return new V3d(-1, this.y, -1); }
  get nyo(): V3d { return new V3d(-1, this.y, 0); }
  get nyp(): V3d { return new V3d(-1, this.y, 1); }
  get nzx(): V3d { return new V3d(-1, this.z, this.x); }
  get nzy(): V3d { return new V3d(-1, this.z, this.y); }
  get nzz(): V3d { return new V3d(-1, this.z, this.z); }
  get nzw(): V3d { return new V3d(-1, this.z, this.w); }
  get nzn(): V3d { return new V3d(-1, this.z, -1); }
  get nzo(): V3d { return new V3d(-1, this.z, 0); }
  get nzp(): V3d { return new V3d(-1, this.z, 1); }
  get nwx(): V3d { return new V3d(-1, this.w, this.x); }
  get nwy(): V3d { return new V3d(-1, this.w, this.y); }
  get nwz(): V3d { return new V3d(-1, this.w, this.z); }
  get nww(): V3d { return new V3d(-1, this.w, this.w); }
  get nwn(): V3d { return new V3d(-1, this.w, -1); }
  get nwo(): V3d { return new V3d(-1, this.w, 0); }
  get nwp(): V3d { return new V3d(-1, this.w, 1); }
  get nnx(): V3d { return new V3d(-1, -1, this.x); }
  get nny(): V3d { return new V3d(-1, -1, this.y); }
  get nnz(): V3d { return new V3d(-1, -1, this.z); }
  get nnw(): V3d { return new V3d(-1, -1, this.w); }
  get nox(): V3d { return new V3d(-1, 0, this.x); }
  get noy(): V3d { return new V3d(-1, 0, this.y); }
  get noz(): V3d { return new V3d(-1, 0, this.z); }
  get now(): V3d { return new V3d(-1, 0, this.w); }
  get npx(): V3d { return new V3d(-1, 1, this.x); }
  get npy(): V3d { return new V3d(-1, 1, this.y); }
  get npz(): V3d { return new V3d(-1, 1, this.z); }
  get npw(): V3d { return new V3d(-1, 1, this.w); }
  get oxn(): V3d { return new V3d(0, this.x, -1); }
  get oyn(): V3d { return new V3d(0, this.y, -1); }
  get ozn(): V3d { return new V3d(0, this.z, -1); }
  get own(): V3d { return new V3d(0, this.w, -1); }
  get onx(): V3d { return new V3d(0, -1, this.x); }
  get ony(): V3d { return new V3d(0, -1, this.y); }
  get onz(): V3d { return new V3d(0, -1, this.z); }
  get onw(): V3d { return new V3d(0, -1, this.w); }
  get pxn(): V3d { return new V3d(1, this.x, -1); }
  get pyn(): V3d { return new V3d(1, this.y, -1); }
  get pzn(): V3d { return new V3d(1, this.z, -1); }
  get pwn(): V3d { return new V3d(1, this.w, -1); }
  get pnx(): V3d { return new V3d(1, -1, this.x); }
  get pny(): V3d { return new V3d(1, -1, this.y); }
  get pnz(): V3d { return new V3d(1, -1, this.z); }
  get pnw(): V3d { return new V3d(1, -1, this.w); }
  get xxxx(): V4d { return new V4d(this.x, this.x, this.x, this.x); }
  get xxxy(): V4d { return new V4d(this.x, this.x, this.x, this.y); }
  get xxxz(): V4d { return new V4d(this.x, this.x, this.x, this.z); }
  get xxxw(): V4d { return new V4d(this.x, this.x, this.x, this.w); }
  get xxxo(): V4d { return new V4d(this.x, this.x, this.x, 0); }
  get xxxi(): V4d { return new V4d(this.x, this.x, this.x, 1); }
  get xxyx(): V4d { return new V4d(this.x, this.x, this.y, this.x); }
  get xxyy(): V4d { return new V4d(this.x, this.x, this.y, this.y); }
  get xxyz(): V4d { return new V4d(this.x, this.x, this.y, this.z); }
  get xxyw(): V4d { return new V4d(this.x, this.x, this.y, this.w); }
  get xxyo(): V4d { return new V4d(this.x, this.x, this.y, 0); }
  get xxyi(): V4d { return new V4d(this.x, this.x, this.y, 1); }
  get xxzx(): V4d { return new V4d(this.x, this.x, this.z, this.x); }
  get xxzy(): V4d { return new V4d(this.x, this.x, this.z, this.y); }
  get xxzz(): V4d { return new V4d(this.x, this.x, this.z, this.z); }
  get xxzw(): V4d { return new V4d(this.x, this.x, this.z, this.w); }
  get xxzo(): V4d { return new V4d(this.x, this.x, this.z, 0); }
  get xxzi(): V4d { return new V4d(this.x, this.x, this.z, 1); }
  get xxwx(): V4d { return new V4d(this.x, this.x, this.w, this.x); }
  get xxwy(): V4d { return new V4d(this.x, this.x, this.w, this.y); }
  get xxwz(): V4d { return new V4d(this.x, this.x, this.w, this.z); }
  get xxww(): V4d { return new V4d(this.x, this.x, this.w, this.w); }
  get xxwo(): V4d { return new V4d(this.x, this.x, this.w, 0); }
  get xxwi(): V4d { return new V4d(this.x, this.x, this.w, 1); }
  get xxox(): V4d { return new V4d(this.x, this.x, 0, this.x); }
  get xxoy(): V4d { return new V4d(this.x, this.x, 0, this.y); }
  get xxoz(): V4d { return new V4d(this.x, this.x, 0, this.z); }
  get xxow(): V4d { return new V4d(this.x, this.x, 0, this.w); }
  get xxoo(): V4d { return new V4d(this.x, this.x, 0, 0); }
  get xxoi(): V4d { return new V4d(this.x, this.x, 0, 1); }
  get xxix(): V4d { return new V4d(this.x, this.x, 1, this.x); }
  get xxiy(): V4d { return new V4d(this.x, this.x, 1, this.y); }
  get xxiz(): V4d { return new V4d(this.x, this.x, 1, this.z); }
  get xxiw(): V4d { return new V4d(this.x, this.x, 1, this.w); }
  get xxio(): V4d { return new V4d(this.x, this.x, 1, 0); }
  get xxii(): V4d { return new V4d(this.x, this.x, 1, 1); }
  get xyxx(): V4d { return new V4d(this.x, this.y, this.x, this.x); }
  get xyxy(): V4d { return new V4d(this.x, this.y, this.x, this.y); }
  get xyxz(): V4d { return new V4d(this.x, this.y, this.x, this.z); }
  get xyxw(): V4d { return new V4d(this.x, this.y, this.x, this.w); }
  get xyxo(): V4d { return new V4d(this.x, this.y, this.x, 0); }
  get xyxi(): V4d { return new V4d(this.x, this.y, this.x, 1); }
  get xyyx(): V4d { return new V4d(this.x, this.y, this.y, this.x); }
  get xyyy(): V4d { return new V4d(this.x, this.y, this.y, this.y); }
  get xyyz(): V4d { return new V4d(this.x, this.y, this.y, this.z); }
  get xyyw(): V4d { return new V4d(this.x, this.y, this.y, this.w); }
  get xyyo(): V4d { return new V4d(this.x, this.y, this.y, 0); }
  get xyyi(): V4d { return new V4d(this.x, this.y, this.y, 1); }
  get xyzx(): V4d { return new V4d(this.x, this.y, this.z, this.x); }
  get xyzy(): V4d { return new V4d(this.x, this.y, this.z, this.y); }
  get xyzz(): V4d { return new V4d(this.x, this.y, this.z, this.z); }
  get xyzw(): V4d { return new V4d(this.x, this.y, this.z, this.w); }
  get xyzo(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  get xyzi(): V4d { return new V4d(this.x, this.y, this.z, 1); }
  get xywx(): V4d { return new V4d(this.x, this.y, this.w, this.x); }
  get xywy(): V4d { return new V4d(this.x, this.y, this.w, this.y); }
  get xywz(): V4d { return new V4d(this.x, this.y, this.w, this.z); }
  get xyww(): V4d { return new V4d(this.x, this.y, this.w, this.w); }
  get xywo(): V4d { return new V4d(this.x, this.y, this.w, 0); }
  get xywi(): V4d { return new V4d(this.x, this.y, this.w, 1); }
  get xyox(): V4d { return new V4d(this.x, this.y, 0, this.x); }
  get xyoy(): V4d { return new V4d(this.x, this.y, 0, this.y); }
  get xyoz(): V4d { return new V4d(this.x, this.y, 0, this.z); }
  get xyow(): V4d { return new V4d(this.x, this.y, 0, this.w); }
  get xyoo(): V4d { return new V4d(this.x, this.y, 0, 0); }
  get xyoi(): V4d { return new V4d(this.x, this.y, 0, 1); }
  get xyix(): V4d { return new V4d(this.x, this.y, 1, this.x); }
  get xyiy(): V4d { return new V4d(this.x, this.y, 1, this.y); }
  get xyiz(): V4d { return new V4d(this.x, this.y, 1, this.z); }
  get xyiw(): V4d { return new V4d(this.x, this.y, 1, this.w); }
  get xyio(): V4d { return new V4d(this.x, this.y, 1, 0); }
  get xyii(): V4d { return new V4d(this.x, this.y, 1, 1); }
  get xzxx(): V4d { return new V4d(this.x, this.z, this.x, this.x); }
  get xzxy(): V4d { return new V4d(this.x, this.z, this.x, this.y); }
  get xzxz(): V4d { return new V4d(this.x, this.z, this.x, this.z); }
  get xzxw(): V4d { return new V4d(this.x, this.z, this.x, this.w); }
  get xzxo(): V4d { return new V4d(this.x, this.z, this.x, 0); }
  get xzxi(): V4d { return new V4d(this.x, this.z, this.x, 1); }
  get xzyx(): V4d { return new V4d(this.x, this.z, this.y, this.x); }
  get xzyy(): V4d { return new V4d(this.x, this.z, this.y, this.y); }
  get xzyz(): V4d { return new V4d(this.x, this.z, this.y, this.z); }
  get xzyw(): V4d { return new V4d(this.x, this.z, this.y, this.w); }
  get xzyo(): V4d { return new V4d(this.x, this.z, this.y, 0); }
  get xzyi(): V4d { return new V4d(this.x, this.z, this.y, 1); }
  get xzzx(): V4d { return new V4d(this.x, this.z, this.z, this.x); }
  get xzzy(): V4d { return new V4d(this.x, this.z, this.z, this.y); }
  get xzzz(): V4d { return new V4d(this.x, this.z, this.z, this.z); }
  get xzzw(): V4d { return new V4d(this.x, this.z, this.z, this.w); }
  get xzzo(): V4d { return new V4d(this.x, this.z, this.z, 0); }
  get xzzi(): V4d { return new V4d(this.x, this.z, this.z, 1); }
  get xzwx(): V4d { return new V4d(this.x, this.z, this.w, this.x); }
  get xzwy(): V4d { return new V4d(this.x, this.z, this.w, this.y); }
  get xzwz(): V4d { return new V4d(this.x, this.z, this.w, this.z); }
  get xzww(): V4d { return new V4d(this.x, this.z, this.w, this.w); }
  get xzwo(): V4d { return new V4d(this.x, this.z, this.w, 0); }
  get xzwi(): V4d { return new V4d(this.x, this.z, this.w, 1); }
  get xzox(): V4d { return new V4d(this.x, this.z, 0, this.x); }
  get xzoy(): V4d { return new V4d(this.x, this.z, 0, this.y); }
  get xzoz(): V4d { return new V4d(this.x, this.z, 0, this.z); }
  get xzow(): V4d { return new V4d(this.x, this.z, 0, this.w); }
  get xzoo(): V4d { return new V4d(this.x, this.z, 0, 0); }
  get xzoi(): V4d { return new V4d(this.x, this.z, 0, 1); }
  get xzix(): V4d { return new V4d(this.x, this.z, 1, this.x); }
  get xziy(): V4d { return new V4d(this.x, this.z, 1, this.y); }
  get xziz(): V4d { return new V4d(this.x, this.z, 1, this.z); }
  get xziw(): V4d { return new V4d(this.x, this.z, 1, this.w); }
  get xzio(): V4d { return new V4d(this.x, this.z, 1, 0); }
  get xzii(): V4d { return new V4d(this.x, this.z, 1, 1); }
  get xwxx(): V4d { return new V4d(this.x, this.w, this.x, this.x); }
  get xwxy(): V4d { return new V4d(this.x, this.w, this.x, this.y); }
  get xwxz(): V4d { return new V4d(this.x, this.w, this.x, this.z); }
  get xwxw(): V4d { return new V4d(this.x, this.w, this.x, this.w); }
  get xwxo(): V4d { return new V4d(this.x, this.w, this.x, 0); }
  get xwxi(): V4d { return new V4d(this.x, this.w, this.x, 1); }
  get xwyx(): V4d { return new V4d(this.x, this.w, this.y, this.x); }
  get xwyy(): V4d { return new V4d(this.x, this.w, this.y, this.y); }
  get xwyz(): V4d { return new V4d(this.x, this.w, this.y, this.z); }
  get xwyw(): V4d { return new V4d(this.x, this.w, this.y, this.w); }
  get xwyo(): V4d { return new V4d(this.x, this.w, this.y, 0); }
  get xwyi(): V4d { return new V4d(this.x, this.w, this.y, 1); }
  get xwzx(): V4d { return new V4d(this.x, this.w, this.z, this.x); }
  get xwzy(): V4d { return new V4d(this.x, this.w, this.z, this.y); }
  get xwzz(): V4d { return new V4d(this.x, this.w, this.z, this.z); }
  get xwzw(): V4d { return new V4d(this.x, this.w, this.z, this.w); }
  get xwzo(): V4d { return new V4d(this.x, this.w, this.z, 0); }
  get xwzi(): V4d { return new V4d(this.x, this.w, this.z, 1); }
  get xwwx(): V4d { return new V4d(this.x, this.w, this.w, this.x); }
  get xwwy(): V4d { return new V4d(this.x, this.w, this.w, this.y); }
  get xwwz(): V4d { return new V4d(this.x, this.w, this.w, this.z); }
  get xwww(): V4d { return new V4d(this.x, this.w, this.w, this.w); }
  get xwwo(): V4d { return new V4d(this.x, this.w, this.w, 0); }
  get xwwi(): V4d { return new V4d(this.x, this.w, this.w, 1); }
  get xwox(): V4d { return new V4d(this.x, this.w, 0, this.x); }
  get xwoy(): V4d { return new V4d(this.x, this.w, 0, this.y); }
  get xwoz(): V4d { return new V4d(this.x, this.w, 0, this.z); }
  get xwow(): V4d { return new V4d(this.x, this.w, 0, this.w); }
  get xwoo(): V4d { return new V4d(this.x, this.w, 0, 0); }
  get xwoi(): V4d { return new V4d(this.x, this.w, 0, 1); }
  get xwix(): V4d { return new V4d(this.x, this.w, 1, this.x); }
  get xwiy(): V4d { return new V4d(this.x, this.w, 1, this.y); }
  get xwiz(): V4d { return new V4d(this.x, this.w, 1, this.z); }
  get xwiw(): V4d { return new V4d(this.x, this.w, 1, this.w); }
  get xwio(): V4d { return new V4d(this.x, this.w, 1, 0); }
  get xwii(): V4d { return new V4d(this.x, this.w, 1, 1); }
  get xoxx(): V4d { return new V4d(this.x, 0, this.x, this.x); }
  get xoxy(): V4d { return new V4d(this.x, 0, this.x, this.y); }
  get xoxz(): V4d { return new V4d(this.x, 0, this.x, this.z); }
  get xoxw(): V4d { return new V4d(this.x, 0, this.x, this.w); }
  get xoxo(): V4d { return new V4d(this.x, 0, this.x, 0); }
  get xoxi(): V4d { return new V4d(this.x, 0, this.x, 1); }
  get xoyx(): V4d { return new V4d(this.x, 0, this.y, this.x); }
  get xoyy(): V4d { return new V4d(this.x, 0, this.y, this.y); }
  get xoyz(): V4d { return new V4d(this.x, 0, this.y, this.z); }
  get xoyw(): V4d { return new V4d(this.x, 0, this.y, this.w); }
  get xoyo(): V4d { return new V4d(this.x, 0, this.y, 0); }
  get xoyi(): V4d { return new V4d(this.x, 0, this.y, 1); }
  get xozx(): V4d { return new V4d(this.x, 0, this.z, this.x); }
  get xozy(): V4d { return new V4d(this.x, 0, this.z, this.y); }
  get xozz(): V4d { return new V4d(this.x, 0, this.z, this.z); }
  get xozw(): V4d { return new V4d(this.x, 0, this.z, this.w); }
  get xozo(): V4d { return new V4d(this.x, 0, this.z, 0); }
  get xozi(): V4d { return new V4d(this.x, 0, this.z, 1); }
  get xowx(): V4d { return new V4d(this.x, 0, this.w, this.x); }
  get xowy(): V4d { return new V4d(this.x, 0, this.w, this.y); }
  get xowz(): V4d { return new V4d(this.x, 0, this.w, this.z); }
  get xoww(): V4d { return new V4d(this.x, 0, this.w, this.w); }
  get xowo(): V4d { return new V4d(this.x, 0, this.w, 0); }
  get xowi(): V4d { return new V4d(this.x, 0, this.w, 1); }
  get xoox(): V4d { return new V4d(this.x, 0, 0, this.x); }
  get xooy(): V4d { return new V4d(this.x, 0, 0, this.y); }
  get xooz(): V4d { return new V4d(this.x, 0, 0, this.z); }
  get xoow(): V4d { return new V4d(this.x, 0, 0, this.w); }
  get xooo(): V4d { return new V4d(this.x, 0, 0, 0); }
  get xooi(): V4d { return new V4d(this.x, 0, 0, 1); }
  get xoix(): V4d { return new V4d(this.x, 0, 1, this.x); }
  get xoiy(): V4d { return new V4d(this.x, 0, 1, this.y); }
  get xoiz(): V4d { return new V4d(this.x, 0, 1, this.z); }
  get xoiw(): V4d { return new V4d(this.x, 0, 1, this.w); }
  get xoio(): V4d { return new V4d(this.x, 0, 1, 0); }
  get xoii(): V4d { return new V4d(this.x, 0, 1, 1); }
  get xixx(): V4d { return new V4d(this.x, 1, this.x, this.x); }
  get xixy(): V4d { return new V4d(this.x, 1, this.x, this.y); }
  get xixz(): V4d { return new V4d(this.x, 1, this.x, this.z); }
  get xixw(): V4d { return new V4d(this.x, 1, this.x, this.w); }
  get xixo(): V4d { return new V4d(this.x, 1, this.x, 0); }
  get xixi(): V4d { return new V4d(this.x, 1, this.x, 1); }
  get xiyx(): V4d { return new V4d(this.x, 1, this.y, this.x); }
  get xiyy(): V4d { return new V4d(this.x, 1, this.y, this.y); }
  get xiyz(): V4d { return new V4d(this.x, 1, this.y, this.z); }
  get xiyw(): V4d { return new V4d(this.x, 1, this.y, this.w); }
  get xiyo(): V4d { return new V4d(this.x, 1, this.y, 0); }
  get xiyi(): V4d { return new V4d(this.x, 1, this.y, 1); }
  get xizx(): V4d { return new V4d(this.x, 1, this.z, this.x); }
  get xizy(): V4d { return new V4d(this.x, 1, this.z, this.y); }
  get xizz(): V4d { return new V4d(this.x, 1, this.z, this.z); }
  get xizw(): V4d { return new V4d(this.x, 1, this.z, this.w); }
  get xizo(): V4d { return new V4d(this.x, 1, this.z, 0); }
  get xizi(): V4d { return new V4d(this.x, 1, this.z, 1); }
  get xiwx(): V4d { return new V4d(this.x, 1, this.w, this.x); }
  get xiwy(): V4d { return new V4d(this.x, 1, this.w, this.y); }
  get xiwz(): V4d { return new V4d(this.x, 1, this.w, this.z); }
  get xiww(): V4d { return new V4d(this.x, 1, this.w, this.w); }
  get xiwo(): V4d { return new V4d(this.x, 1, this.w, 0); }
  get xiwi(): V4d { return new V4d(this.x, 1, this.w, 1); }
  get xiox(): V4d { return new V4d(this.x, 1, 0, this.x); }
  get xioy(): V4d { return new V4d(this.x, 1, 0, this.y); }
  get xioz(): V4d { return new V4d(this.x, 1, 0, this.z); }
  get xiow(): V4d { return new V4d(this.x, 1, 0, this.w); }
  get xioo(): V4d { return new V4d(this.x, 1, 0, 0); }
  get xioi(): V4d { return new V4d(this.x, 1, 0, 1); }
  get xiix(): V4d { return new V4d(this.x, 1, 1, this.x); }
  get xiiy(): V4d { return new V4d(this.x, 1, 1, this.y); }
  get xiiz(): V4d { return new V4d(this.x, 1, 1, this.z); }
  get xiiw(): V4d { return new V4d(this.x, 1, 1, this.w); }
  get xiio(): V4d { return new V4d(this.x, 1, 1, 0); }
  get xiii(): V4d { return new V4d(this.x, 1, 1, 1); }
  get yxxx(): V4d { return new V4d(this.y, this.x, this.x, this.x); }
  get yxxy(): V4d { return new V4d(this.y, this.x, this.x, this.y); }
  get yxxz(): V4d { return new V4d(this.y, this.x, this.x, this.z); }
  get yxxw(): V4d { return new V4d(this.y, this.x, this.x, this.w); }
  get yxxo(): V4d { return new V4d(this.y, this.x, this.x, 0); }
  get yxxi(): V4d { return new V4d(this.y, this.x, this.x, 1); }
  get yxyx(): V4d { return new V4d(this.y, this.x, this.y, this.x); }
  get yxyy(): V4d { return new V4d(this.y, this.x, this.y, this.y); }
  get yxyz(): V4d { return new V4d(this.y, this.x, this.y, this.z); }
  get yxyw(): V4d { return new V4d(this.y, this.x, this.y, this.w); }
  get yxyo(): V4d { return new V4d(this.y, this.x, this.y, 0); }
  get yxyi(): V4d { return new V4d(this.y, this.x, this.y, 1); }
  get yxzx(): V4d { return new V4d(this.y, this.x, this.z, this.x); }
  get yxzy(): V4d { return new V4d(this.y, this.x, this.z, this.y); }
  get yxzz(): V4d { return new V4d(this.y, this.x, this.z, this.z); }
  get yxzw(): V4d { return new V4d(this.y, this.x, this.z, this.w); }
  get yxzo(): V4d { return new V4d(this.y, this.x, this.z, 0); }
  get yxzi(): V4d { return new V4d(this.y, this.x, this.z, 1); }
  get yxwx(): V4d { return new V4d(this.y, this.x, this.w, this.x); }
  get yxwy(): V4d { return new V4d(this.y, this.x, this.w, this.y); }
  get yxwz(): V4d { return new V4d(this.y, this.x, this.w, this.z); }
  get yxww(): V4d { return new V4d(this.y, this.x, this.w, this.w); }
  get yxwo(): V4d { return new V4d(this.y, this.x, this.w, 0); }
  get yxwi(): V4d { return new V4d(this.y, this.x, this.w, 1); }
  get yxox(): V4d { return new V4d(this.y, this.x, 0, this.x); }
  get yxoy(): V4d { return new V4d(this.y, this.x, 0, this.y); }
  get yxoz(): V4d { return new V4d(this.y, this.x, 0, this.z); }
  get yxow(): V4d { return new V4d(this.y, this.x, 0, this.w); }
  get yxoo(): V4d { return new V4d(this.y, this.x, 0, 0); }
  get yxoi(): V4d { return new V4d(this.y, this.x, 0, 1); }
  get yxix(): V4d { return new V4d(this.y, this.x, 1, this.x); }
  get yxiy(): V4d { return new V4d(this.y, this.x, 1, this.y); }
  get yxiz(): V4d { return new V4d(this.y, this.x, 1, this.z); }
  get yxiw(): V4d { return new V4d(this.y, this.x, 1, this.w); }
  get yxio(): V4d { return new V4d(this.y, this.x, 1, 0); }
  get yxii(): V4d { return new V4d(this.y, this.x, 1, 1); }
  get yyxx(): V4d { return new V4d(this.y, this.y, this.x, this.x); }
  get yyxy(): V4d { return new V4d(this.y, this.y, this.x, this.y); }
  get yyxz(): V4d { return new V4d(this.y, this.y, this.x, this.z); }
  get yyxw(): V4d { return new V4d(this.y, this.y, this.x, this.w); }
  get yyxo(): V4d { return new V4d(this.y, this.y, this.x, 0); }
  get yyxi(): V4d { return new V4d(this.y, this.y, this.x, 1); }
  get yyyx(): V4d { return new V4d(this.y, this.y, this.y, this.x); }
  get yyyy(): V4d { return new V4d(this.y, this.y, this.y, this.y); }
  get yyyz(): V4d { return new V4d(this.y, this.y, this.y, this.z); }
  get yyyw(): V4d { return new V4d(this.y, this.y, this.y, this.w); }
  get yyyo(): V4d { return new V4d(this.y, this.y, this.y, 0); }
  get yyyi(): V4d { return new V4d(this.y, this.y, this.y, 1); }
  get yyzx(): V4d { return new V4d(this.y, this.y, this.z, this.x); }
  get yyzy(): V4d { return new V4d(this.y, this.y, this.z, this.y); }
  get yyzz(): V4d { return new V4d(this.y, this.y, this.z, this.z); }
  get yyzw(): V4d { return new V4d(this.y, this.y, this.z, this.w); }
  get yyzo(): V4d { return new V4d(this.y, this.y, this.z, 0); }
  get yyzi(): V4d { return new V4d(this.y, this.y, this.z, 1); }
  get yywx(): V4d { return new V4d(this.y, this.y, this.w, this.x); }
  get yywy(): V4d { return new V4d(this.y, this.y, this.w, this.y); }
  get yywz(): V4d { return new V4d(this.y, this.y, this.w, this.z); }
  get yyww(): V4d { return new V4d(this.y, this.y, this.w, this.w); }
  get yywo(): V4d { return new V4d(this.y, this.y, this.w, 0); }
  get yywi(): V4d { return new V4d(this.y, this.y, this.w, 1); }
  get yyox(): V4d { return new V4d(this.y, this.y, 0, this.x); }
  get yyoy(): V4d { return new V4d(this.y, this.y, 0, this.y); }
  get yyoz(): V4d { return new V4d(this.y, this.y, 0, this.z); }
  get yyow(): V4d { return new V4d(this.y, this.y, 0, this.w); }
  get yyoo(): V4d { return new V4d(this.y, this.y, 0, 0); }
  get yyoi(): V4d { return new V4d(this.y, this.y, 0, 1); }
  get yyix(): V4d { return new V4d(this.y, this.y, 1, this.x); }
  get yyiy(): V4d { return new V4d(this.y, this.y, 1, this.y); }
  get yyiz(): V4d { return new V4d(this.y, this.y, 1, this.z); }
  get yyiw(): V4d { return new V4d(this.y, this.y, 1, this.w); }
  get yyio(): V4d { return new V4d(this.y, this.y, 1, 0); }
  get yyii(): V4d { return new V4d(this.y, this.y, 1, 1); }
  get yzxx(): V4d { return new V4d(this.y, this.z, this.x, this.x); }
  get yzxy(): V4d { return new V4d(this.y, this.z, this.x, this.y); }
  get yzxz(): V4d { return new V4d(this.y, this.z, this.x, this.z); }
  get yzxw(): V4d { return new V4d(this.y, this.z, this.x, this.w); }
  get yzxo(): V4d { return new V4d(this.y, this.z, this.x, 0); }
  get yzxi(): V4d { return new V4d(this.y, this.z, this.x, 1); }
  get yzyx(): V4d { return new V4d(this.y, this.z, this.y, this.x); }
  get yzyy(): V4d { return new V4d(this.y, this.z, this.y, this.y); }
  get yzyz(): V4d { return new V4d(this.y, this.z, this.y, this.z); }
  get yzyw(): V4d { return new V4d(this.y, this.z, this.y, this.w); }
  get yzyo(): V4d { return new V4d(this.y, this.z, this.y, 0); }
  get yzyi(): V4d { return new V4d(this.y, this.z, this.y, 1); }
  get yzzx(): V4d { return new V4d(this.y, this.z, this.z, this.x); }
  get yzzy(): V4d { return new V4d(this.y, this.z, this.z, this.y); }
  get yzzz(): V4d { return new V4d(this.y, this.z, this.z, this.z); }
  get yzzw(): V4d { return new V4d(this.y, this.z, this.z, this.w); }
  get yzzo(): V4d { return new V4d(this.y, this.z, this.z, 0); }
  get yzzi(): V4d { return new V4d(this.y, this.z, this.z, 1); }
  get yzwx(): V4d { return new V4d(this.y, this.z, this.w, this.x); }
  get yzwy(): V4d { return new V4d(this.y, this.z, this.w, this.y); }
  get yzwz(): V4d { return new V4d(this.y, this.z, this.w, this.z); }
  get yzww(): V4d { return new V4d(this.y, this.z, this.w, this.w); }
  get yzwo(): V4d { return new V4d(this.y, this.z, this.w, 0); }
  get yzwi(): V4d { return new V4d(this.y, this.z, this.w, 1); }
  get yzox(): V4d { return new V4d(this.y, this.z, 0, this.x); }
  get yzoy(): V4d { return new V4d(this.y, this.z, 0, this.y); }
  get yzoz(): V4d { return new V4d(this.y, this.z, 0, this.z); }
  get yzow(): V4d { return new V4d(this.y, this.z, 0, this.w); }
  get yzoo(): V4d { return new V4d(this.y, this.z, 0, 0); }
  get yzoi(): V4d { return new V4d(this.y, this.z, 0, 1); }
  get yzix(): V4d { return new V4d(this.y, this.z, 1, this.x); }
  get yziy(): V4d { return new V4d(this.y, this.z, 1, this.y); }
  get yziz(): V4d { return new V4d(this.y, this.z, 1, this.z); }
  get yziw(): V4d { return new V4d(this.y, this.z, 1, this.w); }
  get yzio(): V4d { return new V4d(this.y, this.z, 1, 0); }
  get yzii(): V4d { return new V4d(this.y, this.z, 1, 1); }
  get ywxx(): V4d { return new V4d(this.y, this.w, this.x, this.x); }
  get ywxy(): V4d { return new V4d(this.y, this.w, this.x, this.y); }
  get ywxz(): V4d { return new V4d(this.y, this.w, this.x, this.z); }
  get ywxw(): V4d { return new V4d(this.y, this.w, this.x, this.w); }
  get ywxo(): V4d { return new V4d(this.y, this.w, this.x, 0); }
  get ywxi(): V4d { return new V4d(this.y, this.w, this.x, 1); }
  get ywyx(): V4d { return new V4d(this.y, this.w, this.y, this.x); }
  get ywyy(): V4d { return new V4d(this.y, this.w, this.y, this.y); }
  get ywyz(): V4d { return new V4d(this.y, this.w, this.y, this.z); }
  get ywyw(): V4d { return new V4d(this.y, this.w, this.y, this.w); }
  get ywyo(): V4d { return new V4d(this.y, this.w, this.y, 0); }
  get ywyi(): V4d { return new V4d(this.y, this.w, this.y, 1); }
  get ywzx(): V4d { return new V4d(this.y, this.w, this.z, this.x); }
  get ywzy(): V4d { return new V4d(this.y, this.w, this.z, this.y); }
  get ywzz(): V4d { return new V4d(this.y, this.w, this.z, this.z); }
  get ywzw(): V4d { return new V4d(this.y, this.w, this.z, this.w); }
  get ywzo(): V4d { return new V4d(this.y, this.w, this.z, 0); }
  get ywzi(): V4d { return new V4d(this.y, this.w, this.z, 1); }
  get ywwx(): V4d { return new V4d(this.y, this.w, this.w, this.x); }
  get ywwy(): V4d { return new V4d(this.y, this.w, this.w, this.y); }
  get ywwz(): V4d { return new V4d(this.y, this.w, this.w, this.z); }
  get ywww(): V4d { return new V4d(this.y, this.w, this.w, this.w); }
  get ywwo(): V4d { return new V4d(this.y, this.w, this.w, 0); }
  get ywwi(): V4d { return new V4d(this.y, this.w, this.w, 1); }
  get ywox(): V4d { return new V4d(this.y, this.w, 0, this.x); }
  get ywoy(): V4d { return new V4d(this.y, this.w, 0, this.y); }
  get ywoz(): V4d { return new V4d(this.y, this.w, 0, this.z); }
  get ywow(): V4d { return new V4d(this.y, this.w, 0, this.w); }
  get ywoo(): V4d { return new V4d(this.y, this.w, 0, 0); }
  get ywoi(): V4d { return new V4d(this.y, this.w, 0, 1); }
  get ywix(): V4d { return new V4d(this.y, this.w, 1, this.x); }
  get ywiy(): V4d { return new V4d(this.y, this.w, 1, this.y); }
  get ywiz(): V4d { return new V4d(this.y, this.w, 1, this.z); }
  get ywiw(): V4d { return new V4d(this.y, this.w, 1, this.w); }
  get ywio(): V4d { return new V4d(this.y, this.w, 1, 0); }
  get ywii(): V4d { return new V4d(this.y, this.w, 1, 1); }
  get yoxx(): V4d { return new V4d(this.y, 0, this.x, this.x); }
  get yoxy(): V4d { return new V4d(this.y, 0, this.x, this.y); }
  get yoxz(): V4d { return new V4d(this.y, 0, this.x, this.z); }
  get yoxw(): V4d { return new V4d(this.y, 0, this.x, this.w); }
  get yoxo(): V4d { return new V4d(this.y, 0, this.x, 0); }
  get yoxi(): V4d { return new V4d(this.y, 0, this.x, 1); }
  get yoyx(): V4d { return new V4d(this.y, 0, this.y, this.x); }
  get yoyy(): V4d { return new V4d(this.y, 0, this.y, this.y); }
  get yoyz(): V4d { return new V4d(this.y, 0, this.y, this.z); }
  get yoyw(): V4d { return new V4d(this.y, 0, this.y, this.w); }
  get yoyo(): V4d { return new V4d(this.y, 0, this.y, 0); }
  get yoyi(): V4d { return new V4d(this.y, 0, this.y, 1); }
  get yozx(): V4d { return new V4d(this.y, 0, this.z, this.x); }
  get yozy(): V4d { return new V4d(this.y, 0, this.z, this.y); }
  get yozz(): V4d { return new V4d(this.y, 0, this.z, this.z); }
  get yozw(): V4d { return new V4d(this.y, 0, this.z, this.w); }
  get yozo(): V4d { return new V4d(this.y, 0, this.z, 0); }
  get yozi(): V4d { return new V4d(this.y, 0, this.z, 1); }
  get yowx(): V4d { return new V4d(this.y, 0, this.w, this.x); }
  get yowy(): V4d { return new V4d(this.y, 0, this.w, this.y); }
  get yowz(): V4d { return new V4d(this.y, 0, this.w, this.z); }
  get yoww(): V4d { return new V4d(this.y, 0, this.w, this.w); }
  get yowo(): V4d { return new V4d(this.y, 0, this.w, 0); }
  get yowi(): V4d { return new V4d(this.y, 0, this.w, 1); }
  get yoox(): V4d { return new V4d(this.y, 0, 0, this.x); }
  get yooy(): V4d { return new V4d(this.y, 0, 0, this.y); }
  get yooz(): V4d { return new V4d(this.y, 0, 0, this.z); }
  get yoow(): V4d { return new V4d(this.y, 0, 0, this.w); }
  get yooo(): V4d { return new V4d(this.y, 0, 0, 0); }
  get yooi(): V4d { return new V4d(this.y, 0, 0, 1); }
  get yoix(): V4d { return new V4d(this.y, 0, 1, this.x); }
  get yoiy(): V4d { return new V4d(this.y, 0, 1, this.y); }
  get yoiz(): V4d { return new V4d(this.y, 0, 1, this.z); }
  get yoiw(): V4d { return new V4d(this.y, 0, 1, this.w); }
  get yoio(): V4d { return new V4d(this.y, 0, 1, 0); }
  get yoii(): V4d { return new V4d(this.y, 0, 1, 1); }
  get yixx(): V4d { return new V4d(this.y, 1, this.x, this.x); }
  get yixy(): V4d { return new V4d(this.y, 1, this.x, this.y); }
  get yixz(): V4d { return new V4d(this.y, 1, this.x, this.z); }
  get yixw(): V4d { return new V4d(this.y, 1, this.x, this.w); }
  get yixo(): V4d { return new V4d(this.y, 1, this.x, 0); }
  get yixi(): V4d { return new V4d(this.y, 1, this.x, 1); }
  get yiyx(): V4d { return new V4d(this.y, 1, this.y, this.x); }
  get yiyy(): V4d { return new V4d(this.y, 1, this.y, this.y); }
  get yiyz(): V4d { return new V4d(this.y, 1, this.y, this.z); }
  get yiyw(): V4d { return new V4d(this.y, 1, this.y, this.w); }
  get yiyo(): V4d { return new V4d(this.y, 1, this.y, 0); }
  get yiyi(): V4d { return new V4d(this.y, 1, this.y, 1); }
  get yizx(): V4d { return new V4d(this.y, 1, this.z, this.x); }
  get yizy(): V4d { return new V4d(this.y, 1, this.z, this.y); }
  get yizz(): V4d { return new V4d(this.y, 1, this.z, this.z); }
  get yizw(): V4d { return new V4d(this.y, 1, this.z, this.w); }
  get yizo(): V4d { return new V4d(this.y, 1, this.z, 0); }
  get yizi(): V4d { return new V4d(this.y, 1, this.z, 1); }
  get yiwx(): V4d { return new V4d(this.y, 1, this.w, this.x); }
  get yiwy(): V4d { return new V4d(this.y, 1, this.w, this.y); }
  get yiwz(): V4d { return new V4d(this.y, 1, this.w, this.z); }
  get yiww(): V4d { return new V4d(this.y, 1, this.w, this.w); }
  get yiwo(): V4d { return new V4d(this.y, 1, this.w, 0); }
  get yiwi(): V4d { return new V4d(this.y, 1, this.w, 1); }
  get yiox(): V4d { return new V4d(this.y, 1, 0, this.x); }
  get yioy(): V4d { return new V4d(this.y, 1, 0, this.y); }
  get yioz(): V4d { return new V4d(this.y, 1, 0, this.z); }
  get yiow(): V4d { return new V4d(this.y, 1, 0, this.w); }
  get yioo(): V4d { return new V4d(this.y, 1, 0, 0); }
  get yioi(): V4d { return new V4d(this.y, 1, 0, 1); }
  get yiix(): V4d { return new V4d(this.y, 1, 1, this.x); }
  get yiiy(): V4d { return new V4d(this.y, 1, 1, this.y); }
  get yiiz(): V4d { return new V4d(this.y, 1, 1, this.z); }
  get yiiw(): V4d { return new V4d(this.y, 1, 1, this.w); }
  get yiio(): V4d { return new V4d(this.y, 1, 1, 0); }
  get yiii(): V4d { return new V4d(this.y, 1, 1, 1); }
  get zxxx(): V4d { return new V4d(this.z, this.x, this.x, this.x); }
  get zxxy(): V4d { return new V4d(this.z, this.x, this.x, this.y); }
  get zxxz(): V4d { return new V4d(this.z, this.x, this.x, this.z); }
  get zxxw(): V4d { return new V4d(this.z, this.x, this.x, this.w); }
  get zxxo(): V4d { return new V4d(this.z, this.x, this.x, 0); }
  get zxxi(): V4d { return new V4d(this.z, this.x, this.x, 1); }
  get zxyx(): V4d { return new V4d(this.z, this.x, this.y, this.x); }
  get zxyy(): V4d { return new V4d(this.z, this.x, this.y, this.y); }
  get zxyz(): V4d { return new V4d(this.z, this.x, this.y, this.z); }
  get zxyw(): V4d { return new V4d(this.z, this.x, this.y, this.w); }
  get zxyo(): V4d { return new V4d(this.z, this.x, this.y, 0); }
  get zxyi(): V4d { return new V4d(this.z, this.x, this.y, 1); }
  get zxzx(): V4d { return new V4d(this.z, this.x, this.z, this.x); }
  get zxzy(): V4d { return new V4d(this.z, this.x, this.z, this.y); }
  get zxzz(): V4d { return new V4d(this.z, this.x, this.z, this.z); }
  get zxzw(): V4d { return new V4d(this.z, this.x, this.z, this.w); }
  get zxzo(): V4d { return new V4d(this.z, this.x, this.z, 0); }
  get zxzi(): V4d { return new V4d(this.z, this.x, this.z, 1); }
  get zxwx(): V4d { return new V4d(this.z, this.x, this.w, this.x); }
  get zxwy(): V4d { return new V4d(this.z, this.x, this.w, this.y); }
  get zxwz(): V4d { return new V4d(this.z, this.x, this.w, this.z); }
  get zxww(): V4d { return new V4d(this.z, this.x, this.w, this.w); }
  get zxwo(): V4d { return new V4d(this.z, this.x, this.w, 0); }
  get zxwi(): V4d { return new V4d(this.z, this.x, this.w, 1); }
  get zxox(): V4d { return new V4d(this.z, this.x, 0, this.x); }
  get zxoy(): V4d { return new V4d(this.z, this.x, 0, this.y); }
  get zxoz(): V4d { return new V4d(this.z, this.x, 0, this.z); }
  get zxow(): V4d { return new V4d(this.z, this.x, 0, this.w); }
  get zxoo(): V4d { return new V4d(this.z, this.x, 0, 0); }
  get zxoi(): V4d { return new V4d(this.z, this.x, 0, 1); }
  get zxix(): V4d { return new V4d(this.z, this.x, 1, this.x); }
  get zxiy(): V4d { return new V4d(this.z, this.x, 1, this.y); }
  get zxiz(): V4d { return new V4d(this.z, this.x, 1, this.z); }
  get zxiw(): V4d { return new V4d(this.z, this.x, 1, this.w); }
  get zxio(): V4d { return new V4d(this.z, this.x, 1, 0); }
  get zxii(): V4d { return new V4d(this.z, this.x, 1, 1); }
  get zyxx(): V4d { return new V4d(this.z, this.y, this.x, this.x); }
  get zyxy(): V4d { return new V4d(this.z, this.y, this.x, this.y); }
  get zyxz(): V4d { return new V4d(this.z, this.y, this.x, this.z); }
  get zyxw(): V4d { return new V4d(this.z, this.y, this.x, this.w); }
  get zyxo(): V4d { return new V4d(this.z, this.y, this.x, 0); }
  get zyxi(): V4d { return new V4d(this.z, this.y, this.x, 1); }
  get zyyx(): V4d { return new V4d(this.z, this.y, this.y, this.x); }
  get zyyy(): V4d { return new V4d(this.z, this.y, this.y, this.y); }
  get zyyz(): V4d { return new V4d(this.z, this.y, this.y, this.z); }
  get zyyw(): V4d { return new V4d(this.z, this.y, this.y, this.w); }
  get zyyo(): V4d { return new V4d(this.z, this.y, this.y, 0); }
  get zyyi(): V4d { return new V4d(this.z, this.y, this.y, 1); }
  get zyzx(): V4d { return new V4d(this.z, this.y, this.z, this.x); }
  get zyzy(): V4d { return new V4d(this.z, this.y, this.z, this.y); }
  get zyzz(): V4d { return new V4d(this.z, this.y, this.z, this.z); }
  get zyzw(): V4d { return new V4d(this.z, this.y, this.z, this.w); }
  get zyzo(): V4d { return new V4d(this.z, this.y, this.z, 0); }
  get zyzi(): V4d { return new V4d(this.z, this.y, this.z, 1); }
  get zywx(): V4d { return new V4d(this.z, this.y, this.w, this.x); }
  get zywy(): V4d { return new V4d(this.z, this.y, this.w, this.y); }
  get zywz(): V4d { return new V4d(this.z, this.y, this.w, this.z); }
  get zyww(): V4d { return new V4d(this.z, this.y, this.w, this.w); }
  get zywo(): V4d { return new V4d(this.z, this.y, this.w, 0); }
  get zywi(): V4d { return new V4d(this.z, this.y, this.w, 1); }
  get zyox(): V4d { return new V4d(this.z, this.y, 0, this.x); }
  get zyoy(): V4d { return new V4d(this.z, this.y, 0, this.y); }
  get zyoz(): V4d { return new V4d(this.z, this.y, 0, this.z); }
  get zyow(): V4d { return new V4d(this.z, this.y, 0, this.w); }
  get zyoo(): V4d { return new V4d(this.z, this.y, 0, 0); }
  get zyoi(): V4d { return new V4d(this.z, this.y, 0, 1); }
  get zyix(): V4d { return new V4d(this.z, this.y, 1, this.x); }
  get zyiy(): V4d { return new V4d(this.z, this.y, 1, this.y); }
  get zyiz(): V4d { return new V4d(this.z, this.y, 1, this.z); }
  get zyiw(): V4d { return new V4d(this.z, this.y, 1, this.w); }
  get zyio(): V4d { return new V4d(this.z, this.y, 1, 0); }
  get zyii(): V4d { return new V4d(this.z, this.y, 1, 1); }
  get zzxx(): V4d { return new V4d(this.z, this.z, this.x, this.x); }
  get zzxy(): V4d { return new V4d(this.z, this.z, this.x, this.y); }
  get zzxz(): V4d { return new V4d(this.z, this.z, this.x, this.z); }
  get zzxw(): V4d { return new V4d(this.z, this.z, this.x, this.w); }
  get zzxo(): V4d { return new V4d(this.z, this.z, this.x, 0); }
  get zzxi(): V4d { return new V4d(this.z, this.z, this.x, 1); }
  get zzyx(): V4d { return new V4d(this.z, this.z, this.y, this.x); }
  get zzyy(): V4d { return new V4d(this.z, this.z, this.y, this.y); }
  get zzyz(): V4d { return new V4d(this.z, this.z, this.y, this.z); }
  get zzyw(): V4d { return new V4d(this.z, this.z, this.y, this.w); }
  get zzyo(): V4d { return new V4d(this.z, this.z, this.y, 0); }
  get zzyi(): V4d { return new V4d(this.z, this.z, this.y, 1); }
  get zzzx(): V4d { return new V4d(this.z, this.z, this.z, this.x); }
  get zzzy(): V4d { return new V4d(this.z, this.z, this.z, this.y); }
  get zzzz(): V4d { return new V4d(this.z, this.z, this.z, this.z); }
  get zzzw(): V4d { return new V4d(this.z, this.z, this.z, this.w); }
  get zzzo(): V4d { return new V4d(this.z, this.z, this.z, 0); }
  get zzzi(): V4d { return new V4d(this.z, this.z, this.z, 1); }
  get zzwx(): V4d { return new V4d(this.z, this.z, this.w, this.x); }
  get zzwy(): V4d { return new V4d(this.z, this.z, this.w, this.y); }
  get zzwz(): V4d { return new V4d(this.z, this.z, this.w, this.z); }
  get zzww(): V4d { return new V4d(this.z, this.z, this.w, this.w); }
  get zzwo(): V4d { return new V4d(this.z, this.z, this.w, 0); }
  get zzwi(): V4d { return new V4d(this.z, this.z, this.w, 1); }
  get zzox(): V4d { return new V4d(this.z, this.z, 0, this.x); }
  get zzoy(): V4d { return new V4d(this.z, this.z, 0, this.y); }
  get zzoz(): V4d { return new V4d(this.z, this.z, 0, this.z); }
  get zzow(): V4d { return new V4d(this.z, this.z, 0, this.w); }
  get zzoo(): V4d { return new V4d(this.z, this.z, 0, 0); }
  get zzoi(): V4d { return new V4d(this.z, this.z, 0, 1); }
  get zzix(): V4d { return new V4d(this.z, this.z, 1, this.x); }
  get zziy(): V4d { return new V4d(this.z, this.z, 1, this.y); }
  get zziz(): V4d { return new V4d(this.z, this.z, 1, this.z); }
  get zziw(): V4d { return new V4d(this.z, this.z, 1, this.w); }
  get zzio(): V4d { return new V4d(this.z, this.z, 1, 0); }
  get zzii(): V4d { return new V4d(this.z, this.z, 1, 1); }
  get zwxx(): V4d { return new V4d(this.z, this.w, this.x, this.x); }
  get zwxy(): V4d { return new V4d(this.z, this.w, this.x, this.y); }
  get zwxz(): V4d { return new V4d(this.z, this.w, this.x, this.z); }
  get zwxw(): V4d { return new V4d(this.z, this.w, this.x, this.w); }
  get zwxo(): V4d { return new V4d(this.z, this.w, this.x, 0); }
  get zwxi(): V4d { return new V4d(this.z, this.w, this.x, 1); }
  get zwyx(): V4d { return new V4d(this.z, this.w, this.y, this.x); }
  get zwyy(): V4d { return new V4d(this.z, this.w, this.y, this.y); }
  get zwyz(): V4d { return new V4d(this.z, this.w, this.y, this.z); }
  get zwyw(): V4d { return new V4d(this.z, this.w, this.y, this.w); }
  get zwyo(): V4d { return new V4d(this.z, this.w, this.y, 0); }
  get zwyi(): V4d { return new V4d(this.z, this.w, this.y, 1); }
  get zwzx(): V4d { return new V4d(this.z, this.w, this.z, this.x); }
  get zwzy(): V4d { return new V4d(this.z, this.w, this.z, this.y); }
  get zwzz(): V4d { return new V4d(this.z, this.w, this.z, this.z); }
  get zwzw(): V4d { return new V4d(this.z, this.w, this.z, this.w); }
  get zwzo(): V4d { return new V4d(this.z, this.w, this.z, 0); }
  get zwzi(): V4d { return new V4d(this.z, this.w, this.z, 1); }
  get zwwx(): V4d { return new V4d(this.z, this.w, this.w, this.x); }
  get zwwy(): V4d { return new V4d(this.z, this.w, this.w, this.y); }
  get zwwz(): V4d { return new V4d(this.z, this.w, this.w, this.z); }
  get zwww(): V4d { return new V4d(this.z, this.w, this.w, this.w); }
  get zwwo(): V4d { return new V4d(this.z, this.w, this.w, 0); }
  get zwwi(): V4d { return new V4d(this.z, this.w, this.w, 1); }
  get zwox(): V4d { return new V4d(this.z, this.w, 0, this.x); }
  get zwoy(): V4d { return new V4d(this.z, this.w, 0, this.y); }
  get zwoz(): V4d { return new V4d(this.z, this.w, 0, this.z); }
  get zwow(): V4d { return new V4d(this.z, this.w, 0, this.w); }
  get zwoo(): V4d { return new V4d(this.z, this.w, 0, 0); }
  get zwoi(): V4d { return new V4d(this.z, this.w, 0, 1); }
  get zwix(): V4d { return new V4d(this.z, this.w, 1, this.x); }
  get zwiy(): V4d { return new V4d(this.z, this.w, 1, this.y); }
  get zwiz(): V4d { return new V4d(this.z, this.w, 1, this.z); }
  get zwiw(): V4d { return new V4d(this.z, this.w, 1, this.w); }
  get zwio(): V4d { return new V4d(this.z, this.w, 1, 0); }
  get zwii(): V4d { return new V4d(this.z, this.w, 1, 1); }
  get zoxx(): V4d { return new V4d(this.z, 0, this.x, this.x); }
  get zoxy(): V4d { return new V4d(this.z, 0, this.x, this.y); }
  get zoxz(): V4d { return new V4d(this.z, 0, this.x, this.z); }
  get zoxw(): V4d { return new V4d(this.z, 0, this.x, this.w); }
  get zoxo(): V4d { return new V4d(this.z, 0, this.x, 0); }
  get zoxi(): V4d { return new V4d(this.z, 0, this.x, 1); }
  get zoyx(): V4d { return new V4d(this.z, 0, this.y, this.x); }
  get zoyy(): V4d { return new V4d(this.z, 0, this.y, this.y); }
  get zoyz(): V4d { return new V4d(this.z, 0, this.y, this.z); }
  get zoyw(): V4d { return new V4d(this.z, 0, this.y, this.w); }
  get zoyo(): V4d { return new V4d(this.z, 0, this.y, 0); }
  get zoyi(): V4d { return new V4d(this.z, 0, this.y, 1); }
  get zozx(): V4d { return new V4d(this.z, 0, this.z, this.x); }
  get zozy(): V4d { return new V4d(this.z, 0, this.z, this.y); }
  get zozz(): V4d { return new V4d(this.z, 0, this.z, this.z); }
  get zozw(): V4d { return new V4d(this.z, 0, this.z, this.w); }
  get zozo(): V4d { return new V4d(this.z, 0, this.z, 0); }
  get zozi(): V4d { return new V4d(this.z, 0, this.z, 1); }
  get zowx(): V4d { return new V4d(this.z, 0, this.w, this.x); }
  get zowy(): V4d { return new V4d(this.z, 0, this.w, this.y); }
  get zowz(): V4d { return new V4d(this.z, 0, this.w, this.z); }
  get zoww(): V4d { return new V4d(this.z, 0, this.w, this.w); }
  get zowo(): V4d { return new V4d(this.z, 0, this.w, 0); }
  get zowi(): V4d { return new V4d(this.z, 0, this.w, 1); }
  get zoox(): V4d { return new V4d(this.z, 0, 0, this.x); }
  get zooy(): V4d { return new V4d(this.z, 0, 0, this.y); }
  get zooz(): V4d { return new V4d(this.z, 0, 0, this.z); }
  get zoow(): V4d { return new V4d(this.z, 0, 0, this.w); }
  get zooo(): V4d { return new V4d(this.z, 0, 0, 0); }
  get zooi(): V4d { return new V4d(this.z, 0, 0, 1); }
  get zoix(): V4d { return new V4d(this.z, 0, 1, this.x); }
  get zoiy(): V4d { return new V4d(this.z, 0, 1, this.y); }
  get zoiz(): V4d { return new V4d(this.z, 0, 1, this.z); }
  get zoiw(): V4d { return new V4d(this.z, 0, 1, this.w); }
  get zoio(): V4d { return new V4d(this.z, 0, 1, 0); }
  get zoii(): V4d { return new V4d(this.z, 0, 1, 1); }
  get zixx(): V4d { return new V4d(this.z, 1, this.x, this.x); }
  get zixy(): V4d { return new V4d(this.z, 1, this.x, this.y); }
  get zixz(): V4d { return new V4d(this.z, 1, this.x, this.z); }
  get zixw(): V4d { return new V4d(this.z, 1, this.x, this.w); }
  get zixo(): V4d { return new V4d(this.z, 1, this.x, 0); }
  get zixi(): V4d { return new V4d(this.z, 1, this.x, 1); }
  get ziyx(): V4d { return new V4d(this.z, 1, this.y, this.x); }
  get ziyy(): V4d { return new V4d(this.z, 1, this.y, this.y); }
  get ziyz(): V4d { return new V4d(this.z, 1, this.y, this.z); }
  get ziyw(): V4d { return new V4d(this.z, 1, this.y, this.w); }
  get ziyo(): V4d { return new V4d(this.z, 1, this.y, 0); }
  get ziyi(): V4d { return new V4d(this.z, 1, this.y, 1); }
  get zizx(): V4d { return new V4d(this.z, 1, this.z, this.x); }
  get zizy(): V4d { return new V4d(this.z, 1, this.z, this.y); }
  get zizz(): V4d { return new V4d(this.z, 1, this.z, this.z); }
  get zizw(): V4d { return new V4d(this.z, 1, this.z, this.w); }
  get zizo(): V4d { return new V4d(this.z, 1, this.z, 0); }
  get zizi(): V4d { return new V4d(this.z, 1, this.z, 1); }
  get ziwx(): V4d { return new V4d(this.z, 1, this.w, this.x); }
  get ziwy(): V4d { return new V4d(this.z, 1, this.w, this.y); }
  get ziwz(): V4d { return new V4d(this.z, 1, this.w, this.z); }
  get ziww(): V4d { return new V4d(this.z, 1, this.w, this.w); }
  get ziwo(): V4d { return new V4d(this.z, 1, this.w, 0); }
  get ziwi(): V4d { return new V4d(this.z, 1, this.w, 1); }
  get ziox(): V4d { return new V4d(this.z, 1, 0, this.x); }
  get zioy(): V4d { return new V4d(this.z, 1, 0, this.y); }
  get zioz(): V4d { return new V4d(this.z, 1, 0, this.z); }
  get ziow(): V4d { return new V4d(this.z, 1, 0, this.w); }
  get zioo(): V4d { return new V4d(this.z, 1, 0, 0); }
  get zioi(): V4d { return new V4d(this.z, 1, 0, 1); }
  get ziix(): V4d { return new V4d(this.z, 1, 1, this.x); }
  get ziiy(): V4d { return new V4d(this.z, 1, 1, this.y); }
  get ziiz(): V4d { return new V4d(this.z, 1, 1, this.z); }
  get ziiw(): V4d { return new V4d(this.z, 1, 1, this.w); }
  get ziio(): V4d { return new V4d(this.z, 1, 1, 0); }
  get ziii(): V4d { return new V4d(this.z, 1, 1, 1); }
  get wxxx(): V4d { return new V4d(this.w, this.x, this.x, this.x); }
  get wxxy(): V4d { return new V4d(this.w, this.x, this.x, this.y); }
  get wxxz(): V4d { return new V4d(this.w, this.x, this.x, this.z); }
  get wxxw(): V4d { return new V4d(this.w, this.x, this.x, this.w); }
  get wxxo(): V4d { return new V4d(this.w, this.x, this.x, 0); }
  get wxxi(): V4d { return new V4d(this.w, this.x, this.x, 1); }
  get wxyx(): V4d { return new V4d(this.w, this.x, this.y, this.x); }
  get wxyy(): V4d { return new V4d(this.w, this.x, this.y, this.y); }
  get wxyz(): V4d { return new V4d(this.w, this.x, this.y, this.z); }
  get wxyw(): V4d { return new V4d(this.w, this.x, this.y, this.w); }
  get wxyo(): V4d { return new V4d(this.w, this.x, this.y, 0); }
  get wxyi(): V4d { return new V4d(this.w, this.x, this.y, 1); }
  get wxzx(): V4d { return new V4d(this.w, this.x, this.z, this.x); }
  get wxzy(): V4d { return new V4d(this.w, this.x, this.z, this.y); }
  get wxzz(): V4d { return new V4d(this.w, this.x, this.z, this.z); }
  get wxzw(): V4d { return new V4d(this.w, this.x, this.z, this.w); }
  get wxzo(): V4d { return new V4d(this.w, this.x, this.z, 0); }
  get wxzi(): V4d { return new V4d(this.w, this.x, this.z, 1); }
  get wxwx(): V4d { return new V4d(this.w, this.x, this.w, this.x); }
  get wxwy(): V4d { return new V4d(this.w, this.x, this.w, this.y); }
  get wxwz(): V4d { return new V4d(this.w, this.x, this.w, this.z); }
  get wxww(): V4d { return new V4d(this.w, this.x, this.w, this.w); }
  get wxwo(): V4d { return new V4d(this.w, this.x, this.w, 0); }
  get wxwi(): V4d { return new V4d(this.w, this.x, this.w, 1); }
  get wxox(): V4d { return new V4d(this.w, this.x, 0, this.x); }
  get wxoy(): V4d { return new V4d(this.w, this.x, 0, this.y); }
  get wxoz(): V4d { return new V4d(this.w, this.x, 0, this.z); }
  get wxow(): V4d { return new V4d(this.w, this.x, 0, this.w); }
  get wxoo(): V4d { return new V4d(this.w, this.x, 0, 0); }
  get wxoi(): V4d { return new V4d(this.w, this.x, 0, 1); }
  get wxix(): V4d { return new V4d(this.w, this.x, 1, this.x); }
  get wxiy(): V4d { return new V4d(this.w, this.x, 1, this.y); }
  get wxiz(): V4d { return new V4d(this.w, this.x, 1, this.z); }
  get wxiw(): V4d { return new V4d(this.w, this.x, 1, this.w); }
  get wxio(): V4d { return new V4d(this.w, this.x, 1, 0); }
  get wxii(): V4d { return new V4d(this.w, this.x, 1, 1); }
  get wyxx(): V4d { return new V4d(this.w, this.y, this.x, this.x); }
  get wyxy(): V4d { return new V4d(this.w, this.y, this.x, this.y); }
  get wyxz(): V4d { return new V4d(this.w, this.y, this.x, this.z); }
  get wyxw(): V4d { return new V4d(this.w, this.y, this.x, this.w); }
  get wyxo(): V4d { return new V4d(this.w, this.y, this.x, 0); }
  get wyxi(): V4d { return new V4d(this.w, this.y, this.x, 1); }
  get wyyx(): V4d { return new V4d(this.w, this.y, this.y, this.x); }
  get wyyy(): V4d { return new V4d(this.w, this.y, this.y, this.y); }
  get wyyz(): V4d { return new V4d(this.w, this.y, this.y, this.z); }
  get wyyw(): V4d { return new V4d(this.w, this.y, this.y, this.w); }
  get wyyo(): V4d { return new V4d(this.w, this.y, this.y, 0); }
  get wyyi(): V4d { return new V4d(this.w, this.y, this.y, 1); }
  get wyzx(): V4d { return new V4d(this.w, this.y, this.z, this.x); }
  get wyzy(): V4d { return new V4d(this.w, this.y, this.z, this.y); }
  get wyzz(): V4d { return new V4d(this.w, this.y, this.z, this.z); }
  get wyzw(): V4d { return new V4d(this.w, this.y, this.z, this.w); }
  get wyzo(): V4d { return new V4d(this.w, this.y, this.z, 0); }
  get wyzi(): V4d { return new V4d(this.w, this.y, this.z, 1); }
  get wywx(): V4d { return new V4d(this.w, this.y, this.w, this.x); }
  get wywy(): V4d { return new V4d(this.w, this.y, this.w, this.y); }
  get wywz(): V4d { return new V4d(this.w, this.y, this.w, this.z); }
  get wyww(): V4d { return new V4d(this.w, this.y, this.w, this.w); }
  get wywo(): V4d { return new V4d(this.w, this.y, this.w, 0); }
  get wywi(): V4d { return new V4d(this.w, this.y, this.w, 1); }
  get wyox(): V4d { return new V4d(this.w, this.y, 0, this.x); }
  get wyoy(): V4d { return new V4d(this.w, this.y, 0, this.y); }
  get wyoz(): V4d { return new V4d(this.w, this.y, 0, this.z); }
  get wyow(): V4d { return new V4d(this.w, this.y, 0, this.w); }
  get wyoo(): V4d { return new V4d(this.w, this.y, 0, 0); }
  get wyoi(): V4d { return new V4d(this.w, this.y, 0, 1); }
  get wyix(): V4d { return new V4d(this.w, this.y, 1, this.x); }
  get wyiy(): V4d { return new V4d(this.w, this.y, 1, this.y); }
  get wyiz(): V4d { return new V4d(this.w, this.y, 1, this.z); }
  get wyiw(): V4d { return new V4d(this.w, this.y, 1, this.w); }
  get wyio(): V4d { return new V4d(this.w, this.y, 1, 0); }
  get wyii(): V4d { return new V4d(this.w, this.y, 1, 1); }
  get wzxx(): V4d { return new V4d(this.w, this.z, this.x, this.x); }
  get wzxy(): V4d { return new V4d(this.w, this.z, this.x, this.y); }
  get wzxz(): V4d { return new V4d(this.w, this.z, this.x, this.z); }
  get wzxw(): V4d { return new V4d(this.w, this.z, this.x, this.w); }
  get wzxo(): V4d { return new V4d(this.w, this.z, this.x, 0); }
  get wzxi(): V4d { return new V4d(this.w, this.z, this.x, 1); }
  get wzyx(): V4d { return new V4d(this.w, this.z, this.y, this.x); }
  get wzyy(): V4d { return new V4d(this.w, this.z, this.y, this.y); }
  get wzyz(): V4d { return new V4d(this.w, this.z, this.y, this.z); }
  get wzyw(): V4d { return new V4d(this.w, this.z, this.y, this.w); }
  get wzyo(): V4d { return new V4d(this.w, this.z, this.y, 0); }
  get wzyi(): V4d { return new V4d(this.w, this.z, this.y, 1); }
  get wzzx(): V4d { return new V4d(this.w, this.z, this.z, this.x); }
  get wzzy(): V4d { return new V4d(this.w, this.z, this.z, this.y); }
  get wzzz(): V4d { return new V4d(this.w, this.z, this.z, this.z); }
  get wzzw(): V4d { return new V4d(this.w, this.z, this.z, this.w); }
  get wzzo(): V4d { return new V4d(this.w, this.z, this.z, 0); }
  get wzzi(): V4d { return new V4d(this.w, this.z, this.z, 1); }
  get wzwx(): V4d { return new V4d(this.w, this.z, this.w, this.x); }
  get wzwy(): V4d { return new V4d(this.w, this.z, this.w, this.y); }
  get wzwz(): V4d { return new V4d(this.w, this.z, this.w, this.z); }
  get wzww(): V4d { return new V4d(this.w, this.z, this.w, this.w); }
  get wzwo(): V4d { return new V4d(this.w, this.z, this.w, 0); }
  get wzwi(): V4d { return new V4d(this.w, this.z, this.w, 1); }
  get wzox(): V4d { return new V4d(this.w, this.z, 0, this.x); }
  get wzoy(): V4d { return new V4d(this.w, this.z, 0, this.y); }
  get wzoz(): V4d { return new V4d(this.w, this.z, 0, this.z); }
  get wzow(): V4d { return new V4d(this.w, this.z, 0, this.w); }
  get wzoo(): V4d { return new V4d(this.w, this.z, 0, 0); }
  get wzoi(): V4d { return new V4d(this.w, this.z, 0, 1); }
  get wzix(): V4d { return new V4d(this.w, this.z, 1, this.x); }
  get wziy(): V4d { return new V4d(this.w, this.z, 1, this.y); }
  get wziz(): V4d { return new V4d(this.w, this.z, 1, this.z); }
  get wziw(): V4d { return new V4d(this.w, this.z, 1, this.w); }
  get wzio(): V4d { return new V4d(this.w, this.z, 1, 0); }
  get wzii(): V4d { return new V4d(this.w, this.z, 1, 1); }
  get wwxx(): V4d { return new V4d(this.w, this.w, this.x, this.x); }
  get wwxy(): V4d { return new V4d(this.w, this.w, this.x, this.y); }
  get wwxz(): V4d { return new V4d(this.w, this.w, this.x, this.z); }
  get wwxw(): V4d { return new V4d(this.w, this.w, this.x, this.w); }
  get wwxo(): V4d { return new V4d(this.w, this.w, this.x, 0); }
  get wwxi(): V4d { return new V4d(this.w, this.w, this.x, 1); }
  get wwyx(): V4d { return new V4d(this.w, this.w, this.y, this.x); }
  get wwyy(): V4d { return new V4d(this.w, this.w, this.y, this.y); }
  get wwyz(): V4d { return new V4d(this.w, this.w, this.y, this.z); }
  get wwyw(): V4d { return new V4d(this.w, this.w, this.y, this.w); }
  get wwyo(): V4d { return new V4d(this.w, this.w, this.y, 0); }
  get wwyi(): V4d { return new V4d(this.w, this.w, this.y, 1); }
  get wwzx(): V4d { return new V4d(this.w, this.w, this.z, this.x); }
  get wwzy(): V4d { return new V4d(this.w, this.w, this.z, this.y); }
  get wwzz(): V4d { return new V4d(this.w, this.w, this.z, this.z); }
  get wwzw(): V4d { return new V4d(this.w, this.w, this.z, this.w); }
  get wwzo(): V4d { return new V4d(this.w, this.w, this.z, 0); }
  get wwzi(): V4d { return new V4d(this.w, this.w, this.z, 1); }
  get wwwx(): V4d { return new V4d(this.w, this.w, this.w, this.x); }
  get wwwy(): V4d { return new V4d(this.w, this.w, this.w, this.y); }
  get wwwz(): V4d { return new V4d(this.w, this.w, this.w, this.z); }
  get wwww(): V4d { return new V4d(this.w, this.w, this.w, this.w); }
  get wwwo(): V4d { return new V4d(this.w, this.w, this.w, 0); }
  get wwwi(): V4d { return new V4d(this.w, this.w, this.w, 1); }
  get wwox(): V4d { return new V4d(this.w, this.w, 0, this.x); }
  get wwoy(): V4d { return new V4d(this.w, this.w, 0, this.y); }
  get wwoz(): V4d { return new V4d(this.w, this.w, 0, this.z); }
  get wwow(): V4d { return new V4d(this.w, this.w, 0, this.w); }
  get wwoo(): V4d { return new V4d(this.w, this.w, 0, 0); }
  get wwoi(): V4d { return new V4d(this.w, this.w, 0, 1); }
  get wwix(): V4d { return new V4d(this.w, this.w, 1, this.x); }
  get wwiy(): V4d { return new V4d(this.w, this.w, 1, this.y); }
  get wwiz(): V4d { return new V4d(this.w, this.w, 1, this.z); }
  get wwiw(): V4d { return new V4d(this.w, this.w, 1, this.w); }
  get wwio(): V4d { return new V4d(this.w, this.w, 1, 0); }
  get wwii(): V4d { return new V4d(this.w, this.w, 1, 1); }
  get woxx(): V4d { return new V4d(this.w, 0, this.x, this.x); }
  get woxy(): V4d { return new V4d(this.w, 0, this.x, this.y); }
  get woxz(): V4d { return new V4d(this.w, 0, this.x, this.z); }
  get woxw(): V4d { return new V4d(this.w, 0, this.x, this.w); }
  get woxo(): V4d { return new V4d(this.w, 0, this.x, 0); }
  get woxi(): V4d { return new V4d(this.w, 0, this.x, 1); }
  get woyx(): V4d { return new V4d(this.w, 0, this.y, this.x); }
  get woyy(): V4d { return new V4d(this.w, 0, this.y, this.y); }
  get woyz(): V4d { return new V4d(this.w, 0, this.y, this.z); }
  get woyw(): V4d { return new V4d(this.w, 0, this.y, this.w); }
  get woyo(): V4d { return new V4d(this.w, 0, this.y, 0); }
  get woyi(): V4d { return new V4d(this.w, 0, this.y, 1); }
  get wozx(): V4d { return new V4d(this.w, 0, this.z, this.x); }
  get wozy(): V4d { return new V4d(this.w, 0, this.z, this.y); }
  get wozz(): V4d { return new V4d(this.w, 0, this.z, this.z); }
  get wozw(): V4d { return new V4d(this.w, 0, this.z, this.w); }
  get wozo(): V4d { return new V4d(this.w, 0, this.z, 0); }
  get wozi(): V4d { return new V4d(this.w, 0, this.z, 1); }
  get wowx(): V4d { return new V4d(this.w, 0, this.w, this.x); }
  get wowy(): V4d { return new V4d(this.w, 0, this.w, this.y); }
  get wowz(): V4d { return new V4d(this.w, 0, this.w, this.z); }
  get woww(): V4d { return new V4d(this.w, 0, this.w, this.w); }
  get wowo(): V4d { return new V4d(this.w, 0, this.w, 0); }
  get wowi(): V4d { return new V4d(this.w, 0, this.w, 1); }
  get woox(): V4d { return new V4d(this.w, 0, 0, this.x); }
  get wooy(): V4d { return new V4d(this.w, 0, 0, this.y); }
  get wooz(): V4d { return new V4d(this.w, 0, 0, this.z); }
  get woow(): V4d { return new V4d(this.w, 0, 0, this.w); }
  get wooo(): V4d { return new V4d(this.w, 0, 0, 0); }
  get wooi(): V4d { return new V4d(this.w, 0, 0, 1); }
  get woix(): V4d { return new V4d(this.w, 0, 1, this.x); }
  get woiy(): V4d { return new V4d(this.w, 0, 1, this.y); }
  get woiz(): V4d { return new V4d(this.w, 0, 1, this.z); }
  get woiw(): V4d { return new V4d(this.w, 0, 1, this.w); }
  get woio(): V4d { return new V4d(this.w, 0, 1, 0); }
  get woii(): V4d { return new V4d(this.w, 0, 1, 1); }
  get wixx(): V4d { return new V4d(this.w, 1, this.x, this.x); }
  get wixy(): V4d { return new V4d(this.w, 1, this.x, this.y); }
  get wixz(): V4d { return new V4d(this.w, 1, this.x, this.z); }
  get wixw(): V4d { return new V4d(this.w, 1, this.x, this.w); }
  get wixo(): V4d { return new V4d(this.w, 1, this.x, 0); }
  get wixi(): V4d { return new V4d(this.w, 1, this.x, 1); }
  get wiyx(): V4d { return new V4d(this.w, 1, this.y, this.x); }
  get wiyy(): V4d { return new V4d(this.w, 1, this.y, this.y); }
  get wiyz(): V4d { return new V4d(this.w, 1, this.y, this.z); }
  get wiyw(): V4d { return new V4d(this.w, 1, this.y, this.w); }
  get wiyo(): V4d { return new V4d(this.w, 1, this.y, 0); }
  get wiyi(): V4d { return new V4d(this.w, 1, this.y, 1); }
  get wizx(): V4d { return new V4d(this.w, 1, this.z, this.x); }
  get wizy(): V4d { return new V4d(this.w, 1, this.z, this.y); }
  get wizz(): V4d { return new V4d(this.w, 1, this.z, this.z); }
  get wizw(): V4d { return new V4d(this.w, 1, this.z, this.w); }
  get wizo(): V4d { return new V4d(this.w, 1, this.z, 0); }
  get wizi(): V4d { return new V4d(this.w, 1, this.z, 1); }
  get wiwx(): V4d { return new V4d(this.w, 1, this.w, this.x); }
  get wiwy(): V4d { return new V4d(this.w, 1, this.w, this.y); }
  get wiwz(): V4d { return new V4d(this.w, 1, this.w, this.z); }
  get wiww(): V4d { return new V4d(this.w, 1, this.w, this.w); }
  get wiwo(): V4d { return new V4d(this.w, 1, this.w, 0); }
  get wiwi(): V4d { return new V4d(this.w, 1, this.w, 1); }
  get wiox(): V4d { return new V4d(this.w, 1, 0, this.x); }
  get wioy(): V4d { return new V4d(this.w, 1, 0, this.y); }
  get wioz(): V4d { return new V4d(this.w, 1, 0, this.z); }
  get wiow(): V4d { return new V4d(this.w, 1, 0, this.w); }
  get wioo(): V4d { return new V4d(this.w, 1, 0, 0); }
  get wioi(): V4d { return new V4d(this.w, 1, 0, 1); }
  get wiix(): V4d { return new V4d(this.w, 1, 1, this.x); }
  get wiiy(): V4d { return new V4d(this.w, 1, 1, this.y); }
  get wiiz(): V4d { return new V4d(this.w, 1, 1, this.z); }
  get wiiw(): V4d { return new V4d(this.w, 1, 1, this.w); }
  get wiio(): V4d { return new V4d(this.w, 1, 1, 0); }
  get wiii(): V4d { return new V4d(this.w, 1, 1, 1); }
  get oxxx(): V4d { return new V4d(0, this.x, this.x, this.x); }
  get oxxy(): V4d { return new V4d(0, this.x, this.x, this.y); }
  get oxxz(): V4d { return new V4d(0, this.x, this.x, this.z); }
  get oxxw(): V4d { return new V4d(0, this.x, this.x, this.w); }
  get oxxo(): V4d { return new V4d(0, this.x, this.x, 0); }
  get oxxi(): V4d { return new V4d(0, this.x, this.x, 1); }
  get oxyx(): V4d { return new V4d(0, this.x, this.y, this.x); }
  get oxyy(): V4d { return new V4d(0, this.x, this.y, this.y); }
  get oxyz(): V4d { return new V4d(0, this.x, this.y, this.z); }
  get oxyw(): V4d { return new V4d(0, this.x, this.y, this.w); }
  get oxyo(): V4d { return new V4d(0, this.x, this.y, 0); }
  get oxyi(): V4d { return new V4d(0, this.x, this.y, 1); }
  get oxzx(): V4d { return new V4d(0, this.x, this.z, this.x); }
  get oxzy(): V4d { return new V4d(0, this.x, this.z, this.y); }
  get oxzz(): V4d { return new V4d(0, this.x, this.z, this.z); }
  get oxzw(): V4d { return new V4d(0, this.x, this.z, this.w); }
  get oxzo(): V4d { return new V4d(0, this.x, this.z, 0); }
  get oxzi(): V4d { return new V4d(0, this.x, this.z, 1); }
  get oxwx(): V4d { return new V4d(0, this.x, this.w, this.x); }
  get oxwy(): V4d { return new V4d(0, this.x, this.w, this.y); }
  get oxwz(): V4d { return new V4d(0, this.x, this.w, this.z); }
  get oxww(): V4d { return new V4d(0, this.x, this.w, this.w); }
  get oxwo(): V4d { return new V4d(0, this.x, this.w, 0); }
  get oxwi(): V4d { return new V4d(0, this.x, this.w, 1); }
  get oxox(): V4d { return new V4d(0, this.x, 0, this.x); }
  get oxoy(): V4d { return new V4d(0, this.x, 0, this.y); }
  get oxoz(): V4d { return new V4d(0, this.x, 0, this.z); }
  get oxow(): V4d { return new V4d(0, this.x, 0, this.w); }
  get oxoo(): V4d { return new V4d(0, this.x, 0, 0); }
  get oxoi(): V4d { return new V4d(0, this.x, 0, 1); }
  get oxix(): V4d { return new V4d(0, this.x, 1, this.x); }
  get oxiy(): V4d { return new V4d(0, this.x, 1, this.y); }
  get oxiz(): V4d { return new V4d(0, this.x, 1, this.z); }
  get oxiw(): V4d { return new V4d(0, this.x, 1, this.w); }
  get oxio(): V4d { return new V4d(0, this.x, 1, 0); }
  get oxii(): V4d { return new V4d(0, this.x, 1, 1); }
  get oyxx(): V4d { return new V4d(0, this.y, this.x, this.x); }
  get oyxy(): V4d { return new V4d(0, this.y, this.x, this.y); }
  get oyxz(): V4d { return new V4d(0, this.y, this.x, this.z); }
  get oyxw(): V4d { return new V4d(0, this.y, this.x, this.w); }
  get oyxo(): V4d { return new V4d(0, this.y, this.x, 0); }
  get oyxi(): V4d { return new V4d(0, this.y, this.x, 1); }
  get oyyx(): V4d { return new V4d(0, this.y, this.y, this.x); }
  get oyyy(): V4d { return new V4d(0, this.y, this.y, this.y); }
  get oyyz(): V4d { return new V4d(0, this.y, this.y, this.z); }
  get oyyw(): V4d { return new V4d(0, this.y, this.y, this.w); }
  get oyyo(): V4d { return new V4d(0, this.y, this.y, 0); }
  get oyyi(): V4d { return new V4d(0, this.y, this.y, 1); }
  get oyzx(): V4d { return new V4d(0, this.y, this.z, this.x); }
  get oyzy(): V4d { return new V4d(0, this.y, this.z, this.y); }
  get oyzz(): V4d { return new V4d(0, this.y, this.z, this.z); }
  get oyzw(): V4d { return new V4d(0, this.y, this.z, this.w); }
  get oyzo(): V4d { return new V4d(0, this.y, this.z, 0); }
  get oyzi(): V4d { return new V4d(0, this.y, this.z, 1); }
  get oywx(): V4d { return new V4d(0, this.y, this.w, this.x); }
  get oywy(): V4d { return new V4d(0, this.y, this.w, this.y); }
  get oywz(): V4d { return new V4d(0, this.y, this.w, this.z); }
  get oyww(): V4d { return new V4d(0, this.y, this.w, this.w); }
  get oywo(): V4d { return new V4d(0, this.y, this.w, 0); }
  get oywi(): V4d { return new V4d(0, this.y, this.w, 1); }
  get oyox(): V4d { return new V4d(0, this.y, 0, this.x); }
  get oyoy(): V4d { return new V4d(0, this.y, 0, this.y); }
  get oyoz(): V4d { return new V4d(0, this.y, 0, this.z); }
  get oyow(): V4d { return new V4d(0, this.y, 0, this.w); }
  get oyoo(): V4d { return new V4d(0, this.y, 0, 0); }
  get oyoi(): V4d { return new V4d(0, this.y, 0, 1); }
  get oyix(): V4d { return new V4d(0, this.y, 1, this.x); }
  get oyiy(): V4d { return new V4d(0, this.y, 1, this.y); }
  get oyiz(): V4d { return new V4d(0, this.y, 1, this.z); }
  get oyiw(): V4d { return new V4d(0, this.y, 1, this.w); }
  get oyio(): V4d { return new V4d(0, this.y, 1, 0); }
  get oyii(): V4d { return new V4d(0, this.y, 1, 1); }
  get ozxx(): V4d { return new V4d(0, this.z, this.x, this.x); }
  get ozxy(): V4d { return new V4d(0, this.z, this.x, this.y); }
  get ozxz(): V4d { return new V4d(0, this.z, this.x, this.z); }
  get ozxw(): V4d { return new V4d(0, this.z, this.x, this.w); }
  get ozxo(): V4d { return new V4d(0, this.z, this.x, 0); }
  get ozxi(): V4d { return new V4d(0, this.z, this.x, 1); }
  get ozyx(): V4d { return new V4d(0, this.z, this.y, this.x); }
  get ozyy(): V4d { return new V4d(0, this.z, this.y, this.y); }
  get ozyz(): V4d { return new V4d(0, this.z, this.y, this.z); }
  get ozyw(): V4d { return new V4d(0, this.z, this.y, this.w); }
  get ozyo(): V4d { return new V4d(0, this.z, this.y, 0); }
  get ozyi(): V4d { return new V4d(0, this.z, this.y, 1); }
  get ozzx(): V4d { return new V4d(0, this.z, this.z, this.x); }
  get ozzy(): V4d { return new V4d(0, this.z, this.z, this.y); }
  get ozzz(): V4d { return new V4d(0, this.z, this.z, this.z); }
  get ozzw(): V4d { return new V4d(0, this.z, this.z, this.w); }
  get ozzo(): V4d { return new V4d(0, this.z, this.z, 0); }
  get ozzi(): V4d { return new V4d(0, this.z, this.z, 1); }
  get ozwx(): V4d { return new V4d(0, this.z, this.w, this.x); }
  get ozwy(): V4d { return new V4d(0, this.z, this.w, this.y); }
  get ozwz(): V4d { return new V4d(0, this.z, this.w, this.z); }
  get ozww(): V4d { return new V4d(0, this.z, this.w, this.w); }
  get ozwo(): V4d { return new V4d(0, this.z, this.w, 0); }
  get ozwi(): V4d { return new V4d(0, this.z, this.w, 1); }
  get ozox(): V4d { return new V4d(0, this.z, 0, this.x); }
  get ozoy(): V4d { return new V4d(0, this.z, 0, this.y); }
  get ozoz(): V4d { return new V4d(0, this.z, 0, this.z); }
  get ozow(): V4d { return new V4d(0, this.z, 0, this.w); }
  get ozoo(): V4d { return new V4d(0, this.z, 0, 0); }
  get ozoi(): V4d { return new V4d(0, this.z, 0, 1); }
  get ozix(): V4d { return new V4d(0, this.z, 1, this.x); }
  get oziy(): V4d { return new V4d(0, this.z, 1, this.y); }
  get oziz(): V4d { return new V4d(0, this.z, 1, this.z); }
  get oziw(): V4d { return new V4d(0, this.z, 1, this.w); }
  get ozio(): V4d { return new V4d(0, this.z, 1, 0); }
  get ozii(): V4d { return new V4d(0, this.z, 1, 1); }
  get owxx(): V4d { return new V4d(0, this.w, this.x, this.x); }
  get owxy(): V4d { return new V4d(0, this.w, this.x, this.y); }
  get owxz(): V4d { return new V4d(0, this.w, this.x, this.z); }
  get owxw(): V4d { return new V4d(0, this.w, this.x, this.w); }
  get owxo(): V4d { return new V4d(0, this.w, this.x, 0); }
  get owxi(): V4d { return new V4d(0, this.w, this.x, 1); }
  get owyx(): V4d { return new V4d(0, this.w, this.y, this.x); }
  get owyy(): V4d { return new V4d(0, this.w, this.y, this.y); }
  get owyz(): V4d { return new V4d(0, this.w, this.y, this.z); }
  get owyw(): V4d { return new V4d(0, this.w, this.y, this.w); }
  get owyo(): V4d { return new V4d(0, this.w, this.y, 0); }
  get owyi(): V4d { return new V4d(0, this.w, this.y, 1); }
  get owzx(): V4d { return new V4d(0, this.w, this.z, this.x); }
  get owzy(): V4d { return new V4d(0, this.w, this.z, this.y); }
  get owzz(): V4d { return new V4d(0, this.w, this.z, this.z); }
  get owzw(): V4d { return new V4d(0, this.w, this.z, this.w); }
  get owzo(): V4d { return new V4d(0, this.w, this.z, 0); }
  get owzi(): V4d { return new V4d(0, this.w, this.z, 1); }
  get owwx(): V4d { return new V4d(0, this.w, this.w, this.x); }
  get owwy(): V4d { return new V4d(0, this.w, this.w, this.y); }
  get owwz(): V4d { return new V4d(0, this.w, this.w, this.z); }
  get owww(): V4d { return new V4d(0, this.w, this.w, this.w); }
  get owwo(): V4d { return new V4d(0, this.w, this.w, 0); }
  get owwi(): V4d { return new V4d(0, this.w, this.w, 1); }
  get owox(): V4d { return new V4d(0, this.w, 0, this.x); }
  get owoy(): V4d { return new V4d(0, this.w, 0, this.y); }
  get owoz(): V4d { return new V4d(0, this.w, 0, this.z); }
  get owow(): V4d { return new V4d(0, this.w, 0, this.w); }
  get owoo(): V4d { return new V4d(0, this.w, 0, 0); }
  get owoi(): V4d { return new V4d(0, this.w, 0, 1); }
  get owix(): V4d { return new V4d(0, this.w, 1, this.x); }
  get owiy(): V4d { return new V4d(0, this.w, 1, this.y); }
  get owiz(): V4d { return new V4d(0, this.w, 1, this.z); }
  get owiw(): V4d { return new V4d(0, this.w, 1, this.w); }
  get owio(): V4d { return new V4d(0, this.w, 1, 0); }
  get owii(): V4d { return new V4d(0, this.w, 1, 1); }
  get ooxx(): V4d { return new V4d(0, 0, this.x, this.x); }
  get ooxy(): V4d { return new V4d(0, 0, this.x, this.y); }
  get ooxz(): V4d { return new V4d(0, 0, this.x, this.z); }
  get ooxw(): V4d { return new V4d(0, 0, this.x, this.w); }
  get ooxo(): V4d { return new V4d(0, 0, this.x, 0); }
  get ooxi(): V4d { return new V4d(0, 0, this.x, 1); }
  get ooyx(): V4d { return new V4d(0, 0, this.y, this.x); }
  get ooyy(): V4d { return new V4d(0, 0, this.y, this.y); }
  get ooyz(): V4d { return new V4d(0, 0, this.y, this.z); }
  get ooyw(): V4d { return new V4d(0, 0, this.y, this.w); }
  get ooyo(): V4d { return new V4d(0, 0, this.y, 0); }
  get ooyi(): V4d { return new V4d(0, 0, this.y, 1); }
  get oozx(): V4d { return new V4d(0, 0, this.z, this.x); }
  get oozy(): V4d { return new V4d(0, 0, this.z, this.y); }
  get oozz(): V4d { return new V4d(0, 0, this.z, this.z); }
  get oozw(): V4d { return new V4d(0, 0, this.z, this.w); }
  get oozo(): V4d { return new V4d(0, 0, this.z, 0); }
  get oozi(): V4d { return new V4d(0, 0, this.z, 1); }
  get oowx(): V4d { return new V4d(0, 0, this.w, this.x); }
  get oowy(): V4d { return new V4d(0, 0, this.w, this.y); }
  get oowz(): V4d { return new V4d(0, 0, this.w, this.z); }
  get ooww(): V4d { return new V4d(0, 0, this.w, this.w); }
  get oowo(): V4d { return new V4d(0, 0, this.w, 0); }
  get oowi(): V4d { return new V4d(0, 0, this.w, 1); }
  get ooox(): V4d { return new V4d(0, 0, 0, this.x); }
  get oooy(): V4d { return new V4d(0, 0, 0, this.y); }
  get oooz(): V4d { return new V4d(0, 0, 0, this.z); }
  get ooow(): V4d { return new V4d(0, 0, 0, this.w); }
  get ooix(): V4d { return new V4d(0, 0, 1, this.x); }
  get ooiy(): V4d { return new V4d(0, 0, 1, this.y); }
  get ooiz(): V4d { return new V4d(0, 0, 1, this.z); }
  get ooiw(): V4d { return new V4d(0, 0, 1, this.w); }
  get oixx(): V4d { return new V4d(0, 1, this.x, this.x); }
  get oixy(): V4d { return new V4d(0, 1, this.x, this.y); }
  get oixz(): V4d { return new V4d(0, 1, this.x, this.z); }
  get oixw(): V4d { return new V4d(0, 1, this.x, this.w); }
  get oixo(): V4d { return new V4d(0, 1, this.x, 0); }
  get oixi(): V4d { return new V4d(0, 1, this.x, 1); }
  get oiyx(): V4d { return new V4d(0, 1, this.y, this.x); }
  get oiyy(): V4d { return new V4d(0, 1, this.y, this.y); }
  get oiyz(): V4d { return new V4d(0, 1, this.y, this.z); }
  get oiyw(): V4d { return new V4d(0, 1, this.y, this.w); }
  get oiyo(): V4d { return new V4d(0, 1, this.y, 0); }
  get oiyi(): V4d { return new V4d(0, 1, this.y, 1); }
  get oizx(): V4d { return new V4d(0, 1, this.z, this.x); }
  get oizy(): V4d { return new V4d(0, 1, this.z, this.y); }
  get oizz(): V4d { return new V4d(0, 1, this.z, this.z); }
  get oizw(): V4d { return new V4d(0, 1, this.z, this.w); }
  get oizo(): V4d { return new V4d(0, 1, this.z, 0); }
  get oizi(): V4d { return new V4d(0, 1, this.z, 1); }
  get oiwx(): V4d { return new V4d(0, 1, this.w, this.x); }
  get oiwy(): V4d { return new V4d(0, 1, this.w, this.y); }
  get oiwz(): V4d { return new V4d(0, 1, this.w, this.z); }
  get oiww(): V4d { return new V4d(0, 1, this.w, this.w); }
  get oiwo(): V4d { return new V4d(0, 1, this.w, 0); }
  get oiwi(): V4d { return new V4d(0, 1, this.w, 1); }
  get oiox(): V4d { return new V4d(0, 1, 0, this.x); }
  get oioy(): V4d { return new V4d(0, 1, 0, this.y); }
  get oioz(): V4d { return new V4d(0, 1, 0, this.z); }
  get oiow(): V4d { return new V4d(0, 1, 0, this.w); }
  get oiix(): V4d { return new V4d(0, 1, 1, this.x); }
  get oiiy(): V4d { return new V4d(0, 1, 1, this.y); }
  get oiiz(): V4d { return new V4d(0, 1, 1, this.z); }
  get oiiw(): V4d { return new V4d(0, 1, 1, this.w); }
  get ixxx(): V4d { return new V4d(1, this.x, this.x, this.x); }
  get ixxy(): V4d { return new V4d(1, this.x, this.x, this.y); }
  get ixxz(): V4d { return new V4d(1, this.x, this.x, this.z); }
  get ixxw(): V4d { return new V4d(1, this.x, this.x, this.w); }
  get ixxo(): V4d { return new V4d(1, this.x, this.x, 0); }
  get ixxi(): V4d { return new V4d(1, this.x, this.x, 1); }
  get ixyx(): V4d { return new V4d(1, this.x, this.y, this.x); }
  get ixyy(): V4d { return new V4d(1, this.x, this.y, this.y); }
  get ixyz(): V4d { return new V4d(1, this.x, this.y, this.z); }
  get ixyw(): V4d { return new V4d(1, this.x, this.y, this.w); }
  get ixyo(): V4d { return new V4d(1, this.x, this.y, 0); }
  get ixyi(): V4d { return new V4d(1, this.x, this.y, 1); }
  get ixzx(): V4d { return new V4d(1, this.x, this.z, this.x); }
  get ixzy(): V4d { return new V4d(1, this.x, this.z, this.y); }
  get ixzz(): V4d { return new V4d(1, this.x, this.z, this.z); }
  get ixzw(): V4d { return new V4d(1, this.x, this.z, this.w); }
  get ixzo(): V4d { return new V4d(1, this.x, this.z, 0); }
  get ixzi(): V4d { return new V4d(1, this.x, this.z, 1); }
  get ixwx(): V4d { return new V4d(1, this.x, this.w, this.x); }
  get ixwy(): V4d { return new V4d(1, this.x, this.w, this.y); }
  get ixwz(): V4d { return new V4d(1, this.x, this.w, this.z); }
  get ixww(): V4d { return new V4d(1, this.x, this.w, this.w); }
  get ixwo(): V4d { return new V4d(1, this.x, this.w, 0); }
  get ixwi(): V4d { return new V4d(1, this.x, this.w, 1); }
  get ixox(): V4d { return new V4d(1, this.x, 0, this.x); }
  get ixoy(): V4d { return new V4d(1, this.x, 0, this.y); }
  get ixoz(): V4d { return new V4d(1, this.x, 0, this.z); }
  get ixow(): V4d { return new V4d(1, this.x, 0, this.w); }
  get ixoo(): V4d { return new V4d(1, this.x, 0, 0); }
  get ixoi(): V4d { return new V4d(1, this.x, 0, 1); }
  get ixix(): V4d { return new V4d(1, this.x, 1, this.x); }
  get ixiy(): V4d { return new V4d(1, this.x, 1, this.y); }
  get ixiz(): V4d { return new V4d(1, this.x, 1, this.z); }
  get ixiw(): V4d { return new V4d(1, this.x, 1, this.w); }
  get ixio(): V4d { return new V4d(1, this.x, 1, 0); }
  get ixii(): V4d { return new V4d(1, this.x, 1, 1); }
  get iyxx(): V4d { return new V4d(1, this.y, this.x, this.x); }
  get iyxy(): V4d { return new V4d(1, this.y, this.x, this.y); }
  get iyxz(): V4d { return new V4d(1, this.y, this.x, this.z); }
  get iyxw(): V4d { return new V4d(1, this.y, this.x, this.w); }
  get iyxo(): V4d { return new V4d(1, this.y, this.x, 0); }
  get iyxi(): V4d { return new V4d(1, this.y, this.x, 1); }
  get iyyx(): V4d { return new V4d(1, this.y, this.y, this.x); }
  get iyyy(): V4d { return new V4d(1, this.y, this.y, this.y); }
  get iyyz(): V4d { return new V4d(1, this.y, this.y, this.z); }
  get iyyw(): V4d { return new V4d(1, this.y, this.y, this.w); }
  get iyyo(): V4d { return new V4d(1, this.y, this.y, 0); }
  get iyyi(): V4d { return new V4d(1, this.y, this.y, 1); }
  get iyzx(): V4d { return new V4d(1, this.y, this.z, this.x); }
  get iyzy(): V4d { return new V4d(1, this.y, this.z, this.y); }
  get iyzz(): V4d { return new V4d(1, this.y, this.z, this.z); }
  get iyzw(): V4d { return new V4d(1, this.y, this.z, this.w); }
  get iyzo(): V4d { return new V4d(1, this.y, this.z, 0); }
  get iyzi(): V4d { return new V4d(1, this.y, this.z, 1); }
  get iywx(): V4d { return new V4d(1, this.y, this.w, this.x); }
  get iywy(): V4d { return new V4d(1, this.y, this.w, this.y); }
  get iywz(): V4d { return new V4d(1, this.y, this.w, this.z); }
  get iyww(): V4d { return new V4d(1, this.y, this.w, this.w); }
  get iywo(): V4d { return new V4d(1, this.y, this.w, 0); }
  get iywi(): V4d { return new V4d(1, this.y, this.w, 1); }
  get iyox(): V4d { return new V4d(1, this.y, 0, this.x); }
  get iyoy(): V4d { return new V4d(1, this.y, 0, this.y); }
  get iyoz(): V4d { return new V4d(1, this.y, 0, this.z); }
  get iyow(): V4d { return new V4d(1, this.y, 0, this.w); }
  get iyoo(): V4d { return new V4d(1, this.y, 0, 0); }
  get iyoi(): V4d { return new V4d(1, this.y, 0, 1); }
  get iyix(): V4d { return new V4d(1, this.y, 1, this.x); }
  get iyiy(): V4d { return new V4d(1, this.y, 1, this.y); }
  get iyiz(): V4d { return new V4d(1, this.y, 1, this.z); }
  get iyiw(): V4d { return new V4d(1, this.y, 1, this.w); }
  get iyio(): V4d { return new V4d(1, this.y, 1, 0); }
  get iyii(): V4d { return new V4d(1, this.y, 1, 1); }
  get izxx(): V4d { return new V4d(1, this.z, this.x, this.x); }
  get izxy(): V4d { return new V4d(1, this.z, this.x, this.y); }
  get izxz(): V4d { return new V4d(1, this.z, this.x, this.z); }
  get izxw(): V4d { return new V4d(1, this.z, this.x, this.w); }
  get izxo(): V4d { return new V4d(1, this.z, this.x, 0); }
  get izxi(): V4d { return new V4d(1, this.z, this.x, 1); }
  get izyx(): V4d { return new V4d(1, this.z, this.y, this.x); }
  get izyy(): V4d { return new V4d(1, this.z, this.y, this.y); }
  get izyz(): V4d { return new V4d(1, this.z, this.y, this.z); }
  get izyw(): V4d { return new V4d(1, this.z, this.y, this.w); }
  get izyo(): V4d { return new V4d(1, this.z, this.y, 0); }
  get izyi(): V4d { return new V4d(1, this.z, this.y, 1); }
  get izzx(): V4d { return new V4d(1, this.z, this.z, this.x); }
  get izzy(): V4d { return new V4d(1, this.z, this.z, this.y); }
  get izzz(): V4d { return new V4d(1, this.z, this.z, this.z); }
  get izzw(): V4d { return new V4d(1, this.z, this.z, this.w); }
  get izzo(): V4d { return new V4d(1, this.z, this.z, 0); }
  get izzi(): V4d { return new V4d(1, this.z, this.z, 1); }
  get izwx(): V4d { return new V4d(1, this.z, this.w, this.x); }
  get izwy(): V4d { return new V4d(1, this.z, this.w, this.y); }
  get izwz(): V4d { return new V4d(1, this.z, this.w, this.z); }
  get izww(): V4d { return new V4d(1, this.z, this.w, this.w); }
  get izwo(): V4d { return new V4d(1, this.z, this.w, 0); }
  get izwi(): V4d { return new V4d(1, this.z, this.w, 1); }
  get izox(): V4d { return new V4d(1, this.z, 0, this.x); }
  get izoy(): V4d { return new V4d(1, this.z, 0, this.y); }
  get izoz(): V4d { return new V4d(1, this.z, 0, this.z); }
  get izow(): V4d { return new V4d(1, this.z, 0, this.w); }
  get izoo(): V4d { return new V4d(1, this.z, 0, 0); }
  get izoi(): V4d { return new V4d(1, this.z, 0, 1); }
  get izix(): V4d { return new V4d(1, this.z, 1, this.x); }
  get iziy(): V4d { return new V4d(1, this.z, 1, this.y); }
  get iziz(): V4d { return new V4d(1, this.z, 1, this.z); }
  get iziw(): V4d { return new V4d(1, this.z, 1, this.w); }
  get izio(): V4d { return new V4d(1, this.z, 1, 0); }
  get izii(): V4d { return new V4d(1, this.z, 1, 1); }
  get iwxx(): V4d { return new V4d(1, this.w, this.x, this.x); }
  get iwxy(): V4d { return new V4d(1, this.w, this.x, this.y); }
  get iwxz(): V4d { return new V4d(1, this.w, this.x, this.z); }
  get iwxw(): V4d { return new V4d(1, this.w, this.x, this.w); }
  get iwxo(): V4d { return new V4d(1, this.w, this.x, 0); }
  get iwxi(): V4d { return new V4d(1, this.w, this.x, 1); }
  get iwyx(): V4d { return new V4d(1, this.w, this.y, this.x); }
  get iwyy(): V4d { return new V4d(1, this.w, this.y, this.y); }
  get iwyz(): V4d { return new V4d(1, this.w, this.y, this.z); }
  get iwyw(): V4d { return new V4d(1, this.w, this.y, this.w); }
  get iwyo(): V4d { return new V4d(1, this.w, this.y, 0); }
  get iwyi(): V4d { return new V4d(1, this.w, this.y, 1); }
  get iwzx(): V4d { return new V4d(1, this.w, this.z, this.x); }
  get iwzy(): V4d { return new V4d(1, this.w, this.z, this.y); }
  get iwzz(): V4d { return new V4d(1, this.w, this.z, this.z); }
  get iwzw(): V4d { return new V4d(1, this.w, this.z, this.w); }
  get iwzo(): V4d { return new V4d(1, this.w, this.z, 0); }
  get iwzi(): V4d { return new V4d(1, this.w, this.z, 1); }
  get iwwx(): V4d { return new V4d(1, this.w, this.w, this.x); }
  get iwwy(): V4d { return new V4d(1, this.w, this.w, this.y); }
  get iwwz(): V4d { return new V4d(1, this.w, this.w, this.z); }
  get iwww(): V4d { return new V4d(1, this.w, this.w, this.w); }
  get iwwo(): V4d { return new V4d(1, this.w, this.w, 0); }
  get iwwi(): V4d { return new V4d(1, this.w, this.w, 1); }
  get iwox(): V4d { return new V4d(1, this.w, 0, this.x); }
  get iwoy(): V4d { return new V4d(1, this.w, 0, this.y); }
  get iwoz(): V4d { return new V4d(1, this.w, 0, this.z); }
  get iwow(): V4d { return new V4d(1, this.w, 0, this.w); }
  get iwoo(): V4d { return new V4d(1, this.w, 0, 0); }
  get iwoi(): V4d { return new V4d(1, this.w, 0, 1); }
  get iwix(): V4d { return new V4d(1, this.w, 1, this.x); }
  get iwiy(): V4d { return new V4d(1, this.w, 1, this.y); }
  get iwiz(): V4d { return new V4d(1, this.w, 1, this.z); }
  get iwiw(): V4d { return new V4d(1, this.w, 1, this.w); }
  get iwio(): V4d { return new V4d(1, this.w, 1, 0); }
  get iwii(): V4d { return new V4d(1, this.w, 1, 1); }
  get ioxx(): V4d { return new V4d(1, 0, this.x, this.x); }
  get ioxy(): V4d { return new V4d(1, 0, this.x, this.y); }
  get ioxz(): V4d { return new V4d(1, 0, this.x, this.z); }
  get ioxw(): V4d { return new V4d(1, 0, this.x, this.w); }
  get ioxo(): V4d { return new V4d(1, 0, this.x, 0); }
  get ioxi(): V4d { return new V4d(1, 0, this.x, 1); }
  get ioyx(): V4d { return new V4d(1, 0, this.y, this.x); }
  get ioyy(): V4d { return new V4d(1, 0, this.y, this.y); }
  get ioyz(): V4d { return new V4d(1, 0, this.y, this.z); }
  get ioyw(): V4d { return new V4d(1, 0, this.y, this.w); }
  get ioyo(): V4d { return new V4d(1, 0, this.y, 0); }
  get ioyi(): V4d { return new V4d(1, 0, this.y, 1); }
  get iozx(): V4d { return new V4d(1, 0, this.z, this.x); }
  get iozy(): V4d { return new V4d(1, 0, this.z, this.y); }
  get iozz(): V4d { return new V4d(1, 0, this.z, this.z); }
  get iozw(): V4d { return new V4d(1, 0, this.z, this.w); }
  get iozo(): V4d { return new V4d(1, 0, this.z, 0); }
  get iozi(): V4d { return new V4d(1, 0, this.z, 1); }
  get iowx(): V4d { return new V4d(1, 0, this.w, this.x); }
  get iowy(): V4d { return new V4d(1, 0, this.w, this.y); }
  get iowz(): V4d { return new V4d(1, 0, this.w, this.z); }
  get ioww(): V4d { return new V4d(1, 0, this.w, this.w); }
  get iowo(): V4d { return new V4d(1, 0, this.w, 0); }
  get iowi(): V4d { return new V4d(1, 0, this.w, 1); }
  get ioox(): V4d { return new V4d(1, 0, 0, this.x); }
  get iooy(): V4d { return new V4d(1, 0, 0, this.y); }
  get iooz(): V4d { return new V4d(1, 0, 0, this.z); }
  get ioow(): V4d { return new V4d(1, 0, 0, this.w); }
  get ioix(): V4d { return new V4d(1, 0, 1, this.x); }
  get ioiy(): V4d { return new V4d(1, 0, 1, this.y); }
  get ioiz(): V4d { return new V4d(1, 0, 1, this.z); }
  get ioiw(): V4d { return new V4d(1, 0, 1, this.w); }
  get iixx(): V4d { return new V4d(1, 1, this.x, this.x); }
  get iixy(): V4d { return new V4d(1, 1, this.x, this.y); }
  get iixz(): V4d { return new V4d(1, 1, this.x, this.z); }
  get iixw(): V4d { return new V4d(1, 1, this.x, this.w); }
  get iixo(): V4d { return new V4d(1, 1, this.x, 0); }
  get iixi(): V4d { return new V4d(1, 1, this.x, 1); }
  get iiyx(): V4d { return new V4d(1, 1, this.y, this.x); }
  get iiyy(): V4d { return new V4d(1, 1, this.y, this.y); }
  get iiyz(): V4d { return new V4d(1, 1, this.y, this.z); }
  get iiyw(): V4d { return new V4d(1, 1, this.y, this.w); }
  get iiyo(): V4d { return new V4d(1, 1, this.y, 0); }
  get iiyi(): V4d { return new V4d(1, 1, this.y, 1); }
  get iizx(): V4d { return new V4d(1, 1, this.z, this.x); }
  get iizy(): V4d { return new V4d(1, 1, this.z, this.y); }
  get iizz(): V4d { return new V4d(1, 1, this.z, this.z); }
  get iizw(): V4d { return new V4d(1, 1, this.z, this.w); }
  get iizo(): V4d { return new V4d(1, 1, this.z, 0); }
  get iizi(): V4d { return new V4d(1, 1, this.z, 1); }
  get iiwx(): V4d { return new V4d(1, 1, this.w, this.x); }
  get iiwy(): V4d { return new V4d(1, 1, this.w, this.y); }
  get iiwz(): V4d { return new V4d(1, 1, this.w, this.z); }
  get iiww(): V4d { return new V4d(1, 1, this.w, this.w); }
  get iiwo(): V4d { return new V4d(1, 1, this.w, 0); }
  get iiwi(): V4d { return new V4d(1, 1, this.w, 1); }
  get iiox(): V4d { return new V4d(1, 1, 0, this.x); }
  get iioy(): V4d { return new V4d(1, 1, 0, this.y); }
  get iioz(): V4d { return new V4d(1, 1, 0, this.z); }
  get iiow(): V4d { return new V4d(1, 1, 0, this.w); }
  get iiix(): V4d { return new V4d(1, 1, 1, this.x); }
  get iiiy(): V4d { return new V4d(1, 1, 1, this.y); }
  get iiiz(): V4d { return new V4d(1, 1, 1, this.z); }
  get iiiw(): V4d { return new V4d(1, 1, 1, this.w); }
  get xxxn(): V4d { return new V4d(this.x, this.x, this.x, -1); }
  get xxyn(): V4d { return new V4d(this.x, this.x, this.y, -1); }
  get xxzn(): V4d { return new V4d(this.x, this.x, this.z, -1); }
  get xxwn(): V4d { return new V4d(this.x, this.x, this.w, -1); }
  get xxnx(): V4d { return new V4d(this.x, this.x, -1, this.x); }
  get xxny(): V4d { return new V4d(this.x, this.x, -1, this.y); }
  get xxnz(): V4d { return new V4d(this.x, this.x, -1, this.z); }
  get xxnw(): V4d { return new V4d(this.x, this.x, -1, this.w); }
  get xxnn(): V4d { return new V4d(this.x, this.x, -1, -1); }
  get xxno(): V4d { return new V4d(this.x, this.x, -1, 0); }
  get xxnp(): V4d { return new V4d(this.x, this.x, -1, 1); }
  get xxon(): V4d { return new V4d(this.x, this.x, 0, -1); }
  get xxpn(): V4d { return new V4d(this.x, this.x, 1, -1); }
  get xyxn(): V4d { return new V4d(this.x, this.y, this.x, -1); }
  get xyyn(): V4d { return new V4d(this.x, this.y, this.y, -1); }
  get xyzn(): V4d { return new V4d(this.x, this.y, this.z, -1); }
  get xywn(): V4d { return new V4d(this.x, this.y, this.w, -1); }
  get xynx(): V4d { return new V4d(this.x, this.y, -1, this.x); }
  get xyny(): V4d { return new V4d(this.x, this.y, -1, this.y); }
  get xynz(): V4d { return new V4d(this.x, this.y, -1, this.z); }
  get xynw(): V4d { return new V4d(this.x, this.y, -1, this.w); }
  get xynn(): V4d { return new V4d(this.x, this.y, -1, -1); }
  get xyno(): V4d { return new V4d(this.x, this.y, -1, 0); }
  get xynp(): V4d { return new V4d(this.x, this.y, -1, 1); }
  get xyon(): V4d { return new V4d(this.x, this.y, 0, -1); }
  get xypn(): V4d { return new V4d(this.x, this.y, 1, -1); }
  get xzxn(): V4d { return new V4d(this.x, this.z, this.x, -1); }
  get xzyn(): V4d { return new V4d(this.x, this.z, this.y, -1); }
  get xzzn(): V4d { return new V4d(this.x, this.z, this.z, -1); }
  get xzwn(): V4d { return new V4d(this.x, this.z, this.w, -1); }
  get xznx(): V4d { return new V4d(this.x, this.z, -1, this.x); }
  get xzny(): V4d { return new V4d(this.x, this.z, -1, this.y); }
  get xznz(): V4d { return new V4d(this.x, this.z, -1, this.z); }
  get xznw(): V4d { return new V4d(this.x, this.z, -1, this.w); }
  get xznn(): V4d { return new V4d(this.x, this.z, -1, -1); }
  get xzno(): V4d { return new V4d(this.x, this.z, -1, 0); }
  get xznp(): V4d { return new V4d(this.x, this.z, -1, 1); }
  get xzon(): V4d { return new V4d(this.x, this.z, 0, -1); }
  get xzpn(): V4d { return new V4d(this.x, this.z, 1, -1); }
  get xwxn(): V4d { return new V4d(this.x, this.w, this.x, -1); }
  get xwyn(): V4d { return new V4d(this.x, this.w, this.y, -1); }
  get xwzn(): V4d { return new V4d(this.x, this.w, this.z, -1); }
  get xwwn(): V4d { return new V4d(this.x, this.w, this.w, -1); }
  get xwnx(): V4d { return new V4d(this.x, this.w, -1, this.x); }
  get xwny(): V4d { return new V4d(this.x, this.w, -1, this.y); }
  get xwnz(): V4d { return new V4d(this.x, this.w, -1, this.z); }
  get xwnw(): V4d { return new V4d(this.x, this.w, -1, this.w); }
  get xwnn(): V4d { return new V4d(this.x, this.w, -1, -1); }
  get xwno(): V4d { return new V4d(this.x, this.w, -1, 0); }
  get xwnp(): V4d { return new V4d(this.x, this.w, -1, 1); }
  get xwon(): V4d { return new V4d(this.x, this.w, 0, -1); }
  get xwpn(): V4d { return new V4d(this.x, this.w, 1, -1); }
  get xnxx(): V4d { return new V4d(this.x, -1, this.x, this.x); }
  get xnxy(): V4d { return new V4d(this.x, -1, this.x, this.y); }
  get xnxz(): V4d { return new V4d(this.x, -1, this.x, this.z); }
  get xnxw(): V4d { return new V4d(this.x, -1, this.x, this.w); }
  get xnxn(): V4d { return new V4d(this.x, -1, this.x, -1); }
  get xnxo(): V4d { return new V4d(this.x, -1, this.x, 0); }
  get xnxp(): V4d { return new V4d(this.x, -1, this.x, 1); }
  get xnyx(): V4d { return new V4d(this.x, -1, this.y, this.x); }
  get xnyy(): V4d { return new V4d(this.x, -1, this.y, this.y); }
  get xnyz(): V4d { return new V4d(this.x, -1, this.y, this.z); }
  get xnyw(): V4d { return new V4d(this.x, -1, this.y, this.w); }
  get xnyn(): V4d { return new V4d(this.x, -1, this.y, -1); }
  get xnyo(): V4d { return new V4d(this.x, -1, this.y, 0); }
  get xnyp(): V4d { return new V4d(this.x, -1, this.y, 1); }
  get xnzx(): V4d { return new V4d(this.x, -1, this.z, this.x); }
  get xnzy(): V4d { return new V4d(this.x, -1, this.z, this.y); }
  get xnzz(): V4d { return new V4d(this.x, -1, this.z, this.z); }
  get xnzw(): V4d { return new V4d(this.x, -1, this.z, this.w); }
  get xnzn(): V4d { return new V4d(this.x, -1, this.z, -1); }
  get xnzo(): V4d { return new V4d(this.x, -1, this.z, 0); }
  get xnzp(): V4d { return new V4d(this.x, -1, this.z, 1); }
  get xnwx(): V4d { return new V4d(this.x, -1, this.w, this.x); }
  get xnwy(): V4d { return new V4d(this.x, -1, this.w, this.y); }
  get xnwz(): V4d { return new V4d(this.x, -1, this.w, this.z); }
  get xnww(): V4d { return new V4d(this.x, -1, this.w, this.w); }
  get xnwn(): V4d { return new V4d(this.x, -1, this.w, -1); }
  get xnwo(): V4d { return new V4d(this.x, -1, this.w, 0); }
  get xnwp(): V4d { return new V4d(this.x, -1, this.w, 1); }
  get xnnx(): V4d { return new V4d(this.x, -1, -1, this.x); }
  get xnny(): V4d { return new V4d(this.x, -1, -1, this.y); }
  get xnnz(): V4d { return new V4d(this.x, -1, -1, this.z); }
  get xnnw(): V4d { return new V4d(this.x, -1, -1, this.w); }
  get xnnn(): V4d { return new V4d(this.x, -1, -1, -1); }
  get xnno(): V4d { return new V4d(this.x, -1, -1, 0); }
  get xnnp(): V4d { return new V4d(this.x, -1, -1, 1); }
  get xnox(): V4d { return new V4d(this.x, -1, 0, this.x); }
  get xnoy(): V4d { return new V4d(this.x, -1, 0, this.y); }
  get xnoz(): V4d { return new V4d(this.x, -1, 0, this.z); }
  get xnow(): V4d { return new V4d(this.x, -1, 0, this.w); }
  get xnon(): V4d { return new V4d(this.x, -1, 0, -1); }
  get xnoo(): V4d { return new V4d(this.x, -1, 0, 0); }
  get xnop(): V4d { return new V4d(this.x, -1, 0, 1); }
  get xnpx(): V4d { return new V4d(this.x, -1, 1, this.x); }
  get xnpy(): V4d { return new V4d(this.x, -1, 1, this.y); }
  get xnpz(): V4d { return new V4d(this.x, -1, 1, this.z); }
  get xnpw(): V4d { return new V4d(this.x, -1, 1, this.w); }
  get xnpn(): V4d { return new V4d(this.x, -1, 1, -1); }
  get xnpo(): V4d { return new V4d(this.x, -1, 1, 0); }
  get xnpp(): V4d { return new V4d(this.x, -1, 1, 1); }
  get xoxn(): V4d { return new V4d(this.x, 0, this.x, -1); }
  get xoyn(): V4d { return new V4d(this.x, 0, this.y, -1); }
  get xozn(): V4d { return new V4d(this.x, 0, this.z, -1); }
  get xown(): V4d { return new V4d(this.x, 0, this.w, -1); }
  get xonx(): V4d { return new V4d(this.x, 0, -1, this.x); }
  get xony(): V4d { return new V4d(this.x, 0, -1, this.y); }
  get xonz(): V4d { return new V4d(this.x, 0, -1, this.z); }
  get xonw(): V4d { return new V4d(this.x, 0, -1, this.w); }
  get xonn(): V4d { return new V4d(this.x, 0, -1, -1); }
  get xono(): V4d { return new V4d(this.x, 0, -1, 0); }
  get xonp(): V4d { return new V4d(this.x, 0, -1, 1); }
  get xoon(): V4d { return new V4d(this.x, 0, 0, -1); }
  get xopn(): V4d { return new V4d(this.x, 0, 1, -1); }
  get xpxn(): V4d { return new V4d(this.x, 1, this.x, -1); }
  get xpyn(): V4d { return new V4d(this.x, 1, this.y, -1); }
  get xpzn(): V4d { return new V4d(this.x, 1, this.z, -1); }
  get xpwn(): V4d { return new V4d(this.x, 1, this.w, -1); }
  get xpnx(): V4d { return new V4d(this.x, 1, -1, this.x); }
  get xpny(): V4d { return new V4d(this.x, 1, -1, this.y); }
  get xpnz(): V4d { return new V4d(this.x, 1, -1, this.z); }
  get xpnw(): V4d { return new V4d(this.x, 1, -1, this.w); }
  get xpnn(): V4d { return new V4d(this.x, 1, -1, -1); }
  get xpno(): V4d { return new V4d(this.x, 1, -1, 0); }
  get xpnp(): V4d { return new V4d(this.x, 1, -1, 1); }
  get xpon(): V4d { return new V4d(this.x, 1, 0, -1); }
  get xppn(): V4d { return new V4d(this.x, 1, 1, -1); }
  get yxxn(): V4d { return new V4d(this.y, this.x, this.x, -1); }
  get yxyn(): V4d { return new V4d(this.y, this.x, this.y, -1); }
  get yxzn(): V4d { return new V4d(this.y, this.x, this.z, -1); }
  get yxwn(): V4d { return new V4d(this.y, this.x, this.w, -1); }
  get yxnx(): V4d { return new V4d(this.y, this.x, -1, this.x); }
  get yxny(): V4d { return new V4d(this.y, this.x, -1, this.y); }
  get yxnz(): V4d { return new V4d(this.y, this.x, -1, this.z); }
  get yxnw(): V4d { return new V4d(this.y, this.x, -1, this.w); }
  get yxnn(): V4d { return new V4d(this.y, this.x, -1, -1); }
  get yxno(): V4d { return new V4d(this.y, this.x, -1, 0); }
  get yxnp(): V4d { return new V4d(this.y, this.x, -1, 1); }
  get yxon(): V4d { return new V4d(this.y, this.x, 0, -1); }
  get yxpn(): V4d { return new V4d(this.y, this.x, 1, -1); }
  get yyxn(): V4d { return new V4d(this.y, this.y, this.x, -1); }
  get yyyn(): V4d { return new V4d(this.y, this.y, this.y, -1); }
  get yyzn(): V4d { return new V4d(this.y, this.y, this.z, -1); }
  get yywn(): V4d { return new V4d(this.y, this.y, this.w, -1); }
  get yynx(): V4d { return new V4d(this.y, this.y, -1, this.x); }
  get yyny(): V4d { return new V4d(this.y, this.y, -1, this.y); }
  get yynz(): V4d { return new V4d(this.y, this.y, -1, this.z); }
  get yynw(): V4d { return new V4d(this.y, this.y, -1, this.w); }
  get yynn(): V4d { return new V4d(this.y, this.y, -1, -1); }
  get yyno(): V4d { return new V4d(this.y, this.y, -1, 0); }
  get yynp(): V4d { return new V4d(this.y, this.y, -1, 1); }
  get yyon(): V4d { return new V4d(this.y, this.y, 0, -1); }
  get yypn(): V4d { return new V4d(this.y, this.y, 1, -1); }
  get yzxn(): V4d { return new V4d(this.y, this.z, this.x, -1); }
  get yzyn(): V4d { return new V4d(this.y, this.z, this.y, -1); }
  get yzzn(): V4d { return new V4d(this.y, this.z, this.z, -1); }
  get yzwn(): V4d { return new V4d(this.y, this.z, this.w, -1); }
  get yznx(): V4d { return new V4d(this.y, this.z, -1, this.x); }
  get yzny(): V4d { return new V4d(this.y, this.z, -1, this.y); }
  get yznz(): V4d { return new V4d(this.y, this.z, -1, this.z); }
  get yznw(): V4d { return new V4d(this.y, this.z, -1, this.w); }
  get yznn(): V4d { return new V4d(this.y, this.z, -1, -1); }
  get yzno(): V4d { return new V4d(this.y, this.z, -1, 0); }
  get yznp(): V4d { return new V4d(this.y, this.z, -1, 1); }
  get yzon(): V4d { return new V4d(this.y, this.z, 0, -1); }
  get yzpn(): V4d { return new V4d(this.y, this.z, 1, -1); }
  get ywxn(): V4d { return new V4d(this.y, this.w, this.x, -1); }
  get ywyn(): V4d { return new V4d(this.y, this.w, this.y, -1); }
  get ywzn(): V4d { return new V4d(this.y, this.w, this.z, -1); }
  get ywwn(): V4d { return new V4d(this.y, this.w, this.w, -1); }
  get ywnx(): V4d { return new V4d(this.y, this.w, -1, this.x); }
  get ywny(): V4d { return new V4d(this.y, this.w, -1, this.y); }
  get ywnz(): V4d { return new V4d(this.y, this.w, -1, this.z); }
  get ywnw(): V4d { return new V4d(this.y, this.w, -1, this.w); }
  get ywnn(): V4d { return new V4d(this.y, this.w, -1, -1); }
  get ywno(): V4d { return new V4d(this.y, this.w, -1, 0); }
  get ywnp(): V4d { return new V4d(this.y, this.w, -1, 1); }
  get ywon(): V4d { return new V4d(this.y, this.w, 0, -1); }
  get ywpn(): V4d { return new V4d(this.y, this.w, 1, -1); }
  get ynxx(): V4d { return new V4d(this.y, -1, this.x, this.x); }
  get ynxy(): V4d { return new V4d(this.y, -1, this.x, this.y); }
  get ynxz(): V4d { return new V4d(this.y, -1, this.x, this.z); }
  get ynxw(): V4d { return new V4d(this.y, -1, this.x, this.w); }
  get ynxn(): V4d { return new V4d(this.y, -1, this.x, -1); }
  get ynxo(): V4d { return new V4d(this.y, -1, this.x, 0); }
  get ynxp(): V4d { return new V4d(this.y, -1, this.x, 1); }
  get ynyx(): V4d { return new V4d(this.y, -1, this.y, this.x); }
  get ynyy(): V4d { return new V4d(this.y, -1, this.y, this.y); }
  get ynyz(): V4d { return new V4d(this.y, -1, this.y, this.z); }
  get ynyw(): V4d { return new V4d(this.y, -1, this.y, this.w); }
  get ynyn(): V4d { return new V4d(this.y, -1, this.y, -1); }
  get ynyo(): V4d { return new V4d(this.y, -1, this.y, 0); }
  get ynyp(): V4d { return new V4d(this.y, -1, this.y, 1); }
  get ynzx(): V4d { return new V4d(this.y, -1, this.z, this.x); }
  get ynzy(): V4d { return new V4d(this.y, -1, this.z, this.y); }
  get ynzz(): V4d { return new V4d(this.y, -1, this.z, this.z); }
  get ynzw(): V4d { return new V4d(this.y, -1, this.z, this.w); }
  get ynzn(): V4d { return new V4d(this.y, -1, this.z, -1); }
  get ynzo(): V4d { return new V4d(this.y, -1, this.z, 0); }
  get ynzp(): V4d { return new V4d(this.y, -1, this.z, 1); }
  get ynwx(): V4d { return new V4d(this.y, -1, this.w, this.x); }
  get ynwy(): V4d { return new V4d(this.y, -1, this.w, this.y); }
  get ynwz(): V4d { return new V4d(this.y, -1, this.w, this.z); }
  get ynww(): V4d { return new V4d(this.y, -1, this.w, this.w); }
  get ynwn(): V4d { return new V4d(this.y, -1, this.w, -1); }
  get ynwo(): V4d { return new V4d(this.y, -1, this.w, 0); }
  get ynwp(): V4d { return new V4d(this.y, -1, this.w, 1); }
  get ynnx(): V4d { return new V4d(this.y, -1, -1, this.x); }
  get ynny(): V4d { return new V4d(this.y, -1, -1, this.y); }
  get ynnz(): V4d { return new V4d(this.y, -1, -1, this.z); }
  get ynnw(): V4d { return new V4d(this.y, -1, -1, this.w); }
  get ynnn(): V4d { return new V4d(this.y, -1, -1, -1); }
  get ynno(): V4d { return new V4d(this.y, -1, -1, 0); }
  get ynnp(): V4d { return new V4d(this.y, -1, -1, 1); }
  get ynox(): V4d { return new V4d(this.y, -1, 0, this.x); }
  get ynoy(): V4d { return new V4d(this.y, -1, 0, this.y); }
  get ynoz(): V4d { return new V4d(this.y, -1, 0, this.z); }
  get ynow(): V4d { return new V4d(this.y, -1, 0, this.w); }
  get ynon(): V4d { return new V4d(this.y, -1, 0, -1); }
  get ynoo(): V4d { return new V4d(this.y, -1, 0, 0); }
  get ynop(): V4d { return new V4d(this.y, -1, 0, 1); }
  get ynpx(): V4d { return new V4d(this.y, -1, 1, this.x); }
  get ynpy(): V4d { return new V4d(this.y, -1, 1, this.y); }
  get ynpz(): V4d { return new V4d(this.y, -1, 1, this.z); }
  get ynpw(): V4d { return new V4d(this.y, -1, 1, this.w); }
  get ynpn(): V4d { return new V4d(this.y, -1, 1, -1); }
  get ynpo(): V4d { return new V4d(this.y, -1, 1, 0); }
  get ynpp(): V4d { return new V4d(this.y, -1, 1, 1); }
  get yoxn(): V4d { return new V4d(this.y, 0, this.x, -1); }
  get yoyn(): V4d { return new V4d(this.y, 0, this.y, -1); }
  get yozn(): V4d { return new V4d(this.y, 0, this.z, -1); }
  get yown(): V4d { return new V4d(this.y, 0, this.w, -1); }
  get yonx(): V4d { return new V4d(this.y, 0, -1, this.x); }
  get yony(): V4d { return new V4d(this.y, 0, -1, this.y); }
  get yonz(): V4d { return new V4d(this.y, 0, -1, this.z); }
  get yonw(): V4d { return new V4d(this.y, 0, -1, this.w); }
  get yonn(): V4d { return new V4d(this.y, 0, -1, -1); }
  get yono(): V4d { return new V4d(this.y, 0, -1, 0); }
  get yonp(): V4d { return new V4d(this.y, 0, -1, 1); }
  get yoon(): V4d { return new V4d(this.y, 0, 0, -1); }
  get yopn(): V4d { return new V4d(this.y, 0, 1, -1); }
  get ypxn(): V4d { return new V4d(this.y, 1, this.x, -1); }
  get ypyn(): V4d { return new V4d(this.y, 1, this.y, -1); }
  get ypzn(): V4d { return new V4d(this.y, 1, this.z, -1); }
  get ypwn(): V4d { return new V4d(this.y, 1, this.w, -1); }
  get ypnx(): V4d { return new V4d(this.y, 1, -1, this.x); }
  get ypny(): V4d { return new V4d(this.y, 1, -1, this.y); }
  get ypnz(): V4d { return new V4d(this.y, 1, -1, this.z); }
  get ypnw(): V4d { return new V4d(this.y, 1, -1, this.w); }
  get ypnn(): V4d { return new V4d(this.y, 1, -1, -1); }
  get ypno(): V4d { return new V4d(this.y, 1, -1, 0); }
  get ypnp(): V4d { return new V4d(this.y, 1, -1, 1); }
  get ypon(): V4d { return new V4d(this.y, 1, 0, -1); }
  get yppn(): V4d { return new V4d(this.y, 1, 1, -1); }
  get zxxn(): V4d { return new V4d(this.z, this.x, this.x, -1); }
  get zxyn(): V4d { return new V4d(this.z, this.x, this.y, -1); }
  get zxzn(): V4d { return new V4d(this.z, this.x, this.z, -1); }
  get zxwn(): V4d { return new V4d(this.z, this.x, this.w, -1); }
  get zxnx(): V4d { return new V4d(this.z, this.x, -1, this.x); }
  get zxny(): V4d { return new V4d(this.z, this.x, -1, this.y); }
  get zxnz(): V4d { return new V4d(this.z, this.x, -1, this.z); }
  get zxnw(): V4d { return new V4d(this.z, this.x, -1, this.w); }
  get zxnn(): V4d { return new V4d(this.z, this.x, -1, -1); }
  get zxno(): V4d { return new V4d(this.z, this.x, -1, 0); }
  get zxnp(): V4d { return new V4d(this.z, this.x, -1, 1); }
  get zxon(): V4d { return new V4d(this.z, this.x, 0, -1); }
  get zxpn(): V4d { return new V4d(this.z, this.x, 1, -1); }
  get zyxn(): V4d { return new V4d(this.z, this.y, this.x, -1); }
  get zyyn(): V4d { return new V4d(this.z, this.y, this.y, -1); }
  get zyzn(): V4d { return new V4d(this.z, this.y, this.z, -1); }
  get zywn(): V4d { return new V4d(this.z, this.y, this.w, -1); }
  get zynx(): V4d { return new V4d(this.z, this.y, -1, this.x); }
  get zyny(): V4d { return new V4d(this.z, this.y, -1, this.y); }
  get zynz(): V4d { return new V4d(this.z, this.y, -1, this.z); }
  get zynw(): V4d { return new V4d(this.z, this.y, -1, this.w); }
  get zynn(): V4d { return new V4d(this.z, this.y, -1, -1); }
  get zyno(): V4d { return new V4d(this.z, this.y, -1, 0); }
  get zynp(): V4d { return new V4d(this.z, this.y, -1, 1); }
  get zyon(): V4d { return new V4d(this.z, this.y, 0, -1); }
  get zypn(): V4d { return new V4d(this.z, this.y, 1, -1); }
  get zzxn(): V4d { return new V4d(this.z, this.z, this.x, -1); }
  get zzyn(): V4d { return new V4d(this.z, this.z, this.y, -1); }
  get zzzn(): V4d { return new V4d(this.z, this.z, this.z, -1); }
  get zzwn(): V4d { return new V4d(this.z, this.z, this.w, -1); }
  get zznx(): V4d { return new V4d(this.z, this.z, -1, this.x); }
  get zzny(): V4d { return new V4d(this.z, this.z, -1, this.y); }
  get zznz(): V4d { return new V4d(this.z, this.z, -1, this.z); }
  get zznw(): V4d { return new V4d(this.z, this.z, -1, this.w); }
  get zznn(): V4d { return new V4d(this.z, this.z, -1, -1); }
  get zzno(): V4d { return new V4d(this.z, this.z, -1, 0); }
  get zznp(): V4d { return new V4d(this.z, this.z, -1, 1); }
  get zzon(): V4d { return new V4d(this.z, this.z, 0, -1); }
  get zzpn(): V4d { return new V4d(this.z, this.z, 1, -1); }
  get zwxn(): V4d { return new V4d(this.z, this.w, this.x, -1); }
  get zwyn(): V4d { return new V4d(this.z, this.w, this.y, -1); }
  get zwzn(): V4d { return new V4d(this.z, this.w, this.z, -1); }
  get zwwn(): V4d { return new V4d(this.z, this.w, this.w, -1); }
  get zwnx(): V4d { return new V4d(this.z, this.w, -1, this.x); }
  get zwny(): V4d { return new V4d(this.z, this.w, -1, this.y); }
  get zwnz(): V4d { return new V4d(this.z, this.w, -1, this.z); }
  get zwnw(): V4d { return new V4d(this.z, this.w, -1, this.w); }
  get zwnn(): V4d { return new V4d(this.z, this.w, -1, -1); }
  get zwno(): V4d { return new V4d(this.z, this.w, -1, 0); }
  get zwnp(): V4d { return new V4d(this.z, this.w, -1, 1); }
  get zwon(): V4d { return new V4d(this.z, this.w, 0, -1); }
  get zwpn(): V4d { return new V4d(this.z, this.w, 1, -1); }
  get znxx(): V4d { return new V4d(this.z, -1, this.x, this.x); }
  get znxy(): V4d { return new V4d(this.z, -1, this.x, this.y); }
  get znxz(): V4d { return new V4d(this.z, -1, this.x, this.z); }
  get znxw(): V4d { return new V4d(this.z, -1, this.x, this.w); }
  get znxn(): V4d { return new V4d(this.z, -1, this.x, -1); }
  get znxo(): V4d { return new V4d(this.z, -1, this.x, 0); }
  get znxp(): V4d { return new V4d(this.z, -1, this.x, 1); }
  get znyx(): V4d { return new V4d(this.z, -1, this.y, this.x); }
  get znyy(): V4d { return new V4d(this.z, -1, this.y, this.y); }
  get znyz(): V4d { return new V4d(this.z, -1, this.y, this.z); }
  get znyw(): V4d { return new V4d(this.z, -1, this.y, this.w); }
  get znyn(): V4d { return new V4d(this.z, -1, this.y, -1); }
  get znyo(): V4d { return new V4d(this.z, -1, this.y, 0); }
  get znyp(): V4d { return new V4d(this.z, -1, this.y, 1); }
  get znzx(): V4d { return new V4d(this.z, -1, this.z, this.x); }
  get znzy(): V4d { return new V4d(this.z, -1, this.z, this.y); }
  get znzz(): V4d { return new V4d(this.z, -1, this.z, this.z); }
  get znzw(): V4d { return new V4d(this.z, -1, this.z, this.w); }
  get znzn(): V4d { return new V4d(this.z, -1, this.z, -1); }
  get znzo(): V4d { return new V4d(this.z, -1, this.z, 0); }
  get znzp(): V4d { return new V4d(this.z, -1, this.z, 1); }
  get znwx(): V4d { return new V4d(this.z, -1, this.w, this.x); }
  get znwy(): V4d { return new V4d(this.z, -1, this.w, this.y); }
  get znwz(): V4d { return new V4d(this.z, -1, this.w, this.z); }
  get znww(): V4d { return new V4d(this.z, -1, this.w, this.w); }
  get znwn(): V4d { return new V4d(this.z, -1, this.w, -1); }
  get znwo(): V4d { return new V4d(this.z, -1, this.w, 0); }
  get znwp(): V4d { return new V4d(this.z, -1, this.w, 1); }
  get znnx(): V4d { return new V4d(this.z, -1, -1, this.x); }
  get znny(): V4d { return new V4d(this.z, -1, -1, this.y); }
  get znnz(): V4d { return new V4d(this.z, -1, -1, this.z); }
  get znnw(): V4d { return new V4d(this.z, -1, -1, this.w); }
  get znnn(): V4d { return new V4d(this.z, -1, -1, -1); }
  get znno(): V4d { return new V4d(this.z, -1, -1, 0); }
  get znnp(): V4d { return new V4d(this.z, -1, -1, 1); }
  get znox(): V4d { return new V4d(this.z, -1, 0, this.x); }
  get znoy(): V4d { return new V4d(this.z, -1, 0, this.y); }
  get znoz(): V4d { return new V4d(this.z, -1, 0, this.z); }
  get znow(): V4d { return new V4d(this.z, -1, 0, this.w); }
  get znon(): V4d { return new V4d(this.z, -1, 0, -1); }
  get znoo(): V4d { return new V4d(this.z, -1, 0, 0); }
  get znop(): V4d { return new V4d(this.z, -1, 0, 1); }
  get znpx(): V4d { return new V4d(this.z, -1, 1, this.x); }
  get znpy(): V4d { return new V4d(this.z, -1, 1, this.y); }
  get znpz(): V4d { return new V4d(this.z, -1, 1, this.z); }
  get znpw(): V4d { return new V4d(this.z, -1, 1, this.w); }
  get znpn(): V4d { return new V4d(this.z, -1, 1, -1); }
  get znpo(): V4d { return new V4d(this.z, -1, 1, 0); }
  get znpp(): V4d { return new V4d(this.z, -1, 1, 1); }
  get zoxn(): V4d { return new V4d(this.z, 0, this.x, -1); }
  get zoyn(): V4d { return new V4d(this.z, 0, this.y, -1); }
  get zozn(): V4d { return new V4d(this.z, 0, this.z, -1); }
  get zown(): V4d { return new V4d(this.z, 0, this.w, -1); }
  get zonx(): V4d { return new V4d(this.z, 0, -1, this.x); }
  get zony(): V4d { return new V4d(this.z, 0, -1, this.y); }
  get zonz(): V4d { return new V4d(this.z, 0, -1, this.z); }
  get zonw(): V4d { return new V4d(this.z, 0, -1, this.w); }
  get zonn(): V4d { return new V4d(this.z, 0, -1, -1); }
  get zono(): V4d { return new V4d(this.z, 0, -1, 0); }
  get zonp(): V4d { return new V4d(this.z, 0, -1, 1); }
  get zoon(): V4d { return new V4d(this.z, 0, 0, -1); }
  get zopn(): V4d { return new V4d(this.z, 0, 1, -1); }
  get zpxn(): V4d { return new V4d(this.z, 1, this.x, -1); }
  get zpyn(): V4d { return new V4d(this.z, 1, this.y, -1); }
  get zpzn(): V4d { return new V4d(this.z, 1, this.z, -1); }
  get zpwn(): V4d { return new V4d(this.z, 1, this.w, -1); }
  get zpnx(): V4d { return new V4d(this.z, 1, -1, this.x); }
  get zpny(): V4d { return new V4d(this.z, 1, -1, this.y); }
  get zpnz(): V4d { return new V4d(this.z, 1, -1, this.z); }
  get zpnw(): V4d { return new V4d(this.z, 1, -1, this.w); }
  get zpnn(): V4d { return new V4d(this.z, 1, -1, -1); }
  get zpno(): V4d { return new V4d(this.z, 1, -1, 0); }
  get zpnp(): V4d { return new V4d(this.z, 1, -1, 1); }
  get zpon(): V4d { return new V4d(this.z, 1, 0, -1); }
  get zppn(): V4d { return new V4d(this.z, 1, 1, -1); }
  get wxxn(): V4d { return new V4d(this.w, this.x, this.x, -1); }
  get wxyn(): V4d { return new V4d(this.w, this.x, this.y, -1); }
  get wxzn(): V4d { return new V4d(this.w, this.x, this.z, -1); }
  get wxwn(): V4d { return new V4d(this.w, this.x, this.w, -1); }
  get wxnx(): V4d { return new V4d(this.w, this.x, -1, this.x); }
  get wxny(): V4d { return new V4d(this.w, this.x, -1, this.y); }
  get wxnz(): V4d { return new V4d(this.w, this.x, -1, this.z); }
  get wxnw(): V4d { return new V4d(this.w, this.x, -1, this.w); }
  get wxnn(): V4d { return new V4d(this.w, this.x, -1, -1); }
  get wxno(): V4d { return new V4d(this.w, this.x, -1, 0); }
  get wxnp(): V4d { return new V4d(this.w, this.x, -1, 1); }
  get wxon(): V4d { return new V4d(this.w, this.x, 0, -1); }
  get wxpn(): V4d { return new V4d(this.w, this.x, 1, -1); }
  get wyxn(): V4d { return new V4d(this.w, this.y, this.x, -1); }
  get wyyn(): V4d { return new V4d(this.w, this.y, this.y, -1); }
  get wyzn(): V4d { return new V4d(this.w, this.y, this.z, -1); }
  get wywn(): V4d { return new V4d(this.w, this.y, this.w, -1); }
  get wynx(): V4d { return new V4d(this.w, this.y, -1, this.x); }
  get wyny(): V4d { return new V4d(this.w, this.y, -1, this.y); }
  get wynz(): V4d { return new V4d(this.w, this.y, -1, this.z); }
  get wynw(): V4d { return new V4d(this.w, this.y, -1, this.w); }
  get wynn(): V4d { return new V4d(this.w, this.y, -1, -1); }
  get wyno(): V4d { return new V4d(this.w, this.y, -1, 0); }
  get wynp(): V4d { return new V4d(this.w, this.y, -1, 1); }
  get wyon(): V4d { return new V4d(this.w, this.y, 0, -1); }
  get wypn(): V4d { return new V4d(this.w, this.y, 1, -1); }
  get wzxn(): V4d { return new V4d(this.w, this.z, this.x, -1); }
  get wzyn(): V4d { return new V4d(this.w, this.z, this.y, -1); }
  get wzzn(): V4d { return new V4d(this.w, this.z, this.z, -1); }
  get wzwn(): V4d { return new V4d(this.w, this.z, this.w, -1); }
  get wznx(): V4d { return new V4d(this.w, this.z, -1, this.x); }
  get wzny(): V4d { return new V4d(this.w, this.z, -1, this.y); }
  get wznz(): V4d { return new V4d(this.w, this.z, -1, this.z); }
  get wznw(): V4d { return new V4d(this.w, this.z, -1, this.w); }
  get wznn(): V4d { return new V4d(this.w, this.z, -1, -1); }
  get wzno(): V4d { return new V4d(this.w, this.z, -1, 0); }
  get wznp(): V4d { return new V4d(this.w, this.z, -1, 1); }
  get wzon(): V4d { return new V4d(this.w, this.z, 0, -1); }
  get wzpn(): V4d { return new V4d(this.w, this.z, 1, -1); }
  get wwxn(): V4d { return new V4d(this.w, this.w, this.x, -1); }
  get wwyn(): V4d { return new V4d(this.w, this.w, this.y, -1); }
  get wwzn(): V4d { return new V4d(this.w, this.w, this.z, -1); }
  get wwwn(): V4d { return new V4d(this.w, this.w, this.w, -1); }
  get wwnx(): V4d { return new V4d(this.w, this.w, -1, this.x); }
  get wwny(): V4d { return new V4d(this.w, this.w, -1, this.y); }
  get wwnz(): V4d { return new V4d(this.w, this.w, -1, this.z); }
  get wwnw(): V4d { return new V4d(this.w, this.w, -1, this.w); }
  get wwnn(): V4d { return new V4d(this.w, this.w, -1, -1); }
  get wwno(): V4d { return new V4d(this.w, this.w, -1, 0); }
  get wwnp(): V4d { return new V4d(this.w, this.w, -1, 1); }
  get wwon(): V4d { return new V4d(this.w, this.w, 0, -1); }
  get wwpn(): V4d { return new V4d(this.w, this.w, 1, -1); }
  get wnxx(): V4d { return new V4d(this.w, -1, this.x, this.x); }
  get wnxy(): V4d { return new V4d(this.w, -1, this.x, this.y); }
  get wnxz(): V4d { return new V4d(this.w, -1, this.x, this.z); }
  get wnxw(): V4d { return new V4d(this.w, -1, this.x, this.w); }
  get wnxn(): V4d { return new V4d(this.w, -1, this.x, -1); }
  get wnxo(): V4d { return new V4d(this.w, -1, this.x, 0); }
  get wnxp(): V4d { return new V4d(this.w, -1, this.x, 1); }
  get wnyx(): V4d { return new V4d(this.w, -1, this.y, this.x); }
  get wnyy(): V4d { return new V4d(this.w, -1, this.y, this.y); }
  get wnyz(): V4d { return new V4d(this.w, -1, this.y, this.z); }
  get wnyw(): V4d { return new V4d(this.w, -1, this.y, this.w); }
  get wnyn(): V4d { return new V4d(this.w, -1, this.y, -1); }
  get wnyo(): V4d { return new V4d(this.w, -1, this.y, 0); }
  get wnyp(): V4d { return new V4d(this.w, -1, this.y, 1); }
  get wnzx(): V4d { return new V4d(this.w, -1, this.z, this.x); }
  get wnzy(): V4d { return new V4d(this.w, -1, this.z, this.y); }
  get wnzz(): V4d { return new V4d(this.w, -1, this.z, this.z); }
  get wnzw(): V4d { return new V4d(this.w, -1, this.z, this.w); }
  get wnzn(): V4d { return new V4d(this.w, -1, this.z, -1); }
  get wnzo(): V4d { return new V4d(this.w, -1, this.z, 0); }
  get wnzp(): V4d { return new V4d(this.w, -1, this.z, 1); }
  get wnwx(): V4d { return new V4d(this.w, -1, this.w, this.x); }
  get wnwy(): V4d { return new V4d(this.w, -1, this.w, this.y); }
  get wnwz(): V4d { return new V4d(this.w, -1, this.w, this.z); }
  get wnww(): V4d { return new V4d(this.w, -1, this.w, this.w); }
  get wnwn(): V4d { return new V4d(this.w, -1, this.w, -1); }
  get wnwo(): V4d { return new V4d(this.w, -1, this.w, 0); }
  get wnwp(): V4d { return new V4d(this.w, -1, this.w, 1); }
  get wnnx(): V4d { return new V4d(this.w, -1, -1, this.x); }
  get wnny(): V4d { return new V4d(this.w, -1, -1, this.y); }
  get wnnz(): V4d { return new V4d(this.w, -1, -1, this.z); }
  get wnnw(): V4d { return new V4d(this.w, -1, -1, this.w); }
  get wnnn(): V4d { return new V4d(this.w, -1, -1, -1); }
  get wnno(): V4d { return new V4d(this.w, -1, -1, 0); }
  get wnnp(): V4d { return new V4d(this.w, -1, -1, 1); }
  get wnox(): V4d { return new V4d(this.w, -1, 0, this.x); }
  get wnoy(): V4d { return new V4d(this.w, -1, 0, this.y); }
  get wnoz(): V4d { return new V4d(this.w, -1, 0, this.z); }
  get wnow(): V4d { return new V4d(this.w, -1, 0, this.w); }
  get wnon(): V4d { return new V4d(this.w, -1, 0, -1); }
  get wnoo(): V4d { return new V4d(this.w, -1, 0, 0); }
  get wnop(): V4d { return new V4d(this.w, -1, 0, 1); }
  get wnpx(): V4d { return new V4d(this.w, -1, 1, this.x); }
  get wnpy(): V4d { return new V4d(this.w, -1, 1, this.y); }
  get wnpz(): V4d { return new V4d(this.w, -1, 1, this.z); }
  get wnpw(): V4d { return new V4d(this.w, -1, 1, this.w); }
  get wnpn(): V4d { return new V4d(this.w, -1, 1, -1); }
  get wnpo(): V4d { return new V4d(this.w, -1, 1, 0); }
  get wnpp(): V4d { return new V4d(this.w, -1, 1, 1); }
  get woxn(): V4d { return new V4d(this.w, 0, this.x, -1); }
  get woyn(): V4d { return new V4d(this.w, 0, this.y, -1); }
  get wozn(): V4d { return new V4d(this.w, 0, this.z, -1); }
  get wown(): V4d { return new V4d(this.w, 0, this.w, -1); }
  get wonx(): V4d { return new V4d(this.w, 0, -1, this.x); }
  get wony(): V4d { return new V4d(this.w, 0, -1, this.y); }
  get wonz(): V4d { return new V4d(this.w, 0, -1, this.z); }
  get wonw(): V4d { return new V4d(this.w, 0, -1, this.w); }
  get wonn(): V4d { return new V4d(this.w, 0, -1, -1); }
  get wono(): V4d { return new V4d(this.w, 0, -1, 0); }
  get wonp(): V4d { return new V4d(this.w, 0, -1, 1); }
  get woon(): V4d { return new V4d(this.w, 0, 0, -1); }
  get wopn(): V4d { return new V4d(this.w, 0, 1, -1); }
  get wpxn(): V4d { return new V4d(this.w, 1, this.x, -1); }
  get wpyn(): V4d { return new V4d(this.w, 1, this.y, -1); }
  get wpzn(): V4d { return new V4d(this.w, 1, this.z, -1); }
  get wpwn(): V4d { return new V4d(this.w, 1, this.w, -1); }
  get wpnx(): V4d { return new V4d(this.w, 1, -1, this.x); }
  get wpny(): V4d { return new V4d(this.w, 1, -1, this.y); }
  get wpnz(): V4d { return new V4d(this.w, 1, -1, this.z); }
  get wpnw(): V4d { return new V4d(this.w, 1, -1, this.w); }
  get wpnn(): V4d { return new V4d(this.w, 1, -1, -1); }
  get wpno(): V4d { return new V4d(this.w, 1, -1, 0); }
  get wpnp(): V4d { return new V4d(this.w, 1, -1, 1); }
  get wpon(): V4d { return new V4d(this.w, 1, 0, -1); }
  get wppn(): V4d { return new V4d(this.w, 1, 1, -1); }
  get nxxx(): V4d { return new V4d(-1, this.x, this.x, this.x); }
  get nxxy(): V4d { return new V4d(-1, this.x, this.x, this.y); }
  get nxxz(): V4d { return new V4d(-1, this.x, this.x, this.z); }
  get nxxw(): V4d { return new V4d(-1, this.x, this.x, this.w); }
  get nxxn(): V4d { return new V4d(-1, this.x, this.x, -1); }
  get nxxo(): V4d { return new V4d(-1, this.x, this.x, 0); }
  get nxxp(): V4d { return new V4d(-1, this.x, this.x, 1); }
  get nxyx(): V4d { return new V4d(-1, this.x, this.y, this.x); }
  get nxyy(): V4d { return new V4d(-1, this.x, this.y, this.y); }
  get nxyz(): V4d { return new V4d(-1, this.x, this.y, this.z); }
  get nxyw(): V4d { return new V4d(-1, this.x, this.y, this.w); }
  get nxyn(): V4d { return new V4d(-1, this.x, this.y, -1); }
  get nxyo(): V4d { return new V4d(-1, this.x, this.y, 0); }
  get nxyp(): V4d { return new V4d(-1, this.x, this.y, 1); }
  get nxzx(): V4d { return new V4d(-1, this.x, this.z, this.x); }
  get nxzy(): V4d { return new V4d(-1, this.x, this.z, this.y); }
  get nxzz(): V4d { return new V4d(-1, this.x, this.z, this.z); }
  get nxzw(): V4d { return new V4d(-1, this.x, this.z, this.w); }
  get nxzn(): V4d { return new V4d(-1, this.x, this.z, -1); }
  get nxzo(): V4d { return new V4d(-1, this.x, this.z, 0); }
  get nxzp(): V4d { return new V4d(-1, this.x, this.z, 1); }
  get nxwx(): V4d { return new V4d(-1, this.x, this.w, this.x); }
  get nxwy(): V4d { return new V4d(-1, this.x, this.w, this.y); }
  get nxwz(): V4d { return new V4d(-1, this.x, this.w, this.z); }
  get nxww(): V4d { return new V4d(-1, this.x, this.w, this.w); }
  get nxwn(): V4d { return new V4d(-1, this.x, this.w, -1); }
  get nxwo(): V4d { return new V4d(-1, this.x, this.w, 0); }
  get nxwp(): V4d { return new V4d(-1, this.x, this.w, 1); }
  get nxnx(): V4d { return new V4d(-1, this.x, -1, this.x); }
  get nxny(): V4d { return new V4d(-1, this.x, -1, this.y); }
  get nxnz(): V4d { return new V4d(-1, this.x, -1, this.z); }
  get nxnw(): V4d { return new V4d(-1, this.x, -1, this.w); }
  get nxnn(): V4d { return new V4d(-1, this.x, -1, -1); }
  get nxno(): V4d { return new V4d(-1, this.x, -1, 0); }
  get nxnp(): V4d { return new V4d(-1, this.x, -1, 1); }
  get nxox(): V4d { return new V4d(-1, this.x, 0, this.x); }
  get nxoy(): V4d { return new V4d(-1, this.x, 0, this.y); }
  get nxoz(): V4d { return new V4d(-1, this.x, 0, this.z); }
  get nxow(): V4d { return new V4d(-1, this.x, 0, this.w); }
  get nxon(): V4d { return new V4d(-1, this.x, 0, -1); }
  get nxoo(): V4d { return new V4d(-1, this.x, 0, 0); }
  get nxop(): V4d { return new V4d(-1, this.x, 0, 1); }
  get nxpx(): V4d { return new V4d(-1, this.x, 1, this.x); }
  get nxpy(): V4d { return new V4d(-1, this.x, 1, this.y); }
  get nxpz(): V4d { return new V4d(-1, this.x, 1, this.z); }
  get nxpw(): V4d { return new V4d(-1, this.x, 1, this.w); }
  get nxpn(): V4d { return new V4d(-1, this.x, 1, -1); }
  get nxpo(): V4d { return new V4d(-1, this.x, 1, 0); }
  get nxpp(): V4d { return new V4d(-1, this.x, 1, 1); }
  get nyxx(): V4d { return new V4d(-1, this.y, this.x, this.x); }
  get nyxy(): V4d { return new V4d(-1, this.y, this.x, this.y); }
  get nyxz(): V4d { return new V4d(-1, this.y, this.x, this.z); }
  get nyxw(): V4d { return new V4d(-1, this.y, this.x, this.w); }
  get nyxn(): V4d { return new V4d(-1, this.y, this.x, -1); }
  get nyxo(): V4d { return new V4d(-1, this.y, this.x, 0); }
  get nyxp(): V4d { return new V4d(-1, this.y, this.x, 1); }
  get nyyx(): V4d { return new V4d(-1, this.y, this.y, this.x); }
  get nyyy(): V4d { return new V4d(-1, this.y, this.y, this.y); }
  get nyyz(): V4d { return new V4d(-1, this.y, this.y, this.z); }
  get nyyw(): V4d { return new V4d(-1, this.y, this.y, this.w); }
  get nyyn(): V4d { return new V4d(-1, this.y, this.y, -1); }
  get nyyo(): V4d { return new V4d(-1, this.y, this.y, 0); }
  get nyyp(): V4d { return new V4d(-1, this.y, this.y, 1); }
  get nyzx(): V4d { return new V4d(-1, this.y, this.z, this.x); }
  get nyzy(): V4d { return new V4d(-1, this.y, this.z, this.y); }
  get nyzz(): V4d { return new V4d(-1, this.y, this.z, this.z); }
  get nyzw(): V4d { return new V4d(-1, this.y, this.z, this.w); }
  get nyzn(): V4d { return new V4d(-1, this.y, this.z, -1); }
  get nyzo(): V4d { return new V4d(-1, this.y, this.z, 0); }
  get nyzp(): V4d { return new V4d(-1, this.y, this.z, 1); }
  get nywx(): V4d { return new V4d(-1, this.y, this.w, this.x); }
  get nywy(): V4d { return new V4d(-1, this.y, this.w, this.y); }
  get nywz(): V4d { return new V4d(-1, this.y, this.w, this.z); }
  get nyww(): V4d { return new V4d(-1, this.y, this.w, this.w); }
  get nywn(): V4d { return new V4d(-1, this.y, this.w, -1); }
  get nywo(): V4d { return new V4d(-1, this.y, this.w, 0); }
  get nywp(): V4d { return new V4d(-1, this.y, this.w, 1); }
  get nynx(): V4d { return new V4d(-1, this.y, -1, this.x); }
  get nyny(): V4d { return new V4d(-1, this.y, -1, this.y); }
  get nynz(): V4d { return new V4d(-1, this.y, -1, this.z); }
  get nynw(): V4d { return new V4d(-1, this.y, -1, this.w); }
  get nynn(): V4d { return new V4d(-1, this.y, -1, -1); }
  get nyno(): V4d { return new V4d(-1, this.y, -1, 0); }
  get nynp(): V4d { return new V4d(-1, this.y, -1, 1); }
  get nyox(): V4d { return new V4d(-1, this.y, 0, this.x); }
  get nyoy(): V4d { return new V4d(-1, this.y, 0, this.y); }
  get nyoz(): V4d { return new V4d(-1, this.y, 0, this.z); }
  get nyow(): V4d { return new V4d(-1, this.y, 0, this.w); }
  get nyon(): V4d { return new V4d(-1, this.y, 0, -1); }
  get nyoo(): V4d { return new V4d(-1, this.y, 0, 0); }
  get nyop(): V4d { return new V4d(-1, this.y, 0, 1); }
  get nypx(): V4d { return new V4d(-1, this.y, 1, this.x); }
  get nypy(): V4d { return new V4d(-1, this.y, 1, this.y); }
  get nypz(): V4d { return new V4d(-1, this.y, 1, this.z); }
  get nypw(): V4d { return new V4d(-1, this.y, 1, this.w); }
  get nypn(): V4d { return new V4d(-1, this.y, 1, -1); }
  get nypo(): V4d { return new V4d(-1, this.y, 1, 0); }
  get nypp(): V4d { return new V4d(-1, this.y, 1, 1); }
  get nzxx(): V4d { return new V4d(-1, this.z, this.x, this.x); }
  get nzxy(): V4d { return new V4d(-1, this.z, this.x, this.y); }
  get nzxz(): V4d { return new V4d(-1, this.z, this.x, this.z); }
  get nzxw(): V4d { return new V4d(-1, this.z, this.x, this.w); }
  get nzxn(): V4d { return new V4d(-1, this.z, this.x, -1); }
  get nzxo(): V4d { return new V4d(-1, this.z, this.x, 0); }
  get nzxp(): V4d { return new V4d(-1, this.z, this.x, 1); }
  get nzyx(): V4d { return new V4d(-1, this.z, this.y, this.x); }
  get nzyy(): V4d { return new V4d(-1, this.z, this.y, this.y); }
  get nzyz(): V4d { return new V4d(-1, this.z, this.y, this.z); }
  get nzyw(): V4d { return new V4d(-1, this.z, this.y, this.w); }
  get nzyn(): V4d { return new V4d(-1, this.z, this.y, -1); }
  get nzyo(): V4d { return new V4d(-1, this.z, this.y, 0); }
  get nzyp(): V4d { return new V4d(-1, this.z, this.y, 1); }
  get nzzx(): V4d { return new V4d(-1, this.z, this.z, this.x); }
  get nzzy(): V4d { return new V4d(-1, this.z, this.z, this.y); }
  get nzzz(): V4d { return new V4d(-1, this.z, this.z, this.z); }
  get nzzw(): V4d { return new V4d(-1, this.z, this.z, this.w); }
  get nzzn(): V4d { return new V4d(-1, this.z, this.z, -1); }
  get nzzo(): V4d { return new V4d(-1, this.z, this.z, 0); }
  get nzzp(): V4d { return new V4d(-1, this.z, this.z, 1); }
  get nzwx(): V4d { return new V4d(-1, this.z, this.w, this.x); }
  get nzwy(): V4d { return new V4d(-1, this.z, this.w, this.y); }
  get nzwz(): V4d { return new V4d(-1, this.z, this.w, this.z); }
  get nzww(): V4d { return new V4d(-1, this.z, this.w, this.w); }
  get nzwn(): V4d { return new V4d(-1, this.z, this.w, -1); }
  get nzwo(): V4d { return new V4d(-1, this.z, this.w, 0); }
  get nzwp(): V4d { return new V4d(-1, this.z, this.w, 1); }
  get nznx(): V4d { return new V4d(-1, this.z, -1, this.x); }
  get nzny(): V4d { return new V4d(-1, this.z, -1, this.y); }
  get nznz(): V4d { return new V4d(-1, this.z, -1, this.z); }
  get nznw(): V4d { return new V4d(-1, this.z, -1, this.w); }
  get nznn(): V4d { return new V4d(-1, this.z, -1, -1); }
  get nzno(): V4d { return new V4d(-1, this.z, -1, 0); }
  get nznp(): V4d { return new V4d(-1, this.z, -1, 1); }
  get nzox(): V4d { return new V4d(-1, this.z, 0, this.x); }
  get nzoy(): V4d { return new V4d(-1, this.z, 0, this.y); }
  get nzoz(): V4d { return new V4d(-1, this.z, 0, this.z); }
  get nzow(): V4d { return new V4d(-1, this.z, 0, this.w); }
  get nzon(): V4d { return new V4d(-1, this.z, 0, -1); }
  get nzoo(): V4d { return new V4d(-1, this.z, 0, 0); }
  get nzop(): V4d { return new V4d(-1, this.z, 0, 1); }
  get nzpx(): V4d { return new V4d(-1, this.z, 1, this.x); }
  get nzpy(): V4d { return new V4d(-1, this.z, 1, this.y); }
  get nzpz(): V4d { return new V4d(-1, this.z, 1, this.z); }
  get nzpw(): V4d { return new V4d(-1, this.z, 1, this.w); }
  get nzpn(): V4d { return new V4d(-1, this.z, 1, -1); }
  get nzpo(): V4d { return new V4d(-1, this.z, 1, 0); }
  get nzpp(): V4d { return new V4d(-1, this.z, 1, 1); }
  get nwxx(): V4d { return new V4d(-1, this.w, this.x, this.x); }
  get nwxy(): V4d { return new V4d(-1, this.w, this.x, this.y); }
  get nwxz(): V4d { return new V4d(-1, this.w, this.x, this.z); }
  get nwxw(): V4d { return new V4d(-1, this.w, this.x, this.w); }
  get nwxn(): V4d { return new V4d(-1, this.w, this.x, -1); }
  get nwxo(): V4d { return new V4d(-1, this.w, this.x, 0); }
  get nwxp(): V4d { return new V4d(-1, this.w, this.x, 1); }
  get nwyx(): V4d { return new V4d(-1, this.w, this.y, this.x); }
  get nwyy(): V4d { return new V4d(-1, this.w, this.y, this.y); }
  get nwyz(): V4d { return new V4d(-1, this.w, this.y, this.z); }
  get nwyw(): V4d { return new V4d(-1, this.w, this.y, this.w); }
  get nwyn(): V4d { return new V4d(-1, this.w, this.y, -1); }
  get nwyo(): V4d { return new V4d(-1, this.w, this.y, 0); }
  get nwyp(): V4d { return new V4d(-1, this.w, this.y, 1); }
  get nwzx(): V4d { return new V4d(-1, this.w, this.z, this.x); }
  get nwzy(): V4d { return new V4d(-1, this.w, this.z, this.y); }
  get nwzz(): V4d { return new V4d(-1, this.w, this.z, this.z); }
  get nwzw(): V4d { return new V4d(-1, this.w, this.z, this.w); }
  get nwzn(): V4d { return new V4d(-1, this.w, this.z, -1); }
  get nwzo(): V4d { return new V4d(-1, this.w, this.z, 0); }
  get nwzp(): V4d { return new V4d(-1, this.w, this.z, 1); }
  get nwwx(): V4d { return new V4d(-1, this.w, this.w, this.x); }
  get nwwy(): V4d { return new V4d(-1, this.w, this.w, this.y); }
  get nwwz(): V4d { return new V4d(-1, this.w, this.w, this.z); }
  get nwww(): V4d { return new V4d(-1, this.w, this.w, this.w); }
  get nwwn(): V4d { return new V4d(-1, this.w, this.w, -1); }
  get nwwo(): V4d { return new V4d(-1, this.w, this.w, 0); }
  get nwwp(): V4d { return new V4d(-1, this.w, this.w, 1); }
  get nwnx(): V4d { return new V4d(-1, this.w, -1, this.x); }
  get nwny(): V4d { return new V4d(-1, this.w, -1, this.y); }
  get nwnz(): V4d { return new V4d(-1, this.w, -1, this.z); }
  get nwnw(): V4d { return new V4d(-1, this.w, -1, this.w); }
  get nwnn(): V4d { return new V4d(-1, this.w, -1, -1); }
  get nwno(): V4d { return new V4d(-1, this.w, -1, 0); }
  get nwnp(): V4d { return new V4d(-1, this.w, -1, 1); }
  get nwox(): V4d { return new V4d(-1, this.w, 0, this.x); }
  get nwoy(): V4d { return new V4d(-1, this.w, 0, this.y); }
  get nwoz(): V4d { return new V4d(-1, this.w, 0, this.z); }
  get nwow(): V4d { return new V4d(-1, this.w, 0, this.w); }
  get nwon(): V4d { return new V4d(-1, this.w, 0, -1); }
  get nwoo(): V4d { return new V4d(-1, this.w, 0, 0); }
  get nwop(): V4d { return new V4d(-1, this.w, 0, 1); }
  get nwpx(): V4d { return new V4d(-1, this.w, 1, this.x); }
  get nwpy(): V4d { return new V4d(-1, this.w, 1, this.y); }
  get nwpz(): V4d { return new V4d(-1, this.w, 1, this.z); }
  get nwpw(): V4d { return new V4d(-1, this.w, 1, this.w); }
  get nwpn(): V4d { return new V4d(-1, this.w, 1, -1); }
  get nwpo(): V4d { return new V4d(-1, this.w, 1, 0); }
  get nwpp(): V4d { return new V4d(-1, this.w, 1, 1); }
  get nnxx(): V4d { return new V4d(-1, -1, this.x, this.x); }
  get nnxy(): V4d { return new V4d(-1, -1, this.x, this.y); }
  get nnxz(): V4d { return new V4d(-1, -1, this.x, this.z); }
  get nnxw(): V4d { return new V4d(-1, -1, this.x, this.w); }
  get nnxn(): V4d { return new V4d(-1, -1, this.x, -1); }
  get nnxo(): V4d { return new V4d(-1, -1, this.x, 0); }
  get nnxp(): V4d { return new V4d(-1, -1, this.x, 1); }
  get nnyx(): V4d { return new V4d(-1, -1, this.y, this.x); }
  get nnyy(): V4d { return new V4d(-1, -1, this.y, this.y); }
  get nnyz(): V4d { return new V4d(-1, -1, this.y, this.z); }
  get nnyw(): V4d { return new V4d(-1, -1, this.y, this.w); }
  get nnyn(): V4d { return new V4d(-1, -1, this.y, -1); }
  get nnyo(): V4d { return new V4d(-1, -1, this.y, 0); }
  get nnyp(): V4d { return new V4d(-1, -1, this.y, 1); }
  get nnzx(): V4d { return new V4d(-1, -1, this.z, this.x); }
  get nnzy(): V4d { return new V4d(-1, -1, this.z, this.y); }
  get nnzz(): V4d { return new V4d(-1, -1, this.z, this.z); }
  get nnzw(): V4d { return new V4d(-1, -1, this.z, this.w); }
  get nnzn(): V4d { return new V4d(-1, -1, this.z, -1); }
  get nnzo(): V4d { return new V4d(-1, -1, this.z, 0); }
  get nnzp(): V4d { return new V4d(-1, -1, this.z, 1); }
  get nnwx(): V4d { return new V4d(-1, -1, this.w, this.x); }
  get nnwy(): V4d { return new V4d(-1, -1, this.w, this.y); }
  get nnwz(): V4d { return new V4d(-1, -1, this.w, this.z); }
  get nnww(): V4d { return new V4d(-1, -1, this.w, this.w); }
  get nnwn(): V4d { return new V4d(-1, -1, this.w, -1); }
  get nnwo(): V4d { return new V4d(-1, -1, this.w, 0); }
  get nnwp(): V4d { return new V4d(-1, -1, this.w, 1); }
  get nnnx(): V4d { return new V4d(-1, -1, -1, this.x); }
  get nnny(): V4d { return new V4d(-1, -1, -1, this.y); }
  get nnnz(): V4d { return new V4d(-1, -1, -1, this.z); }
  get nnnw(): V4d { return new V4d(-1, -1, -1, this.w); }
  get nnox(): V4d { return new V4d(-1, -1, 0, this.x); }
  get nnoy(): V4d { return new V4d(-1, -1, 0, this.y); }
  get nnoz(): V4d { return new V4d(-1, -1, 0, this.z); }
  get nnow(): V4d { return new V4d(-1, -1, 0, this.w); }
  get nnpx(): V4d { return new V4d(-1, -1, 1, this.x); }
  get nnpy(): V4d { return new V4d(-1, -1, 1, this.y); }
  get nnpz(): V4d { return new V4d(-1, -1, 1, this.z); }
  get nnpw(): V4d { return new V4d(-1, -1, 1, this.w); }
  get noxx(): V4d { return new V4d(-1, 0, this.x, this.x); }
  get noxy(): V4d { return new V4d(-1, 0, this.x, this.y); }
  get noxz(): V4d { return new V4d(-1, 0, this.x, this.z); }
  get noxw(): V4d { return new V4d(-1, 0, this.x, this.w); }
  get noxn(): V4d { return new V4d(-1, 0, this.x, -1); }
  get noxo(): V4d { return new V4d(-1, 0, this.x, 0); }
  get noxp(): V4d { return new V4d(-1, 0, this.x, 1); }
  get noyx(): V4d { return new V4d(-1, 0, this.y, this.x); }
  get noyy(): V4d { return new V4d(-1, 0, this.y, this.y); }
  get noyz(): V4d { return new V4d(-1, 0, this.y, this.z); }
  get noyw(): V4d { return new V4d(-1, 0, this.y, this.w); }
  get noyn(): V4d { return new V4d(-1, 0, this.y, -1); }
  get noyo(): V4d { return new V4d(-1, 0, this.y, 0); }
  get noyp(): V4d { return new V4d(-1, 0, this.y, 1); }
  get nozx(): V4d { return new V4d(-1, 0, this.z, this.x); }
  get nozy(): V4d { return new V4d(-1, 0, this.z, this.y); }
  get nozz(): V4d { return new V4d(-1, 0, this.z, this.z); }
  get nozw(): V4d { return new V4d(-1, 0, this.z, this.w); }
  get nozn(): V4d { return new V4d(-1, 0, this.z, -1); }
  get nozo(): V4d { return new V4d(-1, 0, this.z, 0); }
  get nozp(): V4d { return new V4d(-1, 0, this.z, 1); }
  get nowx(): V4d { return new V4d(-1, 0, this.w, this.x); }
  get nowy(): V4d { return new V4d(-1, 0, this.w, this.y); }
  get nowz(): V4d { return new V4d(-1, 0, this.w, this.z); }
  get noww(): V4d { return new V4d(-1, 0, this.w, this.w); }
  get nown(): V4d { return new V4d(-1, 0, this.w, -1); }
  get nowo(): V4d { return new V4d(-1, 0, this.w, 0); }
  get nowp(): V4d { return new V4d(-1, 0, this.w, 1); }
  get nonx(): V4d { return new V4d(-1, 0, -1, this.x); }
  get nony(): V4d { return new V4d(-1, 0, -1, this.y); }
  get nonz(): V4d { return new V4d(-1, 0, -1, this.z); }
  get nonw(): V4d { return new V4d(-1, 0, -1, this.w); }
  get noox(): V4d { return new V4d(-1, 0, 0, this.x); }
  get nooy(): V4d { return new V4d(-1, 0, 0, this.y); }
  get nooz(): V4d { return new V4d(-1, 0, 0, this.z); }
  get noow(): V4d { return new V4d(-1, 0, 0, this.w); }
  get nopx(): V4d { return new V4d(-1, 0, 1, this.x); }
  get nopy(): V4d { return new V4d(-1, 0, 1, this.y); }
  get nopz(): V4d { return new V4d(-1, 0, 1, this.z); }
  get nopw(): V4d { return new V4d(-1, 0, 1, this.w); }
  get npxx(): V4d { return new V4d(-1, 1, this.x, this.x); }
  get npxy(): V4d { return new V4d(-1, 1, this.x, this.y); }
  get npxz(): V4d { return new V4d(-1, 1, this.x, this.z); }
  get npxw(): V4d { return new V4d(-1, 1, this.x, this.w); }
  get npxn(): V4d { return new V4d(-1, 1, this.x, -1); }
  get npxo(): V4d { return new V4d(-1, 1, this.x, 0); }
  get npxp(): V4d { return new V4d(-1, 1, this.x, 1); }
  get npyx(): V4d { return new V4d(-1, 1, this.y, this.x); }
  get npyy(): V4d { return new V4d(-1, 1, this.y, this.y); }
  get npyz(): V4d { return new V4d(-1, 1, this.y, this.z); }
  get npyw(): V4d { return new V4d(-1, 1, this.y, this.w); }
  get npyn(): V4d { return new V4d(-1, 1, this.y, -1); }
  get npyo(): V4d { return new V4d(-1, 1, this.y, 0); }
  get npyp(): V4d { return new V4d(-1, 1, this.y, 1); }
  get npzx(): V4d { return new V4d(-1, 1, this.z, this.x); }
  get npzy(): V4d { return new V4d(-1, 1, this.z, this.y); }
  get npzz(): V4d { return new V4d(-1, 1, this.z, this.z); }
  get npzw(): V4d { return new V4d(-1, 1, this.z, this.w); }
  get npzn(): V4d { return new V4d(-1, 1, this.z, -1); }
  get npzo(): V4d { return new V4d(-1, 1, this.z, 0); }
  get npzp(): V4d { return new V4d(-1, 1, this.z, 1); }
  get npwx(): V4d { return new V4d(-1, 1, this.w, this.x); }
  get npwy(): V4d { return new V4d(-1, 1, this.w, this.y); }
  get npwz(): V4d { return new V4d(-1, 1, this.w, this.z); }
  get npww(): V4d { return new V4d(-1, 1, this.w, this.w); }
  get npwn(): V4d { return new V4d(-1, 1, this.w, -1); }
  get npwo(): V4d { return new V4d(-1, 1, this.w, 0); }
  get npwp(): V4d { return new V4d(-1, 1, this.w, 1); }
  get npnx(): V4d { return new V4d(-1, 1, -1, this.x); }
  get npny(): V4d { return new V4d(-1, 1, -1, this.y); }
  get npnz(): V4d { return new V4d(-1, 1, -1, this.z); }
  get npnw(): V4d { return new V4d(-1, 1, -1, this.w); }
  get npox(): V4d { return new V4d(-1, 1, 0, this.x); }
  get npoy(): V4d { return new V4d(-1, 1, 0, this.y); }
  get npoz(): V4d { return new V4d(-1, 1, 0, this.z); }
  get npow(): V4d { return new V4d(-1, 1, 0, this.w); }
  get nppx(): V4d { return new V4d(-1, 1, 1, this.x); }
  get nppy(): V4d { return new V4d(-1, 1, 1, this.y); }
  get nppz(): V4d { return new V4d(-1, 1, 1, this.z); }
  get nppw(): V4d { return new V4d(-1, 1, 1, this.w); }
  get oxxn(): V4d { return new V4d(0, this.x, this.x, -1); }
  get oxyn(): V4d { return new V4d(0, this.x, this.y, -1); }
  get oxzn(): V4d { return new V4d(0, this.x, this.z, -1); }
  get oxwn(): V4d { return new V4d(0, this.x, this.w, -1); }
  get oxnx(): V4d { return new V4d(0, this.x, -1, this.x); }
  get oxny(): V4d { return new V4d(0, this.x, -1, this.y); }
  get oxnz(): V4d { return new V4d(0, this.x, -1, this.z); }
  get oxnw(): V4d { return new V4d(0, this.x, -1, this.w); }
  get oxnn(): V4d { return new V4d(0, this.x, -1, -1); }
  get oxno(): V4d { return new V4d(0, this.x, -1, 0); }
  get oxnp(): V4d { return new V4d(0, this.x, -1, 1); }
  get oxon(): V4d { return new V4d(0, this.x, 0, -1); }
  get oxpn(): V4d { return new V4d(0, this.x, 1, -1); }
  get oyxn(): V4d { return new V4d(0, this.y, this.x, -1); }
  get oyyn(): V4d { return new V4d(0, this.y, this.y, -1); }
  get oyzn(): V4d { return new V4d(0, this.y, this.z, -1); }
  get oywn(): V4d { return new V4d(0, this.y, this.w, -1); }
  get oynx(): V4d { return new V4d(0, this.y, -1, this.x); }
  get oyny(): V4d { return new V4d(0, this.y, -1, this.y); }
  get oynz(): V4d { return new V4d(0, this.y, -1, this.z); }
  get oynw(): V4d { return new V4d(0, this.y, -1, this.w); }
  get oynn(): V4d { return new V4d(0, this.y, -1, -1); }
  get oyno(): V4d { return new V4d(0, this.y, -1, 0); }
  get oynp(): V4d { return new V4d(0, this.y, -1, 1); }
  get oyon(): V4d { return new V4d(0, this.y, 0, -1); }
  get oypn(): V4d { return new V4d(0, this.y, 1, -1); }
  get ozxn(): V4d { return new V4d(0, this.z, this.x, -1); }
  get ozyn(): V4d { return new V4d(0, this.z, this.y, -1); }
  get ozzn(): V4d { return new V4d(0, this.z, this.z, -1); }
  get ozwn(): V4d { return new V4d(0, this.z, this.w, -1); }
  get oznx(): V4d { return new V4d(0, this.z, -1, this.x); }
  get ozny(): V4d { return new V4d(0, this.z, -1, this.y); }
  get oznz(): V4d { return new V4d(0, this.z, -1, this.z); }
  get oznw(): V4d { return new V4d(0, this.z, -1, this.w); }
  get oznn(): V4d { return new V4d(0, this.z, -1, -1); }
  get ozno(): V4d { return new V4d(0, this.z, -1, 0); }
  get oznp(): V4d { return new V4d(0, this.z, -1, 1); }
  get ozon(): V4d { return new V4d(0, this.z, 0, -1); }
  get ozpn(): V4d { return new V4d(0, this.z, 1, -1); }
  get owxn(): V4d { return new V4d(0, this.w, this.x, -1); }
  get owyn(): V4d { return new V4d(0, this.w, this.y, -1); }
  get owzn(): V4d { return new V4d(0, this.w, this.z, -1); }
  get owwn(): V4d { return new V4d(0, this.w, this.w, -1); }
  get ownx(): V4d { return new V4d(0, this.w, -1, this.x); }
  get owny(): V4d { return new V4d(0, this.w, -1, this.y); }
  get ownz(): V4d { return new V4d(0, this.w, -1, this.z); }
  get ownw(): V4d { return new V4d(0, this.w, -1, this.w); }
  get ownn(): V4d { return new V4d(0, this.w, -1, -1); }
  get owno(): V4d { return new V4d(0, this.w, -1, 0); }
  get ownp(): V4d { return new V4d(0, this.w, -1, 1); }
  get owon(): V4d { return new V4d(0, this.w, 0, -1); }
  get owpn(): V4d { return new V4d(0, this.w, 1, -1); }
  get onxx(): V4d { return new V4d(0, -1, this.x, this.x); }
  get onxy(): V4d { return new V4d(0, -1, this.x, this.y); }
  get onxz(): V4d { return new V4d(0, -1, this.x, this.z); }
  get onxw(): V4d { return new V4d(0, -1, this.x, this.w); }
  get onxn(): V4d { return new V4d(0, -1, this.x, -1); }
  get onxo(): V4d { return new V4d(0, -1, this.x, 0); }
  get onxp(): V4d { return new V4d(0, -1, this.x, 1); }
  get onyx(): V4d { return new V4d(0, -1, this.y, this.x); }
  get onyy(): V4d { return new V4d(0, -1, this.y, this.y); }
  get onyz(): V4d { return new V4d(0, -1, this.y, this.z); }
  get onyw(): V4d { return new V4d(0, -1, this.y, this.w); }
  get onyn(): V4d { return new V4d(0, -1, this.y, -1); }
  get onyo(): V4d { return new V4d(0, -1, this.y, 0); }
  get onyp(): V4d { return new V4d(0, -1, this.y, 1); }
  get onzx(): V4d { return new V4d(0, -1, this.z, this.x); }
  get onzy(): V4d { return new V4d(0, -1, this.z, this.y); }
  get onzz(): V4d { return new V4d(0, -1, this.z, this.z); }
  get onzw(): V4d { return new V4d(0, -1, this.z, this.w); }
  get onzn(): V4d { return new V4d(0, -1, this.z, -1); }
  get onzo(): V4d { return new V4d(0, -1, this.z, 0); }
  get onzp(): V4d { return new V4d(0, -1, this.z, 1); }
  get onwx(): V4d { return new V4d(0, -1, this.w, this.x); }
  get onwy(): V4d { return new V4d(0, -1, this.w, this.y); }
  get onwz(): V4d { return new V4d(0, -1, this.w, this.z); }
  get onww(): V4d { return new V4d(0, -1, this.w, this.w); }
  get onwn(): V4d { return new V4d(0, -1, this.w, -1); }
  get onwo(): V4d { return new V4d(0, -1, this.w, 0); }
  get onwp(): V4d { return new V4d(0, -1, this.w, 1); }
  get onnx(): V4d { return new V4d(0, -1, -1, this.x); }
  get onny(): V4d { return new V4d(0, -1, -1, this.y); }
  get onnz(): V4d { return new V4d(0, -1, -1, this.z); }
  get onnw(): V4d { return new V4d(0, -1, -1, this.w); }
  get onox(): V4d { return new V4d(0, -1, 0, this.x); }
  get onoy(): V4d { return new V4d(0, -1, 0, this.y); }
  get onoz(): V4d { return new V4d(0, -1, 0, this.z); }
  get onow(): V4d { return new V4d(0, -1, 0, this.w); }
  get onpx(): V4d { return new V4d(0, -1, 1, this.x); }
  get onpy(): V4d { return new V4d(0, -1, 1, this.y); }
  get onpz(): V4d { return new V4d(0, -1, 1, this.z); }
  get onpw(): V4d { return new V4d(0, -1, 1, this.w); }
  get ooxn(): V4d { return new V4d(0, 0, this.x, -1); }
  get ooyn(): V4d { return new V4d(0, 0, this.y, -1); }
  get oozn(): V4d { return new V4d(0, 0, this.z, -1); }
  get oown(): V4d { return new V4d(0, 0, this.w, -1); }
  get oonx(): V4d { return new V4d(0, 0, -1, this.x); }
  get oony(): V4d { return new V4d(0, 0, -1, this.y); }
  get oonz(): V4d { return new V4d(0, 0, -1, this.z); }
  get oonw(): V4d { return new V4d(0, 0, -1, this.w); }
  get opxn(): V4d { return new V4d(0, 1, this.x, -1); }
  get opyn(): V4d { return new V4d(0, 1, this.y, -1); }
  get opzn(): V4d { return new V4d(0, 1, this.z, -1); }
  get opwn(): V4d { return new V4d(0, 1, this.w, -1); }
  get opnx(): V4d { return new V4d(0, 1, -1, this.x); }
  get opny(): V4d { return new V4d(0, 1, -1, this.y); }
  get opnz(): V4d { return new V4d(0, 1, -1, this.z); }
  get opnw(): V4d { return new V4d(0, 1, -1, this.w); }
  get pxxn(): V4d { return new V4d(1, this.x, this.x, -1); }
  get pxyn(): V4d { return new V4d(1, this.x, this.y, -1); }
  get pxzn(): V4d { return new V4d(1, this.x, this.z, -1); }
  get pxwn(): V4d { return new V4d(1, this.x, this.w, -1); }
  get pxnx(): V4d { return new V4d(1, this.x, -1, this.x); }
  get pxny(): V4d { return new V4d(1, this.x, -1, this.y); }
  get pxnz(): V4d { return new V4d(1, this.x, -1, this.z); }
  get pxnw(): V4d { return new V4d(1, this.x, -1, this.w); }
  get pxnn(): V4d { return new V4d(1, this.x, -1, -1); }
  get pxno(): V4d { return new V4d(1, this.x, -1, 0); }
  get pxnp(): V4d { return new V4d(1, this.x, -1, 1); }
  get pxon(): V4d { return new V4d(1, this.x, 0, -1); }
  get pxpn(): V4d { return new V4d(1, this.x, 1, -1); }
  get pyxn(): V4d { return new V4d(1, this.y, this.x, -1); }
  get pyyn(): V4d { return new V4d(1, this.y, this.y, -1); }
  get pyzn(): V4d { return new V4d(1, this.y, this.z, -1); }
  get pywn(): V4d { return new V4d(1, this.y, this.w, -1); }
  get pynx(): V4d { return new V4d(1, this.y, -1, this.x); }
  get pyny(): V4d { return new V4d(1, this.y, -1, this.y); }
  get pynz(): V4d { return new V4d(1, this.y, -1, this.z); }
  get pynw(): V4d { return new V4d(1, this.y, -1, this.w); }
  get pynn(): V4d { return new V4d(1, this.y, -1, -1); }
  get pyno(): V4d { return new V4d(1, this.y, -1, 0); }
  get pynp(): V4d { return new V4d(1, this.y, -1, 1); }
  get pyon(): V4d { return new V4d(1, this.y, 0, -1); }
  get pypn(): V4d { return new V4d(1, this.y, 1, -1); }
  get pzxn(): V4d { return new V4d(1, this.z, this.x, -1); }
  get pzyn(): V4d { return new V4d(1, this.z, this.y, -1); }
  get pzzn(): V4d { return new V4d(1, this.z, this.z, -1); }
  get pzwn(): V4d { return new V4d(1, this.z, this.w, -1); }
  get pznx(): V4d { return new V4d(1, this.z, -1, this.x); }
  get pzny(): V4d { return new V4d(1, this.z, -1, this.y); }
  get pznz(): V4d { return new V4d(1, this.z, -1, this.z); }
  get pznw(): V4d { return new V4d(1, this.z, -1, this.w); }
  get pznn(): V4d { return new V4d(1, this.z, -1, -1); }
  get pzno(): V4d { return new V4d(1, this.z, -1, 0); }
  get pznp(): V4d { return new V4d(1, this.z, -1, 1); }
  get pzon(): V4d { return new V4d(1, this.z, 0, -1); }
  get pzpn(): V4d { return new V4d(1, this.z, 1, -1); }
  get pwxn(): V4d { return new V4d(1, this.w, this.x, -1); }
  get pwyn(): V4d { return new V4d(1, this.w, this.y, -1); }
  get pwzn(): V4d { return new V4d(1, this.w, this.z, -1); }
  get pwwn(): V4d { return new V4d(1, this.w, this.w, -1); }
  get pwnx(): V4d { return new V4d(1, this.w, -1, this.x); }
  get pwny(): V4d { return new V4d(1, this.w, -1, this.y); }
  get pwnz(): V4d { return new V4d(1, this.w, -1, this.z); }
  get pwnw(): V4d { return new V4d(1, this.w, -1, this.w); }
  get pwnn(): V4d { return new V4d(1, this.w, -1, -1); }
  get pwno(): V4d { return new V4d(1, this.w, -1, 0); }
  get pwnp(): V4d { return new V4d(1, this.w, -1, 1); }
  get pwon(): V4d { return new V4d(1, this.w, 0, -1); }
  get pwpn(): V4d { return new V4d(1, this.w, 1, -1); }
  get pnxx(): V4d { return new V4d(1, -1, this.x, this.x); }
  get pnxy(): V4d { return new V4d(1, -1, this.x, this.y); }
  get pnxz(): V4d { return new V4d(1, -1, this.x, this.z); }
  get pnxw(): V4d { return new V4d(1, -1, this.x, this.w); }
  get pnxn(): V4d { return new V4d(1, -1, this.x, -1); }
  get pnxo(): V4d { return new V4d(1, -1, this.x, 0); }
  get pnxp(): V4d { return new V4d(1, -1, this.x, 1); }
  get pnyx(): V4d { return new V4d(1, -1, this.y, this.x); }
  get pnyy(): V4d { return new V4d(1, -1, this.y, this.y); }
  get pnyz(): V4d { return new V4d(1, -1, this.y, this.z); }
  get pnyw(): V4d { return new V4d(1, -1, this.y, this.w); }
  get pnyn(): V4d { return new V4d(1, -1, this.y, -1); }
  get pnyo(): V4d { return new V4d(1, -1, this.y, 0); }
  get pnyp(): V4d { return new V4d(1, -1, this.y, 1); }
  get pnzx(): V4d { return new V4d(1, -1, this.z, this.x); }
  get pnzy(): V4d { return new V4d(1, -1, this.z, this.y); }
  get pnzz(): V4d { return new V4d(1, -1, this.z, this.z); }
  get pnzw(): V4d { return new V4d(1, -1, this.z, this.w); }
  get pnzn(): V4d { return new V4d(1, -1, this.z, -1); }
  get pnzo(): V4d { return new V4d(1, -1, this.z, 0); }
  get pnzp(): V4d { return new V4d(1, -1, this.z, 1); }
  get pnwx(): V4d { return new V4d(1, -1, this.w, this.x); }
  get pnwy(): V4d { return new V4d(1, -1, this.w, this.y); }
  get pnwz(): V4d { return new V4d(1, -1, this.w, this.z); }
  get pnww(): V4d { return new V4d(1, -1, this.w, this.w); }
  get pnwn(): V4d { return new V4d(1, -1, this.w, -1); }
  get pnwo(): V4d { return new V4d(1, -1, this.w, 0); }
  get pnwp(): V4d { return new V4d(1, -1, this.w, 1); }
  get pnnx(): V4d { return new V4d(1, -1, -1, this.x); }
  get pnny(): V4d { return new V4d(1, -1, -1, this.y); }
  get pnnz(): V4d { return new V4d(1, -1, -1, this.z); }
  get pnnw(): V4d { return new V4d(1, -1, -1, this.w); }
  get pnox(): V4d { return new V4d(1, -1, 0, this.x); }
  get pnoy(): V4d { return new V4d(1, -1, 0, this.y); }
  get pnoz(): V4d { return new V4d(1, -1, 0, this.z); }
  get pnow(): V4d { return new V4d(1, -1, 0, this.w); }
  get pnpx(): V4d { return new V4d(1, -1, 1, this.x); }
  get pnpy(): V4d { return new V4d(1, -1, 1, this.y); }
  get pnpz(): V4d { return new V4d(1, -1, 1, this.z); }
  get pnpw(): V4d { return new V4d(1, -1, 1, this.w); }
  get poxn(): V4d { return new V4d(1, 0, this.x, -1); }
  get poyn(): V4d { return new V4d(1, 0, this.y, -1); }
  get pozn(): V4d { return new V4d(1, 0, this.z, -1); }
  get POWN(): V4d { return new V4d(1, 0, this.w, -1); }
  get ponx(): V4d { return new V4d(1, 0, -1, this.x); }
  get pony(): V4d { return new V4d(1, 0, -1, this.y); }
  get ponz(): V4d { return new V4d(1, 0, -1, this.z); }
  get ponw(): V4d { return new V4d(1, 0, -1, this.w); }
  get ppxn(): V4d { return new V4d(1, 1, this.x, -1); }
  get ppyn(): V4d { return new V4d(1, 1, this.y, -1); }
  get ppzn(): V4d { return new V4d(1, 1, this.z, -1); }
  get ppwn(): V4d { return new V4d(1, 1, this.w, -1); }
  get ppnx(): V4d { return new V4d(1, 1, -1, this.x); }
  get ppny(): V4d { return new V4d(1, 1, -1, this.y); }
  get ppnz(): V4d { return new V4d(1, 1, -1, this.z); }
  get ppnw(): V4d { return new V4d(1, 1, -1, this.w); }
  static get oooo(): V4d { return new V4d(0, 0, 0, 0); }
  static get oooi(): V4d { return new V4d(0, 0, 0, 1); }
  static get ooio(): V4d { return new V4d(0, 0, 1, 0); }
  static get ooii(): V4d { return new V4d(0, 0, 1, 1); }
  static get oioo(): V4d { return new V4d(0, 1, 0, 0); }
  static get oioi(): V4d { return new V4d(0, 1, 0, 1); }
  static get oiio(): V4d { return new V4d(0, 1, 1, 0); }
  static get oiii(): V4d { return new V4d(0, 1, 1, 1); }
  static get iooo(): V4d { return new V4d(1, 0, 0, 0); }
  static get iooi(): V4d { return new V4d(1, 0, 0, 1); }
  static get ioio(): V4d { return new V4d(1, 0, 1, 0); }
  static get ioii(): V4d { return new V4d(1, 0, 1, 1); }
  static get iioo(): V4d { return new V4d(1, 1, 0, 0); }
  static get iioi(): V4d { return new V4d(1, 1, 0, 1); }
  static get iiio(): V4d { return new V4d(1, 1, 1, 0); }
  static get iiii(): V4d { return new V4d(1, 1, 1, 1); }
  static get nnnn(): V4d { return new V4d(-1, -1, -1, -1); }
  static get nnno(): V4d { return new V4d(-1, -1, -1, 0); }
  static get nnnp(): V4d { return new V4d(-1, -1, -1, 1); }
  static get nnon(): V4d { return new V4d(-1, -1, 0, -1); }
  static get nnoo(): V4d { return new V4d(-1, -1, 0, 0); }
  static get nnop(): V4d { return new V4d(-1, -1, 0, 1); }
  static get nnpn(): V4d { return new V4d(-1, -1, 1, -1); }
  static get nnpo(): V4d { return new V4d(-1, -1, 1, 0); }
  static get nnpp(): V4d { return new V4d(-1, -1, 1, 1); }
  static get nonn(): V4d { return new V4d(-1, 0, -1, -1); }
  static get nono(): V4d { return new V4d(-1, 0, -1, 0); }
  static get nonp(): V4d { return new V4d(-1, 0, -1, 1); }
  static get noon(): V4d { return new V4d(-1, 0, 0, -1); }
  static get nooo(): V4d { return new V4d(-1, 0, 0, 0); }
  static get noop(): V4d { return new V4d(-1, 0, 0, 1); }
  static get nopn(): V4d { return new V4d(-1, 0, 1, -1); }
  static get nopo(): V4d { return new V4d(-1, 0, 1, 0); }
  static get nopp(): V4d { return new V4d(-1, 0, 1, 1); }
  static get npnn(): V4d { return new V4d(-1, 1, -1, -1); }
  static get npno(): V4d { return new V4d(-1, 1, -1, 0); }
  static get npnp(): V4d { return new V4d(-1, 1, -1, 1); }
  static get npon(): V4d { return new V4d(-1, 1, 0, -1); }
  static get npoo(): V4d { return new V4d(-1, 1, 0, 0); }
  static get npop(): V4d { return new V4d(-1, 1, 0, 1); }
  static get nppn(): V4d { return new V4d(-1, 1, 1, -1); }
  static get nppo(): V4d { return new V4d(-1, 1, 1, 0); }
  static get nppp(): V4d { return new V4d(-1, 1, 1, 1); }
  static get onnn(): V4d { return new V4d(0, -1, -1, -1); }
  static get onno(): V4d { return new V4d(0, -1, -1, 0); }
  static get onnp(): V4d { return new V4d(0, -1, -1, 1); }
  static get onon(): V4d { return new V4d(0, -1, 0, -1); }
  static get onoo(): V4d { return new V4d(0, -1, 0, 0); }
  static get onop(): V4d { return new V4d(0, -1, 0, 1); }
  static get onpn(): V4d { return new V4d(0, -1, 1, -1); }
  static get onpo(): V4d { return new V4d(0, -1, 1, 0); }
  static get onpp(): V4d { return new V4d(0, -1, 1, 1); }
  static get oonn(): V4d { return new V4d(0, 0, -1, -1); }
  static get oono(): V4d { return new V4d(0, 0, -1, 0); }
  static get oonp(): V4d { return new V4d(0, 0, -1, 1); }
  static get ooon(): V4d { return new V4d(0, 0, 0, -1); }
  static get oopn(): V4d { return new V4d(0, 0, 1, -1); }
  static get opnn(): V4d { return new V4d(0, 1, -1, -1); }
  static get opno(): V4d { return new V4d(0, 1, -1, 0); }
  static get opnp(): V4d { return new V4d(0, 1, -1, 1); }
  static get opon(): V4d { return new V4d(0, 1, 0, -1); }
  static get oppn(): V4d { return new V4d(0, 1, 1, -1); }
  static get pnnn(): V4d { return new V4d(1, -1, -1, -1); }
  static get pnno(): V4d { return new V4d(1, -1, -1, 0); }
  static get pnnp(): V4d { return new V4d(1, -1, -1, 1); }
  static get pnon(): V4d { return new V4d(1, -1, 0, -1); }
  static get pnoo(): V4d { return new V4d(1, -1, 0, 0); }
  static get pnop(): V4d { return new V4d(1, -1, 0, 1); }
  static get pnpn(): V4d { return new V4d(1, -1, 1, -1); }
  static get pnpo(): V4d { return new V4d(1, -1, 1, 0); }
  static get pnpp(): V4d { return new V4d(1, -1, 1, 1); }
  static get ponn(): V4d { return new V4d(1, 0, -1, -1); }
  static get pono(): V4d { return new V4d(1, 0, -1, 0); }
  static get ponp(): V4d { return new V4d(1, 0, -1, 1); }
  static get poon(): V4d { return new V4d(1, 0, 0, -1); }
  static get popn(): V4d { return new V4d(1, 0, 1, -1); }
  static get ppnn(): V4d { return new V4d(1, 1, -1, -1); }
  static get ppno(): V4d { return new V4d(1, 1, -1, 0); }
  static get ppnp(): V4d { return new V4d(1, 1, -1, 1); }
  static get ppon(): V4d { return new V4d(1, 1, 0, -1); }
  static get pppn(): V4d { return new V4d(1, 1, 1, -1); }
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
  get normalized(): V4d { return ((l) => { if (l === 0) return new V4d(0, 0, 0, 0); const s = 1 / l; return new V4d(this.x * s, this.y * s, this.z * s, this.w * s); })(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w)); }
  get cubeMapped(): V4d { return ((s) => new V4d(this.x * s, this.y * s, this.z * s, this.w * s))(1 / Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w))); }
  reciprocal(): V4d { return new V4d((1 / this.x), (1 / this.y), (1 / this.z), (1 / this.w)); }
  get size4d(): V4d { return this; }
  get dim(): number { return 4; }
  static get dimension(): number { return 4; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3l(): V3l { return new V3l(this.x, this.y, this.z); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), Math.trunc(this.w)); }
  toV4l(): V4l { return new V4l(this.x, this.y, this.z, this.w); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), Math.fround(this.w)); }
  toFloorV4l(): V4l { return new V4l(Math.floor(this.x), Math.floor(this.y), Math.floor(this.z), Math.floor(this.w)); }
  toCeilingV4l(): V4l { return new V4l(Math.ceil(this.x), Math.ceil(this.y), Math.ceil(this.z), Math.ceil(this.w)); }
  toV3iInhomo(): V3i { return new V3i(Math.trunc(this.x / this.w), Math.trunc(this.y / this.w), Math.trunc(this.z / this.w)); }
  toV3lInhomo(): V3l { return new V3l(this.x / this.w, this.y / this.w, this.z / this.w); }
  toV3fInhomo(): V3f { return new V3f(Math.fround(this.x / this.w), Math.fround(this.y / this.w), Math.fround(this.z / this.w)); }
  toV3dInhomo(): V3d { return new V3d(this.x / this.w, this.y / this.w, this.z / this.w); }
  static fromV4i(v: V4i): V4d { return new V4d(v); }
  static fromV4ui(v: V4ui): V4d { return new V4d(v); }
  static fromV4l(v: V4l): V4d { return new V4d(v); }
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
  getValueAt(index: number): number { return this._data[index]!; }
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
  pown(...a: unknown[]): V4d { return new V4d((F.pown as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pown as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pown as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.pown as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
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
  floatToBits(): V4l { return new V4l(F.doubleToBits(this.x), F.doubleToBits(this.y), F.doubleToBits(this.z), F.doubleToBits(this.w)); }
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
  distanceToLine(p0: V4d, p1: V4d): number { return lineDistance(this._data, p0._data, p1._data, false); }
  distanceToInfiniteLine(p0: V4d, p1: V4d): number { return lineDistance(this._data, p0._data, p1._data, true); }
  outer(o: V4d): GenM44d { return GenM44d.fromArray([this.x * o.x, this.x * o.y, this.x * o.z, this.x * o.w, this.y * o.x, this.y * o.y, this.y * o.z, this.y * o.w, this.z * o.x, this.z * o.y, this.z * o.z, this.z * o.w, this.w * o.x, this.w * o.y, this.w * o.z, this.w * o.w]); }
  reflect(normal: V4d): V4d { return ((k) => new V4d(this.x - k * normal.x, this.y - k * normal.y, this.z - k * normal.z, this.w - k * normal.w))(2 * (this.x * normal.x + this.y * normal.y + this.z * normal.z + this.w * normal.w)); }
  refract(normal: V4d, eta: number): V4d { return ((t) => { const k = 1 - eta * eta * (1 - t * t); if (k < 0) return new V4d(0, 0, 0, 0); const s = eta * t + Math.sqrt(k); return new V4d(eta * this.x - s * normal.x, eta * this.y - s * normal.y, eta * this.z - s * normal.z, eta * this.w - s * normal.w); })(this.x * normal.x + this.y * normal.y + this.z * normal.z + this.w * normal.w); }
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
  angleBetweenFast(o: V4d): number { return Math.acos(Math.min(1, Math.max(-1, this.x * o.x + this.y * o.y + this.z * o.z + this.w * o.w))); }
  angleBetween(o: V4d): number { return 2 * Math.atan2(Math.hypot(this.x - o.x, this.y - o.y, this.z - o.z, this.w - o.w), Math.hypot(this.x + o.x, this.y + o.y, this.z + o.z, this.w + o.w)); }
  static { const p = V4d.prototype as any;
    p.clamp = function (this: V4d, a: unknown, b: unknown) { return new V4d((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z), (this.w < comp(a, 3) ? comp(a, 3) : this.w > comp(b, 3) ? comp(b, 3) : this.w)); };
    p.min = function (this: V4d, ...a: unknown[]) { const all = a.flat(); return new V4d(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2))), Math.min(this.w, ...all.map((v) => comp(v, 3)))); };
    p.max = function (this: V4d, ...a: unknown[]) { const all = a.flat(); return new V4d(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2))), Math.max(this.w, ...all.map((v) => comp(v, 3)))); };
    p.round = function (this: V4d, digits: number = 0) { return new V4d(F.roundHalfEven(this.x, digits), F.roundHalfEven(this.y, digits), F.roundHalfEven(this.z, digits), F.roundHalfEven(this.w, digits)); };
    { const own = p.lerp; p.lerp = function (this: V4d, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array), at = (v: any, i: number) => Number(v._data[i]); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, at(a, 0), at(b, 0))) : F.lerpOf(this.x, at(a, 0), at(b, 0))), (whole ? F.roundHalfEven(F.lerpOf(this.y, at(a, 1), at(b, 1))) : F.lerpOf(this.y, at(a, 1), at(b, 1))), (whole ? F.roundHalfEven(F.lerpOf(this.z, at(a, 2), at(b, 2))) : F.lerpOf(this.z, at(a, 2), at(b, 2))), (whole ? F.roundHalfEven(F.lerpOf(this.w, at(a, 3), at(b, 3))) : F.lerpOf(this.w, at(a, 3), at(b, 3)))); }; }
    { const own = p.equals; p.equals = function (this: V4d, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o && this.z === o && this.w === o : own.call(this, o); }; }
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

