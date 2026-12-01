// Range1f — 1D float32 interval [min, max].
//
// Backed by a `Float32Array(2)` storing [min, max]. The "empty"
// sentinel is [+Inf, -Inf] (the F# convention) so `extend(v)` on an
// empty range yields the singleton [v, v] without special-casing.
//
// Boxes do NOT carry the math operator brand (no meaningful
// box+box / box*scalar). Use the explicit methods.

import { combineHash, hashNumber } from "../internal/hash.js";
import type { Range1d } from "../box/range1d.js";
import type { Range1i } from "../box/range1i.js";
import { V2f } from "../vector/v2f.js";

const F32_BYTES = 4;
const COMPONENT_COUNT = 2;
const BYTES = COMPONENT_COUNT * F32_BYTES;

export class Range1f {
  /** @internal */
  readonly _data: Float32Array;

  /**
   * `(min, max)`, and Aardvark.Base's other forms: one value (a point range), three or four values (their range),
   * a V2 (min, max), a range (a copy, also of another scalar type), two to four ranges (their union), an array or
   * iterable of values (optionally `start`, `count`).
   */
  constructor();
  constructor(min: number, max?: number, p2?: number, p3?: number);
  constructor(v: V2f);
  constructor(r0: Range1d | Range1f | Range1i, r1?: Range1f, r2?: Range1f, r3?: Range1f);
  constructor(values: Iterable<number>, start?: number, count?: number);
  constructor(a?: any, b?: any, _c?: any, _d?: any) {
    this._data = new Float32Array(2);
    if (typeof a === "number" && typeof b === "number" && arguments.length === 2) { this._data[0] = a; this._data[1] = b; }
    else if (a !== undefined) Range1f._init(this._data, arguments);
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): Range1f {
    const r = Object.create(Range1f.prototype) as { _data: Float32Array };
    r._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return r as Range1f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  static get empty(): Range1f { return new Range1f(Infinity, -Infinity); }

  static fromMinMax(min: number, max: number): Range1f {
    return new Range1f(min, max);
  }

  static single(value: number): Range1f { return new Range1f(value, value); }

  static fromValues(values: Iterable<number>): Range1f {
    let mn = Infinity, mx = -Infinity;
    for (const v of values) {
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
    return new Range1f(mn, mx);
  }

  get min(): number { return this._data[0]!; }
  set min(v: number) { this._data[0] = v; }
  get max(): number { return this._data[1]!; }
  set max(v: number) { this._data[1] = v; }

  /** As Aardvark.Base: no extent along some axis (min >= max), so a flat box or a point is empty too. Use isInvalid() for min > max. */
  isEmpty(): boolean { return this._data[0]! >= this._data[1]!; }
  /** As Aardvark.Base: min <= max along every axis. */
  isValid(): boolean { return this._data[0]! <= this._data[1]!; }
  size(): number { return this._data[1]! - this._data[0]!; }
  center(): number { return (this._data[0]! + this._data[1]!) / 2; }



  extend(v: number | Range1f): Range1f {
    if (typeof v === "number") {
      return new Range1f(
        Math.min(this._data[0]!, v),
        Math.max(this._data[1]!, v),
      );
    }
    return new Range1f(
      Math.min(this._data[0]!, v._data[0]!),
      Math.max(this._data[1]!, v._data[1]!),
    );
  }

  intersection(other: Range1f): Range1f {
    return new Range1f(
      Math.max(this._data[0]!, other._data[0]!),
      Math.min(this._data[1]!, other._data[1]!),
    );
  }

  union(other: Range1f): Range1f { return this.extend(other); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Range1f)) return false;
    return this._data[0] === other._data[0] && this._data[1] === other._data[1];
  }

