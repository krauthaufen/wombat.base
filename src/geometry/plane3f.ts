// Do not edit; generated from src/geometry/plane3d.ts by tools/mirror/gen-float.mjs.
// Plane3f — implicit plane `n · x = d`, with `n` stored unit-length.
//
// `signedDistance(p) = n · p - d` is positive on the side of the plane
// the normal points towards. `transformed(t)` for a generic Trafo3f
// transforms the plane's point representation by the forward matrix
// while transforming the normal by `t.backward.transpose()` (so the
// formula stays correct for non-rigid trafos). Rigid/uniform-scale
// transforms reduce to the obvious case.

import { V3f } from "../vector/v3f.js";
import { Ray3f } from "./ray3f.js";
import { Line3f } from "./line3f.js";
import { Triangle3f } from "./triangle3f.js";
import { Box3f } from "../box/box3f.js";
import { Trafo3f } from "../trafo/trafo3f.js";
import { V2f } from "../vector/v2f.js";
import { V4f } from "../vector/v4f.js";
import { M44f } from "../matrix/m44f.js";
import type { Euclidean3f } from "../trafo/euclidean3f.js";
import { Sphere3f } from "./sphere3f.js";
import { Cylinder3f } from "./cylinder3f.js";
import { Circle3f } from "./circle3f.js";
import { Ellipse3f } from "./ellipse3f.js";
import { Polygon3f } from "./polygon3f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import { TINY, isTiny, normalFrame, unit } from "./support3f.js";
import { Plane3d } from "./plane3d.js";

export class Plane3f {
  normal: V3f;
  distance: number;

  /** `n · x = d` directly; `n` is assumed unit-length. */
  constructor(normal: V3f, distance: number);
  /** The plane with the (unit) normal through a point. */
  constructor(normal: V3f, point: V3f);
  /** The plane through three points; the normal follows the right-hand rule on (p1 - p0, p2 - p0). */
  constructor(p0: V3f, p1: V3f, p2: V3f);
  /** From the coefficients (a, b, c, d) of a x + b y + c z + d = 0. */
  constructor(coefficients: V4f);
  constructor(plane: Plane3f);
  constructor(other: Plane3d);
  constructor(a: V3f | V4f | Plane3f | Plane3d, b?: number | V3f, c?: V3f) {
    // The Plane3 of the other precision: its parts, converted.
    if (a instanceof Plane3d) a = new Plane3f(new V3f(a.normal), a.distance);
    if (c !== undefined) {
      const p0 = a as V3f;
      this.normal = unit((b as V3f).sub(p0).cross(c.sub(p0)));
      this.distance = Math.fround(this.normal.dot(p0));
    } else if (b === undefined) {
      if (a instanceof Plane3f) { this.normal = a.normal; this.distance = Math.fround(a.distance); }
      else { const co = a as V4f; this.normal = new V3f(co.x, co.y, co.z); this.distance = Math.fround(-co.w); }
    } else if (typeof b === "number") { this.normal = a as V3f; this.distance = Math.fround(b); }
    else { this.normal = a as V3f; this.distance = Math.fround(this.normal.dot(b)); }
  }

  /** Plane through `p` with normal `n` (n is normalised). */
  static fromPointAndNormal(p: V3f, n: V3f): Plane3f {
    const un = n.normalize();
    return new Plane3f(un, un.dot(p));
  }

  /** Plane through three points. Normal direction follows the right-hand rule on (b-a, c-a). */
  static fromThreePoints(a: V3f, b: V3f, c: V3f): Plane3f {
    const n = b.sub(a).cross(c.sub(a)).normalize();
    return new Plane3f(n, n.dot(a));
  }

  signedDistance(p: V3f): number {
    return this.normal.dot(p) - this.distance;
  }

  /** Unsigned distance from `p` to the plane. */
  distanceTo(p: V3f): number {
    return Math.fround(Math.abs(this.signedDistance(p)));
  }

