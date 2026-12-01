// The mirror of Aardvark.Base: every public member of the mirrored types, called with the sample values in
// tests/mirror/aardvark/*.json, gives what Aardvark.Base gave (tools/mirror/fixtures.fsx wrote those from the real
// library). tests/mirror/status.json lists, per type, the members that are not there yet and those that answer
// differently; the test fails when a member outside that list is missing or wrong, and when a listed one has
// become right, so the list can only shrink. MIRROR_UPDATE=1 rewrites the list.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as W from "../../src/index.js";

const dir = path.join(__dirname, "aardvark");
const statusPath = path.join(__dirname, "status.json");
const lib = W as unknown as Record<string, any>;

type Tagged = { t: string; v: unknown[] };
type Case = { self: unknown; args: unknown[]; result: unknown };
type Member = { kind: string; static: boolean; name: string; from: string; params: string[]; returns: string; cases: Case[] };

const num = (x: unknown): number => (x === "NaN" ? NaN : x === "Infinity" ? Infinity : x === "-Infinity" ? -Infinity : (x as number));

/** A value of the fixtures as an instance of the library; undefined when the library has no such type yet. */
function decode(value: unknown): unknown {
  if (value === null || typeof value !== "object") return typeof value === "string" ? num(value) : value;
  const { t, v } = value as Tagged;
  if (t.endsWith("[]")) { const items = v.map(decode); return items.some((i) => i === undefined) ? undefined : items; }
  const C = lib[t];
  if (C === undefined) return undefined;
  if (/^V[234][dfil]$/.test(t) || t === "Rot3d" || t === "Range1d") return new C(...v.map(num));
  if (/^M\d\d[df]$/.test(t)) return C.fromArray(v.map(num));
  const parts = v.map(decode);
  if (parts.some((p) => p === undefined)) return undefined;
  switch (t) {
    case "Euclidean3d": return new C(parts[0], parts[1]);
    case "Similarity3d": return new C(parts[1], parts[0]);
    case "Scale3d": case "Shift3d": return new C(new lib.V3d(...v.map(num)));
    case "Affine3d": return new C(parts[0], parts[1]);
    case "Trafo3d": return C.fromMatrices ? C.fromMatrices(parts[0], parts[1]) : undefined;
    case "Box3d": case "Box2d": return C.fromMinMax ? C.fromMinMax(parts[0], parts[1]) : undefined;
    case "Ray3d": case "Plane3d": case "Line3d": case "Sphere3d": return new C(parts[0], parts[1]);
    case "Hull3d": return new C(parts[0]);
    case "FastHull3d": return new C(parts[0]);
    case "OrientedBox3d": return new C(parts[0], parts[1]);
    default: return undefined;
  }
}

/** A result of the library in the fixtures' form, by the type Aardvark.Base says the member returns. */
function encode(value: any, type: string): unknown {
  if (value === undefined || value === null) return value;
  if (type.endsWith("[]")) return { t: type, v: Array.from(value as ArrayLike<unknown>, (item) => encode(item, type.slice(0, -2))) };
  if (type === "Boolean" || type === "Double" || type === "Single" || type === "Int32" || type === "Int64" || type === "UInt32") return value;
  const comps = (names: string[]) => ({ t: type, v: names.map((n) => value[n]) });
  if (/^V2[dfil]$/.test(type)) return comps(["x", "y"]);
  if (/^V3[dfil]$/.test(type)) return comps(["x", "y", "z"]);
  if (/^V4[dfil]$/.test(type)) return comps(["x", "y", "z", "w"]);
  if (/^M\d\d[df]$/.test(type)) return { t: type, v: Array.from(value._data as ArrayLike<number>) };
  switch (type) {
    case "Rot3d": return comps(["w", "x", "y", "z"]);
    case "Euclidean3d": return { t: type, v: [encode(value.rot, "Rot3d"), encode(value.trans, "V3d")] };
    case "Similarity3d": return { t: type, v: [value.scale, encode(value.euclidean, "Euclidean3d")] };
    case "Scale3d": case "Shift3d": return comps(["x", "y", "z"]);
    case "Affine3d": return { t: type, v: [encode(value.linear, "M33d"), encode(value.trans, "V3d")] };
    case "Trafo3d": return { t: type, v: [encode(value.forward, "M44d"), encode(value.backward, "M44d")] };
    case "Box3d": return { t: type, v: [encode(value.min, "V3d"), encode(value.max, "V3d")] };
    case "Box2d": return { t: type, v: [encode(value.min, "V2d"), encode(value.max, "V2d")] };
    case "Range1d": return { t: type, v: [value.min, value.max] };
    case "Ray3d": return { t: type, v: [encode(value.origin, "V3d"), encode(value.direction, "V3d")] };
    case "Plane3d": return { t: type, v: [encode(value.normal, "V3d"), value.distance] };
    case "Line3d": return { t: type, v: [encode(value.p0, "V3d"), encode(value.p1, "V3d")] };
    case "Sphere3d": return { t: type, v: [encode(value.center, "V3d"), value.radius] };
    case "Hull3d": return { t: type, v: [encode(value.planeArray, "Plane3d[]")] };
    case "FastHull3d": return { t: type, v: [encode(value.hull, "Hull3d")] };
    case "OrientedBox3d": return { t: type, v: [encode(value.box, "Box3d"), encode(value.trafo, "Euclidean3d")] };
    default: return value;
  }
}

