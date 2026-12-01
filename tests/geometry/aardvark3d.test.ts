// The members of the 3D geometry classes that tests/mirror has no sample calls for (Polygon3d, Capsule3d, Ellipse3d,
// Torus3d) and the ones that give what Aardvark.Base returns through an out parameter: checked against values
// worked out by hand.
import { describe, it, expect } from "vitest";
import {
  V3d, V2d, Box3d, Ray3d, Line3d, Plane3d, Triangle3d, Quad3d, Cylinder3d, Polygon3d, Capsule3d, Ellipse3d, Torus3d, Hull3d,
} from "../../src/index.js";

const v = (x: number, y: number, z: number = 0) => new V3d(x, y, z);
const close = (a: V3d, b: V3d, eps = 1e-12) => expect(a.sub(b).length()).toBeLessThan(eps);
const square = () => new Polygon3d([v(0, 0), v(1, 0), v(1, 1), v(0, 1)]);
// An L: the unit square at the origin with one more to its right and one above it.
const ell = () => new Polygon3d([v(0, 0), v(2, 0), v(2, 1), v(1, 1), v(1, 2), v(0, 2)]);

describe("Polygon3d", () => {
  it("is made from points, a count, indices, a function, a triangle, a quad", () => {
    const pts = [v(0, 0), v(1, 0), v(1, 1), v(0, 1)];
    expect(new Polygon3d(pts).pointCount).toBe(4);
    expect(new Polygon3d(pts, 3).pointCount).toBe(3);
    expect(new Polygon3d([3, 1], pts).getPointArray()).toEqual([pts[3], pts[1]]);
    expect(new Polygon3d(3, (i) => v(i, 0)).getPoint(2).x).toBe(2);
    expect(new Polygon3d(new Triangle3d(pts[0]!, pts[1]!, pts[2]!)).pointCount).toBe(3);
    expect(new Polygon3d(new Quad3d(pts[0]!, pts[1]!, pts[2]!, pts[3]!)).pointCount).toBe(4);
    expect(new Polygon3d(pts, 1, 2).getPointArray()).toEqual([pts[1], pts[2]]);
    expect(() => new Polygon3d(pts, 5)).toThrow();
    expect(Polygon3d.invalid.isInvalid).toBe(true);
    expect(new Polygon3d(pts).isValid).toBe(true);
  });

  it("measures a square", () => {
    const p = square();
    expect(p.computeArea()).toBeCloseTo(1, 12);
    close(p.computeNormal(), v(0, 0, 1));
    close(p.computeCentroid(), v(0.5, 0.5));
    close(p.computeVertexCentroid(), v(0.5, 0.5));
    expect(p.computePerimeter()).toBeCloseTo(4, 12);
    close(p.edge(3), v(0, -1));
    close(p.edgeLine(3).p1, v(0, 0));
    expect(p.getEdgeArray().length).toBe(4);
    close(p.reversed.getPoint(0), v(0, 1));
    close(p.reversed.computeNormal(), v(0, 0, -1));
    expect(p.getPlane3d().height(v(3, 4, 5))).toBeCloseTo(5, 12);
    expect(p.computePlane3d().distance).toBeCloseTo(0, 12);
    expect(p.getPointArrayWithRepeatedFirstPoint().length).toBe(5);
    expect(p.repairIndex(-1)).toBe(3);
    expect(p.repairIndex(5)).toBe(1);
    const b = p.boundingBox3d;
    close(b.min, v(0, 0)); close(b.max, v(1, 1));
  });

  it("reverses in place", () => {
    const p = square();
    p.reverse();
    close(p.getPoint(0), v(0, 1));
  });

  it("centroid of an L by area, not by vertices", () => {
    // Three unit squares at (0.5, 0.5), (1.5, 0.5), (0.5, 1.5).
    close(ell().computeCentroid(), v(2.5 / 3, 2.5 / 3));
    expect(ell().computeArea()).toBeCloseTo(3, 12);
  });

  it("triangulates a concave polygon", () => {
    const p = ell(), pts = p.getPointArray();
    const tris = p.computeTriangulationOfConcavePolygon(1e-9);
    expect(tris.length).toBe(3 * (p.pointCount - 2));
    let area = 0;
    for (let i = 0; i < tris.length; i += 3) {
      // Signed: Aardvark.Base's triangulation of this L holds a triangle that runs the other way round.
      const n = pts[tris[i + 1]!]!.sub(pts[tris[i]!]!).cross(pts[tris[i + 2]!]!.sub(pts[tris[i]!]!));
      area += 0.5 * n.z;
    }
    expect(area).toBeCloseTo(3, 12);
    const parts = p.computeNonConcaveSubPolygons(1e-9);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.reduce((s, ia) => s + new Polygon3d(ia, pts).computeArea(), 0)).toBeCloseTo(3, 12);
    expect(square().computeNonConcaveSubPolygons(1e-9)).toEqual([[0, 1, 2, 3]]);
  });

  it("a ray meets the L only where it is", () => {
    const down = (x: number, y: number) => new Ray3d(v(x, y, 1), v(0, 0, -1));
    expect(down(0.5, 1.5).intersects(ell(), 0, 10)).toBe(true);
    expect(down(1.5, 1.5).intersects(ell(), 0, 10)).toBe(false); // the notch
    expect(down(1.5, 0.5).intersectsAt(ell())).toBeCloseTo(1, 12);
    expect(down(0.5, 0.5).intersects(ell(), 2, 10)).toBe(false);
  });

  it("is clipped by a plane, planes, a hull, a box", () => {
    const right = new Plane3d(v(1, 0, 0), v(0.5, 0, 0)); // keeps x >= 0.5
    expect(square().convexClipped(right).computeArea()).toBeCloseTo(0.5, 12);
    const top = new Plane3d(v(0, 1, 0), v(0, 0.5, 0));
    expect(square().convexClipped([right, top]).computeArea()).toBeCloseTo(0.25, 12);
    expect(square().convexClipped(new Hull3d([right, top])).computeArea()).toBeCloseTo(0.25, 12);
    expect(square().convexClipped(Box3d.fromMinMax(v(0.25, 0.25, -1), v(0.75, 1.5, 1))).computeArea()).toBeCloseTo(0.375, 12);
    expect(square().convexClipped(new Plane3d(v(1, 0, 0), v(2, 0, 0))).pointCount).toBe(0);
  });

  it("finds repeated points, crossings and spikes", () => {
    const doubled = new Polygon3d([v(0, 0), v(1, 0), v(1, 0), v(1, 1), v(0, 1)]);
    expect(doubled.getCoincidentPoints(1e-9)).toEqual([[1, 2]]);
    expect(doubled.hasCoincidentPoints(1e-9)).toBe(true);
    expect(doubled.withoutMultiplePoints().pointCount).toBe(4);
    const bow = new Polygon3d([v(0, 0), v(1, 1), v(1, 0), v(0, 1)]);
    expect(bow.getSelfIntersections(1e-9)).toEqual([[0, 2]]);
    expect(bow.isSelfIntersecting()).toBe(true);
    expect(square().isSelfIntersecting()).toBe(false);
    const spike = new Polygon3d([v(0, 0), v(1, 0), v(0, 1e-6), v(0, 1), v(-1, 0.5)]);
    expect(spike.getSpikes()).toEqual([1]);
    expect(square().hasSpikes()).toBe(false);
  });

  it("form factor of a unit square with a corner above the point", () => {
    // A differential area under the corner of an a x b rectangle at height c, parallel to it:
    // F = 1/(2 pi) (a/sqrt(a²+c²) atan(b/sqrt(a²+c²)) + b/sqrt(b²+c²) atan(a/sqrt(b²+c²))).
    const expected = (1 / (2 * Math.PI)) * 2 * (1 / Math.SQRT2) * Math.atan(1 / Math.SQRT2);
    const p = new Polygon3d([v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)]);
    expect(Math.abs(p.computeFromPointFormFactor(v(0, 0, 0), v(0, 0, 1)))).toBeCloseTo(expected, 10);
    expect(Math.abs(p.computeToPointFormFactor(2, v(0, 0, 0), v(0, 0, 1)))).toBeCloseTo(expected / 2, 10);
  });

  it("scales, maps and projects", () => {
    close(square().scaled(2).getPoint(2), v(2, 2));
    close(square().scaled(v(1, 1), 2).getPoint(0), v(-1, -1));
    close(square().scaledAboutVertexCentroid(v(2, 1, 1)).getPoint(0), v(-0.5, 0));
    close(square().map((p) => p.add(v(0, 0, 1))).getPoint(0), v(0, 0, 1));
    expect(square().toPolygon2d((p) => new V2d(p.x, p.y)).points.length).toBe(4);
    expect(square().approximateEquals(square().scaled(1 + 1e-17))).toBe(true);
    expect(square().equals(square().copy())).toBe(true);
  });
});

