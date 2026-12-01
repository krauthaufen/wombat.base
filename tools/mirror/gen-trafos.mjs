// Writes, into the transformation classes between their "generated" markers, the members of Aardvark.Base's
// Shift, Scale, Euclidean, Similarity and Affine that the 2D and the 3D class share (Aardvark.Base generates both
// from one template too: Shift_template.cs, ...). Each family is written once below as a function of the dimension.
// A member the hand-written class already has is left alone; the constructor and the operators are among the
// generated members, so the hand-written class must not declare them.
// Products with matrices and with transformations of another class go through src/trafo/ops.ts.
// Run: node tools/mirror/gen-trafos.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The names a family's text is written with, for dimension n. */
function names(n) {
  const c = ["x", "y", "z"].slice(0, n);
  const d = {
    n, c, is3: n === 3,
    V: `V${n}d`, VH: `V${n + 1}d`, M: `M${n}${n}d`, MA: `M${n}${n + 1}d`, MH: `M${n + 1}${n + 1}d`,
    Rot: `Rot${n}d`, Shift: `Shift${n}d`, Scale: `Scale${n}d`, Euclidean: `Euclidean${n}d`, Similarity: `Similarity${n}d`, Affine: `Affine${n}d`, Trafo: `Trafo${n}d`,
    /** f(component, index) for every component, joined. */
    each: (f, sep = ", ") => c.map(f).join(sep),
    /** number parameters "tx: number, ty: number, ..." */
    params: (prefix, optional = false) => c.map((k) => `${prefix}${k.toUpperCase()}${optional ? "?" : ""}: number`).join(", "),
    /** The vector classes a transformation of this dimension is applied to: its own and the larger ones. */
    vectors: n === 3 ? ["V3d", "V4d"] : ["V2d", "V3d", "V4d"],
    all: ["x", "y", "z", "w"],
  };
  /** `new V<m>d(...)` of a vector expression p: f(component, index) for the first n components, the others copied. */
  d.vec = (cls, p, f) => `new ${cls}(${d.all.slice(0, Number(cls[1])).map((k, i) => (i < n ? f(k, i) : `${p}.${k}`)).join(", ")})`;
  /** One expression choosing by the class of p among the vector classes. */
  d.byVector = (p, f) => d.vectors.map((cls, i) => (i < d.vectors.length - 1 ? `${p} instanceof ${cls} ? ${d.vec(cls, p, f)} : ` : d.vec(cls, p, f))).join("");
  d.vectorOverloads = (name) => d.vectors.map((cls) => `  ${name}(p: ${cls}): ${cls};`).join("\n");
  d.vectorUnion = d.vectors.join(" | ");
  /** The class of the other precision (tools/mirror/gen-float.mjs writes it from this one, with the names swapped). */
  d.twin = (cls) => cls.slice(0, -1) + "f";
  /** Index of row i, column j in the flat n x n, n x (n+1) or (n+1) x (n+1) matrix. */
  d.m = (i, j) => i * n + j; d.ma = (i, j) => i * (n + 1) + j; d.mh = (i, j) => i * (n + 1) + j;
  /** Throws unless the bottom row of the homogeneous matrix (flat array h) is (0 .. 0 w) with w not tiny. */
  d.homogeneous = (h) => `    if (!(${c.map((_, j) => `Math.abs(${h}[${d.mh(n, j)}]!) < epsilon`).join(" && ")})) throw new Error("Matrix contains perspective components.");
    if (Math.abs(${h}[${d.mh(n, n)}]!) < epsilon) throw new Error("Matrix is not homogeneous.");`;
  return d;
}

const matrixOverloads = (d, T, plain) => [
  `  static "*"(a: ${T}, b: ${d.M}): ${plain ? d.M : d.MA};`, `  static "*"(a: ${d.M}, b: ${T}): ${plain ? d.M : d.MA};`,
  `  static "*"(a: ${T}, b: ${d.MA}): ${d.MA};`, `  static "*"(a: ${d.MA}, b: ${T}): ${d.MA};`,
  `  static "*"(a: ${T}, b: ${d.MH}): ${d.MH};`, `  static "*"(a: ${d.MH}, b: ${T}): ${d.MH};`].join("\n");

/** The operator's body: `own` handles the operands of the class itself; matrices and other transformations go to ops.ts. */
const operatorBody = (T, ownLeft, ownRight = "") => `  static "*"(a: unknown, b: unknown): unknown {
    if (a instanceof ${T}) {
${ownLeft}
      if (isMatrix(b)) return transformationTimesMatrix(a, b);
      if (isTransformation(b)) return compose(a, b);
    } else if (b instanceof ${T}) {
${ownRight}${ownRight ? "\n" : ""}      if (isMatrix(a)) return matrixTimesTransformation(a, b);
      if (isTransformation(a)) return compose(a, b);
    }
    throw new Error("${T} *: unsupported operands");
  }`;

// ---------------------------------------------------------------- Shift and Scale (a vector of offsets or factors)

