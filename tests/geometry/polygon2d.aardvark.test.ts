// Polygon2d (and Line2d's clippings against a polygon) against Aardvark.Base: tests/geometry/polygon2d.aardvark.json
// holds calls on a few polygons with what Aardvark.Base 5.3.24 answered (written by
// tools/mirror/polygon2d-samples.fsx; the general mirror fixtures have no sample polygons). Where Aardvark.Base
// itself throws or does not return, the call only has to return here.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as W from "../../src/index.js";

type Tagged = { t: string; v: any[] };
type Call = { self: Tagged; name: string; args: unknown[]; result: unknown };
const calls = JSON.parse(fs.readFileSync(path.join(__dirname, "polygon2d.aardvark.json"), "utf8")) as Call[];
const num = (x: unknown): number => (x === "NaN" ? NaN : x === "Infinity" ? Infinity : x === "-Infinity" ? -Infinity : (x as number));
const v2 = (a: unknown[]) => new W.V2d(num(a[0]), num(a[1]));

function decode(a: unknown): unknown {
  if (Array.isArray(a)) return v2(a);
  if (a === null || typeof a !== "object") return a;
  const { t, v } = a as Tagged;
  switch (t) {
    case "Line2d": return new W.Line2d(v2(v[0]), v2(v[1]));
    case "Ray2d": return new W.Ray2d(v2(v[0]), v2(v[1]));
    case "Plane2d": return new W.Plane2d(v2(v[0]), num(v[1]));
    case "Triangle2d": return new W.Triangle2d(v2(v[0]), v2(v[1]), v2(v[2]));
    case "Quad2d": return new W.Quad2d(v2(v[0]), v2(v[1]), v2(v[2]), v2(v[3]));
    case "Box2d": return W.Box2d.fromMinMax(v2(v[0]), v2(v[1]));
    case "Polygon2d": return new W.Polygon2d(v.map(v2));
    case "Hull2d": return new W.Hull2d(v.map((p: any[]) => new W.Plane2d(v2(p[0]), num(p[1]))));
    case "Rot2d": return new W.Rot2d(num(v[0]));
    case "Euclidean2d": return new W.Euclidean2d(new W.Rot2d(num(v[0])), v2(v[1]));
    case "M44d": return W.M44d.fromArray(v.map(num));
    default: throw new Error("no type " + t);
  }
}

/** A result as numbers in nested arrays, as the samples are written. */
function plain(x: any): unknown {
  if (x === undefined || x === null || typeof x !== "object") return x;
  if (Array.isArray(x)) return x.map(plain);
  if (x instanceof W.V2d || x instanceof W.V3d) return Array.from(x._data as ArrayLike<number>);
  if (x instanceof W.Line2d) return [plain(x.p0), plain(x.p1)];
  if (x instanceof W.Box2d) return [plain(x.min), plain(x.max)];
  if (x instanceof W.M22d) return Array.from(x._data as ArrayLike<number>);
  if (x instanceof W.Polygon2d || x instanceof W.Polygon3d) return (x.points as readonly unknown[]).map(plain);
  if ("degenerated" in x) return [x.degenerated, x.indices];
  if ("distance" in x) return [x.distance, x.pi0, x.pi1, x.lineOnThis];
  throw new Error("cannot compare " + x.constructor?.name);
}

function same(actual: unknown, expected: unknown): boolean {
  if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length && expected.every((e, i) => same(actual[i], e));
  if (typeof expected === "boolean" || expected === null) return actual === expected;
  const e = num(expected), a = actual as number;
  if (typeof a !== "number") return false;
  if (Number.isNaN(e)) return Number.isNaN(a);
  if (!Number.isFinite(e)) return a === e;
  return Math.abs(a - e) <= 1e-9 * Math.max(1, Math.abs(e));
}

describe("Polygon2d answers as Aardvark.Base", () => {
  const byName = new Map<string, Call[]>();
  for (const c of calls) { const k = `${c.self.t}.${c.name}`; byName.set(k, [...(byName.get(k) ?? []), c]); }
  for (const [name, group] of byName) {
    it(`${name} (${group.length} calls)`, () => {
      for (const c of group) {
        const self = decode(c.self) as any, args = c.args.map(decode);
        const member = self[c.name];
        const got = plain(typeof member === "function" ? member.call(self, ...args) : member);
        // Aardvark.Base has no answer: it is enough that there is one here.
        if (c.result === "does not return" || c.result === "throws") continue;
        if (!same(got, c.result)) expect(got, JSON.stringify({ self: c.self, args: c.args })).toEqual(c.result);
      }
    });
  }
});
