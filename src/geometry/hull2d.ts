// Hull2d of Aardvark.Base: a convex region of the plane as the lines around it (Plane2d: normal and distance).
// Ported from Aardvark.Base 5.3.24 (Hull2_auto.cs). A hull made from a box, and one a point is tested against
// with isInsideInwardHull, has its normals pointing in; computeCorners takes them pointing out.

import { V2d } from "../vector/v2d.js";
import { Box2d } from "../box/box2d.js";
import { Plane2d } from "./plane2d.js";
import type { Trafo2d } from "../trafo/trafo2d.js";
import { combineHash } from "../internal/hash.js";
import { Hull2f } from "./hull2f.js";

export class Hull2d {
  planeArray: Plane2d[] | null;

  /** A hull of count planes still to set, of the planes given, around a box (normals pointing in), or a copy of a hull. */
  constructor(planes: number | Plane2d[] | Box2d | Hull2d | null | Hull2f) {
    // The Hull2 of the other precision: its parts, converted.
    if (planes instanceof Hull2f) planes = new Hull2d(planes.planeArray === null ? null : planes.planeArray.map((p) => new Plane2d(p)));
    if (planes === null) this.planeArray = null;
    else if (typeof planes === "number") this.planeArray = Array.from({ length: planes }, () => new Plane2d(new V2d(0, 0), 0));
    else if (Array.isArray(planes)) this.planeArray = planes;
    else if (planes instanceof Hull2d) this.planeArray = planes.planeArray === null ? null : planes.planeArray.slice();
    else {
      const min = planes.min, max = planes.max;
      this.planeArray = [new Plane2d(new V2d(1, 0), min), new Plane2d(new V2d(0, 1), min), new Plane2d(new V2d(-1, 0), max), new Plane2d(new V2d(0, -1), max)];
    }
  }

  static get invalid(): Hull2d { return new Hull2d(null); }
  get isValid(): boolean { return this.planeArray !== null; }
  get isInvalid(): boolean { return this.planeArray === null; }
  get planeCount(): number { return this.planeArray!.length; }

  /** The hull of a polygon's edges, normals pointing in for a counter-clockwise polygon (Aardvark.Base's ToInwardHull). */
  static fromPolygon(polygon: readonly V2d[], pointCount: number = 0): Hull2d {
    if (pointCount === 0) pointCount = polygon.length;
    const planes: Plane2d[] = [];
    let p0 = polygon[pointCount - 1]!;
    for (let i = 0; i < pointCount; i++) {
      const p1 = polygon[i]!;
      planes.push(new Plane2d(new V2d(-(p1.y - p0.y), p1.x - p0.x).normalize(), p0));
      p0 = p1;
    }
    return new Hull2d(planes);
  }

  equals(other: unknown): boolean {
    if (!(other instanceof Hull2d) || this.planeArray === null || other.planeArray === null) return false;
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
  transformed(trafo: Trafo2d): Hull2d {
    const inverseTransposed = trafo.backward.transpose();
    return new Hull2d(this.planeArray!.map((p) => new Plane2d(inverseTransposed.transformDir(p.normal).normalize(), trafo.forward.transformPos(p.point))));
  }

  /** The same lines facing the other way. */
  reversed(): Hull2d { return new Hull2d(this.planeArray!.map((p) => p.reversed)); }
  /** Turns every line of this hull around, in place. */
  reverse(): void { const planes = this.planeArray!; for (let i = 0; i < planes.length; i++) planes[i] = planes[i]!.reversed; }

  /** Whether a point lies at least `offset` inside every line of a hull whose normals point in (Aardvark.Base's IsInsideInwardHull). */
  containsInward(point: V2d, offset: number = 0): boolean {
    for (const p of this.planeArray!) if (p.height(point) < offset) return false;
    return true;
  }

  /** The corners of a hull whose normals point out: the crossings of two of its lines that no other line cuts off. */
  computeCorners(): V2d[] {
    const planes = this.planeArray!, corners: V2d[] = [];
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
