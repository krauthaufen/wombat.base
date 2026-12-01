// Shared, class-free helpers of the matrix classes: the parts of Aardvark.Base's matrix surface that are the same
// for every shape (constructor overloads, element-wise operators, LU inverse, quaternion-to-matrix, ...), written
// once over the row-major `_data` arrays. Nothing here imports a math class, so every matrix file can use it
// without taking part in an import cycle; the members that call these are written by tools/mirror/gen-matrices.mjs.

/** The backing store of a matrix: `number[]` for the double classes, `Float32Array` for the single ones. */
export type MatData = number[] | Float32Array;
/** Anything carrying row-major (or component) numbers in `_data`: matrices, vectors, rotations. */
export interface HasData { readonly _data: ArrayLike<number>; }
/** A matrix of any shape: its class carries `rows` and `cols`. */
export type MatrixLike = HasData;

/** Constant<double>.PositiveTinyValue and Constant<float>.PositiveTinyValue: four machine epsilons. */
export const TINY_D = 4 * 2.220446049250313e-16;
export const TINY_F = 4 * 1.1920928955078125e-7;

/**
 * The numbers of a vector, rotation, scale or shift, whatever its class: vectors and rotations keep them in
 * `_data` (Rot3: w, x, y, z; Rot2: the angle), Scale and Shift wrap a vector.
 */
export function comps(o: unknown): ArrayLike<number> {
  const a = o as { _data?: ArrayLike<number>; _scale?: HasData; _offset?: HasData };
  if (a._data !== undefined) return a._data;
  if (a._scale !== undefined) return a._scale._data;
  if (a._offset !== undefined) return a._offset._data;
  throw new Error("[matrix] expected a vector, rotation, scale or shift");
}

/** `n` values from a parameter list that is one number (repeated), `n` numbers, or one vector-like value. */
export function values(args: ReadonlyArray<unknown>, n: number): ArrayLike<number> {
  const a0 = args[0];
  if (typeof a0 !== "number") return comps(a0);
  if (args.length === 1) return new Array<number>(n).fill(a0);
  return args as ReadonlyArray<number>;
}

/**
 * Aardvark.Base's matrix constructors: (value) on the diagonal; all elements row by row; (array) and
 * (array, start); (matrix of any shape and precision), copied where the shapes overlap and identity elsewhere;
 * for an N x (N+1) matrix (square matrix, last column).
 */
export function initMatrix(d: MatData, rows: number, cols: number, args: ReadonlyArray<unknown>): void {
  const a0 = args[0];
  if (typeof a0 === "number") {
    if (args.length === 1) { for (let i = 0; i < rows && i < cols; i++) d[i * cols + i] = a0; return; }
    for (let i = 0; i < rows * cols; i++) d[i] = args[i] as number;
    return;
  }
  if (Array.isArray(a0) || ArrayBuffer.isView(a0)) {
    const src = a0 as ArrayLike<number>, start = (args[1] as number | undefined) ?? 0;
    for (let i = 0; i < rows * cols; i++) d[i] = src[start + i]!;
    return;
  }
  const m = a0 as HasData & { constructor: { rows: number; cols: number } };
  const sr = m.constructor.rows, sc = m.constructor.cols, s = m._data;
  if (args.length === 2) {
    const v = comps(args[1]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) d[r * cols + c] = s[r * sc + c]!;
      d[r * cols + cols - 1] = v[r]!;
    }
    return;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) d[r * cols + c] = r < sr && c < sc ? s[r * sc + c]! : r === c ? 1 : 0;
  }
}

/** Ones on the main diagonal of a zeroed matrix. */
export function setIdentity(d: MatData, rows: number, cols: number): void {
  for (let i = 0; i < rows && i < cols; i++) d[i * cols + i] = 1;
}

/** Element by element: a matrix with a matrix, a matrix with a number, a number with a matrix. */
export function elementwise<T extends HasData>(target: T, a: HasData | number, b: HasData | number, f: (x: number, y: number) => number): T {
  const d = target._data as MatData, n = d.length;
  if (typeof a === "number") { const y = (b as HasData)._data; for (let i = 0; i < n; i++) d[i] = f(a, y[i]!); }
  else if (typeof b === "number") { const x = a._data; for (let i = 0; i < n; i++) d[i] = f(x[i]!, b); }
  else { const x = a._data, y = b._data; for (let i = 0; i < n; i++) d[i] = f(x[i]!, y[i]!); }
  return target;
}

