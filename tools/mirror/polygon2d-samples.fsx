// What Aardvark.Base answers for Polygon2d (and the Line2d clippings against one): the mirror fixtures
// (fixtures.fsx) have no sample polygons, so this writes calls on a few polygons with their results, as JSON,
// for tests/geometry/polygon2d.aardvark.test.ts to replay. A call that does not return within three seconds
// (Aardvark.Base has members that loop forever for some polygons) or throws is written with that as its result.
// Run: dotnet fsi tools/mirror/polygon2d-samples.fsx tests/geometry/polygon2d.aardvark.json
#r "nuget: Aardvark.Base, 5.3.24"
open System
open System.Text
open System.Collections
open System.Globalization
open Aardvark.Base

let num (x: float) =
    if Double.IsNaN x then "\"NaN\"" elif Double.IsPositiveInfinity x then "\"Infinity\"" elif Double.IsNegativeInfinity x then "\"-Infinity\""
    else x.ToString("R", CultureInfo.InvariantCulture)
/// A value as numbers in nested arrays: a vector its components, a line or box two points, a polygon its points.
let rec enc (o: obj) : string =
    match o with
    | null -> "null"
    | :? bool as b -> if b then "true" else "false"
    | :? int as i -> string i
    | :? float as f -> num f
    | :? string as s -> "\"" + s + "\""
    | :? V2d as v -> sprintf "[%s,%s]" (num v.X) (num v.Y)
    | :? V3d as v -> sprintf "[%s,%s,%s]" (num v.X) (num v.Y) (num v.Z)
    | :? Line2d as l -> sprintf "[%s,%s]" (enc l.P0) (enc l.P1)
    | :? Box2d as b -> sprintf "[%s,%s]" (enc b.Min) (enc b.Max)
    | :? M22d as m -> sprintf "[%s,%s,%s,%s]" (num m.M00) (num m.M01) (num m.M10) (num m.M11)
    | :? Polygon2d as p -> enc (p.GetPointArray())
    | :? Polygon3d as p -> enc (p.GetPointArray())
    | :? IndexPolygon2d as p -> enc (p.GetIndexArray())
    | :? IEnumerable as e -> "[" + String.Join(",", [ for x in e -> enc x ]) + "]"
    | _ -> failwithf "cannot write %s" (o.GetType().Name)
/// An argument with its type, for the test to build: {"t": type, "v": parts}.
let arg (o: obj) : string =
    match o with
    | :? V2d | :? bool | :? int | :? float | :? string -> enc o
    | :? Line2d as l -> sprintf "{\"t\":\"Line2d\",\"v\":%s}" (enc l)
    | :? Ray2d as r -> sprintf "{\"t\":\"Ray2d\",\"v\":[%s,%s]}" (enc r.Origin) (enc r.Direction)
    | :? Plane2d as p -> sprintf "{\"t\":\"Plane2d\",\"v\":[%s,%s]}" (enc p.Normal) (num p.Distance)
    | :? Triangle2d as t -> sprintf "{\"t\":\"Triangle2d\",\"v\":[%s,%s,%s]}" (enc t.P0) (enc t.P1) (enc t.P2)
    | :? Quad2d as q -> sprintf "{\"t\":\"Quad2d\",\"v\":[%s,%s,%s,%s]}" (enc q.P0) (enc q.P1) (enc q.P2) (enc q.P3)
    | :? Box2d as b -> sprintf "{\"t\":\"Box2d\",\"v\":%s}" (enc b)
    | :? Polygon2d as p -> sprintf "{\"t\":\"Polygon2d\",\"v\":%s}" (enc p)
    | :? Hull2d as h -> sprintf "{\"t\":\"Hull2d\",\"v\":[%s]}" (String.Join(",", h.PlaneArray |> Array.map (fun p -> sprintf "[%s,%s]" (enc p.Normal) (num p.Distance))))
    | :? Rot2d as r -> sprintf "{\"t\":\"Rot2d\",\"v\":[%s]}" (num r.Angle)
    | :? Euclidean2d as e -> sprintf "{\"t\":\"Euclidean2d\",\"v\":[%s,%s]}" (num e.Rot.Angle) (enc e.Trans)
    | :? M44d as m -> sprintf "{\"t\":\"M44d\",\"v\":%s}" (enc (m.ToArray()))
    | _ -> failwithf "cannot write argument %s" (o.GetType().Name)

let records = Collections.Generic.List<string>()
/// One call: the receiver, the member's name in wombat.base, the arguments, what Aardvark.Base answers.
let call (self: obj) (name: string) (args: obj list) (f: unit -> obj) =
    let result =
        try
            let work = Threading.Tasks.Task.Run(fun () -> enc (f ()))
            if work.Wait 3000 then work.Result else "\"does not return\""
        with _ -> "\"throws\""
    records.Add(sprintf "{\"self\":%s,\"name\":\"%s\",\"args\":[%s],\"result\":%s}" (arg self) name (String.Join(",", args |> List.map arg)) result)

