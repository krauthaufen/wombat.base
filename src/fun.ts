// Aardvark.Base's scalar functions (its static class Fun), by its names: what the vector members of the same names
// apply to each component. Ported from Aardvark.Base's Fun.cs and Fun_auto.cs; tests/mirror checks the vector
// members built on them against Aardvark.Base's own answers.

const TINY_D = 4 * 2.220446049250313e-16;

/** The remainder that is never negative for a positive divisor. */
export function modP(a: number, b: number): number {
  let m = a % b;
  if (m < 0) m += b;
  return m;
}

/** x wrapped into [a, b). */
export function clampWrap(x: number, a: number, b: number): number {
  return modP(x - a, b - a) + a;
}

/**
 * t over [0, tMax] or [tMin, tMax] as a place in the unit interval: (t, tMax), (t, tMin, tMax) clamp;
 * (t, tMax, repeat) repeats instead of clamping when asked; (t, tMax, repeat, mirror) also runs back and forth.
 */
export function mapToUnitInterval(t: number, a: number, b?: number | boolean, mirror?: boolean): number {
  if (typeof b === "number") {
    t = (t - a) / (b - a);
    return t > 1 ? 1 : t < 0 ? 0 : t;
  }
  t = t / a;
  if (b === undefined) return t > 1 ? 1 : t < 0 ? 0 : t;
  if (mirror === undefined) {
    if (!b) { if (t >= 1) return 1; if (t <= 0) return 0; }
    return t - Math.floor(t);
  }
  if (b) {
    if (mirror) { t = t * 0.5; t = t - Math.floor(t); return t > 0.5 ? 2 - 2 * t : 2 * t; }
    return t - Math.floor(t);
  }
  if (t >= 1) return 1;
  if (t <= 0) return 0;
  return t;
}

export function signumi(x: number): number { return Math.sign(x); }

/**
 * x to a whole power, as Aardvark.Base's Pown: squaring by halves of the exponent. It is meant for exponents that are
 * not negative, and answers for a negative one as its recursion does (y / 2 towards zero, an odd remainder multiplies
 * by x once more): x for -1, x * x for -2, ... `mul` is the multiplication of the number type (pownInt, pownSingle).
 */
export function pown(x: number, y: number, mul: (a: number, b: number) => number = (a, b) => a * b): number {
  if (y === 0) return 1;
  if (y === 1) return x;
  if (y === 2) return mul(x, x);
  if (y === 3) return mul(mul(x, x), x);
  if (y === 4) { const xx = mul(x, x); return mul(xx, xx); }
  let v = pown(x, Math.trunc(y / 2), mul);
  v = mul(v, v);
  return y % 2 === 0 ? v : mul(v, x);
}
/** Pown of a 32-bit whole number: the products wrap as Int32's do. */
export function pownInt(x: number, y: number): number { return pown(x, y, Math.imul); }
/** Pown of an unsigned 32-bit whole number. */
export function pownUInt(x: number, y: number): number { return pown(x, y, (a, b) => Math.imul(a, b) >>> 0); }
/** Pown of a single-precision number: every product is rounded to single precision. */
export function pownSingle(x: number, y: number): number { return pown(x, y, (a, b) => Math.fround(a * b)); }

