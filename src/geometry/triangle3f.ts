// Do not edit; generated from src/geometry/triangle3d.ts by tools/mirror/gen-float.mjs.
// Triangle3f — three vertices P0, P1, P2 in 3D.

import { V3f } from "../vector/v3f.js";
import { Box3f } from "../box/box3f.js";
import { Line3f } from "./line3f.js";
import { V2f } from "../vector/v2f.js";
import { Ray3f } from "./ray3f.js";
import { Plane3f } from "./plane3f.js";
import { Sphere3f } from "./sphere3f.js";
import { Triangle2f } from "./triangle2f.js";
import { combineHash } from "../internal/hash.js";
import { TINY, MAX, rayTriangleT, transformPos, invTransformPos, boxOfPoints, unit, type Transform3f, type InvertibleTransform3f } from "./support3f.js";

export class Triangle3f {
  p0: V3f;
  p1: V3f;
  p2: V3f;

  /** From its three corners, or from the first three of a sequence of points. */
  constructor(p0: V3f, p1: V3f, p2: V3f);
  constructor(points: Iterable<V3f>);
  constructor(a: V3f | Iterable<V3f>, b?: V3f, c?: V3f) {
    if (b === undefined) { const pa = Array.from(a as Iterable<V3f>); this.p0 = pa[0]!; this.p1 = pa[1]!; this.p2 = pa[2]!; }
    else { this.p0 = a as V3f; this.p1 = b; this.p2 = c!; }
  }

  // ── Aardvark.Base's Triangle3f ──

  get isValid(): boolean { return true; }
  get isInvalid(): boolean { return false; }
  get pointCount(): number { return 3; }
  get points(): V3f[] { return [this.p0, this.p1, this.p2]; }
  getPointArray(): V3f[] { return [this.p0, this.p1, this.p2]; }
  /** The point at an index. */
  getPoint(index: number): V3f { if (index < 0 || index > 2) throw new RangeError("point index"); return this.points[index]!; }

  get edge01(): V3f { return this.p1.sub(this.p0); }
  get edge02(): V3f { return this.p2.sub(this.p0); }
  get edge12(): V3f { return this.p2.sub(this.p1); }
  get edge10(): V3f { return this.p0.sub(this.p1); }
  get edge20(): V3f { return this.p0.sub(this.p2); }
  get edge21(): V3f { return this.p1.sub(this.p2); }
  get line01(): Line3f { return new Line3f(this.p0, this.p1); }
  get line02(): Line3f { return new Line3f(this.p0, this.p2); }
  get line12(): Line3f { return new Line3f(this.p1, this.p2); }
  get line10(): Line3f { return new Line3f(this.p1, this.p0); }
  get line20(): Line3f { return new Line3f(this.p2, this.p0); }
  get line21(): Line3f { return new Line3f(this.p2, this.p1); }
  /** The edges around the triangle: P0 to P1, P1 to P2, P2 to P0. */
  get edges(): V3f[] { return [this.edge01, this.edge12, this.edge20]; }
  get edgeArray(): V3f[] { return this.edges; }
  get edgeLines(): Line3f[] { return [this.line01, this.line12, this.line20]; }
  get edgeLineArray(): Line3f[] { return this.edgeLines; }
  getEdge(index: number): V3f { if (index < 0 || index > 2) throw new RangeError("edge index"); return this.edges[index]!; }
  getEdgeLine(index: number): Line3f { if (index < 0 || index > 2) throw new RangeError("edge index"); return this.edgeLines[index]!; }

  get reversed(): Triangle3f { return new Triangle3f(this.p2, this.p1, this.p0); }
  copy(pointCopyFun: (p: V3f) => V3f): Triangle3f { return new Triangle3f(pointCopyFun(this.p0), pointCopyFun(this.p1), pointCopyFun(this.p2)); }
  toTriangle2f(pointCopyFun: (p: V3f) => V2f): Triangle2f { return new Triangle2f(pointCopyFun(this.p0), pointCopyFun(this.p1), pointCopyFun(this.p2)); }
  get boundingBox3f(): Box3f { return boxOfPoints(this.p0, this.p1, this.p2); }
  computeCentroid(): V3f { return this.p0.add(this.p1).add(this.p2).mul(1 / 3); }
  /** The triangle has no area: the cross product of two edges is tiny. */
  get isDegenerated(): boolean { return this.edge01.cross(this.edge02).allTiny(); }
  /** The plane of the triangle, its normal by the right-hand rule on (p1 - p0, p2 - p0). */
  get plane(): Plane3f { return new Plane3f(unit(this.edge01.cross(this.edge02)), this.p0); }

