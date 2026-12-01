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
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V2i } from "./v2i.js";
import { V2f } from "./v2f.js";
import { V2d } from "./v2d.js";
import { V3i } from "./v3i.js";
import { V3f } from "./v3f.js";
import { V3d } from "./v3d.js";
import { V4i } from "./v4i.js";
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
  get dim(): number { return 3; }
  static get dimension(): number { return 3; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  static fromV3i(v: V3i): V3ui { return new V3ui(v); }
  static fromV3f(v: V3f): V3ui { return new V3ui(v); }
  static fromV3d(v: V3d): V3ui { return new V3ui(v); }
  static linearInterp(...a: unknown[]): V3ui { return new V3ui((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static min(...a: unknown[]): V3ui { return new V3ui((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static max(...a: unknown[]): V3ui { return new V3ui((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static saturate(v: V3ui): V3ui { return new V3ui(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z))); }
  set(x: number, y: number, z: number): void { return (this.x = x, this.y = y, this.z = z, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  clampWrap(...a: unknown[]): V3ui { return new V3ui((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  saturate(): V3ui { return new V3ui(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z))); }
  square(): V3ui { return new V3ui((this.x * this.x), (this.y * this.y), (this.z * this.z)); }
  pown(...a: unknown[]): V3ui { return new V3ui((F.pown as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pown as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pown as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  log2Int(...a: unknown[]): V3i { return new V3i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2Int as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  step(...a: unknown[]): V3ui { return new V3ui((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p), 1 / p); }
  distance1(o: V3ui): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z); }
  distanceMax(o: V3ui): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  distanceMin(o: V3ui): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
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
  static { const p = V3ui.prototype as any;
    p.clamp = function (this: V3ui, a: unknown, b: unknown) { return new V3ui((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z)); };
    p.min = function (this: V3ui, ...a: unknown[]) { const all = a.flat(); return new V3ui(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2)))); };
    p.max = function (this: V3ui, ...a: unknown[]) { const all = a.flat(); return new V3ui(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2)))); };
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
  // </generated>
}