/** The matrix product of an (ar x ac) with an (ac x bc) matrix, into `d` (ar x bc). */
export function matMul(d: MatData, a: ArrayLike<number>, ar: number, ac: number, b: ArrayLike<number>, bc: number): void {
  for (let r = 0; r < ar; r++) {
    for (let c = 0; c < bc; c++) {
      let s = 0;
      for (let u = 0; u < ac; u++) s += a[r * ac + u]! * b[u * bc + c]!;
      d[r * bc + c] = s;
    }
  }
}

/** Whether all (or any) of the elements, with those of `o` or the number `o`, satisfy `f`. */
export function compare(d: ArrayLike<number>, o: HasData | number, all: boolean, f: (x: number, y: number) => boolean): boolean {
  const n = d.length;
  if (typeof o === "number") { for (let i = 0; i < n; i++) if (f(d[i]!, o) !== all) return !all; }
  else { const y = o._data; for (let i = 0; i < n; i++) if (f(d[i]!, y[i]!) !== all) return !all; }
  return all;
}

/** Whether all (or any) of the elements satisfy `f`. */
export function test(d: ArrayLike<number>, all: boolean, f: (x: number) => boolean): boolean {
  for (let i = 0; i < d.length; i++) if (f(d[i]!) !== all) return !all;
  return all;
}

/** The determinant of an n x n matrix (n = 1..4), as Aardvark.Base expands it. */
export function det(m: ArrayLike<number>, n: number): number {
  if (n === 1) return m[0]!;
  if (n === 2) return m[0]! * m[3]! - m[2]! * m[1]!;
  if (n === 3) {
    if (m[3] === 0 && m[6] === 0 && m[7] === 0) return m[0]! * m[4]! * m[8]!;
    return m[0]! * m[4]! * m[8]! - m[0]! * m[5]! * m[7]! + m[1]! * m[5]! * m[6]! - m[1]! * m[3]! * m[8]! + m[2]! * m[3]! * m[7]! - m[2]! * m[4]! * m[6]!;
  }
  const M00 = m[0]!, M01 = m[1]!, M02 = m[2]!, M03 = m[3]!, M10 = m[4]!, M11 = m[5]!, M12 = m[6]!, M13 = m[7]!;
  const M20 = m[8]!, M21 = m[9]!, M22 = m[10]!, M23 = m[11]!, M30 = m[12]!, M31 = m[13]!, M32 = m[14]!, M33 = m[15]!;
  let d = 0;
  if (M30 !== 0) d -= M30 * (M01 * M12 * M23 + M02 * M13 * M21 + M03 * M11 * M22 - M21 * M12 * M03 - M22 * M13 * M01 - M23 * M11 * M02);
  if (M31 !== 0) d += M31 * (M00 * M12 * M23 + M02 * M13 * M20 + M03 * M10 * M22 - M20 * M12 * M03 - M22 * M13 * M00 - M23 * M10 * M02);
  if (M32 !== 0) d -= M32 * (M00 * M11 * M23 + M01 * M13 * M20 + M03 * M10 * M21 - M20 * M11 * M03 - M21 * M13 * M00 - M23 * M10 * M01);
  if (M33 !== 0) d += M33 * (M00 * M11 * M22 + M01 * M12 * M20 + M02 * M10 * M21 - M20 * M11 * M02 - M21 * M12 * M00 - M22 * M10 * M01);
  return d;
}

/** The (n-1) x (n-1) matrix left when `row` and `column` are deleted from an n x n matrix. */
export function minor(m: ArrayLike<number>, n: number, row: number, column: number): number[] {
  const k = n - 1, out = new Array<number>(k * k);
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) out[i * k + j] = m[(i < row ? i : i + 1) * n + (j < column ? j : j + 1)]!;
  }
  return out;
}

/** The adjoint (transposed cofactors) of an n x n matrix, n >= 2. */
export function adjoint(d: MatData, m: ArrayLike<number>, n: number): void {
  if (n === 2) { const a = m[0]!, b = m[1]!, c = m[2]!, e = m[3]!; d[0] = e; d[1] = -c; d[2] = -b; d[3] = a; return; }
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const v = det(minor(m, n, row, col), n - 1);
      d[col * n + row] = (col + row) % 2 === 0 ? v : -v;
    }
  }
}

/**
 * The inverse of an n x n matrix by LU factorization with partial pivoting (Aardvark.Base's LuFactorize and
 * LuInverse, in double precision); undefined when a pivot is tiny, i.e. the matrix counts as singular.
 */
