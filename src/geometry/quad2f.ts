// Do not edit; generated from src/geometry/quad2d.ts by tools/mirror/gen-float.mjs.
// Quad2f — four corners P0..P3 (in order, typically CCW).

import { V2f } from "../vector/v2f.js";
import { Triangle2f } from "./triangle2f.js";
import { Trafo2f } from "../trafo/trafo2f.js";
import { combineHash } from "../internal/hash.js";
import { Box2f } from "../box/box2f.js";
import { Line2f } from "./line2f.js";
import { Circle2f } from "./circle2f.js";
import { Quad3f } from "./quad3f.js";
import type { V3f } from "../vector/v3f.js";
import type { Ray2f } from "./ray2f.js";
import type { Plane2f } from "./plane2f.js";
import * as G from "./fun2f.js";

export class Quad2f {
  readonly p0: V2f;
  readonly p1: V2f;
  readonly p2: V2f;
  readonly p3: V2f;

  /** (p0, p1, p2, p3); (p0, edge01, edge03), the parallelogram on two edges; or the first four of some points. */
  constructor(p0: V2f, p1: V2f, p2: V2f, p3: V2f);
  constructor(p0: V2f, edge01: V2f, edge03: V2f);
  constructor(points: Iterable<V2f>);
  constructor(p0: V2f | Iterable<V2f>, p1?: V2f, p2?: V2f, p3?: V2f) {
    if (!(p0 instanceof V2f)) { const it = p0[Symbol.iterator](); p0 = it.next().value as V2f; p1 = it.next().value as V2f; p2 = it.next().value as V2f; p3 = it.next().value as V2f; }
    else if (p3 === undefined) { const e01 = p1!, e03 = p2!; p1 = p0.add(e01); p2 = p1.add(e03); p3 = p0.add(e03); }
    this.p0 = p0;
    this.p1 = p1!;
    this.p2 = p2!;
    this.p3 = p3!;
  }

  /** Splits along the P0–P2 diagonal: (P0,P1,P2) and (P0,P2,P3). */
  triangulate(): Triangle2f[] {
    return [
      new Triangle2f(this.p0, this.p1, this.p2),
      new Triangle2f(this.p0, this.p2, this.p3),
    ];
  }

  area(): number {
    const [a, b] = this.triangulate();
    return Math.fround(a!.area() + b!.area());
  }

  // ---------- Aardvark.Base's members (Quad2_auto.cs, Geometry_auto.cs and the Quad2f extensions) ----------
  // The relations take the quad to be convex and counter-clockwise, as Aardvark.Base does.

  /** All points scaled about the origin, or about a center: (scale), (center, scale); the scale a number or one per axis. */
  scaled(scale: number | V2f): Quad2f;
  scaled(center: V2f, scale: number | V2f): Quad2f;
  scaled(a: number | V2f, b?: number | V2f): Quad2f {
    const center = b === undefined ? undefined : (a as V2f), scale = b === undefined ? a : b;
    return new Quad2f(G.scalePoint(this.p0, center, scale), G.scalePoint(this.p1, center, scale), G.scalePoint(this.p2, center, scale), G.scalePoint(this.p3, center, scale));
  }
  scaledAboutCentroid(scale: number | V2f): Quad2f { return this.scaled(this.computeCentroid(), scale); }

  /** All points under a transform: a Trafo2f, M33f, M22f, Euclidean2f, Similarity2f, Affine2f, Shift2f, Rot2f or Scale2f. */
  transformed(t: Trafo2f | G.Transform2): Quad2f { return new Quad2f(G.xformPos(t, this.p0), G.xformPos(t, this.p1), G.xformPos(t, this.p2), G.xformPos(t, this.p3)); }
  /** All points under the inverse of a Euclidean2f, Similarity2f, Shift2f, Rot2f or Scale2f (or Trafo2f). */
  invTransformed(t: G.InvTransform2): Quad2f { return new Quad2f(G.invXformPos(t, this.p0), G.invXformPos(t, this.p1), G.invXformPos(t, this.p2), G.invXformPos(t, this.p3)); }