  /** The smallest sphere around the triangle; invalid for a triangle without area. */
  get boundingSphere3f(): Sphere3f {
    const edge01 = this.edge01, edge02 = this.edge02;
    const dot0101 = edge01.dot(edge01), dot0102 = edge01.dot(edge02), dot0202 = edge02.dot(edge02);
    const d = 2 * (dot0101 * dot0202 - dot0102 * dot0102);
    if (Math.abs(d) <= 1e-5) return Sphere3f.invalid;
    const s = (dot0101 * dot0202 - dot0202 * dot0102) / d;
    const t = (dot0202 * dot0101 - dot0101 * dot0102) / d;
    let p = this.p0, center: V3f;
    if (s <= 0) center = this.p0.add(this.p2).mul(0.5);
    else if (t <= 0) center = this.p0.add(this.p1).mul(0.5);
    else if (s + t >= 1) { center = this.p1.add(this.p2).mul(0.5); p = this.p1; }
    else center = this.p0.add(edge01.mul(s)).add(edge02.mul(t));
    return new Sphere3f(center, center.sub(p).length());
  }

  approximateEquals(other: Triangle3f, tolerance: number = TINY): boolean {
    return this.p0.approximateEquals(other.p0, tolerance) && this.p1.approximateEquals(other.p1, tolerance) && this.p2.approximateEquals(other.p2, tolerance);
  }

  /** The corners times a factor (a number or one per axis); with a center first: scaled about that center. */
  scaled(scale: number | V3f): Triangle3f;
  scaled(center: V3f, scale: number | V3f): Triangle3f;
  scaled(a: number | V3f, b?: number | V3f): Triangle3f {
    if (b === undefined) return this.copy((p) => p.mul(a));
    const center = a as V3f;
    return this.copy((p) => center.add(p.sub(center).mul(b)));
  }
  scaledAboutCentroid(scale: number | V3f): Triangle3f { return this.scaled(this.computeCentroid(), scale); }

  /** The corners under the inverse of a transformation. */
  invTransformed(t: InvertibleTransform3f): Triangle3f { return this.copy((p) => invTransformPos(t, p)); }

  /** The point of the triangle closest to a point. */
  getClosestPointOn(query: V3f): V3f { return query.getClosestPointOnTriangle(this.p0, this.p1, this.p2); }
  getMinimalDistanceTo(point: V3f): number { return Math.fround(point.getClosestPointOnTriangle(this.p0, this.p1, this.p2).sub(point).length()); }

  /** Whether the segment p0-p1 passes through the triangle (at a parameter in [0, 1)). */
  intersectsLine(p0: V3f, p1: V3f): boolean { return !Number.isNaN(rayTriangleT(p0, p1.sub(p0), this.p0, this.edge01, this.edge02, 0, 1)); }
  /** Where the segment p0-p1 passes through the triangle; undefined when it does not. */
  intersectsLineAt(p0: V3f, p1: V3f): V3f | undefined {
    const dir = p1.sub(p0);
    const t = rayTriangleT(p0, dir, this.p0, this.edge01, this.edge02, 0, 1);
    return Number.isNaN(t) ? undefined : p0.add(dir.mul(t));
  }
  /** The ray parameter in [tmin, tmax) at which a ray meets the triangle; undefined when it does not. */
  intersectsAt(ray: Ray3f, tmin: number = -MAX, tmax: number = MAX): number | undefined {
    const t = rayTriangleT(ray.origin, ray.direction, this.p0, this.edge01, this.edge02, tmin, tmax);
    return Number.isNaN(t) ? undefined : t;
  }

  /** Twice the signed area divided by 2 — i.e. unsigned area. */
  area(): number {
    return Math.fround(this.p1.sub(this.p0).cross(this.p2.sub(this.p0)).length() * 0.5);
  }

  /** Unit normal of the triangle, by right-hand rule on (p1-p0, p2-p0). */
  normal(): V3f {
    return this.p1.sub(this.p0).cross(this.p2.sub(this.p0)).normalize();
  }

