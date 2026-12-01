// Box2f — 2D axis-aligned bounding box, float32 components.
//
// Backed by a `Float32Array(4)` flat-storing
// `[min.x, min.y, max.x, max.y]`. Empty sentinel: `[+Inf, +Inf,
// -Inf, -Inf]` (F# convention).
//
// Boxes do NOT carry the math operator brand.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2f } from "../vector/v2f.js";
import type { Box2d } from "../box/box2d.js";
import type { Box2i } from "../box/box2i.js";
// <generated imports>
import { Range1f } from "../box/range1f.js";
import { Circle2f } from "../geometry/circle2f.js";
import type { M33f } from "../matrix/m33f.js";
// </generated imports>

const F32_BYTES = 4;
const COMPONENT_COUNT = 4;
const BYTES = COMPONENT_COUNT * F32_BYTES;

export class Box2f {
  /** @internal */
  readonly _data: Float32Array;

  /**
   * The numbers of min then max, and Aardvark.Base's other forms: a point, min and max, three or four points (their
   * bounds), a box (a copy, also of another scalar type), two to four boxes (their union), a range per axis, an array
   * or iterable of points or boxes (optionally `start`, `count`).
   */
  constructor();
  constructor(minX: number, minY?: number, maxX?: number, maxY?: number);
  constructor(p0: V2f, p1?: V2f, p2?: V2f, p3?: V2f);
  constructor(b0: Box2d | Box2f | Box2i, b1?: Box2f, b2?: Box2f, b3?: Box2f);
  constructor(rangeX: Range1f, rangeY: Range1f);
  constructor(items: Iterable<V2f | Box2f>, start?: number, count?: number);
  constructor(a?: any, b?: any, c?: any, d?: any) {
    this._data = new Float32Array(4);
    if (a === undefined || typeof a === "number") { this._data[0] = a ?? 0; this._data[1] = b ?? 0; this._data[2] = c ?? 0; this._data[3] = d ?? 0; }
    else Box2f._init(this._data, arguments);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): Box2f {
    const b = Object.create(Box2f.prototype) as { _data: Float32Array };
    b._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return b as Box2f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  static get empty(): Box2f {
    return new Box2f(Infinity, Infinity, -Infinity, -Infinity);
  }

  static fromMinMax(min: V2f, max: V2f): Box2f {
    return new Box2f(min.x, min.y, max.x, max.y);
  }

  static fromCenterRadius(center: V2f, radius: number): Box2f {
    return new Box2f(
      center.x - radius, center.y - radius,
      center.x + radius, center.y + radius,
    );
  }


  static fromBoxes(boxes: Iterable<Box2f>): Box2f {
    let mnx = Infinity, mny = Infinity, mxx = -Infinity, mxy = -Infinity;
    for (const b of boxes) {
      if (b._data[0]! < mnx) mnx = b._data[0]!;
      if (b._data[1]! < mny) mny = b._data[1]!;
      if (b._data[2]! > mxx) mxx = b._data[2]!;
      if (b._data[3]! > mxy) mxy = b._data[3]!;
    }
    return new Box2f(mnx, mny, mxx, mxy);
  }

  get min(): V2f { return new V2f(this._data[0]!, this._data[1]!); }
  set min(v: V2f) { this._data[0] = v.x; this._data[1] = v.y; }
  get max(): V2f { return new V2f(this._data[2]!, this._data[3]!); }
  set max(v: V2f) { this._data[2] = v.x; this._data[3] = v.y; }

  /** As Aardvark.Base: no extent along some axis (min >= max), so a flat box or a point is empty too. Use isInvalid() for min > max. */
  isEmpty(): boolean { return this._data[0]! >= this._data[2]! || this._data[1]! >= this._data[3]!; }
  /** As Aardvark.Base: min <= max along every axis. */
  isValid(): boolean { return this._data[0]! <= this._data[2]! && this._data[1]! <= this._data[3]!; }

  size(): V2f {
    return new V2f(this._data[2]! - this._data[0]!, this._data[3]! - this._data[1]!);
  }
  center(): V2f {
    return new V2f(
      (this._data[0]! + this._data[2]!) / 2,
      (this._data[1]! + this._data[3]!) / 2,
    );
  }
  extents(): V2f { return this.size(); }

  area(): number {
    const sx = this._data[2]! - this._data[0]!;
    const sy = this._data[3]! - this._data[1]!;
    return sx * sy;
  }



  extend(p: V2f | Box2f): Box2f {
    if (p instanceof Box2f) {
      return new Box2f(
        Math.min(this._data[0]!, p._data[0]!),
        Math.min(this._data[1]!, p._data[1]!),
        Math.max(this._data[2]!, p._data[2]!),
        Math.max(this._data[3]!, p._data[3]!),
      );
    }
    return new Box2f(
      Math.min(this._data[0]!, p.x),
      Math.min(this._data[1]!, p.y),
      Math.max(this._data[2]!, p.x),
      Math.max(this._data[3]!, p.y),
    );
  }

  intersection(other: Box2f): Box2f {
    return new Box2f(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
      Math.min(this._data[3]!, other._data[3]!),
    );
  }

  union(other: Box2f): Box2f { return this.extend(other); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Box2f)) return false;
    return (
      this._data[0] === other._data[0] && this._data[1] === other._data[1] &&
      this._data[2] === other._data[2] && this._data[3] === other._data[3]
    );
  }

  approxEqual(other: Box2f, eps: number): boolean {
    return (
      Math.abs(this._data[0]! - other._data[0]!) <= eps &&
      Math.abs(this._data[1]! - other._data[1]!) <= eps &&
      Math.abs(this._data[2]! - other._data[2]!) <= eps &&
      Math.abs(this._data[3]! - other._data[3]!) <= eps
    );
  }

  getHashCode(): number {
    let h = hashNumber(this._data[0]!);
    h = combineHash(h, hashNumber(this._data[1]!));
    h = combineHash(h, hashNumber(this._data[2]!));
    h = combineHash(h, hashNumber(this._data[3]!));
    return h;
  }

  toString(): string {
    return `Box2f([${this._data[0]}, ${this._data[1]}], [${this._data[2]}, ${this._data[3]}])`;
  }

  *[Symbol.iterator](): Iterator<number> {
    yield this._data[0]!;
    yield this._data[1]!;
    yield this._data[2]!;
    yield this._data[3]!;
  }
  // <generated by tools/mirror/gen-boxes.mjs: do not edit>
  /** @internal Aardvark.Base's constructors: points (one; min and max; three or four to bound), boxes (a copy, also of another scalar type; two to four to unite), a range per axis, points or boxes (all, or `count` from `start`). */
  static _init(d: { [i: number]: number }, a: ArrayLike<any>): void {
    const a0 = a[0];
    let len = a.length; while (len > 1 && a[len - 1] === undefined) len--;
    if (typeof a0.x === "number") {
      if (len === 2) { const p = a[1]; d[0] = a0.x; d[2] = p.x; d[1] = a0.y; d[3] = p.y; return; }
      d[0] = d[2] = a0.x; d[1] = d[3] = a0.y;
      for (let i = 1; i < len; i++) { const p = a[i]; if (p.x < d[0]!) d[0] = p.x; if (p.x > d[2]!) d[2] = p.x; if (p.y < d[1]!) d[1] = p.y; if (p.y > d[3]!) d[3] = p.y; }
      return;
    }
    if (typeof a0.min === "number") { d[0] = a[0].min; d[2] = a[0].max; d[1] = a[1].min; d[3] = a[1].max; return; }
    if (a0._data !== undefined && typeof a0.min === "object") {
      for (let k = 0; k < 4; k++) d[k] = a0._data[k];
      for (let i = 1; i < len; i++) { const b = a[i]._data; for (let k = 0; k < 2; k++) { if (b[k] < d[k]!) d[k] = b[k]; if (b[k + 2] > d[k + 2]!) d[k + 2] = b[k + 2]; } }
      return;
    }
    d[0] = 3.402820018375656e+38; d[2] = -3.402820018375656e+38; d[1] = 3.402820018375656e+38; d[3] = -3.402820018375656e+38;
    const extend = (p: any): void => {
      if (typeof p.x === "number") { if (p.x < d[0]!) d[0] = p.x; if (p.x > d[2]!) d[2] = p.x; if (p.y < d[1]!) d[1] = p.y; if (p.y > d[3]!) d[3] = p.y; }
      else { const b = p._data; for (let k = 0; k < 2; k++) { if (b[k] < d[k]!) d[k] = b[k]; if (b[k + 2] > d[k + 2]!) d[k + 2] = b[k + 2]; } }
    };
    if (len >= 3) { const start = a[1] as number, count = a[2] as number; for (let i = start; i < start + count; i++) extend(a0[i]); }
    else for (const p of a0) extend(p);
  }
  /** @internal */
  _set(o: Box2f): void { const d = this._data, s = o._data; for (let i = 0; i < 4; i++) d[i] = s[i]!; }
  /** Aardvark.Base's invalid box: min above max at the largest parseable values. */
  static get invalid(): Box2f { return new Box2f(3.402820018375656e+38, 3.402820018375656e+38, -3.402820018375656e+38, -3.402820018375656e+38); }
  static get infinite(): Box2f { return new Box2f(-3.402820018375656e+38, -3.402820018375656e+38, 3.402820018375656e+38, 3.402820018375656e+38); }
  get oo(): V2f { const d = this._data; return new V2f(d[0]!, d[1]!); }
  get oi(): V2f { const d = this._data; return new V2f(d[0]!, d[3]!); }
  get io(): V2f { const d = this._data; return new V2f(d[2]!, d[1]!); }
  get ii(): V2f { const d = this._data; return new V2f(d[2]!, d[3]!); }
  static get unit(): Box2f { return new Box2f(0, 0, 1, 1); }
  /** @internal */
  static _size(a: any, b?: number): V2f { return typeof a === "number" ? new V2f(a, b!) : typeof a.x === "number" ? a : a.size2f(); }
  static fromSize(size: V2f | { size2f(): V2f } | number, height?: number): Box2f { const s = Box2f._size(size, height); return new Box2f(0, 0, s.x, s.y); }
  static fromMinAndSize(min: V2f | number, size: V2f | { size2f(): V2f } | number, width?: number, height?: number): Box2f {
    if (typeof min === "number") return new Box2f(min, size as number, min + width!, (size as number) + height!);
    const s = Box2f._size(size, width); return new Box2f(min.x, min.y, min.x + s.x, min.y + s.y);
  }
  static fromCenterAndSize(center: V2f | number, size: V2f | { size2f(): V2f } | number, width?: number, height?: number): Box2f {
    const cx = typeof center === "number" ? center : center.x, cy = typeof center === "number" ? (size as number) : center.y;
    const s = typeof center === "number" ? new V2f(width!, height!) : Box2f._size(size, width);
    return new Box2f(cx - s.x / 2, cy - s.y / 2, cx + s.x / 2, cy + s.y / 2);
  }
  /** The box around the points of an iterable (the empty box for none), or around two points. */
  static fromPoints(points: Iterable<V2f> | V2f, p1?: V2f): Box2f {
    if (p1 !== undefined) { const p0 = points as V2f; return new Box2f(p0.x < p1.x ? p0.x : p1.x, p0.y < p1.y ? p0.y : p1.y, p0.x > p1.x ? p0.x : p1.x, p0.y > p1.y ? p0.y : p1.y); }
    const r = Box2f.empty, d = r._data;
    for (const p of points as Iterable<V2f>) { if (p.x < d[0]!) d[0] = p.x; if (p.x > d[2]!) d[2] = p.x; if (p.y < d[1]!) d[1] = p.y; if (p.y > d[3]!) d[3] = p.y; }
    return r;
  }
  isNonEmpty(): boolean { return !this.isEmpty(); }
  isInvalid(): boolean { const d = this._data; return d[0]! > d[2]! || d[1]! > d[3]! || Number.isNaN(d[0]!) || Number.isNaN(d[1]!) || Number.isNaN(d[2]!) || Number.isNaN(d[3]!); }
  isInfinite(): boolean { const d = this._data; return d[0]! === -3.402820018375656e+38 && d[2]! === 3.402820018375656e+38 && d[1]! === -3.402820018375656e+38 && d[3]! === 3.402820018375656e+38; }
  sizeX(): number { const d = this._data; return Math.fround(d[2]! - d[0]!); }
  rangeX(): Range1f { const d = this._data; return new Range1f(d[0]!, d[2]!); }
  sizeY(): number { const d = this._data; return Math.fround(d[3]! - d[1]!); }
  rangeY(): Range1f { const d = this._data; return new Range1f(d[1]!, d[3]!); }
  left(): number { return this._data[0]!; }
  right(): number { return this._data[2]!; }
  top(): number { return this._data[1]!; }
  bottom(): number { return this._data[3]!; }
  majorDim(): number { return this.sizeY() > this.sizeX() ? 1 : 0; }
  minorDim(): number { return this.sizeY() < this.sizeX() ? 1 : 0; }
  boundingBox2f(): Box2f { const d = this._data; return new Box2f(d[0]!, d[1]!, d[2]!, d[3]!); }
  size2f(): V2f { return this.size(); }
  boundingCircle2f(): Circle2f {
    if (this.isInvalid()) return new Circle2f(new V2f(NaN, NaN), -1);
    const c = this.center(), s = this.size();
    return new Circle2f(new V2f(c.x, c.y), 0.5 * Math.sqrt(s.x * s.x + s.y * s.y));
  }
  /** By a vector or a number on every side, by one vector for min and one for max, or by a number per side (minX, maxX, minY, maxY). */
  enlargedBy(a0: V2f | number, a1?: V2f | number, a2?: number, a3?: number): Box2f {
    const d = this._data;
    if (typeof a0 === "number") {
      if (a1 === undefined) return new Box2f(d[0]! - a0, d[1]! - a0, d[2]! + a0, d[3]! + a0);
      return new Box2f(d[0]! - a0, d[1]! - a2!, d[2]! + (a1 as number), d[3]! + a3!);
    }
    const m = (a1 ?? a0) as V2f;
    return new Box2f(d[0]! - a0.x, d[1]! - a0.y, d[2]! + m.x, d[3]! + m.y);
  }
  enlargeBy(a0: V2f | number, a1?: V2f | number, a2?: number, a3?: number): void { this._set(this.enlargedBy(a0, a1, a2, a3)); }
  /** By a vector or a number on every side, by one vector for min and one for max, or by a number per side (minX, maxX, minY, maxY). */
  shrunkBy(a0: V2f | number, a1?: V2f | number, a2?: number, a3?: number): Box2f {
    const d = this._data;
    if (typeof a0 === "number") {
      if (a1 === undefined) return new Box2f(d[0]! + a0, d[1]! + a0, d[2]! - a0, d[3]! - a0);
      return new Box2f(d[0]! + a0, d[1]! + a2!, d[2]! - (a1 as number), d[3]! - a3!);
    }
    const m = (a1 ?? a0) as V2f;
    return new Box2f(d[0]! + a0.x, d[1]! + a0.y, d[2]! - m.x, d[3]! - m.y);
  }
  shrinkBy(a0: V2f | number, a1?: V2f | number, a2?: number, a3?: number): void { this._set(this.shrunkBy(a0, a1, a2, a3)); }
  scaledFromCenterBy(factor: number | V2f): Box2f {
    const d = this._data;
    const s0 = d[2]! - d[0]!, i0 = (s0 * (typeof factor === "number" ? factor : factor.x) - s0) / 2; const s1 = d[3]! - d[1]!, i1 = (s1 * (typeof factor === "number" ? factor : factor.y) - s1) / 2;
    return new Box2f(d[0]! - i0, d[1]! - i1, d[2]! + i0, d[3]! + i1);
  }
  enlargedByRelativeEps(eps: number): Box2f { return this.enlargedBy(eps * this.size().length()); }
  enlargeByRelativeEps(eps: number): void { this._set(this.enlargedByRelativeEps(eps)); }
  clamped(p: V2f): V2f { const d = this._data; return new V2f(p.x < d[0]! ? d[0]! : p.x > d[2]! ? d[2]! : p.x, p.y < d[1]! ? d[1]! : p.y > d[3]! ? d[3]! : p.y); }
  /** The squared distance of a point to the box; 0 inside. */
  distanceSquared(p: V2f): number { const d = this._data; return (p.x < d[0]! ? (d[0]! - p.x) * (d[0]! - p.x) : p.x > d[2]! ? (p.x - d[2]!) * (p.x - d[2]!) : 0) + (p.y < d[1]! ? (d[1]! - p.y) * (d[1]! - p.y) : p.y > d[3]! ? (p.y - d[3]!) * (p.y - d[3]!) : 0); }
  distance(p: V2f): number { const d = this._data; return Math.sqrt((p.x < d[0]! ? (d[0]! - p.x) * (d[0]! - p.x) : p.x > d[2]! ? (p.x - d[2]!) * (p.x - d[2]!) : 0) + (p.y < d[1]! ? (d[1]! - p.y) * (d[1]! - p.y) : p.y > d[3]! ? (p.y - d[3]!) * (p.y - d[3]!) : 0)); }
  /** The point at the fractions t of the box: one for all axes, a vector, or one per axis. */
  lerp(t: number | V2f, y?: number): V2f {
    const d = this._data;
    const t0 = typeof t === "number" ? t : t.x; const t1 = typeof t === "number" ? (y ?? t) : t.y;
    return new V2f(d[0]! * (1 - t0) + d[2]! * t0, d[1]! * (1 - t1) + d[3]! * t1);
  }
  /** The fractions at which a point (a vector, or its components) lies in the box. */
  invLerp(p: number | V2f, y?: number): V2f {
    const d = this._data;
    const p0 = typeof p === "number" ? p : p.x; const p1 = typeof p === "number" ? y! : p.y;
    return new V2f((d[0]! - p0) / (d[0]! - d[2]!), (d[1]! - p1) / (d[1]! - d[3]!));
  }
  splitRight(splitValue: V2f | number): Box2f {
    const d = this._data;
    if (typeof splitValue === "number") { if (splitValue > d[2]!) return Box2f.invalid; if (splitValue <= d[0]!) return new Box2f(d[0]!, d[1]!, d[2]!, d[3]!); return new Box2f(splitValue, d[1]!, d[2]!, d[3]!); }
    return new Box2f(splitValue.x > d[0]! ? splitValue.x : d[0]!, splitValue.y > d[1]! ? splitValue.y : d[1]!, d[2]!, d[3]!);
  }
  splitLeft(splitValue: V2f | number): Box2f {
    const d = this._data;
    if (typeof splitValue === "number") { if (splitValue < d[0]!) return Box2f.invalid; if (splitValue >= d[2]!) return new Box2f(d[0]!, d[1]!, d[2]!, d[3]!); return new Box2f(d[0]!, d[1]!, splitValue, d[3]!); }
    return new Box2f(d[0]!, d[1]!, splitValue.x < d[2]! ? splitValue.x : d[2]!, splitValue.y < d[3]! ? splitValue.y : d[3]!);
  }
  splitTop(splitAtY: number): Box2f { const d = this._data; if (splitAtY > d[3]!) return Box2f.invalid; if (splitAtY <= d[1]!) return new Box2f(d[0]!, d[1]!, d[2]!, d[3]!); return new Box2f(d[0]!, splitAtY, d[2]!, d[3]!); }
  splitBottom(splitAtY: number): Box2f { const d = this._data; if (splitAtY < d[1]!) return Box2f.invalid; if (splitAtY >= d[3]!) return new Box2f(d[0]!, d[1]!, d[2]!, d[3]!); return new Box2f(d[0]!, d[1]!, d[2]!, splitAtY); }
  splitLeftBottom(splitAt: V2f): Box2f { const d = this._data; if (splitAt.x < d[0]! || splitAt.y < d[1]!) return Box2f.invalid; return new Box2f(d[0]!, d[1]!, splitAt.x, splitAt.y); }
  splitRightBottom(splitAt: V2f): Box2f { const d = this._data; if (splitAt.x > d[2]! || splitAt.y < d[1]!) return Box2f.invalid; return new Box2f(splitAt.x, d[1]!, d[2]!, splitAt.y); }
  splitLeftTop(splitAt: V2f): Box2f { const d = this._data; if (splitAt.x < d[0]! || splitAt.y > d[3]!) return Box2f.invalid; return new Box2f(d[0]!, splitAt.y, splitAt.x, d[3]!); }
  splitRightTop(splitAt: V2f): Box2f { const d = this._data; if (splitAt.x > d[2]! || splitAt.y > d[3]!) return Box2f.invalid; return new Box2f(splitAt.x, splitAt.y, d[2]!, d[3]!); }
  /** The box grown to hold a point or another box. */
  extendedBy(o: Box2f | V2f): Box2f {
    const d = this._data;
    if (o instanceof Box2f) { const b = o._data; return new Box2f(b[0]! < d[0]! ? b[0]! : d[0]!, b[1]! < d[1]! ? b[1]! : d[1]!, b[2]! > d[2]! ? b[2]! : d[2]!, b[3]! > d[3]! ? b[3]! : d[3]!); }
    return new Box2f(o.x < d[0]! ? o.x : d[0]!, o.y < d[1]! ? o.y : d[1]!, o.x > d[2]! ? o.x : d[2]!, o.y > d[3]! ? o.y : d[3]!);
  }
  /** Grows this box in place. */
  extendBy(o: Box2f | V2f): void { this._set(this.extendedBy(o)); }
  /** In place; returns this box. */
  extendXBy(x: number): Box2f { const d = this._data; if (x < d[0]!) d[0] = x; if (x > d[2]!) d[2] = x; return this; }
  /** In place; returns this box. */
  extendYBy(y: number): Box2f { const d = this._data; if (y < d[1]!) d[1] = y; if (y > d[3]!) d[3] = y; return this; }
  /** In place; returns this box. */
  extendDimBy(dim: number, x: number): Box2f { const d = this._data; if (x < d[dim]!) d[dim] = x; if (x > d[dim + 2]!) d[dim + 2] = x; return this; }
  /** Swaps min and max where they are the wrong way round (the invalid box stays); in place, returns this. */
  repair(): Box2f { const d = this._data; if (d[0]! === 3.402820018375656e+38 && d[2]! === -3.402820018375656e+38 && d[1]! === 3.402820018375656e+38 && d[3]! === -3.402820018375656e+38) return this; if (d[0]! > d[2]!) { const t = d[0]!; d[0] = d[2]!; d[2] = t; } if (d[1]! > d[3]!) { const t = d[1]!; d[1] = d[3]!; d[3] = t; } return this; }
  /** Makes this the invalid box; returns this. */
  invalidate(): Box2f { const d = this._data; d[0] = 3.402820018375656e+38; d[2] = -3.402820018375656e+38; d[1] = 3.402820018375656e+38; d[3] = -3.402820018375656e+38; return this; }
  /** Whether a point or a box lies inside, the border included. */
  contains(o: V2f | Box2f): boolean {
    const d = this._data;
    if (o instanceof Box2f) { const b = o._data; return b[0]! >= d[0]! && b[2]! <= d[2]! && b[1]! >= d[1]! && b[3]! <= d[3]!; }
    const p = o as V2f;
    return p.x >= d[0]! && p.x <= d[2]! && p.y >= d[1]! && p.y <= d[3]!;
  }
  /** @internal Aardvark.Base's Box.Intersects: boxes that only touch do not intersect. */
  _overlaps(o: Box2f): boolean { const d = this._data; const b = o._data; if (d[0]! - 0 >= b[2]! || d[2]! + 0 <= b[0]!) return false; if (d[1]! - 0 >= b[3]! || d[3]! + 0 <= b[1]!) return false; return true; }
  /**
   * As Aardvark.Base: whether the boxes overlap; boxes that only touch (within `eps`, a number or one per axis, when
   * given) do not intersect. Also against a line, triangle, quad, ray and a line by normal and distance (Plane2).
   */
  intersects(o: Box2f | { readonly p0: V2f; readonly p1: V2f } | { readonly p0: V2f; readonly p1: V2f; readonly p2: V2f } | { readonly p0: V2f; readonly p1: V2f; readonly p2: V2f; readonly p3: V2f } | { readonly origin: V2f; readonly direction: V2f } | { readonly normal: V2f; readonly distance: number }, eps?: number | V2f): boolean {
    const d = this._data;
    if (o instanceof Box2f) {
      const b = o._data;
      const e0 = eps === undefined ? 0 : typeof eps === "number" ? eps : eps.x; const e1 = eps === undefined ? 0 : typeof eps === "number" ? eps : eps.y;
      if (d[0]! - e0 >= b[2]! || d[2]! + e0 <= b[0]!) return false; if (d[1]! - e1 >= b[3]! || d[3]! + e1 <= b[1]!) return false;
      return true;
    }
    const g = o as any;
    if (g.p3 !== undefined) {
      const o0 = this.outsideFlags(g.p0); if (o0 === 0) return true;
      const o1 = this.outsideFlags(g.p1); if (o1 === 0) return true;
      const o2 = this.outsideFlags(g.p2); if (o2 === 0) return true;
      const o3 = this.outsideFlags(g.p3); if (o3 === 0) return true;
      if ((o0 & o1 & o2 & o3) !== 0) return false;
      if (this.intersectsLine(g.p0, g.p1, o0, o1) || this.intersectsLine(g.p1, g.p2, o1, o2) || this.intersectsLine(g.p2, g.p3, o2, o3) || this.intersectsLine(g.p3, g.p0, o3, o0)) return true;
      // what is left: the quad holds the whole box, so its corner min
      const left = (a: V2f, b: V2f): number => (d[0]! - a.x) * (a.y - b.y) + (d[1]! - a.y) * (b.x - a.x);
      return left(g.p0, g.p1) >= 0 && left(g.p1, g.p2) >= 0 && left(g.p2, g.p3) >= 0 && left(g.p3, g.p0) >= 0;
    }
    if (g.p2 !== undefined) return this.intersectsTriangle(g.p0, g.p1, g.p2);
    if (g.p1 !== undefined) return this.intersectsLine(g.p0, g.p1);
    if (g.direction !== undefined) {
      // corners on both sides of the ray's line
      const nx = -g.direction.y, ny = g.direction.x, ox = g.origin.x, oy = g.origin.y;
      const d0 = nx * (d[0]! - ox) + ny * (d[1]! - oy), d1 = nx * (d[2]! - ox) + ny * (d[1]! - oy), d2 = nx * (d[2]! - ox) + ny * (d[3]! - oy), d3 = nx * (d[0]! - ox) + ny * (d[3]! - oy);
      return Math.min(d0, d1, d2, d3) <= 0 && Math.max(d0, d1, d2, d3) >= 0;
    }
    if (g.normal !== undefined) {
      // Plane2.Divides of the corners: they do not all lie on the same side (by the sign of their height)
      const h = (x: number, y: number): number => Math.sign(g.normal.x * x + g.normal.y * y - g.distance);
      const s0 = h(d[0]!, d[1]!);
      return h(d[2]!, d[1]!) !== s0 || h(d[0]!, d[3]!) !== s0 || h(d[2]!, d[3]!) !== s0;
    }
    return false;
  }
  /** Box.Flags of the sides a point lies outside of (or a box reaches over): MinX 0x41, MinY 0x82, MinZ 0x104, MaxX 0x208, MaxY 0x410, MaxZ 0x820. */
  outsideFlags(o: V2f | Box2f): number {
    const d = this._data; let bf = 0;
    if (o instanceof Box2f) { const b = o._data; if (b[0]! < d[0]!) bf |= 65; if (b[2]! > d[2]!) bf |= 520; if (b[1]! < d[1]!) bf |= 130; if (b[3]! > d[3]!) bf |= 1040; return bf; }
    if (o.x < d[0]!) bf |= 65; else if (o.x > d[2]!) bf |= 520; if (o.y < d[1]!) bf |= 130; else if (o.y > d[3]!) bf |= 1040;
    return bf;
  }
  /** Whether the segment p0 p1 meets the box; the outside flags of the two points may be handed in. */
  intersectsLine(p0: V2f, p1: V2f, out0?: number, out1?: number): boolean {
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
        if ((this.outsideFlags(new V2f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y))) & ~65) === 0) return true;
      }
      if ((bf & 520) !== 0) {
        if (dd === 0 && p0.x > d[2]!) return false;
        const t = (d[2]! - p0.x) / dd;
        if ((this.outsideFlags(new V2f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y))) & ~520) === 0) return true;
      }
    }
    if ((bf & 1170) !== 0) {
      const dd = p1.y - p0.y;
      if ((bf & 130) !== 0) {
        if (dd === 0 && p0.y < d[1]!) return false;
        const t = (d[1]! - p0.y) / dd;
        if ((this.outsideFlags(new V2f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y))) & ~130) === 0) return true;
      }
      if ((bf & 1040) !== 0) {
        if (dd === 0 && p0.y > d[3]!) return false;
        const t = (d[3]! - p0.y) / dd;
        if ((this.outsideFlags(new V2f(p0.x + t * (p1.x - p0.x), p0.y + t * (p1.y - p0.y))) & ~1040) === 0) return true;
      }
    }
    return false;
  }
  /** The point of the box closest to the query point. */
  getClosestPointOn(query: V2f): V2f { const d = this._data; return new V2f(query.x < d[0]! ? d[0]! : query.x > d[2]! ? d[2]! : query.x, query.y < d[1]! ? d[1]! : query.y > d[3]! ? d[3]! : query.y); }
  intersectsTriangle(p0: V2f, p1: V2f, p2: V2f): boolean {
    const out0 = this.outsideFlags(p0); if (out0 === 0) return true;
    const out1 = this.outsideFlags(p1); if (out1 === 0) return true;
    const out2 = this.outsideFlags(p2); if (out2 === 0) return true;
    if ((out0 & out1 & out2) !== 0) return false;
    if (this.intersectsLine(p0, p1, out0, out1) || this.intersectsLine(p1, p2, out1, out2) || this.intersectsLine(p2, p0, out2, out0)) return true;
    // what is left: the triangle holds the whole box, so its corner min
    const d = this._data;
    const ax = d[0]! - p0.x, ay = d[1]! - p0.y, ux = p1.x - p0.x, uy = p1.y - p0.y, vx = p2.x - p0.x, vy = p2.y - p0.y;
    let cross = ux * vy - uy * vx;
    if (Math.abs(cross) < 1e-5) return false;
    cross = 1 / cross;
    const t0 = (ay * vx - ax * vy) * cross; if (t0 < 0 || t0 > 1) return false;
    const t1 = (ay * ux - ax * uy) * cross; if (t1 < 0 || t1 > 1) return false;
    return t0 + t1 < 1;
  }
  /** The distance between two boxes; 0 when they overlap. */
  getMinimalDistanceTo(o: Box2f): number {
    const d = this._data; const b = o._data;
    const gap = (i: number): number => (d[i]! > b[i + 2]! ? d[i]! - b[i + 2]! : d[i + 2]! < b[i]! ? b[i]! - d[i + 2]! : 0);
    const distX = gap(0), distY = gap(1);
    if (distX === 0 && distY === 0) return 0;
    if (distX === 0) return Math.fround(distY);
    if (distY === 0) return Math.fround(distX);
    // corner to corner: 0 is min, 1 (max.x, min.y), 2 (min.x, max.y), 3 max
    const [x0, x1] = d[0]! > b[2]! ? [d[0]!, b[2]!] : [d[2]!, b[0]!];
    const [y0, y1] = d[1]! > b[3]! ? [d[1]!, b[3]!] : [d[3]!, b[1]!];
    return Math.fround(Math.sqrt((x0 - x1) * (x0 - x1) + (y0 - y1) * (y0 - y1)));
  }
  /** Whether min and max differ by no more than the tolerance (four machine epsilons when none is given). */
  approximateEquals(o: Box2f, tolerance: number = 4.76837158203125e-7): boolean { const d = this._data; const b = o._data; for (let i = 0; i < 4; i++) if (!(Math.abs(d[i]! - b[i]!) <= tolerance)) return false; return true; }
  static "=="(a: Box2f, b: Box2f): boolean { const x = a._data, y = b._data; for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return false; return true; }
  static "!="(a: Box2f, b: Box2f): boolean { return !Box2f["=="](a, b); }
  static "+"(box: Box2f, v: V2f): Box2f { const d = box._data; return new Box2f(d[0]! + v.x, d[1]! + v.y, d[2]! + v.x, d[3]! + v.y); }
  static "-"(box: Box2f, v: V2f): Box2f { const d = box._data; return new Box2f(d[0]! - v.x, d[1]! - v.y, d[2]! - v.x, d[3]! - v.y); }
  translated(shift: V2f): Box2f { const d = this._data; return this.isInvalid() ? Box2f.invalid : new Box2f(d[0]! + shift.x, d[1]! + shift.y, d[2]! + shift.x, d[3]! + shift.y); }
  scaled(factor: V2f): Box2f { const d = this._data; return this.isInvalid() ? Box2f.invalid : new Box2f(d[0]! * factor.x, d[1]! * factor.y, d[2]! * factor.x, d[3]! * factor.y); }
  /** The box around this box transformed by a matrix (or the forward matrix of a trafo): its affine part, column by column. */
  transformed(trafo: M33f | { readonly forward: M33f }): Box2f {
    const d = this._data;
    if (d[0]! > d[2]! || d[1]! > d[3]!) return Box2f.invalid;
    const m = ((trafo as any).forward ?? trafo)._data as ArrayLike<number>;
    const r = new Box2f(m[2]!, m[5]!, m[2]!, m[5]!), o = r._data;
    for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) {
      const av = m[row * 3 + col]! * d[col]!, bv = m[row * 3 + col]! * d[col + 2]!;
      if (av < bv) { o[row] = o[row]! + av; o[row + 2] = o[row + 2]! + bv; } else { o[row] = o[row]! + bv; o[row + 2] = o[row + 2]! + av; }
    }
    return r;
  }
  /** Corner by index: bit 0 picks max.x, bit 1 max.y. */
  corner(index: number): V2f { const d = this._data; return new V2f((index & 1) === 0 ? d[0]! : d[2]!, (index & 2) === 0 ? d[1]! : d[3]!); }
  computeCorners(): V2f[] { const d = this._data; return [new V2f(d[0]!, d[1]!), new V2f(d[2]!, d[1]!), new V2f(d[0]!, d[3]!), new V2f(d[2]!, d[3]!)]; }
  corners(): V2f[] { return this.computeCorners(); }
  computeCornersCCW(): V2f[] { const d = this._data; return [new V2f(d[0]!, d[1]!), new V2f(d[2]!, d[1]!), new V2f(d[2]!, d[3]!), new V2f(d[0]!, d[3]!)]; }
  // </generated>
}
