// What Aardvark.Base 5.3.24 answers for the members tests/mirror has no sample calls for. Prints one JSON object.
#r "/home/schorsch/.nuget/packages/aardvark.base/5.3.24/lib/net8.0/Aardvark.Base.dll"
open System
open System.Collections.Generic
open Aardvark.Base

let out = List<string * float list>()
let v3 (v: V3d) = [ v.X; v.Y; v.Z ]
let vs (a: seq<V3d>) = a |> Seq.collect v3 |> List.ofSeq
let ints (a: seq<int>) = a |> Seq.map float |> List.ofSeq
let b (x: bool) = [ (if x then 1.0 else 0.0) ]
let add k v = out.Add((k, v))
let attempt (f: unit -> float list) = try f () with _ -> [ -999.0 ]

// A plane in space to put flat polygons into: an orthonormal basis and an origin.
let u = V3d(1.0, 2.0, 2.0) / 3.0
let w = V3d(2.0, 1.0, -2.0) / 3.0
let o = V3d(0.5, -1.0, 2.0)
let at (x: float) (y: float) = o + x * u + y * w
let flat (pts: (float * float) list) = Polygon3d(pts |> List.map (fun (x, y) -> V3d(x, y, 0.0)) |> Array.ofList)
let tilted (pts: (float * float) list) = Polygon3d(pts |> List.map (fun (x, y) -> at x y) |> Array.ofList)

let shapes =
    [ "square", [ 0.0, 0.0; 1.0, 0.0; 1.0, 1.0; 0.0, 1.0 ]
      "ell", [ 0.0, 0.0; 2.0, 0.0; 2.0, 1.0; 1.0, 1.0; 1.0, 2.0; 0.0, 2.0 ]
      "comb", [ 0.0, 0.0; 5.0, 0.0; 5.0, 3.0; 4.0, 3.0; 4.0, 1.0; 3.0, 1.0; 3.0, 3.0; 2.0, 3.0; 2.0, 1.0; 1.0, 1.0; 1.0, 3.0; 0.0, 3.0 ]
      "arrow", [ 0.0, 0.0; 2.0, 1.0; 4.0, 0.0; 2.0, 4.0 ]
      "star", [ 0.0, 3.0; 0.7, 1.0; 2.9, 0.9; 1.1, -0.4; 1.8, -2.4; 0.0, -1.2; -1.8, -2.4; -1.1, -0.4; -2.9, 0.9; -0.7, 1.0 ]
      "straight", [ 0.0, 0.0; 1.0, 0.0; 2.0, 0.0; 3.0, 0.0; 3.0, 2.0; 1.5, 2.0; 0.0, 2.0 ] ]

