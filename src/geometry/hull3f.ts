// Do not edit; generated from src/geometry/hull3d.ts by tools/mirror/gen-float.mjs.
// Hull3f and FastHull3f of Aardvark.Base: a convex region as the planes around it (normals pointing out), and the
// same with, per plane, which corner of an axis-aligned box lies farthest inside, so that many boxes are tested
// against one hull cheaply. Ported from Aardvark.Base's Hull3_auto.cs and IntersectionTests_auto.cs.

import { V3f } from "../vector/v3f.js";
import { Box3f } from "../box/box3f.js";
import { Plane3f } from "./plane3f.js";
import type { Ray3f } from "./ray3f.js";
import type { Line3f } from "./line3f.js";
import type { Sphere3f } from "./sphere3f.js";
import type { Trafo3f } from "../trafo/trafo3f.js";
import { Hull3d, FastHull3d } from "./hull3d.js";

const TINY = 4 * 1.1920928955078125e-7;
const height = (p: Plane3f, v: V3f): number => p.normal.x * v.x + p.normal.y * v.y + p.normal.z * v.z - p.distance;
const pointOf = (p: Plane3f): V3f => new V3f(p.normal.x * p.distance, p.normal.y * p.distance, p.normal.z * p.distance);
const planeAt = (normal: V3f, point: V3f): Plane3f => new Plane3f(normal, normal.x * point.x + normal.y * point.y + normal.z * point.z);
/** A box's corner by index: bit 0 takes x from max, bit 1 y, bit 2 z. */
const corner = (box: Box3f, i: number): V3f => { const a = box.min, b = box.max; return new V3f(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z); };

export class Hull3f {
  planeArray: Plane3f[] | null;

  /** A hull of count planes still to set, of the planes given, around a box, or a copy of a hull. */
  constructor(planes: number | Plane3f[] | Box3f | Hull3f | null | Hull3d) {
    // The Hull3 of the other precision: its parts, converted.
    if (planes instanceof Hull3d) planes = new Hull3f(planes.planeArray === null ? null : planes.planeArray.map((p) => new Plane3f(p)));
    if (planes === null) this.planeArray = null;
    else if (typeof planes === "number") this.planeArray = Array.from({ length: planes }, () => new Plane3f(new V3f(0, 0, 0), 0));
    else if (Array.isArray(planes)) this.planeArray = planes;
    else if (planes instanceof Hull3f) this.planeArray = planes.planeArray === null ? null : planes.planeArray.slice();
    else {
      const min = planes.min, max = planes.max;
      this.planeArray = [
        planeAt(new V3f(-1, 0, 0), min), planeAt(new V3f(0, -1, 0), min), planeAt(new V3f(0, 0, -1), min),
        planeAt(new V3f(1, 0, 0), max), planeAt(new V3f(0, 1, 0), max), planeAt(new V3f(0, 0, 1), max),
      ];
    }
  }

  static get invalid(): Hull3f { return new Hull3f(null); }
  get isValid(): boolean { return this.planeArray !== null; }
  get isInvalid(): boolean { return this.planeArray === null; }
  get planeCount(): number { return this.planeArray!.length; }

  equals(other: unknown): boolean {
    if (!(other instanceof Hull3f) || this.planeArray === null || other.planeArray === null) return false;
    for (let i = 0; i < this.planeArray.length; i++) if (!this.planeArray[i]!.equals(other.planeArray[i])) return false;
    return true;
  }

  /** The hull under a transform: normals by the inverse transposed, a point of each plane by the transform. */
  transformed(trafo: Trafo3f): Hull3f {
    const planes = this.planeArray!, inverseTransposed = trafo.backward.transpose();
    return new Hull3f(planes.map((p) => planeAt(inverseTransposed.transformDir(p.normal).normalize(), trafo.forward.transformPos(pointOf(p)))));
  }

  /** The same planes facing the other way. */
  reversed(): Hull3f { return new Hull3f(this.planeArray!.map((p) => new Plane3f(p.normal.neg(), -p.distance))); }
  /** Turns every plane of this hull around, in place. */
  reverse(): void { const planes = this.planeArray!; for (let i = 0; i < planes.length; i++) planes[i] = new Plane3f(planes[i]!.normal.neg(), -planes[i]!.distance); }

  /** Inside or on every plane. */
  contains(what: V3f | Sphere3f): boolean {
    const planes = this.planeArray!;
    if (what instanceof V3f) { for (const p of planes) if (height(p, what) > 0) return false; return true; }
    for (const p of planes) if (height(p, what.center) > -what.radius) return false;
    return true;
  }

