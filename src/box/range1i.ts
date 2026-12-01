// Range1i — 1D integer interval [min, max].
//
// Backed by an `Int32Array(2)` storing [min, max]. The "empty"
// sentinel is [INT32_MAX, INT32_MIN] (rather than +Inf/-Inf which
// Int32Array cannot represent). This preserves the F# convention
// that `Range1i.empty.extend(v)` yields the singleton range [v, v]
// without special-casing the first call: any real value v satisfies
// v < INT32_MAX and v > INT32_MIN, so min(empty.min, v) = v and
// max(empty.max, v) = v.
//
// Boxes do NOT carry the math operator brand: there's no
// box+box / box*scalar that the operator-rewrite plugin should
// expand. Use the explicit methods (`extend`, `union`, `intersection`).

import { combineHash, hashNumber } from "../internal/hash.js";
import type { Range1d } from "../box/range1d.js";
import type { Range1f } from "../box/range1f.js";
import { V2i } from "../vector/v2i.js";

const I32_BYTES = 4;
const COMPONENT_COUNT = 2;
const BYTES = COMPONENT_COUNT * I32_BYTES;

const I32_MAX = 2147483647;
const I32_MIN = -2147483648;

export class Range1i {
  /** @internal */
  readonly _data: Int32Array;

  /**
   * `(min, max)`, and Aardvark.Base's other forms: one value (a point range), three or four values (their range),
   * a V2 (min, max), a range (a copy, also of another scalar type), two to four ranges (their union), an array or
   * iterable of values (optionally `start`, `count`).
   */
  constructor();
  constructor(min: number, max?: number, p2?: number, p3?: number);
  constructor(v: V2i);
  constructor(r0: Range1d | Range1f | Range1i, r1?: Range1i, r2?: Range1i, r3?: Range1i);
  constructor(values: Iterable<number>, start?: number, count?: number);
  constructor(a?: any, b?: any, _c?: any, _d?: any) {
    this._data = new Int32Array(2);
    if (typeof a === "number" && typeof b === "number" && arguments.length === 2) { this._data[0] = a; this._data[1] = b; }
    else if (a !== undefined) Range1i._init(this._data, arguments);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): Range1i {
    const r = Object.create(Range1i.prototype) as { _data: Int32Array };
    r._data = new Int32Array(buffer, byteOffset, COMPONENT_COUNT);
    return r as Range1i;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- factories ----------

  /**
   * Empty range: `[INT32_MAX, INT32_MIN]`. Designed so `extend(v)`
   * yields `[v, v]` for any int32 v without special-casing.
   */
  static get empty(): Range1i { return new Range1i(I32_MAX, I32_MIN); }

  static fromMinMax(min: number, max: number): Range1i {
    return new Range1i(min, max);
  }

  static single(value: number): Range1i {
    return new Range1i(value, value);
  }

  static fromValues(values: Iterable<number>): Range1i {
    let mn = I32_MAX, mx = I32_MIN;
    for (const v of values) {
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
    return new Range1i(mn, mx);
  }

  // ---------- accessors ----------

  get min(): number { return this._data[0]!; }
  set min(v: number) { this._data[0] = v; }
  get max(): number { return this._data[1]!; }
  set max(v: number) { this._data[1] = v; }

  /** As Aardvark.Base: no extent along some axis (min >= max), so a flat box or a point is empty too. Use isInvalid() for min > max. */
  isEmpty(): boolean { return this._data[0]! >= this._data[1]!; }
  /** As Aardvark.Base: min <= max along every axis. */
  isValid(): boolean { return this._data[0]! <= this._data[1]!; }
  size(): number { return this._data[1]! - this._data[0]!; }
  /** The middle, as Aardvark.Base's integer division gives it (truncated towards zero). */
  center(): number { return Math.trunc((this._data[0]! + this._data[1]!) / 2); }



  extend(v: number | Range1i): Range1i {
    if (typeof v === "number") {
      return new Range1i(
        Math.min(this._data[0]!, v),
        Math.max(this._data[1]!, v),
      );
    }
    return new Range1i(
      Math.min(this._data[0]!, v._data[0]!),
      Math.max(this._data[1]!, v._data[1]!),
    );
  }

  intersection(other: Range1i): Range1i {
    return new Range1i(
      Math.max(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
    );
  }

  union(other: Range1i): Range1i { return this.extend(other); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Range1i)) return false;
    return this._data[0] === other._data[0] && this._data[1] === other._data[1];
  }

  approxEqual(other: Range1i, eps: number): boolean {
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

  toString(): string { return `Range1i(${this._data[0]}, ${this._data[1]})`; }

  *[Symbol.iterator](): Iterator<number> {
    yield this._data[0]!;
    yield this._data[1]!;
  }

  // ---------- alloc-free static variants ----------

  static extendInto(a: Range1i, v: number | Range1i, target: Range1i): Range1i {
    if (typeof v === "number") {
      target._data[0] = Math.min(a._data[0]!, v);
      target._data[1] = Math.max(a._data[1]!, v);
    } else {
      target._data[0] = Math.min(a._data[0]!, v._data[0]!);
      target._data[1] = Math.max(a._data[1]!, v._data[1]!);
    }
    return target;
  }

  static intersectionInto(a: Range1i, b: Range1i, target: Range1i): Range1i {
    target._data[0] = Math.max(a._data[0]!, b._data[0]!);
    target._data[1] = Math.min(a._data[1]!, b._data[1]!);
    return target;
  }

  static unionInto(a: Range1i, b: Range1i, target: Range1i): Range1i {
    target._data[0] = Math.min(a._data[0]!, b._data[0]!);
    target._data[1] = Math.max(a._data[1]!, b._data[1]!);
    return target;
  }
  // <generated by tools/mirror/gen-boxes.mjs: do not edit>
  /** @internal Aardvark.Base's constructors: a point, the range of three or four values, a V2 (min, max), ranges (a copy, or their union), values (all, or `count` from `start`). */
  static _init(d: { [i: number]: number }, a: ArrayLike<any>): void {
    const a0 = a[0];
    let len = a.length; while (len > 1 && a[len - 1] === undefined) len--;
    if (typeof a0 === "number") {
      let mn = a0, mx = a0;
      for (let i = 1; i < len; i++) { const v = a[i]; if (v < mn) mn = v; if (v > mx) mx = v; }
      d[0] = mn; d[1] = mx; return;
    }
    if (typeof a0.x === "number") { d[0] = a0.x; d[1] = a0.y; return; }
    if (typeof a0.min === "number") {
      let mn = a0.min, mx = a0.max;
      for (let i = 1; i < len; i++) { const r = a[i]; if (r.min < mn) mn = r.min; if (r.max > mx) mx = r.max; }
      d[0] = mn; d[1] = mx; return;
    }
    let mn = 2147483647, mx = -2147483648;
    if (len >= 3) { const start = a[1] as number, count = a[2] as number; for (let i = start; i < start + count; i++) { const v = a0[i]; if (v < mn) mn = v; if (v > mx) mx = v; } }
    else for (const v of a0) { if (v < mn) mn = v; if (v > mx) mx = v; }
    d[0] = mn; d[1] = mx;
  }
  /** @internal */
  _set(o: Range1i): void { const d = this._data, s = o._data; for (let i = 0; i < 2; i++) d[i] = s[i]!; }
  /** @internal Math.Round: halves go to the even neighbour. */
  static _round(x: number): number { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; }
  /** Aardvark.Base's invalid range: min above max at the largest parseable values. */
  static get invalid(): Range1i { return new Range1i(2147483647, -2147483648); }
  static get infinite(): Range1i { return new Range1i(-2147483648, 2147483647); }
  static get unit(): Range1i { return new Range1i(0, 1); }
  static fromMinAndSize(min: number, size: number): Range1i { return new Range1i(min, min + size); }
  static fromCenterAndSize(center: number, size: number): Range1i { return new Range1i(center - Math.trunc(size / 2), center + Math.trunc(size / 2)); }
  isNonEmpty(): boolean { return !this.isEmpty(); }
  isInvalid(): boolean { const d = this._data; return d[0]! > d[1]!; }
  isInfinite(): boolean { const d = this._data; return d[0]! === -2147483648 && d[1]! === 2147483647; }
  toV2i(): V2i { return new V2i(this._data[0]!, this._data[1]!); }
  /** The values min, min + 1, ... up to max. */
  *elements(): Generator<number> { const d = this._data; if (d[0]! > d[1]!) return; for (let i = d[0]!; i <= d[1]!; i++) yield i; }
  enlargedBy(deltaMin: number, deltaMax: number = deltaMin): Range1i { const d = this._data; return new Range1i(d[0]! - deltaMin, d[1]! + deltaMax); }
  enlargeBy(deltaMin: number, deltaMax: number = deltaMin): void { this._set(this.enlargedBy(deltaMin, deltaMax)); }
  shrunkBy(deltaMin: number, deltaMax: number = deltaMin): Range1i { const d = this._data; return new Range1i(d[0]! + deltaMin, d[1]! - deltaMax); }
  shrinkBy(deltaMin: number, deltaMax: number = deltaMin): void { this._set(this.shrunkBy(deltaMin, deltaMax)); }
  clamped(p: number): number { const d = this._data; return p < d[0]! ? d[0]! : p > d[1]! ? d[1]! : p; }
  lerp(t: number): number { const d = this._data; return Range1i._round(d[0]! * (1 - t) + d[1]! * t) | 0; }
  invLerp(y: number): number { const d = this._data; return (d[0]! - y) / (d[0]! - d[1]!); }
  splitRight(splitValue: number): Range1i { const d = this._data; if (splitValue > d[1]!) return Range1i.invalid; if (splitValue <= d[0]!) return new Range1i(d[0]!, d[1]!); return new Range1i(splitValue, d[1]!); }
  splitLeft(splitValue: number): Range1i { const d = this._data; if (splitValue < d[0]!) return Range1i.invalid; if (splitValue >= d[1]!) return new Range1i(d[0]!, d[1]!); return new Range1i(d[0]!, splitValue); }
  /** The range grown to hold a value or another range. */
  extendedBy(o: Range1i | number): Range1i {
    const d = this._data;
    if (o instanceof Range1i) { const b = o._data; return new Range1i(b[0]! < d[0]! ? b[0]! : d[0]!, b[1]! > d[1]! ? b[1]! : d[1]!); }
    return new Range1i(o < d[0]! ? o : d[0]!, o > d[1]! ? o : d[1]!);
  }
  /** Grows this range in place. */
  extendBy(o: Range1i | number): void { this._set(this.extendedBy(o)); }
  /** Swaps min and max where they are the wrong way round (the invalid range stays); in place, returns this. */
  repair(): Range1i { const d = this._data; if (d[0]! === 2147483647 && d[1]! === -2147483648) return this; if (d[0]! > d[1]!) { const t = d[0]!; d[0] = d[1]!; d[1] = t; } return this; }
  /** Makes this the invalid range; returns this. */
  invalidate(): Range1i { const d = this._data; d[0] = 2147483647; d[1] = -2147483648; return this; }
  contains(v: number | Range1i): boolean { const d = this._data; if (typeof v === "number") return v >= d[0]! && v <= d[1]!; return v._data[0]! >= d[0]! && v._data[1]! <= d[1]!; }
  /** As Aardvark.Base: whether the ranges overlap; ranges that only touch (within eps, when given) do not intersect. */
  intersects(other: Range1i, eps: number = 0): boolean {
    const d = this._data; const b = other._data;
    if (d[0]! - eps >= b[1]! || d[1]! + eps <= b[0]!) return false;
    return true;
  }
  /** Whether min and max differ by no more than the tolerance (four machine epsilons when none is given). */
  approximateEquals(o: Range1i, tolerance: number = 4): boolean { const d = this._data; const b = o._data; for (let i = 0; i < 2; i++) if (!(Math.abs(d[i]! - b[i]!) <= tolerance)) return false; return true; }
  static "=="(a: Range1i, b: Range1i): boolean { const x = a._data, y = b._data; for (let i = 0; i < 2; i++) if (x[i] !== y[i]) return false; return true; }
  static "!="(a: Range1i, b: Range1i): boolean { return !Range1i["=="](a, b); }
  static "+"(box: Range1i, v: number): Range1i { const d = box._data; return new Range1i(d[0]! + v, d[1]! + v); }
  static "-"(box: Range1i, v: number): Range1i { const d = box._data; return new Range1i(d[0]! - v, d[1]! - v); }
  // </generated>
}
