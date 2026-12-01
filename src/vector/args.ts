// What Aardvark.Base's vector constructors accept beyond the components themselves, brought to n numbers:
// one value for every component; smaller vectors and numbers in a row (V3d(xy, z)); another vector of any kind (a
// longer one gives its first components, a shorter one is filled with 0); an array, or an array and the index to
// start at. Each vector class's constructor calls this when it is not given its plain components.

/** Something a vector constructor takes. */
export type VectorArg = number | ArrayLike<number> | { readonly _data: ArrayLike<number> };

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

/** A component of a vector, or the number itself: what a member applied per component takes from an argument. */
export function comp(a: unknown, i: number): any {
  return a !== null && typeof a === "object" && "_data" in (a as object) ? (a as { _data: ArrayLike<number> })._data[i] : a;
}
