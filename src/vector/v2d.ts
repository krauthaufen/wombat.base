// V2d — 2-component float64 vector.
//
// Backed by a `Float64Array` of length 2. Same conventions as V3f
// (see v3f.ts for the long-form rationale).

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2b } from "./v2b.js";
import type { M22d } from "../matrix/m22d.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V3d } from "./v3d.js";
import { V4d } from "./v4d.js";
import { V2i } from "./v2i.js";
import { V2f } from "./v2f.js";
import { V3i } from "./v3i.js";
import { V3f } from "./v3f.js";
import { V4i } from "./v4i.js";
import { V4f } from "./v4f.js";
import { V2ui } from "./v2ui.js";
import { M22d as GenM22d } from "../matrix/m22d.js";
// </generated imports>

const F64_BYTES = 8;
const COMPONENT_COUNT = 2;
const BYTES = COMPONENT_COUNT * F64_BYTES;

export class V2d {
  /** Brand: marks this class as an aardvark math type for the operator plugin. */
  static readonly __aardworxMathBrand: "V2d" = "V2d";

  /** @internal */
  readonly _data: number[];

  constructor(x?: number, y?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || arguments.length === 1) [x, y] = vectorArgs(2, arguments, false) as [number, number];
    this._data = [x, y] as number[];
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V2d {
    const v = Object.create(V2d.prototype) as { _data: number[] };
    v._data = Array.from(new Float64Array(buffer, byteOffset, COMPONENT_COUNT));
    return v as V2d;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly zero: V2d = new V2d(0, 0);
  static readonly one: V2d = new V2d(1, 1);
  static readonly unitX: V2d = new V2d(1, 0);
  static readonly unitY: V2d = new V2d(0, 1);

  static splat(s: number): V2d { return new V2d(s, s); }

  static copy(other: V2d): V2d {
    return new V2d(other._data[0]!, other._data[1]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V2d {
    return new V2d(arr[offset]!, arr[offset + 1]!);
  }

  // ---------- component access ----------

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }

  // ---------- additive group ----------

  add(other: V2d): V2d {
    return new V2d(this._data[0]! + other._data[0]!, this._data[1]! + other._data[1]!);
  }

  sub(other: V2d): V2d {
    return new V2d(this._data[0]! - other._data[0]!, this._data[1]! - other._data[1]!);
  }

  neg(): V2d {
    return new V2d(-this._data[0]!, -this._data[1]!);
  }

  // ---------- vector space ----------

  mul(other: V2d | number): V2d;
  mul(m: M22d): V2d;
  mul(other: V2d | number | M22d): V2d {
    if (typeof other === "number") {
      return new V2d(this._data[0]! * other, this._data[1]! * other);
    }
    if (other._data.length === 4) {
      const m = other._data;
      const v0 = this._data[0]!, v1 = this._data[1]!;
      return new V2d(v0 * m[0]! + v1 * m[2]!, v0 * m[1]! + v1 * m[3]!);
    }
    return new V2d(this._data[0]! * other._data[0]!, this._data[1]! * other._data[1]!);
  }

  div(other: V2d | number): V2d {
    if (typeof other === "number") {
      const inv = 1 / other;
      return new V2d(this._data[0]! * inv, this._data[1]! * inv);
    }
    return new V2d(this._data[0]! / other._data[0]!, this._data[1]! / other._data[1]!);
  }

  mod(other: V2d | number): V2d {
    if (typeof other === "number") {
      return new V2d(this._data[0]! % other, this._data[1]! % other);
    }
    return new V2d(this._data[0]! % other._data[0]!, this._data[1]! % other._data[1]!);
  }

  // ---------- vector geometry ----------

  dot(other: V2d): number {
    return this._data[0]! * other._data[0]! + this._data[1]! * other._data[1]!;
  }

  /** Scalar perp-dot (z-component of the 3D cross). */
  crossZ(other: V2d): number {
    return this._data[0]! * other._data[1]! - this._data[1]! * other._data[0]!;
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!;
    return x * x + y * y;
  }

  length(): number {
    return Math.sqrt(this.lengthSquared());
  }

  distanceSquared(other: V2d): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    return dx * dx + dy * dy;
  }

  distance(other: V2d): number {
    return Math.sqrt(this.distanceSquared(other));
  }

  normalize(): V2d { return this.div(this.length()); }

  normalizeSafe(fallback: V2d = V2d.zero): V2d {
    const len = this.length();
    return len > 0 ? this.div(len) : fallback;
  }

  lerp(other: V2d, t: number): V2d {
    return new V2d(
      this._data[0]! + (other._data[0]! - this._data[0]!) * t,
      this._data[1]! + (other._data[1]! - this._data[1]!) * t,
    );
  }

  // ---------- component-wise math ----------

  abs(): V2d { return new V2d(Math.abs(this._data[0]!), Math.abs(this._data[1]!)); }
  floor(): V2d { return new V2d(Math.floor(this._data[0]!), Math.floor(this._data[1]!)); }
  ceil(): V2d { return new V2d(Math.ceil(this._data[0]!), Math.ceil(this._data[1]!)); }
  round(): V2d { return new V2d(Math.round(this._data[0]!), Math.round(this._data[1]!)); }
  fract(): V2d {
    return new V2d(
      this._data[0]! - Math.floor(this._data[0]!),
      this._data[1]! - Math.floor(this._data[1]!),
    );
  }
  sign(): V2d { return new V2d(Math.sign(this._data[0]!), Math.sign(this._data[1]!)); }

  min(other: V2d): V2d {
    return new V2d(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
    );
  }

  max(other: V2d): V2d {
    return new V2d(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
    );
  }

  clamp(lo: V2d, hi: V2d): V2d {
    return new V2d(
      Math.min(Math.max(this._data[0]!, lo._data[0]!), hi._data[0]!),
      Math.min(Math.max(this._data[1]!, lo._data[1]!), hi._data[1]!),
    );
  }

  // ---------- reductions ----------

  minComp(): number { return Math.min(this._data[0]!, this._data[1]!); }
  maxComp(): number { return Math.max(this._data[0]!, this._data[1]!); }
  sumComp(): number { return this._data[0]! + this._data[1]!; }

  // ---------- component-wise comparison ----------

  lt(other: V2d): V2b { return new V2b(this._data[0]! < other._data[0]!, this._data[1]! < other._data[1]!); }
  le(other: V2d): V2b { return new V2b(this._data[0]! <= other._data[0]!, this._data[1]! <= other._data[1]!); }
  gt(other: V2d): V2b { return new V2b(this._data[0]! > other._data[0]!, this._data[1]! > other._data[1]!); }
  ge(other: V2d): V2b { return new V2b(this._data[0]! >= other._data[0]!, this._data[1]! >= other._data[1]!); }
  eq(other: V2d): V2b { return new V2b(this._data[0]! === other._data[0]!, this._data[1]! === other._data[1]!); }
  neq(other: V2d): V2b { return new V2b(this._data[0]! !== other._data[0]!, this._data[1]! !== other._data[1]!); }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V2d)) return false;
    return this._data[0] === other._data[0] && this._data[1] === other._data[1];
  }

  approxEqual(other: V2d, eps: number): boolean {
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

  toString(): string {
    return `V2d(${this._data[0]}, ${this._data[1]})`;
  }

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


  // ---------- in-place / static-target variants (alloc-free) ----------

  static addInto(a: V2d, b: V2d, target: V2d): V2d {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    return target;
  }

  static subInto(a: V2d, b: V2d, target: V2d): V2d {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    return target;
  }

  static mulInto(a: V2d, b: V2d | number, target: V2d): V2d {
    if (typeof b === "number") {
      target._data[0] = a._data[0]! * b;
      target._data[1] = a._data[1]! * b;
    } else {
      target._data[0] = a._data[0]! * b._data[0]!;
      target._data[1] = a._data[1]! * b._data[1]!;
    }
    return target;
  }

  static copyInto(from: V2d, target: V2d): V2d {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V2d): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
  }
  "-="(o: V2d): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
  }
  "*="(o: V2d): void;
  "*="(o: number): void;
  "*="(o: V2d | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
  }
  }
  "/="(o: V2d): void;
  "/="(o: number): void;
  "/="(o: V2d | number): void {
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
  get anyFinite(): boolean { return Number.isFinite(this.x) || Number.isFinite(this.y); }
  get allFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y); }
  get anyNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y); }
  get allNaN(): boolean { return Number.isNaN(this.x) && Number.isNaN(this.y); }
  get anyInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity); }
  get allInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) && (this.y === Infinity || this.y === -Infinity); }
  get anyPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity); }
  get allPositiveInfinity(): boolean { return (this.x === Infinity) && (this.y === Infinity); }
  get anyNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity); }
  get allNegativeInfinity(): boolean { return (this.x === -Infinity) && (this.y === -Infinity); }
  anyTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon; }
  allTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon; }
  isTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon; }
  get isNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y); }
  get isInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity); }
  get isPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity); }
  get isNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity); }
  get isFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y); }
  static get half(): V2d { return new V2d(0.5, 0.5); }
  static get maxValue(): V2d { return new V2d(1.79769312587385e+308, 1.79769312587385e+308); }
  static get minValue(): V2d { return new V2d(-1.79769312587385e+308, -1.79769312587385e+308); }
  static get negativeInfinity(): V2d { return new V2d(-Infinity, -Infinity); }
  static get positiveInfinity(): V2d { return new V2d(Infinity, Infinity); }
  static get naN(): V2d { return new V2d(NaN, NaN); }
  static get xAxis(): V2d { return new V2d(1, 0); }
  static get yAxis(): V2d { return new V2d(0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y)); }
  get normalized(): V2d { return ((l) => new V2d(this.x / l, this.y / l))(Math.sqrt(this.x * this.x + this.y * this.y)); }
  reciprocal(): V2d { return new V2d((1 / this.x), (1 / this.y)); }
  static get pn(): V2d { return new V2d(1, -1); }
  static get np(): V2d { return new V2d(-1, 1); }
  get pnx(): V3d { return new V3d(1, -1, this.x); }
  get pny(): V3d { return new V3d(1, -1, this.y); }
  get pxn(): V3d { return new V3d(1, this.x, -1); }
  get pyn(): V3d { return new V3d(1, this.y, -1); }
  get npx(): V3d { return new V3d(-1, 1, this.x); }
  get npy(): V3d { return new V3d(-1, 1, this.y); }
  get nxp(): V3d { return new V3d(-1, this.x, 1); }
  get nyp(): V3d { return new V3d(-1, this.y, 1); }
  get xpn(): V3d { return new V3d(this.x, 1, -1); }
  get xnp(): V3d { return new V3d(this.x, -1, 1); }
  get ypn(): V3d { return new V3d(this.y, 1, -1); }
  get ynp(): V3d { return new V3d(this.y, -1, 1); }
  get opnx(): V4d { return new V4d(0, 1, -1, this.x); }
  get opny(): V4d { return new V4d(0, 1, -1, this.y); }
  get opxn(): V4d { return new V4d(0, 1, this.x, -1); }
  get opyn(): V4d { return new V4d(0, 1, this.y, -1); }
  get onpx(): V4d { return new V4d(0, -1, 1, this.x); }
  get onpy(): V4d { return new V4d(0, -1, 1, this.y); }
  get onxp(): V4d { return new V4d(0, -1, this.x, 1); }
  get onyp(): V4d { return new V4d(0, -1, this.y, 1); }
  get oxpn(): V4d { return new V4d(0, this.x, 1, -1); }
  get oxnp(): V4d { return new V4d(0, this.x, -1, 1); }
  get oypn(): V4d { return new V4d(0, this.y, 1, -1); }
  get oynp(): V4d { return new V4d(0, this.y, -1, 1); }
  get ponx(): V4d { return new V4d(1, 0, -1, this.x); }
  get pony(): V4d { return new V4d(1, 0, -1, this.y); }
  get poxn(): V4d { return new V4d(1, 0, this.x, -1); }
  get poyn(): V4d { return new V4d(1, 0, this.y, -1); }
  get ppnx(): V4d { return new V4d(1, 1, -1, this.x); }
  get ppny(): V4d { return new V4d(1, 1, -1, this.y); }
  get ppxn(): V4d { return new V4d(1, 1, this.x, -1); }
  get ppyn(): V4d { return new V4d(1, 1, this.y, -1); }
  get pnox(): V4d { return new V4d(1, -1, 0, this.x); }
  get pnoy(): V4d { return new V4d(1, -1, 0, this.y); }
  get pnpx(): V4d { return new V4d(1, -1, 1, this.x); }
  get pnpy(): V4d { return new V4d(1, -1, 1, this.y); }
  get pnnx(): V4d { return new V4d(1, -1, -1, this.x); }
  get pnny(): V4d { return new V4d(1, -1, -1, this.y); }
  get pnxo(): V4d { return new V4d(1, -1, this.x, 0); }
  get pnxp(): V4d { return new V4d(1, -1, this.x, 1); }
  get pnxn(): V4d { return new V4d(1, -1, this.x, -1); }
  get pnxx(): V4d { return new V4d(1, -1, this.x, this.x); }
  get pnxy(): V4d { return new V4d(1, -1, this.x, this.y); }
  get pnyo(): V4d { return new V4d(1, -1, this.y, 0); }
  get pnyp(): V4d { return new V4d(1, -1, this.y, 1); }
  get pnyn(): V4d { return new V4d(1, -1, this.y, -1); }
  get pnyx(): V4d { return new V4d(1, -1, this.y, this.x); }
  get pnyy(): V4d { return new V4d(1, -1, this.y, this.y); }
  get pxon(): V4d { return new V4d(1, this.x, 0, -1); }
  get pxpn(): V4d { return new V4d(1, this.x, 1, -1); }
  get pxno(): V4d { return new V4d(1, this.x, -1, 0); }
  get pxnp(): V4d { return new V4d(1, this.x, -1, 1); }
  get pxnn(): V4d { return new V4d(1, this.x, -1, -1); }
  get pxnx(): V4d { return new V4d(1, this.x, -1, this.x); }
  get pxny(): V4d { return new V4d(1, this.x, -1, this.y); }
  get pxxn(): V4d { return new V4d(1, this.x, this.x, -1); }
  get pxyn(): V4d { return new V4d(1, this.x, this.y, -1); }
  get pyon(): V4d { return new V4d(1, this.y, 0, -1); }
  get pypn(): V4d { return new V4d(1, this.y, 1, -1); }
  get pyno(): V4d { return new V4d(1, this.y, -1, 0); }
  get pynp(): V4d { return new V4d(1, this.y, -1, 1); }
  get pynn(): V4d { return new V4d(1, this.y, -1, -1); }
  get pynx(): V4d { return new V4d(1, this.y, -1, this.x); }
  get pyny(): V4d { return new V4d(1, this.y, -1, this.y); }
  get pyxn(): V4d { return new V4d(1, this.y, this.x, -1); }
  get pyyn(): V4d { return new V4d(1, this.y, this.y, -1); }
  get nopx(): V4d { return new V4d(-1, 0, 1, this.x); }
  get nopy(): V4d { return new V4d(-1, 0, 1, this.y); }
  get noxp(): V4d { return new V4d(-1, 0, this.x, 1); }
  get noyp(): V4d { return new V4d(-1, 0, this.y, 1); }
  get npox(): V4d { return new V4d(-1, 1, 0, this.x); }
  get npoy(): V4d { return new V4d(-1, 1, 0, this.y); }
  get nppx(): V4d { return new V4d(-1, 1, 1, this.x); }
  get nppy(): V4d { return new V4d(-1, 1, 1, this.y); }
  get npnx(): V4d { return new V4d(-1, 1, -1, this.x); }
  get npny(): V4d { return new V4d(-1, 1, -1, this.y); }
  get npxo(): V4d { return new V4d(-1, 1, this.x, 0); }
  get npxp(): V4d { return new V4d(-1, 1, this.x, 1); }
  get npxn(): V4d { return new V4d(-1, 1, this.x, -1); }
  get npxx(): V4d { return new V4d(-1, 1, this.x, this.x); }
  get npxy(): V4d { return new V4d(-1, 1, this.x, this.y); }
  get npyo(): V4d { return new V4d(-1, 1, this.y, 0); }
  get npyp(): V4d { return new V4d(-1, 1, this.y, 1); }
  get npyn(): V4d { return new V4d(-1, 1, this.y, -1); }
  get npyx(): V4d { return new V4d(-1, 1, this.y, this.x); }
  get npyy(): V4d { return new V4d(-1, 1, this.y, this.y); }
  get nnpx(): V4d { return new V4d(-1, -1, 1, this.x); }
  get nnpy(): V4d { return new V4d(-1, -1, 1, this.y); }
  get nnxp(): V4d { return new V4d(-1, -1, this.x, 1); }
  get nnyp(): V4d { return new V4d(-1, -1, this.y, 1); }
  get nxop(): V4d { return new V4d(-1, this.x, 0, 1); }
  get nxpo(): V4d { return new V4d(-1, this.x, 1, 0); }
  get nxpp(): V4d { return new V4d(-1, this.x, 1, 1); }
  get nxpn(): V4d { return new V4d(-1, this.x, 1, -1); }
  get nxpx(): V4d { return new V4d(-1, this.x, 1, this.x); }
  get nxpy(): V4d { return new V4d(-1, this.x, 1, this.y); }
  get nxnp(): V4d { return new V4d(-1, this.x, -1, 1); }
  get nxxp(): V4d { return new V4d(-1, this.x, this.x, 1); }
  get nxyp(): V4d { return new V4d(-1, this.x, this.y, 1); }
  get nyop(): V4d { return new V4d(-1, this.y, 0, 1); }
  get nypo(): V4d { return new V4d(-1, this.y, 1, 0); }
  get nypp(): V4d { return new V4d(-1, this.y, 1, 1); }
  get nypn(): V4d { return new V4d(-1, this.y, 1, -1); }
  get nypx(): V4d { return new V4d(-1, this.y, 1, this.x); }
  get nypy(): V4d { return new V4d(-1, this.y, 1, this.y); }
  get nynp(): V4d { return new V4d(-1, this.y, -1, 1); }
  get nyxp(): V4d { return new V4d(-1, this.y, this.x, 1); }
  get nyyp(): V4d { return new V4d(-1, this.y, this.y, 1); }
  get xopn(): V4d { return new V4d(this.x, 0, 1, -1); }
  get xonp(): V4d { return new V4d(this.x, 0, -1, 1); }
  get xpon(): V4d { return new V4d(this.x, 1, 0, -1); }
  get xppn(): V4d { return new V4d(this.x, 1, 1, -1); }
  get xpno(): V4d { return new V4d(this.x, 1, -1, 0); }
  get xpnp(): V4d { return new V4d(this.x, 1, -1, 1); }
  get xpnn(): V4d { return new V4d(this.x, 1, -1, -1); }
  get xpnx(): V4d { return new V4d(this.x, 1, -1, this.x); }
  get xpny(): V4d { return new V4d(this.x, 1, -1, this.y); }
  get xpxn(): V4d { return new V4d(this.x, 1, this.x, -1); }
  get xpyn(): V4d { return new V4d(this.x, 1, this.y, -1); }
  get xnop(): V4d { return new V4d(this.x, -1, 0, 1); }
  get xnpo(): V4d { return new V4d(this.x, -1, 1, 0); }
  get xnpp(): V4d { return new V4d(this.x, -1, 1, 1); }
  get xnpn(): V4d { return new V4d(this.x, -1, 1, -1); }
  get xnpx(): V4d { return new V4d(this.x, -1, 1, this.x); }
  get xnpy(): V4d { return new V4d(this.x, -1, 1, this.y); }
  get xnnp(): V4d { return new V4d(this.x, -1, -1, 1); }
  get xnxp(): V4d { return new V4d(this.x, -1, this.x, 1); }
  get xnyp(): V4d { return new V4d(this.x, -1, this.y, 1); }
  get xxpn(): V4d { return new V4d(this.x, this.x, 1, -1); }
  get xxnp(): V4d { return new V4d(this.x, this.x, -1, 1); }
  get xypn(): V4d { return new V4d(this.x, this.y, 1, -1); }
  get xynp(): V4d { return new V4d(this.x, this.y, -1, 1); }
  get yopn(): V4d { return new V4d(this.y, 0, 1, -1); }
  get yonp(): V4d { return new V4d(this.y, 0, -1, 1); }
  get ypon(): V4d { return new V4d(this.y, 1, 0, -1); }
  get yppn(): V4d { return new V4d(this.y, 1, 1, -1); }
  get ypno(): V4d { return new V4d(this.y, 1, -1, 0); }
  get ypnp(): V4d { return new V4d(this.y, 1, -1, 1); }
  get ypnn(): V4d { return new V4d(this.y, 1, -1, -1); }
  get ypnx(): V4d { return new V4d(this.y, 1, -1, this.x); }
  get ypny(): V4d { return new V4d(this.y, 1, -1, this.y); }
  get ypxn(): V4d { return new V4d(this.y, 1, this.x, -1); }
  get ypyn(): V4d { return new V4d(this.y, 1, this.y, -1); }
  get ynop(): V4d { return new V4d(this.y, -1, 0, 1); }
  get ynpo(): V4d { return new V4d(this.y, -1, 1, 0); }
  get ynpp(): V4d { return new V4d(this.y, -1, 1, 1); }
  get ynpn(): V4d { return new V4d(this.y, -1, 1, -1); }
  get ynpx(): V4d { return new V4d(this.y, -1, 1, this.x); }
  get ynpy(): V4d { return new V4d(this.y, -1, 1, this.y); }
  get ynnp(): V4d { return new V4d(this.y, -1, -1, 1); }
  get ynxp(): V4d { return new V4d(this.y, -1, this.x, 1); }
  get ynyp(): V4d { return new V4d(this.y, -1, this.y, 1); }
  get yxpn(): V4d { return new V4d(this.y, this.x, 1, -1); }
  get yxnp(): V4d { return new V4d(this.y, this.x, -1, 1); }
  get yypn(): V4d { return new V4d(this.y, this.y, 1, -1); }
  get yynp(): V4d { return new V4d(this.y, this.y, -1, 1); }
  get size2d(): V2d { return this; }
  get dim(): number { return 2; }
  static get dimension(): number { return 2; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), 0); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 0); }
  toV3d(): V3d { return new V3d(this.x, this.y, 0); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), 0, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), 0, 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, 0, 0); }
  toV3iHomo(): V3i { return new V3i(this.x, this.y, 1); }
  toV3fHomo(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 1); }
  toV3dHomo(): V3d { return new V3d(this.x, this.y, 1); }
  static fromV2i(v: V2i): V2d { return new V2d(v); }
  static fromV2ui(v: V2ui): V2d { return new V2d(v); }
  static fromV2f(v: V2f): V2d { return new V2d(v); }
  static abs(v: V2d): V2d { return new V2d(Math.abs(v.x), Math.abs(v.y)); }
  static floor(v: V2d): V2d { return new V2d(Math.floor(v.x), Math.floor(v.y)); }
  static ceiling(v: V2d): V2d { return new V2d(Math.ceil(v.x), Math.ceil(v.y)); }
  static round(...a: unknown[]): V2d { return new V2d((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static truncate(v: V2d): V2d { return new V2d(Math.trunc(v.x), Math.trunc(v.y)); }
  static acos(v: V2d): V2d { return new V2d(Math.acos(v.x), Math.acos(v.y)); }
  static acoshb(...a: unknown[]): V2d { return new V2d((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static cos(v: V2d): V2d { return new V2d(Math.cos(v.x), Math.cos(v.y)); }
  static cosh(v: V2d): V2d { return new V2d(Math.cosh(v.x), Math.cosh(v.y)); }
  static asin(v: V2d): V2d { return new V2d(Math.asin(v.x), Math.asin(v.y)); }
  static asinhb(...a: unknown[]): V2d { return new V2d((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static sin(v: V2d): V2d { return new V2d(Math.sin(v.x), Math.sin(v.y)); }
  static sinh(v: V2d): V2d { return new V2d(Math.sinh(v.x), Math.sinh(v.y)); }
  static atan(v: V2d): V2d { return new V2d(Math.atan(v.x), Math.atan(v.y)); }
  static atanhb(...a: unknown[]): V2d { return new V2d((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static atan2(...a: unknown[]): V2d { return new V2d((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static tan(v: V2d): V2d { return new V2d(Math.tan(v.x), Math.tan(v.y)); }
  static tanh(v: V2d): V2d { return new V2d(Math.tanh(v.x), Math.tanh(v.y)); }
  static sqrt(v: V2d): V2d { return new V2d(Math.sqrt(v.x), Math.sqrt(v.y)); }
  static cubeRoot(...a: unknown[]): V2d { return new V2d((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static exp(v: V2d): V2d { return new V2d(Math.exp(v.x), Math.exp(v.y)); }
  static log(v: V2d): V2d { return new V2d(Math.log(v.x), Math.log(v.y)); }
  static logBinary(...a: unknown[]): V2d { return new V2d((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static log10(v: V2d): V2d { return new V2d(Math.log10(v.x), Math.log10(v.y)); }
  static copySgn(...a: unknown[]): V2d { return new V2d((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static linearInterp(...a: unknown[]): V2d { return new V2d((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static min(...a: unknown[]): V2d { return new V2d((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static max(...a: unknown[]): V2d { return new V2d((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  static saturate(v: V2d): V2d { return new V2d(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y))); }
  static divideByInt(...a: unknown[]): V2d { return new V2d((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))); }
  set(x: number, y: number): void { return (this.x = x, this.y = y, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  ceiling(): V2d { return new V2d(Math.ceil(this.x), Math.ceil(this.y)); }
  truncate(): V2d { return new V2d(Math.trunc(this.x), Math.trunc(this.y)); }
  frac(): V2d { return new V2d((this.x - Math.floor(this.x)), (this.y - Math.floor(this.y))); }
  clampWrap(...a: unknown[]): V2d { return new V2d((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  saturate(): V2d { return new V2d(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y))); }
  mapToUnitInterval(...a: unknown[]): V2d { return new V2d((F.mapToUnitInterval as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.mapToUnitInterval as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  signumi(...a: unknown[]): V2i { return new V2i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  signum(): V2d { return new V2d(Math.sign(this.x), Math.sign(this.y)); }
  sqrt(): V2d { return new V2d(Math.sqrt(this.x), Math.sqrt(this.y)); }
  cbrt(): V2d { return new V2d(Math.cbrt(this.x), Math.cbrt(this.y)); }
  square(): V2d { return new V2d((this.x * this.x), (this.y * this.y)); }
  pown(...a: unknown[]): V2d { return new V2d((F.pown as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pown as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  pow(...a: unknown[]): V2d { return new V2d((F.pow as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pow as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  power(...a: unknown[]): V2d { return new V2d((F.power as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.power as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  exp(): V2d { return new V2d(Math.exp(this.x), Math.exp(this.y)); }
  log(base?: number): V2d { return new V2d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base))); }
  log2(): V2d { return new V2d(Math.log2(this.x), Math.log2(this.y)); }
  log2Int(...a: unknown[]): V2i { return new V2i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  log10(): V2d { return new V2d(Math.log10(this.x), Math.log10(this.y)); }
  modP(...a: unknown[]): V2d { return new V2d((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  powerOfTwo(): V2d { return new V2d(Math.pow(2, this.x), Math.pow(2, this.y)); }
  sin(): V2d { return new V2d(Math.sin(this.x), Math.sin(this.y)); }
  cos(): V2d { return new V2d(Math.cos(this.x), Math.cos(this.y)); }
  tan(): V2d { return new V2d(Math.tan(this.x), Math.tan(this.y)); }
  asin(): V2d { return new V2d(Math.asin(this.x), Math.asin(this.y)); }
  asinClamped(): V2d { return new V2d(Math.asin(Math.min(1, Math.max(-1, this.x))), Math.asin(Math.min(1, Math.max(-1, this.y)))); }
  acos(): V2d { return new V2d(Math.acos(this.x), Math.acos(this.y)); }
  acosClamped(): V2d { return new V2d(Math.acos(Math.min(1, Math.max(-1, this.x))), Math.acos(Math.min(1, Math.max(-1, this.y)))); }
  atan(): V2d { return new V2d(Math.atan(this.x), Math.atan(this.y)); }
  sinh(): V2d { return new V2d(Math.sinh(this.x), Math.sinh(this.y)); }
  cosh(): V2d { return new V2d(Math.cosh(this.x), Math.cosh(this.y)); }
  tanh(): V2d { return new V2d(Math.tanh(this.x), Math.tanh(this.y)); }
  asinh(): V2d { return new V2d(Math.asinh(this.x), Math.asinh(this.y)); }
  acosh(): V2d { return new V2d(Math.acosh(this.x), Math.acosh(this.y)); }
  atanh(): V2d { return new V2d(Math.atanh(this.x), Math.atanh(this.y)); }
  step(...a: unknown[]): V2d { return new V2d((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  linearstep(...a: unknown[]): V2d { return new V2d((F.linearstep as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.linearstep as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  smoothstep(...a: unknown[]): V2d { return new V2d((F.smoothstepOf as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.smoothstepOf as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  invLerp(...a: unknown[]): V2d { return new V2d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))); }
  radiansFromDegrees(): V2d { return new V2d((this.x * (Math.PI / 180)), (this.y * (Math.PI / 180))); }
  radiansFromGons(): V2d { return new V2d((this.x * (Math.PI / 200)), (this.y * (Math.PI / 200))); }
  degreesFromRadians(): V2d { return new V2d((this.x * (180 / Math.PI)), (this.y * (180 / Math.PI))); }
  degreesFromGons(): V2d { return new V2d((this.x * 0.9), (this.y * 0.9)); }
  gonsFromRadians(): V2d { return new V2d((this.x * (200 / Math.PI)), (this.y * (200 / Math.PI))); }
  gonsFromDegrees(): V2d { return new V2d((this.x / 0.9), (this.y / 0.9)); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p), 1 / p); }
  distance1(o: V2d): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y); }
  distanceMax(o: V2d): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  distanceMin(o: V2d): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  outer(o: V2d): GenM22d { return GenM22d.fromArray([this.x * o.x, this.x * o.y, this.y * o.x, this.y * o.y]); }
  allSmaller(o: V2d | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)); }
  anySmaller(o: V2d | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)); }
  allGreater(o: V2d | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)); }
  anyGreater(o: V2d | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)); }
  allSmallerOrEqual(o: V2d | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)); }
  anySmallerOrEqual(o: V2d | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)); }
  allGreaterOrEqual(o: V2d | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)); }
  anyGreaterOrEqual(o: V2d | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)); }
  allEqual(o: V2d | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)); }
  anyEqual(o: V2d | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)); }
  allDifferent(o: V2d | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)); }
  anyDifferent(o: V2d | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)); }
  lexicalCompare(o: V2d): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : 0; }
  static { const p = V2d.prototype as any;
    p.clamp = function (this: V2d, a: unknown, b: unknown) { return new V2d((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y)); };
    p.min = function (this: V2d, ...a: unknown[]) { const all = a.flat(); return new V2d(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1)))); };
    p.max = function (this: V2d, ...a: unknown[]) { const all = a.flat(); return new V2d(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1)))); };
    p.round = function (this: V2d, digits: number = 0) { return new V2d(F.roundHalfEven(this.x, digits), F.roundHalfEven(this.y, digits)); };
    { const own = p.lerp; p.lerp = function (this: V2d, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, a._data[0], b._data[0])) : F.lerpOf(this.x, a._data[0], b._data[0])), (whole ? F.roundHalfEven(F.lerpOf(this.y, a._data[1], b._data[1])) : F.lerpOf(this.y, a._data[1], b._data[1]))); }; }
    { const own = p.distance; p.distance = function (this: V2d, o: V2d, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power), 1 / power); }; }
  }
  static "+"(a: V2d, b: V2d): V2d;
  static "+"(a: V2d, b: number): V2d;
  static "+"(a: number, b: V2d): V2d;
  static "+"(a: any, b?: any): V2d {
    if (typeof a === "number") return new V2d(a + b.x, a + b.y);
    if (typeof b === "number") return new V2d(a.x + b, a.y + b);
    return a.add(b);
  }
  static "-"(a: V2d, b: V2d): V2d;
  static "-"(a: V2d, b: number): V2d;
  static "-"(a: number, b: V2d): V2d;
  static "-"(a: V2d): V2d;
  static "-"(a: any, b?: any): V2d {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V2d(a - b.x, a - b.y);
    if (typeof b === "number") return new V2d(a.x - b, a.y - b);
    return a.sub(b);
  }
  static "*"(a: V2d, b: V2d): V2d;
  static "*"(a: V2d, b: number): V2d;
  static "*"(a: number, b: V2d): V2d;
  static "*"(a: any, b?: any): V2d {
    if (typeof a === "number") return new V2d(a * b.x, a * b.y);
    return a.mul(b);
  }
  static "/"(a: V2d, b: V2d): V2d;
  static "/"(a: V2d, b: number): V2d;
  static "/"(a: number, b: V2d): V2d;
  static "/"(a: any, b?: any): V2d {
    if (typeof a === "number") return new V2d(a / b.x, a / b.y);
    return a.div(b);
  }
  static "%"(a: V2d, b: V2d): V2d;
  static "%"(a: V2d, b: number): V2d;
  static "%"(a: number, b: V2d): V2d;
  static "%"(a: any, b?: any): V2d {
    if (typeof a === "number") return new V2d(a % b.x, a % b.y);
    return a.mod(b);
  }
  // </generated>
}