for (name, pts) in shapes do
    for (kind, p) in [ "flat", flat pts; "tilted", tilted pts ] do
        let k s = sprintf "%s.%s.%s" name kind s
        add (k "area") [ p.ComputeArea() ]
        add (k "normal") (v3 (p.ComputeNormal()))
        add (k "centroid") (v3 (p.ComputeCentroid()))
        add (k "vertexCentroid") (v3 (p.ComputeVertexCentroid()))
        add (k "perimeter") [ p.ComputePerimeter() ]
        add (k "doubleAreaNormal") (v3 (p.ComputeDoubleAreaNormal()))
        add (k "plane") (let pl = p.ComputePlane3d() in v3 pl.Normal @ [ pl.Distance ])
        add (k "getPlane") (let pl = p.GetPlane3d() in v3 pl.Normal @ [ pl.Distance ])
        add (k "triangulation") (ints (p.ComputeTriangulationOfConcavePolygon 1e-9))
        let parts = p.ComputeNonConcaveSubPolygons 1e-9
        add (k "parts") (parts |> Seq.collect (fun ia -> Seq.append [ ia.Length ] ia) |> ints)
        add (k "edges") (vs (p.GetEdgeArray()))
        add (k "edge1") (v3 (p.Edge 1))
        add (k "edgeLineLast") (let l = p.EdgeLine(p.PointCount - 1) in v3 l.P0 @ v3 l.P1)
        add (k "reversed") (vs (p.Reversed.GetPointArray()))
        add (k "repeated") (vs (p.GetPointArrayWithRepeatedFirstPoint()))
        add (k "bounds") (let bb = p.BoundingBox3d in v3 bb.Min @ v3 bb.Max)
        add (k "spikes") (ints (p.GetSpikes()))
        add (k "spikes30") (ints (p.GetSpikes 30.0))
        add (k "selfIntersections") (p.GetSelfIntersections 1e-9 |> Seq.collect (fun struct (i, j) -> [ i; j ]) |> ints)
        add (k "coincident") (p.GetCoincidentPoints 1e-9 |> Seq.collect (fun struct (i, j) -> [ i; j ]) |> ints)
        add (k "formFactorFrom") [ p.ComputeFromPointFormFactor(V3d(0.3, 0.2, 4.0), V3d(0.0, 0.6, -0.8)) ]
        add (k "formFactorTo") [ p.ComputeToPointFormFactor(2.5, V3d(0.3, 0.2, 4.0), V3d(0.0, 0.6, -0.8)) ]
        add (k "formFactorUnscaled") [ p.ComputeUnscaledFormFactor(V3d(1.0, 1.0, -3.0), V3d(0.0, 0.0, 1.0)) ]
        add (k "scaled") (vs (p.Scaled(2.0).GetPointArray()))
        add (k "scaledV") (vs (p.Scaled(V3d(2.0, 3.0, 0.5)).GetPointArray()))
        add (k "scaledAbout") (vs (p.Scaled(V3d(1.0, 1.0, 1.0), 0.5).GetPointArray()))
        add (k "scaledCentroid") (vs (p.ScaledAboutVertexCentroid(V3d(2.0, 1.0, 0.5)).GetPointArray()))
        add (k "clipped") (attempt (fun () -> vs (p.ConvexClipped(Plane3d(V3d(0.6, 0.8, 0.0), V3d(0.7, 0.6, 0.0))).GetPointArray())))
        add (k "clippedBox") (attempt (fun () -> vs (p.ConvexClipped(Box3d(V3d(0.25, 0.25, -1.0), V3d(1.5, 1.75, 3.0))).GetPointArray())))
        add (k "clippedPlanes") (attempt (fun () -> vs (p.ConvexClipped([| Plane3d(V3d.XAxis, 0.5); Plane3d(-V3d.YAxis, -1.5) |]).GetPointArray())))
        add (k "planeIntersects") (b (Plane3d(V3d(0.6, 0.8, 0.0), 1.0).Intersects p) @ b (Plane3d(V3d.ZAxis, 100.0).Intersects p) @ b (Plane3d(V3d.ZAxis, 1e-5).Intersects(p, 1e-3)))
        // Rays through a grid of points of the polygon's plane, along its normal.
        let n = p.ComputeNormal()
        let hits = List<float>()
        let origin = if kind = "flat" then V3d.Zero else o
        let ax, ay = if kind = "flat" then V3d.XAxis, V3d.YAxis else u, w
        for i in -6 .. 11 do
            for j in -6 .. 9 do
                let q = origin + (float i * 0.45 + 0.05) * ax + (float j * 0.45 + 0.07) * ay
                let ray = Ray3d(q + 2.0 * n, -n)
                let mutable t = 0.0
                let hit = ray.Intersects(p, 0.0, 10.0, &t)
                hits.Add(if hit then t else -1.0)
        add (k "rayGrid") (List.ofSeq hits)
        let mutable line = Line3d()
        let cut = Plane3d(V3d(0.6, 0.8, 0.0), V3d(0.7, 0.6, 0.0)).IntersectsConvex(p, &line)
        add (k "convexCut") (b cut @ (if cut then v3 line.P0 @ v3 line.P1 else []))

