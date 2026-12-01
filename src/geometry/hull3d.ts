// Hull3d and FastHull3d of Aardvark.Base: a convex region as the planes around it (normals pointing out), and the
// same with, per plane, which corner of an axis-aligned box lies farthest inside, so that many boxes are tested
// against one hull cheaply. Ported from Aardvark.Base's Hull3_auto.cs and IntersectionTests_auto.cs.

import { V3d } from "../vector/v3d.js";
import { Box3d } from "../box/box3d.js";
import { Plane3d } from "./plane3d.js";
import type { Ray3d } from "./ray3d.js";
import type { Line3d } from "./line3d.js";
import type { Sphere3d } from "./sphere3d.js";
import type { Trafo3d } from "../trafo/trafo3d.js";
import { Hull3f, FastHull3f } from "./hull3f.js";

const TINY = 4 * 2.220446049250313e-16;
const height = (p: Plane3d, v: V3d): number => p.normal.x * v.x + p.normal.y * v.y + p.normal.z * v.z - p.distance;
const pointOf = (p: Plane3d): V3d => new V3d(p.normal.x * p.distance, p.normal.y * p.distance, p.normal.z * p.distance);
const planeAt = (normal: V3d, point: V3d): Plane3d => new Plane3d(normal, normal.x * point.x + normal.y * point.y + normal.z * point.z);
/** A box's corner by index: bit 0 takes x from max, bit 1 y, bit 2 z. */
const corner = (box: Box3d, i: number): V3d => { const a = box.min, b = box.max; return new V3d(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z); };

export class Hull3d {
  planeArray: Plane3d[] | null;

  /** A hull of count planes still to set, of the planes given, around a box, or a copy of a hull. */
  constructor(planes: number | Plane3d[] | Box3d | Hull3d | null | Hull3f) {
    // The Hull3 of the other precision: its parts, converted.
    if (planes instanceof Hull3f) planes = new Hull3d(planes.planeArray === null ? null : planes.planeArray.map((p) => new Plane3d(p)));
    if (planes === null) this.planeArray = null;
    else if (typeof planes === "number") this.planeArray = Array.from({ length: planes }, () => new Plane3d(new V3d(0, 0, 0), 0));
    else if (Array.isArray(planes)) this.planeArray = planes;
    else if (planes instanceof Hull3d) this.planeArray = planes.planeArray === null ? null : planes.planeArray.slice();
    else {
      const min = planes.min, max = planes.max;
      this.planeArray = [
        planeAt(new V3d(-1, 0, 0), min), planeAt(new V3d(0, -1, 0), min), planeAt(new V3d(0, 0, -1), min),
        planeAt(new V3d(1, 0, 0), max), planeAt(new V3d(0, 1, 0), max), planeAt(new V3d(0, 0, 1), max),
      ];
    }
  }

  static get invalid(): Hull3d { return new Hull3d(null); }
  get isValid(): boolean { return this.planeArray !== null; }
  get isInvalid(): boolean { return this.planeArray === null; }
  get planeCount(): number { return this.planeArray!.length; }

  equals(other: unknown): boolean {
    if (!(other instanceof Hull3d) || this.planeArray === null || other.planeArray === null) return false;
    for (let i = 0; i < this.planeArray.length; i++) if (!this.planeArray[i]!.equals(other.planeArray[i])) return false;
    return true;
  }

  /** The hull under a transform: normals by the inverse transposed, a point of each plane by the transform. */
  transformed(trafo: Trafo3d): Hull3d {
    const planes = this.planeArray!, inverseTransposed = trafo.backward.transpose();
    return new Hull3d(planes.map((p) => planeAt(inverseTransposed.transformDir(p.normal).normalize(), trafo.forward.transformPos(pointOf(p)))));
  }

  /** The same planes facing the other way. */
  reversed(): Hull3d { return new Hull3d(this.planeArray!.map((p) => new Plane3d(p.normal.neg(), -p.distance))); }
  /** Turns every plane of this hull around, in place. */
  reverse(): void { const planes = this.planeArray!; for (let i = 0; i < planes.length; i++) planes[i] = new Plane3d(planes[i]!.normal.neg(), -planes[i]!.distance); }

  /** Inside or on every plane. */
  contains(what: V3d | Sphere3d): boolean {
    const planes = this.planeArray!;
    if (what instanceof V3d) { for (const p of planes) if (height(p, what) > 0) return false; return true; }
    for (const p of planes) if (height(p, what.center) > -what.radius) return false;
    return true;
  }

