// Do not edit; generated from src/geometry/polygon2d.ts by tools/mirror/gen-float.mjs.
// Polygon2f — array of V2f points (open polyline closed by an
// implicit edge from last back to first for area / contains).
//
// Besides this library's earlier members (signedArea, area, centroid, winding, the even-odd contains(p),
// boundingBox, approxEqual) the class has Aardvark.Base's Polygon2f: its own members (Geometry_auto.cs) and its
// extensions (Polygon2_auto.cs, GeometryFun, SubPrimitives), ported from Aardvark.Base 5.3.24. As there, the
// relations (intersects, the clippings, union, contains(p, ccw)) take a counter-clockwise polygon.

import { V2f } from "../vector/v2f.js";
import { V3f } from "../vector/v3f.js";
import { Box2f } from "../box/box2f.js";
import { Trafo2f } from "../trafo/trafo2f.js";
import { M22f } from "../matrix/m22f.js";
import { M44f } from "../matrix/m44f.js";
import { combineHash } from "../internal/hash.js";
import { Line2f } from "./line2f.js";
import { Plane2f } from "./plane2f.js";
import { Polygon3f } from "./polygon3f.js";
import type { Hull2f } from "./hull2f.js";
import type { Ray2f } from "./ray2f.js";
import type { Triangle2f } from "./triangle2f.js";
import type { Quad2f } from "./quad2f.js";
import * as G from "./fun2f.js";

/** The smallest absolute epsilon Aardvark.Base uses where it wants "no tolerance" (a denormal). */
const DENORMAL = 6e-45;

export class Polygon2f {
  readonly points: readonly V2f[];
  private _invalid = false;

  /**
   * (points): the points, copied. As Aardvark.Base also (points, count): the first `count`; (points, start, count);
   * (count, index => point); (indices, points): the points picked by index; a triangle, a quad, or a polygon (a copy).
   */
  constructor(points: Iterable<V2f>);
  constructor(points: readonly V2f[], pointCount: number);
  constructor(points: readonly V2f[], startIndex: number, count: number);
  constructor(pointCount: number, pointCreator: (index: number) => V2f);
  constructor(indexArray: readonly number[], points: readonly V2f[]);
  constructor(shape: Triangle2f | Quad2f | Polygon2f);
  constructor(a: any, b?: any, c?: any) {
    let pts: V2f[];
    if (typeof a === "number") pts = Array.from({ length: a }, (_, i) => (b as (i: number) => V2f)(i));
    else if (a instanceof Polygon2f) { pts = a.points.slice(); this._invalid = a._invalid; }
    else if (a.p0 !== undefined) pts = a.p3 !== undefined ? [a.p0, a.p1, a.p2, a.p3] : [a.p0, a.p1, a.p2];
    else {
      const items = Array.isArray(a) ? (a as unknown[]) : Array.from(a as Iterable<unknown>);
      if (Array.isArray(b)) pts = (items as number[]).map((i) => (b as V2f[])[i]!);
      else if (typeof b === "number" && typeof c === "number") {
        if (b < 0 || b >= items.length - 1 || c <= 0 || b + c >= items.length) throw new RangeError("Polygon2f: start index or count out of range");
        pts = (items as V2f[]).slice(b, b + c);
      } else if (typeof b === "number") {
        if (b > items.length) throw new RangeError("point count must be smaller or equal array length");
        pts = (items as V2f[]).slice(0, b);
      } else pts = (items as V2f[]).slice();
    }
    this.points = pts;
  }

  /** Aardvark.Base's Polygon2f.Invalid: a polygon without a point array. */
  static get invalid(): Polygon2f { const p = new Polygon2f([]); p._invalid = true; return p; }
  /** The corners of a box, counter-clockwise from its min. */
  static fromBox(box: Box2f): Polygon2f { return new Polygon2f(box.computeCornersCCW()); }

  get isValid(): boolean { return !this._invalid; }
  get isInvalid(): boolean { return this._invalid; }
  get pointCount(): number { return this.points.length; }
  getPoint(index: number): V2f { return this.points[index]!; }
  setPoint(index: number, p: V2f): void { (this.points as V2f[])[index] = p; }
  /** Maps any index into the valid range: beyond the end it wraps around, negative ones count from the end. */
  repairIndex(index: number): number {
    const count = this.points.length;
    if (index >= 0) return index >= count ? index % count : index;
    if (index >= -count) return count + index;
    return count - 1 + ((index + 1) % count);
  }

  // ---------- points and edges ----------

  /** A copy of the points, or what a function makes of each (and its index). */
  getPointArray(): V2f[];
  getPointArray<T>(f: (p: V2f, index: number) => T): T[];
  getPointArray<T>(f?: (p: V2f, index: number) => T): (V2f | T)[] { return f === undefined ? this.points.slice() : this.points.map((p, i) => f(p, i)); }
  getPointArrayWithRepeatedFirstPoint(): V2f[] { const a = this.points.slice(); a.push(a[0]!); return a; }
  /** The index-th edge as a vector: the next point (the first after the last) minus this one. */
  edge(index: number): V2f { const n = this.points.length; return this.points[index + 1 < n ? index + 1 : 0]!.sub(this.points[index]!); }
  edgeLine(index: number): Line2f { const n = this.points.length; return new Line2f(this.points[index]!, this.points[index + 1 < n ? index + 1 : 0]!); }
  /** All edges as vectors, the closing one last; empty for fewer than two points. */
  getEdgeArray(): V2f[] { const n = this.points.length; return n < 2 ? [] : this.points.map((_, i) => this.edge(i)); }
  getEdgeLineArray(): Line2f[] { const n = this.points.length; return n < 2 ? [] : this.points.map((_, i) => this.edgeLine(i)); }
  /** All edges as vectors, the closing one last (for a single point: the zero vector). */
  get edges(): V2f[] { return this.points.map((_, i) => this.edge(i)); }
  /** All edges as segments, the closing one last. */
  get edgeLines(): Line2f[] { return this.points.map((_, i) => this.edgeLine(i)); }