  centroid(): V3f {
    return this.p0.add(this.p1).add(this.p2).mul(1 / 3);
  }

  /**
   * Barycentric coordinates `(u, v, w)` with `p ≈ u·P0 + v·P1 + w·P2`.
   * `p` is first projected onto the triangle's plane, so off-plane
   * inputs return barycentrics for the projection.
   */
  barycentric(p: V3f): V3f {
    const v0 = this.p1.sub(this.p0);
    const v1 = this.p2.sub(this.p0);
    const v2 = p.sub(this.p0);
    const d00 = v0.dot(v0);
    const d01 = v0.dot(v1);
    const d11 = v1.dot(v1);
    const d20 = v2.dot(v0);
    const d21 = v2.dot(v1);
    const denom = d00 * d11 - d01 * d01;
    if (denom === 0) return new V3f(NaN, NaN, NaN);
    const v = (d11 * d20 - d01 * d21) / denom;
    const w = (d00 * d21 - d01 * d20) / denom;
    const u = 1 - v - w;
    return new V3f(u, v, w);
  }

  /** True iff the projection of `p` onto the plane lies inside the triangle. */
  contains(p: V3f): boolean {
    const b = this.barycentric(p);
    return b.x >= 0 && b.y >= 0 && b.z >= 0;
  }

  closestPoint(p: V3f): V3f {
    // clamp barycentric to triangle
    const b = this.barycentric(p);
    const u = Math.max(0, b.x), v = Math.max(0, b.y), w = Math.max(0, b.z);
    const s = u + v + w;
    if (s === 0) return this.p0;
    const inv = 1 / s;
    return this.p0.mul(u * inv).add(this.p1.mul(v * inv)).add(this.p2.mul(w * inv));
  }

  distance(p: V3f): number {
    return Math.fround(p.sub(this.closestPoint(p)).length());
  }

  /**
   * SAT-based triangle-AABB overlap (Akenine-Möller, "Fast 3D
   * Triangle-Box Overlap Testing"). 13 separating-axis tests:
   * 3 box face normals, 1 triangle normal, 9 edge cross-products.
   */
  intersectsBox(box: Box3f): boolean {
    const c = box.center();
    const e = box.size().mul(0.5);
    // translate triangle so box is centered at origin
    const v0 = this.p0.sub(c);
    const v1 = this.p1.sub(c);
    const v2 = this.p2.sub(c);
    // edges
    const f0 = v1.sub(v0);
    const f1 = v2.sub(v1);
    const f2 = v0.sub(v2);

    const axisTest = (ax: number, ay: number, az: number, fx: number, fy: number, fz: number): boolean => {
      // axis = (ax, ay, az) (already a cross product result)
      const p0 = v0.x * ax + v0.y * ay + v0.z * az;
      const p1 = v1.x * ax + v1.y * ay + v1.z * az;
      const p2 = v2.x * ax + v2.y * ay + v2.z * az;
      const r = e.x * Math.abs(fx) + e.y * Math.abs(fy) + e.z * Math.abs(fz);
      const mn = Math.min(p0, p1, p2);
      const mx = Math.max(p0, p1, p2);
      return !(mn > r || mx < -r);
    };

    // 9 edge cross-products: u_i × f_j, where u_0 = (1,0,0), etc.
    // axis = (0, -fz, fy), components for r are derived from box axes.
    // For axis u0 × f: (0, -fz, fy)
    if (!axisTest(0, -f0.z, f0.y, 0, f0.z, f0.y)) return false;
    if (!axisTest(0, -f1.z, f1.y, 0, f1.z, f1.y)) return false;
    if (!axisTest(0, -f2.z, f2.y, 0, f2.z, f2.y)) return false;
    // u1 × f: (fz, 0, -fx)
    if (!axisTest(f0.z, 0, -f0.x, f0.z, 0, f0.x)) return false;
    if (!axisTest(f1.z, 0, -f1.x, f1.z, 0, f1.x)) return false;
    if (!axisTest(f2.z, 0, -f2.x, f2.z, 0, f2.x)) return false;
    // u2 × f: (-fy, fx, 0)
    if (!axisTest(-f0.y, f0.x, 0, f0.y, f0.x, 0)) return false;
    if (!axisTest(-f1.y, f1.x, 0, f1.y, f1.x, 0)) return false;
    if (!axisTest(-f2.y, f2.x, 0, f2.y, f2.x, 0)) return false;

    // 3 box face normals: bounds of triangle along x, y, z must overlap [-e, e].
    if (Math.min(v0.x, v1.x, v2.x) > e.x || Math.max(v0.x, v1.x, v2.x) < -e.x) return false;
    if (Math.min(v0.y, v1.y, v2.y) > e.y || Math.max(v0.y, v1.y, v2.y) < -e.y) return false;
    if (Math.min(v0.z, v1.z, v2.z) > e.z || Math.max(v0.z, v1.z, v2.z) < -e.z) return false;

    // triangle normal axis
    const n = f0.cross(f1);
    const d = n.dot(v0);
    const r = e.x * Math.abs(n.x) + e.y * Math.abs(n.y) + e.z * Math.abs(n.z);
    if (Math.abs(d) > r) return false;

    return true;
  }

