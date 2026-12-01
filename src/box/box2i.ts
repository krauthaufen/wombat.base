// Box2i — 2D axis-aligned bounding box, int32 components.
//
// Backed by an `Int32Array(4)` flat-storing
// `[min.x, min.y, max.x, max.y]`. The "empty" sentinel uses
// [INT32_MAX, INT32_MAX, INT32_MIN, INT32_MIN] (Int32Array can't
// hold +/-Inf), preserving the F# convention that
// `empty.extend(p)` yields the singleton box at p.
//
// Boxes do NOT carry the math operator brand: `box + box` has no
// useful meaning, so the operator-rewrite plugin should not touch
// them. Use `extend` / `union` / `intersection` explicitly.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V2i } from "../vector/v2i.js";
import { Box2d } from "../box/box2d.js";
import type { Box2f } from "../box/box2f.js";
// <generated imports>
import { V2d } from "../vector/v2d.js";
import { V2f } from "../vector/v2f.js";
import { Range1i } from "../box/range1i.js";
import { Circle2d } from "../geometry/circle2d.js";
import type { M33d } from "../matrix/m33d.js";
// </generated imports>

const I32_BYTES = 4;
const COMPONENT_COUNT = 4;
const BYTES = COMPONENT_COUNT * I32_BYTES;

const I32_MAX = 2147483647;
const I32_MIN = -2147483648;

export class Box2i {
  /** @internal */
  readonly _data: Int32Array;

