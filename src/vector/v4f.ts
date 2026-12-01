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
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V2i } from "./v2i.js";
import { V2l } from "./v2l.js";
import { V2d } from "./v2d.js";
import { V3i } from "./v3i.js";
import { V3l } from "./v3l.js";
import { V3d } from "./v3d.js";
import { V4i } from "./v4i.js";
import { V4l } from "./v4l.js";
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
  get xx(): V2f { return new V2f(this.x, this.x); }
  get xy(): V2f { return new V2f(this.x, this.y); }
  get xz(): V2f { return new V2f(this.x, this.z); }
  get xw(): V2f { return new V2f(this.x, this.w); }
  get xo(): V2f { return new V2f(this.x, 0); }
  get xi(): V2f { return new V2f(this.x, 1); }
  get yx(): V2f { return new V2f(this.y, this.x); }
  get yy(): V2f { return new V2f(this.y, this.y); }
  get yz(): V2f { return new V2f(this.y, this.z); }
  get yw(): V2f { return new V2f(this.y, this.w); }
  get yo(): V2f { return new V2f(this.y, 0); }
  get yi(): V2f { return new V2f(this.y, 1); }
  get zx(): V2f { return new V2f(this.z, this.x); }
  get zy(): V2f { return new V2f(this.z, this.y); }
  get zz(): V2f { return new V2f(this.z, this.z); }
  get zw(): V2f { return new V2f(this.z, this.w); }
  get zo(): V2f { return new V2f(this.z, 0); }
  get zi(): V2f { return new V2f(this.z, 1); }
  get wx(): V2f { return new V2f(this.w, this.x); }
  get wy(): V2f { return new V2f(this.w, this.y); }
  get wz(): V2f { return new V2f(this.w, this.z); }
  get ww(): V2f { return new V2f(this.w, this.w); }
  get wo(): V2f { return new V2f(this.w, 0); }
  get wi(): V2f { return new V2f(this.w, 1); }
  get ox(): V2f { return new V2f(0, this.x); }
  get oy(): V2f { return new V2f(0, this.y); }
  get oz(): V2f { return new V2f(0, this.z); }
  get ow(): V2f { return new V2f(0, this.w); }
  get ix(): V2f { return new V2f(1, this.x); }
  get iy(): V2f { return new V2f(1, this.y); }
  get iz(): V2f { return new V2f(1, this.z); }
  get iw(): V2f { return new V2f(1, this.w); }
  get xn(): V2f { return new V2f(this.x, -1); }
  get yn(): V2f { return new V2f(this.y, -1); }
  get zn(): V2f { return new V2f(this.z, -1); }
  get wn(): V2f { return new V2f(this.w, -1); }
  get nx(): V2f { return new V2f(-1, this.x); }
  get ny(): V2f { return new V2f(-1, this.y); }
  get nz(): V2f { return new V2f(-1, this.z); }
  get nw(): V2f { return new V2f(-1, this.w); }
  get xxx(): V3f { return new V3f(this.x, this.x, this.x); }
  get xxy(): V3f { return new V3f(this.x, this.x, this.y); }
  get xxz(): V3f { return new V3f(this.x, this.x, this.z); }
  get xxw(): V3f { return new V3f(this.x, this.x, this.w); }
  get xxo(): V3f { return new V3f(this.x, this.x, 0); }
  get xxi(): V3f { return new V3f(this.x, this.x, 1); }
  get xyx(): V3f { return new V3f(this.x, this.y, this.x); }
  get xyy(): V3f { return new V3f(this.x, this.y, this.y); }
  get xyz(): V3f { return new V3f(this.x, this.y, this.z); }
  get xyw(): V3f { return new V3f(this.x, this.y, this.w); }
  get xyo(): V3f { return new V3f(this.x, this.y, 0); }
  get xyi(): V3f { return new V3f(this.x, this.y, 1); }
  get xzx(): V3f { return new V3f(this.x, this.z, this.x); }
  get xzy(): V3f { return new V3f(this.x, this.z, this.y); }
  get xzz(): V3f { return new V3f(this.x, this.z, this.z); }
  get xzw(): V3f { return new V3f(this.x, this.z, this.w); }
  get xzo(): V3f { return new V3f(this.x, this.z, 0); }
  get xzi(): V3f { return new V3f(this.x, this.z, 1); }
  get xwx(): V3f { return new V3f(this.x, this.w, this.x); }
  get xwy(): V3f { return new V3f(this.x, this.w, this.y); }
  get xwz(): V3f { return new V3f(this.x, this.w, this.z); }
  get xww(): V3f { return new V3f(this.x, this.w, this.w); }
  get xwo(): V3f { return new V3f(this.x, this.w, 0); }
  get xwi(): V3f { return new V3f(this.x, this.w, 1); }
  get xox(): V3f { return new V3f(this.x, 0, this.x); }
  get xoy(): V3f { return new V3f(this.x, 0, this.y); }
  get xoz(): V3f { return new V3f(this.x, 0, this.z); }
  get xow(): V3f { return new V3f(this.x, 0, this.w); }
  get xoo(): V3f { return new V3f(this.x, 0, 0); }
  get xoi(): V3f { return new V3f(this.x, 0, 1); }
  get xix(): V3f { return new V3f(this.x, 1, this.x); }
  get xiy(): V3f { return new V3f(this.x, 1, this.y); }
  get xiz(): V3f { return new V3f(this.x, 1, this.z); }
  get xiw(): V3f { return new V3f(this.x, 1, this.w); }
  get xio(): V3f { return new V3f(this.x, 1, 0); }
  get xii(): V3f { return new V3f(this.x, 1, 1); }
  get yxx(): V3f { return new V3f(this.y, this.x, this.x); }
  get yxy(): V3f { return new V3f(this.y, this.x, this.y); }
  get yxz(): V3f { return new V3f(this.y, this.x, this.z); }
  get yxw(): V3f { return new V3f(this.y, this.x, this.w); }
  get yxo(): V3f { return new V3f(this.y, this.x, 0); }
  get yxi(): V3f { return new V3f(this.y, this.x, 1); }
  get yyx(): V3f { return new V3f(this.y, this.y, this.x); }
  get yyy(): V3f { return new V3f(this.y, this.y, this.y); }
  get yyz(): V3f { return new V3f(this.y, this.y, this.z); }
  get yyw(): V3f { return new V3f(this.y, this.y, this.w); }
  get yyo(): V3f { return new V3f(this.y, this.y, 0); }
  get yyi(): V3f { return new V3f(this.y, this.y, 1); }
  get yzx(): V3f { return new V3f(this.y, this.z, this.x); }
  get yzy(): V3f { return new V3f(this.y, this.z, this.y); }
  get yzz(): V3f { return new V3f(this.y, this.z, this.z); }
  get yzw(): V3f { return new V3f(this.y, this.z, this.w); }
  get yzo(): V3f { return new V3f(this.y, this.z, 0); }
  get yzi(): V3f { return new V3f(this.y, this.z, 1); }
  get ywx(): V3f { return new V3f(this.y, this.w, this.x); }
  get ywy(): V3f { return new V3f(this.y, this.w, this.y); }
  get ywz(): V3f { return new V3f(this.y, this.w, this.z); }
  get yww(): V3f { return new V3f(this.y, this.w, this.w); }
  get ywo(): V3f { return new V3f(this.y, this.w, 0); }
  get ywi(): V3f { return new V3f(this.y, this.w, 1); }
  get yox(): V3f { return new V3f(this.y, 0, this.x); }
  get yoy(): V3f { return new V3f(this.y, 0, this.y); }
  get yoz(): V3f { return new V3f(this.y, 0, this.z); }
  get yow(): V3f { return new V3f(this.y, 0, this.w); }
  get yoo(): V3f { return new V3f(this.y, 0, 0); }
  get yoi(): V3f { return new V3f(this.y, 0, 1); }
  get yix(): V3f { return new V3f(this.y, 1, this.x); }
  get yiy(): V3f { return new V3f(this.y, 1, this.y); }
  get yiz(): V3f { return new V3f(this.y, 1, this.z); }
  get yiw(): V3f { return new V3f(this.y, 1, this.w); }
  get yio(): V3f { return new V3f(this.y, 1, 0); }
  get yii(): V3f { return new V3f(this.y, 1, 1); }
  get zxx(): V3f { return new V3f(this.z, this.x, this.x); }
  get zxy(): V3f { return new V3f(this.z, this.x, this.y); }
  get zxz(): V3f { return new V3f(this.z, this.x, this.z); }
  get zxw(): V3f { return new V3f(this.z, this.x, this.w); }
  get zxo(): V3f { return new V3f(this.z, this.x, 0); }
  get zxi(): V3f { return new V3f(this.z, this.x, 1); }
  get zyx(): V3f { return new V3f(this.z, this.y, this.x); }
  get zyy(): V3f { return new V3f(this.z, this.y, this.y); }
  get zyz(): V3f { return new V3f(this.z, this.y, this.z); }
  get zyw(): V3f { return new V3f(this.z, this.y, this.w); }
  get zyo(): V3f { return new V3f(this.z, this.y, 0); }
  get zyi(): V3f { return new V3f(this.z, this.y, 1); }
  get zzx(): V3f { return new V3f(this.z, this.z, this.x); }
  get zzy(): V3f { return new V3f(this.z, this.z, this.y); }
  get zzz(): V3f { return new V3f(this.z, this.z, this.z); }
  get zzw(): V3f { return new V3f(this.z, this.z, this.w); }
  get zzo(): V3f { return new V3f(this.z, this.z, 0); }
  get zzi(): V3f { return new V3f(this.z, this.z, 1); }
  get zwx(): V3f { return new V3f(this.z, this.w, this.x); }
  get zwy(): V3f { return new V3f(this.z, this.w, this.y); }
  get zwz(): V3f { return new V3f(this.z, this.w, this.z); }
  get zww(): V3f { return new V3f(this.z, this.w, this.w); }
  get zwo(): V3f { return new V3f(this.z, this.w, 0); }
  get zwi(): V3f { return new V3f(this.z, this.w, 1); }
  get zox(): V3f { return new V3f(this.z, 0, this.x); }
  get zoy(): V3f { return new V3f(this.z, 0, this.y); }
  get zoz(): V3f { return new V3f(this.z, 0, this.z); }
  get zow(): V3f { return new V3f(this.z, 0, this.w); }
  get zoo(): V3f { return new V3f(this.z, 0, 0); }
  get zoi(): V3f { return new V3f(this.z, 0, 1); }
  get zix(): V3f { return new V3f(this.z, 1, this.x); }
  get ziy(): V3f { return new V3f(this.z, 1, this.y); }
  get ziz(): V3f { return new V3f(this.z, 1, this.z); }
  get ziw(): V3f { return new V3f(this.z, 1, this.w); }
  get zio(): V3f { return new V3f(this.z, 1, 0); }
  get zii(): V3f { return new V3f(this.z, 1, 1); }
  get wxx(): V3f { return new V3f(this.w, this.x, this.x); }
  get wxy(): V3f { return new V3f(this.w, this.x, this.y); }
  get wxz(): V3f { return new V3f(this.w, this.x, this.z); }
  get wxw(): V3f { return new V3f(this.w, this.x, this.w); }
  get wxo(): V3f { return new V3f(this.w, this.x, 0); }
  get wxi(): V3f { return new V3f(this.w, this.x, 1); }
  get wyx(): V3f { return new V3f(this.w, this.y, this.x); }
  get wyy(): V3f { return new V3f(this.w, this.y, this.y); }
  get wyz(): V3f { return new V3f(this.w, this.y, this.z); }
  get wyw(): V3f { return new V3f(this.w, this.y, this.w); }
  get wyo(): V3f { return new V3f(this.w, this.y, 0); }
  get wyi(): V3f { return new V3f(this.w, this.y, 1); }
  get wzx(): V3f { return new V3f(this.w, this.z, this.x); }
  get wzy(): V3f { return new V3f(this.w, this.z, this.y); }
  get wzz(): V3f { return new V3f(this.w, this.z, this.z); }
  get wzw(): V3f { return new V3f(this.w, this.z, this.w); }
  get wzo(): V3f { return new V3f(this.w, this.z, 0); }
  get wzi(): V3f { return new V3f(this.w, this.z, 1); }
  get wwx(): V3f { return new V3f(this.w, this.w, this.x); }
  get wwy(): V3f { return new V3f(this.w, this.w, this.y); }
  get wwz(): V3f { return new V3f(this.w, this.w, this.z); }
  get www(): V3f { return new V3f(this.w, this.w, this.w); }
  get wwo(): V3f { return new V3f(this.w, this.w, 0); }
  get wwi(): V3f { return new V3f(this.w, this.w, 1); }
  get wox(): V3f { return new V3f(this.w, 0, this.x); }
  get woy(): V3f { return new V3f(this.w, 0, this.y); }
  get woz(): V3f { return new V3f(this.w, 0, this.z); }
  get wow(): V3f { return new V3f(this.w, 0, this.w); }
  get woo(): V3f { return new V3f(this.w, 0, 0); }
  get woi(): V3f { return new V3f(this.w, 0, 1); }
  get wix(): V3f { return new V3f(this.w, 1, this.x); }
  get wiy(): V3f { return new V3f(this.w, 1, this.y); }
  get wiz(): V3f { return new V3f(this.w, 1, this.z); }
  get wiw(): V3f { return new V3f(this.w, 1, this.w); }
  get wio(): V3f { return new V3f(this.w, 1, 0); }
  get wii(): V3f { return new V3f(this.w, 1, 1); }
  get oxx(): V3f { return new V3f(0, this.x, this.x); }
  get oxy(): V3f { return new V3f(0, this.x, this.y); }
  get oxz(): V3f { return new V3f(0, this.x, this.z); }
  get oxw(): V3f { return new V3f(0, this.x, this.w); }
  get oxo(): V3f { return new V3f(0, this.x, 0); }
  get oxi(): V3f { return new V3f(0, this.x, 1); }
  get oyx(): V3f { return new V3f(0, this.y, this.x); }
  get oyy(): V3f { return new V3f(0, this.y, this.y); }
  get oyz(): V3f { return new V3f(0, this.y, this.z); }
  get oyw(): V3f { return new V3f(0, this.y, this.w); }
  get oyo(): V3f { return new V3f(0, this.y, 0); }
  get oyi(): V3f { return new V3f(0, this.y, 1); }
  get ozx(): V3f { return new V3f(0, this.z, this.x); }
  get ozy(): V3f { return new V3f(0, this.z, this.y); }
  get ozz(): V3f { return new V3f(0, this.z, this.z); }
  get ozw(): V3f { return new V3f(0, this.z, this.w); }
  get ozo(): V3f { return new V3f(0, this.z, 0); }
  get ozi(): V3f { return new V3f(0, this.z, 1); }
  get owx(): V3f { return new V3f(0, this.w, this.x); }
  get owy(): V3f { return new V3f(0, this.w, this.y); }
  get owz(): V3f { return new V3f(0, this.w, this.z); }
  get oww(): V3f { return new V3f(0, this.w, this.w); }
  get owo(): V3f { return new V3f(0, this.w, 0); }
  get owi(): V3f { return new V3f(0, this.w, 1); }
  get oox(): V3f { return new V3f(0, 0, this.x); }
  get ooy(): V3f { return new V3f(0, 0, this.y); }
  get ooz(): V3f { return new V3f(0, 0, this.z); }
  get oow(): V3f { return new V3f(0, 0, this.w); }
  get oix(): V3f { return new V3f(0, 1, this.x); }
  get oiy(): V3f { return new V3f(0, 1, this.y); }
  get oiz(): V3f { return new V3f(0, 1, this.z); }
  get oiw(): V3f { return new V3f(0, 1, this.w); }
  get ixx(): V3f { return new V3f(1, this.x, this.x); }
  get ixy(): V3f { return new V3f(1, this.x, this.y); }
  get ixz(): V3f { return new V3f(1, this.x, this.z); }
  get ixw(): V3f { return new V3f(1, this.x, this.w); }
  get ixo(): V3f { return new V3f(1, this.x, 0); }
  get ixi(): V3f { return new V3f(1, this.x, 1); }
  get iyx(): V3f { return new V3f(1, this.y, this.x); }
  get iyy(): V3f { return new V3f(1, this.y, this.y); }
  get iyz(): V3f { return new V3f(1, this.y, this.z); }
  get iyw(): V3f { return new V3f(1, this.y, this.w); }
  get iyo(): V3f { return new V3f(1, this.y, 0); }
  get iyi(): V3f { return new V3f(1, this.y, 1); }
  get izx(): V3f { return new V3f(1, this.z, this.x); }
  get izy(): V3f { return new V3f(1, this.z, this.y); }
  get izz(): V3f { return new V3f(1, this.z, this.z); }
  get izw(): V3f { return new V3f(1, this.z, this.w); }
  get izo(): V3f { return new V3f(1, this.z, 0); }
  get izi(): V3f { return new V3f(1, this.z, 1); }
  get iwx(): V3f { return new V3f(1, this.w, this.x); }
  get iwy(): V3f { return new V3f(1, this.w, this.y); }
  get iwz(): V3f { return new V3f(1, this.w, this.z); }
  get iww(): V3f { return new V3f(1, this.w, this.w); }
  get iwo(): V3f { return new V3f(1, this.w, 0); }
  get iwi(): V3f { return new V3f(1, this.w, 1); }
  get iox(): V3f { return new V3f(1, 0, this.x); }
  get ioy(): V3f { return new V3f(1, 0, this.y); }
  get ioz(): V3f { return new V3f(1, 0, this.z); }
  get iow(): V3f { return new V3f(1, 0, this.w); }
  get iix(): V3f { return new V3f(1, 1, this.x); }
  get iiy(): V3f { return new V3f(1, 1, this.y); }
  get iiz(): V3f { return new V3f(1, 1, this.z); }
  get iiw(): V3f { return new V3f(1, 1, this.w); }
  get xxn(): V3f { return new V3f(this.x, this.x, -1); }
  get xyn(): V3f { return new V3f(this.x, this.y, -1); }
  get xzn(): V3f { return new V3f(this.x, this.z, -1); }
  get xwn(): V3f { return new V3f(this.x, this.w, -1); }
  get xnx(): V3f { return new V3f(this.x, -1, this.x); }
  get xny(): V3f { return new V3f(this.x, -1, this.y); }
  get xnz(): V3f { return new V3f(this.x, -1, this.z); }
  get xnw(): V3f { return new V3f(this.x, -1, this.w); }
  get xnn(): V3f { return new V3f(this.x, -1, -1); }
  get xno(): V3f { return new V3f(this.x, -1, 0); }
  get xnp(): V3f { return new V3f(this.x, -1, 1); }
  get xon(): V3f { return new V3f(this.x, 0, -1); }
  get xpn(): V3f { return new V3f(this.x, 1, -1); }
  get yxn(): V3f { return new V3f(this.y, this.x, -1); }
  get yyn(): V3f { return new V3f(this.y, this.y, -1); }
  get yzn(): V3f { return new V3f(this.y, this.z, -1); }
  get ywn(): V3f { return new V3f(this.y, this.w, -1); }
  get ynx(): V3f { return new V3f(this.y, -1, this.x); }
  get yny(): V3f { return new V3f(this.y, -1, this.y); }
  get ynz(): V3f { return new V3f(this.y, -1, this.z); }
  get ynw(): V3f { return new V3f(this.y, -1, this.w); }
  get ynn(): V3f { return new V3f(this.y, -1, -1); }
  get yno(): V3f { return new V3f(this.y, -1, 0); }
  get ynp(): V3f { return new V3f(this.y, -1, 1); }
  get yon(): V3f { return new V3f(this.y, 0, -1); }
  get ypn(): V3f { return new V3f(this.y, 1, -1); }
  get zxn(): V3f { return new V3f(this.z, this.x, -1); }
  get zyn(): V3f { return new V3f(this.z, this.y, -1); }
  get zzn(): V3f { return new V3f(this.z, this.z, -1); }
  get zwn(): V3f { return new V3f(this.z, this.w, -1); }
  get znx(): V3f { return new V3f(this.z, -1, this.x); }
  get zny(): V3f { return new V3f(this.z, -1, this.y); }
  get znz(): V3f { return new V3f(this.z, -1, this.z); }
  get znw(): V3f { return new V3f(this.z, -1, this.w); }
  get znn(): V3f { return new V3f(this.z, -1, -1); }
  get zno(): V3f { return new V3f(this.z, -1, 0); }
  get znp(): V3f { return new V3f(this.z, -1, 1); }
  get zon(): V3f { return new V3f(this.z, 0, -1); }
  get zpn(): V3f { return new V3f(this.z, 1, -1); }
  get wxn(): V3f { return new V3f(this.w, this.x, -1); }
  get wyn(): V3f { return new V3f(this.w, this.y, -1); }
  get wzn(): V3f { return new V3f(this.w, this.z, -1); }
  get wwn(): V3f { return new V3f(this.w, this.w, -1); }
  get wnx(): V3f { return new V3f(this.w, -1, this.x); }
  get wny(): V3f { return new V3f(this.w, -1, this.y); }
  get wnz(): V3f { return new V3f(this.w, -1, this.z); }
  get wnw(): V3f { return new V3f(this.w, -1, this.w); }
  get wnn(): V3f { return new V3f(this.w, -1, -1); }
  get wno(): V3f { return new V3f(this.w, -1, 0); }
  get wnp(): V3f { return new V3f(this.w, -1, 1); }
  get won(): V3f { return new V3f(this.w, 0, -1); }
  get wpn(): V3f { return new V3f(this.w, 1, -1); }
  get nxx(): V3f { return new V3f(-1, this.x, this.x); }
  get nxy(): V3f { return new V3f(-1, this.x, this.y); }
  get nxz(): V3f { return new V3f(-1, this.x, this.z); }
  get nxw(): V3f { return new V3f(-1, this.x, this.w); }
  get nxn(): V3f { return new V3f(-1, this.x, -1); }
  get nxo(): V3f { return new V3f(-1, this.x, 0); }
  get nxp(): V3f { return new V3f(-1, this.x, 1); }
  get nyx(): V3f { return new V3f(-1, this.y, this.x); }
  get nyy(): V3f { return new V3f(-1, this.y, this.y); }
  get nyz(): V3f { return new V3f(-1, this.y, this.z); }
  get nyw(): V3f { return new V3f(-1, this.y, this.w); }
  get nyn(): V3f { return new V3f(-1, this.y, -1); }
  get nyo(): V3f { return new V3f(-1, this.y, 0); }
  get nyp(): V3f { return new V3f(-1, this.y, 1); }
  get nzx(): V3f { return new V3f(-1, this.z, this.x); }
  get nzy(): V3f { return new V3f(-1, this.z, this.y); }
  get nzz(): V3f { return new V3f(-1, this.z, this.z); }
  get nzw(): V3f { return new V3f(-1, this.z, this.w); }
  get nzn(): V3f { return new V3f(-1, this.z, -1); }
  get nzo(): V3f { return new V3f(-1, this.z, 0); }
  get nzp(): V3f { return new V3f(-1, this.z, 1); }
  get nwx(): V3f { return new V3f(-1, this.w, this.x); }
  get nwy(): V3f { return new V3f(-1, this.w, this.y); }
  get nwz(): V3f { return new V3f(-1, this.w, this.z); }
  get nww(): V3f { return new V3f(-1, this.w, this.w); }
  get nwn(): V3f { return new V3f(-1, this.w, -1); }
  get nwo(): V3f { return new V3f(-1, this.w, 0); }
  get nwp(): V3f { return new V3f(-1, this.w, 1); }
  get nnx(): V3f { return new V3f(-1, -1, this.x); }
  get nny(): V3f { return new V3f(-1, -1, this.y); }
  get nnz(): V3f { return new V3f(-1, -1, this.z); }
  get nnw(): V3f { return new V3f(-1, -1, this.w); }
  get nox(): V3f { return new V3f(-1, 0, this.x); }
  get noy(): V3f { return new V3f(-1, 0, this.y); }
  get noz(): V3f { return new V3f(-1, 0, this.z); }
  get now(): V3f { return new V3f(-1, 0, this.w); }
  get npx(): V3f { return new V3f(-1, 1, this.x); }
  get npy(): V3f { return new V3f(-1, 1, this.y); }
  get npz(): V3f { return new V3f(-1, 1, this.z); }
  get npw(): V3f { return new V3f(-1, 1, this.w); }
  get oxn(): V3f { return new V3f(0, this.x, -1); }
  get oyn(): V3f { return new V3f(0, this.y, -1); }
  get ozn(): V3f { return new V3f(0, this.z, -1); }
  get own(): V3f { return new V3f(0, this.w, -1); }
  get onx(): V3f { return new V3f(0, -1, this.x); }
  get ony(): V3f { return new V3f(0, -1, this.y); }
  get onz(): V3f { return new V3f(0, -1, this.z); }
  get onw(): V3f { return new V3f(0, -1, this.w); }
  get pxn(): V3f { return new V3f(1, this.x, -1); }
  get pyn(): V3f { return new V3f(1, this.y, -1); }
  get pzn(): V3f { return new V3f(1, this.z, -1); }
  get pwn(): V3f { return new V3f(1, this.w, -1); }
  get pnx(): V3f { return new V3f(1, -1, this.x); }
  get pny(): V3f { return new V3f(1, -1, this.y); }
  get pnz(): V3f { return new V3f(1, -1, this.z); }
  get pnw(): V3f { return new V3f(1, -1, this.w); }
  get xxxx(): V4f { return new V4f(this.x, this.x, this.x, this.x); }
  get xxxy(): V4f { return new V4f(this.x, this.x, this.x, this.y); }
  get xxxz(): V4f { return new V4f(this.x, this.x, this.x, this.z); }
  get xxxw(): V4f { return new V4f(this.x, this.x, this.x, this.w); }
  get xxxo(): V4f { return new V4f(this.x, this.x, this.x, 0); }
  get xxxi(): V4f { return new V4f(this.x, this.x, this.x, 1); }
  get xxyx(): V4f { return new V4f(this.x, this.x, this.y, this.x); }
  get xxyy(): V4f { return new V4f(this.x, this.x, this.y, this.y); }
  get xxyz(): V4f { return new V4f(this.x, this.x, this.y, this.z); }
  get xxyw(): V4f { return new V4f(this.x, this.x, this.y, this.w); }
  get xxyo(): V4f { return new V4f(this.x, this.x, this.y, 0); }
  get xxyi(): V4f { return new V4f(this.x, this.x, this.y, 1); }
  get xxzx(): V4f { return new V4f(this.x, this.x, this.z, this.x); }
  get xxzy(): V4f { return new V4f(this.x, this.x, this.z, this.y); }
  get xxzz(): V4f { return new V4f(this.x, this.x, this.z, this.z); }
  get xxzw(): V4f { return new V4f(this.x, this.x, this.z, this.w); }
  get xxzo(): V4f { return new V4f(this.x, this.x, this.z, 0); }
  get xxzi(): V4f { return new V4f(this.x, this.x, this.z, 1); }
  get xxwx(): V4f { return new V4f(this.x, this.x, this.w, this.x); }
  get xxwy(): V4f { return new V4f(this.x, this.x, this.w, this.y); }
  get xxwz(): V4f { return new V4f(this.x, this.x, this.w, this.z); }
  get xxww(): V4f { return new V4f(this.x, this.x, this.w, this.w); }
  get xxwo(): V4f { return new V4f(this.x, this.x, this.w, 0); }
  get xxwi(): V4f { return new V4f(this.x, this.x, this.w, 1); }
  get xxox(): V4f { return new V4f(this.x, this.x, 0, this.x); }
  get xxoy(): V4f { return new V4f(this.x, this.x, 0, this.y); }
  get xxoz(): V4f { return new V4f(this.x, this.x, 0, this.z); }
  get xxow(): V4f { return new V4f(this.x, this.x, 0, this.w); }
  get xxoo(): V4f { return new V4f(this.x, this.x, 0, 0); }
  get xxoi(): V4f { return new V4f(this.x, this.x, 0, 1); }
  get xxix(): V4f { return new V4f(this.x, this.x, 1, this.x); }
  get xxiy(): V4f { return new V4f(this.x, this.x, 1, this.y); }
  get xxiz(): V4f { return new V4f(this.x, this.x, 1, this.z); }
  get xxiw(): V4f { return new V4f(this.x, this.x, 1, this.w); }
  get xxio(): V4f { return new V4f(this.x, this.x, 1, 0); }
  get xxii(): V4f { return new V4f(this.x, this.x, 1, 1); }
  get xyxx(): V4f { return new V4f(this.x, this.y, this.x, this.x); }
  get xyxy(): V4f { return new V4f(this.x, this.y, this.x, this.y); }
  get xyxz(): V4f { return new V4f(this.x, this.y, this.x, this.z); }
  get xyxw(): V4f { return new V4f(this.x, this.y, this.x, this.w); }
  get xyxo(): V4f { return new V4f(this.x, this.y, this.x, 0); }
  get xyxi(): V4f { return new V4f(this.x, this.y, this.x, 1); }
  get xyyx(): V4f { return new V4f(this.x, this.y, this.y, this.x); }
  get xyyy(): V4f { return new V4f(this.x, this.y, this.y, this.y); }
  get xyyz(): V4f { return new V4f(this.x, this.y, this.y, this.z); }
  get xyyw(): V4f { return new V4f(this.x, this.y, this.y, this.w); }
  get xyyo(): V4f { return new V4f(this.x, this.y, this.y, 0); }
  get xyyi(): V4f { return new V4f(this.x, this.y, this.y, 1); }
  get xyzx(): V4f { return new V4f(this.x, this.y, this.z, this.x); }
  get xyzy(): V4f { return new V4f(this.x, this.y, this.z, this.y); }
  get xyzz(): V4f { return new V4f(this.x, this.y, this.z, this.z); }
  get xyzw(): V4f { return new V4f(this.x, this.y, this.z, this.w); }
  get xyzo(): V4f { return new V4f(this.x, this.y, this.z, 0); }
  get xyzi(): V4f { return new V4f(this.x, this.y, this.z, 1); }
  get xywx(): V4f { return new V4f(this.x, this.y, this.w, this.x); }
  get xywy(): V4f { return new V4f(this.x, this.y, this.w, this.y); }
  get xywz(): V4f { return new V4f(this.x, this.y, this.w, this.z); }
  get xyww(): V4f { return new V4f(this.x, this.y, this.w, this.w); }
  get xywo(): V4f { return new V4f(this.x, this.y, this.w, 0); }
  get xywi(): V4f { return new V4f(this.x, this.y, this.w, 1); }
  get xyox(): V4f { return new V4f(this.x, this.y, 0, this.x); }
  get xyoy(): V4f { return new V4f(this.x, this.y, 0, this.y); }
  get xyoz(): V4f { return new V4f(this.x, this.y, 0, this.z); }
  get xyow(): V4f { return new V4f(this.x, this.y, 0, this.w); }
  get xyoo(): V4f { return new V4f(this.x, this.y, 0, 0); }
  get xyoi(): V4f { return new V4f(this.x, this.y, 0, 1); }
  get xyix(): V4f { return new V4f(this.x, this.y, 1, this.x); }
  get xyiy(): V4f { return new V4f(this.x, this.y, 1, this.y); }
  get xyiz(): V4f { return new V4f(this.x, this.y, 1, this.z); }
  get xyiw(): V4f { return new V4f(this.x, this.y, 1, this.w); }
  get xyio(): V4f { return new V4f(this.x, this.y, 1, 0); }
  get xyii(): V4f { return new V4f(this.x, this.y, 1, 1); }
  get xzxx(): V4f { return new V4f(this.x, this.z, this.x, this.x); }
  get xzxy(): V4f { return new V4f(this.x, this.z, this.x, this.y); }
  get xzxz(): V4f { return new V4f(this.x, this.z, this.x, this.z); }
  get xzxw(): V4f { return new V4f(this.x, this.z, this.x, this.w); }
  get xzxo(): V4f { return new V4f(this.x, this.z, this.x, 0); }
  get xzxi(): V4f { return new V4f(this.x, this.z, this.x, 1); }
  get xzyx(): V4f { return new V4f(this.x, this.z, this.y, this.x); }
  get xzyy(): V4f { return new V4f(this.x, this.z, this.y, this.y); }
  get xzyz(): V4f { return new V4f(this.x, this.z, this.y, this.z); }
  get xzyw(): V4f { return new V4f(this.x, this.z, this.y, this.w); }
  get xzyo(): V4f { return new V4f(this.x, this.z, this.y, 0); }
  get xzyi(): V4f { return new V4f(this.x, this.z, this.y, 1); }
  get xzzx(): V4f { return new V4f(this.x, this.z, this.z, this.x); }
  get xzzy(): V4f { return new V4f(this.x, this.z, this.z, this.y); }
  get xzzz(): V4f { return new V4f(this.x, this.z, this.z, this.z); }
  get xzzw(): V4f { return new V4f(this.x, this.z, this.z, this.w); }
  get xzzo(): V4f { return new V4f(this.x, this.z, this.z, 0); }
  get xzzi(): V4f { return new V4f(this.x, this.z, this.z, 1); }
  get xzwx(): V4f { return new V4f(this.x, this.z, this.w, this.x); }
  get xzwy(): V4f { return new V4f(this.x, this.z, this.w, this.y); }
  get xzwz(): V4f { return new V4f(this.x, this.z, this.w, this.z); }
  get xzww(): V4f { return new V4f(this.x, this.z, this.w, this.w); }
  get xzwo(): V4f { return new V4f(this.x, this.z, this.w, 0); }
  get xzwi(): V4f { return new V4f(this.x, this.z, this.w, 1); }
  get xzox(): V4f { return new V4f(this.x, this.z, 0, this.x); }
  get xzoy(): V4f { return new V4f(this.x, this.z, 0, this.y); }
  get xzoz(): V4f { return new V4f(this.x, this.z, 0, this.z); }
  get xzow(): V4f { return new V4f(this.x, this.z, 0, this.w); }
  get xzoo(): V4f { return new V4f(this.x, this.z, 0, 0); }
  get xzoi(): V4f { return new V4f(this.x, this.z, 0, 1); }
  get xzix(): V4f { return new V4f(this.x, this.z, 1, this.x); }
  get xziy(): V4f { return new V4f(this.x, this.z, 1, this.y); }
  get xziz(): V4f { return new V4f(this.x, this.z, 1, this.z); }
  get xziw(): V4f { return new V4f(this.x, this.z, 1, this.w); }
  get xzio(): V4f { return new V4f(this.x, this.z, 1, 0); }
  get xzii(): V4f { return new V4f(this.x, this.z, 1, 1); }
  get xwxx(): V4f { return new V4f(this.x, this.w, this.x, this.x); }
  get xwxy(): V4f { return new V4f(this.x, this.w, this.x, this.y); }
  get xwxz(): V4f { return new V4f(this.x, this.w, this.x, this.z); }
  get xwxw(): V4f { return new V4f(this.x, this.w, this.x, this.w); }
  get xwxo(): V4f { return new V4f(this.x, this.w, this.x, 0); }
  get xwxi(): V4f { return new V4f(this.x, this.w, this.x, 1); }
  get xwyx(): V4f { return new V4f(this.x, this.w, this.y, this.x); }
  get xwyy(): V4f { return new V4f(this.x, this.w, this.y, this.y); }
  get xwyz(): V4f { return new V4f(this.x, this.w, this.y, this.z); }
  get xwyw(): V4f { return new V4f(this.x, this.w, this.y, this.w); }
  get xwyo(): V4f { return new V4f(this.x, this.w, this.y, 0); }
  get xwyi(): V4f { return new V4f(this.x, this.w, this.y, 1); }
  get xwzx(): V4f { return new V4f(this.x, this.w, this.z, this.x); }
  get xwzy(): V4f { return new V4f(this.x, this.w, this.z, this.y); }
  get xwzz(): V4f { return new V4f(this.x, this.w, this.z, this.z); }
  get xwzw(): V4f { return new V4f(this.x, this.w, this.z, this.w); }
  get xwzo(): V4f { return new V4f(this.x, this.w, this.z, 0); }
  get xwzi(): V4f { return new V4f(this.x, this.w, this.z, 1); }
  get xwwx(): V4f { return new V4f(this.x, this.w, this.w, this.x); }
  get xwwy(): V4f { return new V4f(this.x, this.w, this.w, this.y); }
  get xwwz(): V4f { return new V4f(this.x, this.w, this.w, this.z); }
  get xwww(): V4f { return new V4f(this.x, this.w, this.w, this.w); }
  get xwwo(): V4f { return new V4f(this.x, this.w, this.w, 0); }
  get xwwi(): V4f { return new V4f(this.x, this.w, this.w, 1); }
  get xwox(): V4f { return new V4f(this.x, this.w, 0, this.x); }
  get xwoy(): V4f { return new V4f(this.x, this.w, 0, this.y); }
  get xwoz(): V4f { return new V4f(this.x, this.w, 0, this.z); }
  get xwow(): V4f { return new V4f(this.x, this.w, 0, this.w); }
  get xwoo(): V4f { return new V4f(this.x, this.w, 0, 0); }
  get xwoi(): V4f { return new V4f(this.x, this.w, 0, 1); }
  get xwix(): V4f { return new V4f(this.x, this.w, 1, this.x); }
  get xwiy(): V4f { return new V4f(this.x, this.w, 1, this.y); }
  get xwiz(): V4f { return new V4f(this.x, this.w, 1, this.z); }
  get xwiw(): V4f { return new V4f(this.x, this.w, 1, this.w); }
  get xwio(): V4f { return new V4f(this.x, this.w, 1, 0); }
  get xwii(): V4f { return new V4f(this.x, this.w, 1, 1); }
  get xoxx(): V4f { return new V4f(this.x, 0, this.x, this.x); }
  get xoxy(): V4f { return new V4f(this.x, 0, this.x, this.y); }
  get xoxz(): V4f { return new V4f(this.x, 0, this.x, this.z); }
  get xoxw(): V4f { return new V4f(this.x, 0, this.x, this.w); }
  get xoxo(): V4f { return new V4f(this.x, 0, this.x, 0); }
  get xoxi(): V4f { return new V4f(this.x, 0, this.x, 1); }
  get xoyx(): V4f { return new V4f(this.x, 0, this.y, this.x); }
  get xoyy(): V4f { return new V4f(this.x, 0, this.y, this.y); }
  get xoyz(): V4f { return new V4f(this.x, 0, this.y, this.z); }
  get xoyw(): V4f { return new V4f(this.x, 0, this.y, this.w); }
  get xoyo(): V4f { return new V4f(this.x, 0, this.y, 0); }
  get xoyi(): V4f { return new V4f(this.x, 0, this.y, 1); }
  get xozx(): V4f { return new V4f(this.x, 0, this.z, this.x); }
  get xozy(): V4f { return new V4f(this.x, 0, this.z, this.y); }
  get xozz(): V4f { return new V4f(this.x, 0, this.z, this.z); }
  get xozw(): V4f { return new V4f(this.x, 0, this.z, this.w); }
  get xozo(): V4f { return new V4f(this.x, 0, this.z, 0); }
  get xozi(): V4f { return new V4f(this.x, 0, this.z, 1); }
  get xowx(): V4f { return new V4f(this.x, 0, this.w, this.x); }
  get xowy(): V4f { return new V4f(this.x, 0, this.w, this.y); }
  get xowz(): V4f { return new V4f(this.x, 0, this.w, this.z); }
  get xoww(): V4f { return new V4f(this.x, 0, this.w, this.w); }
  get xowo(): V4f { return new V4f(this.x, 0, this.w, 0); }
  get xowi(): V4f { return new V4f(this.x, 0, this.w, 1); }
  get xoox(): V4f { return new V4f(this.x, 0, 0, this.x); }
  get xooy(): V4f { return new V4f(this.x, 0, 0, this.y); }
  get xooz(): V4f { return new V4f(this.x, 0, 0, this.z); }
  get xoow(): V4f { return new V4f(this.x, 0, 0, this.w); }
  get xooo(): V4f { return new V4f(this.x, 0, 0, 0); }
  get xooi(): V4f { return new V4f(this.x, 0, 0, 1); }
  get xoix(): V4f { return new V4f(this.x, 0, 1, this.x); }
  get xoiy(): V4f { return new V4f(this.x, 0, 1, this.y); }
  get xoiz(): V4f { return new V4f(this.x, 0, 1, this.z); }
  get xoiw(): V4f { return new V4f(this.x, 0, 1, this.w); }
  get xoio(): V4f { return new V4f(this.x, 0, 1, 0); }
  get xoii(): V4f { return new V4f(this.x, 0, 1, 1); }
  get xixx(): V4f { return new V4f(this.x, 1, this.x, this.x); }
  get xixy(): V4f { return new V4f(this.x, 1, this.x, this.y); }
  get xixz(): V4f { return new V4f(this.x, 1, this.x, this.z); }
  get xixw(): V4f { return new V4f(this.x, 1, this.x, this.w); }
  get xixo(): V4f { return new V4f(this.x, 1, this.x, 0); }
  get xixi(): V4f { return new V4f(this.x, 1, this.x, 1); }
  get xiyx(): V4f { return new V4f(this.x, 1, this.y, this.x); }
  get xiyy(): V4f { return new V4f(this.x, 1, this.y, this.y); }
  get xiyz(): V4f { return new V4f(this.x, 1, this.y, this.z); }
  get xiyw(): V4f { return new V4f(this.x, 1, this.y, this.w); }
  get xiyo(): V4f { return new V4f(this.x, 1, this.y, 0); }
  get xiyi(): V4f { return new V4f(this.x, 1, this.y, 1); }
  get xizx(): V4f { return new V4f(this.x, 1, this.z, this.x); }
  get xizy(): V4f { return new V4f(this.x, 1, this.z, this.y); }
  get xizz(): V4f { return new V4f(this.x, 1, this.z, this.z); }
  get xizw(): V4f { return new V4f(this.x, 1, this.z, this.w); }
  get xizo(): V4f { return new V4f(this.x, 1, this.z, 0); }
  get xizi(): V4f { return new V4f(this.x, 1, this.z, 1); }
  get xiwx(): V4f { return new V4f(this.x, 1, this.w, this.x); }
  get xiwy(): V4f { return new V4f(this.x, 1, this.w, this.y); }
  get xiwz(): V4f { return new V4f(this.x, 1, this.w, this.z); }
  get xiww(): V4f { return new V4f(this.x, 1, this.w, this.w); }
  get xiwo(): V4f { return new V4f(this.x, 1, this.w, 0); }
  get xiwi(): V4f { return new V4f(this.x, 1, this.w, 1); }
  get xiox(): V4f { return new V4f(this.x, 1, 0, this.x); }
  get xioy(): V4f { return new V4f(this.x, 1, 0, this.y); }
  get xioz(): V4f { return new V4f(this.x, 1, 0, this.z); }
  get xiow(): V4f { return new V4f(this.x, 1, 0, this.w); }
  get xioo(): V4f { return new V4f(this.x, 1, 0, 0); }
  get xioi(): V4f { return new V4f(this.x, 1, 0, 1); }
  get xiix(): V4f { return new V4f(this.x, 1, 1, this.x); }
  get xiiy(): V4f { return new V4f(this.x, 1, 1, this.y); }
  get xiiz(): V4f { return new V4f(this.x, 1, 1, this.z); }
  get xiiw(): V4f { return new V4f(this.x, 1, 1, this.w); }
  get xiio(): V4f { return new V4f(this.x, 1, 1, 0); }
  get xiii(): V4f { return new V4f(this.x, 1, 1, 1); }
  get yxxx(): V4f { return new V4f(this.y, this.x, this.x, this.x); }
  get yxxy(): V4f { return new V4f(this.y, this.x, this.x, this.y); }
  get yxxz(): V4f { return new V4f(this.y, this.x, this.x, this.z); }
  get yxxw(): V4f { return new V4f(this.y, this.x, this.x, this.w); }
  get yxxo(): V4f { return new V4f(this.y, this.x, this.x, 0); }
  get yxxi(): V4f { return new V4f(this.y, this.x, this.x, 1); }
  get yxyx(): V4f { return new V4f(this.y, this.x, this.y, this.x); }
  get yxyy(): V4f { return new V4f(this.y, this.x, this.y, this.y); }
  get yxyz(): V4f { return new V4f(this.y, this.x, this.y, this.z); }
  get yxyw(): V4f { return new V4f(this.y, this.x, this.y, this.w); }
  get yxyo(): V4f { return new V4f(this.y, this.x, this.y, 0); }
  get yxyi(): V4f { return new V4f(this.y, this.x, this.y, 1); }
  get yxzx(): V4f { return new V4f(this.y, this.x, this.z, this.x); }
  get yxzy(): V4f { return new V4f(this.y, this.x, this.z, this.y); }
  get yxzz(): V4f { return new V4f(this.y, this.x, this.z, this.z); }
  get yxzw(): V4f { return new V4f(this.y, this.x, this.z, this.w); }
  get yxzo(): V4f { return new V4f(this.y, this.x, this.z, 0); }
  get yxzi(): V4f { return new V4f(this.y, this.x, this.z, 1); }
  get yxwx(): V4f { return new V4f(this.y, this.x, this.w, this.x); }
  get yxwy(): V4f { return new V4f(this.y, this.x, this.w, this.y); }
  get yxwz(): V4f { return new V4f(this.y, this.x, this.w, this.z); }
  get yxww(): V4f { return new V4f(this.y, this.x, this.w, this.w); }
  get yxwo(): V4f { return new V4f(this.y, this.x, this.w, 0); }
  get yxwi(): V4f { return new V4f(this.y, this.x, this.w, 1); }
  get yxox(): V4f { return new V4f(this.y, this.x, 0, this.x); }
  get yxoy(): V4f { return new V4f(this.y, this.x, 0, this.y); }
  get yxoz(): V4f { return new V4f(this.y, this.x, 0, this.z); }
  get yxow(): V4f { return new V4f(this.y, this.x, 0, this.w); }
  get yxoo(): V4f { return new V4f(this.y, this.x, 0, 0); }
  get yxoi(): V4f { return new V4f(this.y, this.x, 0, 1); }
  get yxix(): V4f { return new V4f(this.y, this.x, 1, this.x); }
  get yxiy(): V4f { return new V4f(this.y, this.x, 1, this.y); }
  get yxiz(): V4f { return new V4f(this.y, this.x, 1, this.z); }
  get yxiw(): V4f { return new V4f(this.y, this.x, 1, this.w); }
  get yxio(): V4f { return new V4f(this.y, this.x, 1, 0); }
  get yxii(): V4f { return new V4f(this.y, this.x, 1, 1); }
  get yyxx(): V4f { return new V4f(this.y, this.y, this.x, this.x); }
  get yyxy(): V4f { return new V4f(this.y, this.y, this.x, this.y); }
  get yyxz(): V4f { return new V4f(this.y, this.y, this.x, this.z); }
  get yyxw(): V4f { return new V4f(this.y, this.y, this.x, this.w); }
  get yyxo(): V4f { return new V4f(this.y, this.y, this.x, 0); }
  get yyxi(): V4f { return new V4f(this.y, this.y, this.x, 1); }
  get yyyx(): V4f { return new V4f(this.y, this.y, this.y, this.x); }
  get yyyy(): V4f { return new V4f(this.y, this.y, this.y, this.y); }
  get yyyz(): V4f { return new V4f(this.y, this.y, this.y, this.z); }
  get yyyw(): V4f { return new V4f(this.y, this.y, this.y, this.w); }
  get yyyo(): V4f { return new V4f(this.y, this.y, this.y, 0); }
  get yyyi(): V4f { return new V4f(this.y, this.y, this.y, 1); }
  get yyzx(): V4f { return new V4f(this.y, this.y, this.z, this.x); }
  get yyzy(): V4f { return new V4f(this.y, this.y, this.z, this.y); }
  get yyzz(): V4f { return new V4f(this.y, this.y, this.z, this.z); }
  get yyzw(): V4f { return new V4f(this.y, this.y, this.z, this.w); }
  get yyzo(): V4f { return new V4f(this.y, this.y, this.z, 0); }
  get yyzi(): V4f { return new V4f(this.y, this.y, this.z, 1); }
  get yywx(): V4f { return new V4f(this.y, this.y, this.w, this.x); }
  get yywy(): V4f { return new V4f(this.y, this.y, this.w, this.y); }
  get yywz(): V4f { return new V4f(this.y, this.y, this.w, this.z); }
  get yyww(): V4f { return new V4f(this.y, this.y, this.w, this.w); }
  get yywo(): V4f { return new V4f(this.y, this.y, this.w, 0); }
  get yywi(): V4f { return new V4f(this.y, this.y, this.w, 1); }
  get yyox(): V4f { return new V4f(this.y, this.y, 0, this.x); }
  get yyoy(): V4f { return new V4f(this.y, this.y, 0, this.y); }
  get yyoz(): V4f { return new V4f(this.y, this.y, 0, this.z); }
  get yyow(): V4f { return new V4f(this.y, this.y, 0, this.w); }
  get yyoo(): V4f { return new V4f(this.y, this.y, 0, 0); }
  get yyoi(): V4f { return new V4f(this.y, this.y, 0, 1); }
  get yyix(): V4f { return new V4f(this.y, this.y, 1, this.x); }
  get yyiy(): V4f { return new V4f(this.y, this.y, 1, this.y); }
  get yyiz(): V4f { return new V4f(this.y, this.y, 1, this.z); }
  get yyiw(): V4f { return new V4f(this.y, this.y, 1, this.w); }
  get yyio(): V4f { return new V4f(this.y, this.y, 1, 0); }
  get yyii(): V4f { return new V4f(this.y, this.y, 1, 1); }
  get yzxx(): V4f { return new V4f(this.y, this.z, this.x, this.x); }
  get yzxy(): V4f { return new V4f(this.y, this.z, this.x, this.y); }
  get yzxz(): V4f { return new V4f(this.y, this.z, this.x, this.z); }
  get yzxw(): V4f { return new V4f(this.y, this.z, this.x, this.w); }
  get yzxo(): V4f { return new V4f(this.y, this.z, this.x, 0); }
  get yzxi(): V4f { return new V4f(this.y, this.z, this.x, 1); }
  get yzyx(): V4f { return new V4f(this.y, this.z, this.y, this.x); }
  get yzyy(): V4f { return new V4f(this.y, this.z, this.y, this.y); }
  get yzyz(): V4f { return new V4f(this.y, this.z, this.y, this.z); }
  get yzyw(): V4f { return new V4f(this.y, this.z, this.y, this.w); }
  get yzyo(): V4f { return new V4f(this.y, this.z, this.y, 0); }
  get yzyi(): V4f { return new V4f(this.y, this.z, this.y, 1); }
  get yzzx(): V4f { return new V4f(this.y, this.z, this.z, this.x); }
  get yzzy(): V4f { return new V4f(this.y, this.z, this.z, this.y); }
  get yzzz(): V4f { return new V4f(this.y, this.z, this.z, this.z); }
  get yzzw(): V4f { return new V4f(this.y, this.z, this.z, this.w); }
  get yzzo(): V4f { return new V4f(this.y, this.z, this.z, 0); }
  get yzzi(): V4f { return new V4f(this.y, this.z, this.z, 1); }
  get yzwx(): V4f { return new V4f(this.y, this.z, this.w, this.x); }
  get yzwy(): V4f { return new V4f(this.y, this.z, this.w, this.y); }
  get yzwz(): V4f { return new V4f(this.y, this.z, this.w, this.z); }
  get yzww(): V4f { return new V4f(this.y, this.z, this.w, this.w); }
  get yzwo(): V4f { return new V4f(this.y, this.z, this.w, 0); }
  get yzwi(): V4f { return new V4f(this.y, this.z, this.w, 1); }
  get yzox(): V4f { return new V4f(this.y, this.z, 0, this.x); }
  get yzoy(): V4f { return new V4f(this.y, this.z, 0, this.y); }
  get yzoz(): V4f { return new V4f(this.y, this.z, 0, this.z); }
  get yzow(): V4f { return new V4f(this.y, this.z, 0, this.w); }
  get yzoo(): V4f { return new V4f(this.y, this.z, 0, 0); }
  get yzoi(): V4f { return new V4f(this.y, this.z, 0, 1); }
  get yzix(): V4f { return new V4f(this.y, this.z, 1, this.x); }
  get yziy(): V4f { return new V4f(this.y, this.z, 1, this.y); }
  get yziz(): V4f { return new V4f(this.y, this.z, 1, this.z); }
  get yziw(): V4f { return new V4f(this.y, this.z, 1, this.w); }
  get yzio(): V4f { return new V4f(this.y, this.z, 1, 0); }
  get yzii(): V4f { return new V4f(this.y, this.z, 1, 1); }
  get ywxx(): V4f { return new V4f(this.y, this.w, this.x, this.x); }
  get ywxy(): V4f { return new V4f(this.y, this.w, this.x, this.y); }
  get ywxz(): V4f { return new V4f(this.y, this.w, this.x, this.z); }
  get ywxw(): V4f { return new V4f(this.y, this.w, this.x, this.w); }
  get ywxo(): V4f { return new V4f(this.y, this.w, this.x, 0); }
  get ywxi(): V4f { return new V4f(this.y, this.w, this.x, 1); }
  get ywyx(): V4f { return new V4f(this.y, this.w, this.y, this.x); }
  get ywyy(): V4f { return new V4f(this.y, this.w, this.y, this.y); }
  get ywyz(): V4f { return new V4f(this.y, this.w, this.y, this.z); }
  get ywyw(): V4f { return new V4f(this.y, this.w, this.y, this.w); }
  get ywyo(): V4f { return new V4f(this.y, this.w, this.y, 0); }
  get ywyi(): V4f { return new V4f(this.y, this.w, this.y, 1); }
  get ywzx(): V4f { return new V4f(this.y, this.w, this.z, this.x); }
  get ywzy(): V4f { return new V4f(this.y, this.w, this.z, this.y); }
  get ywzz(): V4f { return new V4f(this.y, this.w, this.z, this.z); }
  get ywzw(): V4f { return new V4f(this.y, this.w, this.z, this.w); }
  get ywzo(): V4f { return new V4f(this.y, this.w, this.z, 0); }
  get ywzi(): V4f { return new V4f(this.y, this.w, this.z, 1); }
  get ywwx(): V4f { return new V4f(this.y, this.w, this.w, this.x); }
  get ywwy(): V4f { return new V4f(this.y, this.w, this.w, this.y); }
  get ywwz(): V4f { return new V4f(this.y, this.w, this.w, this.z); }
  get ywww(): V4f { return new V4f(this.y, this.w, this.w, this.w); }
  get ywwo(): V4f { return new V4f(this.y, this.w, this.w, 0); }
  get ywwi(): V4f { return new V4f(this.y, this.w, this.w, 1); }
  get ywox(): V4f { return new V4f(this.y, this.w, 0, this.x); }
  get ywoy(): V4f { return new V4f(this.y, this.w, 0, this.y); }
  get ywoz(): V4f { return new V4f(this.y, this.w, 0, this.z); }
  get ywow(): V4f { return new V4f(this.y, this.w, 0, this.w); }
  get ywoo(): V4f { return new V4f(this.y, this.w, 0, 0); }
  get ywoi(): V4f { return new V4f(this.y, this.w, 0, 1); }
  get ywix(): V4f { return new V4f(this.y, this.w, 1, this.x); }
  get ywiy(): V4f { return new V4f(this.y, this.w, 1, this.y); }
  get ywiz(): V4f { return new V4f(this.y, this.w, 1, this.z); }
  get ywiw(): V4f { return new V4f(this.y, this.w, 1, this.w); }
  get ywio(): V4f { return new V4f(this.y, this.w, 1, 0); }
  get ywii(): V4f { return new V4f(this.y, this.w, 1, 1); }
  get yoxx(): V4f { return new V4f(this.y, 0, this.x, this.x); }
  get yoxy(): V4f { return new V4f(this.y, 0, this.x, this.y); }
  get yoxz(): V4f { return new V4f(this.y, 0, this.x, this.z); }
  get yoxw(): V4f { return new V4f(this.y, 0, this.x, this.w); }
  get yoxo(): V4f { return new V4f(this.y, 0, this.x, 0); }
  get yoxi(): V4f { return new V4f(this.y, 0, this.x, 1); }
  get yoyx(): V4f { return new V4f(this.y, 0, this.y, this.x); }
  get yoyy(): V4f { return new V4f(this.y, 0, this.y, this.y); }
  get yoyz(): V4f { return new V4f(this.y, 0, this.y, this.z); }
  get yoyw(): V4f { return new V4f(this.y, 0, this.y, this.w); }
  get yoyo(): V4f { return new V4f(this.y, 0, this.y, 0); }
  get yoyi(): V4f { return new V4f(this.y, 0, this.y, 1); }
  get yozx(): V4f { return new V4f(this.y, 0, this.z, this.x); }
  get yozy(): V4f { return new V4f(this.y, 0, this.z, this.y); }
  get yozz(): V4f { return new V4f(this.y, 0, this.z, this.z); }
  get yozw(): V4f { return new V4f(this.y, 0, this.z, this.w); }
  get yozo(): V4f { return new V4f(this.y, 0, this.z, 0); }
  get yozi(): V4f { return new V4f(this.y, 0, this.z, 1); }
  get yowx(): V4f { return new V4f(this.y, 0, this.w, this.x); }
  get yowy(): V4f { return new V4f(this.y, 0, this.w, this.y); }
  get yowz(): V4f { return new V4f(this.y, 0, this.w, this.z); }
  get yoww(): V4f { return new V4f(this.y, 0, this.w, this.w); }
  get yowo(): V4f { return new V4f(this.y, 0, this.w, 0); }
  get yowi(): V4f { return new V4f(this.y, 0, this.w, 1); }
  get yoox(): V4f { return new V4f(this.y, 0, 0, this.x); }
  get yooy(): V4f { return new V4f(this.y, 0, 0, this.y); }
  get yooz(): V4f { return new V4f(this.y, 0, 0, this.z); }
  get yoow(): V4f { return new V4f(this.y, 0, 0, this.w); }
  get yooo(): V4f { return new V4f(this.y, 0, 0, 0); }
  get yooi(): V4f { return new V4f(this.y, 0, 0, 1); }
  get yoix(): V4f { return new V4f(this.y, 0, 1, this.x); }
  get yoiy(): V4f { return new V4f(this.y, 0, 1, this.y); }
  get yoiz(): V4f { return new V4f(this.y, 0, 1, this.z); }
  get yoiw(): V4f { return new V4f(this.y, 0, 1, this.w); }
  get yoio(): V4f { return new V4f(this.y, 0, 1, 0); }
  get yoii(): V4f { return new V4f(this.y, 0, 1, 1); }
  get yixx(): V4f { return new V4f(this.y, 1, this.x, this.x); }
  get yixy(): V4f { return new V4f(this.y, 1, this.x, this.y); }
  get yixz(): V4f { return new V4f(this.y, 1, this.x, this.z); }
  get yixw(): V4f { return new V4f(this.y, 1, this.x, this.w); }
  get yixo(): V4f { return new V4f(this.y, 1, this.x, 0); }
  get yixi(): V4f { return new V4f(this.y, 1, this.x, 1); }
  get yiyx(): V4f { return new V4f(this.y, 1, this.y, this.x); }
  get yiyy(): V4f { return new V4f(this.y, 1, this.y, this.y); }
  get yiyz(): V4f { return new V4f(this.y, 1, this.y, this.z); }
  get yiyw(): V4f { return new V4f(this.y, 1, this.y, this.w); }
  get yiyo(): V4f { return new V4f(this.y, 1, this.y, 0); }
  get yiyi(): V4f { return new V4f(this.y, 1, this.y, 1); }
  get yizx(): V4f { return new V4f(this.y, 1, this.z, this.x); }
  get yizy(): V4f { return new V4f(this.y, 1, this.z, this.y); }
  get yizz(): V4f { return new V4f(this.y, 1, this.z, this.z); }
  get yizw(): V4f { return new V4f(this.y, 1, this.z, this.w); }
  get yizo(): V4f { return new V4f(this.y, 1, this.z, 0); }
  get yizi(): V4f { return new V4f(this.y, 1, this.z, 1); }
  get yiwx(): V4f { return new V4f(this.y, 1, this.w, this.x); }
  get yiwy(): V4f { return new V4f(this.y, 1, this.w, this.y); }
  get yiwz(): V4f { return new V4f(this.y, 1, this.w, this.z); }
  get yiww(): V4f { return new V4f(this.y, 1, this.w, this.w); }
  get yiwo(): V4f { return new V4f(this.y, 1, this.w, 0); }
  get yiwi(): V4f { return new V4f(this.y, 1, this.w, 1); }
  get yiox(): V4f { return new V4f(this.y, 1, 0, this.x); }
  get yioy(): V4f { return new V4f(this.y, 1, 0, this.y); }
  get yioz(): V4f { return new V4f(this.y, 1, 0, this.z); }
  get yiow(): V4f { return new V4f(this.y, 1, 0, this.w); }
  get yioo(): V4f { return new V4f(this.y, 1, 0, 0); }
  get yioi(): V4f { return new V4f(this.y, 1, 0, 1); }
  get yiix(): V4f { return new V4f(this.y, 1, 1, this.x); }
  get yiiy(): V4f { return new V4f(this.y, 1, 1, this.y); }
  get yiiz(): V4f { return new V4f(this.y, 1, 1, this.z); }
  get yiiw(): V4f { return new V4f(this.y, 1, 1, this.w); }
  get yiio(): V4f { return new V4f(this.y, 1, 1, 0); }
  get yiii(): V4f { return new V4f(this.y, 1, 1, 1); }
  get zxxx(): V4f { return new V4f(this.z, this.x, this.x, this.x); }
  get zxxy(): V4f { return new V4f(this.z, this.x, this.x, this.y); }
  get zxxz(): V4f { return new V4f(this.z, this.x, this.x, this.z); }
  get zxxw(): V4f { return new V4f(this.z, this.x, this.x, this.w); }
  get zxxo(): V4f { return new V4f(this.z, this.x, this.x, 0); }
  get zxxi(): V4f { return new V4f(this.z, this.x, this.x, 1); }
  get zxyx(): V4f { return new V4f(this.z, this.x, this.y, this.x); }
  get zxyy(): V4f { return new V4f(this.z, this.x, this.y, this.y); }
  get zxyz(): V4f { return new V4f(this.z, this.x, this.y, this.z); }
  get zxyw(): V4f { return new V4f(this.z, this.x, this.y, this.w); }
  get zxyo(): V4f { return new V4f(this.z, this.x, this.y, 0); }
  get zxyi(): V4f { return new V4f(this.z, this.x, this.y, 1); }
  get zxzx(): V4f { return new V4f(this.z, this.x, this.z, this.x); }
  get zxzy(): V4f { return new V4f(this.z, this.x, this.z, this.y); }
  get zxzz(): V4f { return new V4f(this.z, this.x, this.z, this.z); }
  get zxzw(): V4f { return new V4f(this.z, this.x, this.z, this.w); }
  get zxzo(): V4f { return new V4f(this.z, this.x, this.z, 0); }
  get zxzi(): V4f { return new V4f(this.z, this.x, this.z, 1); }
  get zxwx(): V4f { return new V4f(this.z, this.x, this.w, this.x); }
  get zxwy(): V4f { return new V4f(this.z, this.x, this.w, this.y); }
  get zxwz(): V4f { return new V4f(this.z, this.x, this.w, this.z); }
  get zxww(): V4f { return new V4f(this.z, this.x, this.w, this.w); }
  get zxwo(): V4f { return new V4f(this.z, this.x, this.w, 0); }
  get zxwi(): V4f { return new V4f(this.z, this.x, this.w, 1); }
  get zxox(): V4f { return new V4f(this.z, this.x, 0, this.x); }
  get zxoy(): V4f { return new V4f(this.z, this.x, 0, this.y); }
  get zxoz(): V4f { return new V4f(this.z, this.x, 0, this.z); }
  get zxow(): V4f { return new V4f(this.z, this.x, 0, this.w); }
  get zxoo(): V4f { return new V4f(this.z, this.x, 0, 0); }
  get zxoi(): V4f { return new V4f(this.z, this.x, 0, 1); }
  get zxix(): V4f { return new V4f(this.z, this.x, 1, this.x); }
  get zxiy(): V4f { return new V4f(this.z, this.x, 1, this.y); }
  get zxiz(): V4f { return new V4f(this.z, this.x, 1, this.z); }
  get zxiw(): V4f { return new V4f(this.z, this.x, 1, this.w); }
  get zxio(): V4f { return new V4f(this.z, this.x, 1, 0); }
  get zxii(): V4f { return new V4f(this.z, this.x, 1, 1); }
  get zyxx(): V4f { return new V4f(this.z, this.y, this.x, this.x); }
  get zyxy(): V4f { return new V4f(this.z, this.y, this.x, this.y); }
  get zyxz(): V4f { return new V4f(this.z, this.y, this.x, this.z); }
  get zyxw(): V4f { return new V4f(this.z, this.y, this.x, this.w); }
  get zyxo(): V4f { return new V4f(this.z, this.y, this.x, 0); }
  get zyxi(): V4f { return new V4f(this.z, this.y, this.x, 1); }
  get zyyx(): V4f { return new V4f(this.z, this.y, this.y, this.x); }
  get zyyy(): V4f { return new V4f(this.z, this.y, this.y, this.y); }
  get zyyz(): V4f { return new V4f(this.z, this.y, this.y, this.z); }
  get zyyw(): V4f { return new V4f(this.z, this.y, this.y, this.w); }
  get zyyo(): V4f { return new V4f(this.z, this.y, this.y, 0); }
  get zyyi(): V4f { return new V4f(this.z, this.y, this.y, 1); }
  get zyzx(): V4f { return new V4f(this.z, this.y, this.z, this.x); }
  get zyzy(): V4f { return new V4f(this.z, this.y, this.z, this.y); }
  get zyzz(): V4f { return new V4f(this.z, this.y, this.z, this.z); }
  get zyzw(): V4f { return new V4f(this.z, this.y, this.z, this.w); }
  get zyzo(): V4f { return new V4f(this.z, this.y, this.z, 0); }
  get zyzi(): V4f { return new V4f(this.z, this.y, this.z, 1); }
  get zywx(): V4f { return new V4f(this.z, this.y, this.w, this.x); }
  get zywy(): V4f { return new V4f(this.z, this.y, this.w, this.y); }
  get zywz(): V4f { return new V4f(this.z, this.y, this.w, this.z); }
  get zyww(): V4f { return new V4f(this.z, this.y, this.w, this.w); }
  get zywo(): V4f { return new V4f(this.z, this.y, this.w, 0); }
  get zywi(): V4f { return new V4f(this.z, this.y, this.w, 1); }
  get zyox(): V4f { return new V4f(this.z, this.y, 0, this.x); }
  get zyoy(): V4f { return new V4f(this.z, this.y, 0, this.y); }
  get zyoz(): V4f { return new V4f(this.z, this.y, 0, this.z); }
  get zyow(): V4f { return new V4f(this.z, this.y, 0, this.w); }
  get zyoo(): V4f { return new V4f(this.z, this.y, 0, 0); }
  get zyoi(): V4f { return new V4f(this.z, this.y, 0, 1); }
  get zyix(): V4f { return new V4f(this.z, this.y, 1, this.x); }
  get zyiy(): V4f { return new V4f(this.z, this.y, 1, this.y); }
  get zyiz(): V4f { return new V4f(this.z, this.y, 1, this.z); }
  get zyiw(): V4f { return new V4f(this.z, this.y, 1, this.w); }
  get zyio(): V4f { return new V4f(this.z, this.y, 1, 0); }
  get zyii(): V4f { return new V4f(this.z, this.y, 1, 1); }
  get zzxx(): V4f { return new V4f(this.z, this.z, this.x, this.x); }
  get zzxy(): V4f { return new V4f(this.z, this.z, this.x, this.y); }
  get zzxz(): V4f { return new V4f(this.z, this.z, this.x, this.z); }
  get zzxw(): V4f { return new V4f(this.z, this.z, this.x, this.w); }
  get zzxo(): V4f { return new V4f(this.z, this.z, this.x, 0); }
  get zzxi(): V4f { return new V4f(this.z, this.z, this.x, 1); }
  get zzyx(): V4f { return new V4f(this.z, this.z, this.y, this.x); }
  get zzyy(): V4f { return new V4f(this.z, this.z, this.y, this.y); }
  get zzyz(): V4f { return new V4f(this.z, this.z, this.y, this.z); }
  get zzyw(): V4f { return new V4f(this.z, this.z, this.y, this.w); }
  get zzyo(): V4f { return new V4f(this.z, this.z, this.y, 0); }
  get zzyi(): V4f { return new V4f(this.z, this.z, this.y, 1); }
  get zzzx(): V4f { return new V4f(this.z, this.z, this.z, this.x); }
  get zzzy(): V4f { return new V4f(this.z, this.z, this.z, this.y); }
  get zzzz(): V4f { return new V4f(this.z, this.z, this.z, this.z); }
  get zzzw(): V4f { return new V4f(this.z, this.z, this.z, this.w); }
  get zzzo(): V4f { return new V4f(this.z, this.z, this.z, 0); }
  get zzzi(): V4f { return new V4f(this.z, this.z, this.z, 1); }
  get zzwx(): V4f { return new V4f(this.z, this.z, this.w, this.x); }
  get zzwy(): V4f { return new V4f(this.z, this.z, this.w, this.y); }
  get zzwz(): V4f { return new V4f(this.z, this.z, this.w, this.z); }
  get zzww(): V4f { return new V4f(this.z, this.z, this.w, this.w); }
  get zzwo(): V4f { return new V4f(this.z, this.z, this.w, 0); }
  get zzwi(): V4f { return new V4f(this.z, this.z, this.w, 1); }
  get zzox(): V4f { return new V4f(this.z, this.z, 0, this.x); }
  get zzoy(): V4f { return new V4f(this.z, this.z, 0, this.y); }
  get zzoz(): V4f { return new V4f(this.z, this.z, 0, this.z); }
  get zzow(): V4f { return new V4f(this.z, this.z, 0, this.w); }
  get zzoo(): V4f { return new V4f(this.z, this.z, 0, 0); }
  get zzoi(): V4f { return new V4f(this.z, this.z, 0, 1); }
  get zzix(): V4f { return new V4f(this.z, this.z, 1, this.x); }
  get zziy(): V4f { return new V4f(this.z, this.z, 1, this.y); }
  get zziz(): V4f { return new V4f(this.z, this.z, 1, this.z); }
  get zziw(): V4f { return new V4f(this.z, this.z, 1, this.w); }
  get zzio(): V4f { return new V4f(this.z, this.z, 1, 0); }
  get zzii(): V4f { return new V4f(this.z, this.z, 1, 1); }
  get zwxx(): V4f { return new V4f(this.z, this.w, this.x, this.x); }
  get zwxy(): V4f { return new V4f(this.z, this.w, this.x, this.y); }
  get zwxz(): V4f { return new V4f(this.z, this.w, this.x, this.z); }
  get zwxw(): V4f { return new V4f(this.z, this.w, this.x, this.w); }
  get zwxo(): V4f { return new V4f(this.z, this.w, this.x, 0); }
  get zwxi(): V4f { return new V4f(this.z, this.w, this.x, 1); }
  get zwyx(): V4f { return new V4f(this.z, this.w, this.y, this.x); }
  get zwyy(): V4f { return new V4f(this.z, this.w, this.y, this.y); }
  get zwyz(): V4f { return new V4f(this.z, this.w, this.y, this.z); }
  get zwyw(): V4f { return new V4f(this.z, this.w, this.y, this.w); }
  get zwyo(): V4f { return new V4f(this.z, this.w, this.y, 0); }
  get zwyi(): V4f { return new V4f(this.z, this.w, this.y, 1); }
  get zwzx(): V4f { return new V4f(this.z, this.w, this.z, this.x); }
  get zwzy(): V4f { return new V4f(this.z, this.w, this.z, this.y); }
  get zwzz(): V4f { return new V4f(this.z, this.w, this.z, this.z); }
  get zwzw(): V4f { return new V4f(this.z, this.w, this.z, this.w); }
  get zwzo(): V4f { return new V4f(this.z, this.w, this.z, 0); }
  get zwzi(): V4f { return new V4f(this.z, this.w, this.z, 1); }
  get zwwx(): V4f { return new V4f(this.z, this.w, this.w, this.x); }
  get zwwy(): V4f { return new V4f(this.z, this.w, this.w, this.y); }
  get zwwz(): V4f { return new V4f(this.z, this.w, this.w, this.z); }
  get zwww(): V4f { return new V4f(this.z, this.w, this.w, this.w); }
  get zwwo(): V4f { return new V4f(this.z, this.w, this.w, 0); }
  get zwwi(): V4f { return new V4f(this.z, this.w, this.w, 1); }
  get zwox(): V4f { return new V4f(this.z, this.w, 0, this.x); }
  get zwoy(): V4f { return new V4f(this.z, this.w, 0, this.y); }
  get zwoz(): V4f { return new V4f(this.z, this.w, 0, this.z); }
  get zwow(): V4f { return new V4f(this.z, this.w, 0, this.w); }
  get zwoo(): V4f { return new V4f(this.z, this.w, 0, 0); }
  get zwoi(): V4f { return new V4f(this.z, this.w, 0, 1); }
  get zwix(): V4f { return new V4f(this.z, this.w, 1, this.x); }
  get zwiy(): V4f { return new V4f(this.z, this.w, 1, this.y); }
  get zwiz(): V4f { return new V4f(this.z, this.w, 1, this.z); }
  get zwiw(): V4f { return new V4f(this.z, this.w, 1, this.w); }
  get zwio(): V4f { return new V4f(this.z, this.w, 1, 0); }
  get zwii(): V4f { return new V4f(this.z, this.w, 1, 1); }
  get zoxx(): V4f { return new V4f(this.z, 0, this.x, this.x); }
  get zoxy(): V4f { return new V4f(this.z, 0, this.x, this.y); }
  get zoxz(): V4f { return new V4f(this.z, 0, this.x, this.z); }
  get zoxw(): V4f { return new V4f(this.z, 0, this.x, this.w); }
  get zoxo(): V4f { return new V4f(this.z, 0, this.x, 0); }
  get zoxi(): V4f { return new V4f(this.z, 0, this.x, 1); }
  get zoyx(): V4f { return new V4f(this.z, 0, this.y, this.x); }
  get zoyy(): V4f { return new V4f(this.z, 0, this.y, this.y); }
  get zoyz(): V4f { return new V4f(this.z, 0, this.y, this.z); }
  get zoyw(): V4f { return new V4f(this.z, 0, this.y, this.w); }
  get zoyo(): V4f { return new V4f(this.z, 0, this.y, 0); }
  get zoyi(): V4f { return new V4f(this.z, 0, this.y, 1); }
  get zozx(): V4f { return new V4f(this.z, 0, this.z, this.x); }
  get zozy(): V4f { return new V4f(this.z, 0, this.z, this.y); }
  get zozz(): V4f { return new V4f(this.z, 0, this.z, this.z); }
  get zozw(): V4f { return new V4f(this.z, 0, this.z, this.w); }
  get zozo(): V4f { return new V4f(this.z, 0, this.z, 0); }
  get zozi(): V4f { return new V4f(this.z, 0, this.z, 1); }
  get zowx(): V4f { return new V4f(this.z, 0, this.w, this.x); }
  get zowy(): V4f { return new V4f(this.z, 0, this.w, this.y); }
  get zowz(): V4f { return new V4f(this.z, 0, this.w, this.z); }
  get zoww(): V4f { return new V4f(this.z, 0, this.w, this.w); }
  get zowo(): V4f { return new V4f(this.z, 0, this.w, 0); }
  get zowi(): V4f { return new V4f(this.z, 0, this.w, 1); }
  get zoox(): V4f { return new V4f(this.z, 0, 0, this.x); }
  get zooy(): V4f { return new V4f(this.z, 0, 0, this.y); }
  get zooz(): V4f { return new V4f(this.z, 0, 0, this.z); }
  get zoow(): V4f { return new V4f(this.z, 0, 0, this.w); }
  get zooo(): V4f { return new V4f(this.z, 0, 0, 0); }
  get zooi(): V4f { return new V4f(this.z, 0, 0, 1); }
  get zoix(): V4f { return new V4f(this.z, 0, 1, this.x); }
  get zoiy(): V4f { return new V4f(this.z, 0, 1, this.y); }
  get zoiz(): V4f { return new V4f(this.z, 0, 1, this.z); }
  get zoiw(): V4f { return new V4f(this.z, 0, 1, this.w); }
  get zoio(): V4f { return new V4f(this.z, 0, 1, 0); }
  get zoii(): V4f { return new V4f(this.z, 0, 1, 1); }
  get zixx(): V4f { return new V4f(this.z, 1, this.x, this.x); }
  get zixy(): V4f { return new V4f(this.z, 1, this.x, this.y); }
  get zixz(): V4f { return new V4f(this.z, 1, this.x, this.z); }
  get zixw(): V4f { return new V4f(this.z, 1, this.x, this.w); }
  get zixo(): V4f { return new V4f(this.z, 1, this.x, 0); }
  get zixi(): V4f { return new V4f(this.z, 1, this.x, 1); }
  get ziyx(): V4f { return new V4f(this.z, 1, this.y, this.x); }
  get ziyy(): V4f { return new V4f(this.z, 1, this.y, this.y); }
  get ziyz(): V4f { return new V4f(this.z, 1, this.y, this.z); }
  get ziyw(): V4f { return new V4f(this.z, 1, this.y, this.w); }
  get ziyo(): V4f { return new V4f(this.z, 1, this.y, 0); }
  get ziyi(): V4f { return new V4f(this.z, 1, this.y, 1); }
  get zizx(): V4f { return new V4f(this.z, 1, this.z, this.x); }
  get zizy(): V4f { return new V4f(this.z, 1, this.z, this.y); }
  get zizz(): V4f { return new V4f(this.z, 1, this.z, this.z); }
  get zizw(): V4f { return new V4f(this.z, 1, this.z, this.w); }
  get zizo(): V4f { return new V4f(this.z, 1, this.z, 0); }
  get zizi(): V4f { return new V4f(this.z, 1, this.z, 1); }
  get ziwx(): V4f { return new V4f(this.z, 1, this.w, this.x); }
  get ziwy(): V4f { return new V4f(this.z, 1, this.w, this.y); }
  get ziwz(): V4f { return new V4f(this.z, 1, this.w, this.z); }
  get ziww(): V4f { return new V4f(this.z, 1, this.w, this.w); }
  get ziwo(): V4f { return new V4f(this.z, 1, this.w, 0); }
  get ziwi(): V4f { return new V4f(this.z, 1, this.w, 1); }
  get ziox(): V4f { return new V4f(this.z, 1, 0, this.x); }
  get zioy(): V4f { return new V4f(this.z, 1, 0, this.y); }
  get zioz(): V4f { return new V4f(this.z, 1, 0, this.z); }
  get ziow(): V4f { return new V4f(this.z, 1, 0, this.w); }
  get zioo(): V4f { return new V4f(this.z, 1, 0, 0); }
  get zioi(): V4f { return new V4f(this.z, 1, 0, 1); }
  get ziix(): V4f { return new V4f(this.z, 1, 1, this.x); }
  get ziiy(): V4f { return new V4f(this.z, 1, 1, this.y); }
  get ziiz(): V4f { return new V4f(this.z, 1, 1, this.z); }
  get ziiw(): V4f { return new V4f(this.z, 1, 1, this.w); }
  get ziio(): V4f { return new V4f(this.z, 1, 1, 0); }
  get ziii(): V4f { return new V4f(this.z, 1, 1, 1); }
  get wxxx(): V4f { return new V4f(this.w, this.x, this.x, this.x); }
  get wxxy(): V4f { return new V4f(this.w, this.x, this.x, this.y); }
  get wxxz(): V4f { return new V4f(this.w, this.x, this.x, this.z); }
  get wxxw(): V4f { return new V4f(this.w, this.x, this.x, this.w); }
  get wxxo(): V4f { return new V4f(this.w, this.x, this.x, 0); }
  get wxxi(): V4f { return new V4f(this.w, this.x, this.x, 1); }
  get wxyx(): V4f { return new V4f(this.w, this.x, this.y, this.x); }
  get wxyy(): V4f { return new V4f(this.w, this.x, this.y, this.y); }
  get wxyz(): V4f { return new V4f(this.w, this.x, this.y, this.z); }
  get wxyw(): V4f { return new V4f(this.w, this.x, this.y, this.w); }
  get wxyo(): V4f { return new V4f(this.w, this.x, this.y, 0); }
  get wxyi(): V4f { return new V4f(this.w, this.x, this.y, 1); }
  get wxzx(): V4f { return new V4f(this.w, this.x, this.z, this.x); }
  get wxzy(): V4f { return new V4f(this.w, this.x, this.z, this.y); }
  get wxzz(): V4f { return new V4f(this.w, this.x, this.z, this.z); }
  get wxzw(): V4f { return new V4f(this.w, this.x, this.z, this.w); }
  get wxzo(): V4f { return new V4f(this.w, this.x, this.z, 0); }
  get wxzi(): V4f { return new V4f(this.w, this.x, this.z, 1); }
  get wxwx(): V4f { return new V4f(this.w, this.x, this.w, this.x); }
  get wxwy(): V4f { return new V4f(this.w, this.x, this.w, this.y); }
  get wxwz(): V4f { return new V4f(this.w, this.x, this.w, this.z); }
  get wxww(): V4f { return new V4f(this.w, this.x, this.w, this.w); }
  get wxwo(): V4f { return new V4f(this.w, this.x, this.w, 0); }
  get wxwi(): V4f { return new V4f(this.w, this.x, this.w, 1); }
  get wxox(): V4f { return new V4f(this.w, this.x, 0, this.x); }
  get wxoy(): V4f { return new V4f(this.w, this.x, 0, this.y); }
  get wxoz(): V4f { return new V4f(this.w, this.x, 0, this.z); }
  get wxow(): V4f { return new V4f(this.w, this.x, 0, this.w); }
  get wxoo(): V4f { return new V4f(this.w, this.x, 0, 0); }
  get wxoi(): V4f { return new V4f(this.w, this.x, 0, 1); }
  get wxix(): V4f { return new V4f(this.w, this.x, 1, this.x); }
  get wxiy(): V4f { return new V4f(this.w, this.x, 1, this.y); }
  get wxiz(): V4f { return new V4f(this.w, this.x, 1, this.z); }
  get wxiw(): V4f { return new V4f(this.w, this.x, 1, this.w); }
  get wxio(): V4f { return new V4f(this.w, this.x, 1, 0); }
  get wxii(): V4f { return new V4f(this.w, this.x, 1, 1); }
  get wyxx(): V4f { return new V4f(this.w, this.y, this.x, this.x); }
  get wyxy(): V4f { return new V4f(this.w, this.y, this.x, this.y); }
  get wyxz(): V4f { return new V4f(this.w, this.y, this.x, this.z); }
  get wyxw(): V4f { return new V4f(this.w, this.y, this.x, this.w); }
  get wyxo(): V4f { return new V4f(this.w, this.y, this.x, 0); }
  get wyxi(): V4f { return new V4f(this.w, this.y, this.x, 1); }
  get wyyx(): V4f { return new V4f(this.w, this.y, this.y, this.x); }
  get wyyy(): V4f { return new V4f(this.w, this.y, this.y, this.y); }
  get wyyz(): V4f { return new V4f(this.w, this.y, this.y, this.z); }
  get wyyw(): V4f { return new V4f(this.w, this.y, this.y, this.w); }
  get wyyo(): V4f { return new V4f(this.w, this.y, this.y, 0); }
  get wyyi(): V4f { return new V4f(this.w, this.y, this.y, 1); }
  get wyzx(): V4f { return new V4f(this.w, this.y, this.z, this.x); }
  get wyzy(): V4f { return new V4f(this.w, this.y, this.z, this.y); }
  get wyzz(): V4f { return new V4f(this.w, this.y, this.z, this.z); }
  get wyzw(): V4f { return new V4f(this.w, this.y, this.z, this.w); }
  get wyzo(): V4f { return new V4f(this.w, this.y, this.z, 0); }
  get wyzi(): V4f { return new V4f(this.w, this.y, this.z, 1); }
  get wywx(): V4f { return new V4f(this.w, this.y, this.w, this.x); }
  get wywy(): V4f { return new V4f(this.w, this.y, this.w, this.y); }
  get wywz(): V4f { return new V4f(this.w, this.y, this.w, this.z); }
  get wyww(): V4f { return new V4f(this.w, this.y, this.w, this.w); }
  get wywo(): V4f { return new V4f(this.w, this.y, this.w, 0); }
  get wywi(): V4f { return new V4f(this.w, this.y, this.w, 1); }
  get wyox(): V4f { return new V4f(this.w, this.y, 0, this.x); }
  get wyoy(): V4f { return new V4f(this.w, this.y, 0, this.y); }
  get wyoz(): V4f { return new V4f(this.w, this.y, 0, this.z); }
  get wyow(): V4f { return new V4f(this.w, this.y, 0, this.w); }
  get wyoo(): V4f { return new V4f(this.w, this.y, 0, 0); }
  get wyoi(): V4f { return new V4f(this.w, this.y, 0, 1); }
  get wyix(): V4f { return new V4f(this.w, this.y, 1, this.x); }
  get wyiy(): V4f { return new V4f(this.w, this.y, 1, this.y); }
  get wyiz(): V4f { return new V4f(this.w, this.y, 1, this.z); }
  get wyiw(): V4f { return new V4f(this.w, this.y, 1, this.w); }
  get wyio(): V4f { return new V4f(this.w, this.y, 1, 0); }
  get wyii(): V4f { return new V4f(this.w, this.y, 1, 1); }
  get wzxx(): V4f { return new V4f(this.w, this.z, this.x, this.x); }
  get wzxy(): V4f { return new V4f(this.w, this.z, this.x, this.y); }
  get wzxz(): V4f { return new V4f(this.w, this.z, this.x, this.z); }
  get wzxw(): V4f { return new V4f(this.w, this.z, this.x, this.w); }
  get wzxo(): V4f { return new V4f(this.w, this.z, this.x, 0); }
  get wzxi(): V4f { return new V4f(this.w, this.z, this.x, 1); }
  get wzyx(): V4f { return new V4f(this.w, this.z, this.y, this.x); }
  get wzyy(): V4f { return new V4f(this.w, this.z, this.y, this.y); }
  get wzyz(): V4f { return new V4f(this.w, this.z, this.y, this.z); }
  get wzyw(): V4f { return new V4f(this.w, this.z, this.y, this.w); }
  get wzyo(): V4f { return new V4f(this.w, this.z, this.y, 0); }
  get wzyi(): V4f { return new V4f(this.w, this.z, this.y, 1); }
  get wzzx(): V4f { return new V4f(this.w, this.z, this.z, this.x); }
  get wzzy(): V4f { return new V4f(this.w, this.z, this.z, this.y); }
  get wzzz(): V4f { return new V4f(this.w, this.z, this.z, this.z); }
  get wzzw(): V4f { return new V4f(this.w, this.z, this.z, this.w); }
  get wzzo(): V4f { return new V4f(this.w, this.z, this.z, 0); }
  get wzzi(): V4f { return new V4f(this.w, this.z, this.z, 1); }
  get wzwx(): V4f { return new V4f(this.w, this.z, this.w, this.x); }
  get wzwy(): V4f { return new V4f(this.w, this.z, this.w, this.y); }
  get wzwz(): V4f { return new V4f(this.w, this.z, this.w, this.z); }
  get wzww(): V4f { return new V4f(this.w, this.z, this.w, this.w); }
  get wzwo(): V4f { return new V4f(this.w, this.z, this.w, 0); }
  get wzwi(): V4f { return new V4f(this.w, this.z, this.w, 1); }
  get wzox(): V4f { return new V4f(this.w, this.z, 0, this.x); }
  get wzoy(): V4f { return new V4f(this.w, this.z, 0, this.y); }
  get wzoz(): V4f { return new V4f(this.w, this.z, 0, this.z); }
  get wzow(): V4f { return new V4f(this.w, this.z, 0, this.w); }
  get wzoo(): V4f { return new V4f(this.w, this.z, 0, 0); }
  get wzoi(): V4f { return new V4f(this.w, this.z, 0, 1); }
  get wzix(): V4f { return new V4f(this.w, this.z, 1, this.x); }
  get wziy(): V4f { return new V4f(this.w, this.z, 1, this.y); }
  get wziz(): V4f { return new V4f(this.w, this.z, 1, this.z); }
  get wziw(): V4f { return new V4f(this.w, this.z, 1, this.w); }
  get wzio(): V4f { return new V4f(this.w, this.z, 1, 0); }
  get wzii(): V4f { return new V4f(this.w, this.z, 1, 1); }
  get wwxx(): V4f { return new V4f(this.w, this.w, this.x, this.x); }
  get wwxy(): V4f { return new V4f(this.w, this.w, this.x, this.y); }
  get wwxz(): V4f { return new V4f(this.w, this.w, this.x, this.z); }
  get wwxw(): V4f { return new V4f(this.w, this.w, this.x, this.w); }
  get wwxo(): V4f { return new V4f(this.w, this.w, this.x, 0); }
  get wwxi(): V4f { return new V4f(this.w, this.w, this.x, 1); }
  get wwyx(): V4f { return new V4f(this.w, this.w, this.y, this.x); }
  get wwyy(): V4f { return new V4f(this.w, this.w, this.y, this.y); }
  get wwyz(): V4f { return new V4f(this.w, this.w, this.y, this.z); }
  get wwyw(): V4f { return new V4f(this.w, this.w, this.y, this.w); }
  get wwyo(): V4f { return new V4f(this.w, this.w, this.y, 0); }
  get wwyi(): V4f { return new V4f(this.w, this.w, this.y, 1); }
  get wwzx(): V4f { return new V4f(this.w, this.w, this.z, this.x); }
  get wwzy(): V4f { return new V4f(this.w, this.w, this.z, this.y); }
  get wwzz(): V4f { return new V4f(this.w, this.w, this.z, this.z); }
  get wwzw(): V4f { return new V4f(this.w, this.w, this.z, this.w); }
  get wwzo(): V4f { return new V4f(this.w, this.w, this.z, 0); }
  get wwzi(): V4f { return new V4f(this.w, this.w, this.z, 1); }
  get wwwx(): V4f { return new V4f(this.w, this.w, this.w, this.x); }
  get wwwy(): V4f { return new V4f(this.w, this.w, this.w, this.y); }
  get wwwz(): V4f { return new V4f(this.w, this.w, this.w, this.z); }
  get wwww(): V4f { return new V4f(this.w, this.w, this.w, this.w); }
  get wwwo(): V4f { return new V4f(this.w, this.w, this.w, 0); }
  get wwwi(): V4f { return new V4f(this.w, this.w, this.w, 1); }
  get wwox(): V4f { return new V4f(this.w, this.w, 0, this.x); }
  get wwoy(): V4f { return new V4f(this.w, this.w, 0, this.y); }
  get wwoz(): V4f { return new V4f(this.w, this.w, 0, this.z); }
  get wwow(): V4f { return new V4f(this.w, this.w, 0, this.w); }
  get wwoo(): V4f { return new V4f(this.w, this.w, 0, 0); }
  get wwoi(): V4f { return new V4f(this.w, this.w, 0, 1); }
  get wwix(): V4f { return new V4f(this.w, this.w, 1, this.x); }
  get wwiy(): V4f { return new V4f(this.w, this.w, 1, this.y); }
  get wwiz(): V4f { return new V4f(this.w, this.w, 1, this.z); }
  get wwiw(): V4f { return new V4f(this.w, this.w, 1, this.w); }
  get wwio(): V4f { return new V4f(this.w, this.w, 1, 0); }
  get wwii(): V4f { return new V4f(this.w, this.w, 1, 1); }
  get woxx(): V4f { return new V4f(this.w, 0, this.x, this.x); }
  get woxy(): V4f { return new V4f(this.w, 0, this.x, this.y); }
  get woxz(): V4f { return new V4f(this.w, 0, this.x, this.z); }
  get woxw(): V4f { return new V4f(this.w, 0, this.x, this.w); }
  get woxo(): V4f { return new V4f(this.w, 0, this.x, 0); }
  get woxi(): V4f { return new V4f(this.w, 0, this.x, 1); }
  get woyx(): V4f { return new V4f(this.w, 0, this.y, this.x); }
  get woyy(): V4f { return new V4f(this.w, 0, this.y, this.y); }
  get woyz(): V4f { return new V4f(this.w, 0, this.y, this.z); }
  get woyw(): V4f { return new V4f(this.w, 0, this.y, this.w); }
  get woyo(): V4f { return new V4f(this.w, 0, this.y, 0); }
  get woyi(): V4f { return new V4f(this.w, 0, this.y, 1); }
  get wozx(): V4f { return new V4f(this.w, 0, this.z, this.x); }
  get wozy(): V4f { return new V4f(this.w, 0, this.z, this.y); }
  get wozz(): V4f { return new V4f(this.w, 0, this.z, this.z); }
  get wozw(): V4f { return new V4f(this.w, 0, this.z, this.w); }
  get wozo(): V4f { return new V4f(this.w, 0, this.z, 0); }
  get wozi(): V4f { return new V4f(this.w, 0, this.z, 1); }
  get wowx(): V4f { return new V4f(this.w, 0, this.w, this.x); }
  get wowy(): V4f { return new V4f(this.w, 0, this.w, this.y); }
  get wowz(): V4f { return new V4f(this.w, 0, this.w, this.z); }
  get woww(): V4f { return new V4f(this.w, 0, this.w, this.w); }
  get wowo(): V4f { return new V4f(this.w, 0, this.w, 0); }
  get wowi(): V4f { return new V4f(this.w, 0, this.w, 1); }
  get woox(): V4f { return new V4f(this.w, 0, 0, this.x); }
  get wooy(): V4f { return new V4f(this.w, 0, 0, this.y); }
  get wooz(): V4f { return new V4f(this.w, 0, 0, this.z); }
  get woow(): V4f { return new V4f(this.w, 0, 0, this.w); }
  get wooo(): V4f { return new V4f(this.w, 0, 0, 0); }
  get wooi(): V4f { return new V4f(this.w, 0, 0, 1); }
  get woix(): V4f { return new V4f(this.w, 0, 1, this.x); }
  get woiy(): V4f { return new V4f(this.w, 0, 1, this.y); }
  get woiz(): V4f { return new V4f(this.w, 0, 1, this.z); }
  get woiw(): V4f { return new V4f(this.w, 0, 1, this.w); }
  get woio(): V4f { return new V4f(this.w, 0, 1, 0); }
  get woii(): V4f { return new V4f(this.w, 0, 1, 1); }
  get wixx(): V4f { return new V4f(this.w, 1, this.x, this.x); }
  get wixy(): V4f { return new V4f(this.w, 1, this.x, this.y); }
  get wixz(): V4f { return new V4f(this.w, 1, this.x, this.z); }
  get wixw(): V4f { return new V4f(this.w, 1, this.x, this.w); }
  get wixo(): V4f { return new V4f(this.w, 1, this.x, 0); }
  get wixi(): V4f { return new V4f(this.w, 1, this.x, 1); }
  get wiyx(): V4f { return new V4f(this.w, 1, this.y, this.x); }
  get wiyy(): V4f { return new V4f(this.w, 1, this.y, this.y); }
  get wiyz(): V4f { return new V4f(this.w, 1, this.y, this.z); }
  get wiyw(): V4f { return new V4f(this.w, 1, this.y, this.w); }
  get wiyo(): V4f { return new V4f(this.w, 1, this.y, 0); }
  get wiyi(): V4f { return new V4f(this.w, 1, this.y, 1); }
  get wizx(): V4f { return new V4f(this.w, 1, this.z, this.x); }
  get wizy(): V4f { return new V4f(this.w, 1, this.z, this.y); }
  get wizz(): V4f { return new V4f(this.w, 1, this.z, this.z); }
  get wizw(): V4f { return new V4f(this.w, 1, this.z, this.w); }
  get wizo(): V4f { return new V4f(this.w, 1, this.z, 0); }
  get wizi(): V4f { return new V4f(this.w, 1, this.z, 1); }
  get wiwx(): V4f { return new V4f(this.w, 1, this.w, this.x); }
  get wiwy(): V4f { return new V4f(this.w, 1, this.w, this.y); }
  get wiwz(): V4f { return new V4f(this.w, 1, this.w, this.z); }
  get wiww(): V4f { return new V4f(this.w, 1, this.w, this.w); }
  get wiwo(): V4f { return new V4f(this.w, 1, this.w, 0); }
  get wiwi(): V4f { return new V4f(this.w, 1, this.w, 1); }
  get wiox(): V4f { return new V4f(this.w, 1, 0, this.x); }
  get wioy(): V4f { return new V4f(this.w, 1, 0, this.y); }
  get wioz(): V4f { return new V4f(this.w, 1, 0, this.z); }
  get wiow(): V4f { return new V4f(this.w, 1, 0, this.w); }
  get wioo(): V4f { return new V4f(this.w, 1, 0, 0); }
  get wioi(): V4f { return new V4f(this.w, 1, 0, 1); }
  get wiix(): V4f { return new V4f(this.w, 1, 1, this.x); }
  get wiiy(): V4f { return new V4f(this.w, 1, 1, this.y); }
  get wiiz(): V4f { return new V4f(this.w, 1, 1, this.z); }
  get wiiw(): V4f { return new V4f(this.w, 1, 1, this.w); }
  get wiio(): V4f { return new V4f(this.w, 1, 1, 0); }
  get wiii(): V4f { return new V4f(this.w, 1, 1, 1); }
  get oxxx(): V4f { return new V4f(0, this.x, this.x, this.x); }
  get oxxy(): V4f { return new V4f(0, this.x, this.x, this.y); }
  get oxxz(): V4f { return new V4f(0, this.x, this.x, this.z); }
  get oxxw(): V4f { return new V4f(0, this.x, this.x, this.w); }
  get oxxo(): V4f { return new V4f(0, this.x, this.x, 0); }
  get oxxi(): V4f { return new V4f(0, this.x, this.x, 1); }
  get oxyx(): V4f { return new V4f(0, this.x, this.y, this.x); }
  get oxyy(): V4f { return new V4f(0, this.x, this.y, this.y); }
  get oxyz(): V4f { return new V4f(0, this.x, this.y, this.z); }
  get oxyw(): V4f { return new V4f(0, this.x, this.y, this.w); }
  get oxyo(): V4f { return new V4f(0, this.x, this.y, 0); }
  get oxyi(): V4f { return new V4f(0, this.x, this.y, 1); }
  get oxzx(): V4f { return new V4f(0, this.x, this.z, this.x); }
  get oxzy(): V4f { return new V4f(0, this.x, this.z, this.y); }
  get oxzz(): V4f { return new V4f(0, this.x, this.z, this.z); }
  get oxzw(): V4f { return new V4f(0, this.x, this.z, this.w); }
  get oxzo(): V4f { return new V4f(0, this.x, this.z, 0); }
  get oxzi(): V4f { return new V4f(0, this.x, this.z, 1); }
  get oxwx(): V4f { return new V4f(0, this.x, this.w, this.x); }
  get oxwy(): V4f { return new V4f(0, this.x, this.w, this.y); }
  get oxwz(): V4f { return new V4f(0, this.x, this.w, this.z); }
  get oxww(): V4f { return new V4f(0, this.x, this.w, this.w); }
  get oxwo(): V4f { return new V4f(0, this.x, this.w, 0); }
  get oxwi(): V4f { return new V4f(0, this.x, this.w, 1); }
  get oxox(): V4f { return new V4f(0, this.x, 0, this.x); }
  get oxoy(): V4f { return new V4f(0, this.x, 0, this.y); }
  get oxoz(): V4f { return new V4f(0, this.x, 0, this.z); }
  get oxow(): V4f { return new V4f(0, this.x, 0, this.w); }
  get oxoo(): V4f { return new V4f(0, this.x, 0, 0); }
  get oxoi(): V4f { return new V4f(0, this.x, 0, 1); }
  get oxix(): V4f { return new V4f(0, this.x, 1, this.x); }
  get oxiy(): V4f { return new V4f(0, this.x, 1, this.y); }
  get oxiz(): V4f { return new V4f(0, this.x, 1, this.z); }
  get oxiw(): V4f { return new V4f(0, this.x, 1, this.w); }
  get oxio(): V4f { return new V4f(0, this.x, 1, 0); }
  get oxii(): V4f { return new V4f(0, this.x, 1, 1); }
  get oyxx(): V4f { return new V4f(0, this.y, this.x, this.x); }
  get oyxy(): V4f { return new V4f(0, this.y, this.x, this.y); }
  get oyxz(): V4f { return new V4f(0, this.y, this.x, this.z); }
  get oyxw(): V4f { return new V4f(0, this.y, this.x, this.w); }
  get oyxo(): V4f { return new V4f(0, this.y, this.x, 0); }
  get oyxi(): V4f { return new V4f(0, this.y, this.x, 1); }
  get oyyx(): V4f { return new V4f(0, this.y, this.y, this.x); }
  get oyyy(): V4f { return new V4f(0, this.y, this.y, this.y); }
  get oyyz(): V4f { return new V4f(0, this.y, this.y, this.z); }
  get oyyw(): V4f { return new V4f(0, this.y, this.y, this.w); }
  get oyyo(): V4f { return new V4f(0, this.y, this.y, 0); }
  get oyyi(): V4f { return new V4f(0, this.y, this.y, 1); }
  get oyzx(): V4f { return new V4f(0, this.y, this.z, this.x); }
  get oyzy(): V4f { return new V4f(0, this.y, this.z, this.y); }
  get oyzz(): V4f { return new V4f(0, this.y, this.z, this.z); }
  get oyzw(): V4f { return new V4f(0, this.y, this.z, this.w); }
  get oyzo(): V4f { return new V4f(0, this.y, this.z, 0); }
  get oyzi(): V4f { return new V4f(0, this.y, this.z, 1); }
  get oywx(): V4f { return new V4f(0, this.y, this.w, this.x); }
  get oywy(): V4f { return new V4f(0, this.y, this.w, this.y); }
  get oywz(): V4f { return new V4f(0, this.y, this.w, this.z); }
  get oyww(): V4f { return new V4f(0, this.y, this.w, this.w); }
  get oywo(): V4f { return new V4f(0, this.y, this.w, 0); }
  get oywi(): V4f { return new V4f(0, this.y, this.w, 1); }
  get oyox(): V4f { return new V4f(0, this.y, 0, this.x); }
  get oyoy(): V4f { return new V4f(0, this.y, 0, this.y); }
  get oyoz(): V4f { return new V4f(0, this.y, 0, this.z); }
  get oyow(): V4f { return new V4f(0, this.y, 0, this.w); }
  get oyoo(): V4f { return new V4f(0, this.y, 0, 0); }
  get oyoi(): V4f { return new V4f(0, this.y, 0, 1); }
  get oyix(): V4f { return new V4f(0, this.y, 1, this.x); }
  get oyiy(): V4f { return new V4f(0, this.y, 1, this.y); }
  get oyiz(): V4f { return new V4f(0, this.y, 1, this.z); }
  get oyiw(): V4f { return new V4f(0, this.y, 1, this.w); }
  get oyio(): V4f { return new V4f(0, this.y, 1, 0); }
  get oyii(): V4f { return new V4f(0, this.y, 1, 1); }
  get ozxx(): V4f { return new V4f(0, this.z, this.x, this.x); }
  get ozxy(): V4f { return new V4f(0, this.z, this.x, this.y); }
  get ozxz(): V4f { return new V4f(0, this.z, this.x, this.z); }
  get ozxw(): V4f { return new V4f(0, this.z, this.x, this.w); }
  get ozxo(): V4f { return new V4f(0, this.z, this.x, 0); }
  get ozxi(): V4f { return new V4f(0, this.z, this.x, 1); }
  get ozyx(): V4f { return new V4f(0, this.z, this.y, this.x); }
  get ozyy(): V4f { return new V4f(0, this.z, this.y, this.y); }
  get ozyz(): V4f { return new V4f(0, this.z, this.y, this.z); }
  get ozyw(): V4f { return new V4f(0, this.z, this.y, this.w); }
  get ozyo(): V4f { return new V4f(0, this.z, this.y, 0); }
  get ozyi(): V4f { return new V4f(0, this.z, this.y, 1); }
  get ozzx(): V4f { return new V4f(0, this.z, this.z, this.x); }
  get ozzy(): V4f { return new V4f(0, this.z, this.z, this.y); }
  get ozzz(): V4f { return new V4f(0, this.z, this.z, this.z); }
  get ozzw(): V4f { return new V4f(0, this.z, this.z, this.w); }
  get ozzo(): V4f { return new V4f(0, this.z, this.z, 0); }
  get ozzi(): V4f { return new V4f(0, this.z, this.z, 1); }
  get ozwx(): V4f { return new V4f(0, this.z, this.w, this.x); }
  get ozwy(): V4f { return new V4f(0, this.z, this.w, this.y); }
  get ozwz(): V4f { return new V4f(0, this.z, this.w, this.z); }
  get ozww(): V4f { return new V4f(0, this.z, this.w, this.w); }
  get ozwo(): V4f { return new V4f(0, this.z, this.w, 0); }
  get ozwi(): V4f { return new V4f(0, this.z, this.w, 1); }
  get ozox(): V4f { return new V4f(0, this.z, 0, this.x); }
  get ozoy(): V4f { return new V4f(0, this.z, 0, this.y); }
  get ozoz(): V4f { return new V4f(0, this.z, 0, this.z); }
  get ozow(): V4f { return new V4f(0, this.z, 0, this.w); }
  get ozoo(): V4f { return new V4f(0, this.z, 0, 0); }
  get ozoi(): V4f { return new V4f(0, this.z, 0, 1); }
  get ozix(): V4f { return new V4f(0, this.z, 1, this.x); }
  get oziy(): V4f { return new V4f(0, this.z, 1, this.y); }
  get oziz(): V4f { return new V4f(0, this.z, 1, this.z); }
  get oziw(): V4f { return new V4f(0, this.z, 1, this.w); }
  get ozio(): V4f { return new V4f(0, this.z, 1, 0); }
  get ozii(): V4f { return new V4f(0, this.z, 1, 1); }
  get owxx(): V4f { return new V4f(0, this.w, this.x, this.x); }
  get owxy(): V4f { return new V4f(0, this.w, this.x, this.y); }
  get owxz(): V4f { return new V4f(0, this.w, this.x, this.z); }
  get owxw(): V4f { return new V4f(0, this.w, this.x, this.w); }
  get owxo(): V4f { return new V4f(0, this.w, this.x, 0); }
  get owxi(): V4f { return new V4f(0, this.w, this.x, 1); }
  get owyx(): V4f { return new V4f(0, this.w, this.y, this.x); }
  get owyy(): V4f { return new V4f(0, this.w, this.y, this.y); }
  get owyz(): V4f { return new V4f(0, this.w, this.y, this.z); }
  get owyw(): V4f { return new V4f(0, this.w, this.y, this.w); }
  get owyo(): V4f { return new V4f(0, this.w, this.y, 0); }
  get owyi(): V4f { return new V4f(0, this.w, this.y, 1); }
  get owzx(): V4f { return new V4f(0, this.w, this.z, this.x); }
  get owzy(): V4f { return new V4f(0, this.w, this.z, this.y); }
  get owzz(): V4f { return new V4f(0, this.w, this.z, this.z); }
  get owzw(): V4f { return new V4f(0, this.w, this.z, this.w); }
  get owzo(): V4f { return new V4f(0, this.w, this.z, 0); }
  get owzi(): V4f { return new V4f(0, this.w, this.z, 1); }
  get owwx(): V4f { return new V4f(0, this.w, this.w, this.x); }
  get owwy(): V4f { return new V4f(0, this.w, this.w, this.y); }
  get owwz(): V4f { return new V4f(0, this.w, this.w, this.z); }
  get owww(): V4f { return new V4f(0, this.w, this.w, this.w); }
  get owwo(): V4f { return new V4f(0, this.w, this.w, 0); }
  get owwi(): V4f { return new V4f(0, this.w, this.w, 1); }
  get owox(): V4f { return new V4f(0, this.w, 0, this.x); }
  get owoy(): V4f { return new V4f(0, this.w, 0, this.y); }
  get owoz(): V4f { return new V4f(0, this.w, 0, this.z); }
  get owow(): V4f { return new V4f(0, this.w, 0, this.w); }
  get owoo(): V4f { return new V4f(0, this.w, 0, 0); }
  get owoi(): V4f { return new V4f(0, this.w, 0, 1); }
  get owix(): V4f { return new V4f(0, this.w, 1, this.x); }
  get owiy(): V4f { return new V4f(0, this.w, 1, this.y); }
  get owiz(): V4f { return new V4f(0, this.w, 1, this.z); }
  get owiw(): V4f { return new V4f(0, this.w, 1, this.w); }
  get owio(): V4f { return new V4f(0, this.w, 1, 0); }
  get owii(): V4f { return new V4f(0, this.w, 1, 1); }
  get ooxx(): V4f { return new V4f(0, 0, this.x, this.x); }
  get ooxy(): V4f { return new V4f(0, 0, this.x, this.y); }
  get ooxz(): V4f { return new V4f(0, 0, this.x, this.z); }
  get ooxw(): V4f { return new V4f(0, 0, this.x, this.w); }
  get ooxo(): V4f { return new V4f(0, 0, this.x, 0); }
  get ooxi(): V4f { return new V4f(0, 0, this.x, 1); }
  get ooyx(): V4f { return new V4f(0, 0, this.y, this.x); }
  get ooyy(): V4f { return new V4f(0, 0, this.y, this.y); }
  get ooyz(): V4f { return new V4f(0, 0, this.y, this.z); }
  get ooyw(): V4f { return new V4f(0, 0, this.y, this.w); }
  get ooyo(): V4f { return new V4f(0, 0, this.y, 0); }
  get ooyi(): V4f { return new V4f(0, 0, this.y, 1); }
  get oozx(): V4f { return new V4f(0, 0, this.z, this.x); }
  get oozy(): V4f { return new V4f(0, 0, this.z, this.y); }
  get oozz(): V4f { return new V4f(0, 0, this.z, this.z); }
  get oozw(): V4f { return new V4f(0, 0, this.z, this.w); }
  get oozo(): V4f { return new V4f(0, 0, this.z, 0); }
  get oozi(): V4f { return new V4f(0, 0, this.z, 1); }
  get oowx(): V4f { return new V4f(0, 0, this.w, this.x); }
  get oowy(): V4f { return new V4f(0, 0, this.w, this.y); }
  get oowz(): V4f { return new V4f(0, 0, this.w, this.z); }
  get ooww(): V4f { return new V4f(0, 0, this.w, this.w); }
  get oowo(): V4f { return new V4f(0, 0, this.w, 0); }
  get oowi(): V4f { return new V4f(0, 0, this.w, 1); }
  get ooox(): V4f { return new V4f(0, 0, 0, this.x); }
  get oooy(): V4f { return new V4f(0, 0, 0, this.y); }
  get oooz(): V4f { return new V4f(0, 0, 0, this.z); }
  get ooow(): V4f { return new V4f(0, 0, 0, this.w); }
  get ooix(): V4f { return new V4f(0, 0, 1, this.x); }
  get ooiy(): V4f { return new V4f(0, 0, 1, this.y); }
  get ooiz(): V4f { return new V4f(0, 0, 1, this.z); }
  get ooiw(): V4f { return new V4f(0, 0, 1, this.w); }
  get oixx(): V4f { return new V4f(0, 1, this.x, this.x); }
  get oixy(): V4f { return new V4f(0, 1, this.x, this.y); }
  get oixz(): V4f { return new V4f(0, 1, this.x, this.z); }
  get oixw(): V4f { return new V4f(0, 1, this.x, this.w); }
  get oixo(): V4f { return new V4f(0, 1, this.x, 0); }
  get oixi(): V4f { return new V4f(0, 1, this.x, 1); }
  get oiyx(): V4f { return new V4f(0, 1, this.y, this.x); }
  get oiyy(): V4f { return new V4f(0, 1, this.y, this.y); }
  get oiyz(): V4f { return new V4f(0, 1, this.y, this.z); }
  get oiyw(): V4f { return new V4f(0, 1, this.y, this.w); }
  get oiyo(): V4f { return new V4f(0, 1, this.y, 0); }
  get oiyi(): V4f { return new V4f(0, 1, this.y, 1); }
  get oizx(): V4f { return new V4f(0, 1, this.z, this.x); }
  get oizy(): V4f { return new V4f(0, 1, this.z, this.y); }
  get oizz(): V4f { return new V4f(0, 1, this.z, this.z); }
  get oizw(): V4f { return new V4f(0, 1, this.z, this.w); }
  get oizo(): V4f { return new V4f(0, 1, this.z, 0); }
  get oizi(): V4f { return new V4f(0, 1, this.z, 1); }
  get oiwx(): V4f { return new V4f(0, 1, this.w, this.x); }
  get oiwy(): V4f { return new V4f(0, 1, this.w, this.y); }
  get oiwz(): V4f { return new V4f(0, 1, this.w, this.z); }
  get oiww(): V4f { return new V4f(0, 1, this.w, this.w); }
  get oiwo(): V4f { return new V4f(0, 1, this.w, 0); }
  get oiwi(): V4f { return new V4f(0, 1, this.w, 1); }
  get oiox(): V4f { return new V4f(0, 1, 0, this.x); }
  get oioy(): V4f { return new V4f(0, 1, 0, this.y); }
  get oioz(): V4f { return new V4f(0, 1, 0, this.z); }
  get oiow(): V4f { return new V4f(0, 1, 0, this.w); }
  get oiix(): V4f { return new V4f(0, 1, 1, this.x); }
  get oiiy(): V4f { return new V4f(0, 1, 1, this.y); }
  get oiiz(): V4f { return new V4f(0, 1, 1, this.z); }
  get oiiw(): V4f { return new V4f(0, 1, 1, this.w); }
  get ixxx(): V4f { return new V4f(1, this.x, this.x, this.x); }
  get ixxy(): V4f { return new V4f(1, this.x, this.x, this.y); }
  get ixxz(): V4f { return new V4f(1, this.x, this.x, this.z); }
  get ixxw(): V4f { return new V4f(1, this.x, this.x, this.w); }
  get ixxo(): V4f { return new V4f(1, this.x, this.x, 0); }
  get ixxi(): V4f { return new V4f(1, this.x, this.x, 1); }
  get ixyx(): V4f { return new V4f(1, this.x, this.y, this.x); }
  get ixyy(): V4f { return new V4f(1, this.x, this.y, this.y); }
  get ixyz(): V4f { return new V4f(1, this.x, this.y, this.z); }
  get ixyw(): V4f { return new V4f(1, this.x, this.y, this.w); }
  get ixyo(): V4f { return new V4f(1, this.x, this.y, 0); }
  get ixyi(): V4f { return new V4f(1, this.x, this.y, 1); }
  get ixzx(): V4f { return new V4f(1, this.x, this.z, this.x); }
  get ixzy(): V4f { return new V4f(1, this.x, this.z, this.y); }
  get ixzz(): V4f { return new V4f(1, this.x, this.z, this.z); }
  get ixzw(): V4f { return new V4f(1, this.x, this.z, this.w); }
  get ixzo(): V4f { return new V4f(1, this.x, this.z, 0); }
  get ixzi(): V4f { return new V4f(1, this.x, this.z, 1); }
  get ixwx(): V4f { return new V4f(1, this.x, this.w, this.x); }
  get ixwy(): V4f { return new V4f(1, this.x, this.w, this.y); }
  get ixwz(): V4f { return new V4f(1, this.x, this.w, this.z); }
  get ixww(): V4f { return new V4f(1, this.x, this.w, this.w); }
  get ixwo(): V4f { return new V4f(1, this.x, this.w, 0); }
  get ixwi(): V4f { return new V4f(1, this.x, this.w, 1); }
  get ixox(): V4f { return new V4f(1, this.x, 0, this.x); }
  get ixoy(): V4f { return new V4f(1, this.x, 0, this.y); }
  get ixoz(): V4f { return new V4f(1, this.x, 0, this.z); }
  get ixow(): V4f { return new V4f(1, this.x, 0, this.w); }
  get ixoo(): V4f { return new V4f(1, this.x, 0, 0); }
  get ixoi(): V4f { return new V4f(1, this.x, 0, 1); }
  get ixix(): V4f { return new V4f(1, this.x, 1, this.x); }
  get ixiy(): V4f { return new V4f(1, this.x, 1, this.y); }
  get ixiz(): V4f { return new V4f(1, this.x, 1, this.z); }
  get ixiw(): V4f { return new V4f(1, this.x, 1, this.w); }
  get ixio(): V4f { return new V4f(1, this.x, 1, 0); }
  get ixii(): V4f { return new V4f(1, this.x, 1, 1); }
  get iyxx(): V4f { return new V4f(1, this.y, this.x, this.x); }
  get iyxy(): V4f { return new V4f(1, this.y, this.x, this.y); }
  get iyxz(): V4f { return new V4f(1, this.y, this.x, this.z); }
  get iyxw(): V4f { return new V4f(1, this.y, this.x, this.w); }
  get iyxo(): V4f { return new V4f(1, this.y, this.x, 0); }
  get iyxi(): V4f { return new V4f(1, this.y, this.x, 1); }
  get iyyx(): V4f { return new V4f(1, this.y, this.y, this.x); }
  get iyyy(): V4f { return new V4f(1, this.y, this.y, this.y); }
  get iyyz(): V4f { return new V4f(1, this.y, this.y, this.z); }
  get iyyw(): V4f { return new V4f(1, this.y, this.y, this.w); }
  get iyyo(): V4f { return new V4f(1, this.y, this.y, 0); }
  get iyyi(): V4f { return new V4f(1, this.y, this.y, 1); }
  get iyzx(): V4f { return new V4f(1, this.y, this.z, this.x); }
  get iyzy(): V4f { return new V4f(1, this.y, this.z, this.y); }
  get iyzz(): V4f { return new V4f(1, this.y, this.z, this.z); }
  get iyzw(): V4f { return new V4f(1, this.y, this.z, this.w); }
  get iyzo(): V4f { return new V4f(1, this.y, this.z, 0); }
  get iyzi(): V4f { return new V4f(1, this.y, this.z, 1); }
  get iywx(): V4f { return new V4f(1, this.y, this.w, this.x); }
  get iywy(): V4f { return new V4f(1, this.y, this.w, this.y); }
  get iywz(): V4f { return new V4f(1, this.y, this.w, this.z); }
  get iyww(): V4f { return new V4f(1, this.y, this.w, this.w); }
  get iywo(): V4f { return new V4f(1, this.y, this.w, 0); }
  get iywi(): V4f { return new V4f(1, this.y, this.w, 1); }
  get iyox(): V4f { return new V4f(1, this.y, 0, this.x); }
  get iyoy(): V4f { return new V4f(1, this.y, 0, this.y); }
  get iyoz(): V4f { return new V4f(1, this.y, 0, this.z); }
  get iyow(): V4f { return new V4f(1, this.y, 0, this.w); }
  get iyoo(): V4f { return new V4f(1, this.y, 0, 0); }
  get iyoi(): V4f { return new V4f(1, this.y, 0, 1); }
  get iyix(): V4f { return new V4f(1, this.y, 1, this.x); }
  get iyiy(): V4f { return new V4f(1, this.y, 1, this.y); }
  get iyiz(): V4f { return new V4f(1, this.y, 1, this.z); }
  get iyiw(): V4f { return new V4f(1, this.y, 1, this.w); }
  get iyio(): V4f { return new V4f(1, this.y, 1, 0); }
  get iyii(): V4f { return new V4f(1, this.y, 1, 1); }
  get izxx(): V4f { return new V4f(1, this.z, this.x, this.x); }
  get izxy(): V4f { return new V4f(1, this.z, this.x, this.y); }
  get izxz(): V4f { return new V4f(1, this.z, this.x, this.z); }
  get izxw(): V4f { return new V4f(1, this.z, this.x, this.w); }
  get izxo(): V4f { return new V4f(1, this.z, this.x, 0); }
  get izxi(): V4f { return new V4f(1, this.z, this.x, 1); }
  get izyx(): V4f { return new V4f(1, this.z, this.y, this.x); }
  get izyy(): V4f { return new V4f(1, this.z, this.y, this.y); }
  get izyz(): V4f { return new V4f(1, this.z, this.y, this.z); }
  get izyw(): V4f { return new V4f(1, this.z, this.y, this.w); }
  get izyo(): V4f { return new V4f(1, this.z, this.y, 0); }
  get izyi(): V4f { return new V4f(1, this.z, this.y, 1); }
  get izzx(): V4f { return new V4f(1, this.z, this.z, this.x); }
  get izzy(): V4f { return new V4f(1, this.z, this.z, this.y); }
  get izzz(): V4f { return new V4f(1, this.z, this.z, this.z); }
  get izzw(): V4f { return new V4f(1, this.z, this.z, this.w); }
  get izzo(): V4f { return new V4f(1, this.z, this.z, 0); }
  get izzi(): V4f { return new V4f(1, this.z, this.z, 1); }
  get izwx(): V4f { return new V4f(1, this.z, this.w, this.x); }
  get izwy(): V4f { return new V4f(1, this.z, this.w, this.y); }
  get izwz(): V4f { return new V4f(1, this.z, this.w, this.z); }
  get izww(): V4f { return new V4f(1, this.z, this.w, this.w); }
  get izwo(): V4f { return new V4f(1, this.z, this.w, 0); }
  get izwi(): V4f { return new V4f(1, this.z, this.w, 1); }
  get izox(): V4f { return new V4f(1, this.z, 0, this.x); }
  get izoy(): V4f { return new V4f(1, this.z, 0, this.y); }
  get izoz(): V4f { return new V4f(1, this.z, 0, this.z); }
  get izow(): V4f { return new V4f(1, this.z, 0, this.w); }
  get izoo(): V4f { return new V4f(1, this.z, 0, 0); }
  get izoi(): V4f { return new V4f(1, this.z, 0, 1); }
  get izix(): V4f { return new V4f(1, this.z, 1, this.x); }
  get iziy(): V4f { return new V4f(1, this.z, 1, this.y); }
  get iziz(): V4f { return new V4f(1, this.z, 1, this.z); }
  get iziw(): V4f { return new V4f(1, this.z, 1, this.w); }
  get izio(): V4f { return new V4f(1, this.z, 1, 0); }
  get izii(): V4f { return new V4f(1, this.z, 1, 1); }
  get iwxx(): V4f { return new V4f(1, this.w, this.x, this.x); }
  get iwxy(): V4f { return new V4f(1, this.w, this.x, this.y); }
  get iwxz(): V4f { return new V4f(1, this.w, this.x, this.z); }
  get iwxw(): V4f { return new V4f(1, this.w, this.x, this.w); }
  get iwxo(): V4f { return new V4f(1, this.w, this.x, 0); }
  get iwxi(): V4f { return new V4f(1, this.w, this.x, 1); }
  get iwyx(): V4f { return new V4f(1, this.w, this.y, this.x); }
  get iwyy(): V4f { return new V4f(1, this.w, this.y, this.y); }
  get iwyz(): V4f { return new V4f(1, this.w, this.y, this.z); }
  get iwyw(): V4f { return new V4f(1, this.w, this.y, this.w); }
  get iwyo(): V4f { return new V4f(1, this.w, this.y, 0); }
  get iwyi(): V4f { return new V4f(1, this.w, this.y, 1); }
  get iwzx(): V4f { return new V4f(1, this.w, this.z, this.x); }
  get iwzy(): V4f { return new V4f(1, this.w, this.z, this.y); }
  get iwzz(): V4f { return new V4f(1, this.w, this.z, this.z); }
  get iwzw(): V4f { return new V4f(1, this.w, this.z, this.w); }
  get iwzo(): V4f { return new V4f(1, this.w, this.z, 0); }
  get iwzi(): V4f { return new V4f(1, this.w, this.z, 1); }
  get iwwx(): V4f { return new V4f(1, this.w, this.w, this.x); }
  get iwwy(): V4f { return new V4f(1, this.w, this.w, this.y); }
  get iwwz(): V4f { return new V4f(1, this.w, this.w, this.z); }
  get iwww(): V4f { return new V4f(1, this.w, this.w, this.w); }
  get iwwo(): V4f { return new V4f(1, this.w, this.w, 0); }
  get iwwi(): V4f { return new V4f(1, this.w, this.w, 1); }
  get iwox(): V4f { return new V4f(1, this.w, 0, this.x); }
  get iwoy(): V4f { return new V4f(1, this.w, 0, this.y); }
  get iwoz(): V4f { return new V4f(1, this.w, 0, this.z); }
  get iwow(): V4f { return new V4f(1, this.w, 0, this.w); }
  get iwoo(): V4f { return new V4f(1, this.w, 0, 0); }
  get iwoi(): V4f { return new V4f(1, this.w, 0, 1); }
  get iwix(): V4f { return new V4f(1, this.w, 1, this.x); }
  get iwiy(): V4f { return new V4f(1, this.w, 1, this.y); }
  get iwiz(): V4f { return new V4f(1, this.w, 1, this.z); }
  get iwiw(): V4f { return new V4f(1, this.w, 1, this.w); }
  get iwio(): V4f { return new V4f(1, this.w, 1, 0); }
  get iwii(): V4f { return new V4f(1, this.w, 1, 1); }
  get ioxx(): V4f { return new V4f(1, 0, this.x, this.x); }
  get ioxy(): V4f { return new V4f(1, 0, this.x, this.y); }
  get ioxz(): V4f { return new V4f(1, 0, this.x, this.z); }
  get ioxw(): V4f { return new V4f(1, 0, this.x, this.w); }
  get ioxo(): V4f { return new V4f(1, 0, this.x, 0); }
  get ioxi(): V4f { return new V4f(1, 0, this.x, 1); }
  get ioyx(): V4f { return new V4f(1, 0, this.y, this.x); }
  get ioyy(): V4f { return new V4f(1, 0, this.y, this.y); }
  get ioyz(): V4f { return new V4f(1, 0, this.y, this.z); }
  get ioyw(): V4f { return new V4f(1, 0, this.y, this.w); }
  get ioyo(): V4f { return new V4f(1, 0, this.y, 0); }
  get ioyi(): V4f { return new V4f(1, 0, this.y, 1); }
  get iozx(): V4f { return new V4f(1, 0, this.z, this.x); }
  get iozy(): V4f { return new V4f(1, 0, this.z, this.y); }
  get iozz(): V4f { return new V4f(1, 0, this.z, this.z); }
  get iozw(): V4f { return new V4f(1, 0, this.z, this.w); }
  get iozo(): V4f { return new V4f(1, 0, this.z, 0); }
  get iozi(): V4f { return new V4f(1, 0, this.z, 1); }
  get iowx(): V4f { return new V4f(1, 0, this.w, this.x); }
  get iowy(): V4f { return new V4f(1, 0, this.w, this.y); }
  get iowz(): V4f { return new V4f(1, 0, this.w, this.z); }
  get ioww(): V4f { return new V4f(1, 0, this.w, this.w); }
  get iowo(): V4f { return new V4f(1, 0, this.w, 0); }
  get iowi(): V4f { return new V4f(1, 0, this.w, 1); }
  get ioox(): V4f { return new V4f(1, 0, 0, this.x); }
  get iooy(): V4f { return new V4f(1, 0, 0, this.y); }
  get iooz(): V4f { return new V4f(1, 0, 0, this.z); }
  get ioow(): V4f { return new V4f(1, 0, 0, this.w); }
  get ioix(): V4f { return new V4f(1, 0, 1, this.x); }
  get ioiy(): V4f { return new V4f(1, 0, 1, this.y); }
  get ioiz(): V4f { return new V4f(1, 0, 1, this.z); }
  get ioiw(): V4f { return new V4f(1, 0, 1, this.w); }
  get iixx(): V4f { return new V4f(1, 1, this.x, this.x); }
  get iixy(): V4f { return new V4f(1, 1, this.x, this.y); }
  get iixz(): V4f { return new V4f(1, 1, this.x, this.z); }
  get iixw(): V4f { return new V4f(1, 1, this.x, this.w); }
  get iixo(): V4f { return new V4f(1, 1, this.x, 0); }
  get iixi(): V4f { return new V4f(1, 1, this.x, 1); }
  get iiyx(): V4f { return new V4f(1, 1, this.y, this.x); }
  get iiyy(): V4f { return new V4f(1, 1, this.y, this.y); }
  get iiyz(): V4f { return new V4f(1, 1, this.y, this.z); }
  get iiyw(): V4f { return new V4f(1, 1, this.y, this.w); }
  get iiyo(): V4f { return new V4f(1, 1, this.y, 0); }
  get iiyi(): V4f { return new V4f(1, 1, this.y, 1); }
  get iizx(): V4f { return new V4f(1, 1, this.z, this.x); }
  get iizy(): V4f { return new V4f(1, 1, this.z, this.y); }
  get iizz(): V4f { return new V4f(1, 1, this.z, this.z); }
  get iizw(): V4f { return new V4f(1, 1, this.z, this.w); }
  get iizo(): V4f { return new V4f(1, 1, this.z, 0); }
  get iizi(): V4f { return new V4f(1, 1, this.z, 1); }
  get iiwx(): V4f { return new V4f(1, 1, this.w, this.x); }
  get iiwy(): V4f { return new V4f(1, 1, this.w, this.y); }
  get iiwz(): V4f { return new V4f(1, 1, this.w, this.z); }
  get iiww(): V4f { return new V4f(1, 1, this.w, this.w); }
  get iiwo(): V4f { return new V4f(1, 1, this.w, 0); }
  get iiwi(): V4f { return new V4f(1, 1, this.w, 1); }
  get iiox(): V4f { return new V4f(1, 1, 0, this.x); }
  get iioy(): V4f { return new V4f(1, 1, 0, this.y); }
  get iioz(): V4f { return new V4f(1, 1, 0, this.z); }
  get iiow(): V4f { return new V4f(1, 1, 0, this.w); }
  get iiix(): V4f { return new V4f(1, 1, 1, this.x); }
  get iiiy(): V4f { return new V4f(1, 1, 1, this.y); }
  get iiiz(): V4f { return new V4f(1, 1, 1, this.z); }
  get iiiw(): V4f { return new V4f(1, 1, 1, this.w); }
  get xxxn(): V4f { return new V4f(this.x, this.x, this.x, -1); }
  get xxyn(): V4f { return new V4f(this.x, this.x, this.y, -1); }
  get xxzn(): V4f { return new V4f(this.x, this.x, this.z, -1); }
  get xxwn(): V4f { return new V4f(this.x, this.x, this.w, -1); }
  get xxnx(): V4f { return new V4f(this.x, this.x, -1, this.x); }
  get xxny(): V4f { return new V4f(this.x, this.x, -1, this.y); }
  get xxnz(): V4f { return new V4f(this.x, this.x, -1, this.z); }
  get xxnw(): V4f { return new V4f(this.x, this.x, -1, this.w); }
  get xxnn(): V4f { return new V4f(this.x, this.x, -1, -1); }
  get xxno(): V4f { return new V4f(this.x, this.x, -1, 0); }
  get xxnp(): V4f { return new V4f(this.x, this.x, -1, 1); }
  get xxon(): V4f { return new V4f(this.x, this.x, 0, -1); }
  get xxpn(): V4f { return new V4f(this.x, this.x, 1, -1); }
  get xyxn(): V4f { return new V4f(this.x, this.y, this.x, -1); }
  get xyyn(): V4f { return new V4f(this.x, this.y, this.y, -1); }
  get xyzn(): V4f { return new V4f(this.x, this.y, this.z, -1); }
  get xywn(): V4f { return new V4f(this.x, this.y, this.w, -1); }
  get xynx(): V4f { return new V4f(this.x, this.y, -1, this.x); }
  get xyny(): V4f { return new V4f(this.x, this.y, -1, this.y); }
  get xynz(): V4f { return new V4f(this.x, this.y, -1, this.z); }
  get xynw(): V4f { return new V4f(this.x, this.y, -1, this.w); }
  get xynn(): V4f { return new V4f(this.x, this.y, -1, -1); }
  get xyno(): V4f { return new V4f(this.x, this.y, -1, 0); }
  get xynp(): V4f { return new V4f(this.x, this.y, -1, 1); }
  get xyon(): V4f { return new V4f(this.x, this.y, 0, -1); }
  get xypn(): V4f { return new V4f(this.x, this.y, 1, -1); }
  get xzxn(): V4f { return new V4f(this.x, this.z, this.x, -1); }
  get xzyn(): V4f { return new V4f(this.x, this.z, this.y, -1); }
  get xzzn(): V4f { return new V4f(this.x, this.z, this.z, -1); }
  get xzwn(): V4f { return new V4f(this.x, this.z, this.w, -1); }
  get xznx(): V4f { return new V4f(this.x, this.z, -1, this.x); }
  get xzny(): V4f { return new V4f(this.x, this.z, -1, this.y); }
  get xznz(): V4f { return new V4f(this.x, this.z, -1, this.z); }
  get xznw(): V4f { return new V4f(this.x, this.z, -1, this.w); }
  get xznn(): V4f { return new V4f(this.x, this.z, -1, -1); }
  get xzno(): V4f { return new V4f(this.x, this.z, -1, 0); }
  get xznp(): V4f { return new V4f(this.x, this.z, -1, 1); }
  get xzon(): V4f { return new V4f(this.x, this.z, 0, -1); }
  get xzpn(): V4f { return new V4f(this.x, this.z, 1, -1); }
  get xwxn(): V4f { return new V4f(this.x, this.w, this.x, -1); }
  get xwyn(): V4f { return new V4f(this.x, this.w, this.y, -1); }
  get xwzn(): V4f { return new V4f(this.x, this.w, this.z, -1); }
  get xwwn(): V4f { return new V4f(this.x, this.w, this.w, -1); }
  get xwnx(): V4f { return new V4f(this.x, this.w, -1, this.x); }
  get xwny(): V4f { return new V4f(this.x, this.w, -1, this.y); }
  get xwnz(): V4f { return new V4f(this.x, this.w, -1, this.z); }
  get xwnw(): V4f { return new V4f(this.x, this.w, -1, this.w); }
  get xwnn(): V4f { return new V4f(this.x, this.w, -1, -1); }
  get xwno(): V4f { return new V4f(this.x, this.w, -1, 0); }
  get xwnp(): V4f { return new V4f(this.x, this.w, -1, 1); }
  get xwon(): V4f { return new V4f(this.x, this.w, 0, -1); }
  get xwpn(): V4f { return new V4f(this.x, this.w, 1, -1); }
  get xnxx(): V4f { return new V4f(this.x, -1, this.x, this.x); }
  get xnxy(): V4f { return new V4f(this.x, -1, this.x, this.y); }
  get xnxz(): V4f { return new V4f(this.x, -1, this.x, this.z); }
  get xnxw(): V4f { return new V4f(this.x, -1, this.x, this.w); }
  get xnxn(): V4f { return new V4f(this.x, -1, this.x, -1); }
  get xnxo(): V4f { return new V4f(this.x, -1, this.x, 0); }
  get xnxp(): V4f { return new V4f(this.x, -1, this.x, 1); }
  get xnyx(): V4f { return new V4f(this.x, -1, this.y, this.x); }
  get xnyy(): V4f { return new V4f(this.x, -1, this.y, this.y); }
  get xnyz(): V4f { return new V4f(this.x, -1, this.y, this.z); }
  get xnyw(): V4f { return new V4f(this.x, -1, this.y, this.w); }
  get xnyn(): V4f { return new V4f(this.x, -1, this.y, -1); }
  get xnyo(): V4f { return new V4f(this.x, -1, this.y, 0); }
  get xnyp(): V4f { return new V4f(this.x, -1, this.y, 1); }
  get xnzx(): V4f { return new V4f(this.x, -1, this.z, this.x); }
  get xnzy(): V4f { return new V4f(this.x, -1, this.z, this.y); }
  get xnzz(): V4f { return new V4f(this.x, -1, this.z, this.z); }
  get xnzw(): V4f { return new V4f(this.x, -1, this.z, this.w); }
  get xnzn(): V4f { return new V4f(this.x, -1, this.z, -1); }
  get xnzo(): V4f { return new V4f(this.x, -1, this.z, 0); }
  get xnzp(): V4f { return new V4f(this.x, -1, this.z, 1); }
  get xnwx(): V4f { return new V4f(this.x, -1, this.w, this.x); }
  get xnwy(): V4f { return new V4f(this.x, -1, this.w, this.y); }
  get xnwz(): V4f { return new V4f(this.x, -1, this.w, this.z); }
  get xnww(): V4f { return new V4f(this.x, -1, this.w, this.w); }
  get xnwn(): V4f { return new V4f(this.x, -1, this.w, -1); }
  get xnwo(): V4f { return new V4f(this.x, -1, this.w, 0); }
  get xnwp(): V4f { return new V4f(this.x, -1, this.w, 1); }
  get xnnx(): V4f { return new V4f(this.x, -1, -1, this.x); }
  get xnny(): V4f { return new V4f(this.x, -1, -1, this.y); }
  get xnnz(): V4f { return new V4f(this.x, -1, -1, this.z); }
  get xnnw(): V4f { return new V4f(this.x, -1, -1, this.w); }
  get xnnn(): V4f { return new V4f(this.x, -1, -1, -1); }
  get xnno(): V4f { return new V4f(this.x, -1, -1, 0); }
  get xnnp(): V4f { return new V4f(this.x, -1, -1, 1); }
  get xnox(): V4f { return new V4f(this.x, -1, 0, this.x); }
  get xnoy(): V4f { return new V4f(this.x, -1, 0, this.y); }
  get xnoz(): V4f { return new V4f(this.x, -1, 0, this.z); }
  get xnow(): V4f { return new V4f(this.x, -1, 0, this.w); }
  get xnon(): V4f { return new V4f(this.x, -1, 0, -1); }
  get xnoo(): V4f { return new V4f(this.x, -1, 0, 0); }
  get xnop(): V4f { return new V4f(this.x, -1, 0, 1); }
  get xnpx(): V4f { return new V4f(this.x, -1, 1, this.x); }
  get xnpy(): V4f { return new V4f(this.x, -1, 1, this.y); }
  get xnpz(): V4f { return new V4f(this.x, -1, 1, this.z); }
  get xnpw(): V4f { return new V4f(this.x, -1, 1, this.w); }
  get xnpn(): V4f { return new V4f(this.x, -1, 1, -1); }
  get xnpo(): V4f { return new V4f(this.x, -1, 1, 0); }
  get xnpp(): V4f { return new V4f(this.x, -1, 1, 1); }
  get xoxn(): V4f { return new V4f(this.x, 0, this.x, -1); }
  get xoyn(): V4f { return new V4f(this.x, 0, this.y, -1); }
  get xozn(): V4f { return new V4f(this.x, 0, this.z, -1); }
  get xown(): V4f { return new V4f(this.x, 0, this.w, -1); }
  get xonx(): V4f { return new V4f(this.x, 0, -1, this.x); }
  get xony(): V4f { return new V4f(this.x, 0, -1, this.y); }
  get xonz(): V4f { return new V4f(this.x, 0, -1, this.z); }
  get xonw(): V4f { return new V4f(this.x, 0, -1, this.w); }
  get xonn(): V4f { return new V4f(this.x, 0, -1, -1); }
  get xono(): V4f { return new V4f(this.x, 0, -1, 0); }
  get xonp(): V4f { return new V4f(this.x, 0, -1, 1); }
  get xoon(): V4f { return new V4f(this.x, 0, 0, -1); }
  get xopn(): V4f { return new V4f(this.x, 0, 1, -1); }
  get xpxn(): V4f { return new V4f(this.x, 1, this.x, -1); }
  get xpyn(): V4f { return new V4f(this.x, 1, this.y, -1); }
  get xpzn(): V4f { return new V4f(this.x, 1, this.z, -1); }
  get xpwn(): V4f { return new V4f(this.x, 1, this.w, -1); }
  get xpnx(): V4f { return new V4f(this.x, 1, -1, this.x); }
  get xpny(): V4f { return new V4f(this.x, 1, -1, this.y); }
  get xpnz(): V4f { return new V4f(this.x, 1, -1, this.z); }
  get xpnw(): V4f { return new V4f(this.x, 1, -1, this.w); }
  get xpnn(): V4f { return new V4f(this.x, 1, -1, -1); }
  get xpno(): V4f { return new V4f(this.x, 1, -1, 0); }
  get xpnp(): V4f { return new V4f(this.x, 1, -1, 1); }
  get xpon(): V4f { return new V4f(this.x, 1, 0, -1); }
  get xppn(): V4f { return new V4f(this.x, 1, 1, -1); }
  get yxxn(): V4f { return new V4f(this.y, this.x, this.x, -1); }
  get yxyn(): V4f { return new V4f(this.y, this.x, this.y, -1); }
  get yxzn(): V4f { return new V4f(this.y, this.x, this.z, -1); }
  get yxwn(): V4f { return new V4f(this.y, this.x, this.w, -1); }
  get yxnx(): V4f { return new V4f(this.y, this.x, -1, this.x); }
  get yxny(): V4f { return new V4f(this.y, this.x, -1, this.y); }
  get yxnz(): V4f { return new V4f(this.y, this.x, -1, this.z); }
  get yxnw(): V4f { return new V4f(this.y, this.x, -1, this.w); }
  get yxnn(): V4f { return new V4f(this.y, this.x, -1, -1); }
  get yxno(): V4f { return new V4f(this.y, this.x, -1, 0); }
  get yxnp(): V4f { return new V4f(this.y, this.x, -1, 1); }
  get yxon(): V4f { return new V4f(this.y, this.x, 0, -1); }
  get yxpn(): V4f { return new V4f(this.y, this.x, 1, -1); }
  get yyxn(): V4f { return new V4f(this.y, this.y, this.x, -1); }
  get yyyn(): V4f { return new V4f(this.y, this.y, this.y, -1); }
  get yyzn(): V4f { return new V4f(this.y, this.y, this.z, -1); }
  get yywn(): V4f { return new V4f(this.y, this.y, this.w, -1); }
  get yynx(): V4f { return new V4f(this.y, this.y, -1, this.x); }
  get yyny(): V4f { return new V4f(this.y, this.y, -1, this.y); }
  get yynz(): V4f { return new V4f(this.y, this.y, -1, this.z); }
  get yynw(): V4f { return new V4f(this.y, this.y, -1, this.w); }
  get yynn(): V4f { return new V4f(this.y, this.y, -1, -1); }
  get yyno(): V4f { return new V4f(this.y, this.y, -1, 0); }
  get yynp(): V4f { return new V4f(this.y, this.y, -1, 1); }
  get yyon(): V4f { return new V4f(this.y, this.y, 0, -1); }
  get yypn(): V4f { return new V4f(this.y, this.y, 1, -1); }
  get yzxn(): V4f { return new V4f(this.y, this.z, this.x, -1); }
  get yzyn(): V4f { return new V4f(this.y, this.z, this.y, -1); }
  get yzzn(): V4f { return new V4f(this.y, this.z, this.z, -1); }
  get yzwn(): V4f { return new V4f(this.y, this.z, this.w, -1); }
  get yznx(): V4f { return new V4f(this.y, this.z, -1, this.x); }
  get yzny(): V4f { return new V4f(this.y, this.z, -1, this.y); }
  get yznz(): V4f { return new V4f(this.y, this.z, -1, this.z); }
  get yznw(): V4f { return new V4f(this.y, this.z, -1, this.w); }
  get yznn(): V4f { return new V4f(this.y, this.z, -1, -1); }
  get yzno(): V4f { return new V4f(this.y, this.z, -1, 0); }
  get yznp(): V4f { return new V4f(this.y, this.z, -1, 1); }
  get yzon(): V4f { return new V4f(this.y, this.z, 0, -1); }
  get yzpn(): V4f { return new V4f(this.y, this.z, 1, -1); }
  get ywxn(): V4f { return new V4f(this.y, this.w, this.x, -1); }
  get ywyn(): V4f { return new V4f(this.y, this.w, this.y, -1); }
  get ywzn(): V4f { return new V4f(this.y, this.w, this.z, -1); }
  get ywwn(): V4f { return new V4f(this.y, this.w, this.w, -1); }
  get ywnx(): V4f { return new V4f(this.y, this.w, -1, this.x); }
  get ywny(): V4f { return new V4f(this.y, this.w, -1, this.y); }
  get ywnz(): V4f { return new V4f(this.y, this.w, -1, this.z); }
  get ywnw(): V4f { return new V4f(this.y, this.w, -1, this.w); }
  get ywnn(): V4f { return new V4f(this.y, this.w, -1, -1); }
  get ywno(): V4f { return new V4f(this.y, this.w, -1, 0); }
  get ywnp(): V4f { return new V4f(this.y, this.w, -1, 1); }
  get ywon(): V4f { return new V4f(this.y, this.w, 0, -1); }
  get ywpn(): V4f { return new V4f(this.y, this.w, 1, -1); }
  get ynxx(): V4f { return new V4f(this.y, -1, this.x, this.x); }
  get ynxy(): V4f { return new V4f(this.y, -1, this.x, this.y); }
  get ynxz(): V4f { return new V4f(this.y, -1, this.x, this.z); }
  get ynxw(): V4f { return new V4f(this.y, -1, this.x, this.w); }
  get ynxn(): V4f { return new V4f(this.y, -1, this.x, -1); }
  get ynxo(): V4f { return new V4f(this.y, -1, this.x, 0); }
  get ynxp(): V4f { return new V4f(this.y, -1, this.x, 1); }
  get ynyx(): V4f { return new V4f(this.y, -1, this.y, this.x); }
  get ynyy(): V4f { return new V4f(this.y, -1, this.y, this.y); }
  get ynyz(): V4f { return new V4f(this.y, -1, this.y, this.z); }
  get ynyw(): V4f { return new V4f(this.y, -1, this.y, this.w); }
  get ynyn(): V4f { return new V4f(this.y, -1, this.y, -1); }
  get ynyo(): V4f { return new V4f(this.y, -1, this.y, 0); }
  get ynyp(): V4f { return new V4f(this.y, -1, this.y, 1); }
  get ynzx(): V4f { return new V4f(this.y, -1, this.z, this.x); }
  get ynzy(): V4f { return new V4f(this.y, -1, this.z, this.y); }
  get ynzz(): V4f { return new V4f(this.y, -1, this.z, this.z); }
  get ynzw(): V4f { return new V4f(this.y, -1, this.z, this.w); }
  get ynzn(): V4f { return new V4f(this.y, -1, this.z, -1); }
  get ynzo(): V4f { return new V4f(this.y, -1, this.z, 0); }
  get ynzp(): V4f { return new V4f(this.y, -1, this.z, 1); }
  get ynwx(): V4f { return new V4f(this.y, -1, this.w, this.x); }
  get ynwy(): V4f { return new V4f(this.y, -1, this.w, this.y); }
  get ynwz(): V4f { return new V4f(this.y, -1, this.w, this.z); }
  get ynww(): V4f { return new V4f(this.y, -1, this.w, this.w); }
  get ynwn(): V4f { return new V4f(this.y, -1, this.w, -1); }
  get ynwo(): V4f { return new V4f(this.y, -1, this.w, 0); }
  get ynwp(): V4f { return new V4f(this.y, -1, this.w, 1); }
  get ynnx(): V4f { return new V4f(this.y, -1, -1, this.x); }
  get ynny(): V4f { return new V4f(this.y, -1, -1, this.y); }
  get ynnz(): V4f { return new V4f(this.y, -1, -1, this.z); }
  get ynnw(): V4f { return new V4f(this.y, -1, -1, this.w); }
  get ynnn(): V4f { return new V4f(this.y, -1, -1, -1); }
  get ynno(): V4f { return new V4f(this.y, -1, -1, 0); }
  get ynnp(): V4f { return new V4f(this.y, -1, -1, 1); }
  get ynox(): V4f { return new V4f(this.y, -1, 0, this.x); }
  get ynoy(): V4f { return new V4f(this.y, -1, 0, this.y); }
  get ynoz(): V4f { return new V4f(this.y, -1, 0, this.z); }
  get ynow(): V4f { return new V4f(this.y, -1, 0, this.w); }
  get ynon(): V4f { return new V4f(this.y, -1, 0, -1); }
  get ynoo(): V4f { return new V4f(this.y, -1, 0, 0); }
  get ynop(): V4f { return new V4f(this.y, -1, 0, 1); }
  get ynpx(): V4f { return new V4f(this.y, -1, 1, this.x); }
  get ynpy(): V4f { return new V4f(this.y, -1, 1, this.y); }
  get ynpz(): V4f { return new V4f(this.y, -1, 1, this.z); }
  get ynpw(): V4f { return new V4f(this.y, -1, 1, this.w); }
  get ynpn(): V4f { return new V4f(this.y, -1, 1, -1); }
  get ynpo(): V4f { return new V4f(this.y, -1, 1, 0); }
  get ynpp(): V4f { return new V4f(this.y, -1, 1, 1); }
  get yoxn(): V4f { return new V4f(this.y, 0, this.x, -1); }
  get yoyn(): V4f { return new V4f(this.y, 0, this.y, -1); }
  get yozn(): V4f { return new V4f(this.y, 0, this.z, -1); }
  get yown(): V4f { return new V4f(this.y, 0, this.w, -1); }
  get yonx(): V4f { return new V4f(this.y, 0, -1, this.x); }
  get yony(): V4f { return new V4f(this.y, 0, -1, this.y); }
  get yonz(): V4f { return new V4f(this.y, 0, -1, this.z); }
  get yonw(): V4f { return new V4f(this.y, 0, -1, this.w); }
  get yonn(): V4f { return new V4f(this.y, 0, -1, -1); }
  get yono(): V4f { return new V4f(this.y, 0, -1, 0); }
  get yonp(): V4f { return new V4f(this.y, 0, -1, 1); }
  get yoon(): V4f { return new V4f(this.y, 0, 0, -1); }
  get yopn(): V4f { return new V4f(this.y, 0, 1, -1); }
  get ypxn(): V4f { return new V4f(this.y, 1, this.x, -1); }
  get ypyn(): V4f { return new V4f(this.y, 1, this.y, -1); }
  get ypzn(): V4f { return new V4f(this.y, 1, this.z, -1); }
  get ypwn(): V4f { return new V4f(this.y, 1, this.w, -1); }
  get ypnx(): V4f { return new V4f(this.y, 1, -1, this.x); }
  get ypny(): V4f { return new V4f(this.y, 1, -1, this.y); }
  get ypnz(): V4f { return new V4f(this.y, 1, -1, this.z); }
  get ypnw(): V4f { return new V4f(this.y, 1, -1, this.w); }
  get ypnn(): V4f { return new V4f(this.y, 1, -1, -1); }
  get ypno(): V4f { return new V4f(this.y, 1, -1, 0); }
  get ypnp(): V4f { return new V4f(this.y, 1, -1, 1); }
  get ypon(): V4f { return new V4f(this.y, 1, 0, -1); }
  get yppn(): V4f { return new V4f(this.y, 1, 1, -1); }
  get zxxn(): V4f { return new V4f(this.z, this.x, this.x, -1); }
  get zxyn(): V4f { return new V4f(this.z, this.x, this.y, -1); }
  get zxzn(): V4f { return new V4f(this.z, this.x, this.z, -1); }
  get zxwn(): V4f { return new V4f(this.z, this.x, this.w, -1); }
  get zxnx(): V4f { return new V4f(this.z, this.x, -1, this.x); }
  get zxny(): V4f { return new V4f(this.z, this.x, -1, this.y); }
  get zxnz(): V4f { return new V4f(this.z, this.x, -1, this.z); }
  get zxnw(): V4f { return new V4f(this.z, this.x, -1, this.w); }
  get zxnn(): V4f { return new V4f(this.z, this.x, -1, -1); }
  get zxno(): V4f { return new V4f(this.z, this.x, -1, 0); }
  get zxnp(): V4f { return new V4f(this.z, this.x, -1, 1); }
  get zxon(): V4f { return new V4f(this.z, this.x, 0, -1); }
  get zxpn(): V4f { return new V4f(this.z, this.x, 1, -1); }
  get zyxn(): V4f { return new V4f(this.z, this.y, this.x, -1); }
  get zyyn(): V4f { return new V4f(this.z, this.y, this.y, -1); }
  get zyzn(): V4f { return new V4f(this.z, this.y, this.z, -1); }
  get zywn(): V4f { return new V4f(this.z, this.y, this.w, -1); }
  get zynx(): V4f { return new V4f(this.z, this.y, -1, this.x); }
  get zyny(): V4f { return new V4f(this.z, this.y, -1, this.y); }
  get zynz(): V4f { return new V4f(this.z, this.y, -1, this.z); }
  get zynw(): V4f { return new V4f(this.z, this.y, -1, this.w); }
  get zynn(): V4f { return new V4f(this.z, this.y, -1, -1); }
  get zyno(): V4f { return new V4f(this.z, this.y, -1, 0); }
  get zynp(): V4f { return new V4f(this.z, this.y, -1, 1); }
  get zyon(): V4f { return new V4f(this.z, this.y, 0, -1); }
  get zypn(): V4f { return new V4f(this.z, this.y, 1, -1); }
  get zzxn(): V4f { return new V4f(this.z, this.z, this.x, -1); }
  get zzyn(): V4f { return new V4f(this.z, this.z, this.y, -1); }
  get zzzn(): V4f { return new V4f(this.z, this.z, this.z, -1); }
  get zzwn(): V4f { return new V4f(this.z, this.z, this.w, -1); }
  get zznx(): V4f { return new V4f(this.z, this.z, -1, this.x); }
  get zzny(): V4f { return new V4f(this.z, this.z, -1, this.y); }
  get zznz(): V4f { return new V4f(this.z, this.z, -1, this.z); }
  get zznw(): V4f { return new V4f(this.z, this.z, -1, this.w); }
  get zznn(): V4f { return new V4f(this.z, this.z, -1, -1); }
  get zzno(): V4f { return new V4f(this.z, this.z, -1, 0); }
  get zznp(): V4f { return new V4f(this.z, this.z, -1, 1); }
  get zzon(): V4f { return new V4f(this.z, this.z, 0, -1); }
  get zzpn(): V4f { return new V4f(this.z, this.z, 1, -1); }
  get zwxn(): V4f { return new V4f(this.z, this.w, this.x, -1); }
  get zwyn(): V4f { return new V4f(this.z, this.w, this.y, -1); }
  get zwzn(): V4f { return new V4f(this.z, this.w, this.z, -1); }
  get zwwn(): V4f { return new V4f(this.z, this.w, this.w, -1); }
  get zwnx(): V4f { return new V4f(this.z, this.w, -1, this.x); }
  get zwny(): V4f { return new V4f(this.z, this.w, -1, this.y); }
  get zwnz(): V4f { return new V4f(this.z, this.w, -1, this.z); }
  get zwnw(): V4f { return new V4f(this.z, this.w, -1, this.w); }
  get zwnn(): V4f { return new V4f(this.z, this.w, -1, -1); }
  get zwno(): V4f { return new V4f(this.z, this.w, -1, 0); }
  get zwnp(): V4f { return new V4f(this.z, this.w, -1, 1); }
  get zwon(): V4f { return new V4f(this.z, this.w, 0, -1); }
  get zwpn(): V4f { return new V4f(this.z, this.w, 1, -1); }
  get znxx(): V4f { return new V4f(this.z, -1, this.x, this.x); }
  get znxy(): V4f { return new V4f(this.z, -1, this.x, this.y); }
  get znxz(): V4f { return new V4f(this.z, -1, this.x, this.z); }
  get znxw(): V4f { return new V4f(this.z, -1, this.x, this.w); }
  get znxn(): V4f { return new V4f(this.z, -1, this.x, -1); }
  get znxo(): V4f { return new V4f(this.z, -1, this.x, 0); }
  get znxp(): V4f { return new V4f(this.z, -1, this.x, 1); }
  get znyx(): V4f { return new V4f(this.z, -1, this.y, this.x); }
  get znyy(): V4f { return new V4f(this.z, -1, this.y, this.y); }
  get znyz(): V4f { return new V4f(this.z, -1, this.y, this.z); }
  get znyw(): V4f { return new V4f(this.z, -1, this.y, this.w); }
  get znyn(): V4f { return new V4f(this.z, -1, this.y, -1); }
  get znyo(): V4f { return new V4f(this.z, -1, this.y, 0); }
  get znyp(): V4f { return new V4f(this.z, -1, this.y, 1); }
  get znzx(): V4f { return new V4f(this.z, -1, this.z, this.x); }
  get znzy(): V4f { return new V4f(this.z, -1, this.z, this.y); }
  get znzz(): V4f { return new V4f(this.z, -1, this.z, this.z); }
  get znzw(): V4f { return new V4f(this.z, -1, this.z, this.w); }
  get znzn(): V4f { return new V4f(this.z, -1, this.z, -1); }
  get znzo(): V4f { return new V4f(this.z, -1, this.z, 0); }
  get znzp(): V4f { return new V4f(this.z, -1, this.z, 1); }
  get znwx(): V4f { return new V4f(this.z, -1, this.w, this.x); }
  get znwy(): V4f { return new V4f(this.z, -1, this.w, this.y); }
  get znwz(): V4f { return new V4f(this.z, -1, this.w, this.z); }
  get znww(): V4f { return new V4f(this.z, -1, this.w, this.w); }
  get znwn(): V4f { return new V4f(this.z, -1, this.w, -1); }
  get znwo(): V4f { return new V4f(this.z, -1, this.w, 0); }
  get znwp(): V4f { return new V4f(this.z, -1, this.w, 1); }
  get znnx(): V4f { return new V4f(this.z, -1, -1, this.x); }
  get znny(): V4f { return new V4f(this.z, -1, -1, this.y); }
  get znnz(): V4f { return new V4f(this.z, -1, -1, this.z); }
  get znnw(): V4f { return new V4f(this.z, -1, -1, this.w); }
  get znnn(): V4f { return new V4f(this.z, -1, -1, -1); }
  get znno(): V4f { return new V4f(this.z, -1, -1, 0); }
  get znnp(): V4f { return new V4f(this.z, -1, -1, 1); }
  get znox(): V4f { return new V4f(this.z, -1, 0, this.x); }
  get znoy(): V4f { return new V4f(this.z, -1, 0, this.y); }
  get znoz(): V4f { return new V4f(this.z, -1, 0, this.z); }
  get znow(): V4f { return new V4f(this.z, -1, 0, this.w); }
  get znon(): V4f { return new V4f(this.z, -1, 0, -1); }
  get znoo(): V4f { return new V4f(this.z, -1, 0, 0); }
  get znop(): V4f { return new V4f(this.z, -1, 0, 1); }
  get znpx(): V4f { return new V4f(this.z, -1, 1, this.x); }
  get znpy(): V4f { return new V4f(this.z, -1, 1, this.y); }
  get znpz(): V4f { return new V4f(this.z, -1, 1, this.z); }
  get znpw(): V4f { return new V4f(this.z, -1, 1, this.w); }
  get znpn(): V4f { return new V4f(this.z, -1, 1, -1); }
  get znpo(): V4f { return new V4f(this.z, -1, 1, 0); }
  get znpp(): V4f { return new V4f(this.z, -1, 1, 1); }
  get zoxn(): V4f { return new V4f(this.z, 0, this.x, -1); }
  get zoyn(): V4f { return new V4f(this.z, 0, this.y, -1); }
  get zozn(): V4f { return new V4f(this.z, 0, this.z, -1); }
  get zown(): V4f { return new V4f(this.z, 0, this.w, -1); }
  get zonx(): V4f { return new V4f(this.z, 0, -1, this.x); }
  get zony(): V4f { return new V4f(this.z, 0, -1, this.y); }
  get zonz(): V4f { return new V4f(this.z, 0, -1, this.z); }
  get zonw(): V4f { return new V4f(this.z, 0, -1, this.w); }
  get zonn(): V4f { return new V4f(this.z, 0, -1, -1); }
  get zono(): V4f { return new V4f(this.z, 0, -1, 0); }
  get zonp(): V4f { return new V4f(this.z, 0, -1, 1); }
  get zoon(): V4f { return new V4f(this.z, 0, 0, -1); }
  get zopn(): V4f { return new V4f(this.z, 0, 1, -1); }
  get zpxn(): V4f { return new V4f(this.z, 1, this.x, -1); }
  get zpyn(): V4f { return new V4f(this.z, 1, this.y, -1); }
  get zpzn(): V4f { return new V4f(this.z, 1, this.z, -1); }
  get zpwn(): V4f { return new V4f(this.z, 1, this.w, -1); }
  get zpnx(): V4f { return new V4f(this.z, 1, -1, this.x); }
  get zpny(): V4f { return new V4f(this.z, 1, -1, this.y); }
  get zpnz(): V4f { return new V4f(this.z, 1, -1, this.z); }
  get zpnw(): V4f { return new V4f(this.z, 1, -1, this.w); }
  get zpnn(): V4f { return new V4f(this.z, 1, -1, -1); }
  get zpno(): V4f { return new V4f(this.z, 1, -1, 0); }
  get zpnp(): V4f { return new V4f(this.z, 1, -1, 1); }
  get zpon(): V4f { return new V4f(this.z, 1, 0, -1); }
  get zppn(): V4f { return new V4f(this.z, 1, 1, -1); }
  get wxxn(): V4f { return new V4f(this.w, this.x, this.x, -1); }
  get wxyn(): V4f { return new V4f(this.w, this.x, this.y, -1); }
  get wxzn(): V4f { return new V4f(this.w, this.x, this.z, -1); }
  get wxwn(): V4f { return new V4f(this.w, this.x, this.w, -1); }
  get wxnx(): V4f { return new V4f(this.w, this.x, -1, this.x); }
  get wxny(): V4f { return new V4f(this.w, this.x, -1, this.y); }
  get wxnz(): V4f { return new V4f(this.w, this.x, -1, this.z); }
  get wxnw(): V4f { return new V4f(this.w, this.x, -1, this.w); }
  get wxnn(): V4f { return new V4f(this.w, this.x, -1, -1); }
  get wxno(): V4f { return new V4f(this.w, this.x, -1, 0); }
  get wxnp(): V4f { return new V4f(this.w, this.x, -1, 1); }
  get wxon(): V4f { return new V4f(this.w, this.x, 0, -1); }
  get wxpn(): V4f { return new V4f(this.w, this.x, 1, -1); }
  get wyxn(): V4f { return new V4f(this.w, this.y, this.x, -1); }
  get wyyn(): V4f { return new V4f(this.w, this.y, this.y, -1); }
  get wyzn(): V4f { return new V4f(this.w, this.y, this.z, -1); }
  get wywn(): V4f { return new V4f(this.w, this.y, this.w, -1); }
  get wynx(): V4f { return new V4f(this.w, this.y, -1, this.x); }
  get wyny(): V4f { return new V4f(this.w, this.y, -1, this.y); }
  get wynz(): V4f { return new V4f(this.w, this.y, -1, this.z); }
  get wynw(): V4f { return new V4f(this.w, this.y, -1, this.w); }
  get wynn(): V4f { return new V4f(this.w, this.y, -1, -1); }
  get wyno(): V4f { return new V4f(this.w, this.y, -1, 0); }
  get wynp(): V4f { return new V4f(this.w, this.y, -1, 1); }
  get wyon(): V4f { return new V4f(this.w, this.y, 0, -1); }
  get wypn(): V4f { return new V4f(this.w, this.y, 1, -1); }
  get wzxn(): V4f { return new V4f(this.w, this.z, this.x, -1); }
  get wzyn(): V4f { return new V4f(this.w, this.z, this.y, -1); }
  get wzzn(): V4f { return new V4f(this.w, this.z, this.z, -1); }
  get wzwn(): V4f { return new V4f(this.w, this.z, this.w, -1); }
  get wznx(): V4f { return new V4f(this.w, this.z, -1, this.x); }
  get wzny(): V4f { return new V4f(this.w, this.z, -1, this.y); }
  get wznz(): V4f { return new V4f(this.w, this.z, -1, this.z); }
  get wznw(): V4f { return new V4f(this.w, this.z, -1, this.w); }
  get wznn(): V4f { return new V4f(this.w, this.z, -1, -1); }
  get wzno(): V4f { return new V4f(this.w, this.z, -1, 0); }
  get wznp(): V4f { return new V4f(this.w, this.z, -1, 1); }
  get wzon(): V4f { return new V4f(this.w, this.z, 0, -1); }
  get wzpn(): V4f { return new V4f(this.w, this.z, 1, -1); }
  get wwxn(): V4f { return new V4f(this.w, this.w, this.x, -1); }
  get wwyn(): V4f { return new V4f(this.w, this.w, this.y, -1); }
  get wwzn(): V4f { return new V4f(this.w, this.w, this.z, -1); }
  get wwwn(): V4f { return new V4f(this.w, this.w, this.w, -1); }
  get wwnx(): V4f { return new V4f(this.w, this.w, -1, this.x); }
  get wwny(): V4f { return new V4f(this.w, this.w, -1, this.y); }
  get wwnz(): V4f { return new V4f(this.w, this.w, -1, this.z); }
  get wwnw(): V4f { return new V4f(this.w, this.w, -1, this.w); }
  get wwnn(): V4f { return new V4f(this.w, this.w, -1, -1); }
  get wwno(): V4f { return new V4f(this.w, this.w, -1, 0); }
  get wwnp(): V4f { return new V4f(this.w, this.w, -1, 1); }
  get wwon(): V4f { return new V4f(this.w, this.w, 0, -1); }
  get wwpn(): V4f { return new V4f(this.w, this.w, 1, -1); }
  get wnxx(): V4f { return new V4f(this.w, -1, this.x, this.x); }
  get wnxy(): V4f { return new V4f(this.w, -1, this.x, this.y); }
  get wnxz(): V4f { return new V4f(this.w, -1, this.x, this.z); }
  get wnxw(): V4f { return new V4f(this.w, -1, this.x, this.w); }
  get wnxn(): V4f { return new V4f(this.w, -1, this.x, -1); }
  get wnxo(): V4f { return new V4f(this.w, -1, this.x, 0); }
  get wnxp(): V4f { return new V4f(this.w, -1, this.x, 1); }
  get wnyx(): V4f { return new V4f(this.w, -1, this.y, this.x); }
  get wnyy(): V4f { return new V4f(this.w, -1, this.y, this.y); }
  get wnyz(): V4f { return new V4f(this.w, -1, this.y, this.z); }
  get wnyw(): V4f { return new V4f(this.w, -1, this.y, this.w); }
  get wnyn(): V4f { return new V4f(this.w, -1, this.y, -1); }
  get wnyo(): V4f { return new V4f(this.w, -1, this.y, 0); }
  get wnyp(): V4f { return new V4f(this.w, -1, this.y, 1); }
  get wnzx(): V4f { return new V4f(this.w, -1, this.z, this.x); }
  get wnzy(): V4f { return new V4f(this.w, -1, this.z, this.y); }
  get wnzz(): V4f { return new V4f(this.w, -1, this.z, this.z); }
  get wnzw(): V4f { return new V4f(this.w, -1, this.z, this.w); }
  get wnzn(): V4f { return new V4f(this.w, -1, this.z, -1); }
  get wnzo(): V4f { return new V4f(this.w, -1, this.z, 0); }
  get wnzp(): V4f { return new V4f(this.w, -1, this.z, 1); }
  get wnwx(): V4f { return new V4f(this.w, -1, this.w, this.x); }
  get wnwy(): V4f { return new V4f(this.w, -1, this.w, this.y); }
  get wnwz(): V4f { return new V4f(this.w, -1, this.w, this.z); }
  get wnww(): V4f { return new V4f(this.w, -1, this.w, this.w); }
  get wnwn(): V4f { return new V4f(this.w, -1, this.w, -1); }
  get wnwo(): V4f { return new V4f(this.w, -1, this.w, 0); }
  get wnwp(): V4f { return new V4f(this.w, -1, this.w, 1); }
  get wnnx(): V4f { return new V4f(this.w, -1, -1, this.x); }
  get wnny(): V4f { return new V4f(this.w, -1, -1, this.y); }
  get wnnz(): V4f { return new V4f(this.w, -1, -1, this.z); }
  get wnnw(): V4f { return new V4f(this.w, -1, -1, this.w); }
  get wnnn(): V4f { return new V4f(this.w, -1, -1, -1); }
  get wnno(): V4f { return new V4f(this.w, -1, -1, 0); }
  get wnnp(): V4f { return new V4f(this.w, -1, -1, 1); }
  get wnox(): V4f { return new V4f(this.w, -1, 0, this.x); }
  get wnoy(): V4f { return new V4f(this.w, -1, 0, this.y); }
  get wnoz(): V4f { return new V4f(this.w, -1, 0, this.z); }
  get wnow(): V4f { return new V4f(this.w, -1, 0, this.w); }
  get wnon(): V4f { return new V4f(this.w, -1, 0, -1); }
  get wnoo(): V4f { return new V4f(this.w, -1, 0, 0); }
  get wnop(): V4f { return new V4f(this.w, -1, 0, 1); }
  get wnpx(): V4f { return new V4f(this.w, -1, 1, this.x); }
  get wnpy(): V4f { return new V4f(this.w, -1, 1, this.y); }
  get wnpz(): V4f { return new V4f(this.w, -1, 1, this.z); }
  get wnpw(): V4f { return new V4f(this.w, -1, 1, this.w); }
  get wnpn(): V4f { return new V4f(this.w, -1, 1, -1); }
  get wnpo(): V4f { return new V4f(this.w, -1, 1, 0); }
  get wnpp(): V4f { return new V4f(this.w, -1, 1, 1); }
  get woxn(): V4f { return new V4f(this.w, 0, this.x, -1); }
  get woyn(): V4f { return new V4f(this.w, 0, this.y, -1); }
  get wozn(): V4f { return new V4f(this.w, 0, this.z, -1); }
  get wown(): V4f { return new V4f(this.w, 0, this.w, -1); }
  get wonx(): V4f { return new V4f(this.w, 0, -1, this.x); }
  get wony(): V4f { return new V4f(this.w, 0, -1, this.y); }
  get wonz(): V4f { return new V4f(this.w, 0, -1, this.z); }
  get wonw(): V4f { return new V4f(this.w, 0, -1, this.w); }
  get wonn(): V4f { return new V4f(this.w, 0, -1, -1); }
  get wono(): V4f { return new V4f(this.w, 0, -1, 0); }
  get wonp(): V4f { return new V4f(this.w, 0, -1, 1); }
  get woon(): V4f { return new V4f(this.w, 0, 0, -1); }
  get wopn(): V4f { return new V4f(this.w, 0, 1, -1); }
  get wpxn(): V4f { return new V4f(this.w, 1, this.x, -1); }
  get wpyn(): V4f { return new V4f(this.w, 1, this.y, -1); }
  get wpzn(): V4f { return new V4f(this.w, 1, this.z, -1); }
  get wpwn(): V4f { return new V4f(this.w, 1, this.w, -1); }
  get wpnx(): V4f { return new V4f(this.w, 1, -1, this.x); }
  get wpny(): V4f { return new V4f(this.w, 1, -1, this.y); }
  get wpnz(): V4f { return new V4f(this.w, 1, -1, this.z); }
  get wpnw(): V4f { return new V4f(this.w, 1, -1, this.w); }
  get wpnn(): V4f { return new V4f(this.w, 1, -1, -1); }
  get wpno(): V4f { return new V4f(this.w, 1, -1, 0); }
  get wpnp(): V4f { return new V4f(this.w, 1, -1, 1); }
  get wpon(): V4f { return new V4f(this.w, 1, 0, -1); }
  get wppn(): V4f { return new V4f(this.w, 1, 1, -1); }
  get nxxx(): V4f { return new V4f(-1, this.x, this.x, this.x); }
  get nxxy(): V4f { return new V4f(-1, this.x, this.x, this.y); }
  get nxxz(): V4f { return new V4f(-1, this.x, this.x, this.z); }
  get nxxw(): V4f { return new V4f(-1, this.x, this.x, this.w); }
  get nxxn(): V4f { return new V4f(-1, this.x, this.x, -1); }
  get nxxo(): V4f { return new V4f(-1, this.x, this.x, 0); }
  get nxxp(): V4f { return new V4f(-1, this.x, this.x, 1); }
  get nxyx(): V4f { return new V4f(-1, this.x, this.y, this.x); }
  get nxyy(): V4f { return new V4f(-1, this.x, this.y, this.y); }
  get nxyz(): V4f { return new V4f(-1, this.x, this.y, this.z); }
  get nxyw(): V4f { return new V4f(-1, this.x, this.y, this.w); }
  get nxyn(): V4f { return new V4f(-1, this.x, this.y, -1); }
  get nxyo(): V4f { return new V4f(-1, this.x, this.y, 0); }
  get nxyp(): V4f { return new V4f(-1, this.x, this.y, 1); }
  get nxzx(): V4f { return new V4f(-1, this.x, this.z, this.x); }
  get nxzy(): V4f { return new V4f(-1, this.x, this.z, this.y); }
  get nxzz(): V4f { return new V4f(-1, this.x, this.z, this.z); }
  get nxzw(): V4f { return new V4f(-1, this.x, this.z, this.w); }
  get nxzn(): V4f { return new V4f(-1, this.x, this.z, -1); }
  get nxzo(): V4f { return new V4f(-1, this.x, this.z, 0); }
  get nxzp(): V4f { return new V4f(-1, this.x, this.z, 1); }
  get nxwx(): V4f { return new V4f(-1, this.x, this.w, this.x); }
  get nxwy(): V4f { return new V4f(-1, this.x, this.w, this.y); }
  get nxwz(): V4f { return new V4f(-1, this.x, this.w, this.z); }
  get nxww(): V4f { return new V4f(-1, this.x, this.w, this.w); }
  get nxwn(): V4f { return new V4f(-1, this.x, this.w, -1); }
  get nxwo(): V4f { return new V4f(-1, this.x, this.w, 0); }
  get nxwp(): V4f { return new V4f(-1, this.x, this.w, 1); }
  get nxnx(): V4f { return new V4f(-1, this.x, -1, this.x); }
  get nxny(): V4f { return new V4f(-1, this.x, -1, this.y); }
  get nxnz(): V4f { return new V4f(-1, this.x, -1, this.z); }
  get nxnw(): V4f { return new V4f(-1, this.x, -1, this.w); }
  get nxnn(): V4f { return new V4f(-1, this.x, -1, -1); }
  get nxno(): V4f { return new V4f(-1, this.x, -1, 0); }
  get nxnp(): V4f { return new V4f(-1, this.x, -1, 1); }
  get nxox(): V4f { return new V4f(-1, this.x, 0, this.x); }
  get nxoy(): V4f { return new V4f(-1, this.x, 0, this.y); }
  get nxoz(): V4f { return new V4f(-1, this.x, 0, this.z); }
  get nxow(): V4f { return new V4f(-1, this.x, 0, this.w); }
  get nxon(): V4f { return new V4f(-1, this.x, 0, -1); }
  get nxoo(): V4f { return new V4f(-1, this.x, 0, 0); }
  get nxop(): V4f { return new V4f(-1, this.x, 0, 1); }
  get nxpx(): V4f { return new V4f(-1, this.x, 1, this.x); }
  get nxpy(): V4f { return new V4f(-1, this.x, 1, this.y); }
  get nxpz(): V4f { return new V4f(-1, this.x, 1, this.z); }
  get nxpw(): V4f { return new V4f(-1, this.x, 1, this.w); }
  get nxpn(): V4f { return new V4f(-1, this.x, 1, -1); }
  get nxpo(): V4f { return new V4f(-1, this.x, 1, 0); }
  get nxpp(): V4f { return new V4f(-1, this.x, 1, 1); }
  get nyxx(): V4f { return new V4f(-1, this.y, this.x, this.x); }
  get nyxy(): V4f { return new V4f(-1, this.y, this.x, this.y); }
  get nyxz(): V4f { return new V4f(-1, this.y, this.x, this.z); }
  get nyxw(): V4f { return new V4f(-1, this.y, this.x, this.w); }
  get nyxn(): V4f { return new V4f(-1, this.y, this.x, -1); }
  get nyxo(): V4f { return new V4f(-1, this.y, this.x, 0); }
  get nyxp(): V4f { return new V4f(-1, this.y, this.x, 1); }
  get nyyx(): V4f { return new V4f(-1, this.y, this.y, this.x); }
  get nyyy(): V4f { return new V4f(-1, this.y, this.y, this.y); }
  get nyyz(): V4f { return new V4f(-1, this.y, this.y, this.z); }
  get nyyw(): V4f { return new V4f(-1, this.y, this.y, this.w); }
  get nyyn(): V4f { return new V4f(-1, this.y, this.y, -1); }
  get nyyo(): V4f { return new V4f(-1, this.y, this.y, 0); }
  get nyyp(): V4f { return new V4f(-1, this.y, this.y, 1); }
  get nyzx(): V4f { return new V4f(-1, this.y, this.z, this.x); }
  get nyzy(): V4f { return new V4f(-1, this.y, this.z, this.y); }
  get nyzz(): V4f { return new V4f(-1, this.y, this.z, this.z); }
  get nyzw(): V4f { return new V4f(-1, this.y, this.z, this.w); }
  get nyzn(): V4f { return new V4f(-1, this.y, this.z, -1); }
  get nyzo(): V4f { return new V4f(-1, this.y, this.z, 0); }
  get nyzp(): V4f { return new V4f(-1, this.y, this.z, 1); }
  get nywx(): V4f { return new V4f(-1, this.y, this.w, this.x); }
  get nywy(): V4f { return new V4f(-1, this.y, this.w, this.y); }
  get nywz(): V4f { return new V4f(-1, this.y, this.w, this.z); }
  get nyww(): V4f { return new V4f(-1, this.y, this.w, this.w); }
  get nywn(): V4f { return new V4f(-1, this.y, this.w, -1); }
  get nywo(): V4f { return new V4f(-1, this.y, this.w, 0); }
  get nywp(): V4f { return new V4f(-1, this.y, this.w, 1); }
  get nynx(): V4f { return new V4f(-1, this.y, -1, this.x); }
  get nyny(): V4f { return new V4f(-1, this.y, -1, this.y); }
  get nynz(): V4f { return new V4f(-1, this.y, -1, this.z); }
  get nynw(): V4f { return new V4f(-1, this.y, -1, this.w); }
  get nynn(): V4f { return new V4f(-1, this.y, -1, -1); }
  get nyno(): V4f { return new V4f(-1, this.y, -1, 0); }
  get nynp(): V4f { return new V4f(-1, this.y, -1, 1); }
  get nyox(): V4f { return new V4f(-1, this.y, 0, this.x); }
  get nyoy(): V4f { return new V4f(-1, this.y, 0, this.y); }
  get nyoz(): V4f { return new V4f(-1, this.y, 0, this.z); }
  get nyow(): V4f { return new V4f(-1, this.y, 0, this.w); }
  get nyon(): V4f { return new V4f(-1, this.y, 0, -1); }
  get nyoo(): V4f { return new V4f(-1, this.y, 0, 0); }
  get nyop(): V4f { return new V4f(-1, this.y, 0, 1); }
  get nypx(): V4f { return new V4f(-1, this.y, 1, this.x); }
  get nypy(): V4f { return new V4f(-1, this.y, 1, this.y); }
  get nypz(): V4f { return new V4f(-1, this.y, 1, this.z); }
  get nypw(): V4f { return new V4f(-1, this.y, 1, this.w); }
  get nypn(): V4f { return new V4f(-1, this.y, 1, -1); }
  get nypo(): V4f { return new V4f(-1, this.y, 1, 0); }
  get nypp(): V4f { return new V4f(-1, this.y, 1, 1); }
  get nzxx(): V4f { return new V4f(-1, this.z, this.x, this.x); }
  get nzxy(): V4f { return new V4f(-1, this.z, this.x, this.y); }
  get nzxz(): V4f { return new V4f(-1, this.z, this.x, this.z); }
  get nzxw(): V4f { return new V4f(-1, this.z, this.x, this.w); }
  get nzxn(): V4f { return new V4f(-1, this.z, this.x, -1); }
  get nzxo(): V4f { return new V4f(-1, this.z, this.x, 0); }
  get nzxp(): V4f { return new V4f(-1, this.z, this.x, 1); }
  get nzyx(): V4f { return new V4f(-1, this.z, this.y, this.x); }
  get nzyy(): V4f { return new V4f(-1, this.z, this.y, this.y); }
  get nzyz(): V4f { return new V4f(-1, this.z, this.y, this.z); }
  get nzyw(): V4f { return new V4f(-1, this.z, this.y, this.w); }
  get nzyn(): V4f { return new V4f(-1, this.z, this.y, -1); }
  get nzyo(): V4f { return new V4f(-1, this.z, this.y, 0); }
  get nzyp(): V4f { return new V4f(-1, this.z, this.y, 1); }
  get nzzx(): V4f { return new V4f(-1, this.z, this.z, this.x); }
  get nzzy(): V4f { return new V4f(-1, this.z, this.z, this.y); }
  get nzzz(): V4f { return new V4f(-1, this.z, this.z, this.z); }
  get nzzw(): V4f { return new V4f(-1, this.z, this.z, this.w); }
  get nzzn(): V4f { return new V4f(-1, this.z, this.z, -1); }
  get nzzo(): V4f { return new V4f(-1, this.z, this.z, 0); }
  get nzzp(): V4f { return new V4f(-1, this.z, this.z, 1); }
  get nzwx(): V4f { return new V4f(-1, this.z, this.w, this.x); }
  get nzwy(): V4f { return new V4f(-1, this.z, this.w, this.y); }
  get nzwz(): V4f { return new V4f(-1, this.z, this.w, this.z); }
  get nzww(): V4f { return new V4f(-1, this.z, this.w, this.w); }
  get nzwn(): V4f { return new V4f(-1, this.z, this.w, -1); }
  get nzwo(): V4f { return new V4f(-1, this.z, this.w, 0); }
  get nzwp(): V4f { return new V4f(-1, this.z, this.w, 1); }
  get nznx(): V4f { return new V4f(-1, this.z, -1, this.x); }
  get nzny(): V4f { return new V4f(-1, this.z, -1, this.y); }
  get nznz(): V4f { return new V4f(-1, this.z, -1, this.z); }
  get nznw(): V4f { return new V4f(-1, this.z, -1, this.w); }
  get nznn(): V4f { return new V4f(-1, this.z, -1, -1); }
  get nzno(): V4f { return new V4f(-1, this.z, -1, 0); }
  get nznp(): V4f { return new V4f(-1, this.z, -1, 1); }
  get nzox(): V4f { return new V4f(-1, this.z, 0, this.x); }
  get nzoy(): V4f { return new V4f(-1, this.z, 0, this.y); }
  get nzoz(): V4f { return new V4f(-1, this.z, 0, this.z); }
  get nzow(): V4f { return new V4f(-1, this.z, 0, this.w); }
  get nzon(): V4f { return new V4f(-1, this.z, 0, -1); }
  get nzoo(): V4f { return new V4f(-1, this.z, 0, 0); }
  get nzop(): V4f { return new V4f(-1, this.z, 0, 1); }
  get nzpx(): V4f { return new V4f(-1, this.z, 1, this.x); }
  get nzpy(): V4f { return new V4f(-1, this.z, 1, this.y); }
  get nzpz(): V4f { return new V4f(-1, this.z, 1, this.z); }
  get nzpw(): V4f { return new V4f(-1, this.z, 1, this.w); }
  get nzpn(): V4f { return new V4f(-1, this.z, 1, -1); }
  get nzpo(): V4f { return new V4f(-1, this.z, 1, 0); }
  get nzpp(): V4f { return new V4f(-1, this.z, 1, 1); }
  get nwxx(): V4f { return new V4f(-1, this.w, this.x, this.x); }
  get nwxy(): V4f { return new V4f(-1, this.w, this.x, this.y); }
  get nwxz(): V4f { return new V4f(-1, this.w, this.x, this.z); }
  get nwxw(): V4f { return new V4f(-1, this.w, this.x, this.w); }
  get nwxn(): V4f { return new V4f(-1, this.w, this.x, -1); }
  get nwxo(): V4f { return new V4f(-1, this.w, this.x, 0); }
  get nwxp(): V4f { return new V4f(-1, this.w, this.x, 1); }
  get nwyx(): V4f { return new V4f(-1, this.w, this.y, this.x); }
  get nwyy(): V4f { return new V4f(-1, this.w, this.y, this.y); }
  get nwyz(): V4f { return new V4f(-1, this.w, this.y, this.z); }
  get nwyw(): V4f { return new V4f(-1, this.w, this.y, this.w); }
  get nwyn(): V4f { return new V4f(-1, this.w, this.y, -1); }
  get nwyo(): V4f { return new V4f(-1, this.w, this.y, 0); }
  get nwyp(): V4f { return new V4f(-1, this.w, this.y, 1); }
  get nwzx(): V4f { return new V4f(-1, this.w, this.z, this.x); }
  get nwzy(): V4f { return new V4f(-1, this.w, this.z, this.y); }
  get nwzz(): V4f { return new V4f(-1, this.w, this.z, this.z); }
  get nwzw(): V4f { return new V4f(-1, this.w, this.z, this.w); }
  get nwzn(): V4f { return new V4f(-1, this.w, this.z, -1); }
  get nwzo(): V4f { return new V4f(-1, this.w, this.z, 0); }
  get nwzp(): V4f { return new V4f(-1, this.w, this.z, 1); }
  get nwwx(): V4f { return new V4f(-1, this.w, this.w, this.x); }
  get nwwy(): V4f { return new V4f(-1, this.w, this.w, this.y); }
  get nwwz(): V4f { return new V4f(-1, this.w, this.w, this.z); }
  get nwww(): V4f { return new V4f(-1, this.w, this.w, this.w); }
  get nwwn(): V4f { return new V4f(-1, this.w, this.w, -1); }
  get nwwo(): V4f { return new V4f(-1, this.w, this.w, 0); }
  get nwwp(): V4f { return new V4f(-1, this.w, this.w, 1); }
  get nwnx(): V4f { return new V4f(-1, this.w, -1, this.x); }
  get nwny(): V4f { return new V4f(-1, this.w, -1, this.y); }
  get nwnz(): V4f { return new V4f(-1, this.w, -1, this.z); }
  get nwnw(): V4f { return new V4f(-1, this.w, -1, this.w); }
  get nwnn(): V4f { return new V4f(-1, this.w, -1, -1); }
  get nwno(): V4f { return new V4f(-1, this.w, -1, 0); }
  get nwnp(): V4f { return new V4f(-1, this.w, -1, 1); }
  get nwox(): V4f { return new V4f(-1, this.w, 0, this.x); }
  get nwoy(): V4f { return new V4f(-1, this.w, 0, this.y); }
  get nwoz(): V4f { return new V4f(-1, this.w, 0, this.z); }
  get nwow(): V4f { return new V4f(-1, this.w, 0, this.w); }
  get nwon(): V4f { return new V4f(-1, this.w, 0, -1); }
  get nwoo(): V4f { return new V4f(-1, this.w, 0, 0); }
  get nwop(): V4f { return new V4f(-1, this.w, 0, 1); }
  get nwpx(): V4f { return new V4f(-1, this.w, 1, this.x); }
  get nwpy(): V4f { return new V4f(-1, this.w, 1, this.y); }
  get nwpz(): V4f { return new V4f(-1, this.w, 1, this.z); }
  get nwpw(): V4f { return new V4f(-1, this.w, 1, this.w); }
  get nwpn(): V4f { return new V4f(-1, this.w, 1, -1); }
  get nwpo(): V4f { return new V4f(-1, this.w, 1, 0); }
  get nwpp(): V4f { return new V4f(-1, this.w, 1, 1); }
  get nnxx(): V4f { return new V4f(-1, -1, this.x, this.x); }
  get nnxy(): V4f { return new V4f(-1, -1, this.x, this.y); }
  get nnxz(): V4f { return new V4f(-1, -1, this.x, this.z); }
  get nnxw(): V4f { return new V4f(-1, -1, this.x, this.w); }
  get nnxn(): V4f { return new V4f(-1, -1, this.x, -1); }
  get nnxo(): V4f { return new V4f(-1, -1, this.x, 0); }
  get nnxp(): V4f { return new V4f(-1, -1, this.x, 1); }
  get nnyx(): V4f { return new V4f(-1, -1, this.y, this.x); }
  get nnyy(): V4f { return new V4f(-1, -1, this.y, this.y); }
  get nnyz(): V4f { return new V4f(-1, -1, this.y, this.z); }
  get nnyw(): V4f { return new V4f(-1, -1, this.y, this.w); }
  get nnyn(): V4f { return new V4f(-1, -1, this.y, -1); }
  get nnyo(): V4f { return new V4f(-1, -1, this.y, 0); }
  get nnyp(): V4f { return new V4f(-1, -1, this.y, 1); }
  get nnzx(): V4f { return new V4f(-1, -1, this.z, this.x); }
  get nnzy(): V4f { return new V4f(-1, -1, this.z, this.y); }
  get nnzz(): V4f { return new V4f(-1, -1, this.z, this.z); }
  get nnzw(): V4f { return new V4f(-1, -1, this.z, this.w); }
  get nnzn(): V4f { return new V4f(-1, -1, this.z, -1); }
  get nnzo(): V4f { return new V4f(-1, -1, this.z, 0); }
  get nnzp(): V4f { return new V4f(-1, -1, this.z, 1); }
  get nnwx(): V4f { return new V4f(-1, -1, this.w, this.x); }
  get nnwy(): V4f { return new V4f(-1, -1, this.w, this.y); }
  get nnwz(): V4f { return new V4f(-1, -1, this.w, this.z); }
  get nnww(): V4f { return new V4f(-1, -1, this.w, this.w); }
  get nnwn(): V4f { return new V4f(-1, -1, this.w, -1); }
  get nnwo(): V4f { return new V4f(-1, -1, this.w, 0); }
  get nnwp(): V4f { return new V4f(-1, -1, this.w, 1); }
  get nnnx(): V4f { return new V4f(-1, -1, -1, this.x); }
  get nnny(): V4f { return new V4f(-1, -1, -1, this.y); }
  get nnnz(): V4f { return new V4f(-1, -1, -1, this.z); }
  get nnnw(): V4f { return new V4f(-1, -1, -1, this.w); }
  get nnox(): V4f { return new V4f(-1, -1, 0, this.x); }
  get nnoy(): V4f { return new V4f(-1, -1, 0, this.y); }
  get nnoz(): V4f { return new V4f(-1, -1, 0, this.z); }
  get nnow(): V4f { return new V4f(-1, -1, 0, this.w); }
  get nnpx(): V4f { return new V4f(-1, -1, 1, this.x); }
  get nnpy(): V4f { return new V4f(-1, -1, 1, this.y); }
  get nnpz(): V4f { return new V4f(-1, -1, 1, this.z); }
  get nnpw(): V4f { return new V4f(-1, -1, 1, this.w); }
  get noxx(): V4f { return new V4f(-1, 0, this.x, this.x); }
  get noxy(): V4f { return new V4f(-1, 0, this.x, this.y); }
  get noxz(): V4f { return new V4f(-1, 0, this.x, this.z); }
  get noxw(): V4f { return new V4f(-1, 0, this.x, this.w); }
  get noxn(): V4f { return new V4f(-1, 0, this.x, -1); }
  get noxo(): V4f { return new V4f(-1, 0, this.x, 0); }
  get noxp(): V4f { return new V4f(-1, 0, this.x, 1); }
  get noyx(): V4f { return new V4f(-1, 0, this.y, this.x); }
  get noyy(): V4f { return new V4f(-1, 0, this.y, this.y); }
  get noyz(): V4f { return new V4f(-1, 0, this.y, this.z); }
  get noyw(): V4f { return new V4f(-1, 0, this.y, this.w); }
  get noyn(): V4f { return new V4f(-1, 0, this.y, -1); }
  get noyo(): V4f { return new V4f(-1, 0, this.y, 0); }
  get noyp(): V4f { return new V4f(-1, 0, this.y, 1); }
  get nozx(): V4f { return new V4f(-1, 0, this.z, this.x); }
  get nozy(): V4f { return new V4f(-1, 0, this.z, this.y); }
  get nozz(): V4f { return new V4f(-1, 0, this.z, this.z); }
  get nozw(): V4f { return new V4f(-1, 0, this.z, this.w); }
  get nozn(): V4f { return new V4f(-1, 0, this.z, -1); }
  get nozo(): V4f { return new V4f(-1, 0, this.z, 0); }
  get nozp(): V4f { return new V4f(-1, 0, this.z, 1); }
  get nowx(): V4f { return new V4f(-1, 0, this.w, this.x); }
  get nowy(): V4f { return new V4f(-1, 0, this.w, this.y); }
  get nowz(): V4f { return new V4f(-1, 0, this.w, this.z); }
  get noww(): V4f { return new V4f(-1, 0, this.w, this.w); }
  get nown(): V4f { return new V4f(-1, 0, this.w, -1); }
  get nowo(): V4f { return new V4f(-1, 0, this.w, 0); }
  get nowp(): V4f { return new V4f(-1, 0, this.w, 1); }
  get nonx(): V4f { return new V4f(-1, 0, -1, this.x); }
  get nony(): V4f { return new V4f(-1, 0, -1, this.y); }
  get nonz(): V4f { return new V4f(-1, 0, -1, this.z); }
  get nonw(): V4f { return new V4f(-1, 0, -1, this.w); }
  get noox(): V4f { return new V4f(-1, 0, 0, this.x); }
  get nooy(): V4f { return new V4f(-1, 0, 0, this.y); }
  get nooz(): V4f { return new V4f(-1, 0, 0, this.z); }
  get noow(): V4f { return new V4f(-1, 0, 0, this.w); }
  get nopx(): V4f { return new V4f(-1, 0, 1, this.x); }
  get nopy(): V4f { return new V4f(-1, 0, 1, this.y); }
  get nopz(): V4f { return new V4f(-1, 0, 1, this.z); }
  get nopw(): V4f { return new V4f(-1, 0, 1, this.w); }
  get npxx(): V4f { return new V4f(-1, 1, this.x, this.x); }
  get npxy(): V4f { return new V4f(-1, 1, this.x, this.y); }
  get npxz(): V4f { return new V4f(-1, 1, this.x, this.z); }
  get npxw(): V4f { return new V4f(-1, 1, this.x, this.w); }
  get npxn(): V4f { return new V4f(-1, 1, this.x, -1); }
  get npxo(): V4f { return new V4f(-1, 1, this.x, 0); }
  get npxp(): V4f { return new V4f(-1, 1, this.x, 1); }
  get npyx(): V4f { return new V4f(-1, 1, this.y, this.x); }
  get npyy(): V4f { return new V4f(-1, 1, this.y, this.y); }
  get npyz(): V4f { return new V4f(-1, 1, this.y, this.z); }
  get npyw(): V4f { return new V4f(-1, 1, this.y, this.w); }
  get npyn(): V4f { return new V4f(-1, 1, this.y, -1); }
  get npyo(): V4f { return new V4f(-1, 1, this.y, 0); }
  get npyp(): V4f { return new V4f(-1, 1, this.y, 1); }
  get npzx(): V4f { return new V4f(-1, 1, this.z, this.x); }
  get npzy(): V4f { return new V4f(-1, 1, this.z, this.y); }
  get npzz(): V4f { return new V4f(-1, 1, this.z, this.z); }
  get npzw(): V4f { return new V4f(-1, 1, this.z, this.w); }
  get npzn(): V4f { return new V4f(-1, 1, this.z, -1); }
  get npzo(): V4f { return new V4f(-1, 1, this.z, 0); }
  get npzp(): V4f { return new V4f(-1, 1, this.z, 1); }
  get npwx(): V4f { return new V4f(-1, 1, this.w, this.x); }
  get npwy(): V4f { return new V4f(-1, 1, this.w, this.y); }
  get npwz(): V4f { return new V4f(-1, 1, this.w, this.z); }
  get npww(): V4f { return new V4f(-1, 1, this.w, this.w); }
  get npwn(): V4f { return new V4f(-1, 1, this.w, -1); }
  get npwo(): V4f { return new V4f(-1, 1, this.w, 0); }
  get npwp(): V4f { return new V4f(-1, 1, this.w, 1); }
  get npnx(): V4f { return new V4f(-1, 1, -1, this.x); }
  get npny(): V4f { return new V4f(-1, 1, -1, this.y); }
  get npnz(): V4f { return new V4f(-1, 1, -1, this.z); }
  get npnw(): V4f { return new V4f(-1, 1, -1, this.w); }
  get npox(): V4f { return new V4f(-1, 1, 0, this.x); }
  get npoy(): V4f { return new V4f(-1, 1, 0, this.y); }
  get npoz(): V4f { return new V4f(-1, 1, 0, this.z); }
  get npow(): V4f { return new V4f(-1, 1, 0, this.w); }
  get nppx(): V4f { return new V4f(-1, 1, 1, this.x); }
  get nppy(): V4f { return new V4f(-1, 1, 1, this.y); }
  get nppz(): V4f { return new V4f(-1, 1, 1, this.z); }
  get nppw(): V4f { return new V4f(-1, 1, 1, this.w); }
  get oxxn(): V4f { return new V4f(0, this.x, this.x, -1); }
  get oxyn(): V4f { return new V4f(0, this.x, this.y, -1); }
  get oxzn(): V4f { return new V4f(0, this.x, this.z, -1); }
  get oxwn(): V4f { return new V4f(0, this.x, this.w, -1); }
  get oxnx(): V4f { return new V4f(0, this.x, -1, this.x); }
  get oxny(): V4f { return new V4f(0, this.x, -1, this.y); }
  get oxnz(): V4f { return new V4f(0, this.x, -1, this.z); }
  get oxnw(): V4f { return new V4f(0, this.x, -1, this.w); }
  get oxnn(): V4f { return new V4f(0, this.x, -1, -1); }
  get oxno(): V4f { return new V4f(0, this.x, -1, 0); }
  get oxnp(): V4f { return new V4f(0, this.x, -1, 1); }
  get oxon(): V4f { return new V4f(0, this.x, 0, -1); }
  get oxpn(): V4f { return new V4f(0, this.x, 1, -1); }
  get oyxn(): V4f { return new V4f(0, this.y, this.x, -1); }
  get oyyn(): V4f { return new V4f(0, this.y, this.y, -1); }
  get oyzn(): V4f { return new V4f(0, this.y, this.z, -1); }
  get oywn(): V4f { return new V4f(0, this.y, this.w, -1); }
  get oynx(): V4f { return new V4f(0, this.y, -1, this.x); }
  get oyny(): V4f { return new V4f(0, this.y, -1, this.y); }
  get oynz(): V4f { return new V4f(0, this.y, -1, this.z); }
  get oynw(): V4f { return new V4f(0, this.y, -1, this.w); }
  get oynn(): V4f { return new V4f(0, this.y, -1, -1); }
  get oyno(): V4f { return new V4f(0, this.y, -1, 0); }
  get oynp(): V4f { return new V4f(0, this.y, -1, 1); }
  get oyon(): V4f { return new V4f(0, this.y, 0, -1); }
  get oypn(): V4f { return new V4f(0, this.y, 1, -1); }
  get ozxn(): V4f { return new V4f(0, this.z, this.x, -1); }
  get ozyn(): V4f { return new V4f(0, this.z, this.y, -1); }
  get ozzn(): V4f { return new V4f(0, this.z, this.z, -1); }
  get ozwn(): V4f { return new V4f(0, this.z, this.w, -1); }
  get oznx(): V4f { return new V4f(0, this.z, -1, this.x); }
  get ozny(): V4f { return new V4f(0, this.z, -1, this.y); }
  get oznz(): V4f { return new V4f(0, this.z, -1, this.z); }
  get oznw(): V4f { return new V4f(0, this.z, -1, this.w); }
  get oznn(): V4f { return new V4f(0, this.z, -1, -1); }
  get ozno(): V4f { return new V4f(0, this.z, -1, 0); }
  get oznp(): V4f { return new V4f(0, this.z, -1, 1); }
  get ozon(): V4f { return new V4f(0, this.z, 0, -1); }
  get ozpn(): V4f { return new V4f(0, this.z, 1, -1); }
  get owxn(): V4f { return new V4f(0, this.w, this.x, -1); }
  get owyn(): V4f { return new V4f(0, this.w, this.y, -1); }
  get owzn(): V4f { return new V4f(0, this.w, this.z, -1); }
  get owwn(): V4f { return new V4f(0, this.w, this.w, -1); }
  get ownx(): V4f { return new V4f(0, this.w, -1, this.x); }
  get owny(): V4f { return new V4f(0, this.w, -1, this.y); }
  get ownz(): V4f { return new V4f(0, this.w, -1, this.z); }
  get ownw(): V4f { return new V4f(0, this.w, -1, this.w); }
  get ownn(): V4f { return new V4f(0, this.w, -1, -1); }
  get owno(): V4f { return new V4f(0, this.w, -1, 0); }
  get ownp(): V4f { return new V4f(0, this.w, -1, 1); }
  get owon(): V4f { return new V4f(0, this.w, 0, -1); }
  get owpn(): V4f { return new V4f(0, this.w, 1, -1); }
  get onxx(): V4f { return new V4f(0, -1, this.x, this.x); }
  get onxy(): V4f { return new V4f(0, -1, this.x, this.y); }
  get onxz(): V4f { return new V4f(0, -1, this.x, this.z); }
  get onxw(): V4f { return new V4f(0, -1, this.x, this.w); }
  get onxn(): V4f { return new V4f(0, -1, this.x, -1); }
  get onxo(): V4f { return new V4f(0, -1, this.x, 0); }
  get onxp(): V4f { return new V4f(0, -1, this.x, 1); }
  get onyx(): V4f { return new V4f(0, -1, this.y, this.x); }
  get onyy(): V4f { return new V4f(0, -1, this.y, this.y); }
  get onyz(): V4f { return new V4f(0, -1, this.y, this.z); }
  get onyw(): V4f { return new V4f(0, -1, this.y, this.w); }
  get onyn(): V4f { return new V4f(0, -1, this.y, -1); }
  get onyo(): V4f { return new V4f(0, -1, this.y, 0); }
  get onyp(): V4f { return new V4f(0, -1, this.y, 1); }
  get onzx(): V4f { return new V4f(0, -1, this.z, this.x); }
  get onzy(): V4f { return new V4f(0, -1, this.z, this.y); }
  get onzz(): V4f { return new V4f(0, -1, this.z, this.z); }
  get onzw(): V4f { return new V4f(0, -1, this.z, this.w); }
  get onzn(): V4f { return new V4f(0, -1, this.z, -1); }
  get onzo(): V4f { return new V4f(0, -1, this.z, 0); }
  get onzp(): V4f { return new V4f(0, -1, this.z, 1); }
  get onwx(): V4f { return new V4f(0, -1, this.w, this.x); }
  get onwy(): V4f { return new V4f(0, -1, this.w, this.y); }
  get onwz(): V4f { return new V4f(0, -1, this.w, this.z); }
  get onww(): V4f { return new V4f(0, -1, this.w, this.w); }
  get onwn(): V4f { return new V4f(0, -1, this.w, -1); }
  get onwo(): V4f { return new V4f(0, -1, this.w, 0); }
  get onwp(): V4f { return new V4f(0, -1, this.w, 1); }
  get onnx(): V4f { return new V4f(0, -1, -1, this.x); }
  get onny(): V4f { return new V4f(0, -1, -1, this.y); }
  get onnz(): V4f { return new V4f(0, -1, -1, this.z); }
  get onnw(): V4f { return new V4f(0, -1, -1, this.w); }
  get onox(): V4f { return new V4f(0, -1, 0, this.x); }
  get onoy(): V4f { return new V4f(0, -1, 0, this.y); }
  get onoz(): V4f { return new V4f(0, -1, 0, this.z); }
  get onow(): V4f { return new V4f(0, -1, 0, this.w); }
  get onpx(): V4f { return new V4f(0, -1, 1, this.x); }
  get onpy(): V4f { return new V4f(0, -1, 1, this.y); }
  get onpz(): V4f { return new V4f(0, -1, 1, this.z); }
  get onpw(): V4f { return new V4f(0, -1, 1, this.w); }
  get ooxn(): V4f { return new V4f(0, 0, this.x, -1); }
  get ooyn(): V4f { return new V4f(0, 0, this.y, -1); }
  get oozn(): V4f { return new V4f(0, 0, this.z, -1); }
  get oown(): V4f { return new V4f(0, 0, this.w, -1); }
  get oonx(): V4f { return new V4f(0, 0, -1, this.x); }
  get oony(): V4f { return new V4f(0, 0, -1, this.y); }
  get oonz(): V4f { return new V4f(0, 0, -1, this.z); }
  get oonw(): V4f { return new V4f(0, 0, -1, this.w); }
  get opxn(): V4f { return new V4f(0, 1, this.x, -1); }
  get opyn(): V4f { return new V4f(0, 1, this.y, -1); }
  get opzn(): V4f { return new V4f(0, 1, this.z, -1); }
  get opwn(): V4f { return new V4f(0, 1, this.w, -1); }
  get opnx(): V4f { return new V4f(0, 1, -1, this.x); }
  get opny(): V4f { return new V4f(0, 1, -1, this.y); }
  get opnz(): V4f { return new V4f(0, 1, -1, this.z); }
  get opnw(): V4f { return new V4f(0, 1, -1, this.w); }
  get pxxn(): V4f { return new V4f(1, this.x, this.x, -1); }
  get pxyn(): V4f { return new V4f(1, this.x, this.y, -1); }
  get pxzn(): V4f { return new V4f(1, this.x, this.z, -1); }
  get pxwn(): V4f { return new V4f(1, this.x, this.w, -1); }
  get pxnx(): V4f { return new V4f(1, this.x, -1, this.x); }
  get pxny(): V4f { return new V4f(1, this.x, -1, this.y); }
  get pxnz(): V4f { return new V4f(1, this.x, -1, this.z); }
  get pxnw(): V4f { return new V4f(1, this.x, -1, this.w); }
  get pxnn(): V4f { return new V4f(1, this.x, -1, -1); }
  get pxno(): V4f { return new V4f(1, this.x, -1, 0); }
  get pxnp(): V4f { return new V4f(1, this.x, -1, 1); }
  get pxon(): V4f { return new V4f(1, this.x, 0, -1); }
  get pxpn(): V4f { return new V4f(1, this.x, 1, -1); }
  get pyxn(): V4f { return new V4f(1, this.y, this.x, -1); }
  get pyyn(): V4f { return new V4f(1, this.y, this.y, -1); }
  get pyzn(): V4f { return new V4f(1, this.y, this.z, -1); }
  get pywn(): V4f { return new V4f(1, this.y, this.w, -1); }
  get pynx(): V4f { return new V4f(1, this.y, -1, this.x); }
  get pyny(): V4f { return new V4f(1, this.y, -1, this.y); }
  get pynz(): V4f { return new V4f(1, this.y, -1, this.z); }
  get pynw(): V4f { return new V4f(1, this.y, -1, this.w); }
  get pynn(): V4f { return new V4f(1, this.y, -1, -1); }
  get pyno(): V4f { return new V4f(1, this.y, -1, 0); }
  get pynp(): V4f { return new V4f(1, this.y, -1, 1); }
  get pyon(): V4f { return new V4f(1, this.y, 0, -1); }
  get pypn(): V4f { return new V4f(1, this.y, 1, -1); }
  get pzxn(): V4f { return new V4f(1, this.z, this.x, -1); }
  get pzyn(): V4f { return new V4f(1, this.z, this.y, -1); }
  get pzzn(): V4f { return new V4f(1, this.z, this.z, -1); }
  get pzwn(): V4f { return new V4f(1, this.z, this.w, -1); }
  get pznx(): V4f { return new V4f(1, this.z, -1, this.x); }
  get pzny(): V4f { return new V4f(1, this.z, -1, this.y); }
  get pznz(): V4f { return new V4f(1, this.z, -1, this.z); }
  get pznw(): V4f { return new V4f(1, this.z, -1, this.w); }
  get pznn(): V4f { return new V4f(1, this.z, -1, -1); }
  get pzno(): V4f { return new V4f(1, this.z, -1, 0); }
  get pznp(): V4f { return new V4f(1, this.z, -1, 1); }
  get pzon(): V4f { return new V4f(1, this.z, 0, -1); }
  get pzpn(): V4f { return new V4f(1, this.z, 1, -1); }
  get pwxn(): V4f { return new V4f(1, this.w, this.x, -1); }
  get pwyn(): V4f { return new V4f(1, this.w, this.y, -1); }
  get pwzn(): V4f { return new V4f(1, this.w, this.z, -1); }
  get pwwn(): V4f { return new V4f(1, this.w, this.w, -1); }
  get pwnx(): V4f { return new V4f(1, this.w, -1, this.x); }
  get pwny(): V4f { return new V4f(1, this.w, -1, this.y); }
  get pwnz(): V4f { return new V4f(1, this.w, -1, this.z); }
  get pwnw(): V4f { return new V4f(1, this.w, -1, this.w); }
  get pwnn(): V4f { return new V4f(1, this.w, -1, -1); }
  get pwno(): V4f { return new V4f(1, this.w, -1, 0); }
  get pwnp(): V4f { return new V4f(1, this.w, -1, 1); }
  get pwon(): V4f { return new V4f(1, this.w, 0, -1); }
  get pwpn(): V4f { return new V4f(1, this.w, 1, -1); }
  get pnxx(): V4f { return new V4f(1, -1, this.x, this.x); }
  get pnxy(): V4f { return new V4f(1, -1, this.x, this.y); }
  get pnxz(): V4f { return new V4f(1, -1, this.x, this.z); }
  get pnxw(): V4f { return new V4f(1, -1, this.x, this.w); }
  get pnxn(): V4f { return new V4f(1, -1, this.x, -1); }
  get pnxo(): V4f { return new V4f(1, -1, this.x, 0); }
  get pnxp(): V4f { return new V4f(1, -1, this.x, 1); }
  get pnyx(): V4f { return new V4f(1, -1, this.y, this.x); }
  get pnyy(): V4f { return new V4f(1, -1, this.y, this.y); }
  get pnyz(): V4f { return new V4f(1, -1, this.y, this.z); }
  get pnyw(): V4f { return new V4f(1, -1, this.y, this.w); }
  get pnyn(): V4f { return new V4f(1, -1, this.y, -1); }
  get pnyo(): V4f { return new V4f(1, -1, this.y, 0); }
  get pnyp(): V4f { return new V4f(1, -1, this.y, 1); }
  get pnzx(): V4f { return new V4f(1, -1, this.z, this.x); }
  get pnzy(): V4f { return new V4f(1, -1, this.z, this.y); }
  get pnzz(): V4f { return new V4f(1, -1, this.z, this.z); }
  get pnzw(): V4f { return new V4f(1, -1, this.z, this.w); }
  get pnzn(): V4f { return new V4f(1, -1, this.z, -1); }
  get pnzo(): V4f { return new V4f(1, -1, this.z, 0); }
  get pnzp(): V4f { return new V4f(1, -1, this.z, 1); }
  get pnwx(): V4f { return new V4f(1, -1, this.w, this.x); }
  get pnwy(): V4f { return new V4f(1, -1, this.w, this.y); }
  get pnwz(): V4f { return new V4f(1, -1, this.w, this.z); }
  get pnww(): V4f { return new V4f(1, -1, this.w, this.w); }
  get pnwn(): V4f { return new V4f(1, -1, this.w, -1); }
  get pnwo(): V4f { return new V4f(1, -1, this.w, 0); }
  get pnwp(): V4f { return new V4f(1, -1, this.w, 1); }
  get pnnx(): V4f { return new V4f(1, -1, -1, this.x); }
  get pnny(): V4f { return new V4f(1, -1, -1, this.y); }
  get pnnz(): V4f { return new V4f(1, -1, -1, this.z); }
  get pnnw(): V4f { return new V4f(1, -1, -1, this.w); }
  get pnox(): V4f { return new V4f(1, -1, 0, this.x); }
  get pnoy(): V4f { return new V4f(1, -1, 0, this.y); }
  get pnoz(): V4f { return new V4f(1, -1, 0, this.z); }
  get pnow(): V4f { return new V4f(1, -1, 0, this.w); }
  get pnpx(): V4f { return new V4f(1, -1, 1, this.x); }
  get pnpy(): V4f { return new V4f(1, -1, 1, this.y); }
  get pnpz(): V4f { return new V4f(1, -1, 1, this.z); }
  get pnpw(): V4f { return new V4f(1, -1, 1, this.w); }
  get poxn(): V4f { return new V4f(1, 0, this.x, -1); }
  get poyn(): V4f { return new V4f(1, 0, this.y, -1); }
  get pozn(): V4f { return new V4f(1, 0, this.z, -1); }
  get POWN(): V4f { return new V4f(1, 0, this.w, -1); }
  get ponx(): V4f { return new V4f(1, 0, -1, this.x); }
  get pony(): V4f { return new V4f(1, 0, -1, this.y); }
  get ponz(): V4f { return new V4f(1, 0, -1, this.z); }
  get ponw(): V4f { return new V4f(1, 0, -1, this.w); }
  get ppxn(): V4f { return new V4f(1, 1, this.x, -1); }
  get ppyn(): V4f { return new V4f(1, 1, this.y, -1); }
  get ppzn(): V4f { return new V4f(1, 1, this.z, -1); }
  get ppwn(): V4f { return new V4f(1, 1, this.w, -1); }
  get ppnx(): V4f { return new V4f(1, 1, -1, this.x); }
  get ppny(): V4f { return new V4f(1, 1, -1, this.y); }
  get ppnz(): V4f { return new V4f(1, 1, -1, this.z); }
  get ppnw(): V4f { return new V4f(1, 1, -1, this.w); }
  static get oooo(): V4f { return new V4f(0, 0, 0, 0); }
  static get oooi(): V4f { return new V4f(0, 0, 0, 1); }
  static get ooio(): V4f { return new V4f(0, 0, 1, 0); }
  static get ooii(): V4f { return new V4f(0, 0, 1, 1); }
  static get oioo(): V4f { return new V4f(0, 1, 0, 0); }
  static get oioi(): V4f { return new V4f(0, 1, 0, 1); }
  static get oiio(): V4f { return new V4f(0, 1, 1, 0); }
  static get oiii(): V4f { return new V4f(0, 1, 1, 1); }
  static get iooo(): V4f { return new V4f(1, 0, 0, 0); }
  static get iooi(): V4f { return new V4f(1, 0, 0, 1); }
  static get ioio(): V4f { return new V4f(1, 0, 1, 0); }
  static get ioii(): V4f { return new V4f(1, 0, 1, 1); }
  static get iioo(): V4f { return new V4f(1, 1, 0, 0); }
  static get iioi(): V4f { return new V4f(1, 1, 0, 1); }
  static get iiio(): V4f { return new V4f(1, 1, 1, 0); }
  static get iiii(): V4f { return new V4f(1, 1, 1, 1); }
  static get nnnn(): V4f { return new V4f(-1, -1, -1, -1); }
  static get nnno(): V4f { return new V4f(-1, -1, -1, 0); }
  static get nnnp(): V4f { return new V4f(-1, -1, -1, 1); }
  static get nnon(): V4f { return new V4f(-1, -1, 0, -1); }
  static get nnoo(): V4f { return new V4f(-1, -1, 0, 0); }
  static get nnop(): V4f { return new V4f(-1, -1, 0, 1); }
  static get nnpn(): V4f { return new V4f(-1, -1, 1, -1); }
  static get nnpo(): V4f { return new V4f(-1, -1, 1, 0); }
  static get nnpp(): V4f { return new V4f(-1, -1, 1, 1); }
  static get nonn(): V4f { return new V4f(-1, 0, -1, -1); }
  static get nono(): V4f { return new V4f(-1, 0, -1, 0); }
  static get nonp(): V4f { return new V4f(-1, 0, -1, 1); }
  static get noon(): V4f { return new V4f(-1, 0, 0, -1); }
  static get nooo(): V4f { return new V4f(-1, 0, 0, 0); }
  static get noop(): V4f { return new V4f(-1, 0, 0, 1); }
  static get nopn(): V4f { return new V4f(-1, 0, 1, -1); }
  static get nopo(): V4f { return new V4f(-1, 0, 1, 0); }
  static get nopp(): V4f { return new V4f(-1, 0, 1, 1); }
  static get npnn(): V4f { return new V4f(-1, 1, -1, -1); }
  static get npno(): V4f { return new V4f(-1, 1, -1, 0); }
  static get npnp(): V4f { return new V4f(-1, 1, -1, 1); }
  static get npon(): V4f { return new V4f(-1, 1, 0, -1); }
  static get npoo(): V4f { return new V4f(-1, 1, 0, 0); }
  static get npop(): V4f { return new V4f(-1, 1, 0, 1); }
  static get nppn(): V4f { return new V4f(-1, 1, 1, -1); }
  static get nppo(): V4f { return new V4f(-1, 1, 1, 0); }
  static get nppp(): V4f { return new V4f(-1, 1, 1, 1); }
  static get onnn(): V4f { return new V4f(0, -1, -1, -1); }
  static get onno(): V4f { return new V4f(0, -1, -1, 0); }
  static get onnp(): V4f { return new V4f(0, -1, -1, 1); }
  static get onon(): V4f { return new V4f(0, -1, 0, -1); }
  static get onoo(): V4f { return new V4f(0, -1, 0, 0); }
  static get onop(): V4f { return new V4f(0, -1, 0, 1); }
  static get onpn(): V4f { return new V4f(0, -1, 1, -1); }
  static get onpo(): V4f { return new V4f(0, -1, 1, 0); }
  static get onpp(): V4f { return new V4f(0, -1, 1, 1); }
  static get oonn(): V4f { return new V4f(0, 0, -1, -1); }
  static get oono(): V4f { return new V4f(0, 0, -1, 0); }
  static get oonp(): V4f { return new V4f(0, 0, -1, 1); }
  static get ooon(): V4f { return new V4f(0, 0, 0, -1); }
  static get oopn(): V4f { return new V4f(0, 0, 1, -1); }
  static get opnn(): V4f { return new V4f(0, 1, -1, -1); }
  static get opno(): V4f { return new V4f(0, 1, -1, 0); }
  static get opnp(): V4f { return new V4f(0, 1, -1, 1); }
  static get opon(): V4f { return new V4f(0, 1, 0, -1); }
  static get oppn(): V4f { return new V4f(0, 1, 1, -1); }
  static get pnnn(): V4f { return new V4f(1, -1, -1, -1); }
  static get pnno(): V4f { return new V4f(1, -1, -1, 0); }
  static get pnnp(): V4f { return new V4f(1, -1, -1, 1); }
  static get pnon(): V4f { return new V4f(1, -1, 0, -1); }
  static get pnoo(): V4f { return new V4f(1, -1, 0, 0); }
  static get pnop(): V4f { return new V4f(1, -1, 0, 1); }
  static get pnpn(): V4f { return new V4f(1, -1, 1, -1); }
  static get pnpo(): V4f { return new V4f(1, -1, 1, 0); }
  static get pnpp(): V4f { return new V4f(1, -1, 1, 1); }
  static get ponn(): V4f { return new V4f(1, 0, -1, -1); }
  static get pono(): V4f { return new V4f(1, 0, -1, 0); }
  static get ponp(): V4f { return new V4f(1, 0, -1, 1); }
  static get poon(): V4f { return new V4f(1, 0, 0, -1); }
  static get popn(): V4f { return new V4f(1, 0, 1, -1); }
  static get ppnn(): V4f { return new V4f(1, 1, -1, -1); }
  static get ppno(): V4f { return new V4f(1, 1, -1, 0); }
  static get ppnp(): V4f { return new V4f(1, 1, -1, 1); }
  static get ppon(): V4f { return new V4f(1, 1, 0, -1); }
  static get pppn(): V4f { return new V4f(1, 1, 1, -1); }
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
  get normalized(): V4f { return ((l) => { if (l === 0) return new V4f(0, 0, 0, 0); const s = Math.fround(1 / l); return new V4f(Math.fround(this.x * s), Math.fround(this.y * s), Math.fround(this.z * s), Math.fround(this.w * s)); })(Math.fround(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w))); }
  get cubeMapped(): V4f { return ((s) => new V4f(Math.fround(this.x * s), Math.fround(this.y * s), Math.fround(this.z * s), Math.fround(this.w * s)))(1 / Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w))); }
  reciprocal(): V4f { return new V4f(Math.fround((1 / this.x)), Math.fround((1 / this.y)), Math.fround((1 / this.z)), Math.fround((1 / this.w))); }
  get size4f(): V4f { return this; }
  get dim(): number { return 4; }
  static get dimension(): number { return 4; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3l(): V3l { return new V3l(this.x, this.y, this.z); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), Math.trunc(this.w)); }
  toV4l(): V4l { return new V4l(this.x, this.y, this.z, this.w); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, this.w); }
  toFloorV4i(): V4i { return new V4i(Math.floor(this.x), Math.floor(this.y), Math.floor(this.z), Math.floor(this.w)); }
  toCeilingV4i(): V4i { return new V4i(Math.ceil(this.x), Math.ceil(this.y), Math.ceil(this.z), Math.ceil(this.w)); }
  toV3iInhomo(): V3i { return new V3i(Math.trunc(this.x / this.w), Math.trunc(this.y / this.w), Math.trunc(this.z / this.w)); }
  toV3lInhomo(): V3l { return new V3l(Math.fround(this.x / this.w), Math.fround(this.y / this.w), Math.fround(this.z / this.w)); }
  toV3fInhomo(): V3f { return new V3f(Math.fround(Math.fround(this.x / this.w)), Math.fround(Math.fround(this.y / this.w)), Math.fround(Math.fround(this.z / this.w))); }
  toV3dInhomo(): V3d { return new V3d(Math.fround(this.x / this.w), Math.fround(this.y / this.w), Math.fround(this.z / this.w)); }
  static fromV4i(v: V4i): V4f { return new V4f(v); }
  static fromV4ui(v: V4ui): V4f { return new V4f(v); }
  static fromV4l(v: V4l): V4f { return new V4f(v); }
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
  getValueAt(index: number): number { return this._data[index]!; }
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
  pown(...a: unknown[]): V4f { return new V4f(Math.fround((F.pownSingle as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.pownSingle as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.pownSingle as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))), Math.fround((F.pownSingle as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))))); }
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
  floatToBits(): V4i { return new V4i(F.floatToBits(this.x), F.floatToBits(this.y), F.floatToBits(this.z), F.floatToBits(this.w)); }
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
  distanceToLine(p0: V4f, p1: V4f): number { return Math.fround(lineDistance(this._data, p0._data, p1._data, false)); }
  distanceToInfiniteLine(p0: V4f, p1: V4f): number { return Math.fround(lineDistance(this._data, p0._data, p1._data, true)); }
  outer(o: V4f): GenM44f { return GenM44f.fromArray([this.x * o.x, this.x * o.y, this.x * o.z, this.x * o.w, this.y * o.x, this.y * o.y, this.y * o.z, this.y * o.w, this.z * o.x, this.z * o.y, this.z * o.z, this.z * o.w, this.w * o.x, this.w * o.y, this.w * o.z, this.w * o.w]); }
  reflect(normal: V4f): V4f { return ((k) => new V4f(Math.fround(this.x - k * normal.x), Math.fround(this.y - k * normal.y), Math.fround(this.z - k * normal.z), Math.fround(this.w - k * normal.w)))(2 * (this.x * normal.x + this.y * normal.y + this.z * normal.z + this.w * normal.w)); }
  refract(normal: V4f, eta: number): V4f { return ((t) => { const k = 1 - eta * eta * (1 - t * t); if (k < 0) return new V4f(0, 0, 0, 0); const s = eta * t + Math.sqrt(k); return new V4f(Math.fround(eta * this.x - s * normal.x), Math.fround(eta * this.y - s * normal.y), Math.fround(eta * this.z - s * normal.z), Math.fround(eta * this.w - s * normal.w)); })(this.x * normal.x + this.y * normal.y + this.z * normal.z + this.w * normal.w); }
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
  angleBetweenFast(o: V4f): number { return Math.fround(Math.acos(Math.min(1, Math.max(-1, this.x * o.x + this.y * o.y + this.z * o.z + this.w * o.w)))); }
  angleBetween(o: V4f): number { return Math.fround(2 * Math.atan2(Math.hypot(this.x - o.x, this.y - o.y, this.z - o.z, this.w - o.w), Math.hypot(this.x + o.x, this.y + o.y, this.z + o.z, this.w + o.w))); }
  static { const p = V4f.prototype as any;
    p.clamp = function (this: V4f, a: unknown, b: unknown) { return new V4f(Math.fround((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x)), Math.fround((this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y)), Math.fround((this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z)), Math.fround((this.w < comp(a, 3) ? comp(a, 3) : this.w > comp(b, 3) ? comp(b, 3) : this.w))); };
    p.min = function (this: V4f, ...a: unknown[]) { const all = a.flat(); return new V4f(Math.fround(Math.min(this.x, ...all.map((v) => comp(v, 0)))), Math.fround(Math.min(this.y, ...all.map((v) => comp(v, 1)))), Math.fround(Math.min(this.z, ...all.map((v) => comp(v, 2)))), Math.fround(Math.min(this.w, ...all.map((v) => comp(v, 3))))); };
    p.max = function (this: V4f, ...a: unknown[]) { const all = a.flat(); return new V4f(Math.fround(Math.max(this.x, ...all.map((v) => comp(v, 0)))), Math.fround(Math.max(this.y, ...all.map((v) => comp(v, 1)))), Math.fround(Math.max(this.z, ...all.map((v) => comp(v, 2)))), Math.fround(Math.max(this.w, ...all.map((v) => comp(v, 3))))); };
    p.round = function (this: V4f, digits: number = 0) { return new V4f(Math.fround(F.roundHalfEven(this.x, digits)), Math.fround(F.roundHalfEven(this.y, digits)), Math.fround(F.roundHalfEven(this.z, digits)), Math.fround(F.roundHalfEven(this.w, digits))); };
    { const own = p.lerp; p.lerp = function (this: V4f, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array), at = (v: any, i: number) => Number(v._data[i]); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, at(a, 0), at(b, 0))) : F.lerpOf(this.x, at(a, 0), at(b, 0))), (whole ? F.roundHalfEven(F.lerpOf(this.y, at(a, 1), at(b, 1))) : F.lerpOf(this.y, at(a, 1), at(b, 1))), (whole ? F.roundHalfEven(F.lerpOf(this.z, at(a, 2), at(b, 2))) : F.lerpOf(this.z, at(a, 2), at(b, 2))), (whole ? F.roundHalfEven(F.lerpOf(this.w, at(a, 3), at(b, 3))) : F.lerpOf(this.w, at(a, 3), at(b, 3)))); }; }
    { const own = p.equals; p.equals = function (this: V4f, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o && this.z === o && this.w === o : own.call(this, o); }; }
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