  /**
   * Triangle-triangle overlap (Möller's tri-tri test). Returns true if
   * the closed triangles share at least one point. Coplanar pairs are
   * resolved by reduction to 2D edge/contains tests.
   */
  intersects(other: Triangle3f): boolean;
  /** Whether a segment passes through the triangle. */
  intersects(line: Line3f): boolean;
  /** Whether a ray (its whole line, or its part with a parameter in [tmin, tmax)) meets the triangle. */
  intersects(ray: Ray3f, tmin?: number, tmax?: number): boolean;
  intersects(other: Triangle3f | Line3f | Ray3f, tmin: number = -MAX, tmax: number = MAX): boolean {
    if (other instanceof Line3f) return this.intersectsLine(other.p0, other.p1);
    if (other instanceof Ray3f) return this.intersectsAt(other, tmin, tmax) !== undefined;
    return triTriIntersect(this, other, false) !== null;
  }

  /**
   * Returns the line segment along which two triangles overlap, or
   * undefined when they are disjoint or only share a single point.
   * For coplanar / partial overlaps, returns the chord across the
   * overlap region as an `(a, b)` segment.
   */
  intersection(other: Triangle3f): Line3f | undefined {
    const seg = triTriIntersect(this, other, true);
    if (seg === null) return undefined;
    if (seg === "point") return undefined;
    if (seg.a.approxEqual(seg.b, 1e-6)) return undefined;
    return new Line3f(seg.a, seg.b);
  }

  /** The corners under a transformation (a Trafo3f applies its forward matrix). */
  transformed(t: Transform3f): Triangle3f { return this.copy((p) => transformPos(t, p)); }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Triangle3f)) return false;
    return this.p0.equals(other.p0) && this.p1.equals(other.p1) && this.p2.equals(other.p2);
  }

  approxEqual(other: Triangle3f, eps: number): boolean {
    return this.p0.approxEqual(other.p0, eps) && this.p1.approxEqual(other.p1, eps) && this.p2.approxEqual(other.p2, eps);
  }

  getHashCode(): number {
    return combineHash(combineHash(this.p0.getHashCode(), this.p1.getHashCode()), this.p2.getHashCode());
  }

  toString(): string {
    return `Triangle3f(${this.p0.toString()}, ${this.p1.toString()}, ${this.p2.toString()})`;
  }
}

// ---------------------------------------------------------------------------
// Möller "A Fast Triangle-Triangle Intersection Test" — minimal port.
// Returns either a segment {a,b}, the literal "point" for 1-point contacts,
// or null for disjoint pairs. The coplanar case is handled by 2D edge
// crossings + point-in-triangle tests.
// ---------------------------------------------------------------------------

type TriSeg = { a: V3f; b: V3f } | "point" | null;

