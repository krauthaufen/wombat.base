// V2ui — 2-component uint32 vector.
//
// Backed by an `Uint32Array` of length 2. Components are truncated
// toward zero on assignment (TypedArray semantics).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2b } from "./v2b.js";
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
const COMPONENT_COUNT = 2;
const BYTES = COMPONENT_COUNT * U32_BYTES;

export class V2ui {
  static readonly __aardworxMathBrand: "V2ui" = "V2ui";

  /** @internal */
  readonly _data: Uint32Array;

  constructor(x?: number, y?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || arguments.length === 1) [x, y] = vectorArgs(2, arguments, true) as [number, number];
    this._data = new Uint32Array([x, y] as number[]);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V2ui {
    const v = Object.create(V2ui.prototype) as { _data: Uint32Array };
    v._data = new Uint32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V2ui;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  static readonly zero: V2ui = new V2ui(0, 0);
  static readonly one: V2ui = new V2ui(1, 1);
  static readonly unitX: V2ui = new V2ui(1, 0);
  static readonly unitY: V2ui = new V2ui(0, 1);

  static splat(s: number): V2ui { return new V2ui(s, s); }

  static copy(other: V2ui): V2ui {
    return new V2ui(other._data[0]!, other._data[1]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V2ui {
    return new V2ui(arr[offset]!, arr[offset + 1]!);
  }

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }

  add(other: V2ui): V2ui {
    return new V2ui(this._data[0]! + other._data[0]!, this._data[1]! + other._data[1]!);
  }
  sub(other: V2ui): V2ui {
    return new V2ui(this._data[0]! - other._data[0]!, this._data[1]! - other._data[1]!);
  }

  mul(other: V2ui | number): V2ui {
    if (typeof other === "number") {
      return new V2ui(this._data[0]! * other, this._data[1]! * other);
    }
    return new V2ui(this._data[0]! * other._data[0]!, this._data[1]! * other._data[1]!);
  }

  div(other: V2ui | number): V2ui {
    if (typeof other === "number") {
      return new V2ui(this._data[0]! / other, this._data[1]! / other);
    }
    return new V2ui(this._data[0]! / other._data[0]!, this._data[1]! / other._data[1]!);
  }

  mod(other: V2ui | number): V2ui {
    if (typeof other === "number") {
      return new V2ui(this._data[0]! % other, this._data[1]! % other);
    }
    return new V2ui(this._data[0]! % other._data[0]!, this._data[1]! % other._data[1]!);
  }

  // ---------- bitwise ----------

  bitAnd(other: V2ui | number): V2ui {
    if (typeof other === "number") return new V2ui(this._data[0]! & other, this._data[1]! & other);
    return new V2ui(this._data[0]! & other._data[0]!, this._data[1]! & other._data[1]!);
  }
  bitOr(other: V2ui | number): V2ui {
    if (typeof other === "number") return new V2ui(this._data[0]! | other, this._data[1]! | other);
    return new V2ui(this._data[0]! | other._data[0]!, this._data[1]! | other._data[1]!);
  }
  bitXor(other: V2ui | number): V2ui {
    if (typeof other === "number") return new V2ui(this._data[0]! ^ other, this._data[1]! ^ other);
    return new V2ui(this._data[0]! ^ other._data[0]!, this._data[1]! ^ other._data[1]!);
  }
  bitNot(): V2ui { return new V2ui(~this._data[0]!, ~this._data[1]!); }
  shiftLeft(s: number): V2ui { return new V2ui(this._data[0]! << s, this._data[1]! << s); }
  shiftRight(s: number): V2ui { return new V2ui(this._data[0]! >> s, this._data[1]! >> s); }

  dot(other: V2ui): number {
    return this._data[0]! * other._data[0]! + this._data[1]! * other._data[1]!;
  }

  /** Scalar perp-dot. */
  crossZ(other: V2ui): number {
    return this._data[0]! * other._data[1]! - this._data[1]! * other._data[0]!;
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!;
    return x * x + y * y;
  }
  length(): number { return Math.sqrt(this.lengthSquared()); }
  distanceSquared(other: V2ui): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    return dx * dx + dy * dy;
  }
  distance(other: V2ui): number { return Math.sqrt(this.distanceSquared(other)); }

  abs(): V2ui { return new V2ui(Math.abs(this._data[0]!), Math.abs(this._data[1]!)); }
  floor(): V2ui { return V2ui.copy(this); }
  ceil(): V2ui { return V2ui.copy(this); }
  round(): V2ui { return V2ui.copy(this); }
  fract(): V2ui { return V2ui.zero; }
  sign(): V2ui { return new V2ui(Math.sign(this._data[0]!), Math.sign(this._data[1]!)); }

  min(other: V2ui): V2ui {
    return new V2ui(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
    );
  }
  max(other: V2ui): V2ui {
    return new V2ui(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
    );
  }
  clamp(lo: V2ui, hi: V2ui): V2ui {
    return new V2ui(
      Math.min(Math.max(this._data[0]!, lo._data[0]!), hi._data[0]!),
      Math.min(Math.max(this._data[1]!, lo._data[1]!), hi._data[1]!),
    );
  }

  minComp(): number { return Math.min(this._data[0]!, this._data[1]!); }
  maxComp(): number { return Math.max(this._data[0]!, this._data[1]!); }
  sumComp(): number { return this._data[0]! + this._data[1]!; }

  lt(other: V2ui): V2b { return new V2b(this._data[0]! < other._data[0]!, this._data[1]! < other._data[1]!); }
  le(other: V2ui): V2b { return new V2b(this._data[0]! <= other._data[0]!, this._data[1]! <= other._data[1]!); }
  gt(other: V2ui): V2b { return new V2b(this._data[0]! > other._data[0]!, this._data[1]! > other._data[1]!); }
  ge(other: V2ui): V2b { return new V2b(this._data[0]! >= other._data[0]!, this._data[1]! >= other._data[1]!); }
  eq(other: V2ui): V2b { return new V2b(this._data[0]! === other._data[0]!, this._data[1]! === other._data[1]!); }
  neq(other: V2ui): V2b { return new V2b(this._data[0]! !== other._data[0]!, this._data[1]! !== other._data[1]!); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V2ui)) return false;
    return this._data[0] === other._data[0] && this._data[1] === other._data[1];
  }

  approxEqual(other: V2ui, eps: number): boolean {
    return (
      Math.abs(this._data[0]! - other._data[0]!) <= eps &&
      Math.abs(this._data[1]! - other._data[1]!) <= eps
    );
  }

  getHashCode(): number {
    let h = hashNumber(this._data[0]!);
    h = combineHash(h, hashNumber(this._data[1]!));
    return h;
  }

  toString(): string { return `V2ui(${this._data[0]}, ${this._data[1]})`; }

  *[Symbol.iterator](): Iterator<number> {
    yield this._data[0]!;
    yield this._data[1]!;
  }

  toArray(): [number, number] {
    return [this._data[0]!, this._data[1]!];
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


  static addInto(a: V2ui, b: V2ui, target: V2ui): V2ui {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    return target;
  }
  static subInto(a: V2ui, b: V2ui, target: V2ui): V2ui {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    return target;
  }
  static mulInto(a: V2ui, b: V2ui | number, target: V2ui): V2ui {
    if (typeof b === "number") {
      target._data[0] = a._data[0]! * b;
      target._data[1] = a._data[1]! * b;
    } else {
      target._data[0] = a._data[0]! * b._data[0]!;
      target._data[1] = a._data[1]! * b._data[1]!;
    }
    return target;
  }
  static copyInto(from: V2ui, target: V2ui): V2ui {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V2ui): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
  }
  "-="(o: V2ui): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
  }
  "*="(o: V2ui): void;
  "*="(o: number): void;
  "*="(o: V2ui | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
  }
  }
  "/="(o: V2ui): void;
  "/="(o: number): void;
  "/="(o: V2ui | number): void {
    if (typeof o === "number") { const inv = 1 / o; this._data[0]! *= inv; this._data[1]! *= inv; }
    else {
    this._data[0]! /= o._data[0]!;
    this._data[1]! /= o._data[1]!;
  }
  }
  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get p_X(): number { return this.x; }
  get p_Y(): number { return this.y; }
  get majorDim(): number { return ((a) => a.indexOf(Math.max(...a)))([this.x, this.y]); }
  get minorDim(): number { return ((a) => a.indexOf(Math.min(...a)))([this.x, this.y]); }
  get minElement(): number { return Math.min(this.x, this.y); }
  get maxElement(): number { return Math.max(this.x, this.y); }
  static get maxValue(): V2ui { return new V2ui(4294967295, 4294967295); }
  static get minValue(): V2ui { return new V2ui(0, 0); }
  static get xAxis(): V2ui { return new V2ui(1, 0); }
  static get yAxis(): V2ui { return new V2ui(0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y)); }
  get dim(): number { return 2; }
  static get dimension(): number { return 2; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), 0); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 0); }
  toV3d(): V3d { return new V3d(this.x, this.y, 0); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), 0, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), 0, 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, 0, 0); }
  static fromV2i(v: V2i): V2ui { return new V2ui(v); }
  static fromV2f(v: V2f): V2ui { return new V2ui(v); }
  static fromV2d(v: V2d): V2ui { return new V2ui(v); }
  static linearInterp(...a: unknown[]): V2ui { return new V2ui((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static min(...a: unknown[]): V2ui { return new V2ui((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static max(...a: unknown[]): V2ui { return new V2ui((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static saturate(v: V2ui): V2ui { return new V2ui(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y))); }
  set(x: number, y: number): void { return (this.x = x, this.y = y, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  clampWrap(...a: unknown[]): V2ui { return new V2ui((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  saturate(): V2ui { return new V2ui(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y))); }
  square(): V2ui { return new V2ui((this.x * this.x), (this.y * this.y)); }
  pown(...a: unknown[]): V2ui { return new V2ui((F.pown as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pown as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  log2Int(...a: unknown[]): V2i { return new V2i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  step(...a: unknown[]): V2ui { return new V2ui((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p), 1 / p); }
  distance1(o: V2ui): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y); }
  distanceMax(o: V2ui): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  distanceMin(o: V2ui): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  allSmaller(o: V2ui | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)); }
  anySmaller(o: V2ui | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)); }
  allGreater(o: V2ui | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)); }
  anyGreater(o: V2ui | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)); }
  allSmallerOrEqual(o: V2ui | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)); }
  anySmallerOrEqual(o: V2ui | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)); }
  allGreaterOrEqual(o: V2ui | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)); }
  anyGreaterOrEqual(o: V2ui | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)); }
  allEqual(o: V2ui | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)); }
  anyEqual(o: V2ui | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)); }
  allDifferent(o: V2ui | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)); }
  anyDifferent(o: V2ui | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)); }
  lexicalCompare(o: V2ui): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : 0; }
  static { const p = V2ui.prototype as any;
    p.clamp = function (this: V2ui, a: unknown, b: unknown) { return new V2ui((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y)); };
    p.min = function (this: V2ui, ...a: unknown[]) { const all = a.flat(); return new V2ui(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1)))); };
    p.max = function (this: V2ui, ...a: unknown[]) { const all = a.flat(); return new V2ui(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1)))); };
    { const own = p.distance; p.distance = function (this: V2ui, o: V2ui, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power), 1 / power); }; }
  }
  static "+"(a: V2ui, b: V2ui): V2ui;
  static "+"(a: V2ui, b: number): V2ui;
  static "+"(a: number, b: V2ui): V2ui;
  static "+"(a: any, b?: any): V2ui {
    if (typeof a === "number") return new V2ui(a + b.x, a + b.y);
    if (typeof b === "number") return new V2ui(a.x + b, a.y + b);
    return a.add(b);
  }
  static "-"(a: V2ui, b: V2ui): V2ui;
  static "-"(a: V2ui, b: number): V2ui;
  static "-"(a: number, b: V2ui): V2ui;
  static "-"(a: V2ui): V2ui;
  static "-"(a: any, b?: any): V2ui {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V2ui(a - b.x, a - b.y);
    if (typeof b === "number") return new V2ui(a.x - b, a.y - b);
    return a.sub(b);
  }
  static "*"(a: V2ui, b: V2ui): V2ui;
  static "*"(a: V2ui, b: number): V2ui;
  static "*"(a: number, b: V2ui): V2ui;
  static "*"(a: any, b?: any): V2ui {
    if (typeof a === "number") return new V2ui(a * b.x, a * b.y);
    return a.mul(b);
  }
  static "/"(a: V2ui, b: V2ui): V2ui;
  static "/"(a: V2ui, b: number): V2ui;
  static "/"(a: number, b: V2ui): V2ui;
  static "/"(a: any, b?: any): V2ui {
    if (typeof a === "number") return new V2ui(Math.trunc(a / b.x), Math.trunc(a / b.y));
    return a.div(b);
  }
  static "%"(a: V2ui, b: V2ui): V2ui;
  static "%"(a: V2ui, b: number): V2ui;
  static "%"(a: number, b: V2ui): V2ui;
  static "%"(a: any, b?: any): V2ui {
    if (typeof a === "number") return new V2ui(a % b.x, a % b.y);
    return a.mod(b);
  }
  // </generated>
}