export function luInverse(m: ArrayLike<number>, n: number): number[] | undefined {
  const lu = Array.from(m), p = new Array<number>(n);
  for (let i = 0; i < n; i++) p[i] = i;
  for (let k = 0; k < n - 1; k++) {
    let pi = k, pivot = lu[k * n + k]!, absPivot = Math.abs(pivot);
    for (let i = k + 1; i < n; i++) {
      const value = lu[i * n + k]!, absValue = Math.abs(value);
      if (absValue > absPivot) { pivot = value; absPivot = absValue; pi = i; }
    }
    if (Math.abs(pivot) < TINY_D) return undefined;
    if (pi !== k) {
      const t = p[pi]!; p[pi] = p[k]!; p[k] = t;
      for (let i = 0; i < n; i++) { const s = lu[pi * n + i]!; lu[pi * n + i] = lu[k * n + i]!; lu[k * n + i] = s; }
    }
    for (let j = k + 1; j < n; j++) {
      const factor = lu[j * n + k]! / pivot;
      lu[j * n + k] = factor;
      for (let i = k + 1; i < n; i++) lu[j * n + i]! -= lu[k * n + i]! * factor;
    }
  }
  const x = new Array<number>(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) x[j * n + i] = p[j] === i ? 1 : 0;
  for (let k = 1; k < n; k++) {
    for (let j = 0; j < k; j++) {
      const f = lu[k * n + j]!;
      for (let i = 0; i < n; i++) x[k * n + i]! -= f * x[j * n + i]!;
    }
  }
  for (let k = n - 1; k >= 0; k--) {
    for (let j = k + 1; j < n; j++) {
      const f = lu[k * n + j]!;
      for (let i = 0; i < n; i++) x[k * n + i]! -= f * x[j * n + i]!;
    }
    const factor = lu[k * n + k]!;
    for (let i = 0; i < n; i++) x[k * n + i]! /= factor;
  }
  return x;
}

/**
 * Gram-Schmidt on the columns of an n x n matrix, each column twice against the ones before it (Aardvark.Base's
 * Orthogonalize); with `normalize`, every column is brought to length 1 as it is finished (Orthonormalize).
 */
export function orthogonalize(d: MatData, n: number, normalize: boolean): void {
  const dot = (a: number, b: number) => { let s = 0; for (let r = 0; r < n; r++) s += d[r * n + a]! * d[r * n + b]!; return s; };
  const unit = (c: number) => { const l = Math.sqrt(dot(c, c)); for (let r = 0; r < n; r++) d[r * n + c] = d[r * n + c]! / l; };
  if (normalize) unit(0);
  for (let j = 1; j < n; j++) {
    for (let i = 0; i < 2; i++) {
      for (let k = 0; k < j; k++) {
        const f = dot(k, j) / dot(k, k);
        for (let r = 0; r < n; r++) d[r * n + j] = d[r * n + j]! - f * d[r * n + k]!;
      }
    }
    if (normalize) unit(j);
  }
}

/** The rotation matrix of the quaternion (w, x, y, z) into the upper-left 3 x 3 of a matrix with `cols` columns. */
export function setRotation(d: MatData, cols: number, w: number, x: number, y: number, z: number): void {
  const xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, xw = x * w, yw = y * w, zw = z * w;
  d[0] = 1 - 2 * (yy + zz); d[1] = 2 * (xy - zw); d[2] = 2 * (xz + yw);
  d[cols] = 2 * (xy + zw); d[cols + 1] = 1 - 2 * (zz + xx); d[cols + 2] = 2 * (yz - xw);
  d[2 * cols] = 2 * (xz - yw); d[2 * cols + 1] = 2 * (yz + xw); d[2 * cols + 2] = 1 - 2 * (yy + xx);
}

/** Rot3.Rotation(axis, angle) as (w, x, y, z); the axis is taken as it is (it has to be normalized). */
export function axisAngleQuat(axis: ArrayLike<number>, angle: number): [number, number, number, number] {
  const h = angle / 2, s = Math.sin(h);
  return [Math.cos(h), axis[0]! * s, axis[1]! * s, axis[2]! * s];
}

/** Rot3.RotationEuler(roll, pitch, yaw) as (w, x, y, z): rotation order Z, Y, X. */
export function eulerQuat(roll: number, pitch: number, yaw: number): [number, number, number, number] {
  const cr = Math.cos(roll / 2), sr = Math.sin(roll / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2), cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2);
  return [cy * cp * cr + sy * sp * sr, cy * cp * sr - sy * sp * cr, sy * cp * sr + cy * sp * cr, sy * cp * cr - cy * sp * sr];
}

