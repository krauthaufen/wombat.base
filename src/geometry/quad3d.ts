// Quad3d — four corners P0..P3 in 3D (in order), as Aardvark.Base's Quad3d (Geometry_auto.cs, Quad3_auto.cs,
// IntersectionTests_auto.cs).

import { V3d } from "../vector/v3d.js";
import { V2d } from "../vector/v2d.js";
import { Box3d } from "../box/box3d.js";
import { Triangle3d } from "./triangle3d.js";
import { Line3d } from "./line3d.js";
import { Ray3d } from "./ray3d.js";
import { Quad2d } from "./quad2d.js";
import { combineHash } from "../internal/hash.js";
import { TINY, MAX, rayTriangleT, transformPos, invTransformPos, boxOfPoints, type Transform3d, type InvertibleTransform3d, unit } from "./support3d.js";

export class Quad3d {
  p0: V3d;
  p1: V3d;
  p2: V3d;
  p3: V3d;

  /** From its four corners; from a corner and the edges to its neighbours P1 and P3; or from the first four of a sequence of points. */
  constructor(p0: V3d, p1: V3d, p2: V3d, p3: V3d);
  constructor(p0: V3d, edge01: V3d, edge03: V3d);
  constructor(points: Iterable<V3d>);
  constructor(a: V3d | Iterable<V3d>, b?: V3d, c?: V3d, d?: V3d) {
    if (b === undefined) { const pa = Array.from(a as Iterable<V3d>); this.p0 = pa[0]!; this.p1 = pa[1]!; this.p2 = pa[2]!; this.p3 = pa[3]!; }
    else if (d === undefined) { const p0 = a as V3d; this.p0 = p0; this.p1 = p0.add(b); this.p2 = this.p1.add(c!); this.p3 = p0.add(c!); }
    else { this.p0 = a as V3d; this.p1 = b; this.p2 = c!; this.p3 = d; }
  }

  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get pointCount(): number { return 4; }
  get points(): V3d[] { return [this.p0, this.p1, this.p2, this.p3]; }
  getPointArray(): V3d[] { return [this.p0, this.p1, this.p2, this.p3]; }

  get edge01(): V3d { return this.p1.sub(this.p0); }
  get edge03(): V3d { return this.p3.sub(this.p0); }
  get edge12(): V3d { return this.p2.sub(this.p1); }
  get edge10(): V3d { return this.p0.sub(this.p1); }
  get edge23(): V3d { return this.p3.sub(this.p2); }
  get edge21(): V3d { return this.p1.sub(this.p2); }
  get edge30(): V3d { return this.p0.sub(this.p3); }
  get edge32(): V3d { return this.p2.sub(this.p3); }
  get line01(): Line3d { return new Line3d(this.p0, this.p1); }
  get line03(): Line3d { return new Line3d(this.p0, this.p3); }
  get line12(): Line3d { return new Line3d(this.p1, this.p2); }
  get line10(): Line3d { return new Line3d(this.p1, this.p0); }
  get line23(): Line3d { return new Line3d(this.p2, this.p3); }
  get line21(): Line3d { return new Line3d(this.p2, this.p1); }
  get line30(): Line3d { return new Line3d(this.p3, this.p0); }
  get line32(): Line3d { return new Line3d(this.p3, this.p2); }
  /** The edges around the quad: P0 to P1, P1 to P2, P2 to P3, P3 to P0. */
  get edges(): V3d[] { return [this.edge01, this.edge12, this.edge23, this.edge30]; }
  get edgeArray(): V3d[] { return this.edges; }
  get edgeLines(): Line3d[] { return [this.line01, this.line12, this.line23, this.line30]; }
  get edgeLineArray(): Line3d[] { return this.edgeLines; }
  getEdge(index: number): V3d { if (index < 0 || index > 3) throw new RangeError("edge index"); return this.edges[index]!; }
  getEdgeLine(index: number): Line3d { if (index < 0 || index > 3) throw new RangeError("edge index"); return this.edgeLines[index]!; }
  /** The point at an index. */
  getPoint(index: number): V3d { if (index < 0 || index > 3) throw new RangeError("point index"); return this.points[index]!; }

  get reversed(): Quad3d { return new Quad3d(this.p3, this.p2, this.p1, this.p0); }
  copy(pointCopyFun: (p: V3d) => V3d): Quad3d { return new Quad3d(pointCopyFun(this.p0), pointCopyFun(this.p1), pointCopyFun(this.p2), pointCopyFun(this.p3)); }
  toQuad2d(pointCopyFun: (p: V3d) => V2d): Quad2d { return new Quad2d(pointCopyFun(this.p0), pointCopyFun(this.p1), pointCopyFun(this.p2), pointCopyFun(this.p3)); }
  get boundingBox3d(): Box3d { return boxOfPoints(this.p0, this.p1, this.p2, this.p3); }
  computeCentroid(): V3d { return this.p0.add(this.p1).add(this.p2).add(this.p3).mul(0.25); }

  /** Splits along the P0–P2 diagonal: (P0,P1,P2) and (P0,P2,P3). */
  triangulate(): Triangle3d[] {
    return [
      new Triangle3d(this.p0, this.p1, this.p2),
      new Triangle3d(this.p0, this.p2, this.p3),
    ];
  }