  closestPoint(p: V3f): V3f {
    return p.sub(this.normal.mul(this.signedDistance(p)));
  }

  flipped(): Plane3f {
    return new Plane3f(this.normal.neg(), -this.distance);
  }

  /**
   * Whether the plane meets a ray's line, a triangle, a box; and as Aardvark.Base has it: a segment (within
   * absoluteEpsilon of the plane counts), another plane (parallel planes only when they coincide), a sphere, a
   * cylinder's infinite shell, a polygon (a point within absoluteEpsilon counts), or, as (eps, box), a box with a
   * tolerance.
   */
  intersects(other: Ray3f | Triangle3f | Box3f | Plane3f | Sphere3f | Cylinder3f): boolean;
  intersects(other: Line3f | Polygon3f, absoluteEpsilon?: number): boolean;
  intersects(eps: number, box: Box3f): boolean;
  intersects(a: number | Ray3f | Triangle3f | Box3f | Line3f | Plane3f | Sphere3f | Cylinder3f | Polygon3f, b?: number | Box3f): boolean {
    if (typeof a === "number") {
      // The box's corners are neither all above nor all below the plane by more than eps.
      const box = b as Box3f, n = this.normal, min = box.min, max = box.max;
      let below = false, above = false, on = false;
      for (let i = 0; i < 8; i++) {
        const h = n.x * (i & 1 ? max.x : min.x) + (n.y * (i & 2 ? max.y : min.y) + (n.z * (i & 4 ? max.z : min.z) - this.distance));
        if (h < -a) below = true; else if (h > a) above = true; else on = true;
      }
      return on || (below && above);
    }
    if (a instanceof Line3f) return this.intersectsLine(a.p0, a.p1, (b as number | undefined) ?? 0);
    if (a instanceof Plane3f) return this.normal.isParallelTo(a.normal) ? isTiny(this.distance - a.distance) : true;
    if (a instanceof Sphere3f) return a.radius >= Math.abs(this.height(a.center));
    if (a instanceof Cylinder3f) return this.isParallelToAxis(a) ? Math.abs(this.height(a.p0)) < a.radius : true;
    if (a instanceof Polygon3f) {
      const eps = (b as number | undefined) ?? TINY, pts = a.points;
      const signOf = (p: V3f) => { const h = this.height(p); return h > -eps ? (h < eps ? 0 : 1) : -1; };
      const sign0 = signOf(pts[0]!);
      if (sign0 === 0) return true;
      for (let i = 1; i < pts.length; i++) if (signOf(pts[i]!) !== sign0) return true;
      return false;
    }
    const other = a;
    if (other instanceof Triangle3f) {
      const s0 = this.signedDistance(other.p0);
      const s1 = this.signedDistance(other.p1);
      const s2 = this.signedDistance(other.p2);
      const allPos = s0 > 0 && s1 > 0 && s2 > 0;
      const allNeg = s0 < 0 && s1 < 0 && s2 < 0;
      return !(allPos || allNeg);
    }
    if (other instanceof Box3f) {
      return this.classify(other) === "intersecting";
    }
    return Math.abs(this.normal.dot(other.direction)) > 0;
  }

  /**
   * Classifies an axis-aligned box against this plane:
   * - `"above"` — box lies strictly on the side the normal points to,
   * - `"below"` — box lies strictly on the opposite side,
   * - `"intersecting"` — box straddles or touches the plane.
   *
   * Uses the SAT-style projection trick: project the box's half-extents
   * onto the plane normal and compare to the signed distance of the
   * box center. Suitable as a building block for frustum culling.
   */
  classify(box: Box3f): "above" | "below" | "intersecting" {
    const c = box.center();
    const e = box.size().mul(0.5);
    const r = e.x * Math.abs(this.normal.x) + e.y * Math.abs(this.normal.y) + e.z * Math.abs(this.normal.z);
    const sd = this.signedDistance(c);
    if (sd > r) return "above";
    if (sd < -r) return "below";
    return "intersecting";
  }

