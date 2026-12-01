// Writes, into each vector class between its "generated" markers, the members of Aardvark.Base's vectors that follow
// one pattern per family (constant
// and reordering swizzles, a scalar function per component, All.../Any... comparisons, reductions, conversions),
// for every vector class at once, as Aardvark.Base generates them from its templates. The list of what a class
// should have comes from Aardvark.Base itself (tests/mirror/aardvark/*.json); a member the class already has is left
// alone, one no rule here covers stays in the mirror test's list of missing members.
// Run: node tools/mirror/gen-vectors.mjs   (after tools/mirror/fixtures.fsx wrote the fixtures)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeLongVectors } from "./gen-vectors-long.mjs";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const fixtures = path.join(root, "tests", "mirror", "aardvark");
const classes = ["V2d", "V3d", "V4d", "V2f", "V3f", "V4f", "V2i", "V3i", "V4i", "V2ui", "V3ui", "V4ui"].filter((c) => fs.existsSync(path.join(fixtures, c + ".json")));
const known = new Set(["V2d", "V3d", "V4d", "V2f", "V3f", "V4f", "V2i", "V3i", "V4i", "V2ui", "V3ui", "V4ui", "V2b", "V3b", "V4b", "V2l", "V3l", "V4l"]);
const matrices = ["M22d", "M33d", "M44d", "M22f", "M33f", "M44f"];
const comps = ["x", "y", "z", "w"];
// GetValue is getValueAt here: wombat.adaptive (and every package on it) takes an object with a getValue function for an adaptive value.
const camel = (name) => (name === "GetValue" ? "getValueAt" : name === "POWN" ? name : /^[A-Z0-9]+$/.test(name) ? name.toLowerCase() : name[0].toLowerCase() + name.slice(1));
const kindOf = (cls) => cls.slice(2);
const scalarOf = (cls) => ({ d: "Double", f: "Single", i: "Int32", ui: "UInt32" }[kindOf(cls)]);
const wrap = (cls, e) => (kindOf(cls) === "f" ? `Math.fround(${e})` : e);
const make = (cls, parts) => `new ${cls}(${parts.join(", ")})`;

// A scalar function applied to every component: Aardvark.Base's name and the expression for a component c.
const unary = {
  Abs: (c) => `Math.abs(${c})`, Acos: (c) => `Math.acos(${c})`, AcosClamped: (c) => `Math.acos(Math.min(1, Math.max(-1, ${c})))`, Acosh: (c) => `Math.acosh(${c})`,
  Asin: (c) => `Math.asin(${c})`, AsinClamped: (c) => `Math.asin(Math.min(1, Math.max(-1, ${c})))`, Asinh: (c) => `Math.asinh(${c})`, Atan: (c) => `Math.atan(${c})`, Atanh: (c) => `Math.atanh(${c})`,
  Cbrt: (c) => `Math.cbrt(${c})`, Ceiling: (c) => `Math.ceil(${c})`, Cos: (c) => `Math.cos(${c})`, Cosh: (c) => `Math.cosh(${c})`, Exp: (c) => `Math.exp(${c})`, Floor: (c) => `Math.floor(${c})`,
  Frac: (c) => `(${c} - Math.floor(${c}))`, Log: (c) => `Math.log(${c})`, Log10: (c) => `Math.log10(${c})`, Log2: (c) => `Math.log2(${c})`, Sin: (c) => `Math.sin(${c})`, Sinh: (c) => `Math.sinh(${c})`,
  Sqrt: (c) => `Math.sqrt(${c})`, Square: (c) => `(${c} * ${c})`, Tan: (c) => `Math.tan(${c})`, Tanh: (c) => `Math.tanh(${c})`, Truncate: (c) => `Math.trunc(${c})`, Reciprocal: (c) => `(1 / ${c})`,
  Saturate: (c) => `Math.min(1, Math.max(0, ${c}))`, Signum: (c) => `Math.sign(${c})`, PowerOfTwo: (c) => `Math.pow(2, ${c})`,
  DegreesFromRadians: (c) => `(${c} * (180 / Math.PI))`, RadiansFromDegrees: (c) => `(${c} * (Math.PI / 180))`, DegreesFromGons: (c) => `(${c} * 0.9)`, GonsFromDegrees: (c) => `(${c} / 0.9)`,
  GonsFromRadians: (c) => `(${c} * (200 / Math.PI))`, RadiansFromGons: (c) => `(${c} * (Math.PI / 200))`,
};
const compare = { Smaller: "<", Greater: ">", SmallerOrEqual: "<=", GreaterOrEqual: ">=", Equal: "===", Different: "!==" };
const test = { NaN: (c) => `Number.isNaN(${c})`, Finite: (c) => `Number.isFinite(${c})`, Infinity: (c) => `(${c} === Infinity || ${c} === -Infinity)`, PositiveInfinity: (c) => `(${c} === Infinity)`, NegativeInfinity: (c) => `(${c} === -Infinity)` };
const constant = { O: "0", I: "1", N: "-1", P: "1" };