  /** Twice the area times the normal: the sum over the two triangles along the P0–P2 diagonal. */
  private doubleAreaNormal(): V3d {
    const v02 = this.p2.sub(this.p0);
    return this.p1.sub(this.p0).cross(v02).add(v02.cross(this.p3.sub(this.p0)));
  }

  /** The area of the quad seen along its normal (for a planar quad: its area). */
  area(): number { return 0.5 * this.doubleAreaNormal().length(); }
  normal(): V3d { return unit(this.doubleAreaNormal()); }

  /** Two corners coincide, or the quad has no area. */
  get isDegenerated(): boolean {
    if (this.edge01.allTiny() || this.edge03.allTiny()) return true;
    if (this.edge12.allTiny() || this.edge23.allTiny()) return true;
    return this.doubleAreaNormal().allTiny();
  }

  /**
   * Whether the quad (as the triangles P0 P1 P2 and P0 P2 P3) is met by a segment, by a ray (its whole line, or
   * its part with a parameter in [tmin, tmax)), by a triangle or by another quad (an edge of one passes through
   * the other).
   */
  intersects(other: Line3d | Triangle3d | Quad3d): boolean;
  intersects(ray: Ray3d, tmin?: number, tmax?: number): boolean;
  intersects(other: Line3d | Ray3d | Triangle3d | Quad3d, tmin: number = -MAX, tmax: number = MAX): boolean {
    if (other instanceof Line3d) return this.intersectsLine(other.p0, other.p1);
    if (other instanceof Ray3d) return this.intersectsAt(other, tmin, tmax) !== undefined;
    if (other instanceof Triangle3d) {
      const tri = other;
      return this.intersectsLine(tri.p0, tri.p1) || this.intersectsLine(tri.p1, tri.p2) || this.intersectsLine(tri.p2, tri.p0)
          || tri.intersectsLine(this.p0, this.p1) || tri.intersectsLine(this.p1, this.p2) || tri.intersectsLine(this.p2, this.p3) || tri.intersectsLine(this.p3, this.p0);
    }
    const q0 = this, q1 = other;
    return q0.intersectsTriangle(q1.p0, q1.p1, q1.p2) || q0.intersectsTriangle(q1.p2, q1.p3, q1.p0)
        || q1.intersectsTriangle(q0.p0, q0.p1, q0.p2) || q1.intersectsTriangle(q0.p2, q0.p3, q0.p0);
  }

  /** The ray parameter in [tmin, tmax) at which a ray meets the quad; undefined when it does not. */
  intersectsAt(ray: Ray3d, tmin: number = -MAX, tmax: number = MAX): number | undefined {
    const edge02 = this.p2.sub(this.p0);
    let t = rayTriangleT(ray.origin, ray.direction, this.p0, this.edge01, edge02, tmin, tmax);
    if (Number.isNaN(t)) t = rayTriangleT(ray.origin, ray.direction, this.p0, edge02, this.edge03, tmin, tmax);
    return Number.isNaN(t) ? undefined : t;
  }

  /** Whether the segment p0-p1 passes through the quad. */
  intersectsLine(p0: V3d, p1: V3d): boolean { return this.intersectsLineAt(p0, p1) !== undefined; }
  /** Where the segment p0-p1 passes through the quad; undefined when it does not. */
  intersectsLineAt(p0: V3d, p1: V3d): V3d | undefined {
    const ray = new Ray3d(p0, p1.sub(p0));
    const t = this.intersectsAt(ray, 0, 1);
    return t === undefined ? undefined : ray.getPointOnRay(t);
  }
  intersectsTriangle(p0: V3d, p1: V3d, p2: V3d): boolean { return this.intersects(new Triangle3d(p0, p1, p2)); }

  /** The corners times a factor (a number or one per axis); with a center first: scaled about that center. */
  scaled(scale: number | V3d): Quad3d;
  scaled(center: V3d, scale: number | V3d): Quad3d;
  scaled(a: number | V3d, b?: number | V3d): Quad3d {
    if (b === undefined) return this.copy((p) => p.mul(a));
    const center = a as V3d;
    return this.copy((p) => center.add(p.sub(center).mul(b)));
  }
  scaledAboutCentroid(scale: number | V3d): Quad3d { return this.scaled(this.computeCentroid(), scale); }

  /** The corners under a transformation (a Trafo3d applies its forward matrix). */
  transformed(t: Transform3d): Quad3d { return this.copy((p) => transformPos(t, p)); }
  /** The corners under the inverse of a transformation. */
  invTransformed(t: InvertibleTransform3d): Quad3d { return this.copy((p) => invTransformPos(t, p)); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Quad3d)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1)
        && this.p2.equals(other.p2) && this.p3.equals(other.p3);
  }

  approxEqual(other: Quad3d, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps) && this.p1.approxEqual(other.p1, eps)
        && this.p2.approxEqual(other.p2, eps) && this.p3.approxEqual(other.p3, eps);
  }

  approximateEquals(other: Quad3d, tolerance: number = TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance)
        && this.p2.approximateEquals(other.p2, tolerance) && this.p3.approximateEquals(other.p3, tolerance);
  }

  getHashCode(): number {
    let h = this.p0.getHashCode();
    h = combineHash(h, this.p1.getHashCode());
    h = combineHash(h, this.p2.getHashCode());
    h = combineHash(h, this.p3.getHashCode());
    return h;
  }

  toString(): string {
    return `Quad3d(${this.p0.toString()}, ${this.p1.toString()}, ${this.p2.toString()}, ${this.p3.toString()})`;
  }
}
