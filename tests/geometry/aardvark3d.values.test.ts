// Polygon3d, Capsule3d, Ellipse3d, Torus3d and the values Aardvark.Base returns through out parameters, against
// what Aardvark.Base 5.3.24 itself answered: aardvark3d.expected.json, written by aardvark3d.fsx
// (dotnet fsi aardvark3d.fsx aardvark3d.expected.json). Every key computed here is computed there the same way.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  V3d, Box3d, Ray3d, Plane3d, Triangle3d, Quad3d, Sphere3d, Circle3d, Cylinder3d, Polygon3d, Capsule3d, Ellipse3d, Torus3d,
} from "../../src/index.js";

const expected: Record<string, (number | string)[]> = JSON.parse(fs.readFileSync(path.join(__dirname, "aardvark3d.expected.json"), "utf8"));
const got: Record<string, number[]> = {};

const v3 = (v: V3d) => [v.x, v.y, v.z];
const vs = (a: Iterable<V3d>) => Array.from(a).flatMap(v3);
const b = (x: boolean) => [x ? 1 : 0];
const add = (k: string, v: number[]) => { got[k] = v; };
const attempt = (f: () => number[]): number[] => { try { return f(); } catch { return [-999]; } };
const X = new V3d(1, 0, 0), Y = new V3d(0, 1, 0), Z = new V3d(0, 0, 1), O = new V3d(0, 0, 0);

const u = new V3d(1, 2, 2).div(3), w = new V3d(2, 1, -2).div(3), o = new V3d(0.5, -1, 2);
const at = (x: number, y: number) => o.add(u.mul(x)).add(w.mul(y));
const flat = (pts: number[][]) => new Polygon3d(pts.map(([x, y]) => new V3d(x!, y!, 0)));
const tilted = (pts: number[][]) => new Polygon3d(pts.map(([x, y]) => at(x!, y!)));

const shapes: [string, number[][]][] = [
  ["square", [[0, 0], [1, 0], [1, 1], [0, 1]]],
  ["ell", [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]]],
  ["comb", [[0, 0], [5, 0], [5, 3], [4, 3], [4, 1], [3, 1], [3, 3], [2, 3], [2, 1], [1, 1], [1, 3], [0, 3]]],
  ["arrow", [[0, 0], [2, 1], [4, 0], [2, 4]]],
  ["star", [[0, 3], [0.7, 1], [2.9, 0.9], [1.1, -0.4], [1.8, -2.4], [0, -1.2], [-1.8, -2.4], [-1.1, -0.4], [-2.9, 0.9], [-0.7, 1]]],
  ["straight", [[0, 0], [1, 0], [2, 0], [3, 0], [3, 2], [1.5, 2], [0, 2]]],
];

