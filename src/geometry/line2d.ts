// Line2d — segment between two endpoints P0, P1.

import { V2d } from "../vector/v2d.js";
import { Trafo2d } from "../trafo/trafo2d.js";
import { combineHash } from "../internal/hash.js";
import { Box2d } from "../box/box2d.js";
import { Circle2d } from "./circle2d.js";
import { Ray2d } from "./ray2d.js";
import { Plane2d } from "./plane2d.js";
import { Line3d } from "./line3d.js";
import type { V3d } from "../vector/v3d.js";
import type { Polygon2d } from "./polygon2d.js";
import * as G from "./fun2d.js";

export class Line2d {
  readonly p0: V2d;
  readonly p1: V2d;

  /** (p0, p1), or the first two of some points. */
  constructor(p0: V2d | Iterable<V2d>, p1?: V2d) {
    if (!(p0 instanceof V2d)) { const it = p0[Symbol.iterator](); p0 = it.next().value as V2d; p1 = it.next().value as V2d; }
    this.p0 = p0;
    this.p1 = p1!;
  }

  direction(): V2d { return this.p1.sub(this.p0); }
  length(): number { return this.direction().length(); }

  closestPointToSegment(p: V2d): V2d {
    const d = this.direction();
    const ls = d.lengthSquared();
    if (ls === 0) return this.p0;
    let t = p.sub(this.p0).dot(d) / ls;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    return this.p0.add(d.mul(t));
  }

  closestPointToLine(p: V2d): V2d {
    const d = this.direction();
    const ls = d.lengthSquared();
    if (ls === 0) return this.p0;
    const t = p.sub(this.p0).dot(d) / ls;
    return this.p0.add(d.mul(t));
  }

  closestPoint(p: V2d): V2d { return this.closestPointToSegment(p); }
  distance(p: V2d): number { return p.sub(this.closestPointToSegment(p)).length(); }

  /**
   * Signed distance from `p` to the infinite line. Positive on the
   * left of the directed line P0→P1 (CCW normal `(-dy, dx)`), zero on
   * the line, negative on the right.
   */
  signedDistance(p: V2d): number {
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
  intersection(other: Line2d):
    | { point: V2d; t1: number; t2: number }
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
      if (Math.abs(cross) > 1e-12) return "parallel";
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
    return { point: new V2d(this.p0.x + d1.x * t1, this.p0.y + d1.y * t1), t1, t2 };
  }

  /** True iff the closed segments share at least one point. */
  intersects(other: Line2d): boolean {
    const r = this.intersection(other);
    if (r === undefined) return false;
    if (r === "parallel") return false;
    return true;
  }

  // ---------- Aardvark.Base's members (Line2_auto.cs, Geometry_auto.cs and the Line2d extensions) ----------

  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get pointCount(): number { return 2; }
  get points(): V2d[] { return [this.p0, this.p1]; }
  getPointArray(): V2d[] { return [this.p0, this.p1]; }
  /** The segment from p1 to p0. */
  get reversed(): Line2d { return new Line2d(this.p1, this.p0); }
  get flipped(): Line2d { return new Line2d(this.p1, this.p0); }
  get boundingBox2d(): Box2d { return Box2d.fromPoints([this.p0, this.p1]); }
  get center(): V2d { return new V2d((this.p0.x + this.p1.x) * 0.5, (this.p0.y + this.p1.y) * 0.5); }
  computeCentroid(): V2d { return this.center; }
  get origin(): V2d { return this.p0; }
  /** The ray from p0 with the direction p1 - p0 (not normalized). */
  get ray2d(): Ray2d { return new Ray2d(this.p0, this.p1.sub(this.p0)); }
  /** The line through the segment by normal (the direction turned a quarter left, not normalized) and distance. */
  get plane2d(): Plane2d { return this.ray2d.plane2d; }
  get isDegenerated(): boolean { return Math.abs(this.p1.x - this.p0.x) < G.TINY && Math.abs(this.p1.y - this.p0.y) < G.TINY; }
  /** The circle with the segment as its diameter. */
  get boundingCircle2d(): Circle2d { return new Circle2d(this.center, 0.5 * this.length()); }

  copy(f: (p: V2d) => V2d): Line2d { return new Line2d(f(this.p0), f(this.p1)); }
  toLine3d(f: (p: V2d) => V3d): Line3d { return new Line3d(f(this.p0), f(this.p1)); }

  /** Positive for a direction pointing to the left of the segment. */
  leftValueOfDir(v: V2d): number { return G.leftValueOfDir(this.p0, this.p1, v); }
  rightValueOfDir(v: V2d): number { return G.rightValueOfDir(this.p0, this.p1, v); }
  /** Positive for a point left of the segment's line. */
  leftValueOfPos(p: V2d): number { return G.leftValueOfPos(this.p0, this.p1, p); }
  rightValueOfPos(p: V2d): number { return G.rightValueOfPos(this.p0, this.p1, p); }

