// Products the transformation classes share (internal, not exported from the package):
//  - a transformation times a matrix and a matrix times a transformation, for every matrix shape Aardvark.Base
//    has an operator for (n x n, n x (n+1), (n+1) x (n+1) for an n-dimensional transformation);
//  - the product of two transformations of different classes, in the smallest class that holds both
//    (Shift * Rot = Euclidean, Euclidean * Similarity = Similarity, anything with a Scale = Affine).
// All of them follow the standard convention `a * b` = "b first, then a" (Trafo3d/Trafo2d are not part of this).
//
// The classes are only used inside the functions, so this module may be imported by any of them.

import { V2d } from "../vector/v2d.js";
import { V3d } from "../vector/v3d.js";
import { M22d } from "../matrix/m22d.js";
import { M23d } from "../matrix/m23d.js";
import { M33d } from "../matrix/m33d.js";
import { M34d } from "../matrix/m34d.js";
import { M44d } from "../matrix/m44d.js";
import { Rot2d } from "../rotation/rot2d.js";
import { Rot3d } from "../rotation/rot3d.js";
import { Shift2d } from "./shift2d.js";
import { Shift3d } from "./shift3d.js";
import { Scale2d } from "./scale2d.js";
import { Scale3d } from "./scale3d.js";
import { Euclidean2d } from "./euclidean2d.js";
import { Euclidean3d } from "./euclidean3d.js";
import { Similarity2d } from "./similarity2d.js";
import { Similarity3d } from "./similarity3d.js";
import { Affine2d } from "./affine2d.js";
import { Affine3d } from "./affine3d.js";

/** Constant<double>.PositiveTinyValue of Aardvark.Base: the default tolerance of ApproximateEquals. */
export const TINY = 8.881784197001252e-16;

export type Matrix = M22d | M23d | M33d | M34d | M44d;
export type Transformation2 = Rot2d | Shift2d | Scale2d | Euclidean2d | Similarity2d | Affine2d;
export type Transformation3 = Rot3d | Shift3d | Scale3d | Euclidean3d | Similarity3d | Affine3d;
export type Transformation = Transformation2 | Transformation3;

export function isMatrix(x: unknown): x is Matrix {
  return x instanceof M44d || x instanceof M33d || x instanceof M34d || x instanceof M22d || x instanceof M23d;
}

function shapeOf(m: Matrix): [number, number] {
  return m instanceof M44d ? [4, 4] : m instanceof M34d ? [3, 4] : m instanceof M33d ? [3, 3] : m instanceof M23d ? [2, 3] : [2, 2];
}

function matrixOf(rows: number, cols: number, data: number[]): Matrix {
  if (rows === 4 && cols === 4) return M44d.fromArray(data);
  if (rows === 3 && cols === 4) return M34d.fromArray(data);
  if (rows === 3 && cols === 3) return M33d.fromArray(data);
  if (rows === 2 && cols === 3) return M23d.fromArray(data);
  if (rows === 2 && cols === 2) return M22d.fromArray(data);
  throw new Error(`no matrix class with ${rows} rows and ${cols} columns`);
}

const is2 = (t: unknown): t is Transformation2 =>
  t instanceof Rot2d || t instanceof Shift2d || t instanceof Scale2d || t instanceof Euclidean2d || t instanceof Similarity2d || t instanceof Affine2d;
const is3 = (t: unknown): t is Transformation3 =>
  t instanceof Rot3d || t instanceof Shift3d || t instanceof Scale3d || t instanceof Euclidean3d || t instanceof Similarity3d || t instanceof Affine3d;
export const isTransformation = (t: unknown): t is Transformation => is2(t) || is3(t);
const isRot = (t: unknown): t is Rot2d | Rot3d => t instanceof Rot2d || t instanceof Rot3d;
const isScale = (t: unknown): t is Scale2d | Scale3d => t instanceof Scale2d || t instanceof Scale3d;
const isAffine = (t: unknown): t is Affine2d | Affine3d => t instanceof Affine2d || t instanceof Affine3d;
const isSimilarity = (t: unknown): t is Similarity2d | Similarity3d => t instanceof Similarity2d || t instanceof Similarity3d;

/** The homogeneous (n+1) x (n+1) matrix of a transformation, row-major. */
function homogeneous(t: Transformation): ArrayLike<number> {
  return isRot(t) ? t.toMatrixHomogeneous()._data : t.toMatrix()._data;
}

