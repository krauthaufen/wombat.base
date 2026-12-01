// Do not edit; generated from src/geometry/line2d.ts by tools/mirror/gen-float.mjs.
// Line2f — segment between two endpoints P0, P1.

import { V2f } from "../vector/v2f.js";
import { Trafo2f } from "../trafo/trafo2f.js";
import { combineHash } from "../internal/hash.js";
import { Box2f } from "../box/box2f.js";
import { Circle2f } from "./circle2f.js";
import { Ray2f } from "./ray2f.js";
import { Plane2f } from "./plane2f.js";
import { Line3f } from "./line3f.js";
import type { V3f } from "../vector/v3f.js";
import type { Polygon2f } from "./polygon2f.js";
import * as G from "./fun2f.js";

export class Line2f {
  readonly p0: V2f;
  readonly p1: V2f;

  /** (p0, p1), or the first two of some points. */
  constructor(p0: V2f | Iterable<V2f>, p1?: V2f) {
    if (!(p0 instanceof V2f)) { const it = p0[Symbol.iterator](); p0 = it.next().value as V2f; p1 = it.next().value as V2f; }
    this.p0 = p0;
    this.p1 = p1!;
  }

  direction(): V2f { return this.p1.sub(this.p0); }
  length(): number { return Math.fround(this.direction().length()); }

  closestPointToSegment(p: V2f): V2f {
    const d = this.direction();
    const ls = d.lengthSquared();
    if (ls === 0) return this.p0;
    let t = p.sub(this.p0).dot(d) / ls;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    return this.p0.add(d.mul(t));
  }

  closestPointToLine(p: V2f): V2f {
    const d = this.direction();
    const ls = d.lengthSquared();
    if (ls === 0) return this.p0;
    const t = p.sub(this.p0).dot(d) / ls;
    return this.p0.add(d.mul(t));
  }

  closestPoint(p: V2f): V2f { return this.closestPointToSegment(p); }
  distance(p: V2f): number { return Math.fround(p.sub(this.closestPointToSegment(p)).length()); }

  /**
   * Signed distance from `p` to the infinite line. Positive on the
   * left of the directed line P0→P1 (CCW normal `(-dy, dx)`), zero on
   * the line, negative on the right.
   */
  signedDistance(p: V2f): number {
    const d = this.direction();
    const len = d.length();
    if (len === 0) return p.sub(this.p0).length();
    return ((p.x - this.p0.x) * (-d.y) + (p.y - this.p0.y) * d.x) / len;
  }

  /**
   * Segment-segment intersection in 2D. Returns:
   * - `{ point, t1, t2 }` only when both `t1, t2 ∈ [0, 1]`;
   * - `"parallel"` for non-collinear parallel segments (or strictly
   *   disjoint collinear ones);
   * - `"coincident"` for collinear segments that share at least a point;
   * - `undefined` otherwise (the lines cross outside the segments).
   */
  intersection(other: Line2f):
    | { point: V2f; t1: number; t2: number }
    | "parallel"
    | "coincident"
    | undefined {
    const d1 = this.direction();
    const d2 = other.direction();
    const det = d1.x * d2.y - d1.y * d2.x;
    const dx = other.p0.x - this.p0.x;
    const dy = other.p0.y - this.p0.y;
    if (Math.abs(det) < 1e-30) {
      // parallel; check collinearity
      const cross = dx * d1.y - dy * d1.x;
      if (Math.abs(cross) > 1e-5) return "parallel";
      // collinear: check projection overlap on this segment
      const ls = d1.lengthSquared();
      if (ls === 0) return "coincident";
      const ta = ((other.p0.x - this.p0.x) * d1.x + (other.p0.y - this.p0.y) * d1.y) / ls;
      const tb = ((other.p1.x - this.p0.x) * d1.x + (other.p1.y - this.p0.y) * d1.y) / ls;
      const lo = Math.min(ta, tb), hi = Math.max(ta, tb);
      if (hi < 0 || lo > 1) return "parallel";
      return "coincident";
    }
    const t1 = (dx * d2.y - dy * d2.x) / det;
    const t2 = (dx * d1.y - dy * d1.x) / det;
    if (t1 < 0 || t1 > 1 || t2 < 0 || t2 > 1) return undefined;
    return { point: new V2f(this.p0.x + d1.x * t1, this.p0.y + d1.y * t1), t1, t2 };
  }

