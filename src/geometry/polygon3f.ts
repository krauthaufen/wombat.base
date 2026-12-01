// Do not edit; generated from src/geometry/polygon3d.ts by tools/mirror/gen-float.mjs.
// Polygon3f — a closed sequence of points in space, as Aardvark.Base's Polygon3f (Geometry_auto.cs,
// Polygon3_auto.cs, SubPrimitives_auto.cs). The polygon keeps its own copy of the points it is made from.

import { V3f } from "../vector/v3f.js";
import { V2f } from "../vector/v2f.js";
import { Box3f } from "../box/box3f.js";
import { Line3f } from "./line3f.js";
import { Plane3f } from "./plane3f.js";
import { Triangle3f } from "./triangle3f.js";
import { Quad3f } from "./quad3f.js";
import { Polygon2f } from "./polygon2f.js";
import { Hull3f } from "./hull3f.js";
import { combineHash } from "../internal/hash.js";
import {
  TINY, transformPos, invTransformPos, boxOfPoints, doubleAreaNormal, nonConcaveSubPolygons, triangulationOfConcavePolygon,
  type Transform3f, type InvertibleTransform3f, unit,
} from "./support3f.js";

const acosClamped = (x: number): number => Math.acos(x < -1 ? -1 : x > 1 ? 1 : x);

export class Polygon3f {
  readonly points: readonly V3f[];
  private _valid: boolean;

  /**
   * From points (all of them; the first pointCount; or count of them from startIndex), from a count and a
   * function of the index, from indices into points, from a triangle, a quad or another polygon. Without points
   * (null) the polygon is invalid.
   */
  constructor(points: Iterable<V3f> | null);
  constructor(points: ArrayLike<V3f>, pointCount: number);
  constructor(points: ArrayLike<V3f>, startIndex: number, count: number);
  constructor(pointCount: number, pointCreator: (index: number) => V3f);
  constructor(indexArray: ArrayLike<number>, points: ArrayLike<V3f>);
  constructor(shape: Triangle3f | Quad3f | Polygon3f);
  constructor(a: unknown, b?: unknown, c?: number) {
    this._valid = true;
    if (a === null || a === undefined) { this.points = []; this._valid = false; }
    else if (typeof a === "number") { const f = b as (i: number) => V3f; this.points = Array.from({ length: a }, (_, i) => f(i)); }
    else if (a instanceof Triangle3f || a instanceof Quad3f || a instanceof Polygon3f) { this.points = a.getPointArray(); this._valid = !(a instanceof Polygon3f) || a._valid; }
    else if (b !== undefined && typeof b !== "number") { const pts = b as ArrayLike<V3f>; this.points = Array.from(a as ArrayLike<number>, (i) => pts[i]!); }
    else {
      const pts = a as ArrayLike<V3f>;
      if (c !== undefined) {
        const startIndex = b as number;
        if (startIndex < 0 || startIndex >= pts.length - 1) throw new RangeError("startIndex");
        if (c <= 0 || startIndex + c >= pts.length) throw new RangeError("count");
        this.points = Array.from({ length: c }, (_, i) => pts[startIndex + i]!);
      } else if (b !== undefined) {
        if (b > pts.length) throw new RangeError("point count must be smaller or equal array length");
        this.points = Array.from({ length: b as number }, (_, i) => pts[i]!);
      } else this.points = Array.from(a as Iterable<V3f>);
    }
  }

  static get invalid(): Polygon3f { return new Polygon3f(null); }
  get isValid(): boolean { return this._valid; }
  get isInvalid(): boolean { return !this._valid; }
  get pointCount(): number { return this.points.length; }

  /** The point at an index. */
  getPoint(index: number): V3f { return this.points[index]!; }
  /** The points, or what a function makes of each (and its index). */
  getPointArray(): V3f[];
  getPointArray<T>(pointCopyFun: (p: V3f, index: number) => T): T[];
  getPointArray<T>(f?: (p: V3f, index: number) => T): (V3f | T)[] { return f === undefined ? this.points.slice() : this.points.map((p, i) => f(p, i)); }
  getPointArrayWithRepeatedFirstPoint(): V3f[] { const pa = this.points.slice(); pa.push(pa[0]!); return pa; }

