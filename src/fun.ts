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

/** x to a whole power that is not negative. */
export function pown(x: number, y: number): number {
  let result = 1;
  for (let i = 0; i < y; i++) result *= x;
  return result;
}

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
  modP, clampWrap, mapToUnitInterval, signumi, pown, pow, power, log2Int, step, invLerp, saturate, linearstep, smoothstep: smoothstepOf, lerp: lerpOf,
  isTiny, approximateEquals, copySgn, round: roundHalfEven,
  acoshb: Math.acosh, asinhb: Math.asinh, atanhb: Math.atanh, logBinary: Math.log2, cubeRoot: Math.cbrt, atan2: Math.atan2,
  min: (a: number, b: number) => (a < b ? a : b), max: (a: number, b: number) => (a > b ? a : b),
  linearInterp: lerpOf, divideByInt: (v: number, x: number) => v / x,
};