  /** True iff the closed segments share at least one point. */
  intersects(other: Line2f): boolean {
    const r = this.intersection(other);
    if (r === undefined) return false;
    if (r === "parallel") return false;
    return true;
  }

  // ---------- Aardvark.Base's members (Line2_auto.cs, Geometry_auto.cs and the Line2f extensions) ----------

  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get pointCount(): number { return 2; }
  get points(): V2f[] { return [this.p0, this.p1]; }
  getPointArray(): V2f[] { return [this.p0, this.p1]; }
  /** The segment from p1 to p0. */
  get reversed(): Line2f { return new Line2f(this.p1, this.p0); }
  get flipped(): Line2f { return new Line2f(this.p1, this.p0); }
  get boundingBox2f(): Box2f { return Box2f.fromPoints([this.p0, this.p1]); }
  get center(): V2f { return new V2f((this.p0.x + this.p1.x) * 0.5, (this.p0.y + this.p1.y) * 0.5); }
  computeCentroid(): V2f { return this.center; }
  get origin(): V2f { return this.p0; }
  /** The ray from p0 with the direction p1 - p0 (not normalized). */
  get ray2f(): Ray2f { return new Ray2f(this.p0, this.p1.sub(this.p0)); }
  /** The line through the segment by normal (the direction turned a quarter left, not normalized) and distance. */
  get plane2f(): Plane2f { return this.ray2f.plane2f; }
  get isDegenerated(): boolean { return Math.abs(this.p1.x - this.p0.x) < G.TINY && Math.abs(this.p1.y - this.p0.y) < G.TINY; }
  /** The circle with the segment as its diameter. */
  get boundingCircle2f(): Circle2f { return new Circle2f(this.center, 0.5 * this.length()); }

  copy(f: (p: V2f) => V2f): Line2f { return new Line2f(f(this.p0), f(this.p1)); }
  toLine3f(f: (p: V2f) => V3f): Line3f { return new Line3f(f(this.p0), f(this.p1)); }

  /** Positive for a direction pointing to the left of the segment. */
  leftValueOfDir(v: V2f): number { return Math.fround(G.leftValueOfDir(this.p0, this.p1, v)); }
  rightValueOfDir(v: V2f): number { return Math.fround(G.rightValueOfDir(this.p0, this.p1, v)); }
  /** Positive for a point left of the segment's line. */
  leftValueOfPos(p: V2f): number { return Math.fround(G.leftValueOfPos(this.p0, this.p1, p)); }
  rightValueOfPos(p: V2f): number { return Math.fround(G.rightValueOfPos(this.p0, this.p1, p)); }

  /** The closest point of the segment. */
  getClosestPointOnLine(p: V2f): V2f {
    const dx = this.p0.x - this.p1.x, dy = this.p0.y - this.p1.y, l = dx * dx + dy * dy;
    if (G.isTiny(l)) return this.p0;
    const t = ((this.p0.x * dx + this.p0.y * dy) - (p.x * dx + p.y * dy)) / l;
    if (t <= 0) return this.p0;
    if (t >= 1) return this.p1;
    return new V2f(this.p0.x - t * dx, this.p0.y - t * dy);
  }
  getDistanceToLine(p: V2f): number { return Math.fround(this.getClosestPointOnLine(p).sub(p).length()); }
  isDistanceToPointSmallerThan(p: V2f, maxDist: number): boolean {
    const x0 = Math.min(this.p0.x, this.p1.x) - maxDist, x1 = Math.max(this.p0.x, this.p1.x) + maxDist;
    const y0 = Math.min(this.p0.y, this.p1.y) - maxDist, y1 = Math.max(this.p0.y, this.p1.y) + maxDist;
    if (!(p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1)) return false;
    return this.getDistanceToLine(p) <= maxDist;
  }
  /** The closest point of the segment. */
  getClosestPointOn(query: V2f): V2f { return G.closestPointOnLine(query, this.p0, this.p1).point; }
  /** The parameter (0 at p0, 1 at p1) of the closest point of the segment (Aardvark.Base's GetClosestPointOn(query, out t)). */
  getClosestPointTOn(query: V2f): number { return Math.fround(G.closestPointOnLine(query, this.p0, this.p1).t); }

  /** Whether three points lie on one line: exactly, or within eps. */
  static isCollinear(a: V2f, b: V2f, c: V2f, eps?: number): boolean {
    const l = (b.y - a.y) * (c.x - b.x), r = (c.y - b.y) * (b.x - a.x);
    return eps === undefined ? l === r : Math.abs(l - r) <= eps;
  }

