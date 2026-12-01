// V3ui — 3-component uint32 vector.
//
// Backed by an `Uint32Array` of length 3. Components are truncated
// toward zero on assignment (TypedArray semantics — no manual `| 0`).
// length/distance return plain JS numbers (floats); that's fine.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2ui } from "./v2ui.js";
import { V3b } from "./v3b.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V4ui } from "./v4ui.js";
import { V3d } from "./v3d.js";
import { V2i } from "./v2i.js";
import { V2l } from "./v2l.js";
import { V2f } from "./v2f.js";
import { V2d } from "./v2d.js";
import { V3i } from "./v3i.js";
import { V3l } from "./v3l.js";
import { V3f } from "./v3f.js";
import { V4i } from "./v4i.js";
import { V4l } from "./v4l.js";
import { V4f } from "./v4f.js";
import { V4d } from "./v4d.js";
// </generated imports>

const U32_BYTES = 4;
const COMPONENT_COUNT = 3;
const BYTES = COMPONENT_COUNT * U32_BYTES;

export class V3ui {
  static readonly __aardworxMathBrand: "V3ui" = "V3ui";

  /** @internal */
  readonly _data: Uint32Array;

  /** Three scalars or `(V2ui, scalar)` / `(scalar, V2ui)` promotion. */
  constructor(x?: number, y?: number, z?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0, z: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || arguments.length === 1) [x, y, z] = vectorArgs(3, arguments, true) as [number, number, number];
    this._data = new Uint32Array([x, y, z] as number[]);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V3ui {
    const v = Object.create(V3ui.prototype) as { _data: Uint32Array };
    v._data = new Uint32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V3ui;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly zero: V3ui = new V3ui(0, 0, 0);
  static readonly one: V3ui = new V3ui(1, 1, 1);
  static readonly unitX: V3ui = new V3ui(1, 0, 0);
  static readonly unitY: V3ui = new V3ui(0, 1, 0);
  static readonly unitZ: V3ui = new V3ui(0, 0, 1);

  static splat(s: number): V3ui { return new V3ui(s, s, s); }

  static copy(other: V3ui): V3ui {
    return new V3ui(other._data[0]!, other._data[1]!, other._data[2]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V3ui {
    return new V3ui(arr[offset]!, arr[offset + 1]!, arr[offset + 2]!);
  }

  // ---------- component access ----------

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }
  get z(): number { return this._data[2]!; }
  set z(v: number) { this._data[2] = v; }

  // ---------- additive group ----------

  add(other: V3ui): V3ui {
    return new V3ui(
      this._data[0]! + other._data[0]!,
      this._data[1]! + other._data[1]!,
      this._data[2]! + other._data[2]!,
    );
  }

  sub(other: V3ui): V3ui {
    return new V3ui(
      this._data[0]! - other._data[0]!,
      this._data[1]! - other._data[1]!,
      this._data[2]! - other._data[2]!,
    );
  }


  // ---------- vector space ----------

  mul(other: V3ui | number): V3ui {
    if (typeof other === "number") {
      return new V3ui(this._data[0]! * other, this._data[1]! * other, this._data[2]! * other);
    }
    return new V3ui(
      this._data[0]! * other._data[0]!,
      this._data[1]! * other._data[1]!,
      this._data[2]! * other._data[2]!,
    );
  }

  div(other: V3ui | number): V3ui {
    if (typeof other === "number") {
      return new V3ui(this._data[0]! / other, this._data[1]! / other, this._data[2]! / other);
    }
    return new V3ui(
      this._data[0]! / other._data[0]!,
      this._data[1]! / other._data[1]!,
      this._data[2]! / other._data[2]!,
    );
  }

  mod(other: V3ui | number): V3ui {
    if (typeof other === "number") {
      return new V3ui(this._data[0]! % other, this._data[1]! % other, this._data[2]! % other);
    }
    return new V3ui(
      this._data[0]! % other._data[0]!,
      this._data[1]! % other._data[1]!,
      this._data[2]! % other._data[2]!,
    );
  }

  // ---------- bitwise ----------

  bitAnd(other: V3ui | number): V3ui {
    if (typeof other === "number") {
      return new V3ui(this._data[0]! & other, this._data[1]! & other, this._data[2]! & other);
    }
    return new V3ui(
      this._data[0]! & other._data[0]!,
      this._data[1]! & other._data[1]!,
      this._data[2]! & other._data[2]!,
    );
  }

  bitOr(other: V3ui | number): V3ui {
    if (typeof other === "number") {
      return new V3ui(this._data[0]! | other, this._data[1]! | other, this._data[2]! | other);
    }
    return new V3ui(
      this._data[0]! | other._data[0]!,
      this._data[1]! | other._data[1]!,
      this._data[2]! | other._data[2]!,
    );
  }

  bitXor(other: V3ui | number): V3ui {
    if (typeof other === "number") {
      return new V3ui(this._data[0]! ^ other, this._data[1]! ^ other, this._data[2]! ^ other);
    }
    return new V3ui(
      this._data[0]! ^ other._data[0]!,
      this._data[1]! ^ other._data[1]!,
      this._data[2]! ^ other._data[2]!,
    );
  }

  bitNot(): V3ui {
    return new V3ui(~this._data[0]!, ~this._data[1]!, ~this._data[2]!);
  }

  shiftLeft(s: number): V3ui {
    return new V3ui(this._data[0]! << s, this._data[1]! << s, this._data[2]! << s);
  }

  shiftRight(s: number): V3ui {
    return new V3ui(this._data[0]! >> s, this._data[1]! >> s, this._data[2]! >> s);
  }

  // ---------- vector geometry ----------

  dot(other: V3ui): number {
    return (
      this._data[0]! * other._data[0]! +
      this._data[1]! * other._data[1]! +
      this._data[2]! * other._data[2]!
    );
  }

  cross(other: V3ui): V3ui {
    const ax = this._data[0]!, ay = this._data[1]!, az = this._data[2]!;
    const bx = other._data[0]!, by = other._data[1]!, bz = other._data[2]!;
    return new V3ui(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx);
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!, z = this._data[2]!;
    return x * x + y * y + z * z;
  }

  length(): number {
    return Math.sqrt(this.lengthSquared());
  }

  distanceSquared(other: V3ui): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    const dz = this._data[2]! - other._data[2]!;
    return dx * dx + dy * dy + dz * dz;
  }

  distance(other: V3ui): number {
    return Math.sqrt(this.distanceSquared(other));
  }

  // ---------- component-wise math ----------

  abs(): V3ui {
    return new V3ui(Math.abs(this._data[0]!), Math.abs(this._data[1]!), Math.abs(this._data[2]!));
  }

  floor(): V3ui { return V3ui.copy(this); }
  ceil(): V3ui { return V3ui.copy(this); }
  round(): V3ui { return V3ui.copy(this); }
  /** Integers have no fractional part; returns zero. */
  fract(): V3ui { return V3ui.zero; }

  sign(): V3ui {
    return new V3ui(Math.sign(this._data[0]!), Math.sign(this._data[1]!), Math.sign(this._data[2]!));
  }

  min(other: V3ui): V3ui {
    return new V3ui(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
    );
  }

  max(other: V3ui): V3ui {
    return new V3ui(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
    );
  }

  clamp(lo: V3ui, hi: V3ui): V3ui {
    return new V3ui(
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

  lt(other: V3ui): V3b {
    return new V3b(
      this._data[0]! < other._data[0]!,
      this._data[1]! < other._data[1]!,
      this._data[2]! < other._data[2]!,
    );
  }
  le(other: V3ui): V3b {
    return new V3b(
      this._data[0]! <= other._data[0]!,
      this._data[1]! <= other._data[1]!,
      this._data[2]! <= other._data[2]!,
    );
  }
  gt(other: V3ui): V3b {
    return new V3b(
      this._data[0]! > other._data[0]!,
      this._data[1]! > other._data[1]!,
      this._data[2]! > other._data[2]!,
    );
  }
  ge(other: V3ui): V3b {
    return new V3b(
      this._data[0]! >= other._data[0]!,
      this._data[1]! >= other._data[1]!,
      this._data[2]! >= other._data[2]!,
    );
  }
  eq(other: V3ui): V3b {
    return new V3b(
      this._data[0]! === other._data[0]!,
      this._data[1]! === other._data[1]!,
      this._data[2]! === other._data[2]!,
    );
  }
  neq(other: V3ui): V3b {
    return new V3b(
      this._data[0]! !== other._data[0]!,
      this._data[1]! !== other._data[1]!,
      this._data[2]! !== other._data[2]!,
    );
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V3ui)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2]
    );
  }

