// V4ui — 4-component uint32 vector.
//
// Backed by an `Uint32Array` of length 4. Components are truncated
// toward zero on assignment (TypedArray semantics).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2ui } from "./v2ui.js";
import { V3ui } from "./v3ui.js";
import { V4b } from "./v4b.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V4d } from "./v4d.js";
import { V2i } from "./v2i.js";
import { V2l } from "./v2l.js";
import { V2f } from "./v2f.js";
import { V2d } from "./v2d.js";
import { V3i } from "./v3i.js";
import { V3l } from "./v3l.js";
import { V3f } from "./v3f.js";
import { V3d } from "./v3d.js";
import { V4i } from "./v4i.js";
import { V4l } from "./v4l.js";
import { V4f } from "./v4f.js";
// </generated imports>

const U32_BYTES = 4;
const COMPONENT_COUNT = 4;
const BYTES = COMPONENT_COUNT * U32_BYTES;

export class V4ui {
  static readonly __aardworxMathBrand: "V4ui" = "V4ui";

  /** @internal */
  readonly _data: Uint32Array;

  /**
   * Four scalars or any combination of scalars + V2ui + V3ui totalling
   * four components. Mirrors GLSL/WGSL `uvec4(...)` promotion.
   */
  constructor(x?: number, y?: number, z?: number, w?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0, z: number | VectorArg = 0, w: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || typeof w !== "number" || arguments.length === 1) [x, y, z, w] = vectorArgs(4, arguments, true) as [number, number, number, number];
    this._data = new Uint32Array([x, y, z, w] as number[]);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V4ui {
    const v = Object.create(V4ui.prototype) as { _data: Uint32Array };
    v._data = new Uint32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V4ui;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  static readonly zero: V4ui = new V4ui(0, 0, 0, 0);
  static readonly one: V4ui = new V4ui(1, 1, 1, 1);
  static readonly unitX: V4ui = new V4ui(1, 0, 0, 0);
  static readonly unitY: V4ui = new V4ui(0, 1, 0, 0);
  static readonly unitZ: V4ui = new V4ui(0, 0, 1, 0);
  static readonly unitW: V4ui = new V4ui(0, 0, 0, 1);

  static splat(s: number): V4ui { return new V4ui(s, s, s, s); }

  static copy(other: V4ui): V4ui {
    return new V4ui(other._data[0]!, other._data[1]!, other._data[2]!, other._data[3]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V4ui {
    return new V4ui(arr[offset]!, arr[offset + 1]!, arr[offset + 2]!, arr[offset + 3]!);
  }

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }
  get z(): number { return this._data[2]!; }
  set z(v: number) { this._data[2] = v; }
  get w(): number { return this._data[3]!; }
  set w(v: number) { this._data[3] = v; }

  add(other: V4ui): V4ui {
    return new V4ui(
      this._data[0]! + other._data[0]!,
      this._data[1]! + other._data[1]!,
      this._data[2]! + other._data[2]!,
      this._data[3]! + other._data[3]!,
    );
  }
  sub(other: V4ui): V4ui {
    return new V4ui(
      this._data[0]! - other._data[0]!,
      this._data[1]! - other._data[1]!,
      this._data[2]! - other._data[2]!,
      this._data[3]! - other._data[3]!,
    );
  }

  mul(other: V4ui | number): V4ui {
    if (typeof other === "number") {
      return new V4ui(
        this._data[0]! * other, this._data[1]! * other,
        this._data[2]! * other, this._data[3]! * other,
      );
    }
    return new V4ui(
      this._data[0]! * other._data[0]!,
      this._data[1]! * other._data[1]!,
      this._data[2]! * other._data[2]!,
      this._data[3]! * other._data[3]!,
    );
  }

  div(other: V4ui | number): V4ui {
    if (typeof other === "number") {
      return new V4ui(
        this._data[0]! / other, this._data[1]! / other,
        this._data[2]! / other, this._data[3]! / other,
      );
    }
    return new V4ui(
      this._data[0]! / other._data[0]!,
      this._data[1]! / other._data[1]!,
      this._data[2]! / other._data[2]!,
      this._data[3]! / other._data[3]!,
    );
  }

  mod(other: V4ui | number): V4ui {
    if (typeof other === "number") {
      return new V4ui(
        this._data[0]! % other, this._data[1]! % other,
        this._data[2]! % other, this._data[3]! % other,
      );
    }
    return new V4ui(
      this._data[0]! % other._data[0]!,
      this._data[1]! % other._data[1]!,
      this._data[2]! % other._data[2]!,
      this._data[3]! % other._data[3]!,
    );
  }

  // ---------- bitwise ----------

  bitAnd(other: V4ui | number): V4ui {
    if (typeof other === "number") {
      return new V4ui(
        this._data[0]! & other, this._data[1]! & other,
        this._data[2]! & other, this._data[3]! & other,
      );
    }
    return new V4ui(
      this._data[0]! & other._data[0]!,
      this._data[1]! & other._data[1]!,
      this._data[2]! & other._data[2]!,
      this._data[3]! & other._data[3]!,
    );
  }
  bitOr(other: V4ui | number): V4ui {
    if (typeof other === "number") {
      return new V4ui(
        this._data[0]! | other, this._data[1]! | other,
        this._data[2]! | other, this._data[3]! | other,
      );
    }
    return new V4ui(
      this._data[0]! | other._data[0]!,
      this._data[1]! | other._data[1]!,
      this._data[2]! | other._data[2]!,
      this._data[3]! | other._data[3]!,
    );
  }
  bitXor(other: V4ui | number): V4ui {
    if (typeof other === "number") {
      return new V4ui(
        this._data[0]! ^ other, this._data[1]! ^ other,
        this._data[2]! ^ other, this._data[3]! ^ other,
      );
    }
    return new V4ui(
      this._data[0]! ^ other._data[0]!,
      this._data[1]! ^ other._data[1]!,
      this._data[2]! ^ other._data[2]!,
      this._data[3]! ^ other._data[3]!,
    );
  }
  bitNot(): V4ui {
    return new V4ui(~this._data[0]!, ~this._data[1]!, ~this._data[2]!, ~this._data[3]!);
  }
  shiftLeft(s: number): V4ui {
    return new V4ui(
      this._data[0]! << s, this._data[1]! << s,
      this._data[2]! << s, this._data[3]! << s,
    );
  }
  shiftRight(s: number): V4ui {
    return new V4ui(
      this._data[0]! >> s, this._data[1]! >> s,
      this._data[2]! >> s, this._data[3]! >> s,
    );
  }

  dot(other: V4ui): number {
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
  distanceSquared(other: V4ui): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    const dz = this._data[2]! - other._data[2]!;
    const dw = this._data[3]! - other._data[3]!;
    return dx * dx + dy * dy + dz * dz + dw * dw;
  }
  distance(other: V4ui): number { return Math.sqrt(this.distanceSquared(other)); }

  abs(): V4ui {
    return new V4ui(
      Math.abs(this._data[0]!), Math.abs(this._data[1]!),
      Math.abs(this._data[2]!), Math.abs(this._data[3]!),
    );
  }
  floor(): V4ui { return V4ui.copy(this); }
  ceil(): V4ui { return V4ui.copy(this); }
  round(): V4ui { return V4ui.copy(this); }
  fract(): V4ui { return V4ui.zero; }
  sign(): V4ui {
    return new V4ui(
      Math.sign(this._data[0]!), Math.sign(this._data[1]!),
      Math.sign(this._data[2]!), Math.sign(this._data[3]!),
    );
  }

  min(other: V4ui): V4ui {
    return new V4ui(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
      Math.min(this._data[3]!, other._data[3]!),
    );
  }
  max(other: V4ui): V4ui {
    return new V4ui(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
      Math.max(this._data[3]!, other._data[3]!),
    );
  }
  clamp(lo: V4ui, hi: V4ui): V4ui {
    return new V4ui(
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

  lt(other: V4ui): V4b {
    return new V4b(
      this._data[0]! < other._data[0]!, this._data[1]! < other._data[1]!,
      this._data[2]! < other._data[2]!, this._data[3]! < other._data[3]!,
    );
  }
  le(other: V4ui): V4b {
    return new V4b(
      this._data[0]! <= other._data[0]!, this._data[1]! <= other._data[1]!,
      this._data[2]! <= other._data[2]!, this._data[3]! <= other._data[3]!,
    );
  }
  gt(other: V4ui): V4b {
    return new V4b(
      this._data[0]! > other._data[0]!, this._data[1]! > other._data[1]!,
      this._data[2]! > other._data[2]!, this._data[3]! > other._data[3]!,
    );
  }
  ge(other: V4ui): V4b {
    return new V4b(
      this._data[0]! >= other._data[0]!, this._data[1]! >= other._data[1]!,
      this._data[2]! >= other._data[2]!, this._data[3]! >= other._data[3]!,
    );
  }
  eq(other: V4ui): V4b {
    return new V4b(
      this._data[0]! === other._data[0]!, this._data[1]! === other._data[1]!,
      this._data[2]! === other._data[2]!, this._data[3]! === other._data[3]!,
    );
  }
  neq(other: V4ui): V4b {
    return new V4b(
      this._data[0]! !== other._data[0]!, this._data[1]! !== other._data[1]!,
      this._data[2]! !== other._data[2]!, this._data[3]! !== other._data[3]!,
    );
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V4ui)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2] &&
      this._data[3] === other._data[3]
    );
  }

  approxEqual(other: V4ui, eps: number): boolean {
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
    return `V4ui(${this._data[0]}, ${this._data[1]}, ${this._data[2]}, ${this._data[3]})`;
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


  static addInto(a: V4ui, b: V4ui, target: V4ui): V4ui {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    target._data[2] = a._data[2]! + b._data[2]!;
    target._data[3] = a._data[3]! + b._data[3]!;
    return target;
  }
  static subInto(a: V4ui, b: V4ui, target: V4ui): V4ui {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    target._data[2] = a._data[2]! - b._data[2]!;
    target._data[3] = a._data[3]! - b._data[3]!;
    return target;
  }
  static mulInto(a: V4ui, b: V4ui | number, target: V4ui): V4ui {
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
  static copyInto(from: V4ui, target: V4ui): V4ui {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    target._data[3] = from._data[3]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V4ui): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
    this._data[3]! += o._data[3]!;
  }
  "-="(o: V4ui): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
    this._data[3]! -= o._data[3]!;
  }
  "*="(o: V4ui): void;
  "*="(o: number): void;
  "*="(o: V4ui | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; this._data[2]! *= o; this._data[3]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
    this._data[2]! *= o._data[2]!;
    this._data[3]! *= o._data[3]!;
  }
  }
  "/="(o: V4ui): void;
  "/="(o: number): void;
  "/="(o: V4ui | number): void {
    if (typeof o === "number") { const inv = 1 / o; this._data[0]! *= inv; this._data[1]! *= inv; this._data[2]! *= inv; this._data[3]! *= inv; }
    else {
    this._data[0]! /= o._data[0]!;
    this._data[1]! /= o._data[1]!;
    this._data[2]! /= o._data[2]!;
    this._data[3]! /= o._data[3]!;
  }
  }
  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get xx(): V2ui { return new V2ui(this.x, this.x); }
  get xy(): V2ui { return new V2ui(this.x, this.y); }
  get xz(): V2ui { return new V2ui(this.x, this.z); }
  get xw(): V2ui { return new V2ui(this.x, this.w); }
  get xo(): V2ui { return new V2ui(this.x, 0); }
  get xi(): V2ui { return new V2ui(this.x, 1); }
  get yx(): V2ui { return new V2ui(this.y, this.x); }
  get yy(): V2ui { return new V2ui(this.y, this.y); }
  get yz(): V2ui { return new V2ui(this.y, this.z); }
  get yw(): V2ui { return new V2ui(this.y, this.w); }
  get yo(): V2ui { return new V2ui(this.y, 0); }
  get yi(): V2ui { return new V2ui(this.y, 1); }
  get zx(): V2ui { return new V2ui(this.z, this.x); }
  get zy(): V2ui { return new V2ui(this.z, this.y); }
  get zz(): V2ui { return new V2ui(this.z, this.z); }
  get zw(): V2ui { return new V2ui(this.z, this.w); }
  get zo(): V2ui { return new V2ui(this.z, 0); }
  get zi(): V2ui { return new V2ui(this.z, 1); }
  get wx(): V2ui { return new V2ui(this.w, this.x); }
  get wy(): V2ui { return new V2ui(this.w, this.y); }
  get wz(): V2ui { return new V2ui(this.w, this.z); }
  get ww(): V2ui { return new V2ui(this.w, this.w); }
  get wo(): V2ui { return new V2ui(this.w, 0); }
  get wi(): V2ui { return new V2ui(this.w, 1); }
  get ox(): V2ui { return new V2ui(0, this.x); }
  get oy(): V2ui { return new V2ui(0, this.y); }
  get oz(): V2ui { return new V2ui(0, this.z); }
  get ow(): V2ui { return new V2ui(0, this.w); }
  get ix(): V2ui { return new V2ui(1, this.x); }
  get iy(): V2ui { return new V2ui(1, this.y); }
  get iz(): V2ui { return new V2ui(1, this.z); }
  get iw(): V2ui { return new V2ui(1, this.w); }
  get xxx(): V3ui { return new V3ui(this.x, this.x, this.x); }
  get xxy(): V3ui { return new V3ui(this.x, this.x, this.y); }
  get xxz(): V3ui { return new V3ui(this.x, this.x, this.z); }
  get xxw(): V3ui { return new V3ui(this.x, this.x, this.w); }
  get xxo(): V3ui { return new V3ui(this.x, this.x, 0); }
  get xxi(): V3ui { return new V3ui(this.x, this.x, 1); }
  get xyx(): V3ui { return new V3ui(this.x, this.y, this.x); }
  get xyy(): V3ui { return new V3ui(this.x, this.y, this.y); }
  get xyz(): V3ui { return new V3ui(this.x, this.y, this.z); }
  get xyw(): V3ui { return new V3ui(this.x, this.y, this.w); }
  get xyo(): V3ui { return new V3ui(this.x, this.y, 0); }
  get xyi(): V3ui { return new V3ui(this.x, this.y, 1); }
  get xzx(): V3ui { return new V3ui(this.x, this.z, this.x); }
  get xzy(): V3ui { return new V3ui(this.x, this.z, this.y); }
  get xzz(): V3ui { return new V3ui(this.x, this.z, this.z); }
  get xzw(): V3ui { return new V3ui(this.x, this.z, this.w); }
  get xzo(): V3ui { return new V3ui(this.x, this.z, 0); }
  get xzi(): V3ui { return new V3ui(this.x, this.z, 1); }
  get xwx(): V3ui { return new V3ui(this.x, this.w, this.x); }
  get xwy(): V3ui { return new V3ui(this.x, this.w, this.y); }
  get xwz(): V3ui { return new V3ui(this.x, this.w, this.z); }
  get xww(): V3ui { return new V3ui(this.x, this.w, this.w); }
  get xwo(): V3ui { return new V3ui(this.x, this.w, 0); }
  get xwi(): V3ui { return new V3ui(this.x, this.w, 1); }
  get xox(): V3ui { return new V3ui(this.x, 0, this.x); }
  get xoy(): V3ui { return new V3ui(this.x, 0, this.y); }
  get xoz(): V3ui { return new V3ui(this.x, 0, this.z); }
  get xow(): V3ui { return new V3ui(this.x, 0, this.w); }
  get xoo(): V3ui { return new V3ui(this.x, 0, 0); }
  get xoi(): V3ui { return new V3ui(this.x, 0, 1); }
  get xix(): V3ui { return new V3ui(this.x, 1, this.x); }
  get xiy(): V3ui { return new V3ui(this.x, 1, this.y); }
  get xiz(): V3ui { return new V3ui(this.x, 1, this.z); }
  get xiw(): V3ui { return new V3ui(this.x, 1, this.w); }
  get xio(): V3ui { return new V3ui(this.x, 1, 0); }
  get xii(): V3ui { return new V3ui(this.x, 1, 1); }
  get yxx(): V3ui { return new V3ui(this.y, this.x, this.x); }
  get yxy(): V3ui { return new V3ui(this.y, this.x, this.y); }
  get yxz(): V3ui { return new V3ui(this.y, this.x, this.z); }
  get yxw(): V3ui { return new V3ui(this.y, this.x, this.w); }
  get yxo(): V3ui { return new V3ui(this.y, this.x, 0); }
  get yxi(): V3ui { return new V3ui(this.y, this.x, 1); }
  get yyx(): V3ui { return new V3ui(this.y, this.y, this.x); }
  get yyy(): V3ui { return new V3ui(this.y, this.y, this.y); }
  get yyz(): V3ui { return new V3ui(this.y, this.y, this.z); }
  get yyw(): V3ui { return new V3ui(this.y, this.y, this.w); }
  get yyo(): V3ui { return new V3ui(this.y, this.y, 0); }
  get yyi(): V3ui { return new V3ui(this.y, this.y, 1); }
  get yzx(): V3ui { return new V3ui(this.y, this.z, this.x); }
  get yzy(): V3ui { return new V3ui(this.y, this.z, this.y); }
  get yzz(): V3ui { return new V3ui(this.y, this.z, this.z); }
  get yzw(): V3ui { return new V3ui(this.y, this.z, this.w); }
  get yzo(): V3ui { return new V3ui(this.y, this.z, 0); }
  get yzi(): V3ui { return new V3ui(this.y, this.z, 1); }
  get ywx(): V3ui { return new V3ui(this.y, this.w, this.x); }
  get ywy(): V3ui { return new V3ui(this.y, this.w, this.y); }
  get ywz(): V3ui { return new V3ui(this.y, this.w, this.z); }
  get yww(): V3ui { return new V3ui(this.y, this.w, this.w); }
  get ywo(): V3ui { return new V3ui(this.y, this.w, 0); }
  get ywi(): V3ui { return new V3ui(this.y, this.w, 1); }
  get yox(): V3ui { return new V3ui(this.y, 0, this.x); }
  get yoy(): V3ui { return new V3ui(this.y, 0, this.y); }
  get yoz(): V3ui { return new V3ui(this.y, 0, this.z); }
  get yow(): V3ui { return new V3ui(this.y, 0, this.w); }
  get yoo(): V3ui { return new V3ui(this.y, 0, 0); }
  get yoi(): V3ui { return new V3ui(this.y, 0, 1); }
  get yix(): V3ui { return new V3ui(this.y, 1, this.x); }
  get yiy(): V3ui { return new V3ui(this.y, 1, this.y); }
  get yiz(): V3ui { return new V3ui(this.y, 1, this.z); }
  get yiw(): V3ui { return new V3ui(this.y, 1, this.w); }
  get yio(): V3ui { return new V3ui(this.y, 1, 0); }
  get yii(): V3ui { return new V3ui(this.y, 1, 1); }
  get zxx(): V3ui { return new V3ui(this.z, this.x, this.x); }
  get zxy(): V3ui { return new V3ui(this.z, this.x, this.y); }
  get zxz(): V3ui { return new V3ui(this.z, this.x, this.z); }
  get zxw(): V3ui { return new V3ui(this.z, this.x, this.w); }
  get zxo(): V3ui { return new V3ui(this.z, this.x, 0); }
  get zxi(): V3ui { return new V3ui(this.z, this.x, 1); }
  get zyx(): V3ui { return new V3ui(this.z, this.y, this.x); }
  get zyy(): V3ui { return new V3ui(this.z, this.y, this.y); }
  get zyz(): V3ui { return new V3ui(this.z, this.y, this.z); }
  get zyw(): V3ui { return new V3ui(this.z, this.y, this.w); }
  get zyo(): V3ui { return new V3ui(this.z, this.y, 0); }
  get zyi(): V3ui { return new V3ui(this.z, this.y, 1); }
  get zzx(): V3ui { return new V3ui(this.z, this.z, this.x); }
  get zzy(): V3ui { return new V3ui(this.z, this.z, this.y); }
  get zzz(): V3ui { return new V3ui(this.z, this.z, this.z); }
  get zzw(): V3ui { return new V3ui(this.z, this.z, this.w); }
  get zzo(): V3ui { return new V3ui(this.z, this.z, 0); }
  get zzi(): V3ui { return new V3ui(this.z, this.z, 1); }
  get zwx(): V3ui { return new V3ui(this.z, this.w, this.x); }
  get zwy(): V3ui { return new V3ui(this.z, this.w, this.y); }
  get zwz(): V3ui { return new V3ui(this.z, this.w, this.z); }
  get zww(): V3ui { return new V3ui(this.z, this.w, this.w); }
  get zwo(): V3ui { return new V3ui(this.z, this.w, 0); }
  get zwi(): V3ui { return new V3ui(this.z, this.w, 1); }
  get zox(): V3ui { return new V3ui(this.z, 0, this.x); }
  get zoy(): V3ui { return new V3ui(this.z, 0, this.y); }
  get zoz(): V3ui { return new V3ui(this.z, 0, this.z); }
  get zow(): V3ui { return new V3ui(this.z, 0, this.w); }
  get zoo(): V3ui { return new V3ui(this.z, 0, 0); }
  get zoi(): V3ui { return new V3ui(this.z, 0, 1); }
  get zix(): V3ui { return new V3ui(this.z, 1, this.x); }
  get ziy(): V3ui { return new V3ui(this.z, 1, this.y); }
  get ziz(): V3ui { return new V3ui(this.z, 1, this.z); }
  get ziw(): V3ui { return new V3ui(this.z, 1, this.w); }
  get zio(): V3ui { return new V3ui(this.z, 1, 0); }
  get zii(): V3ui { return new V3ui(this.z, 1, 1); }
  get wxx(): V3ui { return new V3ui(this.w, this.x, this.x); }
  get wxy(): V3ui { return new V3ui(this.w, this.x, this.y); }
  get wxz(): V3ui { return new V3ui(this.w, this.x, this.z); }
  get wxw(): V3ui { return new V3ui(this.w, this.x, this.w); }
  get wxo(): V3ui { return new V3ui(this.w, this.x, 0); }
  get wxi(): V3ui { return new V3ui(this.w, this.x, 1); }
  get wyx(): V3ui { return new V3ui(this.w, this.y, this.x); }
  get wyy(): V3ui { return new V3ui(this.w, this.y, this.y); }
  get wyz(): V3ui { return new V3ui(this.w, this.y, this.z); }
  get wyw(): V3ui { return new V3ui(this.w, this.y, this.w); }
  get wyo(): V3ui { return new V3ui(this.w, this.y, 0); }
  get wyi(): V3ui { return new V3ui(this.w, this.y, 1); }
  get wzx(): V3ui { return new V3ui(this.w, this.z, this.x); }
  get wzy(): V3ui { return new V3ui(this.w, this.z, this.y); }
  get wzz(): V3ui { return new V3ui(this.w, this.z, this.z); }
  get wzw(): V3ui { return new V3ui(this.w, this.z, this.w); }
  get wzo(): V3ui { return new V3ui(this.w, this.z, 0); }
  get wzi(): V3ui { return new V3ui(this.w, this.z, 1); }
  get wwx(): V3ui { return new V3ui(this.w, this.w, this.x); }
  get wwy(): V3ui { return new V3ui(this.w, this.w, this.y); }
  get wwz(): V3ui { return new V3ui(this.w, this.w, this.z); }
  get www(): V3ui { return new V3ui(this.w, this.w, this.w); }
  get wwo(): V3ui { return new V3ui(this.w, this.w, 0); }
  get wwi(): V3ui { return new V3ui(this.w, this.w, 1); }
  get wox(): V3ui { return new V3ui(this.w, 0, this.x); }
  get woy(): V3ui { return new V3ui(this.w, 0, this.y); }
  get woz(): V3ui { return new V3ui(this.w, 0, this.z); }
  get wow(): V3ui { return new V3ui(this.w, 0, this.w); }
  get woo(): V3ui { return new V3ui(this.w, 0, 0); }
  get woi(): V3ui { return new V3ui(this.w, 0, 1); }
  get wix(): V3ui { return new V3ui(this.w, 1, this.x); }
  get wiy(): V3ui { return new V3ui(this.w, 1, this.y); }
  get wiz(): V3ui { return new V3ui(this.w, 1, this.z); }
  get wiw(): V3ui { return new V3ui(this.w, 1, this.w); }
  get wio(): V3ui { return new V3ui(this.w, 1, 0); }
  get wii(): V3ui { return new V3ui(this.w, 1, 1); }
  get oxx(): V3ui { return new V3ui(0, this.x, this.x); }
  get oxy(): V3ui { return new V3ui(0, this.x, this.y); }
  get oxz(): V3ui { return new V3ui(0, this.x, this.z); }
  get oxw(): V3ui { return new V3ui(0, this.x, this.w); }
  get oxo(): V3ui { return new V3ui(0, this.x, 0); }
  get oxi(): V3ui { return new V3ui(0, this.x, 1); }
  get oyx(): V3ui { return new V3ui(0, this.y, this.x); }
  get oyy(): V3ui { return new V3ui(0, this.y, this.y); }
  get oyz(): V3ui { return new V3ui(0, this.y, this.z); }
  get oyw(): V3ui { return new V3ui(0, this.y, this.w); }
  get oyo(): V3ui { return new V3ui(0, this.y, 0); }
  get oyi(): V3ui { return new V3ui(0, this.y, 1); }
  get ozx(): V3ui { return new V3ui(0, this.z, this.x); }
  get ozy(): V3ui { return new V3ui(0, this.z, this.y); }
  get ozz(): V3ui { return new V3ui(0, this.z, this.z); }
  get ozw(): V3ui { return new V3ui(0, this.z, this.w); }
  get ozo(): V3ui { return new V3ui(0, this.z, 0); }
  get ozi(): V3ui { return new V3ui(0, this.z, 1); }
  get owx(): V3ui { return new V3ui(0, this.w, this.x); }
  get owy(): V3ui { return new V3ui(0, this.w, this.y); }
  get owz(): V3ui { return new V3ui(0, this.w, this.z); }
  get oww(): V3ui { return new V3ui(0, this.w, this.w); }
  get owo(): V3ui { return new V3ui(0, this.w, 0); }
  get owi(): V3ui { return new V3ui(0, this.w, 1); }
  get oox(): V3ui { return new V3ui(0, 0, this.x); }
  get ooy(): V3ui { return new V3ui(0, 0, this.y); }
  get ooz(): V3ui { return new V3ui(0, 0, this.z); }
  get oow(): V3ui { return new V3ui(0, 0, this.w); }
  get oix(): V3ui { return new V3ui(0, 1, this.x); }
  get oiy(): V3ui { return new V3ui(0, 1, this.y); }
  get oiz(): V3ui { return new V3ui(0, 1, this.z); }
  get oiw(): V3ui { return new V3ui(0, 1, this.w); }
  get ixx(): V3ui { return new V3ui(1, this.x, this.x); }
  get ixy(): V3ui { return new V3ui(1, this.x, this.y); }
  get ixz(): V3ui { return new V3ui(1, this.x, this.z); }
  get ixw(): V3ui { return new V3ui(1, this.x, this.w); }
  get ixo(): V3ui { return new V3ui(1, this.x, 0); }
  get ixi(): V3ui { return new V3ui(1, this.x, 1); }
  get iyx(): V3ui { return new V3ui(1, this.y, this.x); }
  get iyy(): V3ui { return new V3ui(1, this.y, this.y); }
  get iyz(): V3ui { return new V3ui(1, this.y, this.z); }
  get iyw(): V3ui { return new V3ui(1, this.y, this.w); }
  get iyo(): V3ui { return new V3ui(1, this.y, 0); }
  get iyi(): V3ui { return new V3ui(1, this.y, 1); }
  get izx(): V3ui { return new V3ui(1, this.z, this.x); }
  get izy(): V3ui { return new V3ui(1, this.z, this.y); }
  get izz(): V3ui { return new V3ui(1, this.z, this.z); }
  get izw(): V3ui { return new V3ui(1, this.z, this.w); }
  get izo(): V3ui { return new V3ui(1, this.z, 0); }
  get izi(): V3ui { return new V3ui(1, this.z, 1); }
  get iwx(): V3ui { return new V3ui(1, this.w, this.x); }
  get iwy(): V3ui { return new V3ui(1, this.w, this.y); }
  get iwz(): V3ui { return new V3ui(1, this.w, this.z); }
  get iww(): V3ui { return new V3ui(1, this.w, this.w); }
  get iwo(): V3ui { return new V3ui(1, this.w, 0); }
  get iwi(): V3ui { return new V3ui(1, this.w, 1); }
  get iox(): V3ui { return new V3ui(1, 0, this.x); }
  get ioy(): V3ui { return new V3ui(1, 0, this.y); }
  get ioz(): V3ui { return new V3ui(1, 0, this.z); }
  get iow(): V3ui { return new V3ui(1, 0, this.w); }
  get iix(): V3ui { return new V3ui(1, 1, this.x); }
  get iiy(): V3ui { return new V3ui(1, 1, this.y); }
  get iiz(): V3ui { return new V3ui(1, 1, this.z); }
  get iiw(): V3ui { return new V3ui(1, 1, this.w); }
  get xxxx(): V4ui { return new V4ui(this.x, this.x, this.x, this.x); }
  get xxxy(): V4ui { return new V4ui(this.x, this.x, this.x, this.y); }
  get xxxz(): V4ui { return new V4ui(this.x, this.x, this.x, this.z); }
  get xxxw(): V4ui { return new V4ui(this.x, this.x, this.x, this.w); }
  get xxxo(): V4ui { return new V4ui(this.x, this.x, this.x, 0); }
  get xxxi(): V4ui { return new V4ui(this.x, this.x, this.x, 1); }
  get xxyx(): V4ui { return new V4ui(this.x, this.x, this.y, this.x); }
  get xxyy(): V4ui { return new V4ui(this.x, this.x, this.y, this.y); }
  get xxyz(): V4ui { return new V4ui(this.x, this.x, this.y, this.z); }
  get xxyw(): V4ui { return new V4ui(this.x, this.x, this.y, this.w); }
  get xxyo(): V4ui { return new V4ui(this.x, this.x, this.y, 0); }
  get xxyi(): V4ui { return new V4ui(this.x, this.x, this.y, 1); }
  get xxzx(): V4ui { return new V4ui(this.x, this.x, this.z, this.x); }
  get xxzy(): V4ui { return new V4ui(this.x, this.x, this.z, this.y); }
  get xxzz(): V4ui { return new V4ui(this.x, this.x, this.z, this.z); }
  get xxzw(): V4ui { return new V4ui(this.x, this.x, this.z, this.w); }
  get xxzo(): V4ui { return new V4ui(this.x, this.x, this.z, 0); }
  get xxzi(): V4ui { return new V4ui(this.x, this.x, this.z, 1); }
  get xxwx(): V4ui { return new V4ui(this.x, this.x, this.w, this.x); }
  get xxwy(): V4ui { return new V4ui(this.x, this.x, this.w, this.y); }
  get xxwz(): V4ui { return new V4ui(this.x, this.x, this.w, this.z); }
  get xxww(): V4ui { return new V4ui(this.x, this.x, this.w, this.w); }
  get xxwo(): V4ui { return new V4ui(this.x, this.x, this.w, 0); }
  get xxwi(): V4ui { return new V4ui(this.x, this.x, this.w, 1); }
  get xxox(): V4ui { return new V4ui(this.x, this.x, 0, this.x); }
  get xxoy(): V4ui { return new V4ui(this.x, this.x, 0, this.y); }
  get xxoz(): V4ui { return new V4ui(this.x, this.x, 0, this.z); }
  get xxow(): V4ui { return new V4ui(this.x, this.x, 0, this.w); }
  get xxoo(): V4ui { return new V4ui(this.x, this.x, 0, 0); }
  get xxoi(): V4ui { return new V4ui(this.x, this.x, 0, 1); }
  get xxix(): V4ui { return new V4ui(this.x, this.x, 1, this.x); }
  get xxiy(): V4ui { return new V4ui(this.x, this.x, 1, this.y); }
  get xxiz(): V4ui { return new V4ui(this.x, this.x, 1, this.z); }
  get xxiw(): V4ui { return new V4ui(this.x, this.x, 1, this.w); }
  get xxio(): V4ui { return new V4ui(this.x, this.x, 1, 0); }
  get xxii(): V4ui { return new V4ui(this.x, this.x, 1, 1); }
  get xyxx(): V4ui { return new V4ui(this.x, this.y, this.x, this.x); }
  get xyxy(): V4ui { return new V4ui(this.x, this.y, this.x, this.y); }
  get xyxz(): V4ui { return new V4ui(this.x, this.y, this.x, this.z); }
  get xyxw(): V4ui { return new V4ui(this.x, this.y, this.x, this.w); }
  get xyxo(): V4ui { return new V4ui(this.x, this.y, this.x, 0); }
  get xyxi(): V4ui { return new V4ui(this.x, this.y, this.x, 1); }
  get xyyx(): V4ui { return new V4ui(this.x, this.y, this.y, this.x); }
  get xyyy(): V4ui { return new V4ui(this.x, this.y, this.y, this.y); }
  get xyyz(): V4ui { return new V4ui(this.x, this.y, this.y, this.z); }
  get xyyw(): V4ui { return new V4ui(this.x, this.y, this.y, this.w); }
  get xyyo(): V4ui { return new V4ui(this.x, this.y, this.y, 0); }
  get xyyi(): V4ui { return new V4ui(this.x, this.y, this.y, 1); }
  get xyzx(): V4ui { return new V4ui(this.x, this.y, this.z, this.x); }
  get xyzy(): V4ui { return new V4ui(this.x, this.y, this.z, this.y); }
  get xyzz(): V4ui { return new V4ui(this.x, this.y, this.z, this.z); }
  get xyzw(): V4ui { return new V4ui(this.x, this.y, this.z, this.w); }
  get xyzo(): V4ui { return new V4ui(this.x, this.y, this.z, 0); }
  get xyzi(): V4ui { return new V4ui(this.x, this.y, this.z, 1); }
  get xywx(): V4ui { return new V4ui(this.x, this.y, this.w, this.x); }
  get xywy(): V4ui { return new V4ui(this.x, this.y, this.w, this.y); }
  get xywz(): V4ui { return new V4ui(this.x, this.y, this.w, this.z); }
  get xyww(): V4ui { return new V4ui(this.x, this.y, this.w, this.w); }
  get xywo(): V4ui { return new V4ui(this.x, this.y, this.w, 0); }
  get xywi(): V4ui { return new V4ui(this.x, this.y, this.w, 1); }
  get xyox(): V4ui { return new V4ui(this.x, this.y, 0, this.x); }
  get xyoy(): V4ui { return new V4ui(this.x, this.y, 0, this.y); }
  get xyoz(): V4ui { return new V4ui(this.x, this.y, 0, this.z); }
  get xyow(): V4ui { return new V4ui(this.x, this.y, 0, this.w); }
  get xyoo(): V4ui { return new V4ui(this.x, this.y, 0, 0); }
  get xyoi(): V4ui { return new V4ui(this.x, this.y, 0, 1); }
  get xyix(): V4ui { return new V4ui(this.x, this.y, 1, this.x); }
  get xyiy(): V4ui { return new V4ui(this.x, this.y, 1, this.y); }
  get xyiz(): V4ui { return new V4ui(this.x, this.y, 1, this.z); }
  get xyiw(): V4ui { return new V4ui(this.x, this.y, 1, this.w); }
  get xyio(): V4ui { return new V4ui(this.x, this.y, 1, 0); }
  get xyii(): V4ui { return new V4ui(this.x, this.y, 1, 1); }
  get xzxx(): V4ui { return new V4ui(this.x, this.z, this.x, this.x); }
  get xzxy(): V4ui { return new V4ui(this.x, this.z, this.x, this.y); }
  get xzxz(): V4ui { return new V4ui(this.x, this.z, this.x, this.z); }
  get xzxw(): V4ui { return new V4ui(this.x, this.z, this.x, this.w); }
  get xzxo(): V4ui { return new V4ui(this.x, this.z, this.x, 0); }
  get xzxi(): V4ui { return new V4ui(this.x, this.z, this.x, 1); }
  get xzyx(): V4ui { return new V4ui(this.x, this.z, this.y, this.x); }
  get xzyy(): V4ui { return new V4ui(this.x, this.z, this.y, this.y); }
  get xzyz(): V4ui { return new V4ui(this.x, this.z, this.y, this.z); }
  get xzyw(): V4ui { return new V4ui(this.x, this.z, this.y, this.w); }
  get xzyo(): V4ui { return new V4ui(this.x, this.z, this.y, 0); }
  get xzyi(): V4ui { return new V4ui(this.x, this.z, this.y, 1); }
  get xzzx(): V4ui { return new V4ui(this.x, this.z, this.z, this.x); }
  get xzzy(): V4ui { return new V4ui(this.x, this.z, this.z, this.y); }
  get xzzz(): V4ui { return new V4ui(this.x, this.z, this.z, this.z); }
  get xzzw(): V4ui { return new V4ui(this.x, this.z, this.z, this.w); }
  get xzzo(): V4ui { return new V4ui(this.x, this.z, this.z, 0); }
  get xzzi(): V4ui { return new V4ui(this.x, this.z, this.z, 1); }
  get xzwx(): V4ui { return new V4ui(this.x, this.z, this.w, this.x); }
  get xzwy(): V4ui { return new V4ui(this.x, this.z, this.w, this.y); }
  get xzwz(): V4ui { return new V4ui(this.x, this.z, this.w, this.z); }
  get xzww(): V4ui { return new V4ui(this.x, this.z, this.w, this.w); }
  get xzwo(): V4ui { return new V4ui(this.x, this.z, this.w, 0); }
  get xzwi(): V4ui { return new V4ui(this.x, this.z, this.w, 1); }
  get xzox(): V4ui { return new V4ui(this.x, this.z, 0, this.x); }
  get xzoy(): V4ui { return new V4ui(this.x, this.z, 0, this.y); }
  get xzoz(): V4ui { return new V4ui(this.x, this.z, 0, this.z); }
  get xzow(): V4ui { return new V4ui(this.x, this.z, 0, this.w); }
  get xzoo(): V4ui { return new V4ui(this.x, this.z, 0, 0); }
  get xzoi(): V4ui { return new V4ui(this.x, this.z, 0, 1); }
  get xzix(): V4ui { return new V4ui(this.x, this.z, 1, this.x); }
  get xziy(): V4ui { return new V4ui(this.x, this.z, 1, this.y); }
  get xziz(): V4ui { return new V4ui(this.x, this.z, 1, this.z); }
  get xziw(): V4ui { return new V4ui(this.x, this.z, 1, this.w); }
  get xzio(): V4ui { return new V4ui(this.x, this.z, 1, 0); }
  get xzii(): V4ui { return new V4ui(this.x, this.z, 1, 1); }
  get xwxx(): V4ui { return new V4ui(this.x, this.w, this.x, this.x); }
  get xwxy(): V4ui { return new V4ui(this.x, this.w, this.x, this.y); }
  get xwxz(): V4ui { return new V4ui(this.x, this.w, this.x, this.z); }
  get xwxw(): V4ui { return new V4ui(this.x, this.w, this.x, this.w); }
  get xwxo(): V4ui { return new V4ui(this.x, this.w, this.x, 0); }
  get xwxi(): V4ui { return new V4ui(this.x, this.w, this.x, 1); }
  get xwyx(): V4ui { return new V4ui(this.x, this.w, this.y, this.x); }
  get xwyy(): V4ui { return new V4ui(this.x, this.w, this.y, this.y); }
  get xwyz(): V4ui { return new V4ui(this.x, this.w, this.y, this.z); }
  get xwyw(): V4ui { return new V4ui(this.x, this.w, this.y, this.w); }
  get xwyo(): V4ui { return new V4ui(this.x, this.w, this.y, 0); }
  get xwyi(): V4ui { return new V4ui(this.x, this.w, this.y, 1); }
  get xwzx(): V4ui { return new V4ui(this.x, this.w, this.z, this.x); }
  get xwzy(): V4ui { return new V4ui(this.x, this.w, this.z, this.y); }
  get xwzz(): V4ui { return new V4ui(this.x, this.w, this.z, this.z); }
  get xwzw(): V4ui { return new V4ui(this.x, this.w, this.z, this.w); }
  get xwzo(): V4ui { return new V4ui(this.x, this.w, this.z, 0); }
  get xwzi(): V4ui { return new V4ui(this.x, this.w, this.z, 1); }
  get xwwx(): V4ui { return new V4ui(this.x, this.w, this.w, this.x); }
  get xwwy(): V4ui { return new V4ui(this.x, this.w, this.w, this.y); }
  get xwwz(): V4ui { return new V4ui(this.x, this.w, this.w, this.z); }
  get xwww(): V4ui { return new V4ui(this.x, this.w, this.w, this.w); }
  get xwwo(): V4ui { return new V4ui(this.x, this.w, this.w, 0); }
  get xwwi(): V4ui { return new V4ui(this.x, this.w, this.w, 1); }
  get xwox(): V4ui { return new V4ui(this.x, this.w, 0, this.x); }
  get xwoy(): V4ui { return new V4ui(this.x, this.w, 0, this.y); }
  get xwoz(): V4ui { return new V4ui(this.x, this.w, 0, this.z); }
  get xwow(): V4ui { return new V4ui(this.x, this.w, 0, this.w); }
  get xwoo(): V4ui { return new V4ui(this.x, this.w, 0, 0); }
  get xwoi(): V4ui { return new V4ui(this.x, this.w, 0, 1); }
  get xwix(): V4ui { return new V4ui(this.x, this.w, 1, this.x); }
  get xwiy(): V4ui { return new V4ui(this.x, this.w, 1, this.y); }
  get xwiz(): V4ui { return new V4ui(this.x, this.w, 1, this.z); }
  get xwiw(): V4ui { return new V4ui(this.x, this.w, 1, this.w); }
  get xwio(): V4ui { return new V4ui(this.x, this.w, 1, 0); }
  get xwii(): V4ui { return new V4ui(this.x, this.w, 1, 1); }
  get xoxx(): V4ui { return new V4ui(this.x, 0, this.x, this.x); }
  get xoxy(): V4ui { return new V4ui(this.x, 0, this.x, this.y); }
  get xoxz(): V4ui { return new V4ui(this.x, 0, this.x, this.z); }
  get xoxw(): V4ui { return new V4ui(this.x, 0, this.x, this.w); }
  get xoxo(): V4ui { return new V4ui(this.x, 0, this.x, 0); }
  get xoxi(): V4ui { return new V4ui(this.x, 0, this.x, 1); }
  get xoyx(): V4ui { return new V4ui(this.x, 0, this.y, this.x); }
  get xoyy(): V4ui { return new V4ui(this.x, 0, this.y, this.y); }
  get xoyz(): V4ui { return new V4ui(this.x, 0, this.y, this.z); }
  get xoyw(): V4ui { return new V4ui(this.x, 0, this.y, this.w); }
  get xoyo(): V4ui { return new V4ui(this.x, 0, this.y, 0); }
  get xoyi(): V4ui { return new V4ui(this.x, 0, this.y, 1); }
  get xozx(): V4ui { return new V4ui(this.x, 0, this.z, this.x); }
  get xozy(): V4ui { return new V4ui(this.x, 0, this.z, this.y); }
  get xozz(): V4ui { return new V4ui(this.x, 0, this.z, this.z); }
  get xozw(): V4ui { return new V4ui(this.x, 0, this.z, this.w); }
  get xozo(): V4ui { return new V4ui(this.x, 0, this.z, 0); }
  get xozi(): V4ui { return new V4ui(this.x, 0, this.z, 1); }
  get xowx(): V4ui { return new V4ui(this.x, 0, this.w, this.x); }
  get xowy(): V4ui { return new V4ui(this.x, 0, this.w, this.y); }
  get xowz(): V4ui { return new V4ui(this.x, 0, this.w, this.z); }
  get xoww(): V4ui { return new V4ui(this.x, 0, this.w, this.w); }
  get xowo(): V4ui { return new V4ui(this.x, 0, this.w, 0); }
  get xowi(): V4ui { return new V4ui(this.x, 0, this.w, 1); }
  get xoox(): V4ui { return new V4ui(this.x, 0, 0, this.x); }
  get xooy(): V4ui { return new V4ui(this.x, 0, 0, this.y); }
  get xooz(): V4ui { return new V4ui(this.x, 0, 0, this.z); }
  get xoow(): V4ui { return new V4ui(this.x, 0, 0, this.w); }
  get xooo(): V4ui { return new V4ui(this.x, 0, 0, 0); }
  get xooi(): V4ui { return new V4ui(this.x, 0, 0, 1); }
  get xoix(): V4ui { return new V4ui(this.x, 0, 1, this.x); }
  get xoiy(): V4ui { return new V4ui(this.x, 0, 1, this.y); }
  get xoiz(): V4ui { return new V4ui(this.x, 0, 1, this.z); }
  get xoiw(): V4ui { return new V4ui(this.x, 0, 1, this.w); }
  get xoio(): V4ui { return new V4ui(this.x, 0, 1, 0); }
  get xoii(): V4ui { return new V4ui(this.x, 0, 1, 1); }
  get xixx(): V4ui { return new V4ui(this.x, 1, this.x, this.x); }
  get xixy(): V4ui { return new V4ui(this.x, 1, this.x, this.y); }
  get xixz(): V4ui { return new V4ui(this.x, 1, this.x, this.z); }
  get xixw(): V4ui { return new V4ui(this.x, 1, this.x, this.w); }
  get xixo(): V4ui { return new V4ui(this.x, 1, this.x, 0); }
  get xixi(): V4ui { return new V4ui(this.x, 1, this.x, 1); }
  get xiyx(): V4ui { return new V4ui(this.x, 1, this.y, this.x); }
  get xiyy(): V4ui { return new V4ui(this.x, 1, this.y, this.y); }
  get xiyz(): V4ui { return new V4ui(this.x, 1, this.y, this.z); }
  get xiyw(): V4ui { return new V4ui(this.x, 1, this.y, this.w); }
  get xiyo(): V4ui { return new V4ui(this.x, 1, this.y, 0); }
  get xiyi(): V4ui { return new V4ui(this.x, 1, this.y, 1); }
  get xizx(): V4ui { return new V4ui(this.x, 1, this.z, this.x); }
  get xizy(): V4ui { return new V4ui(this.x, 1, this.z, this.y); }
  get xizz(): V4ui { return new V4ui(this.x, 1, this.z, this.z); }
  get xizw(): V4ui { return new V4ui(this.x, 1, this.z, this.w); }
  get xizo(): V4ui { return new V4ui(this.x, 1, this.z, 0); }
  get xizi(): V4ui { return new V4ui(this.x, 1, this.z, 1); }
  get xiwx(): V4ui { return new V4ui(this.x, 1, this.w, this.x); }
  get xiwy(): V4ui { return new V4ui(this.x, 1, this.w, this.y); }
  get xiwz(): V4ui { return new V4ui(this.x, 1, this.w, this.z); }
  get xiww(): V4ui { return new V4ui(this.x, 1, this.w, this.w); }
  get xiwo(): V4ui { return new V4ui(this.x, 1, this.w, 0); }
  get xiwi(): V4ui { return new V4ui(this.x, 1, this.w, 1); }
  get xiox(): V4ui { return new V4ui(this.x, 1, 0, this.x); }
  get xioy(): V4ui { return new V4ui(this.x, 1, 0, this.y); }
  get xioz(): V4ui { return new V4ui(this.x, 1, 0, this.z); }
  get xiow(): V4ui { return new V4ui(this.x, 1, 0, this.w); }
  get xioo(): V4ui { return new V4ui(this.x, 1, 0, 0); }
  get xioi(): V4ui { return new V4ui(this.x, 1, 0, 1); }
  get xiix(): V4ui { return new V4ui(this.x, 1, 1, this.x); }
  get xiiy(): V4ui { return new V4ui(this.x, 1, 1, this.y); }
  get xiiz(): V4ui { return new V4ui(this.x, 1, 1, this.z); }
  get xiiw(): V4ui { return new V4ui(this.x, 1, 1, this.w); }
  get xiio(): V4ui { return new V4ui(this.x, 1, 1, 0); }
  get xiii(): V4ui { return new V4ui(this.x, 1, 1, 1); }
  get yxxx(): V4ui { return new V4ui(this.y, this.x, this.x, this.x); }
  get yxxy(): V4ui { return new V4ui(this.y, this.x, this.x, this.y); }
  get yxxz(): V4ui { return new V4ui(this.y, this.x, this.x, this.z); }
  get yxxw(): V4ui { return new V4ui(this.y, this.x, this.x, this.w); }
  get yxxo(): V4ui { return new V4ui(this.y, this.x, this.x, 0); }
  get yxxi(): V4ui { return new V4ui(this.y, this.x, this.x, 1); }
  get yxyx(): V4ui { return new V4ui(this.y, this.x, this.y, this.x); }
  get yxyy(): V4ui { return new V4ui(this.y, this.x, this.y, this.y); }
  get yxyz(): V4ui { return new V4ui(this.y, this.x, this.y, this.z); }
  get yxyw(): V4ui { return new V4ui(this.y, this.x, this.y, this.w); }
  get yxyo(): V4ui { return new V4ui(this.y, this.x, this.y, 0); }
  get yxyi(): V4ui { return new V4ui(this.y, this.x, this.y, 1); }
  get yxzx(): V4ui { return new V4ui(this.y, this.x, this.z, this.x); }
  get yxzy(): V4ui { return new V4ui(this.y, this.x, this.z, this.y); }
  get yxzz(): V4ui { return new V4ui(this.y, this.x, this.z, this.z); }
  get yxzw(): V4ui { return new V4ui(this.y, this.x, this.z, this.w); }
  get yxzo(): V4ui { return new V4ui(this.y, this.x, this.z, 0); }
  get yxzi(): V4ui { return new V4ui(this.y, this.x, this.z, 1); }
  get yxwx(): V4ui { return new V4ui(this.y, this.x, this.w, this.x); }
  get yxwy(): V4ui { return new V4ui(this.y, this.x, this.w, this.y); }
  get yxwz(): V4ui { return new V4ui(this.y, this.x, this.w, this.z); }
  get yxww(): V4ui { return new V4ui(this.y, this.x, this.w, this.w); }
  get yxwo(): V4ui { return new V4ui(this.y, this.x, this.w, 0); }
  get yxwi(): V4ui { return new V4ui(this.y, this.x, this.w, 1); }
  get yxox(): V4ui { return new V4ui(this.y, this.x, 0, this.x); }
  get yxoy(): V4ui { return new V4ui(this.y, this.x, 0, this.y); }
  get yxoz(): V4ui { return new V4ui(this.y, this.x, 0, this.z); }
  get yxow(): V4ui { return new V4ui(this.y, this.x, 0, this.w); }
  get yxoo(): V4ui { return new V4ui(this.y, this.x, 0, 0); }
  get yxoi(): V4ui { return new V4ui(this.y, this.x, 0, 1); }
  get yxix(): V4ui { return new V4ui(this.y, this.x, 1, this.x); }
  get yxiy(): V4ui { return new V4ui(this.y, this.x, 1, this.y); }
  get yxiz(): V4ui { return new V4ui(this.y, this.x, 1, this.z); }
  get yxiw(): V4ui { return new V4ui(this.y, this.x, 1, this.w); }
  get yxio(): V4ui { return new V4ui(this.y, this.x, 1, 0); }
  get yxii(): V4ui { return new V4ui(this.y, this.x, 1, 1); }
  get yyxx(): V4ui { return new V4ui(this.y, this.y, this.x, this.x); }
  get yyxy(): V4ui { return new V4ui(this.y, this.y, this.x, this.y); }
  get yyxz(): V4ui { return new V4ui(this.y, this.y, this.x, this.z); }
  get yyxw(): V4ui { return new V4ui(this.y, this.y, this.x, this.w); }
  get yyxo(): V4ui { return new V4ui(this.y, this.y, this.x, 0); }
  get yyxi(): V4ui { return new V4ui(this.y, this.y, this.x, 1); }
  get yyyx(): V4ui { return new V4ui(this.y, this.y, this.y, this.x); }
  get yyyy(): V4ui { return new V4ui(this.y, this.y, this.y, this.y); }
  get yyyz(): V4ui { return new V4ui(this.y, this.y, this.y, this.z); }
  get yyyw(): V4ui { return new V4ui(this.y, this.y, this.y, this.w); }
  get yyyo(): V4ui { return new V4ui(this.y, this.y, this.y, 0); }
  get yyyi(): V4ui { return new V4ui(this.y, this.y, this.y, 1); }
  get yyzx(): V4ui { return new V4ui(this.y, this.y, this.z, this.x); }
  get yyzy(): V4ui { return new V4ui(this.y, this.y, this.z, this.y); }
  get yyzz(): V4ui { return new V4ui(this.y, this.y, this.z, this.z); }
  get yyzw(): V4ui { return new V4ui(this.y, this.y, this.z, this.w); }
  get yyzo(): V4ui { return new V4ui(this.y, this.y, this.z, 0); }
  get yyzi(): V4ui { return new V4ui(this.y, this.y, this.z, 1); }
  get yywx(): V4ui { return new V4ui(this.y, this.y, this.w, this.x); }
  get yywy(): V4ui { return new V4ui(this.y, this.y, this.w, this.y); }
  get yywz(): V4ui { return new V4ui(this.y, this.y, this.w, this.z); }
  get yyww(): V4ui { return new V4ui(this.y, this.y, this.w, this.w); }
  get yywo(): V4ui { return new V4ui(this.y, this.y, this.w, 0); }
  get yywi(): V4ui { return new V4ui(this.y, this.y, this.w, 1); }
  get yyox(): V4ui { return new V4ui(this.y, this.y, 0, this.x); }
  get yyoy(): V4ui { return new V4ui(this.y, this.y, 0, this.y); }
  get yyoz(): V4ui { return new V4ui(this.y, this.y, 0, this.z); }
  get yyow(): V4ui { return new V4ui(this.y, this.y, 0, this.w); }
  get yyoo(): V4ui { return new V4ui(this.y, this.y, 0, 0); }
  get yyoi(): V4ui { return new V4ui(this.y, this.y, 0, 1); }
  get yyix(): V4ui { return new V4ui(this.y, this.y, 1, this.x); }
  get yyiy(): V4ui { return new V4ui(this.y, this.y, 1, this.y); }
  get yyiz(): V4ui { return new V4ui(this.y, this.y, 1, this.z); }
  get yyiw(): V4ui { return new V4ui(this.y, this.y, 1, this.w); }
  get yyio(): V4ui { return new V4ui(this.y, this.y, 1, 0); }
  get yyii(): V4ui { return new V4ui(this.y, this.y, 1, 1); }
  get yzxx(): V4ui { return new V4ui(this.y, this.z, this.x, this.x); }
  get yzxy(): V4ui { return new V4ui(this.y, this.z, this.x, this.y); }
  get yzxz(): V4ui { return new V4ui(this.y, this.z, this.x, this.z); }
  get yzxw(): V4ui { return new V4ui(this.y, this.z, this.x, this.w); }
  get yzxo(): V4ui { return new V4ui(this.y, this.z, this.x, 0); }
  get yzxi(): V4ui { return new V4ui(this.y, this.z, this.x, 1); }
  get yzyx(): V4ui { return new V4ui(this.y, this.z, this.y, this.x); }
  get yzyy(): V4ui { return new V4ui(this.y, this.z, this.y, this.y); }
  get yzyz(): V4ui { return new V4ui(this.y, this.z, this.y, this.z); }
  get yzyw(): V4ui { return new V4ui(this.y, this.z, this.y, this.w); }
  get yzyo(): V4ui { return new V4ui(this.y, this.z, this.y, 0); }
  get yzyi(): V4ui { return new V4ui(this.y, this.z, this.y, 1); }
  get yzzx(): V4ui { return new V4ui(this.y, this.z, this.z, this.x); }
  get yzzy(): V4ui { return new V4ui(this.y, this.z, this.z, this.y); }
  get yzzz(): V4ui { return new V4ui(this.y, this.z, this.z, this.z); }
  get yzzw(): V4ui { return new V4ui(this.y, this.z, this.z, this.w); }
  get yzzo(): V4ui { return new V4ui(this.y, this.z, this.z, 0); }
  get yzzi(): V4ui { return new V4ui(this.y, this.z, this.z, 1); }
  get yzwx(): V4ui { return new V4ui(this.y, this.z, this.w, this.x); }
  get yzwy(): V4ui { return new V4ui(this.y, this.z, this.w, this.y); }
  get yzwz(): V4ui { return new V4ui(this.y, this.z, this.w, this.z); }
  get yzww(): V4ui { return new V4ui(this.y, this.z, this.w, this.w); }
  get yzwo(): V4ui { return new V4ui(this.y, this.z, this.w, 0); }
  get yzwi(): V4ui { return new V4ui(this.y, this.z, this.w, 1); }
  get yzox(): V4ui { return new V4ui(this.y, this.z, 0, this.x); }
  get yzoy(): V4ui { return new V4ui(this.y, this.z, 0, this.y); }
  get yzoz(): V4ui { return new V4ui(this.y, this.z, 0, this.z); }
  get yzow(): V4ui { return new V4ui(this.y, this.z, 0, this.w); }
  get yzoo(): V4ui { return new V4ui(this.y, this.z, 0, 0); }
  get yzoi(): V4ui { return new V4ui(this.y, this.z, 0, 1); }
  get yzix(): V4ui { return new V4ui(this.y, this.z, 1, this.x); }
  get yziy(): V4ui { return new V4ui(this.y, this.z, 1, this.y); }
  get yziz(): V4ui { return new V4ui(this.y, this.z, 1, this.z); }
  get yziw(): V4ui { return new V4ui(this.y, this.z, 1, this.w); }
  get yzio(): V4ui { return new V4ui(this.y, this.z, 1, 0); }
  get yzii(): V4ui { return new V4ui(this.y, this.z, 1, 1); }
  get ywxx(): V4ui { return new V4ui(this.y, this.w, this.x, this.x); }
  get ywxy(): V4ui { return new V4ui(this.y, this.w, this.x, this.y); }
  get ywxz(): V4ui { return new V4ui(this.y, this.w, this.x, this.z); }
  get ywxw(): V4ui { return new V4ui(this.y, this.w, this.x, this.w); }
  get ywxo(): V4ui { return new V4ui(this.y, this.w, this.x, 0); }
  get ywxi(): V4ui { return new V4ui(this.y, this.w, this.x, 1); }
  get ywyx(): V4ui { return new V4ui(this.y, this.w, this.y, this.x); }
  get ywyy(): V4ui { return new V4ui(this.y, this.w, this.y, this.y); }
  get ywyz(): V4ui { return new V4ui(this.y, this.w, this.y, this.z); }
  get ywyw(): V4ui { return new V4ui(this.y, this.w, this.y, this.w); }
  get ywyo(): V4ui { return new V4ui(this.y, this.w, this.y, 0); }
  get ywyi(): V4ui { return new V4ui(this.y, this.w, this.y, 1); }
  get ywzx(): V4ui { return new V4ui(this.y, this.w, this.z, this.x); }
  get ywzy(): V4ui { return new V4ui(this.y, this.w, this.z, this.y); }
  get ywzz(): V4ui { return new V4ui(this.y, this.w, this.z, this.z); }
  get ywzw(): V4ui { return new V4ui(this.y, this.w, this.z, this.w); }
  get ywzo(): V4ui { return new V4ui(this.y, this.w, this.z, 0); }
  get ywzi(): V4ui { return new V4ui(this.y, this.w, this.z, 1); }
  get ywwx(): V4ui { return new V4ui(this.y, this.w, this.w, this.x); }
  get ywwy(): V4ui { return new V4ui(this.y, this.w, this.w, this.y); }
  get ywwz(): V4ui { return new V4ui(this.y, this.w, this.w, this.z); }
  get ywww(): V4ui { return new V4ui(this.y, this.w, this.w, this.w); }
  get ywwo(): V4ui { return new V4ui(this.y, this.w, this.w, 0); }
  get ywwi(): V4ui { return new V4ui(this.y, this.w, this.w, 1); }
  get ywox(): V4ui { return new V4ui(this.y, this.w, 0, this.x); }
  get ywoy(): V4ui { return new V4ui(this.y, this.w, 0, this.y); }
  get ywoz(): V4ui { return new V4ui(this.y, this.w, 0, this.z); }
  get ywow(): V4ui { return new V4ui(this.y, this.w, 0, this.w); }
  get ywoo(): V4ui { return new V4ui(this.y, this.w, 0, 0); }
  get ywoi(): V4ui { return new V4ui(this.y, this.w, 0, 1); }
  get ywix(): V4ui { return new V4ui(this.y, this.w, 1, this.x); }
  get ywiy(): V4ui { return new V4ui(this.y, this.w, 1, this.y); }
  get ywiz(): V4ui { return new V4ui(this.y, this.w, 1, this.z); }
  get ywiw(): V4ui { return new V4ui(this.y, this.w, 1, this.w); }
  get ywio(): V4ui { return new V4ui(this.y, this.w, 1, 0); }
  get ywii(): V4ui { return new V4ui(this.y, this.w, 1, 1); }
  get yoxx(): V4ui { return new V4ui(this.y, 0, this.x, this.x); }
  get yoxy(): V4ui { return new V4ui(this.y, 0, this.x, this.y); }
  get yoxz(): V4ui { return new V4ui(this.y, 0, this.x, this.z); }
  get yoxw(): V4ui { return new V4ui(this.y, 0, this.x, this.w); }
  get yoxo(): V4ui { return new V4ui(this.y, 0, this.x, 0); }
  get yoxi(): V4ui { return new V4ui(this.y, 0, this.x, 1); }
  get yoyx(): V4ui { return new V4ui(this.y, 0, this.y, this.x); }
  get yoyy(): V4ui { return new V4ui(this.y, 0, this.y, this.y); }
  get yoyz(): V4ui { return new V4ui(this.y, 0, this.y, this.z); }
  get yoyw(): V4ui { return new V4ui(this.y, 0, this.y, this.w); }
  get yoyo(): V4ui { return new V4ui(this.y, 0, this.y, 0); }
  get yoyi(): V4ui { return new V4ui(this.y, 0, this.y, 1); }
  get yozx(): V4ui { return new V4ui(this.y, 0, this.z, this.x); }
  get yozy(): V4ui { return new V4ui(this.y, 0, this.z, this.y); }
  get yozz(): V4ui { return new V4ui(this.y, 0, this.z, this.z); }
  get yozw(): V4ui { return new V4ui(this.y, 0, this.z, this.w); }
  get yozo(): V4ui { return new V4ui(this.y, 0, this.z, 0); }
  get yozi(): V4ui { return new V4ui(this.y, 0, this.z, 1); }
  get yowx(): V4ui { return new V4ui(this.y, 0, this.w, this.x); }
  get yowy(): V4ui { return new V4ui(this.y, 0, this.w, this.y); }
  get yowz(): V4ui { return new V4ui(this.y, 0, this.w, this.z); }
  get yoww(): V4ui { return new V4ui(this.y, 0, this.w, this.w); }
  get yowo(): V4ui { return new V4ui(this.y, 0, this.w, 0); }
  get yowi(): V4ui { return new V4ui(this.y, 0, this.w, 1); }
  get yoox(): V4ui { return new V4ui(this.y, 0, 0, this.x); }
  get yooy(): V4ui { return new V4ui(this.y, 0, 0, this.y); }
  get yooz(): V4ui { return new V4ui(this.y, 0, 0, this.z); }
  get yoow(): V4ui { return new V4ui(this.y, 0, 0, this.w); }
  get yooo(): V4ui { return new V4ui(this.y, 0, 0, 0); }
  get yooi(): V4ui { return new V4ui(this.y, 0, 0, 1); }
  get yoix(): V4ui { return new V4ui(this.y, 0, 1, this.x); }
  get yoiy(): V4ui { return new V4ui(this.y, 0, 1, this.y); }
  get yoiz(): V4ui { return new V4ui(this.y, 0, 1, this.z); }
  get yoiw(): V4ui { return new V4ui(this.y, 0, 1, this.w); }
  get yoio(): V4ui { return new V4ui(this.y, 0, 1, 0); }
  get yoii(): V4ui { return new V4ui(this.y, 0, 1, 1); }
  get yixx(): V4ui { return new V4ui(this.y, 1, this.x, this.x); }
  get yixy(): V4ui { return new V4ui(this.y, 1, this.x, this.y); }
  get yixz(): V4ui { return new V4ui(this.y, 1, this.x, this.z); }
  get yixw(): V4ui { return new V4ui(this.y, 1, this.x, this.w); }
  get yixo(): V4ui { return new V4ui(this.y, 1, this.x, 0); }
  get yixi(): V4ui { return new V4ui(this.y, 1, this.x, 1); }
  get yiyx(): V4ui { return new V4ui(this.y, 1, this.y, this.x); }
  get yiyy(): V4ui { return new V4ui(this.y, 1, this.y, this.y); }
  get yiyz(): V4ui { return new V4ui(this.y, 1, this.y, this.z); }
  get yiyw(): V4ui { return new V4ui(this.y, 1, this.y, this.w); }
  get yiyo(): V4ui { return new V4ui(this.y, 1, this.y, 0); }
  get yiyi(): V4ui { return new V4ui(this.y, 1, this.y, 1); }
  get yizx(): V4ui { return new V4ui(this.y, 1, this.z, this.x); }
  get yizy(): V4ui { return new V4ui(this.y, 1, this.z, this.y); }
  get yizz(): V4ui { return new V4ui(this.y, 1, this.z, this.z); }
  get yizw(): V4ui { return new V4ui(this.y, 1, this.z, this.w); }
  get yizo(): V4ui { return new V4ui(this.y, 1, this.z, 0); }
  get yizi(): V4ui { return new V4ui(this.y, 1, this.z, 1); }
  get yiwx(): V4ui { return new V4ui(this.y, 1, this.w, this.x); }
  get yiwy(): V4ui { return new V4ui(this.y, 1, this.w, this.y); }
  get yiwz(): V4ui { return new V4ui(this.y, 1, this.w, this.z); }
  get yiww(): V4ui { return new V4ui(this.y, 1, this.w, this.w); }
  get yiwo(): V4ui { return new V4ui(this.y, 1, this.w, 0); }
  get yiwi(): V4ui { return new V4ui(this.y, 1, this.w, 1); }
  get yiox(): V4ui { return new V4ui(this.y, 1, 0, this.x); }
  get yioy(): V4ui { return new V4ui(this.y, 1, 0, this.y); }
  get yioz(): V4ui { return new V4ui(this.y, 1, 0, this.z); }
  get yiow(): V4ui { return new V4ui(this.y, 1, 0, this.w); }
  get yioo(): V4ui { return new V4ui(this.y, 1, 0, 0); }
  get yioi(): V4ui { return new V4ui(this.y, 1, 0, 1); }
  get yiix(): V4ui { return new V4ui(this.y, 1, 1, this.x); }
  get yiiy(): V4ui { return new V4ui(this.y, 1, 1, this.y); }
  get yiiz(): V4ui { return new V4ui(this.y, 1, 1, this.z); }
  get yiiw(): V4ui { return new V4ui(this.y, 1, 1, this.w); }
  get yiio(): V4ui { return new V4ui(this.y, 1, 1, 0); }
  get yiii(): V4ui { return new V4ui(this.y, 1, 1, 1); }
  get zxxx(): V4ui { return new V4ui(this.z, this.x, this.x, this.x); }
  get zxxy(): V4ui { return new V4ui(this.z, this.x, this.x, this.y); }
  get zxxz(): V4ui { return new V4ui(this.z, this.x, this.x, this.z); }
  get zxxw(): V4ui { return new V4ui(this.z, this.x, this.x, this.w); }
  get zxxo(): V4ui { return new V4ui(this.z, this.x, this.x, 0); }
  get zxxi(): V4ui { return new V4ui(this.z, this.x, this.x, 1); }
  get zxyx(): V4ui { return new V4ui(this.z, this.x, this.y, this.x); }
  get zxyy(): V4ui { return new V4ui(this.z, this.x, this.y, this.y); }
  get zxyz(): V4ui { return new V4ui(this.z, this.x, this.y, this.z); }
  get zxyw(): V4ui { return new V4ui(this.z, this.x, this.y, this.w); }
  get zxyo(): V4ui { return new V4ui(this.z, this.x, this.y, 0); }
  get zxyi(): V4ui { return new V4ui(this.z, this.x, this.y, 1); }
  get zxzx(): V4ui { return new V4ui(this.z, this.x, this.z, this.x); }
  get zxzy(): V4ui { return new V4ui(this.z, this.x, this.z, this.y); }
  get zxzz(): V4ui { return new V4ui(this.z, this.x, this.z, this.z); }
  get zxzw(): V4ui { return new V4ui(this.z, this.x, this.z, this.w); }
  get zxzo(): V4ui { return new V4ui(this.z, this.x, this.z, 0); }
  get zxzi(): V4ui { return new V4ui(this.z, this.x, this.z, 1); }
  get zxwx(): V4ui { return new V4ui(this.z, this.x, this.w, this.x); }
  get zxwy(): V4ui { return new V4ui(this.z, this.x, this.w, this.y); }
  get zxwz(): V4ui { return new V4ui(this.z, this.x, this.w, this.z); }
  get zxww(): V4ui { return new V4ui(this.z, this.x, this.w, this.w); }
  get zxwo(): V4ui { return new V4ui(this.z, this.x, this.w, 0); }
  get zxwi(): V4ui { return new V4ui(this.z, this.x, this.w, 1); }
  get zxox(): V4ui { return new V4ui(this.z, this.x, 0, this.x); }
  get zxoy(): V4ui { return new V4ui(this.z, this.x, 0, this.y); }
  get zxoz(): V4ui { return new V4ui(this.z, this.x, 0, this.z); }
  get zxow(): V4ui { return new V4ui(this.z, this.x, 0, this.w); }
  get zxoo(): V4ui { return new V4ui(this.z, this.x, 0, 0); }
  get zxoi(): V4ui { return new V4ui(this.z, this.x, 0, 1); }
  get zxix(): V4ui { return new V4ui(this.z, this.x, 1, this.x); }
  get zxiy(): V4ui { return new V4ui(this.z, this.x, 1, this.y); }
  get zxiz(): V4ui { return new V4ui(this.z, this.x, 1, this.z); }
  get zxiw(): V4ui { return new V4ui(this.z, this.x, 1, this.w); }
  get zxio(): V4ui { return new V4ui(this.z, this.x, 1, 0); }
  get zxii(): V4ui { return new V4ui(this.z, this.x, 1, 1); }
  get zyxx(): V4ui { return new V4ui(this.z, this.y, this.x, this.x); }
  get zyxy(): V4ui { return new V4ui(this.z, this.y, this.x, this.y); }
  get zyxz(): V4ui { return new V4ui(this.z, this.y, this.x, this.z); }
  get zyxw(): V4ui { return new V4ui(this.z, this.y, this.x, this.w); }
  get zyxo(): V4ui { return new V4ui(this.z, this.y, this.x, 0); }
  get zyxi(): V4ui { return new V4ui(this.z, this.y, this.x, 1); }
  get zyyx(): V4ui { return new V4ui(this.z, this.y, this.y, this.x); }
  get zyyy(): V4ui { return new V4ui(this.z, this.y, this.y, this.y); }
  get zyyz(): V4ui { return new V4ui(this.z, this.y, this.y, this.z); }
  get zyyw(): V4ui { return new V4ui(this.z, this.y, this.y, this.w); }
  get zyyo(): V4ui { return new V4ui(this.z, this.y, this.y, 0); }
  get zyyi(): V4ui { return new V4ui(this.z, this.y, this.y, 1); }
  get zyzx(): V4ui { return new V4ui(this.z, this.y, this.z, this.x); }
  get zyzy(): V4ui { return new V4ui(this.z, this.y, this.z, this.y); }
  get zyzz(): V4ui { return new V4ui(this.z, this.y, this.z, this.z); }
  get zyzw(): V4ui { return new V4ui(this.z, this.y, this.z, this.w); }
  get zyzo(): V4ui { return new V4ui(this.z, this.y, this.z, 0); }
  get zyzi(): V4ui { return new V4ui(this.z, this.y, this.z, 1); }
  get zywx(): V4ui { return new V4ui(this.z, this.y, this.w, this.x); }
  get zywy(): V4ui { return new V4ui(this.z, this.y, this.w, this.y); }
  get zywz(): V4ui { return new V4ui(this.z, this.y, this.w, this.z); }
  get zyww(): V4ui { return new V4ui(this.z, this.y, this.w, this.w); }
  get zywo(): V4ui { return new V4ui(this.z, this.y, this.w, 0); }
  get zywi(): V4ui { return new V4ui(this.z, this.y, this.w, 1); }
  get zyox(): V4ui { return new V4ui(this.z, this.y, 0, this.x); }
  get zyoy(): V4ui { return new V4ui(this.z, this.y, 0, this.y); }
  get zyoz(): V4ui { return new V4ui(this.z, this.y, 0, this.z); }
  get zyow(): V4ui { return new V4ui(this.z, this.y, 0, this.w); }
  get zyoo(): V4ui { return new V4ui(this.z, this.y, 0, 0); }
  get zyoi(): V4ui { return new V4ui(this.z, this.y, 0, 1); }
  get zyix(): V4ui { return new V4ui(this.z, this.y, 1, this.x); }
  get zyiy(): V4ui { return new V4ui(this.z, this.y, 1, this.y); }
  get zyiz(): V4ui { return new V4ui(this.z, this.y, 1, this.z); }
  get zyiw(): V4ui { return new V4ui(this.z, this.y, 1, this.w); }
  get zyio(): V4ui { return new V4ui(this.z, this.y, 1, 0); }
  get zyii(): V4ui { return new V4ui(this.z, this.y, 1, 1); }
  get zzxx(): V4ui { return new V4ui(this.z, this.z, this.x, this.x); }
  get zzxy(): V4ui { return new V4ui(this.z, this.z, this.x, this.y); }
  get zzxz(): V4ui { return new V4ui(this.z, this.z, this.x, this.z); }
  get zzxw(): V4ui { return new V4ui(this.z, this.z, this.x, this.w); }
  get zzxo(): V4ui { return new V4ui(this.z, this.z, this.x, 0); }
  get zzxi(): V4ui { return new V4ui(this.z, this.z, this.x, 1); }
  get zzyx(): V4ui { return new V4ui(this.z, this.z, this.y, this.x); }
  get zzyy(): V4ui { return new V4ui(this.z, this.z, this.y, this.y); }
  get zzyz(): V4ui { return new V4ui(this.z, this.z, this.y, this.z); }
  get zzyw(): V4ui { return new V4ui(this.z, this.z, this.y, this.w); }
  get zzyo(): V4ui { return new V4ui(this.z, this.z, this.y, 0); }
  get zzyi(): V4ui { return new V4ui(this.z, this.z, this.y, 1); }
  get zzzx(): V4ui { return new V4ui(this.z, this.z, this.z, this.x); }
  get zzzy(): V4ui { return new V4ui(this.z, this.z, this.z, this.y); }
  get zzzz(): V4ui { return new V4ui(this.z, this.z, this.z, this.z); }
  get zzzw(): V4ui { return new V4ui(this.z, this.z, this.z, this.w); }
  get zzzo(): V4ui { return new V4ui(this.z, this.z, this.z, 0); }
  get zzzi(): V4ui { return new V4ui(this.z, this.z, this.z, 1); }
  get zzwx(): V4ui { return new V4ui(this.z, this.z, this.w, this.x); }
  get zzwy(): V4ui { return new V4ui(this.z, this.z, this.w, this.y); }
  get zzwz(): V4ui { return new V4ui(this.z, this.z, this.w, this.z); }
  get zzww(): V4ui { return new V4ui(this.z, this.z, this.w, this.w); }
  get zzwo(): V4ui { return new V4ui(this.z, this.z, this.w, 0); }
  get zzwi(): V4ui { return new V4ui(this.z, this.z, this.w, 1); }
  get zzox(): V4ui { return new V4ui(this.z, this.z, 0, this.x); }
  get zzoy(): V4ui { return new V4ui(this.z, this.z, 0, this.y); }
  get zzoz(): V4ui { return new V4ui(this.z, this.z, 0, this.z); }
  get zzow(): V4ui { return new V4ui(this.z, this.z, 0, this.w); }
  get zzoo(): V4ui { return new V4ui(this.z, this.z, 0, 0); }
  get zzoi(): V4ui { return new V4ui(this.z, this.z, 0, 1); }
  get zzix(): V4ui { return new V4ui(this.z, this.z, 1, this.x); }
  get zziy(): V4ui { return new V4ui(this.z, this.z, 1, this.y); }
  get zziz(): V4ui { return new V4ui(this.z, this.z, 1, this.z); }
  get zziw(): V4ui { return new V4ui(this.z, this.z, 1, this.w); }
  get zzio(): V4ui { return new V4ui(this.z, this.z, 1, 0); }
  get zzii(): V4ui { return new V4ui(this.z, this.z, 1, 1); }
  get zwxx(): V4ui { return new V4ui(this.z, this.w, this.x, this.x); }
  get zwxy(): V4ui { return new V4ui(this.z, this.w, this.x, this.y); }
  get zwxz(): V4ui { return new V4ui(this.z, this.w, this.x, this.z); }
  get zwxw(): V4ui { return new V4ui(this.z, this.w, this.x, this.w); }
  get zwxo(): V4ui { return new V4ui(this.z, this.w, this.x, 0); }
  get zwxi(): V4ui { return new V4ui(this.z, this.w, this.x, 1); }
  get zwyx(): V4ui { return new V4ui(this.z, this.w, this.y, this.x); }
  get zwyy(): V4ui { return new V4ui(this.z, this.w, this.y, this.y); }
  get zwyz(): V4ui { return new V4ui(this.z, this.w, this.y, this.z); }
  get zwyw(): V4ui { return new V4ui(this.z, this.w, this.y, this.w); }
  get zwyo(): V4ui { return new V4ui(this.z, this.w, this.y, 0); }
  get zwyi(): V4ui { return new V4ui(this.z, this.w, this.y, 1); }
  get zwzx(): V4ui { return new V4ui(this.z, this.w, this.z, this.x); }
  get zwzy(): V4ui { return new V4ui(this.z, this.w, this.z, this.y); }
  get zwzz(): V4ui { return new V4ui(this.z, this.w, this.z, this.z); }
  get zwzw(): V4ui { return new V4ui(this.z, this.w, this.z, this.w); }
  get zwzo(): V4ui { return new V4ui(this.z, this.w, this.z, 0); }
  get zwzi(): V4ui { return new V4ui(this.z, this.w, this.z, 1); }
  get zwwx(): V4ui { return new V4ui(this.z, this.w, this.w, this.x); }
  get zwwy(): V4ui { return new V4ui(this.z, this.w, this.w, this.y); }
  get zwwz(): V4ui { return new V4ui(this.z, this.w, this.w, this.z); }
  get zwww(): V4ui { return new V4ui(this.z, this.w, this.w, this.w); }
  get zwwo(): V4ui { return new V4ui(this.z, this.w, this.w, 0); }
  get zwwi(): V4ui { return new V4ui(this.z, this.w, this.w, 1); }
  get zwox(): V4ui { return new V4ui(this.z, this.w, 0, this.x); }
  get zwoy(): V4ui { return new V4ui(this.z, this.w, 0, this.y); }
  get zwoz(): V4ui { return new V4ui(this.z, this.w, 0, this.z); }
  get zwow(): V4ui { return new V4ui(this.z, this.w, 0, this.w); }
  get zwoo(): V4ui { return new V4ui(this.z, this.w, 0, 0); }
  get zwoi(): V4ui { return new V4ui(this.z, this.w, 0, 1); }
  get zwix(): V4ui { return new V4ui(this.z, this.w, 1, this.x); }
  get zwiy(): V4ui { return new V4ui(this.z, this.w, 1, this.y); }
  get zwiz(): V4ui { return new V4ui(this.z, this.w, 1, this.z); }
  get zwiw(): V4ui { return new V4ui(this.z, this.w, 1, this.w); }
  get zwio(): V4ui { return new V4ui(this.z, this.w, 1, 0); }
  get zwii(): V4ui { return new V4ui(this.z, this.w, 1, 1); }
  get zoxx(): V4ui { return new V4ui(this.z, 0, this.x, this.x); }
  get zoxy(): V4ui { return new V4ui(this.z, 0, this.x, this.y); }
  get zoxz(): V4ui { return new V4ui(this.z, 0, this.x, this.z); }
  get zoxw(): V4ui { return new V4ui(this.z, 0, this.x, this.w); }
  get zoxo(): V4ui { return new V4ui(this.z, 0, this.x, 0); }
  get zoxi(): V4ui { return new V4ui(this.z, 0, this.x, 1); }
  get zoyx(): V4ui { return new V4ui(this.z, 0, this.y, this.x); }
  get zoyy(): V4ui { return new V4ui(this.z, 0, this.y, this.y); }
  get zoyz(): V4ui { return new V4ui(this.z, 0, this.y, this.z); }
  get zoyw(): V4ui { return new V4ui(this.z, 0, this.y, this.w); }
  get zoyo(): V4ui { return new V4ui(this.z, 0, this.y, 0); }
  get zoyi(): V4ui { return new V4ui(this.z, 0, this.y, 1); }
  get zozx(): V4ui { return new V4ui(this.z, 0, this.z, this.x); }
  get zozy(): V4ui { return new V4ui(this.z, 0, this.z, this.y); }
  get zozz(): V4ui { return new V4ui(this.z, 0, this.z, this.z); }
  get zozw(): V4ui { return new V4ui(this.z, 0, this.z, this.w); }
  get zozo(): V4ui { return new V4ui(this.z, 0, this.z, 0); }
  get zozi(): V4ui { return new V4ui(this.z, 0, this.z, 1); }
  get zowx(): V4ui { return new V4ui(this.z, 0, this.w, this.x); }
  get zowy(): V4ui { return new V4ui(this.z, 0, this.w, this.y); }
  get zowz(): V4ui { return new V4ui(this.z, 0, this.w, this.z); }
  get zoww(): V4ui { return new V4ui(this.z, 0, this.w, this.w); }
  get zowo(): V4ui { return new V4ui(this.z, 0, this.w, 0); }
  get zowi(): V4ui { return new V4ui(this.z, 0, this.w, 1); }
  get zoox(): V4ui { return new V4ui(this.z, 0, 0, this.x); }
  get zooy(): V4ui { return new V4ui(this.z, 0, 0, this.y); }
  get zooz(): V4ui { return new V4ui(this.z, 0, 0, this.z); }
  get zoow(): V4ui { return new V4ui(this.z, 0, 0, this.w); }
  get zooo(): V4ui { return new V4ui(this.z, 0, 0, 0); }
  get zooi(): V4ui { return new V4ui(this.z, 0, 0, 1); }
  get zoix(): V4ui { return new V4ui(this.z, 0, 1, this.x); }
  get zoiy(): V4ui { return new V4ui(this.z, 0, 1, this.y); }
  get zoiz(): V4ui { return new V4ui(this.z, 0, 1, this.z); }
  get zoiw(): V4ui { return new V4ui(this.z, 0, 1, this.w); }
  get zoio(): V4ui { return new V4ui(this.z, 0, 1, 0); }
  get zoii(): V4ui { return new V4ui(this.z, 0, 1, 1); }
  get zixx(): V4ui { return new V4ui(this.z, 1, this.x, this.x); }
  get zixy(): V4ui { return new V4ui(this.z, 1, this.x, this.y); }
  get zixz(): V4ui { return new V4ui(this.z, 1, this.x, this.z); }
  get zixw(): V4ui { return new V4ui(this.z, 1, this.x, this.w); }
  get zixo(): V4ui { return new V4ui(this.z, 1, this.x, 0); }
  get zixi(): V4ui { return new V4ui(this.z, 1, this.x, 1); }
  get ziyx(): V4ui { return new V4ui(this.z, 1, this.y, this.x); }
  get ziyy(): V4ui { return new V4ui(this.z, 1, this.y, this.y); }
  get ziyz(): V4ui { return new V4ui(this.z, 1, this.y, this.z); }
  get ziyw(): V4ui { return new V4ui(this.z, 1, this.y, this.w); }
  get ziyo(): V4ui { return new V4ui(this.z, 1, this.y, 0); }
  get ziyi(): V4ui { return new V4ui(this.z, 1, this.y, 1); }
  get zizx(): V4ui { return new V4ui(this.z, 1, this.z, this.x); }
  get zizy(): V4ui { return new V4ui(this.z, 1, this.z, this.y); }
  get zizz(): V4ui { return new V4ui(this.z, 1, this.z, this.z); }
  get zizw(): V4ui { return new V4ui(this.z, 1, this.z, this.w); }
  get zizo(): V4ui { return new V4ui(this.z, 1, this.z, 0); }
  get zizi(): V4ui { return new V4ui(this.z, 1, this.z, 1); }
  get ziwx(): V4ui { return new V4ui(this.z, 1, this.w, this.x); }
  get ziwy(): V4ui { return new V4ui(this.z, 1, this.w, this.y); }
  get ziwz(): V4ui { return new V4ui(this.z, 1, this.w, this.z); }
  get ziww(): V4ui { return new V4ui(this.z, 1, this.w, this.w); }
  get ziwo(): V4ui { return new V4ui(this.z, 1, this.w, 0); }
  get ziwi(): V4ui { return new V4ui(this.z, 1, this.w, 1); }
  get ziox(): V4ui { return new V4ui(this.z, 1, 0, this.x); }
  get zioy(): V4ui { return new V4ui(this.z, 1, 0, this.y); }
  get zioz(): V4ui { return new V4ui(this.z, 1, 0, this.z); }
  get ziow(): V4ui { return new V4ui(this.z, 1, 0, this.w); }
  get zioo(): V4ui { return new V4ui(this.z, 1, 0, 0); }
  get zioi(): V4ui { return new V4ui(this.z, 1, 0, 1); }
  get ziix(): V4ui { return new V4ui(this.z, 1, 1, this.x); }
  get ziiy(): V4ui { return new V4ui(this.z, 1, 1, this.y); }
  get ziiz(): V4ui { return new V4ui(this.z, 1, 1, this.z); }
  get ziiw(): V4ui { return new V4ui(this.z, 1, 1, this.w); }
  get ziio(): V4ui { return new V4ui(this.z, 1, 1, 0); }
  get ziii(): V4ui { return new V4ui(this.z, 1, 1, 1); }
  get wxxx(): V4ui { return new V4ui(this.w, this.x, this.x, this.x); }
  get wxxy(): V4ui { return new V4ui(this.w, this.x, this.x, this.y); }
  get wxxz(): V4ui { return new V4ui(this.w, this.x, this.x, this.z); }
  get wxxw(): V4ui { return new V4ui(this.w, this.x, this.x, this.w); }
  get wxxo(): V4ui { return new V4ui(this.w, this.x, this.x, 0); }
  get wxxi(): V4ui { return new V4ui(this.w, this.x, this.x, 1); }
  get wxyx(): V4ui { return new V4ui(this.w, this.x, this.y, this.x); }
  get wxyy(): V4ui { return new V4ui(this.w, this.x, this.y, this.y); }
  get wxyz(): V4ui { return new V4ui(this.w, this.x, this.y, this.z); }
  get wxyw(): V4ui { return new V4ui(this.w, this.x, this.y, this.w); }
  get wxyo(): V4ui { return new V4ui(this.w, this.x, this.y, 0); }
  get wxyi(): V4ui { return new V4ui(this.w, this.x, this.y, 1); }
  get wxzx(): V4ui { return new V4ui(this.w, this.x, this.z, this.x); }
  get wxzy(): V4ui { return new V4ui(this.w, this.x, this.z, this.y); }
  get wxzz(): V4ui { return new V4ui(this.w, this.x, this.z, this.z); }
  get wxzw(): V4ui { return new V4ui(this.w, this.x, this.z, this.w); }
  get wxzo(): V4ui { return new V4ui(this.w, this.x, this.z, 0); }
  get wxzi(): V4ui { return new V4ui(this.w, this.x, this.z, 1); }
  get wxwx(): V4ui { return new V4ui(this.w, this.x, this.w, this.x); }
  get wxwy(): V4ui { return new V4ui(this.w, this.x, this.w, this.y); }
  get wxwz(): V4ui { return new V4ui(this.w, this.x, this.w, this.z); }
  get wxww(): V4ui { return new V4ui(this.w, this.x, this.w, this.w); }
  get wxwo(): V4ui { return new V4ui(this.w, this.x, this.w, 0); }
  get wxwi(): V4ui { return new V4ui(this.w, this.x, this.w, 1); }
  get wxox(): V4ui { return new V4ui(this.w, this.x, 0, this.x); }
  get wxoy(): V4ui { return new V4ui(this.w, this.x, 0, this.y); }
  get wxoz(): V4ui { return new V4ui(this.w, this.x, 0, this.z); }
  get wxow(): V4ui { return new V4ui(this.w, this.x, 0, this.w); }
  get wxoo(): V4ui { return new V4ui(this.w, this.x, 0, 0); }
  get wxoi(): V4ui { return new V4ui(this.w, this.x, 0, 1); }
  get wxix(): V4ui { return new V4ui(this.w, this.x, 1, this.x); }
  get wxiy(): V4ui { return new V4ui(this.w, this.x, 1, this.y); }
  get wxiz(): V4ui { return new V4ui(this.w, this.x, 1, this.z); }
  get wxiw(): V4ui { return new V4ui(this.w, this.x, 1, this.w); }
  get wxio(): V4ui { return new V4ui(this.w, this.x, 1, 0); }
  get wxii(): V4ui { return new V4ui(this.w, this.x, 1, 1); }
  get wyxx(): V4ui { return new V4ui(this.w, this.y, this.x, this.x); }
  get wyxy(): V4ui { return new V4ui(this.w, this.y, this.x, this.y); }
  get wyxz(): V4ui { return new V4ui(this.w, this.y, this.x, this.z); }
  get wyxw(): V4ui { return new V4ui(this.w, this.y, this.x, this.w); }
  get wyxo(): V4ui { return new V4ui(this.w, this.y, this.x, 0); }
  get wyxi(): V4ui { return new V4ui(this.w, this.y, this.x, 1); }
  get wyyx(): V4ui { return new V4ui(this.w, this.y, this.y, this.x); }
  get wyyy(): V4ui { return new V4ui(this.w, this.y, this.y, this.y); }
  get wyyz(): V4ui { return new V4ui(this.w, this.y, this.y, this.z); }
  get wyyw(): V4ui { return new V4ui(this.w, this.y, this.y, this.w); }
  get wyyo(): V4ui { return new V4ui(this.w, this.y, this.y, 0); }
  get wyyi(): V4ui { return new V4ui(this.w, this.y, this.y, 1); }
  get wyzx(): V4ui { return new V4ui(this.w, this.y, this.z, this.x); }
  get wyzy(): V4ui { return new V4ui(this.w, this.y, this.z, this.y); }
  get wyzz(): V4ui { return new V4ui(this.w, this.y, this.z, this.z); }
  get wyzw(): V4ui { return new V4ui(this.w, this.y, this.z, this.w); }
  get wyzo(): V4ui { return new V4ui(this.w, this.y, this.z, 0); }
  get wyzi(): V4ui { return new V4ui(this.w, this.y, this.z, 1); }
  get wywx(): V4ui { return new V4ui(this.w, this.y, this.w, this.x); }
  get wywy(): V4ui { return new V4ui(this.w, this.y, this.w, this.y); }
  get wywz(): V4ui { return new V4ui(this.w, this.y, this.w, this.z); }
  get wyww(): V4ui { return new V4ui(this.w, this.y, this.w, this.w); }
  get wywo(): V4ui { return new V4ui(this.w, this.y, this.w, 0); }
  get wywi(): V4ui { return new V4ui(this.w, this.y, this.w, 1); }
  get wyox(): V4ui { return new V4ui(this.w, this.y, 0, this.x); }
  get wyoy(): V4ui { return new V4ui(this.w, this.y, 0, this.y); }
  get wyoz(): V4ui { return new V4ui(this.w, this.y, 0, this.z); }
  get wyow(): V4ui { return new V4ui(this.w, this.y, 0, this.w); }
  get wyoo(): V4ui { return new V4ui(this.w, this.y, 0, 0); }
  get wyoi(): V4ui { return new V4ui(this.w, this.y, 0, 1); }
  get wyix(): V4ui { return new V4ui(this.w, this.y, 1, this.x); }
  get wyiy(): V4ui { return new V4ui(this.w, this.y, 1, this.y); }
  get wyiz(): V4ui { return new V4ui(this.w, this.y, 1, this.z); }
  get wyiw(): V4ui { return new V4ui(this.w, this.y, 1, this.w); }
  get wyio(): V4ui { return new V4ui(this.w, this.y, 1, 0); }
  get wyii(): V4ui { return new V4ui(this.w, this.y, 1, 1); }
  get wzxx(): V4ui { return new V4ui(this.w, this.z, this.x, this.x); }
  get wzxy(): V4ui { return new V4ui(this.w, this.z, this.x, this.y); }
  get wzxz(): V4ui { return new V4ui(this.w, this.z, this.x, this.z); }
  get wzxw(): V4ui { return new V4ui(this.w, this.z, this.x, this.w); }
  get wzxo(): V4ui { return new V4ui(this.w, this.z, this.x, 0); }
  get wzxi(): V4ui { return new V4ui(this.w, this.z, this.x, 1); }
  get wzyx(): V4ui { return new V4ui(this.w, this.z, this.y, this.x); }
  get wzyy(): V4ui { return new V4ui(this.w, this.z, this.y, this.y); }
  get wzyz(): V4ui { return new V4ui(this.w, this.z, this.y, this.z); }
  get wzyw(): V4ui { return new V4ui(this.w, this.z, this.y, this.w); }
  get wzyo(): V4ui { return new V4ui(this.w, this.z, this.y, 0); }
  get wzyi(): V4ui { return new V4ui(this.w, this.z, this.y, 1); }
  get wzzx(): V4ui { return new V4ui(this.w, this.z, this.z, this.x); }
  get wzzy(): V4ui { return new V4ui(this.w, this.z, this.z, this.y); }
  get wzzz(): V4ui { return new V4ui(this.w, this.z, this.z, this.z); }
  get wzzw(): V4ui { return new V4ui(this.w, this.z, this.z, this.w); }
  get wzzo(): V4ui { return new V4ui(this.w, this.z, this.z, 0); }
  get wzzi(): V4ui { return new V4ui(this.w, this.z, this.z, 1); }
  get wzwx(): V4ui { return new V4ui(this.w, this.z, this.w, this.x); }
  get wzwy(): V4ui { return new V4ui(this.w, this.z, this.w, this.y); }
  get wzwz(): V4ui { return new V4ui(this.w, this.z, this.w, this.z); }
  get wzww(): V4ui { return new V4ui(this.w, this.z, this.w, this.w); }
  get wzwo(): V4ui { return new V4ui(this.w, this.z, this.w, 0); }
  get wzwi(): V4ui { return new V4ui(this.w, this.z, this.w, 1); }
  get wzox(): V4ui { return new V4ui(this.w, this.z, 0, this.x); }
  get wzoy(): V4ui { return new V4ui(this.w, this.z, 0, this.y); }
  get wzoz(): V4ui { return new V4ui(this.w, this.z, 0, this.z); }
  get wzow(): V4ui { return new V4ui(this.w, this.z, 0, this.w); }
  get wzoo(): V4ui { return new V4ui(this.w, this.z, 0, 0); }
  get wzoi(): V4ui { return new V4ui(this.w, this.z, 0, 1); }
  get wzix(): V4ui { return new V4ui(this.w, this.z, 1, this.x); }
  get wziy(): V4ui { return new V4ui(this.w, this.z, 1, this.y); }
  get wziz(): V4ui { return new V4ui(this.w, this.z, 1, this.z); }
  get wziw(): V4ui { return new V4ui(this.w, this.z, 1, this.w); }
  get wzio(): V4ui { return new V4ui(this.w, this.z, 1, 0); }
  get wzii(): V4ui { return new V4ui(this.w, this.z, 1, 1); }
  get wwxx(): V4ui { return new V4ui(this.w, this.w, this.x, this.x); }
  get wwxy(): V4ui { return new V4ui(this.w, this.w, this.x, this.y); }
  get wwxz(): V4ui { return new V4ui(this.w, this.w, this.x, this.z); }
  get wwxw(): V4ui { return new V4ui(this.w, this.w, this.x, this.w); }
  get wwxo(): V4ui { return new V4ui(this.w, this.w, this.x, 0); }
  get wwxi(): V4ui { return new V4ui(this.w, this.w, this.x, 1); }
  get wwyx(): V4ui { return new V4ui(this.w, this.w, this.y, this.x); }
  get wwyy(): V4ui { return new V4ui(this.w, this.w, this.y, this.y); }
  get wwyz(): V4ui { return new V4ui(this.w, this.w, this.y, this.z); }
  get wwyw(): V4ui { return new V4ui(this.w, this.w, this.y, this.w); }
  get wwyo(): V4ui { return new V4ui(this.w, this.w, this.y, 0); }
  get wwyi(): V4ui { return new V4ui(this.w, this.w, this.y, 1); }
  get wwzx(): V4ui { return new V4ui(this.w, this.w, this.z, this.x); }
  get wwzy(): V4ui { return new V4ui(this.w, this.w, this.z, this.y); }
  get wwzz(): V4ui { return new V4ui(this.w, this.w, this.z, this.z); }
  get wwzw(): V4ui { return new V4ui(this.w, this.w, this.z, this.w); }
  get wwzo(): V4ui { return new V4ui(this.w, this.w, this.z, 0); }
  get wwzi(): V4ui { return new V4ui(this.w, this.w, this.z, 1); }
  get wwwx(): V4ui { return new V4ui(this.w, this.w, this.w, this.x); }
  get wwwy(): V4ui { return new V4ui(this.w, this.w, this.w, this.y); }
  get wwwz(): V4ui { return new V4ui(this.w, this.w, this.w, this.z); }
  get wwww(): V4ui { return new V4ui(this.w, this.w, this.w, this.w); }
  get wwwo(): V4ui { return new V4ui(this.w, this.w, this.w, 0); }
  get wwwi(): V4ui { return new V4ui(this.w, this.w, this.w, 1); }
  get wwox(): V4ui { return new V4ui(this.w, this.w, 0, this.x); }
  get wwoy(): V4ui { return new V4ui(this.w, this.w, 0, this.y); }
  get wwoz(): V4ui { return new V4ui(this.w, this.w, 0, this.z); }
  get wwow(): V4ui { return new V4ui(this.w, this.w, 0, this.w); }
  get wwoo(): V4ui { return new V4ui(this.w, this.w, 0, 0); }
  get wwoi(): V4ui { return new V4ui(this.w, this.w, 0, 1); }
  get wwix(): V4ui { return new V4ui(this.w, this.w, 1, this.x); }
  get wwiy(): V4ui { return new V4ui(this.w, this.w, 1, this.y); }
  get wwiz(): V4ui { return new V4ui(this.w, this.w, 1, this.z); }
  get wwiw(): V4ui { return new V4ui(this.w, this.w, 1, this.w); }
  get wwio(): V4ui { return new V4ui(this.w, this.w, 1, 0); }
  get wwii(): V4ui { return new V4ui(this.w, this.w, 1, 1); }
  get woxx(): V4ui { return new V4ui(this.w, 0, this.x, this.x); }
  get woxy(): V4ui { return new V4ui(this.w, 0, this.x, this.y); }
  get woxz(): V4ui { return new V4ui(this.w, 0, this.x, this.z); }
  get woxw(): V4ui { return new V4ui(this.w, 0, this.x, this.w); }
  get woxo(): V4ui { return new V4ui(this.w, 0, this.x, 0); }
  get woxi(): V4ui { return new V4ui(this.w, 0, this.x, 1); }
  get woyx(): V4ui { return new V4ui(this.w, 0, this.y, this.x); }
  get woyy(): V4ui { return new V4ui(this.w, 0, this.y, this.y); }
  get woyz(): V4ui { return new V4ui(this.w, 0, this.y, this.z); }
  get woyw(): V4ui { return new V4ui(this.w, 0, this.y, this.w); }
  get woyo(): V4ui { return new V4ui(this.w, 0, this.y, 0); }
  get woyi(): V4ui { return new V4ui(this.w, 0, this.y, 1); }
  get wozx(): V4ui { return new V4ui(this.w, 0, this.z, this.x); }
  get wozy(): V4ui { return new V4ui(this.w, 0, this.z, this.y); }
  get wozz(): V4ui { return new V4ui(this.w, 0, this.z, this.z); }
  get wozw(): V4ui { return new V4ui(this.w, 0, this.z, this.w); }
  get wozo(): V4ui { return new V4ui(this.w, 0, this.z, 0); }
  get wozi(): V4ui { return new V4ui(this.w, 0, this.z, 1); }
  get wowx(): V4ui { return new V4ui(this.w, 0, this.w, this.x); }
  get wowy(): V4ui { return new V4ui(this.w, 0, this.w, this.y); }
  get wowz(): V4ui { return new V4ui(this.w, 0, this.w, this.z); }
  get woww(): V4ui { return new V4ui(this.w, 0, this.w, this.w); }
  get wowo(): V4ui { return new V4ui(this.w, 0, this.w, 0); }
  get wowi(): V4ui { return new V4ui(this.w, 0, this.w, 1); }
  get woox(): V4ui { return new V4ui(this.w, 0, 0, this.x); }
  get wooy(): V4ui { return new V4ui(this.w, 0, 0, this.y); }
  get wooz(): V4ui { return new V4ui(this.w, 0, 0, this.z); }
  get woow(): V4ui { return new V4ui(this.w, 0, 0, this.w); }
  get wooo(): V4ui { return new V4ui(this.w, 0, 0, 0); }
  get wooi(): V4ui { return new V4ui(this.w, 0, 0, 1); }
  get woix(): V4ui { return new V4ui(this.w, 0, 1, this.x); }
  get woiy(): V4ui { return new V4ui(this.w, 0, 1, this.y); }
  get woiz(): V4ui { return new V4ui(this.w, 0, 1, this.z); }
  get woiw(): V4ui { return new V4ui(this.w, 0, 1, this.w); }
  get woio(): V4ui { return new V4ui(this.w, 0, 1, 0); }
  get woii(): V4ui { return new V4ui(this.w, 0, 1, 1); }
  get wixx(): V4ui { return new V4ui(this.w, 1, this.x, this.x); }
  get wixy(): V4ui { return new V4ui(this.w, 1, this.x, this.y); }
  get wixz(): V4ui { return new V4ui(this.w, 1, this.x, this.z); }
  get wixw(): V4ui { return new V4ui(this.w, 1, this.x, this.w); }
  get wixo(): V4ui { return new V4ui(this.w, 1, this.x, 0); }
  get wixi(): V4ui { return new V4ui(this.w, 1, this.x, 1); }
  get wiyx(): V4ui { return new V4ui(this.w, 1, this.y, this.x); }
  get wiyy(): V4ui { return new V4ui(this.w, 1, this.y, this.y); }
  get wiyz(): V4ui { return new V4ui(this.w, 1, this.y, this.z); }
  get wiyw(): V4ui { return new V4ui(this.w, 1, this.y, this.w); }
  get wiyo(): V4ui { return new V4ui(this.w, 1, this.y, 0); }
  get wiyi(): V4ui { return new V4ui(this.w, 1, this.y, 1); }
  get wizx(): V4ui { return new V4ui(this.w, 1, this.z, this.x); }
  get wizy(): V4ui { return new V4ui(this.w, 1, this.z, this.y); }
  get wizz(): V4ui { return new V4ui(this.w, 1, this.z, this.z); }
  get wizw(): V4ui { return new V4ui(this.w, 1, this.z, this.w); }
  get wizo(): V4ui { return new V4ui(this.w, 1, this.z, 0); }
  get wizi(): V4ui { return new V4ui(this.w, 1, this.z, 1); }
  get wiwx(): V4ui { return new V4ui(this.w, 1, this.w, this.x); }
  get wiwy(): V4ui { return new V4ui(this.w, 1, this.w, this.y); }
  get wiwz(): V4ui { return new V4ui(this.w, 1, this.w, this.z); }
  get wiww(): V4ui { return new V4ui(this.w, 1, this.w, this.w); }
  get wiwo(): V4ui { return new V4ui(this.w, 1, this.w, 0); }
  get wiwi(): V4ui { return new V4ui(this.w, 1, this.w, 1); }
  get wiox(): V4ui { return new V4ui(this.w, 1, 0, this.x); }
  get wioy(): V4ui { return new V4ui(this.w, 1, 0, this.y); }
  get wioz(): V4ui { return new V4ui(this.w, 1, 0, this.z); }
  get wiow(): V4ui { return new V4ui(this.w, 1, 0, this.w); }
  get wioo(): V4ui { return new V4ui(this.w, 1, 0, 0); }
  get wioi(): V4ui { return new V4ui(this.w, 1, 0, 1); }
  get wiix(): V4ui { return new V4ui(this.w, 1, 1, this.x); }
  get wiiy(): V4ui { return new V4ui(this.w, 1, 1, this.y); }
  get wiiz(): V4ui { return new V4ui(this.w, 1, 1, this.z); }
  get wiiw(): V4ui { return new V4ui(this.w, 1, 1, this.w); }
  get wiio(): V4ui { return new V4ui(this.w, 1, 1, 0); }
  get wiii(): V4ui { return new V4ui(this.w, 1, 1, 1); }
  get oxxx(): V4ui { return new V4ui(0, this.x, this.x, this.x); }
  get oxxy(): V4ui { return new V4ui(0, this.x, this.x, this.y); }
  get oxxz(): V4ui { return new V4ui(0, this.x, this.x, this.z); }
  get oxxw(): V4ui { return new V4ui(0, this.x, this.x, this.w); }
  get oxxo(): V4ui { return new V4ui(0, this.x, this.x, 0); }
  get oxxi(): V4ui { return new V4ui(0, this.x, this.x, 1); }
  get oxyx(): V4ui { return new V4ui(0, this.x, this.y, this.x); }
  get oxyy(): V4ui { return new V4ui(0, this.x, this.y, this.y); }
  get oxyz(): V4ui { return new V4ui(0, this.x, this.y, this.z); }
  get oxyw(): V4ui { return new V4ui(0, this.x, this.y, this.w); }
  get oxyo(): V4ui { return new V4ui(0, this.x, this.y, 0); }
  get oxyi(): V4ui { return new V4ui(0, this.x, this.y, 1); }
  get oxzx(): V4ui { return new V4ui(0, this.x, this.z, this.x); }
  get oxzy(): V4ui { return new V4ui(0, this.x, this.z, this.y); }
  get oxzz(): V4ui { return new V4ui(0, this.x, this.z, this.z); }
  get oxzw(): V4ui { return new V4ui(0, this.x, this.z, this.w); }
  get oxzo(): V4ui { return new V4ui(0, this.x, this.z, 0); }
  get oxzi(): V4ui { return new V4ui(0, this.x, this.z, 1); }
  get oxwx(): V4ui { return new V4ui(0, this.x, this.w, this.x); }
  get oxwy(): V4ui { return new V4ui(0, this.x, this.w, this.y); }
  get oxwz(): V4ui { return new V4ui(0, this.x, this.w, this.z); }
  get oxww(): V4ui { return new V4ui(0, this.x, this.w, this.w); }
  get oxwo(): V4ui { return new V4ui(0, this.x, this.w, 0); }
  get oxwi(): V4ui { return new V4ui(0, this.x, this.w, 1); }
  get oxox(): V4ui { return new V4ui(0, this.x, 0, this.x); }
  get oxoy(): V4ui { return new V4ui(0, this.x, 0, this.y); }
  get oxoz(): V4ui { return new V4ui(0, this.x, 0, this.z); }
  get oxow(): V4ui { return new V4ui(0, this.x, 0, this.w); }
  get oxoo(): V4ui { return new V4ui(0, this.x, 0, 0); }
  get oxoi(): V4ui { return new V4ui(0, this.x, 0, 1); }
  get oxix(): V4ui { return new V4ui(0, this.x, 1, this.x); }
  get oxiy(): V4ui { return new V4ui(0, this.x, 1, this.y); }
  get oxiz(): V4ui { return new V4ui(0, this.x, 1, this.z); }
  get oxiw(): V4ui { return new V4ui(0, this.x, 1, this.w); }
  get oxio(): V4ui { return new V4ui(0, this.x, 1, 0); }
  get oxii(): V4ui { return new V4ui(0, this.x, 1, 1); }
  get oyxx(): V4ui { return new V4ui(0, this.y, this.x, this.x); }
  get oyxy(): V4ui { return new V4ui(0, this.y, this.x, this.y); }
  get oyxz(): V4ui { return new V4ui(0, this.y, this.x, this.z); }
  get oyxw(): V4ui { return new V4ui(0, this.y, this.x, this.w); }
  get oyxo(): V4ui { return new V4ui(0, this.y, this.x, 0); }
  get oyxi(): V4ui { return new V4ui(0, this.y, this.x, 1); }
  get oyyx(): V4ui { return new V4ui(0, this.y, this.y, this.x); }
  get oyyy(): V4ui { return new V4ui(0, this.y, this.y, this.y); }
  get oyyz(): V4ui { return new V4ui(0, this.y, this.y, this.z); }
  get oyyw(): V4ui { return new V4ui(0, this.y, this.y, this.w); }
  get oyyo(): V4ui { return new V4ui(0, this.y, this.y, 0); }
  get oyyi(): V4ui { return new V4ui(0, this.y, this.y, 1); }
  get oyzx(): V4ui { return new V4ui(0, this.y, this.z, this.x); }
  get oyzy(): V4ui { return new V4ui(0, this.y, this.z, this.y); }
  get oyzz(): V4ui { return new V4ui(0, this.y, this.z, this.z); }
  get oyzw(): V4ui { return new V4ui(0, this.y, this.z, this.w); }
  get oyzo(): V4ui { return new V4ui(0, this.y, this.z, 0); }
  get oyzi(): V4ui { return new V4ui(0, this.y, this.z, 1); }
  get oywx(): V4ui { return new V4ui(0, this.y, this.w, this.x); }
  get oywy(): V4ui { return new V4ui(0, this.y, this.w, this.y); }
  get oywz(): V4ui { return new V4ui(0, this.y, this.w, this.z); }
  get oyww(): V4ui { return new V4ui(0, this.y, this.w, this.w); }
  get oywo(): V4ui { return new V4ui(0, this.y, this.w, 0); }
  get oywi(): V4ui { return new V4ui(0, this.y, this.w, 1); }
  get oyox(): V4ui { return new V4ui(0, this.y, 0, this.x); }
  get oyoy(): V4ui { return new V4ui(0, this.y, 0, this.y); }
  get oyoz(): V4ui { return new V4ui(0, this.y, 0, this.z); }
  get oyow(): V4ui { return new V4ui(0, this.y, 0, this.w); }
  get oyoo(): V4ui { return new V4ui(0, this.y, 0, 0); }
  get oyoi(): V4ui { return new V4ui(0, this.y, 0, 1); }
  get oyix(): V4ui { return new V4ui(0, this.y, 1, this.x); }
  get oyiy(): V4ui { return new V4ui(0, this.y, 1, this.y); }
  get oyiz(): V4ui { return new V4ui(0, this.y, 1, this.z); }
  get oyiw(): V4ui { return new V4ui(0, this.y, 1, this.w); }
  get oyio(): V4ui { return new V4ui(0, this.y, 1, 0); }
  get oyii(): V4ui { return new V4ui(0, this.y, 1, 1); }
  get ozxx(): V4ui { return new V4ui(0, this.z, this.x, this.x); }
  get ozxy(): V4ui { return new V4ui(0, this.z, this.x, this.y); }
  get ozxz(): V4ui { return new V4ui(0, this.z, this.x, this.z); }
  get ozxw(): V4ui { return new V4ui(0, this.z, this.x, this.w); }
  get ozxo(): V4ui { return new V4ui(0, this.z, this.x, 0); }
  get ozxi(): V4ui { return new V4ui(0, this.z, this.x, 1); }
  get ozyx(): V4ui { return new V4ui(0, this.z, this.y, this.x); }
  get ozyy(): V4ui { return new V4ui(0, this.z, this.y, this.y); }
  get ozyz(): V4ui { return new V4ui(0, this.z, this.y, this.z); }
  get ozyw(): V4ui { return new V4ui(0, this.z, this.y, this.w); }
  get ozyo(): V4ui { return new V4ui(0, this.z, this.y, 0); }
  get ozyi(): V4ui { return new V4ui(0, this.z, this.y, 1); }
  get ozzx(): V4ui { return new V4ui(0, this.z, this.z, this.x); }
  get ozzy(): V4ui { return new V4ui(0, this.z, this.z, this.y); }
  get ozzz(): V4ui { return new V4ui(0, this.z, this.z, this.z); }
  get ozzw(): V4ui { return new V4ui(0, this.z, this.z, this.w); }
  get ozzo(): V4ui { return new V4ui(0, this.z, this.z, 0); }
  get ozzi(): V4ui { return new V4ui(0, this.z, this.z, 1); }
  get ozwx(): V4ui { return new V4ui(0, this.z, this.w, this.x); }
  get ozwy(): V4ui { return new V4ui(0, this.z, this.w, this.y); }
  get ozwz(): V4ui { return new V4ui(0, this.z, this.w, this.z); }
  get ozww(): V4ui { return new V4ui(0, this.z, this.w, this.w); }
  get ozwo(): V4ui { return new V4ui(0, this.z, this.w, 0); }
  get ozwi(): V4ui { return new V4ui(0, this.z, this.w, 1); }
  get ozox(): V4ui { return new V4ui(0, this.z, 0, this.x); }
  get ozoy(): V4ui { return new V4ui(0, this.z, 0, this.y); }
  get ozoz(): V4ui { return new V4ui(0, this.z, 0, this.z); }
  get ozow(): V4ui { return new V4ui(0, this.z, 0, this.w); }
  get ozoo(): V4ui { return new V4ui(0, this.z, 0, 0); }
  get ozoi(): V4ui { return new V4ui(0, this.z, 0, 1); }
  get ozix(): V4ui { return new V4ui(0, this.z, 1, this.x); }
  get oziy(): V4ui { return new V4ui(0, this.z, 1, this.y); }
  get oziz(): V4ui { return new V4ui(0, this.z, 1, this.z); }
  get oziw(): V4ui { return new V4ui(0, this.z, 1, this.w); }
  get ozio(): V4ui { return new V4ui(0, this.z, 1, 0); }
  get ozii(): V4ui { return new V4ui(0, this.z, 1, 1); }
  get owxx(): V4ui { return new V4ui(0, this.w, this.x, this.x); }
  get owxy(): V4ui { return new V4ui(0, this.w, this.x, this.y); }
  get owxz(): V4ui { return new V4ui(0, this.w, this.x, this.z); }
  get owxw(): V4ui { return new V4ui(0, this.w, this.x, this.w); }
  get owxo(): V4ui { return new V4ui(0, this.w, this.x, 0); }
  get owxi(): V4ui { return new V4ui(0, this.w, this.x, 1); }
  get owyx(): V4ui { return new V4ui(0, this.w, this.y, this.x); }
  get owyy(): V4ui { return new V4ui(0, this.w, this.y, this.y); }
  get owyz(): V4ui { return new V4ui(0, this.w, this.y, this.z); }
  get owyw(): V4ui { return new V4ui(0, this.w, this.y, this.w); }
  get owyo(): V4ui { return new V4ui(0, this.w, this.y, 0); }
  get owyi(): V4ui { return new V4ui(0, this.w, this.y, 1); }
  get owzx(): V4ui { return new V4ui(0, this.w, this.z, this.x); }
  get owzy(): V4ui { return new V4ui(0, this.w, this.z, this.y); }
  get owzz(): V4ui { return new V4ui(0, this.w, this.z, this.z); }
  get owzw(): V4ui { return new V4ui(0, this.w, this.z, this.w); }
  get owzo(): V4ui { return new V4ui(0, this.w, this.z, 0); }
  get owzi(): V4ui { return new V4ui(0, this.w, this.z, 1); }
  get owwx(): V4ui { return new V4ui(0, this.w, this.w, this.x); }
  get owwy(): V4ui { return new V4ui(0, this.w, this.w, this.y); }
  get owwz(): V4ui { return new V4ui(0, this.w, this.w, this.z); }
  get owww(): V4ui { return new V4ui(0, this.w, this.w, this.w); }
  get owwo(): V4ui { return new V4ui(0, this.w, this.w, 0); }
  get owwi(): V4ui { return new V4ui(0, this.w, this.w, 1); }
  get owox(): V4ui { return new V4ui(0, this.w, 0, this.x); }
  get owoy(): V4ui { return new V4ui(0, this.w, 0, this.y); }
  get owoz(): V4ui { return new V4ui(0, this.w, 0, this.z); }
  get owow(): V4ui { return new V4ui(0, this.w, 0, this.w); }
  get owoo(): V4ui { return new V4ui(0, this.w, 0, 0); }
  get owoi(): V4ui { return new V4ui(0, this.w, 0, 1); }
  get owix(): V4ui { return new V4ui(0, this.w, 1, this.x); }
  get owiy(): V4ui { return new V4ui(0, this.w, 1, this.y); }
  get owiz(): V4ui { return new V4ui(0, this.w, 1, this.z); }
  get owiw(): V4ui { return new V4ui(0, this.w, 1, this.w); }
  get owio(): V4ui { return new V4ui(0, this.w, 1, 0); }
  get owii(): V4ui { return new V4ui(0, this.w, 1, 1); }
  get ooxx(): V4ui { return new V4ui(0, 0, this.x, this.x); }
  get ooxy(): V4ui { return new V4ui(0, 0, this.x, this.y); }
  get ooxz(): V4ui { return new V4ui(0, 0, this.x, this.z); }
  get ooxw(): V4ui { return new V4ui(0, 0, this.x, this.w); }
  get ooxo(): V4ui { return new V4ui(0, 0, this.x, 0); }
  get ooxi(): V4ui { return new V4ui(0, 0, this.x, 1); }
  get ooyx(): V4ui { return new V4ui(0, 0, this.y, this.x); }
  get ooyy(): V4ui { return new V4ui(0, 0, this.y, this.y); }
  get ooyz(): V4ui { return new V4ui(0, 0, this.y, this.z); }
  get ooyw(): V4ui { return new V4ui(0, 0, this.y, this.w); }
  get ooyo(): V4ui { return new V4ui(0, 0, this.y, 0); }
  get ooyi(): V4ui { return new V4ui(0, 0, this.y, 1); }
  get oozx(): V4ui { return new V4ui(0, 0, this.z, this.x); }
  get oozy(): V4ui { return new V4ui(0, 0, this.z, this.y); }
  get oozz(): V4ui { return new V4ui(0, 0, this.z, this.z); }
  get oozw(): V4ui { return new V4ui(0, 0, this.z, this.w); }
  get oozo(): V4ui { return new V4ui(0, 0, this.z, 0); }
  get oozi(): V4ui { return new V4ui(0, 0, this.z, 1); }
  get oowx(): V4ui { return new V4ui(0, 0, this.w, this.x); }
  get oowy(): V4ui { return new V4ui(0, 0, this.w, this.y); }
  get oowz(): V4ui { return new V4ui(0, 0, this.w, this.z); }
  get ooww(): V4ui { return new V4ui(0, 0, this.w, this.w); }
  get oowo(): V4ui { return new V4ui(0, 0, this.w, 0); }
  get oowi(): V4ui { return new V4ui(0, 0, this.w, 1); }
  get ooox(): V4ui { return new V4ui(0, 0, 0, this.x); }
  get oooy(): V4ui { return new V4ui(0, 0, 0, this.y); }
  get oooz(): V4ui { return new V4ui(0, 0, 0, this.z); }
  get ooow(): V4ui { return new V4ui(0, 0, 0, this.w); }
  get ooix(): V4ui { return new V4ui(0, 0, 1, this.x); }
  get ooiy(): V4ui { return new V4ui(0, 0, 1, this.y); }
  get ooiz(): V4ui { return new V4ui(0, 0, 1, this.z); }
  get ooiw(): V4ui { return new V4ui(0, 0, 1, this.w); }
  get oixx(): V4ui { return new V4ui(0, 1, this.x, this.x); }
  get oixy(): V4ui { return new V4ui(0, 1, this.x, this.y); }
  get oixz(): V4ui { return new V4ui(0, 1, this.x, this.z); }
  get oixw(): V4ui { return new V4ui(0, 1, this.x, this.w); }
  get oixo(): V4ui { return new V4ui(0, 1, this.x, 0); }
  get oixi(): V4ui { return new V4ui(0, 1, this.x, 1); }
  get oiyx(): V4ui { return new V4ui(0, 1, this.y, this.x); }
  get oiyy(): V4ui { return new V4ui(0, 1, this.y, this.y); }
  get oiyz(): V4ui { return new V4ui(0, 1, this.y, this.z); }
  get oiyw(): V4ui { return new V4ui(0, 1, this.y, this.w); }
  get oiyo(): V4ui { return new V4ui(0, 1, this.y, 0); }
  get oiyi(): V4ui { return new V4ui(0, 1, this.y, 1); }
  get oizx(): V4ui { return new V4ui(0, 1, this.z, this.x); }
  get oizy(): V4ui { return new V4ui(0, 1, this.z, this.y); }
  get oizz(): V4ui { return new V4ui(0, 1, this.z, this.z); }
  get oizw(): V4ui { return new V4ui(0, 1, this.z, this.w); }
  get oizo(): V4ui { return new V4ui(0, 1, this.z, 0); }
  get oizi(): V4ui { return new V4ui(0, 1, this.z, 1); }
  get oiwx(): V4ui { return new V4ui(0, 1, this.w, this.x); }
  get oiwy(): V4ui { return new V4ui(0, 1, this.w, this.y); }
  get oiwz(): V4ui { return new V4ui(0, 1, this.w, this.z); }
  get oiww(): V4ui { return new V4ui(0, 1, this.w, this.w); }
  get oiwo(): V4ui { return new V4ui(0, 1, this.w, 0); }
  get oiwi(): V4ui { return new V4ui(0, 1, this.w, 1); }
  get oiox(): V4ui { return new V4ui(0, 1, 0, this.x); }
  get oioy(): V4ui { return new V4ui(0, 1, 0, this.y); }
  get oioz(): V4ui { return new V4ui(0, 1, 0, this.z); }
  get oiow(): V4ui { return new V4ui(0, 1, 0, this.w); }
  get oiix(): V4ui { return new V4ui(0, 1, 1, this.x); }
  get oiiy(): V4ui { return new V4ui(0, 1, 1, this.y); }
  get oiiz(): V4ui { return new V4ui(0, 1, 1, this.z); }
  get oiiw(): V4ui { return new V4ui(0, 1, 1, this.w); }
  get ixxx(): V4ui { return new V4ui(1, this.x, this.x, this.x); }
  get ixxy(): V4ui { return new V4ui(1, this.x, this.x, this.y); }
  get ixxz(): V4ui { return new V4ui(1, this.x, this.x, this.z); }
  get ixxw(): V4ui { return new V4ui(1, this.x, this.x, this.w); }
  get ixxo(): V4ui { return new V4ui(1, this.x, this.x, 0); }
  get ixxi(): V4ui { return new V4ui(1, this.x, this.x, 1); }
  get ixyx(): V4ui { return new V4ui(1, this.x, this.y, this.x); }
  get ixyy(): V4ui { return new V4ui(1, this.x, this.y, this.y); }
  get ixyz(): V4ui { return new V4ui(1, this.x, this.y, this.z); }
  get ixyw(): V4ui { return new V4ui(1, this.x, this.y, this.w); }
  get ixyo(): V4ui { return new V4ui(1, this.x, this.y, 0); }
  get ixyi(): V4ui { return new V4ui(1, this.x, this.y, 1); }
  get ixzx(): V4ui { return new V4ui(1, this.x, this.z, this.x); }
  get ixzy(): V4ui { return new V4ui(1, this.x, this.z, this.y); }
  get ixzz(): V4ui { return new V4ui(1, this.x, this.z, this.z); }
  get ixzw(): V4ui { return new V4ui(1, this.x, this.z, this.w); }
  get ixzo(): V4ui { return new V4ui(1, this.x, this.z, 0); }
  get ixzi(): V4ui { return new V4ui(1, this.x, this.z, 1); }
  get ixwx(): V4ui { return new V4ui(1, this.x, this.w, this.x); }
  get ixwy(): V4ui { return new V4ui(1, this.x, this.w, this.y); }
  get ixwz(): V4ui { return new V4ui(1, this.x, this.w, this.z); }
  get ixww(): V4ui { return new V4ui(1, this.x, this.w, this.w); }
  get ixwo(): V4ui { return new V4ui(1, this.x, this.w, 0); }
  get ixwi(): V4ui { return new V4ui(1, this.x, this.w, 1); }
  get ixox(): V4ui { return new V4ui(1, this.x, 0, this.x); }
  get ixoy(): V4ui { return new V4ui(1, this.x, 0, this.y); }
  get ixoz(): V4ui { return new V4ui(1, this.x, 0, this.z); }
  get ixow(): V4ui { return new V4ui(1, this.x, 0, this.w); }
  get ixoo(): V4ui { return new V4ui(1, this.x, 0, 0); }
  get ixoi(): V4ui { return new V4ui(1, this.x, 0, 1); }
  get ixix(): V4ui { return new V4ui(1, this.x, 1, this.x); }
  get ixiy(): V4ui { return new V4ui(1, this.x, 1, this.y); }
  get ixiz(): V4ui { return new V4ui(1, this.x, 1, this.z); }
  get ixiw(): V4ui { return new V4ui(1, this.x, 1, this.w); }
  get ixio(): V4ui { return new V4ui(1, this.x, 1, 0); }
  get ixii(): V4ui { return new V4ui(1, this.x, 1, 1); }
  get iyxx(): V4ui { return new V4ui(1, this.y, this.x, this.x); }
  get iyxy(): V4ui { return new V4ui(1, this.y, this.x, this.y); }
  get iyxz(): V4ui { return new V4ui(1, this.y, this.x, this.z); }
  get iyxw(): V4ui { return new V4ui(1, this.y, this.x, this.w); }
  get iyxo(): V4ui { return new V4ui(1, this.y, this.x, 0); }
  get iyxi(): V4ui { return new V4ui(1, this.y, this.x, 1); }
  get iyyx(): V4ui { return new V4ui(1, this.y, this.y, this.x); }
  get iyyy(): V4ui { return new V4ui(1, this.y, this.y, this.y); }
  get iyyz(): V4ui { return new V4ui(1, this.y, this.y, this.z); }
  get iyyw(): V4ui { return new V4ui(1, this.y, this.y, this.w); }
  get iyyo(): V4ui { return new V4ui(1, this.y, this.y, 0); }
  get iyyi(): V4ui { return new V4ui(1, this.y, this.y, 1); }
  get iyzx(): V4ui { return new V4ui(1, this.y, this.z, this.x); }
  get iyzy(): V4ui { return new V4ui(1, this.y, this.z, this.y); }
  get iyzz(): V4ui { return new V4ui(1, this.y, this.z, this.z); }
  get iyzw(): V4ui { return new V4ui(1, this.y, this.z, this.w); }
  get iyzo(): V4ui { return new V4ui(1, this.y, this.z, 0); }
  get iyzi(): V4ui { return new V4ui(1, this.y, this.z, 1); }
  get iywx(): V4ui { return new V4ui(1, this.y, this.w, this.x); }
  get iywy(): V4ui { return new V4ui(1, this.y, this.w, this.y); }
  get iywz(): V4ui { return new V4ui(1, this.y, this.w, this.z); }
  get iyww(): V4ui { return new V4ui(1, this.y, this.w, this.w); }
  get iywo(): V4ui { return new V4ui(1, this.y, this.w, 0); }
  get iywi(): V4ui { return new V4ui(1, this.y, this.w, 1); }
  get iyox(): V4ui { return new V4ui(1, this.y, 0, this.x); }
  get iyoy(): V4ui { return new V4ui(1, this.y, 0, this.y); }
  get iyoz(): V4ui { return new V4ui(1, this.y, 0, this.z); }
  get iyow(): V4ui { return new V4ui(1, this.y, 0, this.w); }
  get iyoo(): V4ui { return new V4ui(1, this.y, 0, 0); }
  get iyoi(): V4ui { return new V4ui(1, this.y, 0, 1); }
  get iyix(): V4ui { return new V4ui(1, this.y, 1, this.x); }
  get iyiy(): V4ui { return new V4ui(1, this.y, 1, this.y); }
  get iyiz(): V4ui { return new V4ui(1, this.y, 1, this.z); }
  get iyiw(): V4ui { return new V4ui(1, this.y, 1, this.w); }
  get iyio(): V4ui { return new V4ui(1, this.y, 1, 0); }
  get iyii(): V4ui { return new V4ui(1, this.y, 1, 1); }
  get izxx(): V4ui { return new V4ui(1, this.z, this.x, this.x); }
  get izxy(): V4ui { return new V4ui(1, this.z, this.x, this.y); }
  get izxz(): V4ui { return new V4ui(1, this.z, this.x, this.z); }
  get izxw(): V4ui { return new V4ui(1, this.z, this.x, this.w); }
  get izxo(): V4ui { return new V4ui(1, this.z, this.x, 0); }
  get izxi(): V4ui { return new V4ui(1, this.z, this.x, 1); }
  get izyx(): V4ui { return new V4ui(1, this.z, this.y, this.x); }
  get izyy(): V4ui { return new V4ui(1, this.z, this.y, this.y); }
  get izyz(): V4ui { return new V4ui(1, this.z, this.y, this.z); }
  get izyw(): V4ui { return new V4ui(1, this.z, this.y, this.w); }
  get izyo(): V4ui { return new V4ui(1, this.z, this.y, 0); }
  get izyi(): V4ui { return new V4ui(1, this.z, this.y, 1); }
  get izzx(): V4ui { return new V4ui(1, this.z, this.z, this.x); }
  get izzy(): V4ui { return new V4ui(1, this.z, this.z, this.y); }
  get izzz(): V4ui { return new V4ui(1, this.z, this.z, this.z); }
  get izzw(): V4ui { return new V4ui(1, this.z, this.z, this.w); }
  get izzo(): V4ui { return new V4ui(1, this.z, this.z, 0); }
  get izzi(): V4ui { return new V4ui(1, this.z, this.z, 1); }
  get izwx(): V4ui { return new V4ui(1, this.z, this.w, this.x); }
  get izwy(): V4ui { return new V4ui(1, this.z, this.w, this.y); }
  get izwz(): V4ui { return new V4ui(1, this.z, this.w, this.z); }
  get izww(): V4ui { return new V4ui(1, this.z, this.w, this.w); }
  get izwo(): V4ui { return new V4ui(1, this.z, this.w, 0); }
  get izwi(): V4ui { return new V4ui(1, this.z, this.w, 1); }
  get izox(): V4ui { return new V4ui(1, this.z, 0, this.x); }
  get izoy(): V4ui { return new V4ui(1, this.z, 0, this.y); }
  get izoz(): V4ui { return new V4ui(1, this.z, 0, this.z); }
  get izow(): V4ui { return new V4ui(1, this.z, 0, this.w); }
  get izoo(): V4ui { return new V4ui(1, this.z, 0, 0); }
  get izoi(): V4ui { return new V4ui(1, this.z, 0, 1); }
  get izix(): V4ui { return new V4ui(1, this.z, 1, this.x); }
  get iziy(): V4ui { return new V4ui(1, this.z, 1, this.y); }
  get iziz(): V4ui { return new V4ui(1, this.z, 1, this.z); }
  get iziw(): V4ui { return new V4ui(1, this.z, 1, this.w); }
  get izio(): V4ui { return new V4ui(1, this.z, 1, 0); }
  get izii(): V4ui { return new V4ui(1, this.z, 1, 1); }
  get iwxx(): V4ui { return new V4ui(1, this.w, this.x, this.x); }
  get iwxy(): V4ui { return new V4ui(1, this.w, this.x, this.y); }
  get iwxz(): V4ui { return new V4ui(1, this.w, this.x, this.z); }
  get iwxw(): V4ui { return new V4ui(1, this.w, this.x, this.w); }
  get iwxo(): V4ui { return new V4ui(1, this.w, this.x, 0); }
  get iwxi(): V4ui { return new V4ui(1, this.w, this.x, 1); }
  get iwyx(): V4ui { return new V4ui(1, this.w, this.y, this.x); }
  get iwyy(): V4ui { return new V4ui(1, this.w, this.y, this.y); }
  get iwyz(): V4ui { return new V4ui(1, this.w, this.y, this.z); }
  get iwyw(): V4ui { return new V4ui(1, this.w, this.y, this.w); }
  get iwyo(): V4ui { return new V4ui(1, this.w, this.y, 0); }
  get iwyi(): V4ui { return new V4ui(1, this.w, this.y, 1); }
  get iwzx(): V4ui { return new V4ui(1, this.w, this.z, this.x); }
  get iwzy(): V4ui { return new V4ui(1, this.w, this.z, this.y); }
  get iwzz(): V4ui { return new V4ui(1, this.w, this.z, this.z); }
  get iwzw(): V4ui { return new V4ui(1, this.w, this.z, this.w); }
  get iwzo(): V4ui { return new V4ui(1, this.w, this.z, 0); }
  get iwzi(): V4ui { return new V4ui(1, this.w, this.z, 1); }
  get iwwx(): V4ui { return new V4ui(1, this.w, this.w, this.x); }
  get iwwy(): V4ui { return new V4ui(1, this.w, this.w, this.y); }
  get iwwz(): V4ui { return new V4ui(1, this.w, this.w, this.z); }
  get iwww(): V4ui { return new V4ui(1, this.w, this.w, this.w); }
  get iwwo(): V4ui { return new V4ui(1, this.w, this.w, 0); }
  get iwwi(): V4ui { return new V4ui(1, this.w, this.w, 1); }
  get iwox(): V4ui { return new V4ui(1, this.w, 0, this.x); }
  get iwoy(): V4ui { return new V4ui(1, this.w, 0, this.y); }
  get iwoz(): V4ui { return new V4ui(1, this.w, 0, this.z); }
  get iwow(): V4ui { return new V4ui(1, this.w, 0, this.w); }
  get iwoo(): V4ui { return new V4ui(1, this.w, 0, 0); }
  get iwoi(): V4ui { return new V4ui(1, this.w, 0, 1); }
  get iwix(): V4ui { return new V4ui(1, this.w, 1, this.x); }
  get iwiy(): V4ui { return new V4ui(1, this.w, 1, this.y); }
  get iwiz(): V4ui { return new V4ui(1, this.w, 1, this.z); }
  get iwiw(): V4ui { return new V4ui(1, this.w, 1, this.w); }
  get iwio(): V4ui { return new V4ui(1, this.w, 1, 0); }
  get iwii(): V4ui { return new V4ui(1, this.w, 1, 1); }
  get ioxx(): V4ui { return new V4ui(1, 0, this.x, this.x); }
  get ioxy(): V4ui { return new V4ui(1, 0, this.x, this.y); }
  get ioxz(): V4ui { return new V4ui(1, 0, this.x, this.z); }
  get ioxw(): V4ui { return new V4ui(1, 0, this.x, this.w); }
  get ioxo(): V4ui { return new V4ui(1, 0, this.x, 0); }
  get ioxi(): V4ui { return new V4ui(1, 0, this.x, 1); }
  get ioyx(): V4ui { return new V4ui(1, 0, this.y, this.x); }
  get ioyy(): V4ui { return new V4ui(1, 0, this.y, this.y); }
  get ioyz(): V4ui { return new V4ui(1, 0, this.y, this.z); }
  get ioyw(): V4ui { return new V4ui(1, 0, this.y, this.w); }
  get ioyo(): V4ui { return new V4ui(1, 0, this.y, 0); }
  get ioyi(): V4ui { return new V4ui(1, 0, this.y, 1); }
  get iozx(): V4ui { return new V4ui(1, 0, this.z, this.x); }
  get iozy(): V4ui { return new V4ui(1, 0, this.z, this.y); }
  get iozz(): V4ui { return new V4ui(1, 0, this.z, this.z); }
  get iozw(): V4ui { return new V4ui(1, 0, this.z, this.w); }
  get iozo(): V4ui { return new V4ui(1, 0, this.z, 0); }
  get iozi(): V4ui { return new V4ui(1, 0, this.z, 1); }
  get iowx(): V4ui { return new V4ui(1, 0, this.w, this.x); }
  get iowy(): V4ui { return new V4ui(1, 0, this.w, this.y); }
  get iowz(): V4ui { return new V4ui(1, 0, this.w, this.z); }
  get ioww(): V4ui { return new V4ui(1, 0, this.w, this.w); }
  get iowo(): V4ui { return new V4ui(1, 0, this.w, 0); }
  get iowi(): V4ui { return new V4ui(1, 0, this.w, 1); }
  get ioox(): V4ui { return new V4ui(1, 0, 0, this.x); }
  get iooy(): V4ui { return new V4ui(1, 0, 0, this.y); }
  get iooz(): V4ui { return new V4ui(1, 0, 0, this.z); }
  get ioow(): V4ui { return new V4ui(1, 0, 0, this.w); }
  get ioix(): V4ui { return new V4ui(1, 0, 1, this.x); }
  get ioiy(): V4ui { return new V4ui(1, 0, 1, this.y); }
  get ioiz(): V4ui { return new V4ui(1, 0, 1, this.z); }
  get ioiw(): V4ui { return new V4ui(1, 0, 1, this.w); }
  get iixx(): V4ui { return new V4ui(1, 1, this.x, this.x); }
  get iixy(): V4ui { return new V4ui(1, 1, this.x, this.y); }
  get iixz(): V4ui { return new V4ui(1, 1, this.x, this.z); }
  get iixw(): V4ui { return new V4ui(1, 1, this.x, this.w); }
  get iixo(): V4ui { return new V4ui(1, 1, this.x, 0); }
  get iixi(): V4ui { return new V4ui(1, 1, this.x, 1); }
  get iiyx(): V4ui { return new V4ui(1, 1, this.y, this.x); }
  get iiyy(): V4ui { return new V4ui(1, 1, this.y, this.y); }
  get iiyz(): V4ui { return new V4ui(1, 1, this.y, this.z); }
  get iiyw(): V4ui { return new V4ui(1, 1, this.y, this.w); }
  get iiyo(): V4ui { return new V4ui(1, 1, this.y, 0); }
  get iiyi(): V4ui { return new V4ui(1, 1, this.y, 1); }
  get iizx(): V4ui { return new V4ui(1, 1, this.z, this.x); }
  get iizy(): V4ui { return new V4ui(1, 1, this.z, this.y); }
  get iizz(): V4ui { return new V4ui(1, 1, this.z, this.z); }
  get iizw(): V4ui { return new V4ui(1, 1, this.z, this.w); }
  get iizo(): V4ui { return new V4ui(1, 1, this.z, 0); }
  get iizi(): V4ui { return new V4ui(1, 1, this.z, 1); }
  get iiwx(): V4ui { return new V4ui(1, 1, this.w, this.x); }
  get iiwy(): V4ui { return new V4ui(1, 1, this.w, this.y); }
  get iiwz(): V4ui { return new V4ui(1, 1, this.w, this.z); }
  get iiww(): V4ui { return new V4ui(1, 1, this.w, this.w); }
  get iiwo(): V4ui { return new V4ui(1, 1, this.w, 0); }
  get iiwi(): V4ui { return new V4ui(1, 1, this.w, 1); }
  get iiox(): V4ui { return new V4ui(1, 1, 0, this.x); }
  get iioy(): V4ui { return new V4ui(1, 1, 0, this.y); }
  get iioz(): V4ui { return new V4ui(1, 1, 0, this.z); }
  get iiow(): V4ui { return new V4ui(1, 1, 0, this.w); }
  get iiix(): V4ui { return new V4ui(1, 1, 1, this.x); }
  get iiiy(): V4ui { return new V4ui(1, 1, 1, this.y); }
  get iiiz(): V4ui { return new V4ui(1, 1, 1, this.z); }
  get iiiw(): V4ui { return new V4ui(1, 1, 1, this.w); }
  static get oooo(): V4ui { return new V4ui(0, 0, 0, 0); }
  static get oooi(): V4ui { return new V4ui(0, 0, 0, 1); }
  static get ooio(): V4ui { return new V4ui(0, 0, 1, 0); }
  static get ooii(): V4ui { return new V4ui(0, 0, 1, 1); }
  static get oioo(): V4ui { return new V4ui(0, 1, 0, 0); }
  static get oioi(): V4ui { return new V4ui(0, 1, 0, 1); }
  static get oiio(): V4ui { return new V4ui(0, 1, 1, 0); }
  static get oiii(): V4ui { return new V4ui(0, 1, 1, 1); }
  static get iooo(): V4ui { return new V4ui(1, 0, 0, 0); }
  static get iooi(): V4ui { return new V4ui(1, 0, 0, 1); }
  static get ioio(): V4ui { return new V4ui(1, 0, 1, 0); }
  static get ioii(): V4ui { return new V4ui(1, 0, 1, 1); }
  static get iioo(): V4ui { return new V4ui(1, 1, 0, 0); }
  static get iioi(): V4ui { return new V4ui(1, 1, 0, 1); }
  static get iiio(): V4ui { return new V4ui(1, 1, 1, 0); }
  static get iiii(): V4ui { return new V4ui(1, 1, 1, 1); }
  get p_X(): number { return this.x; }
  get p_Y(): number { return this.y; }
  get p_Z(): number { return this.z; }
  get p_W(): number { return this.w; }
  get majorDim(): number { return ((a) => a.indexOf(Math.max(...a)))([this.x, this.y, this.z, this.w]); }
  get minorDim(): number { return ((a) => a.indexOf(Math.min(...a)))([this.x, this.y, this.z, this.w]); }
  get minElement(): number { return Math.min(this.x, this.y, this.z, this.w); }
  get maxElement(): number { return Math.max(this.x, this.y, this.z, this.w); }
  static get maxValue(): V4ui { return new V4ui(4294967295, 4294967295, 4294967295, 4294967295); }
  static get minValue(): V4ui { return new V4ui(0, 0, 0, 0); }
  static get xAxis(): V4ui { return new V4ui(1, 0, 0, 0); }
  static get yAxis(): V4ui { return new V4ui(0, 1, 0, 0); }
  static get zAxis(): V4ui { return new V4ui(0, 0, 1, 0); }
  static get wAxis(): V4ui { return new V4ui(0, 0, 0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z), Math.abs(this.w)); }
  get normalized(): V4d { return ((l) => { if (l === 0) return new V4d(0, 0, 0, 0); const s = 1 / l; return new V4d(this.x * s, this.y * s, this.z * s, this.w * s); })(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w)); }
  get dim(): number { return 4; }
  static get dimension(): number { return 4; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3l(): V3l { return new V3l(this.x, this.y, this.z); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), Math.trunc(this.w)); }
  toV4l(): V4l { return new V4l(this.x, this.y, this.z, this.w); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), Math.fround(this.w)); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, this.w); }
  static fromV4i(v: V4i): V4ui { return new V4ui(v); }
  static fromV4l(v: V4l): V4ui { return new V4ui(v); }
  static fromV4f(v: V4f): V4ui { return new V4ui(v); }
  static fromV4d(v: V4d): V4ui { return new V4ui(v); }
  static linearInterp(...a: unknown[]): V4ui { return new V4ui(((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 0))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 1))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 2))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 3)))); }
  static min(...a: unknown[]): V4ui { return new V4ui((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static max(...a: unknown[]): V4ui { return new V4ui((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 3)))); }
  static saturate(v: V4ui): V4ui { return new V4ui(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z)), Math.min(1, Math.max(0, v.w))); }
  set(x: number, y: number, z: number, w: number): void { return (this.x = x, this.y = y, this.z = z, this.w = w, undefined); }
  getValueAt(index: number): number { return this._data[index]!; }
  clampExcl(...a: unknown[]): V4ui { return new V4ui((F.clampExcl as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampExcl as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampExcl as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.clampExcl as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  clampWrap(...a: unknown[]): V4ui { return new V4ui((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.clampWrap as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  saturate(): V4ui { return new V4ui(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z)), Math.min(1, Math.max(0, this.w))); }
  sqrt(): V4d { return new V4d(Math.sqrt(this.x), Math.sqrt(this.y), Math.sqrt(this.z), Math.sqrt(this.w)); }
  cbrt(): V4d { return new V4d(Math.cbrt(this.x), Math.cbrt(this.y), Math.cbrt(this.z), Math.cbrt(this.w)); }
  square(): V4ui { return new V4ui((this.x * this.x), (this.y * this.y), (this.z * this.z), (this.w * this.w)); }
  pown(...a: unknown[]): V4ui { return new V4ui((F.pownUInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pownUInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pownUInt as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.pownUInt as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  pow(e: number | V4f | V4d): V4f | V4d { return e instanceof V4f ? new V4f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1))), Math.fround(Math.pow(this.z, comp(e, 2))), Math.fround(Math.pow(this.w, comp(e, 3)))) : new V4d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1)), Math.pow(this.z, comp(e, 2)), Math.pow(this.w, comp(e, 3))); }
  power(e: number | V4f | V4d): V4f | V4d { return e instanceof V4f ? new V4f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1))), Math.fround(Math.pow(this.z, comp(e, 2))), Math.fround(Math.pow(this.w, comp(e, 3)))) : new V4d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1)), Math.pow(this.z, comp(e, 2)), Math.pow(this.w, comp(e, 3))); }
  exp(): V4d { return new V4d(Math.exp(this.x), Math.exp(this.y), Math.exp(this.z), Math.exp(this.w)); }
  log(base?: number): V4d { return new V4d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base)), (base === undefined ? Math.log(this.z) : Math.log(this.z) / Math.log(base)), (base === undefined ? Math.log(this.w) : Math.log(this.w) / Math.log(base))); }
  log2(): V4d { return new V4d(Math.log2(this.x), Math.log2(this.y), Math.log2(this.z), Math.log2(this.w)); }
  log2Int(...a: unknown[]): V4i { return new V4i((F.log2IntOfInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2IntOfInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2IntOfInt as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.log2IntOfInt as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  log10(): V4d { return new V4d(Math.log10(this.x), Math.log10(this.y), Math.log10(this.z), Math.log10(this.w)); }
  step(...a: unknown[]): V4ui { return new V4ui((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.step as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  invLerp(...a: unknown[]): V4d { return new V4d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.invLerp as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.invLerp as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  greatestCommonDivisor(...a: unknown[]): V4ui { return new V4ui((F.greatestCommonDivisor as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  leastCommonMultiple(...a: unknown[]): V4ui { return new V4ui((F.leastCommonMultiple as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.leastCommonMultiple as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.leastCommonMultiple as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))), (F.leastCommonMultiple as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))) && (F.approximateEquals as (...p: any[]) => any)(this.w, ...a.map((v) => comp(v, 3))); }
  isTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon && Math.abs(this.w) < epsilon; }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p) + Math.pow(Math.abs(this.w), p), 1 / p); }
  distance1(o: V4ui): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z) + Math.abs(this.w - o.w); }
  distanceMax(o: V4ui): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  distanceMin(o: V4ui): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z), Math.abs(this.w - o.w)); }
  distanceToLine(p0: V4ui, p1: V4ui): number { return lineDistance(this._data, p0._data, p1._data, false); }
  distanceToInfiniteLine(p0: V4ui, p1: V4ui): number { return lineDistance(this._data, p0._data, p1._data, true); }
  allSmaller(o: V4ui | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)) && (this.z < (typeof o === "number" ? o : o.z)) && (this.w < (typeof o === "number" ? o : o.w)); }
  anySmaller(o: V4ui | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)) || (this.z < (typeof o === "number" ? o : o.z)) || (this.w < (typeof o === "number" ? o : o.w)); }
  allGreater(o: V4ui | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)) && (this.z > (typeof o === "number" ? o : o.z)) && (this.w > (typeof o === "number" ? o : o.w)); }
  anyGreater(o: V4ui | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)) || (this.z > (typeof o === "number" ? o : o.z)) || (this.w > (typeof o === "number" ? o : o.w)); }
  allSmallerOrEqual(o: V4ui | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)) && (this.z <= (typeof o === "number" ? o : o.z)) && (this.w <= (typeof o === "number" ? o : o.w)); }
  anySmallerOrEqual(o: V4ui | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)) || (this.z <= (typeof o === "number" ? o : o.z)) || (this.w <= (typeof o === "number" ? o : o.w)); }
  allGreaterOrEqual(o: V4ui | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)) && (this.z >= (typeof o === "number" ? o : o.z)) && (this.w >= (typeof o === "number" ? o : o.w)); }
  anyGreaterOrEqual(o: V4ui | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)) || (this.z >= (typeof o === "number" ? o : o.z)) || (this.w >= (typeof o === "number" ? o : o.w)); }
  allEqual(o: V4ui | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)) && (this.z === (typeof o === "number" ? o : o.z)) && (this.w === (typeof o === "number" ? o : o.w)); }
  anyEqual(o: V4ui | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)) || (this.z === (typeof o === "number" ? o : o.z)) || (this.w === (typeof o === "number" ? o : o.w)); }
  allDifferent(o: V4ui | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)) && (this.z !== (typeof o === "number" ? o : o.z)) && (this.w !== (typeof o === "number" ? o : o.w)); }
  anyDifferent(o: V4ui | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)) || (this.z !== (typeof o === "number" ? o : o.z)) || (this.w !== (typeof o === "number" ? o : o.w)); }
  lexicalCompare(o: V4ui): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : this.z < o.z ? -1 : this.z > o.z ? 1 : this.w < o.w ? -1 : this.w > o.w ? 1 : 0; }
  anyTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon || Math.abs(this.z) < epsilon || Math.abs(this.w) < epsilon; }
  allTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon && Math.abs(this.w) < epsilon; }
  static { const p = V4ui.prototype as any;
    p.clamp = function (this: V4ui, a: unknown, b: unknown) { return new V4ui((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z), (this.w < comp(a, 3) ? comp(a, 3) : this.w > comp(b, 3) ? comp(b, 3) : this.w)); };
    p.min = function (this: V4ui, ...a: unknown[]) { const all = a.flat(); return new V4ui(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2))), Math.min(this.w, ...all.map((v) => comp(v, 3)))); };
    p.max = function (this: V4ui, ...a: unknown[]) { const all = a.flat(); return new V4ui(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2))), Math.max(this.w, ...all.map((v) => comp(v, 3)))); };
    { const own = p.equals; p.equals = function (this: V4ui, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o && this.z === o && this.w === o : own.call(this, o); }; }
    { const own = p.distance; p.distance = function (this: V4ui, o: V4ui, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power) + Math.pow(Math.abs(this.z - o.z), power) + Math.pow(Math.abs(this.w - o.w), power), 1 / power); }; }
  }
  static "+"(a: V4ui, b: V4ui): V4ui;
  static "+"(a: V4ui, b: number): V4ui;
  static "+"(a: number, b: V4ui): V4ui;
  static "+"(a: any, b?: any): V4ui {
    if (typeof a === "number") return new V4ui(a + b.x, a + b.y, a + b.z, a + b.w);
    if (typeof b === "number") return new V4ui(a.x + b, a.y + b, a.z + b, a.w + b);
    return a.add(b);
  }
  static "-"(a: V4ui, b: V4ui): V4ui;
  static "-"(a: V4ui, b: number): V4ui;
  static "-"(a: number, b: V4ui): V4ui;
  static "-"(a: V4ui): V4ui;
  static "-"(a: any, b?: any): V4ui {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V4ui(a - b.x, a - b.y, a - b.z, a - b.w);
    if (typeof b === "number") return new V4ui(a.x - b, a.y - b, a.z - b, a.w - b);
    return a.sub(b);
  }
  static "*"(a: V4ui, b: V4ui): V4ui;
  static "*"(a: V4ui, b: number): V4ui;
  static "*"(a: number, b: V4ui): V4ui;
  static "*"(a: any, b?: any): V4ui {
    if (typeof a === "number") return new V4ui(a * b.x, a * b.y, a * b.z, a * b.w);
    return a.mul(b);
  }
  static "/"(a: V4ui, b: V4ui): V4ui;
  static "/"(a: V4ui, b: number): V4ui;
  static "/"(a: number, b: V4ui): V4ui;
  static "/"(a: any, b?: any): V4ui {
    if (typeof a === "number") return new V4ui(Math.trunc(a / b.x), Math.trunc(a / b.y), Math.trunc(a / b.z), Math.trunc(a / b.w));
    return a.div(b);
  }
  static "%"(a: V4ui, b: V4ui): V4ui;
  static "%"(a: V4ui, b: number): V4ui;
  static "%"(a: number, b: V4ui): V4ui;
  static "%"(a: any, b?: any): V4ui {
    if (typeof a === "number") return new V4ui(a % b.x, a % b.y, a % b.z, a % b.w);
    return a.mod(b);
  }
  static "&"(a: V4ui, b: V4ui): V4ui;
  static "&"(a: V4ui, b: number): V4ui;
  static "&"(a: number, b: V4ui): V4ui;
  static "&"(a: any, b: any): V4ui { return typeof a === "number" ? b.bitAnd(a) : a.bitAnd(b); }
  static "|"(a: V4ui, b: V4ui): V4ui;
  static "|"(a: V4ui, b: number): V4ui;
  static "|"(a: number, b: V4ui): V4ui;
  static "|"(a: any, b: any): V4ui { return typeof a === "number" ? b.bitOr(a) : a.bitOr(b); }
  static "^"(a: V4ui, b: V4ui): V4ui;
  static "^"(a: V4ui, b: number): V4ui;
  static "^"(a: number, b: V4ui): V4ui;
  static "^"(a: any, b: any): V4ui { return typeof a === "number" ? b.bitXor(a) : a.bitXor(b); }
  static "<<"(a: V4ui, b: number): V4ui { return a.shiftLeft(b); }
  static ">>"(a: V4ui, b: number): V4ui { return a.shiftRight(b); }
  static "~"(a: V4ui): V4ui { return a.bitNot(); }
  // </generated>
}
