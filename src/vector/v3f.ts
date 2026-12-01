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
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V4f } from "./v4f.js";
import { V2i } from "./v2i.js";
import { V2l } from "./v2l.js";
import { V2d } from "./v2d.js";
import { V3i } from "./v3i.js";
import { V3l } from "./v3l.js";
import { V3d } from "./v3d.js";
import { V4i } from "./v4i.js";
import { V4l } from "./v4l.js";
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
  get xx(): V2f { return new V2f(this.x, this.x); }
  get xy(): V2f { return new V2f(this.x, this.y); }
  get xz(): V2f { return new V2f(this.x, this.z); }
  get xo(): V2f { return new V2f(this.x, 0); }
  get xi(): V2f { return new V2f(this.x, 1); }
  get yx(): V2f { return new V2f(this.y, this.x); }
  get yy(): V2f { return new V2f(this.y, this.y); }
  get yz(): V2f { return new V2f(this.y, this.z); }
  get yo(): V2f { return new V2f(this.y, 0); }
  get yi(): V2f { return new V2f(this.y, 1); }
  get zx(): V2f { return new V2f(this.z, this.x); }
  get zy(): V2f { return new V2f(this.z, this.y); }
  get zz(): V2f { return new V2f(this.z, this.z); }
  get zo(): V2f { return new V2f(this.z, 0); }
  get zi(): V2f { return new V2f(this.z, 1); }
  get ox(): V2f { return new V2f(0, this.x); }
  get oy(): V2f { return new V2f(0, this.y); }
  get oz(): V2f { return new V2f(0, this.z); }
  get ix(): V2f { return new V2f(1, this.x); }
  get iy(): V2f { return new V2f(1, this.y); }
  get iz(): V2f { return new V2f(1, this.z); }
  get xn(): V2f { return new V2f(this.x, -1); }
  get yn(): V2f { return new V2f(this.y, -1); }
  get zn(): V2f { return new V2f(this.z, -1); }
  get nx(): V2f { return new V2f(-1, this.x); }
  get ny(): V2f { return new V2f(-1, this.y); }
  get nz(): V2f { return new V2f(-1, this.z); }
  get xxx(): V3f { return new V3f(this.x, this.x, this.x); }
  get xxy(): V3f { return new V3f(this.x, this.x, this.y); }
  get xxz(): V3f { return new V3f(this.x, this.x, this.z); }
  get xxo(): V3f { return new V3f(this.x, this.x, 0); }
  get xxi(): V3f { return new V3f(this.x, this.x, 1); }
  get xyx(): V3f { return new V3f(this.x, this.y, this.x); }
  get xyy(): V3f { return new V3f(this.x, this.y, this.y); }
  get xyz(): V3f { return new V3f(this.x, this.y, this.z); }
  get xyo(): V3f { return new V3f(this.x, this.y, 0); }
  get xyi(): V3f { return new V3f(this.x, this.y, 1); }
  get xzx(): V3f { return new V3f(this.x, this.z, this.x); }
  get xzy(): V3f { return new V3f(this.x, this.z, this.y); }
  get xzz(): V3f { return new V3f(this.x, this.z, this.z); }
  get xzo(): V3f { return new V3f(this.x, this.z, 0); }
  get xzi(): V3f { return new V3f(this.x, this.z, 1); }
  get xox(): V3f { return new V3f(this.x, 0, this.x); }
  get xoy(): V3f { return new V3f(this.x, 0, this.y); }
  get xoz(): V3f { return new V3f(this.x, 0, this.z); }
  get xoo(): V3f { return new V3f(this.x, 0, 0); }
  get xoi(): V3f { return new V3f(this.x, 0, 1); }
  get xix(): V3f { return new V3f(this.x, 1, this.x); }
  get xiy(): V3f { return new V3f(this.x, 1, this.y); }
  get xiz(): V3f { return new V3f(this.x, 1, this.z); }
  get xio(): V3f { return new V3f(this.x, 1, 0); }
  get xii(): V3f { return new V3f(this.x, 1, 1); }
  get yxx(): V3f { return new V3f(this.y, this.x, this.x); }
  get yxy(): V3f { return new V3f(this.y, this.x, this.y); }
  get yxz(): V3f { return new V3f(this.y, this.x, this.z); }
  get yxo(): V3f { return new V3f(this.y, this.x, 0); }
  get yxi(): V3f { return new V3f(this.y, this.x, 1); }
  get yyx(): V3f { return new V3f(this.y, this.y, this.x); }
  get yyy(): V3f { return new V3f(this.y, this.y, this.y); }
  get yyz(): V3f { return new V3f(this.y, this.y, this.z); }
  get yyo(): V3f { return new V3f(this.y, this.y, 0); }
  get yyi(): V3f { return new V3f(this.y, this.y, 1); }
  get yzx(): V3f { return new V3f(this.y, this.z, this.x); }
  get yzy(): V3f { return new V3f(this.y, this.z, this.y); }
  get yzz(): V3f { return new V3f(this.y, this.z, this.z); }
  get yzo(): V3f { return new V3f(this.y, this.z, 0); }
  get yzi(): V3f { return new V3f(this.y, this.z, 1); }
  get yox(): V3f { return new V3f(this.y, 0, this.x); }
  get yoy(): V3f { return new V3f(this.y, 0, this.y); }
  get yoz(): V3f { return new V3f(this.y, 0, this.z); }
  get yoo(): V3f { return new V3f(this.y, 0, 0); }
  get yoi(): V3f { return new V3f(this.y, 0, 1); }
  get yix(): V3f { return new V3f(this.y, 1, this.x); }
  get yiy(): V3f { return new V3f(this.y, 1, this.y); }
  get yiz(): V3f { return new V3f(this.y, 1, this.z); }
  get yio(): V3f { return new V3f(this.y, 1, 0); }
  get yii(): V3f { return new V3f(this.y, 1, 1); }
  get zxx(): V3f { return new V3f(this.z, this.x, this.x); }
  get zxy(): V3f { return new V3f(this.z, this.x, this.y); }
  get zxz(): V3f { return new V3f(this.z, this.x, this.z); }
  get zxo(): V3f { return new V3f(this.z, this.x, 0); }
  get zxi(): V3f { return new V3f(this.z, this.x, 1); }
  get zyx(): V3f { return new V3f(this.z, this.y, this.x); }
  get zyy(): V3f { return new V3f(this.z, this.y, this.y); }
  get zyz(): V3f { return new V3f(this.z, this.y, this.z); }
  get zyo(): V3f { return new V3f(this.z, this.y, 0); }
  get zyi(): V3f { return new V3f(this.z, this.y, 1); }
  get zzx(): V3f { return new V3f(this.z, this.z, this.x); }
  get zzy(): V3f { return new V3f(this.z, this.z, this.y); }
  get zzz(): V3f { return new V3f(this.z, this.z, this.z); }
  get zzo(): V3f { return new V3f(this.z, this.z, 0); }
  get zzi(): V3f { return new V3f(this.z, this.z, 1); }
  get zox(): V3f { return new V3f(this.z, 0, this.x); }
  get zoy(): V3f { return new V3f(this.z, 0, this.y); }
  get zoz(): V3f { return new V3f(this.z, 0, this.z); }
  get zoo(): V3f { return new V3f(this.z, 0, 0); }
  get zoi(): V3f { return new V3f(this.z, 0, 1); }
  get zix(): V3f { return new V3f(this.z, 1, this.x); }
  get ziy(): V3f { return new V3f(this.z, 1, this.y); }
  get ziz(): V3f { return new V3f(this.z, 1, this.z); }
  get zio(): V3f { return new V3f(this.z, 1, 0); }
  get zii(): V3f { return new V3f(this.z, 1, 1); }
  get oxx(): V3f { return new V3f(0, this.x, this.x); }
  get oxy(): V3f { return new V3f(0, this.x, this.y); }
  get oxz(): V3f { return new V3f(0, this.x, this.z); }
  get oxo(): V3f { return new V3f(0, this.x, 0); }
  get oxi(): V3f { return new V3f(0, this.x, 1); }
  get oyx(): V3f { return new V3f(0, this.y, this.x); }
  get oyy(): V3f { return new V3f(0, this.y, this.y); }
  get oyz(): V3f { return new V3f(0, this.y, this.z); }
  get oyo(): V3f { return new V3f(0, this.y, 0); }
  get oyi(): V3f { return new V3f(0, this.y, 1); }
  get ozx(): V3f { return new V3f(0, this.z, this.x); }
  get ozy(): V3f { return new V3f(0, this.z, this.y); }
  get ozz(): V3f { return new V3f(0, this.z, this.z); }
  get ozo(): V3f { return new V3f(0, this.z, 0); }
  get ozi(): V3f { return new V3f(0, this.z, 1); }
  get oox(): V3f { return new V3f(0, 0, this.x); }
  get ooy(): V3f { return new V3f(0, 0, this.y); }
  get ooz(): V3f { return new V3f(0, 0, this.z); }
  get oix(): V3f { return new V3f(0, 1, this.x); }
  get oiy(): V3f { return new V3f(0, 1, this.y); }
  get oiz(): V3f { return new V3f(0, 1, this.z); }
  get ixx(): V3f { return new V3f(1, this.x, this.x); }
  get ixy(): V3f { return new V3f(1, this.x, this.y); }
  get ixz(): V3f { return new V3f(1, this.x, this.z); }
  get ixo(): V3f { return new V3f(1, this.x, 0); }
  get ixi(): V3f { return new V3f(1, this.x, 1); }
  get iyx(): V3f { return new V3f(1, this.y, this.x); }
  get iyy(): V3f { return new V3f(1, this.y, this.y); }
  get iyz(): V3f { return new V3f(1, this.y, this.z); }
  get iyo(): V3f { return new V3f(1, this.y, 0); }
  get iyi(): V3f { return new V3f(1, this.y, 1); }
  get izx(): V3f { return new V3f(1, this.z, this.x); }
  get izy(): V3f { return new V3f(1, this.z, this.y); }
  get izz(): V3f { return new V3f(1, this.z, this.z); }
  get izo(): V3f { return new V3f(1, this.z, 0); }
  get izi(): V3f { return new V3f(1, this.z, 1); }
  get iox(): V3f { return new V3f(1, 0, this.x); }
  get ioy(): V3f { return new V3f(1, 0, this.y); }
  get ioz(): V3f { return new V3f(1, 0, this.z); }
  get iix(): V3f { return new V3f(1, 1, this.x); }
  get iiy(): V3f { return new V3f(1, 1, this.y); }
  get iiz(): V3f { return new V3f(1, 1, this.z); }
  get xxn(): V3f { return new V3f(this.x, this.x, -1); }
  get xyn(): V3f { return new V3f(this.x, this.y, -1); }
  get xzn(): V3f { return new V3f(this.x, this.z, -1); }
  get xnx(): V3f { return new V3f(this.x, -1, this.x); }
  get xny(): V3f { return new V3f(this.x, -1, this.y); }
  get xnz(): V3f { return new V3f(this.x, -1, this.z); }
  get xnn(): V3f { return new V3f(this.x, -1, -1); }
  get xno(): V3f { return new V3f(this.x, -1, 0); }
  get xnp(): V3f { return new V3f(this.x, -1, 1); }
  get xon(): V3f { return new V3f(this.x, 0, -1); }
  get xpn(): V3f { return new V3f(this.x, 1, -1); }
  get yxn(): V3f { return new V3f(this.y, this.x, -1); }
  get yyn(): V3f { return new V3f(this.y, this.y, -1); }
  get yzn(): V3f { return new V3f(this.y, this.z, -1); }
  get ynx(): V3f { return new V3f(this.y, -1, this.x); }
  get yny(): V3f { return new V3f(this.y, -1, this.y); }
  get ynz(): V3f { return new V3f(this.y, -1, this.z); }
  get ynn(): V3f { return new V3f(this.y, -1, -1); }
  get yno(): V3f { return new V3f(this.y, -1, 0); }
  get ynp(): V3f { return new V3f(this.y, -1, 1); }
  get yon(): V3f { return new V3f(this.y, 0, -1); }
  get ypn(): V3f { return new V3f(this.y, 1, -1); }
  get zxn(): V3f { return new V3f(this.z, this.x, -1); }
  get zyn(): V3f { return new V3f(this.z, this.y, -1); }
  get zzn(): V3f { return new V3f(this.z, this.z, -1); }
  get znx(): V3f { return new V3f(this.z, -1, this.x); }
  get zny(): V3f { return new V3f(this.z, -1, this.y); }
  get znz(): V3f { return new V3f(this.z, -1, this.z); }
  get znn(): V3f { return new V3f(this.z, -1, -1); }
  get zno(): V3f { return new V3f(this.z, -1, 0); }
  get znp(): V3f { return new V3f(this.z, -1, 1); }
  get zon(): V3f { return new V3f(this.z, 0, -1); }
  get zpn(): V3f { return new V3f(this.z, 1, -1); }
  get nxx(): V3f { return new V3f(-1, this.x, this.x); }
  get nxy(): V3f { return new V3f(-1, this.x, this.y); }
  get nxz(): V3f { return new V3f(-1, this.x, this.z); }
  get nxn(): V3f { return new V3f(-1, this.x, -1); }
  get nxo(): V3f { return new V3f(-1, this.x, 0); }
  get nxp(): V3f { return new V3f(-1, this.x, 1); }
  get nyx(): V3f { return new V3f(-1, this.y, this.x); }
  get nyy(): V3f { return new V3f(-1, this.y, this.y); }
  get nyz(): V3f { return new V3f(-1, this.y, this.z); }
  get nyn(): V3f { return new V3f(-1, this.y, -1); }
  get nyo(): V3f { return new V3f(-1, this.y, 0); }
  get nyp(): V3f { return new V3f(-1, this.y, 1); }
  get nzx(): V3f { return new V3f(-1, this.z, this.x); }
  get nzy(): V3f { return new V3f(-1, this.z, this.y); }
  get nzz(): V3f { return new V3f(-1, this.z, this.z); }
  get nzn(): V3f { return new V3f(-1, this.z, -1); }
  get nzo(): V3f { return new V3f(-1, this.z, 0); }
  get nzp(): V3f { return new V3f(-1, this.z, 1); }
  get nnx(): V3f { return new V3f(-1, -1, this.x); }
  get nny(): V3f { return new V3f(-1, -1, this.y); }
  get nnz(): V3f { return new V3f(-1, -1, this.z); }
  get nox(): V3f { return new V3f(-1, 0, this.x); }
  get noy(): V3f { return new V3f(-1, 0, this.y); }
  get noz(): V3f { return new V3f(-1, 0, this.z); }
  get npx(): V3f { return new V3f(-1, 1, this.x); }
  get npy(): V3f { return new V3f(-1, 1, this.y); }
  get npz(): V3f { return new V3f(-1, 1, this.z); }
  get oxn(): V3f { return new V3f(0, this.x, -1); }
  get oyn(): V3f { return new V3f(0, this.y, -1); }
  get ozn(): V3f { return new V3f(0, this.z, -1); }
  get onx(): V3f { return new V3f(0, -1, this.x); }
  get ony(): V3f { return new V3f(0, -1, this.y); }
  get onz(): V3f { return new V3f(0, -1, this.z); }
  get pxn(): V3f { return new V3f(1, this.x, -1); }
  get pyn(): V3f { return new V3f(1, this.y, -1); }
  get pzn(): V3f { return new V3f(1, this.z, -1); }
  get pnx(): V3f { return new V3f(1, -1, this.x); }
  get pny(): V3f { return new V3f(1, -1, this.y); }
  get pnz(): V3f { return new V3f(1, -1, this.z); }
  get xxxx(): V4f { return new V4f(this.x, this.x, this.x, this.x); }
  get xxxy(): V4f { return new V4f(this.x, this.x, this.x, this.y); }
  get xxxz(): V4f { return new V4f(this.x, this.x, this.x, this.z); }
  get xxxo(): V4f { return new V4f(this.x, this.x, this.x, 0); }
  get xxxi(): V4f { return new V4f(this.x, this.x, this.x, 1); }
  get xxyx(): V4f { return new V4f(this.x, this.x, this.y, this.x); }
  get xxyy(): V4f { return new V4f(this.x, this.x, this.y, this.y); }
  get xxyz(): V4f { return new V4f(this.x, this.x, this.y, this.z); }
  get xxyo(): V4f { return new V4f(this.x, this.x, this.y, 0); }
  get xxyi(): V4f { return new V4f(this.x, this.x, this.y, 1); }
  get xxzx(): V4f { return new V4f(this.x, this.x, this.z, this.x); }
  get xxzy(): V4f { return new V4f(this.x, this.x, this.z, this.y); }
  get xxzz(): V4f { return new V4f(this.x, this.x, this.z, this.z); }
  get xxzo(): V4f { return new V4f(this.x, this.x, this.z, 0); }
  get xxzi(): V4f { return new V4f(this.x, this.x, this.z, 1); }
  get xxox(): V4f { return new V4f(this.x, this.x, 0, this.x); }
  get xxoy(): V4f { return new V4f(this.x, this.x, 0, this.y); }
  get xxoz(): V4f { return new V4f(this.x, this.x, 0, this.z); }
  get xxoo(): V4f { return new V4f(this.x, this.x, 0, 0); }
  get xxoi(): V4f { return new V4f(this.x, this.x, 0, 1); }
  get xxix(): V4f { return new V4f(this.x, this.x, 1, this.x); }
  get xxiy(): V4f { return new V4f(this.x, this.x, 1, this.y); }
  get xxiz(): V4f { return new V4f(this.x, this.x, 1, this.z); }
  get xxio(): V4f { return new V4f(this.x, this.x, 1, 0); }
  get xxii(): V4f { return new V4f(this.x, this.x, 1, 1); }
  get xyxx(): V4f { return new V4f(this.x, this.y, this.x, this.x); }
  get xyxy(): V4f { return new V4f(this.x, this.y, this.x, this.y); }
  get xyxz(): V4f { return new V4f(this.x, this.y, this.x, this.z); }
  get xyxo(): V4f { return new V4f(this.x, this.y, this.x, 0); }
  get xyxi(): V4f { return new V4f(this.x, this.y, this.x, 1); }
  get xyyx(): V4f { return new V4f(this.x, this.y, this.y, this.x); }
  get xyyy(): V4f { return new V4f(this.x, this.y, this.y, this.y); }
  get xyyz(): V4f { return new V4f(this.x, this.y, this.y, this.z); }
  get xyyo(): V4f { return new V4f(this.x, this.y, this.y, 0); }
  get xyyi(): V4f { return new V4f(this.x, this.y, this.y, 1); }
  get xyzx(): V4f { return new V4f(this.x, this.y, this.z, this.x); }
  get xyzy(): V4f { return new V4f(this.x, this.y, this.z, this.y); }
  get xyzz(): V4f { return new V4f(this.x, this.y, this.z, this.z); }
  get xyzo(): V4f { return new V4f(this.x, this.y, this.z, 0); }
  get xyzi(): V4f { return new V4f(this.x, this.y, this.z, 1); }
  get xyox(): V4f { return new V4f(this.x, this.y, 0, this.x); }
  get xyoy(): V4f { return new V4f(this.x, this.y, 0, this.y); }
  get xyoz(): V4f { return new V4f(this.x, this.y, 0, this.z); }
  get xyoo(): V4f { return new V4f(this.x, this.y, 0, 0); }
  get xyoi(): V4f { return new V4f(this.x, this.y, 0, 1); }
  get xyix(): V4f { return new V4f(this.x, this.y, 1, this.x); }
  get xyiy(): V4f { return new V4f(this.x, this.y, 1, this.y); }
  get xyiz(): V4f { return new V4f(this.x, this.y, 1, this.z); }
  get xyio(): V4f { return new V4f(this.x, this.y, 1, 0); }
  get xyii(): V4f { return new V4f(this.x, this.y, 1, 1); }
  get xzxx(): V4f { return new V4f(this.x, this.z, this.x, this.x); }
  get xzxy(): V4f { return new V4f(this.x, this.z, this.x, this.y); }
  get xzxz(): V4f { return new V4f(this.x, this.z, this.x, this.z); }
  get xzxo(): V4f { return new V4f(this.x, this.z, this.x, 0); }
  get xzxi(): V4f { return new V4f(this.x, this.z, this.x, 1); }
  get xzyx(): V4f { return new V4f(this.x, this.z, this.y, this.x); }
  get xzyy(): V4f { return new V4f(this.x, this.z, this.y, this.y); }
  get xzyz(): V4f { return new V4f(this.x, this.z, this.y, this.z); }
  get xzyo(): V4f { return new V4f(this.x, this.z, this.y, 0); }
  get xzyi(): V4f { return new V4f(this.x, this.z, this.y, 1); }
  get xzzx(): V4f { return new V4f(this.x, this.z, this.z, this.x); }
  get xzzy(): V4f { return new V4f(this.x, this.z, this.z, this.y); }
  get xzzz(): V4f { return new V4f(this.x, this.z, this.z, this.z); }
  get xzzo(): V4f { return new V4f(this.x, this.z, this.z, 0); }
  get xzzi(): V4f { return new V4f(this.x, this.z, this.z, 1); }
  get xzox(): V4f { return new V4f(this.x, this.z, 0, this.x); }
  get xzoy(): V4f { return new V4f(this.x, this.z, 0, this.y); }
  get xzoz(): V4f { return new V4f(this.x, this.z, 0, this.z); }
  get xzoo(): V4f { return new V4f(this.x, this.z, 0, 0); }
  get xzoi(): V4f { return new V4f(this.x, this.z, 0, 1); }
  get xzix(): V4f { return new V4f(this.x, this.z, 1, this.x); }
  get xziy(): V4f { return new V4f(this.x, this.z, 1, this.y); }
  get xziz(): V4f { return new V4f(this.x, this.z, 1, this.z); }
  get xzio(): V4f { return new V4f(this.x, this.z, 1, 0); }
  get xzii(): V4f { return new V4f(this.x, this.z, 1, 1); }
  get xoxx(): V4f { return new V4f(this.x, 0, this.x, this.x); }
  get xoxy(): V4f { return new V4f(this.x, 0, this.x, this.y); }
  get xoxz(): V4f { return new V4f(this.x, 0, this.x, this.z); }
  get xoxo(): V4f { return new V4f(this.x, 0, this.x, 0); }
  get xoxi(): V4f { return new V4f(this.x, 0, this.x, 1); }
  get xoyx(): V4f { return new V4f(this.x, 0, this.y, this.x); }
  get xoyy(): V4f { return new V4f(this.x, 0, this.y, this.y); }
  get xoyz(): V4f { return new V4f(this.x, 0, this.y, this.z); }
  get xoyo(): V4f { return new V4f(this.x, 0, this.y, 0); }
  get xoyi(): V4f { return new V4f(this.x, 0, this.y, 1); }
  get xozx(): V4f { return new V4f(this.x, 0, this.z, this.x); }
  get xozy(): V4f { return new V4f(this.x, 0, this.z, this.y); }
  get xozz(): V4f { return new V4f(this.x, 0, this.z, this.z); }
  get xozo(): V4f { return new V4f(this.x, 0, this.z, 0); }
  get xozi(): V4f { return new V4f(this.x, 0, this.z, 1); }
  get xoox(): V4f { return new V4f(this.x, 0, 0, this.x); }
  get xooy(): V4f { return new V4f(this.x, 0, 0, this.y); }
  get xooz(): V4f { return new V4f(this.x, 0, 0, this.z); }
  get xooo(): V4f { return new V4f(this.x, 0, 0, 0); }
  get xooi(): V4f { return new V4f(this.x, 0, 0, 1); }
  get xoix(): V4f { return new V4f(this.x, 0, 1, this.x); }
  get xoiy(): V4f { return new V4f(this.x, 0, 1, this.y); }
  get xoiz(): V4f { return new V4f(this.x, 0, 1, this.z); }
  get xoio(): V4f { return new V4f(this.x, 0, 1, 0); }
  get xoii(): V4f { return new V4f(this.x, 0, 1, 1); }
  get xixx(): V4f { return new V4f(this.x, 1, this.x, this.x); }
  get xixy(): V4f { return new V4f(this.x, 1, this.x, this.y); }
  get xixz(): V4f { return new V4f(this.x, 1, this.x, this.z); }
  get xixo(): V4f { return new V4f(this.x, 1, this.x, 0); }
  get xixi(): V4f { return new V4f(this.x, 1, this.x, 1); }
  get xiyx(): V4f { return new V4f(this.x, 1, this.y, this.x); }
  get xiyy(): V4f { return new V4f(this.x, 1, this.y, this.y); }
  get xiyz(): V4f { return new V4f(this.x, 1, this.y, this.z); }
  get xiyo(): V4f { return new V4f(this.x, 1, this.y, 0); }
  get xiyi(): V4f { return new V4f(this.x, 1, this.y, 1); }
  get xizx(): V4f { return new V4f(this.x, 1, this.z, this.x); }
  get xizy(): V4f { return new V4f(this.x, 1, this.z, this.y); }
  get xizz(): V4f { return new V4f(this.x, 1, this.z, this.z); }
  get xizo(): V4f { return new V4f(this.x, 1, this.z, 0); }
  get xizi(): V4f { return new V4f(this.x, 1, this.z, 1); }
  get xiox(): V4f { return new V4f(this.x, 1, 0, this.x); }
  get xioy(): V4f { return new V4f(this.x, 1, 0, this.y); }
  get xioz(): V4f { return new V4f(this.x, 1, 0, this.z); }
  get xioo(): V4f { return new V4f(this.x, 1, 0, 0); }
  get xioi(): V4f { return new V4f(this.x, 1, 0, 1); }
  get xiix(): V4f { return new V4f(this.x, 1, 1, this.x); }
  get xiiy(): V4f { return new V4f(this.x, 1, 1, this.y); }
  get xiiz(): V4f { return new V4f(this.x, 1, 1, this.z); }
  get xiio(): V4f { return new V4f(this.x, 1, 1, 0); }
  get xiii(): V4f { return new V4f(this.x, 1, 1, 1); }
  get yxxx(): V4f { return new V4f(this.y, this.x, this.x, this.x); }
  get yxxy(): V4f { return new V4f(this.y, this.x, this.x, this.y); }
  get yxxz(): V4f { return new V4f(this.y, this.x, this.x, this.z); }
  get yxxo(): V4f { return new V4f(this.y, this.x, this.x, 0); }
  get yxxi(): V4f { return new V4f(this.y, this.x, this.x, 1); }
  get yxyx(): V4f { return new V4f(this.y, this.x, this.y, this.x); }
  get yxyy(): V4f { return new V4f(this.y, this.x, this.y, this.y); }
  get yxyz(): V4f { return new V4f(this.y, this.x, this.y, this.z); }
  get yxyo(): V4f { return new V4f(this.y, this.x, this.y, 0); }
  get yxyi(): V4f { return new V4f(this.y, this.x, this.y, 1); }
  get yxzx(): V4f { return new V4f(this.y, this.x, this.z, this.x); }
  get yxzy(): V4f { return new V4f(this.y, this.x, this.z, this.y); }
  get yxzz(): V4f { return new V4f(this.y, this.x, this.z, this.z); }
  get yxzo(): V4f { return new V4f(this.y, this.x, this.z, 0); }
  get yxzi(): V4f { return new V4f(this.y, this.x, this.z, 1); }
  get yxox(): V4f { return new V4f(this.y, this.x, 0, this.x); }
  get yxoy(): V4f { return new V4f(this.y, this.x, 0, this.y); }
  get yxoz(): V4f { return new V4f(this.y, this.x, 0, this.z); }
  get yxoo(): V4f { return new V4f(this.y, this.x, 0, 0); }
  get yxoi(): V4f { return new V4f(this.y, this.x, 0, 1); }
  get yxix(): V4f { return new V4f(this.y, this.x, 1, this.x); }
  get yxiy(): V4f { return new V4f(this.y, this.x, 1, this.y); }
  get yxiz(): V4f { return new V4f(this.y, this.x, 1, this.z); }
  get yxio(): V4f { return new V4f(this.y, this.x, 1, 0); }
  get yxii(): V4f { return new V4f(this.y, this.x, 1, 1); }
  get yyxx(): V4f { return new V4f(this.y, this.y, this.x, this.x); }
  get yyxy(): V4f { return new V4f(this.y, this.y, this.x, this.y); }
  get yyxz(): V4f { return new V4f(this.y, this.y, this.x, this.z); }
  get yyxo(): V4f { return new V4f(this.y, this.y, this.x, 0); }
  get yyxi(): V4f { return new V4f(this.y, this.y, this.x, 1); }
  get yyyx(): V4f { return new V4f(this.y, this.y, this.y, this.x); }
  get yyyy(): V4f { return new V4f(this.y, this.y, this.y, this.y); }
  get yyyz(): V4f { return new V4f(this.y, this.y, this.y, this.z); }
  get yyyo(): V4f { return new V4f(this.y, this.y, this.y, 0); }
  get yyyi(): V4f { return new V4f(this.y, this.y, this.y, 1); }
  get yyzx(): V4f { return new V4f(this.y, this.y, this.z, this.x); }
  get yyzy(): V4f { return new V4f(this.y, this.y, this.z, this.y); }
  get yyzz(): V4f { return new V4f(this.y, this.y, this.z, this.z); }
  get yyzo(): V4f { return new V4f(this.y, this.y, this.z, 0); }
  get yyzi(): V4f { return new V4f(this.y, this.y, this.z, 1); }
  get yyox(): V4f { return new V4f(this.y, this.y, 0, this.x); }
  get yyoy(): V4f { return new V4f(this.y, this.y, 0, this.y); }
  get yyoz(): V4f { return new V4f(this.y, this.y, 0, this.z); }
  get yyoo(): V4f { return new V4f(this.y, this.y, 0, 0); }
  get yyoi(): V4f { return new V4f(this.y, this.y, 0, 1); }
  get yyix(): V4f { return new V4f(this.y, this.y, 1, this.x); }
  get yyiy(): V4f { return new V4f(this.y, this.y, 1, this.y); }
  get yyiz(): V4f { return new V4f(this.y, this.y, 1, this.z); }
  get yyio(): V4f { return new V4f(this.y, this.y, 1, 0); }
  get yyii(): V4f { return new V4f(this.y, this.y, 1, 1); }
  get yzxx(): V4f { return new V4f(this.y, this.z, this.x, this.x); }
  get yzxy(): V4f { return new V4f(this.y, this.z, this.x, this.y); }
  get yzxz(): V4f { return new V4f(this.y, this.z, this.x, this.z); }
  get yzxo(): V4f { return new V4f(this.y, this.z, this.x, 0); }
  get yzxi(): V4f { return new V4f(this.y, this.z, this.x, 1); }
  get yzyx(): V4f { return new V4f(this.y, this.z, this.y, this.x); }
  get yzyy(): V4f { return new V4f(this.y, this.z, this.y, this.y); }
  get yzyz(): V4f { return new V4f(this.y, this.z, this.y, this.z); }
  get yzyo(): V4f { return new V4f(this.y, this.z, this.y, 0); }
  get yzyi(): V4f { return new V4f(this.y, this.z, this.y, 1); }
  get yzzx(): V4f { return new V4f(this.y, this.z, this.z, this.x); }
  get yzzy(): V4f { return new V4f(this.y, this.z, this.z, this.y); }
  get yzzz(): V4f { return new V4f(this.y, this.z, this.z, this.z); }
  get yzzo(): V4f { return new V4f(this.y, this.z, this.z, 0); }
  get yzzi(): V4f { return new V4f(this.y, this.z, this.z, 1); }
  get yzox(): V4f { return new V4f(this.y, this.z, 0, this.x); }
  get yzoy(): V4f { return new V4f(this.y, this.z, 0, this.y); }
  get yzoz(): V4f { return new V4f(this.y, this.z, 0, this.z); }
  get yzoo(): V4f { return new V4f(this.y, this.z, 0, 0); }
  get yzoi(): V4f { return new V4f(this.y, this.z, 0, 1); }
  get yzix(): V4f { return new V4f(this.y, this.z, 1, this.x); }
  get yziy(): V4f { return new V4f(this.y, this.z, 1, this.y); }
  get yziz(): V4f { return new V4f(this.y, this.z, 1, this.z); }
  get yzio(): V4f { return new V4f(this.y, this.z, 1, 0); }
  get yzii(): V4f { return new V4f(this.y, this.z, 1, 1); }
  get yoxx(): V4f { return new V4f(this.y, 0, this.x, this.x); }
  get yoxy(): V4f { return new V4f(this.y, 0, this.x, this.y); }
  get yoxz(): V4f { return new V4f(this.y, 0, this.x, this.z); }
  get yoxo(): V4f { return new V4f(this.y, 0, this.x, 0); }
  get yoxi(): V4f { return new V4f(this.y, 0, this.x, 1); }
  get yoyx(): V4f { return new V4f(this.y, 0, this.y, this.x); }
  get yoyy(): V4f { return new V4f(this.y, 0, this.y, this.y); }
  get yoyz(): V4f { return new V4f(this.y, 0, this.y, this.z); }
  get yoyo(): V4f { return new V4f(this.y, 0, this.y, 0); }
  get yoyi(): V4f { return new V4f(this.y, 0, this.y, 1); }
  get yozx(): V4f { return new V4f(this.y, 0, this.z, this.x); }
  get yozy(): V4f { return new V4f(this.y, 0, this.z, this.y); }
  get yozz(): V4f { return new V4f(this.y, 0, this.z, this.z); }
  get yozo(): V4f { return new V4f(this.y, 0, this.z, 0); }
  get yozi(): V4f { return new V4f(this.y, 0, this.z, 1); }
  get yoox(): V4f { return new V4f(this.y, 0, 0, this.x); }
  get yooy(): V4f { return new V4f(this.y, 0, 0, this.y); }
  get yooz(): V4f { return new V4f(this.y, 0, 0, this.z); }
  get yooo(): V4f { return new V4f(this.y, 0, 0, 0); }
  get yooi(): V4f { return new V4f(this.y, 0, 0, 1); }
  get yoix(): V4f { return new V4f(this.y, 0, 1, this.x); }
  get yoiy(): V4f { return new V4f(this.y, 0, 1, this.y); }
  get yoiz(): V4f { return new V4f(this.y, 0, 1, this.z); }
  get yoio(): V4f { return new V4f(this.y, 0, 1, 0); }
  get yoii(): V4f { return new V4f(this.y, 0, 1, 1); }
  get yixx(): V4f { return new V4f(this.y, 1, this.x, this.x); }
  get yixy(): V4f { return new V4f(this.y, 1, this.x, this.y); }
  get yixz(): V4f { return new V4f(this.y, 1, this.x, this.z); }
  get yixo(): V4f { return new V4f(this.y, 1, this.x, 0); }
  get yixi(): V4f { return new V4f(this.y, 1, this.x, 1); }
  get yiyx(): V4f { return new V4f(this.y, 1, this.y, this.x); }
  get yiyy(): V4f { return new V4f(this.y, 1, this.y, this.y); }
  get yiyz(): V4f { return new V4f(this.y, 1, this.y, this.z); }
  get yiyo(): V4f { return new V4f(this.y, 1, this.y, 0); }
  get yiyi(): V4f { return new V4f(this.y, 1, this.y, 1); }
  get yizx(): V4f { return new V4f(this.y, 1, this.z, this.x); }
  get yizy(): V4f { return new V4f(this.y, 1, this.z, this.y); }
  get yizz(): V4f { return new V4f(this.y, 1, this.z, this.z); }
  get yizo(): V4f { return new V4f(this.y, 1, this.z, 0); }
  get yizi(): V4f { return new V4f(this.y, 1, this.z, 1); }
  get yiox(): V4f { return new V4f(this.y, 1, 0, this.x); }
  get yioy(): V4f { return new V4f(this.y, 1, 0, this.y); }
  get yioz(): V4f { return new V4f(this.y, 1, 0, this.z); }
  get yioo(): V4f { return new V4f(this.y, 1, 0, 0); }
  get yioi(): V4f { return new V4f(this.y, 1, 0, 1); }
  get yiix(): V4f { return new V4f(this.y, 1, 1, this.x); }
  get yiiy(): V4f { return new V4f(this.y, 1, 1, this.y); }
  get yiiz(): V4f { return new V4f(this.y, 1, 1, this.z); }
  get yiio(): V4f { return new V4f(this.y, 1, 1, 0); }
  get yiii(): V4f { return new V4f(this.y, 1, 1, 1); }
  get zxxx(): V4f { return new V4f(this.z, this.x, this.x, this.x); }
  get zxxy(): V4f { return new V4f(this.z, this.x, this.x, this.y); }
  get zxxz(): V4f { return new V4f(this.z, this.x, this.x, this.z); }
  get zxxo(): V4f { return new V4f(this.z, this.x, this.x, 0); }
  get zxxi(): V4f { return new V4f(this.z, this.x, this.x, 1); }
  get zxyx(): V4f { return new V4f(this.z, this.x, this.y, this.x); }
  get zxyy(): V4f { return new V4f(this.z, this.x, this.y, this.y); }
  get zxyz(): V4f { return new V4f(this.z, this.x, this.y, this.z); }
  get zxyo(): V4f { return new V4f(this.z, this.x, this.y, 0); }
  get zxyi(): V4f { return new V4f(this.z, this.x, this.y, 1); }
  get zxzx(): V4f { return new V4f(this.z, this.x, this.z, this.x); }
  get zxzy(): V4f { return new V4f(this.z, this.x, this.z, this.y); }
  get zxzz(): V4f { return new V4f(this.z, this.x, this.z, this.z); }
  get zxzo(): V4f { return new V4f(this.z, this.x, this.z, 0); }
  get zxzi(): V4f { return new V4f(this.z, this.x, this.z, 1); }
  get zxox(): V4f { return new V4f(this.z, this.x, 0, this.x); }
  get zxoy(): V4f { return new V4f(this.z, this.x, 0, this.y); }
  get zxoz(): V4f { return new V4f(this.z, this.x, 0, this.z); }
  get zxoo(): V4f { return new V4f(this.z, this.x, 0, 0); }
  get zxoi(): V4f { return new V4f(this.z, this.x, 0, 1); }
  get zxix(): V4f { return new V4f(this.z, this.x, 1, this.x); }
  get zxiy(): V4f { return new V4f(this.z, this.x, 1, this.y); }
  get zxiz(): V4f { return new V4f(this.z, this.x, 1, this.z); }
  get zxio(): V4f { return new V4f(this.z, this.x, 1, 0); }
  get zxii(): V4f { return new V4f(this.z, this.x, 1, 1); }
  get zyxx(): V4f { return new V4f(this.z, this.y, this.x, this.x); }
  get zyxy(): V4f { return new V4f(this.z, this.y, this.x, this.y); }
  get zyxz(): V4f { return new V4f(this.z, this.y, this.x, this.z); }
  get zyxo(): V4f { return new V4f(this.z, this.y, this.x, 0); }
  get zyxi(): V4f { return new V4f(this.z, this.y, this.x, 1); }
  get zyyx(): V4f { return new V4f(this.z, this.y, this.y, this.x); }
  get zyyy(): V4f { return new V4f(this.z, this.y, this.y, this.y); }
  get zyyz(): V4f { return new V4f(this.z, this.y, this.y, this.z); }
  get zyyo(): V4f { return new V4f(this.z, this.y, this.y, 0); }
  get zyyi(): V4f { return new V4f(this.z, this.y, this.y, 1); }
  get zyzx(): V4f { return new V4f(this.z, this.y, this.z, this.x); }
  get zyzy(): V4f { return new V4f(this.z, this.y, this.z, this.y); }
  get zyzz(): V4f { return new V4f(this.z, this.y, this.z, this.z); }
  get zyzo(): V4f { return new V4f(this.z, this.y, this.z, 0); }
  get zyzi(): V4f { return new V4f(this.z, this.y, this.z, 1); }
  get zyox(): V4f { return new V4f(this.z, this.y, 0, this.x); }
  get zyoy(): V4f { return new V4f(this.z, this.y, 0, this.y); }
  get zyoz(): V4f { return new V4f(this.z, this.y, 0, this.z); }
  get zyoo(): V4f { return new V4f(this.z, this.y, 0, 0); }
  get zyoi(): V4f { return new V4f(this.z, this.y, 0, 1); }
  get zyix(): V4f { return new V4f(this.z, this.y, 1, this.x); }
  get zyiy(): V4f { return new V4f(this.z, this.y, 1, this.y); }
  get zyiz(): V4f { return new V4f(this.z, this.y, 1, this.z); }
  get zyio(): V4f { return new V4f(this.z, this.y, 1, 0); }
  get zyii(): V4f { return new V4f(this.z, this.y, 1, 1); }
  get zzxx(): V4f { return new V4f(this.z, this.z, this.x, this.x); }
  get zzxy(): V4f { return new V4f(this.z, this.z, this.x, this.y); }
  get zzxz(): V4f { return new V4f(this.z, this.z, this.x, this.z); }
  get zzxo(): V4f { return new V4f(this.z, this.z, this.x, 0); }
  get zzxi(): V4f { return new V4f(this.z, this.z, this.x, 1); }
  get zzyx(): V4f { return new V4f(this.z, this.z, this.y, this.x); }
  get zzyy(): V4f { return new V4f(this.z, this.z, this.y, this.y); }
  get zzyz(): V4f { return new V4f(this.z, this.z, this.y, this.z); }
  get zzyo(): V4f { return new V4f(this.z, this.z, this.y, 0); }
  get zzyi(): V4f { return new V4f(this.z, this.z, this.y, 1); }
  get zzzx(): V4f { return new V4f(this.z, this.z, this.z, this.x); }
  get zzzy(): V4f { return new V4f(this.z, this.z, this.z, this.y); }
  get zzzz(): V4f { return new V4f(this.z, this.z, this.z, this.z); }
  get zzzo(): V4f { return new V4f(this.z, this.z, this.z, 0); }
  get zzzi(): V4f { return new V4f(this.z, this.z, this.z, 1); }
  get zzox(): V4f { return new V4f(this.z, this.z, 0, this.x); }
  get zzoy(): V4f { return new V4f(this.z, this.z, 0, this.y); }
  get zzoz(): V4f { return new V4f(this.z, this.z, 0, this.z); }
  get zzoo(): V4f { return new V4f(this.z, this.z, 0, 0); }
  get zzoi(): V4f { return new V4f(this.z, this.z, 0, 1); }
  get zzix(): V4f { return new V4f(this.z, this.z, 1, this.x); }
  get zziy(): V4f { return new V4f(this.z, this.z, 1, this.y); }
  get zziz(): V4f { return new V4f(this.z, this.z, 1, this.z); }
  get zzio(): V4f { return new V4f(this.z, this.z, 1, 0); }
  get zzii(): V4f { return new V4f(this.z, this.z, 1, 1); }
  get zoxx(): V4f { return new V4f(this.z, 0, this.x, this.x); }
  get zoxy(): V4f { return new V4f(this.z, 0, this.x, this.y); }
  get zoxz(): V4f { return new V4f(this.z, 0, this.x, this.z); }
  get zoxo(): V4f { return new V4f(this.z, 0, this.x, 0); }
  get zoxi(): V4f { return new V4f(this.z, 0, this.x, 1); }
  get zoyx(): V4f { return new V4f(this.z, 0, this.y, this.x); }
  get zoyy(): V4f { return new V4f(this.z, 0, this.y, this.y); }
  get zoyz(): V4f { return new V4f(this.z, 0, this.y, this.z); }
  get zoyo(): V4f { return new V4f(this.z, 0, this.y, 0); }
  get zoyi(): V4f { return new V4f(this.z, 0, this.y, 1); }
  get zozx(): V4f { return new V4f(this.z, 0, this.z, this.x); }
  get zozy(): V4f { return new V4f(this.z, 0, this.z, this.y); }
  get zozz(): V4f { return new V4f(this.z, 0, this.z, this.z); }
  get zozo(): V4f { return new V4f(this.z, 0, this.z, 0); }
  get zozi(): V4f { return new V4f(this.z, 0, this.z, 1); }
  get zoox(): V4f { return new V4f(this.z, 0, 0, this.x); }
  get zooy(): V4f { return new V4f(this.z, 0, 0, this.y); }
  get zooz(): V4f { return new V4f(this.z, 0, 0, this.z); }
  get zooo(): V4f { return new V4f(this.z, 0, 0, 0); }
  get zooi(): V4f { return new V4f(this.z, 0, 0, 1); }
  get zoix(): V4f { return new V4f(this.z, 0, 1, this.x); }
  get zoiy(): V4f { return new V4f(this.z, 0, 1, this.y); }
  get zoiz(): V4f { return new V4f(this.z, 0, 1, this.z); }
  get zoio(): V4f { return new V4f(this.z, 0, 1, 0); }
  get zoii(): V4f { return new V4f(this.z, 0, 1, 1); }
  get zixx(): V4f { return new V4f(this.z, 1, this.x, this.x); }
  get zixy(): V4f { return new V4f(this.z, 1, this.x, this.y); }
  get zixz(): V4f { return new V4f(this.z, 1, this.x, this.z); }
  get zixo(): V4f { return new V4f(this.z, 1, this.x, 0); }
  get zixi(): V4f { return new V4f(this.z, 1, this.x, 1); }
  get ziyx(): V4f { return new V4f(this.z, 1, this.y, this.x); }
  get ziyy(): V4f { return new V4f(this.z, 1, this.y, this.y); }
  get ziyz(): V4f { return new V4f(this.z, 1, this.y, this.z); }
  get ziyo(): V4f { return new V4f(this.z, 1, this.y, 0); }
  get ziyi(): V4f { return new V4f(this.z, 1, this.y, 1); }
  get zizx(): V4f { return new V4f(this.z, 1, this.z, this.x); }
  get zizy(): V4f { return new V4f(this.z, 1, this.z, this.y); }
  get zizz(): V4f { return new V4f(this.z, 1, this.z, this.z); }
  get zizo(): V4f { return new V4f(this.z, 1, this.z, 0); }
  get zizi(): V4f { return new V4f(this.z, 1, this.z, 1); }
  get ziox(): V4f { return new V4f(this.z, 1, 0, this.x); }
  get zioy(): V4f { return new V4f(this.z, 1, 0, this.y); }
  get zioz(): V4f { return new V4f(this.z, 1, 0, this.z); }
  get zioo(): V4f { return new V4f(this.z, 1, 0, 0); }
  get zioi(): V4f { return new V4f(this.z, 1, 0, 1); }
  get ziix(): V4f { return new V4f(this.z, 1, 1, this.x); }
  get ziiy(): V4f { return new V4f(this.z, 1, 1, this.y); }
  get ziiz(): V4f { return new V4f(this.z, 1, 1, this.z); }
  get ziio(): V4f { return new V4f(this.z, 1, 1, 0); }
  get ziii(): V4f { return new V4f(this.z, 1, 1, 1); }
  get oxxx(): V4f { return new V4f(0, this.x, this.x, this.x); }
  get oxxy(): V4f { return new V4f(0, this.x, this.x, this.y); }
  get oxxz(): V4f { return new V4f(0, this.x, this.x, this.z); }
  get oxxo(): V4f { return new V4f(0, this.x, this.x, 0); }
  get oxxi(): V4f { return new V4f(0, this.x, this.x, 1); }
  get oxyx(): V4f { return new V4f(0, this.x, this.y, this.x); }
  get oxyy(): V4f { return new V4f(0, this.x, this.y, this.y); }
  get oxyz(): V4f { return new V4f(0, this.x, this.y, this.z); }
  get oxyo(): V4f { return new V4f(0, this.x, this.y, 0); }
  get oxyi(): V4f { return new V4f(0, this.x, this.y, 1); }
  get oxzx(): V4f { return new V4f(0, this.x, this.z, this.x); }
  get oxzy(): V4f { return new V4f(0, this.x, this.z, this.y); }
  get oxzz(): V4f { return new V4f(0, this.x, this.z, this.z); }
  get oxzo(): V4f { return new V4f(0, this.x, this.z, 0); }
  get oxzi(): V4f { return new V4f(0, this.x, this.z, 1); }
  get oxox(): V4f { return new V4f(0, this.x, 0, this.x); }
  get oxoy(): V4f { return new V4f(0, this.x, 0, this.y); }
  get oxoz(): V4f { return new V4f(0, this.x, 0, this.z); }
  get oxoo(): V4f { return new V4f(0, this.x, 0, 0); }
  get oxoi(): V4f { return new V4f(0, this.x, 0, 1); }
  get oxix(): V4f { return new V4f(0, this.x, 1, this.x); }
  get oxiy(): V4f { return new V4f(0, this.x, 1, this.y); }
  get oxiz(): V4f { return new V4f(0, this.x, 1, this.z); }
  get oxio(): V4f { return new V4f(0, this.x, 1, 0); }
  get oxii(): V4f { return new V4f(0, this.x, 1, 1); }
  get oyxx(): V4f { return new V4f(0, this.y, this.x, this.x); }
  get oyxy(): V4f { return new V4f(0, this.y, this.x, this.y); }
  get oyxz(): V4f { return new V4f(0, this.y, this.x, this.z); }
  get oyxo(): V4f { return new V4f(0, this.y, this.x, 0); }
  get oyxi(): V4f { return new V4f(0, this.y, this.x, 1); }
  get oyyx(): V4f { return new V4f(0, this.y, this.y, this.x); }
  get oyyy(): V4f { return new V4f(0, this.y, this.y, this.y); }
  get oyyz(): V4f { return new V4f(0, this.y, this.y, this.z); }
  get oyyo(): V4f { return new V4f(0, this.y, this.y, 0); }
  get oyyi(): V4f { return new V4f(0, this.y, this.y, 1); }
  get oyzx(): V4f { return new V4f(0, this.y, this.z, this.x); }
  get oyzy(): V4f { return new V4f(0, this.y, this.z, this.y); }
  get oyzz(): V4f { return new V4f(0, this.y, this.z, this.z); }
  get oyzo(): V4f { return new V4f(0, this.y, this.z, 0); }
  get oyzi(): V4f { return new V4f(0, this.y, this.z, 1); }
  get oyox(): V4f { return new V4f(0, this.y, 0, this.x); }
  get oyoy(): V4f { return new V4f(0, this.y, 0, this.y); }
  get oyoz(): V4f { return new V4f(0, this.y, 0, this.z); }
  get oyoo(): V4f { return new V4f(0, this.y, 0, 0); }
  get oyoi(): V4f { return new V4f(0, this.y, 0, 1); }
  get oyix(): V4f { return new V4f(0, this.y, 1, this.x); }
  get oyiy(): V4f { return new V4f(0, this.y, 1, this.y); }
  get oyiz(): V4f { return new V4f(0, this.y, 1, this.z); }
  get oyio(): V4f { return new V4f(0, this.y, 1, 0); }
  get oyii(): V4f { return new V4f(0, this.y, 1, 1); }
  get ozxx(): V4f { return new V4f(0, this.z, this.x, this.x); }
  get ozxy(): V4f { return new V4f(0, this.z, this.x, this.y); }
  get ozxz(): V4f { return new V4f(0, this.z, this.x, this.z); }
  get ozxo(): V4f { return new V4f(0, this.z, this.x, 0); }
  get ozxi(): V4f { return new V4f(0, this.z, this.x, 1); }
  get ozyx(): V4f { return new V4f(0, this.z, this.y, this.x); }
  get ozyy(): V4f { return new V4f(0, this.z, this.y, this.y); }
  get ozyz(): V4f { return new V4f(0, this.z, this.y, this.z); }
  get ozyo(): V4f { return new V4f(0, this.z, this.y, 0); }
  get ozyi(): V4f { return new V4f(0, this.z, this.y, 1); }
  get ozzx(): V4f { return new V4f(0, this.z, this.z, this.x); }
  get ozzy(): V4f { return new V4f(0, this.z, this.z, this.y); }
  get ozzz(): V4f { return new V4f(0, this.z, this.z, this.z); }
  get ozzo(): V4f { return new V4f(0, this.z, this.z, 0); }
  get ozzi(): V4f { return new V4f(0, this.z, this.z, 1); }
  get ozox(): V4f { return new V4f(0, this.z, 0, this.x); }
  get ozoy(): V4f { return new V4f(0, this.z, 0, this.y); }
  get ozoz(): V4f { return new V4f(0, this.z, 0, this.z); }
  get ozoo(): V4f { return new V4f(0, this.z, 0, 0); }
  get ozoi(): V4f { return new V4f(0, this.z, 0, 1); }
  get ozix(): V4f { return new V4f(0, this.z, 1, this.x); }
  get oziy(): V4f { return new V4f(0, this.z, 1, this.y); }
  get oziz(): V4f { return new V4f(0, this.z, 1, this.z); }
  get ozio(): V4f { return new V4f(0, this.z, 1, 0); }
  get ozii(): V4f { return new V4f(0, this.z, 1, 1); }
  get ooxx(): V4f { return new V4f(0, 0, this.x, this.x); }
  get ooxy(): V4f { return new V4f(0, 0, this.x, this.y); }
  get ooxz(): V4f { return new V4f(0, 0, this.x, this.z); }
  get ooxo(): V4f { return new V4f(0, 0, this.x, 0); }
  get ooxi(): V4f { return new V4f(0, 0, this.x, 1); }
  get ooyx(): V4f { return new V4f(0, 0, this.y, this.x); }
  get ooyy(): V4f { return new V4f(0, 0, this.y, this.y); }
  get ooyz(): V4f { return new V4f(0, 0, this.y, this.z); }
  get ooyo(): V4f { return new V4f(0, 0, this.y, 0); }
  get ooyi(): V4f { return new V4f(0, 0, this.y, 1); }
  get oozx(): V4f { return new V4f(0, 0, this.z, this.x); }
  get oozy(): V4f { return new V4f(0, 0, this.z, this.y); }
  get oozz(): V4f { return new V4f(0, 0, this.z, this.z); }
  get oozo(): V4f { return new V4f(0, 0, this.z, 0); }
  get oozi(): V4f { return new V4f(0, 0, this.z, 1); }
  get ooox(): V4f { return new V4f(0, 0, 0, this.x); }
  get oooy(): V4f { return new V4f(0, 0, 0, this.y); }
  get oooz(): V4f { return new V4f(0, 0, 0, this.z); }
  get ooix(): V4f { return new V4f(0, 0, 1, this.x); }
  get ooiy(): V4f { return new V4f(0, 0, 1, this.y); }
  get ooiz(): V4f { return new V4f(0, 0, 1, this.z); }
  get oixx(): V4f { return new V4f(0, 1, this.x, this.x); }
  get oixy(): V4f { return new V4f(0, 1, this.x, this.y); }
  get oixz(): V4f { return new V4f(0, 1, this.x, this.z); }
  get oixo(): V4f { return new V4f(0, 1, this.x, 0); }
  get oixi(): V4f { return new V4f(0, 1, this.x, 1); }
  get oiyx(): V4f { return new V4f(0, 1, this.y, this.x); }
  get oiyy(): V4f { return new V4f(0, 1, this.y, this.y); }
  get oiyz(): V4f { return new V4f(0, 1, this.y, this.z); }
  get oiyo(): V4f { return new V4f(0, 1, this.y, 0); }
  get oiyi(): V4f { return new V4f(0, 1, this.y, 1); }
  get oizx(): V4f { return new V4f(0, 1, this.z, this.x); }
  get oizy(): V4f { return new V4f(0, 1, this.z, this.y); }
  get oizz(): V4f { return new V4f(0, 1, this.z, this.z); }
  get oizo(): V4f { return new V4f(0, 1, this.z, 0); }
  get oizi(): V4f { return new V4f(0, 1, this.z, 1); }
  get oiox(): V4f { return new V4f(0, 1, 0, this.x); }
  get oioy(): V4f { return new V4f(0, 1, 0, this.y); }
  get oioz(): V4f { return new V4f(0, 1, 0, this.z); }
  get oiix(): V4f { return new V4f(0, 1, 1, this.x); }
  get oiiy(): V4f { return new V4f(0, 1, 1, this.y); }
  get oiiz(): V4f { return new V4f(0, 1, 1, this.z); }
  get ixxx(): V4f { return new V4f(1, this.x, this.x, this.x); }
  get ixxy(): V4f { return new V4f(1, this.x, this.x, this.y); }
  get ixxz(): V4f { return new V4f(1, this.x, this.x, this.z); }
  get ixxo(): V4f { return new V4f(1, this.x, this.x, 0); }
  get ixxi(): V4f { return new V4f(1, this.x, this.x, 1); }
  get ixyx(): V4f { return new V4f(1, this.x, this.y, this.x); }
  get ixyy(): V4f { return new V4f(1, this.x, this.y, this.y); }
  get ixyz(): V4f { return new V4f(1, this.x, this.y, this.z); }
  get ixyo(): V4f { return new V4f(1, this.x, this.y, 0); }
  get ixyi(): V4f { return new V4f(1, this.x, this.y, 1); }
  get ixzx(): V4f { return new V4f(1, this.x, this.z, this.x); }
  get ixzy(): V4f { return new V4f(1, this.x, this.z, this.y); }
  get ixzz(): V4f { return new V4f(1, this.x, this.z, this.z); }
  get ixzo(): V4f { return new V4f(1, this.x, this.z, 0); }
  get ixzi(): V4f { return new V4f(1, this.x, this.z, 1); }
  get ixox(): V4f { return new V4f(1, this.x, 0, this.x); }
  get ixoy(): V4f { return new V4f(1, this.x, 0, this.y); }
  get ixoz(): V4f { return new V4f(1, this.x, 0, this.z); }
  get ixoo(): V4f { return new V4f(1, this.x, 0, 0); }
  get ixoi(): V4f { return new V4f(1, this.x, 0, 1); }
  get ixix(): V4f { return new V4f(1, this.x, 1, this.x); }
  get ixiy(): V4f { return new V4f(1, this.x, 1, this.y); }
  get ixiz(): V4f { return new V4f(1, this.x, 1, this.z); }
  get ixio(): V4f { return new V4f(1, this.x, 1, 0); }
  get ixii(): V4f { return new V4f(1, this.x, 1, 1); }
  get iyxx(): V4f { return new V4f(1, this.y, this.x, this.x); }
  get iyxy(): V4f { return new V4f(1, this.y, this.x, this.y); }
  get iyxz(): V4f { return new V4f(1, this.y, this.x, this.z); }
  get iyxo(): V4f { return new V4f(1, this.y, this.x, 0); }
  get iyxi(): V4f { return new V4f(1, this.y, this.x, 1); }
  get iyyx(): V4f { return new V4f(1, this.y, this.y, this.x); }
  get iyyy(): V4f { return new V4f(1, this.y, this.y, this.y); }
  get iyyz(): V4f { return new V4f(1, this.y, this.y, this.z); }
  get iyyo(): V4f { return new V4f(1, this.y, this.y, 0); }
  get iyyi(): V4f { return new V4f(1, this.y, this.y, 1); }
  get iyzx(): V4f { return new V4f(1, this.y, this.z, this.x); }
  get iyzy(): V4f { return new V4f(1, this.y, this.z, this.y); }
  get iyzz(): V4f { return new V4f(1, this.y, this.z, this.z); }
  get iyzo(): V4f { return new V4f(1, this.y, this.z, 0); }
  get iyzi(): V4f { return new V4f(1, this.y, this.z, 1); }
  get iyox(): V4f { return new V4f(1, this.y, 0, this.x); }
  get iyoy(): V4f { return new V4f(1, this.y, 0, this.y); }
  get iyoz(): V4f { return new V4f(1, this.y, 0, this.z); }
  get iyoo(): V4f { return new V4f(1, this.y, 0, 0); }
  get iyoi(): V4f { return new V4f(1, this.y, 0, 1); }
  get iyix(): V4f { return new V4f(1, this.y, 1, this.x); }
  get iyiy(): V4f { return new V4f(1, this.y, 1, this.y); }
  get iyiz(): V4f { return new V4f(1, this.y, 1, this.z); }
  get iyio(): V4f { return new V4f(1, this.y, 1, 0); }
  get iyii(): V4f { return new V4f(1, this.y, 1, 1); }
  get izxx(): V4f { return new V4f(1, this.z, this.x, this.x); }
  get izxy(): V4f { return new V4f(1, this.z, this.x, this.y); }
  get izxz(): V4f { return new V4f(1, this.z, this.x, this.z); }
  get izxo(): V4f { return new V4f(1, this.z, this.x, 0); }
  get izxi(): V4f { return new V4f(1, this.z, this.x, 1); }
  get izyx(): V4f { return new V4f(1, this.z, this.y, this.x); }
  get izyy(): V4f { return new V4f(1, this.z, this.y, this.y); }
  get izyz(): V4f { return new V4f(1, this.z, this.y, this.z); }
  get izyo(): V4f { return new V4f(1, this.z, this.y, 0); }
  get izyi(): V4f { return new V4f(1, this.z, this.y, 1); }
  get izzx(): V4f { return new V4f(1, this.z, this.z, this.x); }
  get izzy(): V4f { return new V4f(1, this.z, this.z, this.y); }
  get izzz(): V4f { return new V4f(1, this.z, this.z, this.z); }
  get izzo(): V4f { return new V4f(1, this.z, this.z, 0); }
  get izzi(): V4f { return new V4f(1, this.z, this.z, 1); }
  get izox(): V4f { return new V4f(1, this.z, 0, this.x); }
  get izoy(): V4f { return new V4f(1, this.z, 0, this.y); }
  get izoz(): V4f { return new V4f(1, this.z, 0, this.z); }
  get izoo(): V4f { return new V4f(1, this.z, 0, 0); }
  get izoi(): V4f { return new V4f(1, this.z, 0, 1); }
  get izix(): V4f { return new V4f(1, this.z, 1, this.x); }
  get iziy(): V4f { return new V4f(1, this.z, 1, this.y); }
  get iziz(): V4f { return new V4f(1, this.z, 1, this.z); }
  get izio(): V4f { return new V4f(1, this.z, 1, 0); }
  get izii(): V4f { return new V4f(1, this.z, 1, 1); }
  get ioxx(): V4f { return new V4f(1, 0, this.x, this.x); }
  get ioxy(): V4f { return new V4f(1, 0, this.x, this.y); }
  get ioxz(): V4f { return new V4f(1, 0, this.x, this.z); }
  get ioxo(): V4f { return new V4f(1, 0, this.x, 0); }
  get ioxi(): V4f { return new V4f(1, 0, this.x, 1); }
  get ioyx(): V4f { return new V4f(1, 0, this.y, this.x); }
  get ioyy(): V4f { return new V4f(1, 0, this.y, this.y); }
  get ioyz(): V4f { return new V4f(1, 0, this.y, this.z); }
  get ioyo(): V4f { return new V4f(1, 0, this.y, 0); }
  get ioyi(): V4f { return new V4f(1, 0, this.y, 1); }
  get iozx(): V4f { return new V4f(1, 0, this.z, this.x); }
  get iozy(): V4f { return new V4f(1, 0, this.z, this.y); }
  get iozz(): V4f { return new V4f(1, 0, this.z, this.z); }
  get iozo(): V4f { return new V4f(1, 0, this.z, 0); }
  get iozi(): V4f { return new V4f(1, 0, this.z, 1); }
  get ioox(): V4f { return new V4f(1, 0, 0, this.x); }
  get iooy(): V4f { return new V4f(1, 0, 0, this.y); }
  get iooz(): V4f { return new V4f(1, 0, 0, this.z); }
  get ioix(): V4f { return new V4f(1, 0, 1, this.x); }
  get ioiy(): V4f { return new V4f(1, 0, 1, this.y); }
  get ioiz(): V4f { return new V4f(1, 0, 1, this.z); }
  get iixx(): V4f { return new V4f(1, 1, this.x, this.x); }
  get iixy(): V4f { return new V4f(1, 1, this.x, this.y); }
  get iixz(): V4f { return new V4f(1, 1, this.x, this.z); }
  get iixo(): V4f { return new V4f(1, 1, this.x, 0); }
  get iixi(): V4f { return new V4f(1, 1, this.x, 1); }
  get iiyx(): V4f { return new V4f(1, 1, this.y, this.x); }
  get iiyy(): V4f { return new V4f(1, 1, this.y, this.y); }
  get iiyz(): V4f { return new V4f(1, 1, this.y, this.z); }
  get iiyo(): V4f { return new V4f(1, 1, this.y, 0); }
  get iiyi(): V4f { return new V4f(1, 1, this.y, 1); }
  get iizx(): V4f { return new V4f(1, 1, this.z, this.x); }
  get iizy(): V4f { return new V4f(1, 1, this.z, this.y); }
  get iizz(): V4f { return new V4f(1, 1, this.z, this.z); }
  get iizo(): V4f { return new V4f(1, 1, this.z, 0); }
  get iizi(): V4f { return new V4f(1, 1, this.z, 1); }
  get iiox(): V4f { return new V4f(1, 1, 0, this.x); }
  get iioy(): V4f { return new V4f(1, 1, 0, this.y); }
  get iioz(): V4f { return new V4f(1, 1, 0, this.z); }
  get iiix(): V4f { return new V4f(1, 1, 1, this.x); }
  get iiiy(): V4f { return new V4f(1, 1, 1, this.y); }
  get iiiz(): V4f { return new V4f(1, 1, 1, this.z); }
  get xxxn(): V4f { return new V4f(this.x, this.x, this.x, -1); }
  get xxyn(): V4f { return new V4f(this.x, this.x, this.y, -1); }
  get xxzn(): V4f { return new V4f(this.x, this.x, this.z, -1); }
  get xxnx(): V4f { return new V4f(this.x, this.x, -1, this.x); }
  get xxny(): V4f { return new V4f(this.x, this.x, -1, this.y); }
  get xxnz(): V4f { return new V4f(this.x, this.x, -1, this.z); }
  get xxnn(): V4f { return new V4f(this.x, this.x, -1, -1); }
  get xxno(): V4f { return new V4f(this.x, this.x, -1, 0); }
  get xxnp(): V4f { return new V4f(this.x, this.x, -1, 1); }
  get xxon(): V4f { return new V4f(this.x, this.x, 0, -1); }
  get xxpn(): V4f { return new V4f(this.x, this.x, 1, -1); }
  get xyxn(): V4f { return new V4f(this.x, this.y, this.x, -1); }
  get xyyn(): V4f { return new V4f(this.x, this.y, this.y, -1); }
  get xyzn(): V4f { return new V4f(this.x, this.y, this.z, -1); }
  get xynx(): V4f { return new V4f(this.x, this.y, -1, this.x); }
  get xyny(): V4f { return new V4f(this.x, this.y, -1, this.y); }
  get xynz(): V4f { return new V4f(this.x, this.y, -1, this.z); }
  get xynn(): V4f { return new V4f(this.x, this.y, -1, -1); }
  get xyno(): V4f { return new V4f(this.x, this.y, -1, 0); }
  get xynp(): V4f { return new V4f(this.x, this.y, -1, 1); }
  get xyon(): V4f { return new V4f(this.x, this.y, 0, -1); }
  get xypn(): V4f { return new V4f(this.x, this.y, 1, -1); }
  get xzxn(): V4f { return new V4f(this.x, this.z, this.x, -1); }
  get xzyn(): V4f { return new V4f(this.x, this.z, this.y, -1); }
  get xzzn(): V4f { return new V4f(this.x, this.z, this.z, -1); }
  get xznx(): V4f { return new V4f(this.x, this.z, -1, this.x); }
  get xzny(): V4f { return new V4f(this.x, this.z, -1, this.y); }
  get xznz(): V4f { return new V4f(this.x, this.z, -1, this.z); }
  get xznn(): V4f { return new V4f(this.x, this.z, -1, -1); }
  get xzno(): V4f { return new V4f(this.x, this.z, -1, 0); }
  get xznp(): V4f { return new V4f(this.x, this.z, -1, 1); }
  get xzon(): V4f { return new V4f(this.x, this.z, 0, -1); }
  get xzpn(): V4f { return new V4f(this.x, this.z, 1, -1); }
  get xnxx(): V4f { return new V4f(this.x, -1, this.x, this.x); }
  get xnxy(): V4f { return new V4f(this.x, -1, this.x, this.y); }
  get xnxz(): V4f { return new V4f(this.x, -1, this.x, this.z); }
  get xnxn(): V4f { return new V4f(this.x, -1, this.x, -1); }
  get xnxo(): V4f { return new V4f(this.x, -1, this.x, 0); }
  get xnxp(): V4f { return new V4f(this.x, -1, this.x, 1); }
  get xnyx(): V4f { return new V4f(this.x, -1, this.y, this.x); }
  get xnyy(): V4f { return new V4f(this.x, -1, this.y, this.y); }
  get xnyz(): V4f { return new V4f(this.x, -1, this.y, this.z); }
  get xnyn(): V4f { return new V4f(this.x, -1, this.y, -1); }
  get xnyo(): V4f { return new V4f(this.x, -1, this.y, 0); }
  get xnyp(): V4f { return new V4f(this.x, -1, this.y, 1); }
  get xnzx(): V4f { return new V4f(this.x, -1, this.z, this.x); }
  get xnzy(): V4f { return new V4f(this.x, -1, this.z, this.y); }
  get xnzz(): V4f { return new V4f(this.x, -1, this.z, this.z); }
  get xnzn(): V4f { return new V4f(this.x, -1, this.z, -1); }
  get xnzo(): V4f { return new V4f(this.x, -1, this.z, 0); }
  get xnzp(): V4f { return new V4f(this.x, -1, this.z, 1); }
  get xnnx(): V4f { return new V4f(this.x, -1, -1, this.x); }
  get xnny(): V4f { return new V4f(this.x, -1, -1, this.y); }
  get xnnz(): V4f { return new V4f(this.x, -1, -1, this.z); }
  get xnnn(): V4f { return new V4f(this.x, -1, -1, -1); }
  get xnno(): V4f { return new V4f(this.x, -1, -1, 0); }
  get xnnp(): V4f { return new V4f(this.x, -1, -1, 1); }
  get xnox(): V4f { return new V4f(this.x, -1, 0, this.x); }
  get xnoy(): V4f { return new V4f(this.x, -1, 0, this.y); }
  get xnoz(): V4f { return new V4f(this.x, -1, 0, this.z); }
  get xnon(): V4f { return new V4f(this.x, -1, 0, -1); }
  get xnoo(): V4f { return new V4f(this.x, -1, 0, 0); }
  get xnop(): V4f { return new V4f(this.x, -1, 0, 1); }
  get xnpx(): V4f { return new V4f(this.x, -1, 1, this.x); }
  get xnpy(): V4f { return new V4f(this.x, -1, 1, this.y); }
  get xnpz(): V4f { return new V4f(this.x, -1, 1, this.z); }
  get xnpn(): V4f { return new V4f(this.x, -1, 1, -1); }
  get xnpo(): V4f { return new V4f(this.x, -1, 1, 0); }
  get xnpp(): V4f { return new V4f(this.x, -1, 1, 1); }
  get xoxn(): V4f { return new V4f(this.x, 0, this.x, -1); }
  get xoyn(): V4f { return new V4f(this.x, 0, this.y, -1); }
  get xozn(): V4f { return new V4f(this.x, 0, this.z, -1); }
  get xonx(): V4f { return new V4f(this.x, 0, -1, this.x); }
  get xony(): V4f { return new V4f(this.x, 0, -1, this.y); }
  get xonz(): V4f { return new V4f(this.x, 0, -1, this.z); }
  get xonn(): V4f { return new V4f(this.x, 0, -1, -1); }
  get xono(): V4f { return new V4f(this.x, 0, -1, 0); }
  get xonp(): V4f { return new V4f(this.x, 0, -1, 1); }
  get xoon(): V4f { return new V4f(this.x, 0, 0, -1); }
  get xopn(): V4f { return new V4f(this.x, 0, 1, -1); }
  get xpxn(): V4f { return new V4f(this.x, 1, this.x, -1); }
  get xpyn(): V4f { return new V4f(this.x, 1, this.y, -1); }
  get xpzn(): V4f { return new V4f(this.x, 1, this.z, -1); }
  get xpnx(): V4f { return new V4f(this.x, 1, -1, this.x); }
  get xpny(): V4f { return new V4f(this.x, 1, -1, this.y); }
  get xpnz(): V4f { return new V4f(this.x, 1, -1, this.z); }
  get xpnn(): V4f { return new V4f(this.x, 1, -1, -1); }
  get xpno(): V4f { return new V4f(this.x, 1, -1, 0); }
  get xpnp(): V4f { return new V4f(this.x, 1, -1, 1); }
  get xpon(): V4f { return new V4f(this.x, 1, 0, -1); }
  get xppn(): V4f { return new V4f(this.x, 1, 1, -1); }
  get yxxn(): V4f { return new V4f(this.y, this.x, this.x, -1); }
  get yxyn(): V4f { return new V4f(this.y, this.x, this.y, -1); }
  get yxzn(): V4f { return new V4f(this.y, this.x, this.z, -1); }
  get yxnx(): V4f { return new V4f(this.y, this.x, -1, this.x); }
  get yxny(): V4f { return new V4f(this.y, this.x, -1, this.y); }
  get yxnz(): V4f { return new V4f(this.y, this.x, -1, this.z); }
  get yxnn(): V4f { return new V4f(this.y, this.x, -1, -1); }
  get yxno(): V4f { return new V4f(this.y, this.x, -1, 0); }
  get yxnp(): V4f { return new V4f(this.y, this.x, -1, 1); }
  get yxon(): V4f { return new V4f(this.y, this.x, 0, -1); }
  get yxpn(): V4f { return new V4f(this.y, this.x, 1, -1); }
  get yyxn(): V4f { return new V4f(this.y, this.y, this.x, -1); }
  get yyyn(): V4f { return new V4f(this.y, this.y, this.y, -1); }
  get yyzn(): V4f { return new V4f(this.y, this.y, this.z, -1); }
  get yynx(): V4f { return new V4f(this.y, this.y, -1, this.x); }
  get yyny(): V4f { return new V4f(this.y, this.y, -1, this.y); }
  get yynz(): V4f { return new V4f(this.y, this.y, -1, this.z); }
  get yynn(): V4f { return new V4f(this.y, this.y, -1, -1); }
  get yyno(): V4f { return new V4f(this.y, this.y, -1, 0); }
  get yynp(): V4f { return new V4f(this.y, this.y, -1, 1); }
  get yyon(): V4f { return new V4f(this.y, this.y, 0, -1); }
  get yypn(): V4f { return new V4f(this.y, this.y, 1, -1); }
  get yzxn(): V4f { return new V4f(this.y, this.z, this.x, -1); }
  get yzyn(): V4f { return new V4f(this.y, this.z, this.y, -1); }
  get yzzn(): V4f { return new V4f(this.y, this.z, this.z, -1); }
  get yznx(): V4f { return new V4f(this.y, this.z, -1, this.x); }
  get yzny(): V4f { return new V4f(this.y, this.z, -1, this.y); }
  get yznz(): V4f { return new V4f(this.y, this.z, -1, this.z); }
  get yznn(): V4f { return new V4f(this.y, this.z, -1, -1); }
  get yzno(): V4f { return new V4f(this.y, this.z, -1, 0); }
  get yznp(): V4f { return new V4f(this.y, this.z, -1, 1); }
  get yzon(): V4f { return new V4f(this.y, this.z, 0, -1); }
  get yzpn(): V4f { return new V4f(this.y, this.z, 1, -1); }
  get ynxx(): V4f { return new V4f(this.y, -1, this.x, this.x); }
  get ynxy(): V4f { return new V4f(this.y, -1, this.x, this.y); }
  get ynxz(): V4f { return new V4f(this.y, -1, this.x, this.z); }
  get ynxn(): V4f { return new V4f(this.y, -1, this.x, -1); }
  get ynxo(): V4f { return new V4f(this.y, -1, this.x, 0); }
  get ynxp(): V4f { return new V4f(this.y, -1, this.x, 1); }
  get ynyx(): V4f { return new V4f(this.y, -1, this.y, this.x); }
  get ynyy(): V4f { return new V4f(this.y, -1, this.y, this.y); }
  get ynyz(): V4f { return new V4f(this.y, -1, this.y, this.z); }
  get ynyn(): V4f { return new V4f(this.y, -1, this.y, -1); }
  get ynyo(): V4f { return new V4f(this.y, -1, this.y, 0); }
  get ynyp(): V4f { return new V4f(this.y, -1, this.y, 1); }
  get ynzx(): V4f { return new V4f(this.y, -1, this.z, this.x); }
  get ynzy(): V4f { return new V4f(this.y, -1, this.z, this.y); }
  get ynzz(): V4f { return new V4f(this.y, -1, this.z, this.z); }
  get ynzn(): V4f { return new V4f(this.y, -1, this.z, -1); }
  get ynzo(): V4f { return new V4f(this.y, -1, this.z, 0); }
  get ynzp(): V4f { return new V4f(this.y, -1, this.z, 1); }
  get ynnx(): V4f { return new V4f(this.y, -1, -1, this.x); }
  get ynny(): V4f { return new V4f(this.y, -1, -1, this.y); }
  get ynnz(): V4f { return new V4f(this.y, -1, -1, this.z); }
  get ynnn(): V4f { return new V4f(this.y, -1, -1, -1); }
  get ynno(): V4f { return new V4f(this.y, -1, -1, 0); }
  get ynnp(): V4f { return new V4f(this.y, -1, -1, 1); }
  get ynox(): V4f { return new V4f(this.y, -1, 0, this.x); }
  get ynoy(): V4f { return new V4f(this.y, -1, 0, this.y); }
  get ynoz(): V4f { return new V4f(this.y, -1, 0, this.z); }
  get ynon(): V4f { return new V4f(this.y, -1, 0, -1); }
  get ynoo(): V4f { return new V4f(this.y, -1, 0, 0); }
  get ynop(): V4f { return new V4f(this.y, -1, 0, 1); }
  get ynpx(): V4f { return new V4f(this.y, -1, 1, this.x); }
  get ynpy(): V4f { return new V4f(this.y, -1, 1, this.y); }
  get ynpz(): V4f { return new V4f(this.y, -1, 1, this.z); }
  get ynpn(): V4f { return new V4f(this.y, -1, 1, -1); }
  get ynpo(): V4f { return new V4f(this.y, -1, 1, 0); }
  get ynpp(): V4f { return new V4f(this.y, -1, 1, 1); }
  get yoxn(): V4f { return new V4f(this.y, 0, this.x, -1); }
  get yoyn(): V4f { return new V4f(this.y, 0, this.y, -1); }
  get yozn(): V4f { return new V4f(this.y, 0, this.z, -1); }
  get yonx(): V4f { return new V4f(this.y, 0, -1, this.x); }
  get yony(): V4f { return new V4f(this.y, 0, -1, this.y); }
  get yonz(): V4f { return new V4f(this.y, 0, -1, this.z); }
  get yonn(): V4f { return new V4f(this.y, 0, -1, -1); }
  get yono(): V4f { return new V4f(this.y, 0, -1, 0); }
  get yonp(): V4f { return new V4f(this.y, 0, -1, 1); }
  get yoon(): V4f { return new V4f(this.y, 0, 0, -1); }
  get yopn(): V4f { return new V4f(this.y, 0, 1, -1); }
  get ypxn(): V4f { return new V4f(this.y, 1, this.x, -1); }
  get ypyn(): V4f { return new V4f(this.y, 1, this.y, -1); }
  get ypzn(): V4f { return new V4f(this.y, 1, this.z, -1); }
  get ypnx(): V4f { return new V4f(this.y, 1, -1, this.x); }
  get ypny(): V4f { return new V4f(this.y, 1, -1, this.y); }
  get ypnz(): V4f { return new V4f(this.y, 1, -1, this.z); }
  get ypnn(): V4f { return new V4f(this.y, 1, -1, -1); }
  get ypno(): V4f { return new V4f(this.y, 1, -1, 0); }
  get ypnp(): V4f { return new V4f(this.y, 1, -1, 1); }
  get ypon(): V4f { return new V4f(this.y, 1, 0, -1); }
  get yppn(): V4f { return new V4f(this.y, 1, 1, -1); }
  get zxxn(): V4f { return new V4f(this.z, this.x, this.x, -1); }
  get zxyn(): V4f { return new V4f(this.z, this.x, this.y, -1); }
  get zxzn(): V4f { return new V4f(this.z, this.x, this.z, -1); }
  get zxnx(): V4f { return new V4f(this.z, this.x, -1, this.x); }
  get zxny(): V4f { return new V4f(this.z, this.x, -1, this.y); }
  get zxnz(): V4f { return new V4f(this.z, this.x, -1, this.z); }
  get zxnn(): V4f { return new V4f(this.z, this.x, -1, -1); }
  get zxno(): V4f { return new V4f(this.z, this.x, -1, 0); }
  get zxnp(): V4f { return new V4f(this.z, this.x, -1, 1); }
  get zxon(): V4f { return new V4f(this.z, this.x, 0, -1); }
  get zxpn(): V4f { return new V4f(this.z, this.x, 1, -1); }
  get zyxn(): V4f { return new V4f(this.z, this.y, this.x, -1); }
  get zyyn(): V4f { return new V4f(this.z, this.y, this.y, -1); }
  get zyzn(): V4f { return new V4f(this.z, this.y, this.z, -1); }
  get zynx(): V4f { return new V4f(this.z, this.y, -1, this.x); }
  get zyny(): V4f { return new V4f(this.z, this.y, -1, this.y); }
  get zynz(): V4f { return new V4f(this.z, this.y, -1, this.z); }
  get zynn(): V4f { return new V4f(this.z, this.y, -1, -1); }
  get zyno(): V4f { return new V4f(this.z, this.y, -1, 0); }
  get zynp(): V4f { return new V4f(this.z, this.y, -1, 1); }
  get zyon(): V4f { return new V4f(this.z, this.y, 0, -1); }
  get zypn(): V4f { return new V4f(this.z, this.y, 1, -1); }
  get zzxn(): V4f { return new V4f(this.z, this.z, this.x, -1); }
  get zzyn(): V4f { return new V4f(this.z, this.z, this.y, -1); }
  get zzzn(): V4f { return new V4f(this.z, this.z, this.z, -1); }
  get zznx(): V4f { return new V4f(this.z, this.z, -1, this.x); }
  get zzny(): V4f { return new V4f(this.z, this.z, -1, this.y); }
  get zznz(): V4f { return new V4f(this.z, this.z, -1, this.z); }
  get zznn(): V4f { return new V4f(this.z, this.z, -1, -1); }
  get zzno(): V4f { return new V4f(this.z, this.z, -1, 0); }
  get zznp(): V4f { return new V4f(this.z, this.z, -1, 1); }
  get zzon(): V4f { return new V4f(this.z, this.z, 0, -1); }
  get zzpn(): V4f { return new V4f(this.z, this.z, 1, -1); }
  get znxx(): V4f { return new V4f(this.z, -1, this.x, this.x); }
  get znxy(): V4f { return new V4f(this.z, -1, this.x, this.y); }
  get znxz(): V4f { return new V4f(this.z, -1, this.x, this.z); }
  get znxn(): V4f { return new V4f(this.z, -1, this.x, -1); }
  get znxo(): V4f { return new V4f(this.z, -1, this.x, 0); }
  get znxp(): V4f { return new V4f(this.z, -1, this.x, 1); }
  get znyx(): V4f { return new V4f(this.z, -1, this.y, this.x); }
  get znyy(): V4f { return new V4f(this.z, -1, this.y, this.y); }
  get znyz(): V4f { return new V4f(this.z, -1, this.y, this.z); }
  get znyn(): V4f { return new V4f(this.z, -1, this.y, -1); }
  get znyo(): V4f { return new V4f(this.z, -1, this.y, 0); }
  get znyp(): V4f { return new V4f(this.z, -1, this.y, 1); }
  get znzx(): V4f { return new V4f(this.z, -1, this.z, this.x); }
  get znzy(): V4f { return new V4f(this.z, -1, this.z, this.y); }
  get znzz(): V4f { return new V4f(this.z, -1, this.z, this.z); }
  get znzn(): V4f { return new V4f(this.z, -1, this.z, -1); }
  get znzo(): V4f { return new V4f(this.z, -1, this.z, 0); }
  get znzp(): V4f { return new V4f(this.z, -1, this.z, 1); }
  get znnx(): V4f { return new V4f(this.z, -1, -1, this.x); }
  get znny(): V4f { return new V4f(this.z, -1, -1, this.y); }
  get znnz(): V4f { return new V4f(this.z, -1, -1, this.z); }
  get znnn(): V4f { return new V4f(this.z, -1, -1, -1); }
  get znno(): V4f { return new V4f(this.z, -1, -1, 0); }
  get znnp(): V4f { return new V4f(this.z, -1, -1, 1); }
  get znox(): V4f { return new V4f(this.z, -1, 0, this.x); }
  get znoy(): V4f { return new V4f(this.z, -1, 0, this.y); }
  get znoz(): V4f { return new V4f(this.z, -1, 0, this.z); }
  get znon(): V4f { return new V4f(this.z, -1, 0, -1); }
  get znoo(): V4f { return new V4f(this.z, -1, 0, 0); }
  get znop(): V4f { return new V4f(this.z, -1, 0, 1); }
  get znpx(): V4f { return new V4f(this.z, -1, 1, this.x); }
  get znpy(): V4f { return new V4f(this.z, -1, 1, this.y); }
  get znpz(): V4f { return new V4f(this.z, -1, 1, this.z); }
  get znpn(): V4f { return new V4f(this.z, -1, 1, -1); }
  get znpo(): V4f { return new V4f(this.z, -1, 1, 0); }
  get znpp(): V4f { return new V4f(this.z, -1, 1, 1); }
  get zoxn(): V4f { return new V4f(this.z, 0, this.x, -1); }
  get zoyn(): V4f { return new V4f(this.z, 0, this.y, -1); }
  get zozn(): V4f { return new V4f(this.z, 0, this.z, -1); }
  get zonx(): V4f { return new V4f(this.z, 0, -1, this.x); }
  get zony(): V4f { return new V4f(this.z, 0, -1, this.y); }
  get zonz(): V4f { return new V4f(this.z, 0, -1, this.z); }
  get zonn(): V4f { return new V4f(this.z, 0, -1, -1); }
  get zono(): V4f { return new V4f(this.z, 0, -1, 0); }
  get zonp(): V4f { return new V4f(this.z, 0, -1, 1); }
  get zoon(): V4f { return new V4f(this.z, 0, 0, -1); }
  get zopn(): V4f { return new V4f(this.z, 0, 1, -1); }
  get zpxn(): V4f { return new V4f(this.z, 1, this.x, -1); }
  get zpyn(): V4f { return new V4f(this.z, 1, this.y, -1); }
  get zpzn(): V4f { return new V4f(this.z, 1, this.z, -1); }
  get zpnx(): V4f { return new V4f(this.z, 1, -1, this.x); }
  get zpny(): V4f { return new V4f(this.z, 1, -1, this.y); }
  get zpnz(): V4f { return new V4f(this.z, 1, -1, this.z); }
  get zpnn(): V4f { return new V4f(this.z, 1, -1, -1); }
  get zpno(): V4f { return new V4f(this.z, 1, -1, 0); }
  get zpnp(): V4f { return new V4f(this.z, 1, -1, 1); }
  get zpon(): V4f { return new V4f(this.z, 1, 0, -1); }
  get zppn(): V4f { return new V4f(this.z, 1, 1, -1); }
  get nxxx(): V4f { return new V4f(-1, this.x, this.x, this.x); }
  get nxxy(): V4f { return new V4f(-1, this.x, this.x, this.y); }
  get nxxz(): V4f { return new V4f(-1, this.x, this.x, this.z); }
  get nxxn(): V4f { return new V4f(-1, this.x, this.x, -1); }
  get nxxo(): V4f { return new V4f(-1, this.x, this.x, 0); }
  get nxxp(): V4f { return new V4f(-1, this.x, this.x, 1); }
  get nxyx(): V4f { return new V4f(-1, this.x, this.y, this.x); }
  get nxyy(): V4f { return new V4f(-1, this.x, this.y, this.y); }
  get nxyz(): V4f { return new V4f(-1, this.x, this.y, this.z); }
  get nxyn(): V4f { return new V4f(-1, this.x, this.y, -1); }
  get nxyo(): V4f { return new V4f(-1, this.x, this.y, 0); }
  get nxyp(): V4f { return new V4f(-1, this.x, this.y, 1); }
  get nxzx(): V4f { return new V4f(-1, this.x, this.z, this.x); }
  get nxzy(): V4f { return new V4f(-1, this.x, this.z, this.y); }
  get nxzz(): V4f { return new V4f(-1, this.x, this.z, this.z); }
  get nxzn(): V4f { return new V4f(-1, this.x, this.z, -1); }
  get nxzo(): V4f { return new V4f(-1, this.x, this.z, 0); }
  get nxzp(): V4f { return new V4f(-1, this.x, this.z, 1); }
  get nxnx(): V4f { return new V4f(-1, this.x, -1, this.x); }
  get nxny(): V4f { return new V4f(-1, this.x, -1, this.y); }
  get nxnz(): V4f { return new V4f(-1, this.x, -1, this.z); }
  get nxnn(): V4f { return new V4f(-1, this.x, -1, -1); }
  get nxno(): V4f { return new V4f(-1, this.x, -1, 0); }
  get nxnp(): V4f { return new V4f(-1, this.x, -1, 1); }
  get nxox(): V4f { return new V4f(-1, this.x, 0, this.x); }
  get nxoy(): V4f { return new V4f(-1, this.x, 0, this.y); }
  get nxoz(): V4f { return new V4f(-1, this.x, 0, this.z); }
  get nxon(): V4f { return new V4f(-1, this.x, 0, -1); }
  get nxoo(): V4f { return new V4f(-1, this.x, 0, 0); }
  get nxop(): V4f { return new V4f(-1, this.x, 0, 1); }
  get nxpx(): V4f { return new V4f(-1, this.x, 1, this.x); }
  get nxpy(): V4f { return new V4f(-1, this.x, 1, this.y); }
  get nxpz(): V4f { return new V4f(-1, this.x, 1, this.z); }
  get nxpn(): V4f { return new V4f(-1, this.x, 1, -1); }
  get nxpo(): V4f { return new V4f(-1, this.x, 1, 0); }
  get nxpp(): V4f { return new V4f(-1, this.x, 1, 1); }
  get nyxx(): V4f { return new V4f(-1, this.y, this.x, this.x); }
  get nyxy(): V4f { return new V4f(-1, this.y, this.x, this.y); }
  get nyxz(): V4f { return new V4f(-1, this.y, this.x, this.z); }
  get nyxn(): V4f { return new V4f(-1, this.y, this.x, -1); }
  get nyxo(): V4f { return new V4f(-1, this.y, this.x, 0); }
  get nyxp(): V4f { return new V4f(-1, this.y, this.x, 1); }
  get nyyx(): V4f { return new V4f(-1, this.y, this.y, this.x); }
  get nyyy(): V4f { return new V4f(-1, this.y, this.y, this.y); }
  get nyyz(): V4f { return new V4f(-1, this.y, this.y, this.z); }
  get nyyn(): V4f { return new V4f(-1, this.y, this.y, -1); }
  get nyyo(): V4f { return new V4f(-1, this.y, this.y, 0); }
  get nyyp(): V4f { return new V4f(-1, this.y, this.y, 1); }
  get nyzx(): V4f { return new V4f(-1, this.y, this.z, this.x); }
  get nyzy(): V4f { return new V4f(-1, this.y, this.z, this.y); }
  get nyzz(): V4f { return new V4f(-1, this.y, this.z, this.z); }
  get nyzn(): V4f { return new V4f(-1, this.y, this.z, -1); }
  get nyzo(): V4f { return new V4f(-1, this.y, this.z, 0); }
  get nyzp(): V4f { return new V4f(-1, this.y, this.z, 1); }
  get nynx(): V4f { return new V4f(-1, this.y, -1, this.x); }
  get nyny(): V4f { return new V4f(-1, this.y, -1, this.y); }
  get nynz(): V4f { return new V4f(-1, this.y, -1, this.z); }
  get nynn(): V4f { return new V4f(-1, this.y, -1, -1); }
  get nyno(): V4f { return new V4f(-1, this.y, -1, 0); }
  get nynp(): V4f { return new V4f(-1, this.y, -1, 1); }
  get nyox(): V4f { return new V4f(-1, this.y, 0, this.x); }
  get nyoy(): V4f { return new V4f(-1, this.y, 0, this.y); }
  get nyoz(): V4f { return new V4f(-1, this.y, 0, this.z); }
  get nyon(): V4f { return new V4f(-1, this.y, 0, -1); }
  get nyoo(): V4f { return new V4f(-1, this.y, 0, 0); }
  get nyop(): V4f { return new V4f(-1, this.y, 0, 1); }
  get nypx(): V4f { return new V4f(-1, this.y, 1, this.x); }
  get nypy(): V4f { return new V4f(-1, this.y, 1, this.y); }
  get nypz(): V4f { return new V4f(-1, this.y, 1, this.z); }
  get nypn(): V4f { return new V4f(-1, this.y, 1, -1); }
  get nypo(): V4f { return new V4f(-1, this.y, 1, 0); }
  get nypp(): V4f { return new V4f(-1, this.y, 1, 1); }
  get nzxx(): V4f { return new V4f(-1, this.z, this.x, this.x); }
  get nzxy(): V4f { return new V4f(-1, this.z, this.x, this.y); }
  get nzxz(): V4f { return new V4f(-1, this.z, this.x, this.z); }
  get nzxn(): V4f { return new V4f(-1, this.z, this.x, -1); }
  get nzxo(): V4f { return new V4f(-1, this.z, this.x, 0); }
  get nzxp(): V4f { return new V4f(-1, this.z, this.x, 1); }
  get nzyx(): V4f { return new V4f(-1, this.z, this.y, this.x); }
  get nzyy(): V4f { return new V4f(-1, this.z, this.y, this.y); }
  get nzyz(): V4f { return new V4f(-1, this.z, this.y, this.z); }
  get nzyn(): V4f { return new V4f(-1, this.z, this.y, -1); }
  get nzyo(): V4f { return new V4f(-1, this.z, this.y, 0); }
  get nzyp(): V4f { return new V4f(-1, this.z, this.y, 1); }
  get nzzx(): V4f { return new V4f(-1, this.z, this.z, this.x); }
  get nzzy(): V4f { return new V4f(-1, this.z, this.z, this.y); }
  get nzzz(): V4f { return new V4f(-1, this.z, this.z, this.z); }
  get nzzn(): V4f { return new V4f(-1, this.z, this.z, -1); }
  get nzzo(): V4f { return new V4f(-1, this.z, this.z, 0); }
  get nzzp(): V4f { return new V4f(-1, this.z, this.z, 1); }
  get nznx(): V4f { return new V4f(-1, this.z, -1, this.x); }
  get nzny(): V4f { return new V4f(-1, this.z, -1, this.y); }
  get nznz(): V4f { return new V4f(-1, this.z, -1, this.z); }
  get nznn(): V4f { return new V4f(-1, this.z, -1, -1); }
  get nzno(): V4f { return new V4f(-1, this.z, -1, 0); }
  get nznp(): V4f { return new V4f(-1, this.z, -1, 1); }
  get nzox(): V4f { return new V4f(-1, this.z, 0, this.x); }
  get nzoy(): V4f { return new V4f(-1, this.z, 0, this.y); }
  get nzoz(): V4f { return new V4f(-1, this.z, 0, this.z); }
  get nzon(): V4f { return new V4f(-1, this.z, 0, -1); }
  get nzoo(): V4f { return new V4f(-1, this.z, 0, 0); }
  get nzop(): V4f { return new V4f(-1, this.z, 0, 1); }
  get nzpx(): V4f { return new V4f(-1, this.z, 1, this.x); }
  get nzpy(): V4f { return new V4f(-1, this.z, 1, this.y); }
  get nzpz(): V4f { return new V4f(-1, this.z, 1, this.z); }
  get nzpn(): V4f { return new V4f(-1, this.z, 1, -1); }
  get nzpo(): V4f { return new V4f(-1, this.z, 1, 0); }
  get nzpp(): V4f { return new V4f(-1, this.z, 1, 1); }
  get nnxx(): V4f { return new V4f(-1, -1, this.x, this.x); }
  get nnxy(): V4f { return new V4f(-1, -1, this.x, this.y); }
  get nnxz(): V4f { return new V4f(-1, -1, this.x, this.z); }
  get nnxn(): V4f { return new V4f(-1, -1, this.x, -1); }
  get nnxo(): V4f { return new V4f(-1, -1, this.x, 0); }
  get nnxp(): V4f { return new V4f(-1, -1, this.x, 1); }
  get nnyx(): V4f { return new V4f(-1, -1, this.y, this.x); }
  get nnyy(): V4f { return new V4f(-1, -1, this.y, this.y); }
  get nnyz(): V4f { return new V4f(-1, -1, this.y, this.z); }
  get nnyn(): V4f { return new V4f(-1, -1, this.y, -1); }
  get nnyo(): V4f { return new V4f(-1, -1, this.y, 0); }
  get nnyp(): V4f { return new V4f(-1, -1, this.y, 1); }
  get nnzx(): V4f { return new V4f(-1, -1, this.z, this.x); }
  get nnzy(): V4f { return new V4f(-1, -1, this.z, this.y); }
  get nnzz(): V4f { return new V4f(-1, -1, this.z, this.z); }
  get nnzn(): V4f { return new V4f(-1, -1, this.z, -1); }
  get nnzo(): V4f { return new V4f(-1, -1, this.z, 0); }
  get nnzp(): V4f { return new V4f(-1, -1, this.z, 1); }
  get nnnx(): V4f { return new V4f(-1, -1, -1, this.x); }
  get nnny(): V4f { return new V4f(-1, -1, -1, this.y); }
  get nnnz(): V4f { return new V4f(-1, -1, -1, this.z); }
  get nnox(): V4f { return new V4f(-1, -1, 0, this.x); }
  get nnoy(): V4f { return new V4f(-1, -1, 0, this.y); }
  get nnoz(): V4f { return new V4f(-1, -1, 0, this.z); }
  get nnpx(): V4f { return new V4f(-1, -1, 1, this.x); }
  get nnpy(): V4f { return new V4f(-1, -1, 1, this.y); }
  get nnpz(): V4f { return new V4f(-1, -1, 1, this.z); }
  get noxx(): V4f { return new V4f(-1, 0, this.x, this.x); }
  get noxy(): V4f { return new V4f(-1, 0, this.x, this.y); }
  get noxz(): V4f { return new V4f(-1, 0, this.x, this.z); }
  get noxn(): V4f { return new V4f(-1, 0, this.x, -1); }
  get noxo(): V4f { return new V4f(-1, 0, this.x, 0); }
  get noxp(): V4f { return new V4f(-1, 0, this.x, 1); }
  get noyx(): V4f { return new V4f(-1, 0, this.y, this.x); }
  get noyy(): V4f { return new V4f(-1, 0, this.y, this.y); }
  get noyz(): V4f { return new V4f(-1, 0, this.y, this.z); }
  get noyn(): V4f { return new V4f(-1, 0, this.y, -1); }
  get noyo(): V4f { return new V4f(-1, 0, this.y, 0); }
  get noyp(): V4f { return new V4f(-1, 0, this.y, 1); }
  get nozx(): V4f { return new V4f(-1, 0, this.z, this.x); }
  get nozy(): V4f { return new V4f(-1, 0, this.z, this.y); }
  get nozz(): V4f { return new V4f(-1, 0, this.z, this.z); }
  get nozn(): V4f { return new V4f(-1, 0, this.z, -1); }
  get nozo(): V4f { return new V4f(-1, 0, this.z, 0); }
  get nozp(): V4f { return new V4f(-1, 0, this.z, 1); }
  get nonx(): V4f { return new V4f(-1, 0, -1, this.x); }
  get nony(): V4f { return new V4f(-1, 0, -1, this.y); }
  get nonz(): V4f { return new V4f(-1, 0, -1, this.z); }
  get noox(): V4f { return new V4f(-1, 0, 0, this.x); }
  get nooy(): V4f { return new V4f(-1, 0, 0, this.y); }
  get nooz(): V4f { return new V4f(-1, 0, 0, this.z); }
  get nopx(): V4f { return new V4f(-1, 0, 1, this.x); }
  get nopy(): V4f { return new V4f(-1, 0, 1, this.y); }
  get nopz(): V4f { return new V4f(-1, 0, 1, this.z); }
  get npxx(): V4f { return new V4f(-1, 1, this.x, this.x); }
  get npxy(): V4f { return new V4f(-1, 1, this.x, this.y); }
  get npxz(): V4f { return new V4f(-1, 1, this.x, this.z); }
  get npxn(): V4f { return new V4f(-1, 1, this.x, -1); }
  get npxo(): V4f { return new V4f(-1, 1, this.x, 0); }
  get npxp(): V4f { return new V4f(-1, 1, this.x, 1); }
  get npyx(): V4f { return new V4f(-1, 1, this.y, this.x); }
  get npyy(): V4f { return new V4f(-1, 1, this.y, this.y); }
  get npyz(): V4f { return new V4f(-1, 1, this.y, this.z); }
  get npyn(): V4f { return new V4f(-1, 1, this.y, -1); }
  get npyo(): V4f { return new V4f(-1, 1, this.y, 0); }
  get npyp(): V4f { return new V4f(-1, 1, this.y, 1); }
  get npzx(): V4f { return new V4f(-1, 1, this.z, this.x); }
  get npzy(): V4f { return new V4f(-1, 1, this.z, this.y); }
  get npzz(): V4f { return new V4f(-1, 1, this.z, this.z); }
  get npzn(): V4f { return new V4f(-1, 1, this.z, -1); }
  get npzo(): V4f { return new V4f(-1, 1, this.z, 0); }
  get npzp(): V4f { return new V4f(-1, 1, this.z, 1); }
  get npnx(): V4f { return new V4f(-1, 1, -1, this.x); }
  get npny(): V4f { return new V4f(-1, 1, -1, this.y); }
  get npnz(): V4f { return new V4f(-1, 1, -1, this.z); }
  get npox(): V4f { return new V4f(-1, 1, 0, this.x); }
  get npoy(): V4f { return new V4f(-1, 1, 0, this.y); }
  get npoz(): V4f { return new V4f(-1, 1, 0, this.z); }
  get nppx(): V4f { return new V4f(-1, 1, 1, this.x); }
  get nppy(): V4f { return new V4f(-1, 1, 1, this.y); }
  get nppz(): V4f { return new V4f(-1, 1, 1, this.z); }
  get oxxn(): V4f { return new V4f(0, this.x, this.x, -1); }
  get oxyn(): V4f { return new V4f(0, this.x, this.y, -1); }
  get oxzn(): V4f { return new V4f(0, this.x, this.z, -1); }
  get oxnx(): V4f { return new V4f(0, this.x, -1, this.x); }
  get oxny(): V4f { return new V4f(0, this.x, -1, this.y); }
  get oxnz(): V4f { return new V4f(0, this.x, -1, this.z); }
  get oxnn(): V4f { return new V4f(0, this.x, -1, -1); }
  get oxno(): V4f { return new V4f(0, this.x, -1, 0); }
  get oxnp(): V4f { return new V4f(0, this.x, -1, 1); }
  get oxon(): V4f { return new V4f(0, this.x, 0, -1); }
  get oxpn(): V4f { return new V4f(0, this.x, 1, -1); }
  get oyxn(): V4f { return new V4f(0, this.y, this.x, -1); }
  get oyyn(): V4f { return new V4f(0, this.y, this.y, -1); }
  get oyzn(): V4f { return new V4f(0, this.y, this.z, -1); }
  get oynx(): V4f { return new V4f(0, this.y, -1, this.x); }
  get oyny(): V4f { return new V4f(0, this.y, -1, this.y); }
  get oynz(): V4f { return new V4f(0, this.y, -1, this.z); }
  get oynn(): V4f { return new V4f(0, this.y, -1, -1); }
  get oyno(): V4f { return new V4f(0, this.y, -1, 0); }
  get oynp(): V4f { return new V4f(0, this.y, -1, 1); }
  get oyon(): V4f { return new V4f(0, this.y, 0, -1); }
  get oypn(): V4f { return new V4f(0, this.y, 1, -1); }
  get ozxn(): V4f { return new V4f(0, this.z, this.x, -1); }
  get ozyn(): V4f { return new V4f(0, this.z, this.y, -1); }
  get ozzn(): V4f { return new V4f(0, this.z, this.z, -1); }
  get oznx(): V4f { return new V4f(0, this.z, -1, this.x); }
  get ozny(): V4f { return new V4f(0, this.z, -1, this.y); }
  get oznz(): V4f { return new V4f(0, this.z, -1, this.z); }
  get oznn(): V4f { return new V4f(0, this.z, -1, -1); }
  get ozno(): V4f { return new V4f(0, this.z, -1, 0); }
  get oznp(): V4f { return new V4f(0, this.z, -1, 1); }
  get ozon(): V4f { return new V4f(0, this.z, 0, -1); }
  get ozpn(): V4f { return new V4f(0, this.z, 1, -1); }
  get onxx(): V4f { return new V4f(0, -1, this.x, this.x); }
  get onxy(): V4f { return new V4f(0, -1, this.x, this.y); }
  get onxz(): V4f { return new V4f(0, -1, this.x, this.z); }
  get onxn(): V4f { return new V4f(0, -1, this.x, -1); }
  get onxo(): V4f { return new V4f(0, -1, this.x, 0); }
  get onxp(): V4f { return new V4f(0, -1, this.x, 1); }
  get onyx(): V4f { return new V4f(0, -1, this.y, this.x); }
  get onyy(): V4f { return new V4f(0, -1, this.y, this.y); }
  get onyz(): V4f { return new V4f(0, -1, this.y, this.z); }
  get onyn(): V4f { return new V4f(0, -1, this.y, -1); }
  get onyo(): V4f { return new V4f(0, -1, this.y, 0); }
  get onyp(): V4f { return new V4f(0, -1, this.y, 1); }
  get onzx(): V4f { return new V4f(0, -1, this.z, this.x); }
  get onzy(): V4f { return new V4f(0, -1, this.z, this.y); }
  get onzz(): V4f { return new V4f(0, -1, this.z, this.z); }
  get onzn(): V4f { return new V4f(0, -1, this.z, -1); }
  get onzo(): V4f { return new V4f(0, -1, this.z, 0); }
  get onzp(): V4f { return new V4f(0, -1, this.z, 1); }
  get onnx(): V4f { return new V4f(0, -1, -1, this.x); }
  get onny(): V4f { return new V4f(0, -1, -1, this.y); }
  get onnz(): V4f { return new V4f(0, -1, -1, this.z); }
  get onox(): V4f { return new V4f(0, -1, 0, this.x); }
  get onoy(): V4f { return new V4f(0, -1, 0, this.y); }
  get onoz(): V4f { return new V4f(0, -1, 0, this.z); }
  get onpx(): V4f { return new V4f(0, -1, 1, this.x); }
  get onpy(): V4f { return new V4f(0, -1, 1, this.y); }
  get onpz(): V4f { return new V4f(0, -1, 1, this.z); }
  get ooxn(): V4f { return new V4f(0, 0, this.x, -1); }
  get ooyn(): V4f { return new V4f(0, 0, this.y, -1); }
  get oozn(): V4f { return new V4f(0, 0, this.z, -1); }
  get oonx(): V4f { return new V4f(0, 0, -1, this.x); }
  get oony(): V4f { return new V4f(0, 0, -1, this.y); }
  get oonz(): V4f { return new V4f(0, 0, -1, this.z); }
  get opxn(): V4f { return new V4f(0, 1, this.x, -1); }
  get opyn(): V4f { return new V4f(0, 1, this.y, -1); }
  get opzn(): V4f { return new V4f(0, 1, this.z, -1); }
  get opnx(): V4f { return new V4f(0, 1, -1, this.x); }
  get opny(): V4f { return new V4f(0, 1, -1, this.y); }
  get opnz(): V4f { return new V4f(0, 1, -1, this.z); }
  get pxxn(): V4f { return new V4f(1, this.x, this.x, -1); }
  get pxyn(): V4f { return new V4f(1, this.x, this.y, -1); }
  get pxzn(): V4f { return new V4f(1, this.x, this.z, -1); }
  get pxnx(): V4f { return new V4f(1, this.x, -1, this.x); }
  get pxny(): V4f { return new V4f(1, this.x, -1, this.y); }
  get pxnz(): V4f { return new V4f(1, this.x, -1, this.z); }
  get pxnn(): V4f { return new V4f(1, this.x, -1, -1); }
  get pxno(): V4f { return new V4f(1, this.x, -1, 0); }
  get pxnp(): V4f { return new V4f(1, this.x, -1, 1); }
  get pxon(): V4f { return new V4f(1, this.x, 0, -1); }
  get pxpn(): V4f { return new V4f(1, this.x, 1, -1); }
  get pyxn(): V4f { return new V4f(1, this.y, this.x, -1); }
  get pyyn(): V4f { return new V4f(1, this.y, this.y, -1); }
  get pyzn(): V4f { return new V4f(1, this.y, this.z, -1); }
  get pynx(): V4f { return new V4f(1, this.y, -1, this.x); }
  get pyny(): V4f { return new V4f(1, this.y, -1, this.y); }
  get pynz(): V4f { return new V4f(1, this.y, -1, this.z); }
  get pynn(): V4f { return new V4f(1, this.y, -1, -1); }
  get pyno(): V4f { return new V4f(1, this.y, -1, 0); }
  get pynp(): V4f { return new V4f(1, this.y, -1, 1); }
  get pyon(): V4f { return new V4f(1, this.y, 0, -1); }
  get pypn(): V4f { return new V4f(1, this.y, 1, -1); }
  get pzxn(): V4f { return new V4f(1, this.z, this.x, -1); }
  get pzyn(): V4f { return new V4f(1, this.z, this.y, -1); }
  get pzzn(): V4f { return new V4f(1, this.z, this.z, -1); }
  get pznx(): V4f { return new V4f(1, this.z, -1, this.x); }
  get pzny(): V4f { return new V4f(1, this.z, -1, this.y); }
  get pznz(): V4f { return new V4f(1, this.z, -1, this.z); }
  get pznn(): V4f { return new V4f(1, this.z, -1, -1); }
  get pzno(): V4f { return new V4f(1, this.z, -1, 0); }
  get pznp(): V4f { return new V4f(1, this.z, -1, 1); }
  get pzon(): V4f { return new V4f(1, this.z, 0, -1); }
  get pzpn(): V4f { return new V4f(1, this.z, 1, -1); }
  get pnxx(): V4f { return new V4f(1, -1, this.x, this.x); }
  get pnxy(): V4f { return new V4f(1, -1, this.x, this.y); }
  get pnxz(): V4f { return new V4f(1, -1, this.x, this.z); }
  get pnxn(): V4f { return new V4f(1, -1, this.x, -1); }
  get pnxo(): V4f { return new V4f(1, -1, this.x, 0); }
  get pnxp(): V4f { return new V4f(1, -1, this.x, 1); }
  get pnyx(): V4f { return new V4f(1, -1, this.y, this.x); }
  get pnyy(): V4f { return new V4f(1, -1, this.y, this.y); }
  get pnyz(): V4f { return new V4f(1, -1, this.y, this.z); }
  get pnyn(): V4f { return new V4f(1, -1, this.y, -1); }
  get pnyo(): V4f { return new V4f(1, -1, this.y, 0); }
  get pnyp(): V4f { return new V4f(1, -1, this.y, 1); }
  get pnzx(): V4f { return new V4f(1, -1, this.z, this.x); }
  get pnzy(): V4f { return new V4f(1, -1, this.z, this.y); }
  get pnzz(): V4f { return new V4f(1, -1, this.z, this.z); }
  get pnzn(): V4f { return new V4f(1, -1, this.z, -1); }
  get pnzo(): V4f { return new V4f(1, -1, this.z, 0); }
  get pnzp(): V4f { return new V4f(1, -1, this.z, 1); }
  get pnnx(): V4f { return new V4f(1, -1, -1, this.x); }
  get pnny(): V4f { return new V4f(1, -1, -1, this.y); }
  get pnnz(): V4f { return new V4f(1, -1, -1, this.z); }
  get pnox(): V4f { return new V4f(1, -1, 0, this.x); }
  get pnoy(): V4f { return new V4f(1, -1, 0, this.y); }
  get pnoz(): V4f { return new V4f(1, -1, 0, this.z); }
  get pnpx(): V4f { return new V4f(1, -1, 1, this.x); }
  get pnpy(): V4f { return new V4f(1, -1, 1, this.y); }
  get pnpz(): V4f { return new V4f(1, -1, 1, this.z); }
  get poxn(): V4f { return new V4f(1, 0, this.x, -1); }
  get poyn(): V4f { return new V4f(1, 0, this.y, -1); }
  get pozn(): V4f { return new V4f(1, 0, this.z, -1); }
  get ponx(): V4f { return new V4f(1, 0, -1, this.x); }
  get pony(): V4f { return new V4f(1, 0, -1, this.y); }
  get ponz(): V4f { return new V4f(1, 0, -1, this.z); }
  get ppxn(): V4f { return new V4f(1, 1, this.x, -1); }
  get ppyn(): V4f { return new V4f(1, 1, this.y, -1); }
  get ppzn(): V4f { return new V4f(1, 1, this.z, -1); }
  get ppnx(): V4f { return new V4f(1, 1, -1, this.x); }
  get ppny(): V4f { return new V4f(1, 1, -1, this.y); }
  get ppnz(): V4f { return new V4f(1, 1, -1, this.z); }
  static get ooo(): V3f { return new V3f(0, 0, 0); }
  static get ooi(): V3f { return new V3f(0, 0, 1); }
  static get oio(): V3f { return new V3f(0, 1, 0); }
  static get oii(): V3f { return new V3f(0, 1, 1); }
  static get ioo(): V3f { return new V3f(1, 0, 0); }
  static get ioi(): V3f { return new V3f(1, 0, 1); }
  static get iio(): V3f { return new V3f(1, 1, 0); }
  static get iii(): V3f { return new V3f(1, 1, 1); }
  static get nnn(): V3f { return new V3f(-1, -1, -1); }
  static get nno(): V3f { return new V3f(-1, -1, 0); }
  static get nnp(): V3f { return new V3f(-1, -1, 1); }
  static get non(): V3f { return new V3f(-1, 0, -1); }
  static get noo(): V3f { return new V3f(-1, 0, 0); }
  static get nop(): V3f { return new V3f(-1, 0, 1); }
  static get npn(): V3f { return new V3f(-1, 1, -1); }
  static get npo(): V3f { return new V3f(-1, 1, 0); }
  static get npp(): V3f { return new V3f(-1, 1, 1); }
  static get onn(): V3f { return new V3f(0, -1, -1); }
  static get ono(): V3f { return new V3f(0, -1, 0); }
  static get onp(): V3f { return new V3f(0, -1, 1); }
  static get oon(): V3f { return new V3f(0, 0, -1); }
  static get opn(): V3f { return new V3f(0, 1, -1); }
  static get pnn(): V3f { return new V3f(1, -1, -1); }
  static get pno(): V3f { return new V3f(1, -1, 0); }
  static get pnp(): V3f { return new V3f(1, -1, 1); }
  static get pon(): V3f { return new V3f(1, 0, -1); }
  static get ppn(): V3f { return new V3f(1, 1, -1); }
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
  get normalized(): V3f { return ((l) => { if (l === 0) return new V3f(0, 0, 0); const s = Math.fround(1 / l); return new V3f(Math.fround(this.x * s), Math.fround(this.y * s), Math.fround(this.z * s)); })(Math.fround(Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z))); }
  reciprocal(): V3f { return new V3f(Math.fround((1 / this.x)), Math.fround((1 / this.y)), Math.fround((1 / this.z))); }
  get size3f(): V3f { return this; }
  get dim(): number { return 3; }
  static get dimension(): number { return 3; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z)); }
  toV3l(): V3l { return new V3l(this.x, this.y, this.z); }
  toV3d(): V3d { return new V3d(this.x, this.y, this.z); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), Math.trunc(this.z), 0); }
  toV4l(): V4l { return new V4l(this.x, this.y, this.z, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, this.z, 0); }
  toFloorV3i(): V3i { return new V3i(Math.floor(this.x), Math.floor(this.y), Math.floor(this.z)); }
  toCeilingV3i(): V3i { return new V3i(Math.ceil(this.x), Math.ceil(this.y), Math.ceil(this.z)); }
  toV2iInhomo(): V2i { return new V2i(Math.trunc(this.x / this.z), Math.trunc(this.y / this.z)); }
  toV2lInhomo(): V2l { return new V2l(Math.fround(this.x / this.z), Math.fround(this.y / this.z)); }
  toV2fInhomo(): V2f { return new V2f(Math.fround(Math.fround(this.x / this.z)), Math.fround(Math.fround(this.y / this.z))); }
  toV2dInhomo(): V2d { return new V2d(Math.fround(this.x / this.z), Math.fround(this.y / this.z)); }
  toV4iHomo(): V4i { return new V4i(this.x, this.y, this.z, 1); }
  toV4lHomo(): V4l { return new V4l(this.x, this.y, this.z, 1); }
  toV4fHomo(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), Math.fround(this.z), 1); }
  toV4dHomo(): V4d { return new V4d(this.x, this.y, this.z, 1); }
  static fromV3i(v: V3i): V3f { return new V3f(v); }
  static fromV3ui(v: V3ui): V3f { return new V3f(v); }
  static fromV3l(v: V3l): V3f { return new V3f(v); }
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
  getValueAt(index: number): number { return this._data[index]!; }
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
  pown(...a: unknown[]): V3f { return new V3f(Math.fround((F.pownSingle as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.pownSingle as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))), Math.fround((F.pownSingle as (...p: any[]) => any)(this.z, ...a.map((v) => comp(v, 2))))); }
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
  floatToBits(): V3i { return new V3i(F.floatToBits(this.x), F.floatToBits(this.y), F.floatToBits(this.z)); }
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
    { const own = p.lerp; p.lerp = function (this: V3f, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array), at = (v: any, i: number) => Number(v._data[i]); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, at(a, 0), at(b, 0))) : F.lerpOf(this.x, at(a, 0), at(b, 0))), (whole ? F.roundHalfEven(F.lerpOf(this.y, at(a, 1), at(b, 1))) : F.lerpOf(this.y, at(a, 1), at(b, 1))), (whole ? F.roundHalfEven(F.lerpOf(this.z, at(a, 2), at(b, 2))) : F.lerpOf(this.z, at(a, 2), at(b, 2)))); }; }
    { const own = p.equals; p.equals = function (this: V3f, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o && this.z === o : own.call(this, o); }; }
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