  /** The points in the opposite order. */
  get reversed(): Polygon2f { return new Polygon2f(this.points.slice().reverse()); }
  /** Reverses the order of the points in place. */
  reverse(): void { (this.points as V2f[]).reverse(); }
  copy(): Polygon2f { return new Polygon2f(this.points); }
  map(f: (p: V2f) => V2f): Polygon2f { return new Polygon2f(this.points.map((p) => f(p))); }
  toPolygon3f(f: (p: V2f, index: number) => V3f): Polygon3f { return new Polygon3f(this.points.map((p, i) => f(p, i))); }

  // ---------- area, centroid, winding ----------

  /** Signed area, positive for CCW vertex order. */
  signedArea(): number {
    const n = this.points.length;
    if (n < 3) return 0;
    let a = 0;
    for (let i = 0; i < n; i++) {
      const p = this.points[i]!;
      const q = this.points[(i + 1) % n]!;
      a += p.x * q.y - q.x * p.y;
    }
    return 0.5 * a;
  }

  /** Unsigned area. */
  area(): number { return Math.fround(Math.abs(this.signedArea())); }

  /** Area-weighted centroid. Falls back to point average for degenerate polys. */
  centroid(): V2f {
    const n = this.points.length;
    if (n === 0) return new V2f(0, 0);
    let aSum = 0, cx = 0, cy = 0;
    for (let i = 0; i < n; i++) {
      const p = this.points[i]!;
      const q = this.points[(i + 1) % n]!;
      const cross = p.x * q.y - q.x * p.y;
      aSum += cross;
      cx += (p.x + q.x) * cross;
      cy += (p.y + q.y) * cross;
    }
    if (aSum === 0) {
      // degenerate — average vertices
      let mx = 0, my = 0;
      for (const p of this.points) { mx += p.x; my += p.y; }
      return new V2f(mx / n, my / n);
    }
    const inv = 1 / (3 * aSum);
    return new V2f(cx * inv, cy * inv);
  }

  winding(): "ccw" | "cw" | "degenerate" {
    const a = this.signedArea();
    if (a > 0) return "ccw";
    if (a < 0) return "cw";
    return "degenerate";
  }

  /** Aardvark.Base's ComputeSignedArea (as signedArea, summed differently). */
  computeSignedArea(): number {
    const p = this.points, n = p.length;
    if (n < 3) return 0;
    let a = p[n - 1]!.x * (p[0]!.y - p[n - 2]!.y);
    a += p[0]!.x * (p[1]!.y - p[n - 1]!.y);
    for (let i = 2; i < n; i++) a += p[i - 1]!.x * (p[i]!.y - p[i - 2]!.y);
    return a / 2;
  }
  computeArea(): number { return Math.fround(Math.abs(this.computeSignedArea())); }
  /** Aardvark.Base's ComputeCentroid: the area centroid of a counter-clockwise polygon; zero when its signed area is not positive. */
  computeCentroid(): V2f {
    const p = this.points, n = p.length;
    let area = 0, cx = 0, cy = 0, p0 = p[n - 1]!;
    for (let i = 0; i < n; i++) {
      const p1 = p[i]!, a = p0.x * p1.y - p0.y * p1.x;
      area += a; cx += (p0.x + p1.x) * a; cy += (p0.y + p1.y) * a;
      p0 = p1;
    }
    area *= 0.5;
    return area > 0 ? new V2f(cx / (area * 6), cy / (area * 6)) : new V2f(0, 0);
  }
  /** The mean of the points. */
  computeVertexCentroid(): V2f {
    let x = 0, y = 0;
    for (const p of this.points) { x += p.x; y += p.y; }
    const s = 1 / this.points.length;
    return new V2f(x * s, y * s);
  }
  computePerimeter(): number {
    const p = this.points, n = p.length;
    let sum = 0, p0 = p[n - 1]!;
    for (let i = 0; i < n; i++) { sum += p0.distance(p[i]!); p0 = p[i]!; }
    return Math.fround(sum);
  }

  /** How often the outline turns around: positive counter-clockwise. */
  computeWindingNumber(): number {
    const p = this.points, n = p.length, wrap = (d: number) => (d >= Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d);
    const a0 = Math.atan2(p[0]!.y - p[n - 1]!.y, p[0]!.x - p[n - 1]!.x);
    let a = a0, sum = 0;
    for (let i = 0; i < n - 1; i++) {
      const a1 = Math.atan2(p[i + 1]!.y - p[i]!.y, p[i + 1]!.x - p[i]!.x);
      sum += wrap(a1 - a);
      a = a1;
    }
    sum += wrap(a0 - a);
    return sum >= 0 ? Math.trunc((Math.PI + sum) / (Math.PI * 2)) : -Math.trunc((Math.PI - sum) / (Math.PI * 2));
  }
  /** Whether every corner turns the given way (straight corners count for both). */
  hasWinding(winding: "ccw" | "cw"): boolean {
    const turns = winding === "ccw" ? (a: V2f, b: V2f) => a.x * b.y - a.y * b.x >= 0 : (a: V2f, b: V2f) => a.x * b.y - a.y * b.x <= 0;
    const e0 = this.edge(0);
    let e1 = this.edge(1);
    const first = turns(e0, e1);
    for (let i = 2; i < this.points.length; i++) {
      const e = this.edge(i);
      if (turns(e1, e) !== first) return false;
      e1 = e;
    }
    return turns(e1, e0) === first;
  }
  isCcw(): boolean { return this.computeWindingNumber() >= 0; }
  /** As Aardvark.Base: every corner turns clockwise. */
  isConcave(): boolean { return this.hasWinding("cw"); }
  /** As Aardvark.Base: every corner turns counter-clockwise. */
  isConvex(): boolean { return this.hasWinding("ccw"); }

  // ---------- containment ----------

