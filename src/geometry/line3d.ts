// Line3d — segment between two endpoints P0, P1.

import { V3d } from "../vector/v3d.js";
import { V2d } from "../vector/v2d.js";
import { Box3d } from "../box/box3d.js";
import { Plane3d } from "./plane3d.js";
import { Ray3d } from "./ray3d.js";
import { Sphere3d } from "./sphere3d.js";
import { Triangle3d } from "./triangle3d.js";
import { Line2d } from "./line2d.js";
import { combineHash } from "../internal/hash.js";
import { TINY, rayTriangleT, transformPos, invTransformPos, normalFrame, boxOfPoints, type Transform3d, type InvertibleTransform3d } from "./support3d.js";

export class Line3d {
  readonly p0: V3d;
  readonly p1: V3d;

  /** From its two end points, or from the first two of a sequence of points. */
  constructor(p0: V3d, p1: V3d);
  constructor(points: Iterable<V3d>);
  constructor(p0: V3d | Iterable<V3d>, p1?: V3d) {
    if (p1 === undefined) { const [a, b] = Array.from(p0 as Iterable<V3d>); this.p0 = a!; this.p1 = b!; }
    else { this.p0 = p0 as V3d; this.p1 = p1; }
  }

  /** `p1 - p0` (not normalised). */
  direction(): V3d { return this.p1.sub(this.p0); }

  length(): number { return this.direction().length(); }

  /** Closest point on the segment, clamped to [0,1]. */
  closestPointToSegment(p: V3d): V3d {
    const d = this.direction();
    const ls = d.lengthSquared();
    if (ls === 0) return this.p0;
    let t = p.sub(this.p0).dot(d) / ls;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    return this.p0.add(d.mul(t));
  }

  /** Closest point on the infinite line through P0,P1. */
  closestPointToLine(p: V3d): V3d {
    const d = this.direction();
    const ls = d.lengthSquared();
    if (ls === 0) return this.p0;
    const t = p.sub(this.p0).dot(d) / ls;
    return this.p0.add(d.mul(t));
  }

  closestPoint(p: V3d): V3d { return this.closestPointToSegment(p); }
  distance(p: V3d): number { return p.sub(this.closestPointToSegment(p)).length(); }

  /**
   * Intersection of the (infinite) line through this segment with a plane.
   * Returns:
   * - `{ point, t }` for proper intersection (`t` is the segment parameter:
   *   `t ∈ [0, 1]` means the hit lies inside the closed segment),
   * - `"parallel"` when the line direction is parallel to the plane and
   *   does NOT lie in it,
   * - `"in-plane"` when the line is fully contained in the plane.
   */
  intersection(plane: Plane3d): { point: V3d; t: number } | "parallel" | "in-plane" {
    const dir = this.direction();
    const denom = plane.normal.dot(dir);
    if (Math.abs(denom) < 1e-30) {
      // direction parallel to plane; check if any point lies on it
      if (Math.abs(plane.signedDistance(this.p0)) < 1e-12) return "in-plane";
      return "parallel";
    }
    const t = (plane.distance - plane.normal.dot(this.p0)) / denom;
    return { point: this.p0.add(dir.mul(t)), t };
  }

  /**
   * Closest pair of points between two infinite 3D lines (one on each).
   * Returns `t1`, `t2` as segment parameters (in [0,1] iff the closest
   * point lies inside the corresponding segment), the world-space points,
   * and their distance. Falls back to a stable formula for parallel lines.
   */
  closestPoints(other: Line3d): { p1: V3d; p2: V3d; t1: number; t2: number; distance: number } {
    const d1 = this.direction();
    const d2 = other.direction();
    const r = this.p0.sub(other.p0);
    const a = d1.lengthSquared();
    const e = d2.lengthSquared();
    const f = d2.dot(r);
    const EPS = 1e-30;
    let t1: number, t2: number;
    if (a <= EPS && e <= EPS) {
      const p = this.p0; const q = other.p0;
      return { p1: p, p2: q, t1: 0, t2: 0, distance: p.distance(q) };
    }
    if (a <= EPS) {
      t1 = 0; t2 = f / e;
    } else {
      const c = d1.dot(r);
      if (e <= EPS) {
        t1 = -c / a; t2 = 0;
      } else {
        const b = d1.dot(d2);
        const denom = a * e - b * b;
        if (Math.abs(denom) < EPS) {
          // parallel: pick t1 = 0
          t1 = 0;
          t2 = f / e;
        } else {
          t1 = (b * f - c * e) / denom;
          t2 = (a * f - b * c) / denom;
        }
      }
    }
    const p1 = this.p0.add(d1.mul(t1));
    const p2 = other.p0.add(d2.mul(t2));
    return { p1, p2, t1, t2, distance: p1.distance(p2) };
  }

