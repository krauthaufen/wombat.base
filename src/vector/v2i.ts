// V2i — 2-component int32 vector.
//
// Backed by an `Int32Array` of length 2. Components are truncated
// toward zero on assignment (TypedArray semantics).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2b } from "./v2b.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V3i } from "./v3i.js";
import { V4i } from "./v4i.js";
import { V2f } from "./v2f.js";
import { V2d } from "./v2d.js";
import { V3f } from "./v3f.js";
import { V3d } from "./v3d.js";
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
  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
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
  static get pn(): V2i { return new V2i(1, -1); }
  static get np(): V2i { return new V2i(-1, 1); }
  get pnx(): V3i { return new V3i(1, -1, this.x); }
  get pny(): V3i { return new V3i(1, -1, this.y); }
  get pxn(): V3i { return new V3i(1, this.x, -1); }
  get pyn(): V3i { return new V3i(1, this.y, -1); }
  get npx(): V3i { return new V3i(-1, 1, this.x); }
  get npy(): V3i { return new V3i(-1, 1, this.y); }
  get nxp(): V3i { return new V3i(-1, this.x, 1); }
  get nyp(): V3i { return new V3i(-1, this.y, 1); }
  get xpn(): V3i { return new V3i(this.x, 1, -1); }
  get xnp(): V3i { return new V3i(this.x, -1, 1); }
  get ypn(): V3i { return new V3i(this.y, 1, -1); }
  get ynp(): V3i { return new V3i(this.y, -1, 1); }
  get opnx(): V4i { return new V4i(0, 1, -1, this.x); }
  get opny(): V4i { return new V4i(0, 1, -1, this.y); }
  get opxn(): V4i { return new V4i(0, 1, this.x, -1); }
  get opyn(): V4i { return new V4i(0, 1, this.y, -1); }
  get onpx(): V4i { return new V4i(0, -1, 1, this.x); }
  get onpy(): V4i { return new V4i(0, -1, 1, this.y); }
  get onxp(): V4i { return new V4i(0, -1, this.x, 1); }
  get onyp(): V4i { return new V4i(0, -1, this.y, 1); }
  get oxpn(): V4i { return new V4i(0, this.x, 1, -1); }
  get oxnp(): V4i { return new V4i(0, this.x, -1, 1); }
  get oypn(): V4i { return new V4i(0, this.y, 1, -1); }
  get oynp(): V4i { return new V4i(0, this.y, -1, 1); }
  get ponx(): V4i { return new V4i(1, 0, -1, this.x); }
  get pony(): V4i { return new V4i(1, 0, -1, this.y); }
  get poxn(): V4i { return new V4i(1, 0, this.x, -1); }
  get poyn(): V4i { return new V4i(1, 0, this.y, -1); }
  get ppnx(): V4i { return new V4i(1, 1, -1, this.x); }
  get ppny(): V4i { return new V4i(1, 1, -1, this.y); }
  get ppxn(): V4i { return new V4i(1, 1, this.x, -1); }
  get ppyn(): V4i { return new V4i(1, 1, this.y, -1); }
  get pnox(): V4i { return new V4i(1, -1, 0, this.x); }
  get pnoy(): V4i { return new V4i(1, -1, 0, this.y); }
  get pnpx(): V4i { return new V4i(1, -1, 1, this.x); }
  get pnpy(): V4i { return new V4i(1, -1, 1, this.y); }
  get pnnx(): V4i { return new V4i(1, -1, -1, this.x); }
  get pnny(): V4i { return new V4i(1, -1, -1, this.y); }
  get pnxo(): V4i { return new V4i(1, -1, this.x, 0); }
  get pnxp(): V4i { return new V4i(1, -1, this.x, 1); }
  get pnxn(): V4i { return new V4i(1, -1, this.x, -1); }
  get pnxx(): V4i { return new V4i(1, -1, this.x, this.x); }
  get pnxy(): V4i { return new V4i(1, -1, this.x, this.y); }
  get pnyo(): V4i { return new V4i(1, -1, this.y, 0); }
  get pnyp(): V4i { return new V4i(1, -1, this.y, 1); }
  get pnyn(): V4i { return new V4i(1, -1, this.y, -1); }
  get pnyx(): V4i { return new V4i(1, -1, this.y, this.x); }
  get pnyy(): V4i { return new V4i(1, -1, this.y, this.y); }
  get pxon(): V4i { return new V4i(1, this.x, 0, -1); }
  get pxpn(): V4i { return new V4i(1, this.x, 1, -1); }
  get pxno(): V4i { return new V4i(1, this.x, -1, 0); }
  get pxnp(): V4i { return new V4i(1, this.x, -1, 1); }
  get pxnn(): V4i { return new V4i(1, this.x, -1, -1); }
  get pxnx(): V4i { return new V4i(1, this.x, -1, this.x); }
  get pxny(): V4i { return new V4i(1, this.x, -1, this.y); }
  get pxxn(): V4i { return new V4i(1, this.x, this.x, -1); }
  get pxyn(): V4i { return new V4i(1, this.x, this.y, -1); }
  get pyon(): V4i { return new V4i(1, this.y, 0, -1); }
  get pypn(): V4i { return new V4i(1, this.y, 1, -1); }
  get pyno(): V4i { return new V4i(1, this.y, -1, 0); }
  get pynp(): V4i { return new V4i(1, this.y, -1, 1); }
  get pynn(): V4i { return new V4i(1, this.y, -1, -1); }
  get pynx(): V4i { return new V4i(1, this.y, -1, this.x); }
  get pyny(): V4i { return new V4i(1, this.y, -1, this.y); }
  get pyxn(): V4i { return new V4i(1, this.y, this.x, -1); }
  get pyyn(): V4i { return new V4i(1, this.y, this.y, -1); }
  get nopx(): V4i { return new V4i(-1, 0, 1, this.x); }
  get nopy(): V4i { return new V4i(-1, 0, 1, this.y); }
  get noxp(): V4i { return new V4i(-1, 0, this.x, 1); }
  get noyp(): V4i { return new V4i(-1, 0, this.y, 1); }
  get npox(): V4i { return new V4i(-1, 1, 0, this.x); }
  get npoy(): V4i { return new V4i(-1, 1, 0, this.y); }
  get nppx(): V4i { return new V4i(-1, 1, 1, this.x); }
  get nppy(): V4i { return new V4i(-1, 1, 1, this.y); }
  get npnx(): V4i { return new V4i(-1, 1, -1, this.x); }
  get npny(): V4i { return new V4i(-1, 1, -1, this.y); }
  get npxo(): V4i { return new V4i(-1, 1, this.x, 0); }
  get npxp(): V4i { return new V4i(-1, 1, this.x, 1); }
  get npxn(): V4i { return new V4i(-1, 1, this.x, -1); }
  get npxx(): V4i { return new V4i(-1, 1, this.x, this.x); }
  get npxy(): V4i { return new V4i(-1, 1, this.x, this.y); }
  get npyo(): V4i { return new V4i(-1, 1, this.y, 0); }
  get npyp(): V4i { return new V4i(-1, 1, this.y, 1); }
  get npyn(): V4i { return new V4i(-1, 1, this.y, -1); }
  get npyx(): V4i { return new V4i(-1, 1, this.y, this.x); }
  get npyy(): V4i { return new V4i(-1, 1, this.y, this.y); }
  get nnpx(): V4i { return new V4i(-1, -1, 1, this.x); }
  get nnpy(): V4i { return new V4i(-1, -1, 1, this.y); }
  get nnxp(): V4i { return new V4i(-1, -1, this.x, 1); }
  get nnyp(): V4i { return new V4i(-1, -1, this.y, 1); }
  get nxop(): V4i { return new V4i(-1, this.x, 0, 1); }
  get nxpo(): V4i { return new V4i(-1, this.x, 1, 0); }
  get nxpp(): V4i { return new V4i(-1, this.x, 1, 1); }
  get nxpn(): V4i { return new V4i(-1, this.x, 1, -1); }
  get nxpx(): V4i { return new V4i(-1, this.x, 1, this.x); }
  get nxpy(): V4i { return new V4i(-1, this.x, 1, this.y); }
  get nxnp(): V4i { return new V4i(-1, this.x, -1, 1); }
  get nxxp(): V4i { return new V4i(-1, this.x, this.x, 1); }
  get nxyp(): V4i { return new V4i(-1, this.x, this.y, 1); }
  get nyop(): V4i { return new V4i(-1, this.y, 0, 1); }
  get nypo(): V4i { return new V4i(-1, this.y, 1, 0); }
  get nypp(): V4i { return new V4i(-1, this.y, 1, 1); }
  get nypn(): V4i { return new V4i(-1, this.y, 1, -1); }
  get nypx(): V4i { return new V4i(-1, this.y, 1, this.x); }
  get nypy(): V4i { return new V4i(-1, this.y, 1, this.y); }
  get nynp(): V4i { return new V4i(-1, this.y, -1, 1); }
  get nyxp(): V4i { return new V4i(-1, this.y, this.x, 1); }
  get nyyp(): V4i { return new V4i(-1, this.y, this.y, 1); }
  get xopn(): V4i { return new V4i(this.x, 0, 1, -1); }
  get xonp(): V4i { return new V4i(this.x, 0, -1, 1); }
  get xpon(): V4i { return new V4i(this.x, 1, 0, -1); }
  get xppn(): V4i { return new V4i(this.x, 1, 1, -1); }
  get xpno(): V4i { return new V4i(this.x, 1, -1, 0); }
  get xpnp(): V4i { return new V4i(this.x, 1, -1, 1); }
  get xpnn(): V4i { return new V4i(this.x, 1, -1, -1); }
  get xpnx(): V4i { return new V4i(this.x, 1, -1, this.x); }
  get xpny(): V4i { return new V4i(this.x, 1, -1, this.y); }
  get xpxn(): V4i { return new V4i(this.x, 1, this.x, -1); }
  get xpyn(): V4i { return new V4i(this.x, 1, this.y, -1); }
  get xnop(): V4i { return new V4i(this.x, -1, 0, 1); }
  get xnpo(): V4i { return new V4i(this.x, -1, 1, 0); }
  get xnpp(): V4i { return new V4i(this.x, -1, 1, 1); }
  get xnpn(): V4i { return new V4i(this.x, -1, 1, -1); }
  get xnpx(): V4i { return new V4i(this.x, -1, 1, this.x); }
  get xnpy(): V4i { return new V4i(this.x, -1, 1, this.y); }
  get xnnp(): V4i { return new V4i(this.x, -1, -1, 1); }
  get xnxp(): V4i { return new V4i(this.x, -1, this.x, 1); }
  get xnyp(): V4i { return new V4i(this.x, -1, this.y, 1); }
  get xxpn(): V4i { return new V4i(this.x, this.x, 1, -1); }
  get xxnp(): V4i { return new V4i(this.x, this.x, -1, 1); }
  get xypn(): V4i { return new V4i(this.x, this.y, 1, -1); }
  get xynp(): V4i { return new V4i(this.x, this.y, -1, 1); }
  get yopn(): V4i { return new V4i(this.y, 0, 1, -1); }
  get yonp(): V4i { return new V4i(this.y, 0, -1, 1); }
  get ypon(): V4i { return new V4i(this.y, 1, 0, -1); }
  get yppn(): V4i { return new V4i(this.y, 1, 1, -1); }
  get ypno(): V4i { return new V4i(this.y, 1, -1, 0); }
  get ypnp(): V4i { return new V4i(this.y, 1, -1, 1); }
  get ypnn(): V4i { return new V4i(this.y, 1, -1, -1); }
  get ypnx(): V4i { return new V4i(this.y, 1, -1, this.x); }
  get ypny(): V4i { return new V4i(this.y, 1, -1, this.y); }
  get ypxn(): V4i { return new V4i(this.y, 1, this.x, -1); }
  get ypyn(): V4i { return new V4i(this.y, 1, this.y, -1); }
  get ynop(): V4i { return new V4i(this.y, -1, 0, 1); }
  get ynpo(): V4i { return new V4i(this.y, -1, 1, 0); }
  get ynpp(): V4i { return new V4i(this.y, -1, 1, 1); }
  get ynpn(): V4i { return new V4i(this.y, -1, 1, -1); }
  get ynpx(): V4i { return new V4i(this.y, -1, 1, this.x); }
  get ynpy(): V4i { return new V4i(this.y, -1, 1, this.y); }
  get ynnp(): V4i { return new V4i(this.y, -1, -1, 1); }
  get ynxp(): V4i { return new V4i(this.y, -1, this.x, 1); }
  get ynyp(): V4i { return new V4i(this.y, -1, this.y, 1); }
  get yxpn(): V4i { return new V4i(this.y, this.x, 1, -1); }
  get yxnp(): V4i { return new V4i(this.y, this.x, -1, 1); }
  get yypn(): V4i { return new V4i(this.y, this.y, 1, -1); }
  get yynp(): V4i { return new V4i(this.y, this.y, -1, 1); }
  get size2i(): V2i { return this; }
  get dim(): number { return 2; }
  static get dimension(): number { return 2; }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(this.x, this.y, 0); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 0); }
  toV3d(): V3d { return new V3d(this.x, this.y, 0); }
  toV4i(): V4i { return new V4i(this.x, this.y, 0, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), 0, 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, 0, 0); }
  static fromV2ui(v: V2ui): V2i { return new V2i(v); }
  static fromV2f(v: V2f): V2i { return new V2i(v); }
  static fromV2d(v: V2d): V2i { return new V2i(v); }
  static abs(v: V2i): V2i { return new V2i(Math.abs(v.x), Math.abs(v.y)); }
  static linearInterp(...a: unknown[]): V2i { return new V2i((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static min(...a: unknown[]): V2i { return new V2i((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static max(...a: unknown[]): V2i { return new V2i((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static saturate(v: V2i): V2i { return new V2i(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y))); }
  static divideByInt(...a: unknown[]): V2i { return new V2i((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  set(x: number, y: number): void { return (this.x = x, this.y = y, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  clampWrap(...a: unknown[]): V2i { return new V2i((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  saturate(): V2i { return new V2i(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y))); }
  signumi(...a: unknown[]): V2i { return new V2i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  signum(): V2i { return new V2i(Math.sign(this.x), Math.sign(this.y)); }
  square(): V2i { return new V2i((this.x * this.x), (this.y * this.y)); }
  pown(...a: unknown[]): V2i { return new V2i((F.pown as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pown as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  log2Int(...a: unknown[]): V2i { return new V2i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  modP(...a: unknown[]): V2i { return new V2i((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  step(...a: unknown[]): V2i { return new V2i((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))); }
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
  static { const p = V2i.prototype as any;
    p.clamp = function (this: V2i, a: unknown, b: unknown) { return new V2i((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y)); };
    p.min = function (this: V2i, ...a: unknown[]) { const all = a.flat(); return new V2i(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1)))); };
    p.max = function (this: V2i, ...a: unknown[]) { const all = a.flat(); return new V2i(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1)))); };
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
  // </generated>
}
