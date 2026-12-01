// OrientedBox2d of Aardvark.Base: an axis-aligned box and the rigid transform that places it.

import { V2d } from "../vector/v2d.js";
import { Box2d } from "./box2d.js";
import { Rot2d } from "../rotation/rot2d.js";
import { Euclidean2d } from "../trafo/euclidean2d.js";
import { OrientedBox2f } from "./orientedBox2f.js";

export class OrientedBox2d {
  box: Box2d;
  trafo: Euclidean2d;

  /** (box), (box, rotation), (box, translation), (box, rotation, translation), (box, transform), or a copy. */
  constructor(box: Box2d | OrientedBox2d | OrientedBox2f, a?: Rot2d | V2d | Euclidean2d, b?: V2d) {
    // The OrientedBox2 of the other precision: its parts, converted.
    if (box instanceof OrientedBox2f) box = new OrientedBox2d(new Box2d(box.box), new Euclidean2d(box.trafo));
    if (box instanceof OrientedBox2d) { this.box = box.box; this.trafo = box.trafo; return; }
    this.box = box;
    if (a === undefined) this.trafo = Euclidean2d.identity;
    else if (a instanceof Euclidean2d) this.trafo = a;
    else if (a instanceof Rot2d) this.trafo = new Euclidean2d(a, b ?? V2d.zero);
    else this.trafo = new Euclidean2d(Rot2d.identity, a);
  }

  /** The four corners in the world: bit 0 of the index takes x from the box's max, bit 1 y. */
  get corners(): V2d[] { return this.box.computeCorners().map((p) => this.trafo.transformPos(p)); }
  /** The four corners in the world, counter-clockwise from the box's min. */
  get cornersCCW(): V2d[] { return this.box.computeCornersCCW().map((p) => this.trafo.transformPos(p)); }

  get axisAlignedBox(): Box2d { return this.box.isInvalid() ? Box2d.invalid : Box2d.fromPoints(this.corners); }
}