  /**
   * Even-odd point-in-polygon test. With `ccw` given, Aardvark.Base's Contains(point, CCW) instead: by the
   * signed fan of triangles from the first point, for a polygon of that winding; points on the outline count.
   */
  contains(p: V2f, ccw?: boolean): boolean {
    if (ccw !== undefined) return G.polygonContains(this.points, p, ccw);
    const n = this.points.length;
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const pi = this.points[i]!;
      const pj = this.points[j]!;
      const intersect = ((pi.y > p.y) !== (pj.y > p.y))
        && (p.x < ((pj.x - pi.x) * (p.y - pi.y)) / (pj.y - pi.y) + pi.x);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /** Whether all points of this polygon lie in the other (counter-clockwise) polygon and no edges cross. */
  isFullyContainedInside(other: Polygon2f): boolean {
    for (const p of this.points) if (!G.polygonContains(other.points, p)) return false;
    for (const e of this.edgeLines) for (const o of other.edgeLines) if (G.lineIntersectsLine(o.p0, o.p1, e.p0, e.p1) !== undefined) return false;
    return true;
  }

  boundingBox(): Box2f { return Box2f.fromPoints(this.points); }
  get boundingBox2f(): Box2f { return Box2f.fromPoints(this.points); }

  // ---------- intersection ----------

  /**
   * As Aardvark.Base: a segment, triangle, box or quad that touches or overlaps this (counter-clockwise) polygon;
   * a ray whose line, or a line (by normal and distance) that has points of the polygon on both sides; another
   * polygon when no edge normal of either separates them (both convex).
   */
  intersects(other: Line2f | Ray2f | Plane2f | Triangle2f | Box2f | Quad2f | Polygon2f): boolean {
    const pts = this.points;
    if (other instanceof Polygon2f) {
      const project = (points: readonly V2f[], d: V2f): [number, number] => {
        let lo = 3.4028234663852886e+38, hi = -3.4028234663852886e+38;
        for (const p of points) { const v = p.x * d.x + p.y * d.y; if (v < lo) lo = v; if (v > hi) hi = v; }
        return [lo, hi];
      };
      for (const e of [...this.edges, ...other.edges]) {
        const d = new V2f(-e.y, e.x), [a0, a1] = project(pts, d), [b0, b1] = project(other.points, d);
        if (a0 >= b1 || a1 <= b0) return false;
      }
      return true;
    }
    if (other instanceof Line2f) {
      for (const e of this.edgeLines) if (G.lineIntersectsLine(e.p0, e.p1, other.p0, other.p1) !== undefined) return true;
      return G.polygonContains(pts, other.p0);
    }
    if (other instanceof Box2f) {
      for (const e of this.edgeLines) if (other.intersects(e)) return true;
      return other.contains(pts[0]!) || G.polygonContains(pts, other.min);
    }
    const o = other as any;
    if (o.origin !== undefined) { const pl = G.rayPlane(o.origin, o.direction); return G.planeDivides(pl.normal, pl.distance, pts); }
    if (o.normal !== undefined) return G.planeDivides(o.normal, o.distance, pts);
    // A triangle or quad: an edge of this polygon meets it, or one lies in the other.
    const shape = other as Triangle2f | Quad2f;
    for (const e of this.edgeLines) if (shape.intersects(e)) return true;
    const q = shape as Quad2f;
    return (q.p3 !== undefined ? G.quadContains(q.p0, q.p1, q.p2, q.p3, pts[0]!) : G.triangleContains(q.p0, q.p1, q.p2, pts[0]!)) || G.polygonContains(pts, shape.p0);
  }

  /** The point on the outline closest to a point. */
  getClosestPointOn(query: V2f): V2f { return G.closestPointOnLoop(query, this.points); }

  /**
   * 1 when no two edges cross, 0 when edges only touch (within the epsilon), -1 when edges cross. (As
   * Aardvark.Base, the closing edge is not tested against the others, and a triangle counts as free of crossings.)
   */
  hasSelfIntersections(absoluteEpsilon: number): number {
    const p = this.points, n = p.length;
    if (absoluteEpsilon < 0) throw new RangeError("absoluteEpsilon must not be negative");
    let result = 1;
    if (n === 3) return 1;
    for (let i = 0; i < n - 1; i++) {
      const a = p[i]!, b = p[i + 1]!, d = b.sub(a).normalize(), nx = -d.y, ny = d.x;
      for (let j = i + 2; j < n && (j + 1) % n !== i; j++) {
        const k = (j + 1) % n;
        if (G.lineIntersectsLine(a, b, p[j]!, p[k]!) === undefined) continue;
        if (!(Math.abs(nx * (p[k]!.x - a.x) + ny * (p[k]!.y - a.y)) < absoluteEpsilon) && !(Math.abs(nx * (p[j]!.x - a.x) + ny * (p[j]!.y - a.y)) < absoluteEpsilon)) return -1;
        result = 0;
      }
    }
    return result;
  }

  /** The smallest distance between two convex, counter-clockwise polygons that do not overlap (by rotating calipers). */
  minDistanceTo(other: Polygon2f): number { return Math.fround(this.minDistanceToWithIndices(other).distance); }
  /**
   * As minDistanceTo, with where the distance is taken (Aardvark.Base's out parameters): between the edge ending at
   * point `pi0` of this polygon and point `pi1` of the other (`lineOnThis`), or the other way round.
   */
  minDistanceToWithIndices(other: Polygon2f): { distance: number; pi0: number; pi1: number; lineOnThis: boolean } {
    const pa0 = this.points, pa1 = other.points, n0 = pa0.length, n1 = pa1.length;
    const ea0 = this.getEdgeArray(), ea1 = other.getEdgeArray();
    let i0 = 0, i1 = 0;
    for (let i = 1; i < n0; i++) if (pa0[i]!.y < pa0[i0]!.y) i0 = i;
    for (let i = 1; i < n1; i++) if (pa1[i]!.y > pa1[i1]!.y) i1 = i;
    let p0 = pa0[i0]!, e0 = ea0[i0]!, p1 = pa1[i1]!, e1 = ea1[i1]!;
    const start0 = i0, start1 = i1;
    let dir = new V2f(1, 0), d = p0.distance(p1), best = 3.4028234663852886e+38, bi0 = -1, bi1 = -1, lineOnThis = true;
    // The distance from a point to the segment a-b, given its distances to the ends.
    const toLine = (q: V2f, a: V2f, b: V2f, da: number, db: number): number => {
      const ux = b.x - a.x, uy = b.y - a.y;
      let t = (q.x - a.x) * ux + (q.y - a.y) * uy;
      if (t <= 0) return da;
      const l2 = ux * ux + uy * uy;
      if (t >= l2) return db;
      t /= l2;
      return Math.hypot(q.x - (a.x + t * ux), q.y - (a.y + t * uy));
    };
    do {
      const a0 = Math.atan2(e0.dot90(dir), e0.dot(dir)), a1 = Math.atan2(e1.dot270(dir), e1.dot180(dir));
      if (a0 <= a1) {
        dir = ea0[i0]!;
        const next = (i0 + 1) % n0, q = pa0[i0]!, dq = q.distance(p1), dist = toLine(p1, p0, q, d, dq);
        if (dist < best) { best = dist; lineOnThis = true; bi0 = i0; bi1 = i1; }
        i0 = next; p0 = q; e0 = ea0[i0]!; d = dq;
      } else {
        dir = ea1[i1]!.rot180;
        const next = (i1 + 1) % n1, q = pa1[i1]!, dq = p0.distance(q), dist = toLine(p0, p1, q, d, dq);
        if (dist < best) { best = dist; lineOnThis = false; bi0 = i0; bi1 = i1; }
        i1 = next; p1 = q; e1 = ea1[i1]!; d = dq;
      }
    } while (i0 !== start0 || i1 !== start1);
    return { distance: best, pi0: bi0, pi1: bi1, lineOnThis };
  }

  // ---------- degenerate parts ----------

  /**
   * Aardvark.Base's HasDegeneratedPart / PolygonHasDegeneratedPart(epsilon): true when an edge is shorter than
   * the epsilon, or the normalized edge and the next one have a cross product above it. (Aardvark.Base never
   * leaves its loop when neither holds at the first corner; here the following corners are looked at.)
   */
  polygonHasDegeneratedPart(absoluteEpsilon: number = DENORMAL): boolean {
    if (absoluteEpsilon < 0) throw new RangeError("absoluteEpsilon must not be negative");
    const p = this.points, n = p.length;
    for (let i = 0; i < n - 1; i++) {
      const e0 = p[i + 1]!.sub(p[i]!), e1 = p[(i + 2) % n]!.sub(p[i + 1]!), l0 = e0.length();
      if (l0 < absoluteEpsilon) return true;
      if (Math.abs((e0.x / l0) * e1.y - (e0.y / l0) * e1.x) > absoluteEpsilon) return true;
    }
    return false;
  }
  hasDegeneratedPart(absoluteEpsilon: number = DENORMAL): boolean { return this.polygonHasDegeneratedPart(absoluteEpsilon); }
  /**
   * Aardvark.Base's PolygonHasDegeneratedPart(epsilon, out NonDegenerated): the indices of the points that stay
   * when straight runs, repeated points and spikes are left out, and whether there was something to leave out.
   */
  getNonDegeneratedIndices(absoluteEpsilon: number = DENORMAL): { degenerated: boolean; indices: number[] } {
    if (absoluteEpsilon < 0) throw new RangeError("absoluteEpsilon must not be negative");
    const p = this.points, n = p.length, indices = [0];
    let i = 0, degenerated = false;
    while (i < n - 1) {
      let b = p[i + 1]!.sub(p[i]!);
      b = b.div(b.length());
      let j = i + 1;
      let a = p[(j + 1) % n]!.sub(p[j]!);
      while (((Math.abs(b.x * a.y - b.y * a.x) < absoluteEpsilon && a.dot(b) > 0) || p[(j + 1) % n]!.sub(p[i + 1]!).length() < absoluteEpsilon) && j < n - 1) {
        if (p[(j + 1) % n]!.sub(p[i + 1]!).length() < absoluteEpsilon) degenerated = true;
        j++;
        b = p[j]!.sub(p[i]!).normalize();
        a = p[(j + 1) % n]!.sub(p[j]!);
      }
      j--;
      const k = j;
      let v: V2f;
      do {
        j++;
        v = p[(j + 1) % n]!.sub(p[j % n]!);
      } while (j < n && Math.abs(b.x * v.y - b.y * v.x) < absoluteEpsilon && a.dot(b) < 0);
      if (j !== k + 1) degenerated = true;
      indices.push(j);
      i = j;
    }
    return { degenerated, indices };
  }
  /** The polygon without its degenerate parts (Aardvark.Base's HasDegeneratedPart(out Polygon2f)). */
  withoutDegeneratedParts(absoluteEpsilon: number = DENORMAL): Polygon2f {
    return new Polygon2f(this.getNonDegeneratedIndices(absoluteEpsilon).indices.filter((i) => i < this.points.length).map((i) => this.points[i]!));
  }

  /** The polygon without points closer than eps to the one before (and a last one that close to the first). */
  withoutMultiplePoints(eps: number = 1e-5): Polygon2f {
    eps *= eps;
    const p = this.points, n = p.length, out: V2f[] = [p[0]!];
    for (let i = 1; i < n; i++) if (out[out.length - 1]!.distanceSquared(p[i]!) > eps) out.push(p[i]!);
    if (!(out[out.length - 1]!.distanceSquared(p[0]!) > eps)) out.pop();
    return new Polygon2f(out);
  }

  // ---------- convex hull, enclosing box ----------

  /** The indices of the points on the convex hull, counter-clockwise from the leftmost (Aardvark.Base answers with an IndexPolygon2f). */
  computeConvexHullIndexPolygon(): number[] {
    const p = this.points, n = p.length;
    const idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => p[a]!.lexicalCompare(p[b]!));
    const left = (q: V2f, a: V2f, b: V2f) => (q.x - a.x) * (a.y - b.y) + (q.y - a.y) * (b.x - a.x);
    const hull = new Array<number>(n + 1);
    let top = -1, i: number;
    const minMin = 0, xMin = p[idx[0]!]!.x;
    for (i = 1; i < n && p[idx[i]!]!.x === xMin; i++);
    const minMax = i - 1;
    if (minMax === n - 1) {
      // All points on one vertical line.
      hull[++top] = idx[minMin]!;
      if (p[idx[minMax]!]!.y !== p[idx[minMin]!]!.y) hull[++top] = idx[minMax]!;
      return hull.slice(0, top + 1);
    }
    const maxMax = n - 1, xMax = p[idx[maxMax]!]!.x;
    i = n - 2;
    while (i >= 0 && p[idx[i]!]!.x === xMax) i--;
    const maxMin = i + 1;
    // The lower hull, from the lowest of the leftmost to the lowest of the rightmost points.
    hull[++top] = idx[minMin]!;
    i = minMax;
    const lowEnd = p[idx[maxMin]!]!;
    let last = p[hull[top]!]!;
    while (++i <= maxMin) {
      const pi = idx[i]!, q = p[pi]!;
      if (!(left(q, last, lowEnd) >= 0) || i >= maxMin) {
        while (top > 0 && !(left(q, p[hull[top - 1]!]!, p[hull[top]!]!) > 0)) top--;
        hull[++top] = pi;
        last = q;
      }
    }
    if (maxMax !== maxMin) hull[++top] = idx[maxMax]!;
    // The upper hull, back to the highest of the leftmost points.
    const bottom = top;
    i = maxMin;
    const highEnd = p[idx[minMax]!]!;
    last = p[hull[top]!]!;
    while (--i >= minMax) {
      const pi = idx[i]!, q = p[pi]!;
      if (!(left(q, last, highEnd) >= 0) || i <= minMax) {
        while (top > bottom && !(left(q, p[hull[top - 1]!]!, p[hull[top]!]!) > 0)) top--;
        hull[++top] = pi;
        last = q;
      }
    }
    if (minMax !== minMin) top++;
    return hull.slice(0, top);
  }

