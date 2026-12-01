// The closed box test: boxes that share a point intersect, also when they only touch. Box.intersects takes
// Aardvark.Base's meaning (touching boxes do not intersect); the BVH and the cells need the closed test.

import type { Box2d } from "../box/box2d.js";
import type { Box3d } from "../box/box3d.js";

export function touchesOrOverlaps3(a: Box3d, b: Box3d): boolean {
  const d = a._data, e = b._data;
  return d[0]! <= e[3]! && e[0]! <= d[3]! && d[1]! <= e[4]! && e[1]! <= d[4]! && d[2]! <= e[5]! && e[2]! <= d[5]!;
}

export function touchesOrOverlaps2(a: Box2d, b: Box2d): boolean {
  const d = a._data, e = b._data;
  return d[0]! <= e[2]! && e[0]! <= d[2]! && d[1]! <= e[3]! && e[1]! <= d[3]!;
}