function vectorTrafo(d, kind) {
  const T = kind === "shift" ? d.Shift : d.Scale, f = kind === "shift" ? "_offset" : "_scale", other = d.is3 ? T.replace("3", "2") : T.replace("2", "3");
  const op = kind === "shift" ? "+" : "*", inv = kind === "shift" ? "-" : "/";
  const members = [
    ["constructor", false, `  /** ${kind === "shift" ? "(x, y, ...)" : "(x, y, ...); one factor for all axes"}; a vector; another ${T}; an array, optionally from a start index. */
  constructor(${kind === "shift" ? "offset" : "scale"}?: ${d.V} | ${d.twin(d.V)} | ${T} | ${d.twin(T)} | { readonly v: ${d.V} | { ${d.each((k) => `readonly ${k}: number`, "; ")} } });
${kind === "scale" ? "  constructor(uniform: number);\n" : ""}  constructor(${d.params("s")});
  constructor(array: ArrayLike<number>, start?: number);
  constructor(a?: unknown, b?: number${d.is3 ? ", c?: number" : ""}) {
    if (a === undefined) this.${f} = new ${d.V}(${d.each(() => (kind === "shift" ? "0" : "1"))});
    else if (typeof a === "number") this.${f} = ${kind === "scale" ? `b === undefined ? new ${d.V}(${d.each(() => "a")}) : ` : ""}new ${d.V}(a, b!${d.is3 ? ", c!" : ""});
    else if (a instanceof ${d.V} || a instanceof ${d.twin(d.V)}) this.${f} = new ${d.V}(${d.each((k) => `a.${k}`)});
    else if (a instanceof ${T} || a instanceof ${d.twin(T)}) this.${f} = new ${d.V}(${d.each((k) => `a.${f}.${k}`)});
    else if ((a as { v?: unknown }).v !== undefined) { const v = (a as { v: ${d.V} }).v; this.${f} = new ${d.V}(${d.each((k) => `v.${k}`)}); }
    else { const array = a as ArrayLike<number>, start = b ?? 0; this.${f} = new ${d.V}(${d.each((_, i) => `array[start + ${i}]!`)}); }
  }`],
    ["x", false, d.each((k) => `  get ${k}(): number { return this.${f}.${k}; }\n  set ${k}(value: number) { this.${f}.${k} = value; }`, "\n")],
    ["v", false, `  /** The ${kind === "shift" ? "offsets" : "factors"} as a vector (the stored one). */
  get v(): ${d.V} { return this.${f}; }
  set v(value: ${d.V}) { ${d.each((k) => `this.${f}.${k} = value.${k};`, " ")} }`],
    ...(kind === "shift" ? [
      ["lengthSquared", false, `  get lengthSquared(): number { return ${d.each((k) => `this.${f}.${k} * this.${f}.${k}`, " + ")}; }`],
      ["length", false, `  get length(): number { return Math.sqrt(this.lengthSquared); }`],
      ["reciprocal", false, `  get reciprocal(): ${T} { return new ${T}(${d.each((k) => `1 / this.${f}.${k}`)}); }`],
    ] : []),
    ["zero", true, `  static get zero(): ${T} { return new ${T}(${d.each(() => "0")}); }`],
    ...d.c.map((k, i) => [`${k}Axis`, true, `  static get ${k}Axis(): ${T} { return new ${T}(${d.each((_, j) => (i === j ? "1" : "0"))}); }`]),
    ["neg", true, `  static neg(a: ${T}): ${T} { return new ${T}(${d.each((k) => `-a.${f}.${k}`)}); }`],
    ["\"-\"", true, `  static "-"(a: ${T}): ${T} { return new ${T}(${d.each((k) => `-a.${f}.${k}`)}); }`],
    ["\"/\"", true, `  static "/"(a: ${T}, b: number): ${T};
  static "/"(a: number, b: ${T}): ${T};
  static "/"(a: ${T} | number, b: ${T} | number): ${T} {
    if (typeof a === "number") { const s = b as ${T}; return new ${T}(${d.each((k) => `a / s.${f}.${k}`)}); }
    const s = b as number; return new ${T}(${d.each((k) => `a.${f}.${k} / s`)});
  }`],
    ["\"==\"", true, `  static "=="(a: ${T}, b: ${T}): boolean { return ${d.each((k) => `a.${f}.${k} === b.${f}.${k}`, " && ")}; }`],
    ["\"!=\"", true, `  static "!="(a: ${T}, b: ${T}): boolean { return ${d.each((k) => `a.${f}.${k} !== b.${f}.${k}`, " || ")}; }`],
    ["approximateEquals", false, `  /** Every component differs by at most the tolerance. */
  approximateEquals(o: ${T}, tolerance: number = TINY): boolean { return ${d.each((k) => `Math.abs(this.${f}.${k} - o.${f}.${k}) <= tolerance`, " && ")}; }`],
    ["transform", false, `  /** ${kind === "shift" ? "Adds the offsets to" : "Scales"} the first ${d.n} components; further components stay. */
${d.vectorOverloads("transform")}
  transform(p: ${d.vectorUnion}): ${d.vectorUnion} { const s = this.${f}; return ${d.byVector("p", (k) => `p.${k} ${op} s.${k}`)}; }`],
    ["invTransform", false, `  /** The inverse of \`transform\`. */
${d.vectorOverloads("invTransform")}
  invTransform(p: ${d.vectorUnion}): ${d.vectorUnion} { const s = this.${f}; return ${d.byVector("p", (k) => `p.${k} ${inv} s.${k}`)}; }`],
  ];
  if (kind === "shift") members.push(
    [`from${d.MA}`, true, `  /** From a matrix whose linear part is the identity within epsilon; throws otherwise. */
  static from${d.MA}(m: ${d.MA}, epsilon: number = 1e-6): ${T} {
    const a = m._data;
    if (!(${d.c.flatMap((_, i) => d.c.map((_, j) => `Math.abs(a[${d.ma(i, j)}]! - ${i === j ? 1 : 0}) <= epsilon`)).join(" && ")})) throw new Error("Matrix is not a pure translation matrix.");
    return new ${T}(${d.each((_, i) => `a[${d.ma(i, d.n)}]!`)});
  }`],
    [`from${d.MH}`, true, `  static from${d.MH}(m: ${d.MH}, epsilon: number = 1e-6): ${T} {
    const h = m._data;
    if (!(${d.c.flatMap((_, i) => d.c.map((_, j) => `Math.abs(h[${d.mh(i, j)}]! - ${i === j ? 1 : 0}) <= epsilon`)).join(" && ")})) throw new Error("Matrix is not a pure translation matrix.");
${d.homogeneous("h")}
    return new ${T}(${d.each((_, i) => `h[${d.mh(i, d.n)}]! / h[${d.mh(d.n, d.n)}]!`)});
  }`],
    [`from${d.Euclidean}`, true, `  static from${d.Euclidean}(euclidean: ${d.Euclidean}, epsilon: number = 1e-12): ${T} {
    if (!euclidean.rot.approximateEquals(${d.Rot}.identity, epsilon)) throw new Error("Euclidean transformation contains rotational component");
    return new ${T}(euclidean.trans);
  }`],
    [`from${d.Similarity}`, true, `  static from${d.Similarity}(similarity: ${d.Similarity}, epsilon: number = 1e-12): ${T} {
    if (!(Math.abs(similarity.scale - 1) <= epsilon)) throw new Error("Similarity transformation contains scaling component");
    if (!similarity.rot.approximateEquals(${d.Rot}.identity, epsilon)) throw new Error("Similarity transformation contains rotational component");
    return new ${T}(similarity.trans);
  }`]);
  else members.push(
    [`from${d.M}`, true, `  /** From a matrix that is diagonal within epsilon; throws otherwise. */
  static from${d.M}(m: ${d.M}, epsilon: number = 1e-6): ${T} {
    const a = m._data;
    if (!(${d.c.flatMap((_, i) => d.c.map((_, j) => (i === j ? null : `Math.abs(a[${d.m(i, j)}]!) < epsilon`))).filter(Boolean).join(" && ")})) throw new Error("Matrix is not a pure scaling matrix.");
    return new ${T}(${d.each((_, i) => `a[${d.m(i, i)}]!`)});
  }`],
    [`from${d.MH}`, true, `  static from${d.MH}(m: ${d.MH}, epsilon: number = 1e-6): ${T} {
    const h = m._data;
    if (!(${d.c.flatMap((_, i) => d.c.map((_, j) => (i === j ? null : `Math.abs(h[${d.mh(i, j)}]!) < epsilon`))).filter(Boolean).join(" && ")})) throw new Error("Matrix is not a pure scaling matrix.");
${d.homogeneous("h").split("\n")[0]}
    if (!(${d.each((_, i) => `Math.abs(h[${d.mh(i, d.n)}]!) < epsilon`, " && ")})) throw new Error("Matrix contains translational component.");
${d.homogeneous("h").split("\n")[1]}
    return new ${T}(${d.each((_, i) => `h[${d.mh(i, i)}]! / h[${d.mh(d.n, d.n)}]!`)});
  }`],
    [`from${d.Similarity}`, true, `  static from${d.Similarity}(similarity: ${d.Similarity}, epsilon: number = 1e-12): ${T} {
    const t = similarity.trans;
    if (!(${d.each((k) => `Math.abs(t.${k}) < epsilon`, " && ")})) throw new Error("Similarity transformation contains translational component");
    if (!similarity.rot.approximateEquals(${d.Rot}.identity, epsilon)) throw new Error("Similarity transformation contains rotational component");
    return new ${T}(similarity.scale);
  }`]);
  members.push(
    [`from${d.Affine}`, true, `  static from${d.Affine}(affine: ${d.Affine}, epsilon: number = 1e-12): ${T} { return ${T}.from${d.MH}(affine.toMatrix(), epsilon); }`],
    [`from${d.Trafo}`, true, `  static from${d.Trafo}(trafo: ${d.Trafo}, epsilon: number = 1e-12): ${T} { return ${T}.from${d.MH}(trafo.forward, epsilon); }`],
    ["\"*\"", true, `  static "*"(a: ${T}, b: ${T}): ${T};
  static "*"(a: ${T}, b: ${other}): ${d.is3 ? T : other};
  static "*"(a: ${T}, b: number): ${T};
  static "*"(a: number, b: ${T}): ${T};
  static "*"(a: ${T}, v: ${d.V}): ${d.V};
${matrixOverloads(d, T, kind === "scale")}
${kind === "shift"
    ? `  static "*"(a: ${T}, b: ${d.Rot}): ${d.Euclidean};${d.is3 ? `\n  static "*"(a: ${d.Rot}, b: ${T}): ${d.Euclidean};` : ""}\n  static "*"(a: ${T}, b: ${d.Scale}): ${d.Affine};`
    : `  static "*"(a: ${T}, b: ${d.Rot}): ${d.Affine};\n  static "*"(a: ${T}, b: ${d.Shift}): ${d.Affine};${d.is3 ? `\n  static "*"(a: ${d.Rot}, b: ${T}): ${d.Affine};\n  static "*"(a: ${T}, b: ${d.Euclidean}): ${d.Affine};\n  static "*"(a: ${d.Euclidean}, b: ${T}): ${d.Affine};\n  static "*"(a: ${T}, b: ${d.Similarity}): ${d.Affine};\n  static "*"(a: ${d.Similarity}, b: ${T}): ${d.Affine};` : ""}`}
${operatorBody(T, `      if (b instanceof ${T}) return a.mul(b);
      if (typeof b === "number") return new ${T}(${d.each((k) => `a.${f}.${k} * b`)});
      if (b instanceof ${d.V}) return a.transform(b);
      if (b instanceof ${other}) return new ${d.is3 ? T : other}(a.x ${op} b.x, a.y ${op} b.y, ${d.is3 ? "a.z" : "b.z"});`,
    `      if (typeof a === "number") return new ${T}(${d.each((k) => `b.${f}.${k} * a`)});`)}`]);
  return members;
}