  /**
   * The rotation that turns a convex polygon so that its axis-aligned box has the smallest area (by rotating
   * calipers); of two boxes equal within epsilon the one closer to the axes.
   */
  computeMinAreaEnclosingBoxRotation(epsilon: number = 1e-4): M22f {
    const polygon = this.withoutMultiplePoints(epsilon), p = polygon.points, n = p.length;
    if (n < 2) return new M22f(1, 0, 0, 1);
    const edges = polygon.getEdgeArray().map((e) => e.normalize());
    // Aardvark.Base's Fun.FastAtan2: an angle-like measure, monotonic in the angle.
    const fastAtan2 = (y: number, x: number): number => {
      const ay = Math.abs(y) + G.TINY;
      const a = x >= 0 ? (Math.PI / 4) * (1 - (x - ay) / (x + ay)) : (Math.PI * 3) / 4 - (Math.PI / 4) * ((x + ay) / (ay - x));
      return y < 0 ? -a : a;
    };
    let i0 = 0, i1 = 0, i2 = 0, i3 = 0, minX = p[0]!.x, minY = p[0]!.y, maxX = p[0]!.x, maxY = p[0]!.y;
    for (let i = 1; i < n; i++) {
      const q = p[i]!;
      if (q.y < minY) { i0 = i; minY = q.y; } else if (q.y > maxY) { i2 = i; maxY = q.y; }
      if (q.x > maxX) { i1 = i; maxX = q.x; } else if (q.x < minX) { i3 = i; minX = q.x; }
    }
    let p0 = p[i0]!, e0 = edges[i0]!, p1 = p[i1]!, e1 = edges[i1]!, p2 = p[i2]!, e2 = edges[i2]!, p3 = p[i3]!, e3 = edges[i3]!;
    const end0 = (i0 + 1) % n, end1 = (i1 + 1) % n, end2 = (i2 + 1) % n, end3 = (i3 + 1) % n;
    let dir = new V2f(1, 0), bestDir = dir, bestArea = 3.4028234663852886e+38, bestValue = 3.4028234663852886e+38;
    for (;;) {
      const a0 = fastAtan2(e0.dot90(dir), e0.dot(dir)), a1 = fastAtan2(e1.dot180(dir), e1.dot90(dir));
      const a2 = fastAtan2(e2.dot270(dir), e2.dot180(dir)), a3 = fastAtan2(e3.dot(dir), e3.dot270(dir));
      const [a01, s01] = a0 < a1 ? [a0, 0] : [a1, 1], [a23, s23] = a2 < a3 ? [a2, 2] : [a3, 3];
      const si = a01 < a23 ? s01 : s23;
      dir = si === 0 ? edges[i0]! : si === 1 ? edges[i1]!.rot270 : si === 2 ? edges[i2]!.rot180 : edges[i3]!.rot90;
      const area = p2.sub(p0).dot90(dir) * p1.sub(p3).dot(dir);
      const value = Math.min(Math.abs(dir.x), Math.abs(dir.y));
      if (area < bestArea - epsilon || (area < bestArea + epsilon && value < bestValue)) { bestArea = area; bestValue = value; bestDir = dir; }
      if (si === 0) { if (++i0 >= n) i0 -= n; if (i0 === end1) break; p0 = p[i0]!; e0 = edges[i0]!; }
      else if (si === 1) { if (++i1 >= n) i1 -= n; if (i1 === end2) break; p1 = p[i1]!; e1 = edges[i1]!; }
      else if (si === 2) { if (++i2 >= n) i2 -= n; if (i2 === end3) break; p2 = p[i2]!; e2 = edges[i2]!; }
      else { if (++i3 >= n) i3 -= n; if (i3 === end0) break; p3 = p[i3]!; e3 = edges[i3]!; }
    }
    return new M22f(bestDir.x, bestDir.y, -bestDir.y, bestDir.x);
  }
  /** The corners (counter-clockwise) of the smallest box, at any angle, around a convex polygon. */
  computeOrientedBoundingBox(): Polygon2f {
    const rot = this.computeMinAreaEnclosingBoxRotation(), back = rot.transpose();
    return new Polygon2f(Box2f.fromPoints(this.points.map((p) => rot.transform(p))).computeCornersCCW().map((p) => back.transform(p)));
  }