  /** The edge leaving the point at an index, to the next point (the last one's to the first). */
  edge(index: number): V3f { const pts = this.points; return pts[index + 1 < pts.length ? index + 1 : 0]!.sub(pts[index]!); }
  edgeLine(index: number): Line3f { const pts = this.points; return new Line3f(pts[index]!, pts[index + 1 < pts.length ? index + 1 : 0]!); }
  get edges(): V3f[] { return this.points.map((_, i) => this.edge(i)); }
  get edgeLines(): Line3f[] { return this.points.map((_, i) => this.edgeLine(i)); }
  /** The edges; none for fewer than two points. */
  getEdgeArray(): V3f[] { return this.points.length < 2 ? [] : this.edges; }
  getEdgeLineArray(): Line3f[] { return this.points.length < 2 ? [] : this.edgeLines; }

  copy(): Polygon3f { return new Polygon3f(this.points); }
  map(pointFun: (p: V3f) => V3f): Polygon3f { return new Polygon3f(this.points.map((p) => pointFun(p))); }
  /** The points in the opposite order. */
  get reversed(): Polygon3f { return new Polygon3f(this.points.slice().reverse()); }
  /** Reverses the order of this polygon's points, in place. */
  reverse(): void { (this.points as V3f[]).reverse(); }

  get boundingBox3f(): Box3f { return this.points.length === 0 ? Box3f.empty : boxOfPoints(...this.points); }
  boundingBox(): Box3f { return Box3f.fromPoints(this.points); }

  /** index wrapped into the polygon's point indices: -1 is the last point. */
  repairIndex(index: number): number {
    const count = this.points.length;
    if (index >= 0) return index < count ? index : index % count;
    return index >= -count ? count + index : count - 1 + ((index + 1) % count);
  }

  // ── Measures ──