// ---------------------------------------------------------------- Euclidean (rotation, then translation)

function euclidean(d) {
  const T = d.Euclidean, zero = `new ${d.V}(${d.each(() => "0")})`;
  const rotOfLinear = d.is3 ? `${d.Rot}.from${d.M}(rot, epsilon)` : `${d.Rot}.from${d.M}(rot)`;
  return [
    ["constructor", false, `  /** (rot, trans); (rot, tx, ty, ...); a rotation; a translation as a vector or as numbers; another ${T}. */
  constructor(rot?: ${d.Rot}, trans?: ${d.V});
  constructor(rot: ${d.Rot}, ${d.params("t")});
  constructor(trans: ${d.V});
  constructor(${d.params("t")});
  constructor(e: ${T} | ${d.twin(T)});
  constructor(a?: unknown, b?: unknown, ${d.is3 ? "c?: number, e?: number" : "c?: number"}) {
    if (a instanceof ${T}) { this._rot = new ${d.Rot}(a._rot); this._trans = ${d.V}.copy(a._trans); }
    else if (a instanceof ${d.twin(T)}) { this._rot = new ${d.Rot}(a._rot); this._trans = new ${d.V}(a._trans); }
    else if (a instanceof ${d.Rot}) { this._rot = new ${d.Rot}(a); this._trans = b === undefined ? ${zero} : b instanceof ${d.V} ? ${d.V}.copy(b) : new ${d.V}(b as number, c!${d.is3 ? ", e!" : ""}); }
    else if (a instanceof ${d.V}) { this._rot = new ${d.Rot}(); this._trans = ${d.V}.copy(a); }
    else if (typeof a === "number") { this._rot = new ${d.Rot}(); this._trans = new ${d.V}(a, b as number${d.is3 ? ", c!" : ""}); }
    else if (a === undefined) { this._rot = new ${d.Rot}(); this._trans = b instanceof ${d.V} ? ${d.V}.copy(b) : ${zero}; }
    else throw new Error("${T}: unsupported constructor arguments");
  }`],
    ...(d.is3 ? [["normalized", false, `  /** With the rotation normalized. */
  get normalized(): ${T} { return new ${T}(this._rot.normalized, this._trans); }`]] : []),
    ["\"==\"", true, `  /** The same rotation (the distance of the rotations is 0) and the same translation. */
  static "=="(a: ${T}, b: ${T}): boolean { return a._rot.distance(b._rot) === 0 && ${d.each((k) => `a._trans.${k} === b._trans.${k}`, " && ")}; }`],
    ["\"!=\"", true, `  static "!="(a: ${T}, b: ${T}): boolean { return !${T}["=="](a, b); }`],
    ["approximateEquals", false, `  /** Within the tolerance; with two tolerances the first is for the rotation's angle, the second for the translation. */
  approximateEquals(o: ${T}, tolerance: number = TINY, posTolerance: number = tolerance): boolean {
    return ${d.each((k) => `Math.abs(this._trans.${k} - o._trans.${k}) <= posTolerance`, " && ")} && this._rot.approximateEquals(o._rot, tolerance);
  }`],
    [`from${d.M}And${d.V}`, true, d.is3 ? `  /** From a rotation matrix (orthonormal within epsilon, else it throws) and a translation. */
  static from${d.M}And${d.V}(rot: ${d.M}, trans: ${d.V}, epsilon: number = 1e-12): ${T} { return new ${T}(${rotOfLinear}, trans); }`
      : `  /** From a rotation matrix and a translation. */
  static from${d.M}And${d.V}(rot: ${d.M}, trans: ${d.V}): ${T} { return new ${T}(${rotOfLinear}, trans); }`],
    [`from${d.MA}`, true, `  static from${d.MA}(m: ${d.MA}, epsilon: number = 1e-12): ${T} {
    const a = m._data, rot = ${d.M}.fromArray([${d.c.flatMap((_, i) => d.c.map((_, j) => `a[${d.ma(i, j)}]!`)).join(", ")}]);
    return new ${T}(${rotOfLinear}, new ${d.V}(${d.each((_, i) => `a[${d.ma(i, d.n)}]!`)}));
  }`],
    [`from${d.MH}`, true, `  /** From a homogeneous matrix without perspective; throws otherwise. */
  static from${d.MH}(m: ${d.MH}, epsilon: number = 1e-12): ${T} {
    const h = m._data;
${d.homogeneous("h")}
    const w = h[${d.mh(d.n, d.n)}]!, rot = ${d.M}.fromArray([${d.c.flatMap((_, i) => d.c.map((_, j) => `h[${d.mh(i, j)}]! / w`)).join(", ")}]);
    return new ${T}(${rotOfLinear}, new ${d.V}(${d.each((_, i) => `h[${d.mh(i, d.n)}]! / w`)}));
  }`],
    [`from${d.Similarity}`, true, `  static from${d.Similarity}(similarity: ${d.Similarity}, epsilon: number = 1e-12): ${T} {
    if (!(Math.abs(similarity.scale - 1) <= epsilon)) throw new Error("Similarity transformation contains scaling component");
    return similarity.euclidean;
  }`],
    [`from${d.Affine}`, true, `  static from${d.Affine}(affine: ${d.Affine}, epsilon: number = 1e-12): ${T} { return ${T}.from${d.MH}(affine.toMatrix(), epsilon); }`],
    [`from${d.Trafo}`, true, `  static from${d.Trafo}(trafo: ${d.Trafo}, epsilon: number = 1e-12): ${T} { return ${T}.from${d.MH}(trafo.forward, epsilon); }`],
    ["transform", false, `  /** A point (rotated, then translated); for a homogeneous vector the translation counts with its last component. */
  transform(p: ${d.V}): ${d.V};
  transform(p: ${d.VH}): ${d.VH};
  transform(p: ${d.V} | ${d.VH}): ${d.V} | ${d.VH} {
    if (p instanceof ${d.V}) return this._rot.transform(p).add(this._trans);
    const r = this._rot.transform(new ${d.V}(${d.each((k) => `p.${k}`)})), w = p.${d.all[d.n]};
    return new ${d.VH}(${d.each((k) => `r.${k} + this._trans.${k} * w`)}, w);
  }`],
    ["invTransformDir", false, `  invTransformDir(v: ${d.V}): ${d.V} { return this._rot.invTransform(v); }`],
    ["invTransformPos", false, `  invTransformPos(p: ${d.V}): ${d.V} { return this._rot.invTransform(new ${d.V}(${d.each((k) => `p.${k} - this._trans.${k}`)})); }`],
    ["\"*\"", true, `  static "*"(a: ${T}, b: ${T}): ${T};
  static "*"(a: ${T}, v: ${d.VH}): ${d.VH};
${matrixOverloads(d, T, false)}
  static "*"(a: ${T}, b: ${d.Rot}): ${T};
  static "*"(a: ${d.Rot}, b: ${T}): ${T};
  static "*"(a: ${T}, b: ${d.Shift}): ${T};
  static "*"(a: ${d.Shift}, b: ${T}): ${T};${d.is3 ? "" : `\n  static "*"(a: ${T}, b: ${d.Scale}): ${d.Affine};\n  static "*"(a: ${d.Scale}, b: ${T}): ${d.Affine};`}
${operatorBody(T, `      if (b instanceof ${T}) return a.mul(b);
      if (b instanceof ${d.VH}) return a.transform(b);`)}`],
  ];
}

