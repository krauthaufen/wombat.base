// V3d — 3-component float64 vector.
//
// Backed by a `Float64Array` of length 3. Construction takes ownership
// of a fresh buffer; `V3d.viewOnto(buffer, byteOffset)` constructs an
// instance that aliases existing storage (used by V3dArray).
//
// Both forms share the same prototype, so every method works
// identically whether the V3d owns its bytes or views into a packed
// V3dArray.
//
// Precision: every write goes through `Float64Array`'s assignment,
// which rounds to nearest f32 — so `new V3d(1.1, 0, 0).x ===
// V3dArray.fromIterable([new V3d(1.1, 0, 0)]).get(0).x` always.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V3b } from "./v3b.js";
import type { M33d } from "../matrix/m33d.js";
import * as G from "./pointGeometry.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V4d } from "./v4d.js";
import { V2i } from "./v2i.js";
import { V2f } from "./v2f.js";
import { V3i } from "./v3i.js";
import { V3f } from "./v3f.js";
import { V4i } from "./v4i.js";
import { V4f } from "./v4f.js";
import { V2d } from "./v2d.js";
import { V3ui } from "./v3ui.js";
import { M33d as GenM33d } from "../matrix/m33d.js";
// </generated imports>

const F64_BYTES = 8;
const COMPONENT_COUNT = 3;
const BYTES = COMPONENT_COUNT * F64_BYTES;

export class V3d {
  /** Brand: marks this class as an aardvark math type for the operator plugin. */
  static readonly __aardworxMathBrand: "V3d" = "V3d";

  /**
   * Backing storage. Length 3. Either freshly allocated (owned form)
   * or a subarray over a larger buffer (view form, returned by
   * `V3dArray.viewAt`).
   * @internal
   */
  readonly _data: number[];