// ---- whole numbers of 32 bits ----
/** x in [a, b): a below it, b - 1 from b on. */
export function clampExcl(x: number, a: number, b: number): number { return x < a ? a : x >= b ? b - 1 : x; }
/** Euclid's algorithm as Aardvark.Base runs it: the sign follows the remainders. */
export function greatestCommonDivisor(a: number, b: number): number { while (b !== 0) { const r = a % b; a = b; b = r; } return a; }
export function leastCommonMultiple(a: number, b: number): number { return (Math.imul(a, b) / greatestCommonDivisor(a, b)) | 0; }
/** The smallest power of two that is not below x (0 for what is not positive). */
export function nextPowerOfTwo(x: number): number {
  x = (x - 1) | 0;
  x |= x >> 1; x |= x >> 2; x |= x >> 4; x |= x >> 8; x |= x >> 16;
  return (x + 1) | 0;
}
/** The largest power of two that is not above x (0 for what is not positive). */
export function prevPowerOfTwo(x: number): number {
  if (x <= 0) return 0;
  x >>= 1;
  x |= x >> 1; x |= x >> 2; x |= x >> 4; x |= x >> 8; x |= x >> 16;
  return (x + 1) | 0;
}
/** The position of the highest set bit of the 32 bits of x; 0 for 0. */
export function log2IntOfInt(x: number): number { return x === 0 ? 0 : 31 - Math.clz32(x); }
export function isTinyInt(x: number, epsilon: number): boolean { return Math.abs(x) < epsilon; }
/** The logarithm of x to a base. */
export function logOf(x: number, basis: number): number { return Math.log(x) / Math.log(basis); }

const bits = new DataView(new ArrayBuffer(8));
/** The single-precision number with the bits of a 32-bit whole number. */
export function floatFromBits(x: number): number { bits.setInt32(0, x); return bits.getFloat32(0); }
/** The bits of a single-precision number as a 32-bit whole number. */
export function floatToBits(x: number): number { bits.setFloat32(0, x); return bits.getInt32(0); }
/** The double with the bits of a 64-bit whole number. */
export function doubleFromBits(x: bigint): number { bits.setBigInt64(0, x); return bits.getFloat64(0); }
/** The bits of a double as a 64-bit whole number. */
export function doubleToBits(x: number): bigint { bits.setFloat64(0, x); return bits.getBigInt64(0); }

// ---- whole numbers of 64 bits (bigint) ----
const I64_MIN = -(2n ** 63n);
/** A number or bigint as a 64-bit whole number: a number loses its fraction, as a cast to long does. */
export function toInt64(x: unknown): bigint {
  if (typeof x === "bigint") return BigInt.asIntN(64, x);
  const n = Number(x);
  return Number.isFinite(n) ? BigInt.asIntN(64, BigInt(Math.trunc(n))) : I64_MIN;
}
const wrap64 = (x: bigint) => BigInt.asIntN(64, x);
export function absLong(x: bigint): bigint { return x < 0n ? wrap64(-x) : x; }
export function minLong(a: bigint, b: bigint): bigint { return a < b ? a : b; }
export function maxLong(a: bigint, b: bigint): bigint { return a > b ? a : b; }
export function signLong(x: bigint): number { return x < 0n ? -1 : x > 0n ? 1 : 0; }
export function pownLong(x: bigint, y: bigint | number): bigint {
  const e = BigInt(y);
  if (e === 0n) return 1n;
  if (e === 1n) return x;
  if (e === 2n) return wrap64(x * x);
  if (e === 3n) return wrap64(x * x * x);
  if (e === 4n) { const xx = wrap64(x * x); return wrap64(xx * xx); }
  let v = pownLong(x, e / 2n);
  v = wrap64(v * v);
  return e % 2n === 0n ? v : wrap64(v * x);
}
export function modPLong(a: bigint, b: bigint): bigint { let m = a % b; if (m < 0n) m += b; return wrap64(m); }
export function clampLong(x: bigint, a: bigint, b: bigint): bigint { return x < a ? a : x > b ? b : x; }
export function clampExclLong(x: bigint, a: bigint, b: bigint): bigint { return x < a ? a : x >= b ? wrap64(b - 1n) : x; }
export function clampWrapLong(x: bigint, a: bigint, b: bigint): bigint { return wrap64(modPLong(wrap64(x - a), wrap64(b - a)) + a); }
export function greatestCommonDivisorLong(a: bigint, b: bigint): bigint { while (b !== 0n) { const r = a % b; a = b; b = r; } return a; }
export function leastCommonMultipleLong(a: bigint, b: bigint): bigint { return wrap64(wrap64(a * b) / greatestCommonDivisorLong(a, b)); }
export function nextPowerOfTwoLong(x: bigint): bigint {
  x = wrap64(x - 1n);
  x |= x >> 1n; x |= x >> 2n; x |= x >> 4n; x |= x >> 8n; x |= x >> 16n; x |= x >> 32n;
  return wrap64(x + 1n);
}
export function prevPowerOfTwoLong(x: bigint): bigint {
  if (x <= 0n) return 0n;
  x >>= 1n;
  x |= x >> 1n; x |= x >> 2n; x |= x >> 4n; x |= x >> 8n; x |= x >> 16n; x |= x >> 32n;
  return wrap64(x + 1n);
}
/**
 * 1 shifted left by the low six bits of x, as a 64-bit shift does. Aardvark.Base's vectors make this from an unsigned
 * 64-bit number that reaches the long vector through a floating point constructor, so 2^63 (which no long holds)
 * arrives as the largest long.
 */