  /**
   * Intersection with a ray, line, or another plane. Returns:
   * - For Ray3f / Line3f: `{ point, t }` where `t` is the ray/line parameter
   *   (line `t` in [0,1] means inside the segment).
   * - For Plane3f: a `Ray3f` along the line of intersection, or undefined
   *   when planes are parallel.
   */
  intersection(other: Ray3f): { point: V3f; t: number } | undefined;
  intersection(other: Line3f): { point: V3f; t: number } | undefined;
  intersection(other: Plane3f): Ray3f | undefined;
  intersection(other: Triangle3f): Line3f | { kind: "point"; point: V3f } | undefined;
  intersection(other: Ray3f | Line3f | Plane3f | Triangle3f):
    | { point: V3f; t: number }
    | Ray3f
    | Line3f
    | { kind: "point"; point: V3f }
    | undefined {
    if (other instanceof Triangle3f) {
      const s0 = this.signedDistance(other.p0);
      const s1 = this.signedDistance(other.p1);
      const s2 = this.signedDistance(other.p2);
      const allPos = s0 > 0 && s1 > 0 && s2 > 0;
      const allNeg = s0 < 0 && s1 < 0 && s2 < 0;
      if (allPos || allNeg) return undefined;
      // Collect intersection points along edges that straddle the plane,
      // plus any vertex that lies exactly on the plane.
      const pts: V3f[] = [];
      const edge = (a: V3f, sa: number, b: V3f, sb: number): void => {
        if ((sa > 0 && sb < 0) || (sa < 0 && sb > 0)) {
          const t = sa / (sa - sb);
          pts.push(a.add(b.sub(a).mul(t)));
        }
      };
      if (s0 === 0) pts.push(other.p0);
      if (s1 === 0) pts.push(other.p1);
      if (s2 === 0) pts.push(other.p2);
      edge(other.p0, s0, other.p1, s1);
      edge(other.p1, s1, other.p2, s2);
      edge(other.p2, s2, other.p0, s0);
      // Deduplicate near-coincident points (a vertex on the plane plus an
      // edge endpoint hit will both yield the same coordinate).
      const uniq: V3f[] = [];
      for (const p of pts) {
        let dup = false;
        for (const q of uniq) {
          if (p.approxEqual(q, 1e-5)) { dup = true; break; }
        }
        if (!dup) uniq.push(p);
      }
      if (uniq.length === 0) return undefined;
      if (uniq.length === 1) return { kind: "point", point: uniq[0]! };
      return new Line3f(uniq[0]!, uniq[1]!);
    }
    if (other instanceof Plane3f) {
      const dir = this.normal.cross(other.normal);
      const ls = dir.lengthSquared();
      if (ls < 1e-30) return undefined;
      // point on both planes: solve a * n1 + b * n2 = p where p satisfies both.
      const n1n2 = this.normal.dot(other.normal);
      const det = 1 - n1n2 * n1n2;
      if (Math.abs(det) < 1e-30) return undefined;
      const c1 = (this.distance - other.distance * n1n2) / det;
      const c2 = (other.distance - this.distance * n1n2) / det;
      const origin = this.normal.mul(c1).add(other.normal.mul(c2));
      return new Ray3f(origin, dir.normalize());
    }
    if (other instanceof Ray3f) {
      const denom = this.normal.dot(other.direction);
      if (Math.abs(denom) < 1e-30) return undefined;
      const t = (this.distance - this.normal.dot(other.origin)) / denom;
      return { point: other.pointAt(t), t };
    }
    // Line3f
    const dir = other.direction();
    const denom = this.normal.dot(dir);
    if (Math.abs(denom) < 1e-30) return undefined;
    const t = (this.distance - this.normal.dot(other.p0)) / denom;
    return { point: other.p0.add(dir.mul(t)), t };
  }

  // ── Aardvark.Base's Plane3f ──

