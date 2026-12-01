// Writes, into the range and box classes between their "generated" markers, the members of Aardvark.Base's
// Range1x / Box2x / Box3x that are one pattern over the dimension and the scalar type (as Aardvark.Base generates
// them from Box_template.cs, plus the box extensions of GeometryFun / Box / Fun): the sentinel boxes, sizes and
// ranges per axis, enlarging and shrinking, lerp, splitting, extending, the intersection tests, transforming,
// corners. A member the hand-written class already has is left alone. The hand-written constructor hands every
// form but the plain numbers to the generated `_init`.
// Run: node tools/mirror/gen-boxes.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const classes = [];
for (const s of ["d", "f", "i"]) { classes.push({ cls: `Range1${s}`, n: 1, s }); classes.push({ cls: `Box2${s}`, n: 2, s }); classes.push({ cls: `Box3${s}`, n: 3, s }); }
// Where a class the generated members name lives; one that does not exist (yet) leaves its members out.
const home = (k) => (/^(Range|Box)/.test(k) ? "box" : /^V\d/.test(k) ? "vector" : /^M\d\d/.test(k) ? "matrix" : "geometry");
const exists = (k) => fs.existsSync(path.join(root, "src", home(k), k.toLowerCase() + ".ts"));
// Constant<T>.ParseableMaxValue / ParseableMinValue (what V3d.MaxValue and Box3d.Invalid are made of) and PositiveTinyValue.
const MAX = { d: "1.79769312587385e+308", f: "3.402820018375656e+38", i: "2147483647" };
const MIN = { d: "-1.79769312587385e+308", f: "-3.402820018375656e+38", i: "-2147483648" };
const TINY = { d: "8.881784197001252e-16", f: "4.76837158203125e-7", i: "4" };
// Box.Flags: both halves of each bit pair, as OutsideFlags returns them.
const FMIN = [0x41, 0x82, 0x104], FMAX = [0x208, 0x410, 0x820];
const OUTLINE_CCW = "[[1,5,4,6,2,3],[0,1,5,7,6,2],[1,5,6,2],[0,4,6,7,3,1],[0,4,5,7,3,2],[0,4,7,3],[1,4,6,3],[0,5,7,2],[0,4,6,2],[0,2,3,7,5,4],[0,1,3,7,6,4],[0,3,7,4],[0,2,6,7,5,1],[1,3,2,6,4,5],[1,2,6,5],[0,2,7,5],[1,3,6,4],[1,3,7,5],[2,3,5,4],[0,1,7,6],[0,1,5,4],[0,6,7,1],[2,4,5,3],[2,6,7,3],[0,2,3,1],[4,5,7,6],null]";
const OUTLINE_CW = "[[1,3,2,6,4,5],[0,2,6,7,5,1],[1,2,6,5],[0,1,3,7,6,4],[0,2,3,7,5,4],[0,3,7,4],[1,3,6,4],[0,2,7,5],[0,2,6,4],[0,4,5,7,3,2],[0,4,6,7,3,1],[0,4,7,3],[0,1,5,7,6,2],[1,5,4,6,2,3],[1,5,6,2],[0,5,7,2],[1,4,6,3],[1,5,7,3],[2,4,5,3],[0,6,7,1],[0,4,5,1],[0,1,7,6],[2,3,5,4],[2,3,7,6],[0,1,3,2],[4,6,7,5],null]";