// ---------------------------------------------------------------- Similarity (uniform scale, then Euclidean)

function similarity(d) {
  const T = d.Similarity, E = d.Euclidean;
  const columns = d.c.map((_, j) => `Math.sqrt(${d.each((_, i) => `a[${d.m(i, j)}]! * a[${d.m(i, j)}]!`, " + ")})`);
  const members = [
    ["constructor", false, `  /** (scale, euclidean); (scale, rot, trans); (scale, rot, tx, ty, ...); the same without the scale (1); a scale; another ${T}; and (euclidean, scale). */
  constructor(euclidean?: ${E}, scale?: number);
  constructor(scale: number, euclidean?: ${E});
  constructor(scale: number, rot: ${d.Rot}, trans: ${d.V});
  constructor(scale: number, rot: ${d.Rot}, ${d.params("t")});
  constructor(rot: ${d.Rot}, trans: ${d.V});
  constructor(rot: ${d.Rot}, ${d.params("t")});
  constructor(s: ${T} | ${d.twin(T)});
  constructor(a?: unknown, b?: unknown, c?: unknown, e?: number, f?: number${d.is3 ? ", g?: number" : ""}) {
    if (a instanceof ${T}) { this._scale = a._scale; this._euclidean = a._euclidean; }
    else if (a instanceof ${d.twin(T)}) { this._scale = a._scale; this._euclidean = new ${E}(a._euclidean); }
    else if (typeof a === "number") { this._scale = a; this._euclidean = b === undefined ? ${E}.identity : b instanceof ${E} ? b : c instanceof ${d.V} ? new ${E}(b as ${d.Rot}, c) : new ${E}(b as ${d.Rot}, c as number, e!${d.is3 ? ", f!" : ""}); }
    else if (a instanceof ${E}) { this._euclidean = a; this._scale = typeof b === "number" ? b : 1; }
    else if (a instanceof ${d.Rot}) { this._scale = 1; this._euclidean = b instanceof ${d.V} ? new ${E}(a, b) : new ${E}(a, b as number, c as number${d.is3 ? ", e!" : ""}); }
    else if (a === undefined) { this._euclidean = ${E}.identity; this._scale = typeof b === "number" ? b : 1; }
    else throw new Error("${T}: unsupported constructor arguments");
  }`],
    ...(d.is3 ? [["normalized", false, `  /** With the rotation normalized. */
  get normalized(): ${T} { return new ${T}(this._scale, this._euclidean.normalized); }`]] : []),
    ["\"==\"", true, `  static "=="(a: ${T}, b: ${T}): boolean { return a._scale === b._scale && ${E}["=="](a._euclidean, b._euclidean); }`],
    ["\"!=\"", true, `  static "!="(a: ${T}, b: ${T}): boolean { return !${T}["=="](a, b); }`],
    ["approximateEquals", false, `  /** Within the tolerance; with three tolerances they are for the rotation's angle, the translation and the scale. */
  approximateEquals(o: ${T}, tolerance: number = TINY, posTolerance: number = tolerance, scaleTolerance: number = tolerance): boolean {
    return Math.abs(this._scale - o._scale) <= scaleTolerance && this._euclidean.approximateEquals(o._euclidean, tolerance, posTolerance);
  }`],
    [`from${d.M}And${d.V}`, true, `  /** From a rotation matrix times a uniform scale (within epsilon, else it throws) and a translation. */
  static from${d.M}And${d.V}(m: ${d.M}, trans: ${d.V}, epsilon: number = 1e-12): ${T} {
    const a = m._data;
    ${d.c.map((_, j) => `const s${j} = ${columns[j]};`).join(" ")}
    const s = Math.pow(${d.c.map((_, j) => `s${j}`).join(" * ")}, 1 / ${d.n}); // geometric mean of the scales
    if (!(${d.c.map((_, j) => `Math.abs(s${j} / s - 1) < epsilon`).join(" && ")})) throw new Error("Matrix features non-uniform scaling");
    return new ${T}(s, ${E}.from${d.M}And${d.V}(${d.M}.fromArray(Array.from(a, (x) => x / s)), trans${d.is3 ? ", epsilon" : ""}));
  }`],
    [`from${d.MA}`, true, `  static from${d.MA}(m: ${d.MA}, epsilon: number = 1e-12): ${T} {
    const a = m._data;
    return ${T}.from${d.M}And${d.V}(${d.M}.fromArray([${d.c.flatMap((_, i) => d.c.map((_, j) => `a[${d.ma(i, j)}]!`)).join(", ")}]), new ${d.V}(${d.each((_, i) => `a[${d.ma(i, d.n)}]!`)}), epsilon);
  }`],
    [`from${d.MH}`, true, `  /** From a homogeneous matrix without perspective; throws otherwise. */
  static from${d.MH}(m: ${d.MH}, epsilon: number = 1e-12): ${T} {
    const h = m._data;
${d.homogeneous("h")}
    const w = h[${d.mh(d.n, d.n)}]!;
    return ${T}.from${d.M}And${d.V}(${d.M}.fromArray([${d.c.flatMap((_, i) => d.c.map((_, j) => `h[${d.mh(i, j)}]! / w`)).join(", ")}]), new ${d.V}(${d.each((_, i) => `h[${d.mh(i, d.n)}]!`)}), epsilon);
  }`],
    [`from${d.Scale}`, true, `  /** From a scale with the same factor on every axis (within epsilon, else it throws). */
  static from${d.Scale}(scale: ${d.Scale}, epsilon: number = 1e-12): ${T} {
    const s = Math.pow(${d.each((k) => `scale.${k}`, " * ")}, 1 / ${d.n});
    if (!(${d.each((k) => `Math.abs(scale.${k} - s) <= epsilon`, " && ")})) throw new Error("Matrix features non-uniform scaling");
    return new ${T}(s, ${E}.identity);
  }`],
    [`from${d.Affine}`, true, `  static from${d.Affine}(affine: ${d.Affine}, epsilon: number = 1e-12): ${T} { return ${T}.from${d.MH}(affine.toMatrix(), epsilon); }`],
    [`from${d.Trafo}`, true, `  static from${d.Trafo}(trafo: ${d.Trafo}, epsilon: number = 1e-12): ${T} { return ${T}.from${d.MH}(trafo.forward, epsilon); }`],
    ["transform", false, `  /** A point (scaled, rotated, then translated); for a homogeneous vector the translation counts with its last component. */
  transform(p: ${d.V}): ${d.V};
  transform(p: ${d.VH}): ${d.VH};
  transform(p: ${d.V} | ${d.VH}): ${d.V} | ${d.VH} {
    const s = this._scale;
    if (p instanceof ${d.V}) return this._euclidean.transform(new ${d.V}(${d.each((k) => `p.${k} * s`)}));
    return this._euclidean.transform(new ${d.VH}(${d.each((k) => `p.${k} * s`)}, p.${d.all[d.n]}));
  }`],
    ["invTransformDir", false, `  invTransformDir(v: ${d.V}): ${d.V} { const r = this._euclidean.invTransformDir(v), s = this._scale; return new ${d.V}(${d.each((k) => `r.${k} / s`)}); }`],
    ["invTransformPos", false, `  invTransformPos(p: ${d.V}): ${d.V} { const r = this._euclidean.invTransformPos(p), s = this._scale; return new ${d.V}(${d.each((k) => `r.${k} / s`)}); }`],
  ];
  if (d.is3) members.push(
    ["rotationEuler", true, `  static rotationEuler(rollPitchYaw: V3d): ${T};
  static rotationEuler(roll: number, pitch: number, yaw: number): ${T};
  static rotationEuler(a: number | V3d, b?: number, c?: number): ${T} { return new ${T}(typeof a === "number" ? Rot3d.rotationEuler(a, b!, c!) : Rot3d.rotationEuler(a), new V3d(0, 0, 0)); }`],
    ["rotationEulerInDegrees", true, `  static rotationEulerInDegrees(rollPitchYaw: V3d): ${T};
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): ${T};
  static rotationEulerInDegrees(a: number | V3d, b?: number, c?: number): ${T} { return new ${T}(typeof a === "number" ? Rot3d.rotationEulerInDegrees(a, b!, c!) : Rot3d.rotationEulerInDegrees(a), new V3d(0, 0, 0)); }`]);
  members.push(["\"*\"", true, `  static "*"(a: ${T}, b: ${T}): ${T};
  static "*"(a: ${T}, v: ${d.VH}): ${d.VH};
${matrixOverloads(d, T, false)}
  static "*"(a: ${T}, b: ${d.Rot}): ${T};
  static "*"(a: ${d.Rot}, b: ${T}): ${T};
  static "*"(a: ${T}, b: ${d.Shift}): ${T};
  static "*"(a: ${d.Shift}, b: ${T}): ${T};
  static "*"(a: ${T}, b: ${E}): ${T};
  static "*"(a: ${E}, b: ${T}): ${T};${d.is3 ? "" : `\n  static "*"(a: ${T}, b: ${d.Scale}): ${d.Affine};\n  static "*"(a: ${d.Scale}, b: ${T}): ${d.Affine};`}
${operatorBody(T, `      if (b instanceof ${T}) return a.mul(b);
      if (b instanceof ${d.VH}) return a.transform(b);`)}`]);
  return members;
}

