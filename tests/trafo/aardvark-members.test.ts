// Members mirrored from Aardvark.Base that its fixtures (tests/mirror) have no sample call for, the constructor
// forms that existed before the mirror, and the operators as written in source (through the operator transform).
import { describe, expect, it } from "vitest";
import {
  V2d, V3d, V4d, M22d, M33d, M34d, M44d, Rot2d, Rot3d, Rot3f,
  Shift2d, Shift3d, Scale2d, Scale3d, Euclidean2d, Euclidean3d, Similarity2d, Similarity3d, Affine2d, Affine3d, Trafo2d, Trafo3d,
} from "../../src/index.js";

const rot = Rot3d.rotation(new V3d(0, 0, 1), 0.7);
const close = (a: ArrayLike<number>, b: ArrayLike<number>) => { expect(a.length).toBe(b.length); for (let i = 0; i < a.length; i++) expect(a[i]).toBeCloseTo(b[i]!, 12); };

describe("constructor forms from before the mirror still work", () => {
  it("Shift, Scale from a vector and without arguments", () => {
    expect(new Shift3d(new V3d(1, 2, 3)).offset.toArray()).toEqual([1, 2, 3]);
    expect(new Shift3d().offset.toArray()).toEqual([0, 0, 0]);
    expect(new Scale3d().scale.toArray()).toEqual([1, 1, 1]);
    expect(new Scale2d(new V2d(2, 3)).scale.toArray()).toEqual([2, 3]);
    expect(new Scale3d(2).scale.toArray()).toEqual([2, 2, 2]);
  });
  it("Similarity (euclidean, scale) and Aardvark's (scale, euclidean)", () => {
    const e = new Euclidean3d(rot, new V3d(1, 2, 3));
    expect(new Similarity3d(e, 2).scale).toBe(2);
    expect(new Similarity3d(2, e).scale).toBe(2);
    expect(new Similarity3d(2, rot, 1, 2, 3).trans.toArray()).toEqual([1, 2, 3]);
    expect(new Similarity3d().scale).toBe(1);
    expect(new Similarity2d(new Euclidean2d(new Rot2d(0.3), new V2d(1, 2)), 3).scale).toBe(3);
  });
  it("Rot3 from parts, a vector part, an array, the other precision", () => {
    expect(new Rot3d().toArray()).toEqual([1, 0, 0, 0]);
    expect(new Rot3d(0.5, new V3d(1, 2, 3)).toArray()).toEqual([0.5, 1, 2, 3]);
    expect(new Rot3d([9, 0.5, 1, 2, 3], 1).toArray()).toEqual([0.5, 1, 2, 3]);
    expect(new Rot3d(new Rot3f(1, 0, 0, 0)).toArray()).toEqual([1, 0, 0, 0]);
    expect(rot.toRot3f().w).toBeCloseTo(rot.w, 6);
  });
  it("Trafo from the other transformations", () => {
    const e = new Euclidean3d(rot, new V3d(1, 2, 3));
    const t = new Trafo3d(e);
    close(t.forward.mul(t.backward)._data, M44d.identity._data);
    close(new Trafo3d(rot).forward._data, rot.toMatrixHomogeneous()._data);
    close(new Trafo2d(new Shift2d(1, 2)).backward._data, [1, 0, -1, 0, 1, -2, 0, 0, 1]);
    expect(new Trafo3d().forward.equals(M44d.identity)).toBe(true);
  });
});

