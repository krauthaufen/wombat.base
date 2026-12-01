import { describe, it, expect } from "vitest";
import { V2f, V3f, V4f, V2d, V3d, V4d, V3i, V4i } from "../../src/index.js";

// What shader and application code writes all the time must type-check, not only run.
describe("vector constructors take vectors and numbers in a row", () => {
  it("V4 from V3 and a number, V3 from V2 and a number", () => {
    expect(new V4f(new V3f(1, 2, 3), 0).w).toBe(0);
    expect(new V4d(new V3d(1, 2, 3), 1).z).toBe(3);
    expect(new V4f(new V2f(1, 2), 3, 4).z).toBe(3);
    expect(new V3d(new V2d(1, 2), 3).z).toBe(3);
    expect(new V3f(1, new V2f(2, 3)).z).toBe(3);
    expect(new V4i(new V3i(1, 2, 3), 4).w).toBe(4);
    expect(new V3d(new V3f(1, 2, 3)).y).toBe(2);
  });
});
