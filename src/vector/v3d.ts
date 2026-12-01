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
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V2d } from "./v2d.js";
import { V4d } from "./v4d.js";
import { V2i } from "./v2i.js";
import { V2l } from "./v2l.js";
import { V2f } from "./v2f.js";
import { V3i } from "./v3i.js";
import { V3l } from "./v3l.js";
import { V3f } from "./v3f.js";
import { V4i } from "./v4i.js";
import { V4l } from "./v4l.js";
import { V4f } from "./v4f.js";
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
  get xx(): V2d { return new V2d(this.x, this.x); }
  get xy(): V2d { return new V2d(this.x, this.y); }
  get xz(): V2d { return new V2d(this.x, this.z); }
  get xo(): V2d { return new V2d(this.x, 0); }
  get xi(): V2d { return new V2d(this.x, 1); }
  get yx(): V2d { return new V2d(this.y, this.x); }
  get yy(): V2d { return new V2d(this.y, this.y); }
  get yz(): V2d { return new V2d(this.y, this.z); }
  get yo(): V2d { return new V2d(this.y, 0); }
  get yi(): V2d { return new V2d(this.y, 1); }
  get zx(): V2d { return new V2d(this.z, this.x); }
  get zy(): V2d { return new V2d(this.z, this.y); }
  get zz(): V2d { return new V2d(this.z, this.z); }
  get zo(): V2d { return new V2d(this.z, 0); }
  get zi(): V2d { return new V2d(this.z, 1); }
  get ox(): V2d { return new V2d(0, this.x); }
  get oy(): V2d { return new V2d(0, this.y); }
  get oz(): V2d { return new V2d(0, this.z); }
  get ix(): V2d { return new V2d(1, this.x); }
  get iy(): V2d { return new V2d(1, this.y); }
  get iz(): V2d { return new V2d(1, this.z); }
  get xn(): V2d { return new V2d(this.x, -1); }
  get yn(): V2d { return new V2d(this.y, -1); }
  get zn(): V2d { return new V2d(this.z, -1); }
  get nx(): V2d { return new V2d(-1, this.x); }
  get ny(): V2d { return new V2d(-1, this.y); }
  get nz(): V2d { return new V2d(-1, this.z); }
  get xxx(): V3d { return new V3d(this.x, this.x, this.x); }
  get xxy(): V3d { return new V3d(this.x, this.x, this.y); }
  get xxz(): V3d { return new V3d(this.x, this.x, this.z); }
  get xxo(): V3d { return new V3d(this.x, this.x, 0); }
  get xxi(): V3d { return new V3d(this.x, this.x, 1); }
  get xyx(): V3d { return new V3d(this.x, this.y, this.x); }
  get xyy(): V3d { return new V3d(this.x, this.y, this.y); }
  get xyz(): V3d { return new V3d(this.x, this.y, this.z); }
  get xyo(): V3d { return new V3d(this.x, this.y, 0); }
  get xyi(): V3d { return new V3d(this.x, this.y, 1); }
  get xzx(): V3d { return new V3d(this.x, this.z, this.x); }
  get xzy(): V3d { return new V3d(this.x, this.z, this.y); }
  get xzz(): V3d { return new V3d(this.x, this.z, this.z); }
  get xzo(): V3d { return new V3d(this.x, this.z, 0); }
  get xzi(): V3d { return new V3d(this.x, this.z, 1); }
  get xox(): V3d { return new V3d(this.x, 0, this.x); }
  get xoy(): V3d { return new V3d(this.x, 0, this.y); }
  get xoz(): V3d { return new V3d(this.x, 0, this.z); }
  get xoo(): V3d { return new V3d(this.x, 0, 0); }
  get xoi(): V3d { return new V3d(this.x, 0, 1); }
  get xix(): V3d { return new V3d(this.x, 1, this.x); }
  get xiy(): V3d { return new V3d(this.x, 1, this.y); }
  get xiz(): V3d { return new V3d(this.x, 1, this.z); }
  get xio(): V3d { return new V3d(this.x, 1, 0); }
  get xii(): V3d { return new V3d(this.x, 1, 1); }
  get yxx(): V3d { return new V3d(this.y, this.x, this.x); }
  get yxy(): V3d { return new V3d(this.y, this.x, this.y); }
  get yxz(): V3d { return new V3d(this.y, this.x, this.z); }
  get yxo(): V3d { return new V3d(this.y, this.x, 0); }
  get yxi(): V3d { return new V3d(this.y, this.x, 1); }
  get yyx(): V3d { return new V3d(this.y, this.y, this.x); }
  get yyy(): V3d { return new V3d(this.y, this.y, this.y); }
  get yyz(): V3d { return new V3d(this.y, this.y, this.z); }
  get yyo(): V3d { return new V3d(this.y, this.y, 0); }
  get yyi(): V3d { return new V3d(this.y, this.y, 1); }
  get yzx(): V3d { return new V3d(this.y, this.z, this.x); }
  get yzy(): V3d { return new V3d(this.y, this.z, this.y); }
  get yzz(): V3d { return new V3d(this.y, this.z, this.z); }
  get yzo(): V3d { return new V3d(this.y, this.z, 0); }
  get yzi(): V3d { return new V3d(this.y, this.z, 1); }
  get yox(): V3d { return new V3d(this.y, 0, this.x); }
  get yoy(): V3d { return new V3d(this.y, 0, this.y); }
  get yoz(): V3d { return new V3d(this.y, 0, this.z); }
  get yoo(): V3d { return new V3d(this.y, 0, 0); }
  get yoi(): V3d { return new V3d(this.y, 0, 1); }
  get yix(): V3d { return new V3d(this.y, 1, this.x); }
  get yiy(): V3d { return new V3d(this.y, 1, this.y); }
  get yiz(): V3d { return new V3d(this.y, 1, this.z); }
  get yio(): V3d { return new V3d(this.y, 1, 0); }
  get yii(): V3d { return new V3d(this.y, 1, 1); }
  get zxx(): V3d { return new V3d(this.z, this.x, this.x); }
  get zxy(): V3d { return new V3d(this.z, this.x, this.y); }
  get zxz(): V3d { return new V3d(this.z, this.x, this.z); }
  get zxo(): V3d { return new V3d(this.z, this.x, 0); }
  get zxi(): V3d { return new V3d(this.z, this.x, 1); }
  get zyx(): V3d { return new V3d(this.z, this.y, this.x); }
  get zyy(): V3d { return new V3d(this.z, this.y, this.y); }
  get zyz(): V3d { return new V3d(this.z, this.y, this.z); }
  get zyo(): V3d { return new V3d(this.z, this.y, 0); }
  get zyi(): V3d { return new V3d(this.z, this.y, 1); }
  get zzx(): V3d { return new V3d(this.z, this.z, this.x); }
  get zzy(): V3d { return new V3d(this.z, this.z, this.y); }
  get zzz(): V3d { return new V3d(this.z, this.z, this.z); }
  get zzo(): V3d { return new V3d(this.z, this.z, 0); }
  get zzi(): V3d { return new V3d(this.z, this.z, 1); }
  get zox(): V3d { return new V3d(this.z, 0, this.x); }
  get zoy(): V3d { return new V3d(this.z, 0, this.y); }
  get zoz(): V3d { return new V3d(this.z, 0, this.z); }
  get zoo(): V3d { return new V3d(this.z, 0, 0); }
  get zoi(): V3d { return new V3d(this.z, 0, 1); }
  get zix(): V3d { return new V3d(this.z, 1, this.x); }
  get ziy(): V3d { return new V3d(this.z, 1, this.y); }
  get ziz(): V3d { return new V3d(this.z, 1, this.z); }
  get zio(): V3d { return new V3d(this.z, 1, 0); }
  get zii(): V3d { return new V3d(this.z, 1, 1); }
  get oxx(): V3d { return new V3d(0, this.x, this.x); }
  get oxy(): V3d { return new V3d(0, this.x, this.y); }
  get oxz(): V3d { return new V3d(0, this.x, this.z); }
  get oxo(): V3d { return new V3d(0, this.x, 0); }
  get oxi(): V3d { return new V3d(0, this.x, 1); }
  get oyx(): V3d { return new V3d(0, this.y, this.x); }
  get oyy(): V3d { return new V3d(0, this.y, this.y); }
  get oyz(): V3d { return new V3d(0, this.y, this.z); }
  get oyo(): V3d { return new V3d(0, this.y, 0); }
  get oyi(): V3d { return new V3d(0, this.y, 1); }
  get ozx(): V3d { return new V3d(0, this.z, this.x); }
  get ozy(): V3d { return new V3d(0, this.z, this.y); }
  get ozz(): V3d { return new V3d(0, this.z, this.z); }
  get ozo(): V3d { return new V3d(0, this.z, 0); }
  get ozi(): V3d { return new V3d(0, this.z, 1); }
  get oox(): V3d { return new V3d(0, 0, this.x); }
  get ooy(): V3d { return new V3d(0, 0, this.y); }
  get ooz(): V3d { return new V3d(0, 0, this.z); }
  get oix(): V3d { return new V3d(0, 1, this.x); }
  get oiy(): V3d { return new V3d(0, 1, this.y); }
  get oiz(): V3d { return new V3d(0, 1, this.z); }
  get ixx(): V3d { return new V3d(1, this.x, this.x); }
  get ixy(): V3d { return new V3d(1, this.x, this.y); }
  get ixz(): V3d { return new V3d(1, this.x, this.z); }
  get ixo(): V3d { return new V3d(1, this.x, 0); }
  get ixi(): V3d { return new V3d(1, this.x, 1); }
  get iyx(): V3d { return new V3d(1, this.y, this.x); }
  get iyy(): V3d { return new V3d(1, this.y, this.y); }
  get iyz(): V3d { return new V3d(1, this.y, this.z); }
  get iyo(): V3d { return new V3d(1, this.y, 0); }
  get iyi(): V3d { return new V3d(1, this.y, 1); }
  get izx(): V3d { return new V3d(1, this.z, this.x); }
  get izy(): V3d { return new V3d(1, this.z, this.y); }
  get izz(): V3d { return new V3d(1, this.z, this.z); }
  get izo(): V3d { return new V3d(1, this.z, 0); }
  get izi(): V3d { return new V3d(1, this.z, 1); }
  get iox(): V3d { return new V3d(1, 0, this.x); }
  get ioy(): V3d { return new V3d(1, 0, this.y); }
  get ioz(): V3d { return new V3d(1, 0, this.z); }
  get iix(): V3d { return new V3d(1, 1, this.x); }
  get iiy(): V3d { return new V3d(1, 1, this.y); }
  get iiz(): V3d { return new V3d(1, 1, this.z); }
  get xxn(): V3d { return new V3d(this.x, this.x, -1); }
  get xyn(): V3d { return new V3d(this.x, this.y, -1); }
  get xzn(): V3d { return new V3d(this.x, this.z, -1); }
  get xnx(): V3d { return new V3d(this.x, -1, this.x); }
  get xny(): V3d { return new V3d(this.x, -1, this.y); }
  get xnz(): V3d { return new V3d(this.x, -1, this.z); }
  get xnn(): V3d { return new V3d(this.x, -1, -1); }
  get xno(): V3d { return new V3d(this.x, -1, 0); }
  get xnp(): V3d { return new V3d(this.x, -1, 1); }
  get xon(): V3d { return new V3d(this.x, 0, -1); }
  get xpn(): V3d { return new V3d(this.x, 1, -1); }
  get yxn(): V3d { return new V3d(this.y, this.x, -1); }
  get yyn(): V3d { return new V3d(this.y, this.y, -1); }
  get yzn(): V3d { return new V3d(this.y, this.z, -1); }
  get ynx(): V3d { return new V3d(this.y, -1, this.x); }
  get yny(): V3d { return new V3d(this.y, -1, this.y); }
  get ynz(): V3d { return new V3d(this.y, -1, this.z); }
  get ynn(): V3d { return new V3d(this.y, -1, -1); }
  get yno(): V3d { return new V3d(this.y, -1, 0); }
  get ynp(): V3d { return new V3d(this.y, -1, 1); }
  get yon(): V3d { return new V3d(this.y, 0, -1); }
  get ypn(): V3d { return new V3d(this.y, 1, -1); }
  get zxn(): V3d { return new V3d(this.z, this.x, -1); }
  get zyn(): V3d { return new V3d(this.z, this.y, -1); }
  get zzn(): V3d { return new V3d(this.z, this.z, -1); }
  get znx(): V3d { return new V3d(this.z, -1, this.x); }
  get zny(): V3d { return new V3d(this.z, -1, this.y); }
  get znz(): V3d { return new V3d(this.z, -1, this.z); }
  get znn(): V3d { return new V3d(this.z, -1, -1); }
  get zno(): V3d { return new V3d(this.z, -1, 0); }
  get znp(): V3d { return new V3d(this.z, -1, 1); }
  get zon(): V3d { return new V3d(this.z, 0, -1); }
  get zpn(): V3d { return new V3d(this.z, 1, -1); }
  get nxx(): V3d { return new V3d(-1, this.x, this.x); }
  get nxy(): V3d { return new V3d(-1, this.x, this.y); }
  get nxz(): V3d { return new V3d(-1, this.x, this.z); }
  get nxn(): V3d { return new V3d(-1, this.x, -1); }
  get nxo(): V3d { return new V3d(-1, this.x, 0); }
  get nxp(): V3d { return new V3d(-1, this.x, 1); }
  get nyx(): V3d { return new V3d(-1, this.y, this.x); }
  get nyy(): V3d { return new V3d(-1, this.y, this.y); }
  get nyz(): V3d { return new V3d(-1, this.y, this.z); }
  get nyn(): V3d { return new V3d(-1, this.y, -1); }
  get nyo(): V3d { return new V3d(-1, this.y, 0); }
  get nyp(): V3d { return new V3d(-1, this.y, 1); }
  get nzx(): V3d { return new V3d(-1, this.z, this.x); }
  get nzy(): V3d { return new V3d(-1, this.z, this.y); }
  get nzz(): V3d { return new V3d(-1, this.z, this.z); }
  get nzn(): V3d { return new V3d(-1, this.z, -1); }
  get nzo(): V3d { return new V3d(-1, this.z, 0); }
  get nzp(): V3d { return new V3d(-1, this.z, 1); }
  get nnx(): V3d { return new V3d(-1, -1, this.x); }
  get nny(): V3d { return new V3d(-1, -1, this.y); }
  get nnz(): V3d { return new V3d(-1, -1, this.z); }
  get nox(): V3d { return new V3d(-1, 0, this.x); }
  get noy(): V3d { return new V3d(-1, 0, this.y); }
  get noz(): V3d { return new V3d(-1, 0, this.z); }
  get npx(): V3d { return new V3d(-1, 1, this.x); }
  get npy(): V3d { return new V3d(-1, 1, this.y); }
  get npz(): V3d { return new V3d(-1, 1, this.z); }
  get oxn(): V3d { return new V3d(0, this.x, -1); }
  get oyn(): V3d { return new V3d(0, this.y, -1); }
  get ozn(): V3d { return new V3d(0, this.z, -1); }
  get onx(): V3d { return new V3d(0, -1, this.x); }
  get ony(): V3d { return new V3d(0, -1, this.y); }
  get onz(): V3d { return new V3d(0, -1, this.z); }
  get pxn(): V3d { return new V3d(1, this.x, -1); }
  get pyn(): V3d { return new V3d(1, this.y, -1); }
  get pzn(): V3d { return new V3d(1, this.z, -1); }
  get pnx(): V3d { return new V3d(1, -1, this.x); }
  get pny(): V3d { return new V3d(1, -1, this.y); }
  get pnz(): V3d { return new V3d(1, -1, this.z); }
  get xxxx(): V4d { return new V4d(this.x, this.x, this.x, this.x); }
  get xxxy(): V4d { return new V4d(this.x, this.x, this.x, this.y); }
  get xxxz(): V4d { return new V4d(this.x, this.x, this.x, this.z); }
  get xxxo(): V4d { return new V4d(this.x, this.x, this.x, 0); }
  get xxxi(): V4d { return new V4d(this.x, this.x, this.x, 1); }
  get xxyx(): V4d { return new V4d(this.x, this.x, this.y, this.x); }
  get xxyy(): V4d { return new V4d(this.x, this.x, this.y, this.y); }
  get xxyz(): V4d { return new V4d(this.x, this.x, this.y, this.z); }
  get xxyo(): V4d { return new V4d(this.x, this.x, this.y, 0); }
  get xxyi(): V4d { return new V4d(this.x, this.x, this.y, 1); }
  get xxzx(): V4d { return new V4d(this.x, this.x, this.z, this.x); }
  get xxzy(): V4d { return new V4d(this.x, this.x, this.z, this.y); }
  get xxzz(): V4d { return new V4d(this.x, this.x, this.z, this.z); }
  get xxzo(): V4d { return new V4d(this.x, this.x, this.z, 0); }
  get xxzi(): V4d { return new V4d(this.x, this.x, this.z, 1); }
  get xxox(): V4d { return new V4d(this.x, this.x, 0, this.x); }
  get xxoy(): V4d { return new V4d(this.x, this.x, 0, this.y); }
  get xxoz(): V4d { return new V4d(this.x, this.x, 0, this.z); }
  get xxoo(): V4d { return new V4d(this.x, this.x, 0, 0); }
  get xxoi(): V4d { return new V4d(this.x, this.x, 0, 1); }
  get xxix(): V4d { return new V4d(this.x, this.x, 1, this.x); }
  get xxiy(): V4d { return new V4d(this.x, this.x, 1, this.y); }
  get xxiz(): V4d { return new V4d(this.x, this.x, 1, this.z); }
  get xxio(): V4d { return new V4d(this.x, this.x, 1, 0); }
  get xxii(): V4d { return new V4d(this.x, this.x, 1, 1); }
  get xyxx(): V4d { return new V4d(this.x, this.y, this.x, this.x); }
  get xyxy(): V4d { return new V4d(this.x, this.y, this.x, this.y); }
  get xyxz(): V4d { return new V4d(this.x, this.y, this.x, this.z); }
  get xyxo(): V4d { return new V4d(this.x, this.y, this.x, 0); }
  get xyxi(): V4d { return new V4d(this.x, this.y, this.x, 1); }
  get xyyx(): V4d { return new V4d(this.x, this.y, this.y, this.x); }
  get xyyy(): V4d { return new V4d(this.x, this.y, this.y, this.y); }
  get xyyz(): V4d { return new V4d(this.x, this.y, this.y, this.z); }
  get xyyo(): V4d { return new V4d(this.x, this.y, this.y, 0); }
  get xyyi(): V4d { return new V4d(this.x, this.y, this.y, 1); }
  get xyzx(): V4d { return new V4d(this.x, this.y, this.z, this.x); }
  get xyzy(): V4d { return new V4d(this.x, this.y, this.z, this.y); }
  get xyzz(): V4d { return new V4d(this.x, this.y, this.z, this.z); }
  get xyzo(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  get xyzi(): V4d { return new V4d(this.x, this.y, this.z, 1); }
  get xyox(): V4d { return new V4d(this.x, this.y, 0, this.x); }
  get xyoy(): V4d { return new V4d(this.x, this.y, 0, this.y); }
  get xyoz(): V4d { return new V4d(this.x, this.y, 0, this.z); }
  get xyoo(): V4d { return new V4d(this.x, this.y, 0, 0); }
  get xyoi(): V4d { return new V4d(this.x, this.y, 0, 1); }
  get xyix(): V4d { return new V4d(this.x, this.y, 1, this.x); }
  get xyiy(): V4d { return new V4d(this.x, this.y, 1, this.y); }
  get xyiz(): V4d { return new V4d(this.x, this.y, 1, this.z); }
  get xyio(): V4d { return new V4d(this.x, this.y, 1, 0); }
  get xyii(): V4d { return new V4d(this.x, this.y, 1, 1); }
  get xzxx(): V4d { return new V4d(this.x, this.z, this.x, this.x); }
  get xzxy(): V4d { return new V4d(this.x, this.z, this.x, this.y); }
  get xzxz(): V4d { return new V4d(this.x, this.z, this.x, this.z); }
  get xzxo(): V4d { return new V4d(this.x, this.z, this.x, 0); }
  get xzxi(): V4d { return new V4d(this.x, this.z, this.x, 1); }
  get xzyx(): V4d { return new V4d(this.x, this.z, this.y, this.x); }
  get xzyy(): V4d { return new V4d(this.x, this.z, this.y, this.y); }
  get xzyz(): V4d { return new V4d(this.x, this.z, this.y, this.z); }
  get xzyo(): V4d { return new V4d(this.x, this.z, this.y, 0); }
  get xzyi(): V4d { return new V4d(this.x, this.z, this.y, 1); }
  get xzzx(): V4d { return new V4d(this.x, this.z, this.z, this.x); }
  get xzzy(): V4d { return new V4d(this.x, this.z, this.z, this.y); }
  get xzzz(): V4d { return new V4d(this.x, this.z, this.z, this.z); }
  get xzzo(): V4d { return new V4d(this.x, this.z, this.z, 0); }
  get xzzi(): V4d { return new V4d(this.x, this.z, this.z, 1); }
  get xzox(): V4d { return new V4d(this.x, this.z, 0, this.x); }
  get xzoy(): V4d { return new V4d(this.x, this.z, 0, this.y); }
  get xzoz(): V4d { return new V4d(this.x, this.z, 0, this.z); }
  get xzoo(): V4d { return new V4d(this.x, this.z, 0, 0); }
  get xzoi(): V4d { return new V4d(this.x, this.z, 0, 1); }
  get xzix(): V4d { return new V4d(this.x, this.z, 1, this.x); }
  get xziy(): V4d { return new V4d(this.x, this.z, 1, this.y); }
  get xziz(): V4d { return new V4d(this.x, this.z, 1, this.z); }
  get xzio(): V4d { return new V4d(this.x, this.z, 1, 0); }
  get xzii(): V4d { return new V4d(this.x, this.z, 1, 1); }
  get xoxx(): V4d { return new V4d(this.x, 0, this.x, this.x); }
  get xoxy(): V4d { return new V4d(this.x, 0, this.x, this.y); }
  get xoxz(): V4d { return new V4d(this.x, 0, this.x, this.z); }
  get xoxo(): V4d { return new V4d(this.x, 0, this.x, 0); }
  get xoxi(): V4d { return new V4d(this.x, 0, this.x, 1); }
  get xoyx(): V4d { return new V4d(this.x, 0, this.y, this.x); }
  get xoyy(): V4d { return new V4d(this.x, 0, this.y, this.y); }
  get xoyz(): V4d { return new V4d(this.x, 0, this.y, this.z); }
  get xoyo(): V4d { return new V4d(this.x, 0, this.y, 0); }
  get xoyi(): V4d { return new V4d(this.x, 0, this.y, 1); }
  get xozx(): V4d { return new V4d(this.x, 0, this.z, this.x); }
  get xozy(): V4d { return new V4d(this.x, 0, this.z, this.y); }
  get xozz(): V4d { return new V4d(this.x, 0, this.z, this.z); }
  get xozo(): V4d { return new V4d(this.x, 0, this.z, 0); }
  get xozi(): V4d { return new V4d(this.x, 0, this.z, 1); }
  get xoox(): V4d { return new V4d(this.x, 0, 0, this.x); }
  get xooy(): V4d { return new V4d(this.x, 0, 0, this.y); }
  get xooz(): V4d { return new V4d(this.x, 0, 0, this.z); }
  get xooo(): V4d { return new V4d(this.x, 0, 0, 0); }
  get xooi(): V4d { return new V4d(this.x, 0, 0, 1); }
  get xoix(): V4d { return new V4d(this.x, 0, 1, this.x); }
  get xoiy(): V4d { return new V4d(this.x, 0, 1, this.y); }
  get xoiz(): V4d { return new V4d(this.x, 0, 1, this.z); }
  get xoio(): V4d { return new V4d(this.x, 0, 1, 0); }
  get xoii(): V4d { return new V4d(this.x, 0, 1, 1); }
  get xixx(): V4d { return new V4d(this.x, 1, this.x, this.x); }
  get xixy(): V4d { return new V4d(this.x, 1, this.x, this.y); }
  get xixz(): V4d { return new V4d(this.x, 1, this.x, this.z); }
  get xixo(): V4d { return new V4d(this.x, 1, this.x, 0); }
  get xixi(): V4d { return new V4d(this.x, 1, this.x, 1); }
  get xiyx(): V4d { return new V4d(this.x, 1, this.y, this.x); }
  get xiyy(): V4d { return new V4d(this.x, 1, this.y, this.y); }
  get xiyz(): V4d { return new V4d(this.x, 1, this.y, this.z); }
  get xiyo(): V4d { return new V4d(this.x, 1, this.y, 0); }
  get xiyi(): V4d { return new V4d(this.x, 1, this.y, 1); }
  get xizx(): V4d { return new V4d(this.x, 1, this.z, this.x); }
  get xizy(): V4d { return new V4d(this.x, 1, this.z, this.y); }
  get xizz(): V4d { return new V4d(this.x, 1, this.z, this.z); }
  get xizo(): V4d { return new V4d(this.x, 1, this.z, 0); }
  get xizi(): V4d { return new V4d(this.x, 1, this.z, 1); }
  get xiox(): V4d { return new V4d(this.x, 1, 0, this.x); }
  get xioy(): V4d { return new V4d(this.x, 1, 0, this.y); }
  get xioz(): V4d { return new V4d(this.x, 1, 0, this.z); }
  get xioo(): V4d { return new V4d(this.x, 1, 0, 0); }
  get xioi(): V4d { return new V4d(this.x, 1, 0, 1); }
  get xiix(): V4d { return new V4d(this.x, 1, 1, this.x); }
  get xiiy(): V4d { return new V4d(this.x, 1, 1, this.y); }
  get xiiz(): V4d { return new V4d(this.x, 1, 1, this.z); }
  get xiio(): V4d { return new V4d(this.x, 1, 1, 0); }
  get xiii(): V4d { return new V4d(this.x, 1, 1, 1); }
  get yxxx(): V4d { return new V4d(this.y, this.x, this.x, this.x); }
  get yxxy(): V4d { return new V4d(this.y, this.x, this.x, this.y); }
  get yxxz(): V4d { return new V4d(this.y, this.x, this.x, this.z); }
  get yxxo(): V4d { return new V4d(this.y, this.x, this.x, 0); }
  get yxxi(): V4d { return new V4d(this.y, this.x, this.x, 1); }
  get yxyx(): V4d { return new V4d(this.y, this.x, this.y, this.x); }
  get yxyy(): V4d { return new V4d(this.y, this.x, this.y, this.y); }
  get yxyz(): V4d { return new V4d(this.y, this.x, this.y, this.z); }
  get yxyo(): V4d { return new V4d(this.y, this.x, this.y, 0); }
  get yxyi(): V4d { return new V4d(this.y, this.x, this.y, 1); }
  get yxzx(): V4d { return new V4d(this.y, this.x, this.z, this.x); }
  get yxzy(): V4d { return new V4d(this.y, this.x, this.z, this.y); }
  get yxzz(): V4d { return new V4d(this.y, this.x, this.z, this.z); }
  get yxzo(): V4d { return new V4d(this.y, this.x, this.z, 0); }
  get yxzi(): V4d { return new V4d(this.y, this.x, this.z, 1); }
  get yxox(): V4d { return new V4d(this.y, this.x, 0, this.x); }
  get yxoy(): V4d { return new V4d(this.y, this.x, 0, this.y); }
  get yxoz(): V4d { return new V4d(this.y, this.x, 0, this.z); }
  get yxoo(): V4d { return new V4d(this.y, this.x, 0, 0); }
  get yxoi(): V4d { return new V4d(this.y, this.x, 0, 1); }
  get yxix(): V4d { return new V4d(this.y, this.x, 1, this.x); }
  get yxiy(): V4d { return new V4d(this.y, this.x, 1, this.y); }
  get yxiz(): V4d { return new V4d(this.y, this.x, 1, this.z); }
  get yxio(): V4d { return new V4d(this.y, this.x, 1, 0); }
  get yxii(): V4d { return new V4d(this.y, this.x, 1, 1); }
  get yyxx(): V4d { return new V4d(this.y, this.y, this.x, this.x); }
  get yyxy(): V4d { return new V4d(this.y, this.y, this.x, this.y); }
  get yyxz(): V4d { return new V4d(this.y, this.y, this.x, this.z); }
  get yyxo(): V4d { return new V4d(this.y, this.y, this.x, 0); }
  get yyxi(): V4d { return new V4d(this.y, this.y, this.x, 1); }
  get yyyx(): V4d { return new V4d(this.y, this.y, this.y, this.x); }
  get yyyy(): V4d { return new V4d(this.y, this.y, this.y, this.y); }
  get yyyz(): V4d { return new V4d(this.y, this.y, this.y, this.z); }
  get yyyo(): V4d { return new V4d(this.y, this.y, this.y, 0); }
  get yyyi(): V4d { return new V4d(this.y, this.y, this.y, 1); }
  get yyzx(): V4d { return new V4d(this.y, this.y, this.z, this.x); }
  get yyzy(): V4d { return new V4d(this.y, this.y, this.z, this.y); }
  get yyzz(): V4d { return new V4d(this.y, this.y, this.z, this.z); }
  get yyzo(): V4d { return new V4d(this.y, this.y, this.z, 0); }
  get yyzi(): V4d { return new V4d(this.y, this.y, this.z, 1); }
  get yyox(): V4d { return new V4d(this.y, this.y, 0, this.x); }
  get yyoy(): V4d { return new V4d(this.y, this.y, 0, this.y); }
  get yyoz(): V4d { return new V4d(this.y, this.y, 0, this.z); }
  get yyoo(): V4d { return new V4d(this.y, this.y, 0, 0); }
  get yyoi(): V4d { return new V4d(this.y, this.y, 0, 1); }
  get yyix(): V4d { return new V4d(this.y, this.y, 1, this.x); }
  get yyiy(): V4d { return new V4d(this.y, this.y, 1, this.y); }
  get yyiz(): V4d { return new V4d(this.y, this.y, 1, this.z); }
  get yyio(): V4d { return new V4d(this.y, this.y, 1, 0); }
  get yyii(): V4d { return new V4d(this.y, this.y, 1, 1); }
  get yzxx(): V4d { return new V4d(this.y, this.z, this.x, this.x); }
  get yzxy(): V4d { return new V4d(this.y, this.z, this.x, this.y); }
  get yzxz(): V4d { return new V4d(this.y, this.z, this.x, this.z); }
  get yzxo(): V4d { return new V4d(this.y, this.z, this.x, 0); }
  get yzxi(): V4d { return new V4d(this.y, this.z, this.x, 1); }
  get yzyx(): V4d { return new V4d(this.y, this.z, this.y, this.x); }
  get yzyy(): V4d { return new V4d(this.y, this.z, this.y, this.y); }
  get yzyz(): V4d { return new V4d(this.y, this.z, this.y, this.z); }
  get yzyo(): V4d { return new V4d(this.y, this.z, this.y, 0); }
  get yzyi(): V4d { return new V4d(this.y, this.z, this.y, 1); }
  get yzzx(): V4d { return new V4d(this.y, this.z, this.z, this.x); }
  get yzzy(): V4d { return new V4d(this.y, this.z, this.z, this.y); }
  get yzzz(): V4d { return new V4d(this.y, this.z, this.z, this.z); }
  get yzzo(): V4d { return new V4d(this.y, this.z, this.z, 0); }
  get yzzi(): V4d { return new V4d(this.y, this.z, this.z, 1); }
  get yzox(): V4d { return new V4d(this.y, this.z, 0, this.x); }
  get yzoy(): V4d { return new V4d(this.y, this.z, 0, this.y); }
  get yzoz(): V4d { return new V4d(this.y, this.z, 0, this.z); }
  get yzoo(): V4d { return new V4d(this.y, this.z, 0, 0); }
  get yzoi(): V4d { return new V4d(this.y, this.z, 0, 1); }
  get yzix(): V4d { return new V4d(this.y, this.z, 1, this.x); }
  get yziy(): V4d { return new V4d(this.y, this.z, 1, this.y); }
  get yziz(): V4d { return new V4d(this.y, this.z, 1, this.z); }
  get yzio(): V4d { return new V4d(this.y, this.z, 1, 0); }
  get yzii(): V4d { return new V4d(this.y, this.z, 1, 1); }
  get yoxx(): V4d { return new V4d(this.y, 0, this.x, this.x); }
  get yoxy(): V4d { return new V4d(this.y, 0, this.x, this.y); }
  get yoxz(): V4d { return new V4d(this.y, 0, this.x, this.z); }
  get yoxo(): V4d { return new V4d(this.y, 0, this.x, 0); }
  get yoxi(): V4d { return new V4d(this.y, 0, this.x, 1); }
  get yoyx(): V4d { return new V4d(this.y, 0, this.y, this.x); }
  get yoyy(): V4d { return new V4d(this.y, 0, this.y, this.y); }
  get yoyz(): V4d { return new V4d(this.y, 0, this.y, this.z); }
  get yoyo(): V4d { return new V4d(this.y, 0, this.y, 0); }
  get yoyi(): V4d { return new V4d(this.y, 0, this.y, 1); }
  get yozx(): V4d { return new V4d(this.y, 0, this.z, this.x); }
  get yozy(): V4d { return new V4d(this.y, 0, this.z, this.y); }
  get yozz(): V4d { return new V4d(this.y, 0, this.z, this.z); }
  get yozo(): V4d { return new V4d(this.y, 0, this.z, 0); }
  get yozi(): V4d { return new V4d(this.y, 0, this.z, 1); }
  get yoox(): V4d { return new V4d(this.y, 0, 0, this.x); }
  get yooy(): V4d { return new V4d(this.y, 0, 0, this.y); }
  get yooz(): V4d { return new V4d(this.y, 0, 0, this.z); }
  get yooo(): V4d { return new V4d(this.y, 0, 0, 0); }
  get yooi(): V4d { return new V4d(this.y, 0, 0, 1); }
  get yoix(): V4d { return new V4d(this.y, 0, 1, this.x); }
  get yoiy(): V4d { return new V4d(this.y, 0, 1, this.y); }
  get yoiz(): V4d { return new V4d(this.y, 0, 1, this.z); }
  get yoio(): V4d { return new V4d(this.y, 0, 1, 0); }
  get yoii(): V4d { return new V4d(this.y, 0, 1, 1); }
  get yixx(): V4d { return new V4d(this.y, 1, this.x, this.x); }
  get yixy(): V4d { return new V4d(this.y, 1, this.x, this.y); }
  get yixz(): V4d { return new V4d(this.y, 1, this.x, this.z); }
  get yixo(): V4d { return new V4d(this.y, 1, this.x, 0); }
  get yixi(): V4d { return new V4d(this.y, 1, this.x, 1); }
  get yiyx(): V4d { return new V4d(this.y, 1, this.y, this.x); }
  get yiyy(): V4d { return new V4d(this.y, 1, this.y, this.y); }
  get yiyz(): V4d { return new V4d(this.y, 1, this.y, this.z); }
  get yiyo(): V4d { return new V4d(this.y, 1, this.y, 0); }
  get yiyi(): V4d { return new V4d(this.y, 1, this.y, 1); }
  get yizx(): V4d { return new V4d(this.y, 1, this.z, this.x); }
  get yizy(): V4d { return new V4d(this.y, 1, this.z, this.y); }
  get yizz(): V4d { return new V4d(this.y, 1, this.z, this.z); }
  get yizo(): V4d { return new V4d(this.y, 1, this.z, 0); }
  get yizi(): V4d { return new V4d(this.y, 1, this.z, 1); }
  get yiox(): V4d { return new V4d(this.y, 1, 0, this.x); }
  get yioy(): V4d { return new V4d(this.y, 1, 0, this.y); }
  get yioz(): V4d { return new V4d(this.y, 1, 0, this.z); }
  get yioo(): V4d { return new V4d(this.y, 1, 0, 0); }
  get yioi(): V4d { return new V4d(this.y, 1, 0, 1); }
  get yiix(): V4d { return new V4d(this.y, 1, 1, this.x); }
  get yiiy(): V4d { return new V4d(this.y, 1, 1, this.y); }
  get yiiz(): V4d { return new V4d(this.y, 1, 1, this.z); }
  get yiio(): V4d { return new V4d(this.y, 1, 1, 0); }
  get yiii(): V4d { return new V4d(this.y, 1, 1, 1); }
  get zxxx(): V4d { return new V4d(this.z, this.x, this.x, this.x); }
  get zxxy(): V4d { return new V4d(this.z, this.x, this.x, this.y); }
  get zxxz(): V4d { return new V4d(this.z, this.x, this.x, this.z); }
  get zxxo(): V4d { return new V4d(this.z, this.x, this.x, 0); }
  get zxxi(): V4d { return new V4d(this.z, this.x, this.x, 1); }
  get zxyx(): V4d { return new V4d(this.z, this.x, this.y, this.x); }
  get zxyy(): V4d { return new V4d(this.z, this.x, this.y, this.y); }
  get zxyz(): V4d { return new V4d(this.z, this.x, this.y, this.z); }
  get zxyo(): V4d { return new V4d(this.z, this.x, this.y, 0); }
  get zxyi(): V4d { return new V4d(this.z, this.x, this.y, 1); }
  get zxzx(): V4d { return new V4d(this.z, this.x, this.z, this.x); }
  get zxzy(): V4d { return new V4d(this.z, this.x, this.z, this.y); }
  get zxzz(): V4d { return new V4d(this.z, this.x, this.z, this.z); }
  get zxzo(): V4d { return new V4d(this.z, this.x, this.z, 0); }
  get zxzi(): V4d { return new V4d(this.z, this.x, this.z, 1); }
  get zxox(): V4d { return new V4d(this.z, this.x, 0, this.x); }
  get zxoy(): V4d { return new V4d(this.z, this.x, 0, this.y); }
  get zxoz(): V4d { return new V4d(this.z, this.x, 0, this.z); }
  get zxoo(): V4d { return new V4d(this.z, this.x, 0, 0); }
  get zxoi(): V4d { return new V4d(this.z, this.x, 0, 1); }
  get zxix(): V4d { return new V4d(this.z, this.x, 1, this.x); }
  get zxiy(): V4d { return new V4d(this.z, this.x, 1, this.y); }
  get zxiz(): V4d { return new V4d(this.z, this.x, 1, this.z); }
  get zxio(): V4d { return new V4d(this.z, this.x, 1, 0); }
  get zxii(): V4d { return new V4d(this.z, this.x, 1, 1); }
  get zyxx(): V4d { return new V4d(this.z, this.y, this.x, this.x); }
  get zyxy(): V4d { return new V4d(this.z, this.y, this.x, this.y); }
  get zyxz(): V4d { return new V4d(this.z, this.y, this.x, this.z); }
  get zyxo(): V4d { return new V4d(this.z, this.y, this.x, 0); }
  get zyxi(): V4d { return new V4d(this.z, this.y, this.x, 1); }
  get zyyx(): V4d { return new V4d(this.z, this.y, this.y, this.x); }
  get zyyy(): V4d { return new V4d(this.z, this.y, this.y, this.y); }
  get zyyz(): V4d { return new V4d(this.z, this.y, this.y, this.z); }
  get zyyo(): V4d { return new V4d(this.z, this.y, this.y, 0); }
  get zyyi(): V4d { return new V4d(this.z, this.y, this.y, 1); }
  get zyzx(): V4d { return new V4d(this.z, this.y, this.z, this.x); }
  get zyzy(): V4d { return new V4d(this.z, this.y, this.z, this.y); }
  get zyzz(): V4d { return new V4d(this.z, this.y, this.z, this.z); }
  get zyzo(): V4d { return new V4d(this.z, this.y, this.z, 0); }
  get zyzi(): V4d { return new V4d(this.z, this.y, this.z, 1); }
  get zyox(): V4d { return new V4d(this.z, this.y, 0, this.x); }
  get zyoy(): V4d { return new V4d(this.z, this.y, 0, this.y); }
  get zyoz(): V4d { return new V4d(this.z, this.y, 0, this.z); }
  get zyoo(): V4d { return new V4d(this.z, this.y, 0, 0); }
  get zyoi(): V4d { return new V4d(this.z, this.y, 0, 1); }
  get zyix(): V4d { return new V4d(this.z, this.y, 1, this.x); }
  get zyiy(): V4d { return new V4d(this.z, this.y, 1, this.y); }
  get zyiz(): V4d { return new V4d(this.z, this.y, 1, this.z); }
  get zyio(): V4d { return new V4d(this.z, this.y, 1, 0); }
  get zyii(): V4d { return new V4d(this.z, this.y, 1, 1); }
  get zzxx(): V4d { return new V4d(this.z, this.z, this.x, this.x); }
  get zzxy(): V4d { return new V4d(this.z, this.z, this.x, this.y); }
  get zzxz(): V4d { return new V4d(this.z, this.z, this.x, this.z); }
  get zzxo(): V4d { return new V4d(this.z, this.z, this.x, 0); }
  get zzxi(): V4d { return new V4d(this.z, this.z, this.x, 1); }
  get zzyx(): V4d { return new V4d(this.z, this.z, this.y, this.x); }
  get zzyy(): V4d { return new V4d(this.z, this.z, this.y, this.y); }
  get zzyz(): V4d { return new V4d(this.z, this.z, this.y, this.z); }
  get zzyo(): V4d { return new V4d(this.z, this.z, this.y, 0); }
  get zzyi(): V4d { return new V4d(this.z, this.z, this.y, 1); }
  get zzzx(): V4d { return new V4d(this.z, this.z, this.z, this.x); }
  get zzzy(): V4d { return new V4d(this.z, this.z, this.z, this.y); }
  get zzzz(): V4d { return new V4d(this.z, this.z, this.z, this.z); }
  get zzzo(): V4d { return new V4d(this.z, this.z, this.z, 0); }
  get zzzi(): V4d { return new V4d(this.z, this.z, this.z, 1); }
  get zzox(): V4d { return new V4d(this.z, this.z, 0, this.x); }
  get zzoy(): V4d { return new V4d(this.z, this.z, 0, this.y); }
  get zzoz(): V4d { return new V4d(this.z, this.z, 0, this.z); }
  get zzoo(): V4d { return new V4d(this.z, this.z, 0, 0); }
  get zzoi(): V4d { return new V4d(this.z, this.z, 0, 1); }
  get zzix(): V4d { return new V4d(this.z, this.z, 1, this.x); }
  get zziy(): V4d { return new V4d(this.z, this.z, 1, this.y); }
  get zziz(): V4d { return new V4d(this.z, this.z, 1, this.z); }
  get zzio(): V4d { return new V4d(this.z, this.z, 1, 0); }
  get zzii(): V4d { return new V4d(this.z, this.z, 1, 1); }
  get zoxx(): V4d { return new V4d(this.z, 0, this.x, this.x); }
  get zoxy(): V4d { return new V4d(this.z, 0, this.x, this.y); }
  get zoxz(): V4d { return new V4d(this.z, 0, this.x, this.z); }
  get zoxo(): V4d { return new V4d(this.z, 0, this.x, 0); }
  get zoxi(): V4d { return new V4d(this.z, 0, this.x, 1); }
  get zoyx(): V4d { return new V4d(this.z, 0, this.y, this.x); }
  get zoyy(): V4d { return new V4d(this.z, 0, this.y, this.y); }
  get zoyz(): V4d { return new V4d(this.z, 0, this.y, this.z); }
  get zoyo(): V4d { return new V4d(this.z, 0, this.y, 0); }
  get zoyi(): V4d { return new V4d(this.z, 0, this.y, 1); }
  get zozx(): V4d { return new V4d(this.z, 0, this.z, this.x); }
  get zozy(): V4d { return new V4d(this.z, 0, this.z, this.y); }
  get zozz(): V4d { return new V4d(this.z, 0, this.z, this.z); }
  get zozo(): V4d { return new V4d(this.z, 0, this.z, 0); }
  get zozi(): V4d { return new V4d(this.z, 0, this.z, 1); }
  get zoox(): V4d { return new V4d(this.z, 0, 0, this.x); }
  get zooy(): V4d { return new V4d(this.z, 0, 0, this.y); }
  get zooz(): V4d { return new V4d(this.z, 0, 0, this.z); }
  get zooo(): V4d { return new V4d(this.z, 0, 0, 0); }
  get zooi(): V4d { return new V4d(this.z, 0, 0, 1); }
  get zoix(): V4d { return new V4d(this.z, 0, 1, this.x); }
  get zoiy(): V4d { return new V4d(this.z, 0, 1, this.y); }
  get zoiz(): V4d { return new V4d(this.z, 0, 1, this.z); }
  get zoio(): V4d { return new V4d(this.z, 0, 1, 0); }
  get zoii(): V4d { return new V4d(this.z, 0, 1, 1); }
  get zixx(): V4d { return new V4d(this.z, 1, this.x, this.x); }
  get zixy(): V4d { return new V4d(this.z, 1, this.x, this.y); }
  get zixz(): V4d { return new V4d(this.z, 1, this.x, this.z); }
  get zixo(): V4d { return new V4d(this.z, 1, this.x, 0); }
  get zixi(): V4d { return new V4d(this.z, 1, this.x, 1); }
  get ziyx(): V4d { return new V4d(this.z, 1, this.y, this.x); }
  get ziyy(): V4d { return new V4d(this.z, 1, this.y, this.y); }
  get ziyz(): V4d { return new V4d(this.z, 1, this.y, this.z); }
  get ziyo(): V4d { return new V4d(this.z, 1, this.y, 0); }
  get ziyi(): V4d { return new V4d(this.z, 1, this.y, 1); }
  get zizx(): V4d { return new V4d(this.z, 1, this.z, this.x); }
  get zizy(): V4d { return new V4d(this.z, 1, this.z, this.y); }
  get zizz(): V4d { return new V4d(this.z, 1, this.z, this.z); }
  get zizo(): V4d { return new V4d(this.z, 1, this.z, 0); }
  get zizi(): V4d { return new V4d(this.z, 1, this.z, 1); }
  get ziox(): V4d { return new V4d(this.z, 1, 0, this.x); }
  get zioy(): V4d { return new V4d(this.z, 1, 0, this.y); }
  get zioz(): V4d { return new V4d(this.z, 1, 0, this.z); }
  get zioo(): V4d { return new V4d(this.z, 1, 0, 0); }
  get zioi(): V4d { return new V4d(this.z, 1, 0, 1); }
  get ziix(): V4d { return new V4d(this.z, 1, 1, this.x); }
  get ziiy(): V4d { return new V4d(this.z, 1, 1, this.y); }
  get ziiz(): V4d { return new V4d(this.z, 1, 1, this.z); }
  get ziio(): V4d { return new V4d(this.z, 1, 1, 0); }
  get ziii(): V4d { return new V4d(this.z, 1, 1, 1); }
  get oxxx(): V4d { return new V4d(0, this.x, this.x, this.x); }
  get oxxy(): V4d { return new V4d(0, this.x, this.x, this.y); }
  get oxxz(): V4d { return new V4d(0, this.x, this.x, this.z); }
  get oxxo(): V4d { return new V4d(0, this.x, this.x, 0); }
  get oxxi(): V4d { return new V4d(0, this.x, this.x, 1); }
  get oxyx(): V4d { return new V4d(0, this.x, this.y, this.x); }
  get oxyy(): V4d { return new V4d(0, this.x, this.y, this.y); }
  get oxyz(): V4d { return new V4d(0, this.x, this.y, this.z); }
  get oxyo(): V4d { return new V4d(0, this.x, this.y, 0); }
  get oxyi(): V4d { return new V4d(0, this.x, this.y, 1); }
  get oxzx(): V4d { return new V4d(0, this.x, this.z, this.x); }
  get oxzy(): V4d { return new V4d(0, this.x, this.z, this.y); }
  get oxzz(): V4d { return new V4d(0, this.x, this.z, this.z); }
  get oxzo(): V4d { return new V4d(0, this.x, this.z, 0); }
  get oxzi(): V4d { return new V4d(0, this.x, this.z, 1); }
  get oxox(): V4d { return new V4d(0, this.x, 0, this.x); }
  get oxoy(): V4d { return new V4d(0, this.x, 0, this.y); }
  get oxoz(): V4d { return new V4d(0, this.x, 0, this.z); }
  get oxoo(): V4d { return new V4d(0, this.x, 0, 0); }
  get oxoi(): V4d { return new V4d(0, this.x, 0, 1); }
  get oxix(): V4d { return new V4d(0, this.x, 1, this.x); }
  get oxiy(): V4d { return new V4d(0, this.x, 1, this.y); }
  get oxiz(): V4d { return new V4d(0, this.x, 1, this.z); }
  get oxio(): V4d { return new V4d(0, this.x, 1, 0); }
  get oxii(): V4d { return new V4d(0, this.x, 1, 1); }
  get oyxx(): V4d { return new V4d(0, this.y, this.x, this.x); }
  get oyxy(): V4d { return new V4d(0, this.y, this.x, this.y); }
  get oyxz(): V4d { return new V4d(0, this.y, this.x, this.z); }
  get oyxo(): V4d { return new V4d(0, this.y, this.x, 0); }
  get oyxi(): V4d { return new V4d(0, this.y, this.x, 1); }
  get oyyx(): V4d { return new V4d(0, this.y, this.y, this.x); }
  get oyyy(): V4d { return new V4d(0, this.y, this.y, this.y); }
  get oyyz(): V4d { return new V4d(0, this.y, this.y, this.z); }
  get oyyo(): V4d { return new V4d(0, this.y, this.y, 0); }
  get oyyi(): V4d { return new V4d(0, this.y, this.y, 1); }
  get oyzx(): V4d { return new V4d(0, this.y, this.z, this.x); }
  get oyzy(): V4d { return new V4d(0, this.y, this.z, this.y); }
  get oyzz(): V4d { return new V4d(0, this.y, this.z, this.z); }
  get oyzo(): V4d { return new V4d(0, this.y, this.z, 0); }
  get oyzi(): V4d { return new V4d(0, this.y, this.z, 1); }
  get oyox(): V4d { return new V4d(0, this.y, 0, this.x); }
  get oyoy(): V4d { return new V4d(0, this.y, 0, this.y); }
  get oyoz(): V4d { return new V4d(0, this.y, 0, this.z); }
  get oyoo(): V4d { return new V4d(0, this.y, 0, 0); }
  get oyoi(): V4d { return new V4d(0, this.y, 0, 1); }
  get oyix(): V4d { return new V4d(0, this.y, 1, this.x); }
  get oyiy(): V4d { return new V4d(0, this.y, 1, this.y); }
  get oyiz(): V4d { return new V4d(0, this.y, 1, this.z); }
  get oyio(): V4d { return new V4d(0, this.y, 1, 0); }
  get oyii(): V4d { return new V4d(0, this.y, 1, 1); }
  get ozxx(): V4d { return new V4d(0, this.z, this.x, this.x); }
  get ozxy(): V4d { return new V4d(0, this.z, this.x, this.y); }
  get ozxz(): V4d { return new V4d(0, this.z, this.x, this.z); }
  get ozxo(): V4d { return new V4d(0, this.z, this.x, 0); }
  get ozxi(): V4d { return new V4d(0, this.z, this.x, 1); }
  get ozyx(): V4d { return new V4d(0, this.z, this.y, this.x); }
  get ozyy(): V4d { return new V4d(0, this.z, this.y, this.y); }
  get ozyz(): V4d { return new V4d(0, this.z, this.y, this.z); }
  get ozyo(): V4d { return new V4d(0, this.z, this.y, 0); }
  get ozyi(): V4d { return new V4d(0, this.z, this.y, 1); }
  get ozzx(): V4d { return new V4d(0, this.z, this.z, this.x); }
  get ozzy(): V4d { return new V4d(0, this.z, this.z, this.y); }
  get ozzz(): V4d { return new V4d(0, this.z, this.z, this.z); }
  get ozzo(): V4d { return new V4d(0, this.z, this.z, 0); }
  get ozzi(): V4d { return new V4d(0, this.z, this.z, 1); }
  get ozox(): V4d { return new V4d(0, this.z, 0, this.x); }
  get ozoy(): V4d { return new V4d(0, this.z, 0, this.y); }
  get ozoz(): V4d { return new V4d(0, this.z, 0, this.z); }
  get ozoo(): V4d { return new V4d(0, this.z, 0, 0); }
  get ozoi(): V4d { return new V4d(0, this.z, 0, 1); }
  get ozix(): V4d { return new V4d(0, this.z, 1, this.x); }
  get oziy(): V4d { return new V4d(0, this.z, 1, this.y); }
  get oziz(): V4d { return new V4d(0, this.z, 1, this.z); }
  get ozio(): V4d { return new V4d(0, this.z, 1, 0); }
  get ozii(): V4d { return new V4d(0, this.z, 1, 1); }
  get ooxx(): V4d { return new V4d(0, 0, this.x, this.x); }
  get ooxy(): V4d { return new V4d(0, 0, this.x, this.y); }
  get ooxz(): V4d { return new V4d(0, 0, this.x, this.z); }
  get ooxo(): V4d { return new V4d(0, 0, this.x, 0); }
  get ooxi(): V4d { return new V4d(0, 0, this.x, 1); }
  get ooyx(): V4d { return new V4d(0, 0, this.y, this.x); }
  get ooyy(): V4d { return new V4d(0, 0, this.y, this.y); }
  get ooyz(): V4d { return new V4d(0, 0, this.y, this.z); }
  get ooyo(): V4d { return new V4d(0, 0, this.y, 0); }
  get ooyi(): V4d { return new V4d(0, 0, this.y, 1); }
  get oozx(): V4d { return new V4d(0, 0, this.z, this.x); }
  get oozy(): V4d { return new V4d(0, 0, this.z, this.y); }
  get oozz(): V4d { return new V4d(0, 0, this.z, this.z); }
  get oozo(): V4d { return new V4d(0, 0, this.z, 0); }
  get oozi(): V4d { return new V4d(0, 0, this.z, 1); }
  get ooox(): V4d { return new V4d(0, 0, 0, this.x); }
  get oooy(): V4d { return new V4d(0, 0, 0, this.y); }
  get oooz(): V4d { return new V4d(0, 0, 0, this.z); }
  get ooix(): V4d { return new V4d(0, 0, 1, this.x); }
  get ooiy(): V4d { return new V4d(0, 0, 1, this.y); }
  get ooiz(): V4d { return new V4d(0, 0, 1, this.z); }
  get oixx(): V4d { return new V4d(0, 1, this.x, this.x); }
  get oixy(): V4d { return new V4d(0, 1, this.x, this.y); }
  get oixz(): V4d { return new V4d(0, 1, this.x, this.z); }
  get oixo(): V4d { return new V4d(0, 1, this.x, 0); }
  get oixi(): V4d { return new V4d(0, 1, this.x, 1); }
  get oiyx(): V4d { return new V4d(0, 1, this.y, this.x); }
  get oiyy(): V4d { return new V4d(0, 1, this.y, this.y); }
  get oiyz(): V4d { return new V4d(0, 1, this.y, this.z); }
  get oiyo(): V4d { return new V4d(0, 1, this.y, 0); }
  get oiyi(): V4d { return new V4d(0, 1, this.y, 1); }
  get oizx(): V4d { return new V4d(0, 1, this.z, this.x); }
  get oizy(): V4d { return new V4d(0, 1, this.z, this.y); }
  get oizz(): V4d { return new V4d(0, 1, this.z, this.z); }
  get oizo(): V4d { return new V4d(0, 1, this.z, 0); }
  get oizi(): V4d { return new V4d(0, 1, this.z, 1); }
  get oiox(): V4d { return new V4d(0, 1, 0, this.x); }
  get oioy(): V4d { return new V4d(0, 1, 0, this.y); }
  get oioz(): V4d { return new V4d(0, 1, 0, this.z); }
  get oiix(): V4d { return new V4d(0, 1, 1, this.x); }
  get oiiy(): V4d { return new V4d(0, 1, 1, this.y); }
  get oiiz(): V4d { return new V4d(0, 1, 1, this.z); }
  get ixxx(): V4d { return new V4d(1, this.x, this.x, this.x); }
  get ixxy(): V4d { return new V4d(1, this.x, this.x, this.y); }
  get ixxz(): V4d { return new V4d(1, this.x, this.x, this.z); }
  get ixxo(): V4d { return new V4d(1, this.x, this.x, 0); }
  get ixxi(): V4d { return new V4d(1, this.x, this.x, 1); }
  get ixyx(): V4d { return new V4d(1, this.x, this.y, this.x); }
  get ixyy(): V4d { return new V4d(1, this.x, this.y, this.y); }
  get ixyz(): V4d { return new V4d(1, this.x, this.y, this.z); }
  get ixyo(): V4d { return new V4d(1, this.x, this.y, 0); }
  get ixyi(): V4d { return new V4d(1, this.x, this.y, 1); }
  get ixzx(): V4d { return new V4d(1, this.x, this.z, this.x); }
  get ixzy(): V4d { return new V4d(1, this.x, this.z, this.y); }
  get ixzz(): V4d { return new V4d(1, this.x, this.z, this.z); }
  get ixzo(): V4d { return new V4d(1, this.x, this.z, 0); }
  get ixzi(): V4d { return new V4d(1, this.x, this.z, 1); }
  get ixox(): V4d { return new V4d(1, this.x, 0, this.x); }
  get ixoy(): V4d { return new V4d(1, this.x, 0, this.y); }
  get ixoz(): V4d { return new V4d(1, this.x, 0, this.z); }
  get ixoo(): V4d { return new V4d(1, this.x, 0, 0); }
  get ixoi(): V4d { return new V4d(1, this.x, 0, 1); }
  get ixix(): V4d { return new V4d(1, this.x, 1, this.x); }
  get ixiy(): V4d { return new V4d(1, this.x, 1, this.y); }
  get ixiz(): V4d { return new V4d(1, this.x, 1, this.z); }
  get ixio(): V4d { return new V4d(1, this.x, 1, 0); }
  get ixii(): V4d { return new V4d(1, this.x, 1, 1); }
  get iyxx(): V4d { return new V4d(1, this.y, this.x, this.x); }
  get iyxy(): V4d { return new V4d(1, this.y, this.x, this.y); }
  get iyxz(): V4d { return new V4d(1, this.y, this.x, this.z); }
  get iyxo(): V4d { return new V4d(1, this.y, this.x, 0); }
  get iyxi(): V4d { return new V4d(1, this.y, this.x, 1); }
  get iyyx(): V4d { return new V4d(1, this.y, this.y, this.x); }
  get iyyy(): V4d { return new V4d(1, this.y, this.y, this.y); }
  get iyyz(): V4d { return new V4d(1, this.y, this.y, this.z); }
  get iyyo(): V4d { return new V4d(1, this.y, this.y, 0); }
  get iyyi(): V4d { return new V4d(1, this.y, this.y, 1); }
  get iyzx(): V4d { return new V4d(1, this.y, this.z, this.x); }
  get iyzy(): V4d { return new V4d(1, this.y, this.z, this.y); }
  get iyzz(): V4d { return new V4d(1, this.y, this.z, this.z); }
  get iyzo(): V4d { return new V4d(1, this.y, this.z, 0); }
  get iyzi(): V4d { return new V4d(1, this.y, this.z, 1); }
  get iyox(): V4d { return new V4d(1, this.y, 0, this.x); }
  get iyoy(): V4d { return new V4d(1, this.y, 0, this.y); }
  get iyoz(): V4d { return new V4d(1, this.y, 0, this.z); }
  get iyoo(): V4d { return new V4d(1, this.y, 0, 0); }
  get iyoi(): V4d { return new V4d(1, this.y, 0, 1); }
  get iyix(): V4d { return new V4d(1, this.y, 1, this.x); }
  get iyiy(): V4d { return new V4d(1, this.y, 1, this.y); }
  get iyiz(): V4d { return new V4d(1, this.y, 1, this.z); }
  get iyio(): V4d { return new V4d(1, this.y, 1, 0); }
  get iyii(): V4d { return new V4d(1, this.y, 1, 1); }
  get izxx(): V4d { return new V4d(1, this.z, this.x, this.x); }
  get izxy(): V4d { return new V4d(1, this.z, this.x, this.y); }
  get izxz(): V4d { return new V4d(1, this.z, this.x, this.z); }
  get izxo(): V4d { return new V4d(1, this.z, this.x, 0); }
  get izxi(): V4d { return new V4d(1, this.z, this.x, 1); }
  get izyx(): V4d { return new V4d(1, this.z, this.y, this.x); }
  get izyy(): V4d { return new V4d(1, this.z, this.y, this.y); }
  get izyz(): V4d { return new V4d(1, this.z, this.y, this.z); }
  get izyo(): V4d { return new V4d(1, this.z, this.y, 0); }
  get izyi(): V4d { return new V4d(1, this.z, this.y, 1); }
  get izzx(): V4d { return new V4d(1, this.z, this.z, this.x); }
  get izzy(): V4d { return new V4d(1, this.z, this.z, this.y); }
  get izzz(): V4d { return new V4d(1, this.z, this.z, this.z); }
  get izzo(): V4d { return new V4d(1, this.z, this.z, 0); }
  get izzi(): V4d { return new V4d(1, this.z, this.z, 1); }
  get izox(): V4d { return new V4d(1, this.z, 0, this.x); }
  get izoy(): V4d { return new V4d(1, this.z, 0, this.y); }
  get izoz(): V4d { return new V4d(1, this.z, 0, this.z); }
  get izoo(): V4d { return new V4d(1, this.z, 0, 0); }
  get izoi(): V4d { return new V4d(1, this.z, 0, 1); }
  get izix(): V4d { return new V4d(1, this.z, 1, this.x); }
  get iziy(): V4d { return new V4d(1, this.z, 1, this.y); }
  get iziz(): V4d { return new V4d(1, this.z, 1, this.z); }
  get izio(): V4d { return new V4d(1, this.z, 1, 0); }
  get izii(): V4d { return new V4d(1, this.z, 1, 1); }
  get ioxx(): V4d { return new V4d(1, 0, this.x, this.x); }
  get ioxy(): V4d { return new V4d(1, 0, this.x, this.y); }
  get ioxz(): V4d { return new V4d(1, 0, this.x, this.z); }
  get ioxo(): V4d { return new V4d(1, 0, this.x, 0); }
  get ioxi(): V4d { return new V4d(1, 0, this.x, 1); }
  get ioyx(): V4d { return new V4d(1, 0, this.y, this.x); }
  get ioyy(): V4d { return new V4d(1, 0, this.y, this.y); }
  get ioyz(): V4d { return new V4d(1, 0, this.y, this.z); }
  get ioyo(): V4d { return new V4d(1, 0, this.y, 0); }
  get ioyi(): V4d { return new V4d(1, 0, this.y, 1); }
  get iozx(): V4d { return new V4d(1, 0, this.z, this.x); }
  get iozy(): V4d { return new V4d(1, 0, this.z, this.y); }
  get iozz(): V4d { return new V4d(1, 0, this.z, this.z); }
  get iozo(): V4d { return new V4d(1, 0, this.z, 0); }
  get iozi(): V4d { return new V4d(1, 0, this.z, 1); }
  get ioox(): V4d { return new V4d(1, 0, 0, this.x); }
  get iooy(): V4d { return new V4d(1, 0, 0, this.y); }
  get iooz(): V4d { return new V4d(1, 0, 0, this.z); }
  get ioix(): V4d { return new V4d(1, 0, 1, this.x); }
  get ioiy(): V4d { return new V4d(1, 0, 1, this.y); }
  get ioiz(): V4d { return new V4d(1, 0, 1, this.z); }
  get iixx(): V4d { return new V4d(1, 1, this.x, this.x); }
  get iixy(): V4d { return new V4d(1, 1, this.x, this.y); }
  get iixz(): V4d { return new V4d(1, 1, this.x, this.z); }
  get iixo(): V4d { return new V4d(1, 1, this.x, 0); }
  get iixi(): V4d { return new V4d(1, 1, this.x, 1); }
  get iiyx(): V4d { return new V4d(1, 1, this.y, this.x); }
  get iiyy(): V4d { return new V4d(1, 1, this.y, this.y); }
  get iiyz(): V4d { return new V4d(1, 1, this.y, this.z); }
  get iiyo(): V4d { return new V4d(1, 1, this.y, 0); }
  get iiyi(): V4d { return new V4d(1, 1, this.y, 1); }
  get iizx(): V4d { return new V4d(1, 1, this.z, this.x); }
  get iizy(): V4d { return new V4d(1, 1, this.z, this.y); }
  get iizz(): V4d { return new V4d(1, 1, this.z, this.z); }
  get iizo(): V4d { return new V4d(1, 1, this.z, 0); }
  get iizi(): V4d { return new V4d(1, 1, this.z, 1); }
  get iiox(): V4d { return new V4d(1, 1, 0, this.x); }
  get iioy(): V4d { return new V4d(1, 1, 0, this.y); }
  get iioz(): V4d { return new V4d(1, 1, 0, this.z); }
  get iiix(): V4d { return new V4d(1, 1, 1, this.x); }
  get iiiy(): V4d { return new V4d(1, 1, 1, this.y); }
  get iiiz(): V4d { return new V4d(1, 1, 1, this.z); }
  get xxxn(): V4d { return new V4d(this.x, this.x, this.x, -1); }
  get xxyn(): V4d { return new V4d(this.x, this.x, this.y, -1); }
  get xxzn(): V4d { return new V4d(this.x, this.x, this.z, -1); }
  get xxnx(): V4d { return new V4d(this.x, this.x, -1, this.x); }
  get xxny(): V4d { return new V4d(this.x, this.x, -1, this.y); }
  get xxnz(): V4d { return new V4d(this.x, this.x, -1, this.z); }
  get xxnn(): V4d { return new V4d(this.x, this.x, -1, -1); }
  get xxno(): V4d { return new V4d(this.x, this.x, -1, 0); }
  get xxnp(): V4d { return new V4d(this.x, this.x, -1, 1); }
  get xxon(): V4d { return new V4d(this.x, this.x, 0, -1); }
  get xxpn(): V4d { return new V4d(this.x, this.x, 1, -1); }
  get xyxn(): V4d { return new V4d(this.x, this.y, this.x, -1); }
  get xyyn(): V4d { return new V4d(this.x, this.y, this.y, -1); }
  get xyzn(): V4d { return new V4d(this.x, this.y, this.z, -1); }
  get xynx(): V4d { return new V4d(this.x, this.y, -1, this.x); }
  get xyny(): V4d { return new V4d(this.x, this.y, -1, this.y); }
  get xynz(): V4d { return new V4d(this.x, this.y, -1, this.z); }
  get xynn(): V4d { return new V4d(this.x, this.y, -1, -1); }
  get xyno(): V4d { return new V4d(this.x, this.y, -1, 0); }
  get xynp(): V4d { return new V4d(this.x, this.y, -1, 1); }
  get xyon(): V4d { return new V4d(this.x, this.y, 0, -1); }
  get xypn(): V4d { return new V4d(this.x, this.y, 1, -1); }
  get xzxn(): V4d { return new V4d(this.x, this.z, this.x, -1); }
  get xzyn(): V4d { return new V4d(this.x, this.z, this.y, -1); }
  get xzzn(): V4d { return new V4d(this.x, this.z, this.z, -1); }
  get xznx(): V4d { return new V4d(this.x, this.z, -1, this.x); }
  get xzny(): V4d { return new V4d(this.x, this.z, -1, this.y); }
  get xznz(): V4d { return new V4d(this.x, this.z, -1, this.z); }
  get xznn(): V4d { return new V4d(this.x, this.z, -1, -1); }
  get xzno(): V4d { return new V4d(this.x, this.z, -1, 0); }
  get xznp(): V4d { return new V4d(this.x, this.z, -1, 1); }
  get xzon(): V4d { return new V4d(this.x, this.z, 0, -1); }
  get xzpn(): V4d { return new V4d(this.x, this.z, 1, -1); }
  get xnxx(): V4d { return new V4d(this.x, -1, this.x, this.x); }
  get xnxy(): V4d { return new V4d(this.x, -1, this.x, this.y); }
  get xnxz(): V4d { return new V4d(this.x, -1, this.x, this.z); }
  get xnxn(): V4d { return new V4d(this.x, -1, this.x, -1); }
  get xnxo(): V4d { return new V4d(this.x, -1, this.x, 0); }
  get xnxp(): V4d { return new V4d(this.x, -1, this.x, 1); }
  get xnyx(): V4d { return new V4d(this.x, -1, this.y, this.x); }
  get xnyy(): V4d { return new V4d(this.x, -1, this.y, this.y); }
  get xnyz(): V4d { return new V4d(this.x, -1, this.y, this.z); }
  get xnyn(): V4d { return new V4d(this.x, -1, this.y, -1); }
  get xnyo(): V4d { return new V4d(this.x, -1, this.y, 0); }
  get xnyp(): V4d { return new V4d(this.x, -1, this.y, 1); }
  get xnzx(): V4d { return new V4d(this.x, -1, this.z, this.x); }
  get xnzy(): V4d { return new V4d(this.x, -1, this.z, this.y); }
  get xnzz(): V4d { return new V4d(this.x, -1, this.z, this.z); }
  get xnzn(): V4d { return new V4d(this.x, -1, this.z, -1); }
  get xnzo(): V4d { return new V4d(this.x, -1, this.z, 0); }
  get xnzp(): V4d { return new V4d(this.x, -1, this.z, 1); }
  get xnnx(): V4d { return new V4d(this.x, -1, -1, this.x); }
  get xnny(): V4d { return new V4d(this.x, -1, -1, this.y); }
  get xnnz(): V4d { return new V4d(this.x, -1, -1, this.z); }
  get xnnn(): V4d { return new V4d(this.x, -1, -1, -1); }
  get xnno(): V4d { return new V4d(this.x, -1, -1, 0); }
  get xnnp(): V4d { return new V4d(this.x, -1, -1, 1); }
  get xnox(): V4d { return new V4d(this.x, -1, 0, this.x); }
  get xnoy(): V4d { return new V4d(this.x, -1, 0, this.y); }
  get xnoz(): V4d { return new V4d(this.x, -1, 0, this.z); }
  get xnon(): V4d { return new V4d(this.x, -1, 0, -1); }
  get xnoo(): V4d { return new V4d(this.x, -1, 0, 0); }
  get xnop(): V4d { return new V4d(this.x, -1, 0, 1); }
  get xnpx(): V4d { return new V4d(this.x, -1, 1, this.x); }
  get xnpy(): V4d { return new V4d(this.x, -1, 1, this.y); }
  get xnpz(): V4d { return new V4d(this.x, -1, 1, this.z); }
  get xnpn(): V4d { return new V4d(this.x, -1, 1, -1); }
  get xnpo(): V4d { return new V4d(this.x, -1, 1, 0); }
  get xnpp(): V4d { return new V4d(this.x, -1, 1, 1); }
  get xoxn(): V4d { return new V4d(this.x, 0, this.x, -1); }
  get xoyn(): V4d { return new V4d(this.x, 0, this.y, -1); }
  get xozn(): V4d { return new V4d(this.x, 0, this.z, -1); }
  get xonx(): V4d { return new V4d(this.x, 0, -1, this.x); }
  get xony(): V4d { return new V4d(this.x, 0, -1, this.y); }
  get xonz(): V4d { return new V4d(this.x, 0, -1, this.z); }
  get xonn(): V4d { return new V4d(this.x, 0, -1, -1); }
  get xono(): V4d { return new V4d(this.x, 0, -1, 0); }
  get xonp(): V4d { return new V4d(this.x, 0, -1, 1); }
  get xoon(): V4d { return new V4d(this.x, 0, 0, -1); }
  get xopn(): V4d { return new V4d(this.x, 0, 1, -1); }
  get xpxn(): V4d { return new V4d(this.x, 1, this.x, -1); }
  get xpyn(): V4d { return new V4d(this.x, 1, this.y, -1); }
  get xpzn(): V4d { return new V4d(this.x, 1, this.z, -1); }
  get xpnx(): V4d { return new V4d(this.x, 1, -1, this.x); }
  get xpny(): V4d { return new V4d(this.x, 1, -1, this.y); }
  get xpnz(): V4d { return new V4d(this.x, 1, -1, this.z); }
  get xpnn(): V4d { return new V4d(this.x, 1, -1, -1); }
  get xpno(): V4d { return new V4d(this.x, 1, -1, 0); }
  get xpnp(): V4d { return new V4d(this.x, 1, -1, 1); }
  get xpon(): V4d { return new V4d(this.x, 1, 0, -1); }
  get xppn(): V4d { return new V4d(this.x, 1, 1, -1); }
  get yxxn(): V4d { return new V4d(this.y, this.x, this.x, -1); }
  get yxyn(): V4d { return new V4d(this.y, this.x, this.y, -1); }
  get yxzn(): V4d { return new V4d(this.y, this.x, this.z, -1); }
  get yxnx(): V4d { return new V4d(this.y, this.x, -1, this.x); }
  get yxny(): V4d { return new V4d(this.y, this.x, -1, this.y); }
  get yxnz(): V4d { return new V4d(this.y, this.x, -1, this.z); }
  get yxnn(): V4d { return new V4d(this.y, this.x, -1, -1); }
  get yxno(): V4d { return new V4d(this.y, this.x, -1, 0); }
  get yxnp(): V4d { return new V4d(this.y, this.x, -1, 1); }
  get yxon(): V4d { return new V4d(this.y, this.x, 0, -1); }
  get yxpn(): V4d { return new V4d(this.y, this.x, 1, -1); }
  get yyxn(): V4d { return new V4d(this.y, this.y, this.x, -1); }
  get yyyn(): V4d { return new V4d(this.y, this.y, this.y, -1); }
  get yyzn(): V4d { return new V4d(this.y, this.y, this.z, -1); }
  get yynx(): V4d { return new V4d(this.y, this.y, -1, this.x); }
  get yyny(): V4d { return new V4d(this.y, this.y, -1, this.y); }
  get yynz(): V4d { return new V4d(this.y, this.y, -1, this.z); }
  get yynn(): V4d { return new V4d(this.y, this.y, -1, -1); }
  get yyno(): V4d { return new V4d(this.y, this.y, -1, 0); }
  get yynp(): V4d { return new V4d(this.y, this.y, -1, 1); }
  get yyon(): V4d { return new V4d(this.y, this.y, 0, -1); }
  get yypn(): V4d { return new V4d(this.y, this.y, 1, -1); }
  get yzxn(): V4d { return new V4d(this.y, this.z, this.x, -1); }
  get yzyn(): V4d { return new V4d(this.y, this.z, this.y, -1); }
  get yzzn(): V4d { return new V4d(this.y, this.z, this.z, -1); }
  get yznx(): V4d { return new V4d(this.y, this.z, -1, this.x); }
  get yzny(): V4d { return new V4d(this.y, this.z, -1, this.y); }
  get yznz(): V4d { return new V4d(this.y, this.z, -1, this.z); }
  get yznn(): V4d { return new V4d(this.y, this.z, -1, -1); }
  get yzno(): V4d { return new V4d(this.y, this.z, -1, 0); }
  get yznp(): V4d { return new V4d(this.y, this.z, -1, 1); }
  get yzon(): V4d { return new V4d(this.y, this.z, 0, -1); }
  get yzpn(): V4d { return new V4d(this.y, this.z, 1, -1); }
  get ynxx(): V4d { return new V4d(this.y, -1, this.x, this.x); }
  get ynxy(): V4d { return new V4d(this.y, -1, this.x, this.y); }
  get ynxz(): V4d { return new V4d(this.y, -1, this.x, this.z); }
  get ynxn(): V4d { return new V4d(this.y, -1, this.x, -1); }
  get ynxo(): V4d { return new V4d(this.y, -1, this.x, 0); }
  get ynxp(): V4d { return new V4d(this.y, -1, this.x, 1); }
  get ynyx(): V4d { return new V4d(this.y, -1, this.y, this.x); }
  get ynyy(): V4d { return new V4d(this.y, -1, this.y, this.y); }
  get ynyz(): V4d { return new V4d(this.y, -1, this.y, this.z); }
  get ynyn(): V4d { return new V4d(this.y, -1, this.y, -1); }
  get ynyo(): V4d { return new V4d(this.y, -1, this.y, 0); }
  get ynyp(): V4d { return new V4d(this.y, -1, this.y, 1); }
  get ynzx(): V4d { return new V4d(this.y, -1, this.z, this.x); }
  get ynzy(): V4d { return new V4d(this.y, -1, this.z, this.y); }
  get ynzz(): V4d { return new V4d(this.y, -1, this.z, this.z); }
  get ynzn(): V4d { return new V4d(this.y, -1, this.z, -1); }
  get ynzo(): V4d { return new V4d(this.y, -1, this.z, 0); }
  get ynzp(): V4d { return new V4d(this.y, -1, this.z, 1); }
  get ynnx(): V4d { return new V4d(this.y, -1, -1, this.x); }
  get ynny(): V4d { return new V4d(this.y, -1, -1, this.y); }
  get ynnz(): V4d { return new V4d(this.y, -1, -1, this.z); }
  get ynnn(): V4d { return new V4d(this.y, -1, -1, -1); }
  get ynno(): V4d { return new V4d(this.y, -1, -1, 0); }
  get ynnp(): V4d { return new V4d(this.y, -1, -1, 1); }
  get ynox(): V4d { return new V4d(this.y, -1, 0, this.x); }
  get ynoy(): V4d { return new V4d(this.y, -1, 0, this.y); }
  get ynoz(): V4d { return new V4d(this.y, -1, 0, this.z); }
  get ynon(): V4d { return new V4d(this.y, -1, 0, -1); }
  get ynoo(): V4d { return new V4d(this.y, -1, 0, 0); }
  get ynop(): V4d { return new V4d(this.y, -1, 0, 1); }
  get ynpx(): V4d { return new V4d(this.y, -1, 1, this.x); }
  get ynpy(): V4d { return new V4d(this.y, -1, 1, this.y); }
  get ynpz(): V4d { return new V4d(this.y, -1, 1, this.z); }
  get ynpn(): V4d { return new V4d(this.y, -1, 1, -1); }
  get ynpo(): V4d { return new V4d(this.y, -1, 1, 0); }
  get ynpp(): V4d { return new V4d(this.y, -1, 1, 1); }
  get yoxn(): V4d { return new V4d(this.y, 0, this.x, -1); }
  get yoyn(): V4d { return new V4d(this.y, 0, this.y, -1); }
  get yozn(): V4d { return new V4d(this.y, 0, this.z, -1); }
  get yonx(): V4d { return new V4d(this.y, 0, -1, this.x); }
  get yony(): V4d { return new V4d(this.y, 0, -1, this.y); }
  get yonz(): V4d { return new V4d(this.y, 0, -1, this.z); }
  get yonn(): V4d { return new V4d(this.y, 0, -1, -1); }
  get yono(): V4d { return new V4d(this.y, 0, -1, 0); }
  get yonp(): V4d { return new V4d(this.y, 0, -1, 1); }
  get yoon(): V4d { return new V4d(this.y, 0, 0, -1); }
  get yopn(): V4d { return new V4d(this.y, 0, 1, -1); }
  get ypxn(): V4d { return new V4d(this.y, 1, this.x, -1); }
  get ypyn(): V4d { return new V4d(this.y, 1, this.y, -1); }
  get ypzn(): V4d { return new V4d(this.y, 1, this.z, -1); }
  get ypnx(): V4d { return new V4d(this.y, 1, -1, this.x); }
  get ypny(): V4d { return new V4d(this.y, 1, -1, this.y); }
  get ypnz(): V4d { return new V4d(this.y, 1, -1, this.z); }
  get ypnn(): V4d { return new V4d(this.y, 1, -1, -1); }
  get ypno(): V4d { return new V4d(this.y, 1, -1, 0); }
  get ypnp(): V4d { return new V4d(this.y, 1, -1, 1); }
  get ypon(): V4d { return new V4d(this.y, 1, 0, -1); }
  get yppn(): V4d { return new V4d(this.y, 1, 1, -1); }
  get zxxn(): V4d { return new V4d(this.z, this.x, this.x, -1); }
  get zxyn(): V4d { return new V4d(this.z, this.x, this.y, -1); }
  get zxzn(): V4d { return new V4d(this.z, this.x, this.z, -1); }
  get zxnx(): V4d { return new V4d(this.z, this.x, -1, this.x); }
  get zxny(): V4d { return new V4d(this.z, this.x, -1, this.y); }
  get zxnz(): V4d { return new V4d(this.z, this.x, -1, this.z); }
  get zxnn(): V4d { return new V4d(this.z, this.x, -1, -1); }
  get zxno(): V4d { return new V4d(this.z, this.x, -1, 0); }
  get zxnp(): V4d { return new V4d(this.z, this.x, -1, 1); }
  get zxon(): V4d { return new V4d(this.z, this.x, 0, -1); }
  get zxpn(): V4d { return new V4d(this.z, this.x, 1, -1); }
  get zyxn(): V4d { return new V4d(this.z, this.y, this.x, -1); }
  get zyyn(): V4d { return new V4d(this.z, this.y, this.y, -1); }
  get zyzn(): V4d { return new V4d(this.z, this.y, this.z, -1); }
  get zynx(): V4d { return new V4d(this.z, this.y, -1, this.x); }
  get zyny(): V4d { return new V4d(this.z, this.y, -1, this.y); }
  get zynz(): V4d { return new V4d(this.z, this.y, -1, this.z); }
  get zynn(): V4d { return new V4d(this.z, this.y, -1, -1); }
  get zyno(): V4d { return new V4d(this.z, this.y, -1, 0); }
  get zynp(): V4d { return new V4d(this.z, this.y, -1, 1); }
  get zyon(): V4d { return new V4d(this.z, this.y, 0, -1); }
  get zypn(): V4d { return new V4d(this.z, this.y, 1, -1); }
  get zzxn(): V4d { return new V4d(this.z, this.z, this.x, -1); }
  get zzyn(): V4d { return new V4d(this.z, this.z, this.y, -1); }
  get zzzn(): V4d { return new V4d(this.z, this.z, this.z, -1); }
  get zznx(): V4d { return new V4d(this.z, this.z, -1, this.x); }
  get zzny(): V4d { return new V4d(this.z, this.z, -1, this.y); }
  get zznz(): V4d { return new V4d(this.z, this.z, -1, this.z); }
  get zznn(): V4d { return new V4d(this.z, this.z, -1, -1); }
  get zzno(): V4d { return new V4d(this.z, this.z, -1, 0); }
  get zznp(): V4d { return new V4d(this.z, this.z, -1, 1); }
  get zzon(): V4d { return new V4d(this.z, this.z, 0, -1); }
  get zzpn(): V4d { return new V4d(this.z, this.z, 1, -1); }
  get znxx(): V4d { return new V4d(this.z, -1, this.x, this.x); }
  get znxy(): V4d { return new V4d(this.z, -1, this.x, this.y); }
  get znxz(): V4d { return new V4d(this.z, -1, this.x, this.z); }
  get znxn(): V4d { return new V4d(this.z, -1, this.x, -1); }
  get znxo(): V4d { return new V4d(this.z, -1, this.x, 0); }
  get znxp(): V4d { return new V4d(this.z, -1, this.x, 1); }
  get znyx(): V4d { return new V4d(this.z, -1, this.y, this.x); }
  get znyy(): V4d { return new V4d(this.z, -1, this.y, this.y); }
  get znyz(): V4d { return new V4d(this.z, -1, this.y, this.z); }
  get znyn(): V4d { return new V4d(this.z, -1, this.y, -1); }
  get znyo(): V4d { return new V4d(this.z, -1, this.y, 0); }
  get znyp(): V4d { return new V4d(this.z, -1, this.y, 1); }
  get znzx(): V4d { return new V4d(this.z, -1, this.z, this.x); }
  get znzy(): V4d { return new V4d(this.z, -1, this.z, this.y); }
  get znzz(): V4d { return new V4d(this.z, -1, this.z, this.z); }
  get znzn(): V4d { return new V4d(this.z, -1, this.z, -1); }
  get znzo(): V4d { return new V4d(this.z, -1, this.z, 0); }
  get znzp(): V4d { return new V4d(this.z, -1, this.z, 1); }
  get znnx(): V4d { return new V4d(this.z, -1, -1, this.x); }
  get znny(): V4d { return new V4d(this.z, -1, -1, this.y); }
  get znnz(): V4d { return new V4d(this.z, -1, -1, this.z); }
  get znnn(): V4d { return new V4d(this.z, -1, -1, -1); }
  get znno(): V4d { return new V4d(this.z, -1, -1, 0); }
  get znnp(): V4d { return new V4d(this.z, -1, -1, 1); }
  get znox(): V4d { return new V4d(this.z, -1, 0, this.x); }
  get znoy(): V4d { return new V4d(this.z, -1, 0, this.y); }
  get znoz(): V4d { return new V4d(this.z, -1, 0, this.z); }
  get znon(): V4d { return new V4d(this.z, -1, 0, -1); }
  get znoo(): V4d { return new V4d(this.z, -1, 0, 0); }
  get znop(): V4d { return new V4d(this.z, -1, 0, 1); }
  get znpx(): V4d { return new V4d(this.z, -1, 1, this.x); }
  get znpy(): V4d { return new V4d(this.z, -1, 1, this.y); }
  get znpz(): V4d { return new V4d(this.z, -1, 1, this.z); }
  get znpn(): V4d { return new V4d(this.z, -1, 1, -1); }
  get znpo(): V4d { return new V4d(this.z, -1, 1, 0); }
  get znpp(): V4d { return new V4d(this.z, -1, 1, 1); }
  get zoxn(): V4d { return new V4d(this.z, 0, this.x, -1); }
  get zoyn(): V4d { return new V4d(this.z, 0, this.y, -1); }
  get zozn(): V4d { return new V4d(this.z, 0, this.z, -1); }
  get zonx(): V4d { return new V4d(this.z, 0, -1, this.x); }
  get zony(): V4d { return new V4d(this.z, 0, -1, this.y); }
  get zonz(): V4d { return new V4d(this.z, 0, -1, this.z); }
  get zonn(): V4d { return new V4d(this.z, 0, -1, -1); }
  get zono(): V4d { return new V4d(this.z, 0, -1, 0); }
  get zonp(): V4d { return new V4d(this.z, 0, -1, 1); }
  get zoon(): V4d { return new V4d(this.z, 0, 0, -1); }
  get zopn(): V4d { return new V4d(this.z, 0, 1, -1); }
  get zpxn(): V4d { return new V4d(this.z, 1, this.x, -1); }
  get zpyn(): V4d { return new V4d(this.z, 1, this.y, -1); }
  get zpzn(): V4d { return new V4d(this.z, 1, this.z, -1); }
  get zpnx(): V4d { return new V4d(this.z, 1, -1, this.x); }
  get zpny(): V4d { return new V4d(this.z, 1, -1, this.y); }
  get zpnz(): V4d { return new V4d(this.z, 1, -1, this.z); }
  get zpnn(): V4d { return new V4d(this.z, 1, -1, -1); }
  get zpno(): V4d { return new V4d(this.z, 1, -1, 0); }
  get zpnp(): V4d { return new V4d(this.z, 1, -1, 1); }
  get zpon(): V4d { return new V4d(this.z, 1, 0, -1); }
  get zppn(): V4d { return new V4d(this.z, 1, 1, -1); }
  get nxxx(): V4d { return new V4d(-1, this.x, this.x, this.x); }
  get nxxy(): V4d { return new V4d(-1, this.x, this.x, this.y); }
  get nxxz(): V4d { return new V4d(-1, this.x, this.x, this.z); }
  get nxxn(): V4d { return new V4d(-1, this.x, this.x, -1); }
  get nxxo(): V4d { return new V4d(-1, this.x, this.x, 0); }
  get nxxp(): V4d { return new V4d(-1, this.x, this.x, 1); }
  get nxyx(): V4d { return new V4d(-1, this.x, this.y, this.x); }
  get nxyy(): V4d { return new V4d(-1, this.x, this.y, this.y); }
  get nxyz(): V4d { return new V4d(-1, this.x, this.y, this.z); }
  get nxyn(): V4d { return new V4d(-1, this.x, this.y, -1); }
  get nxyo(): V4d { return new V4d(-1, this.x, this.y, 0); }
  get nxyp(): V4d { return new V4d(-1, this.x, this.y, 1); }
  get nxzx(): V4d { return new V4d(-1, this.x, this.z, this.x); }
  get nxzy(): V4d { return new V4d(-1, this.x, this.z, this.y); }
  get nxzz(): V4d { return new V4d(-1, this.x, this.z, this.z); }
  get nxzn(): V4d { return new V4d(-1, this.x, this.z, -1); }
  get nxzo(): V4d { return new V4d(-1, this.x, this.z, 0); }
  get nxzp(): V4d { return new V4d(-1, this.x, this.z, 1); }
  get nxnx(): V4d { return new V4d(-1, this.x, -1, this.x); }
  get nxny(): V4d { return new V4d(-1, this.x, -1, this.y); }
  get nxnz(): V4d { return new V4d(-1, this.x, -1, this.z); }
  get nxnn(): V4d { return new V4d(-1, this.x, -1, -1); }
  get nxno(): V4d { return new V4d(-1, this.x, -1, 0); }
  get nxnp(): V4d { return new V4d(-1, this.x, -1, 1); }
  get nxox(): V4d { return new V4d(-1, this.x, 0, this.x); }
  get nxoy(): V4d { return new V4d(-1, this.x, 0, this.y); }
  get nxoz(): V4d { return new V4d(-1, this.x, 0, this.z); }
  get nxon(): V4d { return new V4d(-1, this.x, 0, -1); }
  get nxoo(): V4d { return new V4d(-1, this.x, 0, 0); }
  get nxop(): V4d { return new V4d(-1, this.x, 0, 1); }
  get nxpx(): V4d { return new V4d(-1, this.x, 1, this.x); }
  get nxpy(): V4d { return new V4d(-1, this.x, 1, this.y); }
  get nxpz(): V4d { return new V4d(-1, this.x, 1, this.z); }
  get nxpn(): V4d { return new V4d(-1, this.x, 1, -1); }
  get nxpo(): V4d { return new V4d(-1, this.x, 1, 0); }
  get nxpp(): V4d { return new V4d(-1, this.x, 1, 1); }
  get nyxx(): V4d { return new V4d(-1, this.y, this.x, this.x); }
  get nyxy(): V4d { return new V4d(-1, this.y, this.x, this.y); }
  get nyxz(): V4d { return new V4d(-1, this.y, this.x, this.z); }
  get nyxn(): V4d { return new V4d(-1, this.y, this.x, -1); }
  get nyxo(): V4d { return new V4d(-1, this.y, this.x, 0); }
  get nyxp(): V4d { return new V4d(-1, this.y, this.x, 1); }
  get nyyx(): V4d { return new V4d(-1, this.y, this.y, this.x); }
  get nyyy(): V4d { return new V4d(-1, this.y, this.y, this.y); }
  get nyyz(): V4d { return new V4d(-1, this.y, this.y, this.z); }
  get nyyn(): V4d { return new V4d(-1, this.y, this.y, -1); }
  get nyyo(): V4d { return new V4d(-1, this.y, this.y, 0); }
  get nyyp(): V4d { return new V4d(-1, this.y, this.y, 1); }
  get nyzx(): V4d { return new V4d(-1, this.y, this.z, this.x); }
  get nyzy(): V4d { return new V4d(-1, this.y, this.z, this.y); }
  get nyzz(): V4d { return new V4d(-1, this.y, this.z, this.z); }
  get nyzn(): V4d { return new V4d(-1, this.y, this.z, -1); }
  get nyzo(): V4d { return new V4d(-1, this.y, this.z, 0); }
  get nyzp(): V4d { return new V4d(-1, this.y, this.z, 1); }
  get nynx(): V4d { return new V4d(-1, this.y, -1, this.x); }
  get nyny(): V4d { return new V4d(-1, this.y, -1, this.y); }
  get nynz(): V4d { return new V4d(-1, this.y, -1, this.z); }
  get nynn(): V4d { return new V4d(-1, this.y, -1, -1); }
  get nyno(): V4d { return new V4d(-1, this.y, -1, 0); }
  get nynp(): V4d { return new V4d(-1, this.y, -1, 1); }
  get nyox(): V4d { return new V4d(-1, this.y, 0, this.x); }
  get nyoy(): V4d { return new V4d(-1, this.y, 0, this.y); }
  get nyoz(): V4d { return new V4d(-1, this.y, 0, this.z); }
  get nyon(): V4d { return new V4d(-1, this.y, 0, -1); }
  get nyoo(): V4d { return new V4d(-1, this.y, 0, 0); }
  get nyop(): V4d { return new V4d(-1, this.y, 0, 1); }
  get nypx(): V4d { return new V4d(-1, this.y, 1, this.x); }
  get nypy(): V4d { return new V4d(-1, this.y, 1, this.y); }
  get nypz(): V4d { return new V4d(-1, this.y, 1, this.z); }
  get nypn(): V4d { return new V4d(-1, this.y, 1, -1); }
  get nypo(): V4d { return new V4d(-1, this.y, 1, 0); }
  get nypp(): V4d { return new V4d(-1, this.y, 1, 1); }
  get nzxx(): V4d { return new V4d(-1, this.z, this.x, this.x); }
  get nzxy(): V4d { return new V4d(-1, this.z, this.x, this.y); }
  get nzxz(): V4d { return new V4d(-1, this.z, this.x, this.z); }
  get nzxn(): V4d { return new V4d(-1, this.z, this.x, -1); }
  get nzxo(): V4d { return new V4d(-1, this.z, this.x, 0); }
  get nzxp(): V4d { return new V4d(-1, this.z, this.x, 1); }
  get nzyx(): V4d { return new V4d(-1, this.z, this.y, this.x); }
  get nzyy(): V4d { return new V4d(-1, this.z, this.y, this.y); }
  get nzyz(): V4d { return new V4d(-1, this.z, this.y, this.z); }
  get nzyn(): V4d { return new V4d(-1, this.z, this.y, -1); }
  get nzyo(): V4d { return new V4d(-1, this.z, this.y, 0); }
  get nzyp(): V4d { return new V4d(-1, this.z, this.y, 1); }
  get nzzx(): V4d { return new V4d(-1, this.z, this.z, this.x); }
  get nzzy(): V4d { return new V4d(-1, this.z, this.z, this.y); }
  get nzzz(): V4d { return new V4d(-1, this.z, this.z, this.z); }
  get nzzn(): V4d { return new V4d(-1, this.z, this.z, -1); }
  get nzzo(): V4d { return new V4d(-1, this.z, this.z, 0); }
  get nzzp(): V4d { return new V4d(-1, this.z, this.z, 1); }
  get nznx(): V4d { return new V4d(-1, this.z, -1, this.x); }
  get nzny(): V4d { return new V4d(-1, this.z, -1, this.y); }
  get nznz(): V4d { return new V4d(-1, this.z, -1, this.z); }
  get nznn(): V4d { return new V4d(-1, this.z, -1, -1); }
  get nzno(): V4d { return new V4d(-1, this.z, -1, 0); }
  get nznp(): V4d { return new V4d(-1, this.z, -1, 1); }
  get nzox(): V4d { return new V4d(-1, this.z, 0, this.x); }
  get nzoy(): V4d { return new V4d(-1, this.z, 0, this.y); }
  get nzoz(): V4d { return new V4d(-1, this.z, 0, this.z); }
  get nzon(): V4d { return new V4d(-1, this.z, 0, -1); }
  get nzoo(): V4d { return new V4d(-1, this.z, 0, 0); }
  get nzop(): V4d { return new V4d(-1, this.z, 0, 1); }
  get nzpx(): V4d { return new V4d(-1, this.z, 1, this.x); }
  get nzpy(): V4d { return new V4d(-1, this.z, 1, this.y); }
  get nzpz(): V4d { return new V4d(-1, this.z, 1, this.z); }
  get nzpn(): V4d { return new V4d(-1, this.z, 1, -1); }
  get nzpo(): V4d { return new V4d(-1, this.z, 1, 0); }
  get nzpp(): V4d { return new V4d(-1, this.z, 1, 1); }
  get nnxx(): V4d { return new V4d(-1, -1, this.x, this.x); }
  get nnxy(): V4d { return new V4d(-1, -1, this.x, this.y); }
  get nnxz(): V4d { return new V4d(-1, -1, this.x, this.z); }
  get nnxn(): V4d { return new V4d(-1, -1, this.x, -1); }
  get nnxo(): V4d { return new V4d(-1, -1, this.x, 0); }
  get nnxp(): V4d { return new V4d(-1, -1, this.x, 1); }
  get nnyx(): V4d { return new V4d(-1, -1, this.y, this.x); }
  get nnyy(): V4d { return new V4d(-1, -1, this.y, this.y); }
  get nnyz(): V4d { return new V4d(-1, -1, this.y, this.z); }
  get nnyn(): V4d { return new V4d(-1, -1, this.y, -1); }
  get nnyo(): V4d { return new V4d(-1, -1, this.y, 0); }
  get nnyp(): V4d { return new V4d(-1, -1, this.y, 1); }
  get nnzx(): V4d { return new V4d(-1, -1, this.z, this.x); }
  get nnzy(): V4d { return new V4d(-1, -1, this.z, this.y); }
  get nnzz(): V4d { return new V4d(-1, -1, this.z, this.z); }
  get nnzn(): V4d { return new V4d(-1, -1, this.z, -1); }
  get nnzo(): V4d { return new V4d(-1, -1, this.z, 0); }
  get nnzp(): V4d { return new V4d(-1, -1, this.z, 1); }
  get nnnx(): V4d { return new V4d(-1, -1, -1, this.x); }
  get nnny(): V4d { return new V4d(-1, -1, -1, this.y); }
  get nnnz(): V4d { return new V4d(-1, -1, -1, this.z); }
  get nnox(): V4d { return new V4d(-1, -1, 0, this.x); }
  get nnoy(): V4d { return new V4d(-1, -1, 0, this.y); }
  get nnoz(): V4d { return new V4d(-1, -1, 0, this.z); }
  get nnpx(): V4d { return new V4d(-1, -1, 1, this.x); }
  get nnpy(): V4d { return new V4d(-1, -1, 1, this.y); }
  get nnpz(): V4d { return new V4d(-1, -1, 1, this.z); }
  get noxx(): V4d { return new V4d(-1, 0, this.x, this.x); }
  get noxy(): V4d { return new V4d(-1, 0, this.x, this.y); }
  get noxz(): V4d { return new V4d(-1, 0, this.x, this.z); }
  get noxn(): V4d { return new V4d(-1, 0, this.x, -1); }
  get noxo(): V4d { return new V4d(-1, 0, this.x, 0); }
  get noxp(): V4d { return new V4d(-1, 0, this.x, 1); }
  get noyx(): V4d { return new V4d(-1, 0, this.y, this.x); }
  get noyy(): V4d { return new V4d(-1, 0, this.y, this.y); }
  get noyz(): V4d { return new V4d(-1, 0, this.y, this.z); }
  get noyn(): V4d { return new V4d(-1, 0, this.y, -1); }
  get noyo(): V4d { return new V4d(-1, 0, this.y, 0); }
  get noyp(): V4d { return new V4d(-1, 0, this.y, 1); }
  get nozx(): V4d { return new V4d(-1, 0, this.z, this.x); }
  get nozy(): V4d { return new V4d(-1, 0, this.z, this.y); }
  get nozz(): V4d { return new V4d(-1, 0, this.z, this.z); }
  get nozn(): V4d { return new V4d(-1, 0, this.z, -1); }
  get nozo(): V4d { return new V4d(-1, 0, this.z, 0); }
  get nozp(): V4d { return new V4d(-1, 0, this.z, 1); }
  get nonx(): V4d { return new V4d(-1, 0, -1, this.x); }
  get nony(): V4d { return new V4d(-1, 0, -1, this.y); }
  get nonz(): V4d { return new V4d(-1, 0, -1, this.z); }
  get noox(): V4d { return new V4d(-1, 0, 0, this.x); }
  get nooy(): V4d { return new V4d(-1, 0, 0, this.y); }
  get nooz(): V4d { return new V4d(-1, 0, 0, this.z); }
  get nopx(): V4d { return new V4d(-1, 0, 1, this.x); }
  get nopy(): V4d { return new V4d(-1, 0, 1, this.y); }
  get nopz(): V4d { return new V4d(-1, 0, 1, this.z); }
  get npxx(): V4d { return new V4d(-1, 1, this.x, this.x); }
  get npxy(): V4d { return new V4d(-1, 1, this.x, this.y); }
  get npxz(): V4d { return new V4d(-1, 1, this.x, this.z); }
  get npxn(): V4d { return new V4d(-1, 1, this.x, -1); }
  get npxo(): V4d { return new V4d(-1, 1, this.x, 0); }
  get npxp(): V4d { return new V4d(-1, 1, this.x, 1); }
  get npyx(): V4d { return new V4d(-1, 1, this.y, this.x); }
  get npyy(): V4d { return new V4d(-1, 1, this.y, this.y); }
  get npyz(): V4d { return new V4d(-1, 1, this.y, this.z); }
  get npyn(): V4d { return new V4d(-1, 1, this.y, -1); }
  get npyo(): V4d { return new V4d(-1, 1, this.y, 0); }
  get npyp(): V4d { return new V4d(-1, 1, this.y, 1); }
  get npzx(): V4d { return new V4d(-1, 1, this.z, this.x); }
  get npzy(): V4d { return new V4d(-1, 1, this.z, this.y); }
  get npzz(): V4d { return new V4d(-1, 1, this.z, this.z); }
  get npzn(): V4d { return new V4d(-1, 1, this.z, -1); }
  get npzo(): V4d { return new V4d(-1, 1, this.z, 0); }
  get npzp(): V4d { return new V4d(-1, 1, this.z, 1); }
  get npnx(): V4d { return new V4d(-1, 1, -1, this.x); }
  get npny(): V4d { return new V4d(-1, 1, -1, this.y); }
  get npnz(): V4d { return new V4d(-1, 1, -1, this.z); }
  get npox(): V4d { return new V4d(-1, 1, 0, this.x); }
  get npoy(): V4d { return new V4d(-1, 1, 0, this.y); }
  get npoz(): V4d { return new V4d(-1, 1, 0, this.z); }
  get nppx(): V4d { return new V4d(-1, 1, 1, this.x); }
  get nppy(): V4d { return new V4d(-1, 1, 1, this.y); }
  get nppz(): V4d { return new V4d(-1, 1, 1, this.z); }
  get oxxn(): V4d { return new V4d(0, this.x, this.x, -1); }
  get oxyn(): V4d { return new V4d(0, this.x, this.y, -1); }
  get oxzn(): V4d { return new V4d(0, this.x, this.z, -1); }
  get oxnx(): V4d { return new V4d(0, this.x, -1, this.x); }
  get oxny(): V4d { return new V4d(0, this.x, -1, this.y); }
  get oxnz(): V4d { return new V4d(0, this.x, -1, this.z); }
  get oxnn(): V4d { return new V4d(0, this.x, -1, -1); }
  get oxno(): V4d { return new V4d(0, this.x, -1, 0); }
  get oxnp(): V4d { return new V4d(0, this.x, -1, 1); }
  get oxon(): V4d { return new V4d(0, this.x, 0, -1); }
  get oxpn(): V4d { return new V4d(0, this.x, 1, -1); }
  get oyxn(): V4d { return new V4d(0, this.y, this.x, -1); }
  get oyyn(): V4d { return new V4d(0, this.y, this.y, -1); }
  get oyzn(): V4d { return new V4d(0, this.y, this.z, -1); }
  get oynx(): V4d { return new V4d(0, this.y, -1, this.x); }
  get oyny(): V4d { return new V4d(0, this.y, -1, this.y); }
  get oynz(): V4d { return new V4d(0, this.y, -1, this.z); }
  get oynn(): V4d { return new V4d(0, this.y, -1, -1); }
  get oyno(): V4d { return new V4d(0, this.y, -1, 0); }
  get oynp(): V4d { return new V4d(0, this.y, -1, 1); }
  get oyon(): V4d { return new V4d(0, this.y, 0, -1); }
  get oypn(): V4d { return new V4d(0, this.y, 1, -1); }
  get ozxn(): V4d { return new V4d(0, this.z, this.x, -1); }
  get ozyn(): V4d { return new V4d(0, this.z, this.y, -1); }
  get ozzn(): V4d { return new V4d(0, this.z, this.z, -1); }
  get oznx(): V4d { return new V4d(0, this.z, -1, this.x); }
  get ozny(): V4d { return new V4d(0, this.z, -1, this.y); }
  get oznz(): V4d { return new V4d(0, this.z, -1, this.z); }
  get oznn(): V4d { return new V4d(0, this.z, -1, -1); }
  get ozno(): V4d { return new V4d(0, this.z, -1, 0); }
  get oznp(): V4d { return new V4d(0, this.z, -1, 1); }
  get ozon(): V4d { return new V4d(0, this.z, 0, -1); }
  get ozpn(): V4d { return new V4d(0, this.z, 1, -1); }
  get onxx(): V4d { return new V4d(0, -1, this.x, this.x); }
  get onxy(): V4d { return new V4d(0, -1, this.x, this.y); }
  get onxz(): V4d { return new V4d(0, -1, this.x, this.z); }
  get onxn(): V4d { return new V4d(0, -1, this.x, -1); }
  get onxo(): V4d { return new V4d(0, -1, this.x, 0); }
  get onxp(): V4d { return new V4d(0, -1, this.x, 1); }
  get onyx(): V4d { return new V4d(0, -1, this.y, this.x); }
  get onyy(): V4d { return new V4d(0, -1, this.y, this.y); }
  get onyz(): V4d { return new V4d(0, -1, this.y, this.z); }
  get onyn(): V4d { return new V4d(0, -1, this.y, -1); }
  get onyo(): V4d { return new V4d(0, -1, this.y, 0); }
  get onyp(): V4d { return new V4d(0, -1, this.y, 1); }
  get onzx(): V4d { return new V4d(0, -1, this.z, this.x); }
  get onzy(): V4d { return new V4d(0, -1, this.z, this.y); }
  get onzz(): V4d { return new V4d(0, -1, this.z, this.z); }
  get onzn(): V4d { return new V4d(0, -1, this.z, -1); }
  get onzo(): V4d { return new V4d(0, -1, this.z, 0); }
  get onzp(): V4d { return new V4d(0, -1, this.z, 1); }
  get onnx(): V4d { return new V4d(0, -1, -1, this.x); }
  get onny(): V4d { return new V4d(0, -1, -1, this.y); }
  get onnz(): V4d { return new V4d(0, -1, -1, this.z); }
  get onox(): V4d { return new V4d(0, -1, 0, this.x); }
  get onoy(): V4d { return new V4d(0, -1, 0, this.y); }
  get onoz(): V4d { return new V4d(0, -1, 0, this.z); }
  get onpx(): V4d { return new V4d(0, -1, 1, this.x); }
  get onpy(): V4d { return new V4d(0, -1, 1, this.y); }
  get onpz(): V4d { return new V4d(0, -1, 1, this.z); }
  get ooxn(): V4d { return new V4d(0, 0, this.x, -1); }
  get ooyn(): V4d { return new V4d(0, 0, this.y, -1); }
  get oozn(): V4d { return new V4d(0, 0, this.z, -1); }
  get oonx(): V4d { return new V4d(0, 0, -1, this.x); }
  get oony(): V4d { return new V4d(0, 0, -1, this.y); }
  get oonz(): V4d { return new V4d(0, 0, -1, this.z); }
  get opxn(): V4d { return new V4d(0, 1, this.x, -1); }
  get opyn(): V4d { return new V4d(0, 1, this.y, -1); }
  get opzn(): V4d { return new V4d(0, 1, this.z, -1); }
  get opnx(): V4d { return new V4d(0, 1, -1, this.x); }
  get opny(): V4d { return new V4d(0, 1, -1, this.y); }
  get opnz(): V4d { return new V4d(0, 1, -1, this.z); }
  get pxxn(): V4d { return new V4d(1, this.x, this.x, -1); }
  get pxyn(): V4d { return new V4d(1, this.x, this.y, -1); }
  get pxzn(): V4d { return new V4d(1, this.x, this.z, -1); }
  get pxnx(): V4d { return new V4d(1, this.x, -1, this.x); }
  get pxny(): V4d { return new V4d(1, this.x, -1, this.y); }
  get pxnz(): V4d { return new V4d(1, this.x, -1, this.z); }
  get pxnn(): V4d { return new V4d(1, this.x, -1, -1); }
  get pxno(): V4d { return new V4d(1, this.x, -1, 0); }
  get pxnp(): V4d { return new V4d(1, this.x, -1, 1); }
  get pxon(): V4d { return new V4d(1, this.x, 0, -1); }
  get pxpn(): V4d { return new V4d(1, this.x, 1, -1); }
  get pyxn(): V4d { return new V4d(1, this.y, this.x, -1); }
  get pyyn(): V4d { return new V4d(1, this.y, this.y, -1); }
  get pyzn(): V4d { return new V4d(1, this.y, this.z, -1); }
  get pynx(): V4d { return new V4d(1, this.y, -1, this.x); }
  get pyny(): V4d { return new V4d(1, this.y, -1, this.y); }
  get pynz(): V4d { return new V4d(1, this.y, -1, this.z); }
  get pynn(): V4d { return new V4d(1, this.y, -1, -1); }
  get pyno(): V4d { return new V4d(1, this.y, -1, 0); }
  get pynp(): V4d { return new V4d(1, this.y, -1, 1); }
  get pyon(): V4d { return new V4d(1, this.y, 0, -1); }
  get pypn(): V4d { return new V4d(1, this.y, 1, -1); }
  get pzxn(): V4d { return new V4d(1, this.z, this.x, -1); }
  get pzyn(): V4d { return new V4d(1, this.z, this.y, -1); }
  get pzzn(): V4d { return new V4d(1, this.z, this.z, -1); }
  get pznx(): V4d { return new V4d(1, this.z, -1, this.x); }
  get pzny(): V4d { return new V4d(1, this.z, -1, this.y); }
  get pznz(): V4d { return new V4d(1, this.z, -1, this.z); }
  get pznn(): V4d { return new V4d(1, this.z, -1, -1); }
  get pzno(): V4d { return new V4d(1, this.z, -1, 0); }
  get pznp(): V4d { return new V4d(1, this.z, -1, 1); }
  get pzon(): V4d { return new V4d(1, this.z, 0, -1); }
  get pzpn(): V4d { return new V4d(1, this.z, 1, -1); }
  get pnxx(): V4d { return new V4d(1, -1, this.x, this.x); }
  get pnxy(): V4d { return new V4d(1, -1, this.x, this.y); }
  get pnxz(): V4d { return new V4d(1, -1, this.x, this.z); }
  get pnxn(): V4d { return new V4d(1, -1, this.x, -1); }
  get pnxo(): V4d { return new V4d(1, -1, this.x, 0); }
  get pnxp(): V4d { return new V4d(1, -1, this.x, 1); }
  get pnyx(): V4d { return new V4d(1, -1, this.y, this.x); }
  get pnyy(): V4d { return new V4d(1, -1, this.y, this.y); }
  get pnyz(): V4d { return new V4d(1, -1, this.y, this.z); }
  get pnyn(): V4d { return new V4d(1, -1, this.y, -1); }
  get pnyo(): V4d { return new V4d(1, -1, this.y, 0); }
  get pnyp(): V4d { return new V4d(1, -1, this.y, 1); }
  get pnzx(): V4d { return new V4d(1, -1, this.z, this.x); }
  get pnzy(): V4d { return new V4d(1, -1, this.z, this.y); }
  get pnzz(): V4d { return new V4d(1, -1, this.z, this.z); }
  get pnzn(): V4d { return new V4d(1, -1, this.z, -1); }
  get pnzo(): V4d { return new V4d(1, -1, this.z, 0); }
  get pnzp(): V4d { return new V4d(1, -1, this.z, 1); }
  get pnnx(): V4d { return new V4d(1, -1, -1, this.x); }
  get pnny(): V4d { return new V4d(1, -1, -1, this.y); }
  get pnnz(): V4d { return new V4d(1, -1, -1, this.z); }
  get pnox(): V4d { return new V4d(1, -1, 0, this.x); }
  get pnoy(): V4d { return new V4d(1, -1, 0, this.y); }
  get pnoz(): V4d { return new V4d(1, -1, 0, this.z); }
  get pnpx(): V4d { return new V4d(1, -1, 1, this.x); }
  get pnpy(): V4d { return new V4d(1, -1, 1, this.y); }
  get pnpz(): V4d { return new V4d(1, -1, 1, this.z); }
  get poxn(): V4d { return new V4d(1, 0, this.x, -1); }
  get poyn(): V4d { return new V4d(1, 0, this.y, -1); }
  get pozn(): V4d { return new V4d(1, 0, this.z, -1); }
  get ponx(): V4d { return new V4d(1, 0, -1, this.x); }
  get pony(): V4d { return new V4d(1, 0, -1, this.y); }
  get ponz(): V4d { return new V4d(1, 0, -1, this.z); }
  get ppxn(): V4d { return new V4d(1, 1, this.x, -1); }
  get ppyn(): V4d { return new V4d(1, 1, this.y, -1); }
  get ppzn(): V4d { return new V4d(1, 1, this.z, -1); }
  get ppnx(): V4d { return new V4d(1, 1, -1, this.x); }
  get ppny(): V4d { return new V4d(1, 1, -1, this.y); }
  get ppnz(): V4d { return new V4d(1, 1, -1, this.z); }
  static get ooo(): V3d { return new V3d(0, 0, 0); }
  static get ooi(): V3d { return new V3d(0, 0, 1); }
  static get oio(): V3d { return new V3d(0, 1, 0); }
  static get oii(): V3d { return new V3d(0, 1, 1); }
  static get ioo(): V3d { return new V3d(1, 0, 0); }
  static get ioi(): V3d { return new V3d(1, 0, 1); }
  static get iio(): V3d { return new V3d(1, 1, 0); }
  static get iii(): V3d { return new V3d(1, 1, 1); }
  static get nnn(): V3d { return new V3d(-1, -1, -1); }
  static get nno(): V3d { return new V3d(-1, -1, 0); }
  static get nnp(): V3d { return new V3d(-1, -1, 1); }
  static get non(): V3d { return new V3d(-1, 0, -1); }
  static get noo(): V3d { return new V3d(-1, 0, 0); }
  static get nop(): V3d { return new V3d(-1, 0, 1); }
  static get npn(): V3d { return new V3d(-1, 1, -1); }
  static get npo(): V3d { return new V3d(-1, 1, 0); }
  static get npp(): V3d { return new V3d(-1, 1, 1); }
  static get onn(): V3d { return new V3d(0, -1, -1); }
  static get ono(): V3d { return new V3d(0, -1, 0); }
  static get onp(): V3d { return new V3d(0, -1, 1); }
  static get oon(): V3d { return new V3d(0, 0, -1); }
  static get opn(): V3d { return new V3d(0, 1, -1); }
  static get pnn(): V3d { return new V3d(1, -1, -1); }
  static get pno(): V3d { return new V3d(1, -1, 0); }
  static get pnp(): V3d { return new V3d(1, -1, 1); }
  static get pon(): V3d { return new V3d(1, 0, -1); }
  static get ppn(): V3d { return new V3d(1, 1, -1); }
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
  get normalized(): V3d { return ((l) => { if (l === 0) return new V3d(0, 0, 0); const s = 1 / l; return new V3d(this.x * s, this.y * s, this.z * s); })(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z)); }
  reciprocal(): V3d { return new V3d((1 / this.x), (1 / this.y), (1 / this.z)); }
  get size3d(): V3d { return this; }
  get dim(): number { return 3; }
  static get dimension(): number { return 3; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3l(): V3l { return new V3l(this.x, this.y, this.z); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z)); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), 0); }
  toV4l(): V4l { return new V4l(this.x, this.y, this.z, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  toFloorV3l(): V3l { return new V3l(Math.floor(this.x), Math.floor(this.y), Math.floor(this.z)); }
  toCeilingV3l(): V3l { return new V3l(Math.ceil(this.x), Math.ceil(this.y), Math.ceil(this.z)); }
  toV2iInhomo(): V2i { return new V2i(Math.trunc(this.x / this.z), Math.trunc(this.y / this.z)); }
  toV2lInhomo(): V2l { return new V2l(this.x / this.z, this.y / this.z); }
  toV2fInhomo(): V2f { return new V2f(Math.fround(this.x / this.z), Math.fround(this.y / this.z)); }
  toV2dInhomo(): V2d { return new V2d(this.x / this.z, this.y / this.z); }
  toV4iHomo(): V4i { return new V4i(this.x, this.y, this.z, 1); }
  toV4lHomo(): V4l { return new V4l(this.x, this.y, this.z, 1); }
  toV4fHomo(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 1); }
  toV4dHomo(): V4d { return new V4d(this.x, this.y, this.z, 1); }
  static fromV3i(v: V3i): V3d { return new V3d(v); }
  static fromV3ui(v: V3ui): V3d { return new V3d(v); }
  static fromV3l(v: V3l): V3d { return new V3d(v); }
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
  getValueAt(index: number): number { return this._data[index]!; }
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
  floatToBits(): V3l { return new V3l(F.doubleToBits(this.x), F.doubleToBits(this.y), F.doubleToBits(this.z)); }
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
    { const own = p.lerp; p.lerp = function (this: V3d, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array), at = (v: any, i: number) => Number(v._data[i]); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, at(a, 0), at(b, 0))) : F.lerpOf(this.x, at(a, 0), at(b, 0))), (whole ? F.roundHalfEven(F.lerpOf(this.y, at(a, 1), at(b, 1))) : F.lerpOf(this.y, at(a, 1), at(b, 1))), (whole ? F.roundHalfEven(F.lerpOf(this.z, at(a, 2), at(b, 2))) : F.lerpOf(this.z, at(a, 2), at(b, 2)))); }; }
    { const own = p.equals; p.equals = function (this: V3d, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o && this.z === o : own.call(this, o); }; }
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