  /** Where a ray enters or leaves the hull between two parameters; undefined when it does not meet it. */
  intersectsRay(ray: Ray3f, tMin: number, tMax: number): number | undefined {
    const at = (t: number) => new V3f(ray.origin.x + ray.direction.x * t, ray.origin.y + ray.direction.y * t, ray.origin.z + ray.direction.z * t);
    if (Number.isFinite(tMin) && this.contains(at(tMin))) return tMin;
    if (Number.isFinite(tMax) && this.contains(at(tMax))) return tMax;
    const planes = this.planeArray!;
    for (let i = 0; i < planes.length; i++) {
      const p = planes[i]!;
      const along = p.normal.x * ray.direction.x + p.normal.y * ray.direction.y + p.normal.z * ray.direction.z;
      if (Math.abs(along) < TINY) continue;
      const t = -height(p, ray.origin) / along;
      if (!(t >= tMin && t <= tMax)) continue;
      const candidate = at(t);
      let contained = true;
      for (let u = 0; u < planes.length; u++) if (u !== i && height(planes[u]!, candidate) > TINY) { contained = false; break; }
      if (contained) return t;
    }
    return undefined;
  }

  intersects(what: Box3f | Sphere3f | Ray3f | Line3f | Plane3f): boolean {
    const planes = this.planeArray!;
    const w = what as any;
    if (what instanceof Box3f) {
      if (what.isInvalid()) return false;
      const min = what.min, max = what.max;
      for (const p of planes) {
        // The box's corner farthest against the plane's normal.
        const near = new V3f(p.normal.x >= 0 ? min.x : max.x, p.normal.y >= 0 ? min.y : max.y, p.normal.z >= 0 ? min.z : max.z);
        if (height(p, near) > 0) return false;
      }
      return true;
    }
    if (w.center !== undefined && w.radius !== undefined && w.normal === undefined) {
      if (w.radius < 0) return false;
      for (const p of planes) if (height(p, w.center) > w.radius) return false;
      return true;
    }
    // A Line3f also has an origin and a direction: it is told by its end points first.
    if (w.p0 !== undefined && w.p1 !== undefined) return this.intersectsLine(w.p0, w.p1);
    if (w.origin !== undefined && w.direction !== undefined) return this.intersectsRay(w, -Infinity, Infinity) !== undefined;
    // A plane: some plane of the hull cuts it in a line that meets the hull.
    const plane = what as Plane3f;
    for (const p of planes) {
      const d = p.normal.cross(plane.normal);
      const l2 = d.lengthSquared();
      if (l2 < 1e-10) continue;
      const origin = plane.normal.cross(d).mul(p.distance).add(d.cross(p.normal).mul(plane.distance)).div(l2);
      if (this.intersectsRay({ origin, direction: d } as Ray3f, -Infinity, Infinity) !== undefined) return true;
    }
    return false;
  }

  intersectsLine(p0: V3f, p1: V3f): boolean {
    if (this.contains(p0) || this.contains(p1)) return true;
    return this.intersectsRay({ origin: p0, direction: p1.sub(p0) } as Ray3f, 0, 1) !== undefined;
  }
}

export class FastHull3f {
  hull: Hull3f;
  minCornerIndexArray: number[];

  constructor(hull: number | Hull3f | FastHull3f | FastHull3d) {
    // The FastHull3 of the other precision: its parts, converted.
    if (hull instanceof FastHull3d) hull = new FastHull3f(new Hull3f(hull.hull));
    if (typeof hull === "number") { this.hull = new Hull3f(hull); this.minCornerIndexArray = new Array<number>(hull).fill(0); }
    else if (hull instanceof FastHull3f) { this.hull = new Hull3f(hull.hull); this.minCornerIndexArray = hull.minCornerIndexArray.slice(); }
    else { this.hull = hull; this.minCornerIndexArray = FastHull3f.minCorners(hull.planeArray!); }
  }

  /** Per plane the box corner to test first: where the normal points down an axis, the box's max on that axis. */
  private static minCorners(planes: Plane3f[]): number[] {
    return planes.map((p) => (p.normal.x < 0 ? 1 : 0) | (p.normal.y < 0 ? 2 : 0) | (p.normal.z < 0 ? 4 : 0));
  }

  transformed(trafo: Trafo3f): FastHull3f { return new FastHull3f(this.hull.transformed(trafo)); }

  /** Whether a box, given as its eight corners (bit 0 x, bit 1 y, bit 2 z), is not wholly outside some plane. */
  intersectsAxisAlignedBox(corners: V3f[]): boolean {
    const planes = this.hull.planeArray!;
    for (let i = 0; i < planes.length; i++) if (height(planes[i]!, corners[this.minCornerIndexArray[i]!]!) > 0) return false;
    return true;
  }

  intersects(box: Box3f): boolean {
    const planes = this.hull.planeArray!;
    for (let i = 0; i < planes.length; i++) if (height(planes[i]!, corner(box, this.minCornerIndexArray[i]!)) > 0) return false;
    return true;
  }
}
