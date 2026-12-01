// Rot3f — unit quaternion in (W, X, Y, Z) storage order, float32.
//
// Backed by a `Float32Array` of length 4. See rot3d.ts for the
// long-form rationale; this file is the f32 mirror.

import { combineHash, hashNumber } from "../internal/hash.js";
import { V3f } from "../vector/v3f.js";
import { M33f } from "../matrix/m33f.js";
import { M44f } from "../matrix/m44f.js";

export type { EulerOrder } from "./rot3d.js";
import type { EulerOrder } from "./rot3d.js";
// <generated imports>
import { M34f } from "../matrix/m34f.js";
import { Rot3d } from "../rotation/rot3d.js";
import { Euclidean3f } from "../trafo/euclidean3f.js";
import { Similarity3f } from "../trafo/similarity3f.js";
import { Affine3f } from "../trafo/affine3f.js";
import { Scale3f } from "../trafo/scale3f.js";
import { Shift3f } from "../trafo/shift3f.js";
import { Trafo3f } from "../trafo/trafo3f.js";
// </generated imports>

const F32_BYTES = 4;
const COMPONENT_COUNT = 4;
const BYTES = COMPONENT_COUNT * F32_BYTES;

function axisQuat(axis: 0 | 1 | 2, rad: number): [number, number, number, number] {
  const h = rad * 0.5;
  const c = Math.cos(h), s = Math.sin(h);
  if (axis === 0) return [c, s, 0, 0];
  if (axis === 1) return [c, 0, s, 0];
  return [c, 0, 0, s];
}

function qMul(
  aw: number, ax: number, ay: number, az: number,
  bw: number, bx: number, by: number, bz: number,
): [number, number, number, number] {
  return [
    aw * bw - ax * bx - ay * by - az * bz,
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
  ];
}

/** Constant<T>.PositiveTinyValue of Aardvark.Base. */
const TINY = 4.76837158203125e-7;

const AXIS_INDEX: Record<string, 0 | 1 | 2> = { x: 0, y: 1, z: 2 };

export class Rot3f {
  static readonly __aardworxMathBrand: "Rot3f" = "Rot3f";

  /** @internal storage = [W, X, Y, Z] */
  readonly _data: Float32Array;

  /** (w, x, y, z); (w, v); a rotation of either precision; an array [w, x, y, z], optionally from a start index. */
  constructor(w?: number, x?: number, y?: number, z?: number);
  constructor(w: number, v: V3f);
  constructor(r: Rot3f | { readonly _data: ArrayLike<number>; readonly w: number; readonly v: unknown });
  constructor(a: ArrayLike<number>, start?: number);
  constructor(a: unknown = 1, b: unknown = 0, c: number = 0, d: number = 0) {
    this._data = new Float32Array(4);
    if (typeof a === "number") {
      this._data[0] = a;
      if (typeof b === "number") { this._data[1] = b; this._data[2] = c; this._data[3] = d; }
      else { const v = b as V3f; this._data[1] = v.x; this._data[2] = v.y; this._data[3] = v.z; }
    } else {
      // Another rotation (its storage is [w, x, y, z]) or a plain array, read from the start index.
      const src = (a as { _data?: ArrayLike<number> })._data ?? (a as ArrayLike<number>);
      const start = typeof b === "number" && (a as { _data?: unknown })._data === undefined ? b : 0;
      for (let i = 0; i < 4; i++) this._data[i] = src[start + i]!;
    }
  }

  static viewOnto(buffer: ArrayBufferLike, byteOffset: number): Rot3f {
    const r = Object.create(Rot3f.prototype) as { _data: Float32Array };
    r._data = new Float32Array(buffer, byteOffset, COMPONENT_COUNT);
    return r as Rot3f;
  }

  static readonly componentCount = COMPONENT_COUNT;
  static readonly byteSize = BYTES;

  // ---------- component access ----------

  get w(): number { return this._data[0]!; }
  set w(v: number) { this._data[0] = v; }
  get x(): number { return this._data[1]!; }
  set x(v: number) { this._data[1] = v; }
  get y(): number { return this._data[2]!; }
  set y(v: number) { this._data[2] = v; }
  get z(): number { return this._data[3]!; }
  set z(v: number) { this._data[3] = v; }

  // ---------- factories ----------

  static readonly identity: Rot3f = new Rot3f(1, 0, 0, 0);

  static fromAxisAngle(axis: V3f, rad: number): Rot3f {
    let ax = axis._data[0]!, ay = axis._data[1]!, az = axis._data[2]!;
    const len = Math.sqrt(ax * ax + ay * ay + az * az);
    if (len === 0) return new Rot3f(1, 0, 0, 0);
    ax /= len; ay /= len; az /= len;
    const h = rad * 0.5;
    const s = Math.sin(h);
    return new Rot3f(Math.cos(h), ax * s, ay * s, az * s);
  }

