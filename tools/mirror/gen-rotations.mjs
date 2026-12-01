// Writes, into the rotation classes between their "generated" markers, the members of Aardvark.Base's Rot3d/Rot3f and
// Rot2d/Rot2f that the double and the single class share (Aardvark.Base generates both from one template too:
// Rot3_template.cs, Rot2_template.cs). The members are written once below, for the double class; the single class
// gets the same text with its own types. A line ending in "//d" is only for the double class (it needs a type that
// exists for doubles only: Euclidean3d, Affine3d, Shift3d, ...). A member the hand-written class already has is left
// alone.
// Run: node tools/mirror/gen-rotations.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

// name, static?, text. TINY is Constant<T>.PositiveTinyValue, OTHER the class of the other precision.
const rot3 = [
  ["v", false, `  get v(): V3d { return new V3d(this._data[1]!, this._data[2]!, this._data[3]!); }
  set v(value: V3d) { this._data[1] = value.x; this._data[2] = value.y; this._data[3] = value.z; }`],
  ["normSquared", false, `  get normSquared(): number { const d = this._data; return d[0]! * d[0]! + d[1]! * d[1]! + d[2]! * d[2]! + d[3]! * d[3]!; }`],
  ["norm", false, `  get norm(): number { return Math.sqrt(this.normSquared); }`],
  ["normalized", false, `  /** This rotation with norm 1; unchanged when its norm is 0. */
  get normalized(): Rot3d { const n = this.norm, s = n > 0 ? 1 / n : 1, d = this._data; return new Rot3d(d[0]! * s, d[1]! * s, d[2]! * s, d[3]! * s); }`],
  ["neg", true, `  static neg(q: Rot3d): Rot3d { return new Rot3d(-q._data[0]!, -q._data[1]!, -q._data[2]!, -q._data[3]!); }`],
  ["\"-\"", true, `  /** The negated quaternion: the same rotation. */
  static "-"(q: Rot3d): Rot3d { return new Rot3d(-q._data[0]!, -q._data[1]!, -q._data[2]!, -q._data[3]!); }`],
  ["\"==\"", true, `  /** Equal as rotations: their distance is 0 (q and -q are the same rotation). */
  static "=="(a: Rot3d, b: Rot3d): boolean { return a.distance(b) === 0; }`],
  ["\"!=\"", true, `  static "!="(a: Rot3d, b: Rot3d): boolean { return a.distance(b) !== 0; }`],
  ["dot", false, `  dot(o: Rot3d): number { const a = this._data, b = o._data; return a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!; }`],
  ["distanceFast", false, `  /** The angle between the two rotations in [0, pi], from the dot product (less accurate for small angles). */
  distanceFast(o: Rot3d): number { const d = this.dot(o); return 2 * Math.acos(Math.min(1, Math.max(-1, d < 0 ? -d : d))); }`],
  ["distance", false, `  /** The angle between the two rotations in [0, pi]. */
  distance(o: Rot3d): number {
    const a = this._data, b = o._data;
    const aw = a[0]!, ax = -a[1]!, ay = -a[2]!, az = -a[3]!, bw = b[0]!, bx = b[1]!, by = b[2]!, bz = b[3]!;
    const w = aw * bw - ax * bx - ay * by - az * bz;
    const x = aw * bx + ax * bw + ay * bz - az * by, y = aw * by + ay * bw + az * bx - ax * bz, z = aw * bz + az * bw + ax * by - ay * bx;
    return 2 * Math.atan2(Math.sqrt(x * x + y * y + z * z), w < 0 ? -w : w);
  }`],
  ["approximateEquals", false, `  approximateEquals(o: Rot3d, tolerance: number = TINY): boolean { return this.distance(o) <= tolerance; }`],
  ["toAngleAxis", false, `  /** The rotation axis scaled by the angle in radians. */
  toAngleAxis(): V3d {
    const x = this._data[1]!, y = this._data[2]!, z = this._data[3]!, sinTheta2 = x * x + y * y + z * z;
    if (!(sinTheta2 > TINY)) return new V3d(0, 0, 0);
    const sinTheta = Math.sqrt(sinTheta2), cosTheta = this._data[0]!;
    const k = 2 * (cosTheta < 0 ? Math.atan2(-sinTheta, -cosTheta) : Math.atan2(sinTheta, cosTheta)) / sinTheta;
    return new V3d(x * k, y * k, z * k);
  }`],
  ["getEulerAngles", false, `  /** Roll (X), pitch (Y), yaw (Z) in radians: the rotation is Z(yaw) * Y(pitch) * X(roll). */
  getEulerAngles(): V3d {
    const w = this._data[0]!, x = this._data[1]!, y = this._data[2]!, z = this._data[3]!;
    const test = w * y - x * z;
    if (test > 0.5 - TINY) return new V3d(2 * Math.atan2(x, w), Math.PI / 2, 0);
    if (test < -0.5 + TINY) return new V3d(2 * Math.atan2(x, w), -Math.PI / 2, 0);
    return new V3d(Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)), Math.asin(Math.min(1, Math.max(-1, 2 * test))), Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)));
  }`],
  ["invTransform", false, `  /** The vector rotated by the inverse of this rotation. */
  invTransform(v: V3d): V3d {
    const rw = this._data[0]!, rx = this._data[1]!, ry = this._data[2]!, rz = this._data[3]!;
    const w = rx * v.x + ry * v.y + rz * v.z;
    const x = rw * v.x - ry * v.z + rz * v.y, y = rw * v.y - rz * v.x + rx * v.z, z = rw * v.z - rx * v.y + ry * v.x;
    return new V3d(w * rx + x * rw + y * rz - z * ry, w * ry + y * rw + z * rx - x * rz, w * rz + z * rw + x * ry - y * rx);
  }`],
  ["slerpShortest", false, `  /** Spherical linear interpolation along the shorter arc. */
  slerpShortest(q2: Rot3d, t: number): Rot3d {
    const a = this._data;
    let b: ArrayLike<number> = q2._data;
    let cosomega = this.dot(q2);
    if (cosomega < 0) { cosomega = -cosomega; b = [-b[0]!, -b[1]!, -b[2]!, -b[3]!]; }
    if (cosomega >= 1) return new Rot3d(a[0]!, a[1]!, a[2]!, a[3]!);
    const sinomega = Math.sqrt(1 - cosomega * cosomega);
    let s1: number, s2: number;
    if (sinomega * Number.MAX_VALUE > 1) { const omega = Math.acos(cosomega); s1 = Math.sin((1 - t) * omega) / sinomega; s2 = Math.sin(t * omega) / sinomega; }
    else if (cosomega > 0) { s1 = 1 - t; s2 = t; }
    else { b = [a[3]!, -a[2]!, a[1]!, -a[0]!]; s1 = Math.sin((0.5 - t) * Math.PI); s2 = Math.sin(t * Math.PI); }
    return new Rot3d(s1 * a[0]! + s2 * b[0]!, s1 * a[1]! + s2 * b[1]!, s1 * a[2]! + s2 * b[2]!, s1 * a[3]! + s2 * b[3]!);
  }`],
  ["fromFrame", true, `  /** The rotation whose matrix has the given (orthonormal) columns. */
  static fromFrame(x: V3d, y: V3d, z: V3d): Rot3d { return Rot3d.fromM33d(M33d.fromArray([x.x, y.x, z.x, x.y, y.y, z.y, x.z, y.z, z.z])); }`],
  ["fromAngleAxis", true, `  /** From a rotation axis scaled by the angle in radians. */
  static fromAngleAxis(angleAxis: V3d): Rot3d {
    const theta2 = angleAxis.x * angleAxis.x + angleAxis.y * angleAxis.y + angleAxis.z * angleAxis.z;
    if (!(theta2 > TINY)) return new Rot3d(1, 0, 0, 0);
    const theta = Math.sqrt(theta2), k = Math.sin(theta / 2) / theta;
    return new Rot3d(Math.cos(theta / 2), k * angleAxis.x, k * angleAxis.y, k * angleAxis.z);
  }`],
  ["fromM33d", true, `  /** From an orthonormal matrix; throws when it is not orthonormal within epsilon. */
  static fromM33d(m: M33d, epsilon: number = 1e-6): Rot3d {
    const d = m._data;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const e = d[i * 3]! * d[j * 3]! + d[i * 3 + 1]! * d[j * 3 + 1]! + d[i * 3 + 2]! * d[j * 3 + 2]!;
      if (!(Math.abs(e - (i === j ? 1 : 0)) <= epsilon)) throw new Error("Matrix is not orthonormal.");
    }
    const m00 = d[0]!, m01 = d[1]!, m02 = d[2]!, m10 = d[3]!, m11 = d[4]!, m12 = d[5]!, m20 = d[6]!, m21 = d[7]!, m22 = d[8]!;
    const tr = m00 + m11 + m22;
    let w: number, x: number, y: number, z: number;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s; w = s / 4; }
    else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; x = s / 4; y = (m01 + m10) / s; z = (m02 + m20) / s; w = (m21 - m12) / s; }
    else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; x = (m01 + m10) / s; y = s / 4; z = (m12 + m21) / s; w = (m02 - m20) / s; }
    else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; x = (m02 + m20) / s; y = (m12 + m21) / s; z = s / 4; w = (m10 - m01) / s; }
    const n = Math.sqrt(w * w + x * x + y * y + z * z);
    return n > 0 ? new Rot3d(w / n, x / n, y / n, z / n) : new Rot3d(w, x, y, z);
  }`],
  ["fromM44d", true, `  /** From a homogeneous matrix without translation and perspective; throws otherwise. */
  static fromM44d(m: M44d, epsilon: number = 1e-12): Rot3d {
    const d = m._data;
    if (!(Math.abs(d[12]!) < epsilon && Math.abs(d[13]!) < epsilon && Math.abs(d[14]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (!(Math.abs(d[3]!) <= epsilon && Math.abs(d[7]!) <= epsilon && Math.abs(d[11]!) <= epsilon)) throw new Error("Matrix contains translational component.");
    if (Math.abs(d[15]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    const s = d[15]!;
    return Rot3d.fromM33d(M33d.fromArray([d[0]! / s, d[1]! / s, d[2]! / s, d[4]! / s, d[5]! / s, d[6]! / s, d[8]! / s, d[9]! / s, d[10]! / s]));
  }`],
  ["fromEuclidean3d", true, `  static fromEuclidean3d(euclidean: Euclidean3d, epsilon: number = 1e-12): Rot3d { //d
    const t = euclidean.trans; //d
    if (!(Math.abs(t.x) <= epsilon && Math.abs(t.y) <= epsilon && Math.abs(t.z) <= epsilon)) throw new Error("Euclidean transformation contains translational component"); //d
    return euclidean.rot; //d
  } //d`],
  ["fromSimilarity3d", true, `  static fromSimilarity3d(similarity: Similarity3d, epsilon: number = 1e-12): Rot3d { //d
    if (!(Math.abs(similarity.scale - 1) <= epsilon)) throw new Error("Similarity transformation contains scaling component"); //d
    const t = similarity.trans; //d
    if (!(Math.abs(t.x) <= epsilon && Math.abs(t.y) <= epsilon && Math.abs(t.z) <= epsilon)) throw new Error("Similarity transformation contains translational component"); //d
    return similarity.rot; //d
  } //d`],
  ["fromAffine3d", true, `  static fromAffine3d(affine: Affine3d, epsilon: number = 1e-12): Rot3d { return Rot3d.fromM44d(affine.toMatrix(), epsilon); } //d`],
  ["fromTrafo3d", true, `  static fromTrafo3d(trafo: Trafo3d, epsilon: number = 1e-12): Rot3d { return Rot3d.fromM44d(trafo.forward, epsilon); } //d`],
  ["rotationEuler", true, `  /** From roll (X), pitch (Y), yaw (Z) in radians: Z(yaw) * Y(pitch) * X(roll). */
  static rotationEuler(rollPitchYaw: V3d): Rot3d;
  static rotationEuler(roll: number, pitch: number, yaw: number): Rot3d;
  static rotationEuler(a: number | V3d, b?: number, c?: number): Rot3d {
    const roll = typeof a === "number" ? a : a.x, pitch = typeof a === "number" ? b! : a.y, yaw = typeof a === "number" ? c! : a.z;
    const cr = Math.cos(roll / 2), sr = Math.sin(roll / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2), cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2);
    return new Rot3d(cy * cp * cr + sy * sp * sr, cy * cp * sr - sy * sp * cr, sy * cp * sr + cy * sp * cr, sy * cp * cr - cy * sp * sr);
  }`],
  ["rotationEulerInDegrees", true, `  static rotationEulerInDegrees(rollPitchYaw: V3d): Rot3d;
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Rot3d;
  static rotationEulerInDegrees(a: number | V3d, b?: number, c?: number): Rot3d {
    const k = Math.PI / 180;
    return typeof a === "number" ? Rot3d.rotationEuler(a * k, b! * k, c! * k) : Rot3d.rotationEuler(a.x * k, a.y * k, a.z * k);
  }`],
  ["toM34d", false, `  toM34d(): M34d { const r = this.toMatrix()._data; return M34d.fromArray([r[0]!, r[1]!, r[2]!, 0, r[3]!, r[4]!, r[5]!, 0, r[6]!, r[7]!, r[8]!, 0]); }`],
  ["toRot3_o", false, `  toOTHER(): OTHER { return new OTHER(this._data[0]!, this._data[1]!, this._data[2]!, this._data[3]!); }`],
  ["\"*\"", true, `  /** @internal rotation matrix (9, row-major) times a matrix with 3 or 4 rows and the given number of columns */
  static _rotMul(r: ArrayLike<number>, m: ArrayLike<number>, cols: number): number[] {
    const out = Array.from(m);
    for (let i = 0; i < 3; i++) for (let j = 0; j < cols; j++) out[i * cols + j] = r[i * 3]! * m[j]! + r[i * 3 + 1]! * m[cols + j]! + r[i * 3 + 2]! * m[2 * cols + j]!;
    return out;
  }
  /** @internal a matrix with the given number of columns times a rotation matrix (9, row-major) */
  static _mulRot(m: ArrayLike<number>, r: ArrayLike<number>, cols: number): number[] {
    const out = Array.from(m), rows = m.length / cols;
    for (let i = 0; i < rows; i++) for (let j = 0; j < 3; j++) out[i * cols + j] = m[i * cols]! * r[j]! + m[i * cols + 1]! * r[3 + j]! + m[i * cols + 2]! * r[6 + j]!;
    return out;
  }
  static "*"(a: Rot3d, b: Rot3d): Rot3d;
  static "*"(a: Rot3d, v: V3d): V3d;
  static "*"(a: Rot3d, b: M33d): M33d;
  static "*"(a: M33d, b: Rot3d): M33d;
  static "*"(a: Rot3d, b: M34d): M34d;
  static "*"(a: M34d, b: Rot3d): M34d;
  static "*"(a: Rot3d, b: M44d): M44d;
  static "*"(a: M44d, b: Rot3d): M44d;
  static "*"(a: Rot3d | M33d | M34d | M44d, b: unknown): unknown {
    if (a instanceof Rot3d) {
      if (b instanceof Rot3d) return a.mul(b);
      if (b instanceof V3d) return a.transform(b);
      const r = a.toMatrix()._data;
      if (b instanceof M33d) return M33d.fromArray(Rot3d._rotMul(r, b._data, 3));
      if (b instanceof M34d) return M34d.fromArray(Rot3d._rotMul(r, b._data, 4));
      if (b instanceof M44d) return M44d.fromArray(Rot3d._rotMul(r, b._data, 4));
      if (b instanceof Shift3d) return new Euclidean3d(a, a.transform(b.v)); //d
      if (b instanceof Scale3d) { const s = b.v; return new Affine3d(M33d.fromArray([r[0]! * s.x, r[1]! * s.y, r[2]! * s.z, r[3]! * s.x, r[4]! * s.y, r[5]! * s.z, r[6]! * s.x, r[7]! * s.y, r[8]! * s.z]), new V3d(0, 0, 0)); } //d
      throw new Error("Rot3d *: unsupported operand");
    }
    const r = (b as Rot3d).toMatrix()._data;
    if (a instanceof M33d) return M33d.fromArray(Rot3d._mulRot(a._data, r, 3));
    if (a instanceof M34d) return M34d.fromArray(Rot3d._mulRot(a._data, r, 4));
    return M44d.fromArray(Rot3d._mulRot(a._data, r, 4));
  }`],
];

