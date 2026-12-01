// V2ui — 2-component uint32 vector.
//
// Backed by an `Uint32Array` of length 2. Components are truncated
// toward zero on assignment (TypedArray semantics).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2b } from "./v2b.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V3ui } from "./v3ui.js";
import { V4ui } from "./v4ui.js";
import { V2d } from "./v2d.js";
import { V2i } from "./v2i.js";
import { V2l } from "./v2l.js";
import { V2f } from "./v2f.js";
import { V3i } from "./v3i.js";
import { V3l } from "./v3l.js";
import { V3f } from "./v3f.js";
import { V3d } from "./v3d.js";
import { V4i } from "./v4i.js";
import { V4l } from "./v4l.js";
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
  get xx(): V2ui { return new V2ui(this.x, this.x); }
  get xy(): V2ui { return new V2ui(this.x, this.y); }
  get xo(): V2ui { return new V2ui(this.x, 0); }
  get xi(): V2ui { return new V2ui(this.x, 1); }
  get yx(): V2ui { return new V2ui(this.y, this.x); }
  get yy(): V2ui { return new V2ui(this.y, this.y); }
  get yo(): V2ui { return new V2ui(this.y, 0); }
  get yi(): V2ui { return new V2ui(this.y, 1); }
  get ox(): V2ui { return new V2ui(0, this.x); }
  get oy(): V2ui { return new V2ui(0, this.y); }
  get ix(): V2ui { return new V2ui(1, this.x); }
  get iy(): V2ui { return new V2ui(1, this.y); }
  get xxx(): V3ui { return new V3ui(this.x, this.x, this.x); }
  get xxy(): V3ui { return new V3ui(this.x, this.x, this.y); }
  get xxo(): V3ui { return new V3ui(this.x, this.x, 0); }
  get xxi(): V3ui { return new V3ui(this.x, this.x, 1); }
  get xyx(): V3ui { return new V3ui(this.x, this.y, this.x); }
  get xyy(): V3ui { return new V3ui(this.x, this.y, this.y); }
  get xyo(): V3ui { return new V3ui(this.x, this.y, 0); }
  get xyi(): V3ui { return new V3ui(this.x, this.y, 1); }
  get xox(): V3ui { return new V3ui(this.x, 0, this.x); }
  get xoy(): V3ui { return new V3ui(this.x, 0, this.y); }
  get xoo(): V3ui { return new V3ui(this.x, 0, 0); }
  get xoi(): V3ui { return new V3ui(this.x, 0, 1); }
  get xix(): V3ui { return new V3ui(this.x, 1, this.x); }
  get xiy(): V3ui { return new V3ui(this.x, 1, this.y); }
  get xio(): V3ui { return new V3ui(this.x, 1, 0); }
  get xii(): V3ui { return new V3ui(this.x, 1, 1); }
  get yxx(): V3ui { return new V3ui(this.y, this.x, this.x); }
  get yxy(): V3ui { return new V3ui(this.y, this.x, this.y); }
  get yxo(): V3ui { return new V3ui(this.y, this.x, 0); }
  get yxi(): V3ui { return new V3ui(this.y, this.x, 1); }
  get yyx(): V3ui { return new V3ui(this.y, this.y, this.x); }
  get yyy(): V3ui { return new V3ui(this.y, this.y, this.y); }
  get yyo(): V3ui { return new V3ui(this.y, this.y, 0); }
  get yyi(): V3ui { return new V3ui(this.y, this.y, 1); }
  get yox(): V3ui { return new V3ui(this.y, 0, this.x); }
  get yoy(): V3ui { return new V3ui(this.y, 0, this.y); }
  get yoo(): V3ui { return new V3ui(this.y, 0, 0); }
  get yoi(): V3ui { return new V3ui(this.y, 0, 1); }
  get yix(): V3ui { return new V3ui(this.y, 1, this.x); }
  get yiy(): V3ui { return new V3ui(this.y, 1, this.y); }
  get yio(): V3ui { return new V3ui(this.y, 1, 0); }
  get yii(): V3ui { return new V3ui(this.y, 1, 1); }
  get oxx(): V3ui { return new V3ui(0, this.x, this.x); }
  get oxy(): V3ui { return new V3ui(0, this.x, this.y); }
  get oxo(): V3ui { return new V3ui(0, this.x, 0); }
  get oxi(): V3ui { return new V3ui(0, this.x, 1); }
  get oyx(): V3ui { return new V3ui(0, this.y, this.x); }
  get oyy(): V3ui { return new V3ui(0, this.y, this.y); }
  get oyo(): V3ui { return new V3ui(0, this.y, 0); }
  get oyi(): V3ui { return new V3ui(0, this.y, 1); }
  get oox(): V3ui { return new V3ui(0, 0, this.x); }
  get ooy(): V3ui { return new V3ui(0, 0, this.y); }
  get oix(): V3ui { return new V3ui(0, 1, this.x); }
  get oiy(): V3ui { return new V3ui(0, 1, this.y); }
  get ixx(): V3ui { return new V3ui(1, this.x, this.x); }
  get ixy(): V3ui { return new V3ui(1, this.x, this.y); }
  get ixo(): V3ui { return new V3ui(1, this.x, 0); }
  get ixi(): V3ui { return new V3ui(1, this.x, 1); }
  get iyx(): V3ui { return new V3ui(1, this.y, this.x); }
  get iyy(): V3ui { return new V3ui(1, this.y, this.y); }
  get iyo(): V3ui { return new V3ui(1, this.y, 0); }
  get iyi(): V3ui { return new V3ui(1, this.y, 1); }
  get iox(): V3ui { return new V3ui(1, 0, this.x); }
  get ioy(): V3ui { return new V3ui(1, 0, this.y); }
  get iix(): V3ui { return new V3ui(1, 1, this.x); }
  get iiy(): V3ui { return new V3ui(1, 1, this.y); }
  get xxxx(): V4ui { return new V4ui(this.x, this.x, this.x, this.x); }
  get xxxy(): V4ui { return new V4ui(this.x, this.x, this.x, this.y); }
  get xxxo(): V4ui { return new V4ui(this.x, this.x, this.x, 0); }
  get xxxi(): V4ui { return new V4ui(this.x, this.x, this.x, 1); }
  get xxyx(): V4ui { return new V4ui(this.x, this.x, this.y, this.x); }
  get xxyy(): V4ui { return new V4ui(this.x, this.x, this.y, this.y); }
  get xxyo(): V4ui { return new V4ui(this.x, this.x, this.y, 0); }
  get xxyi(): V4ui { return new V4ui(this.x, this.x, this.y, 1); }
  get xxox(): V4ui { return new V4ui(this.x, this.x, 0, this.x); }
  get xxoy(): V4ui { return new V4ui(this.x, this.x, 0, this.y); }
  get xxoo(): V4ui { return new V4ui(this.x, this.x, 0, 0); }
  get xxoi(): V4ui { return new V4ui(this.x, this.x, 0, 1); }
  get xxix(): V4ui { return new V4ui(this.x, this.x, 1, this.x); }
  get xxiy(): V4ui { return new V4ui(this.x, this.x, 1, this.y); }
  get xxio(): V4ui { return new V4ui(this.x, this.x, 1, 0); }
  get xxii(): V4ui { return new V4ui(this.x, this.x, 1, 1); }
  get xyxx(): V4ui { return new V4ui(this.x, this.y, this.x, this.x); }
  get xyxy(): V4ui { return new V4ui(this.x, this.y, this.x, this.y); }
  get xyxo(): V4ui { return new V4ui(this.x, this.y, this.x, 0); }
  get xyxi(): V4ui { return new V4ui(this.x, this.y, this.x, 1); }
  get xyyx(): V4ui { return new V4ui(this.x, this.y, this.y, this.x); }
  get xyyy(): V4ui { return new V4ui(this.x, this.y, this.y, this.y); }
  get xyyo(): V4ui { return new V4ui(this.x, this.y, this.y, 0); }
  get xyyi(): V4ui { return new V4ui(this.x, this.y, this.y, 1); }
  get xyox(): V4ui { return new V4ui(this.x, this.y, 0, this.x); }
  get xyoy(): V4ui { return new V4ui(this.x, this.y, 0, this.y); }
  get xyoo(): V4ui { return new V4ui(this.x, this.y, 0, 0); }
  get xyoi(): V4ui { return new V4ui(this.x, this.y, 0, 1); }
  get xyix(): V4ui { return new V4ui(this.x, this.y, 1, this.x); }
  get xyiy(): V4ui { return new V4ui(this.x, this.y, 1, this.y); }
  get xyio(): V4ui { return new V4ui(this.x, this.y, 1, 0); }
  get xyii(): V4ui { return new V4ui(this.x, this.y, 1, 1); }
  get xoxx(): V4ui { return new V4ui(this.x, 0, this.x, this.x); }
  get xoxy(): V4ui { return new V4ui(this.x, 0, this.x, this.y); }
  get xoxo(): V4ui { return new V4ui(this.x, 0, this.x, 0); }
  get xoxi(): V4ui { return new V4ui(this.x, 0, this.x, 1); }
  get xoyx(): V4ui { return new V4ui(this.x, 0, this.y, this.x); }
  get xoyy(): V4ui { return new V4ui(this.x, 0, this.y, this.y); }
  get xoyo(): V4ui { return new V4ui(this.x, 0, this.y, 0); }
  get xoyi(): V4ui { return new V4ui(this.x, 0, this.y, 1); }
  get xoox(): V4ui { return new V4ui(this.x, 0, 0, this.x); }
  get xooy(): V4ui { return new V4ui(this.x, 0, 0, this.y); }
  get xooo(): V4ui { return new V4ui(this.x, 0, 0, 0); }
  get xooi(): V4ui { return new V4ui(this.x, 0, 0, 1); }
  get xoix(): V4ui { return new V4ui(this.x, 0, 1, this.x); }
  get xoiy(): V4ui { return new V4ui(this.x, 0, 1, this.y); }
  get xoio(): V4ui { return new V4ui(this.x, 0, 1, 0); }
  get xoii(): V4ui { return new V4ui(this.x, 0, 1, 1); }
  get xixx(): V4ui { return new V4ui(this.x, 1, this.x, this.x); }
  get xixy(): V4ui { return new V4ui(this.x, 1, this.x, this.y); }
  get xixo(): V4ui { return new V4ui(this.x, 1, this.x, 0); }
  get xixi(): V4ui { return new V4ui(this.x, 1, this.x, 1); }
  get xiyx(): V4ui { return new V4ui(this.x, 1, this.y, this.x); }
  get xiyy(): V4ui { return new V4ui(this.x, 1, this.y, this.y); }
  get xiyo(): V4ui { return new V4ui(this.x, 1, this.y, 0); }
  get xiyi(): V4ui { return new V4ui(this.x, 1, this.y, 1); }
  get xiox(): V4ui { return new V4ui(this.x, 1, 0, this.x); }
  get xioy(): V4ui { return new V4ui(this.x, 1, 0, this.y); }
  get xioo(): V4ui { return new V4ui(this.x, 1, 0, 0); }
  get xioi(): V4ui { return new V4ui(this.x, 1, 0, 1); }
  get xiix(): V4ui { return new V4ui(this.x, 1, 1, this.x); }
  get xiiy(): V4ui { return new V4ui(this.x, 1, 1, this.y); }
  get xiio(): V4ui { return new V4ui(this.x, 1, 1, 0); }
  get xiii(): V4ui { return new V4ui(this.x, 1, 1, 1); }
  get yxxx(): V4ui { return new V4ui(this.y, this.x, this.x, this.x); }
  get yxxy(): V4ui { return new V4ui(this.y, this.x, this.x, this.y); }
  get yxxo(): V4ui { return new V4ui(this.y, this.x, this.x, 0); }
  get yxxi(): V4ui { return new V4ui(this.y, this.x, this.x, 1); }
  get yxyx(): V4ui { return new V4ui(this.y, this.x, this.y, this.x); }
  get yxyy(): V4ui { return new V4ui(this.y, this.x, this.y, this.y); }
  get yxyo(): V4ui { return new V4ui(this.y, this.x, this.y, 0); }
  get yxyi(): V4ui { return new V4ui(this.y, this.x, this.y, 1); }
  get yxox(): V4ui { return new V4ui(this.y, this.x, 0, this.x); }
  get yxoy(): V4ui { return new V4ui(this.y, this.x, 0, this.y); }
  get yxoo(): V4ui { return new V4ui(this.y, this.x, 0, 0); }
  get yxoi(): V4ui { return new V4ui(this.y, this.x, 0, 1); }
  get yxix(): V4ui { return new V4ui(this.y, this.x, 1, this.x); }
  get yxiy(): V4ui { return new V4ui(this.y, this.x, 1, this.y); }
  get yxio(): V4ui { return new V4ui(this.y, this.x, 1, 0); }
  get yxii(): V4ui { return new V4ui(this.y, this.x, 1, 1); }
  get yyxx(): V4ui { return new V4ui(this.y, this.y, this.x, this.x); }
  get yyxy(): V4ui { return new V4ui(this.y, this.y, this.x, this.y); }
  get yyxo(): V4ui { return new V4ui(this.y, this.y, this.x, 0); }
  get yyxi(): V4ui { return new V4ui(this.y, this.y, this.x, 1); }
  get yyyx(): V4ui { return new V4ui(this.y, this.y, this.y, this.x); }
  get yyyy(): V4ui { return new V4ui(this.y, this.y, this.y, this.y); }
  get yyyo(): V4ui { return new V4ui(this.y, this.y, this.y, 0); }
  get yyyi(): V4ui { return new V4ui(this.y, this.y, this.y, 1); }
  get yyox(): V4ui { return new V4ui(this.y, this.y, 0, this.x); }
  get yyoy(): V4ui { return new V4ui(this.y, this.y, 0, this.y); }
  get yyoo(): V4ui { return new V4ui(this.y, this.y, 0, 0); }
  get yyoi(): V4ui { return new V4ui(this.y, this.y, 0, 1); }
  get yyix(): V4ui { return new V4ui(this.y, this.y, 1, this.x); }
  get yyiy(): V4ui { return new V4ui(this.y, this.y, 1, this.y); }
  get yyio(): V4ui { return new V4ui(this.y, this.y, 1, 0); }
  get yyii(): V4ui { return new V4ui(this.y, this.y, 1, 1); }
  get yoxx(): V4ui { return new V4ui(this.y, 0, this.x, this.x); }
  get yoxy(): V4ui { return new V4ui(this.y, 0, this.x, this.y); }
  get yoxo(): V4ui { return new V4ui(this.y, 0, this.x, 0); }
  get yoxi(): V4ui { return new V4ui(this.y, 0, this.x, 1); }
  get yoyx(): V4ui { return new V4ui(this.y, 0, this.y, this.x); }
  get yoyy(): V4ui { return new V4ui(this.y, 0, this.y, this.y); }
  get yoyo(): V4ui { return new V4ui(this.y, 0, this.y, 0); }
  get yoyi(): V4ui { return new V4ui(this.y, 0, this.y, 1); }
  get yoox(): V4ui { return new V4ui(this.y, 0, 0, this.x); }
  get yooy(): V4ui { return new V4ui(this.y, 0, 0, this.y); }
  get yooo(): V4ui { return new V4ui(this.y, 0, 0, 0); }
  get yooi(): V4ui { return new V4ui(this.y, 0, 0, 1); }
  get yoix(): V4ui { return new V4ui(this.y, 0, 1, this.x); }
  get yoiy(): V4ui { return new V4ui(this.y, 0, 1, this.y); }
  get yoio(): V4ui { return new V4ui(this.y, 0, 1, 0); }
  get yoii(): V4ui { return new V4ui(this.y, 0, 1, 1); }
  get yixx(): V4ui { return new V4ui(this.y, 1, this.x, this.x); }
  get yixy(): V4ui { return new V4ui(this.y, 1, this.x, this.y); }
  get yixo(): V4ui { return new V4ui(this.y, 1, this.x, 0); }
  get yixi(): V4ui { return new V4ui(this.y, 1, this.x, 1); }
  get yiyx(): V4ui { return new V4ui(this.y, 1, this.y, this.x); }
  get yiyy(): V4ui { return new V4ui(this.y, 1, this.y, this.y); }
  get yiyo(): V4ui { return new V4ui(this.y, 1, this.y, 0); }
  get yiyi(): V4ui { return new V4ui(this.y, 1, this.y, 1); }
  get yiox(): V4ui { return new V4ui(this.y, 1, 0, this.x); }
  get yioy(): V4ui { return new V4ui(this.y, 1, 0, this.y); }
  get yioo(): V4ui { return new V4ui(this.y, 1, 0, 0); }
  get yioi(): V4ui { return new V4ui(this.y, 1, 0, 1); }
  get yiix(): V4ui { return new V4ui(this.y, 1, 1, this.x); }
  get yiiy(): V4ui { return new V4ui(this.y, 1, 1, this.y); }
  get yiio(): V4ui { return new V4ui(this.y, 1, 1, 0); }
  get yiii(): V4ui { return new V4ui(this.y, 1, 1, 1); }
  get oxxx(): V4ui { return new V4ui(0, this.x, this.x, this.x); }
  get oxxy(): V4ui { return new V4ui(0, this.x, this.x, this.y); }
  get oxxo(): V4ui { return new V4ui(0, this.x, this.x, 0); }
  get oxxi(): V4ui { return new V4ui(0, this.x, this.x, 1); }
  get oxyx(): V4ui { return new V4ui(0, this.x, this.y, this.x); }
  get oxyy(): V4ui { return new V4ui(0, this.x, this.y, this.y); }
  get oxyo(): V4ui { return new V4ui(0, this.x, this.y, 0); }
  get oxyi(): V4ui { return new V4ui(0, this.x, this.y, 1); }
  get oxox(): V4ui { return new V4ui(0, this.x, 0, this.x); }
  get oxoy(): V4ui { return new V4ui(0, this.x, 0, this.y); }
  get oxoo(): V4ui { return new V4ui(0, this.x, 0, 0); }
  get oxoi(): V4ui { return new V4ui(0, this.x, 0, 1); }
  get oxix(): V4ui { return new V4ui(0, this.x, 1, this.x); }
  get oxiy(): V4ui { return new V4ui(0, this.x, 1, this.y); }
  get oxio(): V4ui { return new V4ui(0, this.x, 1, 0); }
  get oxii(): V4ui { return new V4ui(0, this.x, 1, 1); }
  get oyxx(): V4ui { return new V4ui(0, this.y, this.x, this.x); }
  get oyxy(): V4ui { return new V4ui(0, this.y, this.x, this.y); }
  get oyxo(): V4ui { return new V4ui(0, this.y, this.x, 0); }
  get oyxi(): V4ui { return new V4ui(0, this.y, this.x, 1); }
  get oyyx(): V4ui { return new V4ui(0, this.y, this.y, this.x); }
  get oyyy(): V4ui { return new V4ui(0, this.y, this.y, this.y); }
  get oyyo(): V4ui { return new V4ui(0, this.y, this.y, 0); }
  get oyyi(): V4ui { return new V4ui(0, this.y, this.y, 1); }
  get oyox(): V4ui { return new V4ui(0, this.y, 0, this.x); }
  get oyoy(): V4ui { return new V4ui(0, this.y, 0, this.y); }
  get oyoo(): V4ui { return new V4ui(0, this.y, 0, 0); }
  get oyoi(): V4ui { return new V4ui(0, this.y, 0, 1); }
  get oyix(): V4ui { return new V4ui(0, this.y, 1, this.x); }
  get oyiy(): V4ui { return new V4ui(0, this.y, 1, this.y); }
  get oyio(): V4ui { return new V4ui(0, this.y, 1, 0); }
  get oyii(): V4ui { return new V4ui(0, this.y, 1, 1); }
  get ooxx(): V4ui { return new V4ui(0, 0, this.x, this.x); }
  get ooxy(): V4ui { return new V4ui(0, 0, this.x, this.y); }
  get ooxo(): V4ui { return new V4ui(0, 0, this.x, 0); }
  get ooxi(): V4ui { return new V4ui(0, 0, this.x, 1); }
  get ooyx(): V4ui { return new V4ui(0, 0, this.y, this.x); }
  get ooyy(): V4ui { return new V4ui(0, 0, this.y, this.y); }
  get ooyo(): V4ui { return new V4ui(0, 0, this.y, 0); }
  get ooyi(): V4ui { return new V4ui(0, 0, this.y, 1); }
  get ooox(): V4ui { return new V4ui(0, 0, 0, this.x); }
  get oooy(): V4ui { return new V4ui(0, 0, 0, this.y); }
  get ooix(): V4ui { return new V4ui(0, 0, 1, this.x); }
  get ooiy(): V4ui { return new V4ui(0, 0, 1, this.y); }
  get oixx(): V4ui { return new V4ui(0, 1, this.x, this.x); }
  get oixy(): V4ui { return new V4ui(0, 1, this.x, this.y); }
  get oixo(): V4ui { return new V4ui(0, 1, this.x, 0); }
  get oixi(): V4ui { return new V4ui(0, 1, this.x, 1); }
  get oiyx(): V4ui { return new V4ui(0, 1, this.y, this.x); }
  get oiyy(): V4ui { return new V4ui(0, 1, this.y, this.y); }
  get oiyo(): V4ui { return new V4ui(0, 1, this.y, 0); }
  get oiyi(): V4ui { return new V4ui(0, 1, this.y, 1); }
  get oiox(): V4ui { return new V4ui(0, 1, 0, this.x); }
  get oioy(): V4ui { return new V4ui(0, 1, 0, this.y); }
  get oiix(): V4ui { return new V4ui(0, 1, 1, this.x); }
  get oiiy(): V4ui { return new V4ui(0, 1, 1, this.y); }
  get ixxx(): V4ui { return new V4ui(1, this.x, this.x, this.x); }
  get ixxy(): V4ui { return new V4ui(1, this.x, this.x, this.y); }
  get ixxo(): V4ui { return new V4ui(1, this.x, this.x, 0); }
  get ixxi(): V4ui { return new V4ui(1, this.x, this.x, 1); }
  get ixyx(): V4ui { return new V4ui(1, this.x, this.y, this.x); }
  get ixyy(): V4ui { return new V4ui(1, this.x, this.y, this.y); }
  get ixyo(): V4ui { return new V4ui(1, this.x, this.y, 0); }
  get ixyi(): V4ui { return new V4ui(1, this.x, this.y, 1); }
  get ixox(): V4ui { return new V4ui(1, this.x, 0, this.x); }
  get ixoy(): V4ui { return new V4ui(1, this.x, 0, this.y); }
  get ixoo(): V4ui { return new V4ui(1, this.x, 0, 0); }
  get ixoi(): V4ui { return new V4ui(1, this.x, 0, 1); }
  get ixix(): V4ui { return new V4ui(1, this.x, 1, this.x); }
  get ixiy(): V4ui { return new V4ui(1, this.x, 1, this.y); }
  get ixio(): V4ui { return new V4ui(1, this.x, 1, 0); }
  get ixii(): V4ui { return new V4ui(1, this.x, 1, 1); }
  get iyxx(): V4ui { return new V4ui(1, this.y, this.x, this.x); }
  get iyxy(): V4ui { return new V4ui(1, this.y, this.x, this.y); }
  get iyxo(): V4ui { return new V4ui(1, this.y, this.x, 0); }
  get iyxi(): V4ui { return new V4ui(1, this.y, this.x, 1); }
  get iyyx(): V4ui { return new V4ui(1, this.y, this.y, this.x); }
  get iyyy(): V4ui { return new V4ui(1, this.y, this.y, this.y); }
  get iyyo(): V4ui { return new V4ui(1, this.y, this.y, 0); }
  get iyyi(): V4ui { return new V4ui(1, this.y, this.y, 1); }
  get iyox(): V4ui { return new V4ui(1, this.y, 0, this.x); }
  get iyoy(): V4ui { return new V4ui(1, this.y, 0, this.y); }
  get iyoo(): V4ui { return new V4ui(1, this.y, 0, 0); }
  get iyoi(): V4ui { return new V4ui(1, this.y, 0, 1); }
  get iyix(): V4ui { return new V4ui(1, this.y, 1, this.x); }
  get iyiy(): V4ui { return new V4ui(1, this.y, 1, this.y); }
  get iyio(): V4ui { return new V4ui(1, this.y, 1, 0); }
  get iyii(): V4ui { return new V4ui(1, this.y, 1, 1); }
  get ioxx(): V4ui { return new V4ui(1, 0, this.x, this.x); }
  get ioxy(): V4ui { return new V4ui(1, 0, this.x, this.y); }
  get ioxo(): V4ui { return new V4ui(1, 0, this.x, 0); }
  get ioxi(): V4ui { return new V4ui(1, 0, this.x, 1); }
  get ioyx(): V4ui { return new V4ui(1, 0, this.y, this.x); }
  get ioyy(): V4ui { return new V4ui(1, 0, this.y, this.y); }
  get ioyo(): V4ui { return new V4ui(1, 0, this.y, 0); }
  get ioyi(): V4ui { return new V4ui(1, 0, this.y, 1); }
  get ioox(): V4ui { return new V4ui(1, 0, 0, this.x); }
  get iooy(): V4ui { return new V4ui(1, 0, 0, this.y); }
  get ioix(): V4ui { return new V4ui(1, 0, 1, this.x); }
  get ioiy(): V4ui { return new V4ui(1, 0, 1, this.y); }
  get iixx(): V4ui { return new V4ui(1, 1, this.x, this.x); }
  get iixy(): V4ui { return new V4ui(1, 1, this.x, this.y); }
  get iixo(): V4ui { return new V4ui(1, 1, this.x, 0); }
  get iixi(): V4ui { return new V4ui(1, 1, this.x, 1); }
  get iiyx(): V4ui { return new V4ui(1, 1, this.y, this.x); }
  get iiyy(): V4ui { return new V4ui(1, 1, this.y, this.y); }
  get iiyo(): V4ui { return new V4ui(1, 1, this.y, 0); }
  get iiyi(): V4ui { return new V4ui(1, 1, this.y, 1); }
  get iiox(): V4ui { return new V4ui(1, 1, 0, this.x); }
  get iioy(): V4ui { return new V4ui(1, 1, 0, this.y); }
  get iiix(): V4ui { return new V4ui(1, 1, 1, this.x); }
  get iiiy(): V4ui { return new V4ui(1, 1, 1, this.y); }
  static get oo(): V2ui { return new V2ui(0, 0); }
  static get oi(): V2ui { return new V2ui(0, 1); }
  static get io(): V2ui { return new V2ui(1, 0); }
  static get ii(): V2ui { return new V2ui(1, 1); }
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
  get normalized(): V2d { return ((l) => { if (l === 0) return new V2d(0, 0); const s = 1 / l; return new V2d(this.x * s, this.y * s); })(Math.sqrt(this.x * this.x + this.y * this.y)); }
  get dim(): number { return 2; }
  static get dimension(): number { return 2; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), 0); }
  toV3l(): V3l { return new V3l(this.x, this.y, 0); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 0); }
  toV3d(): V3d { return new V3d(this.x, this.y, 0); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), 0, 0); }
  toV4l(): V4l { return new V4l(this.x, this.y, 0, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), 0, 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, 0, 0); }
  static fromV2i(v: V2i): V2ui { return new V2ui(v); }
  static fromV2l(v: V2l): V2ui { return new V2ui(v); }
  static fromV2f(v: V2f): V2ui { return new V2ui(v); }
  static fromV2d(v: V2d): V2ui { return new V2ui(v); }
  static linearInterp(...a: unknown[]): V2ui { return new V2ui(((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 0))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 1)))); }
  static min(...a: unknown[]): V2ui { return new V2ui((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static max(...a: unknown[]): V2ui { return new V2ui((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static saturate(v: V2ui): V2ui { return new V2ui(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y))); }
  set(x: number, y: number): void { return (this.x = x, this.y = y, undefined); }
  getValueAt(index: number): number { return this._data[index]!; }
  clampExcl(...a: unknown[]): V2ui { return new V2ui((F.clampExcl as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampExcl as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  clampWrap(...a: unknown[]): V2ui { return new V2ui((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  saturate(): V2ui { return new V2ui(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y))); }
  sqrt(): V2d { return new V2d(Math.sqrt(this.x), Math.sqrt(this.y)); }
  cbrt(): V2d { return new V2d(Math.cbrt(this.x), Math.cbrt(this.y)); }
  square(): V2ui { return new V2ui((this.x * this.x), (this.y * this.y)); }
  pown(...a: unknown[]): V2ui { return new V2ui((F.pownUInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pownUInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  pow(e: number | V2f | V2d): V2f | V2d { return e instanceof V2f ? new V2f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1)))) : new V2d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1))); }
  power(e: number | V2f | V2d): V2f | V2d { return e instanceof V2f ? new V2f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1)))) : new V2d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1))); }
  exp(): V2d { return new V2d(Math.exp(this.x), Math.exp(this.y)); }
  log(base?: number): V2d { return new V2d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base))); }
  log2(): V2d { return new V2d(Math.log2(this.x), Math.log2(this.y)); }
  log2Int(...a: unknown[]): V2i { return new V2i((F.log2IntOfInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2IntOfInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  log10(): V2d { return new V2d(Math.log10(this.x), Math.log10(this.y)); }
  step(...a: unknown[]): V2ui { return new V2ui((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  invLerp(...a: unknown[]): V2d { return new V2d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  greatestCommonDivisor(...a: unknown[]): V2ui { return new V2ui((F.greatestCommonDivisor as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  leastCommonMultiple(...a: unknown[]): V2ui { return new V2ui((F.leastCommonMultiple as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.leastCommonMultiple as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))); }
  isTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon; }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p), 1 / p); }
  distance1(o: V2ui): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y); }
  distanceMax(o: V2ui): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  distanceMin(o: V2ui): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  distanceToLine(p0: V2ui, p1: V2ui): number { return lineDistance(this._data, p0._data, p1._data, false); }
  distanceToInfiniteLine(p0: V2ui, p1: V2ui): number { return lineDistance(this._data, p0._data, p1._data, true); }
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
  anyTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon; }
  allTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon; }
  static { const p = V2ui.prototype as any;
    p.clamp = function (this: V2ui, a: unknown, b: unknown) { return new V2ui((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y)); };
    p.min = function (this: V2ui, ...a: unknown[]) { const all = a.flat(); return new V2ui(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1)))); };
    p.max = function (this: V2ui, ...a: unknown[]) { const all = a.flat(); return new V2ui(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1)))); };
    { const own = p.equals; p.equals = function (this: V2ui, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o : own.call(this, o); }; }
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
  static "&"(a: V2ui, b: V2ui): V2ui;
  static "&"(a: V2ui, b: number): V2ui;
  static "&"(a: number, b: V2ui): V2ui;
  static "&"(a: any, b: any): V2ui { return typeof a === "number" ? b.bitAnd(a) : a.bitAnd(b); }
  static "|"(a: V2ui, b: V2ui): V2ui;
  static "|"(a: V2ui, b: number): V2ui;
  static "|"(a: number, b: V2ui): V2ui;
  static "|"(a: any, b: any): V2ui { return typeof a === "number" ? b.bitOr(a) : a.bitOr(b); }
  static "^"(a: V2ui, b: V2ui): V2ui;
  static "^"(a: V2ui, b: number): V2ui;
  static "^"(a: number, b: V2ui): V2ui;
  static "^"(a: any, b: any): V2ui { return typeof a === "number" ? b.bitXor(a) : a.bitXor(b); }
  static "<<"(a: V2ui, b: number): V2ui { return a.shiftLeft(b); }
  static ">>"(a: V2ui, b: number): V2ui { return a.shiftRight(b); }
  static "~"(a: V2ui): V2ui { return a.bitNot(); }
  // </generated>
}