  // ---------- clipping, union ----------

  /** A convex polygon cut by a line (by normal and distance): the part on the side its normal points to. */
  convexClipped(line: Plane2f, eps?: number): Polygon2f;
  /** A convex polygon cut by several lines, by the lines of a hull, or by a box (which, as in Aardvark.Base, takes the default eps). */
  convexClipped(lines: Plane2f[] | Hull2f | Box2f, eps?: number): Polygon2f;
  convexClipped(by: Plane2f | Plane2f[] | Hull2f | Box2f, eps: number = 1e-5): Polygon2f {
    if (by instanceof Plane2f) {
      const p = this.points, n = p.length, out: V2f[] = [];
      const first = p[0]!, hFirst = by.height(first);
      if (hFirst >= -eps) out.push(first);
      let prev = first, hPrev = hFirst;
      const cut = (a: V2f, ha: number, b: V2f, hb: number) => { const t = ha / (ha - hb); out.push(new V2f(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)); };
      for (let i = 1; i < n; i++) {
        const q = p[i]!, h = by.height(q);
        if ((hPrev > eps && h < -eps) || (hPrev < -eps && h > eps)) cut(prev, hPrev, q, h);
        if (h >= -eps) out.push(q);
        prev = q; hPrev = h;
      }
      if ((hPrev > eps && hFirst < -eps) || (hPrev < -eps && hFirst > eps)) cut(prev, hPrev, first, hFirst);
      return new Polygon2f(out);
    }
    let lines: Plane2f[];
    if (Array.isArray(by)) lines = by;
    else if (by instanceof Box2f) {
      eps = 1e-5;
      lines = [new Plane2f(new V2f(1, 0), by.min), new Plane2f(new V2f(-1, 0), by.max), new Plane2f(new V2f(0, 1), by.min), new Plane2f(new V2f(0, -1), by.max)];
    } else lines = by.planeArray!;
    let polygon: Polygon2f = this;
    for (const line of lines) {
      polygon = polygon.convexClipped(line, eps);
      if (polygon.pointCount === 0) break;
    }
    return polygon;
  }

