// Writes, into each matrix class between its "generated" markers, the members of Aardvark.Base's matrices that follow
// one pattern for every shape and precision (Matrix_template.cs: element/row/column accessors, creators, norms,
// distances, element-wise operators and comparisons, transformations, LU inverse, ...), as Aardvark.Base generates them
// from its template. The list of what a class should have comes from Aardvark.Base itself
// (tests/mirror/aardvark/*.json); a member the hand-written class already has is left alone, one no rule here
// covers stays in the mirror test's list of missing members. The shape-independent arithmetic is in
// src/matrix/support.ts.
// Run: node tools/mirror/gen-matrices.mjs   (after tools/mirror/fixtures.fsx wrote the fixtures)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const fixtures = path.join(root, "tests", "mirror", "aardvark");
const classes = ["M22d", "M33d", "M44d", "M23d", "M34d", "M22f", "M33f", "M44f", "M23f", "M34f"].filter((c) => fs.existsSync(path.join(fixtures, c + ".json")));
const camel = (name) => (name === "GetValue" ? "getValueAt" : /^[A-Z0-9]+$/.test(name) ? name.toLowerCase() : name[0].toLowerCase() + name.slice(1));
const operators = { op_Addition: '"+"', op_Subtraction: '"-"', op_Multiply: '"*"', op_Division: '"/"', op_Modulus: '"%"', op_Equality: '"=="', op_Inequality: '"!="', op_UnaryNegation: "neg" };
const range = (n) => Array.from({ length: n }, (_, i) => i);
// Where a class lives, when the library has it: the generated members name other classes in types and bodies.
const dirs = { V: "vector", M: "matrix", Rot: "rotation", Scale: "trafo", Shift: "trafo" };
const fileOf = (name) => { const kind = name.match(/^[A-Za-z]+?(?=\d)/)[0]; return path.join(root, "src", dirs[kind], name.toLowerCase() + ".ts"); };
const exists = (name) => fs.existsSync(fileOf(name));
/** A union of the named classes the library has. */
const union = (...names) => names.filter((n) => n === "number" || exists(n)).join(" | ");
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Every member this generator knows for one class: key ("static name" or "name") -> source text. */
function members(cls) {
  const R = Number(cls[1]), C = Number(cls[2]), s = cls[3], N = R * C, sq = R === C, K = Math.min(R, C);
  const V = (n) => `V${n}${s}`, VR = V(R), VC = V(C), Vt = V(C - 1);
  const tiny = s === "d" ? "S.TINY_D" : "S.TINY_F";
  const D = new Map();
  const add = (key, ...lines) => D.set(key, lines.join("\n"));
  const vec = (n, a) => `new ${V(n)}(${range(n).map((i) => `${a}[${i}]!`).join(", ")})`;
  const el = (r, c) => `d[${r * C + c}]!`;
  const fresh = (init) => `const m = new ${cls}(); ${init} return m;`;
  const ident = `const m = new ${cls}(); S.setIdentity(m._data, ${R}, ${C});`;

  // ---- elements, rows, columns ----
  for (const r of range(R)) for (const c of range(C)) add(`m${r}${c}`, `  get m${r}${c}(): number { return this._data[${r * C + c}]!; }   set m${r}${c}(v: number) { this._data[${r * C + c}] = v; }`);
  for (const r of range(R)) add(`r${r}`, `  get r${r}(): ${VC} { return this.row(${r}); }   set r${r}(v: ${VC}) { ${range(C).map((c) => `this._data[${r * C + c}] = v._data[${c}]!;`).join(" ")} }`);
  for (const c of range(C)) add(`c${c}`, `  get c${c}(): ${VR} { return this.col(${c}); }   set c${c}(v: ${VR}) { ${range(R).map((r) => `this._data[${r * C + c}] = v._data[${r}]!;`).join(" ")} }`);
  add("column", `  /** The index-th column. */`, `  column(index: number): ${VR} { return this.col(index); }`);
  add("elements", `  get elements(): number[] { return Array.from(this._data); }`);
  add("rows", `  get rows(): ${VC}[] { return [${range(R).map((r) => `this.row(${r})`).join(", ")}]; }`);
  add("columns", `  get columns(): ${VR}[] { return [${range(C).map((c) => `this.col(${c})`).join(", ")}]; }`);
  add("diagonal", `  get diagonal(): ${VR} { const d = this._data; return new ${VR}(${range(R).map((i) => el(i, i)).join(", ")}); }`);
  if (sq) add("antiDiagonal", `  get antiDiagonal(): ${VR} { const d = this._data; return new ${VR}(${range(R).map((i) => el(i, R - 1 - i)).join(", ")}); }`);
  add("minElement", `  get minElement(): number { let e = Infinity; for (let i = 0; i < ${N}; i++) e = Math.min(e, this._data[i]!); return e; }`);
  add("maxElement", `  get maxElement(): number { let e = -Infinity; for (let i = 0; i < ${N}; i++) e = Math.max(e, this._data[i]!); return e; }`);
  add("isValid", `  get isValid(): boolean { return true; }`);
  add("isInvalid", `  get isInvalid(): boolean { return false; }`);
  add("static rowCount", `  static readonly rowCount = ${R};`);
  add("static columnCount", `  static readonly columnCount = ${C};`);
  add("static elementCount", `  static readonly elementCount = ${N};`);
  // Aardvark.Base answers with a V2l; there is no 64-bit integer vector here, a V2i carries the same two numbers.
  add("static dimensions", `  /** (rows, columns). */`, `  static get dimensions(): V2i { return new V2i(${R}, ${C}); }`);
  add("dim", `  /** (rows, columns). */`, `  get dim(): V2i { return new V2i(${R}, ${C}); }`);
  add("getValueAt", `  /** The element in row x, column y (as IMatrix.GetValue); also with a vector (x, y). */`,
    `  getValueAt(x: number | { x: number | bigint; y: number | bigint }, y?: number): number { return typeof x === "number" ? this._data[x * ${C} + y!]! : this._data[Number(x.x) * ${C} + Number(x.y)]!; }`);
  add("setValue", `  /** Sets the element in row x, column y (as IMatrix.SetValue); also with a vector (x, y). */`,
    `  setValue(value: number, x: number | { x: number; y: number }, y?: number): void { if (typeof x === "number") this._data[x * ${C} + y!] = value; else this._data[x.x * ${C} + x.y] = value; }`);
  add("copy", `  /** A copy with every element replaced by f(element, row, column). */`,
    `  copy(f: (value: number, row: number, column: number) => number): ${cls} { const m = new ${cls}(); for (let i = 0; i < ${N}; i++) m._data[i] = f(this._data[i]!, (i / ${C}) | 0, i % ${C}); return m; }`);

  // ---- special values ----
  const tests = { Finite: "Number.isFinite", NaN: "Number.isNaN", Infinity: "(x) => x === Infinity || x === -Infinity", PositiveInfinity: "(x) => x === Infinity", NegativeInfinity: "(x) => x === -Infinity" };
  for (const [what, f] of Object.entries(tests)) for (const q of ["Any", "All"]) add(camel(q + what), `  get ${camel(q + what)}(): boolean { return S.test(this._data, ${q === "All"}, ${f}); }`);
  for (const q of ["Any", "All"]) add(camel(q + "Tiny"), `  /** Whether ${q === "All" ? "every" : "any"} element is smaller in magnitude than epsilon (by default four machine epsilons). */`,
    `  ${camel(q + "Tiny")}(epsilon: number = ${tiny}): boolean { return S.test(this._data, ${q === "All"}, (x) => Math.abs(x) < epsilon); }`);
  add("isTiny", `  isTiny(epsilon: number = ${tiny}): boolean { return this.allTiny(epsilon); }`);
  add("isNaN", `  get isNaN(): boolean { return this.anyNaN; }`);
  add("isInfinity", `  get isInfinity(): boolean { return this.anyInfinity; }`);
  add("isPositiveInfinity", `  get isPositiveInfinity(): boolean { return this.anyPositiveInfinity; }`);
  add("isNegativeInfinity", `  get isNegativeInfinity(): boolean { return this.anyNegativeInfinity; }`);
  add("isFinite", `  get isFinite(): boolean { return !(this.isInfinity || this.isNaN); }`);

  // ---- norms and distances ----
  add("norm1", `  get norm1(): number { return S.normP(this._data, undefined, 1); }`);
  add("norm2", `  get norm2(): number { return S.normP(this._data, undefined, 2); }`);
  add("normMax", `  get normMax(): number { return S.absExtreme(this._data, undefined, true); }`);
  add("normMin", `  get normMin(): number { return S.absExtreme(this._data, undefined, false); }`);
  add("norm", `  /** The p-norm: (|M00|^p + |M01|^p + ...)^(1/p). */`, `  norm(p: number): number { return S.normP(this._data, undefined, p); }`);
  add("distance1", `  distance1(b: ${cls}): number { return S.normP(this._data, b._data, 1); }`);
  add("distance2", `  distance2(b: ${cls}): number { return S.normP(this._data, b._data, 2); }`);
  add("distance", `  /** The p-distance of the two matrices. */`, `  distance(b: ${cls}, p: number): number { return S.normP(this._data, b._data, p); }`);
  add("distanceMax", `  distanceMax(b: ${cls}): number { return S.absExtreme(this._data, b._data, true); }`);
  add("distanceMin", `  distanceMin(b: ${cls}): number { return S.absExtreme(this._data, b._data, false); }`);
  add("approximateEquals", `  /** Whether no element differs by more than epsilon (by default four machine epsilons). */`,
    `  approximateEquals(b: ${cls}, epsilon: number = ${tiny}): boolean { return S.absExtreme(this._data, b._data, true) <= epsilon; }`);

  // ---- comparisons ----
  const relations = { Smaller: "<", Greater: ">", SmallerOrEqual: "<=", GreaterOrEqual: ">=", Equal: "===", Different: "!==" };
  for (const [name, op] of Object.entries(relations)) for (const q of ["All", "Any"])
    add(camel(q + name), `  ${camel(q + name)}(o: ${cls} | number): boolean { return S.compare(this._data, o, ${q === "All"}, (x, y) => x ${op} y); }`);
  add("lexicalCompare", `  /** -1, 0 or +1: the first differing element in row-major order decides. */`,
    `  lexicalCompare(o: ${cls}): number { for (let i = 0; i < ${N}; i++) { const a = this._data[i]!, b = o._data[i]!; if (a < b) return -1; if (a > b) return 1; } return 0; }`);

  // ---- creators ----
  const rowArgs = range(R).map((r) => `r${r}: ${VC}`).join(", "), colArgs = range(C).map((c) => `c${c}: ${VR}`).join(", ");
  add("static fromRows",
    `  static fromRows(rows: ReadonlyArray<${VC}>): ${cls};`, `  static fromRows(${rowArgs}): ${cls};`,
    `  static fromRows(...args: ${VC}[] | [ReadonlyArray<${VC}>]): ${cls} {`,
    `    const rows = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<${VC}>;`,
    `    const m = new ${cls}();`,
    `    for (let r = 0; r < ${R}; r++) for (let c = 0; c < ${C}; c++) m._data[r * ${C} + c] = rows[r]!._data[c]!;`,
    `    return m;`, `  }`);
  add("static fromCols",
    `  static fromCols(cols: ReadonlyArray<${VR}>): ${cls};`, `  static fromCols(${colArgs}): ${cls};`,
    `  static fromCols(...args: ${VR}[] | [ReadonlyArray<${VR}>]): ${cls} {`,
    `    const cols = (args.length === 1 && Array.isArray(args[0]) ? args[0] : args) as ReadonlyArray<${VR}>;`,
    `    const m = new ${cls}();`,
    `    for (let r = 0; r < ${R}; r++) for (let c = 0; c < ${C}; c++) m._data[r * ${C} + c] = cols[c]!._data[r]!;`,
    `    return m;`, `  }`);
  const nums = (n, p) => range(n).map((i) => `${p}${i}: number`).join(", ");
  add("static fromDiagonal", `  /** The diagonal from one value, from ${R} values or from a vector; zero elsewhere. */`,
    `  static fromDiagonal(value: number): ${cls};`, ...(R > 1 ? [`  static fromDiagonal(${nums(R, "m")}): ${cls};`] : []), `  static fromDiagonal(v: ${VR}): ${cls};`,
    `  static fromDiagonal(...args: number[] | [${VR}]): ${cls} { const v = S.values(args, ${R}); ${fresh(`for (let i = 0; i < ${K}; i++) m._data[i * ${C + 1}] = v[i]!;`)} }`);
  if (sq) add("static fromAntiDiagonal", `  /** The anti-diagonal (top right to bottom left) from one value, from ${R} values or from a vector. */`,
    `  static fromAntiDiagonal(value: number): ${cls};`, `  static fromAntiDiagonal(${nums(R, "m")}): ${cls};`, `  static fromAntiDiagonal(v: ${VR}): ${cls};`,
    `  static fromAntiDiagonal(...args: number[] | [${VR}]): ${cls} { const v = S.values(args, ${R}); ${fresh(`for (let i = 0; i < ${R}; i++) m._data[i * ${C} + ${R - 1} - i] = v[i]!;`)} }`);
  // Scale: all diagonal elements (square matrices), or all but the homogeneous one, which is 1.
  {
    const homogeneous = R > 2 && Math.abs(R - C) <= 1, kinds = [];
    if (sq) kinds.push(VC, ...(R < 4 ? [`Scale${C}${s}`] : []));
    if (homogeneous) kinds.push(Vt, `Scale${C - 1}${s}`);
    const types = union(...new Set(kinds));
    const one = homogeneous ? `args.length === 1 && typeof args[0] === "number" ? (i === ${C - 1} ? 1 : args[0]) : ` : "";
    add("static scale", `  /** A scaling matrix from factors, a vector or a Scale${homogeneous ? `; with one factor less than columns (or a single one) the last diagonal element is 1` : ""}. */`,
      `  static scale(...args: number[] | [${types}]): ${cls} { const v = S.values(args, ${C}); ${fresh(`for (let i = 0; i < ${K}; i++) m._data[i * ${C + 1}] = ${one}i < v.length ? v[i]! : 1;`)} }`);
  }
  if (C > 2) add("static translation", `  /** The identity with the translation in the last column: from ${C - 1} numbers, a vector or a Shift. */`,
    `  static translation(v: ${union(Vt, `Shift${C - 1}${s}`)}): ${cls};`, `  static translation(${nums(C - 1, "t")}): ${cls};`,
    `  static translation(...args: number[] | [${union(Vt, `Shift${C - 1}${s}`)}]): ${cls} { const t = S.values(args, ${C - 1}); ${ident} for (let i = 0; i < ${Math.min(R, C - 1)}; i++) m._data[i * ${C} + ${C - 1}] = t[i]!; return m; }`);
  // Rotation: by an angle about the z axis (up to three columns), from a Rot, or about an axis (three rows and more).
  {
    const flat = C < 4, spatial = R > 2, deg = "(Math.PI / 180)";
    const rots = union(...(flat ? [`Rot${R}${s}`] : []), ...(spatial && sq ? [`Rot${R - 1}${s}`] : []));
    const first = [...(flat ? ["number"] : []), ...(rots ? [rots] : []), ...(spatial ? [V(3)] : [])].join(" | ");
    const lines = [`  /** A rotation matrix:${flat ? " by an angle in radians (2D)," : ""}${rots ? " from a Rot," : ""}${spatial ? " or about a normalized axis by an angle in radians" : ""}. */`];
    if (flat) lines.push(`  static rotation(angleInRadians: number): ${cls};`);
    if (rots) lines.push(`  static rotation(r: ${rots}): ${cls};`);
    if (spatial) lines.push(`  static rotation(normalizedAxis: ${V(3)}, angleInRadians: number): ${cls};`);
    lines.push(`  static rotation(a: ${first}${spatial ? ", angle?: number" : ""}): ${cls} {`, `    ${ident}`);
    if (flat) lines.push(`    if (typeof a === "number") { S.setRotation2(m._data, ${C}, a); return m; }`);
    lines.push(`    const q = S.comps(a);`);
    if (flat) lines.push(`    if (q.length === 1) { S.setRotation2(m._data, ${C}, q[0]!); return m; }`);
    if (spatial) lines.push(`    if (angle !== undefined) { const [w, x, y, z] = S.axisAngleQuat(q, angle); S.setRotation(m._data, ${C}, w, x, y, z); return m; }`,
      `    S.setRotation(m._data, ${C}, q[0]!, q[1]!, q[2]!, q[3]!);`);
    lines.push(`    return m;`, `  }`);
    add("static rotation", ...lines);
    const d = [];
    if (flat && spatial) d.push(`  static rotationInDegrees(angleInDegrees: number): ${cls};`, `  static rotationInDegrees(normalizedAxis: ${V(3)}, angleInDegrees: number): ${cls};`);
    d.push(`  static rotationInDegrees(a: ${[...(flat ? ["number"] : []), ...(spatial ? [V(3)] : [])].join(" | ")}${spatial ? `, angle${flat ? "?" : ""}: number` : ""}): ${cls} {`,
      flat && spatial ? `    return typeof a === "number" ? ${cls}.rotation(a * ${deg}) : ${cls}.rotation(a, angle! * ${deg});`
        : flat ? `    return ${cls}.rotation(a * ${deg});` : `    return ${cls}.rotation(a, angle * ${deg});`, `  }`);
    add("static rotationInDegrees", ...d);
    if (spatial) {
      add("static rotationEuler", `  /** From roll (X), pitch (Y) and yaw (Z) in radians, or a vector of them; the rotation order is Z, Y, X. */`,
        `  static rotationEuler(rollInRadians: number, pitchInRadians: number, yawInRadians: number): ${cls};`, `  static rotationEuler(rollPitchYawInRadians: ${V(3)}): ${cls};`,
        `  static rotationEuler(a: number | ${V(3)}, pitch?: number, yaw?: number): ${cls} {`,
        `    const [w, x, y, z] = typeof a === "number" ? S.eulerQuat(a, pitch!, yaw!) : S.eulerQuat(a._data[0]!, a._data[1]!, a._data[2]!);`,
        `    ${ident} S.setRotation(m._data, ${C}, w, x, y, z); return m;`, `  }`);
      add("static rotationEulerInDegrees", `  /** From roll (X), pitch (Y) and yaw (Z) in degrees, or a vector of them; the rotation order is Z, Y, X. */`,
        `  static rotationEulerInDegrees(rollInDegrees: number, pitchInDegrees: number, yawInDegrees: number): ${cls};`, `  static rotationEulerInDegrees(rollPitchYawInDegrees: ${V(3)}): ${cls};`,
        `  static rotationEulerInDegrees(a: number | ${V(3)}, pitch?: number, yaw?: number): ${cls} {`,
        `    const [w, x, y, z] = typeof a === "number" ? S.eulerQuat(a * ${deg}, pitch! * ${deg}, yaw! * ${deg}) : S.eulerQuat(a._data[0]! * ${deg}, a._data[1]! * ${deg}, a._data[2]! * ${deg});`,
        `    ${ident} S.setRotation(m._data, ${C}, w, x, y, z); return m;`, `  }`);
      add("static rotateInto", `  /** The rotation that turns one normalized vector into another. */`,
        `  static rotateInto(from: ${V(3)}, into: ${V(3)}): ${cls} { const [w, x, y, z] = S.rotateIntoQuat(from._data, into._data, ${tiny}); ${ident} S.setRotation(m._data, ${C}, w, x, y, z); return m; }`);
      const axes = { X: [[C + 1, "a"], [C + 2, "-b"], [2 * C + 1, "b"], [2 * C + 2, "a"]], Y: [[0, "a"], [2, "b"], [2 * C, "-b"], [2 * C + 2, "a"]], Z: [[0, "a"], [1, "-b"], [C, "b"], [C + 1, "a"]] };
      for (const [axis, cells] of Object.entries(axes)) {
        add(`static rotation${axis}`, `  static rotation${axis}(angleRadians: number): ${cls} { const a = Math.cos(angleRadians), b = Math.sin(angleRadians); ${ident} ${cells.map(([i, v]) => `m._data[${i}] = ${v};`).join(" ")} return m; }`);
        add(`static rotation${axis}InDegrees`, `  static rotation${axis}InDegrees(angleDegrees: number): ${cls} { return ${cls}.rotation${axis}(angleDegrees * ${deg}); }`);
      }
      const shears = { XY: ["factorX", 2, "factorY", C + 2], XZ: ["factorX", 1, "factorZ", 2 * C + 1], YZ: ["factorY", C, "factorZ", 2 * C] };
      for (const [name, [p, i, q, j]] of Object.entries(shears))
        add(`static shear${name}`, `  static shear${name}(${p}: number, ${q}: number): ${cls} { ${ident} m._data[${i}] = ${p}; m._data[${j}] = ${q}; return m; }`);
    }
  }
  add("static divideByInt", `  static divideByInt(m: ${cls}, x: number): ${cls} { return S.elementwise(new ${cls}(), m, x, (a, b) => a / b); }`);
  if (R === 3 && C === 3) {
    add("static normalFrame", `  /** A frame whose third column is the normalized vector n (branchless construction). */`,
      `  static normalFrame(n: ${V(3)}): ${cls} {`,
      `    const x = n._data[0]!, y = n._data[1]!, z = n._data[2]!, sg = z >= 0 ? 1 : -1, a = -1 / (sg + z), b = x * y * a;`,
      `    return new ${cls}(1 + sg * x * x * a, b, x, sg * b, sg + y * y * a, y, -sg * x, -y, z);`, `  }`);
    add("static normalFrameLocal2Global", `  /** A frame (as columns) whose z axis is the normal: the local-to-global rotation. */`,
      `  static normalFrameLocal2Global(normal: ${V(3)}): ${cls} {`,
      `    const nx = normal._data[0]!, ny = normal._data[1]!, nz = normal._data[2]!, x = Math.abs(nx), y = Math.abs(ny), z = Math.abs(nz);`,
      `    const k = x < y ? (x < z ? 0 : 2) : y < z ? 1 : 2, mx = k === 0 ? 1 : 0, my = k === 1 ? 1 : 0, mz = k === 2 ? 1 : 0;`,
      `    let ax = ny * mz - nz * my, ay = nz * mx - nx * mz, az = nx * my - ny * mx, l = Math.sqrt(ax * ax + ay * ay + az * az);`,
      `    ax /= l; ay /= l; az /= l;`,
      `    let bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;`,
      `    l = Math.sqrt(bx * bx + by * by + bz * bz); bx /= l; by /= l; bz /= l;`,
      `    l = Math.sqrt(nx * nx + ny * ny + nz * nz);`,
      `    return new ${cls}(ax, bx, nx / l, ay, by, ny / l, az, bz, nz / l);`, `  }`);
  }
  if (R === 4 && C === 4) {
    add("static perspectiveProjectionTransformRH", `  /** A right-handed perspective projection: from (fov angle, aspect, near, far), (near-plane size, near, far) or (left, right, top, bottom, near, far). */`,
      `  static perspectiveProjectionTransformRH(a: number, r: number, n: number, f: number): ${cls};`,
      `  static perspectiveProjectionTransformRH(size: ${V(2)}, n: number, f: number): ${cls};`,
      `  static perspectiveProjectionTransformRH(l: number, r: number, t: number, b: number, n: number, f: number): ${cls};`,
      `  static perspectiveProjectionTransformRH(a: number | ${V(2)}, b: number, c: number, d?: number, e?: number, g?: number): ${cls} {`,
      `    if (typeof a !== "number") { const n = b, f = c; return new ${cls}(2 * n / a._data[0]!, 0, 0, 0, 0, 2 * n / a._data[1]!, 0, 0, 0, 0, f / (n - f), n * f / (n - f), 0, 0, -1, 0); }`,
      `    if (e === undefined) { const n = c, f = d!, F = 1 / Math.tan(a / 2); return new ${cls}(F / b, 0, 0, 0, 0, F, 0, 0, 0, 0, f / (n - f), f * n / (n - f), 0, 0, -1, 0); }`,
      `    const l = a, r = b, t = c, bo = d!, n = e, f = g!;`,
      `    return new ${cls}(2 * n / (r - l), 0, (l + r) / (r - l), 0, 0, 2 * n / (t - bo), (t + bo) / (t - bo), 0, 0, 0, f / (n - f), n * f / (n - f), 0, 0, -1, 0);`, `  }`);
    const xyz = (v) => [0, 1, 2].map((i) => `${v}._data[${i}]!`);
    add("static fromBasis", `  static fromBasis(xAxis: ${V(3)}, yAxis: ${V(3)}, zAxis: ${V(3)}, origin: ${V(3)}): ${cls} {`,
      `    return new ${cls}(${[0, 1, 2].map((i) => ["xAxis", "yAxis", "zAxis", "origin"].map((v) => xyz(v)[i]).join(", ")).join(", ")}, 0, 0, 0, 1);`, `  }`);
    add("static viewTrafo", `  /** The view transformation of a camera at location with the given (orthonormal) axes as rows. */`,
      `  static viewTrafo(location: ${V(3)}, right: ${V(3)}, up: ${V(3)}, normal: ${V(3)}): ${cls} {`,
      `    const p = location._data, dot = (v: ${V(3)}) => p[0]! * v._data[0]! + p[1]! * v._data[1]! + p[2]! * v._data[2]!;`,
      `    return new ${cls}(${["right", "up", "normal"].map((v) => `${xyz(v).join(", ")}, -dot(${v})`).join(", ")}, 0, 0, 0, 1);`, `  }`);
    add("static invViewTrafo", `  static invViewTrafo(location: ${V(3)}, right: ${V(3)}, up: ${V(3)}, normal: ${V(3)}): ${cls} {`,
      `    return new ${cls}(${[0, 1, 2].map((i) => ["right", "up", "normal", "location"].map((v) => xyz(v)[i]).join(", ")).join(", ")}, 0, 0, 0, 1);`, `  }`);
  }

  // ---- operators ----
  const dbl = s === "f" ? cls.slice(0, 3) + "d" : undefined; // a single matrix with a double one gives a double one
  const arith = { '"+"': ["+", "add"], '"-"': ["-", "sub"], '"/"': ["/"], '"%"': ["%"] };
  for (const [key, [op, fast]] of Object.entries(arith)) {
    const lines = [`  static ${key}(a: ${cls}, b: ${cls}): ${cls};`, `  static ${key}(a: ${cls}, b: number): ${cls};`, `  static ${key}(a: number, b: ${cls}): ${cls};`];
    if (dbl) lines.push(`  static ${key}(a: ${cls}, b: ${dbl}): ${dbl};`);
    if (op === "-") lines.push(`  static ${key}(a: ${cls}): ${cls};`);
    lines.push(`  static ${key}(a: ${cls} | number, b${op === "-" ? "?" : ""}: ${cls} | number${dbl ? ` | ${dbl}` : ""}): ${cls}${dbl ? ` | ${dbl}` : ""} {`);
    if (op === "-") lines.push(`    if (b === undefined) return (a as ${cls}).neg();`);
    if (fast) lines.push(`    if (a instanceof ${cls} && b instanceof ${cls}) return a.${fast}(b);`);
    if (dbl) lines.push(`    if (b instanceof ${dbl}) return S.elementwise(new ${dbl}(), a, b, (x, y) => x ${op} y);`);
    lines.push(`    return S.elementwise(new ${cls}(), a, b, (x, y) => x ${op} y);`, `  }`);
    add(`static ${key}`, ...lines);
  }
  add("static neg", `  static neg(a: ${cls}): ${cls} { return a.neg(); }`);
  add('static "=="', `  /** Whether all elements are equal; with a number, whether all elements equal it. */`,
    `  static "=="(a: ${cls}, b: ${cls}): boolean;`, `  static "=="(a: ${cls}, b: number): boolean;`, `  static "=="(a: number, b: ${cls}): boolean;`,
    `  static "=="(a: ${cls} | number, b: ${cls} | number): boolean { return typeof a === "number" ? S.compare((b as ${cls})._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y); }`);
  add('static "!="', `  static "!="(a: ${cls}, b: ${cls}): boolean;`, `  static "!="(a: ${cls}, b: number): boolean;`, `  static "!="(a: number, b: ${cls}): boolean;`,
    `  static "!="(a: ${cls} | number, b: ${cls} | number): boolean { return !(typeof a === "number" ? S.compare((b as ${cls})._data, a, true, (x, y) => y === x) : S.compare(a._data, b, true, (x, y) => x === y)); }`);
  {
    // Matrix products: with a column vector, a number, a row vector on the left; an N x (N+1) matrix also with the
    // square matrices of both its sizes.
    const affine = C === R + 1, left = `M${R}${R}${s}`, right = `M${C}${C}${s}`;
    const lines = [`  static "*"(a: ${cls}, b: ${VC}): ${VR};`];
    if (sq) lines.push(`  static "*"(a: ${cls}, b: ${cls}): ${cls};`);
    lines.push(`  static "*"(a: ${cls}, b: number): ${cls};`, `  static "*"(a: number, b: ${cls}): ${cls};`, `  static "*"(a: ${VR}, b: ${cls}): ${VC};`);
    if (affine) lines.push(`  static "*"(a: ${cls}, b: ${right}): ${cls};`, `  static "*"(a: ${left}, b: ${cls}): ${cls};`);
    const as = [cls, "number", VR, ...(affine ? [left] : [])], bs = [cls, VC, "number", ...(affine ? [right] : [])];
    lines.push(`  static "*"(a: ${[...new Set(as)].join(" | ")}, b: ${[...new Set(bs)].join(" | ")}): ${[...new Set([cls, VR, VC])].join(" | ")} {`,
      `    if (typeof a === "number") return (b as ${cls}).mul(a);`,
      `    if (a instanceof ${cls}) {`);
    if (affine) lines.push(`      if (b instanceof ${right}) { const m = new ${cls}(); S.matMul(m._data, a._data, ${R}, ${C}, b._data, ${C}); return m; }`);
    lines.push(`      return (a as { mul(o: ${sq ? `${cls} | ` : ""}${VC} | number): ${cls} | ${VR} }).mul(b as ${sq ? `${cls} | ` : ""}${VC} | number);`, `    }`);
    if (affine) lines.push(`    if (a instanceof ${left}) { const m = new ${cls}(); S.matMul(m._data, a._data, ${R}, ${R}, (b as ${cls})._data, ${C}); return m; }`);
    lines.push(`    const o = S.xform((b as ${cls})._data, ${C}, a._data, ${R}, ${C}, true, false);`, `    return ${vec(C, "o")};`, `  }`);
    add('static "*"', ...lines);
  }

  // ---- transformations ----
  {
    const more = range(4 - C).map((i) => C + 1 + i); // longer vectors: the components past the columns pass through
    const lines = [`  /** M * v; of a longer vector the components past the matrix's columns are kept as they are. */`, ...(more.length > 0 ? [`  transform(v: ${VC}): ${VR};`] : []), ...more.map((k) => `  transform(v: ${V(k)}): ${V(R + k - C)};`),
      `  transform(v: ${[VC, ...more.map(V)].join(" | ")}): ${[...new Set([VR, ...more.map((k) => V(R + k - C))])].join(" | ")} {`,
      ...(more.length > 0 ? [`    const x = v._data;`, `    if (x.length === ${C}) return this.mul(v as ${VC});`] : [`    return this.mul(v);`])];
    if (more.length > 0) lines.push(`    const o = S.xform(this._data, ${C}, x, ${C}, ${R}, false, false);`,
      ...more.slice(0, -1).map((k) => `    if (x.length === ${k}) return new ${V(R + k - C)}(${[...range(R).map((i) => `o[${i}]!`), ...range(k - C).map((i) => `x[${C + i}]!`)].join(", ")});`),
      `    return new ${V(R + 4 - C)}(${[...range(R).map((i) => `o[${i}]!`), ...range(4 - C).map((i) => `x[${C + i}]!`)].join(", ")});`);
    lines.push(`  }`);
    add("transform", ...lines);
    const moreT = sq ? range(4 - R).map((i) => R + 1 + i) : [];
    const t = [`  /** v * M, the vector transformed by the transposed matrix${sq && R < 4 ? "; of a longer vector the further components are kept" : ""}. */`, ...(moreT.length > 0 ? [`  transposedTransform(v: ${VR}): ${VC};`] : []), ...moreT.map((k) => `  transposedTransform(v: ${V(k)}): ${V(k)};`),
      `  transposedTransform(v: ${[VR, ...moreT.map(V)].join(" | ")}): ${[...new Set([VC, ...moreT.map(V)])].join(" | ")} {`,
      `    const x = v._data, o = S.xform(this._data, ${C}, x, ${R}, ${C}, true, false);`,
      ...moreT.map((k) => `    if (x.length === ${k}) return new ${V(k)}(${[...range(C).map((i) => `o[${i}]!`), ...range(k - R).map((i) => `x[${R + i}]!`)].join(", ")});`),
      `    return ${vec(C, "o")};`, `  }`];
    add("transposedTransform", ...t);
  }
  if (C > 2) {
    const k = C - 1;
    add("transformDir", `  /** Transforms a direction (the last component is taken as 0). */`, `  transformDir(v: ${Vt}): ${Vt} { const o = S.xform(this._data, ${C}, v._data, ${k}, ${k}, false, false); return ${vec(k, "o")}; }`);
    add("transformPos", `  /** Transforms a point (the last component is taken as 1); no perspective division. */`, `  transformPos(p: ${Vt}): ${Vt} { const o = S.xform(this._data, ${C}, p._data, ${k}, ${k}, false, true); return ${vec(k, "o")}; }`);
    if (sq) {
      const proj = (name, transposed, doc) => add(name, `  /** ${doc} */`,
        `  ${name}(p: ${Vt}): ${Vt} { const o = S.xform(this._data, ${C}, p._data, ${k}, ${C}, ${transposed}, true), s = 1 / o[${k}]!; return new ${Vt}(${range(k).map((i) => `o[${i}]! * s`).join(", ")}); }`);
      const full = (name, transposed, doc) => add(name, `  /** ${doc} */`, `  ${name}(p: ${Vt}): ${VC} { const o = S.xform(this._data, ${C}, p._data, ${k}, ${C}, ${transposed}, true); return ${vec(C, "o")}; }`);
      proj("transformPosProj", false, "Transforms a point (last component 1) with perspective division.");
      full("transformPosProjFull", false, "Transforms a point (last component 1); the homogeneous result, undivided.");
      add("transposedTransformDir", `  /** Transforms a direction by the transposed matrix. */`, `  transposedTransformDir(v: ${Vt}): ${Vt} { const o = S.xform(this._data, ${C}, v._data, ${k}, ${k}, true, false); return ${vec(k, "o")}; }`);
      add("transposedTransformPos", `  /** Transforms a point by the transposed matrix; no perspective division. */`, `  transposedTransformPos(p: ${Vt}): ${Vt} { const o = S.xform(this._data, ${C}, p._data, ${k}, ${k}, true, true); return ${vec(k, "o")}; }`);
      proj("transposedTransformPosProj", true, "Transforms a point by the transposed matrix, with perspective division.");
      proj("transposedTransformProj", true, "Obsolete in Aardvark.Base: the same as transposedTransformPosProj.");
      full("transposedTransformPosProjFull", true, "Transforms a point by the transposed matrix; the homogeneous result, undivided.");
      full("transposedTransformProjFull", true, "Obsolete in Aardvark.Base: the same as transposedTransformPosProjFull.");
    }
  }
  if (C === R + 1) add("multiplyAffine", `  /** The product of the two matrices taken as ${C}x${C} matrices with a last row (0, ..., 0, 1). */`,
    `  multiplyAffine(b: ${cls}): ${cls} {`, `    const m = new ${cls}(), a = this._data, o = b._data;`,
    `    for (let r = 0; r < ${R}; r++) for (let c = 0; c < ${C}; c++) { let s = c === ${C - 1} ? a[r * ${C} + c]! : 0; for (let j = 0; j < ${R}; j++) s += a[r * ${C} + j]! * o[j * ${C} + c]!; m._data[r * ${C} + c] = s; }`,
    `    return m;`, `  }`);
  if (R === 4 && C === 4) {
    add("transformedDirArray", `  transformedDirArray(directions: ReadonlyArray<${V(3)}>): ${V(3)}[] { return directions.map((v) => { const o = S.xform(this._data, 4, v._data, 3, 3, false, false); return ${vec(3, "o")}; }); }`);
    add("transformedPosArray", `  transformedPosArray(points: Iterable<${V(3)}>): ${V(3)}[] { return Array.from(points, (p) => { const o = S.xform(this._data, 4, p._data, 3, 3, false, true); return ${vec(3, "o")}; }); }`);
  }

  // ---- what a matrix says about the transformation it is ----
  if (R === 2) add("getRotation", `  /** The (signed) angle in radians of a rotation matrix. */`, `  getRotation(): number { return Math.atan2(this._data[${C}]!, this._data[0]!); }`);
  const lengths = (n) => range(n).map((c) => `S.colLength(this._data, ${C}, ${c}, ${n})`);
  add("getScale", `  /** The average length of the basis vectors. */`, `  getScale(): number { return (${lengths(R).join(" + ")}) / ${R}; }`);
  add("getScaleVector", `  /** The lengths of the basis vectors. */`, `  getScaleVector(): ${VR} { return new ${VR}(${lengths(R).join(", ")}); }`);
  if (sq && R > 2) {
    add(`getScale${R - 1}`, `  /** The average length of the ${R - 1}D basis vectors. */`, `  getScale${R - 1}(): number { return (${lengths(R - 1).join(" + ")}) / ${R - 1}; }`);
    add(`getScaleVector${R - 1}`, `  /** The lengths of the ${R - 1}D basis vectors. */`, `  getScaleVector${R - 1}(): ${V(R - 1)} { return new ${V(R - 1)}(${lengths(R - 1).join(", ")}); }`);
  }
  if (C === 4) {
    const dir = (sign) => `const d = this._data, x = d[8]!, y = d[9]!, z = d[10]!, l = ${sign}Math.sqrt(x * x + y * y + z * z); return new ${V(3)}(x / l, y / l, z / l);`;
    add("getViewDirectionLH", `  /** The forward vector of a left-handed view matrix (its z axis). */`, `  getViewDirectionLH(): ${V(3)} { ${dir("")} }`);
    add("getViewDirectionRH", `  /** The forward vector of a right-handed view matrix (opposite its z axis). */`, `  getViewDirectionRH(): ${V(3)} { ${dir("-")} }`);
    add("getModelOrigin", `  /** The translation: the model origin of a model matrix. */`, `  getModelOrigin(): ${V(3)} { const d = this._data; return new ${V(3)}(d[3]!, d[7]!, d[11]!); }`);
  }

  // ---- square matrices ----
  if (sq) {
    const sub = `M${R - 1}${R - 1}${s}`;
    add("transposed", `  get transposed(): ${cls} { return this.transpose(); }`);
    add("trace", `  get trace(): number { const d = this._data; return ${range(R).map((i) => el(i, i)).join(" + ")}; }`);
    add("invertible", `  get invertible(): boolean { return this.determinant() !== 0; }`);
    add("singular", `  get singular(): boolean { return this.determinant() === 0; }`);
    add("adjoint", `  /** The adjoint: the transposed matrix of cofactors. */`, `  get adjoint(): ${cls} { const m = new ${cls}(); S.adjoint(m._data, this._data, ${R}); return m; }`);
    add("luInverse", `  /** The inverse by LU factorization (computed in double precision); the zero matrix when singular. */`,
      `  luInverse(): ${cls} { const x = S.luInverse(this._data, ${R}); const m = new ${cls}(); if (x !== undefined) for (let i = 0; i < ${N}; i++) m._data[i] = x[i]!; return m; }`);
    add("luInvert", `  /** Inverts in place by LU factorization; false, and nothing changed, when singular. */`,
      `  luInvert(): boolean { const x = S.luInverse(this._data, ${R}); if (x === undefined) return false; for (let i = 0; i < ${N}; i++) this._data[i] = x[i]!; return true; }`);
    if (R === 2) add("minor", `  /** The element left when the row and the column are deleted. */`, `  minor(row: number, column: number): number { return this._data[(1 - row) * 2 + (1 - column)]!; }`);
    else {
      add("minor", `  /** The matrix left when the row and the column are deleted. */`, `  minor(row: number, column: number): ${sub} { return ${sub}.fromArray(S.minor(this._data, ${R}, row, column)); }`);
      add(`upperLeft${sub.slice(0, 3)}`, `  /** A copy of the upper left sub matrix. */`, `  upperLeft${sub.slice(0, 3)}(): ${sub} { return new ${sub}(this); }`);
    }
    add("isIdentity", `  isIdentity(epsilon: number = ${tiny}): boolean { return S.isIdentity(this._data, ${R}, epsilon); }`);
    add("isOrthonormal", `  /** Whether M * M^T is the identity (within epsilon). */`, `  isOrthonormal(epsilon: number = ${tiny}): boolean { return S.isIdentity(S.gram(this._data, ${R}), ${R}, epsilon); }`);
    add("isOrthogonal", `  /** Whether all off-diagonal elements of M * M^T are zero (within epsilon). */`,
      `  isOrthogonal(epsilon: number = ${tiny}): boolean { const g = S.gram(this._data, ${R}); for (let i = 0; i < ${R}; i++) g[i * ${R + 1}] = 1; return S.isIdentity(g, ${R}, epsilon); }`);
    add("orthogonalized", `  /** The columns orthogonalized (modified Gram-Schmidt with a second pass). */`, `  orthogonalized(): ${cls} { const m = ${cls}.copy(this); S.orthogonalize(m._data, ${R}, false); return m; }`);
    add("orthonormalized", `  /** The columns orthonormalized (modified Gram-Schmidt with a second pass). */`, `  orthonormalized(): ${cls} { const m = ${cls}.copy(this); S.orthogonalize(m._data, ${R}, true); return m; }`);
  }
  return D;
}