const rot2 = [
  ["angle", false, `  /** The angle in radians. */
  get angle(): number { return this._data[0]!; }
  set angle(v: number) { this._data[0] = v; }`],
  ["\"==\"", true, `  static "=="(a: Rot2d, b: Rot2d): boolean { return a.distance(b) === 0; }`],
  ["\"!=\"", true, `  static "!="(a: Rot2d, b: Rot2d): boolean { return a.distance(b) !== 0; }`],
  ["distance", false, `  /** The absolute difference of the two angles, in [0, pi]. */
  distance(o: Rot2d): number { const phi = Math.abs(o._data[0]! - this._data[0]!) % (2 * Math.PI); return phi > Math.PI ? 2 * Math.PI - phi : phi; }`],
  ["difference", false, `  /** The signed difference of the two angles (other minus this), in [-pi, pi). */
  difference(o: Rot2d): number { const phi = (o._data[0]! - this._data[0]! + Math.PI) % (2 * Math.PI) - Math.PI; return phi < -Math.PI ? phi + 2 * Math.PI : phi; }`],
  ["approximateEquals", false, `  approximateEquals(o: Rot2d, tolerance: number = TINY): boolean { return this.distance(o) <= tolerance; }`],
  ["transform", false, `  /** Rotates the X and Y of the vector; further components stay. */
  transform(v: V2d): V2d;
  transform(v: V3d): V3d;
  transform(v: V4d): V4d;
  transform(v: V2d | V3d | V4d): V2d | V3d | V4d {
    const a = Math.cos(this._data[0]!), b = Math.sin(this._data[0]!);
    const x = a * v.x + -b * v.y, y = b * v.x + a * v.y;
    return v instanceof V2d ? new V2d(x, y) : v instanceof V3d ? new V3d(x, y, v.z) : new V4d(x, y, v.z, v.w);
  }`],
  ["invTransform", false, `  /** Rotates the X and Y of the vector by the inverse rotation. */
  invTransform(v: V2d): V2d;
  invTransform(v: V3d): V3d;
  invTransform(v: V4d): V4d;
  invTransform(v: V2d | V3d | V4d): V2d | V3d | V4d { return new Rot2d(-this._data[0]!).transform(v as V2d); }`],
  ["fromM22d", true, `  /** The rotation of a 2x2 matrix (the direction of its first column). */
  static fromM22d(m: M22d): Rot2d { return new Rot2d(Math.atan2(m._data[2]!, m._data[0]!)); }`],
  ["fromM33d", true, `  /** From a homogeneous matrix without translation and perspective; throws otherwise. */
  static fromM33d(m: M33d, epsilon: number = 1e-12): Rot2d {
    const d = m._data;
    if (!(Math.abs(d[6]!) < epsilon && Math.abs(d[7]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (!(Math.abs(d[2]!) <= epsilon && Math.abs(d[5]!) <= epsilon)) throw new Error("Matrix contains translational component.");
    if (Math.abs(d[8]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    return new Rot2d(Math.atan2(d[3]! / d[8]!, d[0]! / d[8]!));
  }`],
  ["fromEuclidean2d", true, `  static fromEuclidean2d(euclidean: Euclidean2d, epsilon: number = 1e-12): Rot2d { //d
    const t = euclidean.trans; //d
    if (!(Math.abs(t.x) <= epsilon && Math.abs(t.y) <= epsilon)) throw new Error("Euclidean transformation contains translational component"); //d
    return euclidean.rot; //d
  } //d`],
  ["fromSimilarity2d", true, `  static fromSimilarity2d(similarity: Similarity2d, epsilon: number = 1e-12): Rot2d { //d
    if (!(Math.abs(similarity.scale - 1) <= epsilon)) throw new Error("Similarity transformation contains scaling component"); //d
    const t = similarity.trans; //d
    if (!(Math.abs(t.x) <= epsilon && Math.abs(t.y) <= epsilon)) throw new Error("Similarity transformation contains translational component"); //d
    return similarity.rot; //d
  } //d`],
  ["fromAffine2d", true, `  static fromAffine2d(affine: Affine2d, epsilon: number = 1e-12): Rot2d { return Rot2d.fromM33d(affine.toMatrix(), epsilon); } //d`],
  ["fromTrafo2d", true, `  static fromTrafo2d(trafo: Trafo2d, epsilon: number = 1e-12): Rot2d { return Rot2d.fromM33d(trafo.forward, epsilon); } //d`],
  ["toM23d", false, `  toM23d(): M23d { const a = Math.cos(this._data[0]!), b = Math.sin(this._data[0]!); return M23d.fromArray([a, -b, 0, b, a, 0]); }`],
  ["toRot2_o", false, `  toOTHER(): OTHER { return new OTHER(this._data[0]!); }`],
  ["\"*\"", true, `  /** @internal [a -b; b a] times a matrix with 2 or 3 rows */
  static _rotMul(angle: number, m: ArrayLike<number>, cols: number): number[] {
    const a = Math.cos(angle), b = Math.sin(angle), out = Array.from(m);
    for (let j = 0; j < cols; j++) { out[j] = a * m[j]! + -b * m[cols + j]!; out[cols + j] = b * m[j]! + a * m[cols + j]!; }
    return out;
  }
  /** @internal a matrix times [a -b; b a] */
  static _mulRot(m: ArrayLike<number>, angle: number, cols: number): number[] {
    const a = Math.cos(angle), b = Math.sin(angle), out = Array.from(m), rows = m.length / cols;
    for (let i = 0; i < rows; i++) { out[i * cols] = m[i * cols]! * a + m[i * cols + 1]! * b; out[i * cols + 1] = m[i * cols]! * -b + m[i * cols + 1]! * a; }
    return out;
  }
  static "*"(a: Rot2d, b: Rot2d): Rot2d;
  static "*"(a: Rot2d, v: V2d): V2d;
  static "*"(a: Rot2d, b: M22d): M22d;
  static "*"(a: M22d, b: Rot2d): M22d;
  static "*"(a: Rot2d, b: M23d): M23d;
  static "*"(a: M23d, b: Rot2d): M23d;
  static "*"(a: Rot2d, b: M33d): M33d;
  static "*"(a: M33d, b: Rot2d): M33d;
  static "*"(a: Rot2d, b: Shift2d): Euclidean2d; //d
  static "*"(a: Rot2d, b: Scale2d): Affine2d; //d
  static "*"(a: Rot2d | M22d | M23d | M33d, b: unknown): unknown {
    if (a instanceof Rot2d) {
      const angle = a._data[0]!;
      if (b instanceof Rot2d) return a.mul(b);
      if (b instanceof V2d) return a.transform(b);
      if (b instanceof M22d) return M22d.fromArray(Rot2d._rotMul(angle, b._data, 2));
      if (b instanceof M23d) return M23d.fromArray(Rot2d._rotMul(angle, b._data, 3));
      if (b instanceof M33d) return M33d.fromArray(Rot2d._rotMul(angle, b._data, 3));
      if (b instanceof Shift2d) return new Euclidean2d(a, a.transform(b.v)); //d
      if (b instanceof Scale2d) { const c = Math.cos(angle), s = Math.sin(angle), k = b.v; return new Affine2d(M22d.fromArray([c * k.x, -s * k.y, s * k.x, c * k.y]), new V2d(0, 0)); } //d
      throw new Error("Rot2d *: unsupported operand");
    }
    const angle = (b as Rot2d)._data[0]!;
    if (a instanceof M22d) return M22d.fromArray(Rot2d._mulRot(a._data, angle, 2));
    if (a instanceof M23d) return M23d.fromArray(Rot2d._mulRot(a._data, angle, 3));
    return M33d.fromArray(Rot2d._mulRot(a._data, angle, 3));
  }`],
];

