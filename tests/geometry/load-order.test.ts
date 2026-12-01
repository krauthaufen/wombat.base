// Every geometry and transformation module (and the vectors that reach them) loads when it is the first one imported: the classes
// import one another in cycles, which works only while none of them uses another at module top level.
import { describe, it, expect, vi } from "vitest";

const modules: Record<string, () => Promise<object>> = {
  ray3d: () => import("../../src/geometry/ray3d.js"),
  line3d: () => import("../../src/geometry/line3d.js"),
  plane3d: () => import("../../src/geometry/plane3d.js"),
  sphere3d: () => import("../../src/geometry/sphere3d.js"),
  triangle3d: () => import("../../src/geometry/triangle3d.js"),
  quad3d: () => import("../../src/geometry/quad3d.js"),
  circle3d: () => import("../../src/geometry/circle3d.js"),
  cylinder3d: () => import("../../src/geometry/cylinder3d.js"),
  cone3d: () => import("../../src/geometry/cone3d.js"),
  polygon3d: () => import("../../src/geometry/polygon3d.js"),
  capsule3d: () => import("../../src/geometry/capsule3d.js"),
  ellipse3d: () => import("../../src/geometry/ellipse3d.js"),
  torus3d: () => import("../../src/geometry/torus3d.js"),
  hull3d: () => import("../../src/geometry/hull3d.js"),
  v3d: () => import("../../src/vector/v3d.js"),
  v3f: () => import("../../src/vector/v3f.js"),
  // The single-precision classes (written by tools/mirror/gen-float.mjs from the double ones), which import their double twins and are imported by them.
  ray2f: () => import("../../src/geometry/ray2f.js"),
  ray3f: () => import("../../src/geometry/ray3f.js"),
  line2f: () => import("../../src/geometry/line2f.js"),
  line3f: () => import("../../src/geometry/line3f.js"),
  plane2f: () => import("../../src/geometry/plane2f.js"),
  plane3f: () => import("../../src/geometry/plane3f.js"),
  sphere3f: () => import("../../src/geometry/sphere3f.js"),
  circle2f: () => import("../../src/geometry/circle2f.js"),
  circle3f: () => import("../../src/geometry/circle3f.js"),
  triangle2f: () => import("../../src/geometry/triangle2f.js"),
  triangle3f: () => import("../../src/geometry/triangle3f.js"),
  quad2f: () => import("../../src/geometry/quad2f.js"),
  quad3f: () => import("../../src/geometry/quad3f.js"),
  cylinder3f: () => import("../../src/geometry/cylinder3f.js"),
  cone3f: () => import("../../src/geometry/cone3f.js"),
  capsule3f: () => import("../../src/geometry/capsule3f.js"),
  ellipse2f: () => import("../../src/geometry/ellipse2f.js"),
  ellipse3f: () => import("../../src/geometry/ellipse3f.js"),
  torus3f: () => import("../../src/geometry/torus3f.js"),
  polygon2f: () => import("../../src/geometry/polygon2f.js"),
  polygon3f: () => import("../../src/geometry/polygon3f.js"),
  hull2f: () => import("../../src/geometry/hull2f.js"),
  hull3f: () => import("../../src/geometry/hull3f.js"),
  scale2f: () => import("../../src/trafo/scale2f.js"),
  scale3f: () => import("../../src/trafo/scale3f.js"),
  shift2f: () => import("../../src/trafo/shift2f.js"),
  shift3f: () => import("../../src/trafo/shift3f.js"),
  euclidean2f: () => import("../../src/trafo/euclidean2f.js"),
  euclidean3f: () => import("../../src/trafo/euclidean3f.js"),
  similarity2f: () => import("../../src/trafo/similarity2f.js"),
  similarity3f: () => import("../../src/trafo/similarity3f.js"),
  affine2f: () => import("../../src/trafo/affine2f.js"),
  affine3f: () => import("../../src/trafo/affine3f.js"),
  trafo2f: () => import("../../src/trafo/trafo2f.js"),
  trafo3f: () => import("../../src/trafo/trafo3f.js"),
  orientedBox2f: () => import("../../src/box/orientedBox2f.js"),
  orientedBox3f: () => import("../../src/box/orientedBox3f.js"),
  // The double classes that take their single twin, and the classes that got members for the single ones.
  plane2d: () => import("../../src/geometry/plane2d.js"),
  hull2d: () => import("../../src/geometry/hull2d.js"),
  circle2d: () => import("../../src/geometry/circle2d.js"),
  ray2d: () => import("../../src/geometry/ray2d.js"),
  scale3d: () => import("../../src/trafo/scale3d.js"),
  euclidean3d: () => import("../../src/trafo/euclidean3d.js"),
  similarity3d: () => import("../../src/trafo/similarity3d.js"),
  affine3d: () => import("../../src/trafo/affine3d.js"),
  trafo3d: () => import("../../src/trafo/trafo3d.js"),
  trafo2d: () => import("../../src/trafo/trafo2d.js"),
  box3f: () => import("../../src/box/box3f.js"),
  box2f: () => import("../../src/box/box2f.js"),
  m44f: () => import("../../src/matrix/m44f.js"),
  m33f: () => import("../../src/matrix/m33f.js"),
  rot3f: () => import("../../src/rotation/rot3f.js"),
  rot2f: () => import("../../src/rotation/rot2f.js"),
};

describe("module load order", () => {
  for (const [name, load] of Object.entries(modules)) {
    it(`${name} loads first`, { timeout: 120000 }, async () => {
      vi.resetModules();
      expect(Object.keys(await load()).length).toBeGreaterThan(0);
    });
  }
});