// Aardvark.Base's Fun members by the scalar function of src/fun.ts that does one component.
const funName = { ApproximateEquals: "approximateEquals", ClampWrap: "clampWrap", InvLerp: "invLerp", Lerp: "lerpOf", Linearstep: "linearstep", Log2Int: "log2Int", MapToUnitInterval: "mapToUnitInterval",
  ModP: "modP", Pow: "pow", Power: "power", Pown: "pown", Signumi: "signumi", Smoothstep: "smoothstepOf", Step: "step",
  ClampExcl: "clampExcl", GreatestCommonDivisor: "greatestCommonDivisor", LeastCommonMultiple: "leastCommonMultiple", NextPowerOfTwo: "nextPowerOfTwo", PrevPowerOfTwo: "prevPowerOfTwo" };
// The same names for a number type whose arithmetic is not the double one: products that wrap or are rounded to single precision, bits counted in 32.
const funNameOf = { i: { Pown: "pownInt", Log2Int: "log2IntOfInt", IsTiny: "isTinyInt" }, ui: { Pown: "pownUInt", Log2Int: "log2IntOfInt", IsTiny: "isTinyInt" }, f: { Pown: "pownSingle" }, d: {} };
// The static functions that F# and generic code call: one scalar function per component.
const staticFun = { Acoshb: "Math.acosh", Asinhb: "Math.asinh", Atanhb: "Math.atanh", LogBinary: "Math.log2", CubeRoot: "Math.cbrt", Atan2: "Math.atan2", CopySgn: "F.copySgn", LinearInterp: "F.lerpOf",
  Min: "Math.min", Max: "Math.max", Round: "F.roundHalfEven", DivideByInt: "F.Fun.divideByInt" };
