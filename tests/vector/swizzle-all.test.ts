// Every swizzle Aardvark.Base has, on every vector class: components in any order, repeated, and with the constants
// O (0), I (1), N (-1) and P (1). The names follow Aardvark.Base's rule (tools/mirror/gen-vectors.mjs states it; it was
// checked against Aardvark.Base's surface); here each one is read and compared with what its letters say.
import { describe, expect, it } from "vitest";
import * as W from "../../src/index.js";

const lib = W as unknown as Record<string, any>;
const constant: Record<string, number> = { O: 0, I: 1, N: -1, P: 1 };
const words = (letters: string, length: number): string[] => (length === 0 ? [""] : words(letters, length - 1).flatMap((w) => [...letters].map((l) => w + l)));

describe("swizzles", () => {
  for (const kind of ["d", "f", "i", "ui"]) for (const n of [2, 3, 4]) {
    const name = `V${n}${kind}`;
    it(name, () => {
      const C = lib[name], own = "XYZW".slice(0, n), signed = kind !== "ui";
      const v = new C(...[3, 5, 7, 11].slice(0, n));
      const value = (l: string) => constant[l] ?? [3, 5, 7, 11][own.indexOf(l)]!;
      let count = 0;
      for (let length = 2; length <= 4; length++) {
        const names = new Set(words(own + "OI", length).filter((w) => [...w].some((l) => own.includes(l))));
        if (signed) for (const w of words(own + "NOP", length)) if (w.includes("N") && [...w].some((l) => own.includes(l))) names.add(w);
        for (const w of names) {
          const got = v[w === "POWN" ? w : w.toLowerCase()];
          expect(got, `${name}.${w}`).toBeInstanceOf(lib[`V${length}${kind}`]);
          expect(Array.from(got._data as ArrayLike<number>), `${name}.${w}`).toEqual([...w].map(value));
          count++;
        }
      }
      const constants = new Set(words("OI", n));
      if (signed) for (const w of words("NOP", n)) if (w.includes("N")) constants.add(w);
      for (const w of constants) expect(Array.from(C[w.toLowerCase()]._data as ArrayLike<number>), `${name}.${w}`).toEqual([...w].map(value));
      // V2: 658 with the signed constants, V3: 1431, V4: 2676 (Aardvark.Base's counts); unsigned 308, 747, 1520.
      expect(count).toBe(signed ? [658, 1431, 2676][n - 2] : [308, 747, 1520][n - 2]);
    });
  }
});
