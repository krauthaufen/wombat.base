// Cell2d — 2D quadtree cell identifier, as Aardvark.Base's Cell2d.
//
// A cell is a node of an infinite hierarchical grid of axis-aligned squares: the cell
// `(X, Y, e)` covers `[X*2^e, (X+1)*2^e]` along each axis. The grid has no cell
// around the origin, so Aardvark.Base adds the cells centered at the origin, `[-2^(e-1), 2^(e-1)]` along each
// axis: they have every coordinate at the largest 64-bit value (`new Cell2d(e)`, `isCenteredAtOrigin`).
//
// The coordinates are 64-bit integers, held as `bigint` (cells are made rarely: one per tree node); the
// constructor also takes plain numbers. `exp` is the exponent as a bigint, `exponent` as a number.
//
// Besides Aardvark.Base's members the class keeps this library's earlier ones: the `isCentered` flag makes a
// cell of a second lattice, shifted by half a cell (`[X*2^e - 2^(e-1), X*2^e + 2^(e-1)]`), with `fromBox`,
// `fromCenter`, `commonRoot` and `child`. Aardvark.Base's members (getCommonRoot, getQuadrant, the shifts, ...)
// do not know that flag.

import { Box2d } from "../box/box2d.js";
import type { Box2f } from "../box/box2f.js";
import { V2d } from "../vector/v2d.js";
import { V2l } from "../vector/v2l.js";
import type { V2f } from "../vector/v2f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { touchesOrOverlaps2 } from "../internal/boxTouch.js";

const ZERO = 0n;
const ONE = 1n;
/** long.MaxValue: the coordinates of a cell centered at the origin. */
const MAX = 9223372036854775807n;
/** long.MinValue: the coordinates of the invalid cell. */
const MIN = -9223372036854775808n;
/** int.MinValue: the exponent of the invalid cell. */
const INT_MIN = -2147483648;

/** A coordinate as a 64-bit integer; a number beyond the 64-bit range (as JSON gives long.MaxValue) is the nearest bound. */
function toLong(v: bigint | number): bigint {
  if (typeof v === "bigint") return v;
  if (v >= 9223372036854775807) return MAX;
  if (v <= -9223372036854775808) return MIN;
  return BigInt(Math.trunc(v));
}
/** 64-bit wrap-around, as C#'s long arithmetic. */
const wrap = (v: bigint): bigint => BigInt.asIntN(64, v);
const shl = (v: bigint, d: number): bigint => wrap(v << BigInt(d));
const shr = (v: bigint, d: number): bigint => v >> BigInt(d);

/** 2^e as a `number` (lossy for huge exponents). */
function pow2(exp: bigint | number): number {
  return Math.pow(2, Number(exp));
}

/** Floor-divide integer `a` by `2^k` for non-negative `k`. */
function floorDivPow2(a: bigint, k: bigint): bigint {
  if (k <= ZERO) return a;
  // Arithmetic shift right; for negative bigints this is floor.
  return a >> k;
}

const bits = new DataView(new ArrayBuffer(8));
/** Fun.Log2CeilingInt: the exponent of the smallest power of two not below |v|, from the bits of the double. */
function log2CeilingInt(v: number): number {
  bits.setFloat64(0, v);
  const hi = bits.getUint32(0), lo = bits.getUint32(4);
  return ((hi >>> 20) & 0x7ff) - ((hi & 0xfffff) !== 0 || lo !== 0 ? 1022 : 1023);
}

type Point = { readonly x: number; readonly y: number };
type Index = { readonly x: number | bigint; readonly y: number | bigint };

export class Cell2d {
  readonly x: bigint;
  readonly y: bigint;
  readonly exp: bigint;
  readonly isCentered: boolean;

