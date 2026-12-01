// V3f — 3-component float32 vector.
//
// Backed by a `Float32Array` of length 3. Construction takes ownership
// of a fresh buffer; `V3f.viewOnto(buffer, byteOffset)` constructs an
// instance that aliases existing storage (used by V3fArray).
//
// Both forms share the same prototype, so every method works
// identically whether the V3f owns its bytes or views into a packed
// V3fArray.
//
// Precision: every write goes through `Float32Array`'s assignment,
// which rounds to nearest f32 — so `new V3f(1.1, 0, 0).x ===
// V3fArray.fromIterable([new V3f(1.1, 0, 0)]).get(0).x` always.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2f } from "./v2f.js";
import { V3b } from "./v3b.js";
import type { Sw3x2, Sw3x3 } from "./swizzle.js";
import type { M33f } from "../matrix/m33f.js";
import * as G from "./pointGeometry.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, vectorArgs, type VectorArg } from "./args.js";
import { V4f } from "./v4f.js";
import { V2i } from "./v2i.js";
import { V2d } from "./v2d.js";
import { V3i } from "./v3i.js";
import { V3d } from "./v3d.js";
import { V4i } from "./v4i.js";
import { V4d } from "./v4d.js";
import { V3ui } from "./v3ui.js";
import { M33f as GenM33f } from "../matrix/m33f.js";
// </generated imports>

const F32_BYTES = 4;
const COMPONENT_COUNT = 3;
const BYTES = COMPONENT_COUNT * F32_BYTES;

export class V3f {
  /** Brand: marks this class as an aardvark math type for the operator plugin. */
  static readonly __aardworxMathBrand: "V3f" = "V3f";

  /**
   * Backing storage. Length 3. Either freshly allocated (owned form)
   * or a subarray over a larger buffer (view form, returned by
   * `V3fArray.viewAt`).
   * @internal
   */
  readonly _data: Float32Array;