  /** Rotation by the angle around the axis, which must be normalized (as in Aardvark.Base; `fromAxisAngle` normalizes). */
  static rotation(normalizedAxis: V3f, rad: number): Rot3f {
    const h = rad / 2, s = Math.sin(h);
    return new Rot3f(Math.cos(h), normalizedAxis.x * s, normalizedAxis.y * s, normalizedAxis.z * s);
  }
  /** Axis must be normalized; angle in degrees. */
  static rotationInDegrees(normalizedAxis: V3f, deg: number): Rot3f {
    return Rot3f.rotation(normalizedAxis, deg * (Math.PI / 180));
  }
  /** The rotation taking one normalized direction into another (as in Aardvark.Base; `fromTwoVectors` normalizes). */
  static rotateInto(from: V3f, into: V3f): Rot3f {
    const d = from.x * into.x + from.y * into.y + from.z * into.z;
    if (Math.abs(d + 1) <= TINY) {
      // Opposite directions: half a turn around a normal of `from` (its cross product with the axis of its smallest component).
      const ax = Math.abs(from.x), ay = Math.abs(from.y), az = Math.abs(from.z);
      const k = ax < ay ? (ax < az ? 0 : 2) : (ay < az ? 1 : 2);
      const ux = k === 0 ? 1 : 0, uy = k === 1 ? 1 : 0, uz = k === 2 ? 1 : 0;
      const nx = from.y * uz - from.z * uy, ny = from.z * ux - from.x * uz, nz = from.x * uy - from.y * ux;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
      return new Rot3f(0, nx / l, ny / l, nz / l);
    }
    const w = d + 1, x = from.y * into.z - from.z * into.y, y = from.z * into.x - from.x * into.z, z = from.x * into.y - from.y * into.x;
    const n = Math.sqrt(w * w + x * x + y * y + z * z);
    return n > 0 ? new Rot3f(w / n, x / n, y / n, z / n) : new Rot3f(w, x, y, z);
  }

  static rotationX(rad: number): Rot3f {
    const h = rad * 0.5;
    return new Rot3f(Math.cos(h), Math.sin(h), 0, 0);
  }
  static rotationXInDegrees(deg: number): Rot3f { return Rot3f.rotationX(deg * (Math.PI / 180)); }
  static rotationY(rad: number): Rot3f {
    const h = rad * 0.5;
    return new Rot3f(Math.cos(h), 0, Math.sin(h), 0);
  }
  static rotationYInDegrees(deg: number): Rot3f { return Rot3f.rotationY(deg * (Math.PI / 180)); }
  static rotationZ(rad: number): Rot3f {
    const h = rad * 0.5;
    return new Rot3f(Math.cos(h), 0, 0, Math.sin(h));
  }
  static rotationZInDegrees(deg: number): Rot3f { return Rot3f.rotationZ(deg * (Math.PI / 180)); }

  static fromEuler(roll: number, pitch: number, yaw: number, order: EulerOrder = "xyz"): Rot3f {
    const a0 = AXIS_INDEX[order[0]!]!;
    const a1 = AXIS_INDEX[order[1]!]!;
    const a2 = AXIS_INDEX[order[2]!]!;
    const [w0, x0, y0, z0] = axisQuat(a0, roll);
    const [w1, x1, y1, z1] = axisQuat(a1, pitch);
    const [w2, x2, y2, z2] = axisQuat(a2, yaw);
    const [w01, x01, y01, z01] = qMul(w0, x0, y0, z0, w1, x1, y1, z1);
    const [w, x, y, z] = qMul(w01, x01, y01, z01, w2, x2, y2, z2);
    return new Rot3f(w, x, y, z);
  }

  static fromYawPitchRoll(yaw: number, pitch: number, roll: number): Rot3f {
    return Rot3f.fromEuler(yaw, pitch, roll, "yxz");
  }

  static fromMatrix(m: M33f): Rot3f {
    const d = m._data;
    const m00 = d[0]!, m01 = d[1]!, m02 = d[2]!;
    const m10 = d[3]!, m11 = d[4]!, m12 = d[5]!;
    const m20 = d[6]!, m21 = d[7]!, m22 = d[8]!;
    const trace = m00 + m11 + m22;
    let w: number, x: number, y: number, z: number;
    if (trace > 0) {
      const s = Math.sqrt(trace + 1) * 2;
      w = 0.25 * s;
      x = (m21 - m12) / s;
      y = (m02 - m20) / s;
      z = (m10 - m01) / s;
    } else if (m00 > m11 && m00 > m22) {
      const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
      w = (m21 - m12) / s;
      x = 0.25 * s;
      y = (m01 + m10) / s;
      z = (m02 + m20) / s;
    } else if (m11 > m22) {
      const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
      w = (m02 - m20) / s;
      x = (m01 + m10) / s;
      y = 0.25 * s;
      z = (m12 + m21) / s;
    } else {
      const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
      w = (m10 - m01) / s;
      x = (m02 + m20) / s;
      y = (m12 + m21) / s;
      z = 0.25 * s;
    }
    return new Rot3f(w, x, y, z);
  }