  /**
   * Unsigned area. Computed via the polygon's normal-vector area
   * formula `½ |Σ Pi × P(i+1)|`, which is exact for planar polygons
   * regardless of orientation.
   */
  area(): number {
    const n = this.points.length;
    if (n < 3) return 0;
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < n; i++) {
      const p = this.points[i]!;
      const q = this.points[(i + 1) % n]!;
      nx += p.y * q.z - p.z * q.y;
      ny += p.z * q.x - p.x * q.z;
      nz += p.x * q.y - p.y * q.x;
    }
    return Math.fround(0.5 * Math.sqrt(nx * nx + ny * ny + nz * nz));
  }

  /** Mean of the vertices (not area-weighted in 3D); zero for no points. */
  centroid(): V3f {
    const n = this.points.length;
    if (n === 0) return new V3f(0, 0, 0);
    let cx = 0, cy = 0, cz = 0;
    for (const p of this.points) { cx += p.x; cy += p.y; cz += p.z; }
    const inv = 1 / n;
    return new V3f(cx * inv, cy * inv, cz * inv);
  }

  /** The mean of the points. */
  computeVertexCentroid(): V3f {
    let x = 0, y = 0, z = 0;
    for (const p of this.points) { x += p.x; y += p.y; z += p.z; }
    const scale = 1 / this.points.length;
    return new V3f(x * scale, y * scale, z * scale);
  }

  computePerimeter(): number {
    const pts = this.points, pc = pts.length;
    let p0 = pts[pc - 1]!, r = 0;
    for (let i = 0; i < pc; i++) { const p1 = pts[i]!; r += p0.distance(p1); p0 = p1; }
    return Math.fround(r);
  }

  /** Twice the area times the normal (by the right-hand rule on the order of the points). */
  computeDoubleAreaNormal(): V3f { return doubleAreaNormal(this.points); }
  computeArea(): number { return Math.fround(0.5 * this.computeDoubleAreaNormal().length()); }
  computeNormal(): V3f { return unit(this.computeDoubleAreaNormal()); }

  /** The centre of the polygon's area (the polygon taken as a fan around its first point); zero when it has none. */
  computeCentroid(): V3f {
    const pts = this.points, pc = pts.length;
    if (pc < 3) return new V3f(0, 0, 0);
    const p0 = pts[0]!;
    let p1 = pts[1]!, e0 = p1.sub(p0), p2 = pts[2]!, e1 = p2.sub(p0);
    const normal = e0.cross(e1);
    let area2 = normal.length();
    let centroid = p0.add(p1).add(p2).mul(area2);
    p1 = p2; e0 = e1;
    for (let pi = 3; pi < pc; pi++) {
      p2 = pts[pi]!; e1 = p2.sub(p0);
      const n = e0.cross(e1);
      const d = normal.dot(n);
      const a2 = (d < 0 ? -1 : d > 0 ? 1 : 0) * n.length();
      area2 += a2;
      centroid = centroid.add(p0.add(p1).add(p2).mul(a2));
      p1 = p2; e0 = e1;
    }
    if (area2 > TINY) return centroid.mul(1 / 3 / area2);
    if (area2 < -TINY) return centroid.mul(-(1 / 3) / area2);
    return new V3f(0, 0, 0);
  }

  /** The plane with the polygon's normal through the mean of its points. */
  computePlane3f(): Plane3f { return new Plane3f(this.computeNormal(), this.computeVertexCentroid()); }
  /** The plane through the first three points. */
  getPlane3f(): Plane3f { return new Plane3f(this.points[0]!, this.points[1]!, this.points[2]!); }

  /** The form factor from this polygon (of the given area) to a point with a normal. */
  computeToPointFormFactor(polygonArea: number, targetPoint: V3f, targetNormal: V3f, eps: number = 1e-4): number {
    return Math.fround(this.computeUnscaledFormFactor(targetPoint, targetNormal, eps) / (2 * Math.PI * polygonArea));
  }
  /** The form factor from a point with a normal to this polygon. */
  computeFromPointFormFactor(sourcePoint: V3f, sourceNormal: V3f, eps: number = 1e-4): number {
    return Math.fround(this.computeUnscaledFormFactor(sourcePoint, sourceNormal, eps) / (2 * Math.PI));
  }
  /** The form factor's contour integral over the part of the polygon above the plane at p with normal n. */
  computeUnscaledFormFactor(p: V3f, n: V3f, eps: number = 1e-4): number {
    const pts = this.points, vc = pts.length;
    const cpa: V3f[] = [];
    const pb = pts[0]!.sub(p);
    const hb = pb.dot(n), hbp = hb > eps, hbn = hb < -eps;
    if (hb >= -eps) cpa.push(pb);
    let p0 = pb, h0 = hb, h0p = hbp, h0n = hbn;
    for (let vi = 1; vi < vc; vi++) {
      const p1 = pts[vi]!.sub(p), h1 = p1.dot(n);
      const h1p = h1 > eps, h1n = h1 < -eps;
      if ((h0p && h1n) || (h0n && h1p)) cpa.push(p0.add(p1.sub(p0).mul(h0 / (h0 - h1))));
      if (h1 >= -eps) cpa.push(p1);
      p0 = p1; h0 = h1; h0p = h1p; h0n = h1n;
    }
    if ((h0p && hbn) || (h0n && hbp)) cpa.push(p0.add(pb.sub(p0).mul(h0 / (h0 - hb))));
    const cc = cpa.length;
    const cpr = cpa.map((v) => v.length());
    let cv = cpa[0]!.cross(cpa[cc - 1]!);
    let ff = n.dot(cv) * acosClamped(cpa[0]!.dot(cpa[cc - 1]!) / (cpr[0]! * cpr[cc - 1]!)) / cv.length();
    for (let ci = 0; ci < cc - 1; ci++) {
      cv = cpa[ci + 1]!.cross(cpa[ci]!);
      ff += n.dot(cv) * acosClamped(cpa[ci + 1]!.dot(cpa[ci]!) / (cpr[ci + 1]! * cpr[ci]!)) / cv.length();
    }
    return Math.fround(ff);
  }

  // ── Defects ──

  /** The pairs of indices of points that are equal within the tolerance. */
  getCoincidentPoints(toleranceAbsolute: number): [number, number][] {
    if (toleranceAbsolute < 0) throw new RangeError("toleranceAbsolute");
    const pts = this.points, pc = pts.length, result: [number, number][] = [];
    for (let pi = 0; pi < pc; pi++) for (let pj = pi + 1; pj < pc; pj++) if (pts[pi]!.approximateEquals(pts[pj]!, toleranceAbsolute)) result.push([pi, pj]);
    return result;
  }
  hasCoincidentPoints(toleranceAbsolute: number): boolean { return this.getCoincidentPoints(toleranceAbsolute).length > 0; }

  /** The pairs of indices of edges, not neighbours, that come closer than the tolerance. */
  getSelfIntersections(toleranceAbsolute: number): [number, number][] {
    if (toleranceAbsolute < 0) throw new RangeError("toleranceAbsolute");
    const pc = this.points.length, la = this.getEdgeLineArray(), result: [number, number][] = [];
    for (let i = 0; i < pc; i++) {
      const jmax = i > 0 ? pc : pc - 1;
      for (let j = i + 2; j < jmax; j++) if (la[i]!.getMinimalDistanceTo(la[j]!) < toleranceAbsolute) result.push([i, j]);
    }
    return result;
  }
  isSelfIntersecting(toleranceAbsolute: number = 1e-5): boolean { return this.getSelfIntersections(toleranceAbsolute).length > 0; }

  /** The indices of points at which the polygon turns back on itself within the tolerance. */
  getSpikes(toleranceInDegrees: number = 0.1): number[] {
    if (toleranceInDegrees < 0) throw new RangeError("toleranceInDegrees");
    const threshold = Math.cos(toleranceInDegrees * Math.PI / 180);
    const edges = this.getEdgeArray().map((e) => unit(e)), ec = edges.length, result: number[] = [];
    if (edges[ec - 1]!.neg().dot(edges[0]!) > threshold) result.push(0);
    for (let i = 1; i < ec; i++) if (edges[i - 1]!.neg().dot(edges[i]!) > threshold) result.push(i);
    return result;
  }
  hasSpikes(toleranceInDegrees: number = 0.1): boolean { return this.getSpikes(toleranceInDegrees).length > 0; }

  /** The polygon without points that follow another within eps. */
  withoutMultiplePoints(eps: number = 1e-5): Polygon3f {
    eps *= eps;
    const pts = this.points, opc = pts.length;
    const pa = new Array<V3f>(opc);
    let pc = 0;
    pa[0] = pts[0]!;
    for (let pi = 1; pi < opc; pi++) if (pa[pc]!.distanceSquared(pts[pi]!) > eps) pa[++pc] = pts[pi]!;
    if (pa[pc]!.distanceSquared(pts[0]!) > eps) ++pc;
    return new Polygon3f(pa, pc);
  }

  // ── Parts ──

  /** The non-concave polygons this one splits into (seen along its normal): each as indices into its points. */
  computeNonConcaveSubPolygons(absoluteEpsilon: number): number[][] { return nonConcaveSubPolygons(this.points as V3f[], absoluteEpsilon); }
  /** The triangles of this polygon, which may be concave: three indices into its points per triangle. */
  computeTriangulationOfConcavePolygon(absoluteEpsilon: number): number[] { return triangulationOfConcavePolygon(this.points as V3f[], absoluteEpsilon); }

  /**
   * The part of a convex polygon on the positive side of a plane (or of each of several planes, a hull's, or of the
   * planes facing into a box); points within eps of a plane are kept.
   */
  convexClipped(clip: Plane3f | Plane3f[] | Hull3f | Box3f, eps: number = 1e-5): Polygon3f {
    if (clip instanceof Hull3f) return this.convexClipped(clip.planeArray!, eps);
    if (clip instanceof Box3f) {
      const min = clip.min, max = clip.max;
      return this.convexClipped([
        new Plane3f(new V3f(1, 0, 0), min), new Plane3f(new V3f(-1, 0, 0), max),
        new Plane3f(new V3f(0, 1, 0), min), new Plane3f(new V3f(0, -1, 0), max),
        new Plane3f(new V3f(0, 0, 1), min), new Plane3f(new V3f(0, 0, -1), max),
      ]);
    }
    if (Array.isArray(clip)) {
      let polygon: Polygon3f = this;
      for (const c of clip) { polygon = polygon.convexClipped(c, eps); if (polygon.pointCount === 0) break; }
      return polygon;
    }
    const pts = this.points, opc = pts.length;
    const pa: V3f[] = [];
    const pf = pts[0]!;
    const hf = clip.height(pf), hfp = hf > eps, hfn = hf < -eps;
    if (hf >= -eps) pa.push(pf);
    let p0 = pf, h0 = hf, h0p = hfp, h0n = hfn;
    for (let vi = 1; vi < opc; vi++) {
      const p1 = pts[vi]!;
      const h1 = clip.height(p1), h1p = h1 > eps, h1n = h1 < -eps;
      if ((h0p && h1n) || (h0n && h1p)) pa.push(p0.add(p1.sub(p0).mul(h0 / (h0 - h1))));
      if (h1 >= -eps) pa.push(p1);
      p0 = p1; h0 = h1; h0p = h1p; h0n = h1n;
    }
    if ((h0p && hfn) || (h0n && hfp)) pa.push(p0.add(pf.sub(p0).mul(h0 / (h0 - hf))));
    // Aardvark.Base has room for one point more than the polygon had: a concave polygon can need more.
    if (pa.length > opc + 1) throw new RangeError("convexClipped is for convex polygons");
    return new Polygon3f(pa);
  }

  // ── Changes ──

  /** The points times a factor (a number or one per axis); with a center first: scaled about that center. */
  scaled(scale: number | V3f): Polygon3f;
  scaled(center: V3f, scale: number | V3f): Polygon3f;
  scaled(a: number | V3f, b?: number | V3f): Polygon3f {
    if (b === undefined) return this.map((p) => p.mul(a));
    const center = a as V3f;
    return this.map((p) => center.add(p.sub(center).mul(b)));
  }
  scaledAboutVertexCentroid(scale: number | V3f): Polygon3f { return this.scaled(this.computeVertexCentroid(), scale); }

  /** The points under a transformation (a Trafo3f applies its forward matrix). */
  transformed(t: Transform3f): Polygon3f { return this.map((p) => transformPos(t, p)); }
  /** The points under the inverse of a transformation. */
  invTransformed(t: InvertibleTransform3f): Polygon3f { return this.map((p) => invTransformPos(t, p)); }

  toPolygon2f(pointCopyFun: (p: V3f, index: number) => V2f): Polygon2f { return new Polygon2f(this.points.map((p, i) => pointCopyFun(p, i))); }

  // ── Equality ──

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Polygon3f)) return false;
    if (this.points.length !== other.points.length) return false;
    for (let i = 0; i < this.points.length; i++) {
      if (!this.points[i]!.equals(other.points[i]!)) return false;
    }
    return true;
  }

  approxEqual(other: Polygon3f, eps: number): boolean {
    if (this.points.length !== other.points.length) return false;
    for (let i = 0; i < this.points.length; i++) {
      if (!this.points[i]!.approxEqual(other.points[i]!, eps)) return false;
    }
    return true;
  }

  approximateEquals(other: Polygon3f, tolerance: number = TINY): boolean {
    if (this.points.length !== other.points.length) return false;
    for (let i = 0; i < this.points.length; i++) if (!this.points[i]!.approximateEquals(other.points[i]!, tolerance)) return false;
    return true;
  }

  getHashCode(): number {
    let h = 0;
    for (const p of this.points) h = combineHash(h, p.getHashCode());
    return h;
  }

  toString(): string {
    return `Polygon3f([${this.points.map(p => p.toString()).join(", ")}])`;
  }
}