  /** Coordinates and exponent (bigints or numbers); `isCentered` puts the cell on the lattice shifted by half a cell. */
  constructor(x: bigint | number, y: bigint | number, exp: bigint | number, isCentered?: boolean);
  /** The cell of that exponent centered at the origin (the invalid cell for int.MinValue). */
  constructor(exponent: bigint | number);
  constructor(cell: Cell2d);
  /** A vector of coordinates and the exponent. */
  constructor(index: Index, exponent: bigint | number);
  /** The smallest cell that contains a box, a point, or all of some points. */
  constructor(box: Box2d | Box2f);
  constructor(point: V2d | V2f);
  constructor(points: Iterable<V2d | V2f>);
  /** The smallest cell that contains all the cells given. */
  constructor(a: Cell2d, b: Cell2d);
  constructor(cells: Cell2d[]);
  constructor(a: any, b?: any, c?: any, d?: any) {
    const scalar = (v: unknown): v is bigint | number => typeof v === "bigint" || typeof v === "number";
    if (scalar(a) && b !== undefined) {
      this.x = toLong(a); this.y = toLong(b); this.exp = BigInt(c); this.isCentered = d ?? false;
    } else if (scalar(a)) {
      const corner = Number(a) === INT_MIN ? MIN : MAX;
      this.x = corner; this.y = corner; this.exp = BigInt(a); this.isCentered = false;
    } else {
      const r = Cell2d._from(a, b);
      this.x = r.x; this.y = r.y; this.exp = r.exp; this.isCentered = r.isCentered;
    }
  }

  /** @internal What the constructor makes of everything but coordinates. */
  private static _from(a: any, b: any): Cell2d {
    if (a instanceof Cell2d) return b instanceof Cell2d ? Cell2d.getCommonRoot(a, b) : a;
    if (typeof a.min === "object" && typeof a.max === "object") {
      if (!a.isValid()) throw new Error("Cell2d: no cell for an invalid box");
      return Cell2d._ofBox(a.min, a.max);
    }
    if (a.x !== undefined && a.y !== undefined) {
      if (b !== undefined) return new Cell2d(a.x, a.y, b);
      return Cell2d._ofBox(a, a);
    }
    const items = Array.from(a as Iterable<any>);
    if (items.length > 0 && items[0] instanceof Cell2d) return Cell2d.getCommonRoot(items as Cell2d[]);
    if (items.length === 0) throw new Error("Cell2d: no cell for no points");
    const lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
    for (const p of items as Point[]) { if (p.x < lo[0]!) lo[0] = p.x; if (p.x > hi[0]!) hi[0] = p.x; if (p.y < lo[1]!) lo[1] = p.y; if (p.y > hi[1]!) hi[1] = p.y; }
    return Cell2d._ofBox({ x: lo[0]!, y: lo[1]! }, { x: hi[0]!, y: hi[1]! });
  }

  /** @internal Aardvark.Base's Cell2d(Box2d): the smallest cell around a box; one centered at the origin when the box reaches across zero on an axis. */
  private static _ofBox(min: Point, max: Point): Cell2d {
    const normMax = (p: Point) => Math.max(Math.abs(p.x), Math.abs(p.y));
    if ((min.x < 0 && max.x >= 0) || (min.y < 0 && max.y >= 0)) return new Cell2d(log2CeilingInt(Math.max(normMax(min), normMax(max))) + 1);
    let exponent = min.x === max.x && min.y === max.y
      ? log2CeilingInt(normMax(min) / 4.611686018427388e18)
      : log2CeilingInt(Math.max(Math.abs(max.x - min.x), Math.abs(max.y - min.y)));
    let size = Math.pow(2, exponent);
    const inv = 1 / size;
    let x = toLong(Math.floor(min.x * inv));
    let y = toLong(Math.floor(min.y * inv));
    while (max.x >= Number(x) * size + size || max.y >= Number(y) * size + size) {
      x >>= ONE; y >>= ONE; exponent++; size *= 2;
    }
    return new Cell2d(x, y, exponent);
  }

  /** `(0, 0, 0)` — the unit square `[0, 1]^2`. */
  static readonly unit: Cell2d = new Cell2d(ZERO, ZERO, ZERO, false);
  /** `(0, 0, 0, centered)` — the centered unit square `[-0.5, 0.5]^2` of the shifted lattice. */
  static readonly centeredUnit: Cell2d = new Cell2d(ZERO, ZERO, ZERO, true);
  /** Aardvark.Base's invalid cell: every coordinate long.MinValue, the exponent int.MinValue. */
  static get invalid(): Cell2d { return new Cell2d(MIN, MIN, INT_MIN); }