  /** Whether this segment meets the segment p0-p1; parallel segments do not, unless they start at the same point. */
  intersectsLine(p0: V2f, p1: V2f): boolean { return G.lineIntersectsLine(this.p0, this.p1, p0, p1) !== undefined; }
  /**
   * Where this segment meets another, or the segment p0-p1 (Aardvark.Base's Intersects / IntersectsLine with
   * `out p`); undefined when it does not. Parallel segments meet only with `overlapping`; with
   * `absoluteEpsilon` the segments count as that much longer.
   */
  getIntersectionPoint(other: Line2f, absoluteEpsilon?: number, overlapping?: boolean): V2f | undefined;
  getIntersectionPoint(p0: V2f, p1: V2f, absoluteEpsilon?: number, overlapping?: boolean): V2f | undefined;
  getIntersectionPoint(a: Line2f | V2f, b?: V2f | number, c?: number | boolean, d?: boolean): V2f | undefined {
    if (a instanceof Line2f) return G.lineIntersectsLine(this.p0, this.p1, a.p0, a.p1, (c as boolean | undefined) ?? false, b as number | undefined);
    return G.lineIntersectsLine(this.p0, this.p1, a, b as V2f, d ?? false, c as number | undefined);
  }

  /** The smallest distance between the two segments. */
  getMinimalDistanceTo(other: Line2f): number {
    const d0 = this.direction(), d1 = other.direction();
    if (!G.isParallel(d0, d1)) {
      // The segments' lines cross: when they cross within both segments, the distance there (zero up to rounding).
      const m = G.rayMinimalDistance(this.p0, d0, other.p0, d1);
      if (m.t0 >= 0 && m.t0 <= 1 && m.t1 >= 0 && m.t1 <= 1) return Math.fround(m.distance);
    }
    return Math.fround(Math.min(G.distanceToLine(this.p0, other.p0, other.p1), G.distanceToLine(this.p1, other.p0, other.p1),
      G.distanceToLine(other.p0, this.p0, this.p1), G.distanceToLine(other.p1, this.p0, this.p1)));
  }

  /** The parts of this segment inside a (counter-clockwise) polygon. */
  clipWith(poly: Polygon2f): Line2f[] { return poly.clipLine(this); }
  /** The part of this segment inside a convex (counter-clockwise) polygon; a segment of NaN when there is none. */
  clipWithConvex(poly: Polygon2f): Line2f { return poly.clipLineConvex(this); }

  isParallelTo(other: Line2f, epsilon?: number): boolean { return G.isParallel(this.direction(), other.direction(), epsilon); }
  approximateEquals(other: Line2f, tolerance: number = G.TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance);
  }

  /** Scaled about the origin, or about a center: (scale), (center, scale); the scale a number or one per axis. */
  scaled(scale: number | V2f): Line2f;
  scaled(center: V2f, scale: number | V2f): Line2f;
  scaled(a: number | V2f, b?: number | V2f): Line2f {
    const center = b === undefined ? undefined : (a as V2f), scale = b === undefined ? a : b;
    return new Line2f(G.scalePoint(this.p0, center, scale), G.scalePoint(this.p1, center, scale));
  }
  scaledAboutCentroid(scale: number | V2f): Line2f { return this.scaled(this.center, scale); }

  /** Both points under a transform: a Trafo2f, M33f, M22f, Euclidean2f, Similarity2f, Affine2f, Shift2f, Rot2f or Scale2f. */
  transformed(t: Trafo2f | G.Transform2): Line2f {
    return new Line2f(G.xformPos(t, this.p0), G.xformPos(t, this.p1));
  }
  /** Both points under the inverse of a Euclidean2f, Similarity2f, Shift2f, Rot2f or Scale2f (or Trafo2f). */
  invTransformed(t: G.InvTransform2): Line2f { return new Line2f(G.invXformPos(t, this.p0), G.invXformPos(t, this.p1)); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Line2f)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1);
  }

  approxEqual(other: Line2f, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps) && this.p1.approxEqual(other.p1, eps);
  }

  getHashCode(): number {
    return combineHash(this.p0.getHashCode(), this.p1.getHashCode());
  }

  toString(): string {
    return `Line2f(${this.p0.toString()}, ${this.p1.toString()})`;
  }
}