describe("conversions without a sample call in the fixtures", () => {
  const e = new Euclidean3d(rot, new V3d(1, 2, 3));
  it("from homogeneous matrices, affine and trafo", () => {
    expect(Euclidean3d.fromM44d(e.toMatrix()).approximateEquals(e, 1e-12)).toBe(true);
    expect(Euclidean3d.fromAffine3d(Affine3d.fromM44d(e.toMatrix())).approximateEquals(e, 1e-12)).toBe(true);
    expect(Euclidean3d.fromTrafo3d(new Trafo3d(e)).approximateEquals(e, 1e-12)).toBe(true);
    expect(Rot3d.fromM44d(rot.toMatrixHomogeneous()).approximateEquals(rot, 1e-12)).toBe(true);
    expect(Rot3d.fromEuclidean3d(new Euclidean3d(rot)).approximateEquals(rot)).toBe(true);
    expect(Rot3d.fromSimilarity3d(new Similarity3d(1, rot, new V3d(0, 0, 0))).approximateEquals(rot)).toBe(true);
    expect(Rot3d.fromAffine3d(new Affine3d(rot.toMatrix())).approximateEquals(rot, 1e-12)).toBe(true);
    expect(Rot3d.fromTrafo3d(new Trafo3d(rot)).approximateEquals(rot, 1e-12)).toBe(true);
    expect(Rot3d.fromFrame(new V3d(0, 1, 0), new V3d(-1, 0, 0), new V3d(0, 0, 1)).approximateEquals(Rot3d.rotationZ(Math.PI / 2), 1e-12)).toBe(true);
    expect(() => Rot3d.fromEuclidean3d(e)).toThrow();
    expect(() => Rot3d.fromM44d(e.toMatrix())).toThrow();
  });
  it("Shift and Scale", () => {
    expect(Shift3d.fromM44d(M44d.translation(new V3d(1, 2, 3))).v.toArray()).toEqual([1, 2, 3]);
    expect(Shift3d.fromAffine3d(new Affine3d(M33d.identity, 1, 2, 3)).v.toArray()).toEqual([1, 2, 3]);
    expect(Shift3d.fromTrafo3d(Trafo3d.translation(1, 2, 3)).v.toArray()).toEqual([1, 2, 3]);
    expect(Shift2d.fromM33d(M33d.translation(4, 5)).v.toArray()).toEqual([4, 5]);
    expect(() => Shift3d.fromM44d(rot.toMatrixHomogeneous())).toThrow();
    expect(Scale3d.fromM44d(M44d.scaling(2, 3, 4)).v.toArray()).toEqual([2, 3, 4]);
    expect(Scale3d.fromAffine3d(Affine3d.scale(2, 3, 4)).v.toArray()).toEqual([2, 3, 4]);
    expect(Scale3d.fromTrafo3d(Trafo3d.scale(2)).v.toArray()).toEqual([2, 2, 2]);
    expect(Scale3d.fromSimilarity3d(new Similarity3d(3)).v.toArray()).toEqual([3, 3, 3]);
    expect(Scale2d.fromM33d(M33d.scaling(2, 3)).v.toArray()).toEqual([2, 3]);
    expect(() => Scale3d.fromM44d(M44d.translation(new V3d(1, 2, 3)))).toThrow();
  });
  it("2D", () => {
    const r = new Rot2d(0.4), e2 = new Euclidean2d(r, new V2d(1, 2)), s2 = new Similarity2d(2, e2);
    expect(Rot2d.fromEuclidean2d(new Euclidean2d(r)).angle).toBe(0.4);
    expect(Rot2d.fromSimilarity2d(new Similarity2d(1, new Euclidean2d(r))).angle).toBe(0.4);
    expect(Rot2d.fromAffine2d(new Affine2d(r.toMatrix())).angle).toBeCloseTo(0.4, 12);
    expect(Rot2d.fromTrafo2d(new Trafo2d(r)).angle).toBeCloseTo(0.4, 12);
    expect(Similarity2d.fromM33d(s2.toMatrix()).approximateEquals(s2, 1e-12)).toBe(true);
    expect(Similarity2d.fromM23d(Similarity2d["*"](s2, M22d.identity)).approximateEquals(s2, 1e-12)).toBe(true);
    expect(Similarity2d.fromAffine2d(Affine2d.fromM33d(s2.toMatrix())).approximateEquals(s2, 1e-12)).toBe(true);
  });
});

describe("operators as written", () => {
  it("a transformation times one of another class, a matrix, a number", () => {
    const shift = new Shift3d(1, 2, 3), scale = new Scale3d(2, 3, 4), p = new V3d(1, 1, 1);
    const e: Euclidean3d = rot * shift;
    expect(e.transformPos(p).approxEqual(rot.transform(shift.transform(p)), 1e-12)).toBe(true);
    const a: Affine3d = shift * scale;
    expect(a.transformPos(p).toArray()).toEqual([3, 5, 7]);
    const m: M34d = shift * M33d.identity;
    expect(Array.from(m._data)).toEqual([1, 0, 0, 1, 0, 1, 0, 2, 0, 0, 1, 3]);
    const h: M44d = M44d.identity * scale;
    expect(h.equals(M44d.scaling(2, 3, 4))).toBe(true);
    const twice: Shift3d = shift * 2;
    expect(twice.v.toArray()).toEqual([2, 4, 6]);
    const half: Scale3d = scale / 2;
    expect(half.v.toArray()).toEqual([1, 1.5, 2]);
    const hom: V4d = e * new V4d(1, 1, 1, 1);
    expect(hom.w).toBe(1);
    expect(shift == new Shift3d(1, 2, 3)).toBe(true);
    expect(rot != Rot3d.identity).toBe(true);
  });
});