  /** The parts of a segment inside this (counter-clockwise) polygon (Aardvark.Base's Line2f.ClipWith). */
  clipLine(line: Line2f): Line2f[] {
    const points: V2f[] = [], entering: boolean[] = [];
    if (G.polygonContains(this.points, line.p0)) { points.push(line.p0); entering.push(true); }
    if (G.polygonContains(this.points, line.p1)) { points.push(line.p1); entering.push(false); }
    const dx = line.p1.x - line.p0.x, dy = line.p1.y - line.p0.y;
    for (const e of this.edgeLines) {
      const p = G.lineIntersectsLine(line.p0, line.p1, e.p0, e.p1);
      if (p === undefined || Number.isNaN(p.x) || Number.isNaN(p.y)) continue;
      const enters = dx * -(e.p1.y - e.p0.y) + dy * (e.p1.x - e.p0.x) > 0;
      let add = true;
      for (let i = 0; i < points.length; i++) {
        if (!G.isTiny(points[i]!.sub(p).length())) continue;
        if (enters !== entering[i]) { points.splice(i, 1); entering.splice(i, 1); }
        add = false;
        break;
      }
      if (add) { points.push(p); entering.push(enters); }
    }
    points.sort((a, b) => a.x * dx + a.y * dy - (b.x * dx + b.y * dy));
    const out: Line2f[] = [];
    for (let i = 0; i < points.length - 1; i += 2) out.push(new Line2f(points[i]!, points[i + 1]!));
    return out;
  }
  /** The part of a segment inside this convex (counter-clockwise) polygon; a segment of NaN when there is none (Aardvark.Base's Line2f.ClipWithConvex). */
  clipLineConvex(line: Line2f): Line2f {
    const in0 = G.polygonContains(this.points, line.p0), in1 = G.polygonContains(this.points, line.p1);
    if (in0 && in1) return line;
    const edges = this.edgeLines;
    if (in0 !== in1) {
      let p: V2f = G.nan2();
      for (const e of edges) { const q = G.lineIntersectsLine(line.p0, line.p1, e.p0, e.p1); p = q ?? G.nan2(); if (q !== undefined) break; }
      return in0 ? new Line2f(line.p0, p) : new Line2f(p, line.p1);
    }
    let a = G.nan2(), b = G.nan2(), count = 0;
    for (const e of edges) {
      const q = G.lineIntersectsLine(line.p0, line.p1, e.p0, e.p1);
      if (q === undefined) continue;
      if (count === 0) a = q; else b = q;
      count++;
    }
    if (count === 2) return (b.x - a.x) * (line.p1.x - line.p0.x) + (b.y - a.y) * (line.p1.y - line.p0.y) > 0 ? new Line2f(a, b) : new Line2f(b, a);
    return new Line2f(G.nan2(), G.nan2());
  }