function members({ cls: T, n, s }) {
  const out = [];
  const add = (name, isStatic, text) => out.push({ name, isStatic, text: Array.isArray(text) ? text.join("\n") : text });
  const isBox = n > 1, fl = s !== "i", idx = [...Array(n).keys()], ax = ["x", "y", "z"].slice(0, n), AX = ax.map((a) => a.toUpperCase());
  const V = isBox ? `V${n}${s}` : "number", Vd = `V${n}d`, Vf = `V${n}f`, R = `Range1${s}`;
  const lo = (i) => `d[${i}]!`, hi = (i) => `d[${n + i}]!`;
  const pc = (p, i) => (isBox ? `${p}.${ax[i]}` : p);
  const mkV = (parts, type = V) => (isBox ? `new ${type}(${parts.join(", ")})` : parts[0]);
  const mk = (los, his, type = T) => `new ${type}(${[...los, ...his].join(", ")})`;
  const wr = (e) => (s === "f" ? `Math.fround(${e})` : s === "i" ? `((${e}) | 0)` : e);
  const half = (e) => (fl ? `${e} / 2` : `Math.trunc(${e} / 2)`);
  const all = (f, join = " && ") => idx.map(f).join(join);
  const D = "const d = this._data;";

  // ---- what the constructor does with everything but plain numbers ----
  if (!isBox) add("_init", true, [
    `  /** @internal Aardvark.Base's constructors: a point, the range of three or four values, a V2 (min, max), ranges (a copy, or their union), values (all, or \`count\` from \`start\`). */`,
    `  static _init(d: { [i: number]: number }, a: ArrayLike<any>): void {`,
    `    const a0 = a[0];`,
    `    let len = a.length; while (len > 1 && a[len - 1] === undefined) len--;`,
    `    if (typeof a0 === "number") {`,
    `      let mn = a0, mx = a0;`,
    `      for (let i = 1; i < len; i++) { const v = a[i]; if (v < mn) mn = v; if (v > mx) mx = v; }`,
    `      d[0] = mn; d[1] = mx; return;`,
    `    }`,
    `    if (typeof a0.x === "number") { d[0] = a0.x; d[1] = a0.y; return; }`,
    `    if (typeof a0.min === "number") {`,
    `      let mn = a0.min, mx = a0.max;`,
    `      for (let i = 1; i < len; i++) { const r = a[i]; if (r.min < mn) mn = r.min; if (r.max > mx) mx = r.max; }`,
    `      d[0] = mn; d[1] = mx; return;`,
    `    }`,
    `    let mn = ${MAX[s]}, mx = ${MIN[s]};`,
    `    if (len >= 3) { const start = a[1] as number, count = a[2] as number; for (let i = start; i < start + count; i++) { const v = a0[i]; if (v < mn) mn = v; if (v > mx) mx = v; } }`,
    `    else for (const v of a0) { if (v < mn) mn = v; if (v > mx) mx = v; }`,
    `    d[0] = mn; d[1] = mx;`,
    `  }`]);
  else add("_init", true, [
    `  /** @internal Aardvark.Base's constructors: points (one; min and max; three or four to bound), boxes (a copy, also of another scalar type; two to four to unite), a range per axis, points or boxes (all, or \`count\` from \`start\`). */`,
    `  static _init(d: { [i: number]: number }, a: ArrayLike<any>): void {`,
    `    const a0 = a[0];`,
    `    let len = a.length; while (len > 1 && a[len - 1] === undefined) len--;`,
    `    if (typeof a0.x === "number") {`,
    `      if (len === 2) { const p = a[1]; ${idx.map((i) => `d[${i}] = a0.${ax[i]}; d[${n + i}] = p.${ax[i]};`).join(" ")} return; }`,
    `      ${idx.map((i) => `d[${i}] = d[${n + i}] = a0.${ax[i]};`).join(" ")}`,
    `      for (let i = 1; i < len; i++) { const p = a[i]; ${idx.map((i) => `if (p.${ax[i]} < d[${i}]!) d[${i}] = p.${ax[i]}; if (p.${ax[i]} > d[${n + i}]!) d[${n + i}] = p.${ax[i]};`).join(" ")} }`,
    `      return;`,
    `    }`,
    `    if (typeof a0.min === "number") { ${idx.map((i) => `d[${i}] = a[${i}].min; d[${n + i}] = a[${i}].max;`).join(" ")} return; }`,
    `    if (a0._data !== undefined && typeof a0.min === "object") {`,
    `      for (let k = 0; k < ${2 * n}; k++) d[k] = a0._data[k];`,
    `      for (let i = 1; i < len; i++) { const b = a[i]._data; for (let k = 0; k < ${n}; k++) { if (b[k] < d[k]!) d[k] = b[k]; if (b[k + ${n}] > d[k + ${n}]!) d[k + ${n}] = b[k + ${n}]; } }`,
    `      return;`,
    `    }`,
    `    ${idx.map((i) => `d[${i}] = ${MAX[s]}; d[${n + i}] = ${MIN[s]};`).join(" ")}`,
    `    const extend = (p: any): void => {`,
    `      if (typeof p.x === "number") { ${idx.map((i) => `if (p.${ax[i]} < d[${i}]!) d[${i}] = p.${ax[i]}; if (p.${ax[i]} > d[${n + i}]!) d[${n + i}] = p.${ax[i]};`).join(" ")} }`,
    `      else { const b = p._data; for (let k = 0; k < ${n}; k++) { if (b[k] < d[k]!) d[k] = b[k]; if (b[k + ${n}] > d[k + ${n}]!) d[k + ${n}] = b[k + ${n}]; } }`,
    `    };`,
    `    if (len >= 3) { const start = a[1] as number, count = a[2] as number; for (let i = start; i < start + count; i++) extend(a0[i]); }`,
    `    else for (const p of a0) extend(p);`,
    `  }`]);
  add("_set", false, `  /** @internal */\n  _set(o: ${T}): void { const d = this._data, s = o._data; for (let i = 0; i < ${2 * n}; i++) d[i] = s[i]!; }`);
  if (!fl) add("_round", true, `  /** @internal Math.Round: halves go to the even neighbour. */\n  static _round(x: number): number { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; }`);

  // ---- the sentinels ----
  add("invalid", true, `  /** Aardvark.Base's invalid ${isBox ? "box" : "range"}: min above max at the largest parseable values. */\n  static get invalid(): ${T} { return ${mk(idx.map(() => MAX[s]), idx.map(() => MIN[s]))}; }`);
  add("infinite", true, `  static get infinite(): ${T} { return ${mk(idx.map(() => MIN[s]), idx.map(() => MAX[s]))}; }`);
  if (isBox) {
    // Corners by name: O takes the minimum, I the maximum of a coordinate (OOI of a Box3: min.x, min.y, max.z).
    const words = (k) => (k === 0 ? [""] : words(k - 1).flatMap((w) => [w + "O", w + "I"]));
    for (const w of words(n)) add(w.toLowerCase(), false, `  get ${w.toLowerCase()}(): ${V} { ${D} return ${mkV([...w].map((l, i) => (l === "O" ? lo(i) : hi(i))))}; }`);
    // A Box3 seen along an axis: the box of two of its coordinates.
    if (n === 3) for (const [a, b] of [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]])
      add(ax[a] + ax[b], false, `  get ${ax[a]}${ax[b]}(): Box2${s} { ${D} return new Box2${s}(${lo(a)}, ${lo(b)}, ${hi(a)}, ${hi(b)}); }`);
  }
  add("unit", true, `  static get unit(): ${T} { return ${mk(idx.map(() => "0"), idx.map(() => "1"))}; }`);

  // ---- factories ----
  if (!isBox) {
    add("fromMinAndSize", true, `  static fromMinAndSize(min: number, size: number): ${T} { return new ${T}(min, min + size); }`);
    add("fromCenterAndSize", true, `  static fromCenterAndSize(center: number, size: number): ${T} { return new ${T}(center - ${half("size")}, center + ${half("size")}); }`);
  } else {
    const sizeLike = `${V} | { size${n}${s}(): ${V} }`;
    add("_size", true, `  /** @internal */\n  static _size(a: any, b?: number): ${V} { return ${n === 2 ? `typeof a === "number" ? new ${V}(a, b!) : ` : ""}typeof a.x === "number" ? a : a.size${n}${s}(); }`);
    add("fromSize", true, `  static fromSize(size: ${sizeLike}${n === 2 ? " | number, height?: number" : ""}): ${T} { const s = ${T}._size(size${n === 2 ? ", height" : ""}); return ${mk(idx.map(() => "0"), idx.map((i) => `s.${ax[i]}`))}; }`);
    if (n === 2) {
      add("fromMinAndSize", true, [
        `  static fromMinAndSize(min: ${V} | number, size: ${sizeLike} | number, width?: number, height?: number): ${T} {`,
        `    if (typeof min === "number") return new ${T}(min, size as number, min + width!, (size as number) + height!);`,
        `    const s = ${T}._size(size, width); return new ${T}(min.x, min.y, min.x + s.x, min.y + s.y);`,
        `  }`]);
      add("fromCenterAndSize", true, [
        `  static fromCenterAndSize(center: ${V} | number, size: ${sizeLike} | number, width?: number, height?: number): ${T} {`,
        `    const cx = typeof center === "number" ? center : center.x, cy = typeof center === "number" ? (size as number) : center.y;`,
        `    const s = typeof center === "number" ? new ${V}(width!, height!) : ${T}._size(size, width);`,
        `    return new ${T}(cx - ${half("s.x")}, cy - ${half("s.y")}, cx + ${half("s.x")}, cy + ${half("s.y")});`,
        `  }`]);
    } else {
      add("fromMinAndSize", true, `  static fromMinAndSize(min: ${V}, size: ${sizeLike}): ${T} { const s = ${T}._size(size); return ${mk(idx.map((i) => `min.${ax[i]}`), idx.map((i) => `min.${ax[i]} + s.${ax[i]}`))}; }`);
      add("fromCenterAndSize", true, `  static fromCenterAndSize(center: ${V}, size: ${sizeLike}): ${T} { const s = ${T}._size(size); return ${mk(idx.map((i) => `center.${ax[i]} - ${half(`s.${ax[i]}`)}`), idx.map((i) => `center.${ax[i]} + ${half(`s.${ax[i]}`)}`))}; }`);
    }
    add("fromPoints", true, [
      `  /** The box around the points of an iterable (the empty box for none), or around two points. */`,
      `  static fromPoints(points: Iterable<${V}> | ${V}, p1?: ${V}): ${T} {`,
      `    if (p1 !== undefined) { const p0 = points as ${V}; return ${mk(idx.map((i) => `p0.${ax[i]} < p1.${ax[i]} ? p0.${ax[i]} : p1.${ax[i]}`), idx.map((i) => `p0.${ax[i]} > p1.${ax[i]} ? p0.${ax[i]} : p1.${ax[i]}`))}; }`,
      `    const r = ${T}.empty, d = r._data;`,
      `    for (const p of points as Iterable<${V}>) { ${idx.map((i) => `if (p.${ax[i]} < ${lo(i)}) d[${i}] = p.${ax[i]}; if (p.${ax[i]} > ${hi(i)}) d[${n + i}] = p.${ax[i]};`).join(" ")} }`,
      `    return r;`,
      `  }`]);
  }

  // ---- what kind of box it is ----
  add("isNonEmpty", false, `  isNonEmpty(): boolean { return !this.isEmpty(); }`);
  add("isInvalid", false, `  isInvalid(): boolean { ${D} return ${all((i) => `${lo(i)} > ${hi(i)}`, " || ")}${isBox && fl ? ` || ${[...Array(2 * n).keys()].map((i) => `Number.isNaN(d[${i}]!)`).join(" || ")}` : ""}; }`);
  add("isInfinite", false, `  isInfinite(): boolean { ${D} return ${all((i) => `${lo(i)} === ${MIN[s]} && ${hi(i)} === ${MAX[s]}`)}; }`);
  if (isBox) {
    idx.forEach((i) => {
      add(`size${AX[i]}`, false, `  size${AX[i]}(): number { ${D} return ${wr(`${hi(i)} - ${lo(i)}`)}; }`);
      add(`range${AX[i]}`, false, `  range${AX[i]}(): ${R} { ${D} return new ${R}(${lo(i)}, ${hi(i)}); }`);
      if (n === 3) add(ax[i], false, `  ${ax[i]}(): ${R} { ${D} return new ${R}(${lo(i)}, ${hi(i)}); }`);
    });
    if (n === 2) {
      add("left", false, `  left(): number { return this._data[0]!; }`);
      add("right", false, `  right(): number { return this._data[2]!; }`);
      add("top", false, `  top(): number { return this._data[1]!; }`);
      add("bottom", false, `  bottom(): number { return this._data[3]!; }`);
      add("majorDim", false, `  majorDim(): number { return this.sizeY() > this.sizeX() ? 1 : 0; }`);
      add("minorDim", false, `  minorDim(): number { return this.sizeY() < this.sizeX() ? 1 : 0; }`);
    } else {
      add("majorDim", false, `  majorDim(): number { const x = this.sizeX(), y = this.sizeY(), z = this.sizeZ(); let major = 0; if (y > x) major = 1; if (z > (major === 1 ? y : x)) major = 2; return major; }`);
      add("minorDim", false, `  minorDim(): number { const x = this.sizeX(), y = this.sizeY(), z = this.sizeZ(); let minor = 0; if (y < x) minor = 1; if (z < (minor === 1 ? y : x)) minor = 2; return minor; }`);
    }
    add(`boundingBox${n}${s}`, false, `  boundingBox${n}${s}(): ${T} { ${D} return ${mk(idx.map(lo), idx.map(hi))}; }`);
    add(`size${n}${s}`, false, `  size${n}${s}(): ${V} { return this.size(); }`);
    const round = n === 3 ? "Sphere3" : "Circle2", roundS = round + (s === "i" ? "d" : s), roundV = `V${n}${s === "i" ? "d" : s}`;
    if (exists(roundS)) add(`bounding${roundS}`, false, [
      `  bounding${roundS}(): ${roundS} {`,
      `    if (this.isInvalid()) return new ${roundS}(new ${roundV}(${idx.map(() => "NaN").join(", ")}), -1);`,
      `    const c = this.center(), s = this.size();`,
      `    return new ${roundS}(new ${roundV}(${idx.map((i) => `c.${ax[i]}`).join(", ")}), 0.5 * Math.sqrt(${idx.map((i) => `s.${ax[i]} * s.${ax[i]}`).join(" + ")}));`,
      `  }`]);
  } else {
    add(`toV2${s}`, false, `  toV2${s}(): V2${s} { return new V2${s}(this._data[0]!, this._data[1]!); }`);
    add("elements", false, `  /** The values min, min + 1, ... up to max. */\n  *elements(): Generator<number> { ${D} if (${lo(0)} > ${hi(0)}) return; for (let i = ${lo(0)}; i <= ${hi(0)}; i++) yield i; }`);
    if (fl) for (const [name, f] of Object.entries({ radiansFromDegrees: "Math.PI / 180", radiansFromGons: "Math.PI / 200", degreesFromRadians: "180 / Math.PI", degreesFromGons: "0.9", gonsFromRadians: "200 / Math.PI", gonsFromDegrees: "(1 / 0.9)" }))
      add(name, false, `  ${name}(): ${T} { ${D} return new ${T}(${lo(0)} * (${f}), ${hi(0)} * (${f})); }`);
  }

  // ---- enlarging and shrinking: by one amount, by one for min and one for max, by one per side ----
  for (const [pure, mut, a, b] of [["enlargedBy", "enlargeBy", "-", "+"], ["shrunkBy", "shrinkBy", "+", "-"]]) {
    if (!isBox) {
      add(pure, false, `  ${pure}(deltaMin: number, deltaMax: number = deltaMin): ${T} { ${D} return new ${T}(${lo(0)} ${a} deltaMin, ${hi(0)} ${b} deltaMax); }`);
      add(mut, false, `  ${mut}(deltaMin: number, deltaMax: number = deltaMin): void { this._set(this.${pure}(deltaMin, deltaMax)); }`);
    } else {
      const extra = [...Array(2 * n - 2).keys()].map((i) => `a${i + 2}`);
      const params = `a0: ${V} | number, a1?: ${V} | number${extra.map((e) => `, ${e}?: number`).join("")}`;
      add(pure, false, [
        `  /** By a vector or a number on every side, by one vector for min and one for max, or by a number per side (minX, maxX, minY, maxY${n === 3 ? ", minZ, maxZ" : ""}). */`,
        `  ${pure}(${params}): ${T} {`,
        `    ${D}`,
        `    if (typeof a0 === "number") {`,
        `      if (a1 === undefined) return ${mk(idx.map((i) => `${lo(i)} ${a} a0`), idx.map((i) => `${hi(i)} ${b} a0`))};`,
        `      return ${mk(idx.map((i) => `${lo(i)} ${a} ${i === 0 ? "a0" : `a${2 * i}!`}`), idx.map((i) => `${hi(i)} ${b} ${i === 0 ? "(a1 as number)" : `a${2 * i + 1}!`}`))};`,
        `    }`,
        `    const m = (a1 ?? a0) as ${V};`,
        `    return ${mk(idx.map((i) => `${lo(i)} ${a} a0.${ax[i]}`), idx.map((i) => `${hi(i)} ${b} m.${ax[i]}`))};`,
        `  }`]);
      add(mut, false, `  ${mut}(${params}): void { this._set(this.${pure}(a0, a1${extra.map((e) => `, ${e}`).join("")})); }`);
    }
  }
  if (isBox && fl) {
    add("scaledFromCenterBy", false, [
      `  scaledFromCenterBy(factor: number | ${V}): ${T} {`,
      `    ${D}`,
      `    ${idx.map((i) => `const s${i} = ${hi(i)} - ${lo(i)}, i${i} = (s${i} * (typeof factor === "number" ? factor : factor.${ax[i]}) - s${i}) / 2;`).join(" ")}`,
      `    return ${mk(idx.map((i) => `${lo(i)} - i${i}`), idx.map((i) => `${hi(i)} + i${i}`))};`,
      `  }`]);
    add("enlargedByRelativeEps", false, `  enlargedByRelativeEps(eps: number): ${T} { return this.enlargedBy(eps * this.size().length()); }`);
    add("enlargeByRelativeEps", false, `  enlargeByRelativeEps(eps: number): void { this._set(this.enlargedByRelativeEps(eps)); }`);
  }

  // ---- points of the box ----
  const clamp = (p, i) => `${pc(p, i)} < ${lo(i)} ? ${lo(i)} : ${pc(p, i)} > ${hi(i)} ? ${hi(i)} : ${pc(p, i)}`;
  add("clamped", false, `  clamped(p: ${V}): ${V} { ${D} return ${mkV(idx.map((i) => clamp("p", i)))}; }`);
  if (isBox && fl) {
    const term = (i) => `(p.${ax[i]} < ${lo(i)} ? (${lo(i)} - p.${ax[i]}) * (${lo(i)} - p.${ax[i]}) : p.${ax[i]} > ${hi(i)} ? (p.${ax[i]} - ${hi(i)}) * (p.${ax[i]} - ${hi(i)}) : 0)`;
    add("distanceSquared", false, `  /** The squared distance of a point to the box; 0 inside. */\n  distanceSquared(p: ${V}): number { ${D} return ${idx.map(term).join(" + ")}; }`);
    add("distance", false, `  distance(p: ${V}): number { ${D} return Math.sqrt(${idx.map(term).join(" + ")}); }`);
  }
  const mix = (t, i) => `${lo(i)} * (1 - ${t}) + ${hi(i)} * ${t}`, inv = (y, i) => `(${lo(i)} - ${y}) / (${lo(i)} - ${hi(i)})`;
  if (!isBox) {
    add("lerp", false, `  lerp(t: number): number { ${D} return ${fl ? wr(mix("t", 0)) : `${T}._round(${mix("t", 0)}) | 0`}; }`);
    add("invLerp", false, `  invLerp(y: number): number { ${D} return ${fl ? wr(inv("y", 0)) : inv("y", 0)}; }`);
  } else if (fl) {
    const rest = ax.slice(1).map((a) => `, ${a}?: number`).join("");
    add("lerp", false, [
      `  /** The point at the fractions t of the box: one for all axes, a vector, or one per axis. */`,
      `  lerp(t: number | ${V}${rest}): ${V} {`,
      `    ${D}`,
      `    ${idx.map((i) => `const t${i} = typeof t === "number" ? ${i === 0 ? "t" : `(${ax[i]} ?? t)`} : t.${ax[i]};`).join(" ")}`,
      `    return ${mkV(idx.map((i) => mix(`t${i}`, i)))};`,
      `  }`]);
    add("invLerp", false, [
      `  /** The fractions at which a point (a vector, or its components) lies in the box. */`,
      `  invLerp(p: number | ${V}${rest}): ${V} {`,
      `    ${D}`,
      `    ${idx.map((i) => `const p${i} = typeof p === "number" ? ${i === 0 ? "p" : `${ax[i]}!`} : p.${ax[i]};`).join(" ")}`,
      `    return ${mkV(idx.map((i) => inv(`p${i}`, i)))};`,
      `  }`]);
  } else {
    add("lerp", false, `  /** The point at the fractions t, rounded to integers (halves to even). */\n  lerp(t: number | ${Vd} | ${Vf}): ${V} { ${D} ${idx.map((i) => `const t${i} = typeof t === "number" ? t : t.${ax[i]};`).join(" ")} return ${mkV(idx.map((i) => `${T}._round(${mix(`t${i}`, i)})`))}; }`);
    add("invLerp", false, `  invLerp(p: ${V}): ${Vd} { ${D} return ${mkV(idx.map((i) => inv(`p.${ax[i]}`, i)), Vd)}; }`);
  }

  // ---- splitting ----
  const copy = mk(idx.map(lo), idx.map(hi));
  if (!isBox) {
    add("splitRight", false, `  splitRight(splitValue: number): ${T} { ${D} if (splitValue > ${hi(0)}) return ${T}.invalid; if (splitValue <= ${lo(0)}) return ${copy}; return new ${T}(splitValue, ${hi(0)}); }`);
    add("splitLeft", false, `  splitLeft(splitValue: number): ${T} { ${D} if (splitValue < ${lo(0)}) return ${T}.invalid; if (splitValue >= ${hi(0)}) return ${copy}; return new ${T}(${lo(0)}, splitValue); }`);
  } else {
    const at2 = n === 2;
    add("splitRight", false, [
      `  splitRight(splitValue: ${V}${at2 ? " | number" : ""}): ${T} {`,
      `    ${D}`,
      ...(at2 ? [`    if (typeof splitValue === "number") { if (splitValue > ${hi(0)}) return ${T}.invalid; if (splitValue <= ${lo(0)}) return ${copy}; return new ${T}(splitValue, ${lo(1)}, ${hi(0)}, ${hi(1)}); }`] : []),
      `    return ${mk(idx.map((i) => `splitValue.${ax[i]} > ${lo(i)} ? splitValue.${ax[i]} : ${lo(i)}`), idx.map(hi))};`,
      `  }`]);
    add("splitLeft", false, [
      `  splitLeft(splitValue: ${V}${at2 ? " | number" : ""}): ${T} {`,
      `    ${D}`,
      ...(at2 ? [`    if (typeof splitValue === "number") { if (splitValue < ${lo(0)}) return ${T}.invalid; if (splitValue >= ${hi(0)}) return ${copy}; return new ${T}(${lo(0)}, ${lo(1)}, splitValue, ${hi(1)}); }`] : []),
      `    return ${mk(idx.map(lo), idx.map((i) => `splitValue.${ax[i]} < ${hi(i)} ? splitValue.${ax[i]} : ${hi(i)}`))};`,
      `  }`]);
    if (at2) {
      add("splitTop", false, `  splitTop(splitAtY: number): ${T} { ${D} if (splitAtY > ${hi(1)}) return ${T}.invalid; if (splitAtY <= ${lo(1)}) return ${copy}; return new ${T}(${lo(0)}, splitAtY, ${hi(0)}, ${hi(1)}); }`);
      add("splitBottom", false, `  splitBottom(splitAtY: number): ${T} { ${D} if (splitAtY < ${lo(1)}) return ${T}.invalid; if (splitAtY >= ${hi(1)}) return ${copy}; return new ${T}(${lo(0)}, ${lo(1)}, ${hi(0)}, splitAtY); }`);
      add("splitLeftBottom", false, `  splitLeftBottom(splitAt: ${V}): ${T} { ${D} if (splitAt.x < ${lo(0)} || splitAt.y < ${lo(1)}) return ${T}.invalid; return new ${T}(${lo(0)}, ${lo(1)}, splitAt.x, splitAt.y); }`);
      add("splitRightBottom", false, `  splitRightBottom(splitAt: ${V}): ${T} { ${D} if (splitAt.x > ${hi(0)} || splitAt.y < ${lo(1)}) return ${T}.invalid; return new ${T}(splitAt.x, ${lo(1)}, ${hi(0)}, splitAt.y); }`);
      add("splitLeftTop", false, `  splitLeftTop(splitAt: ${V}): ${T} { ${D} if (splitAt.x < ${lo(0)} || splitAt.y > ${hi(1)}) return ${T}.invalid; return new ${T}(${lo(0)}, splitAt.y, splitAt.x, ${hi(1)}); }`);
      add("splitRightTop", false, `  splitRightTop(splitAt: ${V}): ${T} { ${D} if (splitAt.x > ${hi(0)} || splitAt.y > ${hi(1)}) return ${T}.invalid; return new ${T}(splitAt.x, splitAt.y, ${hi(0)}, ${hi(1)}); }`);
    }
  }

  // ---- extending ----
  add("extendedBy", false, [
    `  /** The ${isBox ? "box" : "range"} grown to hold a ${isBox ? "point or another box" : "value or another range"}. */`,
    `  extendedBy(o: ${T} | ${V}): ${T} {`,
    `    ${D}`,
    `    if (o instanceof ${T}) { const b = o._data; return ${mk(idx.map((i) => `b[${i}]! < ${lo(i)} ? b[${i}]! : ${lo(i)}`), idx.map((i) => `b[${n + i}]! > ${hi(i)} ? b[${n + i}]! : ${hi(i)}`))}; }`,
    `    return ${mk(idx.map((i) => `${pc("o", i)} < ${lo(i)} ? ${pc("o", i)} : ${lo(i)}`), idx.map((i) => `${pc("o", i)} > ${hi(i)} ? ${pc("o", i)} : ${hi(i)}`))};`,
    `  }`]);
  add("extendBy", false, `  /** Grows this ${isBox ? "box" : "range"} in place. */\n  extendBy(o: ${T} | ${V}): void { this._set(this.extendedBy(o)); }`);
  if (isBox) {
    idx.forEach((i) => add(`extend${AX[i]}By`, false, `  /** In place; returns this box. */\n  extend${AX[i]}By(${ax[i]}: number): ${T} { ${D} if (${ax[i]} < ${lo(i)}) d[${i}] = ${ax[i]}; if (${ax[i]} > ${hi(i)}) d[${n + i}] = ${ax[i]}; return this; }`));
    add("extendDimBy", false, `  /** In place; returns this box. */\n  extendDimBy(dim: number, x: number): ${T} { ${D} if (x < d[dim]!) d[dim] = x; if (x > d[dim + ${n}]!) d[dim + ${n}] = x; return this; }`);
  }
  add("repair", false, `  /** Swaps min and max where they are the wrong way round (the invalid ${isBox ? "box" : "range"} stays); in place, returns this. */\n  repair(): ${T} { ${D} if (${all((i) => `${lo(i)} === ${MAX[s]} && ${hi(i)} === ${MIN[s]}`)}) return this; ${idx.map((i) => `if (${lo(i)} > ${hi(i)}) { const t = ${lo(i)}; d[${i}] = ${hi(i)}; d[${n + i}] = t; }`).join(" ")} return this; }`);
  add("invalidate", false, `  /** Makes this the invalid ${isBox ? "box" : "range"}; returns this. */\n  invalidate(): ${T} { ${D} ${idx.map((i) => `d[${i}] = ${MAX[s]}; d[${n + i}] = ${MIN[s]};`).join(" ")} return this; }`);

  // ---- containing and intersecting ----
  const geo3 = n === 3 && fl, geo2 = n === 2 && fl;
  const Line = `{ readonly p0: ${V}; readonly p1: ${V} }`, Tri = `{ readonly p0: ${V}; readonly p1: ${V}; readonly p2: ${V} }`, Quad = `{ readonly p0: ${V}; readonly p1: ${V}; readonly p2: ${V}; readonly p3: ${V} }`;
  const Sphere = `{ readonly center: ${V}; readonly radius: number }`, Cyl = `{ readonly p0: ${V}; readonly p1: ${V}; readonly radius: number }`, Plane = `{ readonly normal: ${V}; readonly distance: number }`, Ray = `{ readonly origin: ${V}; readonly direction: ${V} }`;
  const strict = (b, e) => idx.map((i) => `if (${lo(i)} - ${e(i)} >= ${b}[${n + i}]! || ${hi(i)} + ${e(i)} <= ${b}[${i}]!) return false;`).join(" ");
  if (!isBox) {
    add("contains", false, `  contains(v: number | ${T}): boolean { ${D} if (typeof v === "number") return v >= ${lo(0)} && v <= ${hi(0)}; return v._data[0]! >= ${lo(0)} && v._data[1]! <= ${hi(0)}; }`);
    add("intersects", false, [
      `  /** As Aardvark.Base: whether the ranges overlap; ranges that only touch (within eps, when given) do not intersect. */`,
      `  intersects(other: ${T}, eps: number = 0): boolean {`,
      `    ${D} const b = other._data;`,
      `    ${strict("b", () => "eps")}`,
      `    return true;`,
      `  }`]);
  } else {
    const insideP = (p) => all((i) => `${p}.${ax[i]} >= ${lo(i)} && ${p}.${ax[i]} <= ${hi(i)}`);
    add("contains", false, [
      `  /** Whether a point or a box${geo3 ? " (or all of a triangle, quad, sphere or cylinder)" : ""} lies inside, the border included. */`,
      `  contains(o: ${V} | ${T}${geo3 ? ` | ${Tri} | ${Sphere} | ${Cyl}` : ""}): boolean {`,
      `    ${D}`,
      `    if (o instanceof ${T}) { const b = o._data; return ${all((i) => `b[${i}]! >= ${lo(i)} && b[${n + i}]! <= ${hi(i)}`)}; }`,
      ...(geo3 ? [
        `    const g = o as any;`,
        `    if (g.p2 !== undefined) return this.contains(g.p0) && this.contains(g.p1) && this.contains(g.p2) && (g.p3 === undefined || this.contains(g.p3));`,
        `    if (g.radius !== undefined) return this.contains(g.p1 !== undefined ? new ${V}((g.p0.x + g.p1.x) / 2, (g.p0.y + g.p1.y) / 2, (g.p0.z + g.p1.z) / 2) : g.center) && !this.intersects(g);`,
        `    return ${insideP("g")};`] : [`    const p = o as ${V};`, `    return ${insideP("p")};`]),
      `  }`]);
    add("_overlaps", false, `  /** @internal Aardvark.Base's Box.Intersects: boxes that only touch do not intersect. */\n  _overlaps(o: ${T}): boolean { ${D} const b = o._data; ${strict("b", () => "0")} return true; }`);
    const geoTypes = geo3 ? ` | ${Line} | ${Tri} | ${Quad} | ${Sphere} | ${Cyl} | ${Plane}` : geo2 ? ` | ${Line} | ${Tri} | ${Quad} | ${Ray} | ${Plane}` : "";
    const geoLines = geo3 ? [
      `    const g = o as any;`,
      `    if (g.p3 !== undefined) return this.intersectsQuad(g.p0, g.p1, g.p2, g.p3);`,
      `    if (g.p2 !== undefined) return this.intersectsTriangle(g.p0, g.p1, g.p2);`,
      `    if (g.radius !== undefined && g.p1 !== undefined) return this._overlaps(${T}._cylinderBounds(g.p0, g.p1, g.radius));`,
      `    if (g.radius !== undefined) { const c = g.center, p = this.getClosestPointOn(c); return g.radius * g.radius >= ${idx.map((i) => `(p.${ax[i]} - c.${ax[i]}) * (p.${ax[i]} - c.${ax[i]})`).join(" + ")}; }`,
      `    if (g.p1 !== undefined) return this.intersectsLine(g.p0, g.p1);`,
      `    if (g.normal !== undefined) { const signs = this.getIntersectionSignsWithPlane(g, eps as number); return signs !== 2 && signs !== 4; }`,
      `    return false;`] : geo2 ? [
      `    const g = o as any;`,
      `    if (g.p3 !== undefined) {`,
      `      const o0 = this.outsideFlags(g.p0); if (o0 === 0) return true;`,
      `      const o1 = this.outsideFlags(g.p1); if (o1 === 0) return true;`,
      `      const o2 = this.outsideFlags(g.p2); if (o2 === 0) return true;`,
      `      const o3 = this.outsideFlags(g.p3); if (o3 === 0) return true;`,
      `      if ((o0 & o1 & o2 & o3) !== 0) return false;`,
      `      if (this.intersectsLine(g.p0, g.p1, o0, o1) || this.intersectsLine(g.p1, g.p2, o1, o2) || this.intersectsLine(g.p2, g.p3, o2, o3) || this.intersectsLine(g.p3, g.p0, o3, o0)) return true;`,
      `      // what is left: the quad holds the whole box, so its corner min`,
      `      const left = (a: ${V}, b: ${V}): number => (${lo(0)} - a.x) * (a.y - b.y) + (${lo(1)} - a.y) * (b.x - a.x);`,
      `      return left(g.p0, g.p1) >= 0 && left(g.p1, g.p2) >= 0 && left(g.p2, g.p3) >= 0 && left(g.p3, g.p0) >= 0;`,
      `    }`,
      `    if (g.p2 !== undefined) return this.intersectsTriangle(g.p0, g.p1, g.p2);`,
      `    if (g.p1 !== undefined) return this.intersectsLine(g.p0, g.p1);`,
      `    if (g.direction !== undefined) {`,
      `      // corners on both sides of the ray's line`,
      `      const nx = -g.direction.y, ny = g.direction.x, ox = g.origin.x, oy = g.origin.y;`,
      `      const d0 = nx * (${lo(0)} - ox) + ny * (${lo(1)} - oy), d1 = nx * (${hi(0)} - ox) + ny * (${lo(1)} - oy), d2 = nx * (${hi(0)} - ox) + ny * (${hi(1)} - oy), d3 = nx * (${lo(0)} - ox) + ny * (${hi(1)} - oy);`,
      `      return Math.min(d0, d1, d2, d3) <= 0 && Math.max(d0, d1, d2, d3) >= 0;`,
      `    }`,
      `    if (g.normal !== undefined) {`,
      `      // Plane2.Divides of the corners: they do not all lie on the same side (by the sign of their height)`,
      `      const h = (x: number, y: number): number => Math.sign(g.normal.x * x + g.normal.y * y - g.distance);`,
      `      const s0 = h(${lo(0)}, ${lo(1)});`,
      `      return h(${hi(0)}, ${lo(1)}) !== s0 || h(${lo(0)}, ${hi(1)}) !== s0 || h(${hi(0)}, ${hi(1)}) !== s0;`,
      `    }`,
      `    return false;`] : [`    return false;`];
    add("intersects", false, [
      `  /**`,
      `   * As Aardvark.Base: whether the boxes overlap; boxes that only touch (within \`eps\`, a number or one per axis, when`,
      `   * given) do not intersect.${geo3 ? " Also against a line, triangle, quad, sphere, cylinder (by its\n   * bounds) and a plane (with eps)." : geo2 ? " Also against a line, triangle, quad, ray and a line by normal and distance (Plane2)." : ""}`,
      `   */`,
      `  intersects(o: ${T}${geoTypes}, eps?: number | ${V}): boolean {`,
      `    ${D}`,
      `    if (o instanceof ${T}) {`,
      `      const b = o._data;`,
      `      ${idx.map((i) => `const e${i} = eps === undefined ? 0 : typeof eps === "number" ? eps : eps.${ax[i]};`).join(" ")}`,
      `      ${strict("b", (i) => `e${i}`)}`,
      `      return true;`,
      `    }`,
      ...geoLines,
      `  }`]);
    add("outsideFlags", false, [
      `  /** Box.Flags of the sides a point lies outside of (or a box reaches over): MinX 0x41, MinY 0x82, MinZ 0x104, MaxX 0x208, MaxY 0x410, MaxZ 0x820. */`,
      `  outsideFlags(o: ${V} | ${T}): number {`,
      `    ${D} let bf = 0;`,
      `    if (o instanceof ${T}) { const b = o._data; ${idx.map((i) => `if (b[${i}]! < ${lo(i)}) bf |= ${FMIN[i]}; if (b[${n + i}]! > ${hi(i)}) bf |= ${FMAX[i]};`).join(" ")} return bf; }`,
      `    ${idx.map((i) => `if (o.${ax[i]} < ${lo(i)}) bf |= ${FMIN[i]}; else if (o.${ax[i]} > ${hi(i)}) bf |= ${FMAX[i]};`).join(" ")}`,
      `    return bf;`,
      `  }`]);
  }
  if (isBox && fl) {
    const side = (i, flag, bound, cmp) => [
      `      if ((bf & ${flag}) !== 0) {`,
      `        if (dd === 0 && p0.${ax[i]} ${cmp} ${bound}) return false;`,
      `        const t = (${bound} - p0.${ax[i]}) / dd;`,
      `        if ((this.outsideFlags(new ${V}(${idx.map((k) => `p0.${ax[k]} + t * (p1.${ax[k]} - p0.${ax[k]})`).join(", ")})) & ~${flag}) === 0) return true;`,
      `      }`];
    add("intersectsLine", false, [
      `  /** Whether the segment p0 p1 meets the box; the outside flags of the two points may be handed in. */`,
      `  intersectsLine(p0: ${V}, p1: ${V}, out0?: number, out1?: number): boolean {`,
      `    if (out0 === undefined || out1 === undefined) {`,
      `      out0 = this.outsideFlags(p0); if (out0 === 0) return true;`,
      `      out1 = this.outsideFlags(p1); if (out1 === 0) return true;`,
      `    }`,
      `    if ((out0 & out1) !== 0) return false;`,
      `    ${D} const bf = out0 | out1;`,
      ...idx.flatMap((i) => [
        `    if ((bf & ${FMIN[i] | FMAX[i]}) !== 0) {`,
        `      const dd = p1.${ax[i]} - p0.${ax[i]};`,
        ...side(i, FMIN[i], lo(i), "<"), ...side(i, FMAX[i], hi(i), ">"),
        `    }`]),
      `    return false;`,
      `  }`]);
    add("getClosestPointOn", false, `  /** The point of the box closest to the query point. */\n  getClosestPointOn(query: ${V}): ${V} { ${D} return ${mkV(idx.map((i) => clamp("query", i)))}; }`);
  }
  if (geo2) {
    add("intersectsTriangle", false, [
      `  intersectsTriangle(p0: ${V}, p1: ${V}, p2: ${V}): boolean {`,
      `    const out0 = this.outsideFlags(p0); if (out0 === 0) return true;`,
      `    const out1 = this.outsideFlags(p1); if (out1 === 0) return true;`,
      `    const out2 = this.outsideFlags(p2); if (out2 === 0) return true;`,
      `    if ((out0 & out1 & out2) !== 0) return false;`,
      `    if (this.intersectsLine(p0, p1, out0, out1) || this.intersectsLine(p1, p2, out1, out2) || this.intersectsLine(p2, p0, out2, out0)) return true;`,
      `    // what is left: the triangle holds the whole box, so its corner min`,
      `    ${D}`,
      `    const ax = ${lo(0)} - p0.x, ay = ${lo(1)} - p0.y, ux = p1.x - p0.x, uy = p1.y - p0.y, vx = p2.x - p0.x, vy = p2.y - p0.y;`,
      `    let cross = ux * vy - uy * vx;`,
      `    if (Math.abs(cross) < ${s === "f" ? "1e-5" : "1e-9"}) return false;`,
      `    cross = 1 / cross;`,
      `    const t0 = (ay * vx - ax * vy) * cross; if (t0 < 0 || t0 > 1) return false;`,
      `    const t1 = (ay * ux - ax * uy) * cross; if (t1 < 0 || t1 > 1) return false;`,
      `    return t0 + t1 < 1;`,
      `  }`]);
    add("getMinimalDistanceTo", false, [
      `  /** The distance between two boxes; 0 when they overlap. */`,
      `  getMinimalDistanceTo(o: ${T}): number {`,
      `    ${D} const b = o._data;`,
      `    const gap = (i: number): number => (d[i]! > b[i + 2]! ? d[i]! - b[i + 2]! : d[i + 2]! < b[i]! ? b[i]! - d[i + 2]! : 0);`,
      `    const distX = gap(0), distY = gap(1);`,
      `    if (distX === 0 && distY === 0) return 0;`,
      `    if (distX === 0) return ${wr("distY")};`,
      `    if (distY === 0) return ${wr("distX")};`,
      `    // corner to corner: 0 is min, 1 (max.x, min.y), 2 (min.x, max.y), 3 max`,
      `    const [x0, x1] = d[0]! > b[2]! ? [d[0]!, b[2]!] : [d[2]!, b[0]!];`,
      `    const [y0, y1] = d[1]! > b[3]! ? [d[1]!, b[3]!] : [d[3]!, b[1]!];`,
      `    return ${wr("Math.sqrt((x0 - x1) * (x0 - x1) + (y0 - y1) * (y0 - y1))")};`,
      `  }`]);
  }
  if (geo3) {
    add("_cylinderBounds", true, [
      `  /** @internal Cylinder3d.BoundingBox3d: the boxes of the two end circles (each of its four axis points), united. */`,
      `  static _cylinderBounds(p0: ${V}, p1: ${V}, radius: number): ${T} {`,
      `    const r = ${T}.invalid, d = r._data;`,
      `    const put = (x: number, y: number, z: number): void => { if (x < d[0]!) d[0] = x; if (x > d[3]!) d[3] = x; if (y < d[1]!) d[1] = y; if (y > d[4]!) d[4] = y; if (z < d[2]!) d[2] = z; if (z > d[5]!) d[5] = z; };`,
      `    const circle = (c: ${V}, o: ${V}): void => {`,
      `      let nx = c.x - o.x, ny = c.y - o.y, nz = c.z - o.z; const nl = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= nl; ny /= nl; nz /= nl;`,
      `      // AxisU: normal x (Y or X axis), AxisV: AxisU x normal, both of the length of the radius`,
      `      let ux: number, uy: number, uz: number;`,
      `      if (Math.abs(nx) > 0.9) { ux = -nz; uy = 0; uz = nx; } else { ux = 0; uy = nz; uz = -ny; }`,
      `      const ul = Math.sqrt(ux * ux + uy * uy + uz * uz) / radius; ux /= ul; uy /= ul; uz /= ul;`,
      `      let vx = uy * nz - uz * ny, vy = uz * nx - ux * nz, vz = ux * ny - uy * nx;`,
      `      const vl = Math.sqrt(vx * vx + vy * vy + vz * vz) / radius; vx /= vl; vy /= vl; vz /= vl;`,
      `      put(c.x + ux, c.y + uy, c.z + uz); put(c.x - ux, c.y - uy, c.z - uz); put(c.x + vx, c.y + vy, c.z + vz); put(c.x - vx, c.y - vy, c.z - vz);`,
      `    };`,
      `    circle(p0, p1); circle(p1, p0);`,
      `    return r;`,
      `  }`]);
    add("_diagonalsHit", false, [
      `  /** @internal Whether one of the four space diagonals of the box goes through the triangle p, p + a, p + b. */`,
      `  _diagonalsHit(px: number, py: number, pz: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number): boolean {`,
      `    ${D} const sx = d[3]! - d[0]!, sy = d[4]! - d[1]!, sz = d[5]! - d[2]!;`,
      `    // Ray3d.IntersectsTrianglePointAndEdges for t in [0, 1)`,
      `    const hit = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number): boolean => {`,
      `      let qx = dy * bz - dz * by, qy = dz * bx - dx * bz, qz = dx * by - dy * bx;`,
      `      let det = ax * qx + ay * qy + az * qz;`,
      `      if (det > -1e-7 && det < 1e-7) return false;`,
      `      const tx = ox - px, ty = oy - py, tz = oz - pz;`,
      `      det = 1 / det;`,
      `      const u = (tx * qx + ty * qy + tz * qz) * det; if (u < 0 || u > 1) return false;`,
      `      qx = ty * az - tz * ay; qy = tz * ax - tx * az; qz = tx * ay - ty * ax;`,
      `      const v = (dx * qx + dy * qy + dz * qz) * det; if (v < 0 || u + v > 1) return false;`,
      `      const t = (bx * qx + by * qy + bz * qz) * det;`,
      `      return !(t < 0 || t >= 1);`,
      `    };`,
      `    return hit(d[0]!, d[1]!, d[2]!, sx, sy, sz) || hit(d[3]!, d[1]!, d[2]!, -sx, sy, sz) || hit(d[0]!, d[4]!, d[2]!, sx, -sy, sz) || hit(d[0]!, d[1]!, d[5]!, sx, sy, -sz);`,
      `  }`]);
    add("intersectsTriangle", false, [
      `  /** Whether the triangle meets the box; the outside flags of the three points may be handed in. */`,
      `  intersectsTriangle(p0: ${V}, p1: ${V}, p2: ${V}, out0?: number, out1?: number, out2?: number): boolean {`,
      `    if (out0 === undefined || out1 === undefined || out2 === undefined) {`,
      `      out0 = this.outsideFlags(p0); if (out0 === 0) return true;`,
      `      out1 = this.outsideFlags(p1); if (out1 === 0) return true;`,
      `      out2 = this.outsideFlags(p2); if (out2 === 0) return true;`,
      `    }`,
      `    if ((out0 & out1 & out2) !== 0) return false;`,
      `    if (this.intersectsLine(p0, p1, out0, out1) || this.intersectsLine(p1, p2, out1, out2) || this.intersectsLine(p2, p0, out2, out0)) return true;`,
      `    // what is left: the edges go around the box, so a space diagonal of the box goes through the triangle`,
      `    return this._diagonalsHit(p0.x, p0.y, p0.z, p1.x - p0.x, p1.y - p0.y, p1.z - p0.z, p2.x - p0.x, p2.y - p0.y, p2.z - p0.z);`,
      `  }`]);
    add("intersectsQuad", false, [
      `  /** Whether the quad meets the box; the outside flags of the four points may be handed in. */`,
      `  intersectsQuad(p0: ${V}, p1: ${V}, p2: ${V}, p3: ${V}, out0?: number, out1?: number, out2?: number, out3?: number): boolean {`,
      `    if (out0 === undefined || out1 === undefined || out2 === undefined || out3 === undefined) {`,
      `      out0 = this.outsideFlags(p0); if (out0 === 0) return true;`,
      `      out1 = this.outsideFlags(p1); if (out1 === 0) return true;`,
      `      out2 = this.outsideFlags(p2); if (out2 === 0) return true;`,
      `      out3 = this.outsideFlags(p3); if (out3 === 0) return true;`,
      `    }`,
      `    if ((out0 & out1 & out2 & out3) !== 0) return false;`,
      `    if (this.intersectsLine(p0, p1, out0, out1) || this.intersectsLine(p1, p2, out1, out2) || this.intersectsLine(p2, p3, out2, out3) || this.intersectsLine(p3, p0, out3, out0)) return true;`,
      `    const ex = p2.x - p0.x, ey = p2.y - p0.y, ez = p2.z - p0.z;`,
      `    return this._diagonalsHit(p0.x, p0.y, p0.z, p1.x - p0.x, p1.y - p0.y, p1.z - p0.z, ex, ey, ez) || this._diagonalsHit(p0.x, p0.y, p0.z, ex, ey, ez, p3.x - p0.x, p3.y - p0.y, p3.z - p0.z);`,
      `  }`]);
    add("getIntersectionSignsWithPlane", false, [
      `  /** Signs of the heights of the eight corners over the plane, or-ed: zero 1, negative 2, positive 4. */`,
      `  getIntersectionSignsWithPlane(plane: ${Plane}, eps: number): number {`,
      `    ${D} const nm = plane.normal, dist = plane.distance;`,
      `    let signs = 0;`,
      `    for (let i = 0; i < 8; i++) {`,
      `      const h = nm.x * d[(i & 1) === 0 ? 0 : 3]! + nm.y * d[(i & 2) === 0 ? 1 : 4]! + nm.z * d[(i & 4) === 0 ? 2 : 5]! - dist;`,
      `      signs |= h < -eps ? 2 : h > eps ? 4 : 1;`,
      `    }`,
      `    return signs;`,
      `  }`]);
    add("intersectsFrustum", false, [
      `  /** Whether the box reaches into the frustum of a projection matrix (no corner pair is behind one of its six planes). */`,
      `  intersectsFrustum(projection: M44${s}): boolean {`,
      `    ${D} const m = projection._data;`,
      `    const outside = (x: number, y: number, z: number, w: number): boolean => {`,
      `      const a = x * (x >= 0 ? d[0]! : d[3]!) + y * (y >= 0 ? d[1]! : d[4]!) + z * (z >= 0 ? d[2]! : d[5]!) + w;`,
      `      const b = x * (x >= 0 ? d[3]! : d[0]!) + y * (y >= 0 ? d[4]! : d[1]!) + z * (z >= 0 ? d[5]! : d[2]!) + w;`,
      `      return a < 0 && b < 0;`,
      `    };`,
      `    for (const [r, sign] of [[0, 1], [0, -1], [4, 1], [4, -1], [8, -1]] as const) if (outside(m[12]! + sign * m[r]!, m[13]! + sign * m[r + 1]!, m[14]! + sign * m[r + 2]!, m[15]! + sign * m[r + 3]!)) return false;`,
      `    return !outside(m[8]!, m[9]!, m[10]!, m[11]!);`,
      `  }`]);
    add("getMinimalDistanceTo", false, `  /** The distance of a point to the box; 0 inside. */\n  getMinimalDistanceTo(point: ${V}): number { return this.distance(point); }`);
  }
  if (!isBox && fl) add("getMinimalDistanceTo", false, `  /** The gap between two ranges; 0 when they overlap. */\n  getMinimalDistanceTo(o: ${T}): number { ${D} const b = o._data; return ${wr(`${lo(0)} > b[1]! ? ${lo(0)} - b[1]! : ${hi(0)} < b[0]! ? b[0]! - ${hi(0)} : 0`)}; }`);
  add("approximateEquals", false, `  /** Whether min and max differ by no more than the tolerance (four machine epsilons when none is given). */\n  approximateEquals(o: ${T}, tolerance: number = ${TINY[s]}): boolean { ${D} const b = o._data; for (let i = 0; i < ${2 * n}; i++) if (!(Math.abs(d[i]! - b[i]!) <= tolerance)) return false; return true; }`);

  // ---- operators ----
  add(`"=="`, true, `  static "=="(a: ${T}, b: ${T}): boolean { const x = a._data, y = b._data; for (let i = 0; i < ${2 * n}; i++) if (x[i] !== y[i]) return false; return true; }`);
  add(`"!="`, true, `  static "!="(a: ${T}, b: ${T}): boolean { return !${T}["=="](a, b); }`);
  for (const op of ["+", "-"]) add(`"${op}"`, true, `  static "${op}"(box: ${T}, v: ${V}): ${T} { const d = box._data; return ${mk(idx.map((i) => `${lo(i)} ${op} ${pc("v", i)}`), idx.map((i) => `${hi(i)} ${op} ${pc("v", i)}`))}; }`);

  // ---- moving ----
  if (isBox) {
    add("translated", false, `  translated(shift: ${V}): ${T} { ${D} return this.isInvalid() ? ${T}.invalid : ${mk(idx.map((i) => `${lo(i)} + shift.${ax[i]}`), idx.map((i) => `${hi(i)} + shift.${ax[i]}`))}; }`);
    add("scaled", false, `  scaled(factor: ${V}): ${T} { ${D} return this.isInvalid() ? ${T}.invalid : ${mk(idx.map((i) => `${lo(i)} * factor.${ax[i]}`), idx.map((i) => `${hi(i)} * factor.${ax[i]}`))}; }`);
    const TR = fl ? T : `Box${n}d`, ms = fl ? s : "d", M = `M${n + 1}${n + 1}${ms}`, c = n + 1;
    add("transformed", false, [
      `  /** The box around this box transformed by a matrix (or the forward matrix of a trafo): its affine part, column by column. */`,
      `  transformed(trafo: ${M} | { readonly forward: ${M} }): ${TR} {`,
      `    ${D}`,
      `    if (${all((i) => `${lo(i)} > ${hi(i)}`, " || ")}) return ${TR}.invalid;`,
      `    const m = ((trafo as any).forward ?? trafo)._data as ArrayLike<number>;`,
      `    const r = new ${TR}(${[...idx.map((i) => `m[${i * c + n}]!`), ...idx.map((i) => `m[${i * c + n}]!`)].join(", ")}), o = r._data;`,
      `    for (let row = 0; row < ${n}; row++) for (let col = 0; col < ${n}; col++) {`,
      `      const av = m[row * ${c} + col]! * d[col]!, bv = m[row * ${c} + col]! * d[col + ${n}]!;`,
      `      if (av < bv) { o[row] = o[row]! + av; o[row + ${n}] = o[row + ${n}]! + bv; } else { o[row] = o[row]! + bv; o[row + ${n}] = o[row + ${n}]! + av; }`,
      `    }`,
      `    return r;`,
      `  }`]);
    const cornerParts = (k) => idx.map((i) => ((k >> i) & 1) === 0 ? lo(i) : hi(i));
    add("corner", false, `  /** Corner by index: bit 0 picks max.x, bit 1 max.y${n === 3 ? ", bit 2 max.z" : ""}. */\n  corner(index: number): ${V} { ${D} return ${mkV(idx.map((i) => `(index & ${1 << i}) === 0 ? ${lo(i)} : ${hi(i)}`))}; }`);
    add("computeCorners", false, `  computeCorners(): ${V}[] { ${D} return [${[...Array(1 << n).keys()].map((k) => mkV(cornerParts(k))).join(", ")}]; }`);
    add("corners", false, `  corners(): ${V}[] { return this.computeCorners(); }`);
    if (n === 2) add("computeCornersCCW", false, `  computeCornersCCW(): ${V}[] { ${D} return [${[0, 1, 3, 2].map((k) => mkV(cornerParts(k))).join(", ")}]; }`);
    if (!fl) add("enumerateInsidePoints", false, `  /** The integer points from min up to, not including, max. */\n  *enumerateInsidePoints(): Generator<${V}> { ${D} ${idx.map((i) => `for (let ${ax[i]} = ${lo(i)}; ${ax[i]} < ${hi(i)}; ${ax[i]}++)`).join(" ")} yield new ${V}(${ax.join(", ")}); }`);
    if (n === 3) {
      const mid = (i) => (fl ? `(${lo(i)} + ${hi(i)}) / 2` : `Math.trunc((${lo(i)} + ${hi(i)}) / 2)`);
      add("getOctant", false, [
        `  /** One of the eight boxes between the center and a corner: bit 0 the upper x half, bit 1 y, bit 2 z. */`,
        `  getOctant(i: number): ${T} {`,
        `    if (i < 0 || i > 7) throw new RangeError("octant index out of range");`,
        `    ${D} const cx = ${mid(0)}, cy = ${mid(1)}, cz = ${mid(2)};`,
        `    return new ${T}((i & 1) === 0 ? d[0]! : cx, (i & 2) === 0 ? d[1]! : cy, i < 4 ? d[2]! : cz, (i & 1) === 0 ? cx : d[3]!, (i & 2) === 0 ? cy : d[4]!, i < 4 ? cz : d[5]!);`,
        `  }`]);
      const where = `${D} const side = (v: number, i: number): number => (v < d[i]! ? 0 : v > d[i + 3]! ? 1 : 2); const k = side(from.x, 0) * 9 + side(from.y, 1) * 3 + side(from.z, 2);`;
      add("getOutlineCornerIndicesCCW", false, `  /** Indices of the corners on the silhouette of the box seen from a position, counter-clockwise; null from inside. */\n  getOutlineCornerIndicesCCW(from: ${V}): number[] | null { ${where} const r = (${OUTLINE_CCW} as (number[] | null)[])[k]!; return r; }`);
      add("getOutlineCornerIndicesCW", false, `  /** Indices of the corners on the silhouette of the box seen from a position, clockwise; null from inside. */\n  getOutlineCornerIndicesCW(from: ${V}): number[] | null { ${where} const r = (${OUTLINE_CW} as (number[] | null)[])[k]!; return r; }`);
      for (const w of ["CCW", "CW"]) add(`getOutlineCorners${w}`, false, `  getOutlineCorners${w}(from: ${V}): ${V}[] | null { const cs = this.computeCorners(), ix = this.getOutlineCornerIndices${w}(from); return ix === null ? null : ix.map((i) => cs[i]!); }`);
    }
  }
  return out;
}