// ---------------------------------------------------------------- Affine (a linear map, then a translation)

function affine(d) {
  const T = d.Affine, zero = `new ${d.V}(${d.each(() => "0")})`;
  const det = (a) => (d.is3
    ? `${a}[0]! * ${a}[4]! * ${a}[8]! - ${a}[0]! * ${a}[5]! * ${a}[7]! + ${a}[1]! * ${a}[5]! * ${a}[6]! - ${a}[1]! * ${a}[3]! * ${a}[8]! + ${a}[2]! * ${a}[3]! * ${a}[7]! - ${a}[2]! * ${a}[4]! * ${a}[6]!`
    : `${a}[0]! * ${a}[3]! - ${a}[2]! * ${a}[1]!`);
  const row = (l, i, p) => d.c.map((k, j) => `${l}[${d.m(i, j)}]! * ${p}.${k}`).join(" + ");
  const col = (l, j, p) => d.c.map((k, i) => `${p}.${k} * ${l}[${d.m(i, j)}]!`).join(" + ");
  const w = d.all[d.n];
  return [
    ["constructor", false, `  /** (linear, trans); (linear, tx, ty, ...); a linear map; another ${T}. */
  constructor(linear?: ${d.M}, trans?: ${d.V});
  constructor(linear: ${d.M}, ${d.params("t")});
  constructor(affine: ${T} | ${d.twin(T)});
  constructor(a?: ${d.M} | ${T} | ${d.twin(T)}, b?: ${d.V} | number, ${d.is3 ? "c?: number, e?: number" : "c?: number"}) {
    if (a instanceof ${T}) { this._linear = ${d.M}.copy(a._linear); this._trans = ${d.V}.copy(a._trans); }
    else if (a instanceof ${d.twin(T)}) { this._linear = new ${d.M}(a._linear); this._trans = new ${d.V}(a._trans); }
    else {
      this._linear = ${d.M}.copy(a ?? ${d.M}.identity);
      this._trans = b === undefined ? ${zero} : typeof b === "number" ? new ${d.V}(b, c!${d.is3 ? ", e!" : ""}) : ${d.V}.copy(b);
    }
  }`],
    ["isValid", false, `  /** The linear map is invertible (its determinant is not 0). */
  get isValid(): boolean { const l = this._linear._data; return (${det("l")}) !== 0; }`],
    ["isInvalid", false, `  get isInvalid(): boolean { return !this.isValid; }`],
    ["\"==\"", true, `  static "=="(a: ${T}, b: ${T}): boolean {
    const x = a._linear._data, y = b._linear._data;
    for (let i = 0; i < ${d.n * d.n}; i++) if (x[i] !== y[i]) return false;
    return ${d.each((k) => `a._trans.${k} === b._trans.${k}`, " && ")};
  }`],
    ["\"!=\"", true, `  static "!="(a: ${T}, b: ${T}): boolean { return !${T}["=="](a, b); }`],
    ["approximateEquals", false, `  /** Every element of the linear map and of the translation differs by at most the tolerance. */
  approximateEquals(o: ${T}, tolerance: number = TINY): boolean {
    const x = this._linear._data, y = o._linear._data;
    for (let i = 0; i < ${d.n * d.n}; i++) if (!(Math.abs(x[i]! - y[i]!) <= tolerance)) return false;
    return ${d.each((k) => `Math.abs(this._trans.${k} - o._trans.${k}) <= tolerance`, " && ")};
  }`],
    [`from${d.MA}`, true, `  /** From a matrix whose linear part is invertible (determinant not within epsilon of 0, else it throws). */
  static from${d.MA}(m: ${d.MA}, epsilon: number = 1e-12): ${T} {
    const a = m._data, l = [${d.c.flatMap((_, i) => d.c.map((_, j) => `a[${d.ma(i, j)}]!`)).join(", ")}];
    if (Math.abs(${det("l")}) < epsilon) throw new Error("Matrix must be invertible");
    return new ${T}(${d.M}.fromArray(l), new ${d.V}(${d.each((_, i) => `a[${d.ma(i, d.n)}]!`)}));
  }`],
    [`from${d.MH}`, true, `  /** From a homogeneous matrix without perspective and with an invertible linear part; throws otherwise. */
  static from${d.MH}(m: ${d.MH}, epsilon: number = 1e-12): ${T} {
    const h = m._data;
${d.homogeneous("h")}
    const w = h[${d.mh(d.n, d.n)}]!, l = [${d.c.flatMap((_, i) => d.c.map((_, j) => `h[${d.mh(i, j)}]! / w`)).join(", ")}];
    if (Math.abs(${det("l")}) < epsilon) throw new Error("Matrix must be invertible");
    return new ${T}(${d.M}.fromArray(l), new ${d.V}(${d.each((_, i) => `h[${d.mh(i, d.n)}]! / w`)}));
  }`],
    [`from${d.Trafo}`, true, `  static from${d.Trafo}(trafo: ${d.Trafo}, epsilon: number = 1e-12): ${T} { return ${T}.from${d.MH}(trafo.forward, epsilon); }`],
    ["scale", true, `  /** A scale: one factor, a factor per axis, a vector of factors, or a ${d.Scale}. */
  static scale(factor: number): ${T};
  static scale(${d.params("s")}): ${T};
  static scale(factors: ${d.V} | ${d.Scale}): ${T};
  static scale(a: number | ${d.V} | ${d.Scale}, ${d.c.slice(1).map((k) => `${k}?: number`).join(", ")}): ${T} {
    const f = typeof a === "number" ? (y === undefined ? [${d.each(() => "a")}] : [a, ${d.c.slice(1).map((k) => `${k}!`).join(", ")}]) : [${d.each((k) => `a.${k}`)}];
    return new ${T}(${d.M}.fromArray([${d.c.flatMap((_, i) => d.c.map((_, j) => (i === j ? `f[${i}]!` : "0"))).join(", ")}]));
  }`],
    ["transform", false, `  /** A point (linear map, then translation); for a homogeneous vector the translation counts with its last component. */
  transform(p: ${d.V}): ${d.V};
  transform(p: ${d.VH}): ${d.VH};
  transform(p: ${d.V} | ${d.VH}): ${d.V} | ${d.VH} {
    const l = this._linear._data, t = this._trans;
    if (p instanceof ${d.V}) return new ${d.V}(${d.each((k, i) => `${row("l", i, "p")} + t.${k}`)});
    return new ${d.VH}(${d.each((k, i) => `${row("l", i, "p")} + t.${k} * p.${w}`)}, p.${w});
  }`],
    ["transposedTransform", false, `  /** The vector times the matrix of this transformation (the vector as a row). */
  transposedTransform(v: ${d.V}): ${d.V};
  transposedTransform(v: ${d.VH}): ${d.VH};
  transposedTransform(v: ${d.V} | ${d.VH}): ${d.V} | ${d.VH} {
    const l = this._linear._data, t = this._trans;
    if (v instanceof ${d.V}) return new ${d.V}(${d.each((_, j) => col("l", j, "v"))});
    return new ${d.VH}(${d.each((_, j) => col("l", j, "v"))}, ${d.each((k) => `v.${k} * t.${k}`, " + ")} + v.${w});
  }`],
    ["transposedTransformPosProj", false, `  /** \`transposedTransform\` of the point (last component 1), divided by the resulting last component. */
  transposedTransformPosProj(v: ${d.V}): ${d.V} {
    const l = this._linear._data, t = this._trans, s = 1 / (${d.each((k) => `v.${k} * t.${k}`, " + ")} + 1);
    return new ${d.V}(${d.each((_, j) => `(${col("l", j, "v")}) * s`)});
  }`],
    ["\"*\"", true, `  static "*"(a: ${T}, b: ${T}): ${T};
  static "*"(a: ${T}, v: ${d.VH}): ${d.VH};
${matrixOverloads(d, T, false)}
${[d.Euclidean, d.Rot, d.Scale, d.Shift, d.Similarity].map((o) => `  static "*"(a: ${T}, b: ${o}): ${T};\n  static "*"(a: ${o}, b: ${T}): ${T};`).join("\n")}
${operatorBody(T, `      if (b instanceof ${T}) return a.mul(b);
      if (b instanceof ${d.VH}) return a.transform(b);`)}`],
  ];
}