  /**
   * The overlap of two convex, counter-clockwise polygons, walked along their outlines as Aardvark.Base does.
   * (Aardvark.Base does not return for polygons whose outlines never lead back to a point already found, e.g.
   * disjoint ones; here the walk ends after a bounded number of steps with what it has.)
   */
  clippedByConvex(second: Polygon2f): Polygon2f {
    const loops = [this.getPointArrayWithRepeatedFirstPoint(), second.getPointArrayWithRepeatedFirstPoint()];
    const polys = [this.points, second.points];
    const known: V2f[] = [];
    const closest = (p: V2f) => { let d = 3.4028234663852886e+38; for (const k of known) d = Math.min(d, k.sub(p).length()); return d; };
    // Where the segment p0-p1 crosses the outline `loop` at a point not found yet: the edge index and whether it enters.
    const crossing = (loop: V2f[], p0: V2f, p1: V2f): { enter: boolean; index: number; p: V2f } | undefined => {
      for (let i = 1; i <= loop.length; i++) {
        const a = i < loop.length ? loop[i - 1]! : loop[loop.length - 1]!, b = i < loop.length ? loop[i]! : loop[0]!;
        const p = G.lineIntersectsLine(a, b, p0, p1, false, DENORMAL);
        if (p !== undefined && !G.isTiny(closest(p))) return { enter: G.leftValueOfPos(a, b, p1) >= -DENORMAL, index: i - 1, p };
      }
      return undefined;
    };
    let other = false, cur = 0, oth = 1;
    const limit = 16 * (loops[0]!.length + loops[1]!.length) + 64;
    for (let i = 1, step = 0; i < loops[cur]!.length && step < limit; i = (i + 1) % loops[cur]!.length, step++) {
      if (i < 1) i = 1;
      cur = other ? 1 : 0; oth = other ? 0 : 1;
      const loop = loops[cur]!;
      const hit = crossing(loops[oth]!, loop[i - 1]!, loop[i]!);
      if (hit !== undefined) {
        known.push(hit.p);
        if (hit.enter) {
          let j = i, back = 0;
          while (back < loop.length && G.polygonContains(polys[oth]!, loop[j]!)) { known.push(loop[j]!); j = (j + loop.length - 1) % loop.length; back++; }
          i = back !== 0 ? i + (back - 1) : i - 1;
        } else {
          i = hit.index;
          other = !other;
          cur = other ? 1 : 0; oth = other ? 0 : 1;
        }
      } else if (i < loop.length && G.polygonContains(polys[oth]!, loop[i]!)) {
        if (closest(loop[i]!) < 0.001) break;
        known.push(loop[i]!);
      }
    }
    return new Polygon2f(known);
  }

  /** The overlap of two (counter-clockwise) polygons that need not be convex: of their non-concave parts, joined again. */
  clippedBy(other: Polygon2f, relativeEpsilon: number): Polygon2f[] {
    const parts: Polygon2f[] = [];
    for (const a of this.computeNonConcaveSubPolygons(relativeEpsilon)) for (const b of other.computeNonConcaveSubPolygons(relativeEpsilon)) {
      const clipped = new Polygon2f(a, this.points).clippedByConvex(new Polygon2f(b, other.points));
      if (clipped.pointCount > 0) parts.push(clipped);
    }
    return Polygon2f.unionAll(parts);
  }

  /** The polygons with those that overlap joined into one (Aardvark.Base's Union of a list). */
  static unionAll(polygons: readonly Polygon2f[]): Polygon2f[] {
    if (polygons.length === 0) return [];
    const out = [polygons[0]!];
    for (let i = 1; i < polygons.length; i++) {
      let joined = false;
      for (let j = 0; j < out.length; j++) {
        const u = out[j]!.union(polygons[i]!);
        if (u.length === 1) { out[j] = u[0]!; joined = true; }
      }
      if (!joined) out.push(polygons[i]!);
    }
    return out;
  }

  /**
   * The union of two (counter-clockwise) polygons, walked along their outlines as Aardvark.Base does: one polygon
   * when they overlap (the outer one when one contains the other), else both. (Where Aardvark.Base's walk would
   * not end, it ends here after a bounded number of steps.)
   */
  union(other: Polygon2f): Polygon2f[] {
    const polys: Polygon2f[] = [this, other];
    let cur = 0, oth = 1, found = false, firstHit = G.nan2();
    const list: V2f[] = [];
    // The crossing of start-end with the outline of `poly` closest to start: the edge index and whether it enters.
    const closestIntersection = (poly: Polygon2f, start: V2f, end: V2f): { enter: boolean; index: number; p: V2f } | undefined => {
      let best: { enter: boolean; index: number; p: V2f } | undefined, bestD = 3.4028234663852886e+38;
      const dir = end.sub(start), edges = poly.edgeLines;
      for (let index = 0; index < edges.length; index++) {
        const e = edges[index]!, p = G.lineIntersectsLine(start, end, e.p0, e.p1, false, DENORMAL);
        if (p === undefined) continue;
        const d = p.sub(start).length();
        if (d < bestD) { bestD = d; best = { enter: G.leftValueOfDir(e.p0, e.p1, dir) >= 0, index, p }; }
        else if (best === undefined) best = { enter: false, index: -1, p: G.nan2() };
      }
      return best;
    };
    const limit = 16 * (this.pointCount + other.pointCount) + 64;
    for (let i = 0, step = 0; step < limit; i = (i + 1) % polys[cur]!.pointCount, step++) {
      const a = polys[cur]!.points, b = polys[oth]!.points, na = a.length, nb = b.length;
      const start = a[(i + na - 1) % na]!, end = a[i]!;
      const hit = closestIntersection(polys[oth]!, start, end);
      if (hit !== undefined) {
        if (!found) { found = true; firstHit = hit.p; }
        else if (hit.p.sub(firstHit).length() < 0.001) break;
        list.push(hit.p);
        if (hit.enter) {
          let k = hit.index, guard = 0;
          while (guard++ < nb && b[(k + 1) % nb]!.sub(hit.p).length() < 0.001) k = (k + 1) % nb;
          if (!G.polygonContains(a, b[(k + 1) % nb]!)) { list.push(b[(k + 1) % nb]!); k = (k + 1) % nb; }
          i = k;
          cur = cur !== 1 ? 1 : 0; oth = cur !== 1 ? 1 : 0;
        } else if (!G.polygonContains(b, a[i]!)) list.push(a[i]!);
      } else {
        if (i === na - 1 && !found) break;
        if (!G.polygonContains(b, end) && found) list.push(end);
      }
    }
    if (found) return [new Polygon2f(list)];
    if (G.polygonContains(this.points, other.points[0]!)) return [this];
    if (G.polygonContains(other.points, this.points[0]!)) return [other];
    return [this, other];
  }