  static get xPlane(): Plane3f { return new Plane3f(new V3f(1, 0, 0), 0); }
  static get yPlane(): Plane3f { return new Plane3f(new V3f(0, 1, 0), 0); }
  static get zPlane(): Plane3f { return new Plane3f(new V3f(0, 0, 1), 0); }
  static get invalid(): Plane3f { return new Plane3f(new V3f(0, 0, 0), 0); }

  /** The plane's point closest to the origin. */
  get point(): V3f { return this.normal.mul(this.distance).div(this.normal.lengthSquared()); }
  get isValid(): boolean { const n = this.normal; return n.x !== 0 || n.y !== 0 || n.z !== 0; }
  get isInvalid(): boolean { return !this.isValid; }
  /** The same plane with a unit normal. */
  get normalized(): Plane3f { const scale = this.normal.length(); return new Plane3f(this.normal.div(scale), this.distance / scale); }
  /** (a, b, c, d) of a x + b y + c z + d = 0. */
  get coefficients(): V4f { return new V4f(this.normal.x, this.normal.y, this.normal.z, -this.distance); }
  /** The same plane facing the other way. */
  get reversed(): Plane3f { return new Plane3f(this.normal.neg(), -this.distance); }
  /** Gives this plane a unit normal, in place. */
  normalize(): void { const scale = this.normal.length(); this.normal = this.normal.div(scale); this.distance /= scale; }
  /** Turns this plane around, in place. */
  reverse(): void { this.normal = this.normal.neg(); this.distance = Math.fround(-this.distance); }

  /** The signed height of a point over the plane (in units of the normal's length). */
  height(p: V3f): number { return Math.fround(this.normal.dot(p) - this.distance); }
  /** -1, 0 or 1: the side of the plane a point is on. */
  sign(p: V3f): number { const h = this.height(p); return h < 0 ? -1 : h > 0 ? 1 : 0; }
  nearestPoint(x: V3f): V3f { return x.sub(this.normal.mul(this.normal.dot(x.sub(this.point)))); }

  /** The plane is infinite: its box is everything, flat only for a plane normal to an axis. */
  get boundingBox3f(): Box3f {
    const m = V3f.maxValue.x, n = this.normal, d = this.distance; // Aardvark.Base's V3f.MaxValue: a little under the largest double
    if (n.x === 1 && n.y === 0 && n.z === 0) return new Box3f(d, -m, -m, d, m, m);
    if (n.x === 0 && n.y === 1 && n.z === 0) return new Box3f(-m, d, -m, m, d, m);
    if (n.x === 0 && n.y === 0 && n.z === 1) return new Box3f(-m, -m, d, m, m, d);
    return new Box3f(-m, -m, -m, m, m, m);
  }

  approximateEquals(other: Plane3f, tolerance: number = TINY): boolean {
    return this.normal.approximateEquals(other.normal, tolerance) && Math.abs(this.distance - other.distance) <= tolerance;
  }

  /** With (eps, point): the point is within eps of the plane. With (eps, box): all of the box is. */
  contains(eps: number, what: V3f | Box3f): boolean {
    if (what instanceof V3f) { const d = this.height(what); return d >= -eps && d <= eps; }
    const min = what.min, max = what.max;
    for (let i = 0; i < 8; i++) {
      const d = this.height(new V3f(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z));
      if (d < -eps || d > eps) return false;
    }
    return true;
  }

  /** Whether the segment p0-p1 touches the plane or crosses it; a point within absoluteEpsilon touches. */
  intersectsLine(p0: V3f, p1: V3f, absoluteEpsilon: number): boolean {
    const h0 = this.height(p0);
    const s0 = h0 > absoluteEpsilon ? 1 : h0 < -absoluteEpsilon ? -1 : 0;
    if (s0 === 0) return true;
    const h1 = this.height(p1);
    const s1 = h1 > absoluteEpsilon ? 1 : h1 < -absoluteEpsilon ? -1 : 0;
    if (s1 === 0) return true;
    return s0 !== s1;
  }