  /** The closest point of the segment. */
  getClosestPointOnLine(p: V2d): V2d {
    const dx = this.p0.x - this.p1.x, dy = this.p0.y - this.p1.y, l = dx * dx + dy * dy;
    if (G.isTiny(l)) return this.p0;
    const t = ((this.p0.x * dx + this.p0.y * dy) - (p.x * dx + p.y * dy)) / l;
    if (t <= 0) return this.p0;
    if (t >= 1) return this.p1;
    return new V2d(this.p0.x - t * dx, this.p0.y - t * dy);
  }
  getDistanceToLine(p: V2d): number { return this.getClosestPointOnLine(p).sub(p).length(); }
  isDistanceToPointSmallerThan(p: V2d, maxDist: number): boolean {
    const x0 = Math.min(this.p0.x, this.p1.x) - maxDist, x1 = Math.max(this.p0.x, this.p1.x) + maxDist;
    const y0 = Math.min(this.p0.y, this.p1.y) - maxDist, y1 = Math.max(this.p0.y, this.p1.y) + maxDist;
    if (!(p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1)) return false;
    return this.getDistanceToLine(p) <= maxDist;
  }
  /** The closest point of the segment. */
  getClosestPointOn(query: V2d): V2d { return G.closestPointOnLine(query, this.p0, this.p1).point; }
  /** The parameter (0 at p0, 1 at p1) of the closest point of the segment (Aardvark.Base's GetClosestPointOn(query, out t)). */
  getClosestPointTOn(query: V2d): number { return G.closestPointOnLine(query, this.p0, this.p1).t; }

  /** Whether three points lie on one line: exactly, or within eps. */
  static isCollinear(a: V2d, b: V2d, c: V2d, eps?: number): boolean {
    const l = (b.y - a.y) * (c.x - b.x), r = (c.y - b.y) * (b.x - a.x);
    return eps === undefined ? l === r : Math.abs(l - r) <= eps;
  }

  /** Whether this segment meets the segment p0-p1; parallel segments do not, unless they start at the same point. */
  intersectsLine(p0: V2d, p1: V2d): boolean { return G.lineIntersectsLine(this.p0, this.p1, p0, p1) !== undefined; }
  /**
   * Where this segment meets another, or the segment p0-p1 (Aardvark.Base's Intersects / IntersectsLine with
   * `out p`); undefined when it does not. Parallel segments meet only with `overlapping`; with
   * `absoluteEpsilon` the segments count as that much longer.
   */
  getIntersectionPoint(other: Line2d, absoluteEpsilon?: number, overlapping?: boolean): V2d | undefined;
  getIntersectionPoint(p0: V2d, p1: V2d, absoluteEpsilon?: number, overlapping?: boolean): V2d | undefined;
  getIntersectionPoint(a: Line2d | V2d, b?: V2d | number, c?: number | boolean, d?: boolean): V2d | undefined {
    if (a instanceof Line2d) return G.lineIntersectsLine(this.p0, this.p1, a.p0, a.p1, (c as boolean | undefined) ?? false, b as number | undefined);
    return G.lineIntersectsLine(this.p0, this.p1, a, b as V2d, d ?? false, c as number | undefined);
  }

  /** The smallest distance between the two segments. */
  getMinimalDistanceTo(other: Line2d): number {
    const d0 = this.direction(), d1 = other.direction();
    if (!G.isParallel(d0, d1)) {
      // The segments' lines cross: when they cross within both segments, the distance there (zero up to rounding).
      const m = G.rayMinimalDistance(this.p0, d0, other.p0, d1);
      if (m.t0 >= 0 && m.t0 <= 1 && m.t1 >= 0 && m.t1 <= 1) return m.distance;
    }
    return Math.min(G.distanceToLine(this.p0, other.p0, other.p1), G.distanceToLine(this.p1, other.p0, other.p1),
      G.distanceToLine(other.p0, this.p0, this.p1), G.distanceToLine(other.p1, this.p0, this.p1));
  }

  /** The parts of this segment inside a (counter-clockwise) polygon. */
  clipWith(poly: Polygon2d): Line2d[] { return poly.clipLine(this); }
  /** The part of this segment inside a convex (counter-clockwise) polygon; a segment of NaN when there is none. */
  clipWithConvex(poly: Polygon2d): Line2d { return poly.clipLineConvex(this); }

  isParallelTo(other: Line2d, epsilon?: number): boolean { return G.isParallel(this.direction(), other.direction(), epsilon); }
  approximateEquals(other: Line2d, tolerance: number = G.TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance);
  }

  /** Scaled about the origin, or about a center: (scale), (center, scale); the scale a number or one per axis. */
  scaled(scale: number | V2d): Line2d;
  scaled(center: V2d, scale: number | V2d): Line2d;
  scaled(a: number | V2d, b?: number | V2d): Line2d {
    const center = b === undefined ? undefined : (a as V2d), scale = b === undefined ? a : b;
    return new Line2d(G.scalePoint(this.p0, center, scale), G.scalePoint(this.p1, center, scale));
  }
  scaledAboutCentroid(scale: number | V2d): Line2d { return this.scaled(this.center, scale); }

  /** Both points under a transform: a Trafo2d, M33d, M22d, Euclidean2d, Similarity2d, Affine2d, Shift2d, Rot2d or Scale2d. */
  transformed(t: Trafo2d | G.Transform2): Line2d {
    return new Line2d(G.xformPos(t, this.p0), G.xformPos(t, this.p1));
  }
  /** Both points under the inverse of a Euclidean2d, Similarity2d, Shift2d, Rot2d or Scale2d (or Trafo2d). */
  invTransformed(t: G.InvTransform2): Line2d { return new Line2d(G.invXformPos(t, this.p0), G.invXformPos(t, this.p1)); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Line2d)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1);
  }

  approxEqual(other: Line2d, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps) && this.p1.approxEqual(other.p1, eps);
  }

  getHashCode(): number {
    return combineHash(this.p0.getHashCode(), this.p1.getHashCode());
  }

  toString(): string {
    return `Line2d(${this.p0.toString()}, ${this.p1.toString()})`;
  }
}