describe("Capsule3d, Ellipse3d, Torus3d", () => {
  it("Capsule3d", () => {
    const c = new Capsule3d(v(0, 0, 0), v(0, 0, 2), 0.5);
    expect(new Capsule3d(new Line3d(v(0, 0, 0), v(0, 0, 2)), 0.5).equals(c)).toBe(true);
    expect(new Capsule3d(c).equals(c)).toBe(true);
    expect(c.isValid).toBe(true);
    expect(Capsule3d.invalid.isInvalid).toBe(true);
    close(c.boundingBox3d.min, v(-0.5, -0.5, -0.5));
    close(c.boundingBox3d.max, v(0.5, 0.5, 2.5));
    expect(c.cylinder.height()).toBeCloseTo(2, 12);
    close(c.axis.p1, v(0, 0, 2));
  });

  it("Ellipse3d", () => {
    const e = new Ellipse3d(v(1, 1, 0), v(0, 0, 1), v(2, 0, 0), v(0, 1, 0));
    expect(e.area).toBeCloseTo(2 * Math.PI, 12);
    const pts = e.getPoints(4);
    close(pts[0]!, v(3, 1)); close(pts[1]!, v(1, 2)); close(pts[2]!, v(-1, 1)); close(pts[3]!, v(1, 0));
    close(e.getPoint(Math.PI / 2), v(1, 2));
    close(e.getVector(Math.PI), v(-2, 0));
    // Conjugate half diameters of the same ellipse: the points at 45 and 135 degrees.
    const a = e.getVector(Math.PI / 4), b = e.getVector(3 * Math.PI / 4);
    const { ellipse, major2, minor2 } = Ellipse3d.fromConjugateDiametersWithLengths(e.center, e.normal, a, b);
    expect(major2).toBeCloseTo(4, 12);
    expect(minor2).toBeCloseTo(1, 12);
    expect(ellipse.axis0.dot(ellipse.axis1)).toBeCloseTo(0, 12);
    expect(Ellipse3d.fromConjugateDiameters(e.center, e.normal, v(0, 1), v(2, 0)).axis0.x).toBe(2);
    expect(Ellipse3d.invalid.isInvalid).toBe(true);
    expect(Ellipse3d.zero.equals(new Ellipse3d(Ellipse3d.zero))).toBe(true);
    expect(e.approximateEquals(new Ellipse3d(e))).toBe(true);
  });

  it("Torus3d", () => {
    const t = new Torus3d(v(0, 0, 0), v(0, 0, 1), 2, 0.5);
    expect(t.area).toBeCloseTo(4 * Math.PI * Math.PI, 12);
    expect(t.volume).toBeCloseTo(2 * Math.PI * Math.PI * 2 * 0.25, 12);
    expect(t.getMinimalDistance(v(3, 0, 0))).toBeCloseTo(0.5, 12);
    expect(t.getMinimalDistance(v(2, 0, 0.5))).toBeCloseTo(0, 12);
    expect(t.getMinimalDistance(v(0, 0, 0))).toBeCloseTo(1.5, 12);
    expect(t.majorCircle.radius).toBe(2);
    const minor = t.getMinorCircle(1);
    expect(minor.radius).toBe(0.5);
    expect(minor.center.length()).toBeCloseTo(2, 12);
    expect(minor.normal.dot(minor.center)).toBeCloseTo(0, 12); // across the ring
    expect(minor.normal.z).toBeCloseTo(0, 12);
    close(t.boundingBox3d.max, v(2.5, 2.5, 0.5));
    expect(new Torus3d(t).equals(t)).toBe(true);
    expect(t.approximateEquals(new Torus3d(t))).toBe(true);
  });
});