  /**
   * Smallest enclosing cell of `box` on the plain or (`isCentered`) the shifted lattice; the constructor is
   * Aardvark.Base's version, which gives a cell centered at the origin for a box that reaches across zero.
   *
   * Algorithm:
   * 1. Compute `size = max(box.extents)`.
   * 2. Pick `exp = ceil(log2(size))` — the smallest exponent whose
   *    cell side `2^exp` fits the box's longest extent.
   * 3. Compute origin `X = floor(min.x / 2^exp)`, etc.
   * 4. If the box overflows the cell on the high side, bump `exp` by one and recompute.
   *
   * Edge cases:
   * - Invalid box (min > max): returns `Cell2d.unit` (the box has no enclosing cell, but we don't throw).
   * - Zero-size box (a point): treated as size = 1 so we get the unit cell containing that point.
   */
  static fromBox(box: Box2d, isCentered: boolean = false): Cell2d {
    if (box.isInvalid()) return isCentered ? Cell2d.centeredUnit : Cell2d.unit;
    const ext = box.extents();
    let size = Math.max(ext.x, ext.y);
    if (size === 0 || !isFinite(size)) {
      // Degenerate point box: pick the unit cell containing min.
      size = 1;
    }
    let exp = BigInt(Math.ceil(Math.log2(size)));
    const min = box.min;
    const max = box.max;
    const offset = isCentered ? 0.5 : 0;
    // For centered cells, the "cell origin coordinates" of a point p come from floor((p / 2^e) + 0.5). For
    // uncentered, just floor(p / 2^e).
    let bumps = 0;
    while (bumps < 64) {
      const s = pow2(exp);
      const px = Math.floor(min.x / s + offset);
      const py = Math.floor(min.y / s + offset);
      const lowx = (px - offset) * s;
      const lowy = (py - offset) * s;
      if (lowx + s >= max.x && lowy + s >= max.y && lowx <= min.x && lowy <= min.y) {
        return new Cell2d(BigInt(px), BigInt(py), exp, isCentered);
      }
      exp = exp + ONE;
      bumps++;
    }
    return isCentered ? Cell2d.centeredUnit : Cell2d.unit;
  }

  /** Cell of the given exponent around a center: on the shifted lattice (`isCentered`, the default) the nearest one, else the one containing it. */
  static fromCenter(center: V2d, exp: bigint, isCentered: boolean = true): Cell2d {
    const s = pow2(exp);
    // A cell `(X, e, centered)` is centered at `X*2^e`; an uncentered one at `(X + 0.5) * 2^e`.
    const f = isCentered ? Math.round : Math.floor;
    return new Cell2d(BigInt(f(center.x / s)), BigInt(f(center.y / s)), exp, isCentered);
  }

  /**
   * Smallest cell containing both `a` and `b`, which must share the same `isCentered` flag (the two lattices
   * have no common ancestor). For Aardvark.Base's cells, which may be centered at the origin, use getCommonRoot.
   */
  static commonRoot(a: Cell2d, b: Cell2d): Cell2d {
    if (a.isCentered !== b.isCentered) {
      throw new Error("Cell2d.commonRoot: cells must share the same isCentered flag");
    }
    let p = a, q = b;
    // Lift the lower-exponent cell up to match the higher one.
    while (p.exp < q.exp) p = p.parent();
    while (q.exp < p.exp) q = q.parent();
    while (p.x !== q.x || p.y !== q.y) {
      p = p.parent();
      q = q.parent();
    }
    return p;
  }

  /** Aardvark.Base's GetCommonRoot: the smallest cell that contains all the cells given; centered at the origin when they lie in different quadrants. */
  static getCommonRoot(a: Cell2d, b: Cell2d): Cell2d;
  static getCommonRoot(cells: Cell2d[]): Cell2d;
  static getCommonRoot(a: Cell2d | Cell2d[], b?: Cell2d): Cell2d {
    if (Array.isArray(a)) {
      if (a.length === 0) throw new Error("No cells.");
      let root = a[0]!;
      for (let i = 1; i < a.length; i++) root = Cell2d.getCommonRoot(root, a[i]!);
      return root;
    }
    let p = a, q = b!;
    for (;;) {
      if (p.equals(q)) return p;
      if (p.isCenteredAtOrigin) {
        if (q.isCenteredAtOrigin) return p.exp <= q.exp ? q : p;
        while (!p.contains(q)) p = p.parent();
        return p;
      }
      if (q.isCenteredAtOrigin) {
        while (!q.contains(p)) q = q.parent();
        return q;
      }
      if (p.quadrant !== q.quadrant) break;
      if (p.exp <= q.exp) p = p.parent(); else q = q.parent();
    }
    let root = new Cell2d(Math.max(p.exponent, q.exponent) + 1);
    while (!root.contains(p)) root = root.parent();
    while (!root.contains(q)) root = root.parent();
    return root;
  }