  /** Where a ray enters or leaves the hull between two parameters; undefined when it does not meet it. */
  intersectsRay(ray: Ray3d, tMin: number, tMax: number): number | undefined {
    const at = (t: number) => new V3d(ray.origin.x + ray.direction.x * t, ray.origin.y + ray.direction.y * t, ray.origin.z + ray.direction.z * t);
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

  intersects(what: Box3d | Sphere3d | Ray3d | Line3d | Plane3d): boolean {
    const planes = this.planeArray!;
    const w = what as any;
    if (what instanceof Box3d) {
      if (what.isInvalid()) return false;
      const min = what.min, max = what.max;
      for (const p of planes) {
        // The box's corner farthest against the plane's normal.
        const near = new V3d(p.normal.x >= 0 ? min.x : max.x, p.normal.y >= 0 ? min.y : max.y, p.normal.z >= 0 ? min.z : max.z);
        if (height(p, near) > 0) return false;
      }
      return true;
    }
    if (w.center !== undefined && w.radius !== undefined && w.normal === undefined) {
      if (w.radius < 0) return false;
      for (const p of planes) if (height(p, w.center) > w.radius) return false;
      return true;
    }
    // A Line3d also has an origin and a direction: it is told by its end points first.
    if (w.p0 !== undefined && w.p1 !== undefined) return this.intersectsLine(w.p0, w.p1);
    if (w.origin !== undefined && w.direction !== undefined) return this.intersectsRay(w, -Infinity, Infinity) !== undefined;
    // A plane: some plane of the hull cuts it in a line that meets the hull.
    const plane = what as Plane3d;
    for (const p of planes) {
      const d = p.normal.cross(plane.normal);
      const l2 = d.lengthSquared();
      if (l2 < 1e-18) continue;
      const origin = plane.normal.cross(d).mul(p.distance).add(d.cross(p.normal).mul(plane.distance)).div(l2);
      if (this.intersectsRay({ origin, direction: d } as Ray3d, -Infinity, Infinity) !== undefined) return true;
    }
    return false;
  }

  intersectsLine(p0: V3d, p1: V3d): boolean {
    if (this.contains(p0) || this.contains(p1)) return true;
    return this.intersectsRay({ origin: p0, direction: p1.sub(p0) } as Ray3d, 0, 1) !== undefined;
  }
}

export class FastHull3d {
  hull: Hull3d;
  minCornerIndexArray: number[];

  constructor(hull: number | Hull3d | FastHull3d | FastHull3f) {
    // The FastHull3 of the other precision: its parts, converted.
    if (hull instanceof FastHull3f) hull = new FastHull3d(new Hull3d(hull.hull));
    if (typeof hull === "number") { this.hull = new Hull3d(hull); this.minCornerIndexArray = new Array<number>(hull).fill(0); }
    else if (hull instanceof FastHull3d) { this.hull = new Hull3d(hull.hull); this.minCornerIndexArray = hull.minCornerIndexArray.slice(); }
    else { this.hull = hull; this.minCornerIndexArray = FastHull3d.minCorners(hull.planeArray!); }
  }

  /** Per plane the box corner to test first: where the normal points down an axis, the box's max on that axis. */
  private static minCorners(planes: Plane3d[]): number[] {
    return planes.map((p) => (p.normal.x < 0 ? 1 : 0) | (p.normal.y < 0 ? 2 : 0) | (p.normal.z < 0 ? 4 : 0));
  }

  transformed(trafo: Trafo3d): FastHull3d { return new FastHull3d(this.hull.transformed(trafo)); }

  /** Whether a box, given as its eight corners (bit 0 x, bit 1 y, bit 2 z), is not wholly outside some plane. */
  intersectsAxisAlignedBox(corners: V3d[]): boolean {
    const planes = this.hull.planeArray!;
    for (let i = 0; i < planes.length; i++) if (height(planes[i]!, corners[this.minCornerIndexArray[i]!]!) > 0) return false;
    return true;
  }

  intersects(box: Box3d): boolean {
    const planes = this.hull.planeArray!;
    for (let i = 0; i < planes.length; i++) if (height(planes[i]!, corner(box, this.minCornerIndexArray[i]!)) > 0) return false;
    return true;
  }
}