  /** Where the segment p0-p1 meets the plane (its ends extended by absoluteEpsilon); undefined when it does not. */
  intersectsLineAt(p0: V3f, p1: V3f, absoluteEpsilon: number): V3f | undefined {
    let dir = p1.sub(p0);
    const ld = dir.length();
    dir = dir.div(ld);
    const nDotd = this.normal.dot(dir);
    if (isTiny(nDotd)) return undefined;
    const t0 = (this.distance - this.normal.dot(p0)) / nDotd;
    return t0 >= -absoluteEpsilon && t0 <= ld + absoluteEpsilon ? p0.add(dir.mul(t0)) : undefined;
  }

  /** The point all three planes share; undefined when they have none or a whole line of them. */
  intersectionPoint(p1: Plane3f, p2: Plane3f): V3f | undefined {
    const n0 = this.normal, n1 = p1.normal, n2 = p2.normal;
    const c12 = n1.cross(n2), det = n0.dot(c12);
    if (det === 0 || Number.isNaN(det)) return undefined;
    return c12.mul(this.distance).add(n2.cross(n0).mul(p1.distance)).add(n0.cross(n1).mul(p2.distance)).div(det);
  }

  /** The segment in which the plane cuts a convex polygon; undefined when it does not cut it (or contains it). */
  intersectionConvex(polygon: Polygon3f, absoluteEpsilon: number = TINY): Line3f | undefined {
    const pts = polygon.points, count = pts.length;
    const signs = new Array<number>(count);
    let pc = 0, nc = 0, zc = 0;
    for (let pi = 0; pi < count; pi++) {
      const h = this.height(pts[pi]!);
      if (h < -absoluteEpsilon) { nc++; signs[pi] = -1; continue; }
      if (h > absoluteEpsilon) { pc++; signs[pi] = 1; continue; }
      zc++; signs[pi] = 0;
    }
    if (zc === count || (pc === 0 && zc === 0) || (nc === 0 && zc === 0)) return undefined;
    const linePoints: V3f[] = [];
    for (let i = 0; i < count; i++) {
      const u = (i + 1) % count;
      if (signs[i] !== signs[u] || signs[i] === 0 || signs[u] === 0) {
        const point = this.intersectsLineAt(pts[i]!, pts[u]!, absoluteEpsilon);
        if (point !== undefined) {
          linePoints.push(point);
          while (signs[(i + 1) % count] === 0) i++;
        }
      }
      if (linePoints.length === 2) return new Line3f(linePoints[0]!, linePoints[1]!);
    }
    return undefined;
  }

  /** The cylinder's axis runs along the plane. */
  isParallelToAxis(cylinder: Cylinder3f): boolean { return this.normal.isOrthogonalTo(unit(cylinder.p1.sub(cylinder.p0))); }
  /** The cylinder's axis is normal to the plane. */
  isOrthogonalToAxis(cylinder: Cylinder3f): boolean { return this.normal.isParallelTo(unit(cylinder.p1.sub(cylinder.p0))); }

  /** The ellipse in which the plane cuts a cylinder's infinite shell; undefined when the axis is parallel or normal to the plane. */
  intersectionEllipse(cylinder: Cylinder3f): Ellipse3f | undefined {
    if (this.isParallelToAxis(cylinder) || this.isOrthogonalToAxis(cylinder)) return undefined;
    const dir = unit(cylinder.p1.sub(cylinder.p0));
    const axis = new Ray3f(cylinder.p0, cylinder.p1.sub(cylinder.p0));
    const dot = axis.direction.dot(this.normal);
    const center = axis.getPointOnRay(isTiny(dot) ? Infinity : -this.height(axis.origin) / dot);
    const cosTheta = dir.dot(this.normal);
    const eNormal = this.normal;
    let eMajor = unit(dir.sub(eNormal.mul(cosTheta)));
    let eMinor = unit(eNormal.cross(eMajor));
    eMajor = unit(eNormal.cross(eMinor));
    eMajor = eMajor.mul(cylinder.radius).div(Math.abs(cosTheta));
    eMinor = eMinor.mul(cylinder.radius);
    return new Ellipse3f(center, eNormal, eMajor, eMinor);
  }