for (const [name, pts] of shapes) {
  for (const [kind, p] of [["flat", flat(pts)], ["tilted", tilted(pts)]] as [string, Polygon3d][]) {
    const k = (s: string) => `${name}.${kind}.${s}`;
    add(k("area"), [p.computeArea()]);
    add(k("normal"), v3(p.computeNormal()));
    add(k("centroid"), v3(p.computeCentroid()));
    add(k("vertexCentroid"), v3(p.computeVertexCentroid()));
    add(k("perimeter"), [p.computePerimeter()]);
    add(k("doubleAreaNormal"), v3(p.computeDoubleAreaNormal()));
    { const pl = p.computePlane3d(); add(k("plane"), [...v3(pl.normal), pl.distance]); }
    { const pl = p.getPlane3d(); add(k("getPlane"), [...v3(pl.normal), pl.distance]); }
    add(k("triangulation"), p.computeTriangulationOfConcavePolygon(1e-9));
    add(k("parts"), p.computeNonConcaveSubPolygons(1e-9).flatMap((ia) => [ia.length, ...ia]));
    add(k("edges"), vs(p.getEdgeArray()));
    add(k("edge1"), v3(p.edge(1)));
    { const l = p.edgeLine(p.pointCount - 1); add(k("edgeLineLast"), [...v3(l.p0), ...v3(l.p1)]); }
    add(k("reversed"), vs(p.reversed.getPointArray()));
    add(k("repeated"), vs(p.getPointArrayWithRepeatedFirstPoint()));
    { const bb = p.boundingBox3d; add(k("bounds"), [...v3(bb.min), ...v3(bb.max)]); }
    add(k("spikes"), p.getSpikes());
    add(k("spikes30"), p.getSpikes(30));
    add(k("selfIntersections"), p.getSelfIntersections(1e-9).flat());
    add(k("coincident"), p.getCoincidentPoints(1e-9).flat());
    add(k("formFactorFrom"), [p.computeFromPointFormFactor(new V3d(0.3, 0.2, 4), new V3d(0, 0.6, -0.8))]);
    add(k("formFactorTo"), [p.computeToPointFormFactor(2.5, new V3d(0.3, 0.2, 4), new V3d(0, 0.6, -0.8))]);
    add(k("formFactorUnscaled"), [p.computeUnscaledFormFactor(new V3d(1, 1, -3), Z)]);
    add(k("scaled"), vs(p.scaled(2).getPointArray()));
    add(k("scaledV"), vs(p.scaled(new V3d(2, 3, 0.5)).getPointArray()));
    add(k("scaledAbout"), vs(p.scaled(new V3d(1, 1, 1), 0.5).getPointArray()));
    add(k("scaledCentroid"), vs(p.scaledAboutVertexCentroid(new V3d(2, 1, 0.5)).getPointArray()));
    add(k("clipped"), attempt(() => vs(p.convexClipped(new Plane3d(new V3d(0.6, 0.8, 0), new V3d(0.7, 0.6, 0))).getPointArray())));
    add(k("clippedBox"), attempt(() => vs(p.convexClipped(Box3d.fromMinMax(new V3d(0.25, 0.25, -1), new V3d(1.5, 1.75, 3))).getPointArray())));
    add(k("clippedPlanes"), attempt(() => vs(p.convexClipped([new Plane3d(X, 0.5), new Plane3d(Y.neg(), -1.5)]).getPointArray())));
    add(k("planeIntersects"), [...b(new Plane3d(new V3d(0.6, 0.8, 0), 1).intersects(p)), ...b(new Plane3d(Z, 100).intersects(p)), ...b(new Plane3d(Z, 1e-5).intersects(p, 1e-3))]);
    const n = p.computeNormal();
    const hits: number[] = [];
    const origin = kind === "flat" ? O : o;
    const [ax, ay] = kind === "flat" ? [X, Y] : [u, w];
    for (let i = -6; i <= 11; i++) {
      for (let j = -6; j <= 9; j++) {
        const q = origin.add(ax.mul(i * 0.45 + 0.05)).add(ay.mul(j * 0.45 + 0.07));
        hits.push(new Ray3d(q.add(n.mul(2)), n.neg()).intersectsAt(p, 0, 10) ?? -1);
      }
    }
    add(k("rayGrid"), hits);
    const cut = new Plane3d(new V3d(0.6, 0.8, 0), new V3d(0.7, 0.6, 0)).intersectionConvex(p);
    add(k("convexCut"), cut === undefined ? [0] : [1, ...v3(cut.p0), ...v3(cut.p1)]);
  }
}

const doubled = new Polygon3d([new V3d(0, 0, 0), new V3d(1, 0, 0), new V3d(1, 1e-10, 0), new V3d(1, 1, 0), new V3d(0, 1, 0), new V3d(0, 1e-12, 0)]);
add("doubled.without", vs(doubled.withoutMultiplePoints().getPointArray()));
add("doubled.without6", vs(doubled.withoutMultiplePoints(1e-6).getPointArray()));
add("doubled.coincident", doubled.getCoincidentPoints(1e-6).flat());
const bow = new Polygon3d([new V3d(0, 0, 0), new V3d(1, 1, 0), new V3d(1, 0, 0), new V3d(0, 1, 0)]);
add("bow.selfIntersections", bow.getSelfIntersections(1e-9).flat());
add("bow.isSelfIntersecting", b(bow.isSelfIntersecting()));
{ const four = new Polygon3d([O, X, Y, Z]); const r: number[] = []; for (let i = -9; i <= 9; i++) r.push(four.repairIndex(i)); add("repairIndex", r); }
add("ctor.count", vs(new Polygon3d([O, X, Y, Z], 3).getPointArray()));
add("ctor.range", vs(new Polygon3d([O, X, Y, Z], 1, 2).getPointArray()));
add("ctor.indices", vs(new Polygon3d([3, 1], [O, X, Y, Z]).getPointArray()));

