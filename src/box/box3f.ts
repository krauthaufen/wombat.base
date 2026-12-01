// Box3f — 3D axis-aligned bounding box, float32 components.
//
// Backed by a `Float32Array(6)` flat-storing
// `[min.x, min.y, min.z, max.x, max.y, max.z]`. Empty sentinel:
// `[+Inf]*3 + [-Inf]*3` (F# convention).
//
// Boxes do NOT carry the math operator brand.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V3f } from "../vector/v3f.js";
import type { Box3d } from "../box/box3d.js";
import type { Box3i } from "../box/box3i.js";
// <generated imports>
import { Range1f } from "../box/range1f.js";
import { Box2f } from "../box/box2f.js";
import { Sphere3f } from "../geometry/sphere3f.js";
import type { M44f } from "../matrix/m44f.js";
// </generated imports>

const F32_BYTES = 4;
const COMPONENT_COUNT = 6;
const BYTES = COMPONENT_COUNT * F32_BYTES;

export class Box3f {
  /** @internal */
  readonly _data: Float32Array;

  /**
   * The numbers of min then max, and Aardvark.Base's other forms: a point, min and max, three or four points (their
   * bounds), a box (a copy, also of another scalar type), two to four boxes (their union), a range per axis, an array
   * or iterable of points or boxes (optionally `start`, `count`).
   */
  constructor();
  constructor(minX: number, minY?: number, minZ?: number, maxX?: number, maxY?: number, maxZ?: number);
  constructor(p0: V3f, p1?: V3f, p2?: V3f, p3?: V3f);
  constructor(b0: Box3d | Box3f | Box3i, b1?: Box3f, b2?: Box3f, b3?: Box3f);
  constructor(rangeX: Range1f, rangeY: Range1f, rangeZ: Range1f);
  constructor(items: Iterable<V3f | Box3f>, start?: number, count?: number);
  constructor(a?: any, b?: any, c?: any, d?: any, e?: any, f?: any) {
    this._data = new Float32Array(6);
    if (a === undefined || typeof a === "number") { this._data[0] = a ?? 0; this._data[1] = b ?? 0; this._data[2] = c ?? 0; this._data[3] = d ?? 0; this._data[4] = e ?? 0; this._data[5] = f ?? 0; }
    else Box3f._init(this._data, arguments);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): Box3f {
    const b = Object.create(Box3f.prototype) as { _data: Float32Array };
    b._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return b as Box3f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  static get empty(): Box3f {
    return new Box3f(Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity);
  }

  static fromMinMax(min: V3f, max: V3f): Box3f {
    return new Box3f(min.x, min.y, min.z, max.x, max.y, max.z);
  }

  static fromCenterRadius(center: V3f, radius: number): Box3f {
    return new Box3f(
      center.x - radius, center.y - radius, center.z - radius,
      center.x + radius, center.y + radius, center.z + radius,
    );
  }


  static fromBoxes(boxes: Iterable<Box3f>): Box3f {
    let mnx = Infinity, mny = Infinity, mnz = Infinity;
    let mxx = -Infinity, mxy = -Infinity, mxz = -Infinity;
    for (const b of boxes) {
      if (b._data[0]! < mnx) mnx = b._data[0]!;
      if (b._data[1]! < mny) mny = b._data[1]!;
      if (b._data[2]! < mnz) mnz = b._data[2]!;
      if (b._data[3]! > mxx) mxx = b._data[3]!;
      if (b._data[4]! > mxy) mxy = b._data[4]!;
      if (b._data[5]! > mxz) mxz = b._data[5]!;
    }
    return new Box3f(mnx, mny, mnz, mxx, mxy, mxz);
  }

  get min(): V3f { return new V3f(this._data[0]!, this._data[1]!, this._data[2]!); }
  set min(v: V3f) { this._data[0] = v.x; this._data[1] = v.y; this._data[2] = v.z; }
  get max(): V3f { return new V3f(this._data[3]!, this._data[4]!, this._data[5]!); }
  set max(v: V3f) { this._data[3] = v.x; this._data[4] = v.y; this._data[5] = v.z; }

  /** As Aardvark.Base: no extent along some axis (min >= max), so a flat box or a point is empty too. Use isInvalid() for min > max. */
  isEmpty(): boolean { return this._data[0]! >= this._data[3]! || this._data[1]! >= this._data[4]! || this._data[2]! >= this._data[5]!; }
  /** As Aardvark.Base: min <= max along every axis. */
  isValid(): boolean { return this._data[0]! <= this._data[3]! && this._data[1]! <= this._data[4]! && this._data[2]! <= this._data[5]!; }

  size(): V3f {
    return new V3f(
      this._data[3]! - this._data[0]!,
      this._data[4]! - this._data[1]!,
      this._data[5]! - this._data[2]!,
    );
  }
  center(): V3f {
    return new V3f(
      (this._data[0]! + this._data[3]!) / 2,
      (this._data[1]! + this._data[4]!) / 2,
      (this._data[2]! + this._data[5]!) / 2,
    );
  }
  extents(): V3f { return this.size(); }

  volume(): number {
    const sx = this._data[3]! - this._data[0]!;
    const sy = this._data[4]! - this._data[1]!;
    const sz = this._data[5]! - this._data[2]!;
    return sx * sy * sz;
  }

  surfaceArea(): number {
    const sx = this._data[3]! - this._data[0]!;
    const sy = this._data[4]! - this._data[1]!;
    const sz = this._data[5]! - this._data[2]!;
    return 2 * (sx * sy + sy * sz + sz * sx);
  }



  extend(p: V3f | Box3f): Box3f {
    if (p instanceof Box3f) {
      return new Box3f(
        Math.min(this._data[0]!, p._data[0]!),
        Math.min(this._data[1]!, p._data[1]!),
        Math.min(this._data[2]!, p._data[2]!),
        Math.max(this._data[3]!, p._data[3]!),
        Math.max(this._data[4]!, p._data[4]!),
        Math.max(this._data[5]!, p._data[5]!),
      );
    }
    return new Box3f(
      Math.min(this._data[0]!, p.x),
      Math.min(this._data[1]!, p.y),
      Math.min(this._data[2]!, p.z),
      Math.max(this._data[3]!, p.x),
      Math.max(this._data[4]!, p.y),
      Math.max(this._data[5]!, p.z),
    );
  }

  intersection(other: Box3f): Box3f {
    return new Box3f(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.max(this._data[2]!, other._data[2]!),
      Math.min(this._data[3]!, other._data[3]!),
      Math.min(this._data[4]!, other._data[4]!),
      Math.min(this._data[5]!, other._data[5]!),
    );
  }

  union(other: Box3f): Box3f { return this.extend(other); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Box3f)) return false;
    for (let i = 0; i < 6; i++) {
      if (this._data[i] !== other._data[i]) return false;
    }
    return true;
  }

  approxEqual(other: Box3f, eps: number): boolean {
    for (let i = 0; i < 6; i++) {
      if (Math.abs(this._data[i]! - other._data[i]!) > eps) return false;
    }
    return true;
  }

  getHashCode(): number {
    let h = hashNumber(this._data[0]!);
    for (let i = 1; i < 6; i++) {
      h = combineHash(h, hashNumber(this._data[i]!));
    }
    return h;
  }

  toString(): string {
    return `Box3f([${this._data[0]}, ${this._data[1]}, ${this._data[2]}], [${this._data[3]}, ${this._data[4]}, ${this._data[5]}])`;
  }

  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; i < 6; i++) yield this._data[i]!;
  }
  // <generated by tools/mirror/gen-boxes.mjs: do not edit>
  /** @internal Aardvark.Base's constructors: points (one; min and max; three or four to bound), boxes (a copy, also of another scalar type; two to four to unite), a range per axis, points or boxes (all, or `count` from `start`). */
  static _init(d: { [i: number]: number }, a: ArrayLike<any>): void {
    const a0 = a[0];
    let len = a.length; while (len > 1 && a[len - 1] === undefined) len--;
    if (typeof a0.x === "number") {
      if (len === 2) { const p = a[1]; d[0] = a0.x; d[3] = p.x; d[1] = a0.y; d[4] = p.y; d[2] = a0.z; d[5] = p.z; return; }
      d[0] = d[3] = a0.x; d[1] = d[4] = a0.y; d[2] = d[5] = a0.z;
      for (let i = 1; i < len; i++) { const p = a[i]; if (p.x < d[0]!) d[0] = p.x; if (p.x > d[3]!) d[3] = p.x; if (p.y < d[1]!) d[1] = p.y; if (p.y > d[4]!) d[4] = p.y; if (p.z < d[2]!) d[2] = p.z; if (p.z > d[5]!) d[5] = p.z; }
      return;
    }
    if (typeof a0.min === "number") { d[0] = a[0].min; d[3] = a[0].max; d[1] = a[1].min; d[4] = a[1].max; d[2] = a[2].min; d[5] = a[2].max; return; }
    if (a0._data !== undefined && typeof a0.min === "object") {
      for (let k = 0; k < 6; k++) d[k] = a0._data[k];
      for (let i = 1; i < len; i++) { const b = a[i]._data; for (let k = 0; k < 3; k++) { if (b[k] < d[k]!) d[k] = b[k]; if (b[k + 3] > d[k + 3]!) d[k + 3] = b[k + 3]; } }
      return;
    }
    d[0] = 3.402820018375656e+38; d[3] = -3.402820018375656e+38; d[1] = 3.402820018375656e+38; d[4] = -3.402820018375656e+38; d[2] = 3.402820018375656e+38; d[5] = -3.402820018375656e+38;
    const extend = (p: any): void => {
      if (typeof p.x === "number") { if (p.x < d[0]!) d[0] = p.x; if (p.x > d[3]!) d[3] = p.x; if (p.y < d[1]!) d[1] = p.y; if (p.y > d[4]!) d[4] = p.y; if (p.z < d[2]!) d[2] = p.z; if (p.z > d[5]!) d[5] = p.z; }
      else { const b = p._data; for (let k = 0; k < 3; k++) { if (b[k] < d[k]!) d[k] = b[k]; if (b[k + 3] > d[k + 3]!) d[k + 3] = b[k + 3]; } }
    };
    if (len >= 3) { const start = a[1] as number, count = a[2] as number; for (let i = start; i < start + count; i++) extend(a0[i]); }
    else for (const p of a0) extend(p);
  }
  /** @internal */
  _set(o: Box3f): void { const d = this._data, s = o._data; for (let i = 0; i < 6; i++) d[i] = s[i]!; }
  /** Aardvark.Base's invalid box: min above max at the largest parseable values. */
  static get invalid(): Box3f { return new Box3f(3.402820018375656e+38, 3.402820018375656e+38, 3.402820018375656e+38, -3.402820018375656e+38, -3.402820018375656e+38, -3.402820018375656e+38); }
  static get infinite(): Box3f { return new Box3f(-3.402820018375656e+38, -3.402820018375656e+38, -3.402820018375656e+38, 3.402820018375656e+38, 3.402820018375656e+38, 3.402820018375656e+38); }
  get ooo(): V3f { const d = this._data; return new V3f(d[0]!, d[1]!, d[2]!); }
  get ooi(): V3f { const d = this._data; return new V3f(d[0]!, d[1]!, d[5]!); }
  get oio(): V3f { const d = this._data; return new V3f(d[0]!, d[4]!, d[2]!); }
  get oii(): V3f { const d = this._data; return new V3f(d[0]!, d[4]!, d[5]!); }
  get ioo(): V3f { const d = this._data; return new V3f(d[3]!, d[1]!, d[2]!); }
  get ioi(): V3f { const d = this._data; return new V3f(d[3]!, d[1]!, d[5]!); }
  get iio(): V3f { const d = this._data; return new V3f(d[3]!, d[4]!, d[2]!); }
  get iii(): V3f { const d = this._data; return new V3f(d[3]!, d[4]!, d[5]!); }
  get xy(): Box2f { const d = this._data; return new Box2f(d[0]!, d[1]!, d[3]!, d[4]!); }
  get xz(): Box2f { const d = this._data; return new Box2f(d[0]!, d[2]!, d[3]!, d[5]!); }
  get yx(): Box2f { const d = this._data; return new Box2f(d[1]!, d[0]!, d[4]!, d[3]!); }
  get yz(): Box2f { const d = this._data; return new Box2f(d[1]!, d[2]!, d[4]!, d[5]!); }
  get zx(): Box2f { const d = this._data; return new Box2f(d[2]!, d[0]!, d[5]!, d[3]!); }
  get zy(): Box2f { const d = this._data; return new Box2f(d[2]!, d[1]!, d[5]!, d[4]!); }
  static get unit(): Box3f { return new Box3f(0, 0, 0, 1, 1, 1); }
  /** @internal */
  static _size(a: any, b?: number): V3f { return typeof a.x === "number" ? a : a.size3f(); }
  static fromSize(size: V3f | { size3f(): V3f }): Box3f { const s = Box3f._size(size); return new Box3f(0, 0, 0, s.x, s.y, s.z); }
  static fromMinAndSize(min: V3f, size: V3f | { size3f(): V3f }): Box3f { const s = Box3f._size(size); return new Box3f(min.x, min.y, min.z, min.x + s.x, min.y + s.y, min.z + s.z); }
  static fromCenterAndSize(center: V3f, size: V3f | { size3f(): V3f }): Box3f { const s = Box3f._size(size); return new Box3f(center.x - s.x / 2, center.y - s.y / 2, center.z - s.z / 2, center.x + s.x / 2, center.y + s.y / 2, center.z + s.z / 2); }
  /** The box around the points of an iterable (the empty box for none), or around two points. */
  static fromPoints(points: Iterable<V3f> | V3f, p1?: V3f): Box3f {
    if (p1 !== undefined) { const p0 = points as V3f; return new Box3f(p0.x < p1.x ? p0.x : p1.x, p0.y < p1.y ? p0.y : p1.y, p0.z < p1.z ? p0.z : p1.z, p0.x > p1.x ? p0.x : p1.x, p0.y > p1.y ? p0.y : p1.y, p0.z > p1.z ? p0.z : p1.z); }
    const r = Box3f.empty, d = r._data;
    for (const p of points as Iterable<V3f>) { if (p.x < d[0]!) d[0] = p.x; if (p.x > d[3]!) d[3] = p.x; if (p.y < d[1]!) d[1] = p.y; if (p.y > d[4]!) d[4] = p.y; if (p.z < d[2]!) d[2] = p.z; if (p.z > d[5]!) d[5] = p.z; }
    return r;
  }
  isNonEmpty(): boolean { return !this.isEmpty(); }
  isInvalid(): boolean { const d = this._data; return d[0]! > d[3]! || d[1]! > d[4]! || d[2]! > d[5]! || Number.isNaN(d[0]!) || Number.isNaN(d[1]!) || Number.isNaN(d[2]!) || Number.isNaN(d[3]!) || Number.isNaN(d[4]!) || Number.isNaN(d[5]!); }
  isInfinite(): boolean { const d = this._data; return d[0]! === -3.402820018375656e+38 && d[3]! === 3.402820018375656e+38 && d[1]! === -3.402820018375656e+38 && d[4]! === 3.402820018375656e+38 && d[2]! === -3.402820018375656e+38 && d[5]! === 3.402820018375656e+38; }
  sizeX(): number { const d = this._data; return Math.fround(d[3]! - d[0]!); }
  rangeX(): Range1f { const d = this._data; return new Range1f(d[0]!, d[3]!); }
  x(): Range1f { const d = this._data; return new Range1f(d[0]!, d[3]!); }
  sizeY(): number { const d = this._data; return Math.fround(d[4]! - d[1]!); }
  rangeY(): Range1f { const d = this._data; return new Range1f(d[1]!, d[4]!); }
  y(): Range1f { const d = this._data; return new Range1f(d[1]!, d[4]!); }
  sizeZ(): number { const d = this._data; return Math.fround(d[5]! - d[2]!); }
  rangeZ(): Range1f { const d = this._data; return new Range1f(d[2]!, d[5]!); }
  z(): Range1f { const d = this._data; return new Range1f(d[2]!, d[5]!); }
  majorDim(): number { const x = this.sizeX(), y = this.sizeY(), z = this.sizeZ(); let major = 0; if (y > x) major = 1; if (z > (major === 1 ? y : x)) major = 2; return major; }
  minorDim(): number { const x = this.sizeX(), y = this.sizeY(), z = this.sizeZ(); let minor = 0; if (y < x) minor = 1; if (z < (minor === 1 ? y : x)) minor = 2; return minor; }
  boundingBox3f(): Box3f { const d = this._data; return new Box3f(d[0]!, d[1]!, d[2]!, d[3]!, d[4]!, d[5]!); }
  size3f(): V3f { return this.size(); }
  boundingSphere3f(): Sphere3f {
    if (this.isInvalid()) return new Sphere3f(new V3f(NaN, NaN, NaN), -1);
    const c = this.center(), s = this.size();
    return new Sphere3f(new V3f(c.x, c.y, c.z), 0.5 * Math.sqrt(s.x * s.x + s.y * s.y + s.z * s.z));
  }
  /** By a vector or a number on every side, by one vector for min and one for max, or by a number per side (minX, maxX, minY, maxY, minZ, maxZ). */
  enlargedBy(a0: V3f | number, a1?: V3f | number, a2?: number, a3?: number, a4?: number, a5?: number): Box3f {
    const d = this._data;
    if (typeof a0 === "number") {
      if (a1 === undefined) return new Box3f(d[0]! - a0, d[1]! - a0, d[2]! - a0, d[3]! + a0, d[4]! + a0, d[5]! + a0);
      return new Box3f(d[0]! - a0, d[1]! - a2!, d[2]! - a4!, d[3]! + (a1 as number), d[4]! + a3!, d[5]! + a5!);
    }
    const m = (a1 ?? a0) as V3f;
    return new Box3f(d[0]! - a0.x, d[1]! - a0.y, d[2]! - a0.z, d[3]! + m.x, d[4]! + m.y, d[5]! + m.z);
  }
  enlargeBy(a0: V3f | number, a1?: V3f | number, a2?: number, a3?: number, a4?: number, a5?: number): void { this._set(this.enlargedBy(a0, a1, a2, a3, a4, a5)); }
  /** By a vector or a number on every side, by one vector for min and one for max, or by a number per side (minX, maxX, minY, maxY, minZ, maxZ). */
  shrunkBy(a0: V3f | number, a1?: V3f | number, a2?: number, a3?: number, a4?: number, a5?: number): Box3f {
    const d = this._data;
    if (typeof a0 === "number") {
      if (a1 === undefined) return new Box3f(d[0]! + a0, d[1]! + a0, d[2]! + a0, d[3]! - a0, d[4]! - a0, d[5]! - a0);
      return new Box3f(d[0]! + a0, d[1]! + a2!, d[2]! + a4!, d[3]! - (a1 as number), d[4]! - a3!, d[5]! - a5!);
    }
    const m = (a1 ?? a0) as V3f;
    return new Box3f(d[0]! + a0.x, d[1]! + a0.y, d[2]! + a0.z, d[3]! - m.x, d[4]! - m.y, d[5]! - m.z);
  }
  shrinkBy(a0: V3f | number, a1?: V3f | number, a2?: number, a3?: number, a4?: number, a5?: number): void { this._set(this.shrunkBy(a0, a1, a2, a3, a4, a5)); }
  scaledFromCenterBy(factor: number | V3f): Box3f {
    const d = this._data;
    const s0 = d[3]! - d[0]!, i0 = (s0 * (typeof factor === "number" ? factor : factor.x) - s0) / 2; const s1 = d[4]! - d[1]!, i1 = (s1 * (typeof factor === "number" ? factor : factor.y) - s1) / 2; const s2 = d[5]! - d[2]!, i2 = (s2 * (typeof factor === "number" ? factor : factor.z) - s2) / 2;
    return new Box3f(d[0]! - i0, d[1]! - i1, d[2]! - i2, d[3]! + i0, d[4]! + i1, d[5]! + i2);
  }
  enlargedByRelativeEps(eps: number): Box3f { return this.enlargedBy(eps * this.size().length()); }
  enlargeByRelativeEps(eps: number): void { this._set(this.enlargedByRelativeEps(eps)); }
  clamped(p: V3f): V3f { const d = this._data; return new V3f(p.x < d[0]! ? d[0]! : p.x > d[3]! ? d[3]! : p.x, p.y < d[1]! ? d[1]! : p.y > d[4]! ? d[4]! : p.y, p.z < d[2]! ? d[2]! : p.z > d[5]! ? d[5]! : p.z); }
  /** The squared distance of a point to the box; 0 inside. */
  distanceSquared(p: V3f): number { const d = this._data; return (p.x < d[0]! ? (d[0]! - p.x) * (d[0]! - p.x) : p.x > d[3]! ? (p.x - d[3]!) * (p.x - d[3]!) : 0) + (p.y < d[1]! ? (d[1]! - p.y) * (d[1]! - p.y) : p.y > d[4]! ? (p.y - d[4]!) * (p.y - d[4]!) : 0) + (p.z < d[2]! ? (d[2]! - p.z) * (d[2]! - p.z) : p.z > d[5]! ? (p.z - d[5]!) * (p.z - d[5]!) : 0); }
  distance(p: V3f): number { const d = this._data; return Math.sqrt((p.x < d[0]! ? (d[0]! - p.x) * (d[0]! - p.x) : p.x > d[3]! ? (p.x - d[3]!) * (p.x - d[3]!) : 0) + (p.y < d[1]! ? (d[1]! - p.y) * (d[1]! - p.y) : p.y > d[4]! ? (p.y - d[4]!) * (p.y - d[4]!) : 0) + (p.z < d[2]! ? (d[2]! - p.z) * (d[2]! - p.z) : p.z > d[5]! ? (p.z - d[5]!) * (p.z - d[5]!) : 0)); }
  /** The point at the fractions t of the box: one for all axes, a vector, or one per axis. */
  lerp(t: number | V3f, y?: number, z?: number): V3f {
    const d = this._data;
    const t0 = typeof t === "number" ? t : t.x; const t1 = typeof t === "number" ? (y ?? t) : t.y; const t2 = typeof t === "number" ? (z ?? t) : t.z;
    return new V3f(d[0]! * (1 - t0) + d[3]! * t0, d[1]! * (1 - t1) + d[4]! * t1, d[2]! * (1 - t2) + d[5]! * t2);
  }
  /** The fractions at which a point (a vector, or its components) lies in the box. */
  invLerp(p: number | V3f, y?: number, z?: number): V3f {
    const d = this._data;
    const p0 = typeof p === "number" ? p : p.x; const p1 = typeof p === "number" ? y! : p.y; const p2 = typeof p === "number" ? z! : p.z;
    return new V3f((d[0]! - p0) / (d[0]! - d[3]!), (d[1]! - p1) / (d[1]! - d[4]!), (d[2]! - p2) / (d[2]! - d[5]!));
  }
  splitRight(splitValue: V3f): Box3f {
    const d = this._data;
    return new Box3f(splitValue.x > d[0]! ? splitValue.x : d[0]!, splitValue.y > d[1]! ? splitValue.y : d[1]!, splitValue.z > d[2]! ? splitValue.z : d[2]!, d[3]!, d[4]!, d[5]!);
  }
  splitLeft(splitValue: V3f): Box3f {
    const d = this._data;
    return new Box3f(d[0]!, d[1]!, d[2]!, splitValue.x < d[3]! ? splitValue.x : d[3]!, splitValue.y < d[4]! ? splitValue.y : d[4]!, splitValue.z < d[5]! ? splitValue.z : d[5]!);
  }
  /** The box grown to hold a point or another box. */
  extendedBy(o: Box3f | V3f): Box3f {
    const d = this._data;
    if (o instanceof Box3f) { const b = o._data; return new Box3f(b[0]! < d[0]! ? b[0]! : d[0]!, b[1]! < d[1]! ? b[1]! : d[1]!, b[2]! < d[2]! ? b[2]! : d[2]!, b[3]! > d[3]! ? b[3]! : d[3]!, b[4]! > d[4]! ? b[4]! : d[4]!, b[5]! > d[5]! ? b[5]! : d[5]!); }
    return new Box3f(o.x < d[0]! ? o.x : d[0]!, o.y < d[1]! ? o.y : d[1]!, o.z < d[2]! ? o.z : d[2]!, o.x > d[3]! ? o.x : d[3]!, o.y > d[4]! ? o.y : d[4]!, o.z > d[5]! ? o.z : d[5]!);
  }
  /** Grows this box in place. */
  extendBy(o: Box3f | V3f): void { this._set(this.extendedBy(o)); }
  /** In place; returns this box. */
  extendXBy(x: number): Box3f { const d = this._data; if (x < d[0]!) d[0] = x; if (x > d[3]!) d[3] = x; return this; }
  /** In place; returns this box. */
  extendYBy(y: number): Box3f { const d = this._data; if (y < d[1]!) d[1] = y; if (y > d[4]!) d[4] = y; return this; }
  /** In place; returns this box. */
  extendZBy(z: number): Box3f { const d = this._data; if (z < d[2]!) d[2] = z; if (z > d[5]!) d[5] = z; return this; }
  /** In place; returns this box. */
  extendDimBy(dim: number, x: number): Box3f { const d = this._data; if (x < d[dim]!) d[dim] = x; if (x > d[dim + 3]!) d[dim + 3] = x; return this; }
  /** Swaps min and max where they are the wrong way round (the invalid box stays); in place, returns this. */
  repair(): Box3f { const d = this._data; if (d[0]! === 3.402820018375656e+38 && d[3]! === -3.402820018375656e+38 && d[1]! === 3.402820018375656e+38 && d[4]! === -3.402820018375656e+38 && d[2]! === 3.402820018375656e+38 && d[5]! === -3.402820018375656e+38) return this; if (d[0]! > d[3]!) { const t = d[0]!; d[0] = d[3]!; d[3] = t; } if (d[1]! > d[4]!) { const t = d[1]!; d[1] = d[4]!; d[4] = t; } if (d[2]! > d[5]!) { const t = d[2]!; d[2] = d[5]!; d[5] = t; } return this; }
  /** Makes this the invalid box; returns this. */
  invalidate(): Box3f { const d = this._data; d[0] = 3.402820018375656e+38; d[3] = -3.402820018375656e+38; d[1] = 3.402820018375656e+38; d[4] = -3.402820018375656e+38; d[2] = 3.402820018375656e+38; d[5] = -3.402820018375656e+38; return this; }
  /** Whether a point or a box (or all of a triangle, quad, sphere or cylinder) lies inside, the border included. */
  contains(o: V3f | Box3f | { readonly p0: V3f; readonly p1: V3f; readonly p2: V3f } | { readonly center: V3f; readonly radius: number } | { readonly p0: V3f; readonly p1: V3f; readonly radius: number }): boolean {
    const d = this._data;
    if (o instanceof Box3f) { const b = o._data; return b[0]! >= d[0]! && b[3]! <= d[3]! && b[1]! >= d[1]! && b[4]! <= d[4]! && b[2]! >= d[2]! && b[5]! <= d[5]!; }
    const g = o as any;
    if (g.p2 !== undefined) return this.contains(g.p0) && this.contains(g.p1) && this.contains(g.p2) && (g.p3 === undefined || this.contains(g.p3));
    if (g.radius !== undefined) return this.contains(g.p1 !== undefined ? new V3f((g.p0.x + g.p1.x) / 2, (g.p0.y + g.p1.y) / 2, (g.p0.z + g.p1.z) / 2) : g.center) && !this.intersects(g);
    return g.x >= d[0]! && g.x <= d[3]! && g.y >= d[1]! && g.y <= d[4]! && g.z >= d[2]! && g.z <= d[5]!;
  }
  /** @internal Aardvark.Base's Box.Intersects: boxes that only touch do not intersect. */
  _overlaps(o: Box3f): boolean { const d = this._data; const b = o._data; if (d[0]! - 0 >= b[3]! || d[3]! + 0 <= b[0]!) return false; if (d[1]! - 0 >= b[4]! || d[4]! + 0 <= b[1]!) return false; if (d[2]! - 0 >= b[5]! || d[5]! + 0 <= b[2]!) return false; return true; }
  /**
   * As Aardvark.Base: whether the boxes overlap; boxes that only touch (within `eps`, a number or one per axis, when
   * given) do not intersect. Also against a line, triangle, quad, sphere, cylinder (by its
   * bounds) and a plane (with eps).
   */
  intersects(o: Box3f | { readonly p0: V3f; readonly p1: V3f } | { readonly p0: V3f; readonly p1: V3f; readonly p2: V3f } | { readonly p0: V3f; readonly p1: V3f; readonly p2: V3f; readonly p3: V3f } | { readonly center: V3f; readonly radius: number } | { readonly p0: V3f; readonly p1: V3f; readonly radius: number } | { readonly normal: V3f; readonly distance: number }, eps?: number | V3f): boolean {
    const d = this._data;
    if (o instanceof Box3f) {
      const b = o._data;
      const e0 = eps === undefined ? 0 : typeof eps === "number" ? eps : eps.x; const e1 = eps === undefined ? 0 : typeof eps === "number" ? eps : eps.y; const e2 = eps === undefined ? 0 : typeof eps === "number" ? eps : eps.z;
      if (d[0]! - e0 >= b[3]! || d[3]! + e0 <= b[0]!) return false; if (d[1]! - e1 >= b[4]! || d[4]! + e1 <= b[1]!) return false; if (d[2]! - e2 >= b[5]! || d[5]! + e2 <= b[2]!) return false;
      return true;
    }
    const g = o as any;
    if (g.p3 !== undefined) return this.intersectsQuad(g.p0, g.p1, g.p2, g.p3);
    if (g.p2 !== undefined) return this.intersectsTriangle(g.p0, g.p1, g.p2);
    if (g.radius !== undefined && g.p1 !== undefined) return this._overlaps(Box3f._cylinderBounds(g.p0, g.p1, g.radius));
    if (g.radius !== undefined) { const c = g.center, p = this.getClosestPointOn(c); return g.radius * g.radius >= (p.x - c.x) * (p.x - c.x) + (p.y - c.y) * (p.y - c.y) + (p.z - c.z) * (p.z - c.z); }
    if (g.p1 !== undefined) return this.intersectsLine(g.p0, g.p1);
    if (g.normal !== undefined) { const signs = this.getIntersectionSignsWithPlane(g, eps as number); return signs !== 2 && signs !== 4; }
    return false;
  }
  /** Box.Flags of the sides a point lies outside of (or a box reaches over): MinX 0x41, MinY 0x82, MinZ 0x104, MaxX 0x208, MaxY 0x410, MaxZ 0x820. */
  outsideFlags(o: V3f | Box3f): number {
    const d = this._data; let bf = 0;
    if (o instanceof Box3f) { const b = o._data; if (b[0]! < d[0]!) bf |= 65; if (b[3]! > d[3]!) bf |= 520; if (b[1]! < d[1]!) bf |= 130; if (b[4]! > d[4]!) bf |= 1040; if (b[2]! < d[2]!) bf |= 260; if (b[5]! > d[5]!) bf |= 2080; return bf; }
    if (o.x < d[0]!) bf |= 65; else if (o.x > d[3]!) bf |= 520; if (o.y < d[1]!) bf |= 130; else if (o.y > d[4]!) bf |= 1040; if (o.z < d[2]!) bf |= 260; else if (o.z > d[5]!) bf |= 2080;
    return bf;
  }
  /** Whether the segment p0 p1 meets the box; the outside flags of the two points may be handed in. */
  intersectsLine(p0: V3f, p1: V3f, out0?: number, out1?: number): boolean {
    if (out0 === undefined || out1 === undefined) {
      out0 = this.outsideFlags(p0); if (out0 === 0) return true;
      out1 = this.outsideFlags(p1); if (out1 === 0) return true;
    }
    if ((out0 & out1) !== 0) return false;
    const d = this._data; const bf = out0 | out1;
    if ((bf & 585) !== 0) {
      const dd = p1.x - p0.x;
      if ((bf & 65) !== 0) {
        if (dd === 0 && p0.x < d[0]!) return false;
        const t = (d[0]! - p0.x) / dd;
        if ((this.outsideFlags(new V3f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y), p0.z + t * (p1.z - p0.z))) & ~65) === 0) return true;
      }
      if ((bf & 520) !== 0) {
        if (dd === 0 && p0.x > d[3]!) return false;
        const t = (d[3]! - p0.x) / dd;
        if ((this.outsideFlags(new V3f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y), p0.z + t * (p1.z - p0.z))) & ~520) === 0) return true;
      }
    }
    if ((bf & 1170) !== 0) {
      const dd = p1.y - p0.y;
      if ((bf & 130) !== 0) {
        if (dd === 0 && p0.y < d[1]!) return false;
        const t = (d[1]! - p0.y) / dd;
        if ((this.outsideFlags(new V3f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y), p0.z + t * (p1.z - p0.z))) & ~130) === 0) return true;
      }
      if ((bf & 1040) !== 0) {
        if (dd === 0 && p0.y > d[4]!) return false;
        const t = (d[4]! - p0.y) / dd;
        if ((this.outsideFlags(new V3f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y), p0.z + t * (p1.z - p0.z))) & ~1040) === 0) return true;
      }
    }
    if ((bf & 2340) !== 0) {
      const dd = p1.z - p0.z;
      if ((bf & 260) !== 0) {
        if (dd === 0 && p0.z < d[2]!) return false;
        const t = (d[2]! - p0.z) / dd;
        if ((this.outsideFlags(new V3f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y), p0.z + t * (p1.z - p0.z))) & ~260) === 0) return true;
      }
      if ((bf & 2080) !== 0) {
        if (dd === 0 && p0.z > d[5]!) return false;
        const t = (d[5]! - p0.z) / dd;
        if ((this.outsideFlags(new V3f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y), p0.z + t * (p1.z - p0.z))) & ~2080) === 0) return true;
      }
    }
    return false;
  }
  /** The point of the box closest to the query point. */
  getClosestPointOn(query: V3f): V3f { const d = this._data; return new V3f(query.x < d[0]! ? d[0]! : query.x > d[3]! ? d[3]! : query.x, query.y < d[1]! ? d[1]! : query.y > d[4]! ? d[4]! : query.y, query.z < d[2]! ? d[2]! : query.z > d[5]! ? d[5]! : query.z); }
  /** @internal Cylinder3d.BoundingBox3d: the boxes of the two end circles (each of its four axis points), united. */
  static _cylinderBounds(p0: V3f, p1: V3f, radius: number): Box3f {
    const r = Box3f.invalid, d = r._data;
    const put = (x: number, y: number, z: number): void => { if (x < d[0]!) d[0] = x; if (x > d[3]!) d[3] = x; if (y < d[1]!) d[1] = y; if (y > d[4]!) d[4] = y; if (z < d[2]!) d[2] = z; if (z > d[5]!) d[5] = z; };
    const circle = (c: V3f, o: V3f): void => {
      let nx = c.x - o.x, ny = c.y - o.y, nz = c.z - o.z; const nl = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= nl; ny /= nl; nz /= nl;
      // AxisU: normal x (Y or X axis), AxisV: AxisU x normal, both of the length of the radius
      let ux: number, uy: number, uz: number;
      if (Math.abs(nx) > 0.9) { ux = -nz; uy = 0; uz = nx; } else { ux = 0; uy = nz; uz = -ny; }
      const ul = Math.sqrt(ux * ux + uy * uy + uz * uz) / radius; ux /= ul; uy /= ul; uz /= ul;
      let vx = uy * nz - uz * ny, vy = uz * nx - ux * nz, vz = ux * ny - uy * nx;
      const vl = Math.sqrt(vx * vx + vy * vy + vz * vz) / radius; vx /= vl; vy /= vl; vz /= vl;
      put(c.x + ux, c.y + uy, c.z + uz); put(c.x - ux, c.y - uy, c.z - uz); put(c.x + vx, c.y + vy, c.z + vz); put(c.x - vx, c.y - vy, c.z - vz);
    };
    circle(p0, p1); circle(p1, p0);
    return r;
  }
  /** @internal Whether one of the four space diagonals of the box goes through the triangle p, p + a, p + b. */
  _diagonalsHit(px: number, py: number, pz: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number): boolean {
    const d = this._data; const sx = d[3]! - d[0]!, sy = d[4]! - d[1]!, sz = d[5]! - d[2]!;
    // Ray3d.IntersectsTrianglePointAndEdges for t in [0, 1)
    const hit = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): boolean => {
      let qx = dy * bz - dz * by, qy = dz * bx - dx * bz, qz = dx * by - dy * bx;
      let det = ax * qx + ay * qy + az * qz;
      if (det > -1e-7 && det < 1e-7) return false;
      const tx = ox - px, ty = oy - py, tz = oz - pz;
      det = 1 / det;
      const u = (tx * qx + ty * qy + tz * qz) * det; if (u < 0 || u > 1) return false;
      qx = ty * az - tz * ay; qy = tz * ax - tx * az; qz = tx * ay - ty * ax;
      const v = (dx * qx + dy * qy + dz * qz) * det; if (v < 0 || u + v > 1) return false;
      const t = (bx * qx + by * qy + bz * qz) * det;
      return !(t < 0 || t >= 1);
    };
    return hit(d[0]!, d[1]!, d[2]!, sx, sy, sz) || hit(d[3]!, d[1]!, d[2]!, -sx, sy, sz) || hit(d[0]!, d[4]!, d[2]!, sx, -sy, sz) || hit(d[0]!, d[1]!, d[5]!, sx, sy, -sz);
  }
  /** Whether the triangle meets the box; the outside flags of the three points may be handed in. */
  intersectsTriangle(p0: V3f, p1: V3f, p2: V3f, out0?: number, out1?: number, out2?: number): boolean {
    if (out0 === undefined || out1 === undefined || out2 === undefined) {
      out0 = this.outsideFlags(p0); if (out0 === 0) return true;
      out1 = this.outsideFlags(p1); if (out1 === 0) return true;
      out2 = this.outsideFlags(p2); if (out2 === 0) return true;
    }
    if ((out0 & out1 & out2) !== 0) return false;
    if (this.intersectsLine(p0, p1, out0, out1) || this.intersectsLine(p1, p2, out1, out2) || this.intersectsLine(p2, p0, out2, out0)) return true;
    // what is left: the edges go around the box, so a space diagonal of the box goes through the triangle
    return this._diagonalsHit(p0.x, p0.y, p0.z, p1.x - p0.x, p1.y - p0.y, p1.z - p0.z, p2.x - p0.x, p2.y - p0.y, p2.z - p0.z);
  }
  /** Whether the quad meets the box; the outside flags of the four points may be handed in. */
  intersectsQuad(p0: V3f, p1: V3f, p2: V3f, p3: V3f, out0?: number, out1?: number, out2?: number, out3?: number): boolean {
    if (out0 === undefined || out1 === undefined || out2 === undefined || out3 === undefined) {
      out0 = this.outsideFlags(p0); if (out0 === 0) return true;
      out1 = this.outsideFlags(p1); if (out1 === 0) return true;
      out2 = this.outsideFlags(p2); if (out2 === 0) return true;
      out3 = this.outsideFlags(p3); if (out3 === 0) return true;
    }
    if ((out0 & out1 & out2 & out3) !== 0) return false;
    if (this.intersectsLine(p0, p1, out0, out1) || this.intersectsLine(p1, p2, out1, out2) || this.intersectsLine(p2, p3, out2, out3) || this.intersectsLine(p3, p0, out3, out0)) return true;
    const ex = p2.x - p0.x, ey = p2.y - p0.y, ez = p2.z - p0.z;
    return this._diagonalsHit(p0.x, p0.y, p0.z, p1.x - p0.x, p1.y - p0.y, p1.z - p0.z, ex, ey, ez) || this._diagonalsHit(p0.x, p0.y, p0.z, ex, ey, ez, p3.x - p0.x, p3.y - p0.y, p3.z - p0.z);
  }
  /** Signs of the heights of the eight corners over the plane, or-ed: zero 1, negative 2, positive 4. */
  getIntersectionSignsWithPlane(plane: { readonly normal: V3f; readonly distance: number }, eps: number): number {
    const d = this._data; const nm = plane.normal, dist = plane.distance;
    let signs = 0;
    for (let i = 0; i < 8; i++) {
      const h = nm.x * d[(i & 1) === 0 ? 0 : 3]! + nm.y * d[(i & 2) === 0 ? 1 : 4]! + nm.z * d[(i & 4) === 0 ? 2 : 5]! - dist;
      signs |= h < -eps ? 2 : h > eps ? 4 : 1;
    }
    return signs;
  }
  /** Whether the box reaches into the frustum of a projection matrix (no corner pair is behind one of its six planes). */
  intersectsFrustum(projection: M44f): boolean {
    const d = this._data; const m = projection._data;
    const outside = (x: number, y: number, z: number, w: number): boolean => {
      const a = x * (x >= 0 ? d[0]! : d[3]!) + y * (y >= 0 ? d[1]! : d[4]!) + z * (z >= 0 ? d[2]! : d[5]!) + w;
      const b = x * (x >= 0 ? d[3]! : d[0]!) + y * (y >= 0 ? d[4]! : d[1]!) + z * (z >= 0 ? d[5]! : d[2]!) + w;
      return a < 0 && b < 0;
    };
    for (const [r, sign] of [[0, 1], [0, -1], [4, 1], [4, -1], [8, -1]] as const) if (outside(m[12]! + sign * m[r]!, m[13]! + sign * m[r + 1]!, m[14]! + sign * m[r + 2]!, m[15]! + sign * m[r + 3]!)) return false;
    return !outside(m[8]!, m[9]!, m[10]!, m[11]!);
  }
  /** The distance of a point to the box; 0 inside. */
  getMinimalDistanceTo(point: V3f): number { return this.distance(point); }
  /** Whether min and max differ by no more than the tolerance (four machine epsilons when none is given). */
  approximateEquals(o: Box3f, tolerance: number = 4.76837158203125e-7): boolean { const d = this._data; const b = o._data; for (let i = 0; i < 6; i++) if (!(Math.abs(d[i]! - b[i]!) <= tolerance)) return false; return true; }
  static "=="(a: Box3f, b: Box3f): boolean { const x = a._data, y = b._data; for (let i = 0; i < 6; i++) if (x[i] !== y[i]) return false; return true; }
  static "!="(a: Box3f, b: Box3f): boolean { return !Box3f["=="](a, b); }
  static "+"(box: Box3f, v: V3f): Box3f { const d = box._data; return new Box3f(d[0]! + v.x, d[1]! + v.y, d[2]! + v.z, d[3]! + v.x, d[4]! + v.y, d[5]! + v.z); }
  static "-"(box: Box3f, v: V3f): Box3f { const d = box._data; return new Box3f(d[0]! - v.x, d[1]! - v.y, d[2]! - v.z, d[3]! - v.x, d[4]! - v.y, d[5]! - v.z); }
  translated(shift: V3f): Box3f { const d = this._data; return this.isInvalid() ? Box3f.invalid : new Box3f(d[0]! + shift.x, d[1]! + shift.y, d[2]! + shift.z, d[3]! + shift.x, d[4]! + shift.y, d[5]! + shift.z); }
  scaled(factor: V3f): Box3f { const d = this._data; return this.isInvalid() ? Box3f.invalid : new Box3f(d[0]! * factor.x, d[1]! * factor.y, d[2]! * factor.z, d[3]! * factor.x, d[4]! * factor.y, d[5]! * factor.z); }
  /** The box around this box transformed by a matrix (or the forward matrix of a trafo): its affine part, column by column. */
  transformed(trafo: M44f | { readonly forward: M44f }): Box3f {
    const d = this._data;
    if (d[0]! > d[3]! || d[1]! > d[4]! || d[2]! > d[5]!) return Box3f.invalid;
    const m = ((trafo as any).forward ?? trafo)._data as ArrayLike<number>;
    const r = new Box3f(m[3]!, m[7]!, m[11]!, m[3]!, m[7]!, m[11]!), o = r._data;
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const av = m[row * 4 + col]! * d[col]!, bv = m[row * 4 + col]! * d[col + 3]!;
      if (av < bv) { o[row] = o[row]! + av; o[row + 3] = o[row + 3]! + bv; } else { o[row] = o[row]! + bv; o[row + 3] = o[row + 3]! + av; }
    }
    return r;
  }
  /** Corner by index: bit 0 picks max.x, bit 1 max.y, bit 2 max.z. */
  corner(index: number): V3f { const d = this._data; return new V3f((index & 1) === 0 ? d[0]! : d[3]!, (index & 2) === 0 ? d[1]! : d[4]!, (index & 4) === 0 ? d[2]! : d[5]!); }
  computeCorners(): V3f[] { const d = this._data; return [new V3f(d[0]!, d[1]!, d[2]!), new V3f(d[3]!, d[1]!, d[2]!), new V3f(d[0]!, d[4]!, d[2]!), new V3f(d[3]!, d[4]!, d[2]!), new V3f(d[0]!, d[1]!, d[5]!), new V3f(d[3]!, d[1]!, d[5]!), new V3f(d[0]!, d[4]!, d[5]!), new V3f(d[3]!, d[4]!, d[5]!)]; }
  corners(): V3f[] { return this.computeCorners(); }
  /** One of the eight boxes between the center and a corner: bit 0 the upper x half, bit 1 y, bit 2 z. */
  getOctant(i: number): Box3f {
    if (i < 0 || i > 7) throw new RangeError("octant index out of range");
    const d = this._data; const cx = (d[0]! + d[3]!) / 2, cy = (d[1]! + d[4]!) / 2, cz = (d[2]! + d[5]!) / 2;
    return new Box3f((i & 1) === 0 ? d[0]! : cx, (i & 2) === 0 ? d[1]! : cy, i < 4 ? d[2]! : cz, (i & 1) === 0 ? cx : d[3]!, (i & 2) === 0 ? cy : d[4]!, i < 4 ? cz : d[5]!);
  }
  /** Indices of the corners on the silhouette of the box seen from a position, counter-clockwise; null from inside. */
  getOutlineCornerIndicesCCW(from: V3f): number[] | null { const d = this._data; const side = (v: number, i: number): number => (v < d[i]! ? 0 : v > d[i + 3]! ? 1 : 2); const k = side(from.x, 0) * 9 + side(from.y, 1) * 3 + side(from.z, 2); const r = ([[1,5,4,6,2,3],[0,1,5,7,6,2],[1,5,6,2],[0,4,6,7,3,1],[0,4,5,7,3,2],[0,4,7,3],[1,4,6,3],[0,5,7,2],[0,4,6,2],[0,2,3,7,5,4],[0,1,3,7,6,4],[0,3,7,4],[0,2,6,7,5,1],[1,3,2,6,4,5],[1,2,6,5],[0,2,7,5],[1,3,6,4],[1,3,7,5],[2,3,5,4],[0,1,7,6],[0,1,5,4],[0,6,7,1],[2,4,5,3],[2,6,7,3],[0,2,3,1],[4,5,7,6],null] as (number[] | null)[])[k]!; return r; }
  /** Indices of the corners on the silhouette of the box seen from a position, clockwise; null from inside. */
  getOutlineCornerIndicesCW(from: V3f): number[] | null { const d = this._data; const side = (v: number, i: number): number => (v < d[i]! ? 0 : v > d[i + 3]! ? 1 : 2); const k = side(from.x, 0) * 9 + side(from.y, 1) * 3 + side(from.z, 2); const r = ([[1,3,2,6,4,5],[0,2,6,7,5,1],[1,2,6,5],[0,1,3,7,6,4],[0,2,3,7,5,4],[0,3,7,4],[1,3,6,4],[0,2,7,5],[0,2,6,4],[0,4,5,7,3,2],[0,4,6,7,3,1],[0,4,7,3],[0,1,5,7,6,2],[1,5,4,6,2,3],[1,5,6,2],[0,5,7,2],[1,4,6,3],[1,5,7,3],[2,4,5,3],[0,6,7,1],[0,4,5,1],[0,1,7,6],[2,3,5,4],[2,3,7,6],[0,1,3,2],[4,6,7,5],null] as (number[] | null)[])[k]!; return r; }
  getOutlineCornersCCW(from: V3f): V3f[] | null { const cs = this.computeCorners(), ix = this.getOutlineCornerIndicesCCW(from); return ix === null ? null : ix.map((i) => cs[i]!); }
  getOutlineCornersCW(from: V3f): V3f[] | null { const cs = this.computeCorners(), ix = this.getOutlineCornerIndicesCW(from); return ix === null ? null : ix.map((i) => cs[i]!); }
  // </generated>
}
