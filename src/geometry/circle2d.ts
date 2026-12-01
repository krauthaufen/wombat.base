// Circle2d — center + radius in 2D.

import { V2d } from "../vector/v2d.js";
import { Trafo2d } from "../trafo/trafo2d.js";
import { Box2d } from "../box/box2d.js";
import { combineHash, hashNumber } from "../internal/hash.js";
import type { Line2d } from "./line2d.js";
import type { Triangle2d } from "./triangle2d.js";
import type { Quad2d } from "./quad2d.js";
import * as G from "./fun2d.js";
import { Circle2f } from "./circle2f.js";

export class Circle2d {
  readonly center: V2d;
  readonly radius: number;

  /** (center, radius), (center, a point on the circle), the circle through three points, or a copy. */
  constructor(center: V2d, radius: number);
  constructor(center: V2d, pointOnCircle: V2d);
  constructor(a: V2d, b: V2d, c: V2d);
  constructor(circle: Circle2d);
  constructor(other: Circle2f);
  constructor(a: V2d | Circle2d | Circle2f, b?: number | V2d, c?: V2d) {
    // The Circle2 of the other precision: its parts, converted.
    if (a instanceof Circle2f) a = new Circle2d(new V2d(a.center), a.radius);
    if (a instanceof Circle2d) { this.center = a.center; this.radius = a.radius; return; }
    if (typeof b === "number") { this.center = a; this.radius = b; return; }
    if (c === undefined) { this.center = a; this.radius = b!.sub(a).length(); return; }
    // The center is where the perpendicular bisectors of a-b and b-c cross.
    const n0 = b!.sub(a).normalize(), n1 = c.sub(b!).normalize();
    const center = G.planeIntersectsPlane(n0, n0.x * (a.x + b!.x) * 0.5 + n0.y * (a.y + b!.y) * 0.5, n1, n1.x * (b!.x + c.x) * 0.5 + n1.y * (b!.y + c.y) * 0.5);
    if (center === undefined) throw new Error("Cannot construct circle because given points are collinear.");
    this.center = center;
    this.radius = a.sub(center).length();
  }

  static get zero(): Circle2d { return new Circle2d(new V2d(0, 0), 0); }
  static get invalid(): Circle2d { return new Circle2d(new V2d(NaN, NaN), -1); }
  static get unit(): Circle2d { return new Circle2d(new V2d(0, 0), 1); }

  get isInvalid(): boolean { return this.radius < 0 || Number.isNaN(this.radius) || Number.isNaN(this.center.x) || Number.isNaN(this.center.y); }
  get isValid(): boolean { return this.radius >= 0 && !(Number.isNaN(this.center.x) || Number.isNaN(this.center.y)); }
  get radiusSquared(): number { return this.radius * this.radius; }
  /** The largest axis-aligned square inside a circle of this radius about the origin (as Aardvark.Base: not moved to the center). */
  get inscribedSquare(): Box2d { const a = Math.sqrt(this.radius * this.radius * 0.5); return Box2d.fromMinMax(new V2d(-a, -a), new V2d(a, a)); }
  get boundingBox2d(): Box2d {
    return Box2d.fromMinMax(new V2d(this.center.x - this.radius, this.center.y - this.radius), new V2d(this.center.x + this.radius, this.center.y + this.radius));
  }

  area(): number { return Math.PI * this.radius * this.radius; }
  circumference(): number { return 2 * Math.PI * this.radius; }

  /** A point inside or on the circle; a segment, triangle or quad with all its points so; a circle wholly inside. */
  contains(p: V2d | Line2d | Triangle2d | Quad2d | Circle2d): boolean {
    if (p instanceof V2d) return p.sub(this.center).lengthSquared() <= this.radius * this.radius;
    if (p instanceof Circle2d) return p.center.sub(this.center).length() + p.radius <= this.radius;
    const g = p as Quad2d;
    return this.contains(g.p0) && this.contains(g.p1) && (g.p2 === undefined || this.contains(g.p2)) && (g.p3 === undefined || this.contains(g.p3));
  }

  /** The point of the circle closest to a point (NaN for the center itself). */
  getClosestPointOn(query: V2d): V2d {
    const d = query.sub(this.center), l = d.length();
    return new V2d(this.center.x + this.radius * (d.x / l), this.center.y + this.radius * (d.y / l));
  }

  approximateEquals(other: Circle2d, tolerance: number = G.TINY): boolean {
    return this.center.approximateEquals(other.center, tolerance) && Math.abs(this.radius - other.radius) <= tolerance;
  }

  closestPoint(p: V2d): V2d {
    const d = p.sub(this.center);
    const l = d.length();
    if (l === 0) return this.center.add(new V2d(this.radius, 0));
    return this.center.add(d.mul(this.radius / l));
  }

  distance(p: V2d): number {
    return Math.abs(p.sub(this.center).length() - this.radius);
  }

  intersects(other: Circle2d | Box2d): boolean {
    if (other instanceof Box2d) {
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
   * - Two `V2d` points where the circles cross,
   * - One `V2d` point for tangency,
   * - `undefined` for disjoint or one fully inside the other.
   */
  intersection(other: Circle2d): V2d | [V2d, V2d] | undefined {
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
    const perp = new V2d(-d2v.y / d, d2v.x / d);
    return [mid.add(perp.mul(h)), mid.sub(perp.mul(h))];
  }

  transformed(t: Trafo2d): Circle2d {
    const c = t.transformPos(this.center);
    // conservative radius scale via |T·unitX|, |T·unitY|
    const sx = t.transformDir(V2d.unitX).length();
    const sy = t.transformDir(V2d.unitY).length();
    return new Circle2d(c, this.radius * Math.max(sx, sy));
  }

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Circle2d)) return false;
    return this.center.equals(other.center) && this.radius === other.radius;
  }

  approxEqual(other: Circle2d, eps: number): boolean {
    return this.center.approxEqual(other.center, eps) && Math.abs(this.radius - other.radius) <= eps;
  }

  getHashCode(): number {
    return combineHash(this.center.getHashCode(), hashNumber(this.radius));
  }

  toString(): string {
    return `Circle2d(c=${this.center.toString()}, r=${this.radius})`;
  }
}
