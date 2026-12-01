// Writes the single-precision transformation and geometry classes (Scale3f, Plane3f, Polygon2f, ...) from the
// finished double ones, as Aardvark.Base generates both from one template. Each `<name>f.ts` is its `<name>d.ts`
// with
//  - every type name of the other precision (V3d <-> V3f, M44d <-> M44f, Rot3d, Box3d, the class itself, its
//    siblings, the helper modules), in identifiers, import paths, comments and texts. The swap goes both ways, so
//    where the double class takes its single twin (the constructor Sphere3d(Sphere3f)), the single class takes the
//    double one;
//  - the tolerances of Aardvark.Base's single-precision members in place of the double ones (RULES below; every
//    number written with a negative exponent has to be named by a rule, or the script stops);
//  - what Aardvark.Base's member returns as a float rounded to one (Math.fround): the returned numbers of the
//    members that tests/mirror/aardvark/<Type>f.json lists with "Single", and of the members Aardvark.Base does
//    not have; and what is stored in a field that is a number.
// The source is checked: a name that looks like one of a precision (V3d, fun2d, ...) and is not known stops the script.
// Run: node tools/mirror/gen-float.mjs      (after gen-trafos.mjs, whose output in the double classes it reads)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// ---------------------------------------------------------------- what is generated

/** [directory under src, source module, generated module] */
const FILES = [
  ["trafo", "ops", "opsf"],
  ...["scale2", "scale3", "shift2", "shift3", "euclidean2", "euclidean3", "similarity2", "similarity3", "affine2", "affine3", "trafo2", "trafo3"].map((n) => ["trafo", n + "d", n + "f"]),
  ...["support3", "fun2", "ray2", "ray3", "line2", "line3", "plane2", "plane3", "sphere3", "circle2", "circle3", "triangle2", "triangle3", "quad2", "quad3",
    "cylinder3", "cone3", "capsule3", "ellipse2", "ellipse3", "torus3", "polygon2", "polygon3", "hull2", "hull3"].map((n) => ["geometry", n + "d", n + "f"]),
  ["box", "orientedBox2d", "orientedBox2f"], ["box", "orientedBox3d", "orientedBox3f"],
];

/** The names that exist once per precision, without the precision's letter. */
const FAMILIES = [
  "V2", "V3", "V4", "M22", "M23", "M33", "M34", "M44", "Rot2", "Rot3", "Box2", "Box3", "Range1",
  "Scale2", "Scale3", "Shift2", "Shift3", "Euclidean2", "Euclidean3", "Similarity2", "Similarity3", "Affine2", "Affine3", "Trafo2", "Trafo3",
  "Ray2", "Ray3", "Line2", "Line3", "Plane2", "Plane3", "Sphere3", "Circle2", "Circle3", "Triangle2", "Triangle3", "Quad2", "Quad3",
  "Cylinder3", "Cone3", "Capsule3", "Ellipse2", "Ellipse3", "Torus3", "Polygon2", "Polygon3", "Hull2", "Hull3", "FastHull3", "OrientedBox2", "OrientedBox3",
  // names of the helper modules and of types local to a file
  "Support3", "Fun2", "Transform2", "Transform3", "InvertibleTransform3", "InvTransform2", "RayHittable2", "RayHittable3", "Sphere3", "Circle2",
];
/** Identifiers that end like a double type and are none. */
const KEEP = new Set(["nonConcaveSubPolygons2d", "sat2dSeparates"]);

const FLOAT_EPSILON = "1.1920928955078125e-7", DOUBLE_EPSILON = "2.220446049250313e-16";
const FLOAT_MAX = "3.4028234663852886e+38";

/**
 * The numbers that differ between the precisions. `all`: [pattern, replacement, why] applied to every file;
 * `files[module]`: the same for one file, each with the number of places it has to match. A number with a negative
 * exponent that no rule changes must be in `same` (it is the same in Aardvark.Base's float code, or the member is
 * not Aardvark.Base's and the number guards a division only).
 */