const open = "  // <generated by tools/mirror/gen-matrices.mjs: do not edit>", close = "  // </generated>";
const importOpen = "// <generated imports>", importClose = "// </generated imports>";
let generated = 0;
for (const cls of classes) {
  const file = path.join(root, "src", "matrix", cls.toLowerCase() + ".ts");
  // The class as written by hand: what an earlier run generated is taken out before looking at what it has.
  const source = fs.readFileSync(file, "utf8")
    .replace(new RegExp(`\\n${escape(open)}[\\s\\S]*?${escape(close)}\\n`), "\n").replace(new RegExp(`${importOpen}[\\s\\S]*?${importClose}\\n`), "");
  const has = (key) => {
    const isStatic = key.startsWith("static "), name = escape(isStatic ? key.slice(7) : key);
    return new RegExp(`^  ${isStatic ? "static (readonly |get )?" : "(get |set )?"}${name}(?![A-Za-z0-9_"=])`, "m").test(source);
  };
  const defs = members(cls), body = [], done = new Set();
  for (const m of JSON.parse(fs.readFileSync(path.join(fixtures, cls + ".json"), "utf8")).members) {
    if (m.kind === "ctor") continue;
    const key = m.kind === "operator" ? (operators[m.name] ? `static ${operators[m.name]}` : undefined) : (m.static ? "static " : "") + camel(m.name);
    if (key === undefined || done.has(key) || !defs.has(key) || has(key)) continue;
    done.add(key); body.push(defs.get(key)); generated++;
  }
  // Members that go with generated ones though Aardvark.Base's surface does not list them by these names.
  for (const key of ["static neg"]) if (!done.has(key) && !has(key) && done.has('static "-"')) { done.add(key); body.push(defs.get(key)); }
  // A number equals a matrix when every element equals it (Aardvark.Base's == of a matrix and a scalar).
  body.push(`  static { const p = ${cls}.prototype as any, own = p.equals; p.equals = function (this: ${cls}, o: unknown) { return typeof o === "number" ? this._data.every((x) => x === o) : own.call(this, o); }; }`);
  // The members go before the class's closing brace (the first closing brace in column 0 after its start).
  const end = source.indexOf("\n}", source.indexOf(`export class ${cls} `));
  let text = source.slice(0, end) + `\n${open}\n${body.join("\n")}\n${close}` + source.slice(end);
  // Imports: the support functions, and every class a generated member names (in a type only: a type import).
  const code = body.join("\n"), lines = [`import * as S from "./support.js";`];
  const named = [...new Set(code.match(/\b(?:[VM]\d{1,2}[dfi]|(?:Rot|Scale|Shift)\d[df])\b/g) ?? [])].filter((n) => n !== cls).sort();
  for (const name of named) {
    if (new RegExp(`^import (?!type)[^;]*\\b${name}\\b`, "m").test(text)) continue;
    const typeOnly = /^(Rot|Scale|Shift)/.test(name);
    if (typeOnly && new RegExp(`^import type[^;]*\\b${name}\\b`, "m").test(text)) continue;
    const from = path.relative(path.dirname(file), fileOf(name)).replace(/\\/g, "/").replace(/\.ts$/, ".js");
    lines.push(`import ${typeOnly ? "type " : ""}{ ${name} } from "${from.startsWith(".") ? from : "./" + from}";`);
  }
  const lastImport = [...text.matchAll(/^import [^;]*;\n/gm)].pop();
  const at = lastImport.index + lastImport[0].length;
  text = text.slice(0, at) + `${importOpen}\n${lines.join("\n")}\n${importClose}\n` + text.slice(at);
  fs.writeFileSync(file, text);
}
console.log(`${generated} members for ${classes.length} classes`);