  /** The circle in which the plane cuts a cylinder whose axis is normal to it; undefined otherwise. */
  intersectionCircle(cylinder: Cylinder3f): Circle3f | undefined {
    return this.isOrthogonalToAxis(cylinder) ? cylinder.getCircle(cylinder.getHeight(this.point)) : undefined;
  }

  /** The lines (one when it touches, else two) in which the plane cuts a cylinder whose axis runs along it; none otherwise. */
  intersectionRays(cylinder: Cylinder3f): Ray3f[] {
    if (!this.isParallelToAxis(cylinder)) return [];
    const distance = Math.abs(this.height(cylinder.p0));
    const center = cylinder.p0.sub(this.normal.mul(distance));
    const axis = unit(cylinder.p1.sub(cylinder.p0));
    if (distance === cylinder.radius) return [new Ray3f(center, axis)];
    const offset = axis.cross(this.normal);
    const extent = Math.sqrt(cylinder.radius * cylinder.radius - distance * distance);
    return [new Ray3f(center.sub(offset.mul(extent)), axis), new Ray3f(center.add(offset.mul(extent)), axis)];
  }

  /** For a point: its foot on the plane. For a segment: the segment's point nearest the plane (its P0 when parallel). */
  getClosestPointOn(what: V3f | Line3f): V3f {
    if (what instanceof V3f) return what.sub(this.normal.mul(this.height(what)));
    const origin = what.p0, direction = what.p1.sub(what.p0);
    const dot = direction.dot(this.normal);
    if (isTiny(dot)) return what.p0;
    const t = -this.height(origin) / dot;
    return origin.add(direction.mul(t < 0 ? 0 : t > 1 ? 1 : t));
  }

  /** The distance from the plane to a point or to a segment. */
  getMinimalDistanceTo(what: V3f | Line3f): number {
    return Math.fround(Math.abs(this.height(what instanceof V3f ? what : this.getClosestPointOn(what))));
  }

  isOrthogonalTo(other: Plane3f): boolean { return this.normal.isOrthogonalTo(other.normal); }
  /** The ray runs along the plane's normal. */
  isNormalTo(ray: Ray3f): boolean { return ray.direction.isParallelTo(this.normal); }
  /** Another plane with a parallel normal (within epsilon, when given), or a ray that runs along the plane. */
  isParallelTo(other: Plane3f | Ray3f, epsilon?: number): boolean {
    if (other instanceof Ray3f) return other.direction.isOrthogonalTo(this.normal);
    return this.normal.isParallelTo(other.normal, epsilon);
  }

  /** The frame at the plane's point whose z axis is the normal. */
  getPlaneSpaceTransform(): Trafo3f { const f = normalFrame(this.point, this.normal); return Trafo3f.fromMatrices(f.local2global, f.global2local); }
  getWorldToPlane(): M44f { return normalFrame(this.point, this.normal).global2local; }
  getPlaneToWorld(): M44f { return normalFrame(this.point, this.normal).local2global; }