const families = [
  ...[2, 3].map((n) => ({ cls: `Shift${n}d`, members: vectorTrafo(names(n), "shift") })),
  ...[2, 3].map((n) => ({ cls: `Scale${n}d`, members: vectorTrafo(names(n), "scale") })),
  ...[2, 3].map((n) => ({ cls: `Euclidean${n}d`, members: euclidean(names(n)) })),
  ...[2, 3].map((n) => ({ cls: `Similarity${n}d`, members: similarity(names(n)) })),
  ...[2, 3].map((n) => ({ cls: `Affine${n}d`, members: affine(names(n)) })),
];

// Where a class lives; what the generated members may need imported.
const dirs = { rotation: /^Rot/, trafo: /^(Euclidean|Similarity|Affine|Scale|Shift|Trafo)/, matrix: /^M\d\d/, vector: /^V\d/ };
const dirOf = (cls) => Object.keys(dirs).find((k) => dirs[k].test(cls));
const importable = ["V2d", "V3d", "V4d", "M22d", "M23d", "M33d", "M34d", "M44d", "Rot2d", "Rot3d",
  "Euclidean2d", "Euclidean3d", "Similarity2d", "Similarity3d", "Affine2d", "Affine3d", "Scale2d", "Scale3d", "Shift2d", "Shift3d", "Trafo2d", "Trafo3d",
  // the twins of the other precision, which the constructors take
  "V2f", "V3f", "Euclidean2f", "Euclidean3f", "Similarity2f", "Similarity3f", "Affine2f", "Affine3f", "Scale2f", "Scale3f", "Shift2f", "Shift3f"];