let doubled = Polygon3d([| V3d(0, 0, 0); V3d(1, 0, 0); V3d(1.0, 1e-10, 0.0); V3d(1, 1, 0); V3d(0, 1, 0); V3d(0.0, 1e-12, 0.0) |])
add "doubled.without" (vs (doubled.WithoutMultiplePoints().GetPointArray()))
add "doubled.without6" (vs (doubled.WithoutMultiplePoints(1e-6).GetPointArray()))
add "doubled.coincident" (doubled.GetCoincidentPoints 1e-6 |> Seq.collect (fun struct (i, j) -> [ i; j ]) |> ints)
let bow = Polygon3d([| V3d(0, 0, 0); V3d(1, 1, 0); V3d(1, 0, 0); V3d(0, 1, 0) |])
add "bow.selfIntersections" (bow.GetSelfIntersections 1e-9 |> Seq.collect (fun struct (i, j) -> [ i; j ]) |> ints)
add "bow.isSelfIntersecting" (b (bow.IsSelfIntersecting()))
add "repairIndex" (ints [ for i in -9 .. 9 -> IImmutablePolygonExtensions.RepairIndex(ImmutablePolygon<V3d>([| V3d.Zero; V3d.XAxis; V3d.YAxis; V3d.ZAxis |]), i) ])
add "ctor.count" (vs (Polygon3d([| V3d.Zero; V3d.XAxis; V3d.YAxis; V3d.ZAxis |], 3).GetPointArray()))
add "ctor.range" (vs (Polygon3d([| V3d.Zero; V3d.XAxis; V3d.YAxis; V3d.ZAxis |], 1, 2).GetPointArray()))
add "ctor.indices" (vs (Polygon3d([| 3; 1 |], [| V3d.Zero; V3d.XAxis; V3d.YAxis; V3d.ZAxis |]).GetPointArray()))

// Capsule3d, Ellipse3d, Torus3d, Circle3d.Points
let capsule = Capsule3d(V3d(1.0, -2.0, 0.5), V3d(-0.5, 0.25, 3.0), 0.75)
add "capsule.bounds" (let bb = capsule.BoundingBox3d in v3 bb.Min @ v3 bb.Max)
add "capsule.valid" (b capsule.IsValid @ b Capsule3d.Invalid.IsValid)
let ellipse = Ellipse3d(V3d(1.0, 1.0, 0.5), V3d(0.0, 0.0, 1.0), V3d(2.0, 0.5, 0.0), V3d(-0.25, 1.0, 0.0))
add "ellipse.area" [ ellipse.Area ]
add "ellipse.points" (vs (ellipse.GetPoints 7))
add "ellipse.point" (v3 (ellipse.GetPoint 0.9))
add "ellipse.vector" (v3 (ellipse.GetVector 2.3))
let conj = Ellipse3d.FromConjugateDiameters(V3d(1.0, 1.0, 0.5), V3d(0.0, 0.0, 1.0), V3d(1.0, 0.5, 0.0), V3d(0.75, 2.0, 0.0))
add "ellipse.conjugate" (v3 conj.Center @ v3 conj.Normal @ v3 conj.Axis0 @ v3 conj.Axis1)
let conj2 = Ellipse3d.FromConjugateDiameters(V3d.Zero, V3d.ZAxis, V3d(0.0, 1.0, 0.0), V3d(3.0, 0.0, 0.0))
add "ellipse.conjugateOrthogonal" (v3 conj2.Axis0 @ v3 conj2.Axis1)
let mutable major2 = 0.0
let mutable minor2 = 0.0
Ellipse3d.FromConjugateDiameters(V3d(1.0, 1.0, 0.5), V3d(0.0, 0.0, 1.0), V3d(1.0, 0.5, 0.0), V3d(0.75, 2.0, 0.0), &major2, &minor2) |> ignore
add "ellipse.conjugateLengths" [ major2; minor2 ]
add "ellipse.valid" (b ellipse.IsValid @ b Ellipse3d.Invalid.IsValid @ b Ellipse3d.Zero.IsValid)
let torus = Torus3d(V3d(0.5, -1.0, 2.0), V3d(1.0, 2.0, 2.0) / 3.0, 2.0, 0.5)
add "torus.area" [ torus.Area; torus.Volume ]
add "torus.distance" [ torus.GetMinimalDistance(V3d(3.0, 1.0, -2.0)); torus.GetMinimalDistance(V3d(0.5, -1.0, 2.0)); Torus3d.GetMinimalDistance(V3d(0.0, 0.0, 9.0), V3d.Zero, V3d.ZAxis, 3.0, 1.0) ]
add "torus.major" (let c = torus.MajorCircle in v3 c.Center @ v3 c.Normal @ [ c.Radius ])
add "torus.minor" (let c = torus.GetMinorCircle 0.8 in v3 c.Center @ v3 c.Normal @ [ c.Radius ])
add "torus.bounds" (let bb = (torus :> IBoundingBox3d).BoundingBox3d in v3 bb.Min @ v3 bb.Max)
let circle = Circle3d(V3d(0.5, -1.0, 2.0), V3d(1.0, 2.0, 2.0) / 3.0, 1.5)
add "circle.points" (vs (circle.Points 5))
add "circle.pointsClosed" (vs (circle.Points(3, true)))

