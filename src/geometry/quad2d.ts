// Quad2d — four corners P0..P3 (in order, typically CCW).

import { V2d } from "../vector/v2d.js";
import { Triangle2d } from "./triangle2d.js";
import { Trafo2d } from "../trafo/trafo2d.js";
import { combineHash } from "../internal/hash.js";
import { Box2d } from "../box/box2d.js";
import { Line2d } from "./line2d.js";
import { Circle2d } from "./circle2d.js";
import { Quad3d } from "./quad3d.js";
import type { V3d } from "../vector/v3d.js";
import type { Ray2d } from "./ray2d.js";
import type { Plane2d } from "./plane2d.js";
import * as G from "./fun2d.js";

export class Quad2d {
  readonly p0: V2d;
  readonly p1: V2d;
  readonly p2: V2d;
  readonly p3: V2d;

  /** (p0, p1, p2, p3); (p0, edge01, edge03), the parallelogram on two edges; or the first four of some points. */
  constructor(p0: V2d, p1: V2d, p2: V2d, p3: V2d);
  constructor(p0: V2d, edge01: V2d, edge03: V2d);
  constructor(points: Iterable<V2d>);
  constructor(p0: V2d | Iterable<V2d>, p1?: V2d, p2?: V2d, p3?: V2d) {
    if (!(p0 instanceof V2d)) { const it = p0[Symbol.iterator](); p0 = it.next().value as V2d; p1 = it.next().value as V2d; p2 = it.next().value as V2d; p3 = it.next().value as V2d; }
    else if (p3 === undefined) { const e01 = p1!, e03 = p2!; p1 = p0.add(e01); p2 = p1.add(e03); p3 = p0.add(e03); }
    this.p0 = p0;
    this.p1 = p1!;
    this.p2 = p2!;
    this.p3 = p3!;
  }

  /** Splits along the P0–P2 diagonal: (P0,P1,P2) and (P0,P2,P3). */
  triangulate(): Triangle2d[] {
    return [
      new Triangle2d(this.p0, this.p1, this.p2),
      new Triangle2d(this.p0, this.p2, this.p3),
    ];
  }

  area(): number {
    const [a, b] = this.triangulate();
    return a!.area() + b!.area();
  }

  // ---------- Aardvark.Base's members (Quad2_auto.cs, Geometry_auto.cs and the Quad2d extensions) ----------
  // The relations take the quad to be convex and counter-clockwise, as Aardvark.Base does.

  /** All points scaled about the origin, or about a center: (scale), (center, scale); the scale a number or one per axis. */
  scaled(scale: number | V2d): Quad2d;
  scaled(center: V2d, scale: number | V2d): Quad2d;
  scaled(a: number | V2d, b?: number | V2d): Quad2d {
    const center = b === undefined ? undefined : (a as V2d), scale = b === undefined ? a : b;
    return new Quad2d(G.scalePoint(this.p0, center, scale), G.scalePoint(this.p1, center, scale), G.scalePoint(this.p2, center, scale), G.scalePoint(this.p3, center, scale));
  }
  scaledAboutCentroid(scale: number | V2d): Quad2d { return this.scaled(this.computeCentroid(), scale); }

  /** All points under a transform: a Trafo2d, M33d, M22d, Euclidean2d, Similarity2d, Affine2d, Shift2d, Rot2d or Scale2d. */
  transformed(t: Trafo2d | G.Transform2): Quad2d { return new Quad2d(G.xformPos(t, this.p0), G.xformPos(t, this.p1), G.xformPos(t, this.p2), G.xformPos(t, this.p3)); }
  /** All points under the inverse of a Euclidean2d, Similarity2d, Shift2d, Rot2d or Scale2d (or Trafo2d). */
  invTransformed(t: G.InvTransform2): Quad2d { return new Quad2d(G.invXformPos(t, this.p0), G.invXformPos(t, this.p1), G.invXformPos(t, this.p2), G.invXformPos(t, this.p3)); }

