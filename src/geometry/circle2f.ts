// Do not edit; generated from src/geometry/circle2d.ts by tools/mirror/gen-float.mjs.
// Circle2f — center + radius in 2D.

import { V2f } from "../vector/v2f.js";
import { Trafo2f } from "../trafo/trafo2f.js";
import { Box2f } from "../box/box2f.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import type { Line2f } from "./line2f.js";
import type { Triangle2f } from "./triangle2f.js";
import type { Quad2f } from "./quad2f.js";
import * as G from "./fun2f.js";
import { Circle2d } from "./circle2d.js";

export class Circle2f {
  readonly center: V2f;
  readonly radius: number;

  /** (center, radius), (center, a point on the circle), the circle through three points, or a copy. */
  constructor(center: V2f, radius: number);
  constructor(center: V2f, pointOnCircle: V2f);
  constructor(a: V2f, b: V2f, c: V2f);
  constructor(circle: Circle2f);
  constructor(other: Circle2d);
  constructor(a: V2f | Circle2f | Circle2d, b?: number | V2f, c?: V2f) {
    // The Circle2 of the other precision: its parts, converted.
    if (a instanceof Circle2d) a = new Circle2f(new V2f(a.center), a.radius);
    if (a instanceof Circle2f) { this.center = a.center; this.radius = Math.fround(a.radius); return; }
    if (typeof b === "number") { this.center = a; this.radius = Math.fround(b); return; }
    if (c === undefined) { this.center = a; this.radius = Math.fround(b!.sub(a).length()); return; }
    // The center is where the perpendicular bisectors of a-b and b-c cross.
    const n0 = b!.sub(a).normalize(), n1 = c.sub(b!).normalize();
    const center = G.planeIntersectsPlane(n0, n0.x * (a.x + b!.x) * 0.5 + n0.y * (a.y + b!.y) * 0.5, n1, n1.x * (b!.x + c.x) * 0.5 + n1.y * (b!.y + c.y) * 0.5);
    if (center === undefined) throw new Error("Cannot construct circle because given points are collinear.");
    this.center = center;
    this.radius = Math.fround(a.sub(center).length());
  }

  static get zero(): Circle2f { return new Circle2f(new V2f(0, 0), 0); }
  static get invalid(): Circle2f { return new Circle2f(new V2f(NaN, NaN), -1); }
  static get unit(): Circle2f { return new Circle2f(new V2f(0, 0), 1); }

  get isInvalid(): boolean { return this.radius < 0 || Number.isNaN(this.radius) || Number.isNaN(this.center.x) || Number.isNaN(this.center.y); }
  get isValid(): boolean { return this.radius >= 0 && !(Number.isNaN(this.center.x) || Number.isNaN(this.center.y)); }
  get radiusSquared(): number { return Math.fround(this.radius * this.radius); }
  /** The largest axis-aligned square inside a circle of this radius about the origin (as Aardvark.Base: not moved to the center). */
  get inscribedSquare(): Box2f { const a = Math.sqrt(this.radius * this.radius * 0.5); return Box2f.fromMinMax(new V2f(-a, -a), new V2f(a, a)); }
  get boundingBox2f(): Box2f {
    return Box2f.fromMinMax(new V2f(this.center.x - this.radius, this.center.y - this.radius), new V2f(this.center.x + this.radius, this.center.y + this.radius));
  }

  area(): number { return Math.fround(Math.PI * this.radius * this.radius); }
  circumference(): number { return Math.fround(2 * Math.PI * this.radius); }

  /** A point inside or on the circle; a segment, triangle or quad with all its points so; a circle wholly inside. */
  contains(p: V2f | Line2f | Triangle2f | Quad2f | Circle2f): boolean {
    if (p instanceof V2f) return p.sub(this.center).lengthSquared() <= this.radius * this.radius;
    if (p instanceof Circle2f) return p.center.sub(this.center).length() + p.radius <= this.radius;
    const g = p as Quad2f;
    return this.contains(g.p0) && this.contains(g.p1) && (g.p2 === undefined || this.contains(g.p2)) && (g.p3 === undefined || this.contains(g.p3));
  }

  /** The point of the circle closest to a point (NaN for the center itself). */
  getClosestPointOn(query: V2f): V2f {
    const d = query.sub(this.center), l = d.length();
    return new V2f(this.center.x + this.radius * (d.x / l), this.center.y + this.radius * (d.y / l));
  }

  approximateEquals(other: Circle2f, tolerance: number = G.TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && Math.abs(this.radius - other.radius) <= tolerance;
  }

  closestPoint(p: V2f): V2f {
    const d = p.sub(this.center);
    const l = d.length();
    if (l === 0) return this.center.add(new V2f(this.radius, 0));
    return this.center.add(d.mul(this.radius / l));
  }

  distance(p: V2f): number {
    return Math.fround(Math.abs(p.sub(this.center).length() - this.radius));
  }

  intersects(other: Circle2f | Box2f): boolean {
    if (other instanceof Box2f) {
      const cx = Math.max(other.min.x, Math.min(this.center.x, other.max.x));
      const cy = Math.max(other.min.y, Math.min(this.center.y, other.max.y));
      const dx = this.center.x - cx, dy = this.center.y - cy;
      return dx * dx + dy * dy <= this.radius * this.radius;
    }
    const r = this.radius + other.radius;
    return this.center.sub(other.center).lengthSquared() <= r * r;
  }

  /**
   * Circle-circle intersection in 2D:
   * - Two `V2f` points where the circles cross,
   * - One `V2f` point for tangency,
   * - `undefined` for disjoint or one fully inside the other.
   */
  intersection(other: Circle2f): V2f | [V2f, V2f] | undefined {
    const d2v = other.center.sub(this.center);
    const d2 = d2v.lengthSquared();
    const d = Math.sqrt(d2);
    const rSum = this.radius + other.radius;
    const rDiff = Math.abs(this.radius - other.radius);
    if (d > rSum) return undefined;
    if (d < rDiff) return undefined;
    if (d === 0) return undefined;
    const a = (d2 + this.radius * this.radius - other.radius * other.radius) / (2 * d);
    const mid = this.center.add(d2v.mul(a / d));
    const h2 = this.radius * this.radius - a * a;
    if (h2 <= 0) return mid;
    const h = Math.sqrt(h2);
    // perpendicular in 2D: (-dy, dx) / d
    const perp = new V2f(-d2v.y / d, d2v.x / d);
    return [mid.add(perp.mul(h)), mid.sub(perp.mul(h))];
  }

  transformed(t: Trafo2f): Circle2f {
    const c = t.transformPos(this.center);
    // conservative radius scale via |T·unitX|, |T·unitY|
    const sx = t.transformDir(V2f.unitX).length();
    const sy = t.transformDir(V2f.unitY).length();
    return new Circle2f(c, this.radius * Math.max(sx, sy));
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Circle2f)) return false;
    return this.center.equals(other.center) && this.radius === other.radius;
  }

  approxEqual(other: Circle2f, eps: number): boolean {
    return this.center.approxEqual(other.center, eps) && Math.abs(this.radius - other.radius) <= eps;
  }

  getHashCode(): number {
    return combineHash(this.center.getHashCode(), hashNumber(this.radius));
  }

  toString(): string {
    return `Circle2f(c=${this.center.toString()}, r=${this.radius})`;
  }
}