let poly (pts: (float * float) list) = Polygon2d(pts |> List.map (fun (x, y) -> V2d(x, y)) |> List.toArray)
let pentagon = poly [ 0., 0.; 4., 0.; 5., 2.; 2., 4.; -1., 2. ]          // convex, counter-clockwise
let square = poly [ 3., 1.; 7., 1.; 7., 5.; 3., 5. ]                    // convex, overlaps the pentagon
let ell = poly [ 0., 0.; 4., 0.; 4., 1.; 1., 1.; 1., 4.; 0., 4. ]        // concave, counter-clockwise
let clockwise = poly [ 0., 0.; 0., 3.; 3., 0. ]
let far = poly [ 10., 10.; 12., 10.; 11., 12. ]                          // apart from the others
let repeats = poly [ 0., 0.; 2., 0.; 2., 0.; 4., 0.; 4., 3.; 0., 3. ]    // a repeated point, a straight corner
let inner = poly [ 1., 1.; 2., 1.; 2., 2.; 1.5, 2.5 ]                    // inside the pentagon
let all = [ pentagon; square; ell; clockwise; far; repeats; inner ]
let convex = [ pentagon; square; far; inner ]

let points = [ V2d(2., 1.); V2d(0.5, 2.); V2d(4., 0.); V2d(6., 6.); V2d(-3., 1.); V2d(2., 2.); V2d(1., 4.) ]
let lines = [ Line2d(V2d(-2., 1.), V2d(8., 1.5)); Line2d(V2d(1.5, 1.5), V2d(2.5, 2.)); Line2d(V2d(8., 8.), V2d(9., 7.)); Line2d(V2d(0.5, -1.), V2d(0.5, 6.)) ]
let rays = [ Ray2d(V2d(-5., -5.), V2d(1., 1.)); Ray2d(V2d(20., 0.), V2d(0., 1.)) ]
let planes = [ Plane2d(V2d(1., 0.), 2.); Plane2d(V2d(0.6, 0.8), 30.); Plane2d(V2d(-0.6, 0.8), 0.5) ]
let triangles = [ Triangle2d(V2d(1., 1.), V2d(3., 1.), V2d(2., 3.)); Triangle2d(V2d(20., 20.), V2d(22., 20.), V2d(21., 22.)) ]
let quads = [ Quad2d(V2d(-1., -1.), V2d(1., -1.), V2d(1., 1.), V2d(-1., 1.)); Quad2d(V2d(20., 0.), V2d(21., 0.), V2d(21., 1.), V2d(20., 1.)) ]
let boxes = [ Box2d(V2d(1., 0.5), V2d(3., 3.)); Box2d(V2d(20., 20.), V2d(21., 21.)); Box2d(V2d(-10., -10.), V2d(20., 20.)) ]