/** Rot3.RotateInto(from, into) as (w, x, y, z); both have to be normalized. `tiny` is the scalar type's tiny value. */
export function rotateIntoQuat(from: ArrayLike<number>, into: ArrayLike<number>, tiny: number): [number, number, number, number] {
  const fx = from[0]!, fy = from[1]!, fz = from[2]!, ix = into[0]!, iy = into[1]!, iz = into[2]!;
  const d = fx * ix + fy * iy + fz * iz;
  if (Math.abs(d + 1) <= tiny) {
    // Opposite directions: half a turn about an axis normal to `from` (its AxisAlignedNormal).
    const x = Math.abs(fx), y = Math.abs(fy), z = Math.abs(fz);
    const a = x < y ? (x < z ? 0 : 2) : y < z ? 1 : 2;
    const ax = a === 0 ? 1 : 0, ay = a === 1 ? 1 : 0, az = a === 2 ? 1 : 0;
    const cx = fy * az - fz * ay, cy = fz * ax - fx * az, cz = fx * ay - fy * ax, l = Math.sqrt(cx * cx + cy * cy + cz * cz);
    return [0, cx / l, cy / l, cz / l];
  }
  const w = d + 1, x = fy * iz - fz * iy, y = fz * ix - fx * iz, z = fx * iy - fy * ix, l = Math.sqrt(w * w + x * x + y * y + z * z);
  return [w / l, x / l, y / l, z / l];
}

/** The p-norm of the differences of two element lists (of the elements themselves when `b` is undefined). */
export function normP(a: ArrayLike<number>, b: ArrayLike<number> | undefined, p: number): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.pow(Math.abs(b === undefined ? a[i]! : b[i]! - a[i]!), p);
  return Math.pow(s, 1 / p);
}

/** A 2D rotation by `angle` into the upper-left 2 x 2 of a matrix with `cols` columns. */
export function setRotation2(d: MatData, cols: number, angle: number): void {
  const a = Math.cos(angle), b = Math.sin(angle);
  d[0] = a; d[1] = -b; d[cols] = b; d[cols + 1] = a;
}

/** The length of the first `n` components of column `c`. */
export function colLength(d: ArrayLike<number>, cols: number, c: number, n: number): number {
  let s = 0;
  for (let r = 0; r < n; r++) s += d[r * cols + c]! * d[r * cols + c]!;
  return Math.sqrt(s);
}

/**
 * out[s] = sum over r < k of M[s][r] * v[r] (of M[r][s] when `transposed`), for s < outN; with `addLast` the
 * matrix element at index k (the translation, or the last row for the transposed forms) is added.
 */
export function xform(d: ArrayLike<number>, cols: number, v: ArrayLike<number>, k: number, outN: number, transposed: boolean, addLast: boolean): number[] {
  const out = new Array<number>(outN);
  for (let s = 0; s < outN; s++) {
    let sum = 0;
    for (let r = 0; r < k; r++) sum += (transposed ? d[r * cols + s]! : d[s * cols + r]!) * v[r]!;
    out[s] = addLast ? sum + (transposed ? d[k * cols + s]! : d[s * cols + k]!) : sum;
  }
  return out;
}

/** M * M^T of an n x n matrix. */
export function gram(d: ArrayLike<number>, n: number): number[] {
  const out = new Array<number>(n * n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { let s = 0; for (let u = 0; u < n; u++) s += d[r * n + u]! * d[c * n + u]!; out[r * n + c] = s; }
  return out;
}

/** Whether no element of an n x n matrix is further than `epsilon` from the identity's. */
export function isIdentity(d: ArrayLike<number>, n: number, epsilon: number): boolean {
  let max = -Infinity;
  for (let i = 0; i < n * n; i++) max = Math.max(max, Math.abs((i % (n + 1) === 0 ? 1 : 0) - d[i]!));
  return max <= epsilon;
}

/** The largest (or smallest) absolute element, of the differences to `b` when given. */
export function absExtreme(a: ArrayLike<number>, b: ArrayLike<number> | undefined, max: boolean): number {
  let e = max ? -Infinity : Infinity;
  for (let i = 0; i < a.length; i++) { const x = Math.abs(b === undefined ? a[i]! : b[i]! - a[i]!); e = max ? Math.max(e, x) : Math.min(e, x); }
  return e;
}
