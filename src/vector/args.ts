// What Aardvark.Base's vector constructors accept beyond the components themselves, brought to n numbers:
// one value for every component; smaller vectors and numbers in a row (V3d(xy, z)); another vector of any kind (a
// longer one gives its first components, a shorter one is filled with 0); an array, or an array and the index to
// start at. Each vector class's constructor calls this when it is not given its plain components.

/** Something a vector constructor takes. */
export type VectorArg = number | bigint | ArrayLike<number> | { readonly _data: ArrayLike<number> | ArrayLike<bigint> };

export function vectorArgs(n: number, args: ArrayLike<unknown>, integer: boolean): number[] {
  const out: number[] = [];
  const first = args[0];
  const plain = (a: unknown): a is ArrayLike<number> => Array.isArray(a) || ArrayBuffer.isView(a);
  if (plain(first) && (args.length === 1 || (args.length === 2 && typeof args[1] === "number"))) {
    const start = args.length === 2 ? (args[1] as number) : 0;
    for (let i = 0; i < n; i++) out.push(Number(first[start + i]));
  } else if (args.length === 1 && typeof first === "number") {
    for (let i = 0; i < n; i++) out.push(first);
  } else {
    for (let k = 0; k < args.length; k++) {
      const a = args[k] as VectorArg;
      if (typeof a === "number") out.push(a);
      else if (typeof a === "bigint") out.push(Number(a));
      else {
        const data = (a as { _data?: ArrayLike<number> })._data ?? (a as ArrayLike<number>);
        for (let i = 0; i < data.length; i++) out.push(Number(data[i]));
      }
    }
  }
  while (out.length < n) out.push(0);
  out.length = n;
  // A cast to an integer type drops the fraction.
  if (integer) for (let i = 0; i < n; i++) out[i] = Math.trunc(out[i]!);
  return out;
}

/** vectorArgs for a vector of 64-bit whole numbers: the same forms, the components as bigint (a number loses its fraction). */
export function longArgs(n: number, args: ArrayLike<unknown>): bigint[] {
  const I64_MIN = -(2n ** 63n);
  const big = (x: unknown): bigint => {
    if (typeof x === "bigint") return x;
    const v = Number(x);
    return Number.isFinite(v) ? BigInt(Math.trunc(v)) : I64_MIN;
  };
  const out: bigint[] = [];
  const first = args[0];
  const plain = (a: unknown): a is ArrayLike<unknown> => Array.isArray(a) || ArrayBuffer.isView(a);
  if (plain(first) && (args.length === 1 || (args.length === 2 && typeof args[1] === "number"))) {
    const start = args.length === 2 ? (args[1] as number) : 0;
    for (let i = 0; i < n; i++) out.push(big(first[start + i]));
  } else if (args.length === 1 && (typeof first === "number" || typeof first === "bigint")) {
    for (let i = 0; i < n; i++) out.push(big(first));
  } else {
    for (let k = 0; k < args.length; k++) {
      const a = args[k];
      if (typeof a === "number" || typeof a === "bigint") out.push(big(a));
      else {
        const data = (a as { _data?: ArrayLike<unknown> })._data ?? (a as ArrayLike<unknown>);
        for (let i = 0; i < data.length; i++) out.push(big(data[i]));
      }
    }
  }
  while (out.length < n) out.push(0n);
  out.length = n;
  return out;
}

/**
 * The distance of the point q to the segment from p0 to p1, or (infinite) to the line through them, in any
 * dimension: Aardvark.Base's DistanceToLine and DistanceToInfiniteLine, which compute whole-number vectors as doubles.
 */
export function lineDistance(q: ArrayLike<number | bigint>, p0: ArrayLike<number | bigint>, p1: ArrayLike<number | bigint>, infinite: boolean): number {
  const n = q.length;
  let t = 0, denom = 0, toP0 = 0, toP1 = 0;
  for (let i = 0; i < n; i++) {
    const a = Number(p0[i]), d = Number(p1[i]) - a, w = Number(q[i]) - a, e = Number(q[i]) - Number(p1[i]);
    t += w * d; denom += d * d; toP0 += w * w; toP1 += e * e;
  }
  if (!infinite) {
    if (t <= 0) return Math.sqrt(toP0);
    if (t >= denom) return Math.sqrt(toP1);
  }
  t /= denom;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const a = Number(p0[i]), r = Number(q[i]) - a - t * (Number(p1[i]) - a);
    sum += r * r;
  }
  return Math.sqrt(sum);
}

/** A component of a vector, or the number itself: what a member applied per component takes from an argument. */
export function comp(a: unknown, i: number): any {
  return a !== null && typeof a === "object" && "_data" in (a as object) ? (a as { _data: ArrayLike<number> })._data[i] : a;
}
