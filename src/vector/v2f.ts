// V2f — 2-component float32 vector.
//
// Backed by a `Float32Array` of length 2. Same conventions as V3f
// (see v3f.ts for the long-form rationale).

import { combineHash, hashNumber } from "../internal/hash.js";
import * as G from "../geometry/fun2d.js";
import type { Box2f } from "../box/box2f.js";
import { V2b } from "./v2b.js";
import type { Sw2x2 } from "./swizzle.js";
import type { M22f } from "../matrix/m22f.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V3f } from "./v3f.js";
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
import { V2ui } from "./v2ui.js";
import { M22f as GenM22f } from "../matrix/m22f.js";
// </generated imports>

const F32_BYTES = 4;
const COMPONENT_COUNT = 2;
const BYTES = COMPONENT_COUNT * F32_BYTES;

export class V2f {
  /** Brand: marks this class as an aardvark math type for the operator plugin. */
  static readonly __aardworxMathBrand: "V2f" = "V2f";

  /** @internal */
  readonly _data: Float32Array;

  constructor(x?: number, y?: number);
  /** Aardvark.Base's other constructors: one value for all components, smaller vectors and numbers in a row, another vector, an array (and a start index). */
  constructor(...args: VectorArg[]);
  constructor(x: number | VectorArg = 0, y: number | VectorArg = 0) {
    if (typeof x !== "number" || typeof y !== "number" || arguments.length === 1) [x, y] = vectorArgs(2, arguments, false) as [number, number];
    this._data = new Float32Array([x, y] as number[]);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): V2f {
    const v = Object.create(V2f.prototype) as { _data: Float32Array };
    v._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return v as V2f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  static readonly zero: V2f = new V2f(0, 0);
  static readonly one: V2f = new V2f(1, 1);
  static readonly unitX: V2f = new V2f(1, 0);
  static readonly unitY: V2f = new V2f(0, 1);

  // I/O constants — every (1, 0) bit-pattern as a V2f. `I` = 1,
  // `O` = 0. Mirrors Aardvark's `V2f.IO` / `V2f.OI` etc. — read
  // as constant masks for axis swizzles (`p.xy * V2f.IO` keeps x,
  // zeros y) and as readable basis vectors.
  static readonly OO: V2f = new V2f(0, 0);
  static readonly OI: V2f = new V2f(0, 1);
  static readonly IO: V2f = new V2f(1, 0);
  static readonly II: V2f = new V2f(1, 1);

  static splat(s: number): V2f { return new V2f(s, s); }

  static copy(other: V2f): V2f {
    return new V2f(other._data[0]!, other._data[1]!);
  }

  static fromArrayLike(arr: ArrayLike<number>, offset: number = 0): V2f {
    return new V2f(arr[offset]!, arr[offset + 1]!);
  }

  // ---------- component access ----------

  get x(): number { return this._data[0]!; }
  set x(v: number) { this._data[0] = v; }
  get y(): number { return this._data[1]!; }
  set y(v: number) { this._data[1] = v; }

  // ---------- additive group ----------

  add(other: V2f): V2f {
    return new V2f(this._data[0]! + other._data[0]!, this._data[1]! + other._data[1]!);
  }

  sub(other: V2f): V2f {
    return new V2f(this._data[0]! - other._data[0]!, this._data[1]! - other._data[1]!);
  }

  neg(): V2f {
    return new V2f(-this._data[0]!, -this._data[1]!);
  }

  // ---------- vector space ----------

  mul(other: V2f | number): V2f;
  mul(m: M22f): V2f;
  mul(other: V2f | number | M22f): V2f {
    if (typeof other === "number") {
      return new V2f(this._data[0]! * other, this._data[1]! * other);
    }
    // Row-vector × matrix: (v · M)[c] = Σ v[r] · M[r,c]. M22f is row-
    // major (M[r,c] = m._data[r*2 + c]).
    if (other._data.length === 4) {
      const m = other._data;
      const v0 = this._data[0]!, v1 = this._data[1]!;
      return new V2f(v0 * m[0]! + v1 * m[2]!, v0 * m[1]! + v1 * m[3]!);
    }
    return new V2f(this._data[0]! * other._data[0]!, this._data[1]! * other._data[1]!);
  }

  div(other: V2f | number): V2f {
    if (typeof other === "number") {
      const inv = 1 / other;
      return new V2f(this._data[0]! * inv, this._data[1]! * inv);
    }
    return new V2f(this._data[0]! / other._data[0]!, this._data[1]! / other._data[1]!);
  }

  mod(other: V2f | number): V2f {
    if (typeof other === "number") {
      return new V2f(this._data[0]! % other, this._data[1]! % other);
    }
    return new V2f(this._data[0]! % other._data[0]!, this._data[1]! % other._data[1]!);
  }

  // ---------- vector geometry ----------

  dot(other: V2f): number {
    return this._data[0]! * other._data[0]! + this._data[1]! * other._data[1]!;
  }

  /** Scalar perp-dot (z-component of the 3D cross). */
  crossZ(other: V2f): number {
    return this._data[0]! * other._data[1]! - this._data[1]! * other._data[0]!;
  }

  lengthSquared(): number {
    const x = this._data[0]!, y = this._data[1]!;
    return x * x + y * y;
  }

  length(): number {
    return Math.sqrt(this.lengthSquared());
  }

  distanceSquared(other: V2f): number {
    const dx = this._data[0]! - other._data[0]!;
    const dy = this._data[1]! - other._data[1]!;
    return dx * dx + dy * dy;
  }

  distance(other: V2f): number {
    return Math.sqrt(this.distanceSquared(other));
  }

  normalize(): V2f { return this.div(this.length()); }

  normalizeSafe(fallback: V2f = V2f.zero): V2f {
    const len = this.length();
    return len > 0 ? this.div(len) : fallback;
  }

  lerp(other: V2f, t: number): V2f {
    return new V2f(
      this._data[0]! + (other._data[0]! - this._data[0]!) * t,
      this._data[1]! + (other._data[1]! - this._data[1]!) * t,
    );
  }

  // ---------- component-wise math ----------

  abs(): V2f { return new V2f(Math.abs(this._data[0]!), Math.abs(this._data[1]!)); }
  floor(): V2f { return new V2f(Math.floor(this._data[0]!), Math.floor(this._data[1]!)); }
  ceil(): V2f { return new V2f(Math.ceil(this._data[0]!), Math.ceil(this._data[1]!)); }
  round(): V2f { return new V2f(Math.round(this._data[0]!), Math.round(this._data[1]!)); }
  fract(): V2f {
    return new V2f(
      this._data[0]! - Math.floor(this._data[0]!),
      this._data[1]! - Math.floor(this._data[1]!),
    );
  }
  sign(): V2f { return new V2f(Math.sign(this._data[0]!), Math.sign(this._data[1]!)); }

  min(other: V2f): V2f {
    return new V2f(
      Math.min(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
    );
  }

  max(other: V2f): V2f {
    return new V2f(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
    );
  }

  clamp(lo: V2f, hi: V2f): V2f {
    return new V2f(
      Math.min(Math.max(this._data[0]!, lo._data[0]!), hi._data[0]!),
      Math.min(Math.max(this._data[1]!, lo._data[1]!), hi._data[1]!),
    );
  }

  // ---------- reductions ----------

  minComp(): number { return Math.min(this._data[0]!, this._data[1]!); }
  maxComp(): number { return Math.max(this._data[0]!, this._data[1]!); }
  sumComp(): number { return this._data[0]! + this._data[1]!; }

  // ---------- component-wise comparison ----------

  lt(other: V2f): V2b { return new V2b(this._data[0]! < other._data[0]!, this._data[1]! < other._data[1]!); }
  le(other: V2f): V2b { return new V2b(this._data[0]! <= other._data[0]!, this._data[1]! <= other._data[1]!); }
  gt(other: V2f): V2b { return new V2b(this._data[0]! > other._data[0]!, this._data[1]! > other._data[1]!); }
  ge(other: V2f): V2b { return new V2b(this._data[0]! >= other._data[0]!, this._data[1]! >= other._data[1]!); }
  eq(other: V2f): V2b { return new V2b(this._data[0]! === other._data[0]!, this._data[1]! === other._data[1]!); }
  neq(other: V2f): V2b { return new V2b(this._data[0]! !== other._data[0]!, this._data[1]! !== other._data[1]!); }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof V2f)) return false;
    return this._data[0] === other._data[0] && this._data[1] === other._data[1];
  }

  approxEqual(other: V2f, eps: number): boolean {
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
    return `V2f(${this._data[0]}, ${this._data[1]})`;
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

  static addInto(a: V2f, b: V2f, target: V2f): V2f {
    target._data[0] = a._data[0]! + b._data[0]!;
    target._data[1] = a._data[1]! + b._data[1]!;
    return target;
  }

  static subInto(a: V2f, b: V2f, target: V2f): V2f {
    target._data[0] = a._data[0]! - b._data[0]!;
    target._data[1] = a._data[1]! - b._data[1]!;
    return target;
  }

  static mulInto(a: V2f, b: V2f | number, target: V2f): V2f {
    if (typeof b === "number") {
      target._data[0] = a._data[0]! * b;
      target._data[1] = a._data[1]! * b;
    } else {
      target._data[0] = a._data[0]! * b._data[0]!;
      target._data[1] = a._data[1]! * b._data[1]!;
    }
    return target;
  }

  static copyInto(from: V2f, target: V2f): V2f {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    return target;
  }

  // ---------- operator overloads (boperators) ----------

  "+="(o: V2f): void {
    this._data[0]! += o._data[0]!;
    this._data[1]! += o._data[1]!;
  }
  "-="(o: V2f): void {
    this._data[0]! -= o._data[0]!;
    this._data[1]! -= o._data[1]!;
  }
  "*="(o: V2f): void;
  "*="(o: number): void;
  "*="(o: V2f | number): void {
    if (typeof o === "number") { this._data[0]! *= o; this._data[1]! *= o; }
    else {
    this._data[0]! *= o._data[0]!;
    this._data[1]! *= o._data[1]!;
  }
  }
  "/="(o: V2f): void;
  "/="(o: number): void;
  "/="(o: V2f | number): void {
    if (typeof o === "number") { const inv = 1 / o; this._data[0]! *= inv; this._data[1]! *= inv; }
    else {
    this._data[0]! /= o._data[0]!;
    this._data[1]! /= o._data[1]!;
  }
  }
  // ---------- 2D geometry (Aardvark.Base's Vec, Parallelism, Orthogonality, Conversion, GeometryFun) ----------

  /** The vector at an angle from the x-axis (counter-clockwise), of the given length (1 when left out). */
  static fromPolar(angleInRadians: number, radius: number = 1): V2f { return new V2f(Math.cos(angleInRadians) * radius, Math.sin(angleInRadians) * radius); }

  /** Turned a quarter counter-clockwise: (-y, x). */
  get rot90(): V2f { return new V2f(-this._data[1]!, this._data[0]!); }
  get rot180(): V2f { return new V2f(-this._data[0]!, -this._data[1]!); }
  /** Turned a quarter clockwise: (y, -x). */
  get rot270(): V2f { return new V2f(this._data[1]!, -this._data[0]!); }
  /** A vector normal to this one: (-y, x). */
  get orthogonal(): V2f { return new V2f(-this._data[1]!, this._data[0]!); }
  /** The vector scaled so that it lies on the square from -1 to 1. */
  get cubeMapped(): V2f {
    const X = this._data[0]!, Y = this._data[1]!, x = Math.abs(X), y = Math.abs(Y);
    return x > y ? new V2f(Math.sign(X), Y / x) : new V2f(X / y, Math.sign(Y));
  }
  /** The 2D cross product of one vector: the vector normal to it, (-y, x). */
  cross(): V2f { return new V2f(-this._data[1]!, this._data[0]!); }

  /** The dot product with `dir` turned a quarter counter-clockwise. */
  dot90(dir: V2f): number { return this._data[1]! * dir._data[0]! - this._data[0]! * dir._data[1]!; }
  dot180(dir: V2f): number { return -(this._data[0]! * dir._data[0]! + this._data[1]! * dir._data[1]!); }
  dot270(dir: V2f): number { return this._data[0]! * dir._data[1]! - this._data[1]! * dir._data[0]!; }
  /** Positive when this direction points to the left of the line from p0 to p1. */
  dirLeftOfLineValue(p0: V2f, p1: V2f): number { return this.x * (p0.y - p1.y) + this.y * (p1.x - p0.x); }
  dirRightOfLineValue(p0: V2f, p1: V2f): number { return this.x * (p1.y - p0.y) + this.y * (p0.x - p1.x); }
  /** Positive when this point lies left of the line from p0 to p1. */
  posLeftOfLineValue(p0: V2f, p1: V2f): number { return (this.x - p0.x) * (p0.y - p1.y) + (this.y - p0.y) * (p1.x - p0.x); }
  posRightOfLineValue(p0: V2f, p1: V2f): number { return (this.x - p0.x) * (p1.y - p0.y) + (this.y - p0.y) * (p0.x - p1.x); }

  /** The distance to the segment from p0 to p1. */
  distanceToLine(p0: V2f, p1: V2f): number { return G.distanceToLine(this as any, p0 as any, p1 as any); }
  /** The distance to the line through p0 and p1. */
  distanceToInfiniteLine(p0: V2f, p1: V2f): number { return G.distanceToInfiniteLine(this as any, p0 as any, p1 as any); }

  /** This vector mirrored at the line with the given (normalized) normal. */
  reflect(normal: V2f): V2f { const k = 2 * this.dot(normal); return new V2f(this.x - k * normal.x, this.y - k * normal.y); }
  /** This (normalized) direction refracted at a surface with the given normal and ratio of refraction indices; zero on total reflection. */
  refract(normal: V2f, eta: number): V2f {
    const t = this.dot(normal), k = 1 - eta * eta * (1 - t * t);
    if (k < 0) return new V2f(0, 0);
    const f = eta * t + Math.sqrt(k);
    return new V2f(eta * this.x - f * normal.x, eta * this.y - f * normal.y);
  }

  /** The angle to another vector; both have to be normalized. */
  angleBetweenFast(y: V2f): number { return Math.acos(Math.min(1, Math.max(-1, this.dot(y)))); }
  /** The angle to another vector; both have to be normalized. Numerically stable. */
  angleBetween(y: V2f): number { return 2 * Math.atan2(Math.hypot(this.x - y.x, this.y - y.y), Math.hypot(this.x + y.x, this.y + y.y)); }
  /** The signed angle from this vector to another (counter-clockwise positive). */
  angleBetweenSigned(y: V2f): number { return Math.atan2(this.x * y.y - this.y * y.x, this.x * y.x + this.y * y.y); }

  isOrthogonalTo(v: V2f): boolean { return Math.abs(this.x * v.x + this.y * v.y) < 4.76837158203125e-7; }
  /** The cross product is tiny; with epsilon: the normalized vectors are equal or opposite within it. */
  isParallelTo(v: V2f, epsilon?: number): boolean {
    if (epsilon === undefined) return Math.abs(this.x * v.y - this.y * v.x) < 4.76837158203125e-7;
    return G.isParallel(this as any, v as any, epsilon);
  }

  /** The point of the triangle a, b, c closest to this point: the point itself when it lies inside. */
  getClosestPointOnTriangle(a: V2f, b: V2f, c: V2f): V2f { const r = G.closestPointOnTriangle(this as any, a as any, b as any, c as any); return new V2f(r.x, r.y); }

  /**
   * The point closest to this one on a segment, a ray's line, a line (by normal and distance), a box (this point
   * when inside), the outline of a quad or polygon, a circle, or a triangle (this point when inside).
   */
  getClosestPointOn(g: any): V2f {
    const o = g as any, f = (r: { x: number; y: number }) => new V2f(r.x, r.y), q = this as any;
    if (o.p3 !== undefined) return f(G.closestPointOnLoop(q, [o.p0, o.p1, o.p2, o.p3]));
    if (o.p2 !== undefined) return f(G.closestPointOnTriangle(q, o.p0, o.p1, o.p2));
    if (o.p1 !== undefined) return f(G.closestPointOnLine(q, o.p0, o.p1).point);
    if (o.origin !== undefined && o.direction !== undefined) { const t = G.closestPointTOnRay(q, o.origin, o.direction); return new V2f(o.origin.x + t * o.direction.x, o.origin.y + t * o.direction.y); }
    if (o.normal !== undefined || o.center !== undefined) return o.getClosestPointOn(this);
    if (o.min !== undefined && o.max !== undefined) { const a = o.min, b = o.max; return new V2f(this.x < a.x ? a.x : this.x > b.x ? b.x : this.x, this.y < a.y ? a.y : this.y > b.y ? b.y : this.y); }
    return f(G.closestPointOnLoop(q, o.points));
  }
  /** The ray parameter of the point of a ray's line closest to this point. */
  getClosestPointTOn(ray: { origin: V2f; direction: V2f }): number { return Math.fround(G.closestPointTOnRay(this as any, ray.origin as any, ray.direction as any)); }
  /** The distance to a segment, or to a triangle (zero inside). */
  getMinimalDistanceTo(g: any): number {
    if (g.p2 === undefined) return Math.fround(G.distanceToLine(this as any, g.p0, g.p1));
    const c = G.closestPointOnTriangle(this as any, g.p0, g.p1, g.p2);
    return Math.fround(Math.hypot(c.x - this.x, c.y - this.y));
  }
  /** Whether this point lies at least `offset` inside every line of a hull whose normals point in. */
  isInsideInwardHull(hull: { containsInward(p: V2f, offset: number): boolean }, offset: number = 0): boolean { return hull.containsInward(this, offset); }

  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get xx(): V2f { return new V2f(this.x, this.x); }
  get xy(): V2f { return new V2f(this.x, this.y); }
  get xo(): V2f { return new V2f(this.x, 0); }
  get xi(): V2f { return new V2f(this.x, 1); }
  get yx(): V2f { return new V2f(this.y, this.x); }
  get yy(): V2f { return new V2f(this.y, this.y); }
  get yo(): V2f { return new V2f(this.y, 0); }
  get yi(): V2f { return new V2f(this.y, 1); }
  get ox(): V2f { return new V2f(0, this.x); }
  get oy(): V2f { return new V2f(0, this.y); }
  get ix(): V2f { return new V2f(1, this.x); }
  get iy(): V2f { return new V2f(1, this.y); }
  get xn(): V2f { return new V2f(this.x, -1); }
  get yn(): V2f { return new V2f(this.y, -1); }
  get nx(): V2f { return new V2f(-1, this.x); }
  get ny(): V2f { return new V2f(-1, this.y); }
  get xxx(): V3f { return new V3f(this.x, this.x, this.x); }
  get xxy(): V3f { return new V3f(this.x, this.x, this.y); }
  get xxo(): V3f { return new V3f(this.x, this.x, 0); }
  get xxi(): V3f { return new V3f(this.x, this.x, 1); }
  get xyx(): V3f { return new V3f(this.x, this.y, this.x); }
  get xyy(): V3f { return new V3f(this.x, this.y, this.y); }
  get xyo(): V3f { return new V3f(this.x, this.y, 0); }
  get xyi(): V3f { return new V3f(this.x, this.y, 1); }
  get xox(): V3f { return new V3f(this.x, 0, this.x); }
  get xoy(): V3f { return new V3f(this.x, 0, this.y); }
  get xoo(): V3f { return new V3f(this.x, 0, 0); }
  get xoi(): V3f { return new V3f(this.x, 0, 1); }
  get xix(): V3f { return new V3f(this.x, 1, this.x); }
  get xiy(): V3f { return new V3f(this.x, 1, this.y); }
  get xio(): V3f { return new V3f(this.x, 1, 0); }
  get xii(): V3f { return new V3f(this.x, 1, 1); }
  get yxx(): V3f { return new V3f(this.y, this.x, this.x); }
  get yxy(): V3f { return new V3f(this.y, this.x, this.y); }
  get yxo(): V3f { return new V3f(this.y, this.x, 0); }
  get yxi(): V3f { return new V3f(this.y, this.x, 1); }
  get yyx(): V3f { return new V3f(this.y, this.y, this.x); }
  get yyy(): V3f { return new V3f(this.y, this.y, this.y); }
  get yyo(): V3f { return new V3f(this.y, this.y, 0); }
  get yyi(): V3f { return new V3f(this.y, this.y, 1); }
  get yox(): V3f { return new V3f(this.y, 0, this.x); }
  get yoy(): V3f { return new V3f(this.y, 0, this.y); }
  get yoo(): V3f { return new V3f(this.y, 0, 0); }
  get yoi(): V3f { return new V3f(this.y, 0, 1); }
  get yix(): V3f { return new V3f(this.y, 1, this.x); }
  get yiy(): V3f { return new V3f(this.y, 1, this.y); }
  get yio(): V3f { return new V3f(this.y, 1, 0); }
  get yii(): V3f { return new V3f(this.y, 1, 1); }
  get oxx(): V3f { return new V3f(0, this.x, this.x); }
  get oxy(): V3f { return new V3f(0, this.x, this.y); }
  get oxo(): V3f { return new V3f(0, this.x, 0); }
  get oxi(): V3f { return new V3f(0, this.x, 1); }
  get oyx(): V3f { return new V3f(0, this.y, this.x); }
  get oyy(): V3f { return new V3f(0, this.y, this.y); }
  get oyo(): V3f { return new V3f(0, this.y, 0); }
  get oyi(): V3f { return new V3f(0, this.y, 1); }
  get oox(): V3f { return new V3f(0, 0, this.x); }
  get ooy(): V3f { return new V3f(0, 0, this.y); }
  get oix(): V3f { return new V3f(0, 1, this.x); }
  get oiy(): V3f { return new V3f(0, 1, this.y); }
  get ixx(): V3f { return new V3f(1, this.x, this.x); }
  get ixy(): V3f { return new V3f(1, this.x, this.y); }
  get ixo(): V3f { return new V3f(1, this.x, 0); }
  get ixi(): V3f { return new V3f(1, this.x, 1); }
  get iyx(): V3f { return new V3f(1, this.y, this.x); }
  get iyy(): V3f { return new V3f(1, this.y, this.y); }
  get iyo(): V3f { return new V3f(1, this.y, 0); }
  get iyi(): V3f { return new V3f(1, this.y, 1); }
  get iox(): V3f { return new V3f(1, 0, this.x); }
  get ioy(): V3f { return new V3f(1, 0, this.y); }
  get iix(): V3f { return new V3f(1, 1, this.x); }
  get iiy(): V3f { return new V3f(1, 1, this.y); }
  get xxn(): V3f { return new V3f(this.x, this.x, -1); }
  get xyn(): V3f { return new V3f(this.x, this.y, -1); }
  get xnx(): V3f { return new V3f(this.x, -1, this.x); }
  get xny(): V3f { return new V3f(this.x, -1, this.y); }
  get xnn(): V3f { return new V3f(this.x, -1, -1); }
  get xno(): V3f { return new V3f(this.x, -1, 0); }
  get xnp(): V3f { return new V3f(this.x, -1, 1); }
  get xon(): V3f { return new V3f(this.x, 0, -1); }
  get xpn(): V3f { return new V3f(this.x, 1, -1); }
  get yxn(): V3f { return new V3f(this.y, this.x, -1); }
  get yyn(): V3f { return new V3f(this.y, this.y, -1); }
  get ynx(): V3f { return new V3f(this.y, -1, this.x); }
  get yny(): V3f { return new V3f(this.y, -1, this.y); }
  get ynn(): V3f { return new V3f(this.y, -1, -1); }
  get yno(): V3f { return new V3f(this.y, -1, 0); }
  get ynp(): V3f { return new V3f(this.y, -1, 1); }
  get yon(): V3f { return new V3f(this.y, 0, -1); }
  get ypn(): V3f { return new V3f(this.y, 1, -1); }
  get nxx(): V3f { return new V3f(-1, this.x, this.x); }
  get nxy(): V3f { return new V3f(-1, this.x, this.y); }
  get nxn(): V3f { return new V3f(-1, this.x, -1); }
  get nxo(): V3f { return new V3f(-1, this.x, 0); }
  get nxp(): V3f { return new V3f(-1, this.x, 1); }
  get nyx(): V3f { return new V3f(-1, this.y, this.x); }
  get nyy(): V3f { return new V3f(-1, this.y, this.y); }
  get nyn(): V3f { return new V3f(-1, this.y, -1); }
  get nyo(): V3f { return new V3f(-1, this.y, 0); }
  get nyp(): V3f { return new V3f(-1, this.y, 1); }
  get nnx(): V3f { return new V3f(-1, -1, this.x); }
  get nny(): V3f { return new V3f(-1, -1, this.y); }
  get nox(): V3f { return new V3f(-1, 0, this.x); }
  get noy(): V3f { return new V3f(-1, 0, this.y); }
  get npx(): V3f { return new V3f(-1, 1, this.x); }
  get npy(): V3f { return new V3f(-1, 1, this.y); }
  get oxn(): V3f { return new V3f(0, this.x, -1); }
  get oyn(): V3f { return new V3f(0, this.y, -1); }
  get onx(): V3f { return new V3f(0, -1, this.x); }
  get ony(): V3f { return new V3f(0, -1, this.y); }
  get pxn(): V3f { return new V3f(1, this.x, -1); }
  get pyn(): V3f { return new V3f(1, this.y, -1); }
  get pnx(): V3f { return new V3f(1, -1, this.x); }
  get pny(): V3f { return new V3f(1, -1, this.y); }
  get xxxx(): V4f { return new V4f(this.x, this.x, this.x, this.x); }
  get xxxy(): V4f { return new V4f(this.x, this.x, this.x, this.y); }
  get xxxo(): V4f { return new V4f(this.x, this.x, this.x, 0); }
  get xxxi(): V4f { return new V4f(this.x, this.x, this.x, 1); }
  get xxyx(): V4f { return new V4f(this.x, this.x, this.y, this.x); }
  get xxyy(): V4f { return new V4f(this.x, this.x, this.y, this.y); }
  get xxyo(): V4f { return new V4f(this.x, this.x, this.y, 0); }
  get xxyi(): V4f { return new V4f(this.x, this.x, this.y, 1); }
  get xxox(): V4f { return new V4f(this.x, this.x, 0, this.x); }
  get xxoy(): V4f { return new V4f(this.x, this.x, 0, this.y); }
  get xxoo(): V4f { return new V4f(this.x, this.x, 0, 0); }
  get xxoi(): V4f { return new V4f(this.x, this.x, 0, 1); }
  get xxix(): V4f { return new V4f(this.x, this.x, 1, this.x); }
  get xxiy(): V4f { return new V4f(this.x, this.x, 1, this.y); }
  get xxio(): V4f { return new V4f(this.x, this.x, 1, 0); }
  get xxii(): V4f { return new V4f(this.x, this.x, 1, 1); }
  get xyxx(): V4f { return new V4f(this.x, this.y, this.x, this.x); }
  get xyxy(): V4f { return new V4f(this.x, this.y, this.x, this.y); }
  get xyxo(): V4f { return new V4f(this.x, this.y, this.x, 0); }
  get xyxi(): V4f { return new V4f(this.x, this.y, this.x, 1); }
  get xyyx(): V4f { return new V4f(this.x, this.y, this.y, this.x); }
  get xyyy(): V4f { return new V4f(this.x, this.y, this.y, this.y); }
  get xyyo(): V4f { return new V4f(this.x, this.y, this.y, 0); }
  get xyyi(): V4f { return new V4f(this.x, this.y, this.y, 1); }
  get xyox(): V4f { return new V4f(this.x, this.y, 0, this.x); }
  get xyoy(): V4f { return new V4f(this.x, this.y, 0, this.y); }
  get xyoo(): V4f { return new V4f(this.x, this.y, 0, 0); }
  get xyoi(): V4f { return new V4f(this.x, this.y, 0, 1); }
  get xyix(): V4f { return new V4f(this.x, this.y, 1, this.x); }
  get xyiy(): V4f { return new V4f(this.x, this.y, 1, this.y); }
  get xyio(): V4f { return new V4f(this.x, this.y, 1, 0); }
  get xyii(): V4f { return new V4f(this.x, this.y, 1, 1); }
  get xoxx(): V4f { return new V4f(this.x, 0, this.x, this.x); }
  get xoxy(): V4f { return new V4f(this.x, 0, this.x, this.y); }
  get xoxo(): V4f { return new V4f(this.x, 0, this.x, 0); }
  get xoxi(): V4f { return new V4f(this.x, 0, this.x, 1); }
  get xoyx(): V4f { return new V4f(this.x, 0, this.y, this.x); }
  get xoyy(): V4f { return new V4f(this.x, 0, this.y, this.y); }
  get xoyo(): V4f { return new V4f(this.x, 0, this.y, 0); }
  get xoyi(): V4f { return new V4f(this.x, 0, this.y, 1); }
  get xoox(): V4f { return new V4f(this.x, 0, 0, this.x); }
  get xooy(): V4f { return new V4f(this.x, 0, 0, this.y); }
  get xooo(): V4f { return new V4f(this.x, 0, 0, 0); }
  get xooi(): V4f { return new V4f(this.x, 0, 0, 1); }
  get xoix(): V4f { return new V4f(this.x, 0, 1, this.x); }
  get xoiy(): V4f { return new V4f(this.x, 0, 1, this.y); }
  get xoio(): V4f { return new V4f(this.x, 0, 1, 0); }
  get xoii(): V4f { return new V4f(this.x, 0, 1, 1); }
  get xixx(): V4f { return new V4f(this.x, 1, this.x, this.x); }
  get xixy(): V4f { return new V4f(this.x, 1, this.x, this.y); }
  get xixo(): V4f { return new V4f(this.x, 1, this.x, 0); }
  get xixi(): V4f { return new V4f(this.x, 1, this.x, 1); }
  get xiyx(): V4f { return new V4f(this.x, 1, this.y, this.x); }
  get xiyy(): V4f { return new V4f(this.x, 1, this.y, this.y); }
  get xiyo(): V4f { return new V4f(this.x, 1, this.y, 0); }
  get xiyi(): V4f { return new V4f(this.x, 1, this.y, 1); }
  get xiox(): V4f { return new V4f(this.x, 1, 0, this.x); }
  get xioy(): V4f { return new V4f(this.x, 1, 0, this.y); }
  get xioo(): V4f { return new V4f(this.x, 1, 0, 0); }
  get xioi(): V4f { return new V4f(this.x, 1, 0, 1); }
  get xiix(): V4f { return new V4f(this.x, 1, 1, this.x); }
  get xiiy(): V4f { return new V4f(this.x, 1, 1, this.y); }
  get xiio(): V4f { return new V4f(this.x, 1, 1, 0); }
  get xiii(): V4f { return new V4f(this.x, 1, 1, 1); }
  get yxxx(): V4f { return new V4f(this.y, this.x, this.x, this.x); }
  get yxxy(): V4f { return new V4f(this.y, this.x, this.x, this.y); }
  get yxxo(): V4f { return new V4f(this.y, this.x, this.x, 0); }
  get yxxi(): V4f { return new V4f(this.y, this.x, this.x, 1); }
  get yxyx(): V4f { return new V4f(this.y, this.x, this.y, this.x); }
  get yxyy(): V4f { return new V4f(this.y, this.x, this.y, this.y); }
  get yxyo(): V4f { return new V4f(this.y, this.x, this.y, 0); }
  get yxyi(): V4f { return new V4f(this.y, this.x, this.y, 1); }
  get yxox(): V4f { return new V4f(this.y, this.x, 0, this.x); }
  get yxoy(): V4f { return new V4f(this.y, this.x, 0, this.y); }
  get yxoo(): V4f { return new V4f(this.y, this.x, 0, 0); }
  get yxoi(): V4f { return new V4f(this.y, this.x, 0, 1); }
  get yxix(): V4f { return new V4f(this.y, this.x, 1, this.x); }
  get yxiy(): V4f { return new V4f(this.y, this.x, 1, this.y); }
  get yxio(): V4f { return new V4f(this.y, this.x, 1, 0); }
  get yxii(): V4f { return new V4f(this.y, this.x, 1, 1); }
  get yyxx(): V4f { return new V4f(this.y, this.y, this.x, this.x); }
  get yyxy(): V4f { return new V4f(this.y, this.y, this.x, this.y); }
  get yyxo(): V4f { return new V4f(this.y, this.y, this.x, 0); }
  get yyxi(): V4f { return new V4f(this.y, this.y, this.x, 1); }
  get yyyx(): V4f { return new V4f(this.y, this.y, this.y, this.x); }
  get yyyy(): V4f { return new V4f(this.y, this.y, this.y, this.y); }
  get yyyo(): V4f { return new V4f(this.y, this.y, this.y, 0); }
  get yyyi(): V4f { return new V4f(this.y, this.y, this.y, 1); }
  get yyox(): V4f { return new V4f(this.y, this.y, 0, this.x); }
  get yyoy(): V4f { return new V4f(this.y, this.y, 0, this.y); }
  get yyoo(): V4f { return new V4f(this.y, this.y, 0, 0); }
  get yyoi(): V4f { return new V4f(this.y, this.y, 0, 1); }
  get yyix(): V4f { return new V4f(this.y, this.y, 1, this.x); }
  get yyiy(): V4f { return new V4f(this.y, this.y, 1, this.y); }
  get yyio(): V4f { return new V4f(this.y, this.y, 1, 0); }
  get yyii(): V4f { return new V4f(this.y, this.y, 1, 1); }
  get yoxx(): V4f { return new V4f(this.y, 0, this.x, this.x); }
  get yoxy(): V4f { return new V4f(this.y, 0, this.x, this.y); }
  get yoxo(): V4f { return new V4f(this.y, 0, this.x, 0); }
  get yoxi(): V4f { return new V4f(this.y, 0, this.x, 1); }
  get yoyx(): V4f { return new V4f(this.y, 0, this.y, this.x); }
  get yoyy(): V4f { return new V4f(this.y, 0, this.y, this.y); }
  get yoyo(): V4f { return new V4f(this.y, 0, this.y, 0); }
  get yoyi(): V4f { return new V4f(this.y, 0, this.y, 1); }
  get yoox(): V4f { return new V4f(this.y, 0, 0, this.x); }
  get yooy(): V4f { return new V4f(this.y, 0, 0, this.y); }
  get yooo(): V4f { return new V4f(this.y, 0, 0, 0); }
  get yooi(): V4f { return new V4f(this.y, 0, 0, 1); }
  get yoix(): V4f { return new V4f(this.y, 0, 1, this.x); }
  get yoiy(): V4f { return new V4f(this.y, 0, 1, this.y); }
  get yoio(): V4f { return new V4f(this.y, 0, 1, 0); }
  get yoii(): V4f { return new V4f(this.y, 0, 1, 1); }
  get yixx(): V4f { return new V4f(this.y, 1, this.x, this.x); }
  get yixy(): V4f { return new V4f(this.y, 1, this.x, this.y); }
  get yixo(): V4f { return new V4f(this.y, 1, this.x, 0); }
  get yixi(): V4f { return new V4f(this.y, 1, this.x, 1); }
  get yiyx(): V4f { return new V4f(this.y, 1, this.y, this.x); }
  get yiyy(): V4f { return new V4f(this.y, 1, this.y, this.y); }
  get yiyo(): V4f { return new V4f(this.y, 1, this.y, 0); }
  get yiyi(): V4f { return new V4f(this.y, 1, this.y, 1); }
  get yiox(): V4f { return new V4f(this.y, 1, 0, this.x); }
  get yioy(): V4f { return new V4f(this.y, 1, 0, this.y); }
  get yioo(): V4f { return new V4f(this.y, 1, 0, 0); }
  get yioi(): V4f { return new V4f(this.y, 1, 0, 1); }
  get yiix(): V4f { return new V4f(this.y, 1, 1, this.x); }
  get yiiy(): V4f { return new V4f(this.y, 1, 1, this.y); }
  get yiio(): V4f { return new V4f(this.y, 1, 1, 0); }
  get yiii(): V4f { return new V4f(this.y, 1, 1, 1); }
  get oxxx(): V4f { return new V4f(0, this.x, this.x, this.x); }
  get oxxy(): V4f { return new V4f(0, this.x, this.x, this.y); }
  get oxxo(): V4f { return new V4f(0, this.x, this.x, 0); }
  get oxxi(): V4f { return new V4f(0, this.x, this.x, 1); }
  get oxyx(): V4f { return new V4f(0, this.x, this.y, this.x); }
  get oxyy(): V4f { return new V4f(0, this.x, this.y, this.y); }
  get oxyo(): V4f { return new V4f(0, this.x, this.y, 0); }
  get oxyi(): V4f { return new V4f(0, this.x, this.y, 1); }
  get oxox(): V4f { return new V4f(0, this.x, 0, this.x); }
  get oxoy(): V4f { return new V4f(0, this.x, 0, this.y); }
  get oxoo(): V4f { return new V4f(0, this.x, 0, 0); }
  get oxoi(): V4f { return new V4f(0, this.x, 0, 1); }
  get oxix(): V4f { return new V4f(0, this.x, 1, this.x); }
  get oxiy(): V4f { return new V4f(0, this.x, 1, this.y); }
  get oxio(): V4f { return new V4f(0, this.x, 1, 0); }
  get oxii(): V4f { return new V4f(0, this.x, 1, 1); }
  get oyxx(): V4f { return new V4f(0, this.y, this.x, this.x); }
  get oyxy(): V4f { return new V4f(0, this.y, this.x, this.y); }
  get oyxo(): V4f { return new V4f(0, this.y, this.x, 0); }
  get oyxi(): V4f { return new V4f(0, this.y, this.x, 1); }
  get oyyx(): V4f { return new V4f(0, this.y, this.y, this.x); }
  get oyyy(): V4f { return new V4f(0, this.y, this.y, this.y); }
  get oyyo(): V4f { return new V4f(0, this.y, this.y, 0); }
  get oyyi(): V4f { return new V4f(0, this.y, this.y, 1); }
  get oyox(): V4f { return new V4f(0, this.y, 0, this.x); }
  get oyoy(): V4f { return new V4f(0, this.y, 0, this.y); }
  get oyoo(): V4f { return new V4f(0, this.y, 0, 0); }
  get oyoi(): V4f { return new V4f(0, this.y, 0, 1); }
  get oyix(): V4f { return new V4f(0, this.y, 1, this.x); }
  get oyiy(): V4f { return new V4f(0, this.y, 1, this.y); }
  get oyio(): V4f { return new V4f(0, this.y, 1, 0); }
  get oyii(): V4f { return new V4f(0, this.y, 1, 1); }
  get ooxx(): V4f { return new V4f(0, 0, this.x, this.x); }
  get ooxy(): V4f { return new V4f(0, 0, this.x, this.y); }
  get ooxo(): V4f { return new V4f(0, 0, this.x, 0); }
  get ooxi(): V4f { return new V4f(0, 0, this.x, 1); }
  get ooyx(): V4f { return new V4f(0, 0, this.y, this.x); }
  get ooyy(): V4f { return new V4f(0, 0, this.y, this.y); }
  get ooyo(): V4f { return new V4f(0, 0, this.y, 0); }
  get ooyi(): V4f { return new V4f(0, 0, this.y, 1); }
  get ooox(): V4f { return new V4f(0, 0, 0, this.x); }
  get oooy(): V4f { return new V4f(0, 0, 0, this.y); }
  get ooix(): V4f { return new V4f(0, 0, 1, this.x); }
  get ooiy(): V4f { return new V4f(0, 0, 1, this.y); }
  get oixx(): V4f { return new V4f(0, 1, this.x, this.x); }
  get oixy(): V4f { return new V4f(0, 1, this.x, this.y); }
  get oixo(): V4f { return new V4f(0, 1, this.x, 0); }
  get oixi(): V4f { return new V4f(0, 1, this.x, 1); }
  get oiyx(): V4f { return new V4f(0, 1, this.y, this.x); }
  get oiyy(): V4f { return new V4f(0, 1, this.y, this.y); }
  get oiyo(): V4f { return new V4f(0, 1, this.y, 0); }
  get oiyi(): V4f { return new V4f(0, 1, this.y, 1); }
  get oiox(): V4f { return new V4f(0, 1, 0, this.x); }
  get oioy(): V4f { return new V4f(0, 1, 0, this.y); }
  get oiix(): V4f { return new V4f(0, 1, 1, this.x); }
  get oiiy(): V4f { return new V4f(0, 1, 1, this.y); }
  get ixxx(): V4f { return new V4f(1, this.x, this.x, this.x); }
  get ixxy(): V4f { return new V4f(1, this.x, this.x, this.y); }
  get ixxo(): V4f { return new V4f(1, this.x, this.x, 0); }
  get ixxi(): V4f { return new V4f(1, this.x, this.x, 1); }
  get ixyx(): V4f { return new V4f(1, this.x, this.y, this.x); }
  get ixyy(): V4f { return new V4f(1, this.x, this.y, this.y); }
  get ixyo(): V4f { return new V4f(1, this.x, this.y, 0); }
  get ixyi(): V4f { return new V4f(1, this.x, this.y, 1); }
  get ixox(): V4f { return new V4f(1, this.x, 0, this.x); }
  get ixoy(): V4f { return new V4f(1, this.x, 0, this.y); }
  get ixoo(): V4f { return new V4f(1, this.x, 0, 0); }
  get ixoi(): V4f { return new V4f(1, this.x, 0, 1); }
  get ixix(): V4f { return new V4f(1, this.x, 1, this.x); }
  get ixiy(): V4f { return new V4f(1, this.x, 1, this.y); }
  get ixio(): V4f { return new V4f(1, this.x, 1, 0); }
  get ixii(): V4f { return new V4f(1, this.x, 1, 1); }
  get iyxx(): V4f { return new V4f(1, this.y, this.x, this.x); }
  get iyxy(): V4f { return new V4f(1, this.y, this.x, this.y); }
  get iyxo(): V4f { return new V4f(1, this.y, this.x, 0); }
  get iyxi(): V4f { return new V4f(1, this.y, this.x, 1); }
  get iyyx(): V4f { return new V4f(1, this.y, this.y, this.x); }
  get iyyy(): V4f { return new V4f(1, this.y, this.y, this.y); }
  get iyyo(): V4f { return new V4f(1, this.y, this.y, 0); }
  get iyyi(): V4f { return new V4f(1, this.y, this.y, 1); }
  get iyox(): V4f { return new V4f(1, this.y, 0, this.x); }
  get iyoy(): V4f { return new V4f(1, this.y, 0, this.y); }
  get iyoo(): V4f { return new V4f(1, this.y, 0, 0); }
  get iyoi(): V4f { return new V4f(1, this.y, 0, 1); }
  get iyix(): V4f { return new V4f(1, this.y, 1, this.x); }
  get iyiy(): V4f { return new V4f(1, this.y, 1, this.y); }
  get iyio(): V4f { return new V4f(1, this.y, 1, 0); }
  get iyii(): V4f { return new V4f(1, this.y, 1, 1); }
  get ioxx(): V4f { return new V4f(1, 0, this.x, this.x); }
  get ioxy(): V4f { return new V4f(1, 0, this.x, this.y); }
  get ioxo(): V4f { return new V4f(1, 0, this.x, 0); }
  get ioxi(): V4f { return new V4f(1, 0, this.x, 1); }
  get ioyx(): V4f { return new V4f(1, 0, this.y, this.x); }
  get ioyy(): V4f { return new V4f(1, 0, this.y, this.y); }
  get ioyo(): V4f { return new V4f(1, 0, this.y, 0); }
  get ioyi(): V4f { return new V4f(1, 0, this.y, 1); }
  get ioox(): V4f { return new V4f(1, 0, 0, this.x); }
  get iooy(): V4f { return new V4f(1, 0, 0, this.y); }
  get ioix(): V4f { return new V4f(1, 0, 1, this.x); }
  get ioiy(): V4f { return new V4f(1, 0, 1, this.y); }
  get iixx(): V4f { return new V4f(1, 1, this.x, this.x); }
  get iixy(): V4f { return new V4f(1, 1, this.x, this.y); }
  get iixo(): V4f { return new V4f(1, 1, this.x, 0); }
  get iixi(): V4f { return new V4f(1, 1, this.x, 1); }
  get iiyx(): V4f { return new V4f(1, 1, this.y, this.x); }
  get iiyy(): V4f { return new V4f(1, 1, this.y, this.y); }
  get iiyo(): V4f { return new V4f(1, 1, this.y, 0); }
  get iiyi(): V4f { return new V4f(1, 1, this.y, 1); }
  get iiox(): V4f { return new V4f(1, 1, 0, this.x); }
  get iioy(): V4f { return new V4f(1, 1, 0, this.y); }
  get iiix(): V4f { return new V4f(1, 1, 1, this.x); }
  get iiiy(): V4f { return new V4f(1, 1, 1, this.y); }
  get xxxn(): V4f { return new V4f(this.x, this.x, this.x, -1); }
  get xxyn(): V4f { return new V4f(this.x, this.x, this.y, -1); }
  get xxnx(): V4f { return new V4f(this.x, this.x, -1, this.x); }
  get xxny(): V4f { return new V4f(this.x, this.x, -1, this.y); }
  get xxnn(): V4f { return new V4f(this.x, this.x, -1, -1); }
  get xxno(): V4f { return new V4f(this.x, this.x, -1, 0); }
  get xxnp(): V4f { return new V4f(this.x, this.x, -1, 1); }
  get xxon(): V4f { return new V4f(this.x, this.x, 0, -1); }
  get xxpn(): V4f { return new V4f(this.x, this.x, 1, -1); }
  get xyxn(): V4f { return new V4f(this.x, this.y, this.x, -1); }
  get xyyn(): V4f { return new V4f(this.x, this.y, this.y, -1); }
  get xynx(): V4f { return new V4f(this.x, this.y, -1, this.x); }
  get xyny(): V4f { return new V4f(this.x, this.y, -1, this.y); }
  get xynn(): V4f { return new V4f(this.x, this.y, -1, -1); }
  get xyno(): V4f { return new V4f(this.x, this.y, -1, 0); }
  get xynp(): V4f { return new V4f(this.x, this.y, -1, 1); }
  get xyon(): V4f { return new V4f(this.x, this.y, 0, -1); }
  get xypn(): V4f { return new V4f(this.x, this.y, 1, -1); }
  get xnxx(): V4f { return new V4f(this.x, -1, this.x, this.x); }
  get xnxy(): V4f { return new V4f(this.x, -1, this.x, this.y); }
  get xnxn(): V4f { return new V4f(this.x, -1, this.x, -1); }
  get xnxo(): V4f { return new V4f(this.x, -1, this.x, 0); }
  get xnxp(): V4f { return new V4f(this.x, -1, this.x, 1); }
  get xnyx(): V4f { return new V4f(this.x, -1, this.y, this.x); }
  get xnyy(): V4f { return new V4f(this.x, -1, this.y, this.y); }
  get xnyn(): V4f { return new V4f(this.x, -1, this.y, -1); }
  get xnyo(): V4f { return new V4f(this.x, -1, this.y, 0); }
  get xnyp(): V4f { return new V4f(this.x, -1, this.y, 1); }
  get xnnx(): V4f { return new V4f(this.x, -1, -1, this.x); }
  get xnny(): V4f { return new V4f(this.x, -1, -1, this.y); }
  get xnnn(): V4f { return new V4f(this.x, -1, -1, -1); }
  get xnno(): V4f { return new V4f(this.x, -1, -1, 0); }
  get xnnp(): V4f { return new V4f(this.x, -1, -1, 1); }
  get xnox(): V4f { return new V4f(this.x, -1, 0, this.x); }
  get xnoy(): V4f { return new V4f(this.x, -1, 0, this.y); }
  get xnon(): V4f { return new V4f(this.x, -1, 0, -1); }
  get xnoo(): V4f { return new V4f(this.x, -1, 0, 0); }
  get xnop(): V4f { return new V4f(this.x, -1, 0, 1); }
  get xnpx(): V4f { return new V4f(this.x, -1, 1, this.x); }
  get xnpy(): V4f { return new V4f(this.x, -1, 1, this.y); }
  get xnpn(): V4f { return new V4f(this.x, -1, 1, -1); }
  get xnpo(): V4f { return new V4f(this.x, -1, 1, 0); }
  get xnpp(): V4f { return new V4f(this.x, -1, 1, 1); }
  get xoxn(): V4f { return new V4f(this.x, 0, this.x, -1); }
  get xoyn(): V4f { return new V4f(this.x, 0, this.y, -1); }
  get xonx(): V4f { return new V4f(this.x, 0, -1, this.x); }
  get xony(): V4f { return new V4f(this.x, 0, -1, this.y); }
  get xonn(): V4f { return new V4f(this.x, 0, -1, -1); }
  get xono(): V4f { return new V4f(this.x, 0, -1, 0); }
  get xonp(): V4f { return new V4f(this.x, 0, -1, 1); }
  get xoon(): V4f { return new V4f(this.x, 0, 0, -1); }
  get xopn(): V4f { return new V4f(this.x, 0, 1, -1); }
  get xpxn(): V4f { return new V4f(this.x, 1, this.x, -1); }
  get xpyn(): V4f { return new V4f(this.x, 1, this.y, -1); }
  get xpnx(): V4f { return new V4f(this.x, 1, -1, this.x); }
  get xpny(): V4f { return new V4f(this.x, 1, -1, this.y); }
  get xpnn(): V4f { return new V4f(this.x, 1, -1, -1); }
  get xpno(): V4f { return new V4f(this.x, 1, -1, 0); }
  get xpnp(): V4f { return new V4f(this.x, 1, -1, 1); }
  get xpon(): V4f { return new V4f(this.x, 1, 0, -1); }
  get xppn(): V4f { return new V4f(this.x, 1, 1, -1); }
  get yxxn(): V4f { return new V4f(this.y, this.x, this.x, -1); }
  get yxyn(): V4f { return new V4f(this.y, this.x, this.y, -1); }
  get yxnx(): V4f { return new V4f(this.y, this.x, -1, this.x); }
  get yxny(): V4f { return new V4f(this.y, this.x, -1, this.y); }
  get yxnn(): V4f { return new V4f(this.y, this.x, -1, -1); }
  get yxno(): V4f { return new V4f(this.y, this.x, -1, 0); }
  get yxnp(): V4f { return new V4f(this.y, this.x, -1, 1); }
  get yxon(): V4f { return new V4f(this.y, this.x, 0, -1); }
  get yxpn(): V4f { return new V4f(this.y, this.x, 1, -1); }
  get yyxn(): V4f { return new V4f(this.y, this.y, this.x, -1); }
  get yyyn(): V4f { return new V4f(this.y, this.y, this.y, -1); }
  get yynx(): V4f { return new V4f(this.y, this.y, -1, this.x); }
  get yyny(): V4f { return new V4f(this.y, this.y, -1, this.y); }
  get yynn(): V4f { return new V4f(this.y, this.y, -1, -1); }
  get yyno(): V4f { return new V4f(this.y, this.y, -1, 0); }
  get yynp(): V4f { return new V4f(this.y, this.y, -1, 1); }
  get yyon(): V4f { return new V4f(this.y, this.y, 0, -1); }
  get yypn(): V4f { return new V4f(this.y, this.y, 1, -1); }
  get ynxx(): V4f { return new V4f(this.y, -1, this.x, this.x); }
  get ynxy(): V4f { return new V4f(this.y, -1, this.x, this.y); }
  get ynxn(): V4f { return new V4f(this.y, -1, this.x, -1); }
  get ynxo(): V4f { return new V4f(this.y, -1, this.x, 0); }
  get ynxp(): V4f { return new V4f(this.y, -1, this.x, 1); }
  get ynyx(): V4f { return new V4f(this.y, -1, this.y, this.x); }
  get ynyy(): V4f { return new V4f(this.y, -1, this.y, this.y); }
  get ynyn(): V4f { return new V4f(this.y, -1, this.y, -1); }
  get ynyo(): V4f { return new V4f(this.y, -1, this.y, 0); }
  get ynyp(): V4f { return new V4f(this.y, -1, this.y, 1); }
  get ynnx(): V4f { return new V4f(this.y, -1, -1, this.x); }
  get ynny(): V4f { return new V4f(this.y, -1, -1, this.y); }
  get ynnn(): V4f { return new V4f(this.y, -1, -1, -1); }
  get ynno(): V4f { return new V4f(this.y, -1, -1, 0); }
  get ynnp(): V4f { return new V4f(this.y, -1, -1, 1); }
  get ynox(): V4f { return new V4f(this.y, -1, 0, this.x); }
  get ynoy(): V4f { return new V4f(this.y, -1, 0, this.y); }
  get ynon(): V4f { return new V4f(this.y, -1, 0, -1); }
  get ynoo(): V4f { return new V4f(this.y, -1, 0, 0); }
  get ynop(): V4f { return new V4f(this.y, -1, 0, 1); }
  get ynpx(): V4f { return new V4f(this.y, -1, 1, this.x); }
  get ynpy(): V4f { return new V4f(this.y, -1, 1, this.y); }
  get ynpn(): V4f { return new V4f(this.y, -1, 1, -1); }
  get ynpo(): V4f { return new V4f(this.y, -1, 1, 0); }
  get ynpp(): V4f { return new V4f(this.y, -1, 1, 1); }
  get yoxn(): V4f { return new V4f(this.y, 0, this.x, -1); }
  get yoyn(): V4f { return new V4f(this.y, 0, this.y, -1); }
  get yonx(): V4f { return new V4f(this.y, 0, -1, this.x); }
  get yony(): V4f { return new V4f(this.y, 0, -1, this.y); }
  get yonn(): V4f { return new V4f(this.y, 0, -1, -1); }
  get yono(): V4f { return new V4f(this.y, 0, -1, 0); }
  get yonp(): V4f { return new V4f(this.y, 0, -1, 1); }
  get yoon(): V4f { return new V4f(this.y, 0, 0, -1); }
  get yopn(): V4f { return new V4f(this.y, 0, 1, -1); }
  get ypxn(): V4f { return new V4f(this.y, 1, this.x, -1); }
  get ypyn(): V4f { return new V4f(this.y, 1, this.y, -1); }
  get ypnx(): V4f { return new V4f(this.y, 1, -1, this.x); }
  get ypny(): V4f { return new V4f(this.y, 1, -1, this.y); }
  get ypnn(): V4f { return new V4f(this.y, 1, -1, -1); }
  get ypno(): V4f { return new V4f(this.y, 1, -1, 0); }
  get ypnp(): V4f { return new V4f(this.y, 1, -1, 1); }
  get ypon(): V4f { return new V4f(this.y, 1, 0, -1); }
  get yppn(): V4f { return new V4f(this.y, 1, 1, -1); }
  get nxxx(): V4f { return new V4f(-1, this.x, this.x, this.x); }
  get nxxy(): V4f { return new V4f(-1, this.x, this.x, this.y); }
  get nxxn(): V4f { return new V4f(-1, this.x, this.x, -1); }
  get nxxo(): V4f { return new V4f(-1, this.x, this.x, 0); }
  get nxxp(): V4f { return new V4f(-1, this.x, this.x, 1); }
  get nxyx(): V4f { return new V4f(-1, this.x, this.y, this.x); }
  get nxyy(): V4f { return new V4f(-1, this.x, this.y, this.y); }
  get nxyn(): V4f { return new V4f(-1, this.x, this.y, -1); }
  get nxyo(): V4f { return new V4f(-1, this.x, this.y, 0); }
  get nxyp(): V4f { return new V4f(-1, this.x, this.y, 1); }
  get nxnx(): V4f { return new V4f(-1, this.x, -1, this.x); }
  get nxny(): V4f { return new V4f(-1, this.x, -1, this.y); }
  get nxnn(): V4f { return new V4f(-1, this.x, -1, -1); }
  get nxno(): V4f { return new V4f(-1, this.x, -1, 0); }
  get nxnp(): V4f { return new V4f(-1, this.x, -1, 1); }
  get nxox(): V4f { return new V4f(-1, this.x, 0, this.x); }
  get nxoy(): V4f { return new V4f(-1, this.x, 0, this.y); }
  get nxon(): V4f { return new V4f(-1, this.x, 0, -1); }
  get nxoo(): V4f { return new V4f(-1, this.x, 0, 0); }
  get nxop(): V4f { return new V4f(-1, this.x, 0, 1); }
  get nxpx(): V4f { return new V4f(-1, this.x, 1, this.x); }
  get nxpy(): V4f { return new V4f(-1, this.x, 1, this.y); }
  get nxpn(): V4f { return new V4f(-1, this.x, 1, -1); }
  get nxpo(): V4f { return new V4f(-1, this.x, 1, 0); }
  get nxpp(): V4f { return new V4f(-1, this.x, 1, 1); }
  get nyxx(): V4f { return new V4f(-1, this.y, this.x, this.x); }
  get nyxy(): V4f { return new V4f(-1, this.y, this.x, this.y); }
  get nyxn(): V4f { return new V4f(-1, this.y, this.x, -1); }
  get nyxo(): V4f { return new V4f(-1, this.y, this.x, 0); }
  get nyxp(): V4f { return new V4f(-1, this.y, this.x, 1); }
  get nyyx(): V4f { return new V4f(-1, this.y, this.y, this.x); }
  get nyyy(): V4f { return new V4f(-1, this.y, this.y, this.y); }
  get nyyn(): V4f { return new V4f(-1, this.y, this.y, -1); }
  get nyyo(): V4f { return new V4f(-1, this.y, this.y, 0); }
  get nyyp(): V4f { return new V4f(-1, this.y, this.y, 1); }
  get nynx(): V4f { return new V4f(-1, this.y, -1, this.x); }
  get nyny(): V4f { return new V4f(-1, this.y, -1, this.y); }
  get nynn(): V4f { return new V4f(-1, this.y, -1, -1); }
  get nyno(): V4f { return new V4f(-1, this.y, -1, 0); }
  get nynp(): V4f { return new V4f(-1, this.y, -1, 1); }
  get nyox(): V4f { return new V4f(-1, this.y, 0, this.x); }
  get nyoy(): V4f { return new V4f(-1, this.y, 0, this.y); }
  get nyon(): V4f { return new V4f(-1, this.y, 0, -1); }
  get nyoo(): V4f { return new V4f(-1, this.y, 0, 0); }
  get nyop(): V4f { return new V4f(-1, this.y, 0, 1); }
  get nypx(): V4f { return new V4f(-1, this.y, 1, this.x); }
  get nypy(): V4f { return new V4f(-1, this.y, 1, this.y); }
  get nypn(): V4f { return new V4f(-1, this.y, 1, -1); }
  get nypo(): V4f { return new V4f(-1, this.y, 1, 0); }
  get nypp(): V4f { return new V4f(-1, this.y, 1, 1); }
  get nnxx(): V4f { return new V4f(-1, -1, this.x, this.x); }
  get nnxy(): V4f { return new V4f(-1, -1, this.x, this.y); }
  get nnxn(): V4f { return new V4f(-1, -1, this.x, -1); }
  get nnxo(): V4f { return new V4f(-1, -1, this.x, 0); }
  get nnxp(): V4f { return new V4f(-1, -1, this.x, 1); }
  get nnyx(): V4f { return new V4f(-1, -1, this.y, this.x); }
  get nnyy(): V4f { return new V4f(-1, -1, this.y, this.y); }
  get nnyn(): V4f { return new V4f(-1, -1, this.y, -1); }
  get nnyo(): V4f { return new V4f(-1, -1, this.y, 0); }
  get nnyp(): V4f { return new V4f(-1, -1, this.y, 1); }
  get nnnx(): V4f { return new V4f(-1, -1, -1, this.x); }
  get nnny(): V4f { return new V4f(-1, -1, -1, this.y); }
  get nnox(): V4f { return new V4f(-1, -1, 0, this.x); }
  get nnoy(): V4f { return new V4f(-1, -1, 0, this.y); }
  get nnpx(): V4f { return new V4f(-1, -1, 1, this.x); }
  get nnpy(): V4f { return new V4f(-1, -1, 1, this.y); }
  get noxx(): V4f { return new V4f(-1, 0, this.x, this.x); }
  get noxy(): V4f { return new V4f(-1, 0, this.x, this.y); }
  get noxn(): V4f { return new V4f(-1, 0, this.x, -1); }
  get noxo(): V4f { return new V4f(-1, 0, this.x, 0); }
  get noxp(): V4f { return new V4f(-1, 0, this.x, 1); }
  get noyx(): V4f { return new V4f(-1, 0, this.y, this.x); }
  get noyy(): V4f { return new V4f(-1, 0, this.y, this.y); }
  get noyn(): V4f { return new V4f(-1, 0, this.y, -1); }
  get noyo(): V4f { return new V4f(-1, 0, this.y, 0); }
  get noyp(): V4f { return new V4f(-1, 0, this.y, 1); }
  get nonx(): V4f { return new V4f(-1, 0, -1, this.x); }
  get nony(): V4f { return new V4f(-1, 0, -1, this.y); }
  get noox(): V4f { return new V4f(-1, 0, 0, this.x); }
  get nooy(): V4f { return new V4f(-1, 0, 0, this.y); }
  get nopx(): V4f { return new V4f(-1, 0, 1, this.x); }
  get nopy(): V4f { return new V4f(-1, 0, 1, this.y); }
  get npxx(): V4f { return new V4f(-1, 1, this.x, this.x); }
  get npxy(): V4f { return new V4f(-1, 1, this.x, this.y); }
  get npxn(): V4f { return new V4f(-1, 1, this.x, -1); }
  get npxo(): V4f { return new V4f(-1, 1, this.x, 0); }
  get npxp(): V4f { return new V4f(-1, 1, this.x, 1); }
  get npyx(): V4f { return new V4f(-1, 1, this.y, this.x); }
  get npyy(): V4f { return new V4f(-1, 1, this.y, this.y); }
  get npyn(): V4f { return new V4f(-1, 1, this.y, -1); }
  get npyo(): V4f { return new V4f(-1, 1, this.y, 0); }
  get npyp(): V4f { return new V4f(-1, 1, this.y, 1); }
  get npnx(): V4f { return new V4f(-1, 1, -1, this.x); }
  get npny(): V4f { return new V4f(-1, 1, -1, this.y); }
  get npox(): V4f { return new V4f(-1, 1, 0, this.x); }
  get npoy(): V4f { return new V4f(-1, 1, 0, this.y); }
  get nppx(): V4f { return new V4f(-1, 1, 1, this.x); }
  get nppy(): V4f { return new V4f(-1, 1, 1, this.y); }
  get oxxn(): V4f { return new V4f(0, this.x, this.x, -1); }
  get oxyn(): V4f { return new V4f(0, this.x, this.y, -1); }
  get oxnx(): V4f { return new V4f(0, this.x, -1, this.x); }
  get oxny(): V4f { return new V4f(0, this.x, -1, this.y); }
  get oxnn(): V4f { return new V4f(0, this.x, -1, -1); }
  get oxno(): V4f { return new V4f(0, this.x, -1, 0); }
  get oxnp(): V4f { return new V4f(0, this.x, -1, 1); }
  get oxon(): V4f { return new V4f(0, this.x, 0, -1); }
  get oxpn(): V4f { return new V4f(0, this.x, 1, -1); }
  get oyxn(): V4f { return new V4f(0, this.y, this.x, -1); }
  get oyyn(): V4f { return new V4f(0, this.y, this.y, -1); }
  get oynx(): V4f { return new V4f(0, this.y, -1, this.x); }
  get oyny(): V4f { return new V4f(0, this.y, -1, this.y); }
  get oynn(): V4f { return new V4f(0, this.y, -1, -1); }
  get oyno(): V4f { return new V4f(0, this.y, -1, 0); }
  get oynp(): V4f { return new V4f(0, this.y, -1, 1); }
  get oyon(): V4f { return new V4f(0, this.y, 0, -1); }
  get oypn(): V4f { return new V4f(0, this.y, 1, -1); }
  get onxx(): V4f { return new V4f(0, -1, this.x, this.x); }
  get onxy(): V4f { return new V4f(0, -1, this.x, this.y); }
  get onxn(): V4f { return new V4f(0, -1, this.x, -1); }
  get onxo(): V4f { return new V4f(0, -1, this.x, 0); }
  get onxp(): V4f { return new V4f(0, -1, this.x, 1); }
  get onyx(): V4f { return new V4f(0, -1, this.y, this.x); }
  get onyy(): V4f { return new V4f(0, -1, this.y, this.y); }
  get onyn(): V4f { return new V4f(0, -1, this.y, -1); }
  get onyo(): V4f { return new V4f(0, -1, this.y, 0); }
  get onyp(): V4f { return new V4f(0, -1, this.y, 1); }
  get onnx(): V4f { return new V4f(0, -1, -1, this.x); }
  get onny(): V4f { return new V4f(0, -1, -1, this.y); }
  get onox(): V4f { return new V4f(0, -1, 0, this.x); }
  get onoy(): V4f { return new V4f(0, -1, 0, this.y); }
  get onpx(): V4f { return new V4f(0, -1, 1, this.x); }
  get onpy(): V4f { return new V4f(0, -1, 1, this.y); }
  get ooxn(): V4f { return new V4f(0, 0, this.x, -1); }
  get ooyn(): V4f { return new V4f(0, 0, this.y, -1); }
  get oonx(): V4f { return new V4f(0, 0, -1, this.x); }
  get oony(): V4f { return new V4f(0, 0, -1, this.y); }
  get opxn(): V4f { return new V4f(0, 1, this.x, -1); }
  get opyn(): V4f { return new V4f(0, 1, this.y, -1); }
  get opnx(): V4f { return new V4f(0, 1, -1, this.x); }
  get opny(): V4f { return new V4f(0, 1, -1, this.y); }
  get pxxn(): V4f { return new V4f(1, this.x, this.x, -1); }
  get pxyn(): V4f { return new V4f(1, this.x, this.y, -1); }
  get pxnx(): V4f { return new V4f(1, this.x, -1, this.x); }
  get pxny(): V4f { return new V4f(1, this.x, -1, this.y); }
  get pxnn(): V4f { return new V4f(1, this.x, -1, -1); }
  get pxno(): V4f { return new V4f(1, this.x, -1, 0); }
  get pxnp(): V4f { return new V4f(1, this.x, -1, 1); }
  get pxon(): V4f { return new V4f(1, this.x, 0, -1); }
  get pxpn(): V4f { return new V4f(1, this.x, 1, -1); }
  get pyxn(): V4f { return new V4f(1, this.y, this.x, -1); }
  get pyyn(): V4f { return new V4f(1, this.y, this.y, -1); }
  get pynx(): V4f { return new V4f(1, this.y, -1, this.x); }
  get pyny(): V4f { return new V4f(1, this.y, -1, this.y); }
  get pynn(): V4f { return new V4f(1, this.y, -1, -1); }
  get pyno(): V4f { return new V4f(1, this.y, -1, 0); }
  get pynp(): V4f { return new V4f(1, this.y, -1, 1); }
  get pyon(): V4f { return new V4f(1, this.y, 0, -1); }
  get pypn(): V4f { return new V4f(1, this.y, 1, -1); }
  get pnxx(): V4f { return new V4f(1, -1, this.x, this.x); }
  get pnxy(): V4f { return new V4f(1, -1, this.x, this.y); }
  get pnxn(): V4f { return new V4f(1, -1, this.x, -1); }
  get pnxo(): V4f { return new V4f(1, -1, this.x, 0); }
  get pnxp(): V4f { return new V4f(1, -1, this.x, 1); }
  get pnyx(): V4f { return new V4f(1, -1, this.y, this.x); }
  get pnyy(): V4f { return new V4f(1, -1, this.y, this.y); }
  get pnyn(): V4f { return new V4f(1, -1, this.y, -1); }
  get pnyo(): V4f { return new V4f(1, -1, this.y, 0); }
  get pnyp(): V4f { return new V4f(1, -1, this.y, 1); }
  get pnnx(): V4f { return new V4f(1, -1, -1, this.x); }
  get pnny(): V4f { return new V4f(1, -1, -1, this.y); }
  get pnox(): V4f { return new V4f(1, -1, 0, this.x); }
  get pnoy(): V4f { return new V4f(1, -1, 0, this.y); }
  get pnpx(): V4f { return new V4f(1, -1, 1, this.x); }
  get pnpy(): V4f { return new V4f(1, -1, 1, this.y); }
  get poxn(): V4f { return new V4f(1, 0, this.x, -1); }
  get poyn(): V4f { return new V4f(1, 0, this.y, -1); }
  get ponx(): V4f { return new V4f(1, 0, -1, this.x); }
  get pony(): V4f { return new V4f(1, 0, -1, this.y); }
  get ppxn(): V4f { return new V4f(1, 1, this.x, -1); }
  get ppyn(): V4f { return new V4f(1, 1, this.y, -1); }
  get ppnx(): V4f { return new V4f(1, 1, -1, this.x); }
  get ppny(): V4f { return new V4f(1, 1, -1, this.y); }
  static get oo(): V2f { return new V2f(0, 0); }
  static get oi(): V2f { return new V2f(0, 1); }
  static get io(): V2f { return new V2f(1, 0); }
  static get ii(): V2f { return new V2f(1, 1); }
  static get nn(): V2f { return new V2f(-1, -1); }
  static get no(): V2f { return new V2f(-1, 0); }
  static get np(): V2f { return new V2f(-1, 1); }
  static get on(): V2f { return new V2f(0, -1); }
  static get pn(): V2f { return new V2f(1, -1); }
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
  anyTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon || Math.abs(this.y) < epsilon; }
  allTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon; }
  isTiny(epsilon: number = 4 * 1.1920928955078125e-7): boolean { return Math.abs(this.x) < epsilon && Math.abs(this.y) < epsilon; }
  get isNaN(): boolean { return Number.isNaN(this.x) || Number.isNaN(this.y); }
  get isInfinity(): boolean { return (this.x === Infinity || this.x === -Infinity) || (this.y === Infinity || this.y === -Infinity); }
  get isPositiveInfinity(): boolean { return (this.x === Infinity) || (this.y === Infinity); }
  get isNegativeInfinity(): boolean { return (this.x === -Infinity) || (this.y === -Infinity); }
  get isFinite(): boolean { return Number.isFinite(this.x) && Number.isFinite(this.y); }
  static get half(): V2f { return new V2f(0.5, 0.5); }
  static get maxValue(): V2f { return new V2f(3.402820018375656e+38, 3.402820018375656e+38); }
  static get minValue(): V2f { return new V2f(-3.402820018375656e+38, -3.402820018375656e+38); }
  static get negativeInfinity(): V2f { return new V2f(-Infinity, -Infinity); }
  static get positiveInfinity(): V2f { return new V2f(Infinity, Infinity); }
  static get naN(): V2f { return new V2f(NaN, NaN); }
  static get xAxis(): V2f { return new V2f(1, 0); }
  static get yAxis(): V2f { return new V2f(0, 1); }
  get norm1(): number { return Math.abs(this.x) + Math.abs(this.y); }
  get norm2(): number { return Math.sqrt(this.x * this.x + this.y * this.y); }
  get normMax(): number { return Math.max(Math.abs(this.x), Math.abs(this.y)); }
  get normMin(): number { return Math.min(Math.abs(this.x), Math.abs(this.y)); }
  get normalized(): V2f { return ((l) => { if (l === 0) return new V2f(0, 0); const s = Math.fround(1 / l); return new V2f(Math.fround(this.x * s), Math.fround(this.y * s)); })(Math.fround(Math.sqrt(this.x * this.x + this.y * this.y))); }
  reciprocal(): V2f { return new V2f(Math.fround((1 / this.x)), Math.fround((1 / this.y))); }
  get size2f(): V2f { return this; }
  get dim(): number { return 2; }
  static get dimension(): number { return 2; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2d(): V2d { return new V2d(this.x, this.y); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), 0); }
  toV3l(): V3l { return new V3l(this.x, this.y, 0); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 0); }
  toV3d(): V3d { return new V3d(this.x, this.y, 0); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), 0, 0); }
  toV4l(): V4l { return new V4l(this.x, this.y, 0, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), 0, 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, 0, 0); }
  toFloorV2i(): V2i { return new V2i(Math.floor(this.x), Math.floor(this.y)); }
  toCeilingV2i(): V2i { return new V2i(Math.ceil(this.x), Math.ceil(this.y)); }
  toV3iHomo(): V3i { return new V3i(this.x, this.y, 1); }
  toV3lHomo(): V3l { return new V3l(this.x, this.y, 1); }
  toV3fHomo(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 1); }
  toV3dHomo(): V3d { return new V3d(this.x, this.y, 1); }
  static fromV2i(v: V2i): V2f { return new V2f(v); }
  static fromV2ui(v: V2ui): V2f { return new V2f(v); }
  static fromV2l(v: V2l): V2f { return new V2f(v); }
  static fromV2d(v: V2d): V2f { return new V2f(v); }
  static abs(v: V2f): V2f { return new V2f(Math.fround(Math.abs(v.x)), Math.fround(Math.abs(v.y))); }
  static floor(v: V2f): V2f { return new V2f(Math.fround(Math.floor(v.x)), Math.fround(Math.floor(v.y))); }
  static ceiling(v: V2f): V2f { return new V2f(Math.fround(Math.ceil(v.x)), Math.fround(Math.ceil(v.y))); }
  static round(...a: unknown[]): V2f { return new V2f(Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.roundHalfEven as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static truncate(v: V2f): V2f { return new V2f(Math.fround(Math.trunc(v.x)), Math.fround(Math.trunc(v.y))); }
  static acos(v: V2f): V2f { return new V2f(Math.fround(Math.acos(v.x)), Math.fround(Math.acos(v.y))); }
  static acoshb(...a: unknown[]): V2f { return new V2f(Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.acosh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static cos(v: V2f): V2f { return new V2f(Math.fround(Math.cos(v.x)), Math.fround(Math.cos(v.y))); }
  static cosh(v: V2f): V2f { return new V2f(Math.fround(Math.cosh(v.x)), Math.fround(Math.cosh(v.y))); }
  static asin(v: V2f): V2f { return new V2f(Math.fround(Math.asin(v.x)), Math.fround(Math.asin(v.y))); }
  static asinhb(...a: unknown[]): V2f { return new V2f(Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.asinh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static sin(v: V2f): V2f { return new V2f(Math.fround(Math.sin(v.x)), Math.fround(Math.sin(v.y))); }
  static sinh(v: V2f): V2f { return new V2f(Math.fround(Math.sinh(v.x)), Math.fround(Math.sinh(v.y))); }
  static atan(v: V2f): V2f { return new V2f(Math.fround(Math.atan(v.x)), Math.fround(Math.atan(v.y))); }
  static atanhb(...a: unknown[]): V2f { return new V2f(Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.atanh as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static atan2(...a: unknown[]): V2f { return new V2f(Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.atan2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static tan(v: V2f): V2f { return new V2f(Math.fround(Math.tan(v.x)), Math.fround(Math.tan(v.y))); }
  static tanh(v: V2f): V2f { return new V2f(Math.fround(Math.tanh(v.x)), Math.fround(Math.tanh(v.y))); }
  static sqrt(v: V2f): V2f { return new V2f(Math.fround(Math.sqrt(v.x)), Math.fround(Math.sqrt(v.y))); }
  static cubeRoot(...a: unknown[]): V2f { return new V2f(Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.cbrt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static exp(v: V2f): V2f { return new V2f(Math.fround(Math.exp(v.x)), Math.fround(Math.exp(v.y))); }
  static log(v: V2f): V2f { return new V2f(Math.fround(Math.log(v.x)), Math.fround(Math.log(v.y))); }
  static logBinary(...a: unknown[]): V2f { return new V2f(Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.log2 as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static log10(v: V2f): V2f { return new V2f(Math.fround(Math.log10(v.x)), Math.fround(Math.log10(v.y))); }
  static copySgn(...a: unknown[]): V2f { return new V2f(Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.copySgn as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static linearInterp(...a: unknown[]): V2f { return new V2f(Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.lerpOf as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static min(...a: unknown[]): V2f { return new V2f(Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.min as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static max(...a: unknown[]): V2f { return new V2f(Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((Math.max as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  static saturate(v: V2f): V2f { return new V2f(Math.fround(Math.min(1, Math.max(0, v.x))), Math.fround(Math.min(1, Math.max(0, v.y)))); }
  static divideByInt(...a: unknown[]): V2f { return new V2f(Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 0)))), Math.fround((F.Fun.divideByInt as (...p: any[]) => any)(...a.map((v) => comp(v, 1))))); }
  set(x: number, y: number): void { return (this.x = x, this.y = y, undefined); }
  getValueAt(index: number): number { return this._data[index]!; }
  ceiling(): V2f { return new V2f(Math.fround(Math.ceil(this.x)), Math.fround(Math.ceil(this.y))); }
  truncate(): V2f { return new V2f(Math.fround(Math.trunc(this.x)), Math.fround(Math.trunc(this.y))); }
  frac(): V2f { return new V2f(Math.fround((this.x - Math.floor(this.x))), Math.fround((this.y - Math.floor(this.y)))); }
  clampWrap(...a: unknown[]): V2f { return new V2f(Math.fround((F.clampWrap as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.clampWrap as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  saturate(): V2f { return new V2f(Math.fround(Math.min(1, Math.max(0, this.x))), Math.fround(Math.min(1, Math.max(0, this.y)))); }
  mapToUnitInterval(...a: unknown[]): V2f { return new V2f(Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.mapToUnitInterval as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  signumi(...a: unknown[]): V2i { return new V2i((F.signumi as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.signumi as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  signum(): V2f { return new V2f(Math.fround(Math.sign(this.x)), Math.fround(Math.sign(this.y))); }
  sqrt(): V2f { return new V2f(Math.fround(Math.sqrt(this.x)), Math.fround(Math.sqrt(this.y))); }
  cbrt(): V2f { return new V2f(Math.fround(Math.cbrt(this.x)), Math.fround(Math.cbrt(this.y))); }
  square(): V2f { return new V2f(Math.fround((this.x * this.x)), Math.fround((this.y * this.y))); }
  pown(...a: unknown[]): V2f { return new V2f(Math.fround((F.pownSingle as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.pownSingle as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  pow(...a: unknown[]): V2f { return new V2f(Math.fround((F.pow as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.pow as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  power(...a: unknown[]): V2f { return new V2f(Math.fround((F.power as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.power as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  exp(): V2f { return new V2f(Math.fround(Math.exp(this.x)), Math.fround(Math.exp(this.y))); }
  log(base?: number): V2f { return new V2f(Math.fround((base === undefined ? Math.log(this.x) : Math.log(this.x) / Math.log(base))), Math.fround((base === undefined ? Math.log(this.y) : Math.log(this.y) / Math.log(base)))); }
  log2(): V2f { return new V2f(Math.fround(Math.log2(this.x)), Math.fround(Math.log2(this.y))); }
  log2Int(...a: unknown[]): V2i { return new V2i((F.log2Int as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))), (F.log2Int as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1)))); }
  log10(): V2f { return new V2f(Math.fround(Math.log10(this.x)), Math.fround(Math.log10(this.y))); }
  modP(...a: unknown[]): V2f { return new V2f(Math.fround((F.modP as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.modP as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  powerOfTwo(): V2f { return new V2f(Math.fround(Math.pow(2, this.x)), Math.fround(Math.pow(2, this.y))); }
  sin(): V2f { return new V2f(Math.fround(Math.sin(this.x)), Math.fround(Math.sin(this.y))); }
  cos(): V2f { return new V2f(Math.fround(Math.cos(this.x)), Math.fround(Math.cos(this.y))); }
  tan(): V2f { return new V2f(Math.fround(Math.tan(this.x)), Math.fround(Math.tan(this.y))); }
  asin(): V2f { return new V2f(Math.fround(Math.asin(this.x)), Math.fround(Math.asin(this.y))); }
  asinClamped(): V2f { return new V2f(Math.fround(Math.asin(Math.min(1, Math.max(-1, this.x)))), Math.fround(Math.asin(Math.min(1, Math.max(-1, this.y))))); }
  acos(): V2f { return new V2f(Math.fround(Math.acos(this.x)), Math.fround(Math.acos(this.y))); }
  acosClamped(): V2f { return new V2f(Math.fround(Math.acos(Math.min(1, Math.max(-1, this.x)))), Math.fround(Math.acos(Math.min(1, Math.max(-1, this.y))))); }
  atan(): V2f { return new V2f(Math.fround(Math.atan(this.x)), Math.fround(Math.atan(this.y))); }
  sinh(): V2f { return new V2f(Math.fround(Math.sinh(this.x)), Math.fround(Math.sinh(this.y))); }
  cosh(): V2f { return new V2f(Math.fround(Math.cosh(this.x)), Math.fround(Math.cosh(this.y))); }
  tanh(): V2f { return new V2f(Math.fround(Math.tanh(this.x)), Math.fround(Math.tanh(this.y))); }
  asinh(): V2f { return new V2f(Math.fround(Math.asinh(this.x)), Math.fround(Math.asinh(this.y))); }
  acosh(): V2f { return new V2f(Math.fround(Math.acosh(this.x)), Math.fround(Math.acosh(this.y))); }
  atanh(): V2f { return new V2f(Math.fround(Math.atanh(this.x)), Math.fround(Math.atanh(this.y))); }
  step(...a: unknown[]): V2f { return new V2f(Math.fround((F.step as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.step as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  linearstep(...a: unknown[]): V2f { return new V2f(Math.fround((F.linearstep as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.linearstep as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  smoothstep(...a: unknown[]): V2f { return new V2f(Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.smoothstepOf as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  invLerp(...a: unknown[]): V2f { return new V2f(Math.fround((F.invLerp as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0)))), Math.fround((F.invLerp as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))))); }
  floatToBits(): V2i { return new V2i(F.floatToBits(this.x), F.floatToBits(this.y)); }
  approximateEquals(...a: unknown[]): boolean { return (F.approximateEquals as (...p: any[]) => any)(this.x, ...a.map((v) => comp(v, 0))) && (F.approximateEquals as (...p: any[]) => any)(this.y, ...a.map((v) => comp(v, 1))); }
  radiansFromDegrees(): V2f { return new V2f(Math.fround((this.x * (Math.PI / 180))), Math.fround((this.y * (Math.PI / 180)))); }
  radiansFromGons(): V2f { return new V2f(Math.fround((this.x * (Math.PI / 200))), Math.fround((this.y * (Math.PI / 200)))); }
  degreesFromRadians(): V2f { return new V2f(Math.fround((this.x * (180 / Math.PI))), Math.fround((this.y * (180 / Math.PI)))); }
  degreesFromGons(): V2f { return new V2f(Math.fround((this.x * 0.9)), Math.fround((this.y * 0.9))); }
  gonsFromRadians(): V2f { return new V2f(Math.fround((this.x * (200 / Math.PI))), Math.fround((this.y * (200 / Math.PI)))); }
  gonsFromDegrees(): V2f { return new V2f(Math.fround((this.x / 0.9)), Math.fround((this.y / 0.9))); }
  norm(p: number): number { return Math.pow(Math.pow(Math.abs(this.x), p) + Math.pow(Math.abs(this.y), p), 1 / p); }
  distance1(o: V2f): number { return Math.abs(this.x - o.x) + Math.abs(this.y - o.y); }
  distanceMax(o: V2f): number { return Math.max(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  distanceMin(o: V2f): number { return Math.min(Math.abs(this.x - o.x), Math.abs(this.y - o.y)); }
  outer(o: V2f): GenM22f { return GenM22f.fromArray([this.x * o.x, this.x * o.y, this.y * o.x, this.y * o.y]); }
  allSmaller(o: V2f | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) && (this.y < (typeof o === "number" ? o : o.y)); }
  anySmaller(o: V2f | number): boolean { return (this.x < (typeof o === "number" ? o : o.x)) || (this.y < (typeof o === "number" ? o : o.y)); }
  allGreater(o: V2f | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) && (this.y > (typeof o === "number" ? o : o.y)); }
  anyGreater(o: V2f | number): boolean { return (this.x > (typeof o === "number" ? o : o.x)) || (this.y > (typeof o === "number" ? o : o.y)); }
  allSmallerOrEqual(o: V2f | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) && (this.y <= (typeof o === "number" ? o : o.y)); }
  anySmallerOrEqual(o: V2f | number): boolean { return (this.x <= (typeof o === "number" ? o : o.x)) || (this.y <= (typeof o === "number" ? o : o.y)); }
  allGreaterOrEqual(o: V2f | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) && (this.y >= (typeof o === "number" ? o : o.y)); }
  anyGreaterOrEqual(o: V2f | number): boolean { return (this.x >= (typeof o === "number" ? o : o.x)) || (this.y >= (typeof o === "number" ? o : o.y)); }
  allEqual(o: V2f | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) && (this.y === (typeof o === "number" ? o : o.y)); }
  anyEqual(o: V2f | number): boolean { return (this.x === (typeof o === "number" ? o : o.x)) || (this.y === (typeof o === "number" ? o : o.y)); }
  allDifferent(o: V2f | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) && (this.y !== (typeof o === "number" ? o : o.y)); }
  anyDifferent(o: V2f | number): boolean { return (this.x !== (typeof o === "number" ? o : o.x)) || (this.y !== (typeof o === "number" ? o : o.y)); }
  lexicalCompare(o: V2f): number { return this.x < o.x ? -1 : this.x > o.x ? 1 : this.y < o.y ? -1 : this.y > o.y ? 1 : 0; }
  static { const p = V2f.prototype as any;
    p.clamp = function (this: V2f, a: unknown, b: unknown) { return new V2f(Math.fround((this.x < comp(a, 0) ? comp(a, 0) : this.x > comp(b, 0) ? comp(b, 0) : this.x)), Math.fround((this.y < comp(a, 1) ? comp(a, 1) : this.y > comp(b, 1) ? comp(b, 1) : this.y))); };
    p.min = function (this: V2f, ...a: unknown[]) { const all = a.flat(); return new V2f(Math.fround(Math.min(this.x, ...all.map((v) => comp(v, 0)))), Math.fround(Math.min(this.y, ...all.map((v) => comp(v, 1))))); };
    p.max = function (this: V2f, ...a: unknown[]) { const all = a.flat(); return new V2f(Math.fround(Math.max(this.x, ...all.map((v) => comp(v, 0)))), Math.fround(Math.max(this.y, ...all.map((v) => comp(v, 1))))); };
    p.round = function (this: V2f, digits: number = 0) { return new V2f(Math.fround(F.roundHalfEven(this.x, digits)), Math.fround(F.roundHalfEven(this.y, digits))); };
    { const own = p.lerp; p.lerp = function (this: V2f, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array), at = (v: any, i: number) => Number(v._data[i]); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, at(a, 0), at(b, 0))) : F.lerpOf(this.x, at(a, 0), at(b, 0))), (whole ? F.roundHalfEven(F.lerpOf(this.y, at(a, 1), at(b, 1))) : F.lerpOf(this.y, at(a, 1), at(b, 1)))); }; }
    { const own = p.equals; p.equals = function (this: V2f, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o : own.call(this, o); }; }
    { const own = p.distance; p.distance = function (this: V2f, o: V2f, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(Math.pow(Math.abs(this.x - o.x), power) + Math.pow(Math.abs(this.y - o.y), power), 1 / power); }; }
  }
  static "+"(a: V2f, b: V2f): V2f;
  static "+"(a: V2f, b: number): V2f;
  static "+"(a: number, b: V2f): V2f;
  static "+"(a: any, b?: any): V2f {
    if (typeof a === "number") return new V2f(Math.fround(a + b.x), Math.fround(a + b.y));
    if (typeof b === "number") return new V2f(Math.fround(a.x + b), Math.fround(a.y + b));
    return a.add(b);
  }
  static "-"(a: V2f, b: V2f): V2f;
  static "-"(a: V2f, b: number): V2f;
  static "-"(a: number, b: V2f): V2f;
  static "-"(a: V2f): V2f;
  static "-"(a: any, b?: any): V2f {
    if (b === undefined) return a.neg();
    if (typeof a === "number") return new V2f(Math.fround(a - b.x), Math.fround(a - b.y));
    if (typeof b === "number") return new V2f(Math.fround(a.x - b), Math.fround(a.y - b));
    return a.sub(b);
  }
  static "*"(a: V2f, b: V2f): V2f;
  static "*"(a: V2f, b: number): V2f;
  static "*"(a: number, b: V2f): V2f;
  static "*"(a: any, b?: any): V2f {
    if (typeof a === "number") return new V2f(Math.fround(a * b.x), Math.fround(a * b.y));
    return a.mul(b);
  }
  static "/"(a: V2f, b: V2f): V2f;
  static "/"(a: V2f, b: number): V2f;
  static "/"(a: number, b: V2f): V2f;
  static "/"(a: any, b?: any): V2f {
    if (typeof a === "number") return new V2f(Math.fround(a / b.x), Math.fround(a / b.y));
    return a.div(b);
  }
  static "%"(a: V2f, b: V2f): V2f;
  static "%"(a: V2f, b: number): V2f;
  static "%"(a: number, b: V2f): V2f;
  static "%"(a: any, b?: any): V2f {
    if (typeof a === "number") return new V2f(Math.fround(a % b.x), Math.fround(a % b.y));
    return a.mod(b);
  }
  // </generated>
}

/** Convenience constructor alias: `V2fOf(x, y)`. */
export function V2fOf(x: number, y: number): V2f {
  return new V2f(x, y);
}

// Swizzle accessors — runtime install lives in `./install-swizzles.ts`
// (called once after V2/V3/V4 are all defined to break a cycle).
// Type-level shape merges in here so consumers see proper return
// types per swizzle length.
type _V2fSwizzle2 = { readonly [K in Sw2x2]: V2f };
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface V2f extends _V2fSwizzle2 {}
