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
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V4i } from "./v4i.js";
import { V3d } from "./v3d.js";
import { V2l } from "./v2l.js";
import { V2f } from "./v2f.js";
import { V2d } from "./v2d.js";
import { V3l } from "./v3l.js";
import { V3f } from "./v3f.js";
import { V4l } from "./v4l.js";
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
  get xx(): V2i { return new V2i(this.x, this.x); }
  get xy(): V2i { return new V2i(this.x, this.y); }
  get xz(): V2i { return new V2i(this.x, this.z); }
  get xo(): V2i { return new V2i(this.x, 0); }
  get xi(): V2i { return new V2i(this.x, 1); }
  get yx(): V2i { return new V2i(this.y, this.x); }
  get yy(): V2i { return new V2i(this.y, this.y); }
  get yz(): V2i { return new V2i(this.y, this.z); }
  get yo(): V2i { return new V2i(this.y, 0); }
  get yi(): V2i { return new V2i(this.y, 1); }
  get zx(): V2i { return new V2i(this.z, this.x); }
  get zy(): V2i { return new V2i(this.z, this.y); }
  get zz(): V2i { return new V2i(this.z, this.z); }
  get zo(): V2i { return new V2i(this.z, 0); }
  get zi(): V2i { return new V2i(this.z, 1); }
  get ox(): V2i { return new V2i(0, this.x); }
  get oy(): V2i { return new V2i(0, this.y); }
  get oz(): V2i { return new V2i(0, this.z); }
  get ix(): V2i { return new V2i(1, this.x); }
  get iy(): V2i { return new V2i(1, this.y); }
  get iz(): V2i { return new V2i(1, this.z); }
  get xn(): V2i { return new V2i(this.x, -1); }
  get yn(): V2i { return new V2i(this.y, -1); }
  get zn(): V2i { return new V2i(this.z, -1); }
  get nx(): V2i { return new V2i(-1, this.x); }
  get ny(): V2i { return new V2i(-1, this.y); }
  get nz(): V2i { return new V2i(-1, this.z); }
  get xxx(): V3i { return new V3i(this.x, this.x, this.x); }
  get xxy(): V3i { return new V3i(this.x, this.x, this.y); }
  get xxz(): V3i { return new V3i(this.x, this.x, this.z); }
  get xxo(): V3i { return new V3i(this.x, this.x, 0); }
  get xxi(): V3i { return new V3i(this.x, this.x, 1); }
  get xyx(): V3i { return new V3i(this.x, this.y, this.x); }
  get xyy(): V3i { return new V3i(this.x, this.y, this.y); }
  get xyz(): V3i { return new V3i(this.x, this.y, this.z); }
  get xyo(): V3i { return new V3i(this.x, this.y, 0); }
  get xyi(): V3i { return new V3i(this.x, this.y, 1); }
  get xzx(): V3i { return new V3i(this.x, this.z, this.x); }
  get xzy(): V3i { return new V3i(this.x, this.z, this.y); }
  get xzz(): V3i { return new V3i(this.x, this.z, this.z); }
  get xzo(): V3i { return new V3i(this.x, this.z, 0); }
  get xzi(): V3i { return new V3i(this.x, this.z, 1); }
  get xox(): V3i { return new V3i(this.x, 0, this.x); }
  get xoy(): V3i { return new V3i(this.x, 0, this.y); }
  get xoz(): V3i { return new V3i(this.x, 0, this.z); }
  get xoo(): V3i { return new V3i(this.x, 0, 0); }
  get xoi(): V3i { return new V3i(this.x, 0, 1); }
  get xix(): V3i { return new V3i(this.x, 1, this.x); }
  get xiy(): V3i { return new V3i(this.x, 1, this.y); }
  get xiz(): V3i { return new V3i(this.x, 1, this.z); }
  get xio(): V3i { return new V3i(this.x, 1, 0); }
  get xii(): V3i { return new V3i(this.x, 1, 1); }
  get yxx(): V3i { return new V3i(this.y, this.x, this.x); }
  get yxy(): V3i { return new V3i(this.y, this.x, this.y); }
  get yxz(): V3i { return new V3i(this.y, this.x, this.z); }
  get yxo(): V3i { return new V3i(this.y, this.x, 0); }
  get yxi(): V3i { return new V3i(this.y, this.x, 1); }
  get yyx(): V3i { return new V3i(this.y, this.y, this.x); }
  get yyy(): V3i { return new V3i(this.y, this.y, this.y); }
  get yyz(): V3i { return new V3i(this.y, this.y, this.z); }
  get yyo(): V3i { return new V3i(this.y, this.y, 0); }
  get yyi(): V3i { return new V3i(this.y, this.y, 1); }
  get yzx(): V3i { return new V3i(this.y, this.z, this.x); }
  get yzy(): V3i { return new V3i(this.y, this.z, this.y); }
  get yzz(): V3i { return new V3i(this.y, this.z, this.z); }
  get yzo(): V3i { return new V3i(this.y, this.z, 0); }
  get yzi(): V3i { return new V3i(this.y, this.z, 1); }
  get yox(): V3i { return new V3i(this.y, 0, this.x); }
  get yoy(): V3i { return new V3i(this.y, 0, this.y); }
  get yoz(): V3i { return new V3i(this.y, 0, this.z); }
  get yoo(): V3i { return new V3i(this.y, 0, 0); }
  get yoi(): V3i { return new V3i(this.y, 0, 1); }
  get yix(): V3i { return new V3i(this.y, 1, this.x); }
  get yiy(): V3i { return new V3i(this.y, 1, this.y); }
  get yiz(): V3i { return new V3i(this.y, 1, this.z); }
  get yio(): V3i { return new V3i(this.y, 1, 0); }
  get yii(): V3i { return new V3i(this.y, 1, 1); }
  get zxx(): V3i { return new V3i(this.z, this.x, this.x); }
  get zxy(): V3i { return new V3i(this.z, this.x, this.y); }
  get zxz(): V3i { return new V3i(this.z, this.x, this.z); }
  get zxo(): V3i { return new V3i(this.z, this.x, 0); }
  get zxi(): V3i { return new V3i(this.z, this.x, 1); }
  get zyx(): V3i { return new V3i(this.z, this.y, this.x); }
  get zyy(): V3i { return new V3i(this.z, this.y, this.y); }
  get zyz(): V3i { return new V3i(this.z, this.y, this.z); }
  get zyo(): V3i { return new V3i(this.z, this.y, 0); }
  get zyi(): V3i { return new V3i(this.z, this.y, 1); }
  get zzx(): V3i { return new V3i(this.z, this.z, this.x); }
  get zzy(): V3i { return new V3i(this.z, this.z, this.y); }
  get zzz(): V3i { return new V3i(this.z, this.z, this.z); }
  get zzo(): V3i { return new V3i(this.z, this.z, 0); }
  get zzi(): V3i { return new V3i(this.z, this.z, 1); }
  get zox(): V3i { return new V3i(this.z, 0, this.x); }
  get zoy(): V3i { return new V3i(this.z, 0, this.y); }
  get zoz(): V3i { return new V3i(this.z, 0, this.z); }
  get zoo(): V3i { return new V3i(this.z, 0, 0); }
  get zoi(): V3i { return new V3i(this.z, 0, 1); }
  get zix(): V3i { return new V3i(this.z, 1, this.x); }
  get ziy(): V3i { return new V3i(this.z, 1, this.y); }
  get ziz(): V3i { return new V3i(this.z, 1, this.z); }
  get zio(): V3i { return new V3i(this.z, 1, 0); }
  get zii(): V3i { return new V3i(this.z, 1, 1); }
  get oxx(): V3i { return new V3i(0, this.x, this.x); }
  get oxy(): V3i { return new V3i(0, this.x, this.y); }
  get oxz(): V3i { return new V3i(0, this.x, this.z); }
  get oxo(): V3i { return new V3i(0, this.x, 0); }
  get oxi(): V3i { return new V3i(0, this.x, 1); }
  get oyx(): V3i { return new V3i(0, this.y, this.x); }
  get oyy(): V3i { return new V3i(0, this.y, this.y); }
  get oyz(): V3i { return new V3i(0, this.y, this.z); }
  get oyo(): V3i { return new V3i(0, this.y, 0); }
  get oyi(): V3i { return new V3i(0, this.y, 1); }
  get ozx(): V3i { return new V3i(0, this.z, this.x); }
  get ozy(): V3i { return new V3i(0, this.z, this.y); }
  get ozz(): V3i { return new V3i(0, this.z, this.z); }
  get ozo(): V3i { return new V3i(0, this.z, 0); }
  get ozi(): V3i { return new V3i(0, this.z, 1); }
  get oox(): V3i { return new V3i(0, 0, this.x); }
  get ooy(): V3i { return new V3i(0, 0, this.y); }
  get ooz(): V3i { return new V3i(0, 0, this.z); }
  get oix(): V3i { return new V3i(0, 1, this.x); }
  get oiy(): V3i { return new V3i(0, 1, this.y); }
  get oiz(): V3i { return new V3i(0, 1, this.z); }
  get ixx(): V3i { return new V3i(1, this.x, this.x); }
  get ixy(): V3i { return new V3i(1, this.x, this.y); }
  get ixz(): V3i { return new V3i(1, this.x, this.z); }
  get ixo(): V3i { return new V3i(1, this.x, 0); }
  get ixi(): V3i { return new V3i(1, this.x, 1); }
  get iyx(): V3i { return new V3i(1, this.y, this.x); }
  get iyy(): V3i { return new V3i(1, this.y, this.y); }
  get iyz(): V3i { return new V3i(1, this.y, this.z); }
  get iyo(): V3i { return new V3i(1, this.y, 0); }
  get iyi(): V3i { return new V3i(1, this.y, 1); }
  get izx(): V3i { return new V3i(1, this.z, this.x); }
  get izy(): V3i { return new V3i(1, this.z, this.y); }
  get izz(): V3i { return new V3i(1, this.z, this.z); }
  get izo(): V3i { return new V3i(1, this.z, 0); }
  get izi(): V3i { return new V3i(1, this.z, 1); }
  get iox(): V3i { return new V3i(1, 0, this.x); }
  get ioy(): V3i { return new V3i(1, 0, this.y); }
  get ioz(): V3i { return new V3i(1, 0, this.z); }
  get iix(): V3i { return new V3i(1, 1, this.x); }
  get iiy(): V3i { return new V3i(1, 1, this.y); }
  get iiz(): V3i { return new V3i(1, 1, this.z); }
  get xxn(): V3i { return new V3i(this.x, this.x, -1); }
  get xyn(): V3i { return new V3i(this.x, this.y, -1); }
  get xzn(): V3i { return new V3i(this.x, this.z, -1); }
  get xnx(): V3i { return new V3i(this.x, -1, this.x); }
  get xny(): V3i { return new V3i(this.x, -1, this.y); }
  get xnz(): V3i { return new V3i(this.x, -1, this.z); }
  get xnn(): V3i { return new V3i(this.x, -1, -1); }
  get xno(): V3i { return new V3i(this.x, -1, 0); }
  get xnp(): V3i { return new V3i(this.x, -1, 1); }
  get xon(): V3i { return new V3i(this.x, 0, -1); }
  get xpn(): V3i { return new V3i(this.x, 1, -1); }
  get yxn(): V3i { return new V3i(this.y, this.x, -1); }
  get yyn(): V3i { return new V3i(this.y, this.y, -1); }
  get yzn(): V3i { return new V3i(this.y, this.z, -1); }
  get ynx(): V3i { return new V3i(this.y, -1, this.x); }
  get yny(): V3i { return new V3i(this.y, -1, this.y); }
  get ynz(): V3i { return new V3i(this.y, -1, this.z); }
  get ynn(): V3i { return new V3i(this.y, -1, -1); }
  get yno(): V3i { return new V3i(this.y, -1, 0); }
  get ynp(): V3i { return new V3i(this.y, -1, 1); }
  get yon(): V3i { return new V3i(this.y, 0, -1); }
  get ypn(): V3i { return new V3i(this.y, 1, -1); }
  get zxn(): V3i { return new V3i(this.z, this.x, -1); }
  get zyn(): V3i { return new V3i(this.z, this.y, -1); }
  get zzn(): V3i { return new V3i(this.z, this.z, -1); }
  get znx(): V3i { return new V3i(this.z, -1, this.x); }
  get zny(): V3i { return new V3i(this.z, -1, this.y); }
  get znz(): V3i { return new V3i(this.z, -1, this.z); }
  get znn(): V3i { return new V3i(this.z, -1, -1); }
  get zno(): V3i { return new V3i(this.z, -1, 0); }
  get znp(): V3i { return new V3i(this.z, -1, 1); }
  get zon(): V3i { return new V3i(this.z, 0, -1); }
  get zpn(): V3i { return new V3i(this.z, 1, -1); }
  get nxx(): V3i { return new V3i(-1, this.x, this.x); }
  get nxy(): V3i { return new V3i(-1, this.x, this.y); }
  get nxz(): V3i { return new V3i(-1, this.x, this.z); }
  get nxn(): V3i { return new V3i(-1, this.x, -1); }
  get nxo(): V3i { return new V3i(-1, this.x, 0); }
  get nxp(): V3i { return new V3i(-1, this.x, 1); }
  get nyx(): V3i { return new V3i(-1, this.y, this.x); }
  get nyy(): V3i { return new V3i(-1, this.y, this.y); }
  get nyz(): V3i { return new V3i(-1, this.y, this.z); }
  get nyn(): V3i { return new V3i(-1, this.y, -1); }
  get nyo(): V3i { return new V3i(-1, this.y, 0); }
  get nyp(): V3i { return new V3i(-1, this.y, 1); }
  get nzx(): V3i { return new V3i(-1, this.z, this.x); }
  get nzy(): V3i { return new V3i(-1, this.z, this.y); }
  get nzz(): V3i { return new V3i(-1, this.z, this.z); }
  get nzn(): V3i { return new V3i(-1, this.z, -1); }
  get nzo(): V3i { return new V3i(-1, this.z, 0); }
  get nzp(): V3i { return new V3i(-1, this.z, 1); }
  get nnx(): V3i { return new V3i(-1, -1, this.x); }
  get nny(): V3i { return new V3i(-1, -1, this.y); }
  get nnz(): V3i { return new V3i(-1, -1, this.z); }
  get nox(): V3i { return new V3i(-1, 0, this.x); }
  get noy(): V3i { return new V3i(-1, 0, this.y); }
  get noz(): V3i { return new V3i(-1, 0, this.z); }
  get npx(): V3i { return new V3i(-1, 1, this.x); }
  get npy(): V3i { return new V3i(-1, 1, this.y); }
  get npz(): V3i { return new V3i(-1, 1, this.z); }
  get oxn(): V3i { return new V3i(0, this.x, -1); }
  get oyn(): V3i { return new V3i(0, this.y, -1); }
  get ozn(): V3i { return new V3i(0, this.z, -1); }
  get onx(): V3i { return new V3i(0, -1, this.x); }
  get ony(): V3i { return new V3i(0, -1, this.y); }
  get onz(): V3i { return new V3i(0, -1, this.z); }
  get pxn(): V3i { return new V3i(1, this.x, -1); }
  get pyn(): V3i { return new V3i(1, this.y, -1); }
  get pzn(): V3i { return new V3i(1, this.z, -1); }
  get pnx(): V3i { return new V3i(1, -1, this.x); }
  get pny(): V3i { return new V3i(1, -1, this.y); }
  get pnz(): V3i { return new V3i(1, -1, this.z); }
  get xxxx(): V4i { return new V4i(this.x, this.x, this.x, this.x); }
  get xxxy(): V4i { return new V4i(this.x, this.x, this.x, this.y); }
  get xxxz(): V4i { return new V4i(this.x, this.x, this.x, this.z); }
  get xxxo(): V4i { return new V4i(this.x, this.x, this.x, 0); }
  get xxxi(): V4i { return new V4i(this.x, this.x, this.x, 1); }
  get xxyx(): V4i { return new V4i(this.x, this.x, this.y, this.x); }
  get xxyy(): V4i { return new V4i(this.x, this.x, this.y, this.y); }
  get xxyz(): V4i { return new V4i(this.x, this.x, this.y, this.z); }
  get xxyo(): V4i { return new V4i(this.x, this.x, this.y, 0); }
  get xxyi(): V4i { return new V4i(this.x, this.x, this.y, 1); }
  get xxzx(): V4i { return new V4i(this.x, this.x, this.z, this.x); }
  get xxzy(): V4i { return new V4i(this.x, this.x, this.z, this.y); }
  get xxzz(): V4i { return new V4i(this.x, this.x, this.z, this.z); }
  get xxzo(): V4i { return new V4i(this.x, this.x, this.z, 0); }
  get xxzi(): V4i { return new V4i(this.x, this.x, this.z, 1); }
  get xxox(): V4i { return new V4i(this.x, this.x, 0, this.x); }
  get xxoy(): V4i { return new V4i(this.x, this.x, 0, this.y); }
  get xxoz(): V4i { return new V4i(this.x, this.x, 0, this.z); }
  get xxoo(): V4i { return new V4i(this.x, this.x, 0, 0); }
  get xxoi(): V4i { return new V4i(this.x, this.x, 0, 1); }
  get xxix(): V4i { return new V4i(this.x, this.x, 1, this.x); }
  get xxiy(): V4i { return new V4i(this.x, this.x, 1, this.y); }
  get xxiz(): V4i { return new V4i(this.x, this.x, 1, this.z); }
  get xxio(): V4i { return new V4i(this.x, this.x, 1, 0); }
  get xxii(): V4i { return new V4i(this.x, this.x, 1, 1); }
  get xyxx(): V4i { return new V4i(this.x, this.y, this.x, this.x); }
  get xyxy(): V4i { return new V4i(this.x, this.y, this.x, this.y); }
  get xyxz(): V4i { return new V4i(this.x, this.y, this.x, this.z); }
  get xyxo(): V4i { return new V4i(this.x, this.y, this.x, 0); }
  get xyxi(): V4i { return new V4i(this.x, this.y, this.x, 1); }
  get xyyx(): V4i { return new V4i(this.x, this.y, this.y, this.x); }
  get xyyy(): V4i { return new V4i(this.x, this.y, this.y, this.y); }
  get xyyz(): V4i { return new V4i(this.x, this.y, this.y, this.z); }
  get xyyo(): V4i { return new V4i(this.x, this.y, this.y, 0); }
  get xyyi(): V4i { return new V4i(this.x, this.y, this.y, 1); }
  get xyzx(): V4i { return new V4i(this.x, this.y, this.z, this.x); }
  get xyzy(): V4i { return new V4i(this.x, this.y, this.z, this.y); }
  get xyzz(): V4i { return new V4i(this.x, this.y, this.z, this.z); }
  get xyzo(): V4i { return new V4i(this.x, this.y, this.z, 0); }
  get xyzi(): V4i { return new V4i(this.x, this.y, this.z, 1); }
  get xyox(): V4i { return new V4i(this.x, this.y, 0, this.x); }
  get xyoy(): V4i { return new V4i(this.x, this.y, 0, this.y); }
  get xyoz(): V4i { return new V4i(this.x, this.y, 0, this.z); }
  get xyoo(): V4i { return new V4i(this.x, this.y, 0, 0); }
  get xyoi(): V4i { return new V4i(this.x, this.y, 0, 1); }
  get xyix(): V4i { return new V4i(this.x, this.y, 1, this.x); }
  get xyiy(): V4i { return new V4i(this.x, this.y, 1, this.y); }
  get xyiz(): V4i { return new V4i(this.x, this.y, 1, this.z); }
  get xyio(): V4i { return new V4i(this.x, this.y, 1, 0); }
  get xyii(): V4i { return new V4i(this.x, this.y, 1, 1); }
  get xzxx(): V4i { return new V4i(this.x, this.z, this.x, this.x); }
  get xzxy(): V4i { return new V4i(this.x, this.z, this.x, this.y); }
  get xzxz(): V4i { return new V4i(this.x, this.z, this.x, this.z); }
  get xzxo(): V4i { return new V4i(this.x, this.z, this.x, 0); }
  get xzxi(): V4i { return new V4i(this.x, this.z, this.x, 1); }
  get xzyx(): V4i { return new V4i(this.x, this.z, this.y, this.x); }
  get xzyy(): V4i { return new V4i(this.x, this.z, this.y, this.y); }
  get xzyz(): V4i { return new V4i(this.x, this.z, this.y, this.z); }
  get xzyo(): V4i { return new V4i(this.x, this.z, this.y, 0); }
  get xzyi(): V4i { return new V4i(this.x, this.z, this.y, 1); }
  get xzzx(): V4i { return new V4i(this.x, this.z, this.z, this.x); }
  get xzzy(): V4i { return new V4i(this.x, this.z, this.z, this.y); }
  get xzzz(): V4i { return new V4i(this.x, this.z, this.z, this.z); }
  get xzzo(): V4i { return new V4i(this.x, this.z, this.z, 0); }
  get xzzi(): V4i { return new V4i(this.x, this.z, this.z, 1); }
  get xzox(): V4i { return new V4i(this.x, this.z, 0, this.x); }
  get xzoy(): V4i { return new V4i(this.x, this.z, 0, this.y); }
  get xzoz(): V4i { return new V4i(this.x, this.z, 0, this.z); }
  get xzoo(): V4i { return new V4i(this.x, this.z, 0, 0); }
  get xzoi(): V4i { return new V4i(this.x, this.z, 0, 1); }
  get xzix(): V4i { return new V4i(this.x, this.z, 1, this.x); }
  get xziy(): V4i { return new V4i(this.x, this.z, 1, this.y); }
  get xziz(): V4i { return new V4i(this.x, this.z, 1, this.z); }
  get xzio(): V4i { return new V4i(this.x, this.z, 1, 0); }
  get xzii(): V4i { return new V4i(this.x, this.z, 1, 1); }
  get xoxx(): V4i { return new V4i(this.x, 0, this.x, this.x); }
  get xoxy(): V4i { return new V4i(this.x, 0, this.x, this.y); }
  get xoxz(): V4i { return new V4i(this.x, 0, this.x, this.z); }
  get xoxo(): V4i { return new V4i(this.x, 0, this.x, 0); }
  get xoxi(): V4i { return new V4i(this.x, 0, this.x, 1); }
  get xoyx(): V4i { return new V4i(this.x, 0, this.y, this.x); }
  get xoyy(): V4i { return new V4i(this.x, 0, this.y, this.y); }
  get xoyz(): V4i { return new V4i(this.x, 0, this.y, this.z); }
  get xoyo(): V4i { return new V4i(this.x, 0, this.y, 0); }
  get xoyi(): V4i { return new V4i(this.x, 0, this.y, 1); }
  get xozx(): V4i { return new V4i(this.x, 0, this.z, this.x); }
  get xozy(): V4i { return new V4i(this.x, 0, this.z, this.y); }
  get xozz(): V4i { return new V4i(this.x, 0, this.z, this.z); }
  get xozo(): V4i { return new V4i(this.x, 0, this.z, 0); }
  get xozi(): V4i { return new V4i(this.x, 0, this.z, 1); }
  get xoox(): V4i { return new V4i(this.x, 0, 0, this.x); }
  get xooy(): V4i { return new V4i(this.x, 0, 0, this.y); }
  get xooz(): V4i { return new V4i(this.x, 0, 0, this.z); }
  get xooo(): V4i { return new V4i(this.x, 0, 0, 0); }
  get xooi(): V4i { return new V4i(this.x, 0, 0, 1); }
  get xoix(): V4i { return new V4i(this.x, 0, 1, this.x); }
  get xoiy(): V4i { return new V4i(this.x, 0, 1, this.y); }
  get xoiz(): V4i { return new V4i(this.x, 0, 1, this.z); }
  get xoio(): V4i { return new V4i(this.x, 0, 1, 0); }
  get xoii(): V4i { return new V4i(this.x, 0, 1, 1); }
  get xixx(): V4i { return new V4i(this.x, 1, this.x, this.x); }
  get xixy(): V4i { return new V4i(this.x, 1, this.x, this.y); }
  get xixz(): V4i { return new V4i(this.x, 1, this.x, this.z); }
  get xixo(): V4i { return new V4i(this.x, 1, this.x, 0); }
  get xixi(): V4i { return new V4i(this.x, 1, this.x, 1); }
  get xiyx(): V4i { return new V4i(this.x, 1, this.y, this.x); }
  get xiyy(): V4i { return new V4i(this.x, 1, this.y, this.y); }
  get xiyz(): V4i { return new V4i(this.x, 1, this.y, this.z); }
  get xiyo(): V4i { return new V4i(this.x, 1, this.y, 0); }
  get xiyi(): V4i { return new V4i(this.x, 1, this.y, 1); }
  get xizx(): V4i { return new V4i(this.x, 1, this.z, this.x); }
  get xizy(): V4i { return new V4i(this.x, 1, this.z, this.y); }
  get xizz(): V4i { return new V4i(this.x, 1, this.z, this.z); }
  get xizo(): V4i { return new V4i(this.x, 1, this.z, 0); }
  get xizi(): V4i { return new V4i(this.x, 1, this.z, 1); }
  get xiox(): V4i { return new V4i(this.x, 1, 0, this.x); }
  get xioy(): V4i { return new V4i(this.x, 1, 0, this.y); }
  get xioz(): V4i { return new V4i(this.x, 1, 0, this.z); }
  get xioo(): V4i { return new V4i(this.x, 1, 0, 0); }
  get xioi(): V4i { return new V4i(this.x, 1, 0, 1); }
  get xiix(): V4i { return new V4i(this.x, 1, 1, this.x); }
  get xiiy(): V4i { return new V4i(this.x, 1, 1, this.y); }
  get xiiz(): V4i { return new V4i(this.x, 1, 1, this.z); }
  get xiio(): V4i { return new V4i(this.x, 1, 1, 0); }
  get xiii(): V4i { return new V4i(this.x, 1, 1, 1); }
  get yxxx(): V4i { return new V4i(this.y, this.x, this.x, this.x); }
  get yxxy(): V4i { return new V4i(this.y, this.x, this.x, this.y); }
  get yxxz(): V4i { return new V4i(this.y, this.x, this.x, this.z); }
  get yxxo(): V4i { return new V4i(this.y, this.x, this.x, 0); }
  get yxxi(): V4i { return new V4i(this.y, this.x, this.x, 1); }
  get yxyx(): V4i { return new V4i(this.y, this.x, this.y, this.x); }
  get yxyy(): V4i { return new V4i(this.y, this.x, this.y, this.y); }
  get yxyz(): V4i { return new V4i(this.y, this.x, this.y, this.z); }
  get yxyo(): V4i { return new V4i(this.y, this.x, this.y, 0); }
  get yxyi(): V4i { return new V4i(this.y, this.x, this.y, 1); }
  get yxzx(): V4i { return new V4i(this.y, this.x, this.z, this.x); }
  get yxzy(): V4i { return new V4i(this.y, this.x, this.z, this.y); }
  get yxzz(): V4i { return new V4i(this.y, this.x, this.z, this.z); }
  get yxzo(): V4i { return new V4i(this.y, this.x, this.z, 0); }
  get yxzi(): V4i { return new V4i(this.y, this.x, this.z, 1); }
  get yxox(): V4i { return new V4i(this.y, this.x, 0, this.x); }
  get yxoy(): V4i { return new V4i(this.y, this.x, 0, this.y); }
  get yxoz(): V4i { return new V4i(this.y, this.x, 0, this.z); }
  get yxoo(): V4i { return new V4i(this.y, this.x, 0, 0); }
  get yxoi(): V4i { return new V4i(this.y, this.x, 0, 1); }
  get yxix(): V4i { return new V4i(this.y, this.x, 1, this.x); }
  get yxiy(): V4i { return new V4i(this.y, this.x, 1, this.y); }
  get yxiz(): V4i { return new V4i(this.y, this.x, 1, this.z); }
  get yxio(): V4i { return new V4i(this.y, this.x, 1, 0); }
  get yxii(): V4i { return new V4i(this.y, this.x, 1, 1); }
  get yyxx(): V4i { return new V4i(this.y, this.y, this.x, this.x); }
  get yyxy(): V4i { return new V4i(this.y, this.y, this.x, this.y); }
  get yyxz(): V4i { return new V4i(this.y, this.y, this.x, this.z); }
  get yyxo(): V4i { return new V4i(this.y, this.y, this.x, 0); }
  get yyxi(): V4i { return new V4i(this.y, this.y, this.x, 1); }
  get yyyx(): V4i { return new V4i(this.y, this.y, this.y, this.x); }
  get yyyy(): V4i { return new V4i(this.y, this.y, this.y, this.y); }
  get yyyz(): V4i { return new V4i(this.y, this.y, this.y, this.z); }
  get yyyo(): V4i { return new V4i(this.y, this.y, this.y, 0); }
  get yyyi(): V4i { return new V4i(this.y, this.y, this.y, 1); }
  get yyzx(): V4i { return new V4i(this.y, this.y, this.z, this.x); }
  get yyzy(): V4i { return new V4i(this.y, this.y, this.z, this.y); }
  get yyzz(): V4i { return new V4i(this.y, this.y, this.z, this.z); }
  get yyzo(): V4i { return new V4i(this.y, this.y, this.z, 0); }
  get yyzi(): V4i { return new V4i(this.y, this.y, this.z, 1); }
  get yyox(): V4i { return new V4i(this.y, this.y, 0, this.x); }
  get yyoy(): V4i { return new V4i(this.y, this.y, 0, this.y); }
  get yyoz(): V4i { return new V4i(this.y, this.y, 0, this.z); }
  get yyoo(): V4i { return new V4i(this.y, this.y, 0, 0); }
  get yyoi(): V4i { return new V4i(this.y, this.y, 0, 1); }
  get yyix(): V4i { return new V4i(this.y, this.y, 1, this.x); }
  get yyiy(): V4i { return new V4i(this.y, this.y, 1, this.y); }
  get yyiz(): V4i { return new V4i(this.y, this.y, 1, this.z); }
  get yyio(): V4i { return new V4i(this.y, this.y, 1, 0); }
  get yyii(): V4i { return new V4i(this.y, this.y, 1, 1); }
  get yzxx(): V4i { return new V4i(this.y, this.z, this.x, this.x); }
  get yzxy(): V4i { return new V4i(this.y, this.z, this.x, this.y); }
  get yzxz(): V4i { return new V4i(this.y, this.z, this.x, this.z); }
  get yzxo(): V4i { return new V4i(this.y, this.z, this.x, 0); }
  get yzxi(): V4i { return new V4i(this.y, this.z, this.x, 1); }
  get yzyx(): V4i { return new V4i(this.y, this.z, this.y, this.x); }
  get yzyy(): V4i { return new V4i(this.y, this.z, this.y, this.y); }
  get yzyz(): V4i { return new V4i(this.y, this.z, this.y, this.z); }
  get yzyo(): V4i { return new V4i(this.y, this.z, this.y, 0); }
  get yzyi(): V4i { return new V4i(this.y, this.z, this.y, 1); }
  get yzzx(): V4i { return new V4i(this.y, this.z, this.z, this.x); }
  get yzzy(): V4i { return new V4i(this.y, this.z, this.z, this.y); }
  get yzzz(): V4i { return new V4i(this.y, this.z, this.z, this.z); }
  get yzzo(): V4i { return new V4i(this.y, this.z, this.z, 0); }
  get yzzi(): V4i { return new V4i(this.y, this.z, this.z, 1); }
  get yzox(): V4i { return new V4i(this.y, this.z, 0, this.x); }
  get yzoy(): V4i { return new V4i(this.y, this.z, 0, this.y); }
  get yzoz(): V4i { return new V4i(this.y, this.z, 0, this.z); }
  get yzoo(): V4i { return new V4i(this.y, this.z, 0, 0); }
  get yzoi(): V4i { return new V4i(this.y, this.z, 0, 1); }
  get yzix(): V4i { return new V4i(this.y, this.z, 1, this.x); }
  get yziy(): V4i { return new V4i(this.y, this.z, 1, this.y); }
  get yziz(): V4i { return new V4i(this.y, this.z, 1, this.z); }
  get yzio(): V4i { return new V4i(this.y, this.z, 1, 0); }
  get yzii(): V4i { return new V4i(this.y, this.z, 1, 1); }
  get yoxx(): V4i { return new V4i(this.y, 0, this.x, this.x); }
  get yoxy(): V4i { return new V4i(this.y, 0, this.x, this.y); }
  get yoxz(): V4i { return new V4i(this.y, 0, this.x, this.z); }
  get yoxo(): V4i { return new V4i(this.y, 0, this.x, 0); }
  get yoxi(): V4i { return new V4i(this.y, 0, this.x, 1); }
  get yoyx(): V4i { return new V4i(this.y, 0, this.y, this.x); }
  get yoyy(): V4i { return new V4i(this.y, 0, this.y, this.y); }
  get yoyz(): V4i { return new V4i(this.y, 0, this.y, this.z); }
  get yoyo(): V4i { return new V4i(this.y, 0, this.y, 0); }
  get yoyi(): V4i { return new V4i(this.y, 0, this.y, 1); }
  get yozx(): V4i { return new V4i(this.y, 0, this.z, this.x); }
  get yozy(): V4i { return new V4i(this.y, 0, this.z, this.y); }
  get yozz(): V4i { return new V4i(this.y, 0, this.z, this.z); }
  get yozo(): V4i { return new V4i(this.y, 0, this.z, 0); }
  get yozi(): V4i { return new V4i(this.y, 0, this.z, 1); }
  get yoox(): V4i { return new V4i(this.y, 0, 0, this.x); }
  get yooy(): V4i { return new V4i(this.y, 0, 0, this.y); }
  get yooz(): V4i { return new V4i(this.y, 0, 0, this.z); }
  get yooo(): V4i { return new V4i(this.y, 0, 0, 0); }
  get yooi(): V4i { return new V4i(this.y, 0, 0, 1); }
  get yoix(): V4i { return new V4i(this.y, 0, 1, this.x); }
  get yoiy(): V4i { return new V4i(this.y, 0, 1, this.y); }
  get yoiz(): V4i { return new V4i(this.y, 0, 1, this.z); }
  get yoio(): V4i { return new V4i(this.y, 0, 1, 0); }
  get yoii(): V4i { return new V4i(this.y, 0, 1, 1); }
  get yixx(): V4i { return new V4i(this.y, 1, this.x, this.x); }
  get yixy(): V4i { return new V4i(this.y, 1, this.x, this.y); }
  get yixz(): V4i { return new V4i(this.y, 1, this.x, this.z); }
  get yixo(): V4i { return new V4i(this.y, 1, this.x, 0); }
  get yixi(): V4i { return new V4i(this.y, 1, this.x, 1); }
  get yiyx(): V4i { return new V4i(this.y, 1, this.y, this.x); }
  get yiyy(): V4i { return new V4i(this.y, 1, this.y, this.y); }
  get yiyz(): V4i { return new V4i(this.y, 1, this.y, this.z); }
  get yiyo(): V4i { return new V4i(this.y, 1, this.y, 0); }
  get yiyi(): V4i { return new V4i(this.y, 1, this.y, 1); }
  get yizx(): V4i { return new V4i(this.y, 1, this.z, this.x); }
  get yizy(): V4i { return new V4i(this.y, 1, this.z, this.y); }
  get yizz(): V4i { return new V4i(this.y, 1, this.z, this.z); }
  get yizo(): V4i { return new V4i(this.y, 1, this.z, 0); }
  get yizi(): V4i { return new V4i(this.y, 1, this.z, 1); }
  get yiox(): V4i { return new V4i(this.y, 1, 0, this.x); }
  get yioy(): V4i { return new V4i(this.y, 1, 0, this.y); }
  get yioz(): V4i { return new V4i(this.y, 1, 0, this.z); }
  get yioo(): V4i { return new V4i(this.y, 1, 0, 0); }
  get yioi(): V4i { return new V4i(this.y, 1, 0, 1); }
  get yiix(): V4i { return new V4i(this.y, 1, 1, this.x); }
  get yiiy(): V4i { return new V4i(this.y, 1, 1, this.y); }
  get yiiz(): V4i { return new V4i(this.y, 1, 1, this.z); }
  get yiio(): V4i { return new V4i(this.y, 1, 1, 0); }
  get yiii(): V4i { return new V4i(this.y, 1, 1, 1); }
  get zxxx(): V4i { return new V4i(this.z, this.x, this.x, this.x); }
  get zxxy(): V4i { return new V4i(this.z, this.x, this.x, this.y); }
  get zxxz(): V4i { return new V4i(this.z, this.x, this.x, this.z); }
  get zxxo(): V4i { return new V4i(this.z, this.x, this.x, 0); }
  get zxxi(): V4i { return new V4i(this.z, this.x, this.x, 1); }
  get zxyx(): V4i { return new V4i(this.z, this.x, this.y, this.x); }
  get zxyy(): V4i { return new V4i(this.z, this.x, this.y, this.y); }
  get zxyz(): V4i { return new V4i(this.z, this.x, this.y, this.z); }
  get zxyo(): V4i { return new V4i(this.z, this.x, this.y, 0); }
  get zxyi(): V4i { return new V4i(this.z, this.x, this.y, 1); }
  get zxzx(): V4i { return new V4i(this.z, this.x, this.z, this.x); }
  get zxzy(): V4i { return new V4i(this.z, this.x, this.z, this.y); }
  get zxzz(): V4i { return new V4i(this.z, this.x, this.z, this.z); }
  get zxzo(): V4i { return new V4i(this.z, this.x, this.z, 0); }
  get zxzi(): V4i { return new V4i(this.z, this.x, this.z, 1); }
  get zxox(): V4i { return new V4i(this.z, this.x, 0, this.x); }
  get zxoy(): V4i { return new V4i(this.z, this.x, 0, this.y); }
  get zxoz(): V4i { return new V4i(this.z, this.x, 0, this.z); }
  get zxoo(): V4i { return new V4i(this.z, this.x, 0, 0); }
  get zxoi(): V4i { return new V4i(this.z, this.x, 0, 1); }
  get zxix(): V4i { return new V4i(this.z, this.x, 1, this.x); }
  get zxiy(): V4i { return new V4i(this.z, this.x, 1, this.y); }
  get zxiz(): V4i { return new V4i(this.z, this.x, 1, this.z); }
  get zxio(): V4i { return new V4i(this.z, this.x, 1, 0); }
  get zxii(): V4i { return new V4i(this.z, this.x, 1, 1); }
  get zyxx(): V4i { return new V4i(this.z, this.y, this.x, this.x); }
  get zyxy(): V4i { return new V4i(this.z, this.y, this.x, this.y); }
  get zyxz(): V4i { return new V4i(this.z, this.y, this.x, this.z); }
  get zyxo(): V4i { return new V4i(this.z, this.y, this.x, 0); }
  get zyxi(): V4i { return new V4i(this.z, this.y, this.x, 1); }
  get zyyx(): V4i { return new V4i(this.z, this.y, this.y, this.x); }
  get zyyy(): V4i { return new V4i(this.z, this.y, this.y, this.y); }
  get zyyz(): V4i { return new V4i(this.z, this.y, this.y, this.z); }
  get zyyo(): V4i { return new V4i(this.z, this.y, this.y, 0); }
  get zyyi(): V4i { return new V4i(this.z, this.y, this.y, 1); }
  get zyzx(): V4i { return new V4i(this.z, this.y, this.z, this.x); }
  get zyzy(): V4i { return new V4i(this.z, this.y, this.z, this.y); }
  get zyzz(): V4i { return new V4i(this.z, this.y, this.z, this.z); }
  get zyzo(): V4i { return new V4i(this.z, this.y, this.z, 0); }
  get zyzi(): V4i { return new V4i(this.z, this.y, this.z, 1); }
  get zyox(): V4i { return new V4i(this.z, this.y, 0, this.x); }
  get zyoy(): V4i { return new V4i(this.z, this.y, 0, this.y); }
  get zyoz(): V4i { return new V4i(this.z, this.y, 0, this.z); }
  get zyoo(): V4i { return new V4i(this.z, this.y, 0, 0); }
  get zyoi(): V4i { return new V4i(this.z, this.y, 0, 1); }
  get zyix(): V4i { return new V4i(this.z, this.y, 1, this.x); }
  get zyiy(): V4i { return new V4i(this.z, this.y, 1, this.y); }
  get zyiz(): V4i { return new V4i(this.z, this.y, 1, this.z); }
  get zyio(): V4i { return new V4i(this.z, this.y, 1, 0); }
  get zyii(): V4i { return new V4i(this.z, this.y, 1, 1); }
  get zzxx(): V4i { return new V4i(this.z, this.z, this.x, this.x); }
  get zzxy(): V4i { return new V4i(this.z, this.z, this.x, this.y); }
  get zzxz(): V4i { return new V4i(this.z, this.z, this.x, this.z); }
  get zzxo(): V4i { return new V4i(this.z, this.z, this.x, 0); }
  get zzxi(): V4i { return new V4i(this.z, this.z, this.x, 1); }
  get zzyx(): V4i { return new V4i(this.z, this.z, this.y, this.x); }
  get zzyy(): V4i { return new V4i(this.z, this.z, this.y, this.y); }
  get zzyz(): V4i { return new V4i(this.z, this.z, this.y, this.z); }
  get zzyo(): V4i { return new V4i(this.z, this.z, this.y, 0); }
  get zzyi(): V4i { return new V4i(this.z, this.z, this.y, 1); }
  get zzzx(): V4i { return new V4i(this.z, this.z, this.z, this.x); }
  get zzzy(): V4i { return new V4i(this.z, this.z, this.z, this.y); }
  get zzzz(): V4i { return new V4i(this.z, this.z, this.z, this.z); }
  get zzzo(): V4i { return new V4i(this.z, this.z, this.z, 0); }
  get zzzi(): V4i { return new V4i(this.z, this.z, this.z, 1); }
  get zzox(): V4i { return new V4i(this.z, this.z, 0, this.x); }
  get zzoy(): V4i { return new V4i(this.z, this.z, 0, this.y); }
  get zzoz(): V4i { return new V4i(this.z, this.z, 0, this.z); }
  get zzoo(): V4i { return new V4i(this.z, this.z, 0, 0); }
  get zzoi(): V4i { return new V4i(this.z, this.z, 0, 1); }
  get zzix(): V4i { return new V4i(this.z, this.z, 1, this.x); }
  get zziy(): V4i { return new V4i(this.z, this.z, 1, this.y); }
  get zziz(): V4i { return new V4i(this.z, this.z, 1, this.z); }
  get zzio(): V4i { return new V4i(this.z, this.z, 1, 0); }
  get zzii(): V4i { return new V4i(this.z, this.z, 1, 1); }
  get zoxx(): V4i { return new V4i(this.z, 0, this.x, this.x); }
  get zoxy(): V4i { return new V4i(this.z, 0, this.x, this.y); }
  get zoxz(): V4i { return new V4i(this.z, 0, this.x, this.z); }
  get zoxo(): V4i { return new V4i(this.z, 0, this.x, 0); }
  get zoxi(): V4i { return new V4i(this.z, 0, this.x, 1); }
  get zoyx(): V4i { return new V4i(this.z, 0, this.y, this.x); }
  get zoyy(): V4i { return new V4i(this.z, 0, this.y, this.y); }
  get zoyz(): V4i { return new V4i(this.z, 0, this.y, this.z); }
  get zoyo(): V4i { return new V4i(this.z, 0, this.y, 0); }
  get zoyi(): V4i { return new V4i(this.z, 0, this.y, 1); }
  get zozx(): V4i { return new V4i(this.z, 0, this.z, this.x); }
  get zozy(): V4i { return new V4i(this.z, 0, this.z, this.y); }
  get zozz(): V4i { return new V4i(this.z, 0, this.z, this.z); }
  get zozo(): V4i { return new V4i(this.z, 0, this.z, 0); }
  get zozi(): V4i { return new V4i(this.z, 0, this.z, 1); }
  get zoox(): V4i { return new V4i(this.z, 0, 0, this.x); }
  get zooy(): V4i { return new V4i(this.z, 0, 0, this.y); }
  get zooz(): V4i { return new V4i(this.z, 0, 0, this.z); }
  get zooo(): V4i { return new V4i(this.z, 0, 0, 0); }
  get zooi(): V4i { return new V4i(this.z, 0, 0, 1); }
  get zoix(): V4i { return new V4i(this.z, 0, 1, this.x); }
  get zoiy(): V4i { return new V4i(this.z, 0, 1, this.y); }
  get zoiz(): V4i { return new V4i(this.z, 0, 1, this.z); }
  get zoio(): V4i { return new V4i(this.z, 0, 1, 0); }
  get zoii(): V4i { return new V4i(this.z, 0, 1, 1); }
  get zixx(): V4i { return new V4i(this.z, 1, this.x, this.x); }
  get zixy(): V4i { return new V4i(this.z, 1, this.x, this.y); }
  get zixz(): V4i { return new V4i(this.z, 1, this.x, this.z); }
  get zixo(): V4i { return new V4i(this.z, 1, this.x, 0); }
  get zixi(): V4i { return new V4i(this.z, 1, this.x, 1); }
  get ziyx(): V4i { return new V4i(this.z, 1, this.y, this.x); }
  get ziyy(): V4i { return new V4i(this.z, 1, this.y, this.y); }
  get ziyz(): V4i { return new V4i(this.z, 1, this.y, this.z); }
  get ziyo(): V4i { return new V4i(this.z, 1, this.y, 0); }
  get ziyi(): V4i { return new V4i(this.z, 1, this.y, 1); }
  get zizx(): V4i { return new V4i(this.z, 1, this.z, this.x); }
  get zizy(): V4i { return new V4i(this.z, 1, this.z, this.y); }
  get zizz(): V4i { return new V4i(this.z, 1, this.z, this.z); }
  get zizo(): V4i { return new V4i(this.z, 1, this.z, 0); }
  get zizi(): V4i { return new V4i(this.z, 1, this.z, 1); }
  get ziox(): V4i { return new V4i(this.z, 1, 0, this.x); }
  get zioy(): V4i { return new V4i(this.z, 1, 0, this.y); }
  get zioz(): V4i { return new V4i(this.z, 1, 0, this.z); }
  get zioo(): V4i { return new V4i(this.z, 1, 0, 0); }
  get zioi(): V4i { return new V4i(this.z, 1, 0, 1); }
  get ziix(): V4i { return new V4i(this.z, 1, 1, this.x); }
  get ziiy(): V4i { return new V4i(this.z, 1, 1, this.y); }
  get ziiz(): V4i { return new V4i(this.z, 1, 1, this.z); }
  get ziio(): V4i { return new V4i(this.z, 1, 1, 0); }
  get ziii(): V4i { return new V4i(this.z, 1, 1, 1); }
  get oxxx(): V4i { return new V4i(0, this.x, this.x, this.x); }
  get oxxy(): V4i { return new V4i(0, this.x, this.x, this.y); }
  get oxxz(): V4i { return new V4i(0, this.x, this.x, this.z); }
  get oxxo(): V4i { return new V4i(0, this.x, this.x, 0); }
  get oxxi(): V4i { return new V4i(0, this.x, this.x, 1); }
  get oxyx(): V4i { return new V4i(0, this.x, this.y, this.x); }
  get oxyy(): V4i { return new V4i(0, this.x, this.y, this.y); }
  get oxyz(): V4i { return new V4i(0, this.x, this.y, this.z); }
  get oxyo(): V4i { return new V4i(0, this.x, this.y, 0); }
  get oxyi(): V4i { return new V4i(0, this.x, this.y, 1); }
  get oxzx(): V4i { return new V4i(0, this.x, this.z, this.x); }
  get oxzy(): V4i { return new V4i(0, this.x, this.z, this.y); }
  get oxzz(): V4i { return new V4i(0, this.x, this.z, this.z); }
  get oxzo(): V4i { return new V4i(0, this.x, this.z, 0); }
  get oxzi(): V4i { return new V4i(0, this.x, this.z, 1); }
  get oxox(): V4i { return new V4i(0, this.x, 0, this.x); }
  get oxoy(): V4i { return new V4i(0, this.x, 0, this.y); }
  get oxoz(): V4i { return new V4i(0, this.x, 0, this.z); }
  get oxoo(): V4i { return new V4i(0, this.x, 0, 0); }
  get oxoi(): V4i { return new V4i(0, this.x, 0, 1); }
  get oxix(): V4i { return new V4i(0, this.x, 1, this.x); }
  get oxiy(): V4i { return new V4i(0, this.x, 1, this.y); }
  get oxiz(): V4i { return new V4i(0, this.x, 1, this.z); }
  get oxio(): V4i { return new V4i(0, this.x, 1, 0); }
  get oxii(): V4i { return new V4i(0, this.x, 1, 1); }
  get oyxx(): V4i { return new V4i(0, this.y, this.x, this.x); }
  get oyxy(): V4i { return new V4i(0, this.y, this.x, this.y); }
  get oyxz(): V4i { return new V4i(0, this.y, this.x, this.z); }
  get oyxo(): V4i { return new V4i(0, this.y, this.x, 0); }
  get oyxi(): V4i { return new V4i(0, this.y, this.x, 1); }
  get oyyx(): V4i { return new V4i(0, this.y, this.y, this.x); }
  get oyyy(): V4i { return new V4i(0, this.y, this.y, this.y); }
  get oyyz(): V4i { return new V4i(0, this.y, this.y, this.z); }
  get oyyo(): V4i { return new V4i(0, this.y, this.y, 0); }
  get oyyi(): V4i { return new V4i(0, this.y, this.y, 1); }
  get oyzx(): V4i { return new V4i(0, this.y, this.z, this.x); }
  get oyzy(): V4i { return new V4i(0, this.y, this.z, this.y); }
  get oyzz(): V4i { return new V4i(0, this.y, this.z, this.z); }
  get oyzo(): V4i { return new V4i(0, this.y, this.z, 0); }
  get oyzi(): V4i { return new V4i(0, this.y, this.z, 1); }
  get oyox(): V4i { return new V4i(0, this.y, 0, this.x); }
  get oyoy(): V4i { return new V4i(0, this.y, 0, this.y); }
  get oyoz(): V4i { return new V4i(0, this.y, 0, this.z); }
  get oyoo(): V4i { return new V4i(0, this.y, 0, 0); }
  get oyoi(): V4i { return new V4i(0, this.y, 0, 1); }
  get oyix(): V4i { return new V4i(0, this.y, 1, this.x); }
  get oyiy(): V4i { return new V4i(0, this.y, 1, this.y); }
  get oyiz(): V4i { return new V4i(0, this.y, 1, this.z); }
  get oyio(): V4i { return new V4i(0, this.y, 1, 0); }
  get oyii(): V4i { return new V4i(0, this.y, 1, 1); }
  get ozxx(): V4i { return new V4i(0, this.z, this.x, this.x); }
  get ozxy(): V4i { return new V4i(0, this.z, this.x, this.y); }
  get ozxz(): V4i { return new V4i(0, this.z, this.x, this.z); }
  get ozxo(): V4i { return new V4i(0, this.z, this.x, 0); }
  get ozxi(): V4i { return new V4i(0, this.z, this.x, 1); }
  get ozyx(): V4i { return new V4i(0, this.z, this.y, this.x); }
  get ozyy(): V4i { return new V4i(0, this.z, this.y, this.y); }
  get ozyz(): V4i { return new V4i(0, this.z, this.y, this.z); }
  get ozyo(): V4i { return new V4i(0, this.z, this.y, 0); }
  get ozyi(): V4i { return new V4i(0, this.z, this.y, 1); }
  get ozzx(): V4i { return new V4i(0, this.z, this.z, this.x); }
  get ozzy(): V4i { return new V4i(0, this.z, this.z, this.y); }
  get ozzz(): V4i { return new V4i(0, this.z, this.z, this.z); }
  get ozzo(): V4i { return new V4i(0, this.z, this.z, 0); }
  get ozzi(): V4i { return new V4i(0, this.z, this.z, 1); }
  get ozox(): V4i { return new V4i(0, this.z, 0, this.x); }
  get ozoy(): V4i { return new V4i(0, this.z, 0, this.y); }
  get ozoz(): V4i { return new V4i(0, this.z, 0, this.z); }
  get ozoo(): V4i { return new V4i(0, this.z, 0, 0); }
  get ozoi(): V4i { return new V4i(0, this.z, 0, 1); }
  get ozix(): V4i { return new V4i(0, this.z, 1, this.x); }
  get oziy(): V4i { return new V4i(0, this.z, 1, this.y); }
  get oziz(): V4i { return new V4i(0, this.z, 1, this.z); }
  get ozio(): V4i { return new V4i(0, this.z, 1, 0); }
  get ozii(): V4i { return new V4i(0, this.z, 1, 1); }
  get ooxx(): V4i { return new V4i(0, 0, this.x, this.x); }
  get ooxy(): V4i { return new V4i(0, 0, this.x, this.y); }
  get ooxz(): V4i { return new V4i(0, 0, this.x, this.z); }
  get ooxo(): V4i { return new V4i(0, 0, this.x, 0); }
  get ooxi(): V4i { return new V4i(0, 0, this.x, 1); }
  get ooyx(): V4i { return new V4i(0, 0, this.y, this.x); }
  get ooyy(): V4i { return new V4i(0, 0, this.y, this.y); }
  get ooyz(): V4i { return new V4i(0, 0, this.y, this.z); }
  get ooyo(): V4i { return new V4i(0, 0, this.y, 0); }
  get ooyi(): V4i { return new V4i(0, 0, this.y, 1); }
  get oozx(): V4i { return new V4i(0, 0, this.z, this.x); }
  get oozy(): V4i { return new V4i(0, 0, this.z, this.y); }
  get oozz(): V4i { return new V4i(0, 0, this.z, this.z); }
  get oozo(): V4i { return new V4i(0, 0, this.z, 0); }
  get oozi(): V4i { return new V4i(0, 0, this.z, 1); }
  get ooox(): V4i { return new V4i(0, 0, 0, this.x); }
  get oooy(): V4i { return new V4i(0, 0, 0, this.y); }
  get oooz(): V4i { return new V4i(0, 0, 0, this.z); }
  get ooix(): V4i { return new V4i(0, 0, 1, this.x); }
  get ooiy(): V4i { return new V4i(0, 0, 1, this.y); }
  get ooiz(): V4i { return new V4i(0, 0, 1, this.z); }
  get oixx(): V4i { return new V4i(0, 1, this.x, this.x); }
  get oixy(): V4i { return new V4i(0, 1, this.x, this.y); }
  get oixz(): V4i { return new V4i(0, 1, this.x, this.z); }
  get oixo(): V4i { return new V4i(0, 1, this.x, 0); }
  get oixi(): V4i { return new V4i(0, 1, this.x, 1); }
  get oiyx(): V4i { return new V4i(0, 1, this.y, this.x); }
  get oiyy(): V4i { return new V4i(0, 1, this.y, this.y); }
  get oiyz(): V4i { return new V4i(0, 1, this.y, this.z); }
  get oiyo(): V4i { return new V4i(0, 1, this.y, 0); }
  get oiyi(): V4i { return new V4i(0, 1, this.y, 1); }
  get oizx(): V4i { return new V4i(0, 1, this.z, this.x); }
  get oizy(): V4i { return new V4i(0, 1, this.z, this.y); }
  get oizz(): V4i { return new V4i(0, 1, this.z, this.z); }
  get oizo(): V4i { return new V4i(0, 1, this.z, 0); }
  get oizi(): V4i { return new V4i(0, 1, this.z, 1); }
  get oiox(): V4i { return new V4i(0, 1, 0, this.x); }
  get oioy(): V4i { return new V4i(0, 1, 0, this.y); }
  get oioz(): V4i { return new V4i(0, 1, 0, this.z); }
  get oiix(): V4i { return new V4i(0, 1, 1, this.x); }
  get oiiy(): V4i { return new V4i(0, 1, 1, this.y); }
  get oiiz(): V4i { return new V4i(0, 1, 1, this.z); }
  get ixxx(): V4i { return new V4i(1, this.x, this.x, this.x); }
  get ixxy(): V4i { return new V4i(1, this.x, this.x, this.y); }
  get ixxz(): V4i { return new V4i(1, this.x, this.x, this.z); }
  get ixxo(): V4i { return new V4i(1, this.x, this.x, 0); }
  get ixxi(): V4i { return new V4i(1, this.x, this.x, 1); }
  get ixyx(): V4i { return new V4i(1, this.x, this.y, this.x); }
  get ixyy(): V4i { return new V4i(1, this.x, this.y, this.y); }
  get ixyz(): V4i { return new V4i(1, this.x, this.y, this.z); }
  get ixyo(): V4i { return new V4i(1, this.x, this.y, 0); }
  get ixyi(): V4i { return new V4i(1, this.x, this.y, 1); }
  get ixzx(): V4i { return new V4i(1, this.x, this.z, this.x); }
  get ixzy(): V4i { return new V4i(1, this.x, this.z, this.y); }
  get ixzz(): V4i { return new V4i(1, this.x, this.z, this.z); }
  get ixzo(): V4i { return new V4i(1, this.x, this.z, 0); }
  get ixzi(): V4i { return new V4i(1, this.x, this.z, 1); }
  get ixox(): V4i { return new V4i(1, this.x, 0, this.x); }
  get ixoy(): V4i { return new V4i(1, this.x, 0, this.y); }
  get ixoz(): V4i { return new V4i(1, this.x, 0, this.z); }
  get ixoo(): V4i { return new V4i(1, this.x, 0, 0); }
  get ixoi(): V4i { return new V4i(1, this.x, 0, 1); }
  get ixix(): V4i { return new V4i(1, this.x, 1, this.x); }
  get ixiy(): V4i { return new V4i(1, this.x, 1, this.y); }
  get ixiz(): V4i { return new V4i(1, this.x, 1, this.z); }
  get ixio(): V4i { return new V4i(1, this.x, 1, 0); }
  get ixii(): V4i { return new V4i(1, this.x, 1, 1); }
  get iyxx(): V4i { return new V4i(1, this.y, this.x, this.x); }
  get iyxy(): V4i { return new V4i(1, this.y, this.x, this.y); }
  get iyxz(): V4i { return new V4i(1, this.y, this.x, this.z); }
  get iyxo(): V4i { return new V4i(1, this.y, this.x, 0); }
  get iyxi(): V4i { return new V4i(1, this.y, this.x, 1); }
  get iyyx(): V4i { return new V4i(1, this.y, this.y, this.x); }
  get iyyy(): V4i { return new V4i(1, this.y, this.y, this.y); }
  get iyyz(): V4i { return new V4i(1, this.y, this.y, this.z); }
  get iyyo(): V4i { return new V4i(1, this.y, this.y, 0); }
  get iyyi(): V4i { return new V4i(1, this.y, this.y, 1); }
  get iyzx(): V4i { return new V4i(1, this.y, this.z, this.x); }
  get iyzy(): V4i { return new V4i(1, this.y, this.z, this.y); }
  get iyzz(): V4i { return new V4i(1, this.y, this.z, this.z); }
  get iyzo(): V4i { return new V4i(1, this.y, this.z, 0); }
  get iyzi(): V4i { return new V4i(1, this.y, this.z, 1); }
  get iyox(): V4i { return new V4i(1, this.y, 0, this.x); }
  get iyoy(): V4i { return new V4i(1, this.y, 0, this.y); }
  get iyoz(): V4i { return new V4i(1, this.y, 0, this.z); }
  get iyoo(): V4i { return new V4i(1, this.y, 0, 0); }
  get iyoi(): V4i { return new V4i(1, this.y, 0, 1); }
  get iyix(): V4i { return new V4i(1, this.y, 1, this.x); }
  get iyiy(): V4i { return new V4i(1, this.y, 1, this.y); }
  get iyiz(): V4i { return new V4i(1, this.y, 1, this.z); }
  get iyio(): V4i { return new V4i(1, this.y, 1, 0); }
  get iyii(): V4i { return new V4i(1, this.y, 1, 1); }
  get izxx(): V4i { return new V4i(1, this.z, this.x, this.x); }
  get izxy(): V4i { return new V4i(1, this.z, this.x, this.y); }
  get izxz(): V4i { return new V4i(1, this.z, this.x, this.z); }
  get izxo(): V4i { return new V4i(1, this.z, this.x, 0); }
  get izxi(): V4i { return new V4i(1, this.z, this.x, 1); }
  get izyx(): V4i { return new V4i(1, this.z, this.y, this.x); }
  get izyy(): V4i { return new V4i(1, this.z, this.y, this.y); }
  get izyz(): V4i { return new V4i(1, this.z, this.y, this.z); }
  get izyo(): V4i { return new V4i(1, this.z, this.y, 0); }
  get izyi(): V4i { return new V4i(1, this.z, this.y, 1); }
  get izzx(): V4i { return new V4i(1, this.z, this.z, this.x); }
  get izzy(): V4i { return new V4i(1, this.z, this.z, this.y); }
  get izzz(): V4i { return new V4i(1, this.z, this.z, this.z); }
  get izzo(): V4i { return new V4i(1, this.z, this.z, 0); }
  get izzi(): V4i { return new V4i(1, this.z, this.z, 1); }
  get izox(): V4i { return new V4i(1, this.z, 0, this.x); }
  get izoy(): V4i { return new V4i(1, this.z, 0, this.y); }
  get izoz(): V4i { return new V4i(1, this.z, 0, this.z); }
  get izoo(): V4i { return new V4i(1, this.z, 0, 0); }
  get izoi(): V4i { return new V4i(1, this.z, 0, 1); }
  get izix(): V4i { return new V4i(1, this.z, 1, this.x); }
  get iziy(): V4i { return new V4i(1, this.z, 1, this.y); }
  get iziz(): V4i { return new V4i(1, this.z, 1, this.z); }
  get izio(): V4i { return new V4i(1, this.z, 1, 0); }
  get izii(): V4i { return new V4i(1, this.z, 1, 1); }
  get ioxx(): V4i { return new V4i(1, 0, this.x, this.x); }
  get ioxy(): V4i { return new V4i(1, 0, this.x, this.y); }
  get ioxz(): V4i { return new V4i(1, 0, this.x, this.z); }
  get ioxo(): V4i { return new V4i(1, 0, this.x, 0); }
  get ioxi(): V4i { return new V4i(1, 0, this.x, 1); }
  get ioyx(): V4i { return new V4i(1, 0, this.y, this.x); }
  get ioyy(): V4i { return new V4i(1, 0, this.y, this.y); }
  get ioyz(): V4i { return new V4i(1, 0, this.y, this.z); }
  get ioyo(): V4i { return new V4i(1, 0, this.y, 0); }
  get ioyi(): V4i { return new V4i(1, 0, this.y, 1); }
  get iozx(): V4i { return new V4i(1, 0, this.z, this.x); }
  get iozy(): V4i { return new V4i(1, 0, this.z, this.y); }
  get iozz(): V4i { return new V4i(1, 0, this.z, this.z); }
  get iozo(): V4i { return new V4i(1, 0, this.z, 0); }
  get iozi(): V4i { return new V4i(1, 0, this.z, 1); }
  get ioox(): V4i { return new V4i(1, 0, 0, this.x); }
  get iooy(): V4i { return new V4i(1, 0, 0, this.y); }
  get iooz(): V4i { return new V4i(1, 0, 0, this.z); }
  get ioix(): V4i { return new V4i(1, 0, 1, this.x); }
  get ioiy(): V4i { return new V4i(1, 0, 1, this.y); }
  get ioiz(): V4i { return new V4i(1, 0, 1, this.z); }
  get iixx(): V4i { return new V4i(1, 1, this.x, this.x); }
  get iixy(): V4i { return new V4i(1, 1, this.x, this.y); }
  get iixz(): V4i { return new V4i(1, 1, this.x, this.z); }
  get iixo(): V4i { return new V4i(1, 1, this.x, 0); }
  get iixi(): V4i { return new V4i(1, 1, this.x, 1); }
  get iiyx(): V4i { return new V4i(1, 1, this.y, this.x); }
  get iiyy(): V4i { return new V4i(1, 1, this.y, this.y); }
  get iiyz(): V4i { return new V4i(1, 1, this.y, this.z); }
  get iiyo(): V4i { return new V4i(1, 1, this.y, 0); }
  get iiyi(): V4i { return new V4i(1, 1, this.y, 1); }
  get iizx(): V4i { return new V4i(1, 1, this.z, this.x); }
  get iizy(): V4i { return new V4i(1, 1, this.z, this.y); }
  get iizz(): V4i { return new V4i(1, 1, this.z, this.z); }
  get iizo(): V4i { return new V4i(1, 1, this.z, 0); }
  get iizi(): V4i { return new V4i(1, 1, this.z, 1); }
  get iiox(): V4i { return new V4i(1, 1, 0, this.x); }
  get iioy(): V4i { return new V4i(1, 1, 0, this.y); }
  get iioz(): V4i { return new V4i(1, 1, 0, this.z); }
  get iiix(): V4i { return new V4i(1, 1, 1, this.x); }
  get iiiy(): V4i { return new V4i(1, 1, 1, this.y); }
  get iiiz(): V4i { return new V4i(1, 1, 1, this.z); }
  get xxxn(): V4i { return new V4i(this.x, this.x, this.x, -1); }
  get xxyn(): V4i { return new V4i(this.x, this.x, this.y, -1); }
  get xxzn(): V4i { return new V4i(this.x, this.x, this.z, -1); }
  get xxnx(): V4i { return new V4i(this.x, this.x, -1, this.x); }
  get xxny(): V4i { return new V4i(this.x, this.x, -1, this.y); }
  get xxnz(): V4i { return new V4i(this.x, this.x, -1, this.z); }
  get xxnn(): V4i { return new V4i(this.x, this.x, -1, -1); }
  get xxno(): V4i { return new V4i(this.x, this.x, -1, 0); }
  get xxnp(): V4i { return new V4i(this.x, this.x, -1, 1); }
  get xxon(): V4i { return new V4i(this.x, this.x, 0, -1); }
  get xxpn(): V4i { return new V4i(this.x, this.x, 1, -1); }
  get xyxn(): V4i { return new V4i(this.x, this.y, this.x, -1); }
  get xyyn(): V4i { return new V4i(this.x, this.y, this.y, -1); }
  get xyzn(): V4i { return new V4i(this.x, this.y, this.z, -1); }
  get xynx(): V4i { return new V4i(this.x, this.y, -1, this.x); }
  get xyny(): V4i { return new V4i(this.x, this.y, -1, this.y); }
  get xynz(): V4i { return new V4i(this.x, this.y, -1, this.z); }
  get xynn(): V4i { return new V4i(this.x, this.y, -1, -1); }
  get xyno(): V4i { return new V4i(this.x, this.y, -1, 0); }
  get xynp(): V4i { return new V4i(this.x, this.y, -1, 1); }
  get xyon(): V4i { return new V4i(this.x, this.y, 0, -1); }
  get xypn(): V4i { return new V4i(this.x, this.y, 1, -1); }
  get xzxn(): V4i { return new V4i(this.x, this.z, this.x, -1); }
  get xzyn(): V4i { return new V4i(this.x, this.z, this.y, -1); }
  get xzzn(): V4i { return new V4i(this.x, this.z, this.z, -1); }
  get xznx(): V4i { return new V4i(this.x, this.z, -1, this.x); }
  get xzny(): V4i { return new V4i(this.x, this.z, -1, this.y); }
  get xznz(): V4i { return new V4i(this.x, this.z, -1, this.z); }
  get xznn(): V4i { return new V4i(this.x, this.z, -1, -1); }
  get xzno(): V4i { return new V4i(this.x, this.z, -1, 0); }
  get xznp(): V4i { return new V4i(this.x, this.z, -1, 1); }
  get xzon(): V4i { return new V4i(this.x, this.z, 0, -1); }
  get xzpn(): V4i { return new V4i(this.x, this.z, 1, -1); }
  get xnxx(): V4i { return new V4i(this.x, -1, this.x, this.x); }
  get xnxy(): V4i { return new V4i(this.x, -1, this.x, this.y); }
  get xnxz(): V4i { return new V4i(this.x, -1, this.x, this.z); }
  get xnxn(): V4i { return new V4i(this.x, -1, this.x, -1); }
  get xnxo(): V4i { return new V4i(this.x, -1, this.x, 0); }
  get xnxp(): V4i { return new V4i(this.x, -1, this.x, 1); }
  get xnyx(): V4i { return new V4i(this.x, -1, this.y, this.x); }
  get xnyy(): V4i { return new V4i(this.x, -1, this.y, this.y); }
  get xnyz(): V4i { return new V4i(this.x, -1, this.y, this.z); }
  get xnyn(): V4i { return new V4i(this.x, -1, this.y, -1); }
  get xnyo(): V4i { return new V4i(this.x, -1, this.y, 0); }
  get xnyp(): V4i { return new V4i(this.x, -1, this.y, 1); }
  get xnzx(): V4i { return new V4i(this.x, -1, this.z, this.x); }
  get xnzy(): V4i { return new V4i(this.x, -1, this.z, this.y); }
  get xnzz(): V4i { return new V4i(this.x, -1, this.z, this.z); }
  get xnzn(): V4i { return new V4i(this.x, -1, this.z, -1); }
  get xnzo(): V4i { return new V4i(this.x, -1, this.z, 0); }
  get xnzp(): V4i { return new V4i(this.x, -1, this.z, 1); }
  get xnnx(): V4i { return new V4i(this.x, -1, -1, this.x); }
  get xnny(): V4i { return new V4i(this.x, -1, -1, this.y); }
  get xnnz(): V4i { return new V4i(this.x, -1, -1, this.z); }
  get xnnn(): V4i { return new V4i(this.x, -1, -1, -1); }
  get xnno(): V4i { return new V4i(this.x, -1, -1, 0); }
  get xnnp(): V4i { return new V4i(this.x, -1, -1, 1); }
  get xnox(): V4i { return new V4i(this.x, -1, 0, this.x); }
  get xnoy(): V4i { return new V4i(this.x, -1, 0, this.y); }
  get xnoz(): V4i { return new V4i(this.x, -1, 0, this.z); }
  get xnon(): V4i { return new V4i(this.x, -1, 0, -1); }
  get xnoo(): V4i { return new V4i(this.x, -1, 0, 0); }
  get xnop(): V4i { return new V4i(this.x, -1, 0, 1); }
  get xnpx(): V4i { return new V4i(this.x, -1, 1, this.x); }
  get xnpy(): V4i { return new V4i(this.x, -1, 1, this.y); }
  get xnpz(): V4i { return new V4i(this.x, -1, 1, this.z); }
  get xnpn(): V4i { return new V4i(this.x, -1, 1, -1); }
  get xnpo(): V4i { return new V4i(this.x, -1, 1, 0); }
  get xnpp(): V4i { return new V4i(this.x, -1, 1, 1); }
  get xoxn(): V4i { return new V4i(this.x, 0, this.x, -1); }
  get xoyn(): V4i { return new V4i(this.x, 0, this.y, -1); }
  get xozn(): V4i { return new V4i(this.x, 0, this.z, -1); }
  get xonx(): V4i { return new V4i(this.x, 0, -1, this.x); }
  get xony(): V4i { return new V4i(this.x, 0, -1, this.y); }
  get xonz(): V4i { return new V4i(this.x, 0, -1, this.z); }
  get xonn(): V4i { return new V4i(this.x, 0, -1, -1); }
  get xono(): V4i { return new V4i(this.x, 0, -1, 0); }
  get xonp(): V4i { return new V4i(this.x, 0, -1, 1); }
  get xoon(): V4i { return new V4i(this.x, 0, 0, -1); }
  get xopn(): V4i { return new V4i(this.x, 0, 1, -1); }
  get xpxn(): V4i { return new V4i(this.x, 1, this.x, -1); }
  get xpyn(): V4i { return new V4i(this.x, 1, this.y, -1); }
  get xpzn(): V4i { return new V4i(this.x, 1, this.z, -1); }
  get xpnx(): V4i { return new V4i(this.x, 1, -1, this.x); }
  get xpny(): V4i { return new V4i(this.x, 1, -1, this.y); }
  get xpnz(): V4i { return new V4i(this.x, 1, -1, this.z); }
  get xpnn(): V4i { return new V4i(this.x, 1, -1, -1); }
  get xpno(): V4i { return new V4i(this.x, 1, -1, 0); }
  get xpnp(): V4i { return new V4i(this.x, 1, -1, 1); }
  get xpon(): V4i { return new V4i(this.x, 1, 0, -1); }
  get xppn(): V4i { return new V4i(this.x, 1, 1, -1); }
  get yxxn(): V4i { return new V4i(this.y, this.x, this.x, -1); }
  get yxyn(): V4i { return new V4i(this.y, this.x, this.y, -1); }
  get yxzn(): V4i { return new V4i(this.y, this.x, this.z, -1); }
  get yxnx(): V4i { return new V4i(this.y, this.x, -1, this.x); }
  get yxny(): V4i { return new V4i(this.y, this.x, -1, this.y); }
  get yxnz(): V4i { return new V4i(this.y, this.x, -1, this.z); }
  get yxnn(): V4i { return new V4i(this.y, this.x, -1, -1); }
  get yxno(): V4i { return new V4i(this.y, this.x, -1, 0); }
  get yxnp(): V4i { return new V4i(this.y, this.x, -1, 1); }
  get yxon(): V4i { return new V4i(this.y, this.x, 0, -1); }
  get yxpn(): V4i { return new V4i(this.y, this.x, 1, -1); }
  get yyxn(): V4i { return new V4i(this.y, this.y, this.x, -1); }
  get yyyn(): V4i { return new V4i(this.y, this.y, this.y, -1); }
  get yyzn(): V4i { return new V4i(this.y, this.y, this.z, -1); }
  get yynx(): V4i { return new V4i(this.y, this.y, -1, this.x); }
  get yyny(): V4i { return new V4i(this.y, this.y, -1, this.y); }
  get yynz(): V4i { return new V4i(this.y, this.y, -1, this.z); }
  get yynn(): V4i { return new V4i(this.y, this.y, -1, -1); }
  get yyno(): V4i { return new V4i(this.y, this.y, -1, 0); }
  get yynp(): V4i { return new V4i(this.y, this.y, -1, 1); }
  get yyon(): V4i { return new V4i(this.y, this.y, 0, -1); }
  get yypn(): V4i { return new V4i(this.y, this.y, 1, -1); }
  get yzxn(): V4i { return new V4i(this.y, this.z, this.x, -1); }
  get yzyn(): V4i { return new V4i(this.y, this.z, this.y, -1); }
  get yzzn(): V4i { return new V4i(this.y, this.z, this.z, -1); }
  get yznx(): V4i { return new V4i(this.y, this.z, -1, this.x); }
  get yzny(): V4i { return new V4i(this.y, this.z, -1, this.y); }
  get yznz(): V4i { return new V4i(this.y, this.z, -1, this.z); }
  get yznn(): V4i { return new V4i(this.y, this.z, -1, -1); }
  get yzno(): V4i { return new V4i(this.y, this.z, -1, 0); }
  get yznp(): V4i { return new V4i(this.y, this.z, -1, 1); }
  get yzon(): V4i { return new V4i(this.y, this.z, 0, -1); }
  get yzpn(): V4i { return new V4i(this.y, this.z, 1, -1); }
  get ynxx(): V4i { return new V4i(this.y, -1, this.x, this.x); }
  get ynxy(): V4i { return new V4i(this.y, -1, this.x, this.y); }
  get ynxz(): V4i { return new V4i(this.y, -1, this.x, this.z); }
  get ynxn(): V4i { return new V4i(this.y, -1, this.x, -1); }
  get ynxo(): V4i { return new V4i(this.y, -1, this.x, 0); }
  get ynxp(): V4i { return new V4i(this.y, -1, this.x, 1); }
  get ynyx(): V4i { return new V4i(this.y, -1, this.y, this.x); }
  get ynyy(): V4i { return new V4i(this.y, -1, this.y, this.y); }
  get ynyz(): V4i { return new V4i(this.y, -1, this.y, this.z); }
  get ynyn(): V4i { return new V4i(this.y, -1, this.y, -1); }
  get ynyo(): V4i { return new V4i(this.y, -1, this.y, 0); }
  get ynyp(): V4i { return new V4i(this.y, -1, this.y, 1); }
  get ynzx(): V4i { return new V4i(this.y, -1, this.z, this.x); }
  get ynzy(): V4i { return new V4i(this.y, -1, this.z, this.y); }
  get ynzz(): V4i { return new V4i(this.y, -1, this.z, this.z); }
  get ynzn(): V4i { return new V4i(this.y, -1, this.z, -1); }
  get ynzo(): V4i { return new V4i(this.y, -1, this.z, 0); }
  get ynzp(): V4i { return new V4i(this.y, -1, this.z, 1); }
  get ynnx(): V4i { return new V4i(this.y, -1, -1, this.x); }
  get ynny(): V4i { return new V4i(this.y, -1, -1, this.y); }
  get ynnz(): V4i { return new V4i(this.y, -1, -1, this.z); }
  get ynnn(): V4i { return new V4i(this.y, -1, -1, -1); }
  get ynno(): V4i { return new V4i(this.y, -1, -1, 0); }
  get ynnp(): V4i { return new V4i(this.y, -1, -1, 1); }
  get ynox(): V4i { return new V4i(this.y, -1, 0, this.x); }
  get ynoy(): V4i { return new V4i(this.y, -1, 0, this.y); }
  get ynoz(): V4i { return new V4i(this.y, -1, 0, this.z); }
  get ynon(): V4i { return new V4i(this.y, -1, 0, -1); }
  get ynoo(): V4i { return new V4i(this.y, -1, 0, 0); }
  get ynop(): V4i { return new V4i(this.y, -1, 0, 1); }
  get ynpx(): V4i { return new V4i(this.y, -1, 1, this.x); }
  get ynpy(): V4i { return new V4i(this.y, -1, 1, this.y); }
  get ynpz(): V4i { return new V4i(this.y, -1, 1, this.z); }
  get ynpn(): V4i { return new V4i(this.y, -1, 1, -1); }
  get ynpo(): V4i { return new V4i(this.y, -1, 1, 0); }
  get ynpp(): V4i { return new V4i(this.y, -1, 1, 1); }
  get yoxn(): V4i { return new V4i(this.y, 0, this.x, -1); }
  get yoyn(): V4i { return new V4i(this.y, 0, this.y, -1); }
  get yozn(): V4i { return new V4i(this.y, 0, this.z, -1); }
  get yonx(): V4i { return new V4i(this.y, 0, -1, this.x); }
  get yony(): V4i { return new V4i(this.y, 0, -1, this.y); }
  get yonz(): V4i { return new V4i(this.y, 0, -1, this.z); }
  get yonn(): V4i { return new V4i(this.y, 0, -1, -1); }
  get yono(): V4i { return new V4i(this.y, 0, -1, 0); }
  get yonp(): V4i { return new V4i(this.y, 0, -1, 1); }
  get yoon(): V4i { return new V4i(this.y, 0, 0, -1); }
  get yopn(): V4i { return new V4i(this.y, 0, 1, -1); }
  get ypxn(): V4i { return new V4i(this.y, 1, this.x, -1); }
  get ypyn(): V4i { return new V4i(this.y, 1, this.y, -1); }
  get ypzn(): V4i { return new V4i(this.y, 1, this.z, -1); }
  get ypnx(): V4i { return new V4i(this.y, 1, -1, this.x); }
  get ypny(): V4i { return new V4i(this.y, 1, -1, this.y); }
  get ypnz(): V4i { return new V4i(this.y, 1, -1, this.z); }
  get ypnn(): V4i { return new V4i(this.y, 1, -1, -1); }
  get ypno(): V4i { return new V4i(this.y, 1, -1, 0); }
  get ypnp(): V4i { return new V4i(this.y, 1, -1, 1); }
  get ypon(): V4i { return new V4i(this.y, 1, 0, -1); }
  get yppn(): V4i { return new V4i(this.y, 1, 1, -1); }
  get zxxn(): V4i { return new V4i(this.z, this.x, this.x, -1); }
  get zxyn(): V4i { return new V4i(this.z, this.x, this.y, -1); }
  get zxzn(): V4i { return new V4i(this.z, this.x, this.z, -1); }
  get zxnx(): V4i { return new V4i(this.z, this.x, -1, this.x); }
  get zxny(): V4i { return new V4i(this.z, this.x, -1, this.y); }
  get zxnz(): V4i { return new V4i(this.z, this.x, -1, this.z); }
  get zxnn(): V4i { return new V4i(this.z, this.x, -1, -1); }
  get zxno(): V4i { return new V4i(this.z, this.x, -1, 0); }
  get zxnp(): V4i { return new V4i(this.z, this.x, -1, 1); }
  get zxon(): V4i { return new V4i(this.z, this.x, 0, -1); }
  get zxpn(): V4i { return new V4i(this.z, this.x, 1, -1); }
  get zyxn(): V4i { return new V4i(this.z, this.y, this.x, -1); }
  get zyyn(): V4i { return new V4i(this.z, this.y, this.y, -1); }
  get zyzn(): V4i { return new V4i(this.z, this.y, this.z, -1); }
  get zynx(): V4i { return new V4i(this.z, this.y, -1, this.x); }
  get zyny(): V4i { return new V4i(this.z, this.y, -1, this.y); }
  get zynz(): V4i { return new V4i(this.z, this.y, -1, this.z); }
  get zynn(): V4i { return new V4i(this.z, this.y, -1, -1); }
  get zyno(): V4i { return new V4i(this.z, this.y, -1, 0); }
  get zynp(): V4i { return new V4i(this.z, this.y, -1, 1); }
  get zyon(): V4i { return new V4i(this.z, this.y, 0, -1); }
  get zypn(): V4i { return new V4i(this.z, this.y, 1, -1); }
  get zzxn(): V4i { return new V4i(this.z, this.z, this.x, -1); }
  get zzyn(): V4i { return new V4i(this.z, this.z, this.y, -1); }
  get zzzn(): V4i { return new V4i(this.z, this.z, this.z, -1); }
  get zznx(): V4i { return new V4i(this.z, this.z, -1, this.x); }
  get zzny(): V4i { return new V4i(this.z, this.z, -1, this.y); }
  get zznz(): V4i { return new V4i(this.z, this.z, -1, this.z); }
  get zznn(): V4i { return new V4i(this.z, this.z, -1, -1); }
  get zzno(): V4i { return new V4i(this.z, this.z, -1, 0); }
  get zznp(): V4i { return new V4i(this.z, this.z, -1, 1); }
  get zzon(): V4i { return new V4i(this.z, this.z, 0, -1); }
  get zzpn(): V4i { return new V4i(this.z, this.z, 1, -1); }
  get znxx(): V4i { return new V4i(this.z, -1, this.x, this.x); }
  get znxy(): V4i { return new V4i(this.z, -1, this.x, this.y); }
  get znxz(): V4i { return new V4i(this.z, -1, this.x, this.z); }
  get znxn(): V4i { return new V4i(this.z, -1, this.x, -1); }
  get znxo(): V4i { return new V4i(this.z, -1, this.x, 0); }
  get znxp(): V4i { return new V4i(this.z, -1, this.x, 1); }
  get znyx(): V4i { return new V4i(this.z, -1, this.y, this.x); }
  get znyy(): V4i { return new V4i(this.z, -1, this.y, this.y); }
  get znyz(): V4i { return new V4i(this.z, -1, this.y, this.z); }
  get znyn(): V4i { return new V4i(this.z, -1, this.y, -1); }
  get znyo(): V4i { return new V4i(this.z, -1, this.y, 0); }
  get znyp(): V4i { return new V4i(this.z, -1, this.y, 1); }
  get znzx(): V4i { return new V4i(this.z, -1, this.z, this.x); }
  get znzy(): V4i { return new V4i(this.z, -1, this.z, this.y); }
  get znzz(): V4i { return new V4i(this.z, -1, this.z, this.z); }
  get znzn(): V4i { return new V4i(this.z, -1, this.z, -1); }
  get znzo(): V4i { return new V4i(this.z, -1, this.z, 0); }
  get znzp(): V4i { return new V4i(this.z, -1, this.z, 1); }
  get znnx(): V4i { return new V4i(this.z, -1, -1, this.x); }
  get znny(): V4i { return new V4i(this.z, -1, -1, this.y); }
  get znnz(): V4i { return new V4i(this.z, -1, -1, this.z); }
  get znnn(): V4i { return new V4i(this.z, -1, -1, -1); }
  get znno(): V4i { return new V4i(this.z, -1, -1, 0); }
  get znnp(): V4i { return new V4i(this.z, -1, -1, 1); }
  get znox(): V4i { return new V4i(this.z, -1, 0, this.x); }
  get znoy(): V4i { return new V4i(this.z, -1, 0, this.y); }
  get znoz(): V4i { return new V4i(this.z, -1, 0, this.z); }
  get znon(): V4i { return new V4i(this.z, -1, 0, -1); }
  get znoo(): V4i { return new V4i(this.z, -1, 0, 0); }
  get znop(): V4i { return new V4i(this.z, -1, 0, 1); }
  get znpx(): V4i { return new V4i(this.z, -1, 1, this.x); }
  get znpy(): V4i { return new V4i(this.z, -1, 1, this.y); }
  get znpz(): V4i { return new V4i(this.z, -1, 1, this.z); }
  get znpn(): V4i { return new V4i(this.z, -1, 1, -1); }
  get znpo(): V4i { return new V4i(this.z, -1, 1, 0); }
  get znpp(): V4i { return new V4i(this.z, -1, 1, 1); }
  get zoxn(): V4i { return new V4i(this.z, 0, this.x, -1); }
  get zoyn(): V4i { return new V4i(this.z, 0, this.y, -1); }
  get zozn(): V4i { return new V4i(this.z, 0, this.z, -1); }
  get zonx(): V4i { return new V4i(this.z, 0, -1, this.x); }
  get zony(): V4i { return new V4i(this.z, 0, -1, this.y); }
  get zonz(): V4i { return new V4i(this.z, 0, -1, this.z); }
  get zonn(): V4i { return new V4i(this.z, 0, -1, -1); }
  get zono(): V4i { return new V4i(this.z, 0, -1, 0); }
  get zonp(): V4i { return new V4i(this.z, 0, -1, 1); }
  get zoon(): V4i { return new V4i(this.z, 0, 0, -1); }
  get zopn(): V4i { return new V4i(this.z, 0, 1, -1); }
  get zpxn(): V4i { return new V4i(this.z, 1, this.x, -1); }
  get zpyn(): V4i { return new V4i(this.z, 1, this.y, -1); }
  get zpzn(): V4i { return new V4i(this.z, 1, this.z, -1); }
  get zpnx(): V4i { return new V4i(this.z, 1, -1, this.x); }
  get zpny(): V4i { return new V4i(this.z, 1, -1, this.y); }
  get zpnz(): V4i { return new V4i(this.z, 1, -1, this.z); }
  get zpnn(): V4i { return new V4i(this.z, 1, -1, -1); }
  get zpno(): V4i { return new V4i(this.z, 1, -1, 0); }
  get zpnp(): V4i { return new V4i(this.z, 1, -1, 1); }
  get zpon(): V4i { return new V4i(this.z, 1, 0, -1); }
  get zppn(): V4i { return new V4i(this.z, 1, 1, -1); }
  get nxxx(): V4i { return new V4i(-1, this.x, this.x, this.x); }
  get nxxy(): V4i { return new V4i(-1, this.x, this.x, this.y); }
  get nxxz(): V4i { return new V4i(-1, this.x, this.x, this.z); }
  get nxxn(): V4i { return new V4i(-1, this.x, this.x, -1); }
  get nxxo(): V4i { return new V4i(-1, this.x, this.x, 0); }
  get nxxp(): V4i { return new V4i(-1, this.x, this.x, 1); }
  get nxyx(): V4i { return new V4i(-1, this.x, this.y, this.x); }
  get nxyy(): V4i { return new V4i(-1, this.x, this.y, this.y); }
  get nxyz(): V4i { return new V4i(-1, this.x, this.y, this.z); }
  get nxyn(): V4i { return new V4i(-1, this.x, this.y, -1); }
  get nxyo(): V4i { return new V4i(-1, this.x, this.y, 0); }
  get nxyp(): V4i { return new V4i(-1, this.x, this.y, 1); }
  get nxzx(): V4i { return new V4i(-1, this.x, this.z, this.x); }
  get nxzy(): V4i { return new V4i(-1, this.x, this.z, this.y); }
  get nxzz(): V4i { return new V4i(-1, this.x, this.z, this.z); }
  get nxzn(): V4i { return new V4i(-1, this.x, this.z, -1); }
  get nxzo(): V4i { return new V4i(-1, this.x, this.z, 0); }
  get nxzp(): V4i { return new V4i(-1, this.x, this.z, 1); }
  get nxnx(): V4i { return new V4i(-1, this.x, -1, this.x); }
  get nxny(): V4i { return new V4i(-1, this.x, -1, this.y); }
  get nxnz(): V4i { return new V4i(-1, this.x, -1, this.z); }
  get nxnn(): V4i { return new V4i(-1, this.x, -1, -1); }
  get nxno(): V4i { return new V4i(-1, this.x, -1, 0); }
  get nxnp(): V4i { return new V4i(-1, this.x, -1, 1); }
  get nxox(): V4i { return new V4i(-1, this.x, 0, this.x); }
  get nxoy(): V4i { return new V4i(-1, this.x, 0, this.y); }
  get nxoz(): V4i { return new V4i(-1, this.x, 0, this.z); }
  get nxon(): V4i { return new V4i(-1, this.x, 0, -1); }
  get nxoo(): V4i { return new V4i(-1, this.x, 0, 0); }
  get nxop(): V4i { return new V4i(-1, this.x, 0, 1); }
  get nxpx(): V4i { return new V4i(-1, this.x, 1, this.x); }
  get nxpy(): V4i { return new V4i(-1, this.x, 1, this.y); }
  get nxpz(): V4i { return new V4i(-1, this.x, 1, this.z); }
  get nxpn(): V4i { return new V4i(-1, this.x, 1, -1); }
  get nxpo(): V4i { return new V4i(-1, this.x, 1, 0); }
  get nxpp(): V4i { return new V4i(-1, this.x, 1, 1); }
  get nyxx(): V4i { return new V4i(-1, this.y, this.x, this.x); }
  get nyxy(): V4i { return new V4i(-1, this.y, this.x, this.y); }
  get nyxz(): V4i { return new V4i(-1, this.y, this.x, this.z); }
  get nyxn(): V4i { return new V4i(-1, this.y, this.x, -1); }
  get nyxo(): V4i { return new V4i(-1, this.y, this.x, 0); }
  get nyxp(): V4i { return new V4i(-1, this.y, this.x, 1); }
  get nyyx(): V4i { return new V4i(-1, this.y, this.y, this.x); }
  get nyyy(): V4i { return new V4i(-1, this.y, this.y, this.y); }
  get nyyz(): V4i { return new V4i(-1, this.y, this.y, this.z); }
  get nyyn(): V4i { return new V4i(-1, this.y, this.y, -1); }
  get nyyo(): V4i { return new V4i(-1, this.y, this.y, 0); }
  get nyyp(): V4i { return new V4i(-1, this.y, this.y, 1); }
  get nyzx(): V4i { return new V4i(-1, this.y, this.z, this.x); }
  get nyzy(): V4i { return new V4i(-1, this.y, this.z, this.y); }
  get nyzz(): V4i { return new V4i(-1, this.y, this.z, this.z); }
  get nyzn(): V4i { return new V4i(-1, this.y, this.z, -1); }
  get nyzo(): V4i { return new V4i(-1, this.y, this.z, 0); }
  get nyzp(): V4i { return new V4i(-1, this.y, this.z, 1); }
  get nynx(): V4i { return new V4i(-1, this.y, -1, this.x); }
  get nyny(): V4i { return new V4i(-1, this.y, -1, this.y); }
  get nynz(): V4i { return new V4i(-1, this.y, -1, this.z); }
  get nynn(): V4i { return new V4i(-1, this.y, -1, -1); }
  get nyno(): V4i { return new V4i(-1, this.y, -1, 0); }
  get nynp(): V4i { return new V4i(-1, this.y, -1, 1); }
  get nyox(): V4i { return new V4i(-1, this.y, 0, this.x); }
  get nyoy(): V4i { return new V4i(-1, this.y, 0, this.y); }
  get nyoz(): V4i { return new V4i(-1, this.y, 0, this.z); }
  get nyon(): V4i { return new V4i(-1, this.y, 0, -1); }
  get nyoo(): V4i { return new V4i(-1, this.y, 0, 0); }
  get nyop(): V4i { return new V4i(-1, this.y, 0, 1); }
  get nypx(): V4i { return new V4i(-1, this.y, 1, this.x); }
  get nypy(): V4i { return new V4i(-1, this.y, 1, this.y); }
  get nypz(): V4i { return new V4i(-1, this.y, 1, this.z); }
  get nypn(): V4i { return new V4i(-1, this.y, 1, -1); }
  get nypo(): V4i { return new V4i(-1, this.y, 1, 0); }
  get nypp(): V4i { return new V4i(-1, this.y, 1, 1); }
  get nzxx(): V4i { return new V4i(-1, this.z, this.x, this.x); }
  get nzxy(): V4i { return new V4i(-1, this.z, this.x, this.y); }
  get nzxz(): V4i { return new V4i(-1, this.z, this.x, this.z); }
  get nzxn(): V4i { return new V4i(-1, this.z, this.x, -1); }
  get nzxo(): V4i { return new V4i(-1, this.z, this.x, 0); }
  get nzxp(): V4i { return new V4i(-1, this.z, this.x, 1); }
  get nzyx(): V4i { return new V4i(-1, this.z, this.y, this.x); }
  get nzyy(): V4i { return new V4i(-1, this.z, this.y, this.y); }
  get nzyz(): V4i { return new V4i(-1, this.z, this.y, this.z); }
  get nzyn(): V4i { return new V4i(-1, this.z, this.y, -1); }
  get nzyo(): V4i { return new V4i(-1, this.z, this.y, 0); }
  get nzyp(): V4i { return new V4i(-1, this.z, this.y, 1); }
  get nzzx(): V4i { return new V4i(-1, this.z, this.z, this.x); }
  get nzzy(): V4i { return new V4i(-1, this.z, this.z, this.y); }
  get nzzz(): V4i { return new V4i(-1, this.z, this.z, this.z); }
  get nzzn(): V4i { return new V4i(-1, this.z, this.z, -1); }
  get nzzo(): V4i { return new V4i(-1, this.z, this.z, 0); }
  get nzzp(): V4i { return new V4i(-1, this.z, this.z, 1); }
  get nznx(): V4i { return new V4i(-1, this.z, -1, this.x); }
  get nzny(): V4i { return new V4i(-1, this.z, -1, this.y); }
  get nznz(): V4i { return new V4i(-1, this.z, -1, this.z); }
  get nznn(): V4i { return new V4i(-1, this.z, -1, -1); }
  get nzno(): V4i { return new V4i(-1, this.z, -1, 0); }
  get nznp(): V4i { return new V4i(-1, this.z, -1, 1); }
  get nzox(): V4i { return new V4i(-1, this.z, 0, this.x); }
  get nzoy(): V4i { return new V4i(-1, this.z, 0, this.y); }
  get nzoz(): V4i { return new V4i(-1, this.z, 0, this.z); }
  get nzon(): V4i { return new V4i(-1, this.z, 0, -1); }
  get nzoo(): V4i { return new V4i(-1, this.z, 0, 0); }
  get nzop(): V4i { return new V4i(-1, this.z, 0, 1); }
  get nzpx(): V4i { return new V4i(-1, this.z, 1, this.x); }
  get nzpy(): V4i { return new V4i(-1, this.z, 1, this.y); }
  get nzpz(): V4i { return new V4i(-1, this.z, 1, this.z); }
  get nzpn(): V4i { return new V4i(-1, this.z, 1, -1); }
  get nzpo(): V4i { return new V4i(-1, this.z, 1, 0); }
  get nzpp(): V4i { return new V4i(-1, this.z, 1, 1); }
  get nnxx(): V4i { return new V4i(-1, -1, this.x, this.x); }
  get nnxy(): V4i { return new V4i(-1, -1, this.x, this.y); }
  get nnxz(): V4i { return new V4i(-1, -1, this.x, this.z); }
  get nnxn(): V4i { return new V4i(-1, -1, this.x, -1); }
  get nnxo(): V4i { return new V4i(-1, -1, this.x, 0); }
  get nnxp(): V4i { return new V4i(-1, -1, this.x, 1); }
  get nnyx(): V4i { return new V4i(-1, -1, this.y, this.x); }
  get nnyy(): V4i { return new V4i(-1, -1, this.y, this.y); }
  get nnyz(): V4i { return new V4i(-1, -1, this.y, this.z); }
  get nnyn(): V4i { return new V4i(-1, -1, this.y, -1); }
  get nnyo(): V4i { return new V4i(-1, -1, this.y, 0); }
  get nnyp(): V4i { return new V4i(-1, -1, this.y, 1); }
  get nnzx(): V4i { return new V4i(-1, -1, this.z, this.x); }
  get nnzy(): V4i { return new V4i(-1, -1, this.z, this.y); }
  get nnzz(): V4i { return new V4i(-1, -1, this.z, this.z); }
  get nnzn(): V4i { return new V4i(-1, -1, this.z, -1); }
  get nnzo(): V4i { return new V4i(-1, -1, this.z, 0); }
  get nnzp(): V4i { return new V4i(-1, -1, this.z, 1); }
  get nnnx(): V4i { return new V4i(-1, -1, -1, this.x); }
  get nnny(): V4i { return new V4i(-1, -1, -1, this.y); }
  get nnnz(): V4i { return new V4i(-1, -1, -1, this.z); }
  get nnox(): V4i { return new V4i(-1, -1, 0, this.x); }
  get nnoy(): V4i { return new V4i(-1, -1, 0, this.y); }
  get nnoz(): V4i { return new V4i(-1, -1, 0, this.z); }
  get nnpx(): V4i { return new V4i(-1, -1, 1, this.x); }
  get nnpy(): V4i { return new V4i(-1, -1, 1, this.y); }
  get nnpz(): V4i { return new V4i(-1, -1, 1, this.z); }
  get noxx(): V4i { return new V4i(-1, 0, this.x, this.x); }
  get noxy(): V4i { return new V4i(-1, 0, this.x, this.y); }
  get noxz(): V4i { return new V4i(-1, 0, this.x, this.z); }
  get noxn(): V4i { return new V4i(-1, 0, this.x, -1); }
  get noxo(): V4i { return new V4i(-1, 0, this.x, 0); }
  get noxp(): V4i { return new V4i(-1, 0, this.x, 1); }
  get noyx(): V4i { return new V4i(-1, 0, this.y, this.x); }
  get noyy(): V4i { return new V4i(-1, 0, this.y, this.y); }
  get noyz(): V4i { return new V4i(-1, 0, this.y, this.z); }
  get noyn(): V4i { return new V4i(-1, 0, this.y, -1); }
  get noyo(): V4i { return new V4i(-1, 0, this.y, 0); }
  get noyp(): V4i { return new V4i(-1, 0, this.y, 1); }
  get nozx(): V4i { return new V4i(-1, 0, this.z, this.x); }
  get nozy(): V4i { return new V4i(-1, 0, this.z, this.y); }
  get nozz(): V4i { return new V4i(-1, 0, this.z, this.z); }
  get nozn(): V4i { return new V4i(-1, 0, this.z, -1); }
  get nozo(): V4i { return new V4i(-1, 0, this.z, 0); }
  get nozp(): V4i { return new V4i(-1, 0, this.z, 1); }
  get nonx(): V4i { return new V4i(-1, 0, -1, this.x); }
  get nony(): V4i { return new V4i(-1, 0, -1, this.y); }
  get nonz(): V4i { return new V4i(-1, 0, -1, this.z); }
  get noox(): V4i { return new V4i(-1, 0, 0, this.x); }
  get nooy(): V4i { return new V4i(-1, 0, 0, this.y); }
  get nooz(): V4i { return new V4i(-1, 0, 0, this.z); }
  get nopx(): V4i { return new V4i(-1, 0, 1, this.x); }
  get nopy(): V4i { return new V4i(-1, 0, 1, this.y); }
  get nopz(): V4i { return new V4i(-1, 0, 1, this.z); }
  get npxx(): V4i { return new V4i(-1, 1, this.x, this.x); }
  get npxy(): V4i { return new V4i(-1, 1, this.x, this.y); }
  get npxz(): V4i { return new V4i(-1, 1, this.x, this.z); }
  get npxn(): V4i { return new V4i(-1, 1, this.x, -1); }
  get npxo(): V4i { return new V4i(-1, 1, this.x, 0); }
  get npxp(): V4i { return new V4i(-1, 1, this.x, 1); }
  get npyx(): V4i { return new V4i(-1, 1, this.y, this.x); }
  get npyy(): V4i { return new V4i(-1, 1, this.y, this.y); }
  get npyz(): V4i { return new V4i(-1, 1, this.y, this.z); }
  get npyn(): V4i { return new V4i(-1, 1, this.y, -1); }
  get npyo(): V4i { return new V4i(-1, 1, this.y, 0); }
  get npyp(): V4i { return new V4i(-1, 1, this.y, 1); }
  get npzx(): V4i { return new V4i(-1, 1, this.z, this.x); }
  get npzy(): V4i { return new V4i(-1, 1, this.z, this.y); }
  get npzz(): V4i { return new V4i(-1, 1, this.z, this.z); }
  get npzn(): V4i { return new V4i(-1, 1, this.z, -1); }
  get npzo(): V4i { return new V4i(-1, 1, this.z, 0); }
  get npzp(): V4i { return new V4i(-1, 1, this.z, 1); }
  get npnx(): V4i { return new V4i(-1, 1, -1, this.x); }
  get npny(): V4i { return new V4i(-1, 1, -1, this.y); }
  get npnz(): V4i { return new V4i(-1, 1, -1, this.z); }
  get npox(): V4i { return new V4i(-1, 1, 0, this.x); }
  get npoy(): V4i { return new V4i(-1, 1, 0, this.y); }
  get npoz(): V4i { return new V4i(-1, 1, 0, this.z); }
  get nppx(): V4i { return new V4i(-1, 1, 1, this.x); }
  get nppy(): V4i { return new V4i(-1, 1, 1, this.y); }
  get nppz(): V4i { return new V4i(-1, 1, 1, this.z); }
  get oxxn(): V4i { return new V4i(0, this.x, this.x, -1); }
  get oxyn(): V4i { return new V4i(0, this.x, this.y, -1); }
  get oxzn(): V4i { return new V4i(0, this.x, this.z, -1); }
  get oxnx(): V4i { return new V4i(0, this.x, -1, this.x); }
  get oxny(): V4i { return new V4i(0, this.x, -1, this.y); }
  get oxnz(): V4i { return new V4i(0, this.x, -1, this.z); }
  get oxnn(): V4i { return new V4i(0, this.x, -1, -1); }
  get oxno(): V4i { return new V4i(0, this.x, -1, 0); }
  get oxnp(): V4i { return new V4i(0, this.x, -1, 1); }
  get oxon(): V4i { return new V4i(0, this.x, 0, -1); }
  get oxpn(): V4i { return new V4i(0, this.x, 1, -1); }
  get oyxn(): V4i { return new V4i(0, this.y, this.x, -1); }
  get oyyn(): V4i { return new V4i(0, this.y, this.y, -1); }
  get oyzn(): V4i { return new V4i(0, this.y, this.z, -1); }
  get oynx(): V4i { return new V4i(0, this.y, -1, this.x); }
  get oyny(): V4i { return new V4i(0, this.y, -1, this.y); }
  get oynz(): V4i { return new V4i(0, this.y, -1, this.z); }
  get oynn(): V4i { return new V4i(0, this.y, -1, -1); }
  get oyno(): V4i { return new V4i(0, this.y, -1, 0); }
  get oynp(): V4i { return new V4i(0, this.y, -1, 1); }
  get oyon(): V4i { return new V4i(0, this.y, 0, -1); }
  get oypn(): V4i { return new V4i(0, this.y, 1, -1); }
  get ozxn(): V4i { return new V4i(0, this.z, this.x, -1); }
  get ozyn(): V4i { return new V4i(0, this.z, this.y, -1); }
  get ozzn(): V4i { return new V4i(0, this.z, this.z, -1); }
  get oznx(): V4i { return new V4i(0, this.z, -1, this.x); }
  get ozny(): V4i { return new V4i(0, this.z, -1, this.y); }
  get oznz(): V4i { return new V4i(0, this.z, -1, this.z); }
  get oznn(): V4i { return new V4i(0, this.z, -1, -1); }
  get ozno(): V4i { return new V4i(0, this.z, -1, 0); }
  get oznp(): V4i { return new V4i(0, this.z, -1, 1); }
  get ozon(): V4i { return new V4i(0, this.z, 0, -1); }
  get ozpn(): V4i { return new V4i(0, this.z, 1, -1); }
  get onxx(): V4i { return new V4i(0, -1, this.x, this.x); }
  get onxy(): V4i { return new V4i(0, -1, this.x, this.y); }
  get onxz(): V4i { return new V4i(0, -1, this.x, this.z); }
  get onxn(): V4i { return new V4i(0, -1, this.x, -1); }
  get onxo(): V4i { return new V4i(0, -1, this.x, 0); }
  get onxp(): V4i { return new V4i(0, -1, this.x, 1); }
  get onyx(): V4i { return new V4i(0, -1, this.y, this.x); }
  get onyy(): V4i { return new V4i(0, -1, this.y, this.y); }
  get onyz(): V4i { return new V4i(0, -1, this.y, this.z); }
  get onyn(): V4i { return new V4i(0, -1, this.y, -1); }
  get onyo(): V4i { return new V4i(0, -1, this.y, 0); }
  get onyp(): V4i { return new V4i(0, -1, this.y, 1); }
  get onzx(): V4i { return new V4i(0, -1, this.z, this.x); }
  get onzy(): V4i { return new V4i(0, -1, this.z, this.y); }
  get onzz(): V4i { return new V4i(0, -1, this.z, this.z); }
  get onzn(): V4i { return new V4i(0, -1, this.z, -1); }
  get onzo(): V4i { return new V4i(0, -1, this.z, 0); }
  get onzp(): V4i { return new V4i(0, -1, this.z, 1); }
  get onnx(): V4i { return new V4i(0, -1, -1, this.x); }
  get onny(): V4i { return new V4i(0, -1, -1, this.y); }
  get onnz(): V4i { return new V4i(0, -1, -1, this.z); }
  get onox(): V4i { return new V4i(0, -1, 0, this.x); }
  get onoy(): V4i { return new V4i(0, -1, 0, this.y); }
  get onoz(): V4i { return new V4i(0, -1, 0, this.z); }
  get onpx(): V4i { return new V4i(0, -1, 1, this.x); }
  get onpy(): V4i { return new V4i(0, -1, 1, this.y); }
  get onpz(): V4i { return new V4i(0, -1, 1, this.z); }
  get ooxn(): V4i { return new V4i(0, 0, this.x, -1); }
  get ooyn(): V4i { return new V4i(0, 0, this.y, -1); }
  get oozn(): V4i { return new V4i(0, 0, this.z, -1); }
  get oonx(): V4i { return new V4i(0, 0, -1, this.x); }
  get oony(): V4i { return new V4i(0, 0, -1, this.y); }
  get oonz(): V4i { return new V4i(0, 0, -1, this.z); }
  get opxn(): V4i { return new V4i(0, 1, this.x, -1); }
  get opyn(): V4i { return new V4i(0, 1, this.y, -1); }
  get opzn(): V4i { return new V4i(0, 1, this.z, -1); }
  get opnx(): V4i { return new V4i(0, 1, -1, this.x); }
  get opny(): V4i { return new V4i(0, 1, -1, this.y); }
  get opnz(): V4i { return new V4i(0, 1, -1, this.z); }
  get pxxn(): V4i { return new V4i(1, this.x, this.x, -1); }
  get pxyn(): V4i { return new V4i(1, this.x, this.y, -1); }
  get pxzn(): V4i { return new V4i(1, this.x, this.z, -1); }
  get pxnx(): V4i { return new V4i(1, this.x, -1, this.x); }
  get pxny(): V4i { return new V4i(1, this.x, -1, this.y); }
  get pxnz(): V4i { return new V4i(1, this.x, -1, this.z); }
  get pxnn(): V4i { return new V4i(1, this.x, -1, -1); }
  get pxno(): V4i { return new V4i(1, this.x, -1, 0); }
  get pxnp(): V4i { return new V4i(1, this.x, -1, 1); }
  get pxon(): V4i { return new V4i(1, this.x, 0, -1); }
  get pxpn(): V4i { return new V4i(1, this.x, 1, -1); }
  get pyxn(): V4i { return new V4i(1, this.y, this.x, -1); }
  get pyyn(): V4i { return new V4i(1, this.y, this.y, -1); }
  get pyzn(): V4i { return new V4i(1, this.y, this.z, -1); }
  get pynx(): V4i { return new V4i(1, this.y, -1, this.x); }
  get pyny(): V4i { return new V4i(1, this.y, -1, this.y); }
  get pynz(): V4i { return new V4i(1, this.y, -1, this.z); }
  get pynn(): V4i { return new V4i(1, this.y, -1, -1); }
  get pyno(): V4i { return new V4i(1, this.y, -1, 0); }
  get pynp(): V4i { return new V4i(1, this.y, -1, 1); }
  get pyon(): V4i { return new V4i(1, this.y, 0, -1); }
  get pypn(): V4i { return new V4i(1, this.y, 1, -1); }
  get pzxn(): V4i { return new V4i(1, this.z, this.x, -1); }
  get pzyn(): V4i { return new V4i(1, this.z, this.y, -1); }
  get pzzn(): V4i { return new V4i(1, this.z, this.z, -1); }
  get pznx(): V4i { return new V4i(1, this.z, -1, this.x); }
  get pzny(): V4i { return new V4i(1, this.z, -1, this.y); }
  get pznz(): V4i { return new V4i(1, this.z, -1, this.z); }
  get pznn(): V4i { return new V4i(1, this.z, -1, -1); }
  get pzno(): V4i { return new V4i(1, this.z, -1, 0); }
  get pznp(): V4i { return new V4i(1, this.z, -1, 1); }
  get pzon(): V4i { return new V4i(1, this.z, 0, -1); }
  get pzpn(): V4i { return new V4i(1, this.z, 1, -1); }
  get pnxx(): V4i { return new V4i(1, -1, this.x, this.x); }
  get pnxy(): V4i { return new V4i(1, -1, this.x, this.y); }
  get pnxz(): V4i { return new V4i(1, -1, this.x, this.z); }
  get pnxn(): V4i { return new V4i(1, -1, this.x, -1); }
  get pnxo(): V4i { return new V4i(1, -1, this.x, 0); }
  get pnxp(): V4i { return new V4i(1, -1, this.x, 1); }
  get pnyx(): V4i { return new V4i(1, -1, this.y, this.x); }
  get pnyy(): V4i { return new V4i(1, -1, this.y, this.y); }
  get pnyz(): V4i { return new V4i(1, -1, this.y, this.z); }
  get pnyn(): V4i { return new V4i(1, -1, this.y, -1); }
  get pnyo(): V4i { return new V4i(1, -1, this.y, 0); }
  get pnyp(): V4i { return new V4i(1, -1, this.y, 1); }
  get pnzx(): V4i { return new V4i(1, -1, this.z, this.x); }
  get pnzy(): V4i { return new V4i(1, -1, this.z, this.y); }
  get pnzz(): V4i { return new V4i(1, -1, this.z, this.z); }
  get pnzn(): V4i { return new V4i(1, -1, this.z, -1); }
  get pnzo(): V4i { return new V4i(1, -1, this.z, 0); }
  get pnzp(): V4i { return new V4i(1, -1, this.z, 1); }
  get pnnx(): V4i { return new V4i(1, -1, -1, this.x); }
  get pnny(): V4i { return new V4i(1, -1, -1, this.y); }
  get pnnz(): V4i { return new V4i(1, -1, -1, this.z); }
  get pnox(): V4i { return new V4i(1, -1, 0, this.x); }
  get pnoy(): V4i { return new V4i(1, -1, 0, this.y); }
  get pnoz(): V4i { return new V4i(1, -1, 0, this.z); }
  get pnpx(): V4i { return new V4i(1, -1, 1, this.x); }
  get pnpy(): V4i { return new V4i(1, -1, 1, this.y); }
  get pnpz(): V4i { return new V4i(1, -1, 1, this.z); }
  get poxn(): V4i { return new V4i(1, 0, this.x, -1); }
  get poyn(): V4i { return new V4i(1, 0, this.y, -1); }
  get pozn(): V4i { return new V4i(1, 0, this.z, -1); }
  get ponx(): V4i { return new V4i(1, 0, -1, this.x); }
  get pony(): V4i { return new V4i(1, 0, -1, this.y); }
  get ponz(): V4i { return new V4i(1, 0, -1, this.z); }
  get ppxn(): V4i { return new V4i(1, 1, this.x, -1); }
  get ppyn(): V4i { return new V4i(1, 1, this.y, -1); }
  get ppzn(): V4i { return new V4i(1, 1, this.z, -1); }
  get ppnx(): V4i { return new V4i(1, 1, -1, this.x); }
  get ppny(): V4i { return new V4i(1, 1, -1, this.y); }
  get ppnz(): V4i { return new V4i(1, 1, -1, this.z); }
  static get ooo(): V3i { return new V3i(0, 0, 0); }
  static get ooi(): V3i { return new V3i(0, 0, 1); }
  static get oio(): V3i { return new V3i(0, 1, 0); }
  static get oii(): V3i { return new V3i(0, 1, 1); }
  static get ioo(): V3i { return new V3i(1, 0, 0); }
  static get ioi(): V3i { return new V3i(1, 0, 1); }
  static get iio(): V3i { return new V3i(1, 1, 0); }
  static get iii(): V3i { return new V3i(1, 1, 1); }
  static get nnn(): V3i { return new V3i(-1, -1, -1); }
  static get nno(): V3i { return new V3i(-1, -1, 0); }
  static get nnp(): V3i { return new V3i(-1, -1, 1); }
  static get non(): V3i { return new V3i(-1, 0, -1); }
  static get noo(): V3i { return new V3i(-1, 0, 0); }
  static get nop(): V3i { return new V3i(-1, 0, 1); }
  static get npn(): V3i { return new V3i(-1, 1, -1); }
  static get npo(): V3i { return new V3i(-1, 1, 0); }
  static get npp(): V3i { return new V3i(-1, 1, 1); }
  static get onn(): V3i { return new V3i(0, -1, -1); }
  static get ono(): V3i { return new V3i(0, -1, 0); }
  static get onp(): V3i { return new V3i(0, -1, 1); }
  static get oon(): V3i { return new V3i(0, 0, -1); }
  static get opn(): V3i { return new V3i(0, 1, -1); }
  static get pnn(): V3i { return new V3i(1, -1, -1); }
  static get pno(): V3i { return new V3i(1, -1, 0); }
  static get pnp(): V3i { return new V3i(1, -1, 1); }
  static get pon(): V3i { return new V3i(1, 0, -1); }
  static get ppn(): V3i { return new V3i(1, 1, -1); }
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
  get normalized(): V3d { return ((l) => { if (l === 0) return new V3d(0, 0, 0); const s = 1 / l; return new V3d(this.x * s, this.y * s, this.z * s); })(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z)); }
  get size3i(): V3i { return this; }
  get dim(): number { return 3; }
  static get dimension(): number { return 3; }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3l(): V3l { return new V3l(this.x, this.y, this.z); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(this.x, this.y, this.z, 0); }
  toV4l(): V4l { return new V4l(this.x, this.y, this.z, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  static fromV3ui(v: V3ui): V3i { return new V3i(v); }
  static fromV3l(v: V3l): V3i { return new V3i(v); }
  static fromV3f(v: V3f): V3i { return new V3i(v); }
  static fromV3d(v: V3d): V3i { return new V3i(v); }
  static abs(v: V3i): V3i { return new V3i(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)); }
  static linearInterp(...a: unknown[]): V3i { return new V3i(((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 0))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 1))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 2)))); }
  static min(...a: unknown[]): V3i { return new V3i((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static max(...a: unknown[]): V3i { return new V3i((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static saturate(v: V3i): V3i { return new V3i(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z))); }
  static divideByInt(...a: unknown[]): V3i { return new V3i((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  set(x: number, y: number, z: number): void { return (this.x = x, this.y = y, this.z = z, undefined); }
  getValueAt(index: number): number { return this._data[index]!; }
  clampExcl(...a: unknown[]): V3i { return new V3i((F.clampExcl as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampExcl as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampExcl as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  clampWrap(...a: unknown[]): V3i { return new V3i((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  saturate(): V3i { return new V3i(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z))); }
  signumi(...a: unknown[]): V3i { return new V3i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.signumi as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  signum(): V3i { return new V3i(Math.sign(this.x), Math.sign(this.y), Math.sign(this.z)); }
  sqrt(): V3d { return new V3d(Math.sqrt(this.x), Math.sqrt(this.y), Math.sqrt(this.z)); }
  cbrt(): V3d { return new V3d(Math.cbrt(this.x), Math.cbrt(this.y), Math.cbrt(this.z)); }
  square(): V3i { return new V3i((this.x * this.x), (this.y * this.y), (this.z * this.z)); }
  pown(...a: unknown[]): V3i { return new V3i((F.pownInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pownInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pownInt as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  pow(e: number | V3f | V3d): V3f | V3d { return e instanceof V3f ? new V3f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1))), Math.fround(Math.pow(this.z, comp(e, 2)))) : new V3d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1)), Math.pow(this.z, comp(e, 2))); }
  power(e: number | V3f | V3d): V3f | V3d { return e instanceof V3f ? new V3f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1))), Math.fround(Math.pow(this.z, comp(e, 2)))) : new V3d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1)), Math.pow(this.z, comp(e, 2))); }
  exp(): V3d { return new V3d(Math.exp(this.x), Math.exp(this.y), Math.exp(this.z)); }
  log(base?: number): V3d { return new V3d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base)), (base === undefined ? Math.log(this.z) : Math.log(this.z) / Math.log(base))); }
  log2(): V3d { return new V3d(Math.log2(this.x), Math.log2(this.y), Math.log2(this.z)); }
  log2Int(...a: unknown[]): V3i { return new V3i((F.log2IntOfInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2IntOfInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2IntOfInt as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  log10(): V3d { return new V3d(Math.log10(this.x), Math.log10(this.y), Math.log10(this.z)); }
  modP(...a: unknown[]): V3i { return new V3i((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.modP as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  powerOfTwo(): V3l { return new V3l(F.powerOfTwoLong(this.x), F.powerOfTwoLong(this.y), F.powerOfTwoLong(this.z)); }
  nextPowerOfTwo(...a: unknown[]): V3i { return new V3i((F.nextPowerOfTwo as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.nextPowerOfTwo as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.nextPowerOfTwo as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  prevPowerOfTwo(...a: unknown[]): V3i { return new V3i((F.prevPowerOfTwo as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.prevPowerOfTwo as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.prevPowerOfTwo as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  step(...a: unknown[]): V3i { return new V3i((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  invLerp(...a: unknown[]): V3d { return new V3d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.invLerp as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  greatestCommonDivisor(...a: unknown[]): V3i { return new V3i((F.greatestCommonDivisor as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  leastCommonMultiple(...a: unknown[]): V3i { return new V3i((F.leastCommonMultiple as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.leastCommonMultiple as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.leastCommonMultiple as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  floatFromBits(): V3f { return new V3f(F.floatFromBits(this.x), F.floatFromBits(this.y), F.floatFromBits(this.z)); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))); }
  isTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon; }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p), 1 / p); }
  distance1(o: V3i): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z); }
  distanceMax(o: V3i): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  distanceMin(o: V3i): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  distanceToLine(p0: V3i, p1: V3i): number { return lineDistance(this._data, p0._data, p1._data, false); }
  distanceToInfiniteLine(p0: V3i, p1: V3i): number { return lineDistance(this._data, p0._data, p1._data, true); }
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
  anyTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon || Math.abs(this.z) < epsilon; }
  allTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon; }
  static { const p = V3i.prototype as any;
    p.clamp = function (this: V3i, a: unknown, b: unknown) { return new V3i((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z)); };
    p.min = function (this: V3i, ...a: unknown[]) { const all = a.flat(); return new V3i(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2)))); };
    p.max = function (this: V3i, ...a: unknown[]) { const all = a.flat(); return new V3i(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2)))); };
    { const own = p.equals; p.equals = function (this: V3i, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o && this.z === o : own.call(this, o); }; }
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
  static "&"(a: V3i, b: V3i): V3i;
  static "&"(a: V3i, b: number): V3i;
  static "&"(a: number, b: V3i): V3i;
  static "&"(a: any, b: any): V3i { return typeof a === "number" ? b.bitAnd(a) : a.bitAnd(b); }
  static "|"(a: V3i, b: V3i): V3i;
  static "|"(a: V3i, b: number): V3i;
  static "|"(a: number, b: V3i): V3i;
  static "|"(a: any, b: any): V3i { return typeof a === "number" ? b.bitOr(a) : a.bitOr(b); }
  static "^"(a: V3i, b: V3i): V3i;
  static "^"(a: V3i, b: number): V3i;
  static "^"(a: number, b: V3i): V3i;
  static "^"(a: any, b: any): V3i { return typeof a === "number" ? b.bitXor(a) : a.bitXor(b); }
  static "<<"(a: V3i, b: number): V3i { return a.shiftLeft(b); }
  static ">>"(a: V3i, b: number): V3i { return a.shiftRight(b); }
  static "~"(a: V3i): V3i { return a.bitNot(); }
  // </generated>
}