const RULES = {
  all: [
    // Constant<float>.PositiveTinyValue = 4 * float.Epsilon (the machine epsilon), as the double one is 4 * double's.
    [new RegExp(`4 \\* ${DOUBLE_EPSILON.replace(".", "\\.")}`, "g"), `4 * ${FLOAT_EPSILON}`],
    [/8\.881784197001252e-16/g, "4.76837158203125e-7"],
    // The default epsilon of the From... conversions and of ApproximateEquals between transformations: 1e-12 is 1e-5f.
    [/((?:epsilon|eps): number = )1e-12/g, "$11e-5"],
    // float.MaxValue where the double code has double.MaxValue.
    [/Number\.MAX_VALUE/g, FLOAT_MAX],
  ],
  files: {
    // Ray3f.HitsTriangle: the determinant within 1e-4f (1e-7 for doubles).
    support3d: [["det > -1e-7 && det < 1e-7", "det > -1e-4 && det < 1e-4", 1]],
    // Triangle2f.BoundingCircle2f, Triangle3f.BoundingSphere3f: the degenerate triangle.
    triangle2d: [["Math.abs(d) <= 1e-6", "Math.abs(d) <= 1e-4", 1]],
    triangle3d: [["Math.abs(d) <= 1e-9", "Math.abs(d) <= 1e-5", 1], ["approxEqual(seg.b, 1e-15)", "approxEqual(seg.b, 1e-6)", 1], ["const EPS = 1e-12;", "const EPS = 1e-5;", 1]],
    // Polygon2fExtensions: the smallest float above zero, and the float defaults.
    polygon2d: [["const DENORMAL = 2e-323;", "const DENORMAL = 6e-45;", 1], ["eps: number = 1e-8", "eps: number = 1e-5", 2], ["eps = 1e-8;", "eps = 1e-5;", 1], ["epsilon: number = 1e-6", "epsilon: number = 1e-4", 1]],
    polygon3d: [["eps: number = 1e-6", "eps: number = 1e-4", 3], ["toleranceAbsolute: number = 1e-10", "toleranceAbsolute: number = 1e-5", 1], ["eps: number = 1e-8", "eps: number = 1e-5", 2]],
    // Not Aardvark.Base's members: what counts as "on the plane" / "the same point" / "parallel" at float precision.
    ray3d: [["const EPS = 1e-12;", "const EPS = 1e-5;", 1]],
    line2d: [["Math.abs(cross) > 1e-12", "Math.abs(cross) > 1e-5", 1]],
    line3d: [["signedDistance(this.p0)) < 1e-12", "signedDistance(this.p0)) < 1e-5", 1]],
    plane3d: [["approxEqual(q, 1e-12)", "approxEqual(q, 1e-5)", 1]],
    hull3d: [["l2 < 1e-18", "l2 < 1e-10", 1]],
  },
  same: {
    // FromM22f ... FromM44f of Scale and Shift: 1e-6 in both precisions.
    scale2d: ["1e-6"], scale3d: ["1e-6"], shift2d: ["1e-6"], shift3d: ["1e-6"],
    // Guards of a division by (nearly) zero.
    ray2d: ["1e-30"], ray3d: ["1e-30"], line2d: ["1e-30"], line3d: ["1e-30"], plane3d: ["1e-30"],
  },
};

// ---------------------------------------------------------------- the names

const families = [...new Set(FAMILIES)].sort((a, b) => b.length - a.length);
const lower = (n) => n[0].toLowerCase() + n.slice(1);
// In an identifier: a family name at a capital that starts a word, or its camel-case form at the identifier's start.
const name = new RegExp(`(?:^(${families.map(lower).join("|")})|(?<![A-Z])(${families.join("|")}))([df])(?![a-z0-9])`, "g");
const other = (letter) => (letter === "d" ? "f" : "d");
const IDENTIFIER = /(?<![A-Za-z0-9_$])[A-Za-z_$][A-Za-z0-9_$]*/g;
const swapName = (id) => (KEEP.has(id) ? id : id.replace(name, (_, low, up, l) => (low ?? up) + other(l)));
const swapNames = (text) => text.replace(IDENTIFIER, swapName);
/** The identifiers that end like a name of one precision (a digit, then d or f) and are not swapped: each has to be a known family or in KEEP. */
const unknownNames = (text) => [...new Set(text.match(IDENTIFIER) ?? [])].filter((id) => /[A-Za-z]\d[df](?![a-z0-9])/.test(id) && !KEEP.has(id) && swapName(id) === id);

// ---------------------------------------------------------------- what Aardvark.Base returns as a float