  approxEqual(other: Range1f, eps: number): boolean {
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

  toString(): string { return `Range1f(${this._data[0]}, ${this._data[1]})`; }

  *[Symbol.iterator](): Iterator<number> {
    yield this._data[0]!;
    yield this._data[1]!;
  }

  static extendInto(a: Range1f, v: number | Range1f, target: Range1f): Range1f {
    if (typeof v === "number") {
      target._data[0] = Math.min(a._data[0]!, v);
      target._data[1] = Math.max(a._data[1]!, v);
    } else {
      target._data[0] = Math.min(a._data[0]!, v._data[0]!);
      target._data[1] = Math.max(a._data[1]!, v._data[1]!);
    }
    return target;
  }

  static intersectionInto(a: Range1f, b: Range1f, target: Range1f): Range1f {
    target._data[0] = Math.max(a._data[0]!, b._data[0]!);
    target._data[1] = Math.min(a._data[1]!, b._data[1]!);
    return target;
  }

  static unionInto(a: Range1f, b: Range1f, target: Range1f): Range1f {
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
    let mn = 3.402820018375656e+38, mx = -3.402820018375656e+38;
    if (len >= 3) { const start = a[1] as number, count = a[2] as number; for (let i = start; i < start + count; i++) { const v = a0[i]; if (v < mn) mn = v; if (v > mx) mx = v; } }
    else for (const v of a0) { if (v < mn) mn = v; if (v > mx) mx = v; }
    d[0] = mn; d[1] = mx;
  }
  /** @internal */
  _set(o: Range1f): void { const d = this._data, s = o._data; for (let i = 0; i < 2; i++) d[i] = s[i]!; }
  /** Aardvark.Base's invalid range: min above max at the largest parseable values. */
  static get invalid(): Range1f { return new Range1f(3.402820018375656e+38, -3.402820018375656e+38); }
  static get infinite(): Range1f { return new Range1f(-3.402820018375656e+38, 3.402820018375656e+38); }
  static get unit(): Range1f { return new Range1f(0, 1); }
  static fromMinAndSize(min: number, size: number): Range1f { return new Range1f(min, min + size); }
  static fromCenterAndSize(center: number, size: number): Range1f { return new Range1f(center - size / 2, center + size / 2); }
  isNonEmpty(): boolean { return !this.isEmpty(); }
  isInvalid(): boolean { const d = this._data; return d[0]! > d[1]!; }
  isInfinite(): boolean { const d = this._data; return d[0]! === -3.402820018375656e+38 && d[1]! === 3.402820018375656e+38; }
  toV2f(): V2f { return new V2f(this._data[0]!, this._data[1]!); }
  /** The values min, min + 1, ... up to max. */
  *elements(): Generator<number> { const d = this._data; if (d[0]! > d[1]!) return; for (let i = d[0]!; i <= d[1]!; i++) yield i; }
  radiansFromDegrees(): Range1f { const d = this._data; return new Range1f(d[0]! * (Math.PI / 180), d[1]! * (Math.PI / 180)); }
  radiansFromGons(): Range1f { const d = this._data; return new Range1f(d[0]! * (Math.PI / 200), d[1]! * (Math.PI / 200)); }
  degreesFromRadians(): Range1f { const d = this._data; return new Range1f(d[0]! * (180 / Math.PI), d[1]! * (180 / Math.PI)); }
  degreesFromGons(): Range1f { const d = this._data; return new Range1f(d[0]! * (0.9), d[1]! * (0.9)); }
  gonsFromRadians(): Range1f { const d = this._data; return new Range1f(d[0]! * (200 / Math.PI), d[1]! * (200 / Math.PI)); }
  gonsFromDegrees(): Range1f { const d = this._data; return new Range1f(d[0]! * ((1 / 0.9)), d[1]! * ((1 / 0.9))); }
  enlargedBy(deltaMin: number, deltaMax: number = deltaMin): Range1f { const d = this._data; return new Range1f(d[0]! - deltaMin, d[1]! + deltaMax); }
  enlargeBy(deltaMin: number, deltaMax: number = deltaMin): void { this._set(this.enlargedBy(deltaMin, deltaMax)); }
  shrunkBy(deltaMin: number, deltaMax: number = deltaMin): Range1f { const d = this._data; return new Range1f(d[0]! + deltaMin, d[1]! - deltaMax); }
  shrinkBy(deltaMin: number, deltaMax: number = deltaMin): void { this._set(this.shrunkBy(deltaMin, deltaMax)); }
  clamped(p: number): number { const d = this._data; return p < d[0]! ? d[0]! : p > d[1]! ? d[1]! : p; }
  lerp(t: number): number { const d = this._data; return Math.fround(d[0]! * (1 - t) + d[1]! * t); }
  invLerp(y: number): number { const d = this._data; return Math.fround((d[0]! - y) / (d[0]! - d[1]!)); }
  splitRight(splitValue: number): Range1f { const d = this._data; if (splitValue > d[1]!) return Range1f.invalid; if (splitValue <= d[0]!) return new Range1f(d[0]!, d[1]!); return new Range1f(splitValue, d[1]!); }
  splitLeft(splitValue: number): Range1f { const d = this._data; if (splitValue < d[0]!) return Range1f.invalid; if (splitValue >= d[1]!) return new Range1f(d[0]!, d[1]!); return new Range1f(d[0]!, splitValue); }
  /** The range grown to hold a value or another range. */
  extendedBy(o: Range1f | number): Range1f {
    const d = this._data;
    if (o instanceof Range1f) { const b = o._data; return new Range1f(b[0]! < d[0]! ? b[0]! : d[0]!, b[1]! > d[1]! ? b[1]! : d[1]!); }
    return new Range1f(o < d[0]! ? o : d[0]!, o > d[1]! ? o : d[1]!);
  }
  /** Grows this range in place. */
  extendBy(o: Range1f | number): void { this._set(this.extendedBy(o)); }
  /** Swaps min and max where they are the wrong way round (the invalid range stays); in place, returns this. */
  repair(): Range1f { const d = this._data; if (d[0]! === 3.402820018375656e+38 && d[1]! === -3.402820018375656e+38) return this; if (d[0]! > d[1]!) { const t = d[0]!; d[0] = d[1]!; d[1] = t; } return this; }
  /** Makes this the invalid range; returns this. */
  invalidate(): Range1f { const d = this._data; d[0] = 3.402820018375656e+38; d[1] = -3.402820018375656e+38; return this; }
  contains(v: number | Range1f): boolean { const d = this._data; if (typeof v === "number") return v >= d[0]! && v <= d[1]!; return v._data[0]! >= d[0]! && v._data[1]! <= d[1]!; }
  /** As Aardvark.Base: whether the ranges overlap; ranges that only touch (within eps, when given) do not intersect. */
  intersects(other: Range1f, eps: number = 0): boolean {
    const d = this._data; const b = other._data;
    if (d[0]! - eps >= b[1]! || d[1]! + eps <= b[0]!) return false;
    return true;
  }
  /** The gap between two ranges; 0 when they overlap. */
  getMinimalDistanceTo(o: Range1f): number { const d = this._data; const b = o._data; return Math.fround(d[0]! > b[1]! ? d[0]! - b[1]! : d[1]! < b[0]! ? b[0]! - d[1]! : 0); }
  /** Whether min and max differ by no more than the tolerance (four machine epsilons when none is given). */
  approximateEquals(o: Range1f, tolerance: number = 4.76837158203125e-7): boolean { const d = this._data; const b = o._data; for (let i = 0; i < 2; i++) if (!(Math.abs(d[i]! - b[i]!) <= tolerance)) return false; return true; }
  static "=="(a: Range1f, b: Range1f): boolean { const x = a._data, y = b._data; for (let i = 0; i < 2; i++) if (x[i] !== y[i]) return false; return true; }
  static "!="(a: Range1f, b: Range1f): boolean { return !Range1f["=="](a, b); }
  static "+"(box: Range1f, v: number): Range1f { const d = box._data; return new Range1f(d[0]! + v, d[1]! + v); }
  static "-"(box: Range1f, v: number): Range1f { const d = box._data; return new Range1f(d[0]! - v, d[1]! - v); }
  // </generated>
}