  approxEqual(other: V3ui, eps: number): boolean {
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
    return `V3ui(${this._data[0]}, ${this._data[1]}, ${this._data[2]})`;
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

  static addInto(a: V3ui, b: V3ui, target: V3ui): V3ui {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    target._data[2] = a._data[2]! + b._data[2]!;
    return target;
  }

  static subInto(a: V3ui, b: V3ui, target: V3ui): V3ui {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    target._data[2] = a._data[2]! - b._data[2]!;
    return target;
  }

  static mulInto(a: V3ui, b: V3ui | number, target: V3ui): V3ui {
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

  static copyInto(from: V3ui, target: V3ui): V3ui {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V3ui): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
  }
  "-="(o: V3ui): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
  }
  "*="(o: V3ui): void;
  "*="(o: number): void;
  "*="(o: V3ui | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; this._data[2]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
    this._data[2]! *= o._data[2]!;
  }
  }
  "/="(o: V3ui): void;
  "/="(o: number): void;
  "/="(o: V3ui | number): void {
    if (typeof o === "number") { const inv = 1 / o; this._data[0]! *= inv; this._data[1]! *= inv; this._data[2]! *= inv; }
    else {
    this._data[0]! /= o._data[0]!;
    this._data[1]! /= o._data[1]!;
    this._data[2]! /= o._data[2]!;
  }
  }
  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get xx(): V2ui { return new V2ui(this.x, this.x); }
  get xy(): V2ui { return new V2ui(this.x, this.y); }
  get xz(): V2ui { return new V2ui(this.x, this.z); }
  get xo(): V2ui { return new V2ui(this.x, 0); }
  get xi(): V2ui { return new V2ui(this.x, 1); }
  get yx(): V2ui { return new V2ui(this.y, this.x); }
  get yy(): V2ui { return new V2ui(this.y, this.y); }
  get yz(): V2ui { return new V2ui(this.y, this.z); }
  get yo(): V2ui { return new V2ui(this.y, 0); }
  get yi(): V2ui { return new V2ui(this.y, 1); }
  get zx(): V2ui { return new V2ui(this.z, this.x); }
  get zy(): V2ui { return new V2ui(this.z, this.y); }
  get zz(): V2ui { return new V2ui(this.z, this.z); }
  get zo(): V2ui { return new V2ui(this.z, 0); }
  get zi(): V2ui { return new V2ui(this.z, 1); }
  get ox(): V2ui { return new V2ui(0, this.x); }
  get oy(): V2ui { return new V2ui(0, this.y); }
  get oz(): V2ui { return new V2ui(0, this.z); }
  get ix(): V2ui { return new V2ui(1, this.x); }
  get iy(): V2ui { return new V2ui(1, this.y); }
  get iz(): V2ui { return new V2ui(1, this.z); }
  get xxx(): V3ui { return new V3ui(this.x, this.x, this.x); }
  get xxy(): V3ui { return new V3ui(this.x, this.x, this.y); }
  get xxz(): V3ui { return new V3ui(this.x, this.x, this.z); }
  get xxo(): V3ui { return new V3ui(this.x, this.x, 0); }
  get xxi(): V3ui { return new V3ui(this.x, this.x, 1); }
  get xyx(): V3ui { return new V3ui(this.x, this.y, this.x); }
  get xyy(): V3ui { return new V3ui(this.x, this.y, this.y); }
  get xyz(): V3ui { return new V3ui(this.x, this.y, this.z); }
  get xyo(): V3ui { return new V3ui(this.x, this.y, 0); }
  get xyi(): V3ui { return new V3ui(this.x, this.y, 1); }
  get xzx(): V3ui { return new V3ui(this.x, this.z, this.x); }
  get xzy(): V3ui { return new V3ui(this.x, this.z, this.y); }
  get xzz(): V3ui { return new V3ui(this.x, this.z, this.z); }
  get xzo(): V3ui { return new V3ui(this.x, this.z, 0); }
  get xzi(): V3ui { return new V3ui(this.x, this.z, 1); }
  get xox(): V3ui { return new V3ui(this.x, 0, this.x); }
  get xoy(): V3ui { return new V3ui(this.x, 0, this.y); }
  get xoz(): V3ui { return new V3ui(this.x, 0, this.z); }
  get xoo(): V3ui { return new V3ui(this.x, 0, 0); }
  get xoi(): V3ui { return new V3ui(this.x, 0, 1); }
  get xix(): V3ui { return new V3ui(this.x, 1, this.x); }
  get xiy(): V3ui { return new V3ui(this.x, 1, this.y); }
  get xiz(): V3ui { return new V3ui(this.x, 1, this.z); }
  get xio(): V3ui { return new V3ui(this.x, 1, 0); }
  get xii(): V3ui { return new V3ui(this.x, 1, 1); }
  get yxx(): V3ui { return new V3ui(this.y, this.x, this.x); }
  get yxy(): V3ui { return new V3ui(this.y, this.x, this.y); }
  get yxz(): V3ui { return new V3ui(this.y, this.x, this.z); }
  get yxo(): V3ui { return new V3ui(this.y, this.x, 0); }
  get yxi(): V3ui { return new V3ui(this.y, this.x, 1); }
  get yyx(): V3ui { return new V3ui(this.y, this.y, this.x); }
  get yyy(): V3ui { return new V3ui(this.y, this.y, this.y); }
  get yyz(): V3ui { return new V3ui(this.y, this.y, this.z); }
  get yyo(): V3ui { return new V3ui(this.y, this.y, 0); }
  get yyi(): V3ui { return new V3ui(this.y, this.y, 1); }
  get yzx(): V3ui { return new V3ui(this.y, this.z, this.x); }
  get yzy(): V3ui { return new V3ui(this.y, this.z, this.y); }
  get yzz(): V3ui { return new V3ui(this.y, this.z, this.z); }
  get yzo(): V3ui { return new V3ui(this.y, this.z, 0); }
  get yzi(): V3ui { return new V3ui(this.y, this.z, 1); }
  get yox(): V3ui { return new V3ui(this.y, 0, this.x); }
  get yoy(): V3ui { return new V3ui(this.y, 0, this.y); }
  get yoz(): V3ui { return new V3ui(this.y, 0, this.z); }
  get yoo(): V3ui { return new V3ui(this.y, 0, 0); }
  get yoi(): V3ui { return new V3ui(this.y, 0, 1); }
  get yix(): V3ui { return new V3ui(this.y, 1, this.x); }
  get yiy(): V3ui { return new V3ui(this.y, 1, this.y); }
  get yiz(): V3ui { return new V3ui(this.y, 1, this.z); }
  get yio(): V3ui { return new V3ui(this.y, 1, 0); }
  get yii(): V3ui { return new V3ui(this.y, 1, 1); }
  get zxx(): V3ui { return new V3ui(this.z, this.x, this.x); }
  get zxy(): V3ui { return new V3ui(this.z, this.x, this.y); }
  get zxz(): V3ui { return new V3ui(this.z, this.x, this.z); }
  get zxo(): V3ui { return new V3ui(this.z, this.x, 0); }
  get zxi(): V3ui { return new V3ui(this.z, this.x, 1); }
  get zyx(): V3ui { return new V3ui(this.z, this.y, this.x); }
  get zyy(): V3ui { return new V3ui(this.z, this.y, this.y); }
  get zyz(): V3ui { return new V3ui(this.z, this.y, this.z); }
  get zyo(): V3ui { return new V3ui(this.z, this.y, 0); }
  get zyi(): V3ui { return new V3ui(this.z, this.y, 1); }
  get zzx(): V3ui { return new V3ui(this.z, this.z, this.x); }
  get zzy(): V3ui { return new V3ui(this.z, this.z, this.y); }
  get zzz(): V3ui { return new V3ui(this.z, this.z, this.z); }
  get zzo(): V3ui { return new V3ui(this.z, this.z, 0); }
  get zzi(): V3ui { return new V3ui(this.z, this.z, 1); }
  get zox(): V3ui { return new V3ui(this.z, 0, this.x); }
  get zoy(): V3ui { return new V3ui(this.z, 0, this.y); }
  get zoz(): V3ui { return new V3ui(this.z, 0, this.z); }
  get zoo(): V3ui { return new V3ui(this.z, 0, 0); }
  get zoi(): V3ui { return new V3ui(this.z, 0, 1); }
  get zix(): V3ui { return new V3ui(this.z, 1, this.x); }
  get ziy(): V3ui { return new V3ui(this.z, 1, this.y); }
  get ziz(): V3ui { return new V3ui(this.z, 1, this.z); }
  get zio(): V3ui { return new V3ui(this.z, 1, 0); }
  get zii(): V3ui { return new V3ui(this.z, 1, 1); }
  get oxx(): V3ui { return new V3ui(0, this.x, this.x); }
  get oxy(): V3ui { return new V3ui(0, this.x, this.y); }
  get oxz(): V3ui { return new V3ui(0, this.x, this.z); }
  get oxo(): V3ui { return new V3ui(0, this.x, 0); }
  get oxi(): V3ui { return new V3ui(0, this.x, 1); }
  get oyx(): V3ui { return new V3ui(0, this.y, this.x); }
  get oyy(): V3ui { return new V3ui(0, this.y, this.y); }
  get oyz(): V3ui { return new V3ui(0, this.y, this.z); }
  get oyo(): V3ui { return new V3ui(0, this.y, 0); }
  get oyi(): V3ui { return new V3ui(0, this.y, 1); }
  get ozx(): V3ui { return new V3ui(0, this.z, this.x); }
  get ozy(): V3ui { return new V3ui(0, this.z, this.y); }
  get ozz(): V3ui { return new V3ui(0, this.z, this.z); }
  get ozo(): V3ui { return new V3ui(0, this.z, 0); }
  get ozi(): V3ui { return new V3ui(0, this.z, 1); }
  get oox(): V3ui { return new V3ui(0, 0, this.x); }
  get ooy(): V3ui { return new V3ui(0, 0, this.y); }
  get ooz(): V3ui { return new V3ui(0, 0, this.z); }
  get oix(): V3ui { return new V3ui(0, 1, this.x); }
  get oiy(): V3ui { return new V3ui(0, 1, this.y); }
  get oiz(): V3ui { return new V3ui(0, 1, this.z); }
  get ixx(): V3ui { return new V3ui(1, this.x, this.x); }
  get ixy(): V3ui { return new V3ui(1, this.x, this.y); }
  get ixz(): V3ui { return new V3ui(1, this.x, this.z); }
  get ixo(): V3ui { return new V3ui(1, this.x, 0); }
  get ixi(): V3ui { return new V3ui(1, this.x, 1); }
  get iyx(): V3ui { return new V3ui(1, this.y, this.x); }
  get iyy(): V3ui { return new V3ui(1, this.y, this.y); }
  get iyz(): V3ui { return new V3ui(1, this.y, this.z); }
  get iyo(): V3ui { return new V3ui(1, this.y, 0); }
  get iyi(): V3ui { return new V3ui(1, this.y, 1); }
  get izx(): V3ui { return new V3ui(1, this.z, this.x); }
  get izy(): V3ui { return new V3ui(1, this.z, this.y); }
  get izz(): V3ui { return new V3ui(1, this.z, this.z); }
  get izo(): V3ui { return new V3ui(1, this.z, 0); }
  get izi(): V3ui { return new V3ui(1, this.z, 1); }
  get iox(): V3ui { return new V3ui(1, 0, this.x); }
  get ioy(): V3ui { return new V3ui(1, 0, this.y); }
  get ioz(): V3ui { return new V3ui(1, 0, this.z); }
  get iix(): V3ui { return new V3ui(1, 1, this.x); }
  get iiy(): V3ui { return new V3ui(1, 1, this.y); }
  get iiz(): V3ui { return new V3ui(1, 1, this.z); }
  get xxxx(): V4ui { return new V4ui(this.x, this.x, this.x, this.x); }
  get xxxy(): V4ui { return new V4ui(this.x, this.x, this.x, this.y); }
  get xxxz(): V4ui { return new V4ui(this.x, this.x, this.x, this.z); }
  get xxxo(): V4ui { return new V4ui(this.x, this.x, this.x, 0); }
  get xxxi(): V4ui { return new V4ui(this.x, this.x, this.x, 1); }
  get xxyx(): V4ui { return new V4ui(this.x, this.x, this.y, this.x); }
  get xxyy(): V4ui { return new V4ui(this.x, this.x, this.y, this.y); }
  get xxyz(): V4ui { return new V4ui(this.x, this.x, this.y, this.z); }
  get xxyo(): V4ui { return new V4ui(this.x, this.x, this.y, 0); }
  get xxyi(): V4ui { return new V4ui(this.x, this.x, this.y, 1); }
  get xxzx(): V4ui { return new V4ui(this.x, this.x, this.z, this.x); }
  get xxzy(): V4ui { return new V4ui(this.x, this.x, this.z, this.y); }
  get xxzz(): V4ui { return new V4ui(this.x, this.x, this.z, this.z); }
  get xxzo(): V4ui { return new V4ui(this.x, this.x, this.z, 0); }
  get xxzi(): V4ui { return new V4ui(this.x, this.x, this.z, 1); }
  get xxox(): V4ui { return new V4ui(this.x, this.x, 0, this.x); }
  get xxoy(): V4ui { return new V4ui(this.x, this.x, 0, this.y); }
  get xxoz(): V4ui { return new V4ui(this.x, this.x, 0, this.z); }
  get xxoo(): V4ui { return new V4ui(this.x, this.x, 0, 0); }
  get xxoi(): V4ui { return new V4ui(this.x, this.x, 0, 1); }
  get xxix(): V4ui { return new V4ui(this.x, this.x, 1, this.x); }
  get xxiy(): V4ui { return new V4ui(this.x, this.x, 1, this.y); }
  get xxiz(): V4ui { return new V4ui(this.x, this.x, 1, this.z); }
  get xxio(): V4ui { return new V4ui(this.x, this.x, 1, 0); }
  get xxii(): V4ui { return new V4ui(this.x, this.x, 1, 1); }
  get xyxx(): V4ui { return new V4ui(this.x, this.y, this.x, this.x); }
  get xyxy(): V4ui { return new V4ui(this.x, this.y, this.x, this.y); }
  get xyxz(): V4ui { return new V4ui(this.x, this.y, this.x, this.z); }
  get xyxo(): V4ui { return new V4ui(this.x, this.y, this.x, 0); }
  get xyxi(): V4ui { return new V4ui(this.x, this.y, this.x, 1); }
  get xyyx(): V4ui { return new V4ui(this.x, this.y, this.y, this.x); }
  get xyyy(): V4ui { return new V4ui(this.x, this.y, this.y, this.y); }
  get xyyz(): V4ui { return new V4ui(this.x, this.y, this.y, this.z); }
  get xyyo(): V4ui { return new V4ui(this.x, this.y, this.y, 0); }
  get xyyi(): V4ui { return new V4ui(this.x, this.y, this.y, 1); }
  get xyzx(): V4ui { return new V4ui(this.x, this.y, this.z, this.x); }
  get xyzy(): V4ui { return new V4ui(this.x, this.y, this.z, this.y); }
  get xyzz(): V4ui { return new V4ui(this.x, this.y, this.z, this.z); }
  get xyzo(): V4ui { return new V4ui(this.x, this.y, this.z, 0); }
  get xyzi(): V4ui { return new V4ui(this.x, this.y, this.z, 1); }
  get xyox(): V4ui { return new V4ui(this.x, this.y, 0, this.x); }
  get xyoy(): V4ui { return new V4ui(this.x, this.y, 0, this.y); }
  get xyoz(): V4ui { return new V4ui(this.x, this.y, 0, this.z); }
  get xyoo(): V4ui { return new V4ui(this.x, this.y, 0, 0); }
  get xyoi(): V4ui { return new V4ui(this.x, this.y, 0, 1); }
  get xyix(): V4ui { return new V4ui(this.x, this.y, 1, this.x); }
  get xyiy(): V4ui { return new V4ui(this.x, this.y, 1, this.y); }
  get xyiz(): V4ui { return new V4ui(this.x, this.y, 1, this.z); }
  get xyio(): V4ui { return new V4ui(this.x, this.y, 1, 0); }
  get xyii(): V4ui { return new V4ui(this.x, this.y, 1, 1); }
  get xzxx(): V4ui { return new V4ui(this.x, this.z, this.x, this.x); }
  get xzxy(): V4ui { return new V4ui(this.x, this.z, this.x, this.y); }
  get xzxz(): V4ui { return new V4ui(this.x, this.z, this.x, this.z); }
  get xzxo(): V4ui { return new V4ui(this.x, this.z, this.x, 0); }
  get xzxi(): V4ui { return new V4ui(this.x, this.z, this.x, 1); }
  get xzyx(): V4ui { return new V4ui(this.x, this.z, this.y, this.x); }
  get xzyy(): V4ui { return new V4ui(this.x, this.z, this.y, this.y); }
  get xzyz(): V4ui { return new V4ui(this.x, this.z, this.y, this.z); }
  get xzyo(): V4ui { return new V4ui(this.x, this.z, this.y, 0); }
  get xzyi(): V4ui { return new V4ui(this.x, this.z, this.y, 1); }
  get xzzx(): V4ui { return new V4ui(this.x, this.z, this.z, this.x); }
  get xzzy(): V4ui { return new V4ui(this.x, this.z, this.z, this.y); }
  get xzzz(): V4ui { return new V4ui(this.x, this.z, this.z, this.z); }
  get xzzo(): V4ui { return new V4ui(this.x, this.z, this.z, 0); }
  get xzzi(): V4ui { return new V4ui(this.x, this.z, this.z, 1); }
  get xzox(): V4ui { return new V4ui(this.x, this.z, 0, this.x); }
  get xzoy(): V4ui { return new V4ui(this.x, this.z, 0, this.y); }
  get xzoz(): V4ui { return new V4ui(this.x, this.z, 0, this.z); }
  get xzoo(): V4ui { return new V4ui(this.x, this.z, 0, 0); }
  get xzoi(): V4ui { return new V4ui(this.x, this.z, 0, 1); }
  get xzix(): V4ui { return new V4ui(this.x, this.z, 1, this.x); }
  get xziy(): V4ui { return new V4ui(this.x, this.z, 1, this.y); }
  get xziz(): V4ui { return new V4ui(this.x, this.z, 1, this.z); }
  get xzio(): V4ui { return new V4ui(this.x, this.z, 1, 0); }
  get xzii(): V4ui { return new V4ui(this.x, this.z, 1, 1); }
  get xoxx(): V4ui { return new V4ui(this.x, 0, this.x, this.x); }
  get xoxy(): V4ui { return new V4ui(this.x, 0, this.x, this.y); }
  get xoxz(): V4ui { return new V4ui(this.x, 0, this.x, this.z); }
  get xoxo(): V4ui { return new V4ui(this.x, 0, this.x, 0); }
  get xoxi(): V4ui { return new V4ui(this.x, 0, this.x, 1); }
  get xoyx(): V4ui { return new V4ui(this.x, 0, this.y, this.x); }
  get xoyy(): V4ui { return new V4ui(this.x, 0, this.y, this.y); }
  get xoyz(): V4ui { return new V4ui(this.x, 0, this.y, this.z); }
  get xoyo(): V4ui { return new V4ui(this.x, 0, this.y, 0); }
  get xoyi(): V4ui { return new V4ui(this.x, 0, this.y, 1); }
  get xozx(): V4ui { return new V4ui(this.x, 0, this.z, this.x); }
  get xozy(): V4ui { return new V4ui(this.x, 0, this.z, this.y); }
  get xozz(): V4ui { return new V4ui(this.x, 0, this.z, this.z); }
  get xozo(): V4ui { return new V4ui(this.x, 0, this.z, 0); }
  get xozi(): V4ui { return new V4ui(this.x, 0, this.z, 1); }
  get xoox(): V4ui { return new V4ui(this.x, 0, 0, this.x); }
  get xooy(): V4ui { return new V4ui(this.x, 0, 0, this.y); }
  get xooz(): V4ui { return new V4ui(this.x, 0, 0, this.z); }
  get xooo(): V4ui { return new V4ui(this.x, 0, 0, 0); }
  get xooi(): V4ui { return new V4ui(this.x, 0, 0, 1); }
  get xoix(): V4ui { return new V4ui(this.x, 0, 1, this.x); }
  get xoiy(): V4ui { return new V4ui(this.x, 0, 1, this.y); }
  get xoiz(): V4ui { return new V4ui(this.x, 0, 1, this.z); }
  get xoio(): V4ui { return new V4ui(this.x, 0, 1, 0); }
  get xoii(): V4ui { return new V4ui(this.x, 0, 1, 1); }
  get xixx(): V4ui { return new V4ui(this.x, 1, this.x, this.x); }
  get xixy(): V4ui { return new V4ui(this.x, 1, this.x, this.y); }
  get xixz(): V4ui { return new V4ui(this.x, 1, this.x, this.z); }
  get xixo(): V4ui { return new V4ui(this.x, 1, this.x, 0); }
  get xixi(): V4ui { return new V4ui(this.x, 1, this.x, 1); }
  get xiyx(): V4ui { return new V4ui(this.x, 1, this.y, this.x); }
  get xiyy(): V4ui { return new V4ui(this.x, 1, this.y, this.y); }
  get xiyz(): V4ui { return new V4ui(this.x, 1, this.y, this.z); }
  get xiyo(): V4ui { return new V4ui(this.x, 1, this.y, 0); }
  get xiyi(): V4ui { return new V4ui(this.x, 1, this.y, 1); }
  get xizx(): V4ui { return new V4ui(this.x, 1, this.z, this.x); }
  get xizy(): V4ui { return new V4ui(this.x, 1, this.z, this.y); }
  get xizz(): V4ui { return new V4ui(this.x, 1, this.z, this.z); }
  get xizo(): V4ui { return new V4ui(this.x, 1, this.z, 0); }
  get xizi(): V4ui { return new V4ui(this.x, 1, this.z, 1); }
  get xiox(): V4ui { return new V4ui(this.x, 1, 0, this.x); }
  get xioy(): V4ui { return new V4ui(this.x, 1, 0, this.y); }
  get xioz(): V4ui { return new V4ui(this.x, 1, 0, this.z); }
  get xioo(): V4ui { return new V4ui(this.x, 1, 0, 0); }
  get xioi(): V4ui { return new V4ui(this.x, 1, 0, 1); }
  get xiix(): V4ui { return new V4ui(this.x, 1, 1, this.x); }
  get xiiy(): V4ui { return new V4ui(this.x, 1, 1, this.y); }
  get xiiz(): V4ui { return new V4ui(this.x, 1, 1, this.z); }
  get xiio(): V4ui { return new V4ui(this.x, 1, 1, 0); }
  get xiii(): V4ui { return new V4ui(this.x, 1, 1, 1); }
  get yxxx(): V4ui { return new V4ui(this.y, this.x, this.x, this.x); }
  get yxxy(): V4ui { return new V4ui(this.y, this.x, this.x, this.y); }
  get yxxz(): V4ui { return new V4ui(this.y, this.x, this.x, this.z); }
  get yxxo(): V4ui { return new V4ui(this.y, this.x, this.x, 0); }
  get yxxi(): V4ui { return new V4ui(this.y, this.x, this.x, 1); }
  get yxyx(): V4ui { return new V4ui(this.y, this.x, this.y, this.x); }
  get yxyy(): V4ui { return new V4ui(this.y, this.x, this.y, this.y); }
  get yxyz(): V4ui { return new V4ui(this.y, this.x, this.y, this.z); }
  get yxyo(): V4ui { return new V4ui(this.y, this.x, this.y, 0); }
  get yxyi(): V4ui { return new V4ui(this.y, this.x, this.y, 1); }
  get yxzx(): V4ui { return new V4ui(this.y, this.x, this.z, this.x); }
  get yxzy(): V4ui { return new V4ui(this.y, this.x, this.z, this.y); }
  get yxzz(): V4ui { return new V4ui(this.y, this.x, this.z, this.z); }
  get yxzo(): V4ui { return new V4ui(this.y, this.x, this.z, 0); }
  get yxzi(): V4ui { return new V4ui(this.y, this.x, this.z, 1); }
  get yxox(): V4ui { return new V4ui(this.y, this.x, 0, this.x); }
  get yxoy(): V4ui { return new V4ui(this.y, this.x, 0, this.y); }
  get yxoz(): V4ui { return new V4ui(this.y, this.x, 0, this.z); }
  get yxoo(): V4ui { return new V4ui(this.y, this.x, 0, 0); }
  get yxoi(): V4ui { return new V4ui(this.y, this.x, 0, 1); }
  get yxix(): V4ui { return new V4ui(this.y, this.x, 1, this.x); }
  get yxiy(): V4ui { return new V4ui(this.y, this.x, 1, this.y); }
  get yxiz(): V4ui { return new V4ui(this.y, this.x, 1, this.z); }
  get yxio(): V4ui { return new V4ui(this.y, this.x, 1, 0); }
  get yxii(): V4ui { return new V4ui(this.y, this.x, 1, 1); }
  get yyxx(): V4ui { return new V4ui(this.y, this.y, this.x, this.x); }
  get yyxy(): V4ui { return new V4ui(this.y, this.y, this.x, this.y); }
  get yyxz(): V4ui { return new V4ui(this.y, this.y, this.x, this.z); }
  get yyxo(): V4ui { return new V4ui(this.y, this.y, this.x, 0); }
  get yyxi(): V4ui { return new V4ui(this.y, this.y, this.x, 1); }
  get yyyx(): V4ui { return new V4ui(this.y, this.y, this.y, this.x); }
  get yyyy(): V4ui { return new V4ui(this.y, this.y, this.y, this.y); }
  get yyyz(): V4ui { return new V4ui(this.y, this.y, this.y, this.z); }
  get yyyo(): V4ui { return new V4ui(this.y, this.y, this.y, 0); }
  get yyyi(): V4ui { return new V4ui(this.y, this.y, this.y, 1); }
  get yyzx(): V4ui { return new V4ui(this.y, this.y, this.z, this.x); }
  get yyzy(): V4ui { return new V4ui(this.y, this.y, this.z, this.y); }
  get yyzz(): V4ui { return new V4ui(this.y, this.y, this.z, this.z); }
  get yyzo(): V4ui { return new V4ui(this.y, this.y, this.z, 0); }
  get yyzi(): V4ui { return new V4ui(this.y, this.y, this.z, 1); }
  get yyox(): V4ui { return new V4ui(this.y, this.y, 0, this.x); }
  get yyoy(): V4ui { return new V4ui(this.y, this.y, 0, this.y); }
  get yyoz(): V4ui { return new V4ui(this.y, this.y, 0, this.z); }
  get yyoo(): V4ui { return new V4ui(this.y, this.y, 0, 0); }
  get yyoi(): V4ui { return new V4ui(this.y, this.y, 0, 1); }
  get yyix(): V4ui { return new V4ui(this.y, this.y, 1, this.x); }
  get yyiy(): V4ui { return new V4ui(this.y, this.y, 1, this.y); }
  get yyiz(): V4ui { return new V4ui(this.y, this.y, 1, this.z); }
  get yyio(): V4ui { return new V4ui(this.y, this.y, 1, 0); }
  get yyii(): V4ui { return new V4ui(this.y, this.y, 1, 1); }
  get yzxx(): V4ui { return new V4ui(this.y, this.z, this.x, this.x); }
  get yzxy(): V4ui { return new V4ui(this.y, this.z, this.x, this.y); }
  get yzxz(): V4ui { return new V4ui(this.y, this.z, this.x, this.z); }
  get yzxo(): V4ui { return new V4ui(this.y, this.z, this.x, 0); }
  get yzxi(): V4ui { return new V4ui(this.y, this.z, this.x, 1); }
  get yzyx(): V4ui { return new V4ui(this.y, this.z, this.y, this.x); }
  get yzyy(): V4ui { return new V4ui(this.y, this.z, this.y, this.y); }
  get yzyz(): V4ui { return new V4ui(this.y, this.z, this.y, this.z); }
  get yzyo(): V4ui { return new V4ui(this.y, this.z, this.y, 0); }
  get yzyi(): V4ui { return new V4ui(this.y, this.z, this.y, 1); }
  get yzzx(): V4ui { return new V4ui(this.y, this.z, this.z, this.x); }
  get yzzy(): V4ui { return new V4ui(this.y, this.z, this.z, this.y); }
  get yzzz(): V4ui { return new V4ui(this.y, this.z, this.z, this.z); }
  get yzzo(): V4ui { return new V4ui(this.y, this.z, this.z, 0); }
  get yzzi(): V4ui { return new V4ui(this.y, this.z, this.z, 1); }
  get yzox(): V4ui { return new V4ui(this.y, this.z, 0, this.x); }
  get yzoy(): V4ui { return new V4ui(this.y, this.z, 0, this.y); }
  get yzoz(): V4ui { return new V4ui(this.y, this.z, 0, this.z); }
  get yzoo(): V4ui { return new V4ui(this.y, this.z, 0, 0); }
  get yzoi(): V4ui { return new V4ui(this.y, this.z, 0, 1); }
  get yzix(): V4ui { return new V4ui(this.y, this.z, 1, this.x); }
  get yziy(): V4ui { return new V4ui(this.y, this.z, 1, this.y); }
  get yziz(): V4ui { return new V4ui(this.y, this.z, 1, this.z); }
  get yzio(): V4ui { return new V4ui(this.y, this.z, 1, 0); }
  get yzii(): V4ui { return new V4ui(this.y, this.z, 1, 1); }
  get yoxx(): V4ui { return new V4ui(this.y, 0, this.x, this.x); }
  get yoxy(): V4ui { return new V4ui(this.y, 0, this.x, this.y); }
  get yoxz(): V4ui { return new V4ui(this.y, 0, this.x, this.z); }
  get yoxo(): V4ui { return new V4ui(this.y, 0, this.x, 0); }
  get yoxi(): V4ui { return new V4ui(this.y, 0, this.x, 1); }
  get yoyx(): V4ui { return new V4ui(this.y, 0, this.y, this.x); }
  get yoyy(): V4ui { return new V4ui(this.y, 0, this.y, this.y); }
  get yoyz(): V4ui { return new V4ui(this.y, 0, this.y, this.z); }
  get yoyo(): V4ui { return new V4ui(this.y, 0, this.y, 0); }
  get yoyi(): V4ui { return new V4ui(this.y, 0, this.y, 1); }
  get yozx(): V4ui { return new V4ui(this.y, 0, this.z, this.x); }
  get yozy(): V4ui { return new V4ui(this.y, 0, this.z, this.y); }
  get yozz(): V4ui { return new V4ui(this.y, 0, this.z, this.z); }
  get yozo(): V4ui { return new V4ui(this.y, 0, this.z, 0); }
  get yozi(): V4ui { return new V4ui(this.y, 0, this.z, 1); }
  get yoox(): V4ui { return new V4ui(this.y, 0, 0, this.x); }
  get yooy(): V4ui { return new V4ui(this.y, 0, 0, this.y); }
  get yooz(): V4ui { return new V4ui(this.y, 0, 0, this.z); }
  get yooo(): V4ui { return new V4ui(this.y, 0, 0, 0); }
  get yooi(): V4ui { return new V4ui(this.y, 0, 0, 1); }
  get yoix(): V4ui { return new V4ui(this.y, 0, 1, this.x); }
  get yoiy(): V4ui { return new V4ui(this.y, 0, 1, this.y); }
  get yoiz(): V4ui { return new V4ui(this.y, 0, 1, this.z); }
  get yoio(): V4ui { return new V4ui(this.y, 0, 1, 0); }
  get yoii(): V4ui { return new V4ui(this.y, 0, 1, 1); }
  get yixx(): V4ui { return new V4ui(this.y, 1, this.x, this.x); }
  get yixy(): V4ui { return new V4ui(this.y, 1, this.x, this.y); }
  get yixz(): V4ui { return new V4ui(this.y, 1, this.x, this.z); }
  get yixo(): V4ui { return new V4ui(this.y, 1, this.x, 0); }
  get yixi(): V4ui { return new V4ui(this.y, 1, this.x, 1); }
  get yiyx(): V4ui { return new V4ui(this.y, 1, this.y, this.x); }
  get yiyy(): V4ui { return new V4ui(this.y, 1, this.y, this.y); }
  get yiyz(): V4ui { return new V4ui(this.y, 1, this.y, this.z); }
  get yiyo(): V4ui { return new V4ui(this.y, 1, this.y, 0); }
  get yiyi(): V4ui { return new V4ui(this.y, 1, this.y, 1); }
  get yizx(): V4ui { return new V4ui(this.y, 1, this.z, this.x); }
  get yizy(): V4ui { return new V4ui(this.y, 1, this.z, this.y); }
  get yizz(): V4ui { return new V4ui(this.y, 1, this.z, this.z); }
  get yizo(): V4ui { return new V4ui(this.y, 1, this.z, 0); }
  get yizi(): V4ui { return new V4ui(this.y, 1, this.z, 1); }
  get yiox(): V4ui { return new V4ui(this.y, 1, 0, this.x); }
  get yioy(): V4ui { return new V4ui(this.y, 1, 0, this.y); }
  get yioz(): V4ui { return new V4ui(this.y, 1, 0, this.z); }
  get yioo(): V4ui { return new V4ui(this.y, 1, 0, 0); }
  get yioi(): V4ui { return new V4ui(this.y, 1, 0, 1); }
  get yiix(): V4ui { return new V4ui(this.y, 1, 1, this.x); }
  get yiiy(): V4ui { return new V4ui(this.y, 1, 1, this.y); }
  get yiiz(): V4ui { return new V4ui(this.y, 1, 1, this.z); }
  get yiio(): V4ui { return new V4ui(this.y, 1, 1, 0); }
  get yiii(): V4ui { return new V4ui(this.y, 1, 1, 1); }
  get zxxx(): V4ui { return new V4ui(this.z, this.x, this.x, this.x); }
  get zxxy(): V4ui { return new V4ui(this.z, this.x, this.x, this.y); }
  get zxxz(): V4ui { return new V4ui(this.z, this.x, this.x, this.z); }
  get zxxo(): V4ui { return new V4ui(this.z, this.x, this.x, 0); }
  get zxxi(): V4ui { return new V4ui(this.z, this.x, this.x, 1); }
  get zxyx(): V4ui { return new V4ui(this.z, this.x, this.y, this.x); }
  get zxyy(): V4ui { return new V4ui(this.z, this.x, this.y, this.y); }
  get zxyz(): V4ui { return new V4ui(this.z, this.x, this.y, this.z); }
  get zxyo(): V4ui { return new V4ui(this.z, this.x, this.y, 0); }
  get zxyi(): V4ui { return new V4ui(this.z, this.x, this.y, 1); }
  get zxzx(): V4ui { return new V4ui(this.z, this.x, this.z, this.x); }
  get zxzy(): V4ui { return new V4ui(this.z, this.x, this.z, this.y); }
  get zxzz(): V4ui { return new V4ui(this.z, this.x, this.z, this.z); }
  get zxzo(): V4ui { return new V4ui(this.z, this.x, this.z, 0); }
  get zxzi(): V4ui { return new V4ui(this.z, this.x, this.z, 1); }
  get zxox(): V4ui { return new V4ui(this.z, this.x, 0, this.x); }
  get zxoy(): V4ui { return new V4ui(this.z, this.x, 0, this.y); }
  get zxoz(): V4ui { return new V4ui(this.z, this.x, 0, this.z); }
  get zxoo(): V4ui { return new V4ui(this.z, this.x, 0, 0); }
  get zxoi(): V4ui { return new V4ui(this.z, this.x, 0, 1); }
  get zxix(): V4ui { return new V4ui(this.z, this.x, 1, this.x); }
  get zxiy(): V4ui { return new V4ui(this.z, this.x, 1, this.y); }
  get zxiz(): V4ui { return new V4ui(this.z, this.x, 1, this.z); }
  get zxio(): V4ui { return new V4ui(this.z, this.x, 1, 0); }
  get zxii(): V4ui { return new V4ui(this.z, this.x, 1, 1); }
  get zyxx(): V4ui { return new V4ui(this.z, this.y, this.x, this.x); }
  get zyxy(): V4ui { return new V4ui(this.z, this.y, this.x, this.y); }
  get zyxz(): V4ui { return new V4ui(this.z, this.y, this.x, this.z); }
  get zyxo(): V4ui { return new V4ui(this.z, this.y, this.x, 0); }
  get zyxi(): V4ui { return new V4ui(this.z, this.y, this.x, 1); }
  get zyyx(): V4ui { return new V4ui(this.z, this.y, this.y, this.x); }
  get zyyy(): V4ui { return new V4ui(this.z, this.y, this.y, this.y); }
  get zyyz(): V4ui { return new V4ui(this.z, this.y, this.y, this.z); }
  get zyyo(): V4ui { return new V4ui(this.z, this.y, this.y, 0); }
  get zyyi(): V4ui { return new V4ui(this.z, this.y, this.y, 1); }
  get zyzx(): V4ui { return new V4ui(this.z, this.y, this.z, this.x); }
  get zyzy(): V4ui { return new V4ui(this.z, this.y, this.z, this.y); }
  get zyzz(): V4ui { return new V4ui(this.z, this.y, this.z, this.z); }
  get zyzo(): V4ui { return new V4ui(this.z, this.y, this.z, 0); }
  get zyzi(): V4ui { return new V4ui(this.z, this.y, this.z, 1); }
  get zyox(): V4ui { return new V4ui(this.z, this.y, 0, this.x); }
  get zyoy(): V4ui { return new V4ui(this.z, this.y, 0, this.y); }
  get zyoz(): V4ui { return new V4ui(this.z, this.y, 0, this.z); }
  get zyoo(): V4ui { return new V4ui(this.z, this.y, 0, 0); }
  get zyoi(): V4ui { return new V4ui(this.z, this.y, 0, 1); }
  get zyix(): V4ui { return new V4ui(this.z, this.y, 1, this.x); }
  get zyiy(): V4ui { return new V4ui(this.z, this.y, 1, this.y); }
  get zyiz(): V4ui { return new V4ui(this.z, this.y, 1, this.z); }
  get zyio(): V4ui { return new V4ui(this.z, this.y, 1, 0); }
  get zyii(): V4ui { return new V4ui(this.z, this.y, 1, 1); }
  get zzxx(): V4ui { return new V4ui(this.z, this.z, this.x, this.x); }
  get zzxy(): V4ui { return new V4ui(this.z, this.z, this.x, this.y); }
  get zzxz(): V4ui { return new V4ui(this.z, this.z, this.x, this.z); }
  get zzxo(): V4ui { return new V4ui(this.z, this.z, this.x, 0); }
  get zzxi(): V4ui { return new V4ui(this.z, this.z, this.x, 1); }
  get zzyx(): V4ui { return new V4ui(this.z, this.z, this.y, this.x); }
  get zzyy(): V4ui { return new V4ui(this.z, this.z, this.y, this.y); }
  get zzyz(): V4ui { return new V4ui(this.z, this.z, this.y, this.z); }
  get zzyo(): V4ui { return new V4ui(this.z, this.z, this.y, 0); }
  get zzyi(): V4ui { return new V4ui(this.z, this.z, this.y, 1); }
  get zzzx(): V4ui { return new V4ui(this.z, this.z, this.z, this.x); }
  get zzzy(): V4ui { return new V4ui(this.z, this.z, this.z, this.y); }
  get zzzz(): V4ui { return new V4ui(this.z, this.z, this.z, this.z); }
  get zzzo(): V4ui { return new V4ui(this.z, this.z, this.z, 0); }
  get zzzi(): V4ui { return new V4ui(this.z, this.z, this.z, 1); }
  get zzox(): V4ui { return new V4ui(this.z, this.z, 0, this.x); }
  get zzoy(): V4ui { return new V4ui(this.z, this.z, 0, this.y); }
  get zzoz(): V4ui { return new V4ui(this.z, this.z, 0, this.z); }
  get zzoo(): V4ui { return new V4ui(this.z, this.z, 0, 0); }
  get zzoi(): V4ui { return new V4ui(this.z, this.z, 0, 1); }
  get zzix(): V4ui { return new V4ui(this.z, this.z, 1, this.x); }
  get zziy(): V4ui { return new V4ui(this.z, this.z, 1, this.y); }
  get zziz(): V4ui { return new V4ui(this.z, this.z, 1, this.z); }
  get zzio(): V4ui { return new V4ui(this.z, this.z, 1, 0); }
  get zzii(): V4ui { return new V4ui(this.z, this.z, 1, 1); }
  get zoxx(): V4ui { return new V4ui(this.z, 0, this.x, this.x); }
  get zoxy(): V4ui { return new V4ui(this.z, 0, this.x, this.y); }
  get zoxz(): V4ui { return new V4ui(this.z, 0, this.x, this.z); }
  get zoxo(): V4ui { return new V4ui(this.z, 0, this.x, 0); }
  get zoxi(): V4ui { return new V4ui(this.z, 0, this.x, 1); }
  get zoyx(): V4ui { return new V4ui(this.z, 0, this.y, this.x); }
  get zoyy(): V4ui { return new V4ui(this.z, 0, this.y, this.y); }
  get zoyz(): V4ui { return new V4ui(this.z, 0, this.y, this.z); }
  get zoyo(): V4ui { return new V4ui(this.z, 0, this.y, 0); }
  get zoyi(): V4ui { return new V4ui(this.z, 0, this.y, 1); }
  get zozx(): V4ui { return new V4ui(this.z, 0, this.z, this.x); }
  get zozy(): V4ui { return new V4ui(this.z, 0, this.z, this.y); }
  get zozz(): V4ui { return new V4ui(this.z, 0, this.z, this.z); }
  get zozo(): V4ui { return new V4ui(this.z, 0, this.z, 0); }
  get zozi(): V4ui { return new V4ui(this.z, 0, this.z, 1); }
  get zoox(): V4ui { return new V4ui(this.z, 0, 0, this.x); }
  get zooy(): V4ui { return new V4ui(this.z, 0, 0, this.y); }
  get zooz(): V4ui { return new V4ui(this.z, 0, 0, this.z); }
  get zooo(): V4ui { return new V4ui(this.z, 0, 0, 0); }
  get zooi(): V4ui { return new V4ui(this.z, 0, 0, 1); }
  get zoix(): V4ui { return new V4ui(this.z, 0, 1, this.x); }
  get zoiy(): V4ui { return new V4ui(this.z, 0, 1, this.y); }
  get zoiz(): V4ui { return new V4ui(this.z, 0, 1, this.z); }
  get zoio(): V4ui { return new V4ui(this.z, 0, 1, 0); }
  get zoii(): V4ui { return new V4ui(this.z, 0, 1, 1); }
  get zixx(): V4ui { return new V4ui(this.z, 1, this.x, this.x); }
  get zixy(): V4ui { return new V4ui(this.z, 1, this.x, this.y); }
  get zixz(): V4ui { return new V4ui(this.z, 1, this.x, this.z); }
  get zixo(): V4ui { return new V4ui(this.z, 1, this.x, 0); }
  get zixi(): V4ui { return new V4ui(this.z, 1, this.x, 1); }
  get ziyx(): V4ui { return new V4ui(this.z, 1, this.y, this.x); }
  get ziyy(): V4ui { return new V4ui(this.z, 1, this.y, this.y); }
  get ziyz(): V4ui { return new V4ui(this.z, 1, this.y, this.z); }
  get ziyo(): V4ui { return new V4ui(this.z, 1, this.y, 0); }
  get ziyi(): V4ui { return new V4ui(this.z, 1, this.y, 1); }
  get zizx(): V4ui { return new V4ui(this.z, 1, this.z, this.x); }
  get zizy(): V4ui { return new V4ui(this.z, 1, this.z, this.y); }
  get zizz(): V4ui { return new V4ui(this.z, 1, this.z, this.z); }
  get zizo(): V4ui { return new V4ui(this.z, 1, this.z, 0); }
  get zizi(): V4ui { return new V4ui(this.z, 1, this.z, 1); }
  get ziox(): V4ui { return new V4ui(this.z, 1, 0, this.x); }
  get zioy(): V4ui { return new V4ui(this.z, 1, 0, this.y); }
  get zioz(): V4ui { return new V4ui(this.z, 1, 0, this.z); }
  get zioo(): V4ui { return new V4ui(this.z, 1, 0, 0); }
  get zioi(): V4ui { return new V4ui(this.z, 1, 0, 1); }
  get ziix(): V4ui { return new V4ui(this.z, 1, 1, this.x); }
  get ziiy(): V4ui { return new V4ui(this.z, 1, 1, this.y); }
  get ziiz(): V4ui { return new V4ui(this.z, 1, 1, this.z); }
  get ziio(): V4ui { return new V4ui(this.z, 1, 1, 0); }
  get ziii(): V4ui { return new V4ui(this.z, 1, 1, 1); }
  get oxxx(): V4ui { return new V4ui(0, this.x, this.x, this.x); }
  get oxxy(): V4ui { return new V4ui(0, this.x, this.x, this.y); }
  get oxxz(): V4ui { return new V4ui(0, this.x, this.x, this.z); }
  get oxxo(): V4ui { return new V4ui(0, this.x, this.x, 0); }
  get oxxi(): V4ui { return new V4ui(0, this.x, this.x, 1); }
  get oxyx(): V4ui { return new V4ui(0, this.x, this.y, this.x); }
  get oxyy(): V4ui { return new V4ui(0, this.x, this.y, this.y); }
  get oxyz(): V4ui { return new V4ui(0, this.x, this.y, this.z); }
  get oxyo(): V4ui { return new V4ui(0, this.x, this.y, 0); }
  get oxyi(): V4ui { return new V4ui(0, this.x, this.y, 1); }
  get oxzx(): V4ui { return new V4ui(0, this.x, this.z, this.x); }
  get oxzy(): V4ui { return new V4ui(0, this.x, this.z, this.y); }
  get oxzz(): V4ui { return new V4ui(0, this.x, this.z, this.z); }
  get oxzo(): V4ui { return new V4ui(0, this.x, this.z, 0); }
  get oxzi(): V4ui { return new V4ui(0, this.x, this.z, 1); }
  get oxox(): V4ui { return new V4ui(0, this.x, 0, this.x); }
  get oxoy(): V4ui { return new V4ui(0, this.x, 0, this.y); }
  get oxoz(): V4ui { return new V4ui(0, this.x, 0, this.z); }
  get oxoo(): V4ui { return new V4ui(0, this.x, 0, 0); }
  get oxoi(): V4ui { return new V4ui(0, this.x, 0, 1); }
  get oxix(): V4ui { return new V4ui(0, this.x, 1, this.x); }
  get oxiy(): V4ui { return new V4ui(0, this.x, 1, this.y); }
  get oxiz(): V4ui { return new V4ui(0, this.x, 1, this.z); }
  get oxio(): V4ui { return new V4ui(0, this.x, 1, 0); }
  get oxii(): V4ui { return new V4ui(0, this.x, 1, 1); }
  get oyxx(): V4ui { return new V4ui(0, this.y, this.x, this.x); }
  get oyxy(): V4ui { return new V4ui(0, this.y, this.x, this.y); }
  get oyxz(): V4ui { return new V4ui(0, this.y, this.x, this.z); }
  get oyxo(): V4ui { return new V4ui(0, this.y, this.x, 0); }
  get oyxi(): V4ui { return new V4ui(0, this.y, this.x, 1); }
  get oyyx(): V4ui { return new V4ui(0, this.y, this.y, this.x); }
  get oyyy(): V4ui { return new V4ui(0, this.y, this.y, this.y); }
  get oyyz(): V4ui { return new V4ui(0, this.y, this.y, this.z); }
  get oyyo(): V4ui { return new V4ui(0, this.y, this.y, 0); }
  get oyyi(): V4ui { return new V4ui(0, this.y, this.y, 1); }
  get oyzx(): V4ui { return new V4ui(0, this.y, this.z, this.x); }
  get oyzy(): V4ui { return new V4ui(0, this.y, this.z, this.y); }
  get oyzz(): V4ui { return new V4ui(0, this.y, this.z, this.z); }
  get oyzo(): V4ui { return new V4ui(0, this.y, this.z, 0); }
  get oyzi(): V4ui { return new V4ui(0, this.y, this.z, 1); }
  get oyox(): V4ui { return new V4ui(0, this.y, 0, this.x); }
  get oyoy(): V4ui { return new V4ui(0, this.y, 0, this.y); }
  get oyoz(): V4ui { return new V4ui(0, this.y, 0, this.z); }
  get oyoo(): V4ui { return new V4ui(0, this.y, 0, 0); }
  get oyoi(): V4ui { return new V4ui(0, this.y, 0, 1); }
  get oyix(): V4ui { return new V4ui(0, this.y, 1, this.x); }
  get oyiy(): V4ui { return new V4ui(0, this.y, 1, this.y); }
  get oyiz(): V4ui { return new V4ui(0, this.y, 1, this.z); }
  get oyio(): V4ui { return new V4ui(0, this.y, 1, 0); }
  get oyii(): V4ui { return new V4ui(0, this.y, 1, 1); }
  get ozxx(): V4ui { return new V4ui(0, this.z, this.x, this.x); }
  get ozxy(): V4ui { return new V4ui(0, this.z, this.x, this.y); }
  get ozxz(): V4ui { return new V4ui(0, this.z, this.x, this.z); }
  get ozxo(): V4ui { return new V4ui(0, this.z, this.x, 0); }
  get ozxi(): V4ui { return new V4ui(0, this.z, this.x, 1); }
  get ozyx(): V4ui { return new V4ui(0, this.z, this.y, this.x); }
  get ozyy(): V4ui { return new V4ui(0, this.z, this.y, this.y); }
  get ozyz(): V4ui { return new V4ui(0, this.z, this.y, this.z); }
  get ozyo(): V4ui { return new V4ui(0, this.z, this.y, 0); }
  get ozyi(): V4ui { return new V4ui(0, this.z, this.y, 1); }
  get ozzx(): V4ui { return new V4ui(0, this.z, this.z, this.x); }
  get ozzy(): V4ui { return new V4ui(0, this.z, this.z, this.y); }
  get ozzz(): V4ui { return new V4ui(0, this.z, this.z, this.z); }
  get ozzo(): V4ui { return new V4ui(0, this.z, this.z, 0); }
  get ozzi(): V4ui { return new V4ui(0, this.z, this.z, 1); }
  get ozox(): V4ui { return new V4ui(0, this.z, 0, this.x); }
  get ozoy(): V4ui { return new V4ui(0, this.z, 0, this.y); }
  get ozoz(): V4ui { return new V4ui(0, this.z, 0, this.z); }
  get ozoo(): V4ui { return new V4ui(0, this.z, 0, 0); }
  get ozoi(): V4ui { return new V4ui(0, this.z, 0, 1); }
  get ozix(): V4ui { return new V4ui(0, this.z, 1, this.x); }
  get oziy(): V4ui { return new V4ui(0, this.z, 1, this.y); }
  get oziz(): V4ui { return new V4ui(0, this.z, 1, this.z); }
  get ozio(): V4ui { return new V4ui(0, this.z, 1, 0); }
  get ozii(): V4ui { return new V4ui(0, this.z, 1, 1); }
  get ooxx(): V4ui { return new V4ui(0, 0, this.x, this.x); }
  get ooxy(): V4ui { return new V4ui(0, 0, this.x, this.y); }
  get ooxz(): V4ui { return new V4ui(0, 0, this.x, this.z); }
  get ooxo(): V4ui { return new V4ui(0, 0, this.x, 0); }
  get ooxi(): V4ui { return new V4ui(0, 0, this.x, 1); }
  get ooyx(): V4ui { return new V4ui(0, 0, this.y, this.x); }
  get ooyy(): V4ui { return new V4ui(0, 0, this.y, this.y); }
  get ooyz(): V4ui { return new V4ui(0, 0, this.y, this.z); }
  get ooyo(): V4ui { return new V4ui(0, 0, this.y, 0); }
  get ooyi(): V4ui { return new V4ui(0, 0, this.y, 1); }
  get oozx(): V4ui { return new V4ui(0, 0, this.z, this.x); }
  get oozy(): V4ui { return new V4ui(0, 0, this.z, this.y); }
  get oozz(): V4ui { return new V4ui(0, 0, this.z, this.z); }
  get oozo(): V4ui { return new V4ui(0, 0, this.z, 0); }
  get oozi(): V4ui { return new V4ui(0, 0, this.z, 1); }
  get ooox(): V4ui { return new V4ui(0, 0, 0, this.x); }
  get oooy(): V4ui { return new V4ui(0, 0, 0, this.y); }
  get oooz(): V4ui { return new V4ui(0, 0, 0, this.z); }
  get ooix(): V4ui { return new V4ui(0, 0, 1, this.x); }
  get ooiy(): V4ui { return new V4ui(0, 0, 1, this.y); }
  get ooiz(): V4ui { return new V4ui(0, 0, 1, this.z); }
  get oixx(): V4ui { return new V4ui(0, 1, this.x, this.x); }
  get oixy(): V4ui { return new V4ui(0, 1, this.x, this.y); }
  get oixz(): V4ui { return new V4ui(0, 1, this.x, this.z); }
  get oixo(): V4ui { return new V4ui(0, 1, this.x, 0); }
  get oixi(): V4ui { return new V4ui(0, 1, this.x, 1); }
  get oiyx(): V4ui { return new V4ui(0, 1, this.y, this.x); }
  get oiyy(): V4ui { return new V4ui(0, 1, this.y, this.y); }
  get oiyz(): V4ui { return new V4ui(0, 1, this.y, this.z); }
  get oiyo(): V4ui { return new V4ui(0, 1, this.y, 0); }
  get oiyi(): V4ui { return new V4ui(0, 1, this.y, 1); }
  get oizx(): V4ui { return new V4ui(0, 1, this.z, this.x); }
  get oizy(): V4ui { return new V4ui(0, 1, this.z, this.y); }
  get oizz(): V4ui { return new V4ui(0, 1, this.z, this.z); }
  get oizo(): V4ui { return new V4ui(0, 1, this.z, 0); }
  get oizi(): V4ui { return new V4ui(0, 1, this.z, 1); }
  get oiox(): V4ui { return new V4ui(0, 1, 0, this.x); }
  get oioy(): V4ui { return new V4ui(0, 1, 0, this.y); }
  get oioz(): V4ui { return new V4ui(0, 1, 0, this.z); }
  get oiix(): V4ui { return new V4ui(0, 1, 1, this.x); }
  get oiiy(): V4ui { return new V4ui(0, 1, 1, this.y); }
  get oiiz(): V4ui { return new V4ui(0, 1, 1, this.z); }
  get ixxx(): V4ui { return new V4ui(1, this.x, this.x, this.x); }
  get ixxy(): V4ui { return new V4ui(1, this.x, this.x, this.y); }
  get ixxz(): V4ui { return new V4ui(1, this.x, this.x, this.z); }
  get ixxo(): V4ui { return new V4ui(1, this.x, this.x, 0); }
  get ixxi(): V4ui { return new V4ui(1, this.x, this.x, 1); }
  get ixyx(): V4ui { return new V4ui(1, this.x, this.y, this.x); }
  get ixyy(): V4ui { return new V4ui(1, this.x, this.y, this.y); }
  get ixyz(): V4ui { return new V4ui(1, this.x, this.y, this.z); }
  get ixyo(): V4ui { return new V4ui(1, this.x, this.y, 0); }
  get ixyi(): V4ui { return new V4ui(1, this.x, this.y, 1); }
  get ixzx(): V4ui { return new V4ui(1, this.x, this.z, this.x); }
  get ixzy(): V4ui { return new V4ui(1, this.x, this.z, this.y); }
  get ixzz(): V4ui { return new V4ui(1, this.x, this.z, this.z); }
  get ixzo(): V4ui { return new V4ui(1, this.x, this.z, 0); }
  get ixzi(): V4ui { return new V4ui(1, this.x, this.z, 1); }
  get ixox(): V4ui { return new V4ui(1, this.x, 0, this.x); }
  get ixoy(): V4ui { return new V4ui(1, this.x, 0, this.y); }
  get ixoz(): V4ui { return new V4ui(1, this.x, 0, this.z); }
  get ixoo(): V4ui { return new V4ui(1, this.x, 0, 0); }
  get ixoi(): V4ui { return new V4ui(1, this.x, 0, 1); }
  get ixix(): V4ui { return new V4ui(1, this.x, 1, this.x); }
  get ixiy(): V4ui { return new V4ui(1, this.x, 1, this.y); }
  get ixiz(): V4ui { return new V4ui(1, this.x, 1, this.z); }
  get ixio(): V4ui { return new V4ui(1, this.x, 1, 0); }
  get ixii(): V4ui { return new V4ui(1, this.x, 1, 1); }
  get iyxx(): V4ui { return new V4ui(1, this.y, this.x, this.x); }
  get iyxy(): V4ui { return new V4ui(1, this.y, this.x, this.y); }
  get iyxz(): V4ui { return new V4ui(1, this.y, this.x, this.z); }
  get iyxo(): V4ui { return new V4ui(1, this.y, this.x, 0); }
  get iyxi(): V4ui { return new V4ui(1, this.y, this.x, 1); }
  get iyyx(): V4ui { return new V4ui(1, this.y, this.y, this.x); }
  get iyyy(): V4ui { return new V4ui(1, this.y, this.y, this.y); }
  get iyyz(): V4ui { return new V4ui(1, this.y, this.y, this.z); }
  get iyyo(): V4ui { return new V4ui(1, this.y, this.y, 0); }
  get iyyi(): V4ui { return new V4ui(1, this.y, this.y, 1); }
  get iyzx(): V4ui { return new V4ui(1, this.y, this.z, this.x); }
  get iyzy(): V4ui { return new V4ui(1, this.y, this.z, this.y); }
  get iyzz(): V4ui { return new V4ui(1, this.y, this.z, this.z); }
  get iyzo(): V4ui { return new V4ui(1, this.y, this.z, 0); }
  get iyzi(): V4ui { return new V4ui(1, this.y, this.z, 1); }
  get iyox(): V4ui { return new V4ui(1, this.y, 0, this.x); }
  get iyoy(): V4ui { return new V4ui(1, this.y, 0, this.y); }
  get iyoz(): V4ui { return new V4ui(1, this.y, 0, this.z); }
  get iyoo(): V4ui { return new V4ui(1, this.y, 0, 0); }
  get iyoi(): V4ui { return new V4ui(1, this.y, 0, 1); }
  get iyix(): V4ui { return new V4ui(1, this.y, 1, this.x); }
  get iyiy(): V4ui { return new V4ui(1, this.y, 1, this.y); }
  get iyiz(): V4ui { return new V4ui(1, this.y, 1, this.z); }
  get iyio(): V4ui { return new V4ui(1, this.y, 1, 0); }
  get iyii(): V4ui { return new V4ui(1, this.y, 1, 1); }
  get izxx(): V4ui { return new V4ui(1, this.z, this.x, this.x); }
  get izxy(): V4ui { return new V4ui(1, this.z, this.x, this.y); }
  get izxz(): V4ui { return new V4ui(1, this.z, this.x, this.z); }
  get izxo(): V4ui { return new V4ui(1, this.z, this.x, 0); }
  get izxi(): V4ui { return new V4ui(1, this.z, this.x, 1); }
  get izyx(): V4ui { return new V4ui(1, this.z, this.y, this.x); }
  get izyy(): V4ui { return new V4ui(1, this.z, this.y, this.y); }
  get izyz(): V4ui { return new V4ui(1, this.z, this.y, this.z); }
  get izyo(): V4ui { return new V4ui(1, this.z, this.y, 0); }
  get izyi(): V4ui { return new V4ui(1, this.z, this.y, 1); }
  get izzx(): V4ui { return new V4ui(1, this.z, this.z, this.x); }
  get izzy(): V4ui { return new V4ui(1, this.z, this.z, this.y); }
  get izzz(): V4ui { return new V4ui(1, this.z, this.z, this.z); }
  get izzo(): V4ui { return new V4ui(1, this.z, this.z, 0); }
  get izzi(): V4ui { return new V4ui(1, this.z, this.z, 1); }
  get izox(): V4ui { return new V4ui(1, this.z, 0, this.x); }
  get izoy(): V4ui { return new V4ui(1, this.z, 0, this.y); }
  get izoz(): V4ui { return new V4ui(1, this.z, 0, this.z); }
  get izoo(): V4ui { return new V4ui(1, this.z, 0, 0); }
  get izoi(): V4ui { return new V4ui(1, this.z, 0, 1); }
  get izix(): V4ui { return new V4ui(1, this.z, 1, this.x); }
  get iziy(): V4ui { return new V4ui(1, this.z, 1, this.y); }
  get iziz(): V4ui { return new V4ui(1, this.z, 1, this.z); }
  get izio(): V4ui { return new V4ui(1, this.z, 1, 0); }
  get izii(): V4ui { return new V4ui(1, this.z, 1, 1); }
  get ioxx(): V4ui { return new V4ui(1, 0, this.x, this.x); }
  get ioxy(): V4ui { return new V4ui(1, 0, this.x, this.y); }
  get ioxz(): V4ui { return new V4ui(1, 0, this.x, this.z); }
  get ioxo(): V4ui { return new V4ui(1, 0, this.x, 0); }
  get ioxi(): V4ui { return new V4ui(1, 0, this.x, 1); }
  get ioyx(): V4ui { return new V4ui(1, 0, this.y, this.x); }
  get ioyy(): V4ui { return new V4ui(1, 0, this.y, this.y); }
  get ioyz(): V4ui { return new V4ui(1, 0, this.y, this.z); }
  get ioyo(): V4ui { return new V4ui(1, 0, this.y, 0); }
  get ioyi(): V4ui { return new V4ui(1, 0, this.y, 1); }
  get iozx(): V4ui { return new V4ui(1, 0, this.z, this.x); }
  get iozy(): V4ui { return new V4ui(1, 0, this.z, this.y); }
  get iozz(): V4ui { return new V4ui(1, 0, this.z, this.z); }
  get iozo(): V4ui { return new V4ui(1, 0, this.z, 0); }
  get iozi(): V4ui { return new V4ui(1, 0, this.z, 1); }
  get ioox(): V4ui { return new V4ui(1, 0, 0, this.x); }
  get iooy(): V4ui { return new V4ui(1, 0, 0, this.y); }
  get iooz(): V4ui { return new V4ui(1, 0, 0, this.z); }
  get ioix(): V4ui { return new V4ui(1, 0, 1, this.x); }
  get ioiy(): V4ui { return new V4ui(1, 0, 1, this.y); }
  get ioiz(): V4ui { return new V4ui(1, 0, 1, this.z); }
  get iixx(): V4ui { return new V4ui(1, 1, this.x, this.x); }
  get iixy(): V4ui { return new V4ui(1, 1, this.x, this.y); }
  get iixz(): V4ui { return new V4ui(1, 1, this.x, this.z); }
  get iixo(): V4ui { return new V4ui(1, 1, this.x, 0); }
  get iixi(): V4ui { return new V4ui(1, 1, this.x, 1); }
  get iiyx(): V4ui { return new V4ui(1, 1, this.y, this.x); }
  get iiyy(): V4ui { return new V4ui(1, 1, this.y, this.y); }
  get iiyz(): V4ui { return new V4ui(1, 1, this.y, this.z); }
  get iiyo(): V4ui { return new V4ui(1, 1, this.y, 0); }
  get iiyi(): V4ui { return new V4ui(1, 1, this.y, 1); }
  get iizx(): V4ui { return new V4ui(1, 1, this.z, this.x); }
  get iizy(): V4ui { return new V4ui(1, 1, this.z, this.y); }
  get iizz(): V4ui { return new V4ui(1, 1, this.z, this.z); }
  get iizo(): V4ui { return new V4ui(1, 1, this.z, 0); }
  get iizi(): V4ui { return new V4ui(1, 1, this.z, 1); }
  get iiox(): V4ui { return new V4ui(1, 1, 0, this.x); }
  get iioy(): V4ui { return new V4ui(1, 1, 0, this.y); }
  get iioz(): V4ui { return new V4ui(1, 1, 0, this.z); }
  get iiix(): V4ui { return new V4ui(1, 1, 1, this.x); }
  get iiiy(): V4ui { return new V4ui(1, 1, 1, this.y); }
  get iiiz(): V4ui { return new V4ui(1, 1, 1, this.z); }
  static get ooo(): V3ui { return new V3ui(0, 0, 0); }
  static get ooi(): V3ui { return new V3ui(0, 0, 1); }
  static get oio(): V3ui { return new V3ui(0, 1, 0); }
  static get oii(): V3ui { return new V3ui(0, 1, 1); }
  static get ioo(): V3ui { return new V3ui(1, 0, 0); }
  static get ioi(): V3ui { return new V3ui(1, 0, 1); }
  static get iio(): V3ui { return new V3ui(1, 1, 0); }
  static get iii(): V3ui { return new V3ui(1, 1, 1); }
  get p_X(): number { return this.x; }
  get p_Y(): number { return this.y; }
  get p_Z(): number { return this.z; }
  get majorDim(): number { return ((a) => a.indexOf(Math.max(...a)))([this.x, this.y, this.z]); }
  get minorDim(): number { return ((a) => a.indexOf(Math.min(...a)))([this.x, this.y, this.z]); }
  get minElement(): number { return Math.min(this.x, this.y, this.z); }
  get maxElement(): number { return Math.max(this.x, this.y, this.z); }
  static get maxValue(): V3ui { return new V3ui(4294967295, 4294967295, 4294967295); }
  static get minValue(): V3ui { return new V3ui(0, 0, 0); }
  static get xAxis(): V3ui { return new V3ui(1, 0, 0); }
  static get yAxis(): V3ui { return new V3ui(0, 1, 0); }
  static get zAxis(): V3ui { return new V3ui(0, 0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z)); }
  get normalized(): V3d { return ((l) => { if (l === 0) return new V3d(0, 0, 0); const s = 1 / l; return new V3d(this.x * s, this.y * s, this.z * s); })(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z)); }
  get dim(): number { return 3; }
  static get dimension(): number { return 3; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3l(): V3l { return new V3l(this.x, this.y, this.z); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), 0); }
  toV4l(): V4l { return new V4l(this.x, this.y, this.z, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  static fromV3i(v: V3i): V3ui { return new V3ui(v); }
  static fromV3l(v: V3l): V3ui { return new V3ui(v); }
  static fromV3f(v: V3f): V3ui { return new V3ui(v); }
  static fromV3d(v: V3d): V3ui { return new V3ui(v); }
  static linearInterp(...a: unknown[]): V3ui { return new V3ui(((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 0))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 1))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 2)))); }
  static min(...a: unknown[]): V3ui { return new V3ui((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static max(...a: unknown[]): V3ui { return new V3ui((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static saturate(v: V3ui): V3ui { return new V3ui(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z))); }
  set(x: number, y: number, z: number): void { return (this.x = x, this.y = y, this.z = z, undefined); }
  getValueAt(index: number): number { return this._data[index]!; }
  clampExcl(...a: unknown[]): V3ui { return new V3ui((F.clampExcl as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampExcl as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampExcl as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  clampWrap(...a: unknown[]): V3ui { return new V3ui((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  saturate(): V3ui { return new V3ui(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z))); }
  sqrt(): V3d { return new V3d(Math.sqrt(this.x), Math.sqrt(this.y), Math.sqrt(this.z)); }
  cbrt(): V3d { return new V3d(Math.cbrt(this.x), Math.cbrt(this.y), Math.cbrt(this.z)); }
  square(): V3ui { return new V3ui((this.x * this.x), (this.y * this.y), (this.z * this.z)); }
  pown(...a: unknown[]): V3ui { return new V3ui((F.pownUInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pownUInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pownUInt as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  pow(e: number | V3f | V3d): V3f | V3d { return e instanceof V3f ? new V3f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1))), Math.fround(Math.pow(this.z, comp(e, 2)))) : new V3d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1)), Math.pow(this.z, comp(e, 2))); }
  power(e: number | V3f | V3d): V3f | V3d { return e instanceof V3f ? new V3f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1))), Math.fround(Math.pow(this.z, comp(e, 2)))) : new V3d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1)), Math.pow(this.z, comp(e, 2))); }
  exp(): V3d { return new V3d(Math.exp(this.x), Math.exp(this.y), Math.exp(this.z)); }
  log(base?: number): V3d { return new V3d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base)), (base === undefined ? Math.log(this.z) : Math.log(this.z) / Math.log(base))); }
  log2(): V3d { return new V3d(Math.log2(this.x), Math.log2(this.y), Math.log2(this.z)); }
  log2Int(...a: unknown[]): V3i { return new V3i((F.log2IntOfInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2IntOfInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2IntOfInt as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  log10(): V3d { return new V3d(Math.log10(this.x), Math.log10(this.y), Math.log10(this.z)); }
  step(...a: unknown[]): V3ui { return new V3ui((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  invLerp(...a: unknown[]): V3d { return new V3d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.invLerp as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  greatestCommonDivisor(...a: unknown[]): V3ui { return new V3ui((F.greatestCommonDivisor as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  leastCommonMultiple(...a: unknown[]): V3ui { return new V3ui((F.leastCommonMultiple as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.leastCommonMultiple as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.leastCommonMultiple as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))); }
  isTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon; }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p), 1 / p); }
  distance1(o: V3ui): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z); }
  distanceMax(o: V3ui): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  distanceMin(o: V3ui): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  distanceToLine(p0: V3ui, p1: V3ui): number { return lineDistance(this._data, p0._data, p1._data, false); }
  distanceToInfiniteLine(p0: V3ui, p1: V3ui): number { return lineDistance(this._data, p0._data, p1._data, true); }
  allSmaller(o: V3ui | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)) && (this.z < (typeof o === "number" ? o : o.z)); }
  anySmaller(o: V3ui | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)) || (this.z < (typeof o === "number" ? o : o.z)); }
  allGreater(o: V3ui | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)) && (this.z > (typeof o === "number" ? o : o.z)); }
  anyGreater(o: V3ui | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)) || (this.z > (typeof o === "number" ? o : o.z)); }
  allSmallerOrEqual(o: V3ui | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)) && (this.z <= (typeof o === "number" ? o : o.z)); }
  anySmallerOrEqual(o: V3ui | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)) || (this.z <= (typeof o === "number" ? o : o.z)); }
  allGreaterOrEqual(o: V3ui | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)) && (this.z >= (typeof o === "number" ? o : o.z)); }
  anyGreaterOrEqual(o: V3ui | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)) || (this.z >= (typeof o === "number" ? o : o.z)); }
  allEqual(o: V3ui | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)) && (this.z === (typeof o === "number" ? o : o.z)); }
  anyEqual(o: V3ui | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)) || (this.z === (typeof o === "number" ? o : o.z)); }
  allDifferent(o: V3ui | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)) && (this.z !== (typeof o === "number" ? o : o.z)); }
  anyDifferent(o: V3ui | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)) || (this.z !== (typeof o === "number" ? o : o.z)); }
  lexicalCompare(o: V3ui): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : this.z < o.z ? -1 : this.z > o.z ? 1 : 0; }
  anyTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon || Math.abs(this.z) < epsilon; }
  allTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon; }
  static { const p = V3ui.prototype as any;
    p.clamp = function (this: V3ui, a: unknown, b: unknown) { return new V3ui((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z)); };
    p.min = function (this: V3ui, ...a: unknown[]) { const all = a.flat(); return new V3ui(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2)))); };
    p.max = function (this: V3ui, ...a: unknown[]) { const all = a.flat(); return new V3ui(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2)))); };
    { const own = p.equals; p.equals = function (this: V3ui, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o && this.z === o : own.call(this, o); }; }
    { const own = p.distance; p.distance = function (this: V3ui, o: V3ui, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power) + Math.pow(Math.abs(this.z - o.z), power), 1 / power); }; }
  }
  static "+"(a: V3ui, b: V3ui): V3ui;
  static "+"(a: V3ui, b: number): V3ui;
  static "+"(a: number, b: V3ui): V3ui;
  static "+"(a: any, b?: any): V3ui {
    if (typeof a === "number") return new V3ui(a + b.x, a + b.y, a + b.z);
    if (typeof b === "number") return new V3ui(a.x + b, a.y + b, a.z + b);
    return a.add(b);
  }
  static "-"(a: V3ui, b: V3ui): V3ui;
  static "-"(a: V3ui, b: number): V3ui;
  static "-"(a: number, b: V3ui): V3ui;
  static "-"(a: V3ui): V3ui;
  static "-"(a: any, b?: any): V3ui {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V3ui(a - b.x, a - b.y, a - b.z);
    if (typeof b === "number") return new V3ui(a.x - b, a.y - b, a.z - b);
    return a.sub(b);
  }
  static "*"(a: V3ui, b: V3ui): V3ui;
  static "*"(a: V3ui, b: number): V3ui;
  static "*"(a: number, b: V3ui): V3ui;
  static "*"(a: any, b?: any): V3ui {
    if (typeof a === "number") return new V3ui(a * b.x, a * b.y, a * b.z);
    return a.mul(b);
  }
  static "/"(a: V3ui, b: V3ui): V3ui;
  static "/"(a: V3ui, b: number): V3ui;
  static "/"(a: number, b: V3ui): V3ui;
  static "/"(a: any, b?: any): V3ui {
    if (typeof a === "number") return new V3ui(Math.trunc(a / b.x), Math.trunc(a / b.y), Math.trunc(a / b.z));
    return a.div(b);
  }
  static "%"(a: V3ui, b: V3ui): V3ui;
  static "%"(a: V3ui, b: number): V3ui;
  static "%"(a: number, b: V3ui): V3ui;
  static "%"(a: any, b?: any): V3ui {
    if (typeof a === "number") return new V3ui(a % b.x, a % b.y, a % b.z);
    return a.mod(b);
  }
  static "&"(a: V3ui, b: V3ui): V3ui;
  static "&"(a: V3ui, b: number): V3ui;
  static "&"(a: number, b: V3ui): V3ui;
  static "&"(a: any, b: any): V3ui { return typeof a === "number" ? b.bitAnd(a) : a.bitAnd(b); }
  static "|"(a: V3ui, b: V3ui): V3ui;
  static "|"(a: V3ui, b: number): V3ui;
  static "|"(a: number, b: V3ui): V3ui;
  static "|"(a: any, b: any): V3ui { return typeof a === "number" ? b.bitOr(a) : a.bitOr(b); }
  static "^"(a: V3ui, b: V3ui): V3ui;
  static "^"(a: V3ui, b: number): V3ui;
  static "^"(a: number, b: V3ui): V3ui;
  static "^"(a: any, b: any): V3ui { return typeof a === "number" ? b.bitXor(a) : a.bitXor(b); }
  static "<<"(a: V3ui, b: number): V3ui { return a.shiftLeft(b); }
  static ">>"(a: V3ui, b: number): V3ui { return a.shiftRight(b); }
  static "~"(a: V3ui): V3ui { return a.bitNot(); }
  // </generated>
}
