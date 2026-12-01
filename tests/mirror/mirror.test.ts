// The mirror of Aardvark.Base: every public member of the mirrored types, called with the sample values in
// tests/mirror/aardvark/*.json, gives what Aardvark.Base gave (tools/mirror/fixtures.fsx wrote those from the real
// library). tests/mirror/status/<Type>.json lists the members that are not there yet and those that answer
// differently; the test fails when a member outside that list is missing or wrong, and when a listed one has
// become right, so the lists can only shrink. MIRROR_UPDATE=1 rewrites them. A member that returns nothing
// ("mutator") is checked by what it leaves in the value it was called on.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as W from "../../src/index.js";

const dir = path.join(__dirname, "aardvark");
const statusDir = path.join(__dirname, "status");
const lib = W as unknown as Record<string, any>;

type Tagged = { t: string; v: unknown[] };
type Case = { self: unknown; args: unknown[]; result: unknown };
type Member = { kind: string; static: boolean; name: string; from: string; params: string[]; returns: string; cases: Case[] };

const num = (x: unknown): number => (x === "NaN" ? NaN : x === "Infinity" ? Infinity : x === "-Infinity" ? -Infinity : (x as number));

/** Aardvark.Base's name in this library: the first letter lowered, a name all in capitals lowered whole (OOI is ooi). The swizzle POWN alone keeps its
 * capitals, because pown is Aardvark.Base's Pown, and GetValue is getValueAt: an object with a getValue function is an
 * adaptive value to wombat.adaptive and the packages on it. */
const camel = (name: string) => (name === "GetValue" ? "getValueAt" : name === "POWN" ? name : /^[A-Z0-9]+$/.test(name) ? name.toLowerCase() : name[0]!.toLowerCase() + name.slice(1));
const shapes: Record<string, string[]> = JSON.parse(fs.readFileSync(path.join(__dirname, "shapes.json"), "utf8"));
/** V3d is of the family V3, Box2i of Box2: a type without its scalar's letter. */
const familyOf = (t: string) => (/\d[dfil]$/.test(t) && !t.startsWith("Cell") ? t.slice(0, -1) : t);
const isMatrix = (t: string) => /^M\d\d[df]$/.test(t);

/** A value of the fixtures as an instance of the library; undefined when the library has no such type yet. */
function decode(value: unknown): unknown {
  if (value === null || typeof value !== "object") return typeof value === "string" ? num(value) : value;
  const { t, v } = value as Tagged;
  if (t.endsWith("[]")) { const items = v.map(decode); return items.some((i) => i === undefined) ? undefined : items; }
  const C = lib[t];
  if (C === undefined) return undefined;
  if (isMatrix(t)) return C.fromArray(v.map(num));
  const parts = v.map(decode);
  if (parts.some((p) => p === undefined)) return undefined;
  // The classes whose constructors do not take Aardvark.Base's parts in its order (yet).
  switch (familyOf(t)) {
    case "Similarity3": case "Similarity2": return new C(parts[1], parts[0]);
    case "Scale3": case "Shift3": return new C(new lib.V3d(...parts));
    case "Scale2": case "Shift2": return new C(new lib.V2d(...parts));
    case "Trafo3": case "Trafo2": return typeof C.fromMatrices === "function" ? C.fromMatrices(parts[0], parts[1]) : new C(parts[0], parts[1]);
    case "Box3": case "Box2": return typeof C.fromMinMax === "function" ? C.fromMinMax(parts[0], parts[1]) : new C(parts[0], parts[1]);
    default: return new C(...parts);
  }
}

/** A result of the library in the fixtures' form: a class is its parts (shapes.json), by its own name. */
function encode(value: any, type: string): unknown {
  if (value === undefined || value === null || typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "bigint") return Number(value);
  if (Array.isArray(value) || (type.endsWith("[]") && typeof value.length === "number")) {
    const items = Array.from(value as ArrayLike<any>);
    // An array inside a value comes without its type: it is an array of what it holds.
    const of = type.endsWith("[]") ? type.slice(0, -2) : typeof items[0] === "number" ? "Double" : items[0]?.constructor?.name ?? "";
    return { t: of + "[]", v: items.map((item) => encode(item, of)) };
  }
  const t = type && lib[type] ? type : value.constructor?.name ?? type;
  if (isMatrix(t)) return { t, v: Array.from(value._data as ArrayLike<number>) };
  const names = shapes[familyOf(t)];
  if (names === undefined) return value;
  return { t, v: names.map((name) => { const part = value[camel(name)]; const got = typeof part === "function" ? part.call(value) : part; return encode(got, got?.constructor?.name ?? ""); }) };
}