/** The matrix padded with the identity to k x k. */
function lift(m: ArrayLike<number>, rows: number, cols: number, k: number): number[] {
  const out = new Array<number>(k * k).fill(0);
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) out[i * k + j] = i < rows && j < cols ? m[i * cols + j]! : i === j ? 1 : 0;
  return out;
}

function product(t: Transformation, m: Matrix, matrixFirst: boolean): Matrix {
  const n = is2(t) ? 2 : 3, k = n + 1;
  const [rows, cols] = shapeOf(m);
  if (rows < n || rows > k || cols < n || cols > k) throw new Error(`${t.constructor.name} *: a matrix with ${rows} rows and ${cols} columns does not fit`);
  const h = homogeneous(t), l = lift(m._data, rows, cols, k);
  const a = matrixFirst ? l : h, b = matrixFirst ? h : l;
  // An n x n matrix gets a column for the translation when the transformation has one.
  const translates = !(isRot(t) || isScale(t));
  const outCols = cols === n && translates ? k : cols;
  const out = new Array<number>(rows * outCols);
  for (let i = 0; i < rows; i++) for (let j = 0; j < outCols; j++) {
    let s = 0;
    for (let x = 0; x < k; x++) s += a[i * k + x]! * b[x * k + j]!;
    out[i * outCols + j] = s;
  }
  return matrixOf(rows, outCols, out);
}

/** `t * m`: the matrix of "m first, then t", in the shape Aardvark.Base gives. */
export function transformationTimesMatrix(t: Transformation, m: Matrix): Matrix { return product(t, m, false); }
/** `m * t`: the matrix of "t first, then m", in the shape Aardvark.Base gives. */
export function matrixTimesTransformation(m: Matrix, t: Transformation): Matrix { return product(t, m, true); }

function toEuclidean(t: Transformation): Euclidean2d | Euclidean3d {
  if (t instanceof Euclidean2d || t instanceof Euclidean3d) return t;
  if (t instanceof Rot2d) return new Euclidean2d(t, new V2d(0, 0));
  if (t instanceof Rot3d) return new Euclidean3d(t, new V3d(0, 0, 0));
  if (t instanceof Shift2d) return new Euclidean2d(new Rot2d(0), t.v);
  if (t instanceof Shift3d) return new Euclidean3d(new Rot3d(1, 0, 0, 0), t.v);
  throw new Error(`${t.constructor.name} is not a rigid transformation`);
}

function toSimilarity(t: Transformation): Similarity2d | Similarity3d {
  if (isSimilarity(t)) return t;
  const e = toEuclidean(t);
  return e instanceof Euclidean2d ? new Similarity2d(e, 1) : new Similarity3d(e, 1);
}

function toAffine(t: Transformation): Affine2d | Affine3d {
  if (isAffine(t)) return t;
  if (t instanceof Scale2d) return new Affine2d(M22d.fromArray([t.x, 0, 0, t.y]), new V2d(0, 0));
  if (t instanceof Scale3d) return new Affine3d(M33d.fromArray([t.x, 0, 0, 0, t.y, 0, 0, 0, t.z]), new V3d(0, 0, 0));
  const s = toSimilarity(t);
  if (s instanceof Similarity2d) return new Affine2d(M22d.fromArray(Array.from(s.rot.toMatrix()._data, (x) => x * s.scale)), s.trans);
  return new Affine3d(M33d.fromArray(Array.from(s.rot.toMatrix()._data, (x) => x * s.scale)), s.trans);
}

/**
 * `a * b` ("b first, then a") for two transformations of the same dimension, in the smallest class holding both:
 * Affine when a Scale or an Affine takes part, else Similarity when a Similarity takes part, else Euclidean.
 */
export function compose(a: Transformation, b: Transformation): Transformation {
  if (is2(a) !== is2(b)) throw new Error(`${a.constructor.name} * ${b.constructor.name}: different dimensions`);
  if (isScale(a) || isScale(b) || isAffine(a) || isAffine(b)) return (toAffine(a) as Affine3d).mul(toAffine(b) as Affine3d);
  if (isSimilarity(a) || isSimilarity(b)) return (toSimilarity(a) as Similarity3d).mul(toSimilarity(b) as Similarity3d);
  return (toEuclidean(a) as Euclidean3d).mul(toEuclidean(b) as Euclidean3d);
}