const known = ["V2d", "V3d", "V2f", "V3f", "V2i", "V3i", "Range1d", "Range1f", "Range1i", "Box2d", "Box3d", "Box2f", "Box2i", "Sphere3d", "Sphere3f", "Circle2d", "Circle2f"];
const typeOnly = ["M33d", "M33f", "M44d", "M44f"];
let generated = 0;
for (const c of classes) {
  const file = path.join(root, "src", "box", c.cls.toLowerCase() + ".ts");
  const open = "  // <generated by tools/mirror/gen-boxes.mjs: do not edit>", close = "  // </generated>";
  const importOpen = "// <generated imports>", importClose = "// </generated imports>";
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  // The class as written by hand: what an earlier run generated is taken out before looking at what it has.
  let text = fs.readFileSync(file, "utf8").replace(new RegExp(`\\n${esc(open)}[\\s\\S]*?${esc(close)}\\n`), "\n").replace(new RegExp(`${importOpen}[\\s\\S]*?${importClose}\\n`), "");
  const has = (name, isStatic) => new RegExp(`^  ${isStatic ? "static (readonly |get )?" : "(get |\\*)?"}${esc(name)}\\s*[(:=]`, "m").test(text);
  const body = members(c).filter((m) => !has(m.name, m.isStatic));
  generated += body.length;
  const code = body.map((m) => m.text).join("\n");
  const end = text.indexOf("\n}", text.indexOf(`export class ${c.cls} `));
  text = text.slice(0, end) + `\n${open}\n${code}\n${close}` + text.slice(end);
  const uses = (k) => new RegExp(`\\b${k}\\b`).test(code);
  // A class the hand-written part imports as a type only, and the generated members construct: imported as a value.
  for (const k of known) if (k !== c.cls && uses(k) && exists(k)) text = text.replace(new RegExp(`^import type (\\{ ${k} \\} from)`, "m"), "import $1");
  const imported = (k) => new RegExp(`^import [^;]*\\b${k}\\b`, "m").test(text);
  const lines = [...known.filter((k) => k !== c.cls && uses(k) && exists(k) && !imported(k)).map((k) => `import { ${k} } from "../${home(k)}/${k.toLowerCase()}.js";`),
    ...typeOnly.filter((k) => uses(k) && !imported(k)).map((k) => `import type { ${k} } from "../${home(k)}/${k.toLowerCase()}.js";`)];
  if (lines.length > 0) {
    const lastImport = [...text.matchAll(/^import [^;]*;\n/gm)].pop();
    const at = lastImport.index + lastImport[0].length;
    text = text.slice(0, at) + `${importOpen}\n${lines.join("\n")}\n${importClose}\n` + text.slice(at);
  }
  fs.writeFileSync(file, text);
}
console.log(`${generated} members for ${classes.length} classes`);
