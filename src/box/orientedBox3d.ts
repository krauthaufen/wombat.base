// OrientedBox3d of Aardvark.Base: an axis-aligned box and the rigid transform that places it.

import { V3d } from "../vector/v3d.js";
import { Box3d } from "./box3d.js";
import { Rot3d } from "../rotation/rot3d.js";
import { Euclidean3d } from "../trafo/euclidean3d.js";
import { OrientedBox3f } from "./orientedBox3f.js";

export class OrientedBox3d {
  box: Box3d;
  trafo: Euclidean3d;

  /** (box), (box, rotation), (box, translation), (box, rotation, translation), (box, transform), or a copy. */
  constructor(box: Box3d | OrientedBox3d | OrientedBox3f, a?: Rot3d | V3d | Euclidean3d, b?: V3d) {
    // The OrientedBox3 of the other precision: its parts, converted.
    if (box instanceof OrientedBox3f) box = new OrientedBox3d(new Box3d(box.box), new Euclidean3d(box.trafo));
    if (box instanceof OrientedBox3d) { this.box = box.box; this.trafo = box.trafo; return; }
    this.box = box;
    if (a === undefined) this.trafo = Euclidean3d.identity;
    else if (a instanceof Euclidean3d) this.trafo = a;
    else if (a instanceof Rot3d) this.trafo = new Euclidean3d(a, b ?? V3d.zero);
    else this.trafo = new Euclidean3d(Rot3d.identity, a);
  }

  /** The eight corners in the world: bit 0 of the index takes x from the box's max, bit 1 y, bit 2 z. */
  get corners(): V3d[] {
    const a = this.box.min, b = this.box.max, out: V3d[] = [];
    for (let i = 0; i < 8; i++) out.push(this.trafo.transformPos(new V3d(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z)));
    return out;
  }

  get axisAlignedBox(): Box3d { return Box3d.fromPoints(this.corners); }
}
