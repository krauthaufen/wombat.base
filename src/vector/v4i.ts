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
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V4d } from "./v4d.js";
import { V2l } from "./v2l.js";
import { V2f } from "./v2f.js";
import { V2d } from "./v2d.js";
import { V3l } from "./v3l.js";
import { V3f } from "./v3f.js";
import { V3d } from "./v3d.js";
import { V4l } from "./v4l.js";
import { V4f } from "./v4f.js";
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
  get xx(): V2i { return new V2i(this.x, this.x); }
  get xy(): V2i { return new V2i(this.x, this.y); }
  get xz(): V2i { return new V2i(this.x, this.z); }
  get xw(): V2i { return new V2i(this.x, this.w); }
  get xo(): V2i { return new V2i(this.x, 0); }
  get xi(): V2i { return new V2i(this.x, 1); }
  get yx(): V2i { return new V2i(this.y, this.x); }
  get yy(): V2i { return new V2i(this.y, this.y); }
  get yz(): V2i { return new V2i(this.y, this.z); }
  get yw(): V2i { return new V2i(this.y, this.w); }
  get yo(): V2i { return new V2i(this.y, 0); }
  get yi(): V2i { return new V2i(this.y, 1); }
  get zx(): V2i { return new V2i(this.z, this.x); }
  get zy(): V2i { return new V2i(this.z, this.y); }
  get zz(): V2i { return new V2i(this.z, this.z); }
  get zw(): V2i { return new V2i(this.z, this.w); }
  get zo(): V2i { return new V2i(this.z, 0); }
  get zi(): V2i { return new V2i(this.z, 1); }
  get wx(): V2i { return new V2i(this.w, this.x); }
  get wy(): V2i { return new V2i(this.w, this.y); }
  get wz(): V2i { return new V2i(this.w, this.z); }
  get ww(): V2i { return new V2i(this.w, this.w); }
  get wo(): V2i { return new V2i(this.w, 0); }
  get wi(): V2i { return new V2i(this.w, 1); }
  get ox(): V2i { return new V2i(0, this.x); }
  get oy(): V2i { return new V2i(0, this.y); }
  get oz(): V2i { return new V2i(0, this.z); }
  get ow(): V2i { return new V2i(0, this.w); }
  get ix(): V2i { return new V2i(1, this.x); }
  get iy(): V2i { return new V2i(1, this.y); }
  get iz(): V2i { return new V2i(1, this.z); }
  get iw(): V2i { return new V2i(1, this.w); }
  get xn(): V2i { return new V2i(this.x, -1); }
  get yn(): V2i { return new V2i(this.y, -1); }
  get zn(): V2i { return new V2i(this.z, -1); }
  get wn(): V2i { return new V2i(this.w, -1); }
  get nx(): V2i { return new V2i(-1, this.x); }
  get ny(): V2i { return new V2i(-1, this.y); }
  get nz(): V2i { return new V2i(-1, this.z); }
  get nw(): V2i { return new V2i(-1, this.w); }
  get xxx(): V3i { return new V3i(this.x, this.x, this.x); }
  get xxy(): V3i { return new V3i(this.x, this.x, this.y); }
  get xxz(): V3i { return new V3i(this.x, this.x, this.z); }
  get xxw(): V3i { return new V3i(this.x, this.x, this.w); }
  get xxo(): V3i { return new V3i(this.x, this.x, 0); }
  get xxi(): V3i { return new V3i(this.x, this.x, 1); }
  get xyx(): V3i { return new V3i(this.x, this.y, this.x); }
  get xyy(): V3i { return new V3i(this.x, this.y, this.y); }
  get xyz(): V3i { return new V3i(this.x, this.y, this.z); }
  get xyw(): V3i { return new V3i(this.x, this.y, this.w); }
  get xyo(): V3i { return new V3i(this.x, this.y, 0); }
  get xyi(): V3i { return new V3i(this.x, this.y, 1); }
  get xzx(): V3i { return new V3i(this.x, this.z, this.x); }
  get xzy(): V3i { return new V3i(this.x, this.z, this.y); }
  get xzz(): V3i { return new V3i(this.x, this.z, this.z); }
  get xzw(): V3i { return new V3i(this.x, this.z, this.w); }
  get xzo(): V3i { return new V3i(this.x, this.z, 0); }
  get xzi(): V3i { return new V3i(this.x, this.z, 1); }
  get xwx(): V3i { return new V3i(this.x, this.w, this.x); }
  get xwy(): V3i { return new V3i(this.x, this.w, this.y); }
  get xwz(): V3i { return new V3i(this.x, this.w, this.z); }
  get xww(): V3i { return new V3i(this.x, this.w, this.w); }
  get xwo(): V3i { return new V3i(this.x, this.w, 0); }
  get xwi(): V3i { return new V3i(this.x, this.w, 1); }
  get xox(): V3i { return new V3i(this.x, 0, this.x); }
  get xoy(): V3i { return new V3i(this.x, 0, this.y); }
  get xoz(): V3i { return new V3i(this.x, 0, this.z); }
  get xow(): V3i { return new V3i(this.x, 0, this.w); }
  get xoo(): V3i { return new V3i(this.x, 0, 0); }
  get xoi(): V3i { return new V3i(this.x, 0, 1); }
  get xix(): V3i { return new V3i(this.x, 1, this.x); }
  get xiy(): V3i { return new V3i(this.x, 1, this.y); }
  get xiz(): V3i { return new V3i(this.x, 1, this.z); }
  get xiw(): V3i { return new V3i(this.x, 1, this.w); }
  get xio(): V3i { return new V3i(this.x, 1, 0); }
  get xii(): V3i { return new V3i(this.x, 1, 1); }
  get yxx(): V3i { return new V3i(this.y, this.x, this.x); }
  get yxy(): V3i { return new V3i(this.y, this.x, this.y); }
  get yxz(): V3i { return new V3i(this.y, this.x, this.z); }
  get yxw(): V3i { return new V3i(this.y, this.x, this.w); }
  get yxo(): V3i { return new V3i(this.y, this.x, 0); }
  get yxi(): V3i { return new V3i(this.y, this.x, 1); }
  get yyx(): V3i { return new V3i(this.y, this.y, this.x); }
  get yyy(): V3i { return new V3i(this.y, this.y, this.y); }
  get yyz(): V3i { return new V3i(this.y, this.y, this.z); }
  get yyw(): V3i { return new V3i(this.y, this.y, this.w); }
  get yyo(): V3i { return new V3i(this.y, this.y, 0); }
  get yyi(): V3i { return new V3i(this.y, this.y, 1); }
  get yzx(): V3i { return new V3i(this.y, this.z, this.x); }
  get yzy(): V3i { return new V3i(this.y, this.z, this.y); }
  get yzz(): V3i { return new V3i(this.y, this.z, this.z); }
  get yzw(): V3i { return new V3i(this.y, this.z, this.w); }
  get yzo(): V3i { return new V3i(this.y, this.z, 0); }
  get yzi(): V3i { return new V3i(this.y, this.z, 1); }
  get ywx(): V3i { return new V3i(this.y, this.w, this.x); }
  get ywy(): V3i { return new V3i(this.y, this.w, this.y); }
  get ywz(): V3i { return new V3i(this.y, this.w, this.z); }
  get yww(): V3i { return new V3i(this.y, this.w, this.w); }
  get ywo(): V3i { return new V3i(this.y, this.w, 0); }
  get ywi(): V3i { return new V3i(this.y, this.w, 1); }
  get yox(): V3i { return new V3i(this.y, 0, this.x); }
  get yoy(): V3i { return new V3i(this.y, 0, this.y); }
  get yoz(): V3i { return new V3i(this.y, 0, this.z); }
  get yow(): V3i { return new V3i(this.y, 0, this.w); }
  get yoo(): V3i { return new V3i(this.y, 0, 0); }
  get yoi(): V3i { return new V3i(this.y, 0, 1); }
  get yix(): V3i { return new V3i(this.y, 1, this.x); }
  get yiy(): V3i { return new V3i(this.y, 1, this.y); }
  get yiz(): V3i { return new V3i(this.y, 1, this.z); }
  get yiw(): V3i { return new V3i(this.y, 1, this.w); }
  get yio(): V3i { return new V3i(this.y, 1, 0); }
  get yii(): V3i { return new V3i(this.y, 1, 1); }
  get zxx(): V3i { return new V3i(this.z, this.x, this.x); }
  get zxy(): V3i { return new V3i(this.z, this.x, this.y); }
  get zxz(): V3i { return new V3i(this.z, this.x, this.z); }
  get zxw(): V3i { return new V3i(this.z, this.x, this.w); }
  get zxo(): V3i { return new V3i(this.z, this.x, 0); }
  get zxi(): V3i { return new V3i(this.z, this.x, 1); }
  get zyx(): V3i { return new V3i(this.z, this.y, this.x); }
  get zyy(): V3i { return new V3i(this.z, this.y, this.y); }
  get zyz(): V3i { return new V3i(this.z, this.y, this.z); }
  get zyw(): V3i { return new V3i(this.z, this.y, this.w); }
  get zyo(): V3i { return new V3i(this.z, this.y, 0); }
  get zyi(): V3i { return new V3i(this.z, this.y, 1); }
  get zzx(): V3i { return new V3i(this.z, this.z, this.x); }
  get zzy(): V3i { return new V3i(this.z, this.z, this.y); }
  get zzz(): V3i { return new V3i(this.z, this.z, this.z); }
  get zzw(): V3i { return new V3i(this.z, this.z, this.w); }
  get zzo(): V3i { return new V3i(this.z, this.z, 0); }
  get zzi(): V3i { return new V3i(this.z, this.z, 1); }
  get zwx(): V3i { return new V3i(this.z, this.w, this.x); }
  get zwy(): V3i { return new V3i(this.z, this.w, this.y); }
  get zwz(): V3i { return new V3i(this.z, this.w, this.z); }
  get zww(): V3i { return new V3i(this.z, this.w, this.w); }
  get zwo(): V3i { return new V3i(this.z, this.w, 0); }
  get zwi(): V3i { return new V3i(this.z, this.w, 1); }
  get zox(): V3i { return new V3i(this.z, 0, this.x); }
  get zoy(): V3i { return new V3i(this.z, 0, this.y); }
  get zoz(): V3i { return new V3i(this.z, 0, this.z); }
  get zow(): V3i { return new V3i(this.z, 0, this.w); }
  get zoo(): V3i { return new V3i(this.z, 0, 0); }
  get zoi(): V3i { return new V3i(this.z, 0, 1); }
  get zix(): V3i { return new V3i(this.z, 1, this.x); }
  get ziy(): V3i { return new V3i(this.z, 1, this.y); }
  get ziz(): V3i { return new V3i(this.z, 1, this.z); }
  get ziw(): V3i { return new V3i(this.z, 1, this.w); }
  get zio(): V3i { return new V3i(this.z, 1, 0); }
  get zii(): V3i { return new V3i(this.z, 1, 1); }
  get wxx(): V3i { return new V3i(this.w, this.x, this.x); }
  get wxy(): V3i { return new V3i(this.w, this.x, this.y); }
  get wxz(): V3i { return new V3i(this.w, this.x, this.z); }
  get wxw(): V3i { return new V3i(this.w, this.x, this.w); }
  get wxo(): V3i { return new V3i(this.w, this.x, 0); }
  get wxi(): V3i { return new V3i(this.w, this.x, 1); }
  get wyx(): V3i { return new V3i(this.w, this.y, this.x); }
  get wyy(): V3i { return new V3i(this.w, this.y, this.y); }
  get wyz(): V3i { return new V3i(this.w, this.y, this.z); }
  get wyw(): V3i { return new V3i(this.w, this.y, this.w); }
  get wyo(): V3i { return new V3i(this.w, this.y, 0); }
  get wyi(): V3i { return new V3i(this.w, this.y, 1); }
  get wzx(): V3i { return new V3i(this.w, this.z, this.x); }
  get wzy(): V3i { return new V3i(this.w, this.z, this.y); }
  get wzz(): V3i { return new V3i(this.w, this.z, this.z); }
  get wzw(): V3i { return new V3i(this.w, this.z, this.w); }
  get wzo(): V3i { return new V3i(this.w, this.z, 0); }
  get wzi(): V3i { return new V3i(this.w, this.z, 1); }
  get wwx(): V3i { return new V3i(this.w, this.w, this.x); }
  get wwy(): V3i { return new V3i(this.w, this.w, this.y); }
  get wwz(): V3i { return new V3i(this.w, this.w, this.z); }
  get www(): V3i { return new V3i(this.w, this.w, this.w); }
  get wwo(): V3i { return new V3i(this.w, this.w, 0); }
  get wwi(): V3i { return new V3i(this.w, this.w, 1); }
  get wox(): V3i { return new V3i(this.w, 0, this.x); }
  get woy(): V3i { return new V3i(this.w, 0, this.y); }
  get woz(): V3i { return new V3i(this.w, 0, this.z); }
  get wow(): V3i { return new V3i(this.w, 0, this.w); }
  get woo(): V3i { return new V3i(this.w, 0, 0); }
  get woi(): V3i { return new V3i(this.w, 0, 1); }
  get wix(): V3i { return new V3i(this.w, 1, this.x); }
  get wiy(): V3i { return new V3i(this.w, 1, this.y); }
  get wiz(): V3i { return new V3i(this.w, 1, this.z); }
  get wiw(): V3i { return new V3i(this.w, 1, this.w); }
  get wio(): V3i { return new V3i(this.w, 1, 0); }
  get wii(): V3i { return new V3i(this.w, 1, 1); }
  get oxx(): V3i { return new V3i(0, this.x, this.x); }
  get oxy(): V3i { return new V3i(0, this.x, this.y); }
  get oxz(): V3i { return new V3i(0, this.x, this.z); }
  get oxw(): V3i { return new V3i(0, this.x, this.w); }
  get oxo(): V3i { return new V3i(0, this.x, 0); }
  get oxi(): V3i { return new V3i(0, this.x, 1); }
  get oyx(): V3i { return new V3i(0, this.y, this.x); }
  get oyy(): V3i { return new V3i(0, this.y, this.y); }
  get oyz(): V3i { return new V3i(0, this.y, this.z); }
  get oyw(): V3i { return new V3i(0, this.y, this.w); }
  get oyo(): V3i { return new V3i(0, this.y, 0); }
  get oyi(): V3i { return new V3i(0, this.y, 1); }
  get ozx(): V3i { return new V3i(0, this.z, this.x); }
  get ozy(): V3i { return new V3i(0, this.z, this.y); }
  get ozz(): V3i { return new V3i(0, this.z, this.z); }
  get ozw(): V3i { return new V3i(0, this.z, this.w); }
  get ozo(): V3i { return new V3i(0, this.z, 0); }
  get ozi(): V3i { return new V3i(0, this.z, 1); }
  get owx(): V3i { return new V3i(0, this.w, this.x); }
  get owy(): V3i { return new V3i(0, this.w, this.y); }
  get owz(): V3i { return new V3i(0, this.w, this.z); }
  get oww(): V3i { return new V3i(0, this.w, this.w); }
  get owo(): V3i { return new V3i(0, this.w, 0); }
  get owi(): V3i { return new V3i(0, this.w, 1); }
  get oox(): V3i { return new V3i(0, 0, this.x); }
  get ooy(): V3i { return new V3i(0, 0, this.y); }
  get ooz(): V3i { return new V3i(0, 0, this.z); }
  get oow(): V3i { return new V3i(0, 0, this.w); }
  get oix(): V3i { return new V3i(0, 1, this.x); }
  get oiy(): V3i { return new V3i(0, 1, this.y); }
  get oiz(): V3i { return new V3i(0, 1, this.z); }
  get oiw(): V3i { return new V3i(0, 1, this.w); }
  get ixx(): V3i { return new V3i(1, this.x, this.x); }
  get ixy(): V3i { return new V3i(1, this.x, this.y); }
  get ixz(): V3i { return new V3i(1, this.x, this.z); }
  get ixw(): V3i { return new V3i(1, this.x, this.w); }
  get ixo(): V3i { return new V3i(1, this.x, 0); }
  get ixi(): V3i { return new V3i(1, this.x, 1); }
  get iyx(): V3i { return new V3i(1, this.y, this.x); }
  get iyy(): V3i { return new V3i(1, this.y, this.y); }
  get iyz(): V3i { return new V3i(1, this.y, this.z); }
  get iyw(): V3i { return new V3i(1, this.y, this.w); }
  get iyo(): V3i { return new V3i(1, this.y, 0); }
  get iyi(): V3i { return new V3i(1, this.y, 1); }
  get izx(): V3i { return new V3i(1, this.z, this.x); }
  get izy(): V3i { return new V3i(1, this.z, this.y); }
  get izz(): V3i { return new V3i(1, this.z, this.z); }
  get izw(): V3i { return new V3i(1, this.z, this.w); }
  get izo(): V3i { return new V3i(1, this.z, 0); }
  get izi(): V3i { return new V3i(1, this.z, 1); }
  get iwx(): V3i { return new V3i(1, this.w, this.x); }
  get iwy(): V3i { return new V3i(1, this.w, this.y); }
  get iwz(): V3i { return new V3i(1, this.w, this.z); }
  get iww(): V3i { return new V3i(1, this.w, this.w); }
  get iwo(): V3i { return new V3i(1, this.w, 0); }
  get iwi(): V3i { return new V3i(1, this.w, 1); }
  get iox(): V3i { return new V3i(1, 0, this.x); }
  get ioy(): V3i { return new V3i(1, 0, this.y); }
  get ioz(): V3i { return new V3i(1, 0, this.z); }
  get iow(): V3i { return new V3i(1, 0, this.w); }
  get iix(): V3i { return new V3i(1, 1, this.x); }
  get iiy(): V3i { return new V3i(1, 1, this.y); }
  get iiz(): V3i { return new V3i(1, 1, this.z); }
  get iiw(): V3i { return new V3i(1, 1, this.w); }
  get xxn(): V3i { return new V3i(this.x, this.x, -1); }
  get xyn(): V3i { return new V3i(this.x, this.y, -1); }
  get xzn(): V3i { return new V3i(this.x, this.z, -1); }
  get xwn(): V3i { return new V3i(this.x, this.w, -1); }
  get xnx(): V3i { return new V3i(this.x, -1, this.x); }
  get xny(): V3i { return new V3i(this.x, -1, this.y); }
  get xnz(): V3i { return new V3i(this.x, -1, this.z); }
  get xnw(): V3i { return new V3i(this.x, -1, this.w); }
  get xnn(): V3i { return new V3i(this.x, -1, -1); }
  get xno(): V3i { return new V3i(this.x, -1, 0); }
  get xnp(): V3i { return new V3i(this.x, -1, 1); }
  get xon(): V3i { return new V3i(this.x, 0, -1); }
  get xpn(): V3i { return new V3i(this.x, 1, -1); }
  get yxn(): V3i { return new V3i(this.y, this.x, -1); }
  get yyn(): V3i { return new V3i(this.y, this.y, -1); }
  get yzn(): V3i { return new V3i(this.y, this.z, -1); }
  get ywn(): V3i { return new V3i(this.y, this.w, -1); }
  get ynx(): V3i { return new V3i(this.y, -1, this.x); }
  get yny(): V3i { return new V3i(this.y, -1, this.y); }
  get ynz(): V3i { return new V3i(this.y, -1, this.z); }
  get ynw(): V3i { return new V3i(this.y, -1, this.w); }
  get ynn(): V3i { return new V3i(this.y, -1, -1); }
  get yno(): V3i { return new V3i(this.y, -1, 0); }
  get ynp(): V3i { return new V3i(this.y, -1, 1); }
  get yon(): V3i { return new V3i(this.y, 0, -1); }
  get ypn(): V3i { return new V3i(this.y, 1, -1); }
  get zxn(): V3i { return new V3i(this.z, this.x, -1); }
  get zyn(): V3i { return new V3i(this.z, this.y, -1); }
  get zzn(): V3i { return new V3i(this.z, this.z, -1); }
  get zwn(): V3i { return new V3i(this.z, this.w, -1); }
  get znx(): V3i { return new V3i(this.z, -1, this.x); }
  get zny(): V3i { return new V3i(this.z, -1, this.y); }
  get znz(): V3i { return new V3i(this.z, -1, this.z); }
  get znw(): V3i { return new V3i(this.z, -1, this.w); }
  get znn(): V3i { return new V3i(this.z, -1, -1); }
  get zno(): V3i { return new V3i(this.z, -1, 0); }
  get znp(): V3i { return new V3i(this.z, -1, 1); }
  get zon(): V3i { return new V3i(this.z, 0, -1); }
  get zpn(): V3i { return new V3i(this.z, 1, -1); }
  get wxn(): V3i { return new V3i(this.w, this.x, -1); }
  get wyn(): V3i { return new V3i(this.w, this.y, -1); }
  get wzn(): V3i { return new V3i(this.w, this.z, -1); }
  get wwn(): V3i { return new V3i(this.w, this.w, -1); }
  get wnx(): V3i { return new V3i(this.w, -1, this.x); }
  get wny(): V3i { return new V3i(this.w, -1, this.y); }
  get wnz(): V3i { return new V3i(this.w, -1, this.z); }
  get wnw(): V3i { return new V3i(this.w, -1, this.w); }
  get wnn(): V3i { return new V3i(this.w, -1, -1); }
  get wno(): V3i { return new V3i(this.w, -1, 0); }
  get wnp(): V3i { return new V3i(this.w, -1, 1); }
  get won(): V3i { return new V3i(this.w, 0, -1); }
  get wpn(): V3i { return new V3i(this.w, 1, -1); }
  get nxx(): V3i { return new V3i(-1, this.x, this.x); }
  get nxy(): V3i { return new V3i(-1, this.x, this.y); }
  get nxz(): V3i { return new V3i(-1, this.x, this.z); }
  get nxw(): V3i { return new V3i(-1, this.x, this.w); }
  get nxn(): V3i { return new V3i(-1, this.x, -1); }
  get nxo(): V3i { return new V3i(-1, this.x, 0); }
  get nxp(): V3i { return new V3i(-1, this.x, 1); }
  get nyx(): V3i { return new V3i(-1, this.y, this.x); }
  get nyy(): V3i { return new V3i(-1, this.y, this.y); }
  get nyz(): V3i { return new V3i(-1, this.y, this.z); }
  get nyw(): V3i { return new V3i(-1, this.y, this.w); }
  get nyn(): V3i { return new V3i(-1, this.y, -1); }
  get nyo(): V3i { return new V3i(-1, this.y, 0); }
  get nyp(): V3i { return new V3i(-1, this.y, 1); }
  get nzx(): V3i { return new V3i(-1, this.z, this.x); }
  get nzy(): V3i { return new V3i(-1, this.z, this.y); }
  get nzz(): V3i { return new V3i(-1, this.z, this.z); }
  get nzw(): V3i { return new V3i(-1, this.z, this.w); }
  get nzn(): V3i { return new V3i(-1, this.z, -1); }
  get nzo(): V3i { return new V3i(-1, this.z, 0); }
  get nzp(): V3i { return new V3i(-1, this.z, 1); }
  get nwx(): V3i { return new V3i(-1, this.w, this.x); }
  get nwy(): V3i { return new V3i(-1, this.w, this.y); }
  get nwz(): V3i { return new V3i(-1, this.w, this.z); }
  get nww(): V3i { return new V3i(-1, this.w, this.w); }
  get nwn(): V3i { return new V3i(-1, this.w, -1); }
  get nwo(): V3i { return new V3i(-1, this.w, 0); }
  get nwp(): V3i { return new V3i(-1, this.w, 1); }
  get nnx(): V3i { return new V3i(-1, -1, this.x); }
  get nny(): V3i { return new V3i(-1, -1, this.y); }
  get nnz(): V3i { return new V3i(-1, -1, this.z); }
  get nnw(): V3i { return new V3i(-1, -1, this.w); }
  get nox(): V3i { return new V3i(-1, 0, this.x); }
  get noy(): V3i { return new V3i(-1, 0, this.y); }
  get noz(): V3i { return new V3i(-1, 0, this.z); }
  get now(): V3i { return new V3i(-1, 0, this.w); }
  get npx(): V3i { return new V3i(-1, 1, this.x); }
  get npy(): V3i { return new V3i(-1, 1, this.y); }
  get npz(): V3i { return new V3i(-1, 1, this.z); }
  get npw(): V3i { return new V3i(-1, 1, this.w); }
  get oxn(): V3i { return new V3i(0, this.x, -1); }
  get oyn(): V3i { return new V3i(0, this.y, -1); }
  get ozn(): V3i { return new V3i(0, this.z, -1); }
  get own(): V3i { return new V3i(0, this.w, -1); }
  get onx(): V3i { return new V3i(0, -1, this.x); }
  get ony(): V3i { return new V3i(0, -1, this.y); }
  get onz(): V3i { return new V3i(0, -1, this.z); }
  get onw(): V3i { return new V3i(0, -1, this.w); }
  get pxn(): V3i { return new V3i(1, this.x, -1); }
  get pyn(): V3i { return new V3i(1, this.y, -1); }
  get pzn(): V3i { return new V3i(1, this.z, -1); }
  get pwn(): V3i { return new V3i(1, this.w, -1); }
  get pnx(): V3i { return new V3i(1, -1, this.x); }
  get pny(): V3i { return new V3i(1, -1, this.y); }
  get pnz(): V3i { return new V3i(1, -1, this.z); }
  get pnw(): V3i { return new V3i(1, -1, this.w); }
  get xxxx(): V4i { return new V4i(this.x, this.x, this.x, this.x); }
  get xxxy(): V4i { return new V4i(this.x, this.x, this.x, this.y); }
  get xxxz(): V4i { return new V4i(this.x, this.x, this.x, this.z); }
  get xxxw(): V4i { return new V4i(this.x, this.x, this.x, this.w); }
  get xxxo(): V4i { return new V4i(this.x, this.x, this.x, 0); }
  get xxxi(): V4i { return new V4i(this.x, this.x, this.x, 1); }
  get xxyx(): V4i { return new V4i(this.x, this.x, this.y, this.x); }
  get xxyy(): V4i { return new V4i(this.x, this.x, this.y, this.y); }
  get xxyz(): V4i { return new V4i(this.x, this.x, this.y, this.z); }
  get xxyw(): V4i { return new V4i(this.x, this.x, this.y, this.w); }
  get xxyo(): V4i { return new V4i(this.x, this.x, this.y, 0); }
  get xxyi(): V4i { return new V4i(this.x, this.x, this.y, 1); }
  get xxzx(): V4i { return new V4i(this.x, this.x, this.z, this.x); }
  get xxzy(): V4i { return new V4i(this.x, this.x, this.z, this.y); }
  get xxzz(): V4i { return new V4i(this.x, this.x, this.z, this.z); }
  get xxzw(): V4i { return new V4i(this.x, this.x, this.z, this.w); }
  get xxzo(): V4i { return new V4i(this.x, this.x, this.z, 0); }
  get xxzi(): V4i { return new V4i(this.x, this.x, this.z, 1); }
  get xxwx(): V4i { return new V4i(this.x, this.x, this.w, this.x); }
  get xxwy(): V4i { return new V4i(this.x, this.x, this.w, this.y); }
  get xxwz(): V4i { return new V4i(this.x, this.x, this.w, this.z); }
  get xxww(): V4i { return new V4i(this.x, this.x, this.w, this.w); }
  get xxwo(): V4i { return new V4i(this.x, this.x, this.w, 0); }
  get xxwi(): V4i { return new V4i(this.x, this.x, this.w, 1); }
  get xxox(): V4i { return new V4i(this.x, this.x, 0, this.x); }
  get xxoy(): V4i { return new V4i(this.x, this.x, 0, this.y); }
  get xxoz(): V4i { return new V4i(this.x, this.x, 0, this.z); }
  get xxow(): V4i { return new V4i(this.x, this.x, 0, this.w); }
  get xxoo(): V4i { return new V4i(this.x, this.x, 0, 0); }
  get xxoi(): V4i { return new V4i(this.x, this.x, 0, 1); }
  get xxix(): V4i { return new V4i(this.x, this.x, 1, this.x); }
  get xxiy(): V4i { return new V4i(this.x, this.x, 1, this.y); }
  get xxiz(): V4i { return new V4i(this.x, this.x, 1, this.z); }
  get xxiw(): V4i { return new V4i(this.x, this.x, 1, this.w); }
  get xxio(): V4i { return new V4i(this.x, this.x, 1, 0); }
  get xxii(): V4i { return new V4i(this.x, this.x, 1, 1); }
  get xyxx(): V4i { return new V4i(this.x, this.y, this.x, this.x); }
  get xyxy(): V4i { return new V4i(this.x, this.y, this.x, this.y); }
  get xyxz(): V4i { return new V4i(this.x, this.y, this.x, this.z); }
  get xyxw(): V4i { return new V4i(this.x, this.y, this.x, this.w); }
  get xyxo(): V4i { return new V4i(this.x, this.y, this.x, 0); }
  get xyxi(): V4i { return new V4i(this.x, this.y, this.x, 1); }
  get xyyx(): V4i { return new V4i(this.x, this.y, this.y, this.x); }
  get xyyy(): V4i { return new V4i(this.x, this.y, this.y, this.y); }
  get xyyz(): V4i { return new V4i(this.x, this.y, this.y, this.z); }
  get xyyw(): V4i { return new V4i(this.x, this.y, this.y, this.w); }
  get xyyo(): V4i { return new V4i(this.x, this.y, this.y, 0); }
  get xyyi(): V4i { return new V4i(this.x, this.y, this.y, 1); }
  get xyzx(): V4i { return new V4i(this.x, this.y, this.z, this.x); }
  get xyzy(): V4i { return new V4i(this.x, this.y, this.z, this.y); }
  get xyzz(): V4i { return new V4i(this.x, this.y, this.z, this.z); }
  get xyzw(): V4i { return new V4i(this.x, this.y, this.z, this.w); }
  get xyzo(): V4i { return new V4i(this.x, this.y, this.z, 0); }
  get xyzi(): V4i { return new V4i(this.x, this.y, this.z, 1); }
  get xywx(): V4i { return new V4i(this.x, this.y, this.w, this.x); }
  get xywy(): V4i { return new V4i(this.x, this.y, this.w, this.y); }
  get xywz(): V4i { return new V4i(this.x, this.y, this.w, this.z); }
  get xyww(): V4i { return new V4i(this.x, this.y, this.w, this.w); }
  get xywo(): V4i { return new V4i(this.x, this.y, this.w, 0); }
  get xywi(): V4i { return new V4i(this.x, this.y, this.w, 1); }
  get xyox(): V4i { return new V4i(this.x, this.y, 0, this.x); }
  get xyoy(): V4i { return new V4i(this.x, this.y, 0, this.y); }
  get xyoz(): V4i { return new V4i(this.x, this.y, 0, this.z); }
  get xyow(): V4i { return new V4i(this.x, this.y, 0, this.w); }
  get xyoo(): V4i { return new V4i(this.x, this.y, 0, 0); }
  get xyoi(): V4i { return new V4i(this.x, this.y, 0, 1); }
  get xyix(): V4i { return new V4i(this.x, this.y, 1, this.x); }
  get xyiy(): V4i { return new V4i(this.x, this.y, 1, this.y); }
  get xyiz(): V4i { return new V4i(this.x, this.y, 1, this.z); }
  get xyiw(): V4i { return new V4i(this.x, this.y, 1, this.w); }
  get xyio(): V4i { return new V4i(this.x, this.y, 1, 0); }
  get xyii(): V4i { return new V4i(this.x, this.y, 1, 1); }
  get xzxx(): V4i { return new V4i(this.x, this.z, this.x, this.x); }
  get xzxy(): V4i { return new V4i(this.x, this.z, this.x, this.y); }
  get xzxz(): V4i { return new V4i(this.x, this.z, this.x, this.z); }
  get xzxw(): V4i { return new V4i(this.x, this.z, this.x, this.w); }
  get xzxo(): V4i { return new V4i(this.x, this.z, this.x, 0); }
  get xzxi(): V4i { return new V4i(this.x, this.z, this.x, 1); }
  get xzyx(): V4i { return new V4i(this.x, this.z, this.y, this.x); }
  get xzyy(): V4i { return new V4i(this.x, this.z, this.y, this.y); }
  get xzyz(): V4i { return new V4i(this.x, this.z, this.y, this.z); }
  get xzyw(): V4i { return new V4i(this.x, this.z, this.y, this.w); }
  get xzyo(): V4i { return new V4i(this.x, this.z, this.y, 0); }
  get xzyi(): V4i { return new V4i(this.x, this.z, this.y, 1); }
  get xzzx(): V4i { return new V4i(this.x, this.z, this.z, this.x); }
  get xzzy(): V4i { return new V4i(this.x, this.z, this.z, this.y); }
  get xzzz(): V4i { return new V4i(this.x, this.z, this.z, this.z); }
  get xzzw(): V4i { return new V4i(this.x, this.z, this.z, this.w); }
  get xzzo(): V4i { return new V4i(this.x, this.z, this.z, 0); }
  get xzzi(): V4i { return new V4i(this.x, this.z, this.z, 1); }
  get xzwx(): V4i { return new V4i(this.x, this.z, this.w, this.x); }
  get xzwy(): V4i { return new V4i(this.x, this.z, this.w, this.y); }
  get xzwz(): V4i { return new V4i(this.x, this.z, this.w, this.z); }
  get xzww(): V4i { return new V4i(this.x, this.z, this.w, this.w); }
  get xzwo(): V4i { return new V4i(this.x, this.z, this.w, 0); }
  get xzwi(): V4i { return new V4i(this.x, this.z, this.w, 1); }
  get xzox(): V4i { return new V4i(this.x, this.z, 0, this.x); }
  get xzoy(): V4i { return new V4i(this.x, this.z, 0, this.y); }
  get xzoz(): V4i { return new V4i(this.x, this.z, 0, this.z); }
  get xzow(): V4i { return new V4i(this.x, this.z, 0, this.w); }
  get xzoo(): V4i { return new V4i(this.x, this.z, 0, 0); }
  get xzoi(): V4i { return new V4i(this.x, this.z, 0, 1); }
  get xzix(): V4i { return new V4i(this.x, this.z, 1, this.x); }
  get xziy(): V4i { return new V4i(this.x, this.z, 1, this.y); }
  get xziz(): V4i { return new V4i(this.x, this.z, 1, this.z); }
  get xziw(): V4i { return new V4i(this.x, this.z, 1, this.w); }
  get xzio(): V4i { return new V4i(this.x, this.z, 1, 0); }
  get xzii(): V4i { return new V4i(this.x, this.z, 1, 1); }
  get xwxx(): V4i { return new V4i(this.x, this.w, this.x, this.x); }
  get xwxy(): V4i { return new V4i(this.x, this.w, this.x, this.y); }
  get xwxz(): V4i { return new V4i(this.x, this.w, this.x, this.z); }
  get xwxw(): V4i { return new V4i(this.x, this.w, this.x, this.w); }
  get xwxo(): V4i { return new V4i(this.x, this.w, this.x, 0); }
  get xwxi(): V4i { return new V4i(this.x, this.w, this.x, 1); }
  get xwyx(): V4i { return new V4i(this.x, this.w, this.y, this.x); }
  get xwyy(): V4i { return new V4i(this.x, this.w, this.y, this.y); }
  get xwyz(): V4i { return new V4i(this.x, this.w, this.y, this.z); }
  get xwyw(): V4i { return new V4i(this.x, this.w, this.y, this.w); }
  get xwyo(): V4i { return new V4i(this.x, this.w, this.y, 0); }
  get xwyi(): V4i { return new V4i(this.x, this.w, this.y, 1); }
  get xwzx(): V4i { return new V4i(this.x, this.w, this.z, this.x); }
  get xwzy(): V4i { return new V4i(this.x, this.w, this.z, this.y); }
  get xwzz(): V4i { return new V4i(this.x, this.w, this.z, this.z); }
  get xwzw(): V4i { return new V4i(this.x, this.w, this.z, this.w); }
  get xwzo(): V4i { return new V4i(this.x, this.w, this.z, 0); }
  get xwzi(): V4i { return new V4i(this.x, this.w, this.z, 1); }
  get xwwx(): V4i { return new V4i(this.x, this.w, this.w, this.x); }
  get xwwy(): V4i { return new V4i(this.x, this.w, this.w, this.y); }
  get xwwz(): V4i { return new V4i(this.x, this.w, this.w, this.z); }
  get xwww(): V4i { return new V4i(this.x, this.w, this.w, this.w); }
  get xwwo(): V4i { return new V4i(this.x, this.w, this.w, 0); }
  get xwwi(): V4i { return new V4i(this.x, this.w, this.w, 1); }
  get xwox(): V4i { return new V4i(this.x, this.w, 0, this.x); }
  get xwoy(): V4i { return new V4i(this.x, this.w, 0, this.y); }
  get xwoz(): V4i { return new V4i(this.x, this.w, 0, this.z); }
  get xwow(): V4i { return new V4i(this.x, this.w, 0, this.w); }
  get xwoo(): V4i { return new V4i(this.x, this.w, 0, 0); }
  get xwoi(): V4i { return new V4i(this.x, this.w, 0, 1); }
  get xwix(): V4i { return new V4i(this.x, this.w, 1, this.x); }
  get xwiy(): V4i { return new V4i(this.x, this.w, 1, this.y); }
  get xwiz(): V4i { return new V4i(this.x, this.w, 1, this.z); }
  get xwiw(): V4i { return new V4i(this.x, this.w, 1, this.w); }
  get xwio(): V4i { return new V4i(this.x, this.w, 1, 0); }
  get xwii(): V4i { return new V4i(this.x, this.w, 1, 1); }
  get xoxx(): V4i { return new V4i(this.x, 0, this.x, this.x); }
  get xoxy(): V4i { return new V4i(this.x, 0, this.x, this.y); }
  get xoxz(): V4i { return new V4i(this.x, 0, this.x, this.z); }
  get xoxw(): V4i { return new V4i(this.x, 0, this.x, this.w); }
  get xoxo(): V4i { return new V4i(this.x, 0, this.x, 0); }
  get xoxi(): V4i { return new V4i(this.x, 0, this.x, 1); }
  get xoyx(): V4i { return new V4i(this.x, 0, this.y, this.x); }
  get xoyy(): V4i { return new V4i(this.x, 0, this.y, this.y); }
  get xoyz(): V4i { return new V4i(this.x, 0, this.y, this.z); }
  get xoyw(): V4i { return new V4i(this.x, 0, this.y, this.w); }
  get xoyo(): V4i { return new V4i(this.x, 0, this.y, 0); }
  get xoyi(): V4i { return new V4i(this.x, 0, this.y, 1); }
  get xozx(): V4i { return new V4i(this.x, 0, this.z, this.x); }
  get xozy(): V4i { return new V4i(this.x, 0, this.z, this.y); }
  get xozz(): V4i { return new V4i(this.x, 0, this.z, this.z); }
  get xozw(): V4i { return new V4i(this.x, 0, this.z, this.w); }
  get xozo(): V4i { return new V4i(this.x, 0, this.z, 0); }
  get xozi(): V4i { return new V4i(this.x, 0, this.z, 1); }
  get xowx(): V4i { return new V4i(this.x, 0, this.w, this.x); }
  get xowy(): V4i { return new V4i(this.x, 0, this.w, this.y); }
  get xowz(): V4i { return new V4i(this.x, 0, this.w, this.z); }
  get xoww(): V4i { return new V4i(this.x, 0, this.w, this.w); }
  get xowo(): V4i { return new V4i(this.x, 0, this.w, 0); }
  get xowi(): V4i { return new V4i(this.x, 0, this.w, 1); }
  get xoox(): V4i { return new V4i(this.x, 0, 0, this.x); }
  get xooy(): V4i { return new V4i(this.x, 0, 0, this.y); }
  get xooz(): V4i { return new V4i(this.x, 0, 0, this.z); }
  get xoow(): V4i { return new V4i(this.x, 0, 0, this.w); }
  get xooo(): V4i { return new V4i(this.x, 0, 0, 0); }
  get xooi(): V4i { return new V4i(this.x, 0, 0, 1); }
  get xoix(): V4i { return new V4i(this.x, 0, 1, this.x); }
  get xoiy(): V4i { return new V4i(this.x, 0, 1, this.y); }
  get xoiz(): V4i { return new V4i(this.x, 0, 1, this.z); }
  get xoiw(): V4i { return new V4i(this.x, 0, 1, this.w); }
  get xoio(): V4i { return new V4i(this.x, 0, 1, 0); }
  get xoii(): V4i { return new V4i(this.x, 0, 1, 1); }
  get xixx(): V4i { return new V4i(this.x, 1, this.x, this.x); }
  get xixy(): V4i { return new V4i(this.x, 1, this.x, this.y); }
  get xixz(): V4i { return new V4i(this.x, 1, this.x, this.z); }
  get xixw(): V4i { return new V4i(this.x, 1, this.x, this.w); }
  get xixo(): V4i { return new V4i(this.x, 1, this.x, 0); }
  get xixi(): V4i { return new V4i(this.x, 1, this.x, 1); }
  get xiyx(): V4i { return new V4i(this.x, 1, this.y, this.x); }
  get xiyy(): V4i { return new V4i(this.x, 1, this.y, this.y); }
  get xiyz(): V4i { return new V4i(this.x, 1, this.y, this.z); }
  get xiyw(): V4i { return new V4i(this.x, 1, this.y, this.w); }
  get xiyo(): V4i { return new V4i(this.x, 1, this.y, 0); }
  get xiyi(): V4i { return new V4i(this.x, 1, this.y, 1); }
  get xizx(): V4i { return new V4i(this.x, 1, this.z, this.x); }
  get xizy(): V4i { return new V4i(this.x, 1, this.z, this.y); }
  get xizz(): V4i { return new V4i(this.x, 1, this.z, this.z); }
  get xizw(): V4i { return new V4i(this.x, 1, this.z, this.w); }
  get xizo(): V4i { return new V4i(this.x, 1, this.z, 0); }
  get xizi(): V4i { return new V4i(this.x, 1, this.z, 1); }
  get xiwx(): V4i { return new V4i(this.x, 1, this.w, this.x); }
  get xiwy(): V4i { return new V4i(this.x, 1, this.w, this.y); }
  get xiwz(): V4i { return new V4i(this.x, 1, this.w, this.z); }
  get xiww(): V4i { return new V4i(this.x, 1, this.w, this.w); }
  get xiwo(): V4i { return new V4i(this.x, 1, this.w, 0); }
  get xiwi(): V4i { return new V4i(this.x, 1, this.w, 1); }
  get xiox(): V4i { return new V4i(this.x, 1, 0, this.x); }
  get xioy(): V4i { return new V4i(this.x, 1, 0, this.y); }
  get xioz(): V4i { return new V4i(this.x, 1, 0, this.z); }
  get xiow(): V4i { return new V4i(this.x, 1, 0, this.w); }
  get xioo(): V4i { return new V4i(this.x, 1, 0, 0); }
  get xioi(): V4i { return new V4i(this.x, 1, 0, 1); }
  get xiix(): V4i { return new V4i(this.x, 1, 1, this.x); }
  get xiiy(): V4i { return new V4i(this.x, 1, 1, this.y); }
  get xiiz(): V4i { return new V4i(this.x, 1, 1, this.z); }
  get xiiw(): V4i { return new V4i(this.x, 1, 1, this.w); }
  get xiio(): V4i { return new V4i(this.x, 1, 1, 0); }
  get xiii(): V4i { return new V4i(this.x, 1, 1, 1); }
  get yxxx(): V4i { return new V4i(this.y, this.x, this.x, this.x); }
  get yxxy(): V4i { return new V4i(this.y, this.x, this.x, this.y); }
  get yxxz(): V4i { return new V4i(this.y, this.x, this.x, this.z); }
  get yxxw(): V4i { return new V4i(this.y, this.x, this.x, this.w); }
  get yxxo(): V4i { return new V4i(this.y, this.x, this.x, 0); }
  get yxxi(): V4i { return new V4i(this.y, this.x, this.x, 1); }
  get yxyx(): V4i { return new V4i(this.y, this.x, this.y, this.x); }
  get yxyy(): V4i { return new V4i(this.y, this.x, this.y, this.y); }
  get yxyz(): V4i { return new V4i(this.y, this.x, this.y, this.z); }
  get yxyw(): V4i { return new V4i(this.y, this.x, this.y, this.w); }
  get yxyo(): V4i { return new V4i(this.y, this.x, this.y, 0); }
  get yxyi(): V4i { return new V4i(this.y, this.x, this.y, 1); }
  get yxzx(): V4i { return new V4i(this.y, this.x, this.z, this.x); }
  get yxzy(): V4i { return new V4i(this.y, this.x, this.z, this.y); }
  get yxzz(): V4i { return new V4i(this.y, this.x, this.z, this.z); }
  get yxzw(): V4i { return new V4i(this.y, this.x, this.z, this.w); }
  get yxzo(): V4i { return new V4i(this.y, this.x, this.z, 0); }
  get yxzi(): V4i { return new V4i(this.y, this.x, this.z, 1); }
  get yxwx(): V4i { return new V4i(this.y, this.x, this.w, this.x); }
  get yxwy(): V4i { return new V4i(this.y, this.x, this.w, this.y); }
  get yxwz(): V4i { return new V4i(this.y, this.x, this.w, this.z); }
  get yxww(): V4i { return new V4i(this.y, this.x, this.w, this.w); }
  get yxwo(): V4i { return new V4i(this.y, this.x, this.w, 0); }
  get yxwi(): V4i { return new V4i(this.y, this.x, this.w, 1); }
  get yxox(): V4i { return new V4i(this.y, this.x, 0, this.x); }
  get yxoy(): V4i { return new V4i(this.y, this.x, 0, this.y); }
  get yxoz(): V4i { return new V4i(this.y, this.x, 0, this.z); }
  get yxow(): V4i { return new V4i(this.y, this.x, 0, this.w); }
  get yxoo(): V4i { return new V4i(this.y, this.x, 0, 0); }
  get yxoi(): V4i { return new V4i(this.y, this.x, 0, 1); }
  get yxix(): V4i { return new V4i(this.y, this.x, 1, this.x); }
  get yxiy(): V4i { return new V4i(this.y, this.x, 1, this.y); }
  get yxiz(): V4i { return new V4i(this.y, this.x, 1, this.z); }
  get yxiw(): V4i { return new V4i(this.y, this.x, 1, this.w); }
  get yxio(): V4i { return new V4i(this.y, this.x, 1, 0); }
  get yxii(): V4i { return new V4i(this.y, this.x, 1, 1); }
  get yyxx(): V4i { return new V4i(this.y, this.y, this.x, this.x); }
  get yyxy(): V4i { return new V4i(this.y, this.y, this.x, this.y); }
  get yyxz(): V4i { return new V4i(this.y, this.y, this.x, this.z); }
  get yyxw(): V4i { return new V4i(this.y, this.y, this.x, this.w); }
  get yyxo(): V4i { return new V4i(this.y, this.y, this.x, 0); }
  get yyxi(): V4i { return new V4i(this.y, this.y, this.x, 1); }
  get yyyx(): V4i { return new V4i(this.y, this.y, this.y, this.x); }
  get yyyy(): V4i { return new V4i(this.y, this.y, this.y, this.y); }
  get yyyz(): V4i { return new V4i(this.y, this.y, this.y, this.z); }
  get yyyw(): V4i { return new V4i(this.y, this.y, this.y, this.w); }
  get yyyo(): V4i { return new V4i(this.y, this.y, this.y, 0); }
  get yyyi(): V4i { return new V4i(this.y, this.y, this.y, 1); }
  get yyzx(): V4i { return new V4i(this.y, this.y, this.z, this.x); }
  get yyzy(): V4i { return new V4i(this.y, this.y, this.z, this.y); }
  get yyzz(): V4i { return new V4i(this.y, this.y, this.z, this.z); }
  get yyzw(): V4i { return new V4i(this.y, this.y, this.z, this.w); }
  get yyzo(): V4i { return new V4i(this.y, this.y, this.z, 0); }
  get yyzi(): V4i { return new V4i(this.y, this.y, this.z, 1); }
  get yywx(): V4i { return new V4i(this.y, this.y, this.w, this.x); }
  get yywy(): V4i { return new V4i(this.y, this.y, this.w, this.y); }
  get yywz(): V4i { return new V4i(this.y, this.y, this.w, this.z); }
  get yyww(): V4i { return new V4i(this.y, this.y, this.w, this.w); }
  get yywo(): V4i { return new V4i(this.y, this.y, this.w, 0); }
  get yywi(): V4i { return new V4i(this.y, this.y, this.w, 1); }
  get yyox(): V4i { return new V4i(this.y, this.y, 0, this.x); }
  get yyoy(): V4i { return new V4i(this.y, this.y, 0, this.y); }
  get yyoz(): V4i { return new V4i(this.y, this.y, 0, this.z); }
  get yyow(): V4i { return new V4i(this.y, this.y, 0, this.w); }
  get yyoo(): V4i { return new V4i(this.y, this.y, 0, 0); }
  get yyoi(): V4i { return new V4i(this.y, this.y, 0, 1); }
  get yyix(): V4i { return new V4i(this.y, this.y, 1, this.x); }
  get yyiy(): V4i { return new V4i(this.y, this.y, 1, this.y); }
  get yyiz(): V4i { return new V4i(this.y, this.y, 1, this.z); }
  get yyiw(): V4i { return new V4i(this.y, this.y, 1, this.w); }
  get yyio(): V4i { return new V4i(this.y, this.y, 1, 0); }
  get yyii(): V4i { return new V4i(this.y, this.y, 1, 1); }
  get yzxx(): V4i { return new V4i(this.y, this.z, this.x, this.x); }
  get yzxy(): V4i { return new V4i(this.y, this.z, this.x, this.y); }
  get yzxz(): V4i { return new V4i(this.y, this.z, this.x, this.z); }
  get yzxw(): V4i { return new V4i(this.y, this.z, this.x, this.w); }
  get yzxo(): V4i { return new V4i(this.y, this.z, this.x, 0); }
  get yzxi(): V4i { return new V4i(this.y, this.z, this.x, 1); }
  get yzyx(): V4i { return new V4i(this.y, this.z, this.y, this.x); }
  get yzyy(): V4i { return new V4i(this.y, this.z, this.y, this.y); }
  get yzyz(): V4i { return new V4i(this.y, this.z, this.y, this.z); }
  get yzyw(): V4i { return new V4i(this.y, this.z, this.y, this.w); }
  get yzyo(): V4i { return new V4i(this.y, this.z, this.y, 0); }
  get yzyi(): V4i { return new V4i(this.y, this.z, this.y, 1); }
  get yzzx(): V4i { return new V4i(this.y, this.z, this.z, this.x); }
  get yzzy(): V4i { return new V4i(this.y, this.z, this.z, this.y); }
  get yzzz(): V4i { return new V4i(this.y, this.z, this.z, this.z); }
  get yzzw(): V4i { return new V4i(this.y, this.z, this.z, this.w); }
  get yzzo(): V4i { return new V4i(this.y, this.z, this.z, 0); }
  get yzzi(): V4i { return new V4i(this.y, this.z, this.z, 1); }
  get yzwx(): V4i { return new V4i(this.y, this.z, this.w, this.x); }
  get yzwy(): V4i { return new V4i(this.y, this.z, this.w, this.y); }
  get yzwz(): V4i { return new V4i(this.y, this.z, this.w, this.z); }
  get yzww(): V4i { return new V4i(this.y, this.z, this.w, this.w); }
  get yzwo(): V4i { return new V4i(this.y, this.z, this.w, 0); }
  get yzwi(): V4i { return new V4i(this.y, this.z, this.w, 1); }
  get yzox(): V4i { return new V4i(this.y, this.z, 0, this.x); }
  get yzoy(): V4i { return new V4i(this.y, this.z, 0, this.y); }
  get yzoz(): V4i { return new V4i(this.y, this.z, 0, this.z); }
  get yzow(): V4i { return new V4i(this.y, this.z, 0, this.w); }
  get yzoo(): V4i { return new V4i(this.y, this.z, 0, 0); }
  get yzoi(): V4i { return new V4i(this.y, this.z, 0, 1); }
  get yzix(): V4i { return new V4i(this.y, this.z, 1, this.x); }
  get yziy(): V4i { return new V4i(this.y, this.z, 1, this.y); }
  get yziz(): V4i { return new V4i(this.y, this.z, 1, this.z); }
  get yziw(): V4i { return new V4i(this.y, this.z, 1, this.w); }
  get yzio(): V4i { return new V4i(this.y, this.z, 1, 0); }
  get yzii(): V4i { return new V4i(this.y, this.z, 1, 1); }
  get ywxx(): V4i { return new V4i(this.y, this.w, this.x, this.x); }
  get ywxy(): V4i { return new V4i(this.y, this.w, this.x, this.y); }
  get ywxz(): V4i { return new V4i(this.y, this.w, this.x, this.z); }
  get ywxw(): V4i { return new V4i(this.y, this.w, this.x, this.w); }
  get ywxo(): V4i { return new V4i(this.y, this.w, this.x, 0); }
  get ywxi(): V4i { return new V4i(this.y, this.w, this.x, 1); }
  get ywyx(): V4i { return new V4i(this.y, this.w, this.y, this.x); }
  get ywyy(): V4i { return new V4i(this.y, this.w, this.y, this.y); }
  get ywyz(): V4i { return new V4i(this.y, this.w, this.y, this.z); }
  get ywyw(): V4i { return new V4i(this.y, this.w, this.y, this.w); }
  get ywyo(): V4i { return new V4i(this.y, this.w, this.y, 0); }
  get ywyi(): V4i { return new V4i(this.y, this.w, this.y, 1); }
  get ywzx(): V4i { return new V4i(this.y, this.w, this.z, this.x); }
  get ywzy(): V4i { return new V4i(this.y, this.w, this.z, this.y); }
  get ywzz(): V4i { return new V4i(this.y, this.w, this.z, this.z); }
  get ywzw(): V4i { return new V4i(this.y, this.w, this.z, this.w); }
  get ywzo(): V4i { return new V4i(this.y, this.w, this.z, 0); }
  get ywzi(): V4i { return new V4i(this.y, this.w, this.z, 1); }
  get ywwx(): V4i { return new V4i(this.y, this.w, this.w, this.x); }
  get ywwy(): V4i { return new V4i(this.y, this.w, this.w, this.y); }
  get ywwz(): V4i { return new V4i(this.y, this.w, this.w, this.z); }
  get ywww(): V4i { return new V4i(this.y, this.w, this.w, this.w); }
  get ywwo(): V4i { return new V4i(this.y, this.w, this.w, 0); }
  get ywwi(): V4i { return new V4i(this.y, this.w, this.w, 1); }
  get ywox(): V4i { return new V4i(this.y, this.w, 0, this.x); }
  get ywoy(): V4i { return new V4i(this.y, this.w, 0, this.y); }
  get ywoz(): V4i { return new V4i(this.y, this.w, 0, this.z); }
  get ywow(): V4i { return new V4i(this.y, this.w, 0, this.w); }
  get ywoo(): V4i { return new V4i(this.y, this.w, 0, 0); }
  get ywoi(): V4i { return new V4i(this.y, this.w, 0, 1); }
  get ywix(): V4i { return new V4i(this.y, this.w, 1, this.x); }
  get ywiy(): V4i { return new V4i(this.y, this.w, 1, this.y); }
  get ywiz(): V4i { return new V4i(this.y, this.w, 1, this.z); }
  get ywiw(): V4i { return new V4i(this.y, this.w, 1, this.w); }
  get ywio(): V4i { return new V4i(this.y, this.w, 1, 0); }
  get ywii(): V4i { return new V4i(this.y, this.w, 1, 1); }
  get yoxx(): V4i { return new V4i(this.y, 0, this.x, this.x); }
  get yoxy(): V4i { return new V4i(this.y, 0, this.x, this.y); }
  get yoxz(): V4i { return new V4i(this.y, 0, this.x, this.z); }
  get yoxw(): V4i { return new V4i(this.y, 0, this.x, this.w); }
  get yoxo(): V4i { return new V4i(this.y, 0, this.x, 0); }
  get yoxi(): V4i { return new V4i(this.y, 0, this.x, 1); }
  get yoyx(): V4i { return new V4i(this.y, 0, this.y, this.x); }
  get yoyy(): V4i { return new V4i(this.y, 0, this.y, this.y); }
  get yoyz(): V4i { return new V4i(this.y, 0, this.y, this.z); }
  get yoyw(): V4i { return new V4i(this.y, 0, this.y, this.w); }
  get yoyo(): V4i { return new V4i(this.y, 0, this.y, 0); }
  get yoyi(): V4i { return new V4i(this.y, 0, this.y, 1); }
  get yozx(): V4i { return new V4i(this.y, 0, this.z, this.x); }
  get yozy(): V4i { return new V4i(this.y, 0, this.z, this.y); }
  get yozz(): V4i { return new V4i(this.y, 0, this.z, this.z); }
  get yozw(): V4i { return new V4i(this.y, 0, this.z, this.w); }
  get yozo(): V4i { return new V4i(this.y, 0, this.z, 0); }
  get yozi(): V4i { return new V4i(this.y, 0, this.z, 1); }
  get yowx(): V4i { return new V4i(this.y, 0, this.w, this.x); }
  get yowy(): V4i { return new V4i(this.y, 0, this.w, this.y); }
  get yowz(): V4i { return new V4i(this.y, 0, this.w, this.z); }
  get yoww(): V4i { return new V4i(this.y, 0, this.w, this.w); }
  get yowo(): V4i { return new V4i(this.y, 0, this.w, 0); }
  get yowi(): V4i { return new V4i(this.y, 0, this.w, 1); }
  get yoox(): V4i { return new V4i(this.y, 0, 0, this.x); }
  get yooy(): V4i { return new V4i(this.y, 0, 0, this.y); }
  get yooz(): V4i { return new V4i(this.y, 0, 0, this.z); }
  get yoow(): V4i { return new V4i(this.y, 0, 0, this.w); }
  get yooo(): V4i { return new V4i(this.y, 0, 0, 0); }
  get yooi(): V4i { return new V4i(this.y, 0, 0, 1); }
  get yoix(): V4i { return new V4i(this.y, 0, 1, this.x); }
  get yoiy(): V4i { return new V4i(this.y, 0, 1, this.y); }
  get yoiz(): V4i { return new V4i(this.y, 0, 1, this.z); }
  get yoiw(): V4i { return new V4i(this.y, 0, 1, this.w); }
  get yoio(): V4i { return new V4i(this.y, 0, 1, 0); }
  get yoii(): V4i { return new V4i(this.y, 0, 1, 1); }
  get yixx(): V4i { return new V4i(this.y, 1, this.x, this.x); }
  get yixy(): V4i { return new V4i(this.y, 1, this.x, this.y); }
  get yixz(): V4i { return new V4i(this.y, 1, this.x, this.z); }
  get yixw(): V4i { return new V4i(this.y, 1, this.x, this.w); }
  get yixo(): V4i { return new V4i(this.y, 1, this.x, 0); }
  get yixi(): V4i { return new V4i(this.y, 1, this.x, 1); }
  get yiyx(): V4i { return new V4i(this.y, 1, this.y, this.x); }
  get yiyy(): V4i { return new V4i(this.y, 1, this.y, this.y); }
  get yiyz(): V4i { return new V4i(this.y, 1, this.y, this.z); }
  get yiyw(): V4i { return new V4i(this.y, 1, this.y, this.w); }
  get yiyo(): V4i { return new V4i(this.y, 1, this.y, 0); }
  get yiyi(): V4i { return new V4i(this.y, 1, this.y, 1); }
  get yizx(): V4i { return new V4i(this.y, 1, this.z, this.x); }
  get yizy(): V4i { return new V4i(this.y, 1, this.z, this.y); }
  get yizz(): V4i { return new V4i(this.y, 1, this.z, this.z); }
  get yizw(): V4i { return new V4i(this.y, 1, this.z, this.w); }
  get yizo(): V4i { return new V4i(this.y, 1, this.z, 0); }
  get yizi(): V4i { return new V4i(this.y, 1, this.z, 1); }
  get yiwx(): V4i { return new V4i(this.y, 1, this.w, this.x); }
  get yiwy(): V4i { return new V4i(this.y, 1, this.w, this.y); }
  get yiwz(): V4i { return new V4i(this.y, 1, this.w, this.z); }
  get yiww(): V4i { return new V4i(this.y, 1, this.w, this.w); }
  get yiwo(): V4i { return new V4i(this.y, 1, this.w, 0); }
  get yiwi(): V4i { return new V4i(this.y, 1, this.w, 1); }
  get yiox(): V4i { return new V4i(this.y, 1, 0, this.x); }
  get yioy(): V4i { return new V4i(this.y, 1, 0, this.y); }
  get yioz(): V4i { return new V4i(this.y, 1, 0, this.z); }
  get yiow(): V4i { return new V4i(this.y, 1, 0, this.w); }
  get yioo(): V4i { return new V4i(this.y, 1, 0, 0); }
  get yioi(): V4i { return new V4i(this.y, 1, 0, 1); }
  get yiix(): V4i { return new V4i(this.y, 1, 1, this.x); }
  get yiiy(): V4i { return new V4i(this.y, 1, 1, this.y); }
  get yiiz(): V4i { return new V4i(this.y, 1, 1, this.z); }
  get yiiw(): V4i { return new V4i(this.y, 1, 1, this.w); }
  get yiio(): V4i { return new V4i(this.y, 1, 1, 0); }
  get yiii(): V4i { return new V4i(this.y, 1, 1, 1); }
  get zxxx(): V4i { return new V4i(this.z, this.x, this.x, this.x); }
  get zxxy(): V4i { return new V4i(this.z, this.x, this.x, this.y); }
  get zxxz(): V4i { return new V4i(this.z, this.x, this.x, this.z); }
  get zxxw(): V4i { return new V4i(this.z, this.x, this.x, this.w); }
  get zxxo(): V4i { return new V4i(this.z, this.x, this.x, 0); }
  get zxxi(): V4i { return new V4i(this.z, this.x, this.x, 1); }
  get zxyx(): V4i { return new V4i(this.z, this.x, this.y, this.x); }
  get zxyy(): V4i { return new V4i(this.z, this.x, this.y, this.y); }
  get zxyz(): V4i { return new V4i(this.z, this.x, this.y, this.z); }
  get zxyw(): V4i { return new V4i(this.z, this.x, this.y, this.w); }
  get zxyo(): V4i { return new V4i(this.z, this.x, this.y, 0); }
  get zxyi(): V4i { return new V4i(this.z, this.x, this.y, 1); }
  get zxzx(): V4i { return new V4i(this.z, this.x, this.z, this.x); }
  get zxzy(): V4i { return new V4i(this.z, this.x, this.z, this.y); }
  get zxzz(): V4i { return new V4i(this.z, this.x, this.z, this.z); }
  get zxzw(): V4i { return new V4i(this.z, this.x, this.z, this.w); }
  get zxzo(): V4i { return new V4i(this.z, this.x, this.z, 0); }
  get zxzi(): V4i { return new V4i(this.z, this.x, this.z, 1); }
  get zxwx(): V4i { return new V4i(this.z, this.x, this.w, this.x); }
  get zxwy(): V4i { return new V4i(this.z, this.x, this.w, this.y); }
  get zxwz(): V4i { return new V4i(this.z, this.x, this.w, this.z); }
  get zxww(): V4i { return new V4i(this.z, this.x, this.w, this.w); }
  get zxwo(): V4i { return new V4i(this.z, this.x, this.w, 0); }
  get zxwi(): V4i { return new V4i(this.z, this.x, this.w, 1); }
  get zxox(): V4i { return new V4i(this.z, this.x, 0, this.x); }
  get zxoy(): V4i { return new V4i(this.z, this.x, 0, this.y); }
  get zxoz(): V4i { return new V4i(this.z, this.x, 0, this.z); }
  get zxow(): V4i { return new V4i(this.z, this.x, 0, this.w); }
  get zxoo(): V4i { return new V4i(this.z, this.x, 0, 0); }
  get zxoi(): V4i { return new V4i(this.z, this.x, 0, 1); }
  get zxix(): V4i { return new V4i(this.z, this.x, 1, this.x); }
  get zxiy(): V4i { return new V4i(this.z, this.x, 1, this.y); }
  get zxiz(): V4i { return new V4i(this.z, this.x, 1, this.z); }
  get zxiw(): V4i { return new V4i(this.z, this.x, 1, this.w); }
  get zxio(): V4i { return new V4i(this.z, this.x, 1, 0); }
  get zxii(): V4i { return new V4i(this.z, this.x, 1, 1); }
  get zyxx(): V4i { return new V4i(this.z, this.y, this.x, this.x); }
  get zyxy(): V4i { return new V4i(this.z, this.y, this.x, this.y); }
  get zyxz(): V4i { return new V4i(this.z, this.y, this.x, this.z); }
  get zyxw(): V4i { return new V4i(this.z, this.y, this.x, this.w); }
  get zyxo(): V4i { return new V4i(this.z, this.y, this.x, 0); }
  get zyxi(): V4i { return new V4i(this.z, this.y, this.x, 1); }
  get zyyx(): V4i { return new V4i(this.z, this.y, this.y, this.x); }
  get zyyy(): V4i { return new V4i(this.z, this.y, this.y, this.y); }
  get zyyz(): V4i { return new V4i(this.z, this.y, this.y, this.z); }
  get zyyw(): V4i { return new V4i(this.z, this.y, this.y, this.w); }
  get zyyo(): V4i { return new V4i(this.z, this.y, this.y, 0); }
  get zyyi(): V4i { return new V4i(this.z, this.y, this.y, 1); }
  get zyzx(): V4i { return new V4i(this.z, this.y, this.z, this.x); }
  get zyzy(): V4i { return new V4i(this.z, this.y, this.z, this.y); }
  get zyzz(): V4i { return new V4i(this.z, this.y, this.z, this.z); }
  get zyzw(): V4i { return new V4i(this.z, this.y, this.z, this.w); }
  get zyzo(): V4i { return new V4i(this.z, this.y, this.z, 0); }
  get zyzi(): V4i { return new V4i(this.z, this.y, this.z, 1); }
  get zywx(): V4i { return new V4i(this.z, this.y, this.w, this.x); }
  get zywy(): V4i { return new V4i(this.z, this.y, this.w, this.y); }
  get zywz(): V4i { return new V4i(this.z, this.y, this.w, this.z); }
  get zyww(): V4i { return new V4i(this.z, this.y, this.w, this.w); }
  get zywo(): V4i { return new V4i(this.z, this.y, this.w, 0); }
  get zywi(): V4i { return new V4i(this.z, this.y, this.w, 1); }
  get zyox(): V4i { return new V4i(this.z, this.y, 0, this.x); }
  get zyoy(): V4i { return new V4i(this.z, this.y, 0, this.y); }
  get zyoz(): V4i { return new V4i(this.z, this.y, 0, this.z); }
  get zyow(): V4i { return new V4i(this.z, this.y, 0, this.w); }
  get zyoo(): V4i { return new V4i(this.z, this.y, 0, 0); }
  get zyoi(): V4i { return new V4i(this.z, this.y, 0, 1); }
  get zyix(): V4i { return new V4i(this.z, this.y, 1, this.x); }
  get zyiy(): V4i { return new V4i(this.z, this.y, 1, this.y); }
  get zyiz(): V4i { return new V4i(this.z, this.y, 1, this.z); }
  get zyiw(): V4i { return new V4i(this.z, this.y, 1, this.w); }
  get zyio(): V4i { return new V4i(this.z, this.y, 1, 0); }
  get zyii(): V4i { return new V4i(this.z, this.y, 1, 1); }
  get zzxx(): V4i { return new V4i(this.z, this.z, this.x, this.x); }
  get zzxy(): V4i { return new V4i(this.z, this.z, this.x, this.y); }
  get zzxz(): V4i { return new V4i(this.z, this.z, this.x, this.z); }
  get zzxw(): V4i { return new V4i(this.z, this.z, this.x, this.w); }
  get zzxo(): V4i { return new V4i(this.z, this.z, this.x, 0); }
  get zzxi(): V4i { return new V4i(this.z, this.z, this.x, 1); }
  get zzyx(): V4i { return new V4i(this.z, this.z, this.y, this.x); }
  get zzyy(): V4i { return new V4i(this.z, this.z, this.y, this.y); }
  get zzyz(): V4i { return new V4i(this.z, this.z, this.y, this.z); }
  get zzyw(): V4i { return new V4i(this.z, this.z, this.y, this.w); }
  get zzyo(): V4i { return new V4i(this.z, this.z, this.y, 0); }
  get zzyi(): V4i { return new V4i(this.z, this.z, this.y, 1); }
  get zzzx(): V4i { return new V4i(this.z, this.z, this.z, this.x); }
  get zzzy(): V4i { return new V4i(this.z, this.z, this.z, this.y); }
  get zzzz(): V4i { return new V4i(this.z, this.z, this.z, this.z); }
  get zzzw(): V4i { return new V4i(this.z, this.z, this.z, this.w); }
  get zzzo(): V4i { return new V4i(this.z, this.z, this.z, 0); }
  get zzzi(): V4i { return new V4i(this.z, this.z, this.z, 1); }
  get zzwx(): V4i { return new V4i(this.z, this.z, this.w, this.x); }
  get zzwy(): V4i { return new V4i(this.z, this.z, this.w, this.y); }
  get zzwz(): V4i { return new V4i(this.z, this.z, this.w, this.z); }
  get zzww(): V4i { return new V4i(this.z, this.z, this.w, this.w); }
  get zzwo(): V4i { return new V4i(this.z, this.z, this.w, 0); }
  get zzwi(): V4i { return new V4i(this.z, this.z, this.w, 1); }
  get zzox(): V4i { return new V4i(this.z, this.z, 0, this.x); }
  get zzoy(): V4i { return new V4i(this.z, this.z, 0, this.y); }
  get zzoz(): V4i { return new V4i(this.z, this.z, 0, this.z); }
  get zzow(): V4i { return new V4i(this.z, this.z, 0, this.w); }
  get zzoo(): V4i { return new V4i(this.z, this.z, 0, 0); }
  get zzoi(): V4i { return new V4i(this.z, this.z, 0, 1); }
  get zzix(): V4i { return new V4i(this.z, this.z, 1, this.x); }
  get zziy(): V4i { return new V4i(this.z, this.z, 1, this.y); }
  get zziz(): V4i { return new V4i(this.z, this.z, 1, this.z); }
  get zziw(): V4i { return new V4i(this.z, this.z, 1, this.w); }
  get zzio(): V4i { return new V4i(this.z, this.z, 1, 0); }
  get zzii(): V4i { return new V4i(this.z, this.z, 1, 1); }
  get zwxx(): V4i { return new V4i(this.z, this.w, this.x, this.x); }
  get zwxy(): V4i { return new V4i(this.z, this.w, this.x, this.y); }
  get zwxz(): V4i { return new V4i(this.z, this.w, this.x, this.z); }
  get zwxw(): V4i { return new V4i(this.z, this.w, this.x, this.w); }
  get zwxo(): V4i { return new V4i(this.z, this.w, this.x, 0); }
  get zwxi(): V4i { return new V4i(this.z, this.w, this.x, 1); }
  get zwyx(): V4i { return new V4i(this.z, this.w, this.y, this.x); }
  get zwyy(): V4i { return new V4i(this.z, this.w, this.y, this.y); }
  get zwyz(): V4i { return new V4i(this.z, this.w, this.y, this.z); }
  get zwyw(): V4i { return new V4i(this.z, this.w, this.y, this.w); }
  get zwyo(): V4i { return new V4i(this.z, this.w, this.y, 0); }
  get zwyi(): V4i { return new V4i(this.z, this.w, this.y, 1); }
  get zwzx(): V4i { return new V4i(this.z, this.w, this.z, this.x); }
  get zwzy(): V4i { return new V4i(this.z, this.w, this.z, this.y); }
  get zwzz(): V4i { return new V4i(this.z, this.w, this.z, this.z); }
  get zwzw(): V4i { return new V4i(this.z, this.w, this.z, this.w); }
  get zwzo(): V4i { return new V4i(this.z, this.w, this.z, 0); }
  get zwzi(): V4i { return new V4i(this.z, this.w, this.z, 1); }
  get zwwx(): V4i { return new V4i(this.z, this.w, this.w, this.x); }
  get zwwy(): V4i { return new V4i(this.z, this.w, this.w, this.y); }
  get zwwz(): V4i { return new V4i(this.z, this.w, this.w, this.z); }
  get zwww(): V4i { return new V4i(this.z, this.w, this.w, this.w); }
  get zwwo(): V4i { return new V4i(this.z, this.w, this.w, 0); }
  get zwwi(): V4i { return new V4i(this.z, this.w, this.w, 1); }
  get zwox(): V4i { return new V4i(this.z, this.w, 0, this.x); }
  get zwoy(): V4i { return new V4i(this.z, this.w, 0, this.y); }
  get zwoz(): V4i { return new V4i(this.z, this.w, 0, this.z); }
  get zwow(): V4i { return new V4i(this.z, this.w, 0, this.w); }
  get zwoo(): V4i { return new V4i(this.z, this.w, 0, 0); }
  get zwoi(): V4i { return new V4i(this.z, this.w, 0, 1); }
  get zwix(): V4i { return new V4i(this.z, this.w, 1, this.x); }
  get zwiy(): V4i { return new V4i(this.z, this.w, 1, this.y); }
  get zwiz(): V4i { return new V4i(this.z, this.w, 1, this.z); }
  get zwiw(): V4i { return new V4i(this.z, this.w, 1, this.w); }
  get zwio(): V4i { return new V4i(this.z, this.w, 1, 0); }
  get zwii(): V4i { return new V4i(this.z, this.w, 1, 1); }
  get zoxx(): V4i { return new V4i(this.z, 0, this.x, this.x); }
  get zoxy(): V4i { return new V4i(this.z, 0, this.x, this.y); }
  get zoxz(): V4i { return new V4i(this.z, 0, this.x, this.z); }
  get zoxw(): V4i { return new V4i(this.z, 0, this.x, this.w); }
  get zoxo(): V4i { return new V4i(this.z, 0, this.x, 0); }
  get zoxi(): V4i { return new V4i(this.z, 0, this.x, 1); }
  get zoyx(): V4i { return new V4i(this.z, 0, this.y, this.x); }
  get zoyy(): V4i { return new V4i(this.z, 0, this.y, this.y); }
  get zoyz(): V4i { return new V4i(this.z, 0, this.y, this.z); }
  get zoyw(): V4i { return new V4i(this.z, 0, this.y, this.w); }
  get zoyo(): V4i { return new V4i(this.z, 0, this.y, 0); }
  get zoyi(): V4i { return new V4i(this.z, 0, this.y, 1); }
  get zozx(): V4i { return new V4i(this.z, 0, this.z, this.x); }
  get zozy(): V4i { return new V4i(this.z, 0, this.z, this.y); }
  get zozz(): V4i { return new V4i(this.z, 0, this.z, this.z); }
  get zozw(): V4i { return new V4i(this.z, 0, this.z, this.w); }
  get zozo(): V4i { return new V4i(this.z, 0, this.z, 0); }
  get zozi(): V4i { return new V4i(this.z, 0, this.z, 1); }
  get zowx(): V4i { return new V4i(this.z, 0, this.w, this.x); }
  get zowy(): V4i { return new V4i(this.z, 0, this.w, this.y); }
  get zowz(): V4i { return new V4i(this.z, 0, this.w, this.z); }
  get zoww(): V4i { return new V4i(this.z, 0, this.w, this.w); }
  get zowo(): V4i { return new V4i(this.z, 0, this.w, 0); }
  get zowi(): V4i { return new V4i(this.z, 0, this.w, 1); }
  get zoox(): V4i { return new V4i(this.z, 0, 0, this.x); }
  get zooy(): V4i { return new V4i(this.z, 0, 0, this.y); }
  get zooz(): V4i { return new V4i(this.z, 0, 0, this.z); }
  get zoow(): V4i { return new V4i(this.z, 0, 0, this.w); }
  get zooo(): V4i { return new V4i(this.z, 0, 0, 0); }
  get zooi(): V4i { return new V4i(this.z, 0, 0, 1); }
  get zoix(): V4i { return new V4i(this.z, 0, 1, this.x); }
  get zoiy(): V4i { return new V4i(this.z, 0, 1, this.y); }
  get zoiz(): V4i { return new V4i(this.z, 0, 1, this.z); }
  get zoiw(): V4i { return new V4i(this.z, 0, 1, this.w); }
  get zoio(): V4i { return new V4i(this.z, 0, 1, 0); }
  get zoii(): V4i { return new V4i(this.z, 0, 1, 1); }
  get zixx(): V4i { return new V4i(this.z, 1, this.x, this.x); }
  get zixy(): V4i { return new V4i(this.z, 1, this.x, this.y); }
  get zixz(): V4i { return new V4i(this.z, 1, this.x, this.z); }
  get zixw(): V4i { return new V4i(this.z, 1, this.x, this.w); }
  get zixo(): V4i { return new V4i(this.z, 1, this.x, 0); }
  get zixi(): V4i { return new V4i(this.z, 1, this.x, 1); }
  get ziyx(): V4i { return new V4i(this.z, 1, this.y, this.x); }
  get ziyy(): V4i { return new V4i(this.z, 1, this.y, this.y); }
  get ziyz(): V4i { return new V4i(this.z, 1, this.y, this.z); }
  get ziyw(): V4i { return new V4i(this.z, 1, this.y, this.w); }
  get ziyo(): V4i { return new V4i(this.z, 1, this.y, 0); }
  get ziyi(): V4i { return new V4i(this.z, 1, this.y, 1); }
  get zizx(): V4i { return new V4i(this.z, 1, this.z, this.x); }
  get zizy(): V4i { return new V4i(this.z, 1, this.z, this.y); }
  get zizz(): V4i { return new V4i(this.z, 1, this.z, this.z); }
  get zizw(): V4i { return new V4i(this.z, 1, this.z, this.w); }
  get zizo(): V4i { return new V4i(this.z, 1, this.z, 0); }
  get zizi(): V4i { return new V4i(this.z, 1, this.z, 1); }
  get ziwx(): V4i { return new V4i(this.z, 1, this.w, this.x); }
  get ziwy(): V4i { return new V4i(this.z, 1, this.w, this.y); }
  get ziwz(): V4i { return new V4i(this.z, 1, this.w, this.z); }
  get ziww(): V4i { return new V4i(this.z, 1, this.w, this.w); }
  get ziwo(): V4i { return new V4i(this.z, 1, this.w, 0); }
  get ziwi(): V4i { return new V4i(this.z, 1, this.w, 1); }
  get ziox(): V4i { return new V4i(this.z, 1, 0, this.x); }
  get zioy(): V4i { return new V4i(this.z, 1, 0, this.y); }
  get zioz(): V4i { return new V4i(this.z, 1, 0, this.z); }
  get ziow(): V4i { return new V4i(this.z, 1, 0, this.w); }
  get zioo(): V4i { return new V4i(this.z, 1, 0, 0); }
  get zioi(): V4i { return new V4i(this.z, 1, 0, 1); }
  get ziix(): V4i { return new V4i(this.z, 1, 1, this.x); }
  get ziiy(): V4i { return new V4i(this.z, 1, 1, this.y); }
  get ziiz(): V4i { return new V4i(this.z, 1, 1, this.z); }
  get ziiw(): V4i { return new V4i(this.z, 1, 1, this.w); }
  get ziio(): V4i { return new V4i(this.z, 1, 1, 0); }
  get ziii(): V4i { return new V4i(this.z, 1, 1, 1); }
  get wxxx(): V4i { return new V4i(this.w, this.x, this.x, this.x); }
  get wxxy(): V4i { return new V4i(this.w, this.x, this.x, this.y); }
  get wxxz(): V4i { return new V4i(this.w, this.x, this.x, this.z); }
  get wxxw(): V4i { return new V4i(this.w, this.x, this.x, this.w); }
  get wxxo(): V4i { return new V4i(this.w, this.x, this.x, 0); }
  get wxxi(): V4i { return new V4i(this.w, this.x, this.x, 1); }
  get wxyx(): V4i { return new V4i(this.w, this.x, this.y, this.x); }
  get wxyy(): V4i { return new V4i(this.w, this.x, this.y, this.y); }
  get wxyz(): V4i { return new V4i(this.w, this.x, this.y, this.z); }
  get wxyw(): V4i { return new V4i(this.w, this.x, this.y, this.w); }
  get wxyo(): V4i { return new V4i(this.w, this.x, this.y, 0); }
  get wxyi(): V4i { return new V4i(this.w, this.x, this.y, 1); }
  get wxzx(): V4i { return new V4i(this.w, this.x, this.z, this.x); }
  get wxzy(): V4i { return new V4i(this.w, this.x, this.z, this.y); }
  get wxzz(): V4i { return new V4i(this.w, this.x, this.z, this.z); }
  get wxzw(): V4i { return new V4i(this.w, this.x, this.z, this.w); }
  get wxzo(): V4i { return new V4i(this.w, this.x, this.z, 0); }
  get wxzi(): V4i { return new V4i(this.w, this.x, this.z, 1); }
  get wxwx(): V4i { return new V4i(this.w, this.x, this.w, this.x); }
  get wxwy(): V4i { return new V4i(this.w, this.x, this.w, this.y); }
  get wxwz(): V4i { return new V4i(this.w, this.x, this.w, this.z); }
  get wxww(): V4i { return new V4i(this.w, this.x, this.w, this.w); }
  get wxwo(): V4i { return new V4i(this.w, this.x, this.w, 0); }
  get wxwi(): V4i { return new V4i(this.w, this.x, this.w, 1); }
  get wxox(): V4i { return new V4i(this.w, this.x, 0, this.x); }
  get wxoy(): V4i { return new V4i(this.w, this.x, 0, this.y); }
  get wxoz(): V4i { return new V4i(this.w, this.x, 0, this.z); }
  get wxow(): V4i { return new V4i(this.w, this.x, 0, this.w); }
  get wxoo(): V4i { return new V4i(this.w, this.x, 0, 0); }
  get wxoi(): V4i { return new V4i(this.w, this.x, 0, 1); }
  get wxix(): V4i { return new V4i(this.w, this.x, 1, this.x); }
  get wxiy(): V4i { return new V4i(this.w, this.x, 1, this.y); }
  get wxiz(): V4i { return new V4i(this.w, this.x, 1, this.z); }
  get wxiw(): V4i { return new V4i(this.w, this.x, 1, this.w); }
  get wxio(): V4i { return new V4i(this.w, this.x, 1, 0); }
  get wxii(): V4i { return new V4i(this.w, this.x, 1, 1); }
  get wyxx(): V4i { return new V4i(this.w, this.y, this.x, this.x); }
  get wyxy(): V4i { return new V4i(this.w, this.y, this.x, this.y); }
  get wyxz(): V4i { return new V4i(this.w, this.y, this.x, this.z); }
  get wyxw(): V4i { return new V4i(this.w, this.y, this.x, this.w); }
  get wyxo(): V4i { return new V4i(this.w, this.y, this.x, 0); }
  get wyxi(): V4i { return new V4i(this.w, this.y, this.x, 1); }
  get wyyx(): V4i { return new V4i(this.w, this.y, this.y, this.x); }
  get wyyy(): V4i { return new V4i(this.w, this.y, this.y, this.y); }
  get wyyz(): V4i { return new V4i(this.w, this.y, this.y, this.z); }
  get wyyw(): V4i { return new V4i(this.w, this.y, this.y, this.w); }
  get wyyo(): V4i { return new V4i(this.w, this.y, this.y, 0); }
  get wyyi(): V4i { return new V4i(this.w, this.y, this.y, 1); }
  get wyzx(): V4i { return new V4i(this.w, this.y, this.z, this.x); }
  get wyzy(): V4i { return new V4i(this.w, this.y, this.z, this.y); }
  get wyzz(): V4i { return new V4i(this.w, this.y, this.z, this.z); }
  get wyzw(): V4i { return new V4i(this.w, this.y, this.z, this.w); }
  get wyzo(): V4i { return new V4i(this.w, this.y, this.z, 0); }
  get wyzi(): V4i { return new V4i(this.w, this.y, this.z, 1); }
  get wywx(): V4i { return new V4i(this.w, this.y, this.w, this.x); }
  get wywy(): V4i { return new V4i(this.w, this.y, this.w, this.y); }
  get wywz(): V4i { return new V4i(this.w, this.y, this.w, this.z); }
  get wyww(): V4i { return new V4i(this.w, this.y, this.w, this.w); }
  get wywo(): V4i { return new V4i(this.w, this.y, this.w, 0); }
  get wywi(): V4i { return new V4i(this.w, this.y, this.w, 1); }
  get wyox(): V4i { return new V4i(this.w, this.y, 0, this.x); }
  get wyoy(): V4i { return new V4i(this.w, this.y, 0, this.y); }
  get wyoz(): V4i { return new V4i(this.w, this.y, 0, this.z); }
  get wyow(): V4i { return new V4i(this.w, this.y, 0, this.w); }
  get wyoo(): V4i { return new V4i(this.w, this.y, 0, 0); }
  get wyoi(): V4i { return new V4i(this.w, this.y, 0, 1); }
  get wyix(): V4i { return new V4i(this.w, this.y, 1, this.x); }
  get wyiy(): V4i { return new V4i(this.w, this.y, 1, this.y); }
  get wyiz(): V4i { return new V4i(this.w, this.y, 1, this.z); }
  get wyiw(): V4i { return new V4i(this.w, this.y, 1, this.w); }
  get wyio(): V4i { return new V4i(this.w, this.y, 1, 0); }
  get wyii(): V4i { return new V4i(this.w, this.y, 1, 1); }
  get wzxx(): V4i { return new V4i(this.w, this.z, this.x, this.x); }
  get wzxy(): V4i { return new V4i(this.w, this.z, this.x, this.y); }
  get wzxz(): V4i { return new V4i(this.w, this.z, this.x, this.z); }
  get wzxw(): V4i { return new V4i(this.w, this.z, this.x, this.w); }
  get wzxo(): V4i { return new V4i(this.w, this.z, this.x, 0); }
  get wzxi(): V4i { return new V4i(this.w, this.z, this.x, 1); }
  get wzyx(): V4i { return new V4i(this.w, this.z, this.y, this.x); }
  get wzyy(): V4i { return new V4i(this.w, this.z, this.y, this.y); }
  get wzyz(): V4i { return new V4i(this.w, this.z, this.y, this.z); }
  get wzyw(): V4i { return new V4i(this.w, this.z, this.y, this.w); }
  get wzyo(): V4i { return new V4i(this.w, this.z, this.y, 0); }
  get wzyi(): V4i { return new V4i(this.w, this.z, this.y, 1); }
  get wzzx(): V4i { return new V4i(this.w, this.z, this.z, this.x); }
  get wzzy(): V4i { return new V4i(this.w, this.z, this.z, this.y); }
  get wzzz(): V4i { return new V4i(this.w, this.z, this.z, this.z); }
  get wzzw(): V4i { return new V4i(this.w, this.z, this.z, this.w); }
  get wzzo(): V4i { return new V4i(this.w, this.z, this.z, 0); }
  get wzzi(): V4i { return new V4i(this.w, this.z, this.z, 1); }
  get wzwx(): V4i { return new V4i(this.w, this.z, this.w, this.x); }
  get wzwy(): V4i { return new V4i(this.w, this.z, this.w, this.y); }
  get wzwz(): V4i { return new V4i(this.w, this.z, this.w, this.z); }
  get wzww(): V4i { return new V4i(this.w, this.z, this.w, this.w); }
  get wzwo(): V4i { return new V4i(this.w, this.z, this.w, 0); }
  get wzwi(): V4i { return new V4i(this.w, this.z, this.w, 1); }
  get wzox(): V4i { return new V4i(this.w, this.z, 0, this.x); }
  get wzoy(): V4i { return new V4i(this.w, this.z, 0, this.y); }
  get wzoz(): V4i { return new V4i(this.w, this.z, 0, this.z); }
  get wzow(): V4i { return new V4i(this.w, this.z, 0, this.w); }
  get wzoo(): V4i { return new V4i(this.w, this.z, 0, 0); }
  get wzoi(): V4i { return new V4i(this.w, this.z, 0, 1); }
  get wzix(): V4i { return new V4i(this.w, this.z, 1, this.x); }
  get wziy(): V4i { return new V4i(this.w, this.z, 1, this.y); }
  get wziz(): V4i { return new V4i(this.w, this.z, 1, this.z); }
  get wziw(): V4i { return new V4i(this.w, this.z, 1, this.w); }
  get wzio(): V4i { return new V4i(this.w, this.z, 1, 0); }
  get wzii(): V4i { return new V4i(this.w, this.z, 1, 1); }
  get wwxx(): V4i { return new V4i(this.w, this.w, this.x, this.x); }
  get wwxy(): V4i { return new V4i(this.w, this.w, this.x, this.y); }
  get wwxz(): V4i { return new V4i(this.w, this.w, this.x, this.z); }
  get wwxw(): V4i { return new V4i(this.w, this.w, this.x, this.w); }
  get wwxo(): V4i { return new V4i(this.w, this.w, this.x, 0); }
  get wwxi(): V4i { return new V4i(this.w, this.w, this.x, 1); }
  get wwyx(): V4i { return new V4i(this.w, this.w, this.y, this.x); }
  get wwyy(): V4i { return new V4i(this.w, this.w, this.y, this.y); }
  get wwyz(): V4i { return new V4i(this.w, this.w, this.y, this.z); }
  get wwyw(): V4i { return new V4i(this.w, this.w, this.y, this.w); }
  get wwyo(): V4i { return new V4i(this.w, this.w, this.y, 0); }
  get wwyi(): V4i { return new V4i(this.w, this.w, this.y, 1); }
  get wwzx(): V4i { return new V4i(this.w, this.w, this.z, this.x); }
  get wwzy(): V4i { return new V4i(this.w, this.w, this.z, this.y); }
  get wwzz(): V4i { return new V4i(this.w, this.w, this.z, this.z); }
  get wwzw(): V4i { return new V4i(this.w, this.w, this.z, this.w); }
  get wwzo(): V4i { return new V4i(this.w, this.w, this.z, 0); }
  get wwzi(): V4i { return new V4i(this.w, this.w, this.z, 1); }
  get wwwx(): V4i { return new V4i(this.w, this.w, this.w, this.x); }
  get wwwy(): V4i { return new V4i(this.w, this.w, this.w, this.y); }
  get wwwz(): V4i { return new V4i(this.w, this.w, this.w, this.z); }
  get wwww(): V4i { return new V4i(this.w, this.w, this.w, this.w); }
  get wwwo(): V4i { return new V4i(this.w, this.w, this.w, 0); }
  get wwwi(): V4i { return new V4i(this.w, this.w, this.w, 1); }
  get wwox(): V4i { return new V4i(this.w, this.w, 0, this.x); }
  get wwoy(): V4i { return new V4i(this.w, this.w, 0, this.y); }
  get wwoz(): V4i { return new V4i(this.w, this.w, 0, this.z); }
  get wwow(): V4i { return new V4i(this.w, this.w, 0, this.w); }
  get wwoo(): V4i { return new V4i(this.w, this.w, 0, 0); }
  get wwoi(): V4i { return new V4i(this.w, this.w, 0, 1); }
  get wwix(): V4i { return new V4i(this.w, this.w, 1, this.x); }
  get wwiy(): V4i { return new V4i(this.w, this.w, 1, this.y); }
  get wwiz(): V4i { return new V4i(this.w, this.w, 1, this.z); }
  get wwiw(): V4i { return new V4i(this.w, this.w, 1, this.w); }
  get wwio(): V4i { return new V4i(this.w, this.w, 1, 0); }
  get wwii(): V4i { return new V4i(this.w, this.w, 1, 1); }
  get woxx(): V4i { return new V4i(this.w, 0, this.x, this.x); }
  get woxy(): V4i { return new V4i(this.w, 0, this.x, this.y); }
  get woxz(): V4i { return new V4i(this.w, 0, this.x, this.z); }
  get woxw(): V4i { return new V4i(this.w, 0, this.x, this.w); }
  get woxo(): V4i { return new V4i(this.w, 0, this.x, 0); }
  get woxi(): V4i { return new V4i(this.w, 0, this.x, 1); }
  get woyx(): V4i { return new V4i(this.w, 0, this.y, this.x); }
  get woyy(): V4i { return new V4i(this.w, 0, this.y, this.y); }
  get woyz(): V4i { return new V4i(this.w, 0, this.y, this.z); }
  get woyw(): V4i { return new V4i(this.w, 0, this.y, this.w); }
  get woyo(): V4i { return new V4i(this.w, 0, this.y, 0); }
  get woyi(): V4i { return new V4i(this.w, 0, this.y, 1); }
  get wozx(): V4i { return new V4i(this.w, 0, this.z, this.x); }
  get wozy(): V4i { return new V4i(this.w, 0, this.z, this.y); }
  get wozz(): V4i { return new V4i(this.w, 0, this.z, this.z); }
  get wozw(): V4i { return new V4i(this.w, 0, this.z, this.w); }
  get wozo(): V4i { return new V4i(this.w, 0, this.z, 0); }
  get wozi(): V4i { return new V4i(this.w, 0, this.z, 1); }
  get wowx(): V4i { return new V4i(this.w, 0, this.w, this.x); }
  get wowy(): V4i { return new V4i(this.w, 0, this.w, this.y); }
  get wowz(): V4i { return new V4i(this.w, 0, this.w, this.z); }
  get woww(): V4i { return new V4i(this.w, 0, this.w, this.w); }
  get wowo(): V4i { return new V4i(this.w, 0, this.w, 0); }
  get wowi(): V4i { return new V4i(this.w, 0, this.w, 1); }
  get woox(): V4i { return new V4i(this.w, 0, 0, this.x); }
  get wooy(): V4i { return new V4i(this.w, 0, 0, this.y); }
  get wooz(): V4i { return new V4i(this.w, 0, 0, this.z); }
  get woow(): V4i { return new V4i(this.w, 0, 0, this.w); }
  get wooo(): V4i { return new V4i(this.w, 0, 0, 0); }
  get wooi(): V4i { return new V4i(this.w, 0, 0, 1); }
  get woix(): V4i { return new V4i(this.w, 0, 1, this.x); }
  get woiy(): V4i { return new V4i(this.w, 0, 1, this.y); }
  get woiz(): V4i { return new V4i(this.w, 0, 1, this.z); }
  get woiw(): V4i { return new V4i(this.w, 0, 1, this.w); }
  get woio(): V4i { return new V4i(this.w, 0, 1, 0); }
  get woii(): V4i { return new V4i(this.w, 0, 1, 1); }
  get wixx(): V4i { return new V4i(this.w, 1, this.x, this.x); }
  get wixy(): V4i { return new V4i(this.w, 1, this.x, this.y); }
  get wixz(): V4i { return new V4i(this.w, 1, this.x, this.z); }
  get wixw(): V4i { return new V4i(this.w, 1, this.x, this.w); }
  get wixo(): V4i { return new V4i(this.w, 1, this.x, 0); }
  get wixi(): V4i { return new V4i(this.w, 1, this.x, 1); }
  get wiyx(): V4i { return new V4i(this.w, 1, this.y, this.x); }
  get wiyy(): V4i { return new V4i(this.w, 1, this.y, this.y); }
  get wiyz(): V4i { return new V4i(this.w, 1, this.y, this.z); }
  get wiyw(): V4i { return new V4i(this.w, 1, this.y, this.w); }
  get wiyo(): V4i { return new V4i(this.w, 1, this.y, 0); }
  get wiyi(): V4i { return new V4i(this.w, 1, this.y, 1); }
  get wizx(): V4i { return new V4i(this.w, 1, this.z, this.x); }
  get wizy(): V4i { return new V4i(this.w, 1, this.z, this.y); }
  get wizz(): V4i { return new V4i(this.w, 1, this.z, this.z); }
  get wizw(): V4i { return new V4i(this.w, 1, this.z, this.w); }
  get wizo(): V4i { return new V4i(this.w, 1, this.z, 0); }
  get wizi(): V4i { return new V4i(this.w, 1, this.z, 1); }
  get wiwx(): V4i { return new V4i(this.w, 1, this.w, this.x); }
  get wiwy(): V4i { return new V4i(this.w, 1, this.w, this.y); }
  get wiwz(): V4i { return new V4i(this.w, 1, this.w, this.z); }
  get wiww(): V4i { return new V4i(this.w, 1, this.w, this.w); }
  get wiwo(): V4i { return new V4i(this.w, 1, this.w, 0); }
  get wiwi(): V4i { return new V4i(this.w, 1, this.w, 1); }
  get wiox(): V4i { return new V4i(this.w, 1, 0, this.x); }
  get wioy(): V4i { return new V4i(this.w, 1, 0, this.y); }
  get wioz(): V4i { return new V4i(this.w, 1, 0, this.z); }
  get wiow(): V4i { return new V4i(this.w, 1, 0, this.w); }
  get wioo(): V4i { return new V4i(this.w, 1, 0, 0); }
  get wioi(): V4i { return new V4i(this.w, 1, 0, 1); }
  get wiix(): V4i { return new V4i(this.w, 1, 1, this.x); }
  get wiiy(): V4i { return new V4i(this.w, 1, 1, this.y); }
  get wiiz(): V4i { return new V4i(this.w, 1, 1, this.z); }
  get wiiw(): V4i { return new V4i(this.w, 1, 1, this.w); }
  get wiio(): V4i { return new V4i(this.w, 1, 1, 0); }
  get wiii(): V4i { return new V4i(this.w, 1, 1, 1); }
  get oxxx(): V4i { return new V4i(0, this.x, this.x, this.x); }
  get oxxy(): V4i { return new V4i(0, this.x, this.x, this.y); }
  get oxxz(): V4i { return new V4i(0, this.x, this.x, this.z); }
  get oxxw(): V4i { return new V4i(0, this.x, this.x, this.w); }
  get oxxo(): V4i { return new V4i(0, this.x, this.x, 0); }
  get oxxi(): V4i { return new V4i(0, this.x, this.x, 1); }
  get oxyx(): V4i { return new V4i(0, this.x, this.y, this.x); }
  get oxyy(): V4i { return new V4i(0, this.x, this.y, this.y); }
  get oxyz(): V4i { return new V4i(0, this.x, this.y, this.z); }
  get oxyw(): V4i { return new V4i(0, this.x, this.y, this.w); }
  get oxyo(): V4i { return new V4i(0, this.x, this.y, 0); }
  get oxyi(): V4i { return new V4i(0, this.x, this.y, 1); }
  get oxzx(): V4i { return new V4i(0, this.x, this.z, this.x); }
  get oxzy(): V4i { return new V4i(0, this.x, this.z, this.y); }
  get oxzz(): V4i { return new V4i(0, this.x, this.z, this.z); }
  get oxzw(): V4i { return new V4i(0, this.x, this.z, this.w); }
  get oxzo(): V4i { return new V4i(0, this.x, this.z, 0); }
  get oxzi(): V4i { return new V4i(0, this.x, this.z, 1); }
  get oxwx(): V4i { return new V4i(0, this.x, this.w, this.x); }
  get oxwy(): V4i { return new V4i(0, this.x, this.w, this.y); }
  get oxwz(): V4i { return new V4i(0, this.x, this.w, this.z); }
  get oxww(): V4i { return new V4i(0, this.x, this.w, this.w); }
  get oxwo(): V4i { return new V4i(0, this.x, this.w, 0); }
  get oxwi(): V4i { return new V4i(0, this.x, this.w, 1); }
  get oxox(): V4i { return new V4i(0, this.x, 0, this.x); }
  get oxoy(): V4i { return new V4i(0, this.x, 0, this.y); }
  get oxoz(): V4i { return new V4i(0, this.x, 0, this.z); }
  get oxow(): V4i { return new V4i(0, this.x, 0, this.w); }
  get oxoo(): V4i { return new V4i(0, this.x, 0, 0); }
  get oxoi(): V4i { return new V4i(0, this.x, 0, 1); }
  get oxix(): V4i { return new V4i(0, this.x, 1, this.x); }
  get oxiy(): V4i { return new V4i(0, this.x, 1, this.y); }
  get oxiz(): V4i { return new V4i(0, this.x, 1, this.z); }
  get oxiw(): V4i { return new V4i(0, this.x, 1, this.w); }
  get oxio(): V4i { return new V4i(0, this.x, 1, 0); }
  get oxii(): V4i { return new V4i(0, this.x, 1, 1); }
  get oyxx(): V4i { return new V4i(0, this.y, this.x, this.x); }
  get oyxy(): V4i { return new V4i(0, this.y, this.x, this.y); }
  get oyxz(): V4i { return new V4i(0, this.y, this.x, this.z); }
  get oyxw(): V4i { return new V4i(0, this.y, this.x, this.w); }
  get oyxo(): V4i { return new V4i(0, this.y, this.x, 0); }
  get oyxi(): V4i { return new V4i(0, this.y, this.x, 1); }
  get oyyx(): V4i { return new V4i(0, this.y, this.y, this.x); }
  get oyyy(): V4i { return new V4i(0, this.y, this.y, this.y); }
  get oyyz(): V4i { return new V4i(0, this.y, this.y, this.z); }
  get oyyw(): V4i { return new V4i(0, this.y, this.y, this.w); }
  get oyyo(): V4i { return new V4i(0, this.y, this.y, 0); }
  get oyyi(): V4i { return new V4i(0, this.y, this.y, 1); }
  get oyzx(): V4i { return new V4i(0, this.y, this.z, this.x); }
  get oyzy(): V4i { return new V4i(0, this.y, this.z, this.y); }
  get oyzz(): V4i { return new V4i(0, this.y, this.z, this.z); }
  get oyzw(): V4i { return new V4i(0, this.y, this.z, this.w); }
  get oyzo(): V4i { return new V4i(0, this.y, this.z, 0); }
  get oyzi(): V4i { return new V4i(0, this.y, this.z, 1); }
  get oywx(): V4i { return new V4i(0, this.y, this.w, this.x); }
  get oywy(): V4i { return new V4i(0, this.y, this.w, this.y); }
  get oywz(): V4i { return new V4i(0, this.y, this.w, this.z); }
  get oyww(): V4i { return new V4i(0, this.y, this.w, this.w); }
  get oywo(): V4i { return new V4i(0, this.y, this.w, 0); }
  get oywi(): V4i { return new V4i(0, this.y, this.w, 1); }
  get oyox(): V4i { return new V4i(0, this.y, 0, this.x); }
  get oyoy(): V4i { return new V4i(0, this.y, 0, this.y); }
  get oyoz(): V4i { return new V4i(0, this.y, 0, this.z); }
  get oyow(): V4i { return new V4i(0, this.y, 0, this.w); }
  get oyoo(): V4i { return new V4i(0, this.y, 0, 0); }
  get oyoi(): V4i { return new V4i(0, this.y, 0, 1); }
  get oyix(): V4i { return new V4i(0, this.y, 1, this.x); }
  get oyiy(): V4i { return new V4i(0, this.y, 1, this.y); }
  get oyiz(): V4i { return new V4i(0, this.y, 1, this.z); }
  get oyiw(): V4i { return new V4i(0, this.y, 1, this.w); }
  get oyio(): V4i { return new V4i(0, this.y, 1, 0); }
  get oyii(): V4i { return new V4i(0, this.y, 1, 1); }
  get ozxx(): V4i { return new V4i(0, this.z, this.x, this.x); }
  get ozxy(): V4i { return new V4i(0, this.z, this.x, this.y); }
  get ozxz(): V4i { return new V4i(0, this.z, this.x, this.z); }
  get ozxw(): V4i { return new V4i(0, this.z, this.x, this.w); }
  get ozxo(): V4i { return new V4i(0, this.z, this.x, 0); }
  get ozxi(): V4i { return new V4i(0, this.z, this.x, 1); }
  get ozyx(): V4i { return new V4i(0, this.z, this.y, this.x); }
  get ozyy(): V4i { return new V4i(0, this.z, this.y, this.y); }
  get ozyz(): V4i { return new V4i(0, this.z, this.y, this.z); }
  get ozyw(): V4i { return new V4i(0, this.z, this.y, this.w); }
  get ozyo(): V4i { return new V4i(0, this.z, this.y, 0); }
  get ozyi(): V4i { return new V4i(0, this.z, this.y, 1); }
  get ozzx(): V4i { return new V4i(0, this.z, this.z, this.x); }
  get ozzy(): V4i { return new V4i(0, this.z, this.z, this.y); }
  get ozzz(): V4i { return new V4i(0, this.z, this.z, this.z); }
  get ozzw(): V4i { return new V4i(0, this.z, this.z, this.w); }
  get ozzo(): V4i { return new V4i(0, this.z, this.z, 0); }
  get ozzi(): V4i { return new V4i(0, this.z, this.z, 1); }
  get ozwx(): V4i { return new V4i(0, this.z, this.w, this.x); }
  get ozwy(): V4i { return new V4i(0, this.z, this.w, this.y); }
  get ozwz(): V4i { return new V4i(0, this.z, this.w, this.z); }
  get ozww(): V4i { return new V4i(0, this.z, this.w, this.w); }
  get ozwo(): V4i { return new V4i(0, this.z, this.w, 0); }
  get ozwi(): V4i { return new V4i(0, this.z, this.w, 1); }
  get ozox(): V4i { return new V4i(0, this.z, 0, this.x); }
  get ozoy(): V4i { return new V4i(0, this.z, 0, this.y); }
  get ozoz(): V4i { return new V4i(0, this.z, 0, this.z); }
  get ozow(): V4i { return new V4i(0, this.z, 0, this.w); }
  get ozoo(): V4i { return new V4i(0, this.z, 0, 0); }
  get ozoi(): V4i { return new V4i(0, this.z, 0, 1); }
  get ozix(): V4i { return new V4i(0, this.z, 1, this.x); }
  get oziy(): V4i { return new V4i(0, this.z, 1, this.y); }
  get oziz(): V4i { return new V4i(0, this.z, 1, this.z); }
  get oziw(): V4i { return new V4i(0, this.z, 1, this.w); }
  get ozio(): V4i { return new V4i(0, this.z, 1, 0); }
  get ozii(): V4i { return new V4i(0, this.z, 1, 1); }
  get owxx(): V4i { return new V4i(0, this.w, this.x, this.x); }
  get owxy(): V4i { return new V4i(0, this.w, this.x, this.y); }
  get owxz(): V4i { return new V4i(0, this.w, this.x, this.z); }
  get owxw(): V4i { return new V4i(0, this.w, this.x, this.w); }
  get owxo(): V4i { return new V4i(0, this.w, this.x, 0); }
  get owxi(): V4i { return new V4i(0, this.w, this.x, 1); }
  get owyx(): V4i { return new V4i(0, this.w, this.y, this.x); }
  get owyy(): V4i { return new V4i(0, this.w, this.y, this.y); }
  get owyz(): V4i { return new V4i(0, this.w, this.y, this.z); }
  get owyw(): V4i { return new V4i(0, this.w, this.y, this.w); }
  get owyo(): V4i { return new V4i(0, this.w, this.y, 0); }
  get owyi(): V4i { return new V4i(0, this.w, this.y, 1); }
  get owzx(): V4i { return new V4i(0, this.w, this.z, this.x); }
  get owzy(): V4i { return new V4i(0, this.w, this.z, this.y); }
  get owzz(): V4i { return new V4i(0, this.w, this.z, this.z); }
  get owzw(): V4i { return new V4i(0, this.w, this.z, this.w); }
  get owzo(): V4i { return new V4i(0, this.w, this.z, 0); }
  get owzi(): V4i { return new V4i(0, this.w, this.z, 1); }
  get owwx(): V4i { return new V4i(0, this.w, this.w, this.x); }
  get owwy(): V4i { return new V4i(0, this.w, this.w, this.y); }
  get owwz(): V4i { return new V4i(0, this.w, this.w, this.z); }
  get owww(): V4i { return new V4i(0, this.w, this.w, this.w); }
  get owwo(): V4i { return new V4i(0, this.w, this.w, 0); }
  get owwi(): V4i { return new V4i(0, this.w, this.w, 1); }
  get owox(): V4i { return new V4i(0, this.w, 0, this.x); }
  get owoy(): V4i { return new V4i(0, this.w, 0, this.y); }
  get owoz(): V4i { return new V4i(0, this.w, 0, this.z); }
  get owow(): V4i { return new V4i(0, this.w, 0, this.w); }
  get owoo(): V4i { return new V4i(0, this.w, 0, 0); }
  get owoi(): V4i { return new V4i(0, this.w, 0, 1); }
  get owix(): V4i { return new V4i(0, this.w, 1, this.x); }
  get owiy(): V4i { return new V4i(0, this.w, 1, this.y); }
  get owiz(): V4i { return new V4i(0, this.w, 1, this.z); }
  get owiw(): V4i { return new V4i(0, this.w, 1, this.w); }
  get owio(): V4i { return new V4i(0, this.w, 1, 0); }
  get owii(): V4i { return new V4i(0, this.w, 1, 1); }
  get ooxx(): V4i { return new V4i(0, 0, this.x, this.x); }
  get ooxy(): V4i { return new V4i(0, 0, this.x, this.y); }
  get ooxz(): V4i { return new V4i(0, 0, this.x, this.z); }
  get ooxw(): V4i { return new V4i(0, 0, this.x, this.w); }
  get ooxo(): V4i { return new V4i(0, 0, this.x, 0); }
  get ooxi(): V4i { return new V4i(0, 0, this.x, 1); }
  get ooyx(): V4i { return new V4i(0, 0, this.y, this.x); }
  get ooyy(): V4i { return new V4i(0, 0, this.y, this.y); }
  get ooyz(): V4i { return new V4i(0, 0, this.y, this.z); }
  get ooyw(): V4i { return new V4i(0, 0, this.y, this.w); }
  get ooyo(): V4i { return new V4i(0, 0, this.y, 0); }
  get ooyi(): V4i { return new V4i(0, 0, this.y, 1); }
  get oozx(): V4i { return new V4i(0, 0, this.z, this.x); }
  get oozy(): V4i { return new V4i(0, 0, this.z, this.y); }
  get oozz(): V4i { return new V4i(0, 0, this.z, this.z); }
  get oozw(): V4i { return new V4i(0, 0, this.z, this.w); }
  get oozo(): V4i { return new V4i(0, 0, this.z, 0); }
  get oozi(): V4i { return new V4i(0, 0, this.z, 1); }
  get oowx(): V4i { return new V4i(0, 0, this.w, this.x); }
  get oowy(): V4i { return new V4i(0, 0, this.w, this.y); }
  get oowz(): V4i { return new V4i(0, 0, this.w, this.z); }
  get ooww(): V4i { return new V4i(0, 0, this.w, this.w); }
  get oowo(): V4i { return new V4i(0, 0, this.w, 0); }
  get oowi(): V4i { return new V4i(0, 0, this.w, 1); }
  get ooox(): V4i { return new V4i(0, 0, 0, this.x); }
  get oooy(): V4i { return new V4i(0, 0, 0, this.y); }
  get oooz(): V4i { return new V4i(0, 0, 0, this.z); }
  get ooow(): V4i { return new V4i(0, 0, 0, this.w); }
  get ooix(): V4i { return new V4i(0, 0, 1, this.x); }
  get ooiy(): V4i { return new V4i(0, 0, 1, this.y); }
  get ooiz(): V4i { return new V4i(0, 0, 1, this.z); }
  get ooiw(): V4i { return new V4i(0, 0, 1, this.w); }
  get oixx(): V4i { return new V4i(0, 1, this.x, this.x); }
  get oixy(): V4i { return new V4i(0, 1, this.x, this.y); }
  get oixz(): V4i { return new V4i(0, 1, this.x, this.z); }
  get oixw(): V4i { return new V4i(0, 1, this.x, this.w); }
  get oixo(): V4i { return new V4i(0, 1, this.x, 0); }
  get oixi(): V4i { return new V4i(0, 1, this.x, 1); }
  get oiyx(): V4i { return new V4i(0, 1, this.y, this.x); }
  get oiyy(): V4i { return new V4i(0, 1, this.y, this.y); }
  get oiyz(): V4i { return new V4i(0, 1, this.y, this.z); }
  get oiyw(): V4i { return new V4i(0, 1, this.y, this.w); }
  get oiyo(): V4i { return new V4i(0, 1, this.y, 0); }
  get oiyi(): V4i { return new V4i(0, 1, this.y, 1); }
  get oizx(): V4i { return new V4i(0, 1, this.z, this.x); }
  get oizy(): V4i { return new V4i(0, 1, this.z, this.y); }
  get oizz(): V4i { return new V4i(0, 1, this.z, this.z); }
  get oizw(): V4i { return new V4i(0, 1, this.z, this.w); }
  get oizo(): V4i { return new V4i(0, 1, this.z, 0); }
  get oizi(): V4i { return new V4i(0, 1, this.z, 1); }
  get oiwx(): V4i { return new V4i(0, 1, this.w, this.x); }
  get oiwy(): V4i { return new V4i(0, 1, this.w, this.y); }
  get oiwz(): V4i { return new V4i(0, 1, this.w, this.z); }
  get oiww(): V4i { return new V4i(0, 1, this.w, this.w); }
  get oiwo(): V4i { return new V4i(0, 1, this.w, 0); }
  get oiwi(): V4i { return new V4i(0, 1, this.w, 1); }
  get oiox(): V4i { return new V4i(0, 1, 0, this.x); }
  get oioy(): V4i { return new V4i(0, 1, 0, this.y); }
  get oioz(): V4i { return new V4i(0, 1, 0, this.z); }
  get oiow(): V4i { return new V4i(0, 1, 0, this.w); }
  get oiix(): V4i { return new V4i(0, 1, 1, this.x); }
  get oiiy(): V4i { return new V4i(0, 1, 1, this.y); }
  get oiiz(): V4i { return new V4i(0, 1, 1, this.z); }
  get oiiw(): V4i { return new V4i(0, 1, 1, this.w); }
  get ixxx(): V4i { return new V4i(1, this.x, this.x, this.x); }
  get ixxy(): V4i { return new V4i(1, this.x, this.x, this.y); }
  get ixxz(): V4i { return new V4i(1, this.x, this.x, this.z); }
  get ixxw(): V4i { return new V4i(1, this.x, this.x, this.w); }
  get ixxo(): V4i { return new V4i(1, this.x, this.x, 0); }
  get ixxi(): V4i { return new V4i(1, this.x, this.x, 1); }
  get ixyx(): V4i { return new V4i(1, this.x, this.y, this.x); }
  get ixyy(): V4i { return new V4i(1, this.x, this.y, this.y); }
  get ixyz(): V4i { return new V4i(1, this.x, this.y, this.z); }
  get ixyw(): V4i { return new V4i(1, this.x, this.y, this.w); }
  get ixyo(): V4i { return new V4i(1, this.x, this.y, 0); }
  get ixyi(): V4i { return new V4i(1, this.x, this.y, 1); }
  get ixzx(): V4i { return new V4i(1, this.x, this.z, this.x); }
  get ixzy(): V4i { return new V4i(1, this.x, this.z, this.y); }
  get ixzz(): V4i { return new V4i(1, this.x, this.z, this.z); }
  get ixzw(): V4i { return new V4i(1, this.x, this.z, this.w); }
  get ixzo(): V4i { return new V4i(1, this.x, this.z, 0); }
  get ixzi(): V4i { return new V4i(1, this.x, this.z, 1); }
  get ixwx(): V4i { return new V4i(1, this.x, this.w, this.x); }
  get ixwy(): V4i { return new V4i(1, this.x, this.w, this.y); }
  get ixwz(): V4i { return new V4i(1, this.x, this.w, this.z); }
  get ixww(): V4i { return new V4i(1, this.x, this.w, this.w); }
  get ixwo(): V4i { return new V4i(1, this.x, this.w, 0); }
  get ixwi(): V4i { return new V4i(1, this.x, this.w, 1); }
  get ixox(): V4i { return new V4i(1, this.x, 0, this.x); }
  get ixoy(): V4i { return new V4i(1, this.x, 0, this.y); }
  get ixoz(): V4i { return new V4i(1, this.x, 0, this.z); }
  get ixow(): V4i { return new V4i(1, this.x, 0, this.w); }
  get ixoo(): V4i { return new V4i(1, this.x, 0, 0); }
  get ixoi(): V4i { return new V4i(1, this.x, 0, 1); }
  get ixix(): V4i { return new V4i(1, this.x, 1, this.x); }
  get ixiy(): V4i { return new V4i(1, this.x, 1, this.y); }
  get ixiz(): V4i { return new V4i(1, this.x, 1, this.z); }
  get ixiw(): V4i { return new V4i(1, this.x, 1, this.w); }
  get ixio(): V4i { return new V4i(1, this.x, 1, 0); }
  get ixii(): V4i { return new V4i(1, this.x, 1, 1); }
  get iyxx(): V4i { return new V4i(1, this.y, this.x, this.x); }
  get iyxy(): V4i { return new V4i(1, this.y, this.x, this.y); }
  get iyxz(): V4i { return new V4i(1, this.y, this.x, this.z); }
  get iyxw(): V4i { return new V4i(1, this.y, this.x, this.w); }
  get iyxo(): V4i { return new V4i(1, this.y, this.x, 0); }
  get iyxi(): V4i { return new V4i(1, this.y, this.x, 1); }
  get iyyx(): V4i { return new V4i(1, this.y, this.y, this.x); }
  get iyyy(): V4i { return new V4i(1, this.y, this.y, this.y); }
  get iyyz(): V4i { return new V4i(1, this.y, this.y, this.z); }
  get iyyw(): V4i { return new V4i(1, this.y, this.y, this.w); }
  get iyyo(): V4i { return new V4i(1, this.y, this.y, 0); }
  get iyyi(): V4i { return new V4i(1, this.y, this.y, 1); }
  get iyzx(): V4i { return new V4i(1, this.y, this.z, this.x); }
  get iyzy(): V4i { return new V4i(1, this.y, this.z, this.y); }
  get iyzz(): V4i { return new V4i(1, this.y, this.z, this.z); }
  get iyzw(): V4i { return new V4i(1, this.y, this.z, this.w); }
  get iyzo(): V4i { return new V4i(1, this.y, this.z, 0); }
  get iyzi(): V4i { return new V4i(1, this.y, this.z, 1); }
  get iywx(): V4i { return new V4i(1, this.y, this.w, this.x); }
  get iywy(): V4i { return new V4i(1, this.y, this.w, this.y); }
  get iywz(): V4i { return new V4i(1, this.y, this.w, this.z); }
  get iyww(): V4i { return new V4i(1, this.y, this.w, this.w); }
  get iywo(): V4i { return new V4i(1, this.y, this.w, 0); }
  get iywi(): V4i { return new V4i(1, this.y, this.w, 1); }
  get iyox(): V4i { return new V4i(1, this.y, 0, this.x); }
  get iyoy(): V4i { return new V4i(1, this.y, 0, this.y); }
  get iyoz(): V4i { return new V4i(1, this.y, 0, this.z); }
  get iyow(): V4i { return new V4i(1, this.y, 0, this.w); }
  get iyoo(): V4i { return new V4i(1, this.y, 0, 0); }
  get iyoi(): V4i { return new V4i(1, this.y, 0, 1); }
  get iyix(): V4i { return new V4i(1, this.y, 1, this.x); }
  get iyiy(): V4i { return new V4i(1, this.y, 1, this.y); }
  get iyiz(): V4i { return new V4i(1, this.y, 1, this.z); }
  get iyiw(): V4i { return new V4i(1, this.y, 1, this.w); }
  get iyio(): V4i { return new V4i(1, this.y, 1, 0); }
  get iyii(): V4i { return new V4i(1, this.y, 1, 1); }
  get izxx(): V4i { return new V4i(1, this.z, this.x, this.x); }
  get izxy(): V4i { return new V4i(1, this.z, this.x, this.y); }
  get izxz(): V4i { return new V4i(1, this.z, this.x, this.z); }
  get izxw(): V4i { return new V4i(1, this.z, this.x, this.w); }
  get izxo(): V4i { return new V4i(1, this.z, this.x, 0); }
  get izxi(): V4i { return new V4i(1, this.z, this.x, 1); }
  get izyx(): V4i { return new V4i(1, this.z, this.y, this.x); }
  get izyy(): V4i { return new V4i(1, this.z, this.y, this.y); }
  get izyz(): V4i { return new V4i(1, this.z, this.y, this.z); }
  get izyw(): V4i { return new V4i(1, this.z, this.y, this.w); }
  get izyo(): V4i { return new V4i(1, this.z, this.y, 0); }
  get izyi(): V4i { return new V4i(1, this.z, this.y, 1); }
  get izzx(): V4i { return new V4i(1, this.z, this.z, this.x); }
  get izzy(): V4i { return new V4i(1, this.z, this.z, this.y); }
  get izzz(): V4i { return new V4i(1, this.z, this.z, this.z); }
  get izzw(): V4i { return new V4i(1, this.z, this.z, this.w); }
  get izzo(): V4i { return new V4i(1, this.z, this.z, 0); }
  get izzi(): V4i { return new V4i(1, this.z, this.z, 1); }
  get izwx(): V4i { return new V4i(1, this.z, this.w, this.x); }
  get izwy(): V4i { return new V4i(1, this.z, this.w, this.y); }
  get izwz(): V4i { return new V4i(1, this.z, this.w, this.z); }
  get izww(): V4i { return new V4i(1, this.z, this.w, this.w); }
  get izwo(): V4i { return new V4i(1, this.z, this.w, 0); }
  get izwi(): V4i { return new V4i(1, this.z, this.w, 1); }
  get izox(): V4i { return new V4i(1, this.z, 0, this.x); }
  get izoy(): V4i { return new V4i(1, this.z, 0, this.y); }
  get izoz(): V4i { return new V4i(1, this.z, 0, this.z); }
  get izow(): V4i { return new V4i(1, this.z, 0, this.w); }
  get izoo(): V4i { return new V4i(1, this.z, 0, 0); }
  get izoi(): V4i { return new V4i(1, this.z, 0, 1); }
  get izix(): V4i { return new V4i(1, this.z, 1, this.x); }
  get iziy(): V4i { return new V4i(1, this.z, 1, this.y); }
  get iziz(): V4i { return new V4i(1, this.z, 1, this.z); }
  get iziw(): V4i { return new V4i(1, this.z, 1, this.w); }
  get izio(): V4i { return new V4i(1, this.z, 1, 0); }
  get izii(): V4i { return new V4i(1, this.z, 1, 1); }
  get iwxx(): V4i { return new V4i(1, this.w, this.x, this.x); }
  get iwxy(): V4i { return new V4i(1, this.w, this.x, this.y); }
  get iwxz(): V4i { return new V4i(1, this.w, this.x, this.z); }
  get iwxw(): V4i { return new V4i(1, this.w, this.x, this.w); }
  get iwxo(): V4i { return new V4i(1, this.w, this.x, 0); }
  get iwxi(): V4i { return new V4i(1, this.w, this.x, 1); }
  get iwyx(): V4i { return new V4i(1, this.w, this.y, this.x); }
  get iwyy(): V4i { return new V4i(1, this.w, this.y, this.y); }
  get iwyz(): V4i { return new V4i(1, this.w, this.y, this.z); }
  get iwyw(): V4i { return new V4i(1, this.w, this.y, this.w); }
  get iwyo(): V4i { return new V4i(1, this.w, this.y, 0); }
  get iwyi(): V4i { return new V4i(1, this.w, this.y, 1); }
  get iwzx(): V4i { return new V4i(1, this.w, this.z, this.x); }
  get iwzy(): V4i { return new V4i(1, this.w, this.z, this.y); }
  get iwzz(): V4i { return new V4i(1, this.w, this.z, this.z); }
  get iwzw(): V4i { return new V4i(1, this.w, this.z, this.w); }
  get iwzo(): V4i { return new V4i(1, this.w, this.z, 0); }
  get iwzi(): V4i { return new V4i(1, this.w, this.z, 1); }
  get iwwx(): V4i { return new V4i(1, this.w, this.w, this.x); }
  get iwwy(): V4i { return new V4i(1, this.w, this.w, this.y); }
  get iwwz(): V4i { return new V4i(1, this.w, this.w, this.z); }
  get iwww(): V4i { return new V4i(1, this.w, this.w, this.w); }
  get iwwo(): V4i { return new V4i(1, this.w, this.w, 0); }
  get iwwi(): V4i { return new V4i(1, this.w, this.w, 1); }
  get iwox(): V4i { return new V4i(1, this.w, 0, this.x); }
  get iwoy(): V4i { return new V4i(1, this.w, 0, this.y); }
  get iwoz(): V4i { return new V4i(1, this.w, 0, this.z); }
  get iwow(): V4i { return new V4i(1, this.w, 0, this.w); }
  get iwoo(): V4i { return new V4i(1, this.w, 0, 0); }
  get iwoi(): V4i { return new V4i(1, this.w, 0, 1); }
  get iwix(): V4i { return new V4i(1, this.w, 1, this.x); }
  get iwiy(): V4i { return new V4i(1, this.w, 1, this.y); }
  get iwiz(): V4i { return new V4i(1, this.w, 1, this.z); }
  get iwiw(): V4i { return new V4i(1, this.w, 1, this.w); }
  get iwio(): V4i { return new V4i(1, this.w, 1, 0); }
  get iwii(): V4i { return new V4i(1, this.w, 1, 1); }
  get ioxx(): V4i { return new V4i(1, 0, this.x, this.x); }
  get ioxy(): V4i { return new V4i(1, 0, this.x, this.y); }
  get ioxz(): V4i { return new V4i(1, 0, this.x, this.z); }
  get ioxw(): V4i { return new V4i(1, 0, this.x, this.w); }
  get ioxo(): V4i { return new V4i(1, 0, this.x, 0); }
  get ioxi(): V4i { return new V4i(1, 0, this.x, 1); }
  get ioyx(): V4i { return new V4i(1, 0, this.y, this.x); }
  get ioyy(): V4i { return new V4i(1, 0, this.y, this.y); }
  get ioyz(): V4i { return new V4i(1, 0, this.y, this.z); }
  get ioyw(): V4i { return new V4i(1, 0, this.y, this.w); }
  get ioyo(): V4i { return new V4i(1, 0, this.y, 0); }
  get ioyi(): V4i { return new V4i(1, 0, this.y, 1); }
  get iozx(): V4i { return new V4i(1, 0, this.z, this.x); }
  get iozy(): V4i { return new V4i(1, 0, this.z, this.y); }
  get iozz(): V4i { return new V4i(1, 0, this.z, this.z); }
  get iozw(): V4i { return new V4i(1, 0, this.z, this.w); }
  get iozo(): V4i { return new V4i(1, 0, this.z, 0); }
  get iozi(): V4i { return new V4i(1, 0, this.z, 1); }
  get iowx(): V4i { return new V4i(1, 0, this.w, this.x); }
  get iowy(): V4i { return new V4i(1, 0, this.w, this.y); }
  get iowz(): V4i { return new V4i(1, 0, this.w, this.z); }
  get ioww(): V4i { return new V4i(1, 0, this.w, this.w); }
  get iowo(): V4i { return new V4i(1, 0, this.w, 0); }
  get iowi(): V4i { return new V4i(1, 0, this.w, 1); }
  get ioox(): V4i { return new V4i(1, 0, 0, this.x); }
  get iooy(): V4i { return new V4i(1, 0, 0, this.y); }
  get iooz(): V4i { return new V4i(1, 0, 0, this.z); }
  get ioow(): V4i { return new V4i(1, 0, 0, this.w); }
  get ioix(): V4i { return new V4i(1, 0, 1, this.x); }
  get ioiy(): V4i { return new V4i(1, 0, 1, this.y); }
  get ioiz(): V4i { return new V4i(1, 0, 1, this.z); }
  get ioiw(): V4i { return new V4i(1, 0, 1, this.w); }
  get iixx(): V4i { return new V4i(1, 1, this.x, this.x); }
  get iixy(): V4i { return new V4i(1, 1, this.x, this.y); }
  get iixz(): V4i { return new V4i(1, 1, this.x, this.z); }
  get iixw(): V4i { return new V4i(1, 1, this.x, this.w); }
  get iixo(): V4i { return new V4i(1, 1, this.x, 0); }
  get iixi(): V4i { return new V4i(1, 1, this.x, 1); }
  get iiyx(): V4i { return new V4i(1, 1, this.y, this.x); }
  get iiyy(): V4i { return new V4i(1, 1, this.y, this.y); }
  get iiyz(): V4i { return new V4i(1, 1, this.y, this.z); }
  get iiyw(): V4i { return new V4i(1, 1, this.y, this.w); }
  get iiyo(): V4i { return new V4i(1, 1, this.y, 0); }
  get iiyi(): V4i { return new V4i(1, 1, this.y, 1); }
  get iizx(): V4i { return new V4i(1, 1, this.z, this.x); }
  get iizy(): V4i { return new V4i(1, 1, this.z, this.y); }
  get iizz(): V4i { return new V4i(1, 1, this.z, this.z); }
  get iizw(): V4i { return new V4i(1, 1, this.z, this.w); }
  get iizo(): V4i { return new V4i(1, 1, this.z, 0); }
  get iizi(): V4i { return new V4i(1, 1, this.z, 1); }
  get iiwx(): V4i { return new V4i(1, 1, this.w, this.x); }
  get iiwy(): V4i { return new V4i(1, 1, this.w, this.y); }
  get iiwz(): V4i { return new V4i(1, 1, this.w, this.z); }
  get iiww(): V4i { return new V4i(1, 1, this.w, this.w); }
  get iiwo(): V4i { return new V4i(1, 1, this.w, 0); }
  get iiwi(): V4i { return new V4i(1, 1, this.w, 1); }
  get iiox(): V4i { return new V4i(1, 1, 0, this.x); }
  get iioy(): V4i { return new V4i(1, 1, 0, this.y); }
  get iioz(): V4i { return new V4i(1, 1, 0, this.z); }
  get iiow(): V4i { return new V4i(1, 1, 0, this.w); }
  get iiix(): V4i { return new V4i(1, 1, 1, this.x); }
  get iiiy(): V4i { return new V4i(1, 1, 1, this.y); }
  get iiiz(): V4i { return new V4i(1, 1, 1, this.z); }
  get iiiw(): V4i { return new V4i(1, 1, 1, this.w); }
  get xxxn(): V4i { return new V4i(this.x, this.x, this.x, -1); }
  get xxyn(): V4i { return new V4i(this.x, this.x, this.y, -1); }
  get xxzn(): V4i { return new V4i(this.x, this.x, this.z, -1); }
  get xxwn(): V4i { return new V4i(this.x, this.x, this.w, -1); }
  get xxnx(): V4i { return new V4i(this.x, this.x, -1, this.x); }
  get xxny(): V4i { return new V4i(this.x, this.x, -1, this.y); }
  get xxnz(): V4i { return new V4i(this.x, this.x, -1, this.z); }
  get xxnw(): V4i { return new V4i(this.x, this.x, -1, this.w); }
  get xxnn(): V4i { return new V4i(this.x, this.x, -1, -1); }
  get xxno(): V4i { return new V4i(this.x, this.x, -1, 0); }
  get xxnp(): V4i { return new V4i(this.x, this.x, -1, 1); }
  get xxon(): V4i { return new V4i(this.x, this.x, 0, -1); }
  get xxpn(): V4i { return new V4i(this.x, this.x, 1, -1); }
  get xyxn(): V4i { return new V4i(this.x, this.y, this.x, -1); }
  get xyyn(): V4i { return new V4i(this.x, this.y, this.y, -1); }
  get xyzn(): V4i { return new V4i(this.x, this.y, this.z, -1); }
  get xywn(): V4i { return new V4i(this.x, this.y, this.w, -1); }
  get xynx(): V4i { return new V4i(this.x, this.y, -1, this.x); }
  get xyny(): V4i { return new V4i(this.x, this.y, -1, this.y); }
  get xynz(): V4i { return new V4i(this.x, this.y, -1, this.z); }
  get xynw(): V4i { return new V4i(this.x, this.y, -1, this.w); }
  get xynn(): V4i { return new V4i(this.x, this.y, -1, -1); }
  get xyno(): V4i { return new V4i(this.x, this.y, -1, 0); }
  get xynp(): V4i { return new V4i(this.x, this.y, -1, 1); }
  get xyon(): V4i { return new V4i(this.x, this.y, 0, -1); }
  get xypn(): V4i { return new V4i(this.x, this.y, 1, -1); }
  get xzxn(): V4i { return new V4i(this.x, this.z, this.x, -1); }
  get xzyn(): V4i { return new V4i(this.x, this.z, this.y, -1); }
  get xzzn(): V4i { return new V4i(this.x, this.z, this.z, -1); }
  get xzwn(): V4i { return new V4i(this.x, this.z, this.w, -1); }
  get xznx(): V4i { return new V4i(this.x, this.z, -1, this.x); }
  get xzny(): V4i { return new V4i(this.x, this.z, -1, this.y); }
  get xznz(): V4i { return new V4i(this.x, this.z, -1, this.z); }
  get xznw(): V4i { return new V4i(this.x, this.z, -1, this.w); }
  get xznn(): V4i { return new V4i(this.x, this.z, -1, -1); }
  get xzno(): V4i { return new V4i(this.x, this.z, -1, 0); }
  get xznp(): V4i { return new V4i(this.x, this.z, -1, 1); }
  get xzon(): V4i { return new V4i(this.x, this.z, 0, -1); }
  get xzpn(): V4i { return new V4i(this.x, this.z, 1, -1); }
  get xwxn(): V4i { return new V4i(this.x, this.w, this.x, -1); }
  get xwyn(): V4i { return new V4i(this.x, this.w, this.y, -1); }
  get xwzn(): V4i { return new V4i(this.x, this.w, this.z, -1); }
  get xwwn(): V4i { return new V4i(this.x, this.w, this.w, -1); }
  get xwnx(): V4i { return new V4i(this.x, this.w, -1, this.x); }
  get xwny(): V4i { return new V4i(this.x, this.w, -1, this.y); }
  get xwnz(): V4i { return new V4i(this.x, this.w, -1, this.z); }
  get xwnw(): V4i { return new V4i(this.x, this.w, -1, this.w); }
  get xwnn(): V4i { return new V4i(this.x, this.w, -1, -1); }
  get xwno(): V4i { return new V4i(this.x, this.w, -1, 0); }
  get xwnp(): V4i { return new V4i(this.x, this.w, -1, 1); }
  get xwon(): V4i { return new V4i(this.x, this.w, 0, -1); }
  get xwpn(): V4i { return new V4i(this.x, this.w, 1, -1); }
  get xnxx(): V4i { return new V4i(this.x, -1, this.x, this.x); }
  get xnxy(): V4i { return new V4i(this.x, -1, this.x, this.y); }
  get xnxz(): V4i { return new V4i(this.x, -1, this.x, this.z); }
  get xnxw(): V4i { return new V4i(this.x, -1, this.x, this.w); }
  get xnxn(): V4i { return new V4i(this.x, -1, this.x, -1); }
  get xnxo(): V4i { return new V4i(this.x, -1, this.x, 0); }
  get xnxp(): V4i { return new V4i(this.x, -1, this.x, 1); }
  get xnyx(): V4i { return new V4i(this.x, -1, this.y, this.x); }
  get xnyy(): V4i { return new V4i(this.x, -1, this.y, this.y); }
  get xnyz(): V4i { return new V4i(this.x, -1, this.y, this.z); }
  get xnyw(): V4i { return new V4i(this.x, -1, this.y, this.w); }
  get xnyn(): V4i { return new V4i(this.x, -1, this.y, -1); }
  get xnyo(): V4i { return new V4i(this.x, -1, this.y, 0); }
  get xnyp(): V4i { return new V4i(this.x, -1, this.y, 1); }
  get xnzx(): V4i { return new V4i(this.x, -1, this.z, this.x); }
  get xnzy(): V4i { return new V4i(this.x, -1, this.z, this.y); }
  get xnzz(): V4i { return new V4i(this.x, -1, this.z, this.z); }
  get xnzw(): V4i { return new V4i(this.x, -1, this.z, this.w); }
  get xnzn(): V4i { return new V4i(this.x, -1, this.z, -1); }
  get xnzo(): V4i { return new V4i(this.x, -1, this.z, 0); }
  get xnzp(): V4i { return new V4i(this.x, -1, this.z, 1); }
  get xnwx(): V4i { return new V4i(this.x, -1, this.w, this.x); }
  get xnwy(): V4i { return new V4i(this.x, -1, this.w, this.y); }
  get xnwz(): V4i { return new V4i(this.x, -1, this.w, this.z); }
  get xnww(): V4i { return new V4i(this.x, -1, this.w, this.w); }
  get xnwn(): V4i { return new V4i(this.x, -1, this.w, -1); }
  get xnwo(): V4i { return new V4i(this.x, -1, this.w, 0); }
  get xnwp(): V4i { return new V4i(this.x, -1, this.w, 1); }
  get xnnx(): V4i { return new V4i(this.x, -1, -1, this.x); }
  get xnny(): V4i { return new V4i(this.x, -1, -1, this.y); }
  get xnnz(): V4i { return new V4i(this.x, -1, -1, this.z); }
  get xnnw(): V4i { return new V4i(this.x, -1, -1, this.w); }
  get xnnn(): V4i { return new V4i(this.x, -1, -1, -1); }
  get xnno(): V4i { return new V4i(this.x, -1, -1, 0); }
  get xnnp(): V4i { return new V4i(this.x, -1, -1, 1); }
  get xnox(): V4i { return new V4i(this.x, -1, 0, this.x); }
  get xnoy(): V4i { return new V4i(this.x, -1, 0, this.y); }
  get xnoz(): V4i { return new V4i(this.x, -1, 0, this.z); }
  get xnow(): V4i { return new V4i(this.x, -1, 0, this.w); }
  get xnon(): V4i { return new V4i(this.x, -1, 0, -1); }
  get xnoo(): V4i { return new V4i(this.x, -1, 0, 0); }
  get xnop(): V4i { return new V4i(this.x, -1, 0, 1); }
  get xnpx(): V4i { return new V4i(this.x, -1, 1, this.x); }
  get xnpy(): V4i { return new V4i(this.x, -1, 1, this.y); }
  get xnpz(): V4i { return new V4i(this.x, -1, 1, this.z); }
  get xnpw(): V4i { return new V4i(this.x, -1, 1, this.w); }
  get xnpn(): V4i { return new V4i(this.x, -1, 1, -1); }
  get xnpo(): V4i { return new V4i(this.x, -1, 1, 0); }
  get xnpp(): V4i { return new V4i(this.x, -1, 1, 1); }
  get xoxn(): V4i { return new V4i(this.x, 0, this.x, -1); }
  get xoyn(): V4i { return new V4i(this.x, 0, this.y, -1); }
  get xozn(): V4i { return new V4i(this.x, 0, this.z, -1); }
  get xown(): V4i { return new V4i(this.x, 0, this.w, -1); }
  get xonx(): V4i { return new V4i(this.x, 0, -1, this.x); }
  get xony(): V4i { return new V4i(this.x, 0, -1, this.y); }
  get xonz(): V4i { return new V4i(this.x, 0, -1, this.z); }
  get xonw(): V4i { return new V4i(this.x, 0, -1, this.w); }
  get xonn(): V4i { return new V4i(this.x, 0, -1, -1); }
  get xono(): V4i { return new V4i(this.x, 0, -1, 0); }
  get xonp(): V4i { return new V4i(this.x, 0, -1, 1); }
  get xoon(): V4i { return new V4i(this.x, 0, 0, -1); }
  get xopn(): V4i { return new V4i(this.x, 0, 1, -1); }
  get xpxn(): V4i { return new V4i(this.x, 1, this.x, -1); }
  get xpyn(): V4i { return new V4i(this.x, 1, this.y, -1); }
  get xpzn(): V4i { return new V4i(this.x, 1, this.z, -1); }
  get xpwn(): V4i { return new V4i(this.x, 1, this.w, -1); }
  get xpnx(): V4i { return new V4i(this.x, 1, -1, this.x); }
  get xpny(): V4i { return new V4i(this.x, 1, -1, this.y); }
  get xpnz(): V4i { return new V4i(this.x, 1, -1, this.z); }
  get xpnw(): V4i { return new V4i(this.x, 1, -1, this.w); }
  get xpnn(): V4i { return new V4i(this.x, 1, -1, -1); }
  get xpno(): V4i { return new V4i(this.x, 1, -1, 0); }
  get xpnp(): V4i { return new V4i(this.x, 1, -1, 1); }
  get xpon(): V4i { return new V4i(this.x, 1, 0, -1); }
  get xppn(): V4i { return new V4i(this.x, 1, 1, -1); }
  get yxxn(): V4i { return new V4i(this.y, this.x, this.x, -1); }
  get yxyn(): V4i { return new V4i(this.y, this.x, this.y, -1); }
  get yxzn(): V4i { return new V4i(this.y, this.x, this.z, -1); }
  get yxwn(): V4i { return new V4i(this.y, this.x, this.w, -1); }
  get yxnx(): V4i { return new V4i(this.y, this.x, -1, this.x); }
  get yxny(): V4i { return new V4i(this.y, this.x, -1, this.y); }
  get yxnz(): V4i { return new V4i(this.y, this.x, -1, this.z); }
  get yxnw(): V4i { return new V4i(this.y, this.x, -1, this.w); }
  get yxnn(): V4i { return new V4i(this.y, this.x, -1, -1); }
  get yxno(): V4i { return new V4i(this.y, this.x, -1, 0); }
  get yxnp(): V4i { return new V4i(this.y, this.x, -1, 1); }
  get yxon(): V4i { return new V4i(this.y, this.x, 0, -1); }
  get yxpn(): V4i { return new V4i(this.y, this.x, 1, -1); }
  get yyxn(): V4i { return new V4i(this.y, this.y, this.x, -1); }
  get yyyn(): V4i { return new V4i(this.y, this.y, this.y, -1); }
  get yyzn(): V4i { return new V4i(this.y, this.y, this.z, -1); }
  get yywn(): V4i { return new V4i(this.y, this.y, this.w, -1); }
  get yynx(): V4i { return new V4i(this.y, this.y, -1, this.x); }
  get yyny(): V4i { return new V4i(this.y, this.y, -1, this.y); }
  get yynz(): V4i { return new V4i(this.y, this.y, -1, this.z); }
  get yynw(): V4i { return new V4i(this.y, this.y, -1, this.w); }
  get yynn(): V4i { return new V4i(this.y, this.y, -1, -1); }
  get yyno(): V4i { return new V4i(this.y, this.y, -1, 0); }
  get yynp(): V4i { return new V4i(this.y, this.y, -1, 1); }
  get yyon(): V4i { return new V4i(this.y, this.y, 0, -1); }
  get yypn(): V4i { return new V4i(this.y, this.y, 1, -1); }
  get yzxn(): V4i { return new V4i(this.y, this.z, this.x, -1); }
  get yzyn(): V4i { return new V4i(this.y, this.z, this.y, -1); }
  get yzzn(): V4i { return new V4i(this.y, this.z, this.z, -1); }
  get yzwn(): V4i { return new V4i(this.y, this.z, this.w, -1); }
  get yznx(): V4i { return new V4i(this.y, this.z, -1, this.x); }
  get yzny(): V4i { return new V4i(this.y, this.z, -1, this.y); }
  get yznz(): V4i { return new V4i(this.y, this.z, -1, this.z); }
  get yznw(): V4i { return new V4i(this.y, this.z, -1, this.w); }
  get yznn(): V4i { return new V4i(this.y, this.z, -1, -1); }
  get yzno(): V4i { return new V4i(this.y, this.z, -1, 0); }
  get yznp(): V4i { return new V4i(this.y, this.z, -1, 1); }
  get yzon(): V4i { return new V4i(this.y, this.z, 0, -1); }
  get yzpn(): V4i { return new V4i(this.y, this.z, 1, -1); }
  get ywxn(): V4i { return new V4i(this.y, this.w, this.x, -1); }
  get ywyn(): V4i { return new V4i(this.y, this.w, this.y, -1); }
  get ywzn(): V4i { return new V4i(this.y, this.w, this.z, -1); }
  get ywwn(): V4i { return new V4i(this.y, this.w, this.w, -1); }
  get ywnx(): V4i { return new V4i(this.y, this.w, -1, this.x); }
  get ywny(): V4i { return new V4i(this.y, this.w, -1, this.y); }
  get ywnz(): V4i { return new V4i(this.y, this.w, -1, this.z); }
  get ywnw(): V4i { return new V4i(this.y, this.w, -1, this.w); }
  get ywnn(): V4i { return new V4i(this.y, this.w, -1, -1); }
  get ywno(): V4i { return new V4i(this.y, this.w, -1, 0); }
  get ywnp(): V4i { return new V4i(this.y, this.w, -1, 1); }
  get ywon(): V4i { return new V4i(this.y, this.w, 0, -1); }
  get ywpn(): V4i { return new V4i(this.y, this.w, 1, -1); }
  get ynxx(): V4i { return new V4i(this.y, -1, this.x, this.x); }
  get ynxy(): V4i { return new V4i(this.y, -1, this.x, this.y); }
  get ynxz(): V4i { return new V4i(this.y, -1, this.x, this.z); }
  get ynxw(): V4i { return new V4i(this.y, -1, this.x, this.w); }
  get ynxn(): V4i { return new V4i(this.y, -1, this.x, -1); }
  get ynxo(): V4i { return new V4i(this.y, -1, this.x, 0); }
  get ynxp(): V4i { return new V4i(this.y, -1, this.x, 1); }
  get ynyx(): V4i { return new V4i(this.y, -1, this.y, this.x); }
  get ynyy(): V4i { return new V4i(this.y, -1, this.y, this.y); }
  get ynyz(): V4i { return new V4i(this.y, -1, this.y, this.z); }
  get ynyw(): V4i { return new V4i(this.y, -1, this.y, this.w); }
  get ynyn(): V4i { return new V4i(this.y, -1, this.y, -1); }
  get ynyo(): V4i { return new V4i(this.y, -1, this.y, 0); }
  get ynyp(): V4i { return new V4i(this.y, -1, this.y, 1); }
  get ynzx(): V4i { return new V4i(this.y, -1, this.z, this.x); }
  get ynzy(): V4i { return new V4i(this.y, -1, this.z, this.y); }
  get ynzz(): V4i { return new V4i(this.y, -1, this.z, this.z); }
  get ynzw(): V4i { return new V4i(this.y, -1, this.z, this.w); }
  get ynzn(): V4i { return new V4i(this.y, -1, this.z, -1); }
  get ynzo(): V4i { return new V4i(this.y, -1, this.z, 0); }
  get ynzp(): V4i { return new V4i(this.y, -1, this.z, 1); }
  get ynwx(): V4i { return new V4i(this.y, -1, this.w, this.x); }
  get ynwy(): V4i { return new V4i(this.y, -1, this.w, this.y); }
  get ynwz(): V4i { return new V4i(this.y, -1, this.w, this.z); }
  get ynww(): V4i { return new V4i(this.y, -1, this.w, this.w); }
  get ynwn(): V4i { return new V4i(this.y, -1, this.w, -1); }
  get ynwo(): V4i { return new V4i(this.y, -1, this.w, 0); }
  get ynwp(): V4i { return new V4i(this.y, -1, this.w, 1); }
  get ynnx(): V4i { return new V4i(this.y, -1, -1, this.x); }
  get ynny(): V4i { return new V4i(this.y, -1, -1, this.y); }
  get ynnz(): V4i { return new V4i(this.y, -1, -1, this.z); }
  get ynnw(): V4i { return new V4i(this.y, -1, -1, this.w); }
  get ynnn(): V4i { return new V4i(this.y, -1, -1, -1); }
  get ynno(): V4i { return new V4i(this.y, -1, -1, 0); }
  get ynnp(): V4i { return new V4i(this.y, -1, -1, 1); }
  get ynox(): V4i { return new V4i(this.y, -1, 0, this.x); }
  get ynoy(): V4i { return new V4i(this.y, -1, 0, this.y); }
  get ynoz(): V4i { return new V4i(this.y, -1, 0, this.z); }
  get ynow(): V4i { return new V4i(this.y, -1, 0, this.w); }
  get ynon(): V4i { return new V4i(this.y, -1, 0, -1); }
  get ynoo(): V4i { return new V4i(this.y, -1, 0, 0); }
  get ynop(): V4i { return new V4i(this.y, -1, 0, 1); }
  get ynpx(): V4i { return new V4i(this.y, -1, 1, this.x); }
  get ynpy(): V4i { return new V4i(this.y, -1, 1, this.y); }
  get ynpz(): V4i { return new V4i(this.y, -1, 1, this.z); }
  get ynpw(): V4i { return new V4i(this.y, -1, 1, this.w); }
  get ynpn(): V4i { return new V4i(this.y, -1, 1, -1); }
  get ynpo(): V4i { return new V4i(this.y, -1, 1, 0); }
  get ynpp(): V4i { return new V4i(this.y, -1, 1, 1); }
  get yoxn(): V4i { return new V4i(this.y, 0, this.x, -1); }
  get yoyn(): V4i { return new V4i(this.y, 0, this.y, -1); }
  get yozn(): V4i { return new V4i(this.y, 0, this.z, -1); }
  get yown(): V4i { return new V4i(this.y, 0, this.w, -1); }
  get yonx(): V4i { return new V4i(this.y, 0, -1, this.x); }
  get yony(): V4i { return new V4i(this.y, 0, -1, this.y); }
  get yonz(): V4i { return new V4i(this.y, 0, -1, this.z); }
  get yonw(): V4i { return new V4i(this.y, 0, -1, this.w); }
  get yonn(): V4i { return new V4i(this.y, 0, -1, -1); }
  get yono(): V4i { return new V4i(this.y, 0, -1, 0); }
  get yonp(): V4i { return new V4i(this.y, 0, -1, 1); }
  get yoon(): V4i { return new V4i(this.y, 0, 0, -1); }
  get yopn(): V4i { return new V4i(this.y, 0, 1, -1); }
  get ypxn(): V4i { return new V4i(this.y, 1, this.x, -1); }
  get ypyn(): V4i { return new V4i(this.y, 1, this.y, -1); }
  get ypzn(): V4i { return new V4i(this.y, 1, this.z, -1); }
  get ypwn(): V4i { return new V4i(this.y, 1, this.w, -1); }
  get ypnx(): V4i { return new V4i(this.y, 1, -1, this.x); }
  get ypny(): V4i { return new V4i(this.y, 1, -1, this.y); }
  get ypnz(): V4i { return new V4i(this.y, 1, -1, this.z); }
  get ypnw(): V4i { return new V4i(this.y, 1, -1, this.w); }
  get ypnn(): V4i { return new V4i(this.y, 1, -1, -1); }
  get ypno(): V4i { return new V4i(this.y, 1, -1, 0); }
  get ypnp(): V4i { return new V4i(this.y, 1, -1, 1); }
  get ypon(): V4i { return new V4i(this.y, 1, 0, -1); }
  get yppn(): V4i { return new V4i(this.y, 1, 1, -1); }
  get zxxn(): V4i { return new V4i(this.z, this.x, this.x, -1); }
  get zxyn(): V4i { return new V4i(this.z, this.x, this.y, -1); }
  get zxzn(): V4i { return new V4i(this.z, this.x, this.z, -1); }
  get zxwn(): V4i { return new V4i(this.z, this.x, this.w, -1); }
  get zxnx(): V4i { return new V4i(this.z, this.x, -1, this.x); }
  get zxny(): V4i { return new V4i(this.z, this.x, -1, this.y); }
  get zxnz(): V4i { return new V4i(this.z, this.x, -1, this.z); }
  get zxnw(): V4i { return new V4i(this.z, this.x, -1, this.w); }
  get zxnn(): V4i { return new V4i(this.z, this.x, -1, -1); }
  get zxno(): V4i { return new V4i(this.z, this.x, -1, 0); }
  get zxnp(): V4i { return new V4i(this.z, this.x, -1, 1); }
  get zxon(): V4i { return new V4i(this.z, this.x, 0, -1); }
  get zxpn(): V4i { return new V4i(this.z, this.x, 1, -1); }
  get zyxn(): V4i { return new V4i(this.z, this.y, this.x, -1); }
  get zyyn(): V4i { return new V4i(this.z, this.y, this.y, -1); }
  get zyzn(): V4i { return new V4i(this.z, this.y, this.z, -1); }
  get zywn(): V4i { return new V4i(this.z, this.y, this.w, -1); }
  get zynx(): V4i { return new V4i(this.z, this.y, -1, this.x); }
  get zyny(): V4i { return new V4i(this.z, this.y, -1, this.y); }
  get zynz(): V4i { return new V4i(this.z, this.y, -1, this.z); }
  get zynw(): V4i { return new V4i(this.z, this.y, -1, this.w); }
  get zynn(): V4i { return new V4i(this.z, this.y, -1, -1); }
  get zyno(): V4i { return new V4i(this.z, this.y, -1, 0); }
  get zynp(): V4i { return new V4i(this.z, this.y, -1, 1); }
  get zyon(): V4i { return new V4i(this.z, this.y, 0, -1); }
  get zypn(): V4i { return new V4i(this.z, this.y, 1, -1); }
  get zzxn(): V4i { return new V4i(this.z, this.z, this.x, -1); }
  get zzyn(): V4i { return new V4i(this.z, this.z, this.y, -1); }
  get zzzn(): V4i { return new V4i(this.z, this.z, this.z, -1); }
  get zzwn(): V4i { return new V4i(this.z, this.z, this.w, -1); }
  get zznx(): V4i { return new V4i(this.z, this.z, -1, this.x); }
  get zzny(): V4i { return new V4i(this.z, this.z, -1, this.y); }
  get zznz(): V4i { return new V4i(this.z, this.z, -1, this.z); }
  get zznw(): V4i { return new V4i(this.z, this.z, -1, this.w); }
  get zznn(): V4i { return new V4i(this.z, this.z, -1, -1); }
  get zzno(): V4i { return new V4i(this.z, this.z, -1, 0); }
  get zznp(): V4i { return new V4i(this.z, this.z, -1, 1); }
  get zzon(): V4i { return new V4i(this.z, this.z, 0, -1); }
  get zzpn(): V4i { return new V4i(this.z, this.z, 1, -1); }
  get zwxn(): V4i { return new V4i(this.z, this.w, this.x, -1); }
  get zwyn(): V4i { return new V4i(this.z, this.w, this.y, -1); }
  get zwzn(): V4i { return new V4i(this.z, this.w, this.z, -1); }
  get zwwn(): V4i { return new V4i(this.z, this.w, this.w, -1); }
  get zwnx(): V4i { return new V4i(this.z, this.w, -1, this.x); }
  get zwny(): V4i { return new V4i(this.z, this.w, -1, this.y); }
  get zwnz(): V4i { return new V4i(this.z, this.w, -1, this.z); }
  get zwnw(): V4i { return new V4i(this.z, this.w, -1, this.w); }
  get zwnn(): V4i { return new V4i(this.z, this.w, -1, -1); }
  get zwno(): V4i { return new V4i(this.z, this.w, -1, 0); }
  get zwnp(): V4i { return new V4i(this.z, this.w, -1, 1); }
  get zwon(): V4i { return new V4i(this.z, this.w, 0, -1); }
  get zwpn(): V4i { return new V4i(this.z, this.w, 1, -1); }
  get znxx(): V4i { return new V4i(this.z, -1, this.x, this.x); }
  get znxy(): V4i { return new V4i(this.z, -1, this.x, this.y); }
  get znxz(): V4i { return new V4i(this.z, -1, this.x, this.z); }
  get znxw(): V4i { return new V4i(this.z, -1, this.x, this.w); }
  get znxn(): V4i { return new V4i(this.z, -1, this.x, -1); }
  get znxo(): V4i { return new V4i(this.z, -1, this.x, 0); }
  get znxp(): V4i { return new V4i(this.z, -1, this.x, 1); }
  get znyx(): V4i { return new V4i(this.z, -1, this.y, this.x); }
  get znyy(): V4i { return new V4i(this.z, -1, this.y, this.y); }
  get znyz(): V4i { return new V4i(this.z, -1, this.y, this.z); }
  get znyw(): V4i { return new V4i(this.z, -1, this.y, this.w); }
  get znyn(): V4i { return new V4i(this.z, -1, this.y, -1); }
  get znyo(): V4i { return new V4i(this.z, -1, this.y, 0); }
  get znyp(): V4i { return new V4i(this.z, -1, this.y, 1); }
  get znzx(): V4i { return new V4i(this.z, -1, this.z, this.x); }
  get znzy(): V4i { return new V4i(this.z, -1, this.z, this.y); }
  get znzz(): V4i { return new V4i(this.z, -1, this.z, this.z); }
  get znzw(): V4i { return new V4i(this.z, -1, this.z, this.w); }
  get znzn(): V4i { return new V4i(this.z, -1, this.z, -1); }
  get znzo(): V4i { return new V4i(this.z, -1, this.z, 0); }
  get znzp(): V4i { return new V4i(this.z, -1, this.z, 1); }
  get znwx(): V4i { return new V4i(this.z, -1, this.w, this.x); }
  get znwy(): V4i { return new V4i(this.z, -1, this.w, this.y); }
  get znwz(): V4i { return new V4i(this.z, -1, this.w, this.z); }
  get znww(): V4i { return new V4i(this.z, -1, this.w, this.w); }
  get znwn(): V4i { return new V4i(this.z, -1, this.w, -1); }
  get znwo(): V4i { return new V4i(this.z, -1, this.w, 0); }
  get znwp(): V4i { return new V4i(this.z, -1, this.w, 1); }
  get znnx(): V4i { return new V4i(this.z, -1, -1, this.x); }
  get znny(): V4i { return new V4i(this.z, -1, -1, this.y); }
  get znnz(): V4i { return new V4i(this.z, -1, -1, this.z); }
  get znnw(): V4i { return new V4i(this.z, -1, -1, this.w); }
  get znnn(): V4i { return new V4i(this.z, -1, -1, -1); }
  get znno(): V4i { return new V4i(this.z, -1, -1, 0); }
  get znnp(): V4i { return new V4i(this.z, -1, -1, 1); }
  get znox(): V4i { return new V4i(this.z, -1, 0, this.x); }
  get znoy(): V4i { return new V4i(this.z, -1, 0, this.y); }
  get znoz(): V4i { return new V4i(this.z, -1, 0, this.z); }
  get znow(): V4i { return new V4i(this.z, -1, 0, this.w); }
  get znon(): V4i { return new V4i(this.z, -1, 0, -1); }
  get znoo(): V4i { return new V4i(this.z, -1, 0, 0); }
  get znop(): V4i { return new V4i(this.z, -1, 0, 1); }
  get znpx(): V4i { return new V4i(this.z, -1, 1, this.x); }
  get znpy(): V4i { return new V4i(this.z, -1, 1, this.y); }
  get znpz(): V4i { return new V4i(this.z, -1, 1, this.z); }
  get znpw(): V4i { return new V4i(this.z, -1, 1, this.w); }
  get znpn(): V4i { return new V4i(this.z, -1, 1, -1); }
  get znpo(): V4i { return new V4i(this.z, -1, 1, 0); }
  get znpp(): V4i { return new V4i(this.z, -1, 1, 1); }
  get zoxn(): V4i { return new V4i(this.z, 0, this.x, -1); }
  get zoyn(): V4i { return new V4i(this.z, 0, this.y, -1); }
  get zozn(): V4i { return new V4i(this.z, 0, this.z, -1); }
  get zown(): V4i { return new V4i(this.z, 0, this.w, -1); }
  get zonx(): V4i { return new V4i(this.z, 0, -1, this.x); }
  get zony(): V4i { return new V4i(this.z, 0, -1, this.y); }
  get zonz(): V4i { return new V4i(this.z, 0, -1, this.z); }
  get zonw(): V4i { return new V4i(this.z, 0, -1, this.w); }
  get zonn(): V4i { return new V4i(this.z, 0, -1, -1); }
  get zono(): V4i { return new V4i(this.z, 0, -1, 0); }
  get zonp(): V4i { return new V4i(this.z, 0, -1, 1); }
  get zoon(): V4i { return new V4i(this.z, 0, 0, -1); }
  get zopn(): V4i { return new V4i(this.z, 0, 1, -1); }
  get zpxn(): V4i { return new V4i(this.z, 1, this.x, -1); }
  get zpyn(): V4i { return new V4i(this.z, 1, this.y, -1); }
  get zpzn(): V4i { return new V4i(this.z, 1, this.z, -1); }
  get zpwn(): V4i { return new V4i(this.z, 1, this.w, -1); }
  get zpnx(): V4i { return new V4i(this.z, 1, -1, this.x); }
  get zpny(): V4i { return new V4i(this.z, 1, -1, this.y); }
  get zpnz(): V4i { return new V4i(this.z, 1, -1, this.z); }
  get zpnw(): V4i { return new V4i(this.z, 1, -1, this.w); }
  get zpnn(): V4i { return new V4i(this.z, 1, -1, -1); }
  get zpno(): V4i { return new V4i(this.z, 1, -1, 0); }
  get zpnp(): V4i { return new V4i(this.z, 1, -1, 1); }
  get zpon(): V4i { return new V4i(this.z, 1, 0, -1); }
  get zppn(): V4i { return new V4i(this.z, 1, 1, -1); }
  get wxxn(): V4i { return new V4i(this.w, this.x, this.x, -1); }
  get wxyn(): V4i { return new V4i(this.w, this.x, this.y, -1); }
  get wxzn(): V4i { return new V4i(this.w, this.x, this.z, -1); }
  get wxwn(): V4i { return new V4i(this.w, this.x, this.w, -1); }
  get wxnx(): V4i { return new V4i(this.w, this.x, -1, this.x); }
  get wxny(): V4i { return new V4i(this.w, this.x, -1, this.y); }
  get wxnz(): V4i { return new V4i(this.w, this.x, -1, this.z); }
  get wxnw(): V4i { return new V4i(this.w, this.x, -1, this.w); }
  get wxnn(): V4i { return new V4i(this.w, this.x, -1, -1); }
  get wxno(): V4i { return new V4i(this.w, this.x, -1, 0); }
  get wxnp(): V4i { return new V4i(this.w, this.x, -1, 1); }
  get wxon(): V4i { return new V4i(this.w, this.x, 0, -1); }
  get wxpn(): V4i { return new V4i(this.w, this.x, 1, -1); }
  get wyxn(): V4i { return new V4i(this.w, this.y, this.x, -1); }
  get wyyn(): V4i { return new V4i(this.w, this.y, this.y, -1); }
  get wyzn(): V4i { return new V4i(this.w, this.y, this.z, -1); }
  get wywn(): V4i { return new V4i(this.w, this.y, this.w, -1); }
  get wynx(): V4i { return new V4i(this.w, this.y, -1, this.x); }
  get wyny(): V4i { return new V4i(this.w, this.y, -1, this.y); }
  get wynz(): V4i { return new V4i(this.w, this.y, -1, this.z); }
  get wynw(): V4i { return new V4i(this.w, this.y, -1, this.w); }
  get wynn(): V4i { return new V4i(this.w, this.y, -1, -1); }
  get wyno(): V4i { return new V4i(this.w, this.y, -1, 0); }
  get wynp(): V4i { return new V4i(this.w, this.y, -1, 1); }
  get wyon(): V4i { return new V4i(this.w, this.y, 0, -1); }
  get wypn(): V4i { return new V4i(this.w, this.y, 1, -1); }
  get wzxn(): V4i { return new V4i(this.w, this.z, this.x, -1); }
  get wzyn(): V4i { return new V4i(this.w, this.z, this.y, -1); }
  get wzzn(): V4i { return new V4i(this.w, this.z, this.z, -1); }
  get wzwn(): V4i { return new V4i(this.w, this.z, this.w, -1); }
  get wznx(): V4i { return new V4i(this.w, this.z, -1, this.x); }
  get wzny(): V4i { return new V4i(this.w, this.z, -1, this.y); }
  get wznz(): V4i { return new V4i(this.w, this.z, -1, this.z); }
  get wznw(): V4i { return new V4i(this.w, this.z, -1, this.w); }
  get wznn(): V4i { return new V4i(this.w, this.z, -1, -1); }
  get wzno(): V4i { return new V4i(this.w, this.z, -1, 0); }
  get wznp(): V4i { return new V4i(this.w, this.z, -1, 1); }
  get wzon(): V4i { return new V4i(this.w, this.z, 0, -1); }
  get wzpn(): V4i { return new V4i(this.w, this.z, 1, -1); }
  get wwxn(): V4i { return new V4i(this.w, this.w, this.x, -1); }
  get wwyn(): V4i { return new V4i(this.w, this.w, this.y, -1); }
  get wwzn(): V4i { return new V4i(this.w, this.w, this.z, -1); }
  get wwwn(): V4i { return new V4i(this.w, this.w, this.w, -1); }
  get wwnx(): V4i { return new V4i(this.w, this.w, -1, this.x); }
  get wwny(): V4i { return new V4i(this.w, this.w, -1, this.y); }
  get wwnz(): V4i { return new V4i(this.w, this.w, -1, this.z); }
  get wwnw(): V4i { return new V4i(this.w, this.w, -1, this.w); }
  get wwnn(): V4i { return new V4i(this.w, this.w, -1, -1); }
  get wwno(): V4i { return new V4i(this.w, this.w, -1, 0); }
  get wwnp(): V4i { return new V4i(this.w, this.w, -1, 1); }
  get wwon(): V4i { return new V4i(this.w, this.w, 0, -1); }
  get wwpn(): V4i { return new V4i(this.w, this.w, 1, -1); }
  get wnxx(): V4i { return new V4i(this.w, -1, this.x, this.x); }
  get wnxy(): V4i { return new V4i(this.w, -1, this.x, this.y); }
  get wnxz(): V4i { return new V4i(this.w, -1, this.x, this.z); }
  get wnxw(): V4i { return new V4i(this.w, -1, this.x, this.w); }
  get wnxn(): V4i { return new V4i(this.w, -1, this.x, -1); }
  get wnxo(): V4i { return new V4i(this.w, -1, this.x, 0); }
  get wnxp(): V4i { return new V4i(this.w, -1, this.x, 1); }
  get wnyx(): V4i { return new V4i(this.w, -1, this.y, this.x); }
  get wnyy(): V4i { return new V4i(this.w, -1, this.y, this.y); }
  get wnyz(): V4i { return new V4i(this.w, -1, this.y, this.z); }
  get wnyw(): V4i { return new V4i(this.w, -1, this.y, this.w); }
  get wnyn(): V4i { return new V4i(this.w, -1, this.y, -1); }
  get wnyo(): V4i { return new V4i(this.w, -1, this.y, 0); }
  get wnyp(): V4i { return new V4i(this.w, -1, this.y, 1); }
  get wnzx(): V4i { return new V4i(this.w, -1, this.z, this.x); }
  get wnzy(): V4i { return new V4i(this.w, -1, this.z, this.y); }
  get wnzz(): V4i { return new V4i(this.w, -1, this.z, this.z); }
  get wnzw(): V4i { return new V4i(this.w, -1, this.z, this.w); }
  get wnzn(): V4i { return new V4i(this.w, -1, this.z, -1); }
  get wnzo(): V4i { return new V4i(this.w, -1, this.z, 0); }
  get wnzp(): V4i { return new V4i(this.w, -1, this.z, 1); }
  get wnwx(): V4i { return new V4i(this.w, -1, this.w, this.x); }
  get wnwy(): V4i { return new V4i(this.w, -1, this.w, this.y); }
  get wnwz(): V4i { return new V4i(this.w, -1, this.w, this.z); }
  get wnww(): V4i { return new V4i(this.w, -1, this.w, this.w); }
  get wnwn(): V4i { return new V4i(this.w, -1, this.w, -1); }
  get wnwo(): V4i { return new V4i(this.w, -1, this.w, 0); }
  get wnwp(): V4i { return new V4i(this.w, -1, this.w, 1); }
  get wnnx(): V4i { return new V4i(this.w, -1, -1, this.x); }
  get wnny(): V4i { return new V4i(this.w, -1, -1, this.y); }
  get wnnz(): V4i { return new V4i(this.w, -1, -1, this.z); }
  get wnnw(): V4i { return new V4i(this.w, -1, -1, this.w); }
  get wnnn(): V4i { return new V4i(this.w, -1, -1, -1); }
  get wnno(): V4i { return new V4i(this.w, -1, -1, 0); }
  get wnnp(): V4i { return new V4i(this.w, -1, -1, 1); }
  get wnox(): V4i { return new V4i(this.w, -1, 0, this.x); }
  get wnoy(): V4i { return new V4i(this.w, -1, 0, this.y); }
  get wnoz(): V4i { return new V4i(this.w, -1, 0, this.z); }
  get wnow(): V4i { return new V4i(this.w, -1, 0, this.w); }
  get wnon(): V4i { return new V4i(this.w, -1, 0, -1); }
  get wnoo(): V4i { return new V4i(this.w, -1, 0, 0); }
  get wnop(): V4i { return new V4i(this.w, -1, 0, 1); }
  get wnpx(): V4i { return new V4i(this.w, -1, 1, this.x); }
  get wnpy(): V4i { return new V4i(this.w, -1, 1, this.y); }
  get wnpz(): V4i { return new V4i(this.w, -1, 1, this.z); }
  get wnpw(): V4i { return new V4i(this.w, -1, 1, this.w); }
  get wnpn(): V4i { return new V4i(this.w, -1, 1, -1); }
  get wnpo(): V4i { return new V4i(this.w, -1, 1, 0); }
  get wnpp(): V4i { return new V4i(this.w, -1, 1, 1); }
  get woxn(): V4i { return new V4i(this.w, 0, this.x, -1); }
  get woyn(): V4i { return new V4i(this.w, 0, this.y, -1); }
  get wozn(): V4i { return new V4i(this.w, 0, this.z, -1); }
  get wown(): V4i { return new V4i(this.w, 0, this.w, -1); }
  get wonx(): V4i { return new V4i(this.w, 0, -1, this.x); }
  get wony(): V4i { return new V4i(this.w, 0, -1, this.y); }
  get wonz(): V4i { return new V4i(this.w, 0, -1, this.z); }
  get wonw(): V4i { return new V4i(this.w, 0, -1, this.w); }
  get wonn(): V4i { return new V4i(this.w, 0, -1, -1); }
  get wono(): V4i { return new V4i(this.w, 0, -1, 0); }
  get wonp(): V4i { return new V4i(this.w, 0, -1, 1); }
  get woon(): V4i { return new V4i(this.w, 0, 0, -1); }
  get wopn(): V4i { return new V4i(this.w, 0, 1, -1); }
  get wpxn(): V4i { return new V4i(this.w, 1, this.x, -1); }
  get wpyn(): V4i { return new V4i(this.w, 1, this.y, -1); }
  get wpzn(): V4i { return new V4i(this.w, 1, this.z, -1); }
  get wpwn(): V4i { return new V4i(this.w, 1, this.w, -1); }
  get wpnx(): V4i { return new V4i(this.w, 1, -1, this.x); }
  get wpny(): V4i { return new V4i(this.w, 1, -1, this.y); }
  get wpnz(): V4i { return new V4i(this.w, 1, -1, this.z); }
  get wpnw(): V4i { return new V4i(this.w, 1, -1, this.w); }
  get wpnn(): V4i { return new V4i(this.w, 1, -1, -1); }
  get wpno(): V4i { return new V4i(this.w, 1, -1, 0); }
  get wpnp(): V4i { return new V4i(this.w, 1, -1, 1); }
  get wpon(): V4i { return new V4i(this.w, 1, 0, -1); }
  get wppn(): V4i { return new V4i(this.w, 1, 1, -1); }
  get nxxx(): V4i { return new V4i(-1, this.x, this.x, this.x); }
  get nxxy(): V4i { return new V4i(-1, this.x, this.x, this.y); }
  get nxxz(): V4i { return new V4i(-1, this.x, this.x, this.z); }
  get nxxw(): V4i { return new V4i(-1, this.x, this.x, this.w); }
  get nxxn(): V4i { return new V4i(-1, this.x, this.x, -1); }
  get nxxo(): V4i { return new V4i(-1, this.x, this.x, 0); }
  get nxxp(): V4i { return new V4i(-1, this.x, this.x, 1); }
  get nxyx(): V4i { return new V4i(-1, this.x, this.y, this.x); }
  get nxyy(): V4i { return new V4i(-1, this.x, this.y, this.y); }
  get nxyz(): V4i { return new V4i(-1, this.x, this.y, this.z); }
  get nxyw(): V4i { return new V4i(-1, this.x, this.y, this.w); }
  get nxyn(): V4i { return new V4i(-1, this.x, this.y, -1); }
  get nxyo(): V4i { return new V4i(-1, this.x, this.y, 0); }
  get nxyp(): V4i { return new V4i(-1, this.x, this.y, 1); }
  get nxzx(): V4i { return new V4i(-1, this.x, this.z, this.x); }
  get nxzy(): V4i { return new V4i(-1, this.x, this.z, this.y); }
  get nxzz(): V4i { return new V4i(-1, this.x, this.z, this.z); }
  get nxzw(): V4i { return new V4i(-1, this.x, this.z, this.w); }
  get nxzn(): V4i { return new V4i(-1, this.x, this.z, -1); }
  get nxzo(): V4i { return new V4i(-1, this.x, this.z, 0); }
  get nxzp(): V4i { return new V4i(-1, this.x, this.z, 1); }
  get nxwx(): V4i { return new V4i(-1, this.x, this.w, this.x); }
  get nxwy(): V4i { return new V4i(-1, this.x, this.w, this.y); }
  get nxwz(): V4i { return new V4i(-1, this.x, this.w, this.z); }
  get nxww(): V4i { return new V4i(-1, this.x, this.w, this.w); }
  get nxwn(): V4i { return new V4i(-1, this.x, this.w, -1); }
  get nxwo(): V4i { return new V4i(-1, this.x, this.w, 0); }
  get nxwp(): V4i { return new V4i(-1, this.x, this.w, 1); }
  get nxnx(): V4i { return new V4i(-1, this.x, -1, this.x); }
  get nxny(): V4i { return new V4i(-1, this.x, -1, this.y); }
  get nxnz(): V4i { return new V4i(-1, this.x, -1, this.z); }
  get nxnw(): V4i { return new V4i(-1, this.x, -1, this.w); }
  get nxnn(): V4i { return new V4i(-1, this.x, -1, -1); }
  get nxno(): V4i { return new V4i(-1, this.x, -1, 0); }
  get nxnp(): V4i { return new V4i(-1, this.x, -1, 1); }
  get nxox(): V4i { return new V4i(-1, this.x, 0, this.x); }
  get nxoy(): V4i { return new V4i(-1, this.x, 0, this.y); }
  get nxoz(): V4i { return new V4i(-1, this.x, 0, this.z); }
  get nxow(): V4i { return new V4i(-1, this.x, 0, this.w); }
  get nxon(): V4i { return new V4i(-1, this.x, 0, -1); }
  get nxoo(): V4i { return new V4i(-1, this.x, 0, 0); }
  get nxop(): V4i { return new V4i(-1, this.x, 0, 1); }
  get nxpx(): V4i { return new V4i(-1, this.x, 1, this.x); }
  get nxpy(): V4i { return new V4i(-1, this.x, 1, this.y); }
  get nxpz(): V4i { return new V4i(-1, this.x, 1, this.z); }
  get nxpw(): V4i { return new V4i(-1, this.x, 1, this.w); }
  get nxpn(): V4i { return new V4i(-1, this.x, 1, -1); }
  get nxpo(): V4i { return new V4i(-1, this.x, 1, 0); }
  get nxpp(): V4i { return new V4i(-1, this.x, 1, 1); }
  get nyxx(): V4i { return new V4i(-1, this.y, this.x, this.x); }
  get nyxy(): V4i { return new V4i(-1, this.y, this.x, this.y); }
  get nyxz(): V4i { return new V4i(-1, this.y, this.x, this.z); }
  get nyxw(): V4i { return new V4i(-1, this.y, this.x, this.w); }
  get nyxn(): V4i { return new V4i(-1, this.y, this.x, -1); }
  get nyxo(): V4i { return new V4i(-1, this.y, this.x, 0); }
  get nyxp(): V4i { return new V4i(-1, this.y, this.x, 1); }
  get nyyx(): V4i { return new V4i(-1, this.y, this.y, this.x); }
  get nyyy(): V4i { return new V4i(-1, this.y, this.y, this.y); }
  get nyyz(): V4i { return new V4i(-1, this.y, this.y, this.z); }
  get nyyw(): V4i { return new V4i(-1, this.y, this.y, this.w); }
  get nyyn(): V4i { return new V4i(-1, this.y, this.y, -1); }
  get nyyo(): V4i { return new V4i(-1, this.y, this.y, 0); }
  get nyyp(): V4i { return new V4i(-1, this.y, this.y, 1); }
  get nyzx(): V4i { return new V4i(-1, this.y, this.z, this.x); }
  get nyzy(): V4i { return new V4i(-1, this.y, this.z, this.y); }
  get nyzz(): V4i { return new V4i(-1, this.y, this.z, this.z); }
  get nyzw(): V4i { return new V4i(-1, this.y, this.z, this.w); }
  get nyzn(): V4i { return new V4i(-1, this.y, this.z, -1); }
  get nyzo(): V4i { return new V4i(-1, this.y, this.z, 0); }
  get nyzp(): V4i { return new V4i(-1, this.y, this.z, 1); }
  get nywx(): V4i { return new V4i(-1, this.y, this.w, this.x); }
  get nywy(): V4i { return new V4i(-1, this.y, this.w, this.y); }
  get nywz(): V4i { return new V4i(-1, this.y, this.w, this.z); }
  get nyww(): V4i { return new V4i(-1, this.y, this.w, this.w); }
  get nywn(): V4i { return new V4i(-1, this.y, this.w, -1); }
  get nywo(): V4i { return new V4i(-1, this.y, this.w, 0); }
  get nywp(): V4i { return new V4i(-1, this.y, this.w, 1); }
  get nynx(): V4i { return new V4i(-1, this.y, -1, this.x); }
  get nyny(): V4i { return new V4i(-1, this.y, -1, this.y); }
  get nynz(): V4i { return new V4i(-1, this.y, -1, this.z); }
  get nynw(): V4i { return new V4i(-1, this.y, -1, this.w); }
  get nynn(): V4i { return new V4i(-1, this.y, -1, -1); }
  get nyno(): V4i { return new V4i(-1, this.y, -1, 0); }
  get nynp(): V4i { return new V4i(-1, this.y, -1, 1); }
  get nyox(): V4i { return new V4i(-1, this.y, 0, this.x); }
  get nyoy(): V4i { return new V4i(-1, this.y, 0, this.y); }
  get nyoz(): V4i { return new V4i(-1, this.y, 0, this.z); }
  get nyow(): V4i { return new V4i(-1, this.y, 0, this.w); }
  get nyon(): V4i { return new V4i(-1, this.y, 0, -1); }
  get nyoo(): V4i { return new V4i(-1, this.y, 0, 0); }
  get nyop(): V4i { return new V4i(-1, this.y, 0, 1); }
  get nypx(): V4i { return new V4i(-1, this.y, 1, this.x); }
  get nypy(): V4i { return new V4i(-1, this.y, 1, this.y); }
  get nypz(): V4i { return new V4i(-1, this.y, 1, this.z); }
  get nypw(): V4i { return new V4i(-1, this.y, 1, this.w); }
  get nypn(): V4i { return new V4i(-1, this.y, 1, -1); }
  get nypo(): V4i { return new V4i(-1, this.y, 1, 0); }
  get nypp(): V4i { return new V4i(-1, this.y, 1, 1); }
  get nzxx(): V4i { return new V4i(-1, this.z, this.x, this.x); }
  get nzxy(): V4i { return new V4i(-1, this.z, this.x, this.y); }
  get nzxz(): V4i { return new V4i(-1, this.z, this.x, this.z); }
  get nzxw(): V4i { return new V4i(-1, this.z, this.x, this.w); }
  get nzxn(): V4i { return new V4i(-1, this.z, this.x, -1); }
  get nzxo(): V4i { return new V4i(-1, this.z, this.x, 0); }
  get nzxp(): V4i { return new V4i(-1, this.z, this.x, 1); }
  get nzyx(): V4i { return new V4i(-1, this.z, this.y, this.x); }
  get nzyy(): V4i { return new V4i(-1, this.z, this.y, this.y); }
  get nzyz(): V4i { return new V4i(-1, this.z, this.y, this.z); }
  get nzyw(): V4i { return new V4i(-1, this.z, this.y, this.w); }
  get nzyn(): V4i { return new V4i(-1, this.z, this.y, -1); }
  get nzyo(): V4i { return new V4i(-1, this.z, this.y, 0); }
  get nzyp(): V4i { return new V4i(-1, this.z, this.y, 1); }
  get nzzx(): V4i { return new V4i(-1, this.z, this.z, this.x); }
  get nzzy(): V4i { return new V4i(-1, this.z, this.z, this.y); }
  get nzzz(): V4i { return new V4i(-1, this.z, this.z, this.z); }
  get nzzw(): V4i { return new V4i(-1, this.z, this.z, this.w); }
  get nzzn(): V4i { return new V4i(-1, this.z, this.z, -1); }
  get nzzo(): V4i { return new V4i(-1, this.z, this.z, 0); }
  get nzzp(): V4i { return new V4i(-1, this.z, this.z, 1); }
  get nzwx(): V4i { return new V4i(-1, this.z, this.w, this.x); }
  get nzwy(): V4i { return new V4i(-1, this.z, this.w, this.y); }
  get nzwz(): V4i { return new V4i(-1, this.z, this.w, this.z); }
  get nzww(): V4i { return new V4i(-1, this.z, this.w, this.w); }
  get nzwn(): V4i { return new V4i(-1, this.z, this.w, -1); }
  get nzwo(): V4i { return new V4i(-1, this.z, this.w, 0); }
  get nzwp(): V4i { return new V4i(-1, this.z, this.w, 1); }
  get nznx(): V4i { return new V4i(-1, this.z, -1, this.x); }
  get nzny(): V4i { return new V4i(-1, this.z, -1, this.y); }
  get nznz(): V4i { return new V4i(-1, this.z, -1, this.z); }
  get nznw(): V4i { return new V4i(-1, this.z, -1, this.w); }
  get nznn(): V4i { return new V4i(-1, this.z, -1, -1); }
  get nzno(): V4i { return new V4i(-1, this.z, -1, 0); }
  get nznp(): V4i { return new V4i(-1, this.z, -1, 1); }
  get nzox(): V4i { return new V4i(-1, this.z, 0, this.x); }
  get nzoy(): V4i { return new V4i(-1, this.z, 0, this.y); }
  get nzoz(): V4i { return new V4i(-1, this.z, 0, this.z); }
  get nzow(): V4i { return new V4i(-1, this.z, 0, this.w); }
  get nzon(): V4i { return new V4i(-1, this.z, 0, -1); }
  get nzoo(): V4i { return new V4i(-1, this.z, 0, 0); }
  get nzop(): V4i { return new V4i(-1, this.z, 0, 1); }
  get nzpx(): V4i { return new V4i(-1, this.z, 1, this.x); }
  get nzpy(): V4i { return new V4i(-1, this.z, 1, this.y); }
  get nzpz(): V4i { return new V4i(-1, this.z, 1, this.z); }
  get nzpw(): V4i { return new V4i(-1, this.z, 1, this.w); }
  get nzpn(): V4i { return new V4i(-1, this.z, 1, -1); }
  get nzpo(): V4i { return new V4i(-1, this.z, 1, 0); }
  get nzpp(): V4i { return new V4i(-1, this.z, 1, 1); }
  get nwxx(): V4i { return new V4i(-1, this.w, this.x, this.x); }
  get nwxy(): V4i { return new V4i(-1, this.w, this.x, this.y); }
  get nwxz(): V4i { return new V4i(-1, this.w, this.x, this.z); }
  get nwxw(): V4i { return new V4i(-1, this.w, this.x, this.w); }
  get nwxn(): V4i { return new V4i(-1, this.w, this.x, -1); }
  get nwxo(): V4i { return new V4i(-1, this.w, this.x, 0); }
  get nwxp(): V4i { return new V4i(-1, this.w, this.x, 1); }
  get nwyx(): V4i { return new V4i(-1, this.w, this.y, this.x); }
  get nwyy(): V4i { return new V4i(-1, this.w, this.y, this.y); }
  get nwyz(): V4i { return new V4i(-1, this.w, this.y, this.z); }
  get nwyw(): V4i { return new V4i(-1, this.w, this.y, this.w); }
  get nwyn(): V4i { return new V4i(-1, this.w, this.y, -1); }
  get nwyo(): V4i { return new V4i(-1, this.w, this.y, 0); }
  get nwyp(): V4i { return new V4i(-1, this.w, this.y, 1); }
  get nwzx(): V4i { return new V4i(-1, this.w, this.z, this.x); }
  get nwzy(): V4i { return new V4i(-1, this.w, this.z, this.y); }
  get nwzz(): V4i { return new V4i(-1, this.w, this.z, this.z); }
  get nwzw(): V4i { return new V4i(-1, this.w, this.z, this.w); }
  get nwzn(): V4i { return new V4i(-1, this.w, this.z, -1); }
  get nwzo(): V4i { return new V4i(-1, this.w, this.z, 0); }
  get nwzp(): V4i { return new V4i(-1, this.w, this.z, 1); }
  get nwwx(): V4i { return new V4i(-1, this.w, this.w, this.x); }
  get nwwy(): V4i { return new V4i(-1, this.w, this.w, this.y); }
  get nwwz(): V4i { return new V4i(-1, this.w, this.w, this.z); }
  get nwww(): V4i { return new V4i(-1, this.w, this.w, this.w); }
  get nwwn(): V4i { return new V4i(-1, this.w, this.w, -1); }
  get nwwo(): V4i { return new V4i(-1, this.w, this.w, 0); }
  get nwwp(): V4i { return new V4i(-1, this.w, this.w, 1); }
  get nwnx(): V4i { return new V4i(-1, this.w, -1, this.x); }
  get nwny(): V4i { return new V4i(-1, this.w, -1, this.y); }
  get nwnz(): V4i { return new V4i(-1, this.w, -1, this.z); }
  get nwnw(): V4i { return new V4i(-1, this.w, -1, this.w); }
  get nwnn(): V4i { return new V4i(-1, this.w, -1, -1); }
  get nwno(): V4i { return new V4i(-1, this.w, -1, 0); }
  get nwnp(): V4i { return new V4i(-1, this.w, -1, 1); }
  get nwox(): V4i { return new V4i(-1, this.w, 0, this.x); }
  get nwoy(): V4i { return new V4i(-1, this.w, 0, this.y); }
  get nwoz(): V4i { return new V4i(-1, this.w, 0, this.z); }
  get nwow(): V4i { return new V4i(-1, this.w, 0, this.w); }
  get nwon(): V4i { return new V4i(-1, this.w, 0, -1); }
  get nwoo(): V4i { return new V4i(-1, this.w, 0, 0); }
  get nwop(): V4i { return new V4i(-1, this.w, 0, 1); }
  get nwpx(): V4i { return new V4i(-1, this.w, 1, this.x); }
  get nwpy(): V4i { return new V4i(-1, this.w, 1, this.y); }
  get nwpz(): V4i { return new V4i(-1, this.w, 1, this.z); }
  get nwpw(): V4i { return new V4i(-1, this.w, 1, this.w); }
  get nwpn(): V4i { return new V4i(-1, this.w, 1, -1); }
  get nwpo(): V4i { return new V4i(-1, this.w, 1, 0); }
  get nwpp(): V4i { return new V4i(-1, this.w, 1, 1); }
  get nnxx(): V4i { return new V4i(-1, -1, this.x, this.x); }
  get nnxy(): V4i { return new V4i(-1, -1, this.x, this.y); }
  get nnxz(): V4i { return new V4i(-1, -1, this.x, this.z); }
  get nnxw(): V4i { return new V4i(-1, -1, this.x, this.w); }
  get nnxn(): V4i { return new V4i(-1, -1, this.x, -1); }
  get nnxo(): V4i { return new V4i(-1, -1, this.x, 0); }
  get nnxp(): V4i { return new V4i(-1, -1, this.x, 1); }
  get nnyx(): V4i { return new V4i(-1, -1, this.y, this.x); }
  get nnyy(): V4i { return new V4i(-1, -1, this.y, this.y); }
  get nnyz(): V4i { return new V4i(-1, -1, this.y, this.z); }
  get nnyw(): V4i { return new V4i(-1, -1, this.y, this.w); }
  get nnyn(): V4i { return new V4i(-1, -1, this.y, -1); }
  get nnyo(): V4i { return new V4i(-1, -1, this.y, 0); }
  get nnyp(): V4i { return new V4i(-1, -1, this.y, 1); }
  get nnzx(): V4i { return new V4i(-1, -1, this.z, this.x); }
  get nnzy(): V4i { return new V4i(-1, -1, this.z, this.y); }
  get nnzz(): V4i { return new V4i(-1, -1, this.z, this.z); }
  get nnzw(): V4i { return new V4i(-1, -1, this.z, this.w); }
  get nnzn(): V4i { return new V4i(-1, -1, this.z, -1); }
  get nnzo(): V4i { return new V4i(-1, -1, this.z, 0); }
  get nnzp(): V4i { return new V4i(-1, -1, this.z, 1); }
  get nnwx(): V4i { return new V4i(-1, -1, this.w, this.x); }
  get nnwy(): V4i { return new V4i(-1, -1, this.w, this.y); }
  get nnwz(): V4i { return new V4i(-1, -1, this.w, this.z); }
  get nnww(): V4i { return new V4i(-1, -1, this.w, this.w); }
  get nnwn(): V4i { return new V4i(-1, -1, this.w, -1); }
  get nnwo(): V4i { return new V4i(-1, -1, this.w, 0); }
  get nnwp(): V4i { return new V4i(-1, -1, this.w, 1); }
  get nnnx(): V4i { return new V4i(-1, -1, -1, this.x); }
  get nnny(): V4i { return new V4i(-1, -1, -1, this.y); }
  get nnnz(): V4i { return new V4i(-1, -1, -1, this.z); }
  get nnnw(): V4i { return new V4i(-1, -1, -1, this.w); }
  get nnox(): V4i { return new V4i(-1, -1, 0, this.x); }
  get nnoy(): V4i { return new V4i(-1, -1, 0, this.y); }
  get nnoz(): V4i { return new V4i(-1, -1, 0, this.z); }
  get nnow(): V4i { return new V4i(-1, -1, 0, this.w); }
  get nnpx(): V4i { return new V4i(-1, -1, 1, this.x); }
  get nnpy(): V4i { return new V4i(-1, -1, 1, this.y); }
  get nnpz(): V4i { return new V4i(-1, -1, 1, this.z); }
  get nnpw(): V4i { return new V4i(-1, -1, 1, this.w); }
  get noxx(): V4i { return new V4i(-1, 0, this.x, this.x); }
  get noxy(): V4i { return new V4i(-1, 0, this.x, this.y); }
  get noxz(): V4i { return new V4i(-1, 0, this.x, this.z); }
  get noxw(): V4i { return new V4i(-1, 0, this.x, this.w); }
  get noxn(): V4i { return new V4i(-1, 0, this.x, -1); }
  get noxo(): V4i { return new V4i(-1, 0, this.x, 0); }
  get noxp(): V4i { return new V4i(-1, 0, this.x, 1); }
  get noyx(): V4i { return new V4i(-1, 0, this.y, this.x); }
  get noyy(): V4i { return new V4i(-1, 0, this.y, this.y); }
  get noyz(): V4i { return new V4i(-1, 0, this.y, this.z); }
  get noyw(): V4i { return new V4i(-1, 0, this.y, this.w); }
  get noyn(): V4i { return new V4i(-1, 0, this.y, -1); }
  get noyo(): V4i { return new V4i(-1, 0, this.y, 0); }
  get noyp(): V4i { return new V4i(-1, 0, this.y, 1); }
  get nozx(): V4i { return new V4i(-1, 0, this.z, this.x); }
  get nozy(): V4i { return new V4i(-1, 0, this.z, this.y); }
  get nozz(): V4i { return new V4i(-1, 0, this.z, this.z); }
  get nozw(): V4i { return new V4i(-1, 0, this.z, this.w); }
  get nozn(): V4i { return new V4i(-1, 0, this.z, -1); }
  get nozo(): V4i { return new V4i(-1, 0, this.z, 0); }
  get nozp(): V4i { return new V4i(-1, 0, this.z, 1); }
  get nowx(): V4i { return new V4i(-1, 0, this.w, this.x); }
  get nowy(): V4i { return new V4i(-1, 0, this.w, this.y); }
  get nowz(): V4i { return new V4i(-1, 0, this.w, this.z); }
  get noww(): V4i { return new V4i(-1, 0, this.w, this.w); }
  get nown(): V4i { return new V4i(-1, 0, this.w, -1); }
  get nowo(): V4i { return new V4i(-1, 0, this.w, 0); }
  get nowp(): V4i { return new V4i(-1, 0, this.w, 1); }
  get nonx(): V4i { return new V4i(-1, 0, -1, this.x); }
  get nony(): V4i { return new V4i(-1, 0, -1, this.y); }
  get nonz(): V4i { return new V4i(-1, 0, -1, this.z); }
  get nonw(): V4i { return new V4i(-1, 0, -1, this.w); }
  get noox(): V4i { return new V4i(-1, 0, 0, this.x); }
  get nooy(): V4i { return new V4i(-1, 0, 0, this.y); }
  get nooz(): V4i { return new V4i(-1, 0, 0, this.z); }
  get noow(): V4i { return new V4i(-1, 0, 0, this.w); }
  get nopx(): V4i { return new V4i(-1, 0, 1, this.x); }
  get nopy(): V4i { return new V4i(-1, 0, 1, this.y); }
  get nopz(): V4i { return new V4i(-1, 0, 1, this.z); }
  get nopw(): V4i { return new V4i(-1, 0, 1, this.w); }
  get npxx(): V4i { return new V4i(-1, 1, this.x, this.x); }
  get npxy(): V4i { return new V4i(-1, 1, this.x, this.y); }
  get npxz(): V4i { return new V4i(-1, 1, this.x, this.z); }
  get npxw(): V4i { return new V4i(-1, 1, this.x, this.w); }
  get npxn(): V4i { return new V4i(-1, 1, this.x, -1); }
  get npxo(): V4i { return new V4i(-1, 1, this.x, 0); }
  get npxp(): V4i { return new V4i(-1, 1, this.x, 1); }
  get npyx(): V4i { return new V4i(-1, 1, this.y, this.x); }
  get npyy(): V4i { return new V4i(-1, 1, this.y, this.y); }
  get npyz(): V4i { return new V4i(-1, 1, this.y, this.z); }
  get npyw(): V4i { return new V4i(-1, 1, this.y, this.w); }
  get npyn(): V4i { return new V4i(-1, 1, this.y, -1); }
  get npyo(): V4i { return new V4i(-1, 1, this.y, 0); }
  get npyp(): V4i { return new V4i(-1, 1, this.y, 1); }
  get npzx(): V4i { return new V4i(-1, 1, this.z, this.x); }
  get npzy(): V4i { return new V4i(-1, 1, this.z, this.y); }
  get npzz(): V4i { return new V4i(-1, 1, this.z, this.z); }
  get npzw(): V4i { return new V4i(-1, 1, this.z, this.w); }
  get npzn(): V4i { return new V4i(-1, 1, this.z, -1); }
  get npzo(): V4i { return new V4i(-1, 1, this.z, 0); }
  get npzp(): V4i { return new V4i(-1, 1, this.z, 1); }
  get npwx(): V4i { return new V4i(-1, 1, this.w, this.x); }
  get npwy(): V4i { return new V4i(-1, 1, this.w, this.y); }
  get npwz(): V4i { return new V4i(-1, 1, this.w, this.z); }
  get npww(): V4i { return new V4i(-1, 1, this.w, this.w); }
  get npwn(): V4i { return new V4i(-1, 1, this.w, -1); }
  get npwo(): V4i { return new V4i(-1, 1, this.w, 0); }
  get npwp(): V4i { return new V4i(-1, 1, this.w, 1); }
  get npnx(): V4i { return new V4i(-1, 1, -1, this.x); }
  get npny(): V4i { return new V4i(-1, 1, -1, this.y); }
  get npnz(): V4i { return new V4i(-1, 1, -1, this.z); }
  get npnw(): V4i { return new V4i(-1, 1, -1, this.w); }
  get npox(): V4i { return new V4i(-1, 1, 0, this.x); }
  get npoy(): V4i { return new V4i(-1, 1, 0, this.y); }
  get npoz(): V4i { return new V4i(-1, 1, 0, this.z); }
  get npow(): V4i { return new V4i(-1, 1, 0, this.w); }
  get nppx(): V4i { return new V4i(-1, 1, 1, this.x); }
  get nppy(): V4i { return new V4i(-1, 1, 1, this.y); }
  get nppz(): V4i { return new V4i(-1, 1, 1, this.z); }
  get nppw(): V4i { return new V4i(-1, 1, 1, this.w); }
  get oxxn(): V4i { return new V4i(0, this.x, this.x, -1); }
  get oxyn(): V4i { return new V4i(0, this.x, this.y, -1); }
  get oxzn(): V4i { return new V4i(0, this.x, this.z, -1); }
  get oxwn(): V4i { return new V4i(0, this.x, this.w, -1); }
  get oxnx(): V4i { return new V4i(0, this.x, -1, this.x); }
  get oxny(): V4i { return new V4i(0, this.x, -1, this.y); }
  get oxnz(): V4i { return new V4i(0, this.x, -1, this.z); }
  get oxnw(): V4i { return new V4i(0, this.x, -1, this.w); }
  get oxnn(): V4i { return new V4i(0, this.x, -1, -1); }
  get oxno(): V4i { return new V4i(0, this.x, -1, 0); }
  get oxnp(): V4i { return new V4i(0, this.x, -1, 1); }
  get oxon(): V4i { return new V4i(0, this.x, 0, -1); }
  get oxpn(): V4i { return new V4i(0, this.x, 1, -1); }
  get oyxn(): V4i { return new V4i(0, this.y, this.x, -1); }
  get oyyn(): V4i { return new V4i(0, this.y, this.y, -1); }
  get oyzn(): V4i { return new V4i(0, this.y, this.z, -1); }
  get oywn(): V4i { return new V4i(0, this.y, this.w, -1); }
  get oynx(): V4i { return new V4i(0, this.y, -1, this.x); }
  get oyny(): V4i { return new V4i(0, this.y, -1, this.y); }
  get oynz(): V4i { return new V4i(0, this.y, -1, this.z); }
  get oynw(): V4i { return new V4i(0, this.y, -1, this.w); }
  get oynn(): V4i { return new V4i(0, this.y, -1, -1); }
  get oyno(): V4i { return new V4i(0, this.y, -1, 0); }
  get oynp(): V4i { return new V4i(0, this.y, -1, 1); }
  get oyon(): V4i { return new V4i(0, this.y, 0, -1); }
  get oypn(): V4i { return new V4i(0, this.y, 1, -1); }
  get ozxn(): V4i { return new V4i(0, this.z, this.x, -1); }
  get ozyn(): V4i { return new V4i(0, this.z, this.y, -1); }
  get ozzn(): V4i { return new V4i(0, this.z, this.z, -1); }
  get ozwn(): V4i { return new V4i(0, this.z, this.w, -1); }
  get oznx(): V4i { return new V4i(0, this.z, -1, this.x); }
  get ozny(): V4i { return new V4i(0, this.z, -1, this.y); }
  get oznz(): V4i { return new V4i(0, this.z, -1, this.z); }
  get oznw(): V4i { return new V4i(0, this.z, -1, this.w); }
  get oznn(): V4i { return new V4i(0, this.z, -1, -1); }
  get ozno(): V4i { return new V4i(0, this.z, -1, 0); }
  get oznp(): V4i { return new V4i(0, this.z, -1, 1); }
  get ozon(): V4i { return new V4i(0, this.z, 0, -1); }
  get ozpn(): V4i { return new V4i(0, this.z, 1, -1); }
  get owxn(): V4i { return new V4i(0, this.w, this.x, -1); }
  get owyn(): V4i { return new V4i(0, this.w, this.y, -1); }
  get owzn(): V4i { return new V4i(0, this.w, this.z, -1); }
  get owwn(): V4i { return new V4i(0, this.w, this.w, -1); }
  get ownx(): V4i { return new V4i(0, this.w, -1, this.x); }
  get owny(): V4i { return new V4i(0, this.w, -1, this.y); }
  get ownz(): V4i { return new V4i(0, this.w, -1, this.z); }
  get ownw(): V4i { return new V4i(0, this.w, -1, this.w); }
  get ownn(): V4i { return new V4i(0, this.w, -1, -1); }
  get owno(): V4i { return new V4i(0, this.w, -1, 0); }
  get ownp(): V4i { return new V4i(0, this.w, -1, 1); }
  get owon(): V4i { return new V4i(0, this.w, 0, -1); }
  get owpn(): V4i { return new V4i(0, this.w, 1, -1); }
  get onxx(): V4i { return new V4i(0, -1, this.x, this.x); }
  get onxy(): V4i { return new V4i(0, -1, this.x, this.y); }
  get onxz(): V4i { return new V4i(0, -1, this.x, this.z); }
  get onxw(): V4i { return new V4i(0, -1, this.x, this.w); }
  get onxn(): V4i { return new V4i(0, -1, this.x, -1); }
  get onxo(): V4i { return new V4i(0, -1, this.x, 0); }
  get onxp(): V4i { return new V4i(0, -1, this.x, 1); }
  get onyx(): V4i { return new V4i(0, -1, this.y, this.x); }
  get onyy(): V4i { return new V4i(0, -1, this.y, this.y); }
  get onyz(): V4i { return new V4i(0, -1, this.y, this.z); }
  get onyw(): V4i { return new V4i(0, -1, this.y, this.w); }
  get onyn(): V4i { return new V4i(0, -1, this.y, -1); }
  get onyo(): V4i { return new V4i(0, -1, this.y, 0); }
  get onyp(): V4i { return new V4i(0, -1, this.y, 1); }
  get onzx(): V4i { return new V4i(0, -1, this.z, this.x); }
  get onzy(): V4i { return new V4i(0, -1, this.z, this.y); }
  get onzz(): V4i { return new V4i(0, -1, this.z, this.z); }
  get onzw(): V4i { return new V4i(0, -1, this.z, this.w); }
  get onzn(): V4i { return new V4i(0, -1, this.z, -1); }
  get onzo(): V4i { return new V4i(0, -1, this.z, 0); }
  get onzp(): V4i { return new V4i(0, -1, this.z, 1); }
  get onwx(): V4i { return new V4i(0, -1, this.w, this.x); }
  get onwy(): V4i { return new V4i(0, -1, this.w, this.y); }
  get onwz(): V4i { return new V4i(0, -1, this.w, this.z); }
  get onww(): V4i { return new V4i(0, -1, this.w, this.w); }
  get onwn(): V4i { return new V4i(0, -1, this.w, -1); }
  get onwo(): V4i { return new V4i(0, -1, this.w, 0); }
  get onwp(): V4i { return new V4i(0, -1, this.w, 1); }
  get onnx(): V4i { return new V4i(0, -1, -1, this.x); }
  get onny(): V4i { return new V4i(0, -1, -1, this.y); }
  get onnz(): V4i { return new V4i(0, -1, -1, this.z); }
  get onnw(): V4i { return new V4i(0, -1, -1, this.w); }
  get onox(): V4i { return new V4i(0, -1, 0, this.x); }
  get onoy(): V4i { return new V4i(0, -1, 0, this.y); }
  get onoz(): V4i { return new V4i(0, -1, 0, this.z); }
  get onow(): V4i { return new V4i(0, -1, 0, this.w); }
  get onpx(): V4i { return new V4i(0, -1, 1, this.x); }
  get onpy(): V4i { return new V4i(0, -1, 1, this.y); }
  get onpz(): V4i { return new V4i(0, -1, 1, this.z); }
  get onpw(): V4i { return new V4i(0, -1, 1, this.w); }
  get ooxn(): V4i { return new V4i(0, 0, this.x, -1); }
  get ooyn(): V4i { return new V4i(0, 0, this.y, -1); }
  get oozn(): V4i { return new V4i(0, 0, this.z, -1); }
  get oown(): V4i { return new V4i(0, 0, this.w, -1); }
  get oonx(): V4i { return new V4i(0, 0, -1, this.x); }
  get oony(): V4i { return new V4i(0, 0, -1, this.y); }
  get oonz(): V4i { return new V4i(0, 0, -1, this.z); }
  get oonw(): V4i { return new V4i(0, 0, -1, this.w); }
  get opxn(): V4i { return new V4i(0, 1, this.x, -1); }
  get opyn(): V4i { return new V4i(0, 1, this.y, -1); }
  get opzn(): V4i { return new V4i(0, 1, this.z, -1); }
  get opwn(): V4i { return new V4i(0, 1, this.w, -1); }
  get opnx(): V4i { return new V4i(0, 1, -1, this.x); }
  get opny(): V4i { return new V4i(0, 1, -1, this.y); }
  get opnz(): V4i { return new V4i(0, 1, -1, this.z); }
  get opnw(): V4i { return new V4i(0, 1, -1, this.w); }
  get pxxn(): V4i { return new V4i(1, this.x, this.x, -1); }
  get pxyn(): V4i { return new V4i(1, this.x, this.y, -1); }
  get pxzn(): V4i { return new V4i(1, this.x, this.z, -1); }
  get pxwn(): V4i { return new V4i(1, this.x, this.w, -1); }
  get pxnx(): V4i { return new V4i(1, this.x, -1, this.x); }
  get pxny(): V4i { return new V4i(1, this.x, -1, this.y); }
  get pxnz(): V4i { return new V4i(1, this.x, -1, this.z); }
  get pxnw(): V4i { return new V4i(1, this.x, -1, this.w); }
  get pxnn(): V4i { return new V4i(1, this.x, -1, -1); }
  get pxno(): V4i { return new V4i(1, this.x, -1, 0); }
  get pxnp(): V4i { return new V4i(1, this.x, -1, 1); }
  get pxon(): V4i { return new V4i(1, this.x, 0, -1); }
  get pxpn(): V4i { return new V4i(1, this.x, 1, -1); }
  get pyxn(): V4i { return new V4i(1, this.y, this.x, -1); }
  get pyyn(): V4i { return new V4i(1, this.y, this.y, -1); }
  get pyzn(): V4i { return new V4i(1, this.y, this.z, -1); }
  get pywn(): V4i { return new V4i(1, this.y, this.w, -1); }
  get pynx(): V4i { return new V4i(1, this.y, -1, this.x); }
  get pyny(): V4i { return new V4i(1, this.y, -1, this.y); }
  get pynz(): V4i { return new V4i(1, this.y, -1, this.z); }
  get pynw(): V4i { return new V4i(1, this.y, -1, this.w); }
  get pynn(): V4i { return new V4i(1, this.y, -1, -1); }
  get pyno(): V4i { return new V4i(1, this.y, -1, 0); }
  get pynp(): V4i { return new V4i(1, this.y, -1, 1); }
  get pyon(): V4i { return new V4i(1, this.y, 0, -1); }
  get pypn(): V4i { return new V4i(1, this.y, 1, -1); }
  get pzxn(): V4i { return new V4i(1, this.z, this.x, -1); }
  get pzyn(): V4i { return new V4i(1, this.z, this.y, -1); }
  get pzzn(): V4i { return new V4i(1, this.z, this.z, -1); }
  get pzwn(): V4i { return new V4i(1, this.z, this.w, -1); }
  get pznx(): V4i { return new V4i(1, this.z, -1, this.x); }
  get pzny(): V4i { return new V4i(1, this.z, -1, this.y); }
  get pznz(): V4i { return new V4i(1, this.z, -1, this.z); }
  get pznw(): V4i { return new V4i(1, this.z, -1, this.w); }
  get pznn(): V4i { return new V4i(1, this.z, -1, -1); }
  get pzno(): V4i { return new V4i(1, this.z, -1, 0); }
  get pznp(): V4i { return new V4i(1, this.z, -1, 1); }
  get pzon(): V4i { return new V4i(1, this.z, 0, -1); }
  get pzpn(): V4i { return new V4i(1, this.z, 1, -1); }
  get pwxn(): V4i { return new V4i(1, this.w, this.x, -1); }
  get pwyn(): V4i { return new V4i(1, this.w, this.y, -1); }
  get pwzn(): V4i { return new V4i(1, this.w, this.z, -1); }
  get pwwn(): V4i { return new V4i(1, this.w, this.w, -1); }
  get pwnx(): V4i { return new V4i(1, this.w, -1, this.x); }
  get pwny(): V4i { return new V4i(1, this.w, -1, this.y); }
  get pwnz(): V4i { return new V4i(1, this.w, -1, this.z); }
  get pwnw(): V4i { return new V4i(1, this.w, -1, this.w); }
  get pwnn(): V4i { return new V4i(1, this.w, -1, -1); }
  get pwno(): V4i { return new V4i(1, this.w, -1, 0); }
  get pwnp(): V4i { return new V4i(1, this.w, -1, 1); }
  get pwon(): V4i { return new V4i(1, this.w, 0, -1); }
  get pwpn(): V4i { return new V4i(1, this.w, 1, -1); }
  get pnxx(): V4i { return new V4i(1, -1, this.x, this.x); }
  get pnxy(): V4i { return new V4i(1, -1, this.x, this.y); }
  get pnxz(): V4i { return new V4i(1, -1, this.x, this.z); }
  get pnxw(): V4i { return new V4i(1, -1, this.x, this.w); }
  get pnxn(): V4i { return new V4i(1, -1, this.x, -1); }
  get pnxo(): V4i { return new V4i(1, -1, this.x, 0); }
  get pnxp(): V4i { return new V4i(1, -1, this.x, 1); }
  get pnyx(): V4i { return new V4i(1, -1, this.y, this.x); }
  get pnyy(): V4i { return new V4i(1, -1, this.y, this.y); }
  get pnyz(): V4i { return new V4i(1, -1, this.y, this.z); }
  get pnyw(): V4i { return new V4i(1, -1, this.y, this.w); }
  get pnyn(): V4i { return new V4i(1, -1, this.y, -1); }
  get pnyo(): V4i { return new V4i(1, -1, this.y, 0); }
  get pnyp(): V4i { return new V4i(1, -1, this.y, 1); }
  get pnzx(): V4i { return new V4i(1, -1, this.z, this.x); }
  get pnzy(): V4i { return new V4i(1, -1, this.z, this.y); }
  get pnzz(): V4i { return new V4i(1, -1, this.z, this.z); }
  get pnzw(): V4i { return new V4i(1, -1, this.z, this.w); }
  get pnzn(): V4i { return new V4i(1, -1, this.z, -1); }
  get pnzo(): V4i { return new V4i(1, -1, this.z, 0); }
  get pnzp(): V4i { return new V4i(1, -1, this.z, 1); }
  get pnwx(): V4i { return new V4i(1, -1, this.w, this.x); }
  get pnwy(): V4i { return new V4i(1, -1, this.w, this.y); }
  get pnwz(): V4i { return new V4i(1, -1, this.w, this.z); }
  get pnww(): V4i { return new V4i(1, -1, this.w, this.w); }
  get pnwn(): V4i { return new V4i(1, -1, this.w, -1); }
  get pnwo(): V4i { return new V4i(1, -1, this.w, 0); }
  get pnwp(): V4i { return new V4i(1, -1, this.w, 1); }
  get pnnx(): V4i { return new V4i(1, -1, -1, this.x); }
  get pnny(): V4i { return new V4i(1, -1, -1, this.y); }
  get pnnz(): V4i { return new V4i(1, -1, -1, this.z); }
  get pnnw(): V4i { return new V4i(1, -1, -1, this.w); }
  get pnox(): V4i { return new V4i(1, -1, 0, this.x); }
  get pnoy(): V4i { return new V4i(1, -1, 0, this.y); }
  get pnoz(): V4i { return new V4i(1, -1, 0, this.z); }
  get pnow(): V4i { return new V4i(1, -1, 0, this.w); }
  get pnpx(): V4i { return new V4i(1, -1, 1, this.x); }
  get pnpy(): V4i { return new V4i(1, -1, 1, this.y); }
  get pnpz(): V4i { return new V4i(1, -1, 1, this.z); }
  get pnpw(): V4i { return new V4i(1, -1, 1, this.w); }
  get poxn(): V4i { return new V4i(1, 0, this.x, -1); }
  get poyn(): V4i { return new V4i(1, 0, this.y, -1); }
  get pozn(): V4i { return new V4i(1, 0, this.z, -1); }
  get POWN(): V4i { return new V4i(1, 0, this.w, -1); }
  get ponx(): V4i { return new V4i(1, 0, -1, this.x); }
  get pony(): V4i { return new V4i(1, 0, -1, this.y); }
  get ponz(): V4i { return new V4i(1, 0, -1, this.z); }
  get ponw(): V4i { return new V4i(1, 0, -1, this.w); }
  get ppxn(): V4i { return new V4i(1, 1, this.x, -1); }
  get ppyn(): V4i { return new V4i(1, 1, this.y, -1); }
  get ppzn(): V4i { return new V4i(1, 1, this.z, -1); }
  get ppwn(): V4i { return new V4i(1, 1, this.w, -1); }
  get ppnx(): V4i { return new V4i(1, 1, -1, this.x); }
  get ppny(): V4i { return new V4i(1, 1, -1, this.y); }
  get ppnz(): V4i { return new V4i(1, 1, -1, this.z); }
  get ppnw(): V4i { return new V4i(1, 1, -1, this.w); }
  static get oooo(): V4i { return new V4i(0, 0, 0, 0); }
  static get oooi(): V4i { return new V4i(0, 0, 0, 1); }
  static get ooio(): V4i { return new V4i(0, 0, 1, 0); }
  static get ooii(): V4i { return new V4i(0, 0, 1, 1); }
  static get oioo(): V4i { return new V4i(0, 1, 0, 0); }
  static get oioi(): V4i { return new V4i(0, 1, 0, 1); }
  static get oiio(): V4i { return new V4i(0, 1, 1, 0); }
  static get oiii(): V4i { return new V4i(0, 1, 1, 1); }
  static get iooo(): V4i { return new V4i(1, 0, 0, 0); }
  static get iooi(): V4i { return new V4i(1, 0, 0, 1); }
  static get ioio(): V4i { return new V4i(1, 0, 1, 0); }
  static get ioii(): V4i { return new V4i(1, 0, 1, 1); }
  static get iioo(): V4i { return new V4i(1, 1, 0, 0); }
  static get iioi(): V4i { return new V4i(1, 1, 0, 1); }
  static get iiio(): V4i { return new V4i(1, 1, 1, 0); }
  static get iiii(): V4i { return new V4i(1, 1, 1, 1); }
  static get nnnn(): V4i { return new V4i(-1, -1, -1, -1); }
  static get nnno(): V4i { return new V4i(-1, -1, -1, 0); }
  static get nnnp(): V4i { return new V4i(-1, -1, -1, 1); }
  static get nnon(): V4i { return new V4i(-1, -1, 0, -1); }
  static get nnoo(): V4i { return new V4i(-1, -1, 0, 0); }
  static get nnop(): V4i { return new V4i(-1, -1, 0, 1); }
  static get nnpn(): V4i { return new V4i(-1, -1, 1, -1); }
  static get nnpo(): V4i { return new V4i(-1, -1, 1, 0); }
  static get nnpp(): V4i { return new V4i(-1, -1, 1, 1); }
  static get nonn(): V4i { return new V4i(-1, 0, -1, -1); }
  static get nono(): V4i { return new V4i(-1, 0, -1, 0); }
  static get nonp(): V4i { return new V4i(-1, 0, -1, 1); }
  static get noon(): V4i { return new V4i(-1, 0, 0, -1); }
  static get nooo(): V4i { return new V4i(-1, 0, 0, 0); }
  static get noop(): V4i { return new V4i(-1, 0, 0, 1); }
  static get nopn(): V4i { return new V4i(-1, 0, 1, -1); }
  static get nopo(): V4i { return new V4i(-1, 0, 1, 0); }
  static get nopp(): V4i { return new V4i(-1, 0, 1, 1); }
  static get npnn(): V4i { return new V4i(-1, 1, -1, -1); }
  static get npno(): V4i { return new V4i(-1, 1, -1, 0); }
  static get npnp(): V4i { return new V4i(-1, 1, -1, 1); }
  static get npon(): V4i { return new V4i(-1, 1, 0, -1); }
  static get npoo(): V4i { return new V4i(-1, 1, 0, 0); }
  static get npop(): V4i { return new V4i(-1, 1, 0, 1); }
  static get nppn(): V4i { return new V4i(-1, 1, 1, -1); }
  static get nppo(): V4i { return new V4i(-1, 1, 1, 0); }
  static get nppp(): V4i { return new V4i(-1, 1, 1, 1); }
  static get onnn(): V4i { return new V4i(0, -1, -1, -1); }
  static get onno(): V4i { return new V4i(0, -1, -1, 0); }
  static get onnp(): V4i { return new V4i(0, -1, -1, 1); }
  static get onon(): V4i { return new V4i(0, -1, 0, -1); }
  static get onoo(): V4i { return new V4i(0, -1, 0, 0); }
  static get onop(): V4i { return new V4i(0, -1, 0, 1); }
  static get onpn(): V4i { return new V4i(0, -1, 1, -1); }
  static get onpo(): V4i { return new V4i(0, -1, 1, 0); }
  static get onpp(): V4i { return new V4i(0, -1, 1, 1); }
  static get oonn(): V4i { return new V4i(0, 0, -1, -1); }
  static get oono(): V4i { return new V4i(0, 0, -1, 0); }
  static get oonp(): V4i { return new V4i(0, 0, -1, 1); }
  static get ooon(): V4i { return new V4i(0, 0, 0, -1); }
  static get oopn(): V4i { return new V4i(0, 0, 1, -1); }
  static get opnn(): V4i { return new V4i(0, 1, -1, -1); }
  static get opno(): V4i { return new V4i(0, 1, -1, 0); }
  static get opnp(): V4i { return new V4i(0, 1, -1, 1); }
  static get opon(): V4i { return new V4i(0, 1, 0, -1); }
  static get oppn(): V4i { return new V4i(0, 1, 1, -1); }
  static get pnnn(): V4i { return new V4i(1, -1, -1, -1); }
  static get pnno(): V4i { return new V4i(1, -1, -1, 0); }
  static get pnnp(): V4i { return new V4i(1, -1, -1, 1); }
  static get pnon(): V4i { return new V4i(1, -1, 0, -1); }
  static get pnoo(): V4i { return new V4i(1, -1, 0, 0); }
  static get pnop(): V4i { return new V4i(1, -1, 0, 1); }
  static get pnpn(): V4i { return new V4i(1, -1, 1, -1); }
  static get pnpo(): V4i { return new V4i(1, -1, 1, 0); }
  static get pnpp(): V4i { return new V4i(1, -1, 1, 1); }
  static get ponn(): V4i { return new V4i(1, 0, -1, -1); }
  static get pono(): V4i { return new V4i(1, 0, -1, 0); }
  static get ponp(): V4i { return new V4i(1, 0, -1, 1); }
  static get poon(): V4i { return new V4i(1, 0, 0, -1); }
  static get popn(): V4i { return new V4i(1, 0, 1, -1); }
  static get ppnn(): V4i { return new V4i(1, 1, -1, -1); }
  static get ppno(): V4i { return new V4i(1, 1, -1, 0); }
  static get ppnp(): V4i { return new V4i(1, 1, -1, 1); }
  static get ppon(): V4i { return new V4i(1, 1, 0, -1); }
  static get pppn(): V4i { return new V4i(1, 1, 1, -1); }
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
  get normalized(): V4d { return ((l) => { if (l === 0) return new V4d(0, 0, 0, 0); const s = 1 / l; return new V4d(this.x * s, this.y * s, this.z * s, this.w * s); })(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w)); }
  get size4i(): V4i { return this; }
  get dim(): number { return 4; }
  static get dimension(): number { return 4; }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3l(): V3l { return new V3l(this.x, this.y, this.z); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4l(): V4l { return new V4l(this.x, this.y, this.z, this.w); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), Math.fround(this.w)); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, this.w); }
  static fromV4ui(v: V4ui): V4i { return new V4i(v); }
  static fromV4l(v: V4l): V4i { return new V4i(v); }
  static fromV4f(v: V4f): V4i { return new V4i(v); }
  static fromV4d(v: V4d): V4i { return new V4i(v); }
  static abs(v: V4i): V4i { return new V4i(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z), Math.abs(v.w)); }
  static linearInterp(...a: unknown[]): V4i { return new V4i(((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 0))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 1))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 2))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 3)))); }
  static min(...a: unknown[]): V4i { return new V4i((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static max(...a: unknown[]): V4i { return new V4i((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static saturate(v: V4i): V4i { return new V4i(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z)), Math.min(1, Math.max(0, v.w))); }
  static divideByInt(...a: unknown[]): V4i { return new V4i((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  set(x: number, y: number, z: number, w: number): void { return (this.x = x, this.y = y, this.z = z, this.w = w, undefined); }
  getValueAt(index: number): number { return this._data[index]!; }
  clampExcl(...a: unknown[]): V4i { return new V4i((F.clampExcl as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampExcl as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampExcl as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.clampExcl as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  clampWrap(...a: unknown[]): V4i { return new V4i((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.clampWrap as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  saturate(): V4i { return new V4i(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z)), Math.min(1, Math.max(0, this.w))); }
  signumi(...a: unknown[]): V4i { return new V4i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.signumi as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.signumi as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  signum(): V4i { return new V4i(Math.sign(this.x), Math.sign(this.y), Math.sign(this.z), Math.sign(this.w)); }
  sqrt(): V4d { return new V4d(Math.sqrt(this.x), Math.sqrt(this.y), Math.sqrt(this.z), Math.sqrt(this.w)); }
  cbrt(): V4d { return new V4d(Math.cbrt(this.x), Math.cbrt(this.y), Math.cbrt(this.z), Math.cbrt(this.w)); }
  square(): V4i { return new V4i((this.x * this.x), (this.y * this.y), (this.z * this.z), (this.w * this.w)); }
  pown(...a: unknown[]): V4i { return new V4i((F.pownInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pownInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pownInt as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.pownInt as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  pow(e: number | V4f | V4d): V4f | V4d { return e instanceof V4f ? new V4f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1))), Math.fround(Math.pow(this.z, comp(e, 2))), Math.fround(Math.pow(this.w, comp(e, 3)))) : new V4d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1)), Math.pow(this.z, comp(e, 2)), Math.pow(this.w, comp(e, 3))); }
  power(e: number | V4f | V4d): V4f | V4d { return e instanceof V4f ? new V4f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1))), Math.fround(Math.pow(this.z, comp(e, 2))), Math.fround(Math.pow(this.w, comp(e, 3)))) : new V4d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1)), Math.pow(this.z, comp(e, 2)), Math.pow(this.w, comp(e, 3))); }
  exp(): V4d { return new V4d(Math.exp(this.x), Math.exp(this.y), Math.exp(this.z), Math.exp(this.w)); }
  log(base?: number): V4d { return new V4d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base)), (base === undefined ? Math.log(this.z) : Math.log(this.z) / Math.log(base)), (base === undefined ? Math.log(this.w) : Math.log(this.w) / Math.log(base))); }
  log2(): V4d { return new V4d(Math.log2(this.x), Math.log2(this.y), Math.log2(this.z), Math.log2(this.w)); }
  log2Int(...a: unknown[]): V4i { return new V4i((F.log2IntOfInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2IntOfInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2IntOfInt as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.log2IntOfInt as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  log10(): V4d { return new V4d(Math.log10(this.x), Math.log10(this.y), Math.log10(this.z), Math.log10(this.w)); }
  modP(...a: unknown[]): V4i { return new V4i((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.modP as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.modP as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  powerOfTwo(): V4l { return new V4l(F.powerOfTwoLong(this.x), F.powerOfTwoLong(this.y), F.powerOfTwoLong(this.z), F.powerOfTwoLong(this.w)); }
  nextPowerOfTwo(...a: unknown[]): V4i { return new V4i((F.nextPowerOfTwo as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.nextPowerOfTwo as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.nextPowerOfTwo as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.nextPowerOfTwo as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  prevPowerOfTwo(...a: unknown[]): V4i { return new V4i((F.prevPowerOfTwo as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.prevPowerOfTwo as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.prevPowerOfTwo as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.prevPowerOfTwo as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  step(...a: unknown[]): V4i { return new V4i((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.step as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  invLerp(...a: unknown[]): V4d { return new V4d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.invLerp as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.invLerp as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  greatestCommonDivisor(...a: unknown[]): V4i { return new V4i((F.greatestCommonDivisor as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  leastCommonMultiple(...a: unknown[]): V4i { return new V4i((F.leastCommonMultiple as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.leastCommonMultiple as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.leastCommonMultiple as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.leastCommonMultiple as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  floatFromBits(): V4f { return new V4f(F.floatFromBits(this.x), F.floatFromBits(this.y), F.floatFromBits(this.z), F.floatFromBits(this.w)); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))) && (F.approximateEquals as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))); }
  isTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon && Math.abs(this.w) < epsilon; }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p) + Math.pow(Math.abs(this.w), p), 1 / p); }
  distance1(o: V4i): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z) + Math.abs(this.w - o.w); }
  distanceMax(o: V4i): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  distanceMin(o: V4i): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  distanceToLine(p0: V4i, p1: V4i): number { return lineDistance(this._data, p0._data, p1._data, false); }
  distanceToInfiniteLine(p0: V4i, p1: V4i): number { return lineDistance(this._data, p0._data, p1._data, true); }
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
  anyTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon || Math.abs(this.z) < epsilon || Math.abs(this.w) < epsilon; }
  allTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon && Math.abs(this.w) < epsilon; }
  static { const p = V4i.prototype as any;
    p.clamp = function (this: V4i, a: unknown, b: unknown) { return new V4i((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z), (this.w < comp(a, 3) ? comp(a, 3) : this.w > comp(b, 3) ? comp(b, 3) : this.w)); };
    p.min = function (this: V4i, ...a: unknown[]) { const all = a.flat(); return new V4i(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2))), Math.min(this.w, ...all.map((v) => comp(v, 3)))); };
    p.max = function (this: V4i, ...a: unknown[]) { const all = a.flat(); return new V4i(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2))), Math.max(this.w, ...all.map((v) => comp(v, 3)))); };
    { const own = p.equals; p.equals = function (this: V4i, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o && this.z === o && this.w === o : own.call(this, o); }; }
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
  static "&"(a: V4i, b: V4i): V4i;
  static "&"(a: V4i, b: number): V4i;
  static "&"(a: number, b: V4i): V4i;
  static "&"(a: any, b: any): V4i { return typeof a === "number" ? b.bitAnd(a) : a.bitAnd(b); }
  static "|"(a: V4i, b: V4i): V4i;
  static "|"(a: V4i, b: number): V4i;
  static "|"(a: number, b: V4i): V4i;
  static "|"(a: any, b: any): V4i { return typeof a === "number" ? b.bitOr(a) : a.bitOr(b); }
  static "^"(a: V4i, b: V4i): V4i;
  static "^"(a: V4i, b: number): V4i;
  static "^"(a: number, b: V4i): V4i;
  static "^"(a: any, b: any): V4i { return typeof a === "number" ? b.bitXor(a) : a.bitXor(b); }
  static "<<"(a: V4i, b: number): V4i { return a.shiftLeft(b); }
  static ">>"(a: V4i, b: number): V4i { return a.shiftRight(b); }
  static "~"(a: V4i): V4i { return a.bitNot(); }
  // </generated>
}
