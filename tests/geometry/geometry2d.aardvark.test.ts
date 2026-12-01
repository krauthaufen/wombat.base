// Members of the 2D geometry the mirror fixtures have no sample call for (Ellipse2d, a hull's corners, the
// values Aardvark.Base hands out through `out` parameters): the expected numbers are what Aardvark.Base 5.3.24
// answered for the same calls.
import { describe, expect, it } from "vitest";
import { Box2d, Circle2d, Ellipse2d, Hull2d, Line2d, Plane2d, Ray2d, V2d } from "../../src/index.js";

const close = (a: V2d, x: number, y: number) => { expect(a.x).toBeCloseTo(x, 12); expect(a.y).toBeCloseTo(y, 12); };

describe("Ellipse2d as Aardvark.Base", () => {
  const c = new V2d(1, 2), a = new V2d(3, 1), b = new V2d(-0.5, 2);
  it("fromConjugateDiameters gives the perpendicular half-axes, the major one first", () => {
    const e = Ellipse2d.fromConjugateDiameters(c, a, b);
    close(e.center, 1, 2);
    close(e.axis0, 2.9458936955038286, 1.168274247457755);
    close(e.axis1, -0.75611529199639638, 1.9066030742467128);
    const swapped = Ellipse2d.fromConjugateDiameters(c, new V2d(0, 1), new V2d(2, 0));
    close(swapped.axis0, 2, 0);
    close(swapped.axis1, 0, 1);
    const withAxes = Ellipse2d.fromConjugateDiametersWithAxes(c, a, b);
    expect(withAxes.major2).toBeCloseTo(10.043154382482188, 12);
    expect(withAxes.minor2).toBeCloseTo(4.2068456175178124, 12);
  });
  it("area, vectors and points", () => {
    const e = new Ellipse2d(c, a, b);
    expect(e.area).toBeCloseTo(20.420352248333657, 12);
    close(e.getVector(0.7), 1.9724177182346199, 2.0532775617598706);
    close(e.getPoint(0.7), 2.97241771823462, 4.05327756175987);
    const points = e.getPoints(5);
    const expected = [[4, 3], [1.4515227249772655, 4.2111300269652547], [-1.7209436092710781, 2.3665535102099993], [-1.1331583569786057, 0.015412501040106719], [2.4025792412724183, 0.40690396178463994]];
    expect(points.length).toBe(5);
    expected.forEach(([x, y], i) => close(points[i]!, x!, y!));
    expect(new Ellipse2d(e).equals(e)).toBe(true);
    expect(e.approximateEquals(new Ellipse2d(c, a, new V2d(-0.5, 2 + 1e-12)), 1e-9)).toBe(true);
    expect(Ellipse2d.zero.area).toBe(0);
  });
});

describe("hulls, lines and rays as Aardvark.Base", () => {
  it("the corners of a hull with its normals pointing out", () => {
    const corners = new Hull2d(Box2d.fromMinMax(new V2d(0, 0.5), new V2d(4, 2.5))).reversed().computeCorners();
    expect(corners.map((p) => [p.x + 0, p.y])).toEqual([[0, 0.5], [0, 2.5], [4, 0.5], [4, 2.5]]);
  });
  it("the inward hull of a polygon", () => {
    const polygon = [new V2d(0, 0), new V2d(4, 0), new V2d(4, 3), new V2d(0, 3)];
    const hull = Hull2d.fromPolygon(polygon);
    expect(hull.planeArray!.map((p) => [p.normal.x + 0, p.normal.y + 0, p.distance])).toEqual([[1, 0, 0], [0, 1, 0], [-1, 0, -4], [0, -1, -3]]);
    expect(new V2d(1, 1).isInsideInwardHull(hull)).toBe(true);
    expect(new V2d(5, 1).isInsideInwardHull(hull)).toBe(false);
    expect(new Plane2d(new V2d(1, 0), 2).divides(polygon)).toBe(true);
    expect(new Plane2d(new V2d(1, 0), 20).divides(polygon)).toBe(false);
  });
  it("the values behind Aardvark.Base's out parameters", () => {
    const ray = new Ray2d(new V2d(1, 1), new V2d(2, 1)), line = new Line2d(new V2d(0, 3), new V2d(4, 1));
    const ts = ray.getCircleIntersectionTs(new Circle2d(new V2d(4, 2), 1.5))!;
    expect(ts[0]).toBeCloseTo(2.040312423743285, 12);
    expect(ts[1]).toBeCloseTo(0.75968757625671524, 12);
    expect(ray.getIntersectionT(line)).toBeCloseTo(0.75, 12);
    expect(ray.getIntersectionT(new Ray2d(new V2d(0, 5), new V2d(1, -1)))).toBeCloseTo(1, 12);
    close(line.getIntersectionPoint(new Line2d(new V2d(1, 0), new V2d(3, 4)))!, 2, 2);
    expect(new Plane2d(new V2d(0.6, 0.8), 2).getIntersectionPoint(line)).toBeUndefined();
  });
});