  static fromTwoVectors(from: V3f, to: V3f): Rot3f {
    let fx = from._data[0]!, fy = from._data[1]!, fz = from._data[2]!;
    let tx = to._data[0]!, ty = to._data[1]!, tz = to._data[2]!;
    const fl = Math.sqrt(fx * fx + fy * fy + fz * fz);
    const tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
    if (fl === 0 || tl === 0) return new Rot3f(1, 0, 0, 0);
    fx /= fl; fy /= fl; fz /= fl;
    tx /= tl; ty /= tl; tz /= tl;
    const dot = fx * tx + fy * ty + fz * tz;
    if (dot > 0.999999) return new Rot3f(1, 0, 0, 0);
    if (dot < -0.999999) {
      let ax: number, ay: number, az: number;
      if (Math.abs(fx) < 0.9) { ax = 1; ay = 0; az = 0; }
      else { ax = 0; ay = 1; az = 0; }
      let ox = fy * az - fz * ay;
      let oy = fz * ax - fx * az;
      let oz = fx * ay - fy * ax;
      const ol = Math.sqrt(ox * ox + oy * oy + oz * oz);
      ox /= ol; oy /= ol; oz /= ol;
      return new Rot3f(0, ox, oy, oz);
    }
    let hx = fx + tx, hy = fy + ty, hz = fz + tz;
    const hl = Math.sqrt(hx * hx + hy * hy + hz * hz);
    hx /= hl; hy /= hl; hz /= hl;
    const w = fx * hx + fy * hy + fz * hz;
    const cx = fy * hz - fz * hy;
    const cy = fz * hx - fx * hz;
    const cz = fx * hy - fy * hx;
    return new Rot3f(w, cx, cy, cz);
  }

  static copy(other: Rot3f): Rot3f {
    return new Rot3f(other._data[0]!, other._data[1]!, other._data[2]!, other._data[3]!);
  }

  // ---------- algebra ----------

  mul(other: Rot3f): Rot3f {
    const aw = this._data[0]!, ax = this._data[1]!, ay = this._data[2]!, az = this._data[3]!;
    const bw = other._data[0]!, bx = other._data[1]!, by = other._data[2]!, bz = other._data[3]!;
    return new Rot3f(
      aw * bw - ax * bx - ay * by - az * bz,
      aw * bx + ax * bw + ay * bz - az * by,
      aw * by - ax * bz + ay * bw + az * bx,
      aw * bz + ax * by - ay * bx + az * bw,
    );
  }

  conjugate(): Rot3f {
    return new Rot3f(this._data[0]!, -this._data[1]!, -this._data[2]!, -this._data[3]!);
  }

  inverse(): Rot3f {
    const w = this._data[0]!, x = this._data[1]!, y = this._data[2]!, z = this._data[3]!;
    const n2 = w * w + x * x + y * y + z * z;
    if (n2 === 0) return new Rot3f(1, 0, 0, 0);
    const inv = 1 / n2;
    return new Rot3f(w * inv, -x * inv, -y * inv, -z * inv);
  }

  lengthSquared(): number {
    const w = this._data[0]!, x = this._data[1]!, y = this._data[2]!, z = this._data[3]!;
    return w * w + x * x + y * y + z * z;
  }

  length(): number { return Math.sqrt(this.lengthSquared()); }

  normalize(): Rot3f {
    const len = this.length();
    if (len === 0) return new Rot3f(1, 0, 0, 0);
    const inv = 1 / len;
    return new Rot3f(
      this._data[0]! * inv,
      this._data[1]! * inv,
      this._data[2]! * inv,
      this._data[3]! * inv,
    );
  }

  // ---------- vector action ----------

  transform(v: V3f): V3f {
    const w = this._data[0]!, qx = this._data[1]!, qy = this._data[2]!, qz = this._data[3]!;
    const vx = v._data[0]!, vy = v._data[1]!, vz = v._data[2]!;
    const tx = 2 * (qy * vz - qz * vy);
    const ty = 2 * (qz * vx - qx * vz);
    const tz = 2 * (qx * vy - qy * vx);
    return new V3f(
      vx + w * tx + (qy * tz - qz * ty),
      vy + w * ty + (qz * tx - qx * tz),
      vz + w * tz + (qx * ty - qy * tx),
    );
  }

  // ---------- interpolation ----------

  slerp(other: Rot3f, t: number): Rot3f {
    let bw = other._data[0]!, bx = other._data[1]!, by = other._data[2]!, bz = other._data[3]!;
    const aw = this._data[0]!, ax = this._data[1]!, ay = this._data[2]!, az = this._data[3]!;
    let dot = aw * bw + ax * bx + ay * by + az * bz;
    if (dot < 0) {
      bw = -bw; bx = -bx; by = -by; bz = -bz;
      dot = -dot;
    }
    if (dot > 0.9995) {
      const w = aw + (bw - aw) * t;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t;
      const z = az + (bz - az) * t;
      const len = Math.sqrt(w * w + x * x + y * y + z * z);
      if (len === 0) return new Rot3f(1, 0, 0, 0);
      const inv = 1 / len;
      return new Rot3f(w * inv, x * inv, y * inv, z * inv);
    }
    const theta0 = Math.acos(dot);
    const theta = theta0 * t;
    const sinT0 = Math.sin(theta0);
    const sinT  = Math.sin(theta);
    const s0 = Math.cos(theta) - dot * sinT / sinT0;
    const s1 = sinT / sinT0;
    return new Rot3f(
      aw * s0 + bw * s1,
      ax * s0 + bx * s1,
      ay * s0 + by * s1,
      az * s0 + bz * s1,
    );
  }