  // ---------- validity ----------

  /** The exponent as a number (`exp` is the same as a bigint). */
  get exponent(): number { return Number(this.exp); }
  /** The coordinates as a vector of 64-bit whole numbers (Aardvark.Base's Cell2d.XY). */
  get xy(): V2l { return new V2l(this.x, this.y); }
  /** Aardvark.Base's cell centered at the origin: every coordinate is long.MaxValue. */
  get isCenteredAtOrigin(): boolean { return this.x === MAX && this.y === MAX; }
  get isInvalid(): boolean { return this.x === MIN && this.y === MIN && Number(this.exp) === INT_MIN; }
  get isValid(): boolean { return !this.isInvalid; }
  /** Whether a corner of the cell is the origin. */
  get touchesOrigin(): boolean { return !this.isCenteredAtOrigin && (this.x === -ONE || this.x === ZERO) && (this.y === -ONE || this.y === ZERO); }
  /** The quadrant of space the cell lies in (bit 0: x >= 0, bit 1: y >= 0); undefined for a cell centered at the origin. */
  get quadrant(): number | undefined {
    if (this.isCenteredAtOrigin) return undefined;
    return (this.x >= ZERO ? 1 : 0) | (this.y >= ZERO ? 2 : 0);
  }

  // ---------- spatial structure ----------

  /** `2^exp` as a `number`. Lossy for very large exponents. */
  size(): number {
    return pow2(this.exp);
  }

  /** Bounding box of this cell as a `Box2d`. */
  boundingBox(): Box2d {
    const s = pow2(this.exp);
    if (this.isCentered) {
      const half = s / 2;
      const cx = Number(this.x) * s;
      const cy = Number(this.y) * s;
      return new Box2d(cx - half, cy - half, cx + half, cy + half);
    }
    if (this.isCenteredAtOrigin) return new Box2d(-0.5 * s, -0.5 * s, -0.5 * s + s, -0.5 * s + s);
    const lx = Number(this.x) * s;
    const ly = Number(this.y) * s;
    return new Box2d(lx, ly, lx + s, ly + s);
  }

  /** The center of the cell. */
  getCenter(): V2d { return this.boundingBox().center(); }

  /** Cell at `exp + 1` containing this one. */
  parent(): Cell2d {
    if (!this.isCentered && this.isCenteredAtOrigin) return new Cell2d(this.exp + ONE);
    return new Cell2d(floorDivPow2(this.x, ONE), floorDivPow2(this.y, ONE), this.exp + ONE, this.isCentered);
  }

  /** The 4 children at `exp - 1`, indexed by quadrant `0..3` (bit 0 = x, bit 1 = y). */
  children(): Cell2d[] {
    const out: Cell2d[] = new Array(4);
    for (let i = 0; i < 4; i++) out[i] = this.child(i);
    return out;
  }

  /** Single child at `exp - 1`. `quadrant` in `[0, 4)`; bit 0 = x, bit 1 = y. */
  child(quadrant: number): Cell2d {
    if ((quadrant | 0) !== quadrant || quadrant < 0 || quadrant >= 4) {
      throw new RangeError(`Cell2d.child: quadrant must be in [0, 4), got ${quadrant}`);
    }
    // The children of a cell centered at the origin are the cells around the origin: -1 or 0 on each axis.
    if (!this.isCentered && this.isCenteredAtOrigin) return new Cell2d((quadrant & 1) === 0 ? -ONE : ZERO, (quadrant & 2) === 0 ? -ONE : ZERO, this.exp - ONE);
    return new Cell2d(wrap((this.x << ONE) | BigInt((quadrant >> 0) & 1)), wrap((this.y << ONE) | BigInt((quadrant >> 1) & 1)), this.exp - ONE, this.isCentered);
  }

  /**
   * Aardvark.Base's GetQuadrant: with an index the child in that quadrant (as `child`); with a cell, the index of the
   * child that contains it, undefined when none does (the cell is not smaller, or lies elsewhere).
   */
  getQuadrant(index: number): Cell2d;
  getQuadrant(other: Cell2d): number | undefined;
  getQuadrant(a: number | Cell2d): Cell2d | number | undefined {
    if (typeof a === "number") return this.child(a);
    if (a.exp >= this.exp) return undefined;
    const centered = this.isCenteredAtOrigin;
    if (a.isCenteredAtOrigin) return undefined;
    const o = Cell2d["<<"](a, this.exponent - a.exponent - 1);
    let index = 0;
    { const lo = centered ? -ONE : wrap(this.x << ONE); if (o.x === wrap(lo + ONE)) index |= 1; else if (o.x !== lo) return undefined; }
    { const lo = centered ? -ONE : wrap(this.y << ONE); if (o.y === wrap(lo + ONE)) index |= 2; else if (o.y !== lo) return undefined; }
    return index;
  }