  /**
   * Treats both as infinite lines: true when their closest-point
   * distance is below `eps`. Skew lines almost never share a point in
   * f64, so this is the practical "do they meet?" test.
   */
  intersects(other: Line3d, eps?: number): boolean;
  /** Whether the segment passes through the triangle (Aardvark.Base: at a parameter in [0, 1)). */
  intersects(other: Triangle3d): boolean;
  intersects(other: Line3d | Triangle3d, eps: number = TINY): boolean {
    if (other instanceof Triangle3d) return !Number.isNaN(rayTriangleT(this.p0, this.p1.sub(this.p0), other.p0, other.p1.sub(other.p0), other.p2.sub(other.p0), 0, 1));
    // Aardvark.Base: the two segments come closer than eps (four machine epsilons unless given).
    return this.getMinimalDistanceTo(other) < eps;
  }

  // ── Aardvark.Base's Line3d ──

  get origin(): V3d { return this.p0; }
  /** The ray from P0 whose direction reaches P1 at t = 1. */
  get ray3d(): Ray3d { return new Ray3d(this.p0, this.p1.sub(this.p0)); }
  /** No component of the direction exceeds four machine epsilons. */
  get isDegenerated(): boolean { const d = this.direction(); return !(Math.abs(d.x) > TINY || Math.abs(d.y) > TINY || Math.abs(d.z) > TINY); }
  get boundingSphere3d(): Sphere3d { return new Sphere3d(this.computeCentroid(), 0.5 * this.direction().length()); }
  get boundingBox3d(): Box3d { return boxOfPoints(this.p0, this.p1); }
  get flipped(): Line3d { return new Line3d(this.p1, this.p0); }
  get reversed(): Line3d { return new Line3d(this.p1, this.p0); }
  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get pointCount(): number { return 2; }
  get points(): V3d[] { return [this.p0, this.p1]; }
  getPointArray(): V3d[] { return [this.p0, this.p1]; }
  computeCentroid(): V3d { return this.p0.add(this.p1).mul(0.5); }
  copy(pointCopyFun: (p: V3d) => V3d): Line3d { return new Line3d(pointCopyFun(this.p0), pointCopyFun(this.p1)); }
  toLine2d(pointCopyFun: (p: V3d) => V2d): Line2d { return new Line2d(pointCopyFun(this.p0), pointCopyFun(this.p1)); }

