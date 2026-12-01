// V2d — 2-component float64 vector.
//
// Backed by a `Float64Array` of length 2. Same conventions as V3f
// (see v3f.ts for the long-form rationale).

import { combineHash, hashNumber } from "../internal/hash.js";
import * as G from "../geometry/fun2d.js";
import type { Line2d } from "../geometry/line2d.js";
import type { Ray2d } from "../geometry/ray2d.js";
import type { Plane2d } from "../geometry/plane2d.js";
import type { Circle2d } from "../geometry/circle2d.js";
import type { Triangle2d } from "../geometry/triangle2d.js";
import type { Quad2d } from "../geometry/quad2d.js";
import type { Polygon2d } from "../geometry/polygon2d.js";
import type { Hull2d } from "../geometry/hull2d.js";
import type { Box2d } from "../box/box2d.js";
import { V2b } from "./v2b.js";
import type { M22d } from "../matrix/m22d.js";
// <generated imports>
import * as F from "../fun.js";
import { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";
import { V3d } from "./v3d.js";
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
  // ---------- 2D geometry (Aardvark.Base's Vec, Parallelism, Orthogonality, Conversion, GeometryFun) ----------

  /** The vector at an angle from the x-axis (counter-clockwise), of the given length (1 when left out). */
  static fromPolar(angleInRadians: number, radius: number = 1): V2d { return new V2d(Math.cos(angleInRadians) * radius, Math.sin(angleInRadians) * radius); }

  /** Turned a quarter counter-clockwise: (-y, x). */
  get rot90(): V2d { return new V2d(-this._data[1]!, this._data[0]!); }
  get rot180(): V2d { return new V2d(-this._data[0]!, -this._data[1]!); }
  /** Turned a quarter clockwise: (y, -x). */
  get rot270(): V2d { return new V2d(this._data[1]!, -this._data[0]!); }
  /** A vector normal to this one: (-y, x). */
  get orthogonal(): V2d { return new V2d(-this._data[1]!, this._data[0]!); }
  /** The vector scaled so that it lies on the square from -1 to 1. */
  get cubeMapped(): V2d {
    const X = this._data[0]!, Y = this._data[1]!, x = Math.abs(X), y = Math.abs(Y);
    return x > y ? new V2d(Math.sign(X), Y / x) : new V2d(X / y, Math.sign(Y));
  }
  /** The 2D cross product of one vector: the vector normal to it, (-y, x). */
  cross(): V2d { return new V2d(-this._data[1]!, this._data[0]!); }

  /** The dot product with `dir` turned a quarter counter-clockwise. */
  dot90(dir: V2d): number { return this._data[1]! * dir._data[0]! - this._data[0]! * dir._data[1]!; }
  dot180(dir: V2d): number { return -(this._data[0]! * dir._data[0]! + this._data[1]! * dir._data[1]!); }
  dot270(dir: V2d): number { return this._data[0]! * dir._data[1]! - this._data[1]! * dir._data[0]!; }
  /** Positive when this direction points to the left of the line from p0 to p1. */
  dirLeftOfLineValue(p0: V2d, p1: V2d): number { return this.x * (p0.y - p1.y) + this.y * (p1.x - p0.x); }
  dirRightOfLineValue(p0: V2d, p1: V2d): number { return this.x * (p1.y - p0.y) + this.y * (p0.x - p1.x); }
  /** Positive when this point lies left of the line from p0 to p1. */
  posLeftOfLineValue(p0: V2d, p1: V2d): number { return (this.x - p0.x) * (p0.y - p1.y) + (this.y - p0.y) * (p1.x - p0.x); }
  posRightOfLineValue(p0: V2d, p1: V2d): number { return (this.x - p0.x) * (p1.y - p0.y) + (this.y - p0.y) * (p0.x - p1.x); }

  /** The distance to the segment from p0 to p1. */
  distanceToLine(p0: V2d, p1: V2d): number { return G.distanceToLine(this as any, p0 as any, p1 as any); }
  /** The distance to the line through p0 and p1. */
  distanceToInfiniteLine(p0: V2d, p1: V2d): number { return G.distanceToInfiniteLine(this as any, p0 as any, p1 as any); }

  /** This vector mirrored at the line with the given (normalized) normal. */
  reflect(normal: V2d): V2d { const k = 2 * this.dot(normal); return new V2d(this.x - k * normal.x, this.y - k * normal.y); }
  /** This (normalized) direction refracted at a surface with the given normal and ratio of refraction indices; zero on total reflection. */
  refract(normal: V2d, eta: number): V2d {
    const t = this.dot(normal), k = 1 - eta * eta * (1 - t * t);
    if (k < 0) return new V2d(0, 0);
    const f = eta * t + Math.sqrt(k);
    return new V2d(eta * this.x - f * normal.x, eta * this.y - f * normal.y);
  }

  /** The angle to another vector; both have to be normalized. */
  angleBetweenFast(y: V2d): number { return Math.acos(Math.min(1, Math.max(-1, this.dot(y)))); }
  /** The angle to another vector; both have to be normalized. Numerically stable. */
  angleBetween(y: V2d): number { return 2 * Math.atan2(Math.hypot(this.x - y.x, this.y - y.y), Math.hypot(this.x + y.x, this.y + y.y)); }
  /** The signed angle from this vector to another (counter-clockwise positive). */
  angleBetweenSigned(y: V2d): number { return Math.atan2(this.x * y.y - this.y * y.x, this.x * y.x + this.y * y.y); }

  isOrthogonalTo(v: V2d): boolean { return Math.abs(this.x * v.x + this.y * v.y) < 8.881784197001252e-16; }
  /** The cross product is tiny; with epsilon: the normalized vectors are equal or opposite within it. */
  isParallelTo(v: V2d, epsilon?: number): boolean {
    if (epsilon === undefined) return Math.abs(this.x * v.y - this.y * v.x) < 8.881784197001252e-16;
    return G.isParallel(this as any, v as any, epsilon);
  }

  /** The point of the triangle a, b, c closest to this point: the point itself when it lies inside. */
  getClosestPointOnTriangle(a: V2d, b: V2d, c: V2d): V2d { const r = G.closestPointOnTriangle(this as any, a as any, b as any, c as any); return new V2d(r.x, r.y); }

  /** This (phi, theta) as a direction in space. */
  cartesianFromSpherical(): V3d { const ct = Math.cos(this.y); return new V3d(Math.cos(this.x) * ct, Math.sin(this.x) * ct, Math.sin(this.y)); }
  /** The angle of this direction from the x-axis. */
  sphericalFromCartesian(): number { return Math.atan2(this.y, this.x); }

  /**
   * The point closest to this one on a segment, a ray's line, a line (by normal and distance), a box (this point
   * when inside), the outline of a quad or polygon, a circle, or a triangle (this point when inside).
   */
  getClosestPointOn(g: Line2d | Ray2d | Plane2d | Box2d | Quad2d | Circle2d | Triangle2d | Polygon2d): V2d {
    const o = g as any;
    if (o.p3 !== undefined) return G.closestPointOnLoop(this, [o.p0, o.p1, o.p2, o.p3]);
    if (o.p2 !== undefined) return G.closestPointOnTriangle(this, o.p0, o.p1, o.p2);
    if (o.p1 !== undefined) return G.closestPointOnLine(this, o.p0, o.p1).point;
    if (o.origin !== undefined && o.direction !== undefined) { const t = G.closestPointTOnRay(this, o.origin, o.direction); return new V2d(o.origin.x + t * o.direction.x, o.origin.y + t * o.direction.y); }
    if (o.normal !== undefined) return (g as Plane2d).getClosestPointOn(this);
    if (o.center !== undefined) return (g as Circle2d).getClosestPointOn(this);
    if (o.min !== undefined && o.max !== undefined) { const a = o.min as V2d, b = o.max as V2d; return new V2d(this.x < a.x ? a.x : this.x > b.x ? b.x : this.x, this.y < a.y ? a.y : this.y > b.y ? b.y : this.y); }
    return G.closestPointOnLoop(this, (g as Polygon2d).points);
  }
  /** The ray parameter of the point of a ray's line closest to this point. */
  getClosestPointTOn(ray: Ray2d): number { return G.closestPointTOnRay(this, ray.origin, ray.direction); }
  /** The distance to a segment, or to a triangle (zero inside). */
  getMinimalDistanceTo(g: Line2d | Triangle2d): number {
    const t = g as Triangle2d;
    if (t.p2 === undefined) return G.distanceToLine(this, g.p0, g.p1);
    const c = G.closestPointOnTriangle(this, t.p0, t.p1, t.p2);
    return Math.hypot(c.x - this.x, c.y - this.y);
  }
  /** Whether this point lies at least `offset` inside every line of a hull whose normals point in. */
  isInsideInwardHull(hull: Hull2d, offset: number = 0): boolean { return hull.containsInward(this, offset); }

  // <generated by tools/mirror/gen-vectors.mjs: do not edit>
  get xx(): V2d { return new V2d(this.x, this.x); }
  get xy(): V2d { return new V2d(this.x, this.y); }
  get xo(): V2d { return new V2d(this.x, 0); }
  get xi(): V2d { return new V2d(this.x, 1); }
  get yx(): V2d { return new V2d(this.y, this.x); }
  get yy(): V2d { return new V2d(this.y, this.y); }
  get yo(): V2d { return new V2d(this.y, 0); }
  get yi(): V2d { return new V2d(this.y, 1); }
  get ox(): V2d { return new V2d(0, this.x); }
  get oy(): V2d { return new V2d(0, this.y); }
  get ix(): V2d { return new V2d(1, this.x); }
  get iy(): V2d { return new V2d(1, this.y); }
  get xn(): V2d { return new V2d(this.x, -1); }
  get yn(): V2d { return new V2d(this.y, -1); }
  get nx(): V2d { return new V2d(-1, this.x); }
  get ny(): V2d { return new V2d(-1, this.y); }
  get xxx(): V3d { return new V3d(this.x, this.x, this.x); }
  get xxy(): V3d { return new V3d(this.x, this.x, this.y); }
  get xxo(): V3d { return new V3d(this.x, this.x, 0); }
  get xxi(): V3d { return new V3d(this.x, this.x, 1); }
  get xyx(): V3d { return new V3d(this.x, this.y, this.x); }
  get xyy(): V3d { return new V3d(this.x, this.y, this.y); }
  get xyo(): V3d { return new V3d(this.x, this.y, 0); }
  get xyi(): V3d { return new V3d(this.x, this.y, 1); }
  get xox(): V3d { return new V3d(this.x, 0, this.x); }
  get xoy(): V3d { return new V3d(this.x, 0, this.y); }
  get xoo(): V3d { return new V3d(this.x, 0, 0); }
  get xoi(): V3d { return new V3d(this.x, 0, 1); }
  get xix(): V3d { return new V3d(this.x, 1, this.x); }
  get xiy(): V3d { return new V3d(this.x, 1, this.y); }
  get xio(): V3d { return new V3d(this.x, 1, 0); }
  get xii(): V3d { return new V3d(this.x, 1, 1); }
  get yxx(): V3d { return new V3d(this.y, this.x, this.x); }
  get yxy(): V3d { return new V3d(this.y, this.x, this.y); }
  get yxo(): V3d { return new V3d(this.y, this.x, 0); }
  get yxi(): V3d { return new V3d(this.y, this.x, 1); }
  get yyx(): V3d { return new V3d(this.y, this.y, this.x); }
  get yyy(): V3d { return new V3d(this.y, this.y, this.y); }
  get yyo(): V3d { return new V3d(this.y, this.y, 0); }
  get yyi(): V3d { return new V3d(this.y, this.y, 1); }
  get yox(): V3d { return new V3d(this.y, 0, this.x); }
  get yoy(): V3d { return new V3d(this.y, 0, this.y); }
  get yoo(): V3d { return new V3d(this.y, 0, 0); }
  get yoi(): V3d { return new V3d(this.y, 0, 1); }
  get yix(): V3d { return new V3d(this.y, 1, this.x); }
  get yiy(): V3d { return new V3d(this.y, 1, this.y); }
  get yio(): V3d { return new V3d(this.y, 1, 0); }
  get yii(): V3d { return new V3d(this.y, 1, 1); }
  get oxx(): V3d { return new V3d(0, this.x, this.x); }
  get oxy(): V3d { return new V3d(0, this.x, this.y); }
  get oxo(): V3d { return new V3d(0, this.x, 0); }
  get oxi(): V3d { return new V3d(0, this.x, 1); }
  get oyx(): V3d { return new V3d(0, this.y, this.x); }
  get oyy(): V3d { return new V3d(0, this.y, this.y); }
  get oyo(): V3d { return new V3d(0, this.y, 0); }
  get oyi(): V3d { return new V3d(0, this.y, 1); }
  get oox(): V3d { return new V3d(0, 0, this.x); }
  get ooy(): V3d { return new V3d(0, 0, this.y); }
  get oix(): V3d { return new V3d(0, 1, this.x); }
  get oiy(): V3d { return new V3d(0, 1, this.y); }
  get ixx(): V3d { return new V3d(1, this.x, this.x); }
  get ixy(): V3d { return new V3d(1, this.x, this.y); }
  get ixo(): V3d { return new V3d(1, this.x, 0); }
  get ixi(): V3d { return new V3d(1, this.x, 1); }
  get iyx(): V3d { return new V3d(1, this.y, this.x); }
  get iyy(): V3d { return new V3d(1, this.y, this.y); }
  get iyo(): V3d { return new V3d(1, this.y, 0); }
  get iyi(): V3d { return new V3d(1, this.y, 1); }
  get iox(): V3d { return new V3d(1, 0, this.x); }
  get ioy(): V3d { return new V3d(1, 0, this.y); }
  get iix(): V3d { return new V3d(1, 1, this.x); }
  get iiy(): V3d { return new V3d(1, 1, this.y); }
  get xxn(): V3d { return new V3d(this.x, this.x, -1); }
  get xyn(): V3d { return new V3d(this.x, this.y, -1); }
  get xnx(): V3d { return new V3d(this.x, -1, this.x); }
  get xny(): V3d { return new V3d(this.x, -1, this.y); }
  get xnn(): V3d { return new V3d(this.x, -1, -1); }
  get xno(): V3d { return new V3d(this.x, -1, 0); }
  get xnp(): V3d { return new V3d(this.x, -1, 1); }
  get xon(): V3d { return new V3d(this.x, 0, -1); }
  get xpn(): V3d { return new V3d(this.x, 1, -1); }
  get yxn(): V3d { return new V3d(this.y, this.x, -1); }
  get yyn(): V3d { return new V3d(this.y, this.y, -1); }
  get ynx(): V3d { return new V3d(this.y, -1, this.x); }
  get yny(): V3d { return new V3d(this.y, -1, this.y); }
  get ynn(): V3d { return new V3d(this.y, -1, -1); }
  get yno(): V3d { return new V3d(this.y, -1, 0); }
  get ynp(): V3d { return new V3d(this.y, -1, 1); }
  get yon(): V3d { return new V3d(this.y, 0, -1); }
  get ypn(): V3d { return new V3d(this.y, 1, -1); }
  get nxx(): V3d { return new V3d(-1, this.x, this.x); }
  get nxy(): V3d { return new V3d(-1, this.x, this.y); }
  get nxn(): V3d { return new V3d(-1, this.x, -1); }
  get nxo(): V3d { return new V3d(-1, this.x, 0); }
  get nxp(): V3d { return new V3d(-1, this.x, 1); }
  get nyx(): V3d { return new V3d(-1, this.y, this.x); }
  get nyy(): V3d { return new V3d(-1, this.y, this.y); }
  get nyn(): V3d { return new V3d(-1, this.y, -1); }
  get nyo(): V3d { return new V3d(-1, this.y, 0); }
  get nyp(): V3d { return new V3d(-1, this.y, 1); }
  get nnx(): V3d { return new V3d(-1, -1, this.x); }
  get nny(): V3d { return new V3d(-1, -1, this.y); }
  get nox(): V3d { return new V3d(-1, 0, this.x); }
  get noy(): V3d { return new V3d(-1, 0, this.y); }
  get npx(): V3d { return new V3d(-1, 1, this.x); }
  get npy(): V3d { return new V3d(-1, 1, this.y); }
  get oxn(): V3d { return new V3d(0, this.x, -1); }
  get oyn(): V3d { return new V3d(0, this.y, -1); }
  get onx(): V3d { return new V3d(0, -1, this.x); }
  get ony(): V3d { return new V3d(0, -1, this.y); }
  get pxn(): V3d { return new V3d(1, this.x, -1); }
  get pyn(): V3d { return new V3d(1, this.y, -1); }
  get pnx(): V3d { return new V3d(1, -1, this.x); }
  get pny(): V3d { return new V3d(1, -1, this.y); }
  get xxxx(): V4d { return new V4d(this.x, this.x, this.x, this.x); }
  get xxxy(): V4d { return new V4d(this.x, this.x, this.x, this.y); }
  get xxxo(): V4d { return new V4d(this.x, this.x, this.x, 0); }
  get xxxi(): V4d { return new V4d(this.x, this.x, this.x, 1); }
  get xxyx(): V4d { return new V4d(this.x, this.x, this.y, this.x); }
  get xxyy(): V4d { return new V4d(this.x, this.x, this.y, this.y); }
  get xxyo(): V4d { return new V4d(this.x, this.x, this.y, 0); }
  get xxyi(): V4d { return new V4d(this.x, this.x, this.y, 1); }
  get xxox(): V4d { return new V4d(this.x, this.x, 0, this.x); }
  get xxoy(): V4d { return new V4d(this.x, this.x, 0, this.y); }
  get xxoo(): V4d { return new V4d(this.x, this.x, 0, 0); }
  get xxoi(): V4d { return new V4d(this.x, this.x, 0, 1); }
  get xxix(): V4d { return new V4d(this.x, this.x, 1, this.x); }
  get xxiy(): V4d { return new V4d(this.x, this.x, 1, this.y); }
  get xxio(): V4d { return new V4d(this.x, this.x, 1, 0); }
  get xxii(): V4d { return new V4d(this.x, this.x, 1, 1); }
  get xyxx(): V4d { return new V4d(this.x, this.y, this.x, this.x); }
  get xyxy(): V4d { return new V4d(this.x, this.y, this.x, this.y); }
  get xyxo(): V4d { return new V4d(this.x, this.y, this.x, 0); }
  get xyxi(): V4d { return new V4d(this.x, this.y, this.x, 1); }
  get xyyx(): V4d { return new V4d(this.x, this.y, this.y, this.x); }
  get xyyy(): V4d { return new V4d(this.x, this.y, this.y, this.y); }
  get xyyo(): V4d { return new V4d(this.x, this.y, this.y, 0); }
  get xyyi(): V4d { return new V4d(this.x, this.y, this.y, 1); }
  get xyox(): V4d { return new V4d(this.x, this.y, 0, this.x); }
  get xyoy(): V4d { return new V4d(this.x, this.y, 0, this.y); }
  get xyoo(): V4d { return new V4d(this.x, this.y, 0, 0); }
  get xyoi(): V4d { return new V4d(this.x, this.y, 0, 1); }
  get xyix(): V4d { return new V4d(this.x, this.y, 1, this.x); }
  get xyiy(): V4d { return new V4d(this.x, this.y, 1, this.y); }
  get xyio(): V4d { return new V4d(this.x, this.y, 1, 0); }
  get xyii(): V4d { return new V4d(this.x, this.y, 1, 1); }
  get xoxx(): V4d { return new V4d(this.x, 0, this.x, this.x); }
  get xoxy(): V4d { return new V4d(this.x, 0, this.x, this.y); }
  get xoxo(): V4d { return new V4d(this.x, 0, this.x, 0); }
  get xoxi(): V4d { return new V4d(this.x, 0, this.x, 1); }
  get xoyx(): V4d { return new V4d(this.x, 0, this.y, this.x); }
  get xoyy(): V4d { return new V4d(this.x, 0, this.y, this.y); }
  get xoyo(): V4d { return new V4d(this.x, 0, this.y, 0); }
  get xoyi(): V4d { return new V4d(this.x, 0, this.y, 1); }
  get xoox(): V4d { return new V4d(this.x, 0, 0, this.x); }
  get xooy(): V4d { return new V4d(this.x, 0, 0, this.y); }
  get xooo(): V4d { return new V4d(this.x, 0, 0, 0); }
  get xooi(): V4d { return new V4d(this.x, 0, 0, 1); }
  get xoix(): V4d { return new V4d(this.x, 0, 1, this.x); }
  get xoiy(): V4d { return new V4d(this.x, 0, 1, this.y); }
  get xoio(): V4d { return new V4d(this.x, 0, 1, 0); }
  get xoii(): V4d { return new V4d(this.x, 0, 1, 1); }
  get xixx(): V4d { return new V4d(this.x, 1, this.x, this.x); }
  get xixy(): V4d { return new V4d(this.x, 1, this.x, this.y); }
  get xixo(): V4d { return new V4d(this.x, 1, this.x, 0); }
  get xixi(): V4d { return new V4d(this.x, 1, this.x, 1); }
  get xiyx(): V4d { return new V4d(this.x, 1, this.y, this.x); }
  get xiyy(): V4d { return new V4d(this.x, 1, this.y, this.y); }
  get xiyo(): V4d { return new V4d(this.x, 1, this.y, 0); }
  get xiyi(): V4d { return new V4d(this.x, 1, this.y, 1); }
  get xiox(): V4d { return new V4d(this.x, 1, 0, this.x); }
  get xioy(): V4d { return new V4d(this.x, 1, 0, this.y); }
  get xioo(): V4d { return new V4d(this.x, 1, 0, 0); }
  get xioi(): V4d { return new V4d(this.x, 1, 0, 1); }
  get xiix(): V4d { return new V4d(this.x, 1, 1, this.x); }
  get xiiy(): V4d { return new V4d(this.x, 1, 1, this.y); }
  get xiio(): V4d { return new V4d(this.x, 1, 1, 0); }
  get xiii(): V4d { return new V4d(this.x, 1, 1, 1); }
  get yxxx(): V4d { return new V4d(this.y, this.x, this.x, this.x); }
  get yxxy(): V4d { return new V4d(this.y, this.x, this.x, this.y); }
  get yxxo(): V4d { return new V4d(this.y, this.x, this.x, 0); }
  get yxxi(): V4d { return new V4d(this.y, this.x, this.x, 1); }
  get yxyx(): V4d { return new V4d(this.y, this.x, this.y, this.x); }
  get yxyy(): V4d { return new V4d(this.y, this.x, this.y, this.y); }
  get yxyo(): V4d { return new V4d(this.y, this.x, this.y, 0); }
  get yxyi(): V4d { return new V4d(this.y, this.x, this.y, 1); }
  get yxox(): V4d { return new V4d(this.y, this.x, 0, this.x); }
  get yxoy(): V4d { return new V4d(this.y, this.x, 0, this.y); }
  get yxoo(): V4d { return new V4d(this.y, this.x, 0, 0); }
  get yxoi(): V4d { return new V4d(this.y, this.x, 0, 1); }
  get yxix(): V4d { return new V4d(this.y, this.x, 1, this.x); }
  get yxiy(): V4d { return new V4d(this.y, this.x, 1, this.y); }
  get yxio(): V4d { return new V4d(this.y, this.x, 1, 0); }
  get yxii(): V4d { return new V4d(this.y, this.x, 1, 1); }
  get yyxx(): V4d { return new V4d(this.y, this.y, this.x, this.x); }
  get yyxy(): V4d { return new V4d(this.y, this.y, this.x, this.y); }
  get yyxo(): V4d { return new V4d(this.y, this.y, this.x, 0); }
  get yyxi(): V4d { return new V4d(this.y, this.y, this.x, 1); }
  get yyyx(): V4d { return new V4d(this.y, this.y, this.y, this.x); }
  get yyyy(): V4d { return new V4d(this.y, this.y, this.y, this.y); }
  get yyyo(): V4d { return new V4d(this.y, this.y, this.y, 0); }
  get yyyi(): V4d { return new V4d(this.y, this.y, this.y, 1); }
  get yyox(): V4d { return new V4d(this.y, this.y, 0, this.x); }
  get yyoy(): V4d { return new V4d(this.y, this.y, 0, this.y); }
  get yyoo(): V4d { return new V4d(this.y, this.y, 0, 0); }
  get yyoi(): V4d { return new V4d(this.y, this.y, 0, 1); }
  get yyix(): V4d { return new V4d(this.y, this.y, 1, this.x); }
  get yyiy(): V4d { return new V4d(this.y, this.y, 1, this.y); }
  get yyio(): V4d { return new V4d(this.y, this.y, 1, 0); }
  get yyii(): V4d { return new V4d(this.y, this.y, 1, 1); }
  get yoxx(): V4d { return new V4d(this.y, 0, this.x, this.x); }
  get yoxy(): V4d { return new V4d(this.y, 0, this.x, this.y); }
  get yoxo(): V4d { return new V4d(this.y, 0, this.x, 0); }
  get yoxi(): V4d { return new V4d(this.y, 0, this.x, 1); }
  get yoyx(): V4d { return new V4d(this.y, 0, this.y, this.x); }
  get yoyy(): V4d { return new V4d(this.y, 0, this.y, this.y); }
  get yoyo(): V4d { return new V4d(this.y, 0, this.y, 0); }
  get yoyi(): V4d { return new V4d(this.y, 0, this.y, 1); }
  get yoox(): V4d { return new V4d(this.y, 0, 0, this.x); }
  get yooy(): V4d { return new V4d(this.y, 0, 0, this.y); }
  get yooo(): V4d { return new V4d(this.y, 0, 0, 0); }
  get yooi(): V4d { return new V4d(this.y, 0, 0, 1); }
  get yoix(): V4d { return new V4d(this.y, 0, 1, this.x); }
  get yoiy(): V4d { return new V4d(this.y, 0, 1, this.y); }
  get yoio(): V4d { return new V4d(this.y, 0, 1, 0); }
  get yoii(): V4d { return new V4d(this.y, 0, 1, 1); }
  get yixx(): V4d { return new V4d(this.y, 1, this.x, this.x); }
  get yixy(): V4d { return new V4d(this.y, 1, this.x, this.y); }
  get yixo(): V4d { return new V4d(this.y, 1, this.x, 0); }
  get yixi(): V4d { return new V4d(this.y, 1, this.x, 1); }
  get yiyx(): V4d { return new V4d(this.y, 1, this.y, this.x); }
  get yiyy(): V4d { return new V4d(this.y, 1, this.y, this.y); }
  get yiyo(): V4d { return new V4d(this.y, 1, this.y, 0); }
  get yiyi(): V4d { return new V4d(this.y, 1, this.y, 1); }
  get yiox(): V4d { return new V4d(this.y, 1, 0, this.x); }
  get yioy(): V4d { return new V4d(this.y, 1, 0, this.y); }
  get yioo(): V4d { return new V4d(this.y, 1, 0, 0); }
  get yioi(): V4d { return new V4d(this.y, 1, 0, 1); }
  get yiix(): V4d { return new V4d(this.y, 1, 1, this.x); }
  get yiiy(): V4d { return new V4d(this.y, 1, 1, this.y); }
  get yiio(): V4d { return new V4d(this.y, 1, 1, 0); }
  get yiii(): V4d { return new V4d(this.y, 1, 1, 1); }
  get oxxx(): V4d { return new V4d(0, this.x, this.x, this.x); }
  get oxxy(): V4d { return new V4d(0, this.x, this.x, this.y); }
  get oxxo(): V4d { return new V4d(0, this.x, this.x, 0); }
  get oxxi(): V4d { return new V4d(0, this.x, this.x, 1); }
  get oxyx(): V4d { return new V4d(0, this.x, this.y, this.x); }
  get oxyy(): V4d { return new V4d(0, this.x, this.y, this.y); }
  get oxyo(): V4d { return new V4d(0, this.x, this.y, 0); }
  get oxyi(): V4d { return new V4d(0, this.x, this.y, 1); }
  get oxox(): V4d { return new V4d(0, this.x, 0, this.x); }
  get oxoy(): V4d { return new V4d(0, this.x, 0, this.y); }
  get oxoo(): V4d { return new V4d(0, this.x, 0, 0); }
  get oxoi(): V4d { return new V4d(0, this.x, 0, 1); }
  get oxix(): V4d { return new V4d(0, this.x, 1, this.x); }
  get oxiy(): V4d { return new V4d(0, this.x, 1, this.y); }
  get oxio(): V4d { return new V4d(0, this.x, 1, 0); }
  get oxii(): V4d { return new V4d(0, this.x, 1, 1); }
  get oyxx(): V4d { return new V4d(0, this.y, this.x, this.x); }
  get oyxy(): V4d { return new V4d(0, this.y, this.x, this.y); }
  get oyxo(): V4d { return new V4d(0, this.y, this.x, 0); }
  get oyxi(): V4d { return new V4d(0, this.y, this.x, 1); }
  get oyyx(): V4d { return new V4d(0, this.y, this.y, this.x); }
  get oyyy(): V4d { return new V4d(0, this.y, this.y, this.y); }
  get oyyo(): V4d { return new V4d(0, this.y, this.y, 0); }
  get oyyi(): V4d { return new V4d(0, this.y, this.y, 1); }
  get oyox(): V4d { return new V4d(0, this.y, 0, this.x); }
  get oyoy(): V4d { return new V4d(0, this.y, 0, this.y); }
  get oyoo(): V4d { return new V4d(0, this.y, 0, 0); }
  get oyoi(): V4d { return new V4d(0, this.y, 0, 1); }
  get oyix(): V4d { return new V4d(0, this.y, 1, this.x); }
  get oyiy(): V4d { return new V4d(0, this.y, 1, this.y); }
  get oyio(): V4d { return new V4d(0, this.y, 1, 0); }
  get oyii(): V4d { return new V4d(0, this.y, 1, 1); }
  get ooxx(): V4d { return new V4d(0, 0, this.x, this.x); }
  get ooxy(): V4d { return new V4d(0, 0, this.x, this.y); }
  get ooxo(): V4d { return new V4d(0, 0, this.x, 0); }
  get ooxi(): V4d { return new V4d(0, 0, this.x, 1); }
  get ooyx(): V4d { return new V4d(0, 0, this.y, this.x); }
  get ooyy(): V4d { return new V4d(0, 0, this.y, this.y); }
  get ooyo(): V4d { return new V4d(0, 0, this.y, 0); }
  get ooyi(): V4d { return new V4d(0, 0, this.y, 1); }
  get ooox(): V4d { return new V4d(0, 0, 0, this.x); }
  get oooy(): V4d { return new V4d(0, 0, 0, this.y); }
  get ooix(): V4d { return new V4d(0, 0, 1, this.x); }
  get ooiy(): V4d { return new V4d(0, 0, 1, this.y); }
  get oixx(): V4d { return new V4d(0, 1, this.x, this.x); }
  get oixy(): V4d { return new V4d(0, 1, this.x, this.y); }
  get oixo(): V4d { return new V4d(0, 1, this.x, 0); }
  get oixi(): V4d { return new V4d(0, 1, this.x, 1); }
  get oiyx(): V4d { return new V4d(0, 1, this.y, this.x); }
  get oiyy(): V4d { return new V4d(0, 1, this.y, this.y); }
  get oiyo(): V4d { return new V4d(0, 1, this.y, 0); }
  get oiyi(): V4d { return new V4d(0, 1, this.y, 1); }
  get oiox(): V4d { return new V4d(0, 1, 0, this.x); }
  get oioy(): V4d { return new V4d(0, 1, 0, this.y); }
  get oiix(): V4d { return new V4d(0, 1, 1, this.x); }
  get oiiy(): V4d { return new V4d(0, 1, 1, this.y); }
  get ixxx(): V4d { return new V4d(1, this.x, this.x, this.x); }
  get ixxy(): V4d { return new V4d(1, this.x, this.x, this.y); }
  get ixxo(): V4d { return new V4d(1, this.x, this.x, 0); }
  get ixxi(): V4d { return new V4d(1, this.x, this.x, 1); }
  get ixyx(): V4d { return new V4d(1, this.x, this.y, this.x); }
  get ixyy(): V4d { return new V4d(1, this.x, this.y, this.y); }
  get ixyo(): V4d { return new V4d(1, this.x, this.y, 0); }
  get ixyi(): V4d { return new V4d(1, this.x, this.y, 1); }
  get ixox(): V4d { return new V4d(1, this.x, 0, this.x); }
  get ixoy(): V4d { return new V4d(1, this.x, 0, this.y); }
  get ixoo(): V4d { return new V4d(1, this.x, 0, 0); }
  get ixoi(): V4d { return new V4d(1, this.x, 0, 1); }
  get ixix(): V4d { return new V4d(1, this.x, 1, this.x); }
  get ixiy(): V4d { return new V4d(1, this.x, 1, this.y); }
  get ixio(): V4d { return new V4d(1, this.x, 1, 0); }
  get ixii(): V4d { return new V4d(1, this.x, 1, 1); }
  get iyxx(): V4d { return new V4d(1, this.y, this.x, this.x); }
  get iyxy(): V4d { return new V4d(1, this.y, this.x, this.y); }
  get iyxo(): V4d { return new V4d(1, this.y, this.x, 0); }
  get iyxi(): V4d { return new V4d(1, this.y, this.x, 1); }
  get iyyx(): V4d { return new V4d(1, this.y, this.y, this.x); }
  get iyyy(): V4d { return new V4d(1, this.y, this.y, this.y); }
  get iyyo(): V4d { return new V4d(1, this.y, this.y, 0); }
  get iyyi(): V4d { return new V4d(1, this.y, this.y, 1); }
  get iyox(): V4d { return new V4d(1, this.y, 0, this.x); }
  get iyoy(): V4d { return new V4d(1, this.y, 0, this.y); }
  get iyoo(): V4d { return new V4d(1, this.y, 0, 0); }
  get iyoi(): V4d { return new V4d(1, this.y, 0, 1); }
  get iyix(): V4d { return new V4d(1, this.y, 1, this.x); }
  get iyiy(): V4d { return new V4d(1, this.y, 1, this.y); }
  get iyio(): V4d { return new V4d(1, this.y, 1, 0); }
  get iyii(): V4d { return new V4d(1, this.y, 1, 1); }
  get ioxx(): V4d { return new V4d(1, 0, this.x, this.x); }
  get ioxy(): V4d { return new V4d(1, 0, this.x, this.y); }
  get ioxo(): V4d { return new V4d(1, 0, this.x, 0); }
  get ioxi(): V4d { return new V4d(1, 0, this.x, 1); }
  get ioyx(): V4d { return new V4d(1, 0, this.y, this.x); }
  get ioyy(): V4d { return new V4d(1, 0, this.y, this.y); }
  get ioyo(): V4d { return new V4d(1, 0, this.y, 0); }
  get ioyi(): V4d { return new V4d(1, 0, this.y, 1); }
  get ioox(): V4d { return new V4d(1, 0, 0, this.x); }
  get iooy(): V4d { return new V4d(1, 0, 0, this.y); }
  get ioix(): V4d { return new V4d(1, 0, 1, this.x); }
  get ioiy(): V4d { return new V4d(1, 0, 1, this.y); }
  get iixx(): V4d { return new V4d(1, 1, this.x, this.x); }
  get iixy(): V4d { return new V4d(1, 1, this.x, this.y); }
  get iixo(): V4d { return new V4d(1, 1, this.x, 0); }
  get iixi(): V4d { return new V4d(1, 1, this.x, 1); }
  get iiyx(): V4d { return new V4d(1, 1, this.y, this.x); }
  get iiyy(): V4d { return new V4d(1, 1, this.y, this.y); }
  get iiyo(): V4d { return new V4d(1, 1, this.y, 0); }
  get iiyi(): V4d { return new V4d(1, 1, this.y, 1); }
  get iiox(): V4d { return new V4d(1, 1, 0, this.x); }
  get iioy(): V4d { return new V4d(1, 1, 0, this.y); }
  get iiix(): V4d { return new V4d(1, 1, 1, this.x); }
  get iiiy(): V4d { return new V4d(1, 1, 1, this.y); }
  get xxxn(): V4d { return new V4d(this.x, this.x, this.x, -1); }
  get xxyn(): V4d { return new V4d(this.x, this.x, this.y, -1); }
  get xxnx(): V4d { return new V4d(this.x, this.x, -1, this.x); }
  get xxny(): V4d { return new V4d(this.x, this.x, -1, this.y); }
  get xxnn(): V4d { return new V4d(this.x, this.x, -1, -1); }
  get xxno(): V4d { return new V4d(this.x, this.x, -1, 0); }
  get xxnp(): V4d { return new V4d(this.x, this.x, -1, 1); }
  get xxon(): V4d { return new V4d(this.x, this.x, 0, -1); }
  get xxpn(): V4d { return new V4d(this.x, this.x, 1, -1); }
  get xyxn(): V4d { return new V4d(this.x, this.y, this.x, -1); }
  get xyyn(): V4d { return new V4d(this.x, this.y, this.y, -1); }
  get xynx(): V4d { return new V4d(this.x, this.y, -1, this.x); }
  get xyny(): V4d { return new V4d(this.x, this.y, -1, this.y); }
  get xynn(): V4d { return new V4d(this.x, this.y, -1, -1); }
  get xyno(): V4d { return new V4d(this.x, this.y, -1, 0); }
  get xynp(): V4d { return new V4d(this.x, this.y, -1, 1); }
  get xyon(): V4d { return new V4d(this.x, this.y, 0, -1); }
  get xypn(): V4d { return new V4d(this.x, this.y, 1, -1); }
  get xnxx(): V4d { return new V4d(this.x, -1, this.x, this.x); }
  get xnxy(): V4d { return new V4d(this.x, -1, this.x, this.y); }
  get xnxn(): V4d { return new V4d(this.x, -1, this.x, -1); }
  get xnxo(): V4d { return new V4d(this.x, -1, this.x, 0); }
  get xnxp(): V4d { return new V4d(this.x, -1, this.x, 1); }
  get xnyx(): V4d { return new V4d(this.x, -1, this.y, this.x); }
  get xnyy(): V4d { return new V4d(this.x, -1, this.y, this.y); }
  get xnyn(): V4d { return new V4d(this.x, -1, this.y, -1); }
  get xnyo(): V4d { return new V4d(this.x, -1, this.y, 0); }
  get xnyp(): V4d { return new V4d(this.x, -1, this.y, 1); }
  get xnnx(): V4d { return new V4d(this.x, -1, -1, this.x); }
  get xnny(): V4d { return new V4d(this.x, -1, -1, this.y); }
  get xnnn(): V4d { return new V4d(this.x, -1, -1, -1); }
  get xnno(): V4d { return new V4d(this.x, -1, -1, 0); }
  get xnnp(): V4d { return new V4d(this.x, -1, -1, 1); }
  get xnox(): V4d { return new V4d(this.x, -1, 0, this.x); }
  get xnoy(): V4d { return new V4d(this.x, -1, 0, this.y); }
  get xnon(): V4d { return new V4d(this.x, -1, 0, -1); }
  get xnoo(): V4d { return new V4d(this.x, -1, 0, 0); }
  get xnop(): V4d { return new V4d(this.x, -1, 0, 1); }
  get xnpx(): V4d { return new V4d(this.x, -1, 1, this.x); }
  get xnpy(): V4d { return new V4d(this.x, -1, 1, this.y); }
  get xnpn(): V4d { return new V4d(this.x, -1, 1, -1); }
  get xnpo(): V4d { return new V4d(this.x, -1, 1, 0); }
  get xnpp(): V4d { return new V4d(this.x, -1, 1, 1); }
  get xoxn(): V4d { return new V4d(this.x, 0, this.x, -1); }
  get xoyn(): V4d { return new V4d(this.x, 0, this.y, -1); }
  get xonx(): V4d { return new V4d(this.x, 0, -1, this.x); }
  get xony(): V4d { return new V4d(this.x, 0, -1, this.y); }
  get xonn(): V4d { return new V4d(this.x, 0, -1, -1); }
  get xono(): V4d { return new V4d(this.x, 0, -1, 0); }
  get xonp(): V4d { return new V4d(this.x, 0, -1, 1); }
  get xoon(): V4d { return new V4d(this.x, 0, 0, -1); }
  get xopn(): V4d { return new V4d(this.x, 0, 1, -1); }
  get xpxn(): V4d { return new V4d(this.x, 1, this.x, -1); }
  get xpyn(): V4d { return new V4d(this.x, 1, this.y, -1); }
  get xpnx(): V4d { return new V4d(this.x, 1, -1, this.x); }
  get xpny(): V4d { return new V4d(this.x, 1, -1, this.y); }
  get xpnn(): V4d { return new V4d(this.x, 1, -1, -1); }
  get xpno(): V4d { return new V4d(this.x, 1, -1, 0); }
  get xpnp(): V4d { return new V4d(this.x, 1, -1, 1); }
  get xpon(): V4d { return new V4d(this.x, 1, 0, -1); }
  get xppn(): V4d { return new V4d(this.x, 1, 1, -1); }
  get yxxn(): V4d { return new V4d(this.y, this.x, this.x, -1); }
  get yxyn(): V4d { return new V4d(this.y, this.x, this.y, -1); }
  get yxnx(): V4d { return new V4d(this.y, this.x, -1, this.x); }
  get yxny(): V4d { return new V4d(this.y, this.x, -1, this.y); }
  get yxnn(): V4d { return new V4d(this.y, this.x, -1, -1); }
  get yxno(): V4d { return new V4d(this.y, this.x, -1, 0); }
  get yxnp(): V4d { return new V4d(this.y, this.x, -1, 1); }
  get yxon(): V4d { return new V4d(this.y, this.x, 0, -1); }
  get yxpn(): V4d { return new V4d(this.y, this.x, 1, -1); }
  get yyxn(): V4d { return new V4d(this.y, this.y, this.x, -1); }
  get yyyn(): V4d { return new V4d(this.y, this.y, this.y, -1); }
  get yynx(): V4d { return new V4d(this.y, this.y, -1, this.x); }
  get yyny(): V4d { return new V4d(this.y, this.y, -1, this.y); }
  get yynn(): V4d { return new V4d(this.y, this.y, -1, -1); }
  get yyno(): V4d { return new V4d(this.y, this.y, -1, 0); }
  get yynp(): V4d { return new V4d(this.y, this.y, -1, 1); }
  get yyon(): V4d { return new V4d(this.y, this.y, 0, -1); }
  get yypn(): V4d { return new V4d(this.y, this.y, 1, -1); }
  get ynxx(): V4d { return new V4d(this.y, -1, this.x, this.x); }
  get ynxy(): V4d { return new V4d(this.y, -1, this.x, this.y); }
  get ynxn(): V4d { return new V4d(this.y, -1, this.x, -1); }
  get ynxo(): V4d { return new V4d(this.y, -1, this.x, 0); }
  get ynxp(): V4d { return new V4d(this.y, -1, this.x, 1); }
  get ynyx(): V4d { return new V4d(this.y, -1, this.y, this.x); }
  get ynyy(): V4d { return new V4d(this.y, -1, this.y, this.y); }
  get ynyn(): V4d { return new V4d(this.y, -1, this.y, -1); }
  get ynyo(): V4d { return new V4d(this.y, -1, this.y, 0); }
  get ynyp(): V4d { return new V4d(this.y, -1, this.y, 1); }
  get ynnx(): V4d { return new V4d(this.y, -1, -1, this.x); }
  get ynny(): V4d { return new V4d(this.y, -1, -1, this.y); }
  get ynnn(): V4d { return new V4d(this.y, -1, -1, -1); }
  get ynno(): V4d { return new V4d(this.y, -1, -1, 0); }
  get ynnp(): V4d { return new V4d(this.y, -1, -1, 1); }
  get ynox(): V4d { return new V4d(this.y, -1, 0, this.x); }
  get ynoy(): V4d { return new V4d(this.y, -1, 0, this.y); }
  get ynon(): V4d { return new V4d(this.y, -1, 0, -1); }
  get ynoo(): V4d { return new V4d(this.y, -1, 0, 0); }
  get ynop(): V4d { return new V4d(this.y, -1, 0, 1); }
  get ynpx(): V4d { return new V4d(this.y, -1, 1, this.x); }
  get ynpy(): V4d { return new V4d(this.y, -1, 1, this.y); }
  get ynpn(): V4d { return new V4d(this.y, -1, 1, -1); }
  get ynpo(): V4d { return new V4d(this.y, -1, 1, 0); }
  get ynpp(): V4d { return new V4d(this.y, -1, 1, 1); }
  get yoxn(): V4d { return new V4d(this.y, 0, this.x, -1); }
  get yoyn(): V4d { return new V4d(this.y, 0, this.y, -1); }
  get yonx(): V4d { return new V4d(this.y, 0, -1, this.x); }
  get yony(): V4d { return new V4d(this.y, 0, -1, this.y); }
  get yonn(): V4d { return new V4d(this.y, 0, -1, -1); }
  get yono(): V4d { return new V4d(this.y, 0, -1, 0); }
  get yonp(): V4d { return new V4d(this.y, 0, -1, 1); }
  get yoon(): V4d { return new V4d(this.y, 0, 0, -1); }
  get yopn(): V4d { return new V4d(this.y, 0, 1, -1); }
  get ypxn(): V4d { return new V4d(this.y, 1, this.x, -1); }
  get ypyn(): V4d { return new V4d(this.y, 1, this.y, -1); }
  get ypnx(): V4d { return new V4d(this.y, 1, -1, this.x); }
  get ypny(): V4d { return new V4d(this.y, 1, -1, this.y); }
  get ypnn(): V4d { return new V4d(this.y, 1, -1, -1); }
  get ypno(): V4d { return new V4d(this.y, 1, -1, 0); }
  get ypnp(): V4d { return new V4d(this.y, 1, -1, 1); }
  get ypon(): V4d { return new V4d(this.y, 1, 0, -1); }
  get yppn(): V4d { return new V4d(this.y, 1, 1, -1); }
  get nxxx(): V4d { return new V4d(-1, this.x, this.x, this.x); }
  get nxxy(): V4d { return new V4d(-1, this.x, this.x, this.y); }
  get nxxn(): V4d { return new V4d(-1, this.x, this.x, -1); }
  get nxxo(): V4d { return new V4d(-1, this.x, this.x, 0); }
  get nxxp(): V4d { return new V4d(-1, this.x, this.x, 1); }
  get nxyx(): V4d { return new V4d(-1, this.x, this.y, this.x); }
  get nxyy(): V4d { return new V4d(-1, this.x, this.y, this.y); }
  get nxyn(): V4d { return new V4d(-1, this.x, this.y, -1); }
  get nxyo(): V4d { return new V4d(-1, this.x, this.y, 0); }
  get nxyp(): V4d { return new V4d(-1, this.x, this.y, 1); }
  get nxnx(): V4d { return new V4d(-1, this.x, -1, this.x); }
  get nxny(): V4d { return new V4d(-1, this.x, -1, this.y); }
  get nxnn(): V4d { return new V4d(-1, this.x, -1, -1); }
  get nxno(): V4d { return new V4d(-1, this.x, -1, 0); }
  get nxnp(): V4d { return new V4d(-1, this.x, -1, 1); }
  get nxox(): V4d { return new V4d(-1, this.x, 0, this.x); }
  get nxoy(): V4d { return new V4d(-1, this.x, 0, this.y); }
  get nxon(): V4d { return new V4d(-1, this.x, 0, -1); }
  get nxoo(): V4d { return new V4d(-1, this.x, 0, 0); }
  get nxop(): V4d { return new V4d(-1, this.x, 0, 1); }
  get nxpx(): V4d { return new V4d(-1, this.x, 1, this.x); }
  get nxpy(): V4d { return new V4d(-1, this.x, 1, this.y); }
  get nxpn(): V4d { return new V4d(-1, this.x, 1, -1); }
  get nxpo(): V4d { return new V4d(-1, this.x, 1, 0); }
  get nxpp(): V4d { return new V4d(-1, this.x, 1, 1); }
  get nyxx(): V4d { return new V4d(-1, this.y, this.x, this.x); }
  get nyxy(): V4d { return new V4d(-1, this.y, this.x, this.y); }
  get nyxn(): V4d { return new V4d(-1, this.y, this.x, -1); }
  get nyxo(): V4d { return new V4d(-1, this.y, this.x, 0); }
  get nyxp(): V4d { return new V4d(-1, this.y, this.x, 1); }
  get nyyx(): V4d { return new V4d(-1, this.y, this.y, this.x); }
  get nyyy(): V4d { return new V4d(-1, this.y, this.y, this.y); }
  get nyyn(): V4d { return new V4d(-1, this.y, this.y, -1); }
  get nyyo(): V4d { return new V4d(-1, this.y, this.y, 0); }
  get nyyp(): V4d { return new V4d(-1, this.y, this.y, 1); }
  get nynx(): V4d { return new V4d(-1, this.y, -1, this.x); }
  get nyny(): V4d { return new V4d(-1, this.y, -1, this.y); }
  get nynn(): V4d { return new V4d(-1, this.y, -1, -1); }
  get nyno(): V4d { return new V4d(-1, this.y, -1, 0); }
  get nynp(): V4d { return new V4d(-1, this.y, -1, 1); }
  get nyox(): V4d { return new V4d(-1, this.y, 0, this.x); }
  get nyoy(): V4d { return new V4d(-1, this.y, 0, this.y); }
  get nyon(): V4d { return new V4d(-1, this.y, 0, -1); }
  get nyoo(): V4d { return new V4d(-1, this.y, 0, 0); }
  get nyop(): V4d { return new V4d(-1, this.y, 0, 1); }
  get nypx(): V4d { return new V4d(-1, this.y, 1, this.x); }
  get nypy(): V4d { return new V4d(-1, this.y, 1, this.y); }
  get nypn(): V4d { return new V4d(-1, this.y, 1, -1); }
  get nypo(): V4d { return new V4d(-1, this.y, 1, 0); }
  get nypp(): V4d { return new V4d(-1, this.y, 1, 1); }
  get nnxx(): V4d { return new V4d(-1, -1, this.x, this.x); }
  get nnxy(): V4d { return new V4d(-1, -1, this.x, this.y); }
  get nnxn(): V4d { return new V4d(-1, -1, this.x, -1); }
  get nnxo(): V4d { return new V4d(-1, -1, this.x, 0); }
  get nnxp(): V4d { return new V4d(-1, -1, this.x, 1); }
  get nnyx(): V4d { return new V4d(-1, -1, this.y, this.x); }
  get nnyy(): V4d { return new V4d(-1, -1, this.y, this.y); }
  get nnyn(): V4d { return new V4d(-1, -1, this.y, -1); }
  get nnyo(): V4d { return new V4d(-1, -1, this.y, 0); }
  get nnyp(): V4d { return new V4d(-1, -1, this.y, 1); }
  get nnnx(): V4d { return new V4d(-1, -1, -1, this.x); }
  get nnny(): V4d { return new V4d(-1, -1, -1, this.y); }
  get nnox(): V4d { return new V4d(-1, -1, 0, this.x); }
  get nnoy(): V4d { return new V4d(-1, -1, 0, this.y); }
  get nnpx(): V4d { return new V4d(-1, -1, 1, this.x); }
  get nnpy(): V4d { return new V4d(-1, -1, 1, this.y); }
  get noxx(): V4d { return new V4d(-1, 0, this.x, this.x); }
  get noxy(): V4d { return new V4d(-1, 0, this.x, this.y); }
  get noxn(): V4d { return new V4d(-1, 0, this.x, -1); }
  get noxo(): V4d { return new V4d(-1, 0, this.x, 0); }
  get noxp(): V4d { return new V4d(-1, 0, this.x, 1); }
  get noyx(): V4d { return new V4d(-1, 0, this.y, this.x); }
  get noyy(): V4d { return new V4d(-1, 0, this.y, this.y); }
  get noyn(): V4d { return new V4d(-1, 0, this.y, -1); }
  get noyo(): V4d { return new V4d(-1, 0, this.y, 0); }
  get noyp(): V4d { return new V4d(-1, 0, this.y, 1); }
  get nonx(): V4d { return new V4d(-1, 0, -1, this.x); }
  get nony(): V4d { return new V4d(-1, 0, -1, this.y); }
  get noox(): V4d { return new V4d(-1, 0, 0, this.x); }
  get nooy(): V4d { return new V4d(-1, 0, 0, this.y); }
  get nopx(): V4d { return new V4d(-1, 0, 1, this.x); }
  get nopy(): V4d { return new V4d(-1, 0, 1, this.y); }
  get npxx(): V4d { return new V4d(-1, 1, this.x, this.x); }
  get npxy(): V4d { return new V4d(-1, 1, this.x, this.y); }
  get npxn(): V4d { return new V4d(-1, 1, this.x, -1); }
  get npxo(): V4d { return new V4d(-1, 1, this.x, 0); }
  get npxp(): V4d { return new V4d(-1, 1, this.x, 1); }
  get npyx(): V4d { return new V4d(-1, 1, this.y, this.x); }
  get npyy(): V4d { return new V4d(-1, 1, this.y, this.y); }
  get npyn(): V4d { return new V4d(-1, 1, this.y, -1); }
  get npyo(): V4d { return new V4d(-1, 1, this.y, 0); }
  get npyp(): V4d { return new V4d(-1, 1, this.y, 1); }
  get npnx(): V4d { return new V4d(-1, 1, -1, this.x); }
  get npny(): V4d { return new V4d(-1, 1, -1, this.y); }
  get npox(): V4d { return new V4d(-1, 1, 0, this.x); }
  get npoy(): V4d { return new V4d(-1, 1, 0, this.y); }
  get nppx(): V4d { return new V4d(-1, 1, 1, this.x); }
  get nppy(): V4d { return new V4d(-1, 1, 1, this.y); }
  get oxxn(): V4d { return new V4d(0, this.x, this.x, -1); }
  get oxyn(): V4d { return new V4d(0, this.x, this.y, -1); }
  get oxnx(): V4d { return new V4d(0, this.x, -1, this.x); }
  get oxny(): V4d { return new V4d(0, this.x, -1, this.y); }
  get oxnn(): V4d { return new V4d(0, this.x, -1, -1); }
  get oxno(): V4d { return new V4d(0, this.x, -1, 0); }
  get oxnp(): V4d { return new V4d(0, this.x, -1, 1); }
  get oxon(): V4d { return new V4d(0, this.x, 0, -1); }
  get oxpn(): V4d { return new V4d(0, this.x, 1, -1); }
  get oyxn(): V4d { return new V4d(0, this.y, this.x, -1); }
  get oyyn(): V4d { return new V4d(0, this.y, this.y, -1); }
  get oynx(): V4d { return new V4d(0, this.y, -1, this.x); }
  get oyny(): V4d { return new V4d(0, this.y, -1, this.y); }
  get oynn(): V4d { return new V4d(0, this.y, -1, -1); }
  get oyno(): V4d { return new V4d(0, this.y, -1, 0); }
  get oynp(): V4d { return new V4d(0, this.y, -1, 1); }
  get oyon(): V4d { return new V4d(0, this.y, 0, -1); }
  get oypn(): V4d { return new V4d(0, this.y, 1, -1); }
  get onxx(): V4d { return new V4d(0, -1, this.x, this.x); }
  get onxy(): V4d { return new V4d(0, -1, this.x, this.y); }
  get onxn(): V4d { return new V4d(0, -1, this.x, -1); }
  get onxo(): V4d { return new V4d(0, -1, this.x, 0); }
  get onxp(): V4d { return new V4d(0, -1, this.x, 1); }
  get onyx(): V4d { return new V4d(0, -1, this.y, this.x); }
  get onyy(): V4d { return new V4d(0, -1, this.y, this.y); }
  get onyn(): V4d { return new V4d(0, -1, this.y, -1); }
  get onyo(): V4d { return new V4d(0, -1, this.y, 0); }
  get onyp(): V4d { return new V4d(0, -1, this.y, 1); }
  get onnx(): V4d { return new V4d(0, -1, -1, this.x); }
  get onny(): V4d { return new V4d(0, -1, -1, this.y); }
  get onox(): V4d { return new V4d(0, -1, 0, this.x); }
  get onoy(): V4d { return new V4d(0, -1, 0, this.y); }
  get onpx(): V4d { return new V4d(0, -1, 1, this.x); }
  get onpy(): V4d { return new V4d(0, -1, 1, this.y); }
  get ooxn(): V4d { return new V4d(0, 0, this.x, -1); }
  get ooyn(): V4d { return new V4d(0, 0, this.y, -1); }
  get oonx(): V4d { return new V4d(0, 0, -1, this.x); }
  get oony(): V4d { return new V4d(0, 0, -1, this.y); }
  get opxn(): V4d { return new V4d(0, 1, this.x, -1); }
  get opyn(): V4d { return new V4d(0, 1, this.y, -1); }
  get opnx(): V4d { return new V4d(0, 1, -1, this.x); }
  get opny(): V4d { return new V4d(0, 1, -1, this.y); }
  get pxxn(): V4d { return new V4d(1, this.x, this.x, -1); }
  get pxyn(): V4d { return new V4d(1, this.x, this.y, -1); }
  get pxnx(): V4d { return new V4d(1, this.x, -1, this.x); }
  get pxny(): V4d { return new V4d(1, this.x, -1, this.y); }
  get pxnn(): V4d { return new V4d(1, this.x, -1, -1); }
  get pxno(): V4d { return new V4d(1, this.x, -1, 0); }
  get pxnp(): V4d { return new V4d(1, this.x, -1, 1); }
  get pxon(): V4d { return new V4d(1, this.x, 0, -1); }
  get pxpn(): V4d { return new V4d(1, this.x, 1, -1); }
  get pyxn(): V4d { return new V4d(1, this.y, this.x, -1); }
  get pyyn(): V4d { return new V4d(1, this.y, this.y, -1); }
  get pynx(): V4d { return new V4d(1, this.y, -1, this.x); }
  get pyny(): V4d { return new V4d(1, this.y, -1, this.y); }
  get pynn(): V4d { return new V4d(1, this.y, -1, -1); }
  get pyno(): V4d { return new V4d(1, this.y, -1, 0); }
  get pynp(): V4d { return new V4d(1, this.y, -1, 1); }
  get pyon(): V4d { return new V4d(1, this.y, 0, -1); }
  get pypn(): V4d { return new V4d(1, this.y, 1, -1); }
  get pnxx(): V4d { return new V4d(1, -1, this.x, this.x); }
  get pnxy(): V4d { return new V4d(1, -1, this.x, this.y); }
  get pnxn(): V4d { return new V4d(1, -1, this.x, -1); }
  get pnxo(): V4d { return new V4d(1, -1, this.x, 0); }
  get pnxp(): V4d { return new V4d(1, -1, this.x, 1); }
  get pnyx(): V4d { return new V4d(1, -1, this.y, this.x); }
  get pnyy(): V4d { return new V4d(1, -1, this.y, this.y); }
  get pnyn(): V4d { return new V4d(1, -1, this.y, -1); }
  get pnyo(): V4d { return new V4d(1, -1, this.y, 0); }
  get pnyp(): V4d { return new V4d(1, -1, this.y, 1); }
  get pnnx(): V4d { return new V4d(1, -1, -1, this.x); }
  get pnny(): V4d { return new V4d(1, -1, -1, this.y); }
  get pnox(): V4d { return new V4d(1, -1, 0, this.x); }
  get pnoy(): V4d { return new V4d(1, -1, 0, this.y); }
  get pnpx(): V4d { return new V4d(1, -1, 1, this.x); }
  get pnpy(): V4d { return new V4d(1, -1, 1, this.y); }
  get poxn(): V4d { return new V4d(1, 0, this.x, -1); }
  get poyn(): V4d { return new V4d(1, 0, this.y, -1); }
  get ponx(): V4d { return new V4d(1, 0, -1, this.x); }
  get pony(): V4d { return new V4d(1, 0, -1, this.y); }
  get ppxn(): V4d { return new V4d(1, 1, this.x, -1); }
  get ppyn(): V4d { return new V4d(1, 1, this.y, -1); }
  get ppnx(): V4d { return new V4d(1, 1, -1, this.x); }
  get ppny(): V4d { return new V4d(1, 1, -1, this.y); }
  static get oo(): V2d { return new V2d(0, 0); }
  static get oi(): V2d { return new V2d(0, 1); }
  static get io(): V2d { return new V2d(1, 0); }
  static get ii(): V2d { return new V2d(1, 1); }
  static get nn(): V2d { return new V2d(-1, -1); }
  static get no(): V2d { return new V2d(-1, 0); }
  static get np(): V2d { return new V2d(-1, 1); }
  static get on(): V2d { return new V2d(0, -1); }
  static get pn(): V2d { return new V2d(1, -1); }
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
  get normalized(): V2d { return ((l) => { if (l === 0) return new V2d(0, 0); const s = 1 / l; return new V2d(this.x * s, this.y * s); })(Math.sqrt(this.x * this.x + this.y * this.y)); }
  reciprocal(): V2d { return new V2d((1 / this.x), (1 / this.y)); }
  get size2d(): V2d { return this; }
  get dim(): number { return 2; }
  static get dimension(): number { return 2; }
  toV2i(): V2i { return new V2i(Math.trunc(this.x), Math.trunc(this.y)); }
  toV2l(): V2l { return new V2l(this.x, this.y); }
  toV2f(): V2f { return new V2f(Math.fround(this.x), Math.fround(this.y)); }
  toV3i(): V3i { return new V3i(Math.trunc(this.x), Math.trunc(this.y), 0); }
  toV3l(): V3l { return new V3l(this.x, this.y, 0); }
  toV3f(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 0); }
  toV3d(): V3d { return new V3d(this.x, this.y, 0); }
  toV4i(): V4i { return new V4i(Math.trunc(this.x), Math.trunc(this.y), 0, 0); }
  toV4l(): V4l { return new V4l(this.x, this.y, 0, 0); }
  toV4f(): V4f { return new V4f(Math.fround(this.x), Math.fround(this.y), 0, 0); }
  toV4d(): V4d { return new V4d(this.x, this.y, 0, 0); }
  toFloorV2l(): V2l { return new V2l(Math.floor(this.x), Math.floor(this.y)); }
  toCeilingV2l(): V2l { return new V2l(Math.ceil(this.x), Math.ceil(this.y)); }
  toV3iHomo(): V3i { return new V3i(this.x, this.y, 1); }
  toV3lHomo(): V3l { return new V3l(this.x, this.y, 1); }
  toV3fHomo(): V3f { return new V3f(Math.fround(this.x), Math.fround(this.y), 1); }
  toV3dHomo(): V3d { return new V3d(this.x, this.y, 1); }
  static fromV2i(v: V2i): V2d { return new V2d(v); }
  static fromV2ui(v: V2ui): V2d { return new V2d(v); }
  static fromV2l(v: V2l): V2d { return new V2d(v); }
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
  getValueAt(index: number): number { return this._data[index]!; }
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
  floatToBits(): V2l { return new V2l(F.doubleToBits(this.x), F.doubleToBits(this.y)); }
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
    { const own = p.lerp; p.lerp = function (this: V2d, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array), at = (v: any, i: number) => Number(v._data[i]); return new C((whole ? F.roundHalfEven(F.lerpOf(this.x, at(a, 0), at(b, 0))) : F.lerpOf(this.x, at(a, 0), at(b, 0))), (whole ? F.roundHalfEven(F.lerpOf(this.y, at(a, 1), at(b, 1))) : F.lerpOf(this.y, at(a, 1), at(b, 1)))); }; }
    { const own = p.equals; p.equals = function (this: V2d, o: unknown) { return typeof o === "number" ? this.x === o && this.y === o : own.call(this, o); }; }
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

