// Do not edit; generated from src/box/orientedBox3d.ts by tools/mirror/gen-float.mjs.
// OrientedBox3f of Aardvark.Base: an axis-aligned box and the rigid transform that places it.

import { V3f } from "../vector/v3f.js";
import { Box3f } from "./box3f.js";
import { Rot3f } from "../rotation/rot3f.js";
import { Euclidean3f } from "../trafo/euclidean3f.js";
import { OrientedBox3d } from "./orientedBox3d.js";

export class OrientedBox3f {
  box: Box3f;
  trafo: Euclidean3f;

  /** (box), (box, rotation), (box, translation), (box, rotation, translation), (box, transform), or a copy. */
  constructor(box: Box3f | OrientedBox3f | OrientedBox3d, a?: Rot3f | V3f | Euclidean3f, b?: V3f) {
    // The OrientedBox3 of the other precision: its parts, converted.
    if (box instanceof OrientedBox3d) box = new OrientedBox3f(new Box3f(box.box), new Euclidean3f(box.trafo));
    if (box instanceof OrientedBox3f) { this.box = box.box; this.trafo = box.trafo; return; }
    this.box = box;
    if (a === undefined) this.trafo = Euclidean3f.identity;
    else if (a instanceof Euclidean3f) this.trafo = a;
    else if (a instanceof Rot3f) this.trafo = new Euclidean3f(a, b ?? V3f.zero);
    else this.trafo = new Euclidean3f(Rot3f.identity, a);
  }

  /** The eight corners in the world: bit 0 of the index takes x from the box's max, bit 1 y, bit 2 z. */
  get corners(): V3f[] {
    const a = this.box.min, b = this.box.max, out: V3f[] = [];
    for (let i = 0; i < 8; i++) out.push(this.trafo.transformPos(new V3f(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z)));
    return out;
  }

  get axisAlignedBox(): Box3f { return Box3f.fromPoints(this.corners); }
}