  /**
   * Construct a V3f from three scalars or a (V2f, scalar) /
   * (scalar, V2f) promotion. Mirrors the GLSL/WGSL `vec3(...)`
   * forms.
   */
  constructor(x?: number, y?: number, z?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0, z: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || arguments.length === 1) [x, y, z] = vectorArgs(3, arguments, false) as [number, number, number];
    this._data = new Float32Array([x, y, z] as number[]);
  }

  /**
   * Constructs a V3f that *aliases* the given buffer at the given
   * byte offset. Mutations write through to the buffer. Used
   * internally by V3fArray; rarely needed by users.
   */
  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V3f {
    const v = Object.create(V3f.prototype) as { _data: Float32Array };
    v._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V3f;
  }

  /** Number of components (always 3). */
  static readonly componentCount = COMPONENT_COUNT;
  /** Byte size of one V3f (12). */
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly zero: V3f = new V3f(0, 0, 0);
  static readonly one: V3f = new V3f(1, 1, 1);
  static readonly unitX: V3f = new V3f(1, 0, 0);
  static readonly unitY: V3f = new V3f(0, 1, 0);
  static readonly unitZ: V3f = new V3f(0, 0, 1);

  // I/O constants — see comment in v2f.ts. 8 combinations.
  static readonly OOO: V3f = new V3f(0, 0, 0);
  static readonly OOI: V3f = new V3f(0, 0, 1);
  static readonly OIO: V3f = new V3f(0, 1, 0);
  static readonly OII: V3f = new V3f(0, 1, 1);
  static readonly IOO: V3f = new V3f(1, 0, 0);
  static readonly IOI: V3f = new V3f(1, 0, 1);
  static readonly IIO: V3f = new V3f(1, 1, 0);
  static readonly III: V3f = new V3f(1, 1, 1);

  /** Same value in all components. */
  static splat(s: number): V3f {
    return new V3f(s, s, s);
  }

  /** Copies an existing V3f. */
  static copy(other: V3f): V3f {
    return new V3f(other._data[0]!, other._data[1]!, other._data[2]!);
  }

  /** Reads three consecutive components from `arr` starting at `offset`. */
  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V3f {
    return new V3f(arr[offset]!, arr[offset + 1]!, arr[offset + 2]!);
  }

  // ---------- component access ----------

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }
  get z(): number { return this._data[2]!; }
  set z(v: number) { this._data[2] = v; }

  // ---------- additive group ----------

  add(other: V3f): V3f {
    return new V3f(
      this._data[0]! + other._data[0]!,
      this._data[1]! + other._data[1]!,
      this._data[2]! + other._data[2]!,
    );
  }

  sub(other: V3f): V3f {
    return new V3f(
      this._data[0]! - other._data[0]!,
      this._data[1]! - other._data[1]!,
      this._data[2]! - other._data[2]!,
    );
  }

  neg(): V3f {
    return new V3f(-this._data[0]!, -this._data[1]!, -this._data[2]!);
  }

  // ---------- vector space ----------

  /** Component-wise multiply by another vector OR scalar multiply. */
  mul(other: V3f | number): V3f;
  mul(m: M33f): V3f;
  mul(other: V3f | number | M33f): V3f {
    if (typeof other === "number") {
      return new V3f(
        this._data[0]! * other,
        this._data[1]! * other,
        this._data[2]! * other,
      );
    }
    // Row-vector × matrix: (v · M)[c] = Σ v[r] · M[r,c]. M33f is row-
    // major (M[r,c] = m._data[r*3 + c]).
    if (other._data.length === 9) {
      const m = other._data;
      const v0 = this._data[0]!, v1 = this._data[1]!, v2 = this._data[2]!;
      return new V3f(
        v0 * m[0]! + v1 * m[3]! + v2 * m[6]!,
        v0 * m[1]! + v1 * m[4]! + v2 * m[7]!,
        v0 * m[2]! + v1 * m[5]! + v2 * m[8]!,
      );
    }
    return new V3f(
      this._data[0]! * other._data[0]!,
      this._data[1]! * other._data[1]!,
      this._data[2]! * other._data[2]!,
    );
  }

  div(other: V3f | number): V3f {
    if (typeof other === "number") {
      const inv = 1 / other;
      return new V3f(
        this._data[0]! * inv,
        this._data[1]! * inv,
        this._data[2]! * inv,
      );
    }
    return new V3f(
      this._data[0]! / other._data[0]!,
      this._data[1]! / other._data[1]!,
      this._data[2]! / other._data[2]!,
    );
  }

  mod(other: V3f | number): V3f {
    if (typeof other === "number") {
      return new V3f(
        this._data[0]! % other,
        this._data[1]! % other,
        this._data[2]! % other,
      );
    }
    return new V3f(
      this._data[0]! % other._data[0]!,
      this._data[1]! % other._data[1]!,
      this._data[2]! % other._data[2]!,
    );
  }

  // ---------- vector geometry ----------

  dot(other: V3f): number {
    return (
      this._data[0]! * other._data[0]! +
      this._data[1]! * other._data[1]! +
      this._data[2]! * other._data[2]!
    );
  }

  cross(other: V3f): V3f {
    const ax = this._data[0]!, ay = this._data[1]!, az = this._data[2]!;
    const bx = other._data[0]!, by = other._data[1]!, bz = other._data[2]!;
    return new V3f(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx);
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!, z = this._data[2]!;
    return x * x + y * y + z * z;
  }

  length(): number {
    return Math.sqrt(this.lengthSquared());
  }

  distanceSquared(other: V3f): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    const dz = this._data[2]! - other._data[2]!;
    return dx * dx + dy * dy + dz * dz;
  }

  distance(other: V3f): number {
    return Math.sqrt(this.distanceSquared(other));
  }

  /** Returns a unit-length vector. Result is `(NaN, NaN, NaN)` if `this` has length 0. */
  normalize(): V3f {
    return this.div(this.length());
  }

  /** Returns a unit-length vector, or the supplied fallback if `this` has length 0. */
  normalizeSafe(fallback: V3f = V3f.zero): V3f {
    const len = this.length();
    return len > 0 ? this.div(len) : fallback;
  }

  /** `this + (other - this) * t`, component-wise. */
  lerp(other: V3f, t: number): V3f {
    return new V3f(
      this._data[0]! + (other._data[0]! - this._data[0]!) * t,
      this._data[1]! + (other._data[1]! - this._data[1]!) * t,
      this._data[2]! + (other._data[2]! - this._data[2]!) * t,
    );
  }

  // ---------- component-wise math ----------

  abs(): V3f {
    return new V3f(
      Math.abs(this._data[0]!),
      Math.abs(this._data[1]!),
      Math.abs(this._data[2]!),
    );
  }

  floor(): V3f {
    return new V3f(
      Math.floor(this._data[0]!),
      Math.floor(this._data[1]!),
      Math.floor(this._data[2]!),
    );
  }

  ceil(): V3f {
    return new V3f(
      Math.ceil(this._data[0]!),
      Math.ceil(this._data[1]!),
      Math.ceil(this._data[2]!),
    );
  }

  round(): V3f {
    return new V3f(
      Math.round(this._data[0]!),
      Math.round(this._data[1]!),
      Math.round(this._data[2]!),
    );
  }

  fract(): V3f {
    return new V3f(
      this._data[0]! - Math.floor(this._data[0]!),
      this._data[1]! - Math.floor(this._data[1]!),
      this._data[2]! - Math.floor(this._data[2]!),
    );
  }

  sign(): V3f {
    return new V3f(
      Math.sign(this._data[0]!),
      Math.sign(this._data[1]!),
      Math.sign(this._data[2]!),
    );
  }

  min(other: V3f): V3f {
    return new V3f(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
    );
  }

  max(other: V3f): V3f {
    return new V3f(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
    );
  }

  clamp(lo: V3f, hi: V3f): V3f {
    return new V3f(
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

  lt(other: V3f): V3b {
    return new V3b(
      this._data[0]! < other._data[0]!,
      this._data[1]! < other._data[1]!,
      this._data[2]! < other._data[2]!,
    );
  }
  le(other: V3f): V3b {
    return new V3b(
      this._data[0]! <= other._data[0]!,
      this._data[1]! <= other._data[1]!,
      this._data[2]! <= other._data[2]!,
    );
  }
  gt(other: V3f): V3b {
    return new V3b(
      this._data[0]! > other._data[0]!,
      this._data[1]! > other._data[1]!,
      this._data[2]! > other._data[2]!,
    );
  }
  ge(other: V3f): V3b {
    return new V3b(
      this._data[0]! >= other._data[0]!,
      this._data[1]! >= other._data[1]!,
      this._data[2]! >= other._data[2]!,
    );
  }
  eq(other: V3f): V3b {
    return new V3b(
      this._data[0]! === other._data[0]!,
      this._data[1]! === other._data[1]!,
      this._data[2]! === other._data[2]!,
    );
  }
  neq(other: V3f): V3b {
    return new V3b(
      this._data[0]! !== other._data[0]!,
      this._data[1]! !== other._data[1]!,
      this._data[2]! !== other._data[2]!,
    );
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V3f)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2]
    );
  }

  approxEqual(other: V3f, eps: number): boolean {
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
    return `V3f(${this._data[0]}, ${this._data[1]}, ${this._data[2]})`;
  }

  // ---------- operator overloads (boperators) ----------


  // Compound-assignment forms: boperators dispatches `v += w` to v["+="](w),
  // which must mutate `this` in place (the result of the call is discarded).
  "+="(o: V3f): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
    this._data[2]! += o._data[2]!;
  }
  "-="(o: V3f): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
    this._data[2]! -= o._data[2]!;
  }
  "*="(o: V3f): void;
  "*="(o: number): void;
  "*="(o: V3f | number): void {
    if (typeof o === "number") {
      this._data[0]! *= o;
      this._data[1]! *= o;
      this._data[2]! *= o;
    } else {
      this._data[0]! *= o._data[0]!;
      this._data[1]! *= o._data[1]!;
      this._data[2]! *= o._data[2]!;
    }
  }
  "/="(o: V3f): void;
  "/="(o: number): void;
  "/="(o: V3f | number): void {
    if (typeof o === "number") {
      const inv = 1 / o;
      this._data[0]! *= inv;
      this._data[1]! *= inv;
      this._data[2]! *= inv;
    } else {
      this._data[0]! /= o._data[0]!;
      this._data[1]! /= o._data[1]!;
      this._data[2]! /= o._data[2]!;
    }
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
  static addInto(a: V3f, b: V3f, target: V3f): V3f {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    target._data[2] = a._data[2]! + b._data[2]!;
    return target;
  }

  static subInto(a: V3f, b: V3f, target: V3f): V3f {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    target._data[2] = a._data[2]! - b._data[2]!;
    return target;
  }

  static mulInto(a: V3f, b: V3f | number, target: V3f): V3f {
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
  static copyInto(from: V3f, target: V3f): V3f {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    return target;
  }
  // ── Geometry (Aardvark.Base's GeometryFun, Parallelism, Orthogonality, LinearCombination, Vec) ──
  // The shapes are told apart by their parts (see pointGeometry.ts), so this file imports none of them.

  /** The closest point of a Box3f, Line3, Ray3 (as an infinite line), Plane3, Sphere3, Cylinder3 (its shell) or Triangle3 to this point. */
  getClosestPointOn(shape: G.ClosestPointShape<V3f>): V3f { return new V3f(...G.closestPointOn(this, shape)); }
  /** The closest point of the segment p0-p1. */
  getClosestPointOnLine(p0: V3f, p1: V3f): V3f { return new V3f(...G.closestPointOnLine(this, p0, p1).point); }
  /** Where along the segment p0-p1 (0 to 1) its closest point lies. */
  getClosestPointOnLineT(p0: V3f, p1: V3f): number { return G.closestPointOnLine(this, p0, p1).t; }
  getClosestPointOnTriangle(p0: V3f, p1: V3f, p2: V3f): V3f { return new V3f(...G.closestPointOnTriangle(this, p0, p1, p2)); }
  /** The squared distance to a box; 0 inside. */
  getDistanceSquared(box: G.BoxLike<V3f>): number { return G.distanceSquaredToBox(this, box); }
  /** The distance to a Box3f, Line3, Ray3 (as an infinite line), Plane3 or Triangle3. */
  getMinimalDistanceTo(shape: G.DistanceShape<V3f>): number { return G.minimalDistanceTo(this, shape); }
  /** The distance to the segment p0-p1. */
  distanceToLine(p0: V3f, p1: V3f): number { return G.distanceToLine(this, p0, p1); }
  /** The distance to the line through p0 and p1. */
  distanceToInfiniteLine(p0: V3f, p1: V3f): number { return G.distanceToInfiniteLine(this, p0, p1); }
  /** Without epsilon: the cross product is tiny. With epsilon: the unit vectors are equal or opposite within it. */
  isParallelTo(v: V3f, epsilon?: number): boolean { return epsilon === undefined ? G.isParallel(this, v, 4 * 1.1920928955078125e-7, Math.fround) : G.isParallelWithin(this, v, epsilon); }
  isOrthogonalTo(v: V3f): boolean { return G.isOrthogonal(this, v, 4 * 1.1920928955078125e-7, Math.fround); }
  /** Whether this vector is a multiple of u, or (with v) lies in the plane u and v span. */
  isLinearCombinationOf(u: V3f, v?: V3f): boolean {
    if (v === undefined) return G.isParallel(this, u, 4 * 1.1920928955078125e-7, Math.fround);
    const n = G.crossOf(u, v);
    return G.isOrthogonal({ x: Math.fround(n[0]), y: Math.fround(n[1]), z: Math.fround(n[2]) }, this, 4 * 1.1920928955078125e-7, Math.fround);
  }
  /** The angle to another vector, in radians; stable for nearly parallel vectors. */
  angleBetween(y: V3f): number { return G.angleBetween(this, y); }
  /** The angle to another unit vector by the arc cosine of the dot product. */
  angleBetweenFast(y: V3f): number { return G.angleBetweenFast(this, y); }
  /** A unit vector normal to this one: its cross product with the axis it is least aligned with. */
  axisAlignedNormal(): V3f { return new V3f(...G.axisAlignedNormal(this)); }
  /** The matrix m with m * w = this x w. */
  crossMatrix(): GenM33f { return new GenM33f(0, -this.z, this.y, this.z, 0, -this.x, -this.y, this.x, 0); }
  /** This direction mirrored at the plane with the given unit normal. */
  reflect(normal: V3f): V3f { return new V3f(...G.reflect(this, normal)); }
  /** This unit direction refracted at a surface with the given unit normal and ratio of indices; zero on total reflection. */
  refract(normal: V3f, eta: number): V3f { return new V3f(...G.refract(this, normal, eta)); }
  /** This direction scaled so that it lies on the cube of side 2 around the origin. */
  get cubeMapped(): V3f { return new V3f(...G.cubeMapped(this)); }
  /** The cube face this direction points at: 0..2 for -x, -y, -z, 3..5 for +x, +y, +z. */
  get cubeFaceCode(): number { return G.cubeFaceCode(this); }
  static fromCubeFaceCode(i: number): V3f { return new V3f(...G.cubeFaces[i]!); }
  /** (phi, theta): the angle around z from x, and the angle up from the xy plane. */
  sphericalFromCartesian(): V2f { return new V2f(...G.sphericalFromCartesian(this)); }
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
  anyTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon || Math.abs(this.z) < epsilon; }
  allTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon; }
  isTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon && Math.abs(this.z) < epsilon; }
  get isNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y) || Number.isNaN(this.z); }
  get isInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity) || (this.z === Infinity || this.z === -Infinity); }
  get isPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity) || (this.z === Infinity); }
  get isNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity) || (this.z === -Infinity); }
  get isFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(this.z); }
  static get half(): V3f { return new V3f(0.5, 0.5, 0.5); }
  static get maxValue(): V3f { return new V3f(3.402820018375656e+38, 3.402820018375656e+38, 3.402820018375656e+38); }
  static get minValue(): V3f { return new V3f(-3.402820018375656e+38, -3.402820018375656e+38, -3.402820018375656e+38); }
  static get negativeInfinity(): V3f { return new V3f(-Infinity, -Infinity, -Infinity); }
  static get positiveInfinity(): V3f { return new V3f(Infinity, Infinity, Infinity); }
  static get naN(): V3f { return new V3f(NaN, NaN, NaN); }
  static get xAxis(): V3f { return new V3f(1, 0, 0); }
  static get yAxis(): V3f { return new V3f(0, 1, 0); }
  static get zAxis(): V3f { return new V3f(0, 0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z)); }
  get normalized(): V3f { return ((l) => new V3f(Math.fround(this.x / l), Math.fround(this.y / l), Math.fround(this.z / l)))(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z)); }
  reciprocal(): V3f { return new V3f(Math.fround((1 / this.x)), Math.fround((1 / this.y)), Math.fround((1 / this.z))); }
  static get opn(): V3f { return new V3f(0, 1, -1); }
  static get onp(): V3f { return new V3f(0, -1, 1); }
  static get pon(): V3f { return new V3f(1, 0, -1); }
  static get ppn(): V3f { return new V3f(1, 1, -1); }
  static get pno(): V3f { return new V3f(1, -1, 0); }
  static get pnp(): V3f { return new V3f(1, -1, 1); }
  static get pnn(): V3f { return new V3f(1, -1, -1); }
  get pnx(): V3f { return new V3f(1, -1, this.x); }
  get pny(): V3f { return new V3f(1, -1, this.y); }
  get pnz(): V3f { return new V3f(1, -1, this.z); }
  get pxn(): V3f { return new V3f(1, this.x, -1); }
  get pyn(): V3f { return new V3f(1, this.y, -1); }
  get pzn(): V3f { return new V3f(1, this.z, -1); }
  static get nop(): V3f { return new V3f(-1, 0, 1); }
  static get npo(): V3f { return new V3f(-1, 1, 0); }
  static get npp(): V3f { return new V3f(-1, 1, 1); }
  static get npn(): V3f { return new V3f(-1, 1, -1); }
  get npx(): V3f { return new V3f(-1, 1, this.x); }
  get npy(): V3f { return new V3f(-1, 1, this.y); }
  get npz(): V3f { return new V3f(-1, 1, this.z); }
  static get nnp(): V3f { return new V3f(-1, -1, 1); }
  get nxp(): V3f { return new V3f(-1, this.x, 1); }
  get nyp(): V3f { return new V3f(-1, this.y, 1); }
  get nzp(): V3f { return new V3f(-1, this.z, 1); }
  get xpn(): V3f { return new V3f(this.x, 1, -1); }
  get xnp(): V3f { return new V3f(this.x, -1, 1); }
  get ypn(): V3f { return new V3f(this.y, 1, -1); }
  get ynp(): V3f { return new V3f(this.y, -1, 1); }
  get zpn(): V3f { return new V3f(this.z, 1, -1); }
  get znp(): V3f { return new V3f(this.z, -1, 1); }
  get opnx(): V4f { return new V4f(0, 1, -1, this.x); }
  get opny(): V4f { return new V4f(0, 1, -1, this.y); }
  get opnz(): V4f { return new V4f(0, 1, -1, this.z); }
  get opxn(): V4f { return new V4f(0, 1, this.x, -1); }
  get opyn(): V4f { return new V4f(0, 1, this.y, -1); }
  get opzn(): V4f { return new V4f(0, 1, this.z, -1); }
  get onpx(): V4f { return new V4f(0, -1, 1, this.x); }
  get onpy(): V4f { return new V4f(0, -1, 1, this.y); }
  get onpz(): V4f { return new V4f(0, -1, 1, this.z); }
  get onxp(): V4f { return new V4f(0, -1, this.x, 1); }
  get onyp(): V4f { return new V4f(0, -1, this.y, 1); }
  get onzp(): V4f { return new V4f(0, -1, this.z, 1); }
  get oxpn(): V4f { return new V4f(0, this.x, 1, -1); }
  get oxnp(): V4f { return new V4f(0, this.x, -1, 1); }
  get oypn(): V4f { return new V4f(0, this.y, 1, -1); }
  get oynp(): V4f { return new V4f(0, this.y, -1, 1); }
  get ozpn(): V4f { return new V4f(0, this.z, 1, -1); }
  get oznp(): V4f { return new V4f(0, this.z, -1, 1); }
  get ponx(): V4f { return new V4f(1, 0, -1, this.x); }
  get pony(): V4f { return new V4f(1, 0, -1, this.y); }
  get ponz(): V4f { return new V4f(1, 0, -1, this.z); }
  get poxn(): V4f { return new V4f(1, 0, this.x, -1); }
  get poyn(): V4f { return new V4f(1, 0, this.y, -1); }
  get pozn(): V4f { return new V4f(1, 0, this.z, -1); }
  get ppnx(): V4f { return new V4f(1, 1, -1, this.x); }
  get ppny(): V4f { return new V4f(1, 1, -1, this.y); }
  get ppnz(): V4f { return new V4f(1, 1, -1, this.z); }
  get ppxn(): V4f { return new V4f(1, 1, this.x, -1); }
  get ppyn(): V4f { return new V4f(1, 1, this.y, -1); }
  get ppzn(): V4f { return new V4f(1, 1, this.z, -1); }
  get pnox(): V4f { return new V4f(1, -1, 0, this.x); }
  get pnoy(): V4f { return new V4f(1, -1, 0, this.y); }
  get pnoz(): V4f { return new V4f(1, -1, 0, this.z); }
  get pnpx(): V4f { return new V4f(1, -1, 1, this.x); }
  get pnpy(): V4f { return new V4f(1, -1, 1, this.y); }
  get pnpz(): V4f { return new V4f(1, -1, 1, this.z); }
  get pnnx(): V4f { return new V4f(1, -1, -1, this.x); }
  get pnny(): V4f { return new V4f(1, -1, -1, this.y); }
  get pnnz(): V4f { return new V4f(1, -1, -1, this.z); }
  get pnxo(): V4f { return new V4f(1, -1, this.x, 0); }
  get pnxp(): V4f { return new V4f(1, -1, this.x, 1); }
  get pnxn(): V4f { return new V4f(1, -1, this.x, -1); }
  get pnxx(): V4f { return new V4f(1, -1, this.x, this.x); }
  get pnxy(): V4f { return new V4f(1, -1, this.x, this.y); }
  get pnxz(): V4f { return new V4f(1, -1, this.x, this.z); }
  get pnyo(): V4f { return new V4f(1, -1, this.y, 0); }
  get pnyp(): V4f { return new V4f(1, -1, this.y, 1); }
  get pnyn(): V4f { return new V4f(1, -1, this.y, -1); }
  get pnyx(): V4f { return new V4f(1, -1, this.y, this.x); }
  get pnyy(): V4f { return new V4f(1, -1, this.y, this.y); }
  get pnyz(): V4f { return new V4f(1, -1, this.y, this.z); }
  get pnzo(): V4f { return new V4f(1, -1, this.z, 0); }
  get pnzp(): V4f { return new V4f(1, -1, this.z, 1); }
  get pnzn(): V4f { return new V4f(1, -1, this.z, -1); }
  get pnzx(): V4f { return new V4f(1, -1, this.z, this.x); }
  get pnzy(): V4f { return new V4f(1, -1, this.z, this.y); }
  get pnzz(): V4f { return new V4f(1, -1, this.z, this.z); }
  get pxon(): V4f { return new V4f(1, this.x, 0, -1); }
  get pxpn(): V4f { return new V4f(1, this.x, 1, -1); }
  get pxno(): V4f { return new V4f(1, this.x, -1, 0); }
  get pxnp(): V4f { return new V4f(1, this.x, -1, 1); }
  get pxnn(): V4f { return new V4f(1, this.x, -1, -1); }
  get pxnx(): V4f { return new V4f(1, this.x, -1, this.x); }
  get pxny(): V4f { return new V4f(1, this.x, -1, this.y); }
  get pxnz(): V4f { return new V4f(1, this.x, -1, this.z); }
  get pxxn(): V4f { return new V4f(1, this.x, this.x, -1); }
  get pxyn(): V4f { return new V4f(1, this.x, this.y, -1); }
  get pxzn(): V4f { return new V4f(1, this.x, this.z, -1); }
  get pyon(): V4f { return new V4f(1, this.y, 0, -1); }
  get pypn(): V4f { return new V4f(1, this.y, 1, -1); }
  get pyno(): V4f { return new V4f(1, this.y, -1, 0); }
  get pynp(): V4f { return new V4f(1, this.y, -1, 1); }
  get pynn(): V4f { return new V4f(1, this.y, -1, -1); }
  get pynx(): V4f { return new V4f(1, this.y, -1, this.x); }
  get pyny(): V4f { return new V4f(1, this.y, -1, this.y); }
  get pynz(): V4f { return new V4f(1, this.y, -1, this.z); }
  get pyxn(): V4f { return new V4f(1, this.y, this.x, -1); }
  get pyyn(): V4f { return new V4f(1, this.y, this.y, -1); }
  get pyzn(): V4f { return new V4f(1, this.y, this.z, -1); }
  get pzon(): V4f { return new V4f(1, this.z, 0, -1); }
  get pzpn(): V4f { return new V4f(1, this.z, 1, -1); }
  get pzno(): V4f { return new V4f(1, this.z, -1, 0); }
  get pznp(): V4f { return new V4f(1, this.z, -1, 1); }
  get pznn(): V4f { return new V4f(1, this.z, -1, -1); }
  get pznx(): V4f { return new V4f(1, this.z, -1, this.x); }
  get pzny(): V4f { return new V4f(1, this.z, -1, this.y); }
  get pznz(): V4f { return new V4f(1, this.z, -1, this.z); }
  get pzxn(): V4f { return new V4f(1, this.z, this.x, -1); }
  get pzyn(): V4f { return new V4f(1, this.z, this.y, -1); }
  get pzzn(): V4f { return new V4f(1, this.z, this.z, -1); }
  get nopx(): V4f { return new V4f(-1, 0, 1, this.x); }
  get nopy(): V4f { return new V4f(-1, 0, 1, this.y); }
  get nopz(): V4f { return new V4f(-1, 0, 1, this.z); }
  get noxp(): V4f { return new V4f(-1, 0, this.x, 1); }
  get noyp(): V4f { return new V4f(-1, 0, this.y, 1); }
  get nozp(): V4f { return new V4f(-1, 0, this.z, 1); }
  get npox(): V4f { return new V4f(-1, 1, 0, this.x); }
  get npoy(): V4f { return new V4f(-1, 1, 0, this.y); }
  get npoz(): V4f { return new V4f(-1, 1, 0, this.z); }
  get nppx(): V4f { return new V4f(-1, 1, 1, this.x); }
  get nppy(): V4f { return new V4f(-1, 1, 1, this.y); }
  get nppz(): V4f { return new V4f(-1, 1, 1, this.z); }
  get npnx(): V4f { return new V4f(-1, 1, -1, this.x); }
  get npny(): V4f { return new V4f(-1, 1, -1, this.y); }
  get npnz(): V4f { return new V4f(-1, 1, -1, this.z); }
  get npxo(): V4f { return new V4f(-1, 1, this.x, 0); }
  get npxp(): V4f { return new V4f(-1, 1, this.x, 1); }
  get npxn(): V4f { return new V4f(-1, 1, this.x, -1); }
  get npxx(): V4f { return new V4f(-1, 1, this.x, this.x); }
  get npxy(): V4f { return new V4f(-1, 1, this.x, this.y); }
  get npxz(): V4f { return new V4f(-1, 1, this.x, this.z); }
  get npyo(): V4f { return new V4f(-1, 1, this.y, 0); }
  get npyp(): V4f { return new V4f(-1, 1, this.y, 1); }
  get npyn(): V4f { return new V4f(-1, 1, this.y, -1); }
  get npyx(): V4f { return new V4f(-1, 1, this.y, this.x); }
  get npyy(): V4f { return new V4f(-1, 1, this.y, this.y); }
  get npyz(): V4f { return new V4f(-1, 1, this.y, this.z); }
  get npzo(): V4f { return new V4f(-1, 1, this.z, 0); }
  get npzp(): V4f { return new V4f(-1, 1, this.z, 1); }
  get npzn(): V4f { return new V4f(-1, 1, this.z, -1); }
  get npzx(): V4f { return new V4f(-1, 1, this.z, this.x); }
  get npzy(): V4f { return new V4f(-1, 1, this.z, this.y); }
  get npzz(): V4f { return new V4f(-1, 1, this.z, this.z); }
  get nnpx(): V4f { return new V4f(-1, -1, 1, this.x); }
  get nnpy(): V4f { return new V4f(-1, -1, 1, this.y); }
  get nnpz(): V4f { return new V4f(-1, -1, 1, this.z); }
  get nnxp(): V4f { return new V4f(-1, -1, this.x, 1); }
  get nnyp(): V4f { return new V4f(-1, -1, this.y, 1); }
  get nnzp(): V4f { return new V4f(-1, -1, this.z, 1); }
  get nxop(): V4f { return new V4f(-1, this.x, 0, 1); }
  get nxpo(): V4f { return new V4f(-1, this.x, 1, 0); }
  get nxpp(): V4f { return new V4f(-1, this.x, 1, 1); }
  get nxpn(): V4f { return new V4f(-1, this.x, 1, -1); }
  get nxpx(): V4f { return new V4f(-1, this.x, 1, this.x); }
  get nxpy(): V4f { return new V4f(-1, this.x, 1, this.y); }
  get nxpz(): V4f { return new V4f(-1, this.x, 1, this.z); }
  get nxnp(): V4f { return new V4f(-1, this.x, -1, 1); }
  get nxxp(): V4f { return new V4f(-1, this.x, this.x, 1); }
  get nxyp(): V4f { return new V4f(-1, this.x, this.y, 1); }
  get nxzp(): V4f { return new V4f(-1, this.x, this.z, 1); }
  get nyop(): V4f { return new V4f(-1, this.y, 0, 1); }
  get nypo(): V4f { return new V4f(-1, this.y, 1, 0); }
  get nypp(): V4f { return new V4f(-1, this.y, 1, 1); }
  get nypn(): V4f { return new V4f(-1, this.y, 1, -1); }
  get nypx(): V4f { return new V4f(-1, this.y, 1, this.x); }
  get nypy(): V4f { return new V4f(-1, this.y, 1, this.y); }
  get nypz(): V4f { return new V4f(-1, this.y, 1, this.z); }
  get nynp(): V4f { return new V4f(-1, this.y, -1, 1); }
  get nyxp(): V4f { return new V4f(-1, this.y, this.x, 1); }
  get nyyp(): V4f { return new V4f(-1, this.y, this.y, 1); }
  get nyzp(): V4f { return new V4f(-1, this.y, this.z, 1); }
  get nzop(): V4f { return new V4f(-1, this.z, 0, 1); }
  get nzpo(): V4f { return new V4f(-1, this.z, 1, 0); }
  get nzpp(): V4f { return new V4f(-1, this.z, 1, 1); }
  get nzpn(): V4f { return new V4f(-1, this.z, 1, -1); }
  get nzpx(): V4f { return new V4f(-1, this.z, 1, this.x); }
  get nzpy(): V4f { return new V4f(-1, this.z, 1, this.y); }
  get nzpz(): V4f { return new V4f(-1, this.z, 1, this.z); }
  get nznp(): V4f { return new V4f(-1, this.z, -1, 1); }
  get nzxp(): V4f { return new V4f(-1, this.z, this.x, 1); }
  get nzyp(): V4f { return new V4f(-1, this.z, this.y, 1); }
  get nzzp(): V4f { return new V4f(-1, this.z, this.z, 1); }
  get xopn(): V4f { return new V4f(this.x, 0, 1, -1); }
  get xonp(): V4f { return new V4f(this.x, 0, -1, 1); }
  get xpon(): V4f { return new V4f(this.x, 1, 0, -1); }
  get xppn(): V4f { return new V4f(this.x, 1, 1, -1); }
  get xpno(): V4f { return new V4f(this.x, 1, -1, 0); }
  get xpnp(): V4f { return new V4f(this.x, 1, -1, 1); }
  get xpnn(): V4f { return new V4f(this.x, 1, -1, -1); }
  get xpnx(): V4f { return new V4f(this.x, 1, -1, this.x); }
  get xpny(): V4f { return new V4f(this.x, 1, -1, this.y); }
  get xpnz(): V4f { return new V4f(this.x, 1, -1, this.z); }
  get xpxn(): V4f { return new V4f(this.x, 1, this.x, -1); }
  get xpyn(): V4f { return new V4f(this.x, 1, this.y, -1); }
  get xpzn(): V4f { return new V4f(this.x, 1, this.z, -1); }
  get xnop(): V4f { return new V4f(this.x, -1, 0, 1); }
  get xnpo(): V4f { return new V4f(this.x, -1, 1, 0); }
  get xnpp(): V4f { return new V4f(this.x, -1, 1, 1); }
  get xnpn(): V4f { return new V4f(this.x, -1, 1, -1); }
  get xnpx(): V4f { return new V4f(this.x, -1, 1, this.x); }
  get xnpy(): V4f { return new V4f(this.x, -1, 1, this.y); }
  get xnpz(): V4f { return new V4f(this.x, -1, 1, this.z); }
  get xnnp(): V4f { return new V4f(this.x, -1, -1, 1); }
  get xnxp(): V4f { return new V4f(this.x, -1, this.x, 1); }
  get xnyp(): V4f { return new V4f(this.x, -1, this.y, 1); }
  get xnzp(): V4f { return new V4f(this.x, -1, this.z, 1); }
  get xxpn(): V4f { return new V4f(this.x, this.x, 1, -1); }
  get xxnp(): V4f { return new V4f(this.x, this.x, -1, 1); }
  get xypn(): V4f { return new V4f(this.x, this.y, 1, -1); }
  get xynp(): V4f { return new V4f(this.x, this.y, -1, 1); }
  get xzpn(): V4f { return new V4f(this.x, this.z, 1, -1); }
  get xznp(): V4f { return new V4f(this.x, this.z, -1, 1); }
  get yopn(): V4f { return new V4f(this.y, 0, 1, -1); }
  get yonp(): V4f { return new V4f(this.y, 0, -1, 1); }
  get ypon(): V4f { return new V4f(this.y, 1, 0, -1); }
  get yppn(): V4f { return new V4f(this.y, 1, 1, -1); }
  get ypno(): V4f { return new V4f(this.y, 1, -1, 0); }
  get ypnp(): V4f { return new V4f(this.y, 1, -1, 1); }
  get ypnn(): V4f { return new V4f(this.y, 1, -1, -1); }
  get ypnx(): V4f { return new V4f(this.y, 1, -1, this.x); }
  get ypny(): V4f { return new V4f(this.y, 1, -1, this.y); }
  get ypnz(): V4f { return new V4f(this.y, 1, -1, this.z); }
  get ypxn(): V4f { return new V4f(this.y, 1, this.x, -1); }
  get ypyn(): V4f { return new V4f(this.y, 1, this.y, -1); }
  get ypzn(): V4f { return new V4f(this.y, 1, this.z, -1); }
  get ynop(): V4f { return new V4f(this.y, -1, 0, 1); }
  get ynpo(): V4f { return new V4f(this.y, -1, 1, 0); }
  get ynpp(): V4f { return new V4f(this.y, -1, 1, 1); }
  get ynpn(): V4f { return new V4f(this.y, -1, 1, -1); }
  get ynpx(): V4f { return new V4f(this.y, -1, 1, this.x); }
  get ynpy(): V4f { return new V4f(this.y, -1, 1, this.y); }
  get ynpz(): V4f { return new V4f(this.y, -1, 1, this.z); }
  get ynnp(): V4f { return new V4f(this.y, -1, -1, 1); }
  get ynxp(): V4f { return new V4f(this.y, -1, this.x, 1); }
  get ynyp(): V4f { return new V4f(this.y, -1, this.y, 1); }
  get ynzp(): V4f { return new V4f(this.y, -1, this.z, 1); }
  get yxpn(): V4f { return new V4f(this.y, this.x, 1, -1); }
  get yxnp(): V4f { return new V4f(this.y, this.x, -1, 1); }
  get yypn(): V4f { return new V4f(this.y, this.y, 1, -1); }
  get yynp(): V4f { return new V4f(this.y, this.y, -1, 1); }
  get yzpn(): V4f { return new V4f(this.y, this.z, 1, -1); }
  get yznp(): V4f { return new V4f(this.y, this.z, -1, 1); }
  get zopn(): V4f { return new V4f(this.z, 0, 1, -1); }
  get zonp(): V4f { return new V4f(this.z, 0, -1, 1); }
  get zpon(): V4f { return new V4f(this.z, 1, 0, -1); }
  get zppn(): V4f { return new V4f(this.z, 1, 1, -1); }
  get zpno(): V4f { return new V4f(this.z, 1, -1, 0); }
  get zpnp(): V4f { return new V4f(this.z, 1, -1, 1); }
  get zpnn(): V4f { return new V4f(this.z, 1, -1, -1); }
  get zpnx(): V4f { return new V4f(this.z, 1, -1, this.x); }
  get zpny(): V4f { return new V4f(this.z, 1, -1, this.y); }
  get zpnz(): V4f { return new V4f(this.z, 1, -1, this.z); }
  get zpxn(): V4f { return new V4f(this.z, 1, this.x, -1); }
  get zpyn(): V4f { return new V4f(this.z, 1, this.y, -1); }
  get zpzn(): V4f { return new V4f(this.z, 1, this.z, -1); }
  get znop(): V4f { return new V4f(this.z, -1, 0, 1); }
  get znpo(): V4f { return new V4f(this.z, -1, 1, 0); }
  get znpp(): V4f { return new V4f(this.z, -1, 1, 1); }
  get znpn(): V4f { return new V4f(this.z, -1, 1, -1); }
  get znpx(): V4f { return new V4f(this.z, -1, 1, this.x); }
  get znpy(): V4f { return new V4f(this.z, -1, 1, this.y); }
  get znpz(): V4f { return new V4f(this.z, -1, 1, this.z); }
  get znnp(): V4f { return new V4f(this.z, -1, -1, 1); }
  get znxp(): V4f { return new V4f(this.z, -1, this.x, 1); }
  get znyp(): V4f { return new V4f(this.z, -1, this.y, 1); }
  get znzp(): V4f { return new V4f(this.z, -1, this.z, 1); }
  get zxpn(): V4f { return new V4f(this.z, this.x, 1, -1); }
  get zxnp(): V4f { return new V4f(this.z, this.x, -1, 1); }
  get zypn(): V4f { return new V4f(this.z, this.y, 1, -1); }
  get zynp(): V4f { return new V4f(this.z, this.y, -1, 1); }
  get zzpn(): V4f { return new V4f(this.z, this.z, 1, -1); }
  get zznp(): V4f { return new V4f(this.z, this.z, -1, 1); }
  get size3f(): V3f { return this; }
  get dim(): number { return 3; }
  static get dimension(): number { return 3; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  toV2iInhomo(): V2i { return new V2i(Math.trunc(this.x / this.z), Math.trunc(this.y / this.z)); }
  toV2fInhomo(): V2f { return new V2f(Math.fround(this.x / this.z), Math.fround(this.y / this.z)); }
  toV2dInhomo(): V2d { return new V2d(this.x / this.z, this.y / this.z); }
  toV4iHomo(): V4i { return new V4i(this.x, this.y, this.z, 1); }
  toV4fHomo(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 1); }
  toV4dHomo(): V4d { return new V4d(this.x, this.y, this.z, 1); }
  static fromV3i(v: V3i): V3f { return new V3f(v); }
  static fromV3ui(v: V3ui): V3f { return new V3f(v); }
  static fromV3d(v: V3d): V3f { return new V3f(v); }
  static abs(v: V3f): V3f { return new V3f(Math.fround(Math.abs(v.x)), Math.fround(Math.abs(v.y)), Math.fround(Math.abs(v.z))); }
  static floor(v: V3f): V3f { return new V3f(Math.fround(Math.floor(v.x)), Math.fround(Math.floor(v.y)), Math.fround(Math.floor(v.z))); }
  static ceiling(v: V3f): V3f { return new V3f(Math.fround(Math.ceil(v.x)), Math.fround(Math.ceil(v.y)), Math.fround(Math.ceil(v.z))); }
  static round(...a: unknown[]): V3f { return new V3f(Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static truncate(v: V3f): V3f { return new V3f(Math.fround(Math.trunc(v.x)), Math.fround(Math.trunc(v.y)), Math.fround(Math.trunc(v.z))); }
  static acos(v: V3f): V3f { return new V3f(Math.fround(Math.acos(v.x)), Math.fround(Math.acos(v.y)), Math.fround(Math.acos(v.z))); }
  static acoshb(...a: unknown[]): V3f { return new V3f(Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static cos(v: V3f): V3f { return new V3f(Math.fround(Math.cos(v.x)), Math.fround(Math.cos(v.y)), Math.fround(Math.cos(v.z))); }
  static cosh(v: V3f): V3f { return new V3f(Math.fround(Math.cosh(v.x)), Math.fround(Math.cosh(v.y)), Math.fround(Math.cosh(v.z))); }
  static asin(v: V3f): V3f { return new V3f(Math.fround(Math.asin(v.x)), Math.fround(Math.asin(v.y)), Math.fround(Math.asin(v.z))); }
  static asinhb(...a: unknown[]): V3f { return new V3f(Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static sin(v: V3f): V3f { return new V3f(Math.fround(Math.sin(v.x)), Math.fround(Math.sin(v.y)), Math.fround(Math.sin(v.z))); }
  static sinh(v: V3f): V3f { return new V3f(Math.fround(Math.sinh(v.x)), Math.fround(Math.sinh(v.y)), Math.fround(Math.sinh(v.z))); }
  static atan(v: V3f): V3f { return new V3f(Math.fround(Math.atan(v.x)), Math.fround(Math.atan(v.y)), Math.fround(Math.atan(v.z))); }
  static atanhb(...a: unknown[]): V3f { return new V3f(Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static atan2(...a: unknown[]): V3f { return new V3f(Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static tan(v: V3f): V3f { return new V3f(Math.fround(Math.tan(v.x)), Math.fround(Math.tan(v.y)), Math.fround(Math.tan(v.z))); }
  static tanh(v: V3f): V3f { return new V3f(Math.fround(Math.tanh(v.x)), Math.fround(Math.tanh(v.y)), Math.fround(Math.tanh(v.z))); }
  static sqrt(v: V3f): V3f { return new V3f(Math.fround(Math.sqrt(v.x)), Math.fround(Math.sqrt(v.y)), Math.fround(Math.sqrt(v.z))); }
  static cubeRoot(...a: unknown[]): V3f { return new V3f(Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static exp(v: V3f): V3f { return new V3f(Math.fround(Math.exp(v.x)), Math.fround(Math.exp(v.y)), Math.fround(Math.exp(v.z))); }
  static log(v: V3f): V3f { return new V3f(Math.fround(Math.log(v.x)), Math.fround(Math.log(v.y)), Math.fround(Math.log(v.z))); }
  static logBinary(...a: unknown[]): V3f { return new V3f(Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static log10(v: V3f): V3f { return new V3f(Math.fround(Math.log10(v.x)), Math.fround(Math.log10(v.y)), Math.fround(Math.log10(v.z))); }
  static copySgn(...a: unknown[]): V3f { return new V3f(Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static linearInterp(...a: unknown[]): V3f { return new V3f(Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static min(...a: unknown[]): V3f { return new V3f(Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static max(...a: unknown[]): V3f { return new V3f(Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  static saturate(v: V3f): V3f { return new V3f(Math.fround(Math.min(1, Math.max(0, v.x))), Math.fround(Math.min(1, Math.max(0, v.y))), Math.fround(Math.min(1, Math.max(0, v.z)))); }
  static divideByInt(...a: unknown[]): V3f { return new V3f(Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1)))), Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 2))))); }
  set(x: number, y: number, z: number): void { return (this.x = x, this.y = y, this.z = z, undefined); }
  getValue(index: number): number { return this._data[index]!; }
  ceiling(): V3f { return new V3f(Math.fround(Math.ceil(this.x)), Math.fround(Math.ceil(this.y)), Math.fround(Math.ceil(this.z))); }
  truncate(): V3f { return new V3f(Math.fround(Math.trunc(this.x)), Math.fround(Math.trunc(this.y)), Math.fround(Math.trunc(this.z))); }
  frac(): V3f { return new V3f(Math.fround((this.x - Math.floor(this.x))), Math.fround((this.y - Math.floor(this.y))), Math.fround((this.z - Math.floor(this.z)))); }
  clampWrap(...a: unknown[]): V3f { return new V3f(Math.fround((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.clampWrap as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  saturate(): V3f { return new V3f(Math.fround(Math.min(1, Math.max(0, this.x))), Math.fround(Math.min(1, Math.max(0, this.y))), Math.fround(Math.min(1, Math.max(0, this.z)))); }
  mapToUnitInterval(...a: unknown[]): V3f { return new V3f(Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  signumi(...a: unknown[]): V3i { return new V3i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.signumi as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  signum(): V3f { return new V3f(Math.fround(Math.sign(this.x)), Math.fround(Math.sign(this.y)), Math.fround(Math.sign(this.z))); }
  sqrt(): V3f { return new V3f(Math.fround(Math.sqrt(this.x)), Math.fround(Math.sqrt(this.y)), Math.fround(Math.sqrt(this.z))); }
  cbrt(): V3f { return new V3f(Math.fround(Math.cbrt(this.x)), Math.fround(Math.cbrt(this.y)), Math.fround(Math.cbrt(this.z))); }
  square(): V3f { return new V3f(Math.fround((this.x * this.x)), Math.fround((this.y * this.y)), Math.fround((this.z * this.z))); }
  pown(...a: unknown[]): V3f { return new V3f(Math.fround((F.pown as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.pown as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.pown as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  pow(...a: unknown[]): V3f { return new V3f(Math.fround((F.pow as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.pow as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.pow as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  power(...a: unknown[]): V3f { return new V3f(Math.fround((F.power as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.power as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.power as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  exp(): V3f { return new V3f(Math.fround(Math.exp(this.x)), Math.fround(Math.exp(this.y)), Math.fround(Math.exp(this.z))); }
  log(base?: number): V3f { return new V3f(Math.fround((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base))), Math.fround((base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base))), Math.fround((base === undefined ? Math.log(this.z) : Math.log(this.z) / Math.log(base)))); }
  log2(): V3f { return new V3f(Math.fround(Math.log2(this.x)), Math.fround(Math.log2(this.y)), Math.fround(Math.log2(this.z))); }
  log2Int(...a: unknown[]): V3i { return new V3i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))), (F.log2Int as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2)))); }
  log10(): V3f { return new V3f(Math.fround(Math.log10(this.x)), Math.fround(Math.log10(this.y)), Math.fround(Math.log10(this.z))); }
  modP(...a: unknown[]): V3f { return new V3f(Math.fround((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.modP as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  powerOfTwo(): V3f { return new V3f(Math.fround(Math.pow(2, this.x)), Math.fround(Math.pow(2, this.y)), Math.fround(Math.pow(2, this.z))); }
  sin(): V3f { return new V3f(Math.fround(Math.sin(this.x)), Math.fround(Math.sin(this.y)), Math.fround(Math.sin(this.z))); }
  cos(): V3f { return new V3f(Math.fround(Math.cos(this.x)), Math.fround(Math.cos(this.y)), Math.fround(Math.cos(this.z))); }
  tan(): V3f { return new V3f(Math.fround(Math.tan(this.x)), Math.fround(Math.tan(this.y)), Math.fround(Math.tan(this.z))); }
  asin(): V3f { return new V3f(Math.fround(Math.asin(this.x)), Math.fround(Math.asin(this.y)), Math.fround(Math.asin(this.z))); }
  asinClamped(): V3f { return new V3f(Math.fround(Math.asin(Math.min(1, Math.max(-1, this.x)))), Math.fround(Math.asin(Math.min(1, Math.max(-1, this.y)))), Math.fround(Math.asin(Math.min(1, Math.max(-1, this.z))))); }
  acos(): V3f { return new V3f(Math.fround(Math.acos(this.x)), Math.fround(Math.acos(this.y)), Math.fround(Math.acos(this.z))); }
  acosClamped(): V3f { return new V3f(Math.fround(Math.acos(Math.min(1, Math.max(-1, this.x)))), Math.fround(Math.acos(Math.min(1, Math.max(-1, this.y)))), Math.fround(Math.acos(Math.min(1, Math.max(-1, this.z))))); }
  atan(): V3f { return new V3f(Math.fround(Math.atan(this.x)), Math.fround(Math.atan(this.y)), Math.fround(Math.atan(this.z))); }
  sinh(): V3f { return new V3f(Math.fround(Math.sinh(this.x)), Math.fround(Math.sinh(this.y)), Math.fround(Math.sinh(this.z))); }
  cosh(): V3f { return new V3f(Math.fround(Math.cosh(this.x)), Math.fround(Math.cosh(this.y)), Math.fround(Math.cosh(this.z))); }
  tanh(): V3f { return new V3f(Math.fround(Math.tanh(this.x)), Math.fround(Math.tanh(this.y)), Math.fround(Math.tanh(this.z))); }
  asinh(): V3f { return new V3f(Math.fround(Math.asinh(this.x)), Math.fround(Math.asinh(this.y)), Math.fround(Math.asinh(this.z))); }
  acosh(): V3f { return new V3f(Math.fround(Math.acosh(this.x)), Math.fround(Math.acosh(this.y)), Math.fround(Math.acosh(this.z))); }
  atanh(): V3f { return new V3f(Math.fround(Math.atanh(this.x)), Math.fround(Math.atanh(this.y)), Math.fround(Math.atanh(this.z))); }
  step(...a: unknown[]): V3f { return new V3f(Math.fround((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.step as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  linearstep(...a: unknown[]): V3f { return new V3f(Math.fround((F.linearstep as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.linearstep as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.linearstep as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  smoothstep(...a: unknown[]): V3f { return new V3f(Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  invLerp(...a: unknown[]): V3f { return new V3f(Math.fround((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.invLerp as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))) && (F.approximateEquals as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))); }
  radiansFromDegrees(): V3f { return new V3f(Math.fround((this.x * (Math.PI / 180))), Math.fround((this.y * (Math.PI / 180))), Math.fround((this.z * (Math.PI / 180)))); }
  radiansFromGons(): V3f { return new V3f(Math.fround((this.x * (Math.PI / 200))), Math.fround((this.y * (Math.PI / 200))), Math.fround((this.z * (Math.PI / 200)))); }
  degreesFromRadians(): V3f { return new V3f(Math.fround((this.x * (180 / Math.PI))), Math.fround((this.y * (180 / Math.PI))), Math.fround((this.z * (180 / Math.PI)))); }
  degreesFromGons(): V3f { return new V3f(Math.fround((this.x * 0.9)), Math.fround((this.y * 0.9)), Math.fround((this.z * 0.9))); }
  gonsFromRadians(): V3f { return new V3f(Math.fround((this.x * (200 / Math.PI))), Math.fround((this.y * (200 / Math.PI))), Math.fround((this.z * (200 / Math.PI)))); }
  gonsFromDegrees(): V3f { return new V3f(Math.fround((this.x / 0.9)), Math.fround((this.y / 0.9)), Math.fround((this.z / 0.9))); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p) + Math.pow(Math.abs(this.z), p), 1 / p); }
  distance1(o: V3f): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y) + Math.abs(this.z - o.z); }
  distanceMax(o: V3f): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  distanceMin(o: V3f): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y), Math.abs(this.z - o.z)); }
  outer(o: V3f): GenM33f { return GenM33f.fromArray([this.x * o.x, this.x * o.y, this.x * o.z, this.y * o.x, this.y * o.y, this.y * o.z, this.z * o.x, this.z * o.y, this.z * o.z]); }
  allSmaller(o: V3f | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)) && (this.z < (typeof o === "number" ? o : o.z)); }
  anySmaller(o: V3f | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)) || (this.z < (typeof o === "number" ? o : o.z)); }
  allGreater(o: V3f | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)) && (this.z > (typeof o === "number" ? o : o.z)); }
  anyGreater(o: V3f | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)) || (this.z > (typeof o === "number" ? o : o.z)); }
  allSmallerOrEqual(o: V3f | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)) && (this.z <= (typeof o === "number" ? o : o.z)); }
  anySmallerOrEqual(o: V3f | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)) || (this.z <= (typeof o === "number" ? o : o.z)); }
  allGreaterOrEqual(o: V3f | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)) && (this.z >= (typeof o === "number" ? o : o.z)); }
  anyGreaterOrEqual(o: V3f | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)) || (this.z >= (typeof o === "number" ? o : o.z)); }
  allEqual(o: V3f | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)) && (this.z === (typeof o === "number" ? o : o.z)); }
  anyEqual(o: V3f | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)) || (this.z === (typeof o === "number" ? o : o.z)); }
  allDifferent(o: V3f | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)) && (this.z !== (typeof o === "number" ? o : o.z)); }
  anyDifferent(o: V3f | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)) || (this.z !== (typeof o === "number" ? o : o.z)); }
  lexicalCompare(o: V3f): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : this.z < o.z ? -1 : this.z > o.z ? 1 : 0; }
  static { const p = V3f.prototype as any;
    p.clamp = function (this: V3f, a: unknown, b: unknown) { return new V3f(Math.fround((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x)), Math.fround((this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y)), Math.fround((this.z < comp(a, 2) ? comp(a, 2) : this.z > comp(b, 2) ? comp(b, 2) : this.z))); };
    p.min = function (this: V3f, ...a: unknown[]) { const all = a.flat(); return new V3f(Math.fround(Math.min(this.x, ...all.map((v) => comp(v, 0)))), Math.fround(Math.min(this.y, ...all.map((v) => comp(v, 1)))), Math.fround(Math.min(this.z, ...all.map((v) => comp(v, 2))))); };
    p.max = function (this: V3f, ...a: unknown[]) { const all = a.flat(); return new V3f(Math.fround(Math.max(this.x, ...all.map((v) => comp(v, 0)))), Math.fround(Math.max(this.y, ...all.map((v) => comp(v, 1)))), Math.fround(Math.max(this.z, ...all.map((v) => comp(v, 2))))); };
    p.round = function (this: V3f, digits: number = 0) { return new V3f(Math.fround(F.roundHalfEven(this.x, digits)), Math.fround(F.roundHalfEven(this.y, digits)), Math.fround(F.roundHalfEven(this.z, digits))); };
    { const own = p.lerp; p.lerp = function (this: V3f, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, a._data[0], b._data[0])) : F.lerpOf(this.x, a._data[0], b._data[0])), (whole ? F.roundHalfEven(F.lerpOf(this.y, a._data[1], b._data[1])) : F.lerpOf(this.y, a._data[1], b._data[1])), (whole ? F.roundHalfEven(F.lerpOf(this.z, a._data[2], b._data[2])) : F.lerpOf(this.z, a._data[2], b._data[2]))); }; }
    { const own = p.distance; p.distance = function (this: V3f, o: V3f, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power) + Math.pow(Math.abs(this.z - o.z), power), 1 / power); }; }
  }
  static "+"(a: V3f, b: V3f): V3f;
  static "+"(a: V3f, b: number): V3f;
  static "+"(a: number, b: V3f): V3f;
  static "+"(a: any, b?: any): V3f {
    if (typeof a === "number") return new V3f(Math.fround(a + b.x), Math.fround(a + b.y), Math.fround(a + b.z));
    if (typeof b === "number") return new V3f(Math.fround(a.x + b), Math.fround(a.y + b), Math.fround(a.z + b));
    return a.add(b);
  }
  static "-"(a: V3f, b: V3f): V3f;
  static "-"(a: V3f, b: number): V3f;
  static "-"(a: number, b: V3f): V3f;
  static "-"(a: V3f): V3f;
  static "-"(a: any, b?: any): V3f {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V3f(Math.fround(a - b.x), Math.fround(a - b.y), Math.fround(a - b.z));
    if (typeof b === "number") return new V3f(Math.fround(a.x - b), Math.fround(a.y - b), Math.fround(a.z - b));
    return a.sub(b);
  }
  static "*"(a: V3f, b: V3f): V3f;
  static "*"(a: V3f, b: number): V3f;
  static "*"(a: number, b: V3f): V3f;
  static "*"(a: any, b?: any): V3f {
    if (typeof a === "number") return new V3f(Math.fround(a * b.x), Math.fround(a * b.y), Math.fround(a * b.z));
    return a.mul(b);
  }
  static "/"(a: V3f, b: V3f): V3f;
  static "/"(a: V3f, b: number): V3f;
  static "/"(a: number, b: V3f): V3f;
  static "/"(a: any, b?: any): V3f {
    if (typeof a === "number") return new V3f(Math.fround(a / b.x), Math.fround(a / b.y), Math.fround(a / b.z));
    return a.div(b);
  }
  static "%"(a: V3f, b: V3f): V3f;
  static "%"(a: V3f, b: number): V3f;
  static "%"(a: number, b: V3f): V3f;
  static "%"(a: any, b?: any): V3f {
    if (typeof a === "number") return new V3f(Math.fround(a % b.x), Math.fround(a % b.y), Math.fround(a % b.z));
    return a.mod(b);
  }
  // </generated>
}

/** Convenience constructor alias: `V3fOf(x, y, z)`. */
export function V3fOf(x: number, y: number, z: number): V3f {
  return new V3f(x, y, z);
}

// Swizzle accessors (`.xy`, `.xyz`, `.zyx`, `.rgb`, …). Installed
// at module load on the prototype; the `interface V3f` merge below
// gives callers proper return types per swizzle length. Single-
// component access (`.x`, `.y`, `.z` → number) is already handled
// by the class's own get/set definitions and isn't touched here.
//
// The full-permutation type list is generated from the `Letter3`
// alphabet (xyz / rgb / stp). Cross-family combos like `.xrz` are
// allowed at the type level because TypeScript template literals
// don't restrict to a single family — runtime resolves them via
// the same alias index, so `v.xrz === v.xxz`.
type _V3fSwizzle2 = { readonly [K in Sw3x2]: V2f };
type _V3fSwizzle3 = { readonly [K in Sw3x3]: V3f };
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface V3f extends _V3fSwizzle2, _V3fSwizzle3 {}
