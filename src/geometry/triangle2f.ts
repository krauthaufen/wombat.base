// Do not edit; generated from src/geometry/triangle2d.ts by tools/mirror/gen-float.mjs.
// Triangle2f — three vertices P0, P1, P2 in 2D.

import { V2f } from "../vector/v2f.js";
import { V3f } from "../vector/v3f.js";
import { Trafo2f } from "../trafo/trafo2f.js";
import { combineHash } from "../internal/hash.js";
import { Box2f } from "../box/box2f.js";
import { Line2f } from "./line2f.js";
import { Circle2f } from "./circle2f.js";
import { Triangle3f } from "./triangle3f.js";
import type { Quad2f } from "./quad2f.js";
import type { Ray2f } from "./ray2f.js";
import type { Plane2f } from "./plane2f.js";
import * as G from "./fun2f.js";

export class Triangle2f {
  readonly p0: V2f;
  readonly p1: V2f;
  readonly p2: V2f;

  /** (p0, p1, p2), or the first three of some points. */
  constructor(p0: V2f | Iterable<V2f>, p1?: V2f, p2?: V2f) {
    if (!(p0 instanceof V2f)) { const it = p0[Symbol.iterator](); p0 = it.next().value as V2f; p1 = it.next().value as V2f; p2 = it.next().value as V2f; }
    this.p0 = p0;
    this.p1 = p1!;
    this.p2 = p2!;
  }

  /** Unsigned area. */
  area(): number {
    return Math.fround(Math.abs(this.signedArea()));
  }

  /** Signed area; positive for CCW vertex order. */
  signedArea(): number {
    return 0.5 * ((this.p1.x - this.p0.x) * (this.p2.y - this.p0.y)
                - (this.p2.x - this.p0.x) * (this.p1.y - this.p0.y));
  }

  centroid(): V2f {
    return new V2f(
      (this.p0.x + this.p1.x + this.p2.x) / 3,
      (this.p0.y + this.p1.y + this.p2.y) / 3,
    );
  }

  /** Barycentric coordinates `(u, v, w)` with `p = u·P0 + v·P1 + w·P2`. */
  barycentric(p: V2f): V3f {
    const detT = (this.p1.y - this.p2.y) * (this.p0.x - this.p2.x)
               + (this.p2.x - this.p1.x) * (this.p0.y - this.p2.y);
    if (detT === 0) return new V3f(NaN, NaN, NaN);
    const u = ((this.p1.y - this.p2.y) * (p.x - this.p2.x)
             + (this.p2.x - this.p1.x) * (p.y - this.p2.y)) / detT;
    const v = ((this.p2.y - this.p0.y) * (p.x - this.p2.x)
             + (this.p0.x - this.p2.x) * (p.y - this.p2.y)) / detT;
    const w = 1 - u - v;
    return new V3f(u, v, w);
  }

  /**
   * A point: inside or on the edges, whichever way the triangle winds. A segment, triangle, quad or circle: wholly
   * inside as Aardvark.Base tests it, which takes the triangle to be counter-clockwise.
   */
  contains(p: V2f | Line2f | Triangle2f | Quad2f | Circle2f): boolean {
    if (!(p instanceof V2f)) {
      const has = (q: V2f) => G.triangleContains(this.p0, this.p1, this.p2, q);
      if (p instanceof Circle2f) {
        const c = p.center;
        return has(c) && p.radius <= G.distanceToLine(c, this.p0, this.p1) && p.radius <= G.distanceToLine(c, this.p1, this.p2) && p.radius <= G.distanceToLine(c, this.p2, this.p0);
      }
      const g = p as Quad2f;
      return has(g.p0) && has(g.p1) && (g.p2 === undefined || has(g.p2)) && (g.p3 === undefined || has(g.p3));
    }
    // sign-check three edge cross products
    const d1 = (p.x - this.p1.x) * (this.p0.y - this.p1.y) - (this.p0.x - this.p1.x) * (p.y - this.p1.y);
    const d2 = (p.x - this.p2.x) * (this.p1.y - this.p2.y) - (this.p1.x - this.p2.x) * (p.y - this.p2.y);
    const d3 = (p.x - this.p0.x) * (this.p2.y - this.p0.y) - (this.p2.x - this.p0.x) * (p.y - this.p0.y);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  }