  approximateEquals(other: Line3d, tolerance: number = TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance);
  }

  /** The points times a factor (a number or one per axis); with a center first: scaled about that center. */
  scaled(scale: number | V3d): Line3d;
  scaled(center: V3d, scale: number | V3d): Line3d;
  scaled(a: number | V3d, b?: number | V3d): Line3d {
    if (b === undefined) return new Line3d(this.p0.mul(a), this.p1.mul(a));
    const center = a as V3d;
    return new Line3d(center.add(this.p0.sub(center).mul(b)), center.add(this.p1.sub(center).mul(b)));
  }
  scaledAboutCentroid(scale: number | V3d): Line3d { return this.scaled(this.computeCentroid(), scale); }

  /** The end points under a transformation (a Trafo3d applies its forward matrix). */
  transformed(t: Transform3d): Line3d { return new Line3d(transformPos(t, this.p0), transformPos(t, this.p1)); }
  /** The end points under the inverse of a transformation. */
  invTransformed(t: InvertibleTransform3d): Line3d { return new Line3d(invTransformPos(t, this.p0), invTransformPos(t, this.p1)); }

  /**
   * For a point: the closest point of this segment. For another segment: the point of THAT segment closest to
   * this one. For a triangle: the point of the triangle's plane region closest to this segment.
   */
  getClosestPointOn(other: V3d | Line3d | Triangle3d): V3d {
    if (other instanceof V3d) return other.getClosestPointOnLine(this.p0, this.p1);
    if (other instanceof Line3d) {
      const line0 = this, line1 = other;
      const r0 = line0.ray3d, r1 = line1.ray3d;
      if (r0.isParallelTo(r1)) {
        return line0.p0.getMinimalDistanceTo(line1) < line0.p1.getMinimalDistanceTo(line1) ? line0.p0.getClosestPointOn(line1) : line0.p1.getClosestPointOn(line1);
      }
      const { t0, t1 } = r0.minimalDistanceToRay(r1);
      if (t0 >= 0 && t0 <= 1 && t1 >= 0 && t1 <= 1) return r1.getPointOnRay(t1);
      const d0 = line0.p0.getMinimalDistanceTo(line1), d1 = line0.p1.getMinimalDistanceTo(line1);
      const d2 = line1.p0.getMinimalDistanceTo(line0), d3 = line1.p1.getMinimalDistanceTo(line0);
      if (d0 < d1) {
        if (d0 < d2) return d0 < d3 ? line0.p0.getClosestPointOn(line1) : line1.p1;
        return d2 < d3 ? line1.p0 : line1.p1;
      }
      if (d1 < d2) return d1 < d3 ? line0.p1.getClosestPointOn(line1) : line1.p1;
      return d2 < d3 ? line1.p0 : line1.p1;
    }
    const triangle = other;
    const plane = triangle.plane;
    const planePoint = plane.getClosestPointOn(this);
    const { local2global, global2local } = normalFrame(plane.point, plane.normal);
    const p = global2local.transformPos(planePoint);
    const a = global2local.transformPos(triangle.p0), b = global2local.transformPos(triangle.p1), c = global2local.transformPos(triangle.p2);
    // Triangle2d.Contains: left of a-b, right of a-c, left of b-c.
    const vx = p.x - a.x, vy = p.y - a.y;
    if (vx * (a.y - b.y) + vy * (b.x - a.x) >= 0
        && vx * (c.y - a.y) + vy * (a.x - c.x) >= 0
        && (p.x - b.x) * (b.y - c.y) + (p.y - b.y) * (c.x - b.x) >= 0) return local2global.transformPos(new V3d(p.x, p.y, 0));
    const edges = [new Line3d(triangle.p0, triangle.p1), new Line3d(triangle.p1, triangle.p2), new Line3d(triangle.p2, triangle.p0)];
    let closest = 0, least = this.getMinimalDistanceTo(edges[0]!);
    for (let i = 1; i < 3; i++) { const d = this.getMinimalDistanceTo(edges[i]!); if (d < least) { least = d; closest = i; } }
    return this.getClosestPointOn(edges[closest]!);
  }

  /** The distance from this segment to a point, another segment, a plane, or a ray's line. */
  getMinimalDistanceTo(other: V3d | Line3d | Plane3d | Ray3d): number {
    if (other instanceof V3d) return other.distanceToLine(this.p0, this.p1);
    if (other instanceof Ray3d) return other.getMinimalDistanceTo(this);
    if (other instanceof Plane3d) return Math.abs(other.height(other.getClosestPointOn(this)));
    const l0 = this, l1 = other;
    const r0 = l0.ray3d, r1 = l1.ray3d;
    if (!r0.isParallelTo(r1)) {
      const { distance, t0, t1 } = r0.minimalDistanceToRay(r1);
      if (t0 >= 0 && t0 <= 1 && t1 >= 0 && t1 <= 1) return distance;
    }
    return Math.min(l0.p0.getMinimalDistanceTo(l1), l0.p1.getMinimalDistanceTo(l1), l1.p0.getMinimalDistanceTo(l0), l1.p1.getMinimalDistanceTo(l0));
  }

  /** The directions are parallel: by the cross product, or within epsilon when one is given. */
  isParallelTo(other: Line3d, epsilon?: number): boolean { return this.direction().isParallelTo(other.direction(), epsilon); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Line3d)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1);
  }

  approxEqual(other: Line3d, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps) && this.p1.approxEqual(other.p1, eps);
  }

  getHashCode(): number {
    return combineHash(this.p0.getHashCode(), this.p1.getHashCode());
  }

  toString(): string {
    return `Line3d(${this.p0.toString()}, ${this.p1.toString()})`;
  }
}