// Out parameters
let cyl = Cylinder3d(V3d(0.5, 0.0, -5.0), V3d(1.0, 1.0, 5.0), 1.25)
let slanted = Plane3d(V3d(0.0, 1.0, 1.0).Normalized, 0.5)
let mutable e = Ellipse3d.Zero
add "plane.cylinderEllipse" (b (slanted.Intersects(cyl, &e)) @ v3 e.Center @ v3 e.Normal @ v3 e.Axis0 @ v3 e.Axis1)
let zcyl = Cylinder3d(V3d(0.5, 0.25, -5.0), V3d(0.5, 0.25, 5.0), 1.25)
let mutable c = Circle3d.Zero
add "plane.cylinderCircle" (b (Plane3d(V3d.ZAxis, 2.0).Intersects(zcyl, &c)) @ v3 c.Center @ v3 c.Normal @ [ c.Radius ])
let mutable rays : Ray3d[] = [||]
add "plane.cylinderRays" (b (Plane3d(V3d.XAxis, 1.0).Intersects(zcyl, &rays)) @ (rays |> Seq.collect (fun r -> v3 r.Origin @ v3 r.Direction) |> List.ofSeq))
let mutable pt = V3d.Zero
add "plane.three" (b (Plane3d(V3d(1.0, 2.0, 2.0) / 3.0, 1.0).Intersects(Plane3d(V3d(2.0, 1.0, -2.0) / 3.0, -0.5), Plane3d(V3d(0.0, 0.6, 0.8), 2.0), &pt)) @ v3 pt)
let mutable lp = V3d.Zero
add "plane.lineAt" (b (Plane3d(V3d(0.0, 0.6, 0.8), 2.0).IntersectsLine(V3d(1.0, 1.0, 0.0), V3d(0.5, 2.0, 4.0), 1e-9, &lp)) @ v3 lp)
let ray = Ray3d(V3d(0.3, 0.2, 2.0), V3d(0.1, 0.05, -1.0))
let tri = Triangle3d(V3d(0.0, 0.0, 0.1), V3d(1.5, 0.0, -0.2), V3d(0.0, 1.5, 0.3))
let quad = Quad3d(V3d(-1.0, -1.0, 0.0), V3d(2.0, -1.0, 0.2), V3d(2.0, 2.0, 0.0), V3d(-1.0, 2.0, -0.3))
let mutable t = 0.0
add "ray.triangleAt" (b (ray.Intersects(tri, 0.0, 10.0, &t)) @ [ t ])
add "ray.quadAt" (b (quad.Intersects(ray, 0.0, 10.0, &t)) @ [ t ])
add "ray.planeAt" (b (ray.Intersects(slanted, &t)) @ [ t ])
let mutable t0 = 0.0
let mutable t1 = 0.0
add "ray.rayAt" ([ ray.GetMinimalDistanceTo(Ray3d(V3d(0.0, 5.0, 0.0), V3d(1.0, 0.25, 0.5)), &t0, &t1) ] @ [ t0; t1 ])
add "triangle.lineAt" (b (tri.IntersectsLine(V3d(0.3, 0.2, 2.0), V3d(0.4, 0.25, -1.0), &lp)) @ v3 lp)
add "quad.lineAt" (b (quad.IntersectsLine(V3d(0.3, 0.2, 2.0), V3d(0.4, 0.25, -1.0), &lp)) @ v3 lp)
add "sphere.fromPoints" (let s = Sphere3d.FromPoints [ V3d(1.0, 2.0, 3.0); V3d(1.0, 2.0, 5.5); V3d(9.0, 9.0, 9.0) ] in v3 s.Center @ [ s.Radius ])

let num (x: float) = if Double.IsNaN x then "\"NaN\"" elif Double.IsPositiveInfinity x then "\"Infinity\"" elif Double.IsNegativeInfinity x then "\"-Infinity\"" else x.ToString("R", Globalization.CultureInfo.InvariantCulture)
let json = out |> Seq.map (fun (k, v) -> sprintf " \"%s\": [%s]" k (v |> List.map num |> String.concat ", ")) |> String.concat ",\n"
IO.File.WriteAllText(fsi.CommandLineArgs[1], "{\n" + json + "\n}\n")
printfn "%d values" out.Count