const SMALL = /(?<![\w.])\d+(?:\.\d+)?e-\d+/g;
const fixture = (type) => {
  const file = path.join(root, "tests", "mirror", "aardvark", type + ".json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).members : undefined;
};
const camel = (name) => (/^[A-Z0-9]+$/.test(name) ? name.toLowerCase() : name[0].toLowerCase() + name.slice(1));
/** Whether the numbers a member of the (double) class returns are floats in the single class. */
function returnsFloat(cls, member) {
  if (/hash|count|index|sign|flags/i.test(member)) return false;
  const members = fixture(swapNames(cls));
  const found = members?.filter((m) => camel(m.name) === member && m.kind !== "ctor") ?? [];
  if (found.length === 0) return true;
  return found.some((m) => m.returns === "Single");
}

/** The places of the source where a number has to be rounded: [start, end] of each expression. */
function roundings(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const spans = [];
  const plain = (e) => ts.isNumericLiteral(e) || (ts.isPrefixUnaryExpression(e) && ts.isNumericLiteral(e.operand)) || (ts.isIdentifier(e) && (e.text === "NaN" || e.text === "Infinity"));
  const wrap = (e) => { if (!plain(e)) spans.push([e.getStart(source), e.getEnd()]); };
  const returnsOf = (body) => {
    const walk = (node) => {
      if (ts.isFunctionLike(node)) return;
      if (ts.isReturnStatement(node) && node.expression) wrap(node.expression);
      ts.forEachChild(node, walk);
    };
    ts.forEachChild(body, walk);
  };
  for (const cls of source.statements.filter(ts.isClassDeclaration)) {
    const fields = new Set();
    for (const m of cls.members) {
      const name = m.name && (ts.isIdentifier(m.name) || ts.isStringLiteral(m.name)) ? m.name.text : undefined;
      if (name === undefined) continue;
      const isStatic = m.modifiers?.some((x) => x.kind === ts.SyntaxKind.StaticKeyword) ?? false;
      if (ts.isPropertyDeclaration(m) && !isStatic && m.type?.kind === ts.SyntaxKind.NumberKeyword) { fields.add(name); if (m.initializer) wrap(m.initializer); }
      if ((ts.isMethodDeclaration(m) || ts.isGetAccessorDeclaration(m)) && m.body && m.type?.kind === ts.SyntaxKind.NumberKeyword && returnsFloat(cls.name.text, name)) returnsOf(m.body);
    }
    const assignments = (node) => {
      if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(node.left)
        && node.left.expression.kind === ts.SyntaxKind.ThisKeyword && fields.has(node.left.name.text)) wrap(node.right);
      ts.forEachChild(node, assignments);
    };
    assignments(cls);
  }
  return spans;
}

function round(file, text) {
  const inserts = [];
  for (const [start, end] of roundings(file, text)) { inserts.push([start, "Math.fround("]); inserts.push([end, ")"]); }
  // Later places first; at one place a closing bracket goes before an opening one.
  inserts.sort((a, b) => b[0] - a[0] || (a[1] === ")" ? 1 : -1));
  for (const [at, what] of inserts) text = text.slice(0, at) + what + text.slice(at);
  return text;
}

// ---------------------------------------------------------------- one file

// Everything that is wrong is told before the script fails; the files are written nevertheless, to look at.
const problems = [];
const fail = (file, message) => { problems.push(`gen-float: ${file}: ${message}`); };

function generate(dir, from, to) {
  const rel = `src/${dir}/${from}.ts`;
  let text = fs.readFileSync(path.join(root, rel), "utf8");
  text = round(rel, text);
  for (const [pattern, replacement] of RULES.all) text = text.replace(pattern, replacement);
  for (const [pattern, replacement, count] of RULES.files[from] ?? []) {
    const parts = text.split(pattern);
    if (parts.length - 1 !== count) fail(rel, `rule ${JSON.stringify(pattern)} matches ${parts.length - 1} times, not ${count}`);
    text = parts.join(replacement);
  }
  // Every small number left is one the rules wrote or name as the same in both precisions.
  const allowed = new Set([FLOAT_EPSILON, "4.76837158203125e-7", "1e-5", ...(RULES.same[from] ?? []), ...(RULES.files[from] ?? []).flatMap(([, replacement]) => replacement.match(SMALL) ?? [])]);
  for (const m of text.matchAll(SMALL)) if (!allowed.has(m[0])) fail(rel, `line ${text.slice(0, m.index).split("\n").length}: no rule for the number ${m[0]}`);
  for (const id of unknownNames(text)) fail(rel, `the name ${id} looks like one of a precision and is neither a known family nor kept`);
  text = swapNames(text);
  // The transformation classes share ./ops.js, whose single-precision form is ./opsf.js.
  text = text.replace(/(["/])ops\.js"/g, '$1opsf.js"');
  const header = `// Do not edit; generated from ${rel} by tools/mirror/gen-float.mjs.\n`;
  fs.writeFileSync(path.join(root, "src", dir, to + ".ts"), header + text);
}

for (const [dir, from, to] of FILES) generate(dir, from, to);
console.log(`gen-float: ${FILES.length} files`);
if (problems.length > 0) { console.error(problems.join("\n")); process.exit(1); }