  /** Aardvark.Base's `cell >> d`: the cell d levels finer at this cell's lower corner (one centered at the origin stays so). */
  static ">>"(a: Cell2d, d: number): Cell2d {
    if (d < 1) return a;
    if (a.isCenteredAtOrigin) return new Cell2d(a.exponent - d);
    if (d > 63) d = 63;
    return new Cell2d(shl(a.x, d), shl(a.y, d), a.exponent - d);
  }
  /** Aardvark.Base's `cell << d`: the ancestor d levels up. */
  static "<<"(a: Cell2d, d: number): Cell2d {
    if (d < 1) return a;
    if (a.isCenteredAtOrigin) return new Cell2d(a.exponent + d);
    if (d > 63) d = 63;
    return new Cell2d(shr(a.x, d), shr(a.y, d), a.exponent + d);
  }

  /** True if `p` lies inside this cell's bounding box. */
  containsPoint(p: V2d): boolean {
    return this.boundingBox().contains(p);
  }

  /** Overload — point or another cell. */
  contains(other: V2d | Cell2d): boolean {
    if (other instanceof Cell2d) {
      if (other.isCentered !== this.isCentered) return false;
      if (other.exp > this.exp) return false;
      if (!this.isCentered) {
        // Aardvark.Base's cells: one centered at the origin contains the cells that touch the origin inside it.
        if (other.exp === this.exp) return other.x === this.x && other.y === this.y;
        if (this.isCenteredAtOrigin) {
          if (other.isCenteredAtOrigin) return true;
          const k = this.exp - ONE - other.exp;
          return (other.x >> k) >= -ONE && (other.x >> k) <= ZERO && (other.y >> k) >= -ONE && (other.y >> k) <= ZERO;
        }
        if (other.isCenteredAtOrigin) return false;
      }
      // `other` is contained iff lifting it to this exponent yields exactly this cell's origin.
      const k = this.exp - other.exp;
      return floorDivPow2(other.x, k) === this.x && floorDivPow2(other.y, k) === this.y;
    }
    return this.containsPoint(other);
  }

  /**
   * A box: true if this cell's bounding box and the box share a point (touching counts). A cell (as
   * Aardvark.Base): the same cell, or their bounding boxes overlap (touching does not count).
   */
  intersects(other: Box2d | Cell2d): boolean {
    if (other instanceof Cell2d) return this.equals(other) || this.boundingBox().intersects(other.boundingBox());
    return touchesOrOverlaps2(this.boundingBox(), other);
  }

  // ---------- identity ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Cell2d)) return false;
    return (
      this.x === other.x &&
      this.y === other.y &&
      this.exp === other.exp &&
      this.isCentered === other.isCentered
    );
  }

  getHashCode(): number {
    let h = hashNumber(Number(BigInt.asIntN(32, this.x)));
    h = combineHash(h, hashNumber(Number(BigInt.asIntN(32, this.y))));
    h = combineHash(h, hashNumber(Number(BigInt.asIntN(32, this.exp))));
    h = combineHash(h, this.isCentered ? 1 : 0);
    return h | 0;
  }

  /** Aardvark.Base's ToByteArray: the coordinates as little-endian 64-bit integers, then the exponent as a 32-bit one (20 bytes). */
  toByteArray(): Uint8Array {
    const out = new Uint8Array(20), view = new DataView(out.buffer);
    view.setBigInt64(0, this.x, true);
    view.setBigInt64(8, this.y, true);
    view.setInt32(16, Number(this.exp), true);
    return out;
  }

  toString(): string {
    const c = this.isCentered ? ";centered" : "";
    return `Cell2d(${this.x},${this.y};e=${this.exp}${c})`;
  }

  *[Symbol.iterator](): Iterator<bigint | boolean> {
    yield this.x;
    yield this.y;
    yield this.exp;
    yield this.isCentered;
  }
}