function same(actual: unknown, expected: unknown, single: boolean): boolean {
  if (expected === null || typeof expected !== "object") {
    if (typeof expected === "boolean") return actual === expected;
    const e = num(expected), a = actual as number;
    if (typeof a !== "number") return false;
    if (Number.isNaN(e)) return Number.isNaN(a);
    if (!Number.isFinite(e)) return a === e;
    return Math.abs(a - e) <= (single ? 1e-5 : 1e-9) * Math.max(1, Math.abs(e));
  }
  const a = actual as Tagged, e = expected as Tagged;
  if (a === null || typeof a !== "object" || !Array.isArray(a.v) || a.v.length !== e.v.length) return false;
  const float = single || /[234]f|\d\df/.test(e.t);
  return e.v.every((item, i) => same(a.v[i], item, float));
}

const operators: Record<string, string> = { op_Addition: "+", op_Subtraction: "-", op_Multiply: "*", op_Division: "/", op_Modulus: "%", op_Equality: "==", op_Inequality: "!=", op_UnaryNegation: "neg",
  op_LessThan: "<", op_GreaterThan: ">", op_LessThanOrEqual: "<=", op_GreaterThanOrEqual: ">=" };
/** Aardvark.Base's name in this library: the first letter lowered, a name all in capitals lowered whole (OOI is ooi). */
const camel = (name: string) => (/^[A-Z0-9]+$/.test(name) ? name.toLowerCase() : name[0]!.toLowerCase() + name.slice(1));

/** Calls the member; "missing" when the library has no such type or member. */
function call(type: string, member: Member, c: Case): { missing: true } | { missing: false; value: unknown } {
  const C = lib[type];
  if (C === undefined) return { missing: true };
  const args = c.args.map(decode);
  if (args.some((a) => a === undefined)) return { missing: true };
  if (member.kind === "ctor") return { missing: false, value: new C(...args) };
  if (member.kind === "operator") {
    const name = operators[member.name];
    const f = name === "neg" ? C.neg ?? C["neg"] : name && C[name];
    return typeof f === "function" ? { missing: false, value: f.call(C, ...args) } : { missing: true };
  }
  const name = camel(member.name);
  const target = member.static ? C : decode(c.self);
  if (target === undefined || target === null) return { missing: true };
  if (!(name in (target as object)) && (target as any)[name] === undefined) return { missing: true };
  const found = (target as any)[name];
  if (typeof found === "function") return { missing: false, value: found.call(target, ...args) };
  return args.length === 0 ? { missing: false, value: found } : { missing: true };
}

const key = (m: Member) => `${m.static ? "static " : ""}${m.name}(${m.params.join(",")})`;
const status: Record<string, { missing: string[]; different: string[]; untested: string[] }> = fs.existsSync(statusPath) ? JSON.parse(fs.readFileSync(statusPath, "utf8")) : {};
const found: typeof status = {};

describe("the mirror of Aardvark.Base", () => {
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const { type, members } = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as { type: string; members: Member[] };
    it(type, () => {
      const missing: string[] = [], different: string[] = [], untested: string[] = [];
      for (const member of members) {
        if (member.cases.length === 0) { untested.push(key(member)); continue; }
        let state = "same";
        for (const c of member.cases) {
          let result: ReturnType<typeof call>;
          try { result = call(type, member, c); } catch { state = "different"; break; }
          if (result.missing) { state = "missing"; break; }
          let encoded: unknown;
          try { encoded = encode(result.value, member.returns); } catch { state = "different"; break; }
          if (!same(encoded, c.result, /f$|^Single$/.test(member.returns))) { state = "different"; break; }
        }
        if (state === "missing") missing.push(key(member)); else if (state === "different") different.push(key(member));
      }
      found[type] = { missing: [...new Set(missing)].sort(), different: [...new Set(different)].sort(), untested: [...new Set(untested)].sort() };
      if (process.env.MIRROR_UPDATE) return;
      const known = status[type] ?? { missing: [], different: [], untested: [] };
      // Nothing may be missing or different that the list does not name, and nothing named may have become right.
      expect(found[type].missing).toEqual(known.missing);
      expect(found[type].different).toEqual(known.different);
    });
  }
  it("the list of what is not mirrored is up to date", () => {
    if (process.env.MIRROR_UPDATE) fs.writeFileSync(statusPath, JSON.stringify(found, null, 1) + "\n");
    const count = (k: "missing" | "different" | "untested") => Object.values(found).reduce((n, s) => n + s[k].length, 0);
    console.log(`mirror: ${count("missing")} members missing, ${count("different")} different, ${count("untested")} without a call to check`);
  });
});