  nlerp(other: Rot3f, t: number): Rot3f {
    let bw = other._data[0]!, bx = other._data[1]!, by = other._data[2]!, bz = other._data[3]!;
    const aw = this._data[0]!, ax = this._data[1]!, ay = this._data[2]!, az = this._data[3]!;
    if (aw * bw + ax * bx + ay * by + az * bz < 0) {
      bw = -bw; bx = -bx; by = -by; bz = -bz;
    }
    const w = aw + (bw - aw) * t;
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t;
    const z = az + (bz - az) * t;
    const len = Math.sqrt(w * w + x * x + y * y + z * z);
    if (len === 0) return new Rot3f(1, 0, 0, 0);
    const inv = 1 / len;
    return new Rot3f(w * inv, x * inv, y * inv, z * inv);
  }

  // ---------- conversions ----------

  toAxisAngle(): { axis: V3f; angle: number } {
    let w = this._data[0]!, x = this._data[1]!, y = this._data[2]!, z = this._data[3]!;
    const n = Math.sqrt(w * w + x * x + y * y + z * z);
    if (n === 0) return { axis: new V3f(1, 0, 0), angle: 0 };
    w /= n; x /= n; y /= n; z /= n;
    const cw = Math.min(1, Math.max(-1, w));
    const angle = 2 * Math.acos(cw);
    const s = Math.sqrt(1 - cw * cw);
    if (s < 1e-6) return { axis: new V3f(1, 0, 0), angle };
    return { axis: new V3f(x / s, y / s, z / s), angle };
  }

  toMatrix(): M33f {
    const w = this._data[0]!, x = this._data[1]!, y = this._data[2]!, z = this._data[3]!;
    const xx = x * x, yy = y * y, zz = z * z;
    const xy = x * y, xz = x * z, yz = y * z;
    const wx = w * x, wy = w * y, wz = w * z;
    const m = new M33f();
    const d = m._data;
    d[0] = 1 - 2 * (yy + zz);  d[1] =     2 * (xy - wz); d[2] =     2 * (xz + wy);
    d[3] =     2 * (xy + wz);  d[4] = 1 - 2 * (xx + zz); d[5] =     2 * (yz - wx);
    d[6] =     2 * (xz - wy);  d[7] =     2 * (yz + wx); d[8] = 1 - 2 * (xx + yy);
    return m;
  }

  toMatrixHomogeneous(): M44f {
    const w = this._data[0]!, x = this._data[1]!, y = this._data[2]!, z = this._data[3]!;
    const xx = x * x, yy = y * y, zz = z * z;
    const xy = x * y, xz = x * z, yz = y * z;
    const wx = w * x, wy = w * y, wz = w * z;
    const m = new M44f();
    const d = m._data;
    d[0]  = 1 - 2 * (yy + zz);  d[1]  =     2 * (xy - wz); d[2]  =     2 * (xz + wy); d[3]  = 0;
    d[4]  =     2 * (xy + wz);  d[5]  = 1 - 2 * (xx + zz); d[6]  =     2 * (yz - wx); d[7]  = 0;
    d[8]  =     2 * (xz - wy);  d[9]  =     2 * (yz + wx); d[10] = 1 - 2 * (xx + yy); d[11] = 0;
    d[12] = 0;                  d[13] = 0;                 d[14] = 0;                 d[15] = 1;
    return m;
  }

  toEuler(order: EulerOrder = "xyz"): V3f {
    const m = this.toMatrix();
    const d = m._data;
    const get = (r: number, c: number) => d[r * 3 + c]!;
    let a: number, b: number, c: number;
    switch (order) {
      case "xyz": {
        b = Math.asin(Math.min(1, Math.max(-1, get(0, 2))));
        if (Math.abs(get(0, 2)) < 0.999999) {
          a = Math.atan2(-get(1, 2), get(2, 2));
          c = Math.atan2(-get(0, 1), get(0, 0));
        } else { a = Math.atan2(get(2, 1), get(1, 1)); c = 0; }
        break;
      }
      case "xzy": {
        b = Math.asin(Math.min(1, Math.max(-1, -get(0, 1))));
        if (Math.abs(get(0, 1)) < 0.999999) {
          a = Math.atan2(get(2, 1), get(1, 1));
          c = Math.atan2(get(0, 2), get(0, 0));
        } else { a = Math.atan2(-get(1, 2), get(2, 2)); c = 0; }
        break;
      }
      case "yxz": {
        b = Math.asin(Math.min(1, Math.max(-1, -get(1, 2))));
        if (Math.abs(get(1, 2)) < 0.999999) {
          a = Math.atan2(get(0, 2), get(2, 2));
          c = Math.atan2(get(1, 0), get(1, 1));
        } else { a = Math.atan2(-get(2, 0), get(0, 0)); c = 0; }
        break;
      }
      case "yzx": {
        b = Math.asin(Math.min(1, Math.max(-1, get(1, 0))));
        if (Math.abs(get(1, 0)) < 0.999999) {
          a = Math.atan2(-get(2, 0), get(0, 0));
          c = Math.atan2(-get(1, 2), get(1, 1));
        } else { a = Math.atan2(get(0, 2), get(2, 2)); c = 0; }
        break;
      }
      case "zxy": {
        b = Math.asin(Math.min(1, Math.max(-1, get(2, 1))));
        if (Math.abs(get(2, 1)) < 0.999999) {
          a = Math.atan2(-get(0, 1), get(1, 1));
          c = Math.atan2(-get(2, 0), get(2, 2));
        } else { a = Math.atan2(get(1, 0), get(0, 0)); c = 0; }
        break;
      }
      case "zyx": {
        b = Math.asin(Math.min(1, Math.max(-1, -get(2, 0))));
        if (Math.abs(get(2, 0)) < 0.999999) {
          a = Math.atan2(get(1, 0), get(0, 0));
          c = Math.atan2(get(2, 1), get(2, 2));
        } else { a = Math.atan2(-get(0, 1), get(1, 1)); c = 0; }
        break;
      }
    }
    return new V3f(a, b, c);
  }

