// Do not edit; generated from src/trafo/ops.ts by tools/mirror/gen-float.mjs.
// Products the transformation classes share (internal, not exported from the package):
//  - a transformation times a matrix and a matrix times a transformation, for every matrix shape Aardvark.Base
//    has an operator for (n x n, n x (n+1), (n+1) x (n+1) for an n-dimensional transformation);
//  - the product of two transformations of different classes, in the smallest class that holds both
//    (Shift * Rot = Euclidean, Euclidean * Similarity = Similarity, anything with a Scale = Affine).
// All of them follow the standard convention `a * b` = "b first, then a" (Trafo3f/Trafo2f are not part of this).
//
// The classes are only used inside the functions, so this module may be imported by any of them.

import { V2f } from "../vector/v2f.js";
import { V3f } from "../vector/v3f.js";
import { M22f } from "../matrix/m22f.js";
import { M23f } from "../matrix/m23f.js";
import { M33f } from "../matrix/m33f.js";
import { M34f } from "../matrix/m34f.js";
import { M44f } from "../matrix/m44f.js";
import { Rot2f } from "../rotation/rot2f.js";
import { Rot3f } from "../rotation/rot3f.js";
import { Shift2f } from "./shift2f.js";
import { Shift3f } from "./shift3f.js";
import { Scale2f } from "./scale2f.js";
import { Scale3f } from "./scale3f.js";
import { Euclidean2f } from "./euclidean2f.js";
import { Euclidean3f } from "./euclidean3f.js";
import { Similarity2f } from "./similarity2f.js";
import { Similarity3f } from "./similarity3f.js";
import { Affine2f } from "./affine2f.js";
import { Affine3f } from "./affine3f.js";

/** Constant<double>.PositiveTinyValue of Aardvark.Base: the default tolerance of ApproximateEquals. */
export const TINY = 4.76837158203125e-7;

export type Matrix = M22f | M23f | M33f | M34f | M44f;
export type Transformation2 = Rot2f | Shift2f | Scale2f | Euclidean2f | Similarity2f | Affine2f;
export type Transformation3 = Rot3f | Shift3f | Scale3f | Euclidean3f | Similarity3f | Affine3f;
export type Transformation = Transformation2 | Transformation3;

export function isMatrix(x: unknown): x is Matrix {
  return x instanceof M44f || x instanceof M33f || x instanceof M34f || x instanceof M22f || x instanceof M23f;
}

function shapeOf(m: Matrix): [number, number] {
  return m instanceof M44f ? [4, 4] : m instanceof M34f ? [3, 4] : m instanceof M33f ? [3, 3] : m instanceof M23f ? [2, 3] : [2, 2];
}

function matrixOf(rows: number, cols: number, data: number[]): Matrix {
  if (rows === 4 && cols === 4) return M44f.fromArray(data);
  if (rows === 3 && cols === 4) return M34f.fromArray(data);
  if (rows === 3 && cols === 3) return M33f.fromArray(data);
  if (rows === 2 && cols === 3) return M23f.fromArray(data);
  if (rows === 2 && cols === 2) return M22f.fromArray(data);
  throw new Error(`no matrix class with ${rows} rows and ${cols} columns`);
}

const is2 = (t: unknown): t is Transformation2 =>
  t instanceof Rot2f || t instanceof Shift2f || t instanceof Scale2f || t instanceof Euclidean2f || t instanceof Similarity2f || t instanceof Affine2f;
const is3 = (t: unknown): t is Transformation3 =>
  t instanceof Rot3f || t instanceof Shift3f || t instanceof Scale3f || t instanceof Euclidean3f || t instanceof Similarity3f || t instanceof Affine3f;
export const isTransformation = (t: unknown): t is Transformation => is2(t) || is3(t);
const isRot = (t: unknown): t is Rot2f | Rot3f => t instanceof Rot2f || t instanceof Rot3f;
const isScale = (t: unknown): t is Scale2f | Scale3f => t instanceof Scale2f || t instanceof Scale3f;
const isAffine = (t: unknown): t is Affine2f | Affine3f => t instanceof Affine2f || t instanceof Affine3f;
const isSimilarity = (t: unknown): t is Similarity2f | Similarity3f => t instanceof Similarity2f || t instanceof Similarity3f;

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

function toEuclidean(t: Transformation): Euclidean2f | Euclidean3f {
  if (t instanceof Euclidean2f || t instanceof Euclidean3f) return t;
  if (t instanceof Rot2f) return new Euclidean2f(t, new V2f(0, 0));
  if (t instanceof Rot3f) return new Euclidean3f(t, new V3f(0, 0, 0));
  if (t instanceof Shift2f) return new Euclidean2f(new Rot2f(0), t.v);
  if (t instanceof Shift3f) return new Euclidean3f(new Rot3f(1, 0, 0, 0), t.v);
  throw new Error(`${t.constructor.name} is not a rigid transformation`);
}

function toSimilarity(t: Transformation): Similarity2f | Similarity3f {
  if (isSimilarity(t)) return t;
  const e = toEuclidean(t);
  return e instanceof Euclidean2f ? new Similarity2f(e, 1) : new Similarity3f(e, 1);
}

function toAffine(t: Transformation): Affine2f | Affine3f {
  if (isAffine(t)) return t;
  if (t instanceof Scale2f) return new Affine2f(M22f.fromArray([t.x, 0, 0, t.y]), new V2f(0, 0));
  if (t instanceof Scale3f) return new Affine3f(M33f.fromArray([t.x, 0, 0, 0, t.y, 0, 0, 0, t.z]), new V3f(0, 0, 0));
  const s = toSimilarity(t);
  if (s instanceof Similarity2f) return new Affine2f(M22f.fromArray(Array.from(s.rot.toMatrix()._data, (x) => x * s.scale)), s.trans);
  return new Affine3f(M33f.fromArray(Array.from(s.rot.toMatrix()._data, (x) => x * s.scale)), s.trans);
}

/**
 * `a * b` ("b first, then a") for two transformations of the same dimension, in the smallest class holding both:
 * Affine when a Scale or an Affine takes part, else Similarity when a Similarity takes part, else Euclidean.
 */
export function compose(a: Transformation, b: Transformation): Transformation {
  if (is2(a) !== is2(b)) throw new Error(`${a.constructor.name} * ${b.constructor.name}: different dimensions`);
  if (isScale(a) || isScale(b) || isAffine(a) || isAffine(b)) return (toAffine(a) as Affine3f).mul(toAffine(b) as Affine3f);
  if (isSimilarity(a) || isSimilarity(b)) return (toSimilarity(a) as Similarity3f).mul(toSimilarity(b) as Similarity3f);
  return (toEuclidean(a) as Euclidean3f).mul(toEuclidean(b) as Euclidean3f);
}