for p in all do
    let self = box p
    let un name (f: unit -> obj) = call self name [] f
    un "pointCount" (fun () -> p.PointCount)
    un "getEdgeArray" (fun () -> p.GetEdgeArray())
    un "getEdgeLineArray" (fun () -> p.GetEdgeLineArray())
    un "edges" (fun () -> p.Edges)
    un "edgeLines" (fun () -> p.EdgeLines)
    un "reversed" (fun () -> p.Reversed)
    un "boundingBox2d" (fun () -> p.BoundingBox2d)
    un "getPointArrayWithRepeatedFirstPoint" (fun () -> p.GetPointArrayWithRepeatedFirstPoint())
    call self "edge" [ 1 ] (fun () -> p.Edge 1)
    call self "edgeLine" [ p.PointCount - 1 ] (fun () -> p.EdgeLine(p.PointCount - 1))
    un "computeVertexCentroid" (fun () -> p.ComputeVertexCentroid())
    un "computePerimeter" (fun () -> p.ComputePerimeter())
    un "computeCentroid" (fun () -> p.ComputeCentroid())
    un "computeSignedArea" (fun () -> p.ComputeSignedArea())
    un "computeArea" (fun () -> p.ComputeArea())
    un "computeWindingNumber" (fun () -> p.ComputeWindingNumber())
    call self "hasWinding" [ "ccw" ] (fun () -> p.HasWinding Winding.CCW)
    call self "hasWinding" [ "cw" ] (fun () -> p.HasWinding Winding.CW)
    un "isCcw" (fun () -> p.IsCcw())
    un "isConcave" (fun () -> p.IsConcave())
    un "isConvex" (fun () -> p.IsConvex())
    un "computeConvexHullIndexPolygon" (fun () -> p.ComputeConvexHullIndexPolygon())
    call self "hasSelfIntersections" [ 1e-9 ] (fun () -> p.HasSelfIntersections 1e-9)
    un "withoutMultiplePoints" (fun () -> p.WithoutMultiplePoints())
    call self "computeNonConcaveSubPolygons" [ 1e-9 ] (fun () -> p.ComputeNonConcaveSubPolygons 1e-9)
    call self "polygonHasDegeneratedPart" [ 1e-9 ] (fun () -> p.PolygonHasDegeneratedPart 1e-9)
    call self "hasDegeneratedPart" [ 1e-9 ] (fun () -> p.HasDegeneratedPart 1e-9)
    call self "getNonDegeneratedIndices" [ 1e-9 ] (fun () -> let mutable idx : int[] = null in let r = p.PolygonHasDegeneratedPart(1e-9, &idx) in box [| box r; box idx |])
    for i in [ -1; 7; -20; 2 ] do call self "repairIndex" [ i ] (fun () -> p.RepairIndex i)
    call self "scaled" [ 2.0 ] (fun () -> p.Scaled 2.0)
    call self "scaled" [ V2d(1., 2.); 2.0 ] (fun () -> p.Scaled(V2d(1., 2.), 2.0))
    call self "scaled" [ V2d(2., 0.5) ] (fun () -> p.Scaled(V2d(2., 0.5)))
    call self "scaled" [ V2d(1., 2.); V2d(2., 0.5) ] (fun () -> p.Scaled(V2d(1., 2.), V2d(2., 0.5)))
    call self "scaledAboutVertexCentroid" [ 0.5 ] (fun () -> p.ScaledAboutVertexCentroid 0.5)
    call self "scaledAboutVertexCentroid" [ V2d(2., 0.5) ] (fun () -> p.ScaledAboutVertexCentroid(V2d(2., 0.5)))
    let rot = Rot2d 0.3
    let euclid = Euclidean2d(Rot2d 0.3, V2d(1., -2.))
    call self "transformed" [ rot ] (fun () -> p.Transformed rot)
    call self "invTransformed" [ rot ] (fun () -> p.InvTransformed rot)
    call self "transformed" [ euclid ] (fun () -> p.Transformed euclid)
    call self "invTransformed" [ euclid ] (fun () -> p.InvTransformed euclid)
    let m44 = M44d.Translation(1., 2., 3.) * M44d.RotationZ 0.5
    call self "transformed" [ m44 ] (fun () -> p.Transformed m44)
    for q in points do
        call self "contains" [ q; true ] (fun () -> p.Contains(q, true))
        call self "contains" [ q; false ] (fun () -> p.Contains(q, false))
        call self "getClosestPointOn" [ q ] (fun () -> p.GetClosestPointOn q)
    for l in lines do
        call self "intersects" [ l ] (fun () -> p.Intersects l)
        call (box l) "clipWith" [ p ] (fun () -> l.ClipWith p)
        call (box l) "clipWithConvex" [ p ] (fun () -> l.ClipWithConvex p)
    for r in rays do call self "intersects" [ r ] (fun () -> p.Intersects r)
    for pl in planes do
        call self "intersects" [ pl ] (fun () -> p.Intersects pl)
        call self "convexClipped" [ pl ] (fun () -> p.ConvexClipped pl)
        call self "convexClipped" [ pl; 0.25 ] (fun () -> p.ConvexClipped(pl, 0.25))
    for t in triangles do call self "intersects" [ t ] (fun () -> p.Intersects t)
    for q in quads do call self "intersects" [ q ] (fun () -> p.Intersects q)
    for b in boxes do
        call self "intersects" [ b ] (fun () -> p.Intersects b)
        call self "convexClipped" [ b ] (fun () -> p.ConvexClipped b)
        call self "convexClipped" [ Hull2d b ] (fun () -> p.ConvexClipped(Hull2d b))
    for o in all do
        call self "intersects" [ o ] (fun () -> p.Intersects o)
        call self "isFullyContainedInside" [ o ] (fun () -> p.IsFullyContainedInside o)
        call self "approximateEquals" [ o ] (fun () -> p.ApproximateEquals o)
        call self "approximateEquals" [ o; 100.0 ] (fun () -> p.ApproximateEquals(o, 100.0))
        call self "union" [ o ] (fun () -> p.Union o)
        call self "clippedBy" [ o; 1e-9 ] (fun () -> p.ClippedBy(o, 1e-9))

for p in convex do
    let self = box p
    call self "computeMinAreaEnclosingBoxRotation" [] (fun () -> p.ComputeMinAreaEnclosingBoxRotation())
    call self "computeOrientedBoundingBox" [] (fun () -> p.ComputeOrientedBoundingBox())
    for o in convex do
        call self "clippedByConvex" [ o ] (fun () -> p.ClippedByConvex o)
        if not (obj.ReferenceEquals(p, o)) then
            call self "minDistanceTo" [ o ] (fun () -> p.MinDistanceTo o)
            call self "minDistanceToWithIndices" [ o ] (fun () ->
                let mutable i0 = 0 in let mutable i1 = 0 in let mutable onThis = false
                let d = p.MinDistanceTo(o, &i0, &i1, &onThis) in box [| box d; box i0; box i1; box onThis |])

let out = fsi.CommandLineArgs[1]
IO.File.WriteAllText(out, "[\n" + String.Join(",\n", records) + "\n]\n")
printfn "%d calls written to %s" records.Count out
// A call that did not return is still running.
exit 0