function triTriIntersect(t1: Triangle3f, t2: Triangle3f, _wantSegment: boolean): TriSeg {
  const EPS = 1e-5;
  // Compute plane of t1
  const e1a = t1.p1.sub(t1.p0);
  const e1b = t1.p2.sub(t1.p0);
  const n1 = e1a.cross(e1b);
  const d1 = -n1.dot(t1.p0);
  // distances of t2 vertices to plane of t1
  let du0 = n1.dot(t2.p0) + d1;
  let du1 = n1.dot(t2.p1) + d1;
  let du2 = n1.dot(t2.p2) + d1;
  if (Math.abs(du0) < EPS) du0 = 0;
  if (Math.abs(du1) < EPS) du1 = 0;
  if (Math.abs(du2) < EPS) du2 = 0;
  const du0du1 = du0 * du1;
  const du0du2 = du0 * du2;
  if (du0du1 > 0 && du0du2 > 0) return null;

  const e2a = t2.p1.sub(t2.p0);
  const e2b = t2.p2.sub(t2.p0);
  const n2 = e2a.cross(e2b);
  const d2 = -n2.dot(t2.p0);
  let dv0 = n2.dot(t1.p0) + d2;
  let dv1 = n2.dot(t1.p1) + d2;
  let dv2 = n2.dot(t1.p2) + d2;
  if (Math.abs(dv0) < EPS) dv0 = 0;
  if (Math.abs(dv1) < EPS) dv1 = 0;
  if (Math.abs(dv2) < EPS) dv2 = 0;
  const dv0dv1 = dv0 * dv1;
  const dv0dv2 = dv0 * dv2;
  if (dv0dv1 > 0 && dv0dv2 > 0) return null;

  // Direction of intersection line of the two planes
  const D = n1.cross(n2);
  const dls = D.lengthSquared();
  if (dls < EPS) {
    // Coplanar: test in 2D by projecting along the dominant axis of n1.
    if (dv0 !== 0 || dv1 !== 0 || dv2 !== 0) return null; // parallel but offset
    return coplanarTriTri(t1, t2, n1);
  }

  // pick largest |D| component for projection
  const ax = Math.abs(D.x), ay = Math.abs(D.y), az = Math.abs(D.z);
  let idx = 0;
  if (ay > ax && ay >= az) idx = 1;
  else if (az > ax && az > ay) idx = 2;
  const proj = (p: V3f): number => idx === 0 ? p.x : idx === 1 ? p.y : p.z;
  const vp0 = proj(t1.p0), vp1 = proj(t1.p1), vp2 = proj(t1.p2);
  const up0 = proj(t2.p0), up1 = proj(t2.p1), up2 = proj(t2.p2);

  const isect = (vv0: number, vv1: number, vv2: number, d0: number, d1_: number, d2_: number,
                 P0: V3f, P1: V3f, P2: V3f): [number, number, V3f, V3f] | null => {
    // Two of d0,d1_,d2_ have the same sign; isolate the odd one as the apex.
    let a0: number, b0: number, c0: number;
    let A: V3f, B: V3f, C: V3f;
    if (d0 * d1_ > 0) { a0 = vv2; b0 = vv0; c0 = vv1; A = P2; B = P0; C = P1; }
    else if (d0 * d2_ > 0) { a0 = vv1; b0 = vv0; c0 = vv2; A = P1; B = P0; C = P2; }
    else if (d1_ * d2_ > 0 || d0 !== 0) { a0 = vv0; b0 = vv1; c0 = vv2; A = P0; B = P1; C = P2; }
    else if (d1_ !== 0) { a0 = vv1; b0 = vv0; c0 = vv2; A = P1; B = P0; C = P2; }
    else if (d2_ !== 0) { a0 = vv2; b0 = vv0; c0 = vv1; A = P2; B = P0; C = P1; }
    else {
      // all zero — coplanar handled earlier
      return null;
    }
    // re-fetch the corresponding distances after relabeling
    const dA = (A === P0 ? d0 : A === P1 ? d1_ : d2_);
    const dB = (B === P0 ? d0 : B === P1 ? d1_ : d2_);
    const dC = (C === P0 ? d0 : C === P1 ? d1_ : d2_);
    const tB = a0 + (b0 - a0) * dA / (dA - dB);
    const tC = a0 + (c0 - a0) * dA / (dA - dC);
    const PB = A.add(B.sub(A).mul(dA / (dA - dB)));
    const PC = A.add(C.sub(A).mul(dA / (dA - dC)));
    return [tB, tC, PB, PC];
  };

  const r1 = isect(vp0, vp1, vp2, dv0, dv1, dv2, t1.p0, t1.p1, t1.p2);
  const r2 = isect(up0, up1, up2, du0, du1, du2, t2.p0, t2.p1, t2.p2);
  if (!r1 || !r2) return null;
  let [a1, b1, A1, B1] = r1;
  let [a2, b2, A2, B2] = r2;
  if (a1 > b1) { [a1, b1] = [b1, a1]; [A1, B1] = [B1, A1]; }
  if (a2 > b2) { [a2, b2] = [b2, a2]; [A2, B2] = [B2, A2]; }
  if (b1 < a2 || b2 < a1) return null;
  // overlap interval: [max(a1,a2), min(b1,b2)] on the common line
  const lo = Math.max(a1, a2);
  const hi = Math.min(b1, b2);
  // Pick endpoints in 3D corresponding to lo and hi.
  const pickPoint = (val: number, aV: number, bV: number, A: V3f, B: V3f): V3f => {
    if (Math.abs(bV - aV) < EPS) return A;
    const t = (val - aV) / (bV - aV);
    return A.add(B.sub(A).mul(t));
  };
  const p = pickPoint(lo, a1, b1, A1, B1);
  const q = pickPoint(hi, a1, b1, A1, B1);
  if (Math.abs(hi - lo) < EPS) return "point";
  return { a: p, b: q };
}

