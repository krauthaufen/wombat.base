import { describe, it, expect } from "vitest";
import { V2l, V3l, V4l, V3d, V3f, V3i, Cell, Cell2d } from "../../src/index.js";
import * as F from "../../src/fun.js";

describe("V2l, V3l, V4l — 64-bit whole numbers as bigints", () => {
  it("takes bigints and numbers; a number loses its fraction", () => {
    expect(new V3l(1n, 2.9, -2.9).toArray()).toEqual([1n, 2n, -2n]);
    expect(new V3l(7).toArray()).toEqual([7n, 7n, 7n]);
    expect(new V3l(new V2l(1, 2), 3n).toArray()).toEqual([1n, 2n, 3n]);
    expect(new V3l([4, 5, 6, 7], 1).toArray()).toEqual([5n, 6n, 7n]);
    expect(new V4l(new V3d(1.5, -2.5, 3)).toArray()).toEqual([1n, -2n, 3n, 0n]);
  });

  it("keeps what a double cannot hold", () => {
    const big = 9007199254740993n; // 2^53 + 1
    const v = new V3l(big, -big, 1n);
    expect(v.x).toBe(big);
    expect(new V3l(v).y).toBe(-big);
    expect(v.add(1).x).toBe(big + 1n);
    expect(V3l["+"](1n, v).x).toBe(big + 1n);
  });

  it("wraps at 64 bits", () => {
    expect(V3l.maxValue.add(1).x).toBe(-(2n ** 63n));
    expect(new V3l(2n ** 62n).mul(4).x).toBe(0n);
    expect(new V3l(1).shiftLeft(64).x).toBe(1n);
  });

  it("divides towards zero", () => {
    expect(new V3l(7, -7, 1).div(2).toArray()).toEqual([3n, -3n, 0n]);
    expect(new V3l(7, -7, 1).mod(2).toArray()).toEqual([1n, -1n, 1n]);
  });

  it("dot, lengths, swizzles", () => {
    const v = new V3l(1, 2, -3);
    expect(v.dot(new V3l(4, 5, 6))).toBe(-4n);
    expect(v.lengthSquared()).toBe(14n);
    expect(v.length()).toBeCloseTo(Math.sqrt(14), 12);
    expect(v.zyx.toArray()).toEqual([-3n, 2n, 1n]);
    expect(v.xyi.toArray()).toEqual([1n, 2n, 1n]);
    expect(v.xy).toBeInstanceOf(V2l);
  });

  it("equals a vector, or a number that every component equals", () => {
    expect(new V3l(1, 2, 3).equals(new V3l(1n, 2n, 3n))).toBe(true);
    expect(new V3l(2).equals(2)).toBe(true);
    expect(new V3l(2).equals(2n)).toBe(true);
    expect(new V3l(1, 2, 2).equals(2)).toBe(false);
  });

  it("converts to and from the other vectors", () => {
    expect(new V3l(1, 2, 3).toV3d()).toBeInstanceOf(V3d);
    expect(new V3l(1, 2, 3).toV3f().toArray()).toEqual([1, 2, 3]);
    expect(new V3l(2n ** 32n + 5n, 2, 3).toV3i().toArray()).toEqual([5, 2, 3]);
    expect(new V3d(1.7, -1.7, 2).toV3l().toArray()).toEqual([1n, -1n, 2n]);
    expect(new V3d(1.7, -1.7, 2).toFloorV3l().toArray()).toEqual([1n, -2n, 2n]);
    expect(new V3i(1, 2, 3).toV3l()).toBeInstanceOf(V3l);
    expect(new V3f(new V3l(1, 2, 3)).toArray()).toEqual([1, 2, 3]);
    expect(new V3d(1, 0, 0.5).floatToBits().floatFromBits().toArray()).toEqual([1, 0, 0.5]);
  });

  it("a cell's coordinates are a V3l", () => {
    expect(new Cell(1, -2, 3, 2).xyz.toArray()).toEqual([1n, -2n, 3n]);
    expect(new Cell(new V3l(1, -2, 3), 2).equals(new Cell(1, -2, 3, 2))).toBe(true);
    expect(new Cell2d(1, -2, 2).xy.toArray()).toEqual([1n, -2n]);
    expect(new Cell2d(new V2l(1, -2), 2).equals(new Cell2d(1, -2, 2))).toBe(true);
  });
});

describe("Pown as Aardvark.Base", () => {
  it("squares by halves and wraps whole numbers", () => {
    expect(F.pown(1.5, 7)).toBeCloseTo(Math.pow(1.5, 7), 12);
    expect(F.pownInt(3, 5)).toBe(243);
    expect(F.pownInt(65536, 2)).toBe(0);
    expect(F.pownLong(3n, 39n)).toBe(3n ** 39n);
    expect(F.pownLong(3n, 40n)).toBe(BigInt.asIntN(64, 3n ** 40n));
  });
  it("answers for a negative exponent as its recursion does", () => {
    expect(F.pown(4, -1)).toBe(4);
    expect(F.pown(2, -3)).toBe(8);
    expect(new V3i(3, -1, 2).pown(new V3i(0, 0, 0)).toArray()).toEqual([1, 1, 1]);
  });
});