  constructor(x?: number, y?: number, z?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0, z: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || arguments.length === 1) [x, y, z] = vectorArgs(3, arguments, false) as [number, number, number];
    this._data = [x, y, z] as number[];
  }

  /**
   * Constructs a V3d that *aliases* the given buffer at the given
   * byte offset. Mutations write through to the buffer. Used
   * internally by V3dArray; rarely needed by users.
   */
  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V3d {
    const v = Object.create(V3d.prototype) as { _data: number[] };
    v._data = Array.from(new Float64Array(buffer, byteOffset, COMPONENT_COUNT));
    return v as V3d;
  }

  /** Number of components (always 3). */
  static readonly componentCount = COMPONENT_COUNT;
  /** Byte size of one V3d (12). */
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly zero: V3d = new V3d(0, 0, 0);
  static readonly one: V3d = new V3d(1, 1, 1);
  static readonly unitX: V3d = new V3d(1, 0, 0);
  static readonly unitY: V3d = new V3d(0, 1, 0);
  static readonly unitZ: V3d = new V3d(0, 0, 1);

  /** Same value in all components. */
  static splat(s: number): V3d {
    return new V3d(s, s, s);
  }

  /** Copies an existing V3d. */
  static copy(other: V3d): V3d {
    return new V3d(other._data[0]!, other._data[1]!, other._data[2]!);
  }

  /** Reads three consecutive components from `arr` starting at `offset`. */
  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V3d {
    return new V3d(arr[offset]!, arr[offset + 1]!, arr[offset + 2]!);
  }

  // ---------- component access ----------

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }
  get z(): number { return this._data[2]!; }
  set z(v: number) { this._data[2] = v; }

  // ---------- additive group ----------

  add(other: V3d): V3d {
    return new V3d(
      this._data[0]! + other._data[0]!,
      this._data[1]! + other._data[1]!,
      this._data[2]! + other._data[2]!,
    );
  }

  sub(other: V3d): V3d {
    return new V3d(
      this._data[0]! - other._data[0]!,
      this._data[1]! - other._data[1]!,
      this._data[2]! - other._data[2]!,
    );
  }

  neg(): V3d {
    return new V3d(-this._data[0]!, -this._data[1]!, -this._data[2]!);
  }

  // ---------- vector space ----------

  /** Component-wise multiply by another vector OR scalar multiply. */
  mul(other: V3d | number): V3d;
  mul(m: M33d): V3d;
  mul(other: V3d | number | M33d): V3d {
    if (typeof other === "number") {
      return new V3d(
        this._data[0]! * other,
        this._data[1]! * other,
        this._data[2]! * other,
      );
    }
    if (other._data.length === 9) {
      const m = other._data;
      const v0 = this._data[0]!, v1 = this._data[1]!, v2 = this._data[2]!;
      return new V3d(
        v0 * m[0]! + v1 * m[3]! + v2 * m[6]!,
        v0 * m[1]! + v1 * m[4]! + v2 * m[7]!,
        v0 * m[2]! + v1 * m[5]! + v2 * m[8]!,
      );
    }
    return new V3d(
      this._data[0]! * other._data[0]!,
      this._data[1]! * other._data[1]!,
      this._data[2]! * other._data[2]!,
    );
  }

  div(other: V3d | number): V3d {
    if (typeof other === "number") {
      const inv = 1 / other;
      return new V3d(
        this._data[0]! * inv,
        this._data[1]! * inv,
        this._data[2]! * inv,
      );
    }
    return new V3d(
      this._data[0]! / other._data[0]!,
      this._data[1]! / other._data[1]!,
      this._data[2]! / other._data[2]!,
    );
  }

  mod(other: V3d | number): V3d {
    if (typeof other === "number") {
      return new V3d(
        this._data[0]! % other,
        this._data[1]! % other,
        this._data[2]! % other,
      );
    }
    return new V3d(
      this._data[0]! % other._data[0]!,
      this._data[1]! % other._data[1]!,
      this._data[2]! % other._data[2]!,
    );
  }

  // ---------- vector geometry ----------

  dot(other: V3d): number {
    return (
      this._data[0]! * other._data[0]! +
      this._data[1]! * other._data[1]! +
      this._data[2]! * other._data[2]!
    );
  }

  cross(other: V3d): V3d {
    const ax = this._data[0]!, ay = this._data[1]!, az = this._data[2]!;
    const bx = other._data[0]!, by = other._data[1]!, bz = other._data[2]!;
    return new V3d(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx);
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!, z = this._data[2]!;
    return x * x + y * y + z * z;
  }

  length(): number {
    return Math.sqrt(this.lengthSquared());
  }

  distanceSquared(other: V3d): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    const dz = this._data[2]! - other._data[2]!;
    return dx * dx + dy * dy + dz * dz;
  }

  distance(other: V3d): number {
    return Math.sqrt(this.distanceSquared(other));
  }

  /** Returns a unit-length vector. Result is `(NaN, NaN, NaN)` if `this` has length 0. */
  normalize(): V3d {
    return this.div(this.length());
  }

  /** Returns a unit-length vector, or the supplied fallback if `this` has length 0. */
  normalizeSafe(fallback: V3d = V3d.zero): V3d {
    const len = this.length();
    return len > 0 ? this.div(len) : fallback;
  }

  /** `this + (other - this) * t`, component-wise. */
  lerp(other: V3d, t: number): V3d {
    return new V3d(
      this._data[0]! + (other._data[0]! - this._data[0]!) * t,
      this._data[1]! + (other._data[1]! - this._data[1]!) * t,
      this._data[2]! + (other._data[2]! - this._data[2]!) * t,
    );
  }

  // ---------- component-wise math ----------

  abs(): V3d {
    return new V3d(
      Math.abs(this._data[0]!),
      Math.abs(this._data[1]!),
      Math.abs(this._data[2]!),
    );
  }

  floor(): V3d {
    return new V3d(
      Math.floor(this._data[0]!),
      Math.floor(this._data[1]!),
      Math.floor(this._data[2]!),
    );
  }

  ceil(): V3d {
    return new V3d(
      Math.ceil(this._data[0]!),
      Math.ceil(this._data[1]!),
      Math.ceil(this._data[2]!),
    );
  }

  round(): V3d {
    return new V3d(
      Math.round(this._data[0]!),
      Math.round(this._data[1]!),
      Math.round(this._data[2]!),
    );
  }

  fract(): V3d {
    return new V3d(
      this._data[0]! - Math.floor(this._data[0]!),
      this._data[1]! - Math.floor(this._data[1]!),
      this._data[2]! - Math.floor(this._data[2]!),
    );
  }

  sign(): V3d {
    return new V3d(
      Math.sign(this._data[0]!),
      Math.sign(this._data[1]!),
      Math.sign(this._data[2]!),
    );
  }

  min(other: V3d): V3d {
    return new V3d(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
    );
  }

  max(other: V3d): V3d {
    return new V3d(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
    );
  }

  clamp(lo: V3d, hi: V3d): V3d {
    return new V3d(
      Math.min(Math.max(this._data[0]!, lo._data[0]!), hi._data[0]!),
      Math.min(Math.max(this._data[1]!, lo._data[1]!), hi._data[1]!),
      Math.min(Math.max(this._data[2]!, lo._data[2]!), hi._data[2]!),
    );
  }

  // ---------- reductions ----------

  minComp(): number {
    return Math.min(this._data[0]!, this._data[1]!, this._data[2]!);
  }

  maxComp(): number {
    return Math.max(this._data[0]!, this._data[1]!, this._data[2]!);
  }

  sumComp(): number {
    return this._data[0]! + this._data[1]! + this._data[2]!;
  }

  // ---------- component-wise comparison ----------

  lt(other: V3d): V3b {
    return new V3b(
      this._data[0]! < other._data[0]!,
      this._data[1]! < other._data[1]!,
      this._data[2]! < other._data[2]!,
    );
  }
  le(other: V3d): V3b {
    return new V3b(
      this._data[0]! <= other._data[0]!,
      this._data[1]! <= other._data[1]!,
      this._data[2]! <= other._data[2]!,
    );
  }
  gt(other: V3d): V3b {
    return new V3b(
      this._data[0]! > other._data[0]!,
      this._data[1]! > other._data[1]!,
      this._data[2]! > other._data[2]!,
    );
  }
  ge(other: V3d): V3b {
    return new V3b(
      this._data[0]! >= other._data[0]!,
      this._data[1]! >= other._data[1]!,
      this._data[2]! >= other._data[2]!,
    );
  }
  eq(other: V3d): V3b {
    return new V3b(
      this._data[0]! === other._data[0]!,
      this._data[1]! === other._data[1]!,
      this._data[2]! === other._data[2]!,
    );
  }
  neq(other: V3d): V3b {
    return new V3b(
      this._data[0]! !== other._data[0]!,
      this._data[1]! !== other._data[1]!,
      this._data[2]! !== other._data[2]!,
    );
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V3d)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2]
    );
  }

  approxEqual(other: V3d, eps: number): boolean {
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
    return `V3d(${this._data[0]}, ${this._data[1]}, ${this._data[2]})`;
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

  /**
   * Adds `b` to `a` and writes the result into `target`. `target` may
   * alias `a` or `b`. Returns `target` for chaining.
   */
  static addInto(a: V3d, b: V3d, target: V3d): V3d {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    target._data[2] = a._data[2]! + b._data[2]!;
    return target;
  }

  static subInto(a: V3d, b: V3d, target: V3d): V3d {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    target._data[2] = a._data[2]! - b._data[2]!;
    return target;
  }

  static mulInto(a: V3d, b: V3d | number, target: V3d): V3d {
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

  /** Copies `from` into `target`. */
  static copyInto(from: V3d, target: V3d): V3d {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V3d): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
  }
  "-="(o: V3d): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
  }
  "*="(o: V3d): void;
  "*="(o: number): void;
  "*="(o: V3d | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; this._data[2]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
    this._data[2]! *= o._data[2]!;
  }
  }
  "/="(o: V3d): void;
  "/="(o: number): void;
  "/="(o: V3d | number): void {
    if (typeof o === "number") { const inv = 1 / o; this._data[0]! *= inv; this._data[1]! *= inv; this._data[2]! *= inv; }
    else {
    this._data[0]! /= o._data[0]!;
    this._data[1]! /= o._data[1]!;
    this._data[2]! /= o._data[2]!;
  }
  }
  // ── Geometry (Aardvark.Base's GeometryFun, Parallelism, Orthogonality, LinearCombination, Vec) ──
  // The shapes are told apart by their parts (see pointGeometry.ts), so this file imports none of them.

  /** The closest point of a Box3d, Line3, Ray3 (as an infinite line), Plane3, Sphere3, Cylinder3 (its shell) or Triangle3 to this point. */
  getClosestPointOn(shape: G.ClosestPointShape<V3d>): V3d { return new V3d(...G.closestPointOn(this, shape)); }
  /** The closest point of the segment p0-p1. */
  getClosestPointOnLine(p0: V3d, p1: V3d): V3d { return new V3d(...G.closestPointOnLine(this, p0, p1).point); }
  /** Where along the segment p0-p1 (0 to 1) its closest point lies. */
  getClosestPointOnLineT(p0: V3d, p1: V3d): number { return G.closestPointOnLine(this, p0, p1).t; }
  getClosestPointOnTriangle(p0: V3d, p1: V3d, p2: V3d): V3d { return new V3d(...G.closestPointOnTriangle(this, p0, p1, p2)); }
  /** The squared distance to a box; 0 inside. */
  getDistanceSquared(box: G.BoxLike<V3d>): number { return G.distanceSquaredToBox(this, box); }
  /** The distance to a Box3d, Line3, Ray3 (as an infinite line), Plane3 or Triangle3. */
  getMinimalDistanceTo(shape: G.DistanceShape<V3d>): number { return G.minimalDistanceTo(this, shape); }
  /** The distance to the segment p0-p1. */
  distanceToLine(p0: V3d, p1: V3d): number { return G.distanceToLine(this, p0, p1); }
  /** The distance to the line through p0 and p1. */
  distanceToInfiniteLine(p0: V3d, p1: V3d): number { return G.distanceToInfiniteLine(this, p0, p1); }
  /** Without epsilon: the cross product is tiny. With epsilon: the unit vectors are equal or opposite within it. */
  isParallelTo(v: V3d, epsilon?: number): boolean { return epsilon === undefined ? G.isParallel(this, v, 4 * 2.220446049250313e-16, G.exact) : G.isParallelWithin(this, v, epsilon); }
  isOrthogonalTo(v: V3d): boolean { return G.isOrthogonal(this, v, 4 * 2.220446049250313e-16, G.exact); }
  /** Whether this vector is a multiple of u, or (with v) lies in the plane u and v span. */
  isLinearCombinationOf(u: V3d, v?: V3d): boolean {
    if (v === undefined) return G.isParallel(this, u, 4 * 2.220446049250313e-16, G.exact);
    const n = G.crossOf(u, v);
    return G.isOrthogonal({ x: G.exact(n[0]), y: G.exact(n[1]), z: G.exact(n[2]) }, this, 4 * 2.220446049250313e-16, G.exact);
  }
  /** The angle to another vector, in radians; stable for nearly parallel vectors. */
  angleBetween(y: V3d): number { return G.angleBetween(this, y); }
  /** The angle to another unit vector by the arc cosine of the dot product. */
  angleBetweenFast(y: V3d): number { return G.angleBetweenFast(this, y); }
  /** A unit vector normal to this one: its cross product with the axis it is least aligned with. */
  axisAlignedNormal(): V3d { return new V3d(...G.axisAlignedNormal(this)); }
  /** The matrix m with m * w = this x w. */
  crossMatrix(): GenM33d { return new GenM33d(0, -this.z, this.y, this.z, 0, -this.x, -this.y, this.x, 0); }
  /** This direction mirrored at the plane with the given unit normal. */
  reflect(normal: V3d): V3d { return new V3d(...G.reflect(this, normal)); }
  /** This unit direction refracted at a surface with the given unit normal and ratio of indices; zero on total reflection. */
  refract(normal: V3d, eta: number): V3d { return new V3d(...G.refract(this, normal, eta)); }
  /** This direction scaled so that it lies on the cube of side 2 around the origin. */
  get cubeMapped(): V3d { return new V3d(...G.cubeMapped(this)); }
  /** The cube face this direction points at: 0..2 for -x, -y, -z, 3..5 for +x, +y, +z. */
  get cubeFaceCode(): number { return G.cubeFaceCode(this); }
  static fromCubeFaceCode(i: number): V3d { return new V3d(...G.cubeFaces[i]!); }
  /** (phi, theta): the angle around z from x, and the angle up from the xy plane. */
  sphericalFromCartesian(): V2d { return new V2d(...G.sphericalFromCartesian(this)); }
  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get p_X(): number { return this.x; }
  get p_Y(): number { return this.y; }
  get p_Z(): number { return this.z; }
  get majorDim(): number { return ((a) => a.indexOf(Math.max(...a)))([this.x, this.y, this.z]); }
  get minorDim(): number { return ((a) => a.indexOf(Math.min(...a)))([this.x, this.y, this.z]); }
  get minElement(): number { return Math.min(this.x, this.y, this.z); }
  get maxElement(): number { return Math.max(this.x, this.y, this.z); }
  get anyFinite(): boolean { return Number.isFinite(this.x) || Number.isFinite(this.y) || Number.isFinite(this.z); }
  get allFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(this.z); }
  get anyNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y) || Number.isNaN(this.z); }
  get allNaN(): boolean { return Number.isNaN(this.x) && Number.isNaN(this.y) && Number.isNaN(this.z); }
  get anyInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity) || (this.z === Infinity || this.z === -Infinity); }
  get allInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) && (this.y === Infinity || this.y === -Infinity) && (this.z === Infinity || this.z === -Infinity); }
  get anyPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity) || (this.z === Infinity); }
  get allPositiveInfinity(): boolean { return (this.x === Infinity) && (this.y === Infinity) && (this.z === Infinity); }
  get anyNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity) || (this.z === -Infinity); }
  get allNegativeInfinity(): boolean { return (this.x === -Infinity) && (this.y === -Infinity) && (this.z === -Infinity); }
  anyTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon || Math.abs(this.z) < epsilon; }
  allTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon; }
  isTiny(epsilon: number = 4 * 2.220446049250313e-16): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon; }
  get isNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y) || Number.isNaN(this.z); }
  get isInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity) || (this.z === Infinity || this.z === -Infinity); }
  get isPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity) || (this.z === Infinity); }
  get isNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity) || (this.z === -Infinity); }
  get isFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(this.z); }
  static get half(): V3d { return new V3d(0.5, 0.5, 0.5); }
  static get maxValue(): V3d { return new V3d(1.79769312587385e+308, 1.79769312587385e+308, 1.79769312587385e+308); }
  static get minValue(): V3d { return new V3d(-1.79769312587385e+308, -1.79769312587385e+308, -1.79769312587385e+308); }
  static get negativeInfinity(): V3d { return new V3d(-Infinity, -Infinity, -Infinity); }
  static get positiveInfinity(): V3d { return new V3d(Infinity, Infinity, Infinity); }
  static get naN(): V3d { return new V3d(NaN, NaN, NaN); }
  static get xAxis(): V3d { return new V3d(1, 0, 0); }
  static get yAxis(): V3d { return new V3d(0, 1, 0); }
  static get zAxis(): V3d { return new V3d(0, 0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z)); }
  get normalized(): V3d { return ((l) => new V3d(this.x / l, this.y / l, this.z / l))(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z)); }
  reciprocal(): V3d { return new V3d((1 / this.x), (1 / this.y), (1 / this.z)); }
  static get opn(): V3d { return new V3d(0, 1, -1); }
  static get onp(): V3d { return new V3d(0, -1, 1); }
  static get pon(): V3d { return new V3d(1, 0, -1); }
  static get ppn(): V3d { return new V3d(1, 1, -1); }
  static get pno(): V3d { return new V3d(1, -1, 0); }
  static get pnp(): V3d { return new V3d(1, -1, 1); }
  static get pnn(): V3d { return new V3d(1, -1, -1); }
  get pnx(): V3d { return new V3d(1, -1, this.x); }
  get pny(): V3d { return new V3d(1, -1, this.y); }
  get pnz(): V3d { return new V3d(1, -1, this.z); }
  get pxn(): V3d { return new V3d(1, this.x, -1); }
  get pyn(): V3d { return new V3d(1, this.y, -1); }
  get pzn(): V3d { return new V3d(1, this.z, -1); }
  static get nop(): V3d { return new V3d(-1, 0, 1); }
  static get npo(): V3d { return new V3d(-1, 1, 0); }
  static get npp(): V3d { return new V3d(-1, 1, 1); }
  static get npn(): V3d { return new V3d(-1, 1, -1); }
  get npx(): V3d { return new V3d(-1, 1, this.x); }
  get npy(): V3d { return new V3d(-1, 1, this.y); }
  get npz(): V3d { return new V3d(-1, 1, this.z); }
  static get nnp(): V3d { return new V3d(-1, -1, 1); }
  get nxp(): V3d { return new V3d(-1, this.x, 1); }
  get nyp(): V3d { return new V3d(-1, this.y, 1); }
  get nzp(): V3d { return new V3d(-1, this.z, 1); }
  get xpn(): V3d { return new V3d(this.x, 1, -1); }
  get xnp(): V3d { return new V3d(this.x, -1, 1); }
  get ypn(): V3d { return new V3d(this.y, 1, -1); }
  get ynp(): V3d { return new V3d(this.y, -1, 1); }
  get zpn(): V3d { return new V3d(this.z, 1, -1); }
  get znp(): V3d { return new V3d(this.z, -1, 1); }
  get opnx(): V4d { return new V4d(0, 1, -1, this.x); }
  get opny(): V4d { return new V4d(0, 1, -1, this.y); }
  get opnz(): V4d { return new V4d(0, 1, -1, this.z); }
  get opxn(): V4d { return new V4d(0, 1, this.x, -1); }
  get opyn(): V4d { return new V4d(0, 1, this.y, -1); }
  get opzn(): V4d { return new V4d(0, 1, this.z, -1); }
  get onpx(): V4d { return new V4d(0, -1, 1, this.x); }
  get onpy(): V4d { return new V4d(0, -1, 1, this.y); }
  get onpz(): V4d { return new V4d(0, -1, 1, this.z); }
  get onxp(): V4d { return new V4d(0, -1, this.x, 1); }
  get onyp(): V4d { return new V4d(0, -1, this.y, 1); }
  get onzp(): V4d { return new V4d(0, -1, this.z, 1); }
  get oxpn(): V4d { return new V4d(0, this.x, 1, -1); }
  get oxnp(): V4d { return new V4d(0, this.x, -1, 1); }
  get oypn(): V4d { return new V4d(0, this.y, 1, -1); }
  get oynp(): V4d { return new V4d(0, this.y, -1, 1); }
  get ozpn(): V4d { return new V4d(0, this.z, 1, -1); }
  get oznp(): V4d { return new V4d(0, this.z, -1, 1); }
  get ponx(): V4d { return new V4d(1, 0, -1, this.x); }
  get pony(): V4d { return new V4d(1, 0, -1, this.y); }
  get ponz(): V4d { return new V4d(1, 0, -1, this.z); }
  get poxn(): V4d { return new V4d(1, 0, this.x, -1); }
  get poyn(): V4d { return new V4d(1, 0, this.y, -1); }
  get pozn(): V4d { return new V4d(1, 0, this.z, -1); }
  get ppnx(): V4d { return new V4d(1, 1, -1, this.x); }
  get ppny(): V4d { return new V4d(1, 1, -1, this.y); }
  get ppnz(): V4d { return new V4d(1, 1, -1, this.z); }
  get ppxn(): V4d { return new V4d(1, 1, this.x, -1); }
  get ppyn(): V4d { return new V4d(1, 1, this.y, -1); }
  get ppzn(): V4d { return new V4d(1, 1, this.z, -1); }
  get pnox(): V4d { return new V4d(1, -1, 0, this.x); }
  get pnoy(): V4d { return new V4d(1, -1, 0, this.y); }
  get pnoz(): V4d { return new V4d(1, -1, 0, this.z); }
  get pnpx(): V4d { return new V4d(1, -1, 1, this.x); }
  get pnpy(): V4d { return new V4d(1, -1, 1, this.y); }
  get pnpz(): V4d { return new V4d(1, -1, 1, this.z); }
  get pnnx(): V4d { return new V4d(1, -1, -1, this.x); }
  get pnny(): V4d { return new V4d(1, -1, -1, this.y); }
  get pnnz(): V4d { return new V4d(1, -1, -1, this.z); }
  get pnxo(): V4d { return new V4d(1, -1, this.x, 0); }
  get pnxp(): V4d { return new V4d(1, -1, this.x, 1); }
  get pnxn(): V4d { return new V4d(1, -1, this.x, -1); }
  get pnxx(): V4d { return new V4d(1, -1, this.x, this.x); }
  get pnxy(): V4d { return new V4d(1, -1, this.x, this.y); }
  get pnxz(): V4d { return new V4d(1, -1, this.x, this.z); }
  get pnyo(): V4d { return new V4d(1, -1, this.y, 0); }
  get pnyp(): V4d { return new V4d(1, -1, this.y, 1); }
  get pnyn(): V4d { return new V4d(1, -1, this.y, -1); }
  get pnyx(): V4d { return new V4d(1, -1, this.y, this.x); }
  get pnyy(): V4d { return new V4d(1, -1, this.y, this.y); }
  get pnyz(): V4d { return new V4d(1, -1, this.y, this.z); }
  get pnzo(): V4d { return new V4d(1, -1, this.z, 0); }
  get pnzp(): V4d { return new V4d(1, -1, this.z, 1); }
  get pnzn(): V4d { return new V4d(1, -1, this.z, -1); }
  get pnzx(): V4d { return new V4d(1, -1, this.z, this.x); }
  get pnzy(): V4d { return new V4d(1, -1, this.z, this.y); }
  get pnzz(): V4d { return new V4d(1, -1, this.z, this.z); }
  get pxon(): V4d { return new V4d(1, this.x, 0, -1); }
  get pxpn(): V4d { return new V4d(1, this.x, 1, -1); }
  get pxno(): V4d { return new V4d(1, this.x, -1, 0); }
  get pxnp(): V4d { return new V4d(1, this.x, -1, 1); }
  get pxnn(): V4d { return new V4d(1, this.x, -1, -1); }
  get pxnx(): V4d { return new V4d(1, this.x, -1, this.x); }
  get pxny(): V4d { return new V4d(1, this.x, -1, this.y); }
  get pxnz(): V4d { return new V4d(1, this.x, -1, this.z); }
  get pxxn(): V4d { return new V4d(1, this.x, this.x, -1); }
  get pxyn(): V4d { return new V4d(1, this.x, this.y, -1); }
  get pxzn(): V4d { return new V4d(1, this.x, this.z, -1); }
  get pyon(): V4d { return new V4d(1, this.y, 0, -1); }
  get pypn(): V4d { return new V4d(1, this.y, 1, -1); }
  get pyno(): V4d { return new V4d(1, this.y, -1, 0); }
  get pynp(): V4d { return new V4d(1, this.y, -1, 1); }
  get pynn(): V4d { return new V4d(1, this.y, -1, -1); }
  get pynx(): V4d { return new V4d(1, this.y, -1, this.x); }
  get pyny(): V4d { return new V4d(1, this.y, -1, this.y); }
  get pynz(): V4d { return new V4d(1, this.y, -1, this.z); }
  get pyxn(): V4d { return new V4d(1, this.y, this.x, -1); }
  get pyyn(): V4d { return new V4d(1, this.y, this.y, -1); }
  get pyzn(): V4d { return new V4d(1, this.y, this.z, -1); }
  get pzon(): V4d { return new V4d(1, this.z, 0, -1); }
  get pzpn(): V4d { return new V4d(1, this.z, 1, -1); }
  get pzno(): V4d { return new V4d(1, this.z, -1, 0); }
  get pznp(): V4d { return new V4d(1, this.z, -1, 1); }
  get pznn(): V4d { return new V4d(1, this.z, -1, -1); }
  get pznx(): V4d { return new V4d(1, this.z, -1, this.x); }
  get pzny(): V4d { return new V4d(1, this.z, -1, this.y); }
  get pznz(): V4d { return new V4d(1, this.z, -1, this.z); }
  get pzxn(): V4d { return new V4d(1, this.z, this.x, -1); }
  get pzyn(): V4d { return new V4d(1, this.z, this.y, -1); }
  get pzzn(): V4d { return new V4d(1, this.z, this.z, -1); }
  get nopx(): V4d { return new V4d(-1, 0, 1, this.x); }
  get nopy(): V4d { return new V4d(-1, 0, 1, this.y); }
  get nopz(): V4d { return new V4d(-1, 0, 1, this.z); }
  get noxp(): V4d { return new V4d(-1, 0, this.x, 1); }
  get noyp(): V4d { return new V4d(-1, 0, this.y, 1); }
  get nozp(): V4d { return new V4d(-1, 0, this.z, 1); }
  get npox(): V4d { return new V4d(-1, 1, 0, this.x); }
  get npoy(): V4d { return new V4d(-1, 1, 0, this.y); }
  get npoz(): V4d { return new V4d(-1, 1, 0, this.z); }
  get nppx(): V4d { return new V4d(-1, 1, 1, this.x); }
  get nppy(): V4d { return new V4d(-1, 1, 1, this.y); }
  get nppz(): V4d { return new V4d(-1, 1, 1, this.z); }
  get npnx(): V4d { return new V4d(-1, 1, -1, this.x); }
  get npny(): V4d { return new V4d(-1, 1, -1, this.y); }
  get npnz(): V4d { return new V4d(-1, 1, -1, this.z); }
  get npxo(): V4d { return new V4d(-1, 1, this.x, 0); }
  get npxp(): V4d { return new V4d(-1, 1, this.x, 1); }
  get npxn(): V4d { return new V4d(-1, 1, this.x, -1); }
  get npxx(): V4d { return new V4d(-1, 1, this.x, this.x); }
  get npxy(): V4d { return new V4d(-1, 1, this.x, this.y); }
  get npxz(): V4d { return new V4d(-1, 1, this.x, this.z); }
  get npyo(): V4d { return new V4d(-1, 1, this.y, 0); }
  get npyp(): V4d { return new V4d(-1, 1, this.y, 1); }
  get npyn(): V4d { return new V4d(-1, 1, this.y, -1); }
  get npyx(): V4d { return new V4d(-1, 1, this.y, this.x); }
  get npyy(): V4d { return new V4d(-1, 1, this.y, this.y); }
  get npyz(): V4d { return new V4d(-1, 1, this.y, this.z); }
  get npzo(): V4d { return new V4d(-1, 1, this.z, 0); }
  get npzp(): V4d { return new V4d(-1, 1, this.z, 1); }
  get npzn(): V4d { return new V4d(-1, 1, this.z, -1); }
  get npzx(): V4d { return new V4d(-1, 1, this.z, this.x); }
  get npzy(): V4d { return new V4d(-1, 1, this.z, this.y); }
  get npzz(): V4d { return new V4d(-1, 1, this.z, this.z); }
  get nnpx(): V4d { return new V4d(-1, -1, 1, this.x); }
  get nnpy(): V4d { return new V4d(-1, -1, 1, this.y); }
  get nnpz(): V4d { return new V4d(-1, -1, 1, this.z); }
  get nnxp(): V4d { return new V4d(-1, -1, this.x, 1); }
  get nnyp(): V4d { return new V4d(-1, -1, this.y, 1); }
  get nnzp(): V4d { return new V4d(-1, -1, this.z, 1); }
  get nxop(): V4d { return new V4d(-1, this.x, 0, 1); }
  get nxpo(): V4d { return new V4d(-1, this.x, 1, 0); }
  get nxpp(): V4d { return new V4d(-1, this.x, 1, 1); }
  get nxpn(): V4d { return new V4d(-1, this.x, 1, -1); }
  get nxpx(): V4d { return new V4d(-1, this.x, 1, this.x); }
  get nxpy(): V4d { return new V4d(-1, this.x, 1, this.y); }
  get nxpz(): V4d { return new V4d(-1, this.x, 1, this.z); }
  get nxnp(): V4d { return new V4d(-1, this.x, -1, 1); }
  get nxxp(): V4d { return new V4d(-1, this.x, this.x, 1); }
  get nxyp(): V4d { return new V4d(-1, this.x, this.y, 1); }
  get nxzp(): V4d { return new V4d(-1, this.x, this.z, 1); }
  get nyop(): V4d { return new V4d(-1, this.y, 0, 1); }
  get nypo(): V4d { return new V4d(-1, this.y, 1, 0); }
  get nypp(): V4d { return new V4d(-1, this.y, 1, 1); }
  get nypn(): V4d { return new V4d(-1, this.y, 1, -1); }
  get nypx(): V4d { return new V4d(-1, this.y, 1, this.x); }
  get nypy(): V4d { return new V4d(-1, this.y, 1, this.y); }
  get nypz(): V4d { return new V4d(-1, this.y, 1, this.z); }
  get nynp(): V4d { return new V4d(-1, this.y, -1, 1); }
  get nyxp(): V4d { return new V4d(-1, this.y, this.x, 1); }
  get nyyp(): V4d { return new V4d(-1, this.y, this.y, 1); }
  get nyzp(): V4d { return new V4d(-1, this.y, this.z, 1); }
  get nzop(): V4d { return new V4d(-1, this.z, 0, 1); }
  get nzpo(): V4d { return new V4d(-1, this.z, 1, 0); }
  get nzpp(): V4d { return new V4d(-1, this.z, 1, 1); }
  get nzpn(): V4d { return new V4d(-1, this.z, 1, -1); }
  get nzpx(): V4d { return new V4d(-1, this.z, 1, this.x); }
  get nzpy(): V4d { return new V4d(-1, this.z, 1, this.y); }
  get nzpz(): V4d { return new V4d(-1, this.z, 1, this.z); }
  get nznp(): V4d { return new V4d(-1, this.z, -1, 1); }
  get nzxp(): V4d { return new V4d(-1, this.z, this.x, 1); }
  get nzyp(): V4d { return new V4d(-1, this.z, this.y, 1); }
  get nzzp(): V4d { return new V4d(-1, this.z, this.z, 1); }
  get xopn(): V4d { return new V4d(this.x, 0, 1, -1); }
  get xonp(): V4d { return new V4d(this.x, 0, -1, 1); }
  get xpon(): V4d { return new V4d(this.x, 1, 0, -1); }
  get xppn(): V4d { return new V4d(this.x, 1, 1, -1); }
  get xpno(): V4d { return new V4d(this.x, 1, -1, 0); }
  get xpnp(): V4d { return new V4d(this.x, 1, -1, 1); }
  get xpnn(): V4d { return new V4d(this.x, 1, -1, -1); }
  get xpnx(): V4d { return new V4d(this.x, 1, -1, this.x); }
  get xpny(): V4d { return new V4d(this.x, 1, -1, this.y); }
  get xpnz(): V4d { return new V4d(this.x, 1, -1, this.z); }
  get xpxn(): V4d { return new V4d(this.x, 1, this.x, -1); }
  get xpyn(): V4d { return new V4d(this.x, 1, this.y, -1); }
  get xpzn(): V4d { return new V4d(this.x, 1, this.z, -1); }
  get xnop(): V4d { return new V4d(this.x, -1, 0, 1); }
  get xnpo(): V4d { return new V4d(this.x, -1, 1, 0); }
  get xnpp(): V4d { return new V4d(this.x, -1, 1, 1); }
  get xnpn(): V4d { return new V4d(this.x, -1, 1, -1); }
  get xnpx(): V4d { return new V4d(this.x, -1, 1, this.x); }
  get xnpy(): V4d { return new V4d(this.x, -1, 1, this.y); }
  get xnpz(): V4d { return new V4d(this.x, -1, 1, this.z); }
  get xnnp(): V4d { return new V4d(this.x, -1, -1, 1); }
  get xnxp(): V4d { return new V4d(this.x, -1, this.x, 1); }
  get xnyp(): V4d { return new V4d(this.x, -1, this.y, 1); }
  get xnzp(): V4d { return new V4d(this.x, -1, this.z, 1); }
  get xxpn(): V4d { return new V4d(this.x, this.x, 1, -1); }
  get xxnp(): V4d { return new V4d(this.x, this.x, -1, 1); }
  get xypn(): V4d { return new V4d(this.x, this.y, 1, -1); }
  get xynp(): V4d { return new V4d(this.x, this.y, -1, 1); }
  get xzpn(): V4d { return new V4d(this.x, this.z, 1, -1); }
  get xznp(): V4d { return new V4d(this.x, this.z, -1, 1); }
  get yopn(): V4d { return new V4d(this.y, 0, 1, -1); }
  get yonp(): V4d { return new V4d(this.y, 0, -1, 1); }
  get ypon(): V4d { return new V4d(this.y, 1, 0, -1); }
  get yppn(): V4d { return new V4d(this.y, 1, 1, -1); }
  get ypno(): V4d { return new V4d(this.y, 1, -1, 0); }
  get ypnp(): V4d { return new V4d(this.y, 1, -1, 1); }
  get ypnn(): V4d { return new V4d(this.y, 1, -1, -1); }
  get ypnx(): V4d { return new V4d(this.y, 1, -1, this.x); }
  get ypny(): V4d { return new V4d(this.y, 1, -1, this.y); }
  get ypnz(): V4d { return new V4d(this.y, 1, -1, this.z); }
  get ypxn(): V4d { return new V4d(this.y, 1, this.x, -1); }
  get ypyn(): V4d { return new V4d(this.y, 1, this.y, -1); }
  get ypzn(): V4d { return new V4d(this.y, 1, this.z, -1); }
  get ynop(): V4d { return new V4d(this.y, -1, 0, 1); }
  get ynpo(): V4d { return new V4d(this.y, -1, 1, 0); }
  get ynpp(): V4d { return new V4d(this.y, -1, 1, 1); }
  get ynpn(): V4d { return new V4d(this.y, -1, 1, -1); }
  get ynpx(): V4d { return new V4d(this.y, -1, 1, this.x); }
  get ynpy(): V4d { return new V4d(this.y, -1, 1, this.y); }
  get ynpz(): V4d { return new V4d(this.y, -1, 1, this.z); }
  get ynnp(): V4d { return new V4d(this.y, -1, -1, 1); }
  get ynxp(): V4d { return new V4d(this.y, -1, this.x, 1); }
  get ynyp(): V4d { return new V4d(this.y, -1, this.y, 1); }
  get ynzp(): V4d { return new V4d(this.y, -1, this.z, 1); }
  get yxpn(): V4d { return new V4d(this.y, this.x, 1, -1); }
  get yxnp(): V4d { return new V4d(this.y, this.x, -1, 1); }
  get yypn(): V4d { return new V4d(this.y, this.y, 1, -1); }
  get yynp(): V4d { return new V4d(this.y, this.y, -1, 1); }
  get yzpn(): V4d { return new V4d(this.y, this.z, 1, -1); }
  get yznp(): V4d { return new V4d(this.y, this.z, -1, 1); }
  get zopn(): V4d { return new V4d(this.z, 0, 1, -1); }
  get zonp(): V4d { return new V4d(this.z, 0, -1, 1); }
  get zpon(): V4d { return new V4d(this.z, 1, 0, -1); }
  get zppn(): V4d { return new V4d(this.z, 1, 1, -1); }
  get zpno(): V4d { return new V4d(this.z, 1, -1, 0); }
  get zpnp(): V4d { return new V4d(this.z, 1, -1, 1); }
  get zpnn(): V4d { return new V4d(this.z, 1, -1, -1); }
  get zpnx(): V4d { return new V4d(this.z, 1, -1, this.x); }
  get zpny(): V4d { return new V4d(this.z, 1, -1, this.y); }
  get zpnz(): V4d { return new V4d(this.z, 1, -1, this.z); }
  get zpxn(): V4d { return new V4d(this.z, 1, this.x, -1); }
  get zpyn(): V4d { return new V4d(this.z, 1, this.y, -1); }
  get zpzn(): V4d { return new V4d(this.z, 1, this.z, -1); }
  get znop(): V4d { return new V4d(this.z, -1, 0, 1); }
  get znpo(): V4d { return new V4d(this.z, -1, 1, 0); }
  get znpp(): V4d { return new V4d(this.z, -1, 1, 1); }
  get znpn(): V4d { return new V4d(this.z, -1, 1, -1); }
  get znpx(): V4d { return new V4d(this.z, -1, 1, this.x); }
  get znpy(): V4d { return new V4d(this.z, -1, 1, this.y); }
  get znpz(): V4d { return new V4d(this.z, -1, 1, this.z); }
  get znnp(): V4d { return new V4d(this.z, -1, -1, 1); }
  get znxp(): V4d { return new V4d(this.z, -1, this.x, 1); }
  get znyp(): V4d { return new V4d(this.z, -1, this.y, 1); }
  get znzp(): V4d { return new V4d(this.z, -1, this.z, 1); }
  get zxpn(): V4d { return new V4d(this.z, this.x, 1, -1); }
  get zxnp(): V4d { return new V4d(this.z, this.x, -1, 1); }
  get zypn(): V4d { return new V4d(this.z, this.y, 1, -1); }
  get zynp(): V4d { return new V4d(this.z, this.y, -1, 1); }
  get zzpn(): V4d { return new V4d(this.z, this.z, 1, -1); }
  get zznp(): V4d { return new V4d(this.z, this.z, -1, 1); }
  get size3d(): V3d { return this; }
  get dim(): number { return 3; }
  static get dimension(): number { return 3; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  toV2iInhomo(): V2i { return new V2i(Math.trunc(this.x / this.z), Math.trunc(this.y / this.z)); }
  toV2fInhomo(): V2f { return new V2f(Math.fround(this.x / this.z), Math.fround(this.y / this.z)); }
  toV2dInhomo(): V2d { return new V2d(this.x / this.z, this.y / this.z); }
  toV4iHomo(): V4i { return new V4i(this.x, this.y, this.z, 1); }
  toV4fHomo(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 1); }
  toV4dHomo(): V4d { return new V4d(this.x, this.y, this.z, 1); }
  static fromV3i(v: V3i): V3d { return new V3d(v); }
  static fromV3ui(v: V3ui): V3d { return new V3d(v); }
  static fromV3f(v: V3f): V3d { return new V3d(v); }
  static abs(v: V3d): V3d { return new V3d(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)); }
  static floor(v: V3d): V3d { return new V3d(Math.floor(v.x), Math.floor(v.y), Math.floor(v.z)); }
  static ceiling(v: V3d): V3d { return new V3d(Math.ceil(v.x), Math.ceil(v.y), Math.ceil(v.z)); }
  static round(...a: unknown[]): V3d { return new V3d((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static truncate(v: V3d): V3d { return new V3d(Math.trunc(v.x), Math.trunc(v.y), Math.trunc(v.z)); }
  static acos(v: V3d): V3d { return new V3d(Math.acos(v.x), Math.acos(v.y), Math.acos(v.z)); }
  static acoshb(...a: unknown[]): V3d { return new V3d((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static cos(v: V3d): V3d { return new V3d(Math.cos(v.x), Math.cos(v.y), Math.cos(v.z)); }
  static cosh(v: V3d): V3d { return new V3d(Math.cosh(v.x), Math.cosh(v.y), Math.cosh(v.z)); }
  static asin(v: V3d): V3d { return new V3d(Math.asin(v.x), Math.asin(v.y), Math.asin(v.z)); }
  static asinhb(...a: unknown[]): V3d { return new V3d((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static sin(v: V3d): V3d { return new V3d(Math.sin(v.x), Math.sin(v.y), Math.sin(v.z)); }
  static sinh(v: V3d): V3d { return new V3d(Math.sinh(v.x), Math.sinh(v.y), Math.sinh(v.z)); }
  static atan(v: V3d): V3d { return new V3d(Math.atan(v.x), Math.atan(v.y), Math.atan(v.z)); }
  static atanhb(...a: unknown[]): V3d { return new V3d((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static atan2(...a: unknown[]): V3d { return new V3d((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static tan(v: V3d): V3d { return new V3d(Math.tan(v.x), Math.tan(v.y), Math.tan(v.z)); }
  static tanh(v: V3d): V3d { return new V3d(Math.tanh(v.x), Math.tanh(v.y), Math.tanh(v.z)); }
  static sqrt(v: V3d): V3d { return new V3d(Math.sqrt(v.x), Math.sqrt(v.y), Math.sqrt(v.z)); }
  static cubeRoot(...a: unknown[]): V3d { return new V3d((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static exp(v: V3d): V3d { return new V3d(Math.exp(v.x), Math.exp(v.y), Math.exp(v.z)); }
  static log(v: V3d): V3d { return new V3d(Math.log(v.x), Math.log(v.y), Math.log(v.z)); }
  static logBinary(...a: unknown[]): V3d { return new V3d((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static log10(v: V3d): V3d { return new V3d(Math.log10(v.x), Math.log10(v.y), Math.log10(v.z)); }
  static copySgn(...a: unknown[]): V3d { return new V3d((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static linearInterp(...a: unknown[]): V3d { return new V3d((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static min(...a: unknown[]): V3d { return new V3d((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static max(...a: unknown[]): V3d { return new V3d((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  static saturate(v: V3d): V3d { return new V3d(Math.min(1, Math.max(0, v.x)), Math.min(1, Math.max(0, v.y)), Math.min(1, Math.max(0, v.z))); }
  static divideByInt(...a: unknown[]): V3d { return new V3d((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))), (F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 2)))); }
  set(x: number, y: number, z: number): void { return (this.x = x, this.y = y, this.z = z, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  ceiling(): V3d { return new V3d(Math.ceil(this.x), Math.ceil(this.y), Math.ceil(this.z)); }
  truncate(): V3d { return new V3d(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  frac(): V3d { return new V3d((this.x - Math.floor(this.x)), (this.y - Math.floor(this.y)), (this.z - Math.floor(this.z))); }
  clampWrap(...a: unknown[]): V3d { return new V3d((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  saturate(): V3d { return new V3d(Math.min(1, Math.max(0, this.x)), Math.min(1, Math.max(0, this.y)), Math.min(1, Math.max(0, this.z))); }
  mapToUnitInterval(...a: unknown[]): V3d { return new V3d((F.mapToUnitInterval as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.mapToUnitInterval as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.mapToUnitInterval as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  signumi(...a: unknown[]): V3i { return new V3i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.signumi as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  signum(): V3d { return new V3d(Math.sign(this.x), Math.sign(this.y), Math.sign(this.z)); }
  sqrt(): V3d { return new V3d(Math.sqrt(this.x), Math.sqrt(this.y), Math.sqrt(this.z)); }
  cbrt(): V3d { return new V3d(Math.cbrt(this.x), Math.cbrt(this.y), Math.cbrt(this.z)); }
  square(): V3d { return new V3d((this.x * this.x), (this.y * this.y), (this.z * this.z)); }
  pown(...a: unknown[]): V3d { return new V3d((F.pown as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pown as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pown as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  pow(...a: unknown[]): V3d { return new V3d((F.pow as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.pow as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.pow as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  power(...a: unknown[]): V3d { return new V3d((F.power as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.power as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.power as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  exp(): V3d { return new V3d(Math.exp(this.x), Math.exp(this.y), Math.exp(this.z)); }
  log(base?: number): V3d { return new V3d((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base)), (base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base)), (base === undefined ? Math.log(this.z) : Math.log(this.z) / Math.log(base))); }
  log2(): V3d { return new V3d(Math.log2(this.x), Math.log2(this.y), Math.log2(this.z)); }
  log2Int(...a: unknown[]): V3i { return new V3i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2Int as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  log10(): V3d { return new V3d(Math.log10(this.x), Math.log10(this.y), Math.log10(this.z)); }
  modP(...a: unknown[]): V3d { return new V3d((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.modP as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  powerOfTwo(): V3d { return new V3d(Math.pow(2, this.x), Math.pow(2, this.y), Math.pow(2, this.z)); }
  sin(): V3d { return new V3d(Math.sin(this.x), Math.sin(this.y), Math.sin(this.z)); }
  cos(): V3d { return new V3d(Math.cos(this.x), Math.cos(this.y), Math.cos(this.z)); }
  tan(): V3d { return new V3d(Math.tan(this.x), Math.tan(this.y), Math.tan(this.z)); }
  asin(): V3d { return new V3d(Math.asin(this.x), Math.asin(this.y), Math.asin(this.z)); }
  asinClamped(): V3d { return new V3d(Math.asin(Math.min(1, Math.max(-1, this.x))), Math.asin(Math.min(1, Math.max(-1, this.y))), Math.asin(Math.min(1, Math.max(-1, this.z)))); }
  acos(): V3d { return new V3d(Math.acos(this.x), Math.acos(this.y), Math.acos(this.z)); }
  acosClamped(): V3d { return new V3d(Math.acos(Math.min(1, Math.max(-1, this.x))), Math.acos(Math.min(1, Math.max(-1, this.y))), Math.acos(Math.min(1, Math.max(-1, this.z)))); }
  atan(): V3d { return new V3d(Math.atan(this.x), Math.atan(this.y), Math.atan(this.z)); }
  sinh(): V3d { return new V3d(Math.sinh(this.x), Math.sinh(this.y), Math.sinh(this.z)); }
  cosh(): V3d { return new V3d(Math.cosh(this.x), Math.cosh(this.y), Math.cosh(this.z)); }
  tanh(): V3d { return new V3d(Math.tanh(this.x), Math.tanh(this.y), Math.tanh(this.z)); }
  asinh(): V3d { return new V3d(Math.asinh(this.x), Math.asinh(this.y), Math.asinh(this.z)); }
  acosh(): V3d { return new V3d(Math.acosh(this.x), Math.acosh(this.y), Math.acosh(this.z)); }
  atanh(): V3d { return new V3d(Math.atanh(this.x), Math.atanh(this.y), Math.atanh(this.z)); }
  step(...a: unknown[]): V3d { return new V3d((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  linearstep(...a: unknown[]): V3d { return new V3d((F.linearstep as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.linearstep as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.linearstep as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  smoothstep(...a: unknown[]): V3d { return new V3d((F.smoothstepOf as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.smoothstepOf as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.smoothstepOf as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  invLerp(...a: unknown[]): V3d { return new V3d((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.invLerp as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))); }
  radiansFromDegrees(): V3d { return new V3d((this.x * (Math.PI / 180)), (this.y * (Math.PI / 180)), (this.z * (Math.PI / 180))); }
  radiansFromGons(): V3d { return new V3d((this.x * (Math.PI / 200)), (this.y * (Math.PI / 200)), (this.z * (Math.PI / 200))); }
  degreesFromRadians(): V3d { return new V3d((this.x * (180 / Math.PI)), (this.y * (180 / Math.PI)), (this.z * (180 / Math.PI))); }
  degreesFromGons(): V3d { return new V3d((this.x * 0.9), (this.y * 0.9), (this.z * 0.9)); }
  gonsFromRadians(): V3d { return new V3d((this.x * (200 / Math.PI)), (this.y * (200 / Math.PI)), (this.z * (200 / Math.PI))); }
  gonsFromDegrees(): V3d { return new V3d((this.x / 0.9), (this.y / 0.9), (this.z / 0.9)); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p), 1 / p); }
  distance1(o: V3d): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z); }
  distanceMax(o: V3d): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  distanceMin(o: V3d): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  outer(o: V3d): GenM33d { return GenM33d.fromArray([this.x * o.x, this.x * o.y, this.x * o.z, this.y * o.x, this.y * o.y, this.y * o.z, this.z * o.x, this.z * o.y, this.z * o.z]); }
  allSmaller(o: V3d | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)) && (this.z < (typeof o === "number" ? o : o.z)); }
  anySmaller(o: V3d | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)) || (this.z < (typeof o === "number" ? o : o.z)); }
  allGreater(o: V3d | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)) && (this.z > (typeof o === "number" ? o : o.z)); }
  anyGreater(o: V3d | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)) || (this.z > (typeof o === "number" ? o : o.z)); }
  allSmallerOrEqual(o: V3d | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)) && (this.z <= (typeof o === "number" ? o : o.z)); }
  anySmallerOrEqual(o: V3d | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)) || (this.z <= (typeof o === "number" ? o : o.z)); }
  allGreaterOrEqual(o: V3d | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)) && (this.z >= (typeof o === "number" ? o : o.z)); }
  anyGreaterOrEqual(o: V3d | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)) || (this.z >= (typeof o === "number" ? o : o.z)); }
  allEqual(o: V3d | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)) && (this.z === (typeof o === "number" ? o : o.z)); }
  anyEqual(o: V3d | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)) || (this.z === (typeof o === "number" ? o : o.z)); }
  allDifferent(o: V3d | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)) && (this.z !== (typeof o === "number" ? o : o.z)); }
  anyDifferent(o: V3d | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)) || (this.z !== (typeof o === "number" ? o : o.z)); }
  lexicalCompare(o: V3d): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : this.z < o.z ? -1 : this.z > o.z ? 1 : 0; }
  static { const p = V3d.prototype as any;
    p.clamp = function (this: V3d, a: unknown, b: unknown) { return new V3d((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x), (this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y), (this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z)); };
    p.min = function (this: V3d, ...a: unknown[]) { const all = a.flat(); return new V3d(Math.min(this.x, ...all.map((v) => comp(v, 0))), Math.min(this.y, ...all.map((v) => comp(v, 1))), Math.min(this.z, ...all.map((v) => comp(v, 2)))); };
    p.max = function (this: V3d, ...a: unknown[]) { const all = a.flat(); return new V3d(Math.max(this.x, ...all.map((v) => comp(v, 0))), Math.max(this.y, ...all.map((v) => comp(v, 1))), Math.max(this.z, ...all.map((v) => comp(v, 2)))); };
    p.round = function (this: V3d, digits: number = 0) { return new V3d(F.roundHalfEven(this.x, digits), F.roundHalfEven(this.y, digits), F.roundHalfEven(this.z, digits)); };
    { const own = p.lerp; p.lerp = function (this: V3d, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, a._data[0], b._data[0])) : F.lerpOf(this.x, a._data[0], b._data[0])), (whole ? F.roundHalfEven(F.lerpOf(this.y, a._data[1], b._data[1])) : F.lerpOf(this.y, a._data[1], b._data[1])), (whole ? F.roundHalfEven(F.lerpOf(this.z, a._data[2], b._data[2])) : F.lerpOf(this.z, a._data[2], b._data[2]))); }; }
    { const own = p.distance; p.distance = function (this: V3d, o: V3d, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power) + Math.pow(Math.abs(this.z - o.z), power), 1 / power); }; }
  }
  static "+"(a: V3d, b: V3d): V3d;
  static "+"(a: V3d, b: number): V3d;
  static "+"(a: number, b: V3d): V3d;
  static "+"(a: any, b?: any): V3d {
    if (typeof a === "number") return new V3d(a + b.x, a + b.y, a + b.z);
    if (typeof b === "number") return new V3d(a.x + b, a.y + b, a.z + b);
    return a.add(b);
  }
  static "-"(a: V3d, b: V3d): V3d;
  static "-"(a: V3d, b: number): V3d;
  static "-"(a: number, b: V3d): V3d;
  static "-"(a: V3d): V3d;
  static "-"(a: any, b?: any): V3d {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V3d(a - b.x, a - b.y, a - b.z);
    if (typeof b === "number") return new V3d(a.x - b, a.y - b, a.z - b);
    return a.sub(b);
  }
  static "*"(a: V3d, b: V3d): V3d;
  static "*"(a: V3d, b: number): V3d;
  static "*"(a: number, b: V3d): V3d;
  static "*"(a: any, b?: any): V3d {
    if (typeof a === "number") return new V3d(a * b.x, a * b.y, a * b.z);
    return a.mul(b);
  }
  static "/"(a: V3d, b: V3d): V3d;
  static "/"(a: V3d, b: number): V3d;
  static "/"(a: number, b: V3d): V3d;
  static "/"(a: any, b?: any): V3d {
    if (typeof a === "number") return new V3d(a / b.x, a / b.y, a / b.z);
    return a.div(b);
  }
  static "%"(a: V3d, b: V3d): V3d;
  static "%"(a: V3d, b: number): V3d;
  static "%"(a: number, b: V3d): V3d;
  static "%"(a: any, b?: any): V3d {
    if (typeof a === "number") return new V3d(a % b.x, a % b.y, a % b.z);
    return a.mod(b);
  }
  // </generated>
}