  approximateEquals(other: Quad2d, tolerance: number = G.TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance) && this.p2.approximateEquals(other.p2, tolerance) && this.p3.approximateEquals(other.p3, tolerance);
  }

  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get pointCount(): number { return 4; }
  get points(): V2d[] { return [this.p0, this.p1, this.p2, this.p3]; }
  getPointArray(): V2d[] { return [this.p0, this.p1, this.p2, this.p3]; }
  /** The points in the opposite order. */
  get reversed(): Quad2d { return new Quad2d(this.p3, this.p2, this.p1, this.p0); }
  get boundingBox2d(): Box2d { return Box2d.fromPoints(this.points); }
  /** The mean of the points. */
  computeCentroid(): V2d { return new V2d((this.p0.x + this.p1.x + this.p2.x + this.p3.x) * 0.25, (this.p0.y + this.p1.y + this.p2.y + this.p3.y) * 0.25); }
  copy(f: (p: V2d) => V2d): Quad2d { return new Quad2d(f(this.p0), f(this.p1), f(this.p2), f(this.p3)); }
  toQuad3d(f: (p: V2d) => V3d): Quad3d { return new Quad3d(f(this.p0), f(this.p1), f(this.p2), f(this.p3)); }

  get edge01(): V2d { return this.p1.sub(this.p0); }
  get line01(): Line2d { return new Line2d(this.p0, this.p1); }
  get edge03(): V2d { return this.p3.sub(this.p0); }
  get line03(): Line2d { return new Line2d(this.p0, this.p3); }
  get edge12(): V2d { return this.p2.sub(this.p1); }
  get line12(): Line2d { return new Line2d(this.p1, this.p2); }
  get edge10(): V2d { return this.p0.sub(this.p1); }
  get line10(): Line2d { return new Line2d(this.p1, this.p0); }
  get edge23(): V2d { return this.p3.sub(this.p2); }
  get line23(): Line2d { return new Line2d(this.p2, this.p3); }
  get edge21(): V2d { return this.p1.sub(this.p2); }
  get line21(): Line2d { return new Line2d(this.p2, this.p1); }
  get edge30(): V2d { return this.p0.sub(this.p3); }
  get line30(): Line2d { return new Line2d(this.p3, this.p0); }
  get edge32(): V2d { return this.p2.sub(this.p3); }
  get line32(): Line2d { return new Line2d(this.p3, this.p2); }
  /** The edges around the loop, each as end minus start. */
  get edgeArray(): V2d[] { return [this.p1.sub(this.p0), this.p2.sub(this.p1), this.p3.sub(this.p2), this.p0.sub(this.p3)]; }
  get edges(): V2d[] { return this.edgeArray; }
  /** The edges around the loop as segments. */
  get edgeLineArray(): Line2d[] { return [new Line2d(this.p0, this.p1), new Line2d(this.p1, this.p2), new Line2d(this.p2, this.p3), new Line2d(this.p3, this.p0)]; }
  get edgeLines(): Line2d[] { return this.edgeLineArray; }
  getEdge(index: number): V2d { const e = this.edgeArray[index]; if (e === undefined) throw new RangeError("Quad2d.getEdge: index out of range"); return e; }
  getEdgeLine(index: number): Line2d { const e = this.edgeLineArray[index]; if (e === undefined) throw new RangeError("Quad2d.getEdgeLine: index out of range"); return e; }

  /** The cross product of the diagonals: positive for a counter-clockwise quad (twice its signed area). */
  get windingOrder(): number { return (this.p2.x - this.p0.x) * (this.p3.y - this.p1.y) - (this.p3.x - this.p1.x) * (this.p2.y - this.p0.y); }
  get isDegenerated(): boolean {
    const tiny = (a: V2d, b: V2d) => Math.abs(a.x - b.x) < G.TINY && Math.abs(a.y - b.y) < G.TINY;
    return tiny(this.p1, this.p0) || tiny(this.p2, this.p1) || tiny(this.p3, this.p2) || tiny(this.p0, this.p3) || G.isTiny(this.windingOrder);
  }

  /** A point inside or on the edges; a segment, triangle or quad with all its points so; a circle wholly inside. */
  contains(p: V2d | Line2d | Triangle2d | Quad2d | Circle2d): boolean {
    const has = (q: V2d) => G.quadContains(this.p0, this.p1, this.p2, this.p3, q);
    if (p instanceof V2d) return has(p);
    if (p instanceof Circle2d) {
      const c = p.center;
      return has(c) && p.radius <= G.distanceToLine(c, this.p0, this.p1) && p.radius <= G.distanceToLine(c, this.p1, this.p2)
        && p.radius <= G.distanceToLine(c, this.p2, this.p3) && p.radius <= G.distanceToLine(c, this.p3, this.p0);
    }
    const g = p as Quad2d;
    return has(g.p0) && has(g.p1) && (g.p2 === undefined || has(g.p2)) && (g.p3 === undefined || has(g.p3));
  }

  /**
   * A segment, triangle or quad that touches or overlaps the quad; a ray whose line, or a line (by normal and
   * distance) that has corners of the quad on both sides.
   */
  intersects(other: Line2d | Ray2d | Plane2d | Triangle2d | Quad2d): boolean {
    const q = [this.p0, this.p1, this.p2, this.p3] as const;
    if (other instanceof Line2d) return G.quadIntersectsLine(q, other.p0, other.p1);
    if (other instanceof Quad2d) {
      return G.quadIntersectsLine(q, other.p0, other.p1) || G.quadIntersectsLine(q, other.p1, other.p2) || G.quadIntersectsLine(q, other.p2, other.p3) || G.quadIntersectsLine(q, other.p3, other.p0)
        || this.contains(other.p0) || other.contains(this.p0);
    }
    if (other instanceof Triangle2d) {
      return G.quadIntersectsLine(q, other.p0, other.p1) || G.quadIntersectsLine(q, other.p1, other.p2) || G.quadIntersectsLine(q, other.p2, other.p0)
        || this.contains(other.p0) || G.triangleContains(other.p0, other.p1, other.p2, this.p0);
    }
    const o = other as any;
    if (o.origin !== undefined) { const pl = G.rayPlane(o.origin, o.direction); return G.planeDivides(pl.normal, pl.distance, q); }
    return G.planeDivides(o.normal, o.distance, q);
  }
  intersectsLine(p0: V2d, p1: V2d): boolean { return G.quadIntersectsLine([this.p0, this.p1, this.p2, this.p3], p0, p1); }

  /** The point on the quad's outline closest to a point. */
  getClosestPointOn(query: V2d): V2d { return G.closestPointOnLoop(query, [this.p0, this.p1, this.p2, this.p3]); }

  // ---------- equality ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Quad2d)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1)
        && this.p2.equals(other.p2) && this.p3.equals(other.p3);
  }

  approxEqual(other: Quad2d, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps) && this.p1.approxEqual(other.p1, eps)
        && this.p2.approxEqual(other.p2, eps) && this.p3.approxEqual(other.p3, eps);
  }

  getHashCode(): number {
    let h = this.p0.getHashCode();
    h = combineHash(h, this.p1.getHashCode());
    h = combineHash(h, this.p2.getHashCode());
    h = combineHash(h, this.p3.getHashCode());
    return h;
  }

  toString(): string {
    return `Quad2d(${this.p0.toString()}, ${this.p1.toString()}, ${this.p2.toString()}, ${this.p3.toString()})`;
  }
}
