// Every 3D geometry module (and the vectors that reach them) loads when it is the first one imported: the classes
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
};

describe("module load order", () => {
  for (const [name, load] of Object.entries(modules)) {
    it(`${name} loads first`, { timeout: 120000 }, async () => {
      vi.resetModules();
      expect(Object.keys(await load()).length).toBeGreaterThan(0);
    });
  }
});
