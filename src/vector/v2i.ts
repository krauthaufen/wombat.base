// V2i — 2-component int32 vector.
//
// Backed by an `Int32Array` of length 2. Components are truncated
// toward zero on assignment (TypedArray semantics).

import { combineHash, hashNumber } from "../internal/hash.js";
import * as G from "../geometry/fun2d.js";
import { V2b } from "./v2b.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V3i } from "./v3i.js";
import { V4i } from "./v4i.js";
import { V2d } from "./v2d.js";
import { V2l } from "./v2l.js";
import { V2f } from "./v2f.js";
import { V3l } from "./v3l.js";
import { V3f } from "./v3f.js";
import { V3d } from "./v3d.js";
import { V4l } from "./v4l.js";
import { V4f } from "./v4f.js";
import { V4d } from "./v4d.js";
import { V2ui } from "./v2ui.js";
// </generated imports>

const I32_BYTES = 4;
const COMPONENT_COUNT = 2;
const BYTES = COMPONENT_COUNT * I32_BYTES;

export class V2i {
  static readonly __aardworxMathBrand: "V2i" = "V2i";

  /** @internal */
  readonly _data: Int32Array;

  constructor(x?: number, y?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || arguments.length === 1) [x, y] = vectorArgs(2, arguments, true) as [number, number];
    this._data = new Int32Array([x, y] as number[]);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V2i {
    const v = Object.create(V2i.prototype) as { _data: Int32Array };
    v._data = new Int32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V2i;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  static readonly zero: V2i = new V2i(0, 0);
  static readonly one: V2i = new V2i(1, 1);
  static readonly unitX: V2i = new V2i(1, 0);
  static readonly unitY: V2i = new V2i(0, 1);

  static splat(s: number): V2i { return new V2i(s, s); }

  static copy(other: V2i): V2i {
    return new V2i(other._data[0]!, other._data[1]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V2i {
    return new V2i(arr[offset]!, arr[offset + 1]!);
  }

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }

  add(other: V2i): V2i {
    return new V2i(this._data[0]! + other._data[0]!, this._data[1]! + other._data[1]!);
  }
  sub(other: V2i): V2i {
    return new V2i(this._data[0]! - other._data[0]!, this._data[1]! - other._data[1]!);
  }
  neg(): V2i { return new V2i(-this._data[0]!, -this._data[1]!); }

  mul(other: V2i | number): V2i {
    if (typeof other === "number") {
      return new V2i(this._data[0]! * other, this._data[1]! * other);
    }
    return new V2i(this._data[0]! * other._data[0]!, this._data[1]! * other._data[1]!);
  }

  div(other: V2i | number): V2i {
    if (typeof other === "number") {
      return new V2i(this._data[0]! / other, this._data[1]! / other);
    }
    return new V2i(this._data[0]! / other._data[0]!, this._data[1]! / other._data[1]!);
  }

  mod(other: V2i | number): V2i {
    if (typeof other === "number") {
      return new V2i(this._data[0]! % other, this._data[1]! % other);
    }
    return new V2i(this._data[0]! % other._data[0]!, this._data[1]! % other._data[1]!);
  }

  // ---------- bitwise ----------

  bitAnd(other: V2i | number): V2i {
    if (typeof other === "number") return new V2i(this._data[0]! & other, this._data[1]! & other);
    return new V2i(this._data[0]! & other._data[0]!, this._data[1]! & other._data[1]!);
  }
  bitOr(other: V2i | number): V2i {
    if (typeof other === "number") return new V2i(this._data[0]! | other, this._data[1]! | other);
    return new V2i(this._data[0]! | other._data[0]!, this._data[1]! | other._data[1]!);
  }
  bitXor(other: V2i | number): V2i {
    if (typeof other === "number") return new V2i(this._data[0]! ^ other, this._data[1]! ^ other);
    return new V2i(this._data[0]! ^ other._data[0]!, this._data[1]! ^ other._data[1]!);
  }
  bitNot(): V2i { return new V2i(~this._data[0]!, ~this._data[1]!); }
  shiftLeft(s: number): V2i { return new V2i(this._data[0]! << s, this._data[1]! << s); }
  shiftRight(s: number): V2i { return new V2i(this._data[0]! >> s, this._data[1]! >> s); }

  dot(other: V2i): number {
    return this._data[0]! * other._data[0]! + this._data[1]! * other._data[1]!;
  }

  /** Scalar perp-dot. */
  crossZ(other: V2i): number {
    return this._data[0]! * other._data[1]! - this._data[1]! * other._data[0]!;
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!;
    return x * x + y * y;
  }
  length(): number { return Math.sqrt(this.lengthSquared()); }
  distanceSquared(other: V2i): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    return dx * dx + dy * dy;
  }
  distance(other: V2i): number { return Math.sqrt(this.distanceSquared(other)); }

  abs(): V2i { return new V2i(Math.abs(this._data[0]!), Math.abs(this._data[1]!)); }
  floor(): V2i { return V2i.copy(this); }
  ceil(): V2i { return V2i.copy(this); }
  round(): V2i { return V2i.copy(this); }
  fract(): V2i { return V2i.zero; }
  sign(): V2i { return new V2i(Math.sign(this._data[0]!), Math.sign(this._data[1]!)); }

  min(other: V2i): V2i {
    return new V2i(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
    );
  }
  max(other: V2i): V2i {
    return new V2i(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
    );
  }
  clamp(lo: V2i, hi: V2i): V2i {
    return new V2i(
      Math.min(Math.max(this._data[0]!, lo._data[0]!), hi._data[0]!),
      Math.min(Math.max(this._data[1]!, lo._data[1]!), hi._data[1]!),
    );
  }

  minComp(): number { return Math.min(this._data[0]!, this._data[1]!); }
  maxComp(): number { return Math.max(this._data[0]!, this._data[1]!); }
  sumComp(): number { return this._data[0]! + this._data[1]!; }

  lt(other: V2i): V2b { return new V2b(this._data[0]! < other._data[0]!, this._data[1]! < other._data[1]!); }
  le(other: V2i): V2b { return new V2b(this._data[0]! <= other._data[0]!, this._data[1]! <= other._data[1]!); }
  gt(other: V2i): V2b { return new V2b(this._data[0]! > other._data[0]!, this._data[1]! > other._data[1]!); }
  ge(other: V2i): V2b { return new V2b(this._data[0]! >= other._data[0]!, this._data[1]! >= other._data[1]!); }
  eq(other: V2i): V2b { return new V2b(this._data[0]! === other._data[0]!, this._data[1]! === other._data[1]!); }
  neq(other: V2i): V2b { return new V2b(this._data[0]! !== other._data[0]!, this._data[1]! !== other._data[1]!); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V2i)) return false;
    return this._data[0] === other._data[0] && this._data[1] === other._data[1];
  }

  approxEqual(other: V2i, eps: number): boolean {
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

  toString(): string { return `V2i(${this._data[0]}, ${this._data[1]})`; }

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


  static addInto(a: V2i, b: V2i, target: V2i): V2i {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    return target;
  }
  static subInto(a: V2i, b: V2i, target: V2i): V2i {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    return target;
  }
  static mulInto(a: V2i, b: V2i | number, target: V2i): V2i {
    if (typeof b === "number") {
      target._data[0] = a._data[0]! * b;
      target._data[1] = a._data[1]! * b;
    } else {
      target._data[0] = a._data[0]! * b._data[0]!;
      target._data[1] = a._data[1]! * b._data[1]!;
    }
    return target;
  }
  static copyInto(from: V2i, target: V2i): V2i {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V2i): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
  }
  "-="(o: V2i): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
  }
  "*="(o: V2i): void;
  "*="(o: number): void;
  "*="(o: V2i | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
  }
  }
  "/="(o: V2i): void;
  "/="(o: number): void;
  "/="(o: V2i | number): void {
    if (typeof o === "number") { const inv = 1 / o; this._data[0]! *= inv; this._data[1]! *= inv; }
    else {
    this._data[0]! /= o._data[0]!;
    this._data[1]! /= o._data[1]!;
  }
  }
  // ---------- 2D geometry (Aardvark.Base's Vec) ----------

  /** Turned a quarter counter-clockwise: (-y, x). */
  get rot90(): V2i { return new V2i(-this._data[1]!, this._data[0]!); }
  get rot180(): V2i { return new V2i(-this._data[0]!, -this._data[1]!); }
  /** Turned a quarter clockwise: (y, -x). */
  get rot270(): V2i { return new V2i(this._data[1]!, -this._data[0]!); }
  /** A vector normal to this one: (-y, x). */
  get orthogonal(): V2i { return new V2i(-this._data[1]!, this._data[0]!); }
  /** The 2D cross product of one vector: the vector normal to it, (-y, x). */
  cross(): V2i { return new V2i(-this._data[1]!, this._data[0]!); }
  /** The distance to the segment from p0 to p1. */
  distanceToLine(p0: V2i, p1: V2i): number { return G.distanceToLine(this as any, p0 as any, p1 as any); }
  /** The distance to the line through p0 and p1. */
  distanceToInfiniteLine(p0: V2i, p1: V2i): number { return G.distanceToInfiniteLine(this as any, p0 as any, p1 as any); }

  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get xx(): V2i { return new V2i(this.x, this.x); }
  get xy(): V2i { return new V2i(this.x, this.y); }
  get xo(): V2i { return new V2i(this.x, 0); }
  get xi(): V2i { return new V2i(this.x, 1); }
  get yx(): V2i { return new V2i(this.y, this.x); }
  get yy(): V2i { return new V2i(this.y, this.y); }
  get yo(): V2i { return new V2i(this.y, 0); }
  get yi(): V2i { return new V2i(this.y, 1); }
  get ox(): V2i { return new V2i(0, this.x); }
  get oy(): V2i { return new V2i(0, this.y); }
  get ix(): V2i { return new V2i(1, this.x); }
  get iy(): V2i { return new V2i(1, this.y); }
  get xn(): V2i { return new V2i(this.x, -1); }
  get yn(): V2i { return new V2i(this.y, -1); }
  get nx(): V2i { return new V2i(-1, this.x); }
  get ny(): V2i { return new V2i(-1, this.y); }
  get xxx(): V3i { return new V3i(this.x, this.x, this.x); }
  get xxy(): V3i { return new V3i(this.x, this.x, this.y); }
  get xxo(): V3i { return new V3i(this.x, this.x, 0); }
  get xxi(): V3i { return new V3i(this.x, this.x, 1); }
  get xyx(): V3i { return new V3i(this.x, this.y, this.x); }
  get xyy(): V3i { return new V3i(this.x, this.y, this.y); }
  get xyo(): V3i { return new V3i(this.x, this.y, 0); }
  get xyi(): V3i { return new V3i(this.x, this.y, 1); }
  get xox(): V3i { return new V3i(this.x, 0, this.x); }
  get xoy(): V3i { return new V3i(this.x, 0, this.y); }
  get xoo(): V3i { return new V3i(this.x, 0, 0); }
  get xoi(): V3i { return new V3i(this.x, 0, 1); }
  get xix(): V3i { return new V3i(this.x, 1, this.x); }
  get xiy(): V3i { return new V3i(this.x, 1, this.y); }
  get xio(): V3i { return new V3i(this.x, 1, 0); }
  get xii(): V3i { return new V3i(this.x, 1, 1); }
  get yxx(): V3i { return new V3i(this.y, this.x, this.x); }
  get yxy(): V3i { return new V3i(this.y, this.x, this.y); }
  get yxo(): V3i { return new V3i(this.y, this.x, 0); }
  get yxi(): V3i { return new V3i(this.y, this.x, 1); }
  get yyx(): V3i { return new V3i(this.y, this.y, this.x); }
  get yyy(): V3i { return new V3i(this.y, this.y, this.y); }
  get yyo(): V3i { return new V3i(this.y, this.y, 0); }
  get yyi(): V3i { return new V3i(this.y, this.y, 1); }
  get yox(): V3i { return new V3i(this.y, 0, this.x); }
  get yoy(): V3i { return new V3i(this.y, 0, this.y); }
  get yoo(): V3i { return new V3i(this.y, 0, 0); }
  get yoi(): V3i { return new V3i(this.y, 0, 1); }
  get yix(): V3i { return new V3i(this.y, 1, this.x); }
  get yiy(): V3i { return new V3i(this.y, 1, this.y); }
  get yio(): V3i { return new V3i(this.y, 1, 0); }
  get yii(): V3i { return new V3i(this.y, 1, 1); }
  get oxx(): V3i { return new V3i(0, this.x, this.x); }
  get oxy(): V3i { return new V3i(0, this.x, this.y); }
  get oxo(): V3i { return new V3i(0, this.x, 0); }
  get oxi(): V3i { return new V3i(0, this.x, 1); }
  get oyx(): V3i { return new V3i(0, this.y, this.x); }
  get oyy(): V3i { return new V3i(0, this.y, this.y); }
  get oyo(): V3i { return new V3i(0, this.y, 0); }
  get oyi(): V3i { return new V3i(0, this.y, 1); }
  get oox(): V3i { return new V3i(0, 0, this.x); }
  get ooy(): V3i { return new V3i(0, 0, this.y); }
  get oix(): V3i { return new V3i(0, 1, this.x); }
  get oiy(): V3i { return new V3i(0, 1, this.y); }
  get ixx(): V3i { return new V3i(1, this.x, this.x); }
  get ixy(): V3i { return new V3i(1, this.x, this.y); }
  get ixo(): V3i { return new V3i(1, this.x, 0); }
  get ixi(): V3i { return new V3i(1, this.x, 1); }
  get iyx(): V3i { return new V3i(1, this.y, this.x); }
  get iyy(): V3i { return new V3i(1, this.y, this.y); }
  get iyo(): V3i { return new V3i(1, this.y, 0); }
  get iyi(): V3i { return new V3i(1, this.y, 1); }
  get iox(): V3i { return new V3i(1, 0, this.x); }
  get ioy(): V3i { return new V3i(1, 0, this.y); }
  get iix(): V3i { return new V3i(1, 1, this.x); }
  get iiy(): V3i { return new V3i(1, 1, this.y); }
  get xxn(): V3i { return new V3i(this.x, this.x, -1); }
  get xyn(): V3i { return new V3i(this.x, this.y, -1); }
  get xnx(): V3i { return new V3i(this.x, -1, this.x); }
  get xny(): V3i { return new V3i(this.x, -1, this.y); }
  get xnn(): V3i { return new V3i(this.x, -1, -1); }
  get xno(): V3i { return new V3i(this.x, -1, 0); }
  get xnp(): V3i { return new V3i(this.x, -1, 1); }
  get xon(): V3i { return new V3i(this.x, 0, -1); }
  get xpn(): V3i { return new V3i(this.x, 1, -1); }
  get yxn(): V3i { return new V3i(this.y, this.x, -1); }
  get yyn(): V3i { return new V3i(this.y, this.y, -1); }
  get ynx(): V3i { return new V3i(this.y, -1, this.x); }
  get yny(): V3i { return new V3i(this.y, -1, this.y); }
  get ynn(): V3i { return new V3i(this.y, -1, -1); }
  get yno(): V3i { return new V3i(this.y, -1, 0); }
  get ynp(): V3i { return new V3i(this.y, -1, 1); }
  get yon(): V3i { return new V3i(this.y, 0, -1); }
  get ypn(): V3i { return new V3i(this.y, 1, -1); }
  get nxx(): V3i { return new V3i(-1, this.x, this.x); }
  get nxy(): V3i { return new V3i(-1, this.x, this.y); }
  get nxn(): V3i { return new V3i(-1, this.x, -1); }
  get nxo(): V3i { return new V3i(-1, this.x, 0); }
  get nxp(): V3i { return new V3i(-1, this.x, 1); }
  get nyx(): V3i { return new V3i(-1, this.y, this.x); }
  get nyy(): V3i { return new V3i(-1, this.y, this.y); }
  get nyn(): V3i { return new V3i(-1, this.y, -1); }
  get nyo(): V3i { return new V3i(-1, this.y, 0); }
  get nyp(): V3i { return new V3i(-1, this.y, 1); }
  get nnx(): V3i { return new V3i(-1, -1, this.x); }
  get nny(): V3i { return new V3i(-1, -1, this.y); }
  get nox(): V3i { return new V3i(-1, 0, this.x); }
  get noy(): V3i { return new V3i(-1, 0, this.y); }
  get npx(): V3i { return new V3i(-1, 1, this.x); }
  get npy(): V3i { return new V3i(-1, 1, this.y); }
  get oxn(): V3i { return new V3i(0, this.x, -1); }
  get oyn(): V3i { return new V3i(0, this.y, -1); }
  get onx(): V3i { return new V3i(0, -1, this.x); }
  get ony(): V3i { return new V3i(0, -1, this.y); }
  get pxn(): V3i { return new V3i(1, this.x, -1); }
  get pyn(): V3i { return new V3i(1, this.y, -1); }
  get pnx(): V3i { return new V3i(1, -1, this.x); }
  get pny(): V3i { return new V3i(1, -1, this.y); }
  get xxxx(): V4i { return new V4i(this.x, this.x, this.x, this.x); }
  get xxxy(): V4i { return new V4i(this.x, this.x, this.x, this.y); }
  get xxxo(): V4i { return new V4i(this.x, this.x, this.x, 0); }
  get xxxi(): V4i { return new V4i(this.x, this.x, this.x, 1); }
  get xxyx(): V4i { return new V4i(this.x, this.x, this.y, this.x); }
  get xxyy(): V4i { return new V4i(this.x, this.x, this.y, this.y); }
  get xxyo(): V4i { return new V4i(this.x, this.x, this.y, 0); }
  get xxyi(): V4i { return new V4i(this.x, this.x, this.y, 1); }
  get xxox(): V4i { return new V4i(this.x, this.x, 0, this.x); }
  get xxoy(): V4i { return new V4i(this.x, this.x, 0, this.y); }
  get xxoo(): V4i { return new V4i(this.x, this.x, 0, 0); }
  get xxoi(): V4i { return new V4i(this.x, this.x, 0, 1); }
  get xxix(): V4i { return new V4i(this.x, this.x, 1, this.x); }
  get xxiy(): V4i { return new V4i(this.x, this.x, 1, this.y); }
  get xxio(): V4i { return new V4i(this.x, this.x, 1, 0); }
  get xxii(): V4i { return new V4i(this.x, this.x, 1, 1); }
  get xyxx(): V4i { return new V4i(this.x, this.y, this.x, this.x); }
  get xyxy(): V4i { return new V4i(this.x, this.y, this.x, this.y); }
  get xyxo(): V4i { return new V4i(this.x, this.y, this.x, 0); }
  get xyxi(): V4i { return new V4i(this.x, this.y, this.x, 1); }
  get xyyx(): V4i { return new V4i(this.x, this.y, this.y, this.x); }
  get xyyy(): V4i { return new V4i(this.x, this.y, this.y, this.y); }
  get xyyo(): V4i { return new V4i(this.x, this.y, this.y, 0); }
  get xyyi(): V4i { return new V4i(this.x, this.y, this.y, 1); }
  get xyox(): V4i { return new V4i(this.x, this.y, 0, this.x); }
  get xyoy(): V4i { return new V4i(this.x, this.y, 0, this.y); }
  get xyoo(): V4i { return new V4i(this.x, this.y, 0, 0); }
  get xyoi(): V4i { return new V4i(this.x, this.y, 0, 1); }
  get xyix(): V4i { return new V4i(this.x, this.y, 1, this.x); }
  get xyiy(): V4i { return new V4i(this.x, this.y, 1, this.y); }
  get xyio(): V4i { return new V4i(this.x, this.y, 1, 0); }
  get xyii(): V4i { return new V4i(this.x, this.y, 1, 1); }
  get xoxx(): V4i { return new V4i(this.x, 0, this.x, this.x); }
  get xoxy(): V4i { return new V4i(this.x, 0, this.x, this.y); }
  get xoxo(): V4i { return new V4i(this.x, 0, this.x, 0); }
  get xoxi(): V4i { return new V4i(this.x, 0, this.x, 1); }
  get xoyx(): V4i { return new V4i(this.x, 0, this.y, this.x); }
  get xoyy(): V4i { return new V4i(this.x, 0, this.y, this.y); }
  get xoyo(): V4i { return new V4i(this.x, 0, this.y, 0); }
  get xoyi(): V4i { return new V4i(this.x, 0, this.y, 1); }
  get xoox(): V4i { return new V4i(this.x, 0, 0, this.x); }
  get xooy(): V4i { return new V4i(this.x, 0, 0, this.y); }
  get xooo(): V4i { return new V4i(this.x, 0, 0, 0); }
  get xooi(): V4i { return new V4i(this.x, 0, 0, 1); }
  get xoix(): V4i { return new V4i(this.x, 0, 1, this.x); }
  get xoiy(): V4i { return new V4i(this.x, 0, 1, this.y); }
  get xoio(): V4i { return new V4i(this.x, 0, 1, 0); }
  get xoii(): V4i { return new V4i(this.x, 0, 1, 1); }
  get xixx(): V4i { return new V4i(this.x, 1, this.x, this.x); }
  get xixy(): V4i { return new V4i(this.x, 1, this.x, this.y); }
  get xixo(): V4i { return new V4i(this.x, 1, this.x, 0); }
  get xixi(): V4i { return new V4i(this.x, 1, this.x, 1); }
  get xiyx(): V4i { return new V4i(this.x, 1, this.y, this.x); }
  get xiyy(): V4i { return new V4i(this.x, 1, this.y, this.y); }
  get xiyo(): V4i { return new V4i(this.x, 1, this.y, 0); }
  get xiyi(): V4i { return new V4i(this.x, 1, this.y, 1); }
  get xiox(): V4i { return new V4i(this.x, 1, 0, this.x); }
  get xioy(): V4i { return new V4i(this.x, 1, 0, this.y); }
  get xioo(): V4i { return new V4i(this.x, 1, 0, 0); }
  get xioi(): V4i { return new V4i(this.x, 1, 0, 1); }
  get xiix(): V4i { return new V4i(this.x, 1, 1, this.x); }
  get xiiy(): V4i { return new V4i(this.x, 1, 1, this.y); }
  get xiio(): V4i { return new V4i(this.x, 1, 1, 0); }
  get xiii(): V4i { return new V4i(this.x, 1, 1, 1); }
  get yxxx(): V4i { return new V4i(this.y, this.x, this.x, this.x); }
  get yxxy(): V4i { return new V4i(this.y, this.x, this.x, this.y); }
  get yxxo(): V4i { return new V4i(this.y, this.x, this.x, 0); }
  get yxxi(): V4i { return new V4i(this.y, this.x, this.x, 1); }
  get yxyx(): V4i { return new V4i(this.y, this.x, this.y, this.x); }
  get yxyy(): V4i { return new V4i(this.y, this.x, this.y, this.y); }
  get yxyo(): V4i { return new V4i(this.y, this.x, this.y, 0); }
  get yxyi(): V4i { return new V4i(this.y, this.x, this.y, 1); }
  get yxox(): V4i { return new V4i(this.y, this.x, 0, this.x); }
  get yxoy(): V4i { return new V4i(this.y, this.x, 0, this.y); }
  get yxoo(): V4i { return new V4i(this.y, this.x, 0, 0); }
  get yxoi(): V4i { return new V4i(this.y, this.x, 0, 1); }
  get yxix(): V4i { return new V4i(this.y, this.x, 1, this.x); }
  get yxiy(): V4i { return new V4i(this.y, this.x, 1, this.y); }
  get yxio(): V4i { return new V4i(this.y, this.x, 1, 0); }
  get yxii(): V4i { return new V4i(this.y, this.x, 1, 1); }
  get yyxx(): V4i { return new V4i(this.y, this.y, this.x, this.x); }
  get yyxy(): V4i { return new V4i(this.y, this.y, this.x, this.y); }
  get yyxo(): V4i { return new V4i(this.y, this.y, this.x, 0); }
  get yyxi(): V4i { return new V4i(this.y, this.y, this.x, 1); }
  get yyyx(): V4i { return new V4i(this.y, this.y, this.y, this.x); }
  get yyyy(): V4i { return new V4i(this.y, this.y, this.y, this.y); }
  get yyyo(): V4i { return new V4i(this.y, this.y, this.y, 0); }
  get yyyi(): V4i { return new V4i(this.y, this.y, this.y, 1); }
  get yyox(): V4i { return new V4i(this.y, this.y, 0, this.x); }
  get yyoy(): V4i { return new V4i(this.y, this.y, 0, this.y); }
  get yyoo(): V4i { return new V4i(this.y, this.y, 0, 0); }
  get yyoi(): V4i { return new V4i(this.y, this.y, 0, 1); }
  get yyix(): V4i { return new V4i(this.y, this.y, 1, this.x); }
  get yyiy(): V4i { return new V4i(this.y, this.y, 1, this.y); }
  get yyio(): V4i { return new V4i(this.y, this.y, 1, 0); }
  get yyii(): V4i { return new V4i(this.y, this.y, 1, 1); }
  get yoxx(): V4i { return new V4i(this.y, 0, this.x, this.x); }
  get yoxy(): V4i { return new V4i(this.y, 0, this.x, this.y); }
  get yoxo(): V4i { return new V4i(this.y, 0, this.x, 0); }
  get yoxi(): V4i { return new V4i(this.y, 0, this.x, 1); }
  get yoyx(): V4i { return new V4i(this.y, 0, this.y, this.x); }
  get yoyy(): V4i { return new V4i(this.y, 0, this.y, this.y); }
  get yoyo(): V4i { return new V4i(this.y, 0, this.y, 0); }
  get yoyi(): V4i { return new V4i(this.y, 0, this.y, 1); }
  get yoox(): V4i { return new V4i(this.y, 0, 0, this.x); }
  get yooy(): V4i { return new V4i(this.y, 0, 0, this.y); }
  get yooo(): V4i { return new V4i(this.y, 0, 0, 0); }
  get yooi(): V4i { return new V4i(this.y, 0, 0, 1); }
  get yoix(): V4i { return new V4i(this.y, 0, 1, this.x); }
  get yoiy(): V4i { return new V4i(this.y, 0, 1, this.y); }
  get yoio(): V4i { return new V4i(this.y, 0, 1, 0); }
  get yoii(): V4i { return new V4i(this.y, 0, 1, 1); }
  get yixx(): V4i { return new V4i(this.y, 1, this.x, this.x); }
  get yixy(): V4i { return new V4i(this.y, 1, this.x, this.y); }
  get yixo(): V4i { return new V4i(this.y, 1, this.x, 0); }
  get yixi(): V4i { return new V4i(this.y, 1, this.x, 1); }
  get yiyx(): V4i { return new V4i(this.y, 1, this.y, this.x); }
  get yiyy(): V4i { return new V4i(this.y, 1, this.y, this.y); }
  get yiyo(): V4i { return new V4i(this.y, 1, this.y, 0); }
  get yiyi(): V4i { return new V4i(this.y, 1, this.y, 1); }
  get yiox(): V4i { return new V4i(this.y, 1, 0, this.x); }
  get yioy(): V4i { return new V4i(this.y, 1, 0, this.y); }
  get yioo(): V4i { return new V4i(this.y, 1, 0, 0); }
  get yioi(): V4i { return new V4i(this.y, 1, 0, 1); }
  get yiix(): V4i { return new V4i(this.y, 1, 1, this.x); }
  get yiiy(): V4i { return new V4i(this.y, 1, 1, this.y); }
  get yiio(): V4i { return new V4i(this.y, 1, 1, 0); }
  get yiii(): V4i { return new V4i(this.y, 1, 1, 1); }
  get oxxx(): V4i { return new V4i(0, this.x, this.x, this.x); }
  get oxxy(): V4i { return new V4i(0, this.x, this.x, this.y); }
  get oxxo(): V4i { return new V4i(0, this.x, this.x, 0); }
  get oxxi(): V4i { return new V4i(0, this.x, this.x, 1); }
  get oxyx(): V4i { return new V4i(0, this.x, this.y, this.x); }
  get oxyy(): V4i { return new V4i(0, this.x, this.y, this.y); }
  get oxyo(): V4i { return new V4i(0, this.x, this.y, 0); }
  get oxyi(): V4i { return new V4i(0, this.x, this.y, 1); }
  get oxox(): V4i { return new V4i(0, this.x, 0, this.x); }
  get oxoy(): V4i { return new V4i(0, this.x, 0, this.y); }
  get oxoo(): V4i { return new V4i(0, this.x, 0, 0); }
  get oxoi(): V4i { return new V4i(0, this.x, 0, 1); }
  get oxix(): V4i { return new V4i(0, this.x, 1, this.x); }
  get oxiy(): V4i { return new V4i(0, this.x, 1, this.y); }
  get oxio(): V4i { return new V4i(0, this.x, 1, 0); }
  get oxii(): V4i { return new V4i(0, this.x, 1, 1); }
  get oyxx(): V4i { return new V4i(0, this.y, this.x, this.x); }
  get oyxy(): V4i { return new V4i(0, this.y, this.x, this.y); }
  get oyxo(): V4i { return new V4i(0, this.y, this.x, 0); }
  get oyxi(): V4i { return new V4i(0, this.y, this.x, 1); }
  get oyyx(): V4i { return new V4i(0, this.y, this.y, this.x); }
  get oyyy(): V4i { return new V4i(0, this.y, this.y, this.y); }
  get oyyo(): V4i { return new V4i(0, this.y, this.y, 0); }
  get oyyi(): V4i { return new V4i(0, this.y, this.y, 1); }
  get oyox(): V4i { return new V4i(0, this.y, 0, this.x); }
  get oyoy(): V4i { return new V4i(0, this.y, 0, this.y); }
  get oyoo(): V4i { return new V4i(0, this.y, 0, 0); }
  get oyoi(): V4i { return new V4i(0, this.y, 0, 1); }
  get oyix(): V4i { return new V4i(0, this.y, 1, this.x); }
  get oyiy(): V4i { return new V4i(0, this.y, 1, this.y); }
  get oyio(): V4i { return new V4i(0, this.y, 1, 0); }
  get oyii(): V4i { return new V4i(0, this.y, 1, 1); }
  get ooxx(): V4i { return new V4i(0, 0, this.x, this.x); }
  get ooxy(): V4i { return new V4i(0, 0, this.x, this.y); }
  get ooxo(): V4i { return new V4i(0, 0, this.x, 0); }
  get ooxi(): V4i { return new V4i(0, 0, this.x, 1); }
  get ooyx(): V4i { return new V4i(0, 0, this.y, this.x); }
  get ooyy(): V4i { return new V4i(0, 0, this.y, this.y); }
  get ooyo(): V4i { return new V4i(0, 0, this.y, 0); }
  get ooyi(): V4i { return new V4i(0, 0, this.y, 1); }
  get ooox(): V4i { return new V4i(0, 0, 0, this.x); }
  get oooy(): V4i { return new V4i(0, 0, 0, this.y); }
  get ooix(): V4i { return new V4i(0, 0, 1, this.x); }
  get ooiy(): V4i { return new V4i(0, 0, 1, this.y); }
  get oixx(): V4i { return new V4i(0, 1, this.x, this.x); }
  get oixy(): V4i { return new V4i(0, 1, this.x, this.y); }
  get oixo(): V4i { return new V4i(0, 1, this.x, 0); }
  get oixi(): V4i { return new V4i(0, 1, this.x, 1); }
  get oiyx(): V4i { return new V4i(0, 1, this.y, this.x); }
  get oiyy(): V4i { return new V4i(0, 1, this.y, this.y); }
  get oiyo(): V4i { return new V4i(0, 1, this.y, 0); }
  get oiyi(): V4i { return new V4i(0, 1, this.y, 1); }
  get oiox(): V4i { return new V4i(0, 1, 0, this.x); }
  get oioy(): V4i { return new V4i(0, 1, 0, this.y); }
  get oiix(): V4i { return new V4i(0, 1, 1, this.x); }
  get oiiy(): V4i { return new V4i(0, 1, 1, this.y); }
  get ixxx(): V4i { return new V4i(1, this.x, this.x, this.x); }
  get ixxy(): V4i { return new V4i(1, this.x, this.x, this.y); }
  get ixxo(): V4i { return new V4i(1, this.x, this.x, 0); }
  get ixxi(): V4i { return new V4i(1, this.x, this.x, 1); }
  get ixyx(): V4i { return new V4i(1, this.x, this.y, this.x); }
  get ixyy(): V4i { return new V4i(1, this.x, this.y, this.y); }
  get ixyo(): V4i { return new V4i(1, this.x, this.y, 0); }
  get ixyi(): V4i { return new V4i(1, this.x, this.y, 1); }
  get ixox(): V4i { return new V4i(1, this.x, 0, this.x); }
  get ixoy(): V4i { return new V4i(1, this.x, 0, this.y); }
  get ixoo(): V4i { return new V4i(1, this.x, 0, 0); }
  get ixoi(): V4i { return new V4i(1, this.x, 0, 1); }
  get ixix(): V4i { return new V4i(1, this.x, 1, this.x); }
  get ixiy(): V4i { return new V4i(1, this.x, 1, this.y); }
  get ixio(): V4i { return new V4i(1, this.x, 1, 0); }
  get ixii(): V4i { return new V4i(1, this.x, 1, 1); }
  get iyxx(): V4i { return new V4i(1, this.y, this.x, this.x); }
  get iyxy(): V4i { return new V4i(1, this.y, this.x, this.y); }
  get iyxo(): V4i { return new V4i(1, this.y, this.x, 0); }
  get iyxi(): V4i { return new V4i(1, this.y, this.x, 1); }
  get iyyx(): V4i { return new V4i(1, this.y, this.y, this.x); }
  get iyyy(): V4i { return new V4i(1, this.y, this.y, this.y); }
  get iyyo(): V4i { return new V4i(1, this.y, this.y, 0); }
  get iyyi(): V4i { return new V4i(1, this.y, this.y, 1); }
  get iyox(): V4i { return new V4i(1, this.y, 0, this.x); }
  get iyoy(): V4i { return new V4i(1, this.y, 0, this.y); }
  get iyoo(): V4i { return new V4i(1, this.y, 0, 0); }
  get iyoi(): V4i { return new V4i(1, this.y, 0, 1); }
  get iyix(): V4i { return new V4i(1, this.y, 1, this.x); }
  get iyiy(): V4i { return new V4i(1, this.y, 1, this.y); }
  get iyio(): V4i { return new V4i(1, this.y, 1, 0); }
  get iyii(): V4i { return new V4i(1, this.y, 1, 1); }
  get ioxx(): V4i { return new V4i(1, 0, this.x, this.x); }
  get ioxy(): V4i { return new V4i(1, 0, this.x, this.y); }
  get ioxo(): V4i { return new V4i(1, 0, this.x, 0); }
  get ioxi(): V4i { return new V4i(1, 0, this.x, 1); }
  get ioyx(): V4i { return new V4i(1, 0, this.y, this.x); }
  get ioyy(): V4i { return new V4i(1, 0, this.y, this.y); }
  get ioyo(): V4i { return new V4i(1, 0, this.y, 0); }
  get ioyi(): V4i { return new V4i(1, 0, this.y, 1); }
  get ioox(): V4i { return new V4i(1, 0, 0, this.x); }
  get iooy(): V4i { return new V4i(1, 0, 0, this.y); }
  get ioix(): V4i { return new V4i(1, 0, 1, this.x); }
  get ioiy(): V4i { return new V4i(1, 0, 1, this.y); }
  get iixx(): V4i { return new V4i(1, 1, this.x, this.x); }
  get iixy(): V4i { return new V4i(1, 1, this.x, this.y); }
  get iixo(): V4i { return new V4i(1, 1, this.x, 0); }
  get iixi(): V4i { return new V4i(1, 1, this.x, 1); }
  get iiyx(): V4i { return new V4i(1, 1, this.y, this.x); }
  get iiyy(): V4i { return new V4i(1, 1, this.y, this.y); }
  get iiyo(): V4i { return new V4i(1, 1, this.y, 0); }
  get iiyi(): V4i { return new V4i(1, 1, this.y, 1); }
  get iiox(): V4i { return new V4i(1, 1, 0, this.x); }
  get iioy(): V4i { return new V4i(1, 1, 0, this.y); }
  get iiix(): V4i { return new V4i(1, 1, 1, this.x); }
  get iiiy(): V4i { return new V4i(1, 1, 1, this.y); }
  get xxxn(): V4i { return new V4i(this.x, this.x, this.x, -1); }
  get xxyn(): V4i { return new V4i(this.x, this.x, this.y, -1); }
  get xxnx(): V4i { return new V4i(this.x, this.x, -1, this.x); }
  get xxny(): V4i { return new V4i(this.x, this.x, -1, this.y); }
  get xxnn(): V4i { return new V4i(this.x, this.x, -1, -1); }
  get xxno(): V4i { return new V4i(this.x, this.x, -1, 0); }
  get xxnp(): V4i { return new V4i(this.x, this.x, -1, 1); }
  get xxon(): V4i { return new V4i(this.x, this.x, 0, -1); }
  get xxpn(): V4i { return new V4i(this.x, this.x, 1, -1); }
  get xyxn(): V4i { return new V4i(this.x, this.y, this.x, -1); }
  get xyyn(): V4i { return new V4i(this.x, this.y, this.y, -1); }
  get xynx(): V4i { return new V4i(this.x, this.y, -1, this.x); }
  get xyny(): V4i { return new V4i(this.x, this.y, -1, this.y); }
  get xynn(): V4i { return new V4i(this.x, this.y, -1, -1); }
  get xyno(): V4i { return new V4i(this.x, this.y, -1, 0); }
  get xynp(): V4i { return new V4i(this.x, this.y, -1, 1); }
  get xyon(): V4i { return new V4i(this.x, this.y, 0, -1); }
  get xypn(): V4i { return new V4i(this.x, this.y, 1, -1); }
  get xnxx(): V4i { return new V4i(this.x, -1, this.x, this.x); }
  get xnxy(): V4i { return new V4i(this.x, -1, this.x, this.y); }
  get xnxn(): V4i { return new V4i(this.x, -1, this.x, -1); }
  get xnxo(): V4i { return new V4i(this.x, -1, this.x, 0); }
  get xnxp(): V4i { return new V4i(this.x, -1, this.x, 1); }
  get xnyx(): V4i { return new V4i(this.x, -1, this.y, this.x); }
  get xnyy(): V4i { return new V4i(this.x, -1, this.y, this.y); }
  get xnyn(): V4i { return new V4i(this.x, -1, this.y, -1); }
  get xnyo(): V4i { return new V4i(this.x, -1, this.y, 0); }
  get xnyp(): V4i { return new V4i(this.x, -1, this.y, 1); }
  get xnnx(): V4i { return new V4i(this.x, -1, -1, this.x); }
  get xnny(): V4i { return new V4i(this.x, -1, -1, this.y); }
  get xnnn(): V4i { return new V4i(this.x, -1, -1, -1); }
  get xnno(): V4i { return new V4i(this.x, -1, -1, 0); }
  get xnnp(): V4i { return new V4i(this.x, -1, -1, 1); }
  get xnox(): V4i { return new V4i(this.x, -1, 0, this.x); }
  get xnoy(): V4i { return new V4i(this.x, -1, 0, this.y); }
  get xnon(): V4i { return new V4i(this.x, -1, 0, -1); }
  get xnoo(): V4i { return new V4i(this.x, -1, 0, 0); }
  get xnop(): V4i { return new V4i(this.x, -1, 0, 1); }
  get xnpx(): V4i { return new V4i(this.x, -1, 1, this.x); }
  get xnpy(): V4i { return new V4i(this.x, -1, 1, this.y); }
  get xnpn(): V4i { return new V4i(this.x, -1, 1, -1); }
  get xnpo(): V4i { return new V4i(this.x, -1, 1, 0); }
  get xnpp(): V4i { return new V4i(this.x, -1, 1, 1); }
  get xoxn(): V4i { return new V4i(this.x, 0, this.x, -1); }
  get xoyn(): V4i { return new V4i(this.x, 0, this.y, -1); }
  get xonx(): V4i { return new V4i(this.x, 0, -1, this.x); }
  get xony(): V4i { return new V4i(this.x, 0, -1, this.y); }
  get xonn(): V4i { return new V4i(this.x, 0, -1, -1); }
  get xono(): V4i { return new V4i(this.x, 0, -1, 0); }
  get xonp(): V4i { return new V4i(this.x, 0, -1, 1); }
  get xoon(): V4i { return new V4i(this.x, 0, 0, -1); }
  get xopn(): V4i { return new V4i(this.x, 0, 1, -1); }
  get xpxn(): V4i { return new V4i(this.x, 1, this.x, -1); }
  get xpyn(): V4i { return new V4i(this.x, 1, this.y, -1); }
  get xpnx(): V4i { return new V4i(this.x, 1, -1, this.x); }
  get xpny(): V4i { return new V4i(this.x, 1, -1, this.y); }
  get xpnn(): V4i { return new V4i(this.x, 1, -1, -1); }
  get xpno(): V4i { return new V4i(this.x, 1, -1, 0); }
  get xpnp(): V4i { return new V4i(this.x, 1, -1, 1); }
  get xpon(): V4i { return new V4i(this.x, 1, 0, -1); }
  get xppn(): V4i { return new V4i(this.x, 1, 1, -1); }
  get yxxn(): V4i { return new V4i(this.y, this.x, this.x, -1); }
  get yxyn(): V4i { return new V4i(this.y, this.x, this.y, -1); }
  get yxnx(): V4i { return new V4i(this.y, this.x, -1, this.x); }
  get yxny(): V4i { return new V4i(this.y, this.x, -1, this.y); }
  get yxnn(): V4i { return new V4i(this.y, this.x, -1, -1); }
  get yxno(): V4i { return new V4i(this.y, this.x, -1, 0); }
  get yxnp(): V4i { return new V4i(this.y, this.x, -1, 1); }
  get yxon(): V4i { return new V4i(this.y, this.x, 0, -1); }
  get yxpn(): V4i { return new V4i(this.y, this.x, 1, -1); }
  get yyxn(): V4i { return new V4i(this.y, this.y, this.x, -1); }
  get yyyn(): V4i { return new V4i(this.y, this.y, this.y, -1); }
  get yynx(): V4i { return new V4i(this.y, this.y, -1, this.x); }
  get yyny(): V4i { return new V4i(this.y, this.y, -1, this.y); }
  get yynn(): V4i { return new V4i(this.y, this.y, -1, -1); }
  get yyno(): V4i { return new V4i(this.y, this.y, -1, 0); }
  get yynp(): V4i { return new V4i(this.y, this.y, -1, 1); }
  get yyon(): V4i { return new V4i(this.y, this.y, 0, -1); }
  get yypn(): V4i { return new V4i(this.y, this.y, 1, -1); }
  get ynxx(): V4i { return new V4i(this.y, -1, this.x, this.x); }
  get ynxy(): V4i { return new V4i(this.y, -1, this.x, this.y); }
  get ynxn(): V4i { return new V4i(this.y, -1, this.x, -1); }
  get ynxo(): V4i { return new V4i(this.y, -1, this.x, 0); }
  get ynxp(): V4i { return new V4i(this.y, -1, this.x, 1); }
  get ynyx(): V4i { return new V4i(this.y, -1, this.y, this.x); }
  get ynyy(): V4i { return new V4i(this.y, -1, this.y, this.y); }
  get ynyn(): V4i { return new V4i(this.y, -1, this.y, -1); }
  get ynyo(): V4i { return new V4i(this.y, -1, this.y, 0); }
  get ynyp(): V4i { return new V4i(this.y, -1, this.y, 1); }
  get ynnx(): V4i { return new V4i(this.y, -1, -1, this.x); }
  get ynny(): V4i { return new V4i(this.y, -1, -1, this.y); }
  get ynnn(): V4i { return new V4i(this.y, -1, -1, -1); }
  get ynno(): V4i { return new V4i(this.y, -1, -1, 0); }
  get ynnp(): V4i { return new V4i(this.y, -1, -1, 1); }
  get ynox(): V4i { return new V4i(this.y, -1, 0, this.x); }
  get ynoy(): V4i { return new V4i(this.y, -1, 0, this.y); }
  get ynon(): V4i { return new V4i(this.y, -1, 0, -1); }
  get ynoo(): V4i { return new V4i(this.y, -1, 0, 0); }
  get ynop(): V4i { return new V4i(this.y, -1, 0, 1); }
  get ynpx(): V4i { return new V4i(this.y, -1, 1, this.x); }
  get ynpy(): V4i { return new V4i(this.y, -1, 1, this.y); }
  get ynpn(): V4i { return new V4i(this.y, -1, 1, -1); }
  get ynpo(): V4i { return new V4i(this.y, -1, 1, 0); }
  get ynpp(): V4i { return new V4i(this.y, -1, 1, 1); }
  get yoxn(): V4i { return new V4i(this.y, 0, this.x, -1); }
  get yoyn(): V4i { return new V4i(this.y, 0, this.y, -1); }
  get yonx(): V4i { return new V4i(this.y, 0, -1, this.x); }
  get yony(): V4i { return new V4i(this.y, 0, -1, this.y); }
  get yonn(): V4i { return new V4i(this.y, 0, -1, -1); }
  get yono(): V4i { return new V4i(this.y, 0, -1, 0); }
  get yonp(): V4i { return new V4i(this.y, 0, -1, 1); }
  get yoon(): V4i { return new V4i(this.y, 0, 0, -1); }
  get yopn(): V4i { return new V4i(this.y, 0, 1, -1); }
  get ypxn(): V4i { return new V4i(this.y, 1, this.x, -1); }
  get ypyn(): V4i { return new V4i(this.y, 1, this.y, -1); }
  get ypnx(): V4i { return new V4i(this.y, 1, -1, this.x); }
  get ypny(): V4i { return new V4i(this.y, 1, -1, this.y); }
  get ypnn(): V4i { return new V4i(this.y, 1, -1, -1); }
  get ypno(): V4i { return new V4i(this.y, 1, -1, 0); }
  get ypnp(): V4i { return new V4i(this.y, 1, -1, 1); }
  get ypon(): V4i { return new V4i(this.y, 1, 0, -1); }
  get yppn(): V4i { return new V4i(this.y, 1, 1, -1); }
  get nxxx(): V4i { return new V4i(-1, this.x, this.x, this.x); }
  get nxxy(): V4i { return new V4i(-1, this.x, this.x, this.y); }
  get nxxn(): V4i { return new V4i(-1, this.x, this.x, -1); }
  get nxxo(): V4i { return new V4i(-1, this.x, this.x, 0); }
  get nxxp(): V4i { return new V4i(-1, this.x, this.x, 1); }
  get nxyx(): V4i { return new V4i(-1, this.x, this.y, this.x); }
  get nxyy(): V4i { return new V4i(-1, this.x, this.y, this.y); }
  get nxyn(): V4i { return new V4i(-1, this.x, this.y, -1); }
  get nxyo(): V4i { return new V4i(-1, this.x, this.y, 0); }
  get nxyp(): V4i { return new V4i(-1, this.x, this.y, 1); }
  get nxnx(): V4i { return new V4i(-1, this.x, -1, this.x); }
  get nxny(): V4i { return new V4i(-1, this.x, -1, this.y); }
  get nxnn(): V4i { return new V4i(-1, this.x, -1, -1); }
  get nxno(): V4i { return new V4i(-1, this.x, -1, 0); }
  get nxnp(): V4i { return new V4i(-1, this.x, -1, 1); }
  get nxox(): V4i { return new V4i(-1, this.x, 0, this.x); }
  get nxoy(): V4i { return new V4i(-1, this.x, 0, this.y); }
  get nxon(): V4i { return new V4i(-1, this.x, 0, -1); }
  get nxoo(): V4i { return new V4i(-1, this.x, 0, 0); }
  get nxop(): V4i { return new V4i(-1, this.x, 0, 1); }
  get nxpx(): V4i { return new V4i(-1, this.x, 1, this.x); }
  get nxpy(): V4i { return new V4i(-1, this.x, 1, this.y); }
  get nxpn(): V4i { return new V4i(-1, this.x, 1, -1); }
  get nxpo(): V4i { return new V4i(-1, this.x, 1, 0); }
  get nxpp(): V4i { return new V4i(-1, this.x, 1, 1); }
  get nyxx(): V4i { return new V4i(-1, this.y, this.x, this.x); }
  get nyxy(): V4i { return new V4i(-1, this.y, this.x, this.y); }
  get nyxn(): V4i { return new V4i(-1, this.y, this.x, -1); }
  get nyxo(): V4i { return new V4i(-1, this.y, this.x, 0); }
  get nyxp(): V4i { return new V4i(-1, this.y, this.x, 1); }
  get nyyx(): V4i { return new V4i(-1, this.y, this.y, this.x); }
  get nyyy(): V4i { return new V4i(-1, this.y, this.y, this.y); }
  get nyyn(): V4i { return new V4i(-1, this.y, this.y, -1); }
  get nyyo(): V4i { return new V4i(-1, this.y, this.y, 0); }
  get nyyp(): V4i { return new V4i(-1, this.y, this.y, 1); }
  get nynx(): V4i { return new V4i(-1, this.y, -1, this.x); }
  get nyny(): V4i { return new V4i(-1, this.y, -1, this.y); }
  get nynn(): V4i { return new V4i(-1, this.y, -1, -1); }
  get nyno(): V4i { return new V4i(-1, this.y, -1, 0); }
  get nynp(): V4i { return new V4i(-1, this.y, -1, 1); }
  get nyox(): V4i { return new V4i(-1, this.y, 0, this.x); }
  get nyoy(): V4i { return new V4i(-1, this.y, 0, this.y); }
  get nyon(): V4i { return new V4i(-1, this.y, 0, -1); }
  get nyoo(): V4i { return new V4i(-1, this.y, 0, 0); }
  get nyop(): V4i { return new V4i(-1, this.y, 0, 1); }
  get nypx(): V4i { return new V4i(-1, this.y, 1, this.x); }
  get nypy(): V4i { return new V4i(-1, this.y, 1, this.y); }
  get nypn(): V4i { return new V4i(-1, this.y, 1, -1); }
  get nypo(): V4i { return new V4i(-1, this.y, 1, 0); }
  get nypp(): V4i { return new V4i(-1, this.y, 1, 1); }
  get nnxx(): V4i { return new V4i(-1, -1, this.x, this.x); }
  get nnxy(): V4i { return new V4i(-1, -1, this.x, this.y); }
  get nnxn(): V4i { return new V4i(-1, -1, this.x, -1); }
  get nnxo(): V4i { return new V4i(-1, -1, this.x, 0); }
  get nnxp(): V4i { return new V4i(-1, -1, this.x, 1); }
  get nnyx(): V4i { return new V4i(-1, -1, this.y, this.x); }
  get nnyy(): V4i { return new V4i(-1, -1, this.y, this.y); }
  get nnyn(): V4i { return new V4i(-1, -1, this.y, -1); }
  get nnyo(): V4i { return new V4i(-1, -1, this.y, 0); }
  get nnyp(): V4i { return new V4i(-1, -1, this.y, 1); }
  get nnnx(): V4i { return new V4i(-1, -1, -1, this.x); }
  get nnny(): V4i { return new V4i(-1, -1, -1, this.y); }
  get nnox(): V4i { return new V4i(-1, -1, 0, this.x); }
  get nnoy(): V4i { return new V4i(-1, -1, 0, this.y); }
  get nnpx(): V4i { return new V4i(-1, -1, 1, this.x); }
  get nnpy(): V4i { return new V4i(-1, -1, 1, this.y); }
  get noxx(): V4i { return new V4i(-1, 0, this.x, this.x); }
  get noxy(): V4i { return new V4i(-1, 0, this.x, this.y); }
  get noxn(): V4i { return new V4i(-1, 0, this.x, -1); }
  get noxo(): V4i { return new V4i(-1, 0, this.x, 0); }
  get noxp(): V4i { return new V4i(-1, 0, this.x, 1); }
  get noyx(): V4i { return new V4i(-1, 0, this.y, this.x); }
  get noyy(): V4i { return new V4i(-1, 0, this.y, this.y); }
  get noyn(): V4i { return new V4i(-1, 0, this.y, -1); }
  get noyo(): V4i { return new V4i(-1, 0, this.y, 0); }
  get noyp(): V4i { return new V4i(-1, 0, this.y, 1); }
  get nonx(): V4i { return new V4i(-1, 0, -1, this.x); }
  get nony(): V4i { return new V4i(-1, 0, -1, this.y); }
  get noox(): V4i { return new V4i(-1, 0, 0, this.x); }
  get nooy(): V4i { return new V4i(-1, 0, 0, this.y); }
  get nopx(): V4i { return new V4i(-1, 0, 1, this.x); }
  get nopy(): V4i { return new V4i(-1, 0, 1, this.y); }
  get npxx(): V4i { return new V4i(-1, 1, this.x, this.x); }
  get npxy(): V4i { return new V4i(-1, 1, this.x, this.y); }
  get npxn(): V4i { return new V4i(-1, 1, this.x, -1); }
  get npxo(): V4i { return new V4i(-1, 1, this.x, 0); }
  get npxp(): V4i { return new V4i(-1, 1, this.x, 1); }
  get npyx(): V4i { return new V4i(-1, 1, this.y, this.x); }
  get npyy(): V4i { return new V4i(-1, 1, this.y, this.y); }
  get npyn(): V4i { return new V4i(-1, 1, this.y, -1); }
  get npyo(): V4i { return new V4i(-1, 1, this.y, 0); }
  get npyp(): V4i { return new V4i(-1, 1, this.y, 1); }
  get npnx(): V4i { return new V4i(-1, 1, -1, this.x); }
  get npny(): V4i { return new V4i(-1, 1, -1, this.y); }
  get npox(): V4i { return new V4i(-1, 1, 0, this.x); }
  get npoy(): V4i { return new V4i(-1, 1, 0, this.y); }
  get nppx(): V4i { return new V4i(-1, 1, 1, this.x); }
  get nppy(): V4i { return new V4i(-1, 1, 1, this.y); }
  get oxxn(): V4i { return new V4i(0, this.x, this.x, -1); }
  get oxyn(): V4i { return new V4i(0, this.x, this.y, -1); }
  get oxnx(): V4i { return new V4i(0, this.x, -1, this.x); }
  get oxny(): V4i { return new V4i(0, this.x, -1, this.y); }
  get oxnn(): V4i { return new V4i(0, this.x, -1, -1); }
  get oxno(): V4i { return new V4i(0, this.x, -1, 0); }
  get oxnp(): V4i { return new V4i(0, this.x, -1, 1); }
  get oxon(): V4i { return new V4i(0, this.x, 0, -1); }
  get oxpn(): V4i { return new V4i(0, this.x, 1, -1); }
  get oyxn(): V4i { return new V4i(0, this.y, this.x, -1); }
  get oyyn(): V4i { return new V4i(0, this.y, this.y, -1); }
  get oynx(): V4i { return new V4i(0, this.y, -1, this.x); }
  get oyny(): V4i { return new V4i(0, this.y, -1, this.y); }
  get oynn(): V4i { return new V4i(0, this.y, -1, -1); }
  get oyno(): V4i { return new V4i(0, this.y, -1, 0); }
  get oynp(): V4i { return new V4i(0, this.y, -1, 1); }
  get oyon(): V4i { return new V4i(0, this.y, 0, -1); }
  get oypn(): V4i { return new V4i(0, this.y, 1, -1); }
  get onxx(): V4i { return new V4i(0, -1, this.x, this.x); }
  get onxy(): V4i { return new V4i(0, -1, this.x, this.y); }
  get onxn(): V4i { return new V4i(0, -1, this.x, -1); }
  get onxo(): V4i { return new V4i(0, -1, this.x, 0); }
  get onxp(): V4i { return new V4i(0, -1, this.x, 1); }
  get onyx(): V4i { return new V4i(0, -1, this.y, this.x); }
  get onyy(): V4i { return new V4i(0, -1, this.y, this.y); }
  get onyn(): V4i { return new V4i(0, -1, this.y, -1); }
  get onyo(): V4i { return new V4i(0, -1, this.y, 0); }
  get onyp(): V4i { return new V4i(0, -1, this.y, 1); }
  get onnx(): V4i { return new V4i(0, -1, -1, this.x); }
  get onny(): V4i { return new V4i(0, -1, -1, this.y); }
  get onox(): V4i { return new V4i(0, -1, 0, this.x); }
  get onoy(): V4i { return new V4i(0, -1, 0, this.y); }
  get onpx(): V4i { return new V4i(0, -1, 1, this.x); }
  get onpy(): V4i { return new V4i(0, -1, 1, this.y); }
  get ooxn(): V4i { return new V4i(0, 0, this.x, -1); }
  get ooyn(): V4i { return new V4i(0, 0, this.y, -1); }
  get oonx(): V4i { return new V4i(0, 0, -1, this.x); }
  get oony(): V4i { return new V4i(0, 0, -1, this.y); }
  get opxn(): V4i { return new V4i(0, 1, this.x, -1); }
  get opyn(): V4i { return new V4i(0, 1, this.y, -1); }
  get opnx(): V4i { return new V4i(0, 1, -1, this.x); }
  get opny(): V4i { return new V4i(0, 1, -1, this.y); }
  get pxxn(): V4i { return new V4i(1, this.x, this.x, -1); }
  get pxyn(): V4i { return new V4i(1, this.x, this.y, -1); }
  get pxnx(): V4i { return new V4i(1, this.x, -1, this.x); }
  get pxny(): V4i { return new V4i(1, this.x, -1, this.y); }
  get pxnn(): V4i { return new V4i(1, this.x, -1, -1); }
  get pxno(): V4i { return new V4i(1, this.x, -1, 0); }
  get pxnp(): V4i { return new V4i(1, this.x, -1, 1); }
  get pxon(): V4i { return new V4i(1, this.x, 0, -1); }
  get pxpn(): V4i { return new V4i(1, this.x, 1, -1); }
  get pyxn(): V4i { return new V4i(1, this.y, this.x, -1); }
  get pyyn(): V4i { return new V4i(1, this.y, this.y, -1); }
  get pynx(): V4i { return new V4i(1, this.y, -1, this.x); }
  get pyny(): V4i { return new V4i(1, this.y, -1, this.y); }
  get pynn(): V4i { return new V4i(1, this.y, -1, -1); }
  get pyno(): V4i { return new V4i(1, this.y, -1, 0); }
  get pynp(): V4i { return new V4i(1, this.y, -1, 1); }
  get pyon(): V4i { return new V4i(1, this.y, 0, -1); }
  get pypn(): V4i { return new V4i(1, this.y, 1, -1); }
  get pnxx(): V4i { return new V4i(1, -1, this.x, this.x); }
  get pnxy(): V4i { return new V4i(1, -1, this.x, this.y); }
  get pnxn(): V4i { return new V4i(1, -1, this.x, -1); }
  get pnxo(): V4i { return new V4i(1, -1, this.x, 0); }
  get pnxp(): V4i { return new V4i(1, -1, this.x, 1); }
  get pnyx(): V4i { return new V4i(1, -1, this.y, this.x); }
  get pnyy(): V4i { return new V4i(1, -1, this.y, this.y); }
  get pnyn(): V4i { return new V4i(1, -1, this.y, -1); }
  get pnyo(): V4i { return new V4i(1, -1, this.y, 0); }
  get pnyp(): V4i { return new V4i(1, -1, this.y, 1); }
  get pnnx(): V4i { return new V4i(1, -1, -1, this.x); }
  get pnny(): V4i { return new V4i(1, -1, -1, this.y); }
  get pnox(): V4i { return new V4i(1, -1, 0, this.x); }
  get pnoy(): V4i { return new V4i(1, -1, 0, this.y); }
  get pnpx(): V4i { return new V4i(1, -1, 1, this.x); }
  get pnpy(): V4i { return new V4i(1, -1, 1, this.y); }
  get poxn(): V4i { return new V4i(1, 0, this.x, -1); }
  get poyn(): V4i { return new V4i(1, 0, this.y, -1); }
  get ponx(): V4i { return new V4i(1, 0, -1, this.x); }
  get pony(): V4i { return new V4i(1, 0, -1, this.y); }
  get ppxn(): V4i { return new V4i(1, 1, this.x, -1); }
  get ppyn(): V4i { return new V4i(1, 1, this.y, -1); }
  get ppnx(): V4i { return new V4i(1, 1, -1, this.x); }
  get ppny(): V4i { return new V4i(1, 1, -1, this.y); }
  static get oo(): V2i { return new V2i(0, 0); }
  static get oi(): V2i { return new V2i(0, 1); }
  static get io(): V2i { return new V2i(1, 0); }
  static get ii(): V2i { return new V2i(1, 1); }
  static get nn(): V2i { return new V2i(-1, -1); }
  static get no(): V2i { return new V2i(-1, 0); }
  static get np(): V2i { return new V2i(-1, 1); }
  static get on(): V2i { return new V2i(0, -1); }
  static get pn(): V2i { return new V2i(1, -1); }
  get p_X(): number { return this.x; }
  get p_Y(): number { return this.y; }
  get majorDim(): number { return ((a) => a.indexOf(Math.max(...a)))([this.x, this.y]); }
  get minorDim(): number { return ((a) => a.indexOf(Math.min(...a)))([this.x, this.y]); }
  get minElement(): number { return Math.min(this.x, this.y); }
  get maxElement(): number { return Math.max(this.x, this.y); }
  static get maxValue(): V2i { return new V2i(2147483647, 2147483647); }
  static get minValue(): V2i { return new V2i(-2147483648, -2147483648); }
  static get xAxis(): V2i { return new V2i(1, 0); }
  static get yAxis(): V2i { return new V2i(0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y)); }
  get normalized(): V2d { return ((l) => { if (l === 0) return new V2d(0, 0); const s = 1 / l; return new V2d(this.x * s, this.y * s); })(Math.sqrt(this.x * this.x + this.y * this.y)); }
  get size2i(): V2i { return this; }
  get dim(): number { return 2; }
  static get dimension(): number { return 2; }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(this.x, this.y, 0); }
  toV3l(): V3l { return new V3l(this.x, this.y, 0); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 0); }
  toV3d(): V3d { return new V3d(this.x, this.y, 0); }
  toV4i(): V4i { return new V4i(this.x, this.y, 0, 0); }
  toV4l(): V4l { return new V4l(this.x, this.y, 0, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), 0, 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, 0, 0); }
  static fromV2ui(v: V2ui): V2i { return new V2i(v); }
  static fromV2l(v: V2l): V2i { return new V2i(v); }
  static fromV2f(v: V2f): V2i { return new V2i(v); }
  static fromV2d(v: V2d): V2i { return new V2i(v); }
  static abs(v: V2i): V2i { return new V2i(Math.abs(v.x), Math.abs(v.y)); }
  static linearInterp(...a: unknown[]): V2i { return new V2i(((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 0))), ((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))(...a.map((v) => comp(v, 1)))); }
  static min(...a: unknown[]): V2i { return new V2i((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static max(...a: unknown[]): V2i { return new V2i((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static saturate(v: V2i): V2i { return new V2i(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y))); }
  static divideByInt(...a: unknown[]): V2i { return new V2i((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  set(x: number, y: number): void { return (this.x = x, this.y = y, undefined); }
  getValueAt(index: number): number { return this._data[index]!; }
  clampExcl(...a: unknown[]): V2i { return new V2i((F.clampExcl as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampExcl as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  clampWrap(...a: unknown[]): V2i { return new V2i((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  saturate(): V2i { return new V2i(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y))); }
  signumi(...a: unknown[]): V2i { return new V2i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  signum(): V2i { return new V2i(Math.sign(this.x), Math.sign(this.y)); }
  sqrt(): V2d { return new V2d(Math.sqrt(this.x), Math.sqrt(this.y)); }
  cbrt(): V2d { return new V2d(Math.cbrt(this.x), Math.cbrt(this.y)); }
  square(): V2i { return new V2i((this.x * this.x), (this.y * this.y)); }
  pown(...a: unknown[]): V2i { return new V2i((F.pownInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pownInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  pow(e: number | V2f | V2d): V2f | V2d { return e instanceof V2f ? new V2f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1)))) : new V2d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1))); }
  power(e: number | V2f | V2d): V2f | V2d { return e instanceof V2f ? new V2f(Math.fround(Math.pow(this.x, comp(e, 0))), Math.fround(Math.pow(this.y, comp(e, 1)))) : new V2d(Math.pow(this.x, comp(e, 0)), Math.pow(this.y, comp(e, 1))); }
  exp(): V2d { return new V2d(Math.exp(this.x), Math.exp(this.y)); }
  log(base?: number): V2d { return new V2d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base))); }
  log2(): V2d { return new V2d(Math.log2(this.x), Math.log2(this.y)); }
  log2Int(...a: unknown[]): V2i { return new V2i((F.log2IntOfInt as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2IntOfInt as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  log10(): V2d { return new V2d(Math.log10(this.x), Math.log10(this.y)); }
  modP(...a: unknown[]): V2i { return new V2i((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  powerOfTwo(): V2l { return new V2l(F.powerOfTwoLong(this.x), F.powerOfTwoLong(this.y)); }
  nextPowerOfTwo(...a: unknown[]): V2i { return new V2i((F.nextPowerOfTwo as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.nextPowerOfTwo as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  prevPowerOfTwo(...a: unknown[]): V2i { return new V2i((F.prevPowerOfTwo as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.prevPowerOfTwo as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  step(...a: unknown[]): V2i { return new V2i((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  invLerp(...a: unknown[]): V2d { return new V2d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  greatestCommonDivisor(...a: unknown[]): V2i { return new V2i((F.greatestCommonDivisor as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.greatestCommonDivisor as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  leastCommonMultiple(...a: unknown[]): V2i { return new V2i((F.leastCommonMultiple as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.leastCommonMultiple as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  floatFromBits(): V2f { return new V2f(F.floatFromBits(this.x), F.floatFromBits(this.y)); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))); }
  isTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon; }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p), 1 / p); }
  distance1(o: V2i): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y); }
  distanceMax(o: V2i): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  distanceMin(o: V2i): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  allSmaller(o: V2i | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)); }
  anySmaller(o: V2i | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)); }
  allGreater(o: V2i | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)); }
  anyGreater(o: V2i | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)); }
  allSmallerOrEqual(o: V2i | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)); }
  anySmallerOrEqual(o: V2i | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)); }
  allGreaterOrEqual(o: V2i | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)); }
  anyGreaterOrEqual(o: V2i | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)); }
  allEqual(o: V2i | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)); }
  anyEqual(o: V2i | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)); }
  allDifferent(o: V2i | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)); }
  anyDifferent(o: V2i | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)); }
  lexicalCompare(o: V2i): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : 0; }
  anyTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon; }
  allTiny(epsilon: number): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon; }
  static { const p = V2i.prototype as any;
    p.clamp = function (this: V2i, a: unknown, b: unknown) { return new V2i((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y)); };
    p.min = function (this: V2i, ...a: unknown[]) { const all = a.flat(); return new V2i(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1)))); };
    p.max = function (this: V2i, ...a: unknown[]) { const all = a.flat(); return new V2i(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1)))); };
    { const own = p.equals; p.equals = function (this: V2i, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o : own.call(this, o); }; }
    { const own = p.distance; p.distance = function (this: V2i, o: V2i, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power), 1 / power); }; }
  }
  static "+"(a: V2i, b: V2i): V2i;
  static "+"(a: V2i, b: number): V2i;
  static "+"(a: number, b: V2i): V2i;
  static "+"(a: any, b?: any): V2i {
    if (typeof a === "number") return new V2i(a + b.x, a + b.y);
    if (typeof b === "number") return new V2i(a.x + b, a.y + b);
    return a.add(b);
  }
  static "-"(a: V2i, b: V2i): V2i;
  static "-"(a: V2i, b: number): V2i;
  static "-"(a: number, b: V2i): V2i;
  static "-"(a: V2i): V2i;
  static "-"(a: any, b?: any): V2i {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V2i(a - b.x, a - b.y);
    if (typeof b === "number") return new V2i(a.x - b, a.y - b);
    return a.sub(b);
  }
  static "*"(a: V2i, b: V2i): V2i;
  static "*"(a: V2i, b: number): V2i;
  static "*"(a: number, b: V2i): V2i;
  static "*"(a: any, b?: any): V2i {
    if (typeof a === "number") return new V2i(a * b.x, a * b.y);
    return a.mul(b);
  }
  static "/"(a: V2i, b: V2i): V2i;
  static "/"(a: V2i, b: number): V2i;
  static "/"(a: number, b: V2i): V2i;
  static "/"(a: any, b?: any): V2i {
    if (typeof a === "number") return new V2i(Math.trunc(a / b.x), Math.trunc(a / b.y));
    return a.div(b);
  }
  static "%"(a: V2i, b: V2i): V2i;
  static "%"(a: V2i, b: number): V2i;
  static "%"(a: number, b: V2i): V2i;
  static "%"(a: any, b?: any): V2i {
    if (typeof a === "number") return new V2i(a % b.x, a % b.y);
    return a.mod(b);
  }
  static "&"(a: V2i, b: V2i): V2i;
  static "&"(a: V2i, b: number): V2i;
  static "&"(a: number, b: V2i): V2i;
  static "&"(a: any, b: any): V2i { return typeof a === "number" ? b.bitAnd(a) : a.bitAnd(b); }
  static "|"(a: V2i, b: V2i): V2i;
  static "|"(a: V2i, b: number): V2i;
  static "|"(a: number, b: V2i): V2i;
  static "|"(a: any, b: any): V2i { return typeof a === "number" ? b.bitOr(a) : a.bitOr(b); }
  static "^"(a: V2i, b: V2i): V2i;
  static "^"(a: V2i, b: number): V2i;
  static "^"(a: number, b: V2i): V2i;
  static "^"(a: any, b: any): V2i { return typeof a === "number" ? b.bitXor(a) : a.bitXor(b); }
  static "<<"(a: V2i, b: number): V2i { return a.shiftLeft(b); }
  static ">>"(a: V2i, b: number): V2i { return a.shiftRight(b); }
  static "~"(a: V2i): V2i { return a.bitNot(); }
  // </generated>
}