// Where a class lives; what the generated members may need imported.
const dirs = { rotation: /^Rot/, trafo: /^(Euclidean|Similarity|Affine|Scale|Shift|Trafo)/, matrix: /^M\d\d/, vector: /^V\d/ };
const dirOf = (cls) => Object.keys(dirs).find((d) => dirs[d].test(cls));
const importable = ["V2d", "V3d", "V4d", "V2f", "V3f", "V4f", "M22d", "M23d", "M33d", "M34d", "M44d", "M22f", "M23f", "M33f", "M34f", "M44f", "Rot2d", "Rot2f", "Rot3d", "Rot3f",
  "Euclidean2d", "Euclidean3d", "Similarity2d", "Similarity3d", "Affine2d", "Affine3d", "Scale2d", "Scale3d", "Shift2d", "Shift3d", "Trafo2d", "Trafo3d",
  "Euclidean2f", "Euclidean3f", "Similarity2f", "Similarity3f", "Affine2f", "Affine3f", "Scale2f", "Scale3f", "Shift2f", "Shift3f", "Trafo2f", "Trafo3f"];
const families = [{ template: rot3, double: "Rot3d", single: "Rot3f" }, { template: rot2, double: "Rot2d", single: "Rot2f" }];
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

let generated = 0;
for (const { template, double, single } of families) for (const cls of [double, single]) {
  const isSingle = cls === single, other = isSingle ? double : single;
  const adapt = (text) => {
    // A line ending in "//d" names a transformation class; they exist in both precisions now, so both classes get it.
    let t = text.split("\n").map((line) => line.replace(/\s*\/\/d\s*$/, "")).join("\n");
    t = t.replace(/OTHER/g, "\u0001").replace(/TINY/g, isSingle ? "4.76837158203125e-7" : "8.881784197001252e-16");
    // The single class: its own types, and Aardvark.Base's float default (1e-5f where the double one is 1e-12).
    if (isSingle) t = t.replace(/(Rot[23]|V[234]|M[234][234]|Euclidean[23]|Similarity[23]|Affine[23]|Scale[23]|Shift[23]|Trafo[23])d(?![a-z0-9])/g, "$1f").replace(/(epsilon: number = )1e-12/g, "$11e-5");
    return t.replace(/\u0001/g, other);
  };
  const file = path.join(root, "src", "rotation", cls.toLowerCase() + ".ts");
  const open = `  // <generated by tools/mirror/gen-rotations.mjs: do not edit>`, close = "  // </generated>";
  const importOpen = "// <generated imports>", importClose = "// </generated imports>";
  let text = fs.readFileSync(file, "utf8").replace(new RegExp(`\\n${escape(open)}[\\s\\S]*?${escape(close)}\\n`), "\n").replace(new RegExp(`${escape(importOpen)}[\\s\\S]*?${escape(importClose)}\\n`), "");
  const has = (name, isStatic) => new RegExp(`^  ${isStatic ? "static (readonly )?(get )?" : "(get )?"}${escape(name)}[(:<]`, "m").test(text);
  const body = [];
  for (const [name, isStatic, code] of template) {
    const adapted = adapt(code), ownName = adapt(name.replace(/Rot[23]_o/, "OTHER"));
    if (adapted.trim() === "" || has(ownName, isStatic)) continue;
    body.push(adapted); generated++;
  }
  const end = text.indexOf("\n}", text.indexOf(`export class ${cls} `));
  text = text.slice(0, end) + `\n${open}\n${body.join("\n")}\n${close}` + text.slice(end);
  const code = body.join("\n");
  const needed = importable.filter((k) => k !== cls && new RegExp(`\\b${k}\\b`).test(code) && !new RegExp(`^import (?!type)[^;]*\\b${k}\\b`, "m").test(text));
  if (needed.length > 0) {
    const lastImport = [...text.matchAll(/^import [^;]*;\n/gm)].pop();
    const at = lastImport.index + lastImport[0].length;
    text = text.slice(0, at) + `${importOpen}\n${needed.map((k) => `import { ${k} } from "../${dirOf(k)}/${k.toLowerCase()}.js";`).join("\n")}\n${importClose}\n` + text.slice(at);
  }
  fs.writeFileSync(file, text);
}
console.log(`${generated} members for ${families.length * 2} classes`);
