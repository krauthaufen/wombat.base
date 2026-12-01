// Cell and Cell2d against Aardvark.Base's answers (tests/mirror/aardvark/Cell.json, Cell2d.json), replayed here
// because the general mirror test (tests/mirror/mirror.test.ts) compares numbers only: the cells hold their
// 64-bit coordinates as bigint, which it takes for a difference, and it does not know the shift operators.
// Every member with sample calls has to answer as Aardvark.Base did, but those that need a 64-bit vector
// (V3l, V2l), which this library does not have.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as W from "../../src/index.js";

const lib = W as unknown as Record<string, any>;
type Tagged = { t: string; v: unknown[] };
type Case = { self: unknown; args: unknown[]; result: unknown };
type Member = { kind: string; static: boolean; name: string; params: string[]; returns: string; cases: Case[] };
const camel = (name: string) => name[0]!.toLowerCase() + name.slice(1);
const num = (x: unknown): number => (x === "NaN" ? NaN : x === "Infinity" ? Infinity : x === "-Infinity" ? -Infinity : (x as number));

function decode(value: unknown): unknown {
  if (value === null || typeof value !== "object") return typeof value === "string" ? num(value) : value;
  const { t, v } = value as Tagged;
  if (t.endsWith("[]")) return v.map(decode);
  const C = lib[t];
  if (C === undefined) throw new Error("no type " + t);
  const parts = v.map(decode);
  return /^Box/.test(t) ? C.fromMinMax(parts[0], parts[1]) : new C(...parts);
}

/** A result as plain numbers: a cell as its coordinates and exponent, a vector or box as its components. */
function plain(value: any): unknown {
  if (value === undefined || value === null) return null;
  if (typeof value === "bigint") return Number(value);
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(plain);
  if (value instanceof W.Cell) return [Number(value.x), Number(value.y), Number(value.z), value.exponent];
  if (value instanceof W.Cell2d) return [Number(value.x), Number(value.y), value.exponent];
  if (typeof value.min === "object" && typeof value.max === "object") return [plain(value.min), plain(value.max)];
  return Array.from(value._data as ArrayLike<number>);
}
function expected(value: unknown): unknown {
  if (value === null || typeof value !== "object") return typeof value === "string" ? num(value) : value;
  return (value as Tagged).v.map(expected);
}

for (const type of ["Cell", "Cell2d"]) {
  describe(`${type} answers as Aardvark.Base`, () => {
    const { members } = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "mirror", "aardvark", type + ".json"), "utf8")) as { members: Member[] };
    const C = lib[type];
    for (const m of members) {
      if (m.cases.length === 0 || m.params.some((p) => /^V\dl/.test(p))) continue;
      it(`${m.static ? "static " : ""}${m.name}(${m.params.join(", ")})`, () => {
        for (const c of m.cases) {
          const args = c.args.map(decode);
          let got: unknown;
          if (m.kind === "ctor") got = new C(...args);
          else if (m.name === "op_Equality") got = (args[0] as any).equals(args[1]);
          else if (m.name === "op_Inequality") got = !(args[0] as any).equals(args[1]);
          else if (m.name === "op_LeftShift") got = C["<<"](...args);
          else if (m.name === "op_RightShift") got = C[">>"](...args);
          else {
            const target = m.static ? C : (decode(c.self) as any);
            const member = target[camel(m.name)];
            got = typeof member === "function" ? member.call(target, ...args) : member;
          }
          expect(plain(got), JSON.stringify(c)).toEqual(expected(c.result));
        }
      });
    }
  });
}