  /**
   * The numbers of min then max, and Aardvark.Base's other forms: a point, min and max, three or four points (their
   * bounds), a box (a copy, also of another scalar type), two to four boxes (their union), a range per axis, an array
   * or iterable of points or boxes (optionally `start`, `count`).
   */
  constructor();
  constructor(minX: number, minY?: number, maxX?: number, maxY?: number);
  constructor(p0: V2i, p1?: V2i, p2?: V2i, p3?: V2i);
  constructor(b0: Box2d | Box2f | Box2i, b1?: Box2i, b2?: Box2i, b3?: Box2i);
  constructor(rangeX: Range1i, rangeY: Range1i);
  constructor(items: Iterable<V2i | Box2i>, start?: number, count?: number);
  constructor(a?: any, b?: any, c?: any, d?: any) {
    this._data = new Int32Array(4);
    if (a === undefined || typeof a === "number") { this._data[0] = a ?? 0; this._data[1] = b ?? 0; this._data[2] = c ?? 0; this._data[3] = d ?? 0; }
    else Box2i._init(this._data, arguments);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): Box2i {
    const b = Object.create(Box2i.prototype) as { _data: Int32Array };
    b._data = new Int32Array(buffer, byteOffset, COMPONENT_COUNT);
    return b as Box2i;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  static get empty(): Box2i {
    return new Box2i(I32_MAX, I32_MAX, I32_MIN, I32_MIN);
  }

  static fromMinMax(min: V2i, max: V2i): Box2i {
    return new Box2i(min.x, min.y, max.x, max.y);
  }

  static fromCenterRadius(center: V2i, radius: number): Box2i {
    return new Box2i(
      center.x - radius, center.y - radius,
      center.x + radius, center.y + radius,
    );
  }


  static fromBoxes(boxes: Iterable<Box2i>): Box2i {
    let mnx = I32_MAX, mny = I32_MAX, mxx = I32_MIN, mxy = I32_MIN;
    for (const b of boxes) {
      if (b._data[0]! < mnx) mnx = b._data[0]!;
      if (b._data[1]! < mny) mny = b._data[1]!;
      if (b._data[2]! > mxx) mxx = b._data[2]!;
      if (b._data[3]! > mxy) mxy = b._data[3]!;
    }
    return new Box2i(mnx, mny, mxx, mxy);
  }

  /** Fresh copy of the min corner. */
  get min(): V2i { return new V2i(this._data[0]!, this._data[1]!); }
  set min(v: V2i) { this._data[0] = v.x; this._data[1] = v.y; }
  /** Fresh copy of the max corner. */
  get max(): V2i { return new V2i(this._data[2]!, this._data[3]!); }
  set max(v: V2i) { this._data[2] = v.x; this._data[3] = v.y; }

  /** As Aardvark.Base: no extent along some axis (min >= max), so a flat box or a point is empty too. Use isInvalid() for min > max. */
  isEmpty(): boolean { return this._data[0]! >= this._data[2]! || this._data[1]! >= this._data[3]!; }
  /** As Aardvark.Base: min <= max along every axis. */
  isValid(): boolean { return this._data[0]! <= this._data[2]! && this._data[1]! <= this._data[3]!; }

  size(): V2i {
    return new V2i(this._data[2]! - this._data[0]!, this._data[3]! - this._data[1]!);
  }
  center(): V2i {
    return new V2i(
      (this._data[0]! + this._data[2]!) / 2 | 0,
      (this._data[1]! + this._data[3]!) / 2 | 0,
    );
  }
  extents(): V2i { return this.size(); }

  area(): number {
    const sx = this._data[2]! - this._data[0]!;
    const sy = this._data[3]! - this._data[1]!;
    return sx * sy;
  }



  extend(p: V2i | Box2i): Box2i {
    if (p instanceof Box2i) {
      return new Box2i(
        Math.min(this._data[0]!, p._data[0]!),
        Math.min(this._data[1]!, p._data[1]!),
        Math.max(this._data[2]!, p._data[2]!),
        Math.max(this._data[3]!, p._data[3]!),
      );
    }
    return new Box2i(
      Math.min(this._data[0]!, p.x),
      Math.min(this._data[1]!, p.y),
      Math.max(this._data[2]!, p.x),
      Math.max(this._data[3]!, p.y),
    );
  }

  intersection(other: Box2i): Box2i {
    return new Box2i(
      Math.max(this._data[0]!, other._data[0]!),
      Math.max(this._data[1]!, other._data[1]!),
      Math.min(this._data[2]!, other._data[2]!),
      Math.min(this._data[3]!, other._data[3]!),
    );
  }

  union(other: Box2i): Box2i { return this.extend(other); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Box2i)) return false;
    return (
      this._data[0] === other._data[0] && this._data[1] === other._data[1] &&
      this._data[2] === other._data[2] && this._data[3] === other._data[3]
    );
  }

  approxEqual(other: Box2i, eps: number): boolean {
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
    return `Box2i([${this._data[0]}, ${this._data[1]}], [${this._data[2]}, ${this._data[3]}])`;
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
    d[0] = 2147483647; d[2] = -2147483648; d[1] = 2147483647; d[3] = -2147483648;
    const extend = (p: any): void => {
      if (typeof p.x === "number") { if (p.x < d[0]!) d[0] = p.x; if (p.x > d[2]!) d[2] = p.x; if (p.y < d[1]!) d[1] = p.y; if (p.y > d[3]!) d[3] = p.y; }
      else { const b = p._data; for (let k = 0; k < 2; k++) { if (b[k] < d[k]!) d[k] = b[k]; if (b[k + 2] > d[k + 2]!) d[k + 2] = b[k + 2]; } }
    };
    if (len >= 3) { const start = a[1] as number, count = a[2] as number; for (let i = start; i < start + count; i++) extend(a0[i]); }
    else for (const p of a0) extend(p);
  }
  /** @internal */
  _set(o: Box2i): void { const d = this._data, s = o._data; for (let i = 0; i < 4; i++) d[i] = s[i]!; }
  /** @internal Math.Round: halves go to the even neighbour. */
  static _round(x: number): number { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; }
  /** Aardvark.Base's invalid box: min above max at the largest parseable values. */
  static get invalid(): Box2i { return new Box2i(2147483647, 2147483647, -2147483648, -2147483648); }
  static get infinite(): Box2i { return new Box2i(-2147483648, -2147483648, 2147483647, 2147483647); }
  get oo(): V2i { const d = this._data; return new V2i(d[0]!, d[1]!); }
  get oi(): V2i { const d = this._data; return new V2i(d[0]!, d[3]!); }
  get io(): V2i { const d = this._data; return new V2i(d[2]!, d[1]!); }
  get ii(): V2i { const d = this._data; return new V2i(d[2]!, d[3]!); }
  static get unit(): Box2i { return new Box2i(0, 0, 1, 1); }
  /** @internal */
  static _size(a: any, b?: number): V2i { return typeof a === "number" ? new V2i(a, b!) : typeof a.x === "number" ? a : a.size2i(); }
  static fromSize(size: V2i | { size2i(): V2i } | number, height?: number): Box2i { const s = Box2i._size(size, height); return new Box2i(0, 0, s.x, s.y); }
  static fromMinAndSize(min: V2i | number, size: V2i | { size2i(): V2i } | number, width?: number, height?: number): Box2i {
    if (typeof min === "number") return new Box2i(min, size as number, min + width!, (size as number) + height!);
    const s = Box2i._size(size, width); return new Box2i(min.x, min.y, min.x + s.x, min.y + s.y);
  }
  static fromCenterAndSize(center: V2i | number, size: V2i | { size2i(): V2i } | number, width?: number, height?: number): Box2i {
    const cx = typeof center === "number" ? center : center.x, cy = typeof center === "number" ? (size as number) : center.y;
    const s = typeof center === "number" ? new V2i(width!, height!) : Box2i._size(size, width);
    return new Box2i(cx - Math.trunc(s.x / 2), cy - Math.trunc(s.y / 2), cx + Math.trunc(s.x / 2), cy + Math.trunc(s.y / 2));
  }
  /** The box around the points of an iterable (the empty box for none), or around two points. */
  static fromPoints(points: Iterable<V2i> | V2i, p1?: V2i): Box2i {
    if (p1 !== undefined) { const p0 = points as V2i; return new Box2i(p0.x < p1.x ? p0.x : p1.x, p0.y < p1.y ? p0.y : p1.y, p0.x > p1.x ? p0.x : p1.x, p0.y > p1.y ? p0.y : p1.y); }
    const r = Box2i.empty, d = r._data;
    for (const p of points as Iterable<V2i>) { if (p.x < d[0]!) d[0] = p.x; if (p.x > d[2]!) d[2] = p.x; if (p.y < d[1]!) d[1] = p.y; if (p.y > d[3]!) d[3] = p.y; }
    return r;
  }
  isNonEmpty(): boolean { return !this.isEmpty(); }
  isInvalid(): boolean { const d = this._data; return d[0]! > d[2]! || d[1]! > d[3]!; }
  isInfinite(): boolean { const d = this._data; return d[0]! === -2147483648 && d[2]! === 2147483647 && d[1]! === -2147483648 && d[3]! === 2147483647; }
  sizeX(): number { const d = this._data; return ((d[2]! - d[0]!) | 0); }
  rangeX(): Range1i { const d = this._data; return new Range1i(d[0]!, d[2]!); }
  sizeY(): number { const d = this._data; return ((d[3]! - d[1]!) | 0); }
  rangeY(): Range1i { const d = this._data; return new Range1i(d[1]!, d[3]!); }
  left(): number { return this._data[0]!; }
  right(): number { return this._data[2]!; }
  top(): number { return this._data[1]!; }
  bottom(): number { return this._data[3]!; }
  majorDim(): number { return this.sizeY() > this.sizeX() ? 1 : 0; }
  minorDim(): number { return this.sizeY() < this.sizeX() ? 1 : 0; }
  boundingBox2i(): Box2i { const d = this._data; return new Box2i(d[0]!, d[1]!, d[2]!, d[3]!); }
  size2i(): V2i { return this.size(); }
  boundingCircle2d(): Circle2d {
    if (this.isInvalid()) return new Circle2d(new V2d(NaN, NaN), -1);
    const c = this.center(), s = this.size();
    return new Circle2d(new V2d(c.x, c.y), 0.5 * Math.sqrt(s.x * s.x + s.y * s.y));
  }
  /** By a vector or a number on every side, by one vector for min and one for max, or by a number per side (minX, maxX, minY, maxY). */
  enlargedBy(a0: V2i | number, a1?: V2i | number, a2?: number, a3?: number): Box2i {
    const d = this._data;
    if (typeof a0 === "number") {
      if (a1 === undefined) return new Box2i(d[0]! - a0, d[1]! - a0, d[2]! + a0, d[3]! + a0);
      return new Box2i(d[0]! - a0, d[1]! - a2!, d[2]! + (a1 as number), d[3]! + a3!);
    }
    const m = (a1 ?? a0) as V2i;
    return new Box2i(d[0]! - a0.x, d[1]! - a0.y, d[2]! + m.x, d[3]! + m.y);
  }
  enlargeBy(a0: V2i | number, a1?: V2i | number, a2?: number, a3?: number): void { this._set(this.enlargedBy(a0, a1, a2, a3)); }
  /** By a vector or a number on every side, by one vector for min and one for max, or by a number per side (minX, maxX, minY, maxY). */
  shrunkBy(a0: V2i | number, a1?: V2i | number, a2?: number, a3?: number): Box2i {
    const d = this._data;
    if (typeof a0 === "number") {
      if (a1 === undefined) return new Box2i(d[0]! + a0, d[1]! + a0, d[2]! - a0, d[3]! - a0);
      return new Box2i(d[0]! + a0, d[1]! + a2!, d[2]! - (a1 as number), d[3]! - a3!);
    }
    const m = (a1 ?? a0) as V2i;
    return new Box2i(d[0]! + a0.x, d[1]! + a0.y, d[2]! - m.x, d[3]! - m.y);
  }
  shrinkBy(a0: V2i | number, a1?: V2i | number, a2?: number, a3?: number): void { this._set(this.shrunkBy(a0, a1, a2, a3)); }
  clamped(p: V2i): V2i { const d = this._data; return new V2i(p.x < d[0]! ? d[0]! : p.x > d[2]! ? d[2]! : p.x, p.y < d[1]! ? d[1]! : p.y > d[3]! ? d[3]! : p.y); }
  /** The point at the fractions t, rounded to integers (halves to even). */
  lerp(t: number | V2d | V2f): V2i { const d = this._data; const t0 = typeof t === "number" ? t : t.x; const t1 = typeof t === "number" ? t : t.y; return new V2i(Box2i._round(d[0]! * (1 - t0) + d[2]! * t0), Box2i._round(d[1]! * (1 - t1) + d[3]! * t1)); }
  invLerp(p: V2i): V2d { const d = this._data; return new V2d((d[0]! - p.x) / (d[0]! - d[2]!), (d[1]! - p.y) / (d[1]! - d[3]!)); }
  splitRight(splitValue: V2i | number): Box2i {
    const d = this._data;
    if (typeof splitValue === "number") { if (splitValue > d[2]!) return Box2i.invalid; if (splitValue <= d[0]!) return new Box2i(d[0]!, d[1]!, d[2]!, d[3]!); return new Box2i(splitValue, d[1]!, d[2]!, d[3]!); }
    return new Box2i(splitValue.x > d[0]! ? splitValue.x : d[0]!, splitValue.y > d[1]! ? splitValue.y : d[1]!, d[2]!, d[3]!);
  }
  splitLeft(splitValue: V2i | number): Box2i {
    const d = this._data;
    if (typeof splitValue === "number") { if (splitValue < d[0]!) return Box2i.invalid; if (splitValue >= d[2]!) return new Box2i(d[0]!, d[1]!, d[2]!, d[3]!); return new Box2i(d[0]!, d[1]!, splitValue, d[3]!); }
    return new Box2i(d[0]!, d[1]!, splitValue.x < d[2]! ? splitValue.x : d[2]!, splitValue.y < d[3]! ? splitValue.y : d[3]!);
  }
  splitTop(splitAtY: number): Box2i { const d = this._data; if (splitAtY > d[3]!) return Box2i.invalid; if (splitAtY <= d[1]!) return new Box2i(d[0]!, d[1]!, d[2]!, d[3]!); return new Box2i(d[0]!, splitAtY, d[2]!, d[3]!); }
  splitBottom(splitAtY: number): Box2i { const d = this._data; if (splitAtY < d[1]!) return Box2i.invalid; if (splitAtY >= d[3]!) return new Box2i(d[0]!, d[1]!, d[2]!, d[3]!); return new Box2i(d[0]!, d[1]!, d[2]!, splitAtY); }
  splitLeftBottom(splitAt: V2i): Box2i { const d = this._data; if (splitAt.x < d[0]! || splitAt.y < d[1]!) return Box2i.invalid; return new Box2i(d[0]!, d[1]!, splitAt.x, splitAt.y); }
  splitRightBottom(splitAt: V2i): Box2i { const d = this._data; if (splitAt.x > d[2]! || splitAt.y < d[1]!) return Box2i.invalid; return new Box2i(splitAt.x, d[1]!, d[2]!, splitAt.y); }
  splitLeftTop(splitAt: V2i): Box2i { const d = this._data; if (splitAt.x < d[0]! || splitAt.y > d[3]!) return Box2i.invalid; return new Box2i(d[0]!, splitAt.y, splitAt.x, d[3]!); }
  splitRightTop(splitAt: V2i): Box2i { const d = this._data; if (splitAt.x > d[2]! || splitAt.y > d[3]!) return Box2i.invalid; return new Box2i(splitAt.x, splitAt.y, d[2]!, d[3]!); }
  /** The box grown to hold a point or another box. */
  extendedBy(o: Box2i | V2i): Box2i {
    const d = this._data;
    if (o instanceof Box2i) { const b = o._data; return new Box2i(b[0]! < d[0]! ? b[0]! : d[0]!, b[1]! < d[1]! ? b[1]! : d[1]!, b[2]! > d[2]! ? b[2]! : d[2]!, b[3]! > d[3]! ? b[3]! : d[3]!); }
    return new Box2i(o.x < d[0]! ? o.x : d[0]!, o.y < d[1]! ? o.y : d[1]!, o.x > d[2]! ? o.x : d[2]!, o.y > d[3]! ? o.y : d[3]!);
  }
  /** Grows this box in place. */
  extendBy(o: Box2i | V2i): void { this._set(this.extendedBy(o)); }
  /** In place; returns this box. */
  extendXBy(x: number): Box2i { const d = this._data; if (x < d[0]!) d[0] = x; if (x > d[2]!) d[2] = x; return this; }
  /** In place; returns this box. */
  extendYBy(y: number): Box2i { const d = this._data; if (y < d[1]!) d[1] = y; if (y > d[3]!) d[3] = y; return this; }
  /** In place; returns this box. */
  extendDimBy(dim: number, x: number): Box2i { const d = this._data; if (x < d[dim]!) d[dim] = x; if (x > d[dim + 2]!) d[dim + 2] = x; return this; }
  /** Swaps min and max where they are the wrong way round (the invalid box stays); in place, returns this. */
  repair(): Box2i { const d = this._data; if (d[0]! === 2147483647 && d[2]! === -2147483648 && d[1]! === 2147483647 && d[3]! === -2147483648) return this; if (d[0]! > d[2]!) { const t = d[0]!; d[0] = d[2]!; d[2] = t; } if (d[1]! > d[3]!) { const t = d[1]!; d[1] = d[3]!; d[3] = t; } return this; }
  /** Makes this the invalid box; returns this. */
  invalidate(): Box2i { const d = this._data; d[0] = 2147483647; d[2] = -2147483648; d[1] = 2147483647; d[3] = -2147483648; return this; }
  /** Whether a point or a box lies inside, the border included. */
  contains(o: V2i | Box2i): boolean {
    const d = this._data;
    if (o instanceof Box2i) { const b = o._data; return b[0]! >= d[0]! && b[2]! <= d[2]! && b[1]! >= d[1]! && b[3]! <= d[3]!; }
    const p = o as V2i;
    return p.x >= d[0]! && p.x <= d[2]! && p.y >= d[1]! && p.y <= d[3]!;
  }
  /** @internal Aardvark.Base's Box.Intersects: boxes that only touch do not intersect. */
  _overlaps(o: Box2i): boolean { const d = this._data; const b = o._data; if (d[0]! - 0 >= b[2]! || d[2]! + 0 <= b[0]!) return false; if (d[1]! - 0 >= b[3]! || d[3]! + 0 <= b[1]!) return false; return true; }
  /**
   * As Aardvark.Base: whether the boxes overlap; boxes that only touch (within `eps`, a number or one per axis, when
   * given) do not intersect.
   */
  intersects(o: Box2i, eps?: number | V2i): boolean {
    const d = this._data;
    if (o instanceof Box2i) {
      const b = o._data;
      const e0 = eps === undefined ? 0 : typeof eps === "number" ? eps : eps.x; const e1 = eps === undefined ? 0 : typeof eps === "number" ? eps : eps.y;
      if (d[0]! - e0 >= b[2]! || d[2]! + e0 <= b[0]!) return false; if (d[1]! - e1 >= b[3]! || d[3]! + e1 <= b[1]!) return false;
      return true;
    }
    return false;
  }
  /** Box.Flags of the sides a point lies outside of (or a box reaches over): MinX 0x41, MinY 0x82, MinZ 0x104, MaxX 0x208, MaxY 0x410, MaxZ 0x820. */
  outsideFlags(o: V2i | Box2i): number {
    const d = this._data; let bf = 0;
    if (o instanceof Box2i) { const b = o._data; if (b[0]! < d[0]!) bf |= 65; if (b[2]! > d[2]!) bf |= 520; if (b[1]! < d[1]!) bf |= 130; if (b[3]! > d[3]!) bf |= 1040; return bf; }
    if (o.x < d[0]!) bf |= 65; else if (o.x > d[2]!) bf |= 520; if (o.y < d[1]!) bf |= 130; else if (o.y > d[3]!) bf |= 1040;
    return bf;
  }
  /** Whether min and max differ by no more than the tolerance (four machine epsilons when none is given). */
  approximateEquals(o: Box2i, tolerance: number = 4): boolean { const d = this._data; const b = o._data; for (let i = 0; i < 4; i++) if (!(Math.abs(d[i]! - b[i]!) <= tolerance)) return false; return true; }
  static "=="(a: Box2i, b: Box2i): boolean { const x = a._data, y = b._data; for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return false; return true; }
  static "!="(a: Box2i, b: Box2i): boolean { return !Box2i["=="](a, b); }
  static "+"(box: Box2i, v: V2i): Box2i { const d = box._data; return new Box2i(d[0]! + v.x, d[1]! + v.y, d[2]! + v.x, d[3]! + v.y); }
  static "-"(box: Box2i, v: V2i): Box2i { const d = box._data; return new Box2i(d[0]! - v.x, d[1]! - v.y, d[2]! - v.x, d[3]! - v.y); }
  translated(shift: V2i): Box2i { const d = this._data; return this.isInvalid() ? Box2i.invalid : new Box2i(d[0]! + shift.x, d[1]! + shift.y, d[2]! + shift.x, d[3]! + shift.y); }
  scaled(factor: V2i): Box2i { const d = this._data; return this.isInvalid() ? Box2i.invalid : new Box2i(d[0]! * factor.x, d[1]! * factor.y, d[2]! * factor.x, d[3]! * factor.y); }
  /** The box around this box transformed by a matrix (or the forward matrix of a trafo): its affine part, column by column. */
  transformed(trafo: M33d | { readonly forward: M33d }): Box2d {
    const d = this._data;
    if (d[0]! > d[2]! || d[1]! > d[3]!) return Box2d.invalid;
    const m = ((trafo as any).forward ?? trafo)._data as ArrayLike<number>;
    const r = new Box2d(m[2]!, m[5]!, m[2]!, m[5]!), o = r._data;
    for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) {
      const av = m[row * 3 + col]! * d[col]!, bv = m[row * 3 + col]! * d[col + 2]!;
      if (av < bv) { o[row] = o[row]! + av; o[row + 2] = o[row + 2]! + bv; } else { o[row] = o[row]! + bv; o[row + 2] = o[row + 2]! + av; }
    }
    return r;
  }
  /** Corner by index: bit 0 picks max.x, bit 1 max.y. */
  corner(index: number): V2i { const d = this._data; return new V2i((index & 1) === 0 ? d[0]! : d[2]!, (index & 2) === 0 ? d[1]! : d[3]!); }
  computeCorners(): V2i[] { const d = this._data; return [new V2i(d[0]!, d[1]!), new V2i(d[2]!, d[1]!), new V2i(d[0]!, d[3]!), new V2i(d[2]!, d[3]!)]; }
  corners(): V2i[] { return this.computeCorners(); }
  computeCornersCCW(): V2i[] { const d = this._data; return [new V2i(d[0]!, d[1]!), new V2i(d[2]!, d[1]!), new V2i(d[2]!, d[3]!), new V2i(d[0]!, d[3]!)]; }
  /** The integer points from min up to, not including, max. */
  *enumerateInsidePoints(): Generator<V2i> { const d = this._data; for (let x = d[0]!; x < d[2]!; x++) for (let y = d[1]!; y < d[3]!; y++) yield new V2i(x, y); }
  // </generated>
}