  /**
   * A point (or points from startIndex on, count of them, all when 0) dropped onto the plane along its normal, or
   * along a direction when one is given; throws when that direction never meets the plane.
   */
  project(p: V3f, direction?: V3f): V3f;
  project(points: V3f[], startIndex?: number, count?: number): V3f[];
  project(points: V3f[], direction: V3f, startIndex?: number, count?: number): V3f[];
  project(a: V3f | V3f[], b?: V3f | number, c?: number, d?: number): V3f | V3f[] {
    const one = (p: V3f, direction: V3f | undefined): V3f => {
      if (direction === undefined) return p.sub(this.normal.mul(this.height(p)));
      const dot = direction.dot(this.normal);
      if (isTiny(dot)) throw new Error(`Failed to project point ${p} onto plane ${this} along direction ${direction}.`);
      return p.add(direction.mul(-this.height(p) / dot));
    };
    if (a instanceof V3f) return one(a, b as V3f | undefined);
    const direction = b instanceof V3f ? b : undefined;
    const startIndex = (direction === undefined ? (b as number | undefined) : c) ?? 0;
    let count = (direction === undefined ? c : d) ?? 0;
    if (startIndex < 0 || startIndex >= a.length) throw new RangeError("startIndex");
    if (count < 0 || startIndex + count >= a.length) throw new RangeError("count");
    if (count === 0) count = a.length - startIndex;
    const result = new Array<V3f>(count);
    for (let i = startIndex, j = 0; j < count; i++, j++) result[j] = one(a[i]!, direction);
    return result;
  }

  /** A point (or points) in the plane's own frame, without the height. */
  projectToPlaneSpace(p: V3f): V2f;
  projectToPlaneSpace(points: V3f[]): V2f[];
  projectToPlaneSpace(p: V3f | V3f[]): V2f | V2f[] {
    const m = this.getWorldToPlane();
    const one = (q: V3f) => { const r = m.transformPos(q); return new V2f(r.x, r.y); };
    return p instanceof V3f ? one(p) : p.map(one);
  }

  /** A point (or points) of the plane's own frame in space. */
  unproject(point: V2f): V3f;
  unproject(points: ArrayLike<V2f>): V3f[];
  unproject(p: V2f | ArrayLike<V2f>): V3f | V3f[] {
    const m = this.getPlaneToWorld();
    const one = (q: V2f) => m.transformPos(new V3f(q.x, q.y, 0));
    return p instanceof V2f ? one(p) : Array.from(p, one);
  }

  /**
   * The plane under a transformation. A Trafo3f gives a plane with a unit normal; an M44f or a Euclidean3f
   * transforms as Aardvark.Base does (the M44f is taken to be a rigid motion).
   */
  transformed(t: Trafo3f | M44f | Euclidean3f): Plane3f {
    if (t instanceof M44f) {
      const m = t._data, N = this.normal;
      const c3 = (j: number) => m[j]! * m[3]! + m[4 + j]! * m[7]! + m[8 + j]! * m[11]! + m[12 + j]! * m[15]!;
      return new Plane3f(t.transformDir(N), this.distance + c3(0) * N.x + c3(1) * N.y + c3(2) * N.z);
    }
    if (!(t instanceof Trafo3f)) {
      const n1 = t.transformDir(this.normal);
      return new Plane3f(n1, this.distance + t.trans.dot(n1));
    }
    // Aardvark.Base: the plane's four coefficients through the transposed backward matrix; the normal is not
    // normalised, so under a scale the result has a normal of another length (call normalized on it then).
    const b = t.backward._data, n = this.normal, d = this.distance;
    return new Plane3f(
      new V3f(
        b[0]! * n.x + b[4]! * n.y + b[8]! * n.z - b[12]! * d,
        b[1]! * n.x + b[5]! * n.y + b[9]! * n.z - b[13]! * d,
        b[2]! * n.x + b[6]! * n.y + b[10]! * n.z - b[14]! * d,
      ),
      b[15]! * d - b[3]! * n.x - b[7]! * n.y - b[11]! * n.z,
    );
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Plane3f)) return false;
    return this.normal.equals(other.normal) && this.distance === other.distance;
  }

  approxEqual(other: Plane3f, eps: number): boolean {
    return this.normal.approxEqual(other.normal, eps) && Math.abs(this.distance - other.distance) <= eps;
  }

  getHashCode(): number {
    return combineHash(this.normal.getHashCode(), hashNumber(this.distance));
  }

  toString(): string {
    return `Plane3f(n=${this.normal.toString()}, d=${this.distance})`;
  }
}