const simpleTypes = new Set(["Double", "Single", "Int32", "UInt32", "Boolean"]);
const floatVector = (t, n) => new RegExp(`^V${n}[df]$`).test(t);
let generated = 0;
for (const cls of classes) {
  const n = Number(cls[1]), own = comps.slice(0, n), scalar = scalarOf(cls);
  // The class as written by hand: what an earlier run generated is taken out before looking at what it has.
  const source = fs.readFileSync(path.join(root, "src", "vector", cls.toLowerCase() + ".ts"), "utf8")
    .replace(/\n  \/\/ <generated by [\s\S]*?\/\/ <\/generated>\n/, "\n").replace(/\/\/ <generated imports>[\s\S]*?\/\/ <\/generated imports>\n/, "");
  const has = (name, isStatic) => new RegExp(`^  ${isStatic ? "static (readonly |get )?" : "(get )?"}${name}\\s*[(:<=]`, "m").test(source);
  const members = JSON.parse(fs.readFileSync(path.join(fixtures, cls + ".json"), "utf8")).members;
  const body = [], used = new Set(), done = new Set();
  // A matrix is imported under a name of its own: the class may already import its type.
  const uses = (text) => { for (const k of known) if (k !== cls && new RegExp(`\\b${k}\\b`).test(text)) used.add(k);
    for (const k of matrices) if (new RegExp(`\\b${k}\\b`).test(text)) { used.add(k); text = text.replace(new RegExp(`\\b${k}\\b`, "g"), `Gen${k}`); }
    return text; };
  const getter = (name, type, text) => body.push(uses(`  get ${name}(): ${type} { return ${text}; }`));
  const method = (name, params, type, text) => body.push(uses(`  ${name}(${params}): ${type} { return ${text}; }`));
  const staticValue = (name, type, text) => body.push(uses(`  static get ${name}(): ${type} { return ${text}; }`));
  const staticMethod = (name, params, type, text) => body.push(uses(`  static ${name}(${params}): ${type} { return ${text}; }`));
  const integer0 = kindOf(cls) === "i" || kindOf(cls) === "ui", real = !integer0;
  const simple = (m) => m.params.every((p) => simpleTypes.has(p) || /^V[234](d|f|i|ui)$/.test(p) && p[1] === cls[1]);
  const tsType = (t) => (t === "Double" || t === "Single" || t === "Int32" || t === "Int64" ? "number" : t === "Boolean" ? "boolean" : t);
  // Swizzles, by Aardvark.Base's rule (checked against its surface: the sets are equal for every vector type):
  // two to four letters of the vector's components and the constants O (0) and I (1), with a component among them;
  // for the signed types also the constants N (-1) and P (1) together with O, with an N among them. Without a
  // component, in the vector's own length, they are static constants.
  {
    const signed = kindOf(cls) !== "ui";
    const words = (letters, length) => length === 0 ? [""] : words(letters, length - 1).flatMap((w) => [...letters].map((l) => w + l));
    const ownLetters = own.join("").toUpperCase();
    for (let length = 2; length <= 4; length++) {
      const result = `V${length}${kindOf(cls)}`;
      const names = new Set(words(ownLetters + "OI", length).filter((w) => [...w].some((l) => ownLetters.includes(l))));
      if (signed) for (const w of words(ownLetters + "NOP", length)) if (w.includes("N") && [...w].some((l) => ownLetters.includes(l))) names.add(w);
      for (const w of names) {
        // POWN would be pown, which is Aardvark.Base's Pown (a whole power): that one swizzle keeps its capitals.
        const name = w === "POWN" ? w : w.toLowerCase();
        if (has(name, false)) continue;
        getter(name, result, make(result, [...w].map((l) => constant[l] ?? `this.${l.toLowerCase()}`)));
        done.add(name); generated++;
      }
    }
    const constants = new Set(words("OI", n));
    if (signed) for (const w of words("NOP", n)) if (w.includes("N")) constants.add(w);
    for (const w of constants) {
      const name = w.toLowerCase();
      if (has(name, true)) continue;
      staticValue(name, cls, make(cls, [...w].map((l) => constant[l])));
      done.add("static " + name); generated++;
    }
  }
  for (const m of members) {
    const name = camel(m.name), key = (m.static ? "static " : "") + name;
    if (done.has(key) || has(name, m.static) || m.kind === "ctor" || m.kind === "operator") continue;
    const ret = m.returns, self = (c) => `this.${c}`;
    let ok = true;
    // Swizzles: components in any order, with the constants 0 (O), 1 (I, P) and -1 (N).
    if (m.kind === "property" && /^[XYZWOINP]{2,4}$/.test(m.name) && known.has(ret) && [...m.name].every((l) => constant[l] !== undefined || own.includes(l.toLowerCase()))) {
      const parts = [...m.name].map((l) => constant[l] ?? (m.static ? "0" : `this.${l.toLowerCase()}`));
      if (m.static) { if ([...m.name].every((l) => constant[l] !== undefined)) staticValue(name, ret, make(ret, parts)); else ok = false; }
      else getter(name, ret, make(ret, parts));
    }
    // A scalar function of every component, as a member and as a static function of one vector.
    else if (m.name === "Log" && (ret === cls || integer0 && floatVector(ret, n)) && !m.static && m.kind === "extension") method(name, "base?: number", ret, make(ret, own.map((c) => wrap(ret, `(base === undefined ? Math.log(this.${c}) : Math.log(this.${c}) / Math.log(base))`))));
    // A whole power of two is a 64-bit number, the bits of a number are a whole number of its size (and back).
    else if (m.name === "PowerOfTwo" && integer0 && ret === `V${n}l` && m.params.length === 0) method(name, "", ret, make(ret, own.map((c) => `F.powerOfTwoLong(this.${c})`)));
    else if (m.name === "FloatFromBits" && integer0 && m.params.length === 0 && known.has(ret)) method(name, "", ret, make(ret, own.map((c) => `F.floatFromBits(this.${c})`)));
    else if (m.name === "FloatToBits" && m.params.length === 0 && known.has(ret)) method(name, "", ret, make(ret, own.map((c) => (kindOf(cls) === "f" ? `F.floatToBits(this.${c})` : `F.doubleToBits(this.${c})`))));
    // Of a whole-number vector the real functions give the double vector, a power the vector of its exponent (a plain number: the double one).
    else if (/^(Pow|Power)$/.test(m.name) && integer0 && !m.static && m.params.length === 1 && floatVector(ret, n)) {
      const each = (t) => make(t, own.map((c, i) => wrap(t, `Math.pow(this.${c}, comp(e, ${i}))`)));
      method(name, `e: number | V${n}f | V${n}d`, `V${n}f | V${n}d`, `e instanceof V${n}f ? ${each(`V${n}f`)} : ${each(`V${n}d`)}`);
    }
    else if (unary[m.name] && (ret === cls || integer0 && floatVector(ret, n)) && !m.static && m.params.length === 0) method(name, "", ret, make(ret, own.map((c) => wrap(ret, unary[m.name](self(c))))));
    else if (unary[m.name] && ret === cls && m.static && m.params.length === 1 && m.params[0] === cls) staticMethod(name, `v: ${cls}`, cls, make(cls, own.map((c) => wrap(cls, unary[m.name](`v.${c}`)))));
    // AllSmaller(v), AnyGreaterOrEqual(s), ...
    else if (/^(All|Any)(Smaller|Greater|SmallerOrEqual|GreaterOrEqual|Equal|Different)$/.test(m.name) && !m.static && m.params.length === 1 && ret === "Boolean" && (m.params[0] === cls || m.params[0] === scalar)) {
      const [, quantifier, relation] = m.name.match(/^(All|Any)(.*)$/);
      if (done.has(key)) continue;
      // Both overloads at once: the other may be a vector or a number.
      const term = (c) => `(this.${c} ${compare[relation]} (typeof o === "number" ? o : o.${c}))`;
      method(name, `o: ${cls} | number`, "boolean", own.map(term).join(quantifier === "All" ? " && " : " || "));
    }
    else if (/^(All|Any)(NaN|Finite|Infinity|PositiveInfinity|NegativeInfinity)$/.test(m.name) && m.kind === "property" && !m.static) {
      const [, quantifier, what] = m.name.match(/^(All|Any)(.*)$/);
      getter(name, "boolean", own.map((c) => test[what](self(c))).join(quantifier === "All" ? " && " : " || "));
    }
    else if (/^Is(NaN|Infinity|PositiveInfinity|NegativeInfinity)$/.test(m.name) && m.kind === "property" && !m.static) getter(name, "boolean", own.map((c) => test[m.name.slice(2)](self(c))).join(" || "));
    else if (m.name === "IsFinite" && m.kind === "property" && !m.static) getter(name, "boolean", own.map((c) => test.Finite(self(c))).join(" && "));
    // Reductions.
    else if (m.name === "MinElement" && m.kind === "property") getter(name, "number", `Math.min(${own.map(self).join(", ")})`);
    else if (m.name === "MaxElement" && m.kind === "property") getter(name, "number", `Math.max(${own.map(self).join(", ")})`);
    else if (m.name === "Norm1" && m.kind === "property") getter(name, "number", own.map((c) => `Math.abs(this.${c})`).join(" + "));
    else if (m.name === "Norm2" && m.kind === "property") getter(name, "number", `Math.sqrt(${own.map((c) => `this.${c} * this.${c}`).join(" + ")})`);
    else if (m.name === "NormMax" && m.kind === "property") getter(name, "number", `Math.max(${own.map((c) => `Math.abs(this.${c})`).join(", ")})`);
    else if (m.name === "NormMin" && m.kind === "property") getter(name, "number", `Math.min(${own.map((c) => `Math.abs(this.${c})`).join(", ")})`);
    // Aardvark.Base: the zero vector stays zero; the others are multiplied by the reciprocal of the length.
    else if (m.name === "Normalized" && m.kind === "property" && (ret === cls || integer0 && floatVector(ret, n))) getter(name, ret, `((l) => { if (l === 0) return ${make(ret, own.map(() => "0"))}; const s = ${wrap(ret, "1 / l")}; return ${make(ret, own.map((c) => wrap(ret, `this.${c} * s`)))}; })(${wrap(ret, `Math.sqrt(${own.map((c) => `this.${c} * this.${c}`).join(" + ")})`)})`);
    // The same components in another class: ToV3f, ToV3i (truncating), and one dimension up or down.
    else if (/^ToV[234][dfil]$/.test(m.name) && !m.static && m.params.length === 0 && known.has(ret)) {
      const target = Number(ret[1]);
      method(name, "", ret, make(ret, comps.slice(0, target).map((c, i) => (i < n ? (ret[2] === "i" && cls[2] !== "i" ? `Math.trunc(this.${c})` : wrap(ret, `this.${c}`)) : "0"))));
    }
    else if (/^To(Floor|Ceiling)V[234][il]$/.test(m.name) && !m.static && m.params.length === 0 && known.has(ret)) method(name, "", ret, make(ret, own.map((c) => `Math.${m.name.startsWith("ToFloor") ? "floor" : "ceil"}(this.${c})`)));
    else if (m.kind === "property" && m.static && /^(XAxis|YAxis|ZAxis|WAxis)$/.test(m.name)) staticValue(name, cls, make(cls, own.map((c) => (c === m.name[0].toLowerCase() ? "1" : "0"))));
    else if (m.kind === "property" && m.static && m.name === "Half" && cls[2] !== "i") staticValue(name, cls, make(cls, own.map(() => "0.5")));
    else if (m.kind === "property" && m.static && /^(NaN|PositiveInfinity|NegativeInfinity)$/.test(m.name)) staticValue(name, cls, make(cls, own.map(() => ({ NaN: "NaN", PositiveInfinity: "Infinity", NegativeInfinity: "-Infinity" }[m.name]))));
    // Aardvark.Base's Fun applied per component, every overload of a name in one member: an argument is a vector
    // (its component is taken) or a number or flag (used for every component).
    else if (m.kind === "extension" && m.from === "Fun" && funName[m.name] && (ret === cls || ret === `V${n}i` || ret === `V${n}d` || ret === "Boolean") && simple(m)) {
      const f = `(F.${funNameOf[kindOf(cls)][m.name] ?? funName[m.name]} as (...p: any[]) => any)`;
      const each = own.map((c, i) => `${f}(this.${c}, ...a.map((v) => comp(v, ${i})))`);
      if (ret === "Boolean") method(name, "...a: unknown[]", "boolean", each.join(" && "));
      else method(name, "...a: unknown[]", ret, make(ret, each.map((e) => wrap(ret, e))));
    }
    else if (m.kind === "method" && m.static && staticFun[m.name] && ret === cls && simple(m)) {
      // An integer vector's interpolation rounds to the nearest whole number, a half to the even one.
      const f = m.name === "LinearInterp" && integer0 ? "((...p: any[]) => F.roundHalfEven(F.lerpOf(p[0], p[1], p[2])))" : `(${staticFun[m.name]} as (...p: any[]) => any)`;
      staticMethod(name, "...a: unknown[]", cls, make(cls, own.map((c, i) => wrap(cls, `${f}(...a.map((v) => comp(v, ${i})))`))));
    }
    // Tiny: every (or some) component smaller in magnitude than a tolerance, by default four machine epsilons.
    else if (/^(AllTiny|AnyTiny|IsTiny)$/.test(m.name) && !m.static && ret === "Boolean")
      method(name, integer0 ? "epsilon: number" : `epsilon: number = ${kindOf(cls) === "f" ? "4 * 1.1920928955078125e-7" : "4 * 2.220446049250313e-16"}`, "boolean", own.map((c) => `Math.abs(this.${c}) < epsilon`).join(m.name === "AnyTiny" ? " || " : " && "));
    else if (m.name === "Distance1" && m.params.length === 1 && m.params[0] === cls) method(name, `o: ${cls}`, "number", own.map((c) => `Math.abs(this.${c} - o.${c})`).join(" + "));
    else if (m.name === "DistanceMax" && m.params.length === 1 && m.params[0] === cls) method(name, `o: ${cls}`, "number", `Math.max(${own.map((c) => `Math.abs(this.${c} - o.${c})`).join(", ")})`);
    else if (m.name === "DistanceMin" && m.params.length === 1 && m.params[0] === cls) method(name, `o: ${cls}`, "number", `Math.min(${own.map((c) => `Math.abs(this.${c} - o.${c})`).join(", ")})`);
    else if (m.name === "Norm" && m.params.length === 1 && !m.static) method(name, "p: number", "number", `Math.pow(${own.map((c) => `Math.pow(Math.abs(this.${c}), p)`).join(" + ")}, 1 / p)`);
    else if (m.name === "LexicalCompare" && m.params.length === 1) method(name, `o: ${cls}`, "number", own.map((c) => `this.${c} < o.${c} ? -1 : this.${c} > o.${c} ? 1`).join(" : ") + " : 0");
    else if (m.name === "MajorDim" && m.kind === "property") getter(name, "number", `((a) => a.indexOf(Math.max(...a)))([${own.map((c) => `this.${c}`).join(", ")}])`);
    else if (m.name === "MinorDim" && m.kind === "property") getter(name, "number", `((a) => a.indexOf(Math.min(...a)))([${own.map((c) => `this.${c}`).join(", ")}])`);
    else if (m.name === "Dim" && m.kind === "property" && !m.static) getter(name, "number", String(n));
    else if (m.name === "Dimension" && m.kind === "property" && m.static) staticValue(name, "number", String(n));
    else if (/^P_[XYZW]$/.test(m.name) && m.kind === "property") getter(`p_${m.name[2]}`, "number", `this.${m.name[2].toLowerCase()}`);
    else if (new RegExp(`^Size${n}[dfi]$`).test(m.name) && m.kind === "property" && ret === cls) getter(name, cls, "this");
    else if (m.name === "GetValue" && m.params.length === 1) method(name, "index: number", "number", "this._data[index]!");
    else if (m.name === "Set" && m.kind === "mutator" && m.params.length === n) method(name, own.map((c) => `${c}: number`).join(", "), "void", `(${own.map((c) => `this.${c} = ${c}`).join(", ")}, undefined)`);
    else if (m.name === "Outer" && m.params.length === 1 && m.params[0] === cls && /^M\d\d[df]$/.test(ret)) method(name, `o: ${cls}`, ret, `${ret}.fromArray([${own.flatMap((r) => own.map((c) => `this.${r} * o.${c}`)).join(", ")}])`);
    // One dimension up with 1 as the new last component, one down dividing by the last.
    else if (/^ToV[234](d|f|i|l)Homo$/.test(m.name) && known.has(ret)) method(name, "", ret, make(ret, [...own.map((c) => wrap(ret, `this.${c}`)), "1"]));
    else if (/^ToV[234](d|f|i|l)Inhomo$/.test(m.name) && known.has(ret)) method(name, "", ret, make(ret, own.slice(0, n - 1).map((c) => (kindOf(ret) === "i" ? `Math.trunc(this.${c} / this.${own[n - 1]})` : wrap(ret, wrap(cls, `this.${c} / this.${own[n - 1]}`))))));
    else if (/^FromV[234](d|f|i|ui|l)$/.test(m.name) && m.static && m.params.length === 1 && known.has(m.params[0])) staticMethod(name, `v: ${m.params[0]}`, cls, `new ${cls}(v)`);
    else if (m.kind === "property" && m.static && /^(MaxValue|MinValue)$/.test(m.name)) {
      const limits = { d: ["-1.79769312587385e+308", "1.79769312587385e+308"], f: ["-3.402820018375656e+38", "3.402820018375656e+38"], i: ["-2147483648", "2147483647"], ui: ["0", "4294967295"] }[kindOf(cls)];
      staticValue(name, cls, make(cls, own.map(() => limits[m.name === "MaxValue" ? 1 : 0])));
    }
    // Aardvark.Base's Vec members that are the same in every dimension.
    else if (m.name === "DistanceToLine" && m.params.length === 2 && m.params.every((p) => p === cls)) method(name, `p0: ${cls}, p1: ${cls}`, "number", wrap(cls, `lineDistance(this._data, p0._data, p1._data, false)`));
    else if (m.name === "DistanceToInfiniteLine" && m.params.length === 2 && m.params.every((p) => p === cls)) method(name, `p0: ${cls}, p1: ${cls}`, "number", wrap(cls, `lineDistance(this._data, p0._data, p1._data, true)`));
    else if (m.name === "AngleBetweenFast" && m.params.length === 1 && m.params[0] === cls && real) method(name, `o: ${cls}`, "number", wrap(cls, `Math.acos(Math.min(1, Math.max(-1, ${own.map((c) => `this.${c} * o.${c}`).join(" + ")})))`));
    else if (m.name === "AngleBetween" && m.params.length === 1 && m.params[0] === cls && real) method(name, `o: ${cls}`, "number", wrap(cls, `2 * Math.atan2(Math.hypot(${own.map((c) => `this.${c} - o.${c}`).join(", ")}), Math.hypot(${own.map((c) => `this.${c} + o.${c}`).join(", ")}))`));
    else if (m.name === "Reflect" && m.params.length === 1 && m.params[0] === cls && real) method(name, `normal: ${cls}`, cls, `((k) => ${make(cls, own.map((c) => wrap(cls, `this.${c} - k * normal.${c}`)))})(2 * (${own.map((c) => `this.${c} * normal.${c}`).join(" + ")}))`);
    else if (m.name === "Refract" && m.params.length === 2 && m.params[0] === cls && real) method(name, `normal: ${cls}, eta: number`, cls, `((t) => { const k = 1 - eta * eta * (1 - t * t); if (k < 0) return ${make(cls, own.map(() => "0"))}; const s = eta * t + Math.sqrt(k); return ${make(cls, own.map((c) => wrap(cls, `eta * this.${c} - s * normal.${c}`)))}; })(${own.map((c) => `this.${c} * normal.${c}`).join(" + ")})`);
    else if (m.name === "CubeMapped" && m.kind === "property" && real) getter(name, cls, `((s) => ${make(cls, own.map((c) => wrap(cls, `this.${c} * s`)))})(1 / Math.max(${own.map((c) => `Math.abs(this.${c})`).join(", ")}))`);
    else ok = false;
    if (ok) { done.add(key); generated++; }
  }
  // Members the class has by hand with fewer forms than Aardvark.Base: its own form stays, the others are added
  // around it (clamp by numbers, min and max of several or with a number, lerp with a vector of weights, ...).
  const integer = kindOf(cls) === "i" || kindOf(cls) === "ui";
  const each = (e) => `new ${cls}(${own.map((c, i) => wrap(cls, e(c, i))).join(", ")})`;
  const widen = [];
  const listed = (name) => members.some((m) => m.name === name && !m.static);
  if (listed("Clamp")) widen.push(`p.clamp = function (this: ${cls}, a: unknown, b: unknown) { return ${each((c, i) => `(this.${c} < comp(a, ${i}) ? comp(a, ${i}) : this.${c} > comp(b, ${i}) ? comp(b, ${i}) : this.${c})`)}; };`);
  for (const [name, f] of [["Min", "min"], ["Max", "max"]])
    if (listed(name)) widen.push(`p.${f} = function (this: ${cls}, ...a: unknown[]) { const all = a.flat(); return ${each((c, i) => `Math.${f}(this.${c}, ...all.map((v) => comp(v, ${i})))`)}; };`);
  if (listed("Round") && !integer) widen.push(`p.round = function (this: ${cls}, digits: number = 0) { return ${each((c) => `F.roundHalfEven(this.${c}, digits)`)}; };`);
  if (listed("Lerp")) widen.push(`{ const own = p.lerp; p.lerp = function (this: ${cls}, a: any, b: any) { if (typeof b === "number") return own.call(this, a, b); const C = a.constructor, whole = ArrayBuffer.isView(a._data) && !(a._data instanceof Float32Array), at = (v: any, i: number) => Number(v._data[i]); return new C(${own.map((c, i) => `(whole ? F.roundHalfEven(F.lerpOf(this.${c}, at(a, ${i}), at(b, ${i}))) : F.lerpOf(this.${c}, at(a, ${i}), at(b, ${i})))`).join(", ")}); }; }`);
  // A number equals a vector when every component equals it (Aardvark.Base's == of a vector and a scalar).
  widen.push(`{ const own = p.equals; p.equals = function (this: ${cls}, o: unknown) { return typeof o === "number" ? ${own.map((c) => `this.${c} === o`).join(" && ")} : own.call(this, o); }; }`);
  if (listed("Distance")) widen.push(`{ const own = p.distance; p.distance = function (this: ${cls}, o: ${cls}, power?: number) { if (power === undefined) return own.call(this, o); return Math.pow(${own.map((c) => `Math.pow(Math.abs(this.${c} - o.${c}), power)`).join(" + ")}, 1 / power); }; }`);
  if (widen.length > 0) body.push(`  static { const p = ${cls}.prototype as any;\n    ${widen.join("\n    ")}\n  }`);
  // The operators, complete: vector with vector, vector with number, number with vector, and the negative.
  const pair = (op, e) => make(cls, own.map((c, i) => wrap(cls, e(c, i))));
  for (const [op, both] of [["+", "a.add(b)"], ["-", "a.sub(b)"], ["*", "a.mul(b)"], ["/", "a.div(b)"], ["%", "a.mod(b)"]]) {
    const whole = (e) => (kindOf(cls) === "i" || kindOf(cls) === "ui") && op === "/" ? `Math.trunc(${e})` : e;
    body.push(`  static "${op}"(a: ${cls}, b: ${cls}): ${cls};`, `  static "${op}"(a: ${cls}, b: number): ${cls};`, `  static "${op}"(a: number, b: ${cls}): ${cls};`);
    if (op === "-") body.push(`  static "-"(a: ${cls}): ${cls};`);
    body.push(`  static "${op}"(a: any, b?: any): ${cls} {`);
    if (op === "-") body.push(`    if (b === undefined) return a.neg();`);
    body.push(`    if (typeof a === "number") return ${pair(op, (c) => whole(`a ${op} b.${c}`))};`);
    if (op === "+" || op === "-") body.push(`    if (typeof b === "number") return ${pair(op, (c) => `a.${c} ${op} b`)};`);
    body.push(`    return ${both};`, `  }`);
  }
  // The bit operators of the whole-number vectors.
  if (integer) {
    for (const [op, f] of [["&", "bitAnd"], ["|", "bitOr"], ["^", "bitXor"]])
      body.push(`  static "${op}"(a: ${cls}, b: ${cls}): ${cls};`, `  static "${op}"(a: ${cls}, b: number): ${cls};`, `  static "${op}"(a: number, b: ${cls}): ${cls};`,
        `  static "${op}"(a: any, b: any): ${cls} { return typeof a === "number" ? b.${f}(a) : a.${f}(b); }`);
    body.push(`  static "<<"(a: ${cls}, b: number): ${cls} { return a.shiftLeft(b); }`, `  static ">>"(a: ${cls}, b: number): ${cls} { return a.shiftRight(b); }`, `  static "~"(a: ${cls}): ${cls} { return a.bitNot(); }`);
  }
  uses("F.");
  // The members go before the class's closing brace, the imports they need after the file's own imports; a class a
  // member returns is only used when the member is called, so the classes may import one another.
  const file = path.join(root, "src", "vector", cls.toLowerCase() + ".ts");
  const open = "  // <generated by tools/mirror/gen-vectors.mjs: do not edit>", close = "  // </generated>";
  const importOpen = "// <generated imports>", importClose = "// </generated imports>";
  let text = source.replace(new RegExp(`\\n${open.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}[\\s\\S]*?${close.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\\n`), "\n")
    .replace(new RegExp(`${importOpen}[\\s\\S]*?${importClose}\\n`), "");
  // The class ends at the first closing brace in column 0 after its start; helpers may follow it in the file.
  const end = text.indexOf("\n}", text.indexOf(`export class ${cls} `));
  text = text.slice(0, end) + `\n${open}\n${body.join("\n")}\n${close}` + text.slice(end);
  const helpers = `import * as F from "../fun.js";\nimport { comp, lineDistance, vectorArgs, type VectorArg } from "./args.js";\n`;
  text = text.replace(/^import \{ vectorArgs, type VectorArg \} from "\.\/args\.js";\n/m, "");
  const needed = [...used].filter((k) => !new RegExp(`^import (?!type)[^;]*\\b${k}\\b`, "m").test(text));
  {
    const lastImport = [...text.matchAll(/^import [^;]*;\n/gm)].pop();
    const at = lastImport.index + lastImport[0].length;
    text = text.slice(0, at) + `${importOpen}\n${helpers}${needed.map((k) => `${k[0] === "M" ? `import { ${k} as Gen${k} } from "../matrix/${k.toLowerCase()}.js";` : `import { ${k} } from "./${k.toLowerCase()}.js";`}`).join("\n")}\n${importClose}\n` + text.slice(at);
  }
  fs.writeFileSync(file, text);
}
// The vectors of 64-bit whole numbers are written whole (their components are bigints: no hand-written part to keep).
writeLongVectors(root);
console.log(`${generated} members for ${classes.length} classes, and V2l, V3l, V4l`);