  /**
   * Triangle-triangle overlap in 2D via SAT. The 6 separating axes are
   * the outward normals of each triangle's three edges.
   */
  intersects(other: Triangle2f): boolean;
  /** As Aardvark.Base: a segment that touches or lies in the triangle, a ray whose line passes through it, a line (by normal and distance) that crosses an edge. */
  intersects(other: Line2f | Ray2f | Plane2f): boolean;
  intersects(other: Triangle2f | Line2f | Ray2f | Plane2f): boolean {
    if (other instanceof Triangle2f) return !sat2dSeparates(this, other) && !sat2dSeparates(other, this);
    if (other instanceof Line2f) return this.intersectsLine(other.p0, other.p1);
    const o = other as any;
    if (o.origin !== undefined) {
      const origin = o.origin as V2f, d = o.direction as V2f;
      return G.triangleContains(this.p0, this.p1, this.p2, origin)
        || G.rayIntersectsLine(origin, d, this.p0, this.p1) || G.rayIntersectsLine(origin, d, this.p1, this.p2) || G.rayIntersectsLine(origin, d, this.p2, this.p0);
    }
    const h0 = G.planeHeight(o.normal, o.distance, this.p0), h1 = G.planeHeight(o.normal, o.distance, this.p1), h2 = G.planeHeight(o.normal, o.distance, this.p2);
    return h0 * h1 <= 0 || h1 * h2 <= 0 || h2 * h0 <= 0;
  }
  /** Whether the segment p0-p1 touches or lies in the triangle (taken as counter-clockwise). */
  intersectsLine(p0: V2f, p1: V2f): boolean { return G.triangleIntersectsLine(this.p0, this.p1, this.p2, p0, p1); }

  // ---------- Aardvark.Base's members (Triangle2_auto.cs, Geometry_auto.cs and the Triangle2f extensions) ----------

  /** All points scaled about the origin, or about a center: (scale), (center, scale); the scale a number or one per axis. */
  scaled(scale: number | V2f): Triangle2f;
  scaled(center: V2f, scale: number | V2f): Triangle2f;
  scaled(a: number | V2f, b?: number | V2f): Triangle2f {
    const center = b === undefined ? undefined : (a as V2f), scale = b === undefined ? a : b;
    return new Triangle2f(G.scalePoint(this.p0, center, scale), G.scalePoint(this.p1, center, scale), G.scalePoint(this.p2, center, scale));
  }
  scaledAboutCentroid(scale: number | V2f): Triangle2f { return this.scaled(this.computeCentroid(), scale); }

  /** All points under a transform: a Trafo2f, M33f, M22f, Euclidean2f, Similarity2f, Affine2f, Shift2f, Rot2f or Scale2f. */
  transformed(t: Trafo2f | G.Transform2): Triangle2f { return new Triangle2f(G.xformPos(t, this.p0), G.xformPos(t, this.p1), G.xformPos(t, this.p2)); }
  /** All points under the inverse of a Euclidean2f, Similarity2f, Shift2f, Rot2f or Scale2f (or Trafo2f). */
  invTransformed(t: G.InvTransform2): Triangle2f { return new Triangle2f(G.invXformPos(t, this.p0), G.invXformPos(t, this.p1), G.invXformPos(t, this.p2)); }