describe("what Aardvark.Base returns through out parameters", () => {
  it("Ray3d.intersectsAt and its triangle forms", () => {
    const ray = new Ray3d(v(0.25, 0.25, 2), v(0, 0, -1));
    const tri = new Triangle3d(v(0, 0), v(1, 0), v(0, 1));
    expect(ray.intersectsAt(tri)).toBeCloseTo(2, 12);
    expect(ray.intersectsAt(tri, 0, 1)).toBeUndefined();
    expect(ray.intersectsTriangleAt(tri.p0, tri.p1, tri.p2, 0, 10)).toBeCloseTo(2, 12);
    expect(ray.intersectsAt(new Quad3d(v(0, 0), v(1, 0), v(1, 1), v(0, 1)))).toBeCloseTo(2, 12);
    expect(ray.intersectsAt(new Plane3d(v(0, 0, 1), 1))).toBeCloseTo(1, 12);
    expect(new Ray3d(v(0, 0, 2), v(1, 0, 0)).intersectsAt(new Plane3d(v(0, 0, 1), 1))).toBeUndefined();
    expect(tri.intersectsAt(ray)).toBeCloseTo(2, 12);
    close(tri.intersectsLineAt(v(0.25, 0.25, 1), v(0.25, 0.25, -1))!, v(0.25, 0.25, 0));
    expect(tri.intersectsLineAt(v(0.25, 0.25, 1), v(0.25, 0.25, 0.5))).toBeUndefined();
    const skew = ray.minimalDistanceToRay(new Ray3d(v(0, 5, 0), v(1, 0, 0)));
    expect(skew.distance).toBeCloseTo(4.75, 12);
    expect(skew.t0).toBeCloseTo(2, 12);
    expect(skew.t1).toBeCloseTo(0.25, 12);
  });

  it("Plane3d: three planes, a convex polygon, a cylinder", () => {
    const x = new Plane3d(v(1, 0, 0), 1), y = new Plane3d(v(0, 1, 0), 2), z = new Plane3d(v(0, 0, 1), 3);
    close(x.intersectionPoint(y, z)!, v(1, 2, 3));
    expect(x.intersectionPoint(y, new Plane3d(v(1, 0, 0), 5))).toBeUndefined();
    const cut = new Plane3d(v(1, 0, 0), 0.5).intersectionConvex(new Polygon3d([v(0, 0), v(1, 0), v(1, 1), v(0, 1)]))!;
    expect([cut.p0.y, cut.p1.y].sort()).toEqual([0, 1]);
    expect(cut.p0.x).toBeCloseTo(0.5, 12);
    expect(new Plane3d(v(1, 0, 0), 2).intersectionConvex(new Polygon3d([v(0, 0), v(1, 0), v(1, 1), v(0, 1)]))).toBeUndefined();
    const cyl = new Cylinder3d(v(0, 0, -5), v(0, 0, 5), 1);
    const slanted = new Plane3d(v(0, 1, 1).normalized, 0);
    const e = slanted.intersectionEllipse(cyl)!;
    close(e.center, v(0, 0, 0));
    expect(e.axis0.length()).toBeCloseTo(Math.SQRT2, 12);
    expect(e.axis1.length()).toBeCloseTo(1, 12);
    expect(slanted.intersectionCircle(cyl)).toBeUndefined();
    const circle = new Plane3d(v(0, 0, 1), 2).intersectionCircle(cyl)!;
    close(circle.center, v(0, 0, 2));
    expect(circle.radius).toBe(1);
    const rays = new Plane3d(v(1, 0, 0), 0).intersectionRays(cyl);
    expect(rays.map((r) => r.origin.y).sort()).toEqual([-1, 1]);
    expect(new Plane3d(v(0, 0, 1), 0).intersectionRays(cyl)).toEqual([]);
    expect(new Plane3d(v(1, 0, 0), 0).intersectionEllipse(cyl)).toBeUndefined();
  });
});