const capsule = new Capsule3d(new V3d(1, -2, 0.5), new V3d(-0.5, 0.25, 3), 0.75);
{ const bb = capsule.boundingBox3d; add("capsule.bounds", [...v3(bb.min), ...v3(bb.max)]); }
add("capsule.valid", [...b(capsule.isValid), ...b(Capsule3d.invalid.isValid)]);
const ellipse = new Ellipse3d(new V3d(1, 1, 0.5), Z, new V3d(2, 0.5, 0), new V3d(-0.25, 1, 0));
add("ellipse.area", [ellipse.area]);
add("ellipse.points", vs(ellipse.getPoints(7)));
add("ellipse.point", v3(ellipse.getPoint(0.9)));
add("ellipse.vector", v3(ellipse.getVector(2.3)));
const conj = Ellipse3d.fromConjugateDiameters(new V3d(1, 1, 0.5), Z, new V3d(1, 0.5, 0), new V3d(0.75, 2, 0));
add("ellipse.conjugate", [...v3(conj.center), ...v3(conj.normal), ...v3(conj.axis0), ...v3(conj.axis1)]);
const conj2 = Ellipse3d.fromConjugateDiameters(O, Z, Y, new V3d(3, 0, 0));
add("ellipse.conjugateOrthogonal", [...v3(conj2.axis0), ...v3(conj2.axis1)]);
{ const r = Ellipse3d.fromConjugateDiametersWithLengths(new V3d(1, 1, 0.5), Z, new V3d(1, 0.5, 0), new V3d(0.75, 2, 0)); add("ellipse.conjugateLengths", [r.major2, r.minor2]); }
add("ellipse.valid", [...b(ellipse.isValid), ...b(Ellipse3d.invalid.isValid), ...b(Ellipse3d.zero.isValid)]);
const torus = new Torus3d(new V3d(0.5, -1, 2), new V3d(1, 2, 2).div(3), 2, 0.5);
add("torus.area", [torus.area, torus.volume]);
add("torus.distance", [torus.getMinimalDistance(new V3d(3, 1, -2)), torus.getMinimalDistance(new V3d(0.5, -1, 2)), Torus3d.getMinimalDistance(new V3d(0, 0, 9), O, Z, 3, 1)]);
{ const c = torus.majorCircle; add("torus.major", [...v3(c.center), ...v3(c.normal), c.radius]); }
{ const c = torus.getMinorCircle(0.8); add("torus.minor", [...v3(c.center), ...v3(c.normal), c.radius]); }
{ const bb = torus.boundingBox3d; add("torus.bounds", [...v3(bb.min), ...v3(bb.max)]); }
const circle = new Circle3d(new V3d(0.5, -1, 2), new V3d(1, 2, 2).div(3), 1.5);
add("circle.points", vs(circle.points(5)));
add("circle.pointsClosed", vs(circle.points(3, true)));