  approximateEquals(other: Quad2f, tolerance: number = G.TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance) && this.p2.approximateEquals(other.p2, tolerance) && this.p3.approximateEquals(other.p3, tolerance);
  }

  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get pointCount(): number { return 4; }
  get points(): V2f[] { return [this.p0, this.p1, this.p2, this.p3]; }
  getPointArray(): V2f[] { return [this.p0, this.p1, this.p2, this.p3]; }
  /** The points in the opposite order. */
  get reversed(): Quad2f { return new Quad2f(this.p3, this.p2, this.p1, this.p0); }
  get boundingBox2f(): Box2f { return Box2f.fromPoints(this.points); }
  /** The mean of the points. */
  computeCentroid(): V2f { return new V2f((this.p0.x + this.p1.x + this.p2.x + this.p3.x) * 0.25, (this.p0.y + this.p1.y + this.p2.y + this.p3.y) * 0.25); }
  copy(f: (p: V2f) => V2f): Quad2f { return new Quad2f(f(this.p0), f(this.p1), f(this.p2), f(this.p3)); }
  toQuad3f(f: (p: V2f) => V3f): Quad3f { return new Quad3f(f(this.p0), f(this.p1), f(this.p2), f(this.p3)); }

  get edge01(): V2f { return this.p1.sub(this.p0); }
  get line01(): Line2f { return new Line2f(this.p0, this.p1); }
  get edge03(): V2f { return this.p3.sub(this.p0); }
  get line03(): Line2f { return new Line2f(this.p0, this.p3); }
  get edge12(): V2f { return this.p2.sub(this.p1); }
  get line12(): Line2f { return new Line2f(this.p1, this.p2); }
  get edge10(): V2f { return this.p0.sub(this.p1); }
  get line10(): Line2f { return new Line2f(this.p1, this.p0); }
  get edge23(): V2f { return this.p3.sub(this.p2); }
  get line23(): Line2f { return new Line2f(this.p2, this.p3); }
  get edge21(): V2f { return this.p1.sub(this.p2); }
  get line21(): Line2f { return new Line2f(this.p2, this.p1); }
  get edge30(): V2f { return this.p0.sub(this.p3); }
  get line30(): Line2f { return new Line2f(this.p3, this.p0); }
  get edge32(): V2f { return this.p2.sub(this.p3); }
  get line32(): Line2f { return new Line2f(this.p3, this.p2); }
  /** The edges around the loop, each as end minus start. */
  get edgeArray(): V2f[] { return [this.p1.sub(this.p0), this.p2.sub(this.p1), this.p3.sub(this.p2), this.p0.sub(this.p3)]; }
  get edges(): V2f[] { return this.edgeArray; }
  /** The edges around the loop as segments. */
  get edgeLineArray(): Line2f[] { return [new Line2f(this.p0, this.p1), new Line2f(this.p1, this.p2), new Line2f(this.p2, this.p3), new Line2f(this.p3, this.p0)]; }
  get edgeLines(): Line2f[] { return this.edgeLineArray; }
  getEdge(index: number): V2f { const e = this.edgeArray[index]; if (e === undefined) throw new RangeError("Quad2f.getEdge: index out of range"); return e; }
  getEdgeLine(index: number): Line2f { const e = this.edgeLineArray[index]; if (e === undefined) throw new RangeError("Quad2f.getEdgeLine: index out of range"); return e; }

  /** The cross product of the diagonals: positive for a counter-clockwise quad (twice its signed area). */
  get windingOrder(): number { return Math.fround((this.p2.x - this.p0.x) * (this.p3.y - this.p1.y) - (this.p3.x - this.p1.x) * (this.p2.y - this.p0.y)); }
  get isDegenerated(): boolean {
    const tiny = (a: V2f, b: V2f) => Math.abs(a.x - b.x) < G.TINY && Math.abs(a.y - b.y) < G.TINY;
    return tiny(this.p1, this.p0) || tiny(this.p2, this.p1) || tiny(this.p3, this.p2) || tiny(this.p0, this.p3) || G.isTiny(this.windingOrder);
  }

  /** A point inside or on the edges; a segment, triangle or quad with all its points so; a circle wholly inside. */
  contains(p: V2f | Line2f | Triangle2f | Quad2f | Circle2f): boolean {
    const has = (q: V2f) => G.quadContains(this.p0, this.p1, this.p2, this.p3, q);
    if (p instanceof V2f) return has(p);
    if (p instanceof Circle2f) {
      const c = p.center;
      return has(c) && p.radius <= G.distanceToLine(c, this.p0, this.p1) && p.radius <= G.distanceToLine(c, this.p1, this.p2)
        && p.radius <= G.distanceToLine(c, this.p2, this.p3) && p.radius <= G.distanceToLine(c, this.p3, this.p0);
    }
    const g = p as Quad2f;
    return has(g.p0) && has(g.p1) && (g.p2 === undefined || has(g.p2)) && (g.p3 === undefined || has(g.p3));
  }

  /**
   * A segment, triangle or quad that touches or overlaps the quad; a ray whose line, or a line (by normal and
   * distance) that has corners of the quad on both sides.
   */
  intersects(other: Line2f | Ray2f | Plane2f | Triangle2f | Quad2f): boolean {
    const q = [this.p0, this.p1, this.p2, this.p3] as const;
    if (other instanceof Line2f) return G.quadIntersectsLine(q, other.p0, other.p1);
    if (other instanceof Quad2f) {
      return G.quadIntersectsLine(q, other.p0, other.p1) || G.quadIntersectsLine(q, other.p1, other.p2) || G.quadIntersectsLine(q, other.p2, other.p3) || G.quadIntersectsLine(q, other.p3, other.p0)
        || this.contains(other.p0) || other.contains(this.p0);
    }
    if (other instanceof Triangle2f) {
      return G.quadIntersectsLine(q, other.p0, other.p1) || G.quadIntersectsLine(q, other.p1, other.p2) || G.quadIntersectsLine(q, other.p2, other.p0)
        || this.contains(other.p0) || G.triangleContains(other.p0, other.p1, other.p2, this.p0);
    }
    const o = other as any;
    if (o.origin !== undefined) { const pl = G.rayPlane(o.origin, o.direction); return G.planeDivides(pl.normal, pl.distance, q); }
    return G.planeDivides(o.normal, o.distance, q);
  }
  intersectsLine(p0: V2f, p1: V2f): boolean { return G.quadIntersectsLine([this.p0, this.p1, this.p2, this.p3], p0, p1); }

  /** The point on the quad's outline closest to a point. */
  getClosestPointOn(query: V2f): V2f { return G.closestPointOnLoop(query, [this.p0, this.p1, this.p2, this.p3]); }

  // ---------- equality ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Quad2f)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1)
        && this.p2.equals(other.p2) && this.p3.equals(other.p3);
  }

  approxEqual(other: Quad2f, eps: number): boolean {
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
    return `Quad2f(${this.p0.toString()}, ${this.p1.toString()}, ${this.p2.toString()}, ${this.p3.toString()})`;
  }
}
