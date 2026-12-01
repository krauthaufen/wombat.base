// Do not edit; generated from src/box/orientedBox2d.ts by tools/mirror/gen-float.mjs.
// OrientedBox2f of Aardvark.Base: an axis-aligned box and the rigid transform that places it.

import { V2f } from "../vector/v2f.js";
import { Box2f } from "./box2f.js";
import { Rot2f } from "../rotation/rot2f.js";
import { Euclidean2f } from "../trafo/euclidean2f.js";
import { OrientedBox2d } from "./orientedBox2d.js";

export class OrientedBox2f {
  box: Box2f;
  trafo: Euclidean2f;

  /** (box), (box, rotation), (box, translation), (box, rotation, translation), (box, transform), or a copy. */
  constructor(box: Box2f | OrientedBox2f | OrientedBox2d, a?: Rot2f | V2f | Euclidean2f, b?: V2f) {
    // The OrientedBox2 of the other precision: its parts, converted.
    if (box instanceof OrientedBox2d) box = new OrientedBox2f(new Box2f(box.box), new Euclidean2f(box.trafo));
    if (box instanceof OrientedBox2f) { this.box = box.box; this.trafo = box.trafo; return; }
    this.box = box;
    if (a === undefined) this.trafo = Euclidean2f.identity;
    else if (a instanceof Euclidean2f) this.trafo = a;
    else if (a instanceof Rot2f) this.trafo = new Euclidean2f(a, b ?? V2f.zero);
    else this.trafo = new Euclidean2f(Rot2f.identity, a);
  }

  /** The four corners in the world: bit 0 of the index takes x from the box's max, bit 1 y. */
  get corners(): V2f[] { return this.box.computeCorners().map((p) => this.trafo.transformPos(p)); }
  /** The four corners in the world, counter-clockwise from the box's min. */
  get cornersCCW(): V2f[] { return this.box.computeCornersCCW().map((p) => this.trafo.transformPos(p)); }

  get axisAlignedBox(): Box2f { return this.box.isInvalid() ? Box2f.invalid : Box2f.fromPoints(this.corners); }
}