const fromOps = ["TINY", "isMatrix", "isTransformation", "compose", "transformationTimesMatrix", "matrixTimesTransformation"];
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

let generated = 0;
for (const { cls, members } of families) {
  const file = path.join(root, "src", "trafo", cls.toLowerCase() + ".ts");
  const open = `  // <generated by tools/mirror/gen-trafos.mjs: do not edit>`, close = "  // </generated>";
  const importOpen = "// <generated imports>", importClose = "// </generated imports>";
  let text = fs.readFileSync(file, "utf8").replace(new RegExp(`\\n${escape(open)}[\\s\\S]*?${escape(close)}\\n`), "\n").replace(new RegExp(`${escape(importOpen)}[\\s\\S]*?${escape(importClose)}\\n`), "");
  const has = (name, isStatic) => new RegExp(`^  ${isStatic ? "static (readonly )?(get )?" : "(get )?"}${escape(name)}[(:<]`, "m").test(text);
  const body = members.filter(([name, isStatic]) => !has(name, isStatic)).map(([, , code]) => code);
  generated += body.length;
  const end = text.indexOf("\n}", text.indexOf(`export class ${cls} `));
  text = text.slice(0, end) + `\n${open}\n${body.join("\n")}\n${close}` + text.slice(end);
  const code = body.join("\n");
  const lines = importable.filter((k) => k !== cls && new RegExp(`\\b${k}\\b`).test(code) && !new RegExp(`^import (?!type)[^;]*\\b${k}\\b`, "m").test(text))
    .map((k) => `import { ${k} } from "../${dirOf(k)}/${k.toLowerCase()}.js";`);
  const ops = fromOps.filter((k) => new RegExp(`\\b${k}\\b`).test(code));
  if (ops.length > 0) lines.push(`import { ${ops.join(", ")} } from "./ops.js";`);
  if (lines.length > 0) {
    const lastImport = [...text.matchAll(/^import [^;]*;\n/gm)].pop();
    const at = lastImport.index + lastImport[0].length;
    text = text.slice(0, at) + `${importOpen}\n${lines.join("\n")}\n${importClose}\n` + text.slice(at);
  }
  fs.writeFileSync(file, text);
}
console.log(`${generated} members for ${families.length} classes`);