  // ---------- equality / hash / iter ----------

  equals(other: unknown): boolean {
    if (this === other) return true;
    if (!(other instanceof Rot3f)) return false;
    return (
      this._data[0] === other._data[0] &&
      this._data[1] === other._data[1] &&
      this._data[2] === other._data[2] &&
      this._data[3] === other._data[3]
    );
  }

  approxEqual(other: Rot3f, eps: number): boolean {
    return (
      Math.abs(this._data[0]! - other._data[0]!) <= eps &&
      Math.abs(this._data[1]! - other._data[1]!) <= eps &&
      Math.abs(this._data[2]! - other._data[2]!) <= eps &&
      Math.abs(this._data[3]! - other._data[3]!) <= eps
    );
  }

  getHashCode(): number {
    let h = hashNumber(this._data[0]!);
    h = combineHash(h, hashNumber(this._data[1]!));
    h = combineHash(h, hashNumber(this._data[2]!));
    h = combineHash(h, hashNumber(this._data[3]!));
    return h;
  }

  toString(): string {
    return `Rot3f(${this._data[0]}, ${this._data[1]}, ${this._data[2]}, ${this._data[3]})`;
  }

  /** Yields W, X, Y, Z in storage order. */
  *[Symbol.iterator](): Iterator<number> {
    yield this._data[0]!;
    yield this._data[1]!;
    yield this._data[2]!;
    yield this._data[3]!;
  }

  toArray(): [number, number, number, number] {
    return [this._data[0]!, this._data[1]!, this._data[2]!, this._data[3]!];
  }

  // ---------- alloc-free static variants ----------

  static mulInto(a: Rot3f, b: Rot3f, target: Rot3f): Rot3f {
    const aw = a._data[0]!, ax = a._data[1]!, ay = a._data[2]!, az = a._data[3]!;
    const bw = b._data[0]!, bx = b._data[1]!, by = b._data[2]!, bz = b._data[3]!;
    target._data[0] = aw * bw - ax * bx - ay * by - az * bz;
    target._data[1] = aw * bx + ax * bw + ay * bz - az * by;
    target._data[2] = aw * by - ax * bz + ay * bw + az * bx;
    target._data[3] = aw * bz + ax * by - ay * bx + az * bw;
    return target;
  }

  static inverseInto(a: Rot3f, target: Rot3f): Rot3f {
    const w = a._data[0]!, x = a._data[1]!, y = a._data[2]!, z = a._data[3]!;
    const n2 = w * w + x * x + y * y + z * z;
    const inv = n2 === 0 ? 0 : 1 / n2;
    target._data[0] =  w * inv;
    target._data[1] = -x * inv;
    target._data[2] = -y * inv;
    target._data[3] = -z * inv;
    return target;
  }

  static normalizeInto(a: Rot3f, target: Rot3f): Rot3f {
    const w = a._data[0]!, x = a._data[1]!, y = a._data[2]!, z = a._data[3]!;
    const len = Math.sqrt(w * w + x * x + y * y + z * z);
    if (len === 0) {
      target._data[0] = 1; target._data[1] = 0; target._data[2] = 0; target._data[3] = 0;
      return target;
    }
    const inv = 1 / len;
    target._data[0] = w * inv;
    target._data[1] = x * inv;
    target._data[2] = y * inv;
    target._data[3] = z * inv;
    return target;
  }

  static transformInto(q: Rot3f, v: V3f, target: V3f): V3f {
    const w = q._data[0]!, qx = q._data[1]!, qy = q._data[2]!, qz = q._data[3]!;
    const vx = v._data[0]!, vy = v._data[1]!, vz = v._data[2]!;
    const tx = 2 * (qy * vz - qz * vy);
    const ty = 2 * (qz * vx - qx * vz);
    const tz = 2 * (qx * vy - qy * vx);
    const rx = vx + w * tx + (qy * tz - qz * ty);
    const ry = vy + w * ty + (qz * tx - qx * tz);
    const rz = vz + w * tz + (qx * ty - qy * tx);
    target._data[0] = rx; target._data[1] = ry; target._data[2] = rz;
    return target;
  }