  /**
   * The polygon cut into parts without concave corners (within the epsilon), each as the indices of its points
   * (Aardvark.Base's ComputeNonConcaveSubPolygons); a degenerate rest that cannot be cut is left out.
   */
  computeNonConcaveSubPolygons(absoluteEpsilon: number): number[][] {
    const poly = this.points, out: number[][] = [];
    const height = (a: V2f, b: V2f, p: V2f): number => {
      // The height of p above the line from a to b (Line2f.Plane2f normalized): positive to its left.
      const nx = -(b.y - a.y), ny = b.x - a.x, l = Math.sqrt(nx * nx + ny * ny);
      return (nx * (p.x - a.x) + ny * (p.y - a.y)) / l;
    };
    let indices = Array.from({ length: poly.length }, (_, i) => i);
    // One part cut off `indices`, which shrink to the rest; undefined when no part can be found.
    const cutOne = (): number[] | undefined => {
      const count = indices.length;
      if (count <= 3) { const all = indices; indices = []; return all; }
      const next = (i: number) => (i + 1) % count, prev = (i: number) => (i + count - 1) % count;
      for (let s = 0; s < count; s++) {
        let b = s, e = s;
        let pb = poly[indices[b]!]!, pe = poly[indices[e]!]!, pbNext = poly[indices[next(b)]!]!, pePrev = poly[indices[prev(b)]!]!;
        let size = 1, forward = true, tries = 0, lastGrown = 0;
        while (tries - lastGrown < 3) {
          const stepOf = forward ? next : prev, stop = forward ? b : e, cand = forward ? next(e) : prev(b);
          if (cand === stop) { const all = indices; indices = []; return all; }
          const pc = poly[indices[cand]!]!;
          if (height(pePrev, pe, pc) >= -absoluteEpsilon && height(pbNext, pb, pc) <= absoluteEpsilon) {
            let free = true;
            if (b !== e) {
              // No other point may lie inside the triangle the new point adds.
              for (let k = stepOf(cand); k !== stop; k = stepOf(k)) {
                const q = poly[indices[k]!]!;
                if (height(pb, pe, q) > -absoluteEpsilon && height(pe, pc, q) >= absoluteEpsilon && height(pc, pb, q) >= absoluteEpsilon) { free = false; break; }
              }
            }
            if (free) {
              if (forward) { e = cand; pePrev = pe; pe = pc; } else { b = cand; pbNext = pb; pb = pc; }
              lastGrown = tries;
              size++;
            }
          }
          tries++;
          forward = !forward;
        }
        if (size >= 3) {
          const part = new Array<number>(size);
          for (let k = 0, i = b; k < size; k++, i = next(i)) part[k] = indices[i]!;
          const restSize = 2 + count - size, rest = new Array<number>(restSize);
          for (let k = 0, i = e; k < restSize; k++, i = next(i)) rest[k] = indices[i]!;
          indices = rest;
          return part;
        }
      }
      return undefined;
    };
    while (indices.length !== 0) {
      const part = cutOne();
      if (part === undefined) break;
      if (part.length >= 3) out.push(part);
    }
    return out;
  }

  // ---------- scaling, transforming ----------

  /** All points scaled about the origin, or about a center: (scale), (center, scale); the scale a number or one per axis. */
  scaled(scale: number | V2f): Polygon2f;
  scaled(center: V2f, scale: number | V2f): Polygon2f;
  scaled(a: number | V2f, b?: number | V2f): Polygon2f {
    const center = b === undefined ? undefined : (a as V2f), scale = b === undefined ? a : b;
    return new Polygon2f(this.points.map((p) => G.scalePoint(p, center, scale)));
  }
  scaledAboutVertexCentroid(scale: number | V2f): Polygon2f { return this.scaled(this.computeVertexCentroid(), scale); }

  /**
   * All points under a transform: a Trafo2f, M33f, M22f, Euclidean2f, Similarity2f, Affine2f, Shift2f, Rot2f or
   * Scale2f. Under an M44f the points (x, y, 0), as a Polygon3f.
   */
  transformed(t: Trafo2f | G.Transform2): Polygon2f;
  transformed(t: M44f): Polygon3f;
  transformed(t: Trafo2f | G.Transform2 | M44f): Polygon2f | Polygon3f {
    if (t instanceof M44f) {
      const m = t._data;
      return new Polygon3f(this.points.map((p) => new V3f(m[0]! * p.x + m[1]! * p.y + m[3]!, m[4]! * p.x + m[5]! * p.y + m[7]!, m[8]! * p.x + m[9]! * p.y + m[11]!)));
    }
    return new Polygon2f(this.points.map((p) => G.xformPos(t, p)));
  }
  /** All points under the inverse of a Euclidean2f, Similarity2f, Shift2f, Rot2f or Scale2f (or Trafo2f). */
  invTransformed(t: G.InvTransform2): Polygon2f { return new Polygon2f(this.points.map((p) => G.invXformPos(t, p))); }

  // ---------- equality ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Polygon2f)) return false;
    if (this.points.length !== other.points.length) return false;
    for (let i = 0; i < this.points.length; i++) {
      if (!this.points[i]!.equals(other.points[i]!)) return false;
    }
    return true;
  }

  approxEqual(other: Polygon2f, eps: number): boolean {
    if (this.points.length !== other.points.length) return false;
    for (let i = 0; i < this.points.length; i++) {
      if (!this.points[i]!.approxEqual(other.points[i]!, eps)) return false;
    }
    return true;
  }
  approximateEquals(other: Polygon2f, tolerance: number = G.TINY): boolean { return this.approxEqual(other, tolerance); }

  getHashCode(): number {
    let h = 0;
    for (const p of this.points) h = combineHash(h, p.getHashCode());
    return h;
  }

  toString(): string {
    return `Polygon2f([${this.points.map(p => p.toString()).join(", ")}])`;
  }
}