function same(actual: unknown, expected: unknown, single: boolean): boolean {
  if (expected === null) return actual === null || actual === undefined;
  if (expected === null || typeof expected !== "object") {
    if (typeof expected === "boolean") return actual === expected;
    // A 64-bit whole number (a cell's coordinate) is a bigint in the library.
    const e = num(expected), a = (typeof actual === "bigint" ? Number(actual) : actual) as number;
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
  op_LessThan: "<", op_GreaterThan: ">", op_LessThanOrEqual: "<=", op_GreaterThanOrEqual: ">=",
  op_BitwiseAnd: "&", op_BitwiseOr: "|", op_ExclusiveOr: "^", op_LeftShift: "<<", op_RightShift: ">>", op_OnesComplement: "~" };

/** Calls the member; "missing" when the library has no such type or member. */
function call(type: string, member: Member, c: Case): { missing: true } | { missing: false; value: unknown } {
  const C = lib[type];
  if (C === undefined) return { missing: true };
  const args = c.args.map(decode);
  if (args.some((a) => a === undefined)) return { missing: true };
  if (member.kind === "ctor") return { missing: false, value: new C(...args) };
  if (member.kind === "operator") {
    // Equality is the equals method here (an operator "==" would change what == means for every user of the class).
    if (member.name === "op_Equality" || member.name === "op_Inequality") {
      // A number against a value (Aardvark.Base: every component equals it) is asked of the value.
      const [left, right] = typeof args[0] === "number" ? [args[1], args[0]] : [args[0], args[1]];
      const equal = typeof (left as any)?.equals === "function" ? (left as any).equals(right) : undefined;
      return equal === undefined ? { missing: true } : { missing: false, value: member.name === "op_Equality" ? equal : !equal };
    }
    const name = operators[member.name] === "neg" ? "-" : operators[member.name];
    const f = name && C[name];
    return typeof f === "function" ? { missing: false, value: f.call(C, ...args) } : { missing: true };
  }
  const name = camel(member.name);
  const target = member.static ? C : decode(c.self);
  if (target === undefined || target === null) return { missing: true };
  if (!(name in (target as object)) && (target as any)[name] === undefined) return { missing: true };
  const found = (target as any)[name];
  if (typeof found === "function") { const value = found.call(target, ...args); return { missing: false, value: member.kind === "mutator" ? target : value }; }
  return args.length === 0 ? { missing: false, value: found } : { missing: true };
}

const key = (m: Member) => `${m.static ? "static " : ""}${m.name}(${m.params.join(",")})`;
type Status = { missing: string[]; different: string[]; untested: string[] };
const statusOf = (type: string): Status => { const file = path.join(statusDir, type + ".json"); return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { missing: [], different: [], untested: [] }; };
const found: Record<string, Status> = {};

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
          if (!same(encoded, c.result, /f$|^Single$/.test(member.returns))) {
            if (process.env.MIRROR_DEBUG === `${type}:${member.name}`) console.log(key(member), "self", JSON.stringify(c.self), "args", JSON.stringify(c.args), "expected", JSON.stringify(c.result), "was", JSON.stringify(encoded));
            state = "different"; break;
          }
        }
        if (state === "missing") missing.push(key(member)); else if (state === "different") different.push(key(member));
      }
      found[type] = { missing: [...new Set(missing)].sort(), different: [...new Set(different)].sort(), untested: [...new Set(untested)].sort() };
      if (process.env.MIRROR_UPDATE) { fs.mkdirSync(statusDir, { recursive: true }); fs.writeFileSync(path.join(statusDir, type + ".json"), JSON.stringify(found[type], null, 1) + "\n"); return; }
      const known = statusOf(type);
      // Nothing may be missing or different that the list does not name, and nothing named may have become right.
      expect(found[type].missing).toEqual(known.missing);
      expect(found[type].different).toEqual(known.different);
    });
  }
  it("the list of what is not mirrored is up to date", () => {
    const count = (k: "missing" | "different" | "untested") => Object.values(found).reduce((n, s) => n + s[k].length, 0);
    console.log(`mirror: ${count("missing")} members missing, ${count("different")} different, ${count("untested")} without a call to check`);
  });
});