function coplanarTriTri(t1: Triangle3f, t2: Triangle3f, n: V3f): TriSeg {
  // Project onto the dominant plane.
  const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
  let i0 = 0, i1 = 1;
  if (ax >= ay && ax >= az) { i0 = 1; i1 = 2; }
  else if (ay >= az) { i0 = 0; i1 = 2; }
  else { i0 = 0; i1 = 1; }
  const pick = (p: V3f, k: number): number => k === 0 ? p.x : k === 1 ? p.y : p.z;
  const c2 = (p: V3f): [number, number] => [pick(p, i0), pick(p, i1)];
  const A = [c2(t1.p0), c2(t1.p1), c2(t1.p2)];
  const B = [c2(t2.p0), c2(t2.p1), c2(t2.p2)];
  const sign = (px: number, py: number, ax_: number, ay_: number, bx: number, by: number): number =>
    (px - bx) * (ay_ - by) - (ax_ - bx) * (py - by);
  const inTri = (P: [number, number], T: [number, number][]): boolean => {
    const d1 = sign(P[0], P[1], T[0]![0], T[0]![1], T[1]![0], T[1]![1]);
    const d2 = sign(P[0], P[1], T[1]![0], T[1]![1], T[2]![0], T[2]![1]);
    const d3 = sign(P[0], P[1], T[2]![0], T[2]![1], T[0]![0], T[0]![1]);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  };
  for (let i = 0; i < 3; i++) if (inTri(A[i]!, B)) return { a: i === 0 ? t1.p0 : i === 1 ? t1.p1 : t1.p2, b: i === 0 ? t1.p0 : i === 1 ? t1.p1 : t1.p2 };
  for (let i = 0; i < 3; i++) if (inTri(B[i]!, A)) return { a: i === 0 ? t2.p0 : i === 1 ? t2.p1 : t2.p2, b: i === 0 ? t2.p0 : i === 1 ? t2.p1 : t2.p2 };
  // Edge-edge crossings
  for (let i = 0; i < 3; i++) {
    const a1 = A[i]!, a2 = A[(i + 1) % 3]!;
    for (let j = 0; j < 3; j++) {
      const b1 = B[j]!, b2 = B[(j + 1) % 3]!;
      const r = (a2[0] - a1[0]); const s_ = (a2[1] - a1[1]);
      const u = (b2[0] - b1[0]); const v = (b2[1] - b1[1]);
      const denom = r * v - s_ * u;
      if (denom === 0) continue;
      const tt = ((b1[0] - a1[0]) * v - (b1[1] - a1[1]) * u) / denom;
      const uu = ((b1[0] - a1[0]) * s_ - (b1[1] - a1[1]) * r) / denom;
      if (tt >= 0 && tt <= 1 && uu >= 0 && uu <= 1) {
        // Lift back to 3D using parameter tt on edge (i) of t1
        const p1 = i === 0 ? t1.p0 : i === 1 ? t1.p1 : t1.p2;
        const p2 = i === 0 ? t1.p1 : i === 1 ? t1.p2 : t1.p0;
        const pt = p1.add(p2.sub(p1).mul(tt));
        return { a: pt, b: pt };
      }
    }
  }
  return null;
}
