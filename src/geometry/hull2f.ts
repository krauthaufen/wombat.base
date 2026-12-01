// Do not edit; generated from src/geometry/hull2d.ts by tools/mirror/gen-float.mjs.
// Hull2f of Aardvark.Base: a convex region of the plane as the lines around it (Plane2f: normal and distance).
// Ported from Aardvark.Base 5.3.24 (Hull2_auto.cs). A hull made from a box, and one a point is tested against
// with isInsideInwardHull, has its normals pointing in; computeCorners takes them pointing out.

import { V2f } from "../vector/v2f.js";
import { Box2f } from "../box/box2f.js";
import { Plane2f } from "./plane2f.js";
import type { Trafo2f } from "../trafo/trafo2f.js";
import { combineHash } from "../internal/hash.js";
import { Hull2d } from "./hull2d.js";

export class Hull2f {
  planeArray: Plane2f[] | null;

  /** A hull of count planes still to set, of the planes given, around a box (normals pointing in), or a copy of a hull. */
  constructor(planes: number | Plane2f[] | Box2f | Hull2f | null | Hull2d) {
    // The Hull2 of the other precision: its parts, converted.
    if (planes instanceof Hull2d) planes = new Hull2f(planes.planeArray === null ? null : planes.planeArray.map((p) => new Plane2f(p)));
    if (planes === null) this.planeArray = null;
    else if (typeof planes === "number") this.planeArray = Array.from({ length: planes }, () => new Plane2f(new V2f(0, 0), 0));
    else if (Array.isArray(planes)) this.planeArray = planes;
    else if (planes instanceof Hull2f) this.planeArray = planes.planeArray === null ? null : planes.planeArray.slice();
    else {
      const min = planes.min, max = planes.max;
      this.planeArray = [new Plane2f(new V2f(1, 0), min), new Plane2f(new V2f(0, 1), min), new Plane2f(new V2f(-1, 0), max), new Plane2f(new V2f(0, -1), max)];
    }
  }

  static get invalid(): Hull2f { return new Hull2f(null); }
  get isValid(): boolean { return this.planeArray !== null; }
  get isInvalid(): boolean { return this.planeArray === null; }
  get planeCount(): number { return this.planeArray!.length; }

  /** The hull of a polygon's edges, normals pointing in for a counter-clockwise polygon (Aardvark.Base's ToInwardHull). */
  static fromPolygon(polygon: readonly V2f[], pointCount: number = 0): Hull2f {
    if (pointCount === 0) pointCount = polygon.length;
    const planes: Plane2f[] = [];
    let p0 = polygon[pointCount - 1]!;
    for (let i = 0; i < pointCount; i++) {
      const p1 = polygon[i]!;
      planes.push(new Plane2f(new V2f(-(p1.y - p0.y), p1.x - p0.x).normalize(), p0));
      p0 = p1;
    }
    return new Hull2f(planes);
  }

  equals(other: unknown): boolean {
    if (!(other instanceof Hull2f) || this.planeArray === null || other.planeArray === null) return false;
    for (let i = 0; i < this.planeArray.length; i++) if (!this.planeArray[i]!.equals(other.planeArray[i])) return false;
    return true;
  }
  getHashCode(): number {
    if (this.planeArray === null || this.planeArray.length === 0) return 0;
    let h = this.planeArray[0]!.getHashCode();
    for (let i = 1; i < this.planeArray.length; i++) h = combineHash(h, this.planeArray[i]!.getHashCode());
    return h;
  }
  toString(): string { return this.planeArray === null ? "[null]" : `[${this.planeArray.map((p) => p.toString()).join(",")}]`; }

  /** The hull under a transform: normals by the inverse transposed, a point of each line by the transform. */
  transformed(trafo: Trafo2f): Hull2f {
    const inverseTransposed = trafo.backward.transpose();
    return new Hull2f(this.planeArray!.map((p) => new Plane2f(inverseTransposed.transformDir(p.normal).normalize(), trafo.forward.transformPos(p.point))));
  }

  /** The same lines facing the other way. */
  reversed(): Hull2f { return new Hull2f(this.planeArray!.map((p) => p.reversed)); }
  /** Turns every line of this hull around, in place. */
  reverse(): void { const planes = this.planeArray!; for (let i = 0; i < planes.length; i++) planes[i] = planes[i]!.reversed; }

  /** Whether a point lies at least `offset` inside every line of a hull whose normals point in (Aardvark.Base's IsInsideInwardHull). */
  containsInward(point: V2f, offset: number = 0): boolean {
    for (const p of this.planeArray!) if (p.height(point) < offset) return false;
    return true;
  }

  /** The corners of a hull whose normals point out: the crossings of two of its lines that no other line cuts off. */
  computeCorners(): V2f[] {
    const planes = this.planeArray!, corners: V2f[] = [];
    for (let i = 0; i < planes.length; i++) for (let j = i + 1; j < planes.length; j++) {
      const point = planes[i]!.getIntersectionPoint(planes[j]!);
      if (point === undefined || Number.isNaN(point.x) || Number.isNaN(point.y) || !Number.isFinite(point.x) || !Number.isFinite(point.y)) continue;
      let inside = true;
      for (let k = 0; k < planes.length; k++) if (k !== i && k !== j && planes[k]!.height(point) > 0) { inside = false; break; }
      if (inside && !corners.some((c) => c.equals(point))) corners.push(point);
    }
    return corners;
  }
}