  static copyInto(from: Rot3f, target: Rot3f): Rot3f {
    target._data[0] = from._data[0]!;
    target._data[1] = from._data[1]!;
    target._data[2] = from._data[2]!;
    target._data[3] = from._data[3]!;
    return target;
  }
  // <generated by tools/mirror/gen-rotations.mjs: do not edit>
  get v(): V3f { return new V3f(this._data[1]!, this._data[2]!, this._data[3]!); }
  set v(value: V3f) { this._data[1] = value.x; this._data[2] = value.y; this._data[3] = value.z; }
  get normSquared(): number { const d = this._data; return d[0]! * d[0]! + d[1]! * d[1]! + d[2]! * d[2]! + d[3]! * d[3]!; }
  get norm(): number { return Math.sqrt(this.normSquared); }
  /** This rotation with norm 1; unchanged when its norm is 0. */
  get normalized(): Rot3f { const n = this.norm, s = n > 0 ? 1 / n : 1, d = this._data; return new Rot3f(d[0]! * s, d[1]! * s, d[2]! * s, d[3]! * s); }
  static neg(q: Rot3f): Rot3f { return new Rot3f(-q._data[0]!, -q._data[1]!, -q._data[2]!, -q._data[3]!); }
  /** The negated quaternion: the same rotation. */
  static "-"(q: Rot3f): Rot3f { return new Rot3f(-q._data[0]!, -q._data[1]!, -q._data[2]!, -q._data[3]!); }
  /** Equal as rotations: their distance is 0 (q and -q are the same rotation). */
  static "=="(a: Rot3f, b: Rot3f): boolean { return a.distance(b) === 0; }
  static "!="(a: Rot3f, b: Rot3f): boolean { return a.distance(b) !== 0; }
  dot(o: Rot3f): number { const a = this._data, b = o._data; return a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!; }
  /** The angle between the two rotations in [0, pi], from the dot product (less accurate for small angles). */
  distanceFast(o: Rot3f): number { const d = this.dot(o); return 2 * Math.acos(Math.min(1, Math.max(-1, d < 0 ? -d : d))); }
  /** The angle between the two rotations in [0, pi]. */
  distance(o: Rot3f): number {
    const a = this._data, b = o._data;
    const aw = a[0]!, ax = -a[1]!, ay = -a[2]!, az = -a[3]!, bw = b[0]!, bx = b[1]!, by = b[2]!, bz = b[3]!;
    const w = aw * bw - ax * bx - ay * by - az * bz;
    const x = aw * bx + ax * bw + ay * bz - az * by, y = aw * by + ay * bw + az * bx - ax * bz, z = aw * bz + az * bw + ax * by - ay * bx;
    return 2 * Math.atan2(Math.sqrt(x * x + y * y + z * z), w < 0 ? -w : w);
  }
  approximateEquals(o: Rot3f, tolerance: number = 4.76837158203125e-7): boolean { return this.distance(o) <= tolerance; }
  /** The rotation axis scaled by the angle in radians. */
  toAngleAxis(): V3f {
    const x = this._data[1]!, y = this._data[2]!, z = this._data[3]!, sinTheta2 = x * x + y * y + z * z;
    if (!(sinTheta2 > 4.76837158203125e-7)) return new V3f(0, 0, 0);
    const sinTheta = Math.sqrt(sinTheta2), cosTheta = this._data[0]!;
    const k = 2 * (cosTheta < 0 ? Math.atan2(-sinTheta, -cosTheta) : Math.atan2(sinTheta, cosTheta)) / sinTheta;
    return new V3f(x * k, y * k, z * k);
  }
  /** Roll (X), pitch (Y), yaw (Z) in radians: the rotation is Z(yaw) * Y(pitch) * X(roll). */
  getEulerAngles(): V3f {
    const w = this._data[0]!, x = this._data[1]!, y = this._data[2]!, z = this._data[3]!;
    const test = w * y - x * z;
    if (test > 0.5 - 4.76837158203125e-7) return new V3f(2 * Math.atan2(x, w), Math.PI / 2, 0);
    if (test < -0.5 + 4.76837158203125e-7) return new V3f(2 * Math.atan2(x, w), -Math.PI / 2, 0);
    return new V3f(Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)), Math.asin(Math.min(1, Math.max(-1, 2 * test))), Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)));
  }
  /** The vector rotated by the inverse of this rotation. */
  invTransform(v: V3f): V3f {
    const rw = this._data[0]!, rx = this._data[1]!, ry = this._data[2]!, rz = this._data[3]!;
    const w = rx * v.x + ry * v.y + rz * v.z;
    const x = rw * v.x - ry * v.z + rz * v.y, y = rw * v.y - rz * v.x + rx * v.z, z = rw * v.z - rx * v.y + ry * v.x;
    return new V3f(w * rx + x * rw + y * rz - z * ry, w * ry + y * rw + z * rx - x * rz, w * rz + z * rw + x * ry - y * rx);
  }
  /** Spherical linear interpolation along the shorter arc. */
  slerpShortest(q2: Rot3f, t: number): Rot3f {
    const a = this._data;
    let b: ArrayLike<number> = q2._data;
    let cosomega = this.dot(q2);
    if (cosomega < 0) { cosomega = -cosomega; b = [-b[0]!, -b[1]!, -b[2]!, -b[3]!]; }
    if (cosomega >= 1) return new Rot3f(a[0]!, a[1]!, a[2]!, a[3]!);
    const sinomega = Math.sqrt(1 - cosomega * cosomega);
    let s1: number, s2: number;
    if (sinomega * Number.MAX_VALUE > 1) { const omega = Math.acos(cosomega); s1 = Math.sin((1 - t) * omega) / sinomega; s2 = Math.sin(t * omega) / sinomega; }
    else if (cosomega > 0) { s1 = 1 - t; s2 = t; }
    else { b = [a[3]!, -a[2]!, a[1]!, -a[0]!]; s1 = Math.sin((0.5 - t) * Math.PI); s2 = Math.sin(t * Math.PI); }
    return new Rot3f(s1 * a[0]! + s2 * b[0]!, s1 * a[1]! + s2 * b[1]!, s1 * a[2]! + s2 * b[2]!, s1 * a[3]! + s2 * b[3]!);
  }
  /** The rotation whose matrix has the given (orthonormal) columns. */
  static fromFrame(x: V3f, y: V3f, z: V3f): Rot3f { return Rot3f.fromM33f(M33f.fromArray([x.x, y.x, z.x, x.y, y.y, z.y, x.z, y.z, z.z])); }
  /** From a rotation axis scaled by the angle in radians. */
  static fromAngleAxis(angleAxis: V3f): Rot3f {
    const theta2 = angleAxis.x * angleAxis.x + angleAxis.y * angleAxis.y + angleAxis.z * angleAxis.z;
    if (!(theta2 > 4.76837158203125e-7)) return new Rot3f(1, 0, 0, 0);
    const theta = Math.sqrt(theta2), k = Math.sin(theta / 2) / theta;
    return new Rot3f(Math.cos(theta / 2), k * angleAxis.x, k * angleAxis.y, k * angleAxis.z);
  }
  /** From an orthonormal matrix; throws when it is not orthonormal within epsilon. */
  static fromM33f(m: M33f, epsilon: number = 1e-6): Rot3f {
    const d = m._data;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const e = d[i * 3]! * d[j * 3]! + d[i * 3 + 1]! * d[j * 3 + 1]! + d[i * 3 + 2]! * d[j * 3 + 2]!;
      if (!(Math.abs(e - (i === j ? 1 : 0)) <= epsilon)) throw new Error("Matrix is not orthonormal.");
    }
    const m00 = d[0]!, m01 = d[1]!, m02 = d[2]!, m10 = d[3]!, m11 = d[4]!, m12 = d[5]!, m20 = d[6]!, m21 = d[7]!, m22 = d[8]!;
    const tr = m00 + m11 + m22;
    let w: number, x: number, y: number, z: number;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s; w = s / 4; }
    else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; x = s / 4; y = (m01 + m10) / s; z = (m02 + m20) / s; w = (m21 - m12) / s; }
    else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; x = (m01 + m10) / s; y = s / 4; z = (m12 + m21) / s; w = (m02 - m20) / s; }
    else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; x = (m02 + m20) / s; y = (m12 + m21) / s; z = s / 4; w = (m10 - m01) / s; }
    const n = Math.sqrt(w * w + x * x + y * y + z * z);
    return n > 0 ? new Rot3f(w / n, x / n, y / n, z / n) : new Rot3f(w, x, y, z);
  }
  /** From a homogeneous matrix without translation and perspective; throws otherwise. */
  static fromM44f(m: M44f, epsilon: number = 1e-5): Rot3f {
    const d = m._data;
    if (!(Math.abs(d[12]!) < epsilon && Math.abs(d[13]!) < epsilon && Math.abs(d[14]!) < epsilon)) throw new Error("Matrix contains perspective components.");
    if (!(Math.abs(d[3]!) <= epsilon && Math.abs(d[7]!) <= epsilon && Math.abs(d[11]!) <= epsilon)) throw new Error("Matrix contains translational component.");
    if (Math.abs(d[15]!) < epsilon) throw new Error("Matrix is not homogeneous.");
    const s = d[15]!;
    return Rot3f.fromM33f(M33f.fromArray([d[0]! / s, d[1]! / s, d[2]! / s, d[4]! / s, d[5]! / s, d[6]! / s, d[8]! / s, d[9]! / s, d[10]! / s]));
  }
  static fromEuclidean3f(euclidean: Euclidean3f, epsilon: number = 1e-5): Rot3f {
    const t = euclidean.trans;
    if (!(Math.abs(t.x) <= epsilon && Math.abs(t.y) <= epsilon && Math.abs(t.z) <= epsilon)) throw new Error("Euclidean transformation contains translational component");
    return euclidean.rot;
  }
  static fromSimilarity3f(similarity: Similarity3f, epsilon: number = 1e-5): Rot3f {
    if (!(Math.abs(similarity.scale - 1) <= epsilon)) throw new Error("Similarity transformation contains scaling component");
    const t = similarity.trans;
    if (!(Math.abs(t.x) <= epsilon && Math.abs(t.y) <= epsilon && Math.abs(t.z) <= epsilon)) throw new Error("Similarity transformation contains translational component");
    return similarity.rot;
  }
  static fromAffine3f(affine: Affine3f, epsilon: number = 1e-5): Rot3f { return Rot3f.fromM44f(affine.toMatrix(), epsilon); }
  static fromTrafo3f(trafo: Trafo3f, epsilon: number = 1e-5): Rot3f { return Rot3f.fromM44f(trafo.forward, epsilon); }
  /** From roll (X), pitch (Y), yaw (Z) in radians: Z(yaw) * Y(pitch) * X(roll). */
  static rotationEuler(rollPitchYaw: V3f): Rot3f;
  static rotationEuler(roll: number, pitch: number, yaw: number): Rot3f;
  static rotationEuler(a: number | V3f, b?: number, c?: number): Rot3f {
    const roll = typeof a === "number" ? a : a.x, pitch = typeof a === "number" ? b! : a.y, yaw = typeof a === "number" ? c! : a.z;
    const cr = Math.cos(roll / 2), sr = Math.sin(roll / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2), cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2);
    return new Rot3f(cy * cp * cr + sy * sp * sr, cy * cp * sr - sy * sp * cr, sy * cp * sr + cy * sp * cr, sy * cp * cr - cy * sp * sr);
  }
  static rotationEulerInDegrees(rollPitchYaw: V3f): Rot3f;
  static rotationEulerInDegrees(roll: number, pitch: number, yaw: number): Rot3f;
  static rotationEulerInDegrees(a: number | V3f, b?: number, c?: number): Rot3f {
    const k = Math.PI / 180;
    return typeof a === "number" ? Rot3f.rotationEuler(a * k, b! * k, c! * k) : Rot3f.rotationEuler(a.x * k, a.y * k, a.z * k);
  }
  toM34f(): M34f { const r = this.toMatrix()._data; return M34f.fromArray([r[0]!, r[1]!, r[2]!, 0, r[3]!, r[4]!, r[5]!, 0, r[6]!, r[7]!, r[8]!, 0]); }
  toRot3d(): Rot3d { return new Rot3d(this._data[0]!, this._data[1]!, this._data[2]!, this._data[3]!); }
  /** @internal rotation matrix (9, row-major) times a matrix with 3 or 4 rows and the given number of columns */
  static _rotMul(r: ArrayLike<number>, m: ArrayLike<number>, cols: number): number[] {
    const out = Array.from(m);
    for (let i = 0; i < 3; i++) for (let j = 0; j < cols; j++) out[i * cols + j] = r[i * 3]! * m[j]! + r[i * 3 + 1]! * m[cols + j]! + r[i * 3 + 2]! * m[2 * cols + j]!;
    return out;
  }
  /** @internal a matrix with the given number of columns times a rotation matrix (9, row-major) */
  static _mulRot(m: ArrayLike<number>, r: ArrayLike<number>, cols: number): number[] {
    const out = Array.from(m), rows = m.length / cols;
    for (let i = 0; i < rows; i++) for (let j = 0; j < 3; j++) out[i * cols + j] = m[i * cols]! * r[j]! + m[i * cols + 1]! * r[3 + j]! + m[i * cols + 2]! * r[6 + j]!;
    return out;
  }
  static "*"(a: Rot3f, b: Rot3f): Rot3f;
  static "*"(a: Rot3f, v: V3f): V3f;
  static "*"(a: Rot3f, b: M33f): M33f;
  static "*"(a: M33f, b: Rot3f): M33f;
  static "*"(a: Rot3f, b: M34f): M34f;
  static "*"(a: M34f, b: Rot3f): M34f;
  static "*"(a: Rot3f, b: M44f): M44f;
  static "*"(a: M44f, b: Rot3f): M44f;
  static "*"(a: Rot3f | M33f | M34f | M44f, b: unknown): unknown {
    if (a instanceof Rot3f) {
      if (b instanceof Rot3f) return a.mul(b);
      if (b instanceof V3f) return a.transform(b);
      const r = a.toMatrix()._data;
      if (b instanceof M33f) return M33f.fromArray(Rot3f._rotMul(r, b._data, 3));
      if (b instanceof M34f) return M34f.fromArray(Rot3f._rotMul(r, b._data, 4));
      if (b instanceof M44f) return M44f.fromArray(Rot3f._rotMul(r, b._data, 4));
      if (b instanceof Shift3f) return new Euclidean3f(a, a.transform(b.v));
      if (b instanceof Scale3f) { const s = b.v; return new Affine3f(M33f.fromArray([r[0]! * s.x, r[1]! * s.y, r[2]! * s.z, r[3]! * s.x, r[4]! * s.y, r[5]! * s.z, r[6]! * s.x, r[7]! * s.y, r[8]! * s.z]), new V3f(0, 0, 0)); }
      throw new Error("Rot3f *: unsupported operand");
    }
    const r = (b as Rot3f).toMatrix()._data;
    if (a instanceof M33f) return M33f.fromArray(Rot3f._mulRot(a._data, r, 3));
    if (a instanceof M34f) return M34f.fromArray(Rot3f._mulRot(a._data, r, 4));
    return M44f.fromArray(Rot3f._mulRot(a._data, r, 4));
  }
  // </generated>
}