const cyl = new Cylinder3d(new V3d(0.5, 0, -5), new V3d(1, 1, 5), 1.25);
const slanted = new Plane3d(new V3d(0, 1, 1).normalized, 0.5);
{ const e = slanted.intersectionEllipse(cyl), z = e ?? Ellipse3d.zero; add("plane.cylinderEllipse", [...b(e !== undefined), ...v3(z.center), ...v3(z.normal), ...v3(z.axis0), ...v3(z.axis1)]); }
const zcyl = new Cylinder3d(new V3d(0.5, 0.25, -5), new V3d(0.5, 0.25, 5), 1.25);
{ const c = new Plane3d(Z, 2).intersectionCircle(zcyl), z = c ?? Circle3d.zero; add("plane.cylinderCircle", [...b(c !== undefined), ...v3(z.center), ...v3(z.normal), z.radius]); }
{ const rays = new Plane3d(X, 1).intersectionRays(zcyl); add("plane.cylinderRays", [...b(rays.length > 0), ...rays.flatMap((r) => [...v3(r.origin), ...v3(r.direction)])]); }
{ const pt = new Plane3d(new V3d(1, 2, 2).div(3), 1).intersectionPoint(new Plane3d(new V3d(2, 1, -2).div(3), -0.5), new Plane3d(new V3d(0, 0.6, 0.8), 2)); add("plane.three", [...b(pt !== undefined), ...v3(pt!)]); }
{ const lp = new Plane3d(new V3d(0, 0.6, 0.8), 2).intersectsLineAt(new V3d(1, 1, 0), new V3d(0.5, 2, 4), 1e-9); add("plane.lineAt", [...b(lp !== undefined), ...v3(lp!)]); }
const ray = new Ray3d(new V3d(0.3, 0.2, 2), new V3d(0.1, 0.05, -1));
const tri = new Triangle3d(new V3d(0, 0, 0.1), new V3d(1.5, 0, -0.2), new V3d(0, 1.5, 0.3));
const quad = new Quad3d(new V3d(-1, -1, 0), new V3d(2, -1, 0.2), new V3d(2, 2, 0), new V3d(-1, 2, -0.3));
{ const t = ray.intersectsAt(tri, 0, 10); add("ray.triangleAt", [...b(t !== undefined), t!]); }
{ const t = quad.intersectsAt(ray, 0, 10); add("ray.quadAt", [...b(t !== undefined), t!]); }
{ const t = ray.intersectsAt(slanted); add("ray.planeAt", [...b(t !== undefined), t!]); }
{ const r = ray.minimalDistanceToRay(new Ray3d(new V3d(0, 5, 0), new V3d(1, 0.25, 0.5))); add("ray.rayAt", [r.distance, r.t0, r.t1]); }
{ const lp = tri.intersectsLineAt(new V3d(0.3, 0.2, 2), new V3d(0.4, 0.25, -1)); add("triangle.lineAt", [...b(lp !== undefined), ...v3(lp!)]); }
{ const lp = quad.intersectsLineAt(new V3d(0.3, 0.2, 2), new V3d(0.4, 0.25, -1)); add("quad.lineAt", [...b(lp !== undefined), ...v3(lp!)]); }
// Aardvark.Base's Sphere3d.FromPoints is the constructor from a sequence here (fromPoints is this library's own).
{ const s = new Sphere3d([new V3d(1, 2, 3), new V3d(1, 2, 5.5), new V3d(9, 9, 9)]); add("sphere.fromPoints", [...v3(s.center), s.radius]); }

const num = (x: number | string): number => (x === "NaN" ? NaN : x === "Infinity" ? Infinity : x === "-Infinity" ? -Infinity : (x as number));
const same = (a: number, e: number): boolean => (Number.isNaN(e) ? Number.isNaN(a) : !Number.isFinite(e) ? a === e : Math.abs(a - e) <= 1e-9 * Math.max(1, Math.abs(e)));

describe("the 3D geometry against Aardvark.Base 5.3.24", () => {
  it("computes every key of the expected values, and no other", () => {
    expect(Object.keys(got).sort()).toEqual(Object.keys(expected).sort());
  });
  for (const key of Object.keys(expected)) {
    it(key, () => {
      const e = expected[key]!.map(num), a = got[key]!;
      const wrong = a.length !== e.length ? -1 : e.findIndex((x, i) => !same(a[i]!, x));
      if (a.length !== e.length || wrong >= 0) expect({ at: wrong, values: a }).toEqual({ at: -2, values: e });
    });
  }
});