export function powerOfTwoLong(x: bigint | number): bigint { const k = BigInt(x) & 63n; return k === 63n ? 9223372036854775807n : 1n << k; }
/** The position of the highest set bit of the 64 bits of x; 0 for 0. */
export function log2IntOfLong(x: bigint): number { const u = BigInt.asUintN(64, x); return u === 0n ? 0 : u.toString(2).length - 1; }
/** A double as a 64-bit whole number after rounding a half to the even one: what an interpolation of longs gives. */
export function roundToLong(x: number): bigint { return toInt64(roundHalfEven(x)); }

export function pow(x: number, y: number): number { return Math.pow(x, y); }
export function power(x: number, y: number): number { return Math.pow(x, y); }

/** The exponent of a floating point number: log2 of its magnitude, rounded down. */
export function log2Int(x: number): number {
  if (x === 0) return -1023;
  return Math.floor(Math.log2(Math.abs(x)));
}

export function step(x: number, edge: number): number { return x < edge ? 0 : 1; }
export function invLerp(y: number, a: number, b: number): number { return (a - y) / (a - b); }
export function saturate(x: number): number { return x < 0 ? 0 : x > 1 ? 1 : x; }
export function linearstep(x: number, edge0: number, edge1: number): number { return saturate(invLerp(x, edge0, edge1)); }
export function smoothstepOf(x: number, edge0: number, edge1: number): number { const t = linearstep(x, edge0, edge1); return t * t * (3 - 2 * t); }
/** a at t = 0, b at t = 1. */
export function lerpOf(t: number, a: number, b: number): number { return a * (1 - t) + b * t; }
export function isTiny(x: number, epsilon: number = TINY_D): boolean { return Math.abs(x) < epsilon; }
export function approximateEquals(x: number, y: number, epsilon: number = TINY_D): boolean { return Math.abs(x - y) <= epsilon; }
/** The magnitude of value with the sign of sign. */
export function copySgn(value: number, sign: number): number { const m = Math.abs(value); return sign < 0 || Object.is(sign, -0) ? -m : m; }
/** To the nearest whole number, a half to the even one, as .NET rounds. */
export function roundHalfEven(x: number, digits: number = 0): number {
  if (digits !== 0) { const p = Math.pow(10, digits); return roundHalfEven(x * p) / p; }
  const r = Math.round(x);
  return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
}

/** Aardvark.Base's Fun, for code that names it. */
export const Fun = {
  modP, clampWrap, mapToUnitInterval, signumi, pown, pow, power, log2Int, clampExcl, greatestCommonDivisor, leastCommonMultiple, nextPowerOfTwo, prevPowerOfTwo, floatFromBits, floatToBits, step, invLerp, saturate, linearstep, smoothstep: smoothstepOf, lerp: lerpOf,
  isTiny, approximateEquals, copySgn, round: roundHalfEven,
  acoshb: Math.acosh, asinhb: Math.asinh, atanhb: Math.atanh, logBinary: Math.log2, cubeRoot: Math.cbrt, atan2: Math.atan2,
  min: (a: number, b: number) => (a < b ? a : b), max: (a: number, b: number) => (a > b ? a : b),
  linearInterp: lerpOf, divideByInt: (v: number, x: number) => v / x,
};