  approximateEquals(other: Triangle2f, tolerance: number = G.TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance) && this.p2.approximateEquals(other.p2, tolerance);
  }

  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get pointCount(): number { return 3; }
  get points(): V2f[] { return [this.p0, this.p1, this.p2]; }
  getPointArray(): V2f[] { return [this.p0, this.p1, this.p2]; }
  /** The points in the opposite order. */
  get reversed(): Triangle2f { return new Triangle2f(this.p2, this.p1, this.p0); }
  get boundingBox2f(): Box2f { return Box2f.fromPoints(this.points); }
  /** The mean of the points. */
  computeCentroid(): V2f { return new V2f((this.p0.x + this.p1.x + this.p2.x) / 3, (this.p0.y + this.p1.y + this.p2.y) / 3); }
  copy(f: (p: V2f) => V2f): Triangle2f { return new Triangle2f(f(this.p0), f(this.p1), f(this.p2)); }
  toTriangle3f(f: (p: V2f) => V3f): Triangle3f { return new Triangle3f(f(this.p0), f(this.p1), f(this.p2)); }

  get edge01(): V2f { return this.p1.sub(this.p0); }
  get line01(): Line2f { return new Line2f(this.p0, this.p1); }
  get edge02(): V2f { return this.p2.sub(this.p0); }
  get line02(): Line2f { return new Line2f(this.p0, this.p2); }
  get edge12(): V2f { return this.p2.sub(this.p1); }
  get line12(): Line2f { return new Line2f(this.p1, this.p2); }
  get edge10(): V2f { return this.p0.sub(this.p1); }
  get line10(): Line2f { return new Line2f(this.p1, this.p0); }
  get edge20(): V2f { return this.p0.sub(this.p2); }
  get line20(): Line2f { return new Line2f(this.p2, this.p0); }
  get edge21(): V2f { return this.p1.sub(this.p2); }
  get line21(): Line2f { return new Line2f(this.p2, this.p1); }
  /** The edges around the loop, each as end minus start. */
  get edgeArray(): V2f[] { return [this.p1.sub(this.p0), this.p2.sub(this.p1), this.p0.sub(this.p2)]; }
  get edges(): V2f[] { return this.edgeArray; }
  /** The edges around the loop as segments. */
  get edgeLineArray(): Line2f[] { return [new Line2f(this.p0, this.p1), new Line2f(this.p1, this.p2), new Line2f(this.p2, this.p0)]; }
  get edgeLines(): Line2f[] { return this.edgeLineArray; }
  getEdge(index: number): V2f { const e = this.edgeArray[index]; if (e === undefined) throw new RangeError("Triangle2f.getEdge: index out of range"); return e; }
  getEdgeLine(index: number): Line2f { const e = this.edgeLineArray[index]; if (e === undefined) throw new RangeError("Triangle2f.getEdgeLine: index out of range"); return e; }

  /** Twice the signed area: positive for a counter-clockwise triangle. */
  get windingOrder(): number { return Math.fround((this.p1.x - this.p0.x) * (this.p2.y - this.p0.y) - (this.p2.x - this.p0.x) * (this.p1.y - this.p0.y)); }
  get isDegenerated(): boolean { return G.isTiny(this.windingOrder); }

  /** The circle through the three points: its center and squared radius; (NaN, -1) for collinear points. */
  static computeCircumCircleSquared(p0: V2f, p1: V2f, p2: V2f): { center: V2f; radiusSquared: number } {
    const y01abs = Math.abs(p0.y - p1.y), y12abs = Math.abs(p1.y - p2.y);
    const none = { center: new V2f(NaN, NaN), radiusSquared: -1 };
    if (y01abs < G.TINY && y12abs < G.TINY) return none;
    let xc: number, yc: number;
    if (y01abs < G.TINY) {
      const m2 = (p1.x - p2.x) / (p2.y - p1.y), m12x = 0.5 * (p1.x + p2.x), m12y = 0.5 * (p1.y + p2.y);
      xc = 0.5 * (p1.x + p0.x);
      yc = m2 * (xc - m12x) + m12y;
    } else if (y12abs < G.TINY) {
      const m1 = (p0.x - p1.x) / (p1.y - p0.y), m01x = 0.5 * (p0.x + p1.x), m01y = 0.5 * (p0.y + p1.y);
      xc = 0.5 * (p2.x + p1.x);
      yc = m1 * (xc - m01x) + m01y;
    } else {
      const m1 = (p0.x - p1.x) / (p1.y - p0.y), m2 = (p1.x - p2.x) / (p2.y - p1.y);
      const m01x = 0.5 * (p0.x + p1.x), m01y = 0.5 * (p0.y + p1.y), m12x = 0.5 * (p1.x + p2.x), m12y = 0.5 * (p1.y + p2.y);
      const m12 = m1 - m2;
      if (Math.abs(m12) < G.TINY) return none;
      xc = (m1 * m01x - m2 * m12x + m12y - m01y) / m12;
      yc = y01abs > y12abs ? m1 * (xc - m01x) + m01y : m2 * (xc - m12x) + m12y;
    }
    const center = new V2f(xc, yc);
    return { center, radiusSquared: p0.distanceSquared(center) };
  }
  get circumCircle(): Circle2f { const c = Triangle2f.computeCircumCircleSquared(this.p0, this.p1, this.p2); return new Circle2f(c.center, Math.sqrt(c.radiusSquared)); }
  /** The circumcircle with its radius squared. */
  get circumCircleSquared(): Circle2f { const c = Triangle2f.computeCircumCircleSquared(this.p0, this.p1, this.p2); return new Circle2f(c.center, c.radiusSquared); }
  /** The smallest circle around the triangle; invalid for a degenerate one. */
  get boundingCircle2f(): Circle2f {
    const e1x = this.p1.x - this.p0.x, e1y = this.p1.y - this.p0.y, e2x = this.p2.x - this.p0.x, e2y = this.p2.y - this.p0.y;
    const d11 = e1x * e1x + e1y * e1y, d12 = e1x * e2x + e1y * e2y, d22 = e2x * e2x + e2y * e2y;
    const d = 2 * (d11 * d22 - d12 * d12);
    if (Math.abs(d) <= 1e-4) return Circle2f.invalid;
    const s = (d11 * d22 - d22 * d12) / d, t = (d22 * d11 - d11 * d12) / d;
    let p = this.p0, center: V2f;
    if (s <= 0) center = new V2f(0.5 * (this.p0.x + this.p2.x), 0.5 * (this.p0.y + this.p2.y));
    else if (t <= 0) center = new V2f(0.5 * (this.p0.x + this.p1.x), 0.5 * (this.p0.y + this.p1.y));
    else if (s + t >= 1) { center = new V2f(0.5 * (this.p1.x + this.p2.x), 0.5 * (this.p1.y + this.p2.y)); p = this.p1; }
    else center = new V2f(this.p0.x + s * e1x + t * e2x, this.p0.y + s * e1y + t * e2y);
    return new Circle2f(center, center.sub(p).length());
  }

  /** The point of the triangle (taken as counter-clockwise) closest to a point: the point itself when it is inside. */
  getClosestPointOn(query: V2f): V2f { return G.closestPointOnTriangle(query, this.p0, this.p1, this.p2); }

  // ---------- equality ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Triangle2f)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1) && this.p2.equals(other.p2);
  }

  approxEqual(other: Triangle2f, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps) && this.p1.approxEqual(other.p1, eps) && this.p2.approxEqual(other.p2, eps);
  }

  getHashCode(): number {
    return combineHash(combineHash(this.p0.getHashCode(), this.p1.getHashCode()), this.p2.getHashCode());
  }

  toString(): string {
    return `Triangle2f(${this.p0.toString()}, ${this.p1.toString()}, ${this.p2.toString()})`;
  }
}

// Returns true if any edge of `a` is a separating axis between `a` and `b`.
function sat2dSeparates(a: Triangle2f, b: Triangle2f): boolean {
  const verts: [V2f, V2f, V2f] = [a.p0, a.p1, a.p2];
  const others: [V2f, V2f, V2f] = [b.p0, b.p1, b.p2];
  for (let i = 0; i < 3; i++) {
    const v0 = verts[i]!;
    const v1 = verts[(i + 1) % 3]!;
    // edge normal (right-hand): (dy, -dx)
    const nx = v1.y - v0.y;
    const ny = -(v1.x - v0.x);
    let aMin = Infinity, aMax = -Infinity, bMin = Infinity, bMax = -Infinity;
    for (const v of verts) {
      const p = v.x * nx + v.y * ny;
      if (p < aMin) aMin = p; if (p > aMax) aMax = p;
    }
    for (const v of others) {
      const p = v.x * nx + v.y * ny;
      if (p < bMin) bMin = p; if (p > bMax) bMax = p;
    }
    if (aMax < bMin || bMax < aMin) return true;
  }
  return false;
}
