// What Aardvark.Base answers: for every public member of the mirrored types, a few calls with sample values and their
// results, as JSON. wombat.base's mirror test replays them (tests/mirror). Run: dotnet fsi fixtures.fsx <Aardvark.Base.dll> <out dir> Type...
#nowarn "3370"
open System
open System.Reflection
open System.Text
open System.Collections.Generic
let args = fsi.CommandLineArgs |> Array.skip 1
let asm = Assembly.LoadFrom args[0]
let outDir = args[1]
let ty (n: string) = match asm.GetType("Aardvark.Base." + n) with null -> failwithf "no type %s" n | t -> t
let make (n: string) (a: obj[]) = Activator.CreateInstance(ty n, a)
let v3 x y z = make "V3d" [| box x; box y; box z |]
let v2 x y = make "V2d" [| box x; box y |]
let v4 x y z w = make "V4d" [| box x; box y; box z; box w |]
let call (t: Type) (name: string) (a: obj[]) = t.InvokeMember(name, BindingFlags.Public ||| BindingFlags.Static ||| BindingFlags.InvokeMethod, null, null, a)
let prop (o: obj) (name: string) =
    let t = o.GetType()
    match t.GetProperty name with
    | null -> (match t.GetField name with null -> failwithf "%s has no %s" t.Name name | f -> f.GetValue o)
    | p -> p.GetValue o
let num (x: obj) = Convert.ToDouble x
let zip (a: 'a[]) (b: 'b[]) = Seq.zip a b |> Array.ofSeq
// ---- sample values per type (three each, none degenerate) ----
let samples = Dictionary<string, obj[]>()
let add n (xs: obj list) = samples[n] <- Array.ofList xs
add "Double" [ box 0.5; box -2.0; box 3.25; box 0.75 ]
add "Single" [ box 0.5f; box -2.0f; box 3.25f; box 0.75f ]
add "Int32" [ box 2; box 1; box 0; box 3 ]
add "Int64" [ box 2L; box 1L; box 0L; box 3L ]
add "Boolean" [ box true; box false; box true; box false ]
add "V2d" [ v2 1.25 2.5; v2 -0.5 4.0; v2 3.0 -1.25; v2 0.25 0.75 ]
add "V3d" [ v3 1.25 2.5 -3.75; v3 -0.5 4.0 0.25; v3 3.0 -1.25 2.0; v3 0.25 0.5 0.75 ]
add "V4d" [ v4 1.25 2.5 -3.75 4.5; v4 -0.5 4.0 0.25 2.0; v4 3.0 -1.25 2.0 1.0; v4 0.25 0.5 0.75 1.0 ]
let conv (target: string) (source: string) = samples[target] <- samples[source] |> Array.map (fun v -> Activator.CreateInstance(ty target, [| v |]))
for (t, s) in [ "V2f", "V2d"; "V3f", "V3d"; "V4f", "V4d"; "V2i", "V2d"; "V3i", "V3d"; "V4i", "V4d"; "V2l", "V2d"; "V3l", "V3d"; "V4l", "V4d"; "V2ui", "V2i"; "V3ui", "V3i"; "V4ui", "V4i" ] do (try conv t s with _ -> ())
let rot (axis: obj) (angle: float) = call (ty "Rot3d") "Rotation" [| axis; box angle |]
let unit (v: obj) = prop v "Normalized"
add "Rot3d" [ rot (unit (v3 1.0 2.0 3.0)) 0.7; rot (v3 0.0 0.0 1.0) -1.2; rot (unit (v3 -1.0 0.5 0.25)) 2.1 ]
add "Euclidean3d" [ for (r, t) in zip samples["Rot3d"] samples["V3d"] -> make "Euclidean3d" [| r; t |] ]
add "Similarity3d" [ for (s, e) in zip [| 2.0; 0.5; 1.5 |] samples["Euclidean3d"] -> make "Similarity3d" [| box s; e |] ]
add "Scale3d" [ make "Scale3d" [| box 2.0; box 0.5; box 3.0 |]; make "Scale3d" [| box 1.5; box 1.5; box 1.5 |]; make "Scale3d" [| box 0.25; box 4.0; box 2.0 |] ]
add "Shift3d" [ for v in samples["V3d"] -> make "Shift3d" [| v |] ]
add "M33d" [ for r in samples["Rot3d"] -> call (ty "M33d") "Rotation" [| r |] ]
add "M22d" [ make "M22d" [| box 1.0; box 2.0; box 3.0; box 5.0 |]; make "M22d" [| box 0.5; box -1.0; box 2.0; box 4.0 |]; make "M22d" [| box 2.0; box 0.0; box 1.0; box 3.0 |] ]
add "M44d" [ for e in samples["Similarity3d"] -> (ty "Similarity3d").GetMethods() |> Array.find (fun m -> m.Name = "op_Explicit" && m.ReturnType.Name = "M44d") |> fun m -> m.Invoke(null, [| e |]) ]
add "Affine3d" [ for m in samples["M44d"] -> call (ty "Affine3d") "FromM44d" [| m; box 1e-6 |] ]
add "Trafo3d" [ for m in samples["M44d"] -> make "Trafo3d" [| m; prop m "Inverse" |] ]
add "Box3d" [ make "Box3d" [| v3 -1.0 -2.0 -3.0; v3 1.0 2.0 3.0 |]; make "Box3d" [| v3 0.0 0.5 1.0; v3 4.0 2.5 1.5 |]; make "Box3d" [| v3 -3.0 1.0 -0.5; v3 -1.0 5.0 2.0 |] ]
add "Box2d" [ make "Box2d" [| v2 -1.0 -2.0; v2 1.0 2.0 |]; make "Box2d" [| v2 0.0 0.5; v2 4.0 2.5 |]; make "Box2d" [| v2 -3.0 1.0; v2 -1.0 5.0 |] ]
add "Range1d" [ make "Range1d" [| box -1.0; box 2.0 |]; make "Range1d" [| box 0.5; box 4.0 |]; make "Range1d" [| box -3.0; box -0.5 |] ]
add "Ray3d" [ for (o, d) in zip samples["V3d"] [| v3 0.0 0.0 1.0; unit (v3 1.0 1.0 0.5); unit (v3 -2.0 1.0 0.0) |] -> make "Ray3d" [| o; d |] ]
add "Plane3d" [ for (n, p) in zip [| v3 0.0 0.0 1.0; unit (v3 1.0 1.0 0.5); unit (v3 -2.0 1.0 0.0) |] samples["V3d"] -> make "Plane3d" [| n; p |] ]
add "Line3d" [ make "Line3d" [| v3 0.0 0.0 0.0; v3 1.0 2.0 3.0 |]; make "Line3d" [| v3 -1.0 0.5 2.0; v3 3.0 0.5 -2.0 |]; make "Line3d" [| v3 2.0 2.0 2.0; v3 2.5 -1.0 4.0 |] ]
add "Sphere3d" [ make "Sphere3d" [| v3 0.0 0.0 0.0; box 1.0 |]; make "Sphere3d" [| v3 1.0 2.0 3.0; box 2.5 |]; make "Sphere3d" [| v3 -2.0 0.5 1.0; box 0.75 |] ]
add "Hull3d" [ for b in samples["Box3d"] -> make "Hull3d" [| b |] ]
add "FastHull3d" [ for h in samples["Hull3d"] -> make "FastHull3d" [| h |] ]
add "OrientedBox3d" [ for (b, e) in zip samples["Box3d"] samples["Euclidean3d"] -> make "OrientedBox3d" [| b; e |] ]
// 2D types, and further geometry.
let tryAdd n (f: unit -> obj list) = try add n (f ()) with _ -> ()
tryAdd "Rot2d" (fun () -> [ for a in [ 0.7; -1.2; 2.1 ] -> make "Rot2d" [| box a |] ])
tryAdd "Euclidean2d" (fun () -> [ for (r, t) in zip samples["Rot2d"] samples["V2d"] -> make "Euclidean2d" [| r; t |] ])
tryAdd "Similarity2d" (fun () -> [ for (sc, e) in zip [| 2.0; 0.5; 1.5 |] samples["Euclidean2d"] -> make "Similarity2d" [| box sc; e |] ])
tryAdd "Scale2d" (fun () -> [ make "Scale2d" [| box 2.0; box 0.5 |]; make "Scale2d" [| box 1.5; box 1.5 |]; make "Scale2d" [| box 0.25; box 4.0 |] ])
tryAdd "Shift2d" (fun () -> [ for v in samples["V2d"] -> make "Shift2d" [| v |] ])
tryAdd "M23d" (fun () -> [ for m in samples["M22d"] -> make "M23d" [| m; v2 1.0 -2.0 |] ])
tryAdd "M34d" (fun () -> [ for (m, v) in zip samples["M33d"] samples["V3d"] -> make "M34d" [| m; v |] ])
tryAdd "Affine2d" (fun () -> [ for (m, v) in zip samples["M22d"] samples["V2d"] -> make "Affine2d" [| m; v |] ])
tryAdd "Trafo2d" (fun () -> [ for e in samples["Euclidean2d"] -> make "Trafo2d" [| e |] ])
tryAdd "Ray2d" (fun () -> [ for (o, d) in zip samples["V2d"] [| v2 0.0 1.0; unit (v2 1.0 1.0); unit (v2 -2.0 1.0) |] -> make "Ray2d" [| o; d |] ])
tryAdd "Line2d" (fun () -> [ make "Line2d" [| v2 0.0 0.0; v2 1.0 2.0 |]; make "Line2d" [| v2 -1.0 0.5; v2 3.0 0.5 |]; make "Line2d" [| v2 2.0 2.0; v2 2.5 -1.0 |] ])
tryAdd "Plane2d" (fun () -> [ for (n, p) in zip [| v2 0.0 1.0; unit (v2 1.0 1.0); unit (v2 -2.0 1.0) |] samples["V2d"] -> make "Plane2d" [| n; p |] ])
tryAdd "Circle2d" (fun () -> [ make "Circle2d" [| v2 0.0 0.0; box 1.0 |]; make "Circle2d" [| v2 1.0 2.0; box 2.5 |]; make "Circle2d" [| v2 -2.0 0.5; box 0.75 |] ])
tryAdd "Triangle2d" (fun () -> [ make "Triangle2d" [| v2 0.0 0.0; v2 1.0 0.0; v2 0.0 1.0 |]; make "Triangle2d" [| v2 -1.0 0.5; v2 3.0 0.5; v2 1.0 4.0 |]; make "Triangle2d" [| v2 2.0 2.0; v2 2.5 -1.0; v2 4.0 1.0 |] ])
tryAdd "Triangle3d" (fun () -> [ make "Triangle3d" [| v3 0.0 0.0 0.0; v3 1.0 0.0 0.0; v3 0.0 1.0 0.0 |]; make "Triangle3d" [| v3 -1.0 0.5 2.0; v3 3.0 0.5 -2.0; v3 1.0 4.0 0.5 |]; make "Triangle3d" [| v3 2.0 2.0 2.0; v3 2.5 -1.0 4.0; v3 4.0 1.0 0.0 |] ])
tryAdd "Quad2d" (fun () -> [ make "Quad2d" [| v2 0.0 0.0; v2 1.0 0.0; v2 1.0 1.0; v2 0.0 1.0 |]; make "Quad2d" [| v2 -1.0 0.5; v2 3.0 0.5; v2 3.5 4.0; v2 -0.5 3.0 |] ])
tryAdd "Quad3d" (fun () -> [ make "Quad3d" [| v3 0.0 0.0 0.0; v3 1.0 0.0 0.0; v3 1.0 1.0 0.0; v3 0.0 1.0 0.0 |]; make "Quad3d" [| v3 -1.0 0.5 1.0; v3 3.0 0.5 1.5; v3 3.5 4.0 2.0; v3 -0.5 3.0 1.25 |] ])
tryAdd "Cylinder3d" (fun () -> [ make "Cylinder3d" [| v3 0.0 0.0 0.0; v3 0.0 0.0 2.0; box 1.0 |]; make "Cylinder3d" [| v3 1.0 2.0 3.0; v3 2.0 4.0 3.5; box 0.5 |] ])
tryAdd "Circle3d" (fun () -> [ make "Circle3d" [| v3 0.0 0.0 0.0; v3 0.0 0.0 1.0; box 1.0 |]; make "Circle3d" [| v3 1.0 2.0 3.0; unit (v3 1.0 1.0 0.5); box 2.5 |] ])
tryAdd "Cone3d" (fun () -> [ make "Cone3d" [| v3 0.0 0.0 0.0; v3 0.0 0.0 1.0; box 0.5 |]; make "Cone3d" [| v3 1.0 2.0 3.0; unit (v3 1.0 1.0 0.5); box 0.25 |] ])
tryAdd "Cell" (fun () -> [ make "Cell" [| box 1L; box -2L; box 3L; box 2 |]; make "Cell" [| box 0L; box 0L; box 0L; box 0 |]; make "Cell" [| box 3 |] ])
tryAdd "Cell2d" (fun () -> [ make "Cell2d" [| box 1L; box -2L; box 2 |]; make "Cell2d" [| box 0L; box 0L; box 0 |]; make "Cell2d" [| box 3 |] ])
tryAdd "Hull2d" (fun () -> [ for b in samples["Box2d"] -> make "Hull2d" [| b |] ])
tryAdd "OrientedBox2d" (fun () -> [ for (b, e) in zip samples["Box2d"] samples["Euclidean2d"] -> make "OrientedBox2d" [| b; e |] ])
tryAdd "Range1i" (fun () -> [ make "Range1i" [| box -1; box 2 |]; make "Range1i" [| box 0; box 4 |]; make "Range1i" [| box -3; box -1 |] ])
// The single-precision and integer forms of what has a double form: made by the type's own constructor from it.
for KeyValue(n, xs) in List.ofSeq samples do
    for suffix in [ "f"; "i" ] do
        let other = n.Substring(0, n.Length - 1) + suffix
        if n.EndsWith "d" && not (samples.ContainsKey other) && not (isNull (asm.GetType("Aardvark.Base." + other))) then
            try samples[other] <- xs |> Array.map (fun v -> Activator.CreateInstance(ty other, [| v |])) with _ -> ()
// The single-precision forms without a constructor from the double form: from its parts, each converted.
let convParts (target: string) (source: string) (parts: string list) = samples[target] <- samples[source] |> Array.map (fun v -> make target [| for p in parts -> (let x = prop v p in let n = x.GetType().Name in Activator.CreateInstance(ty (n.Substring(0, n.Length - 1) + "f"), [| x |])) |])
for (t, parts) in [ "Ray3", [ "Origin"; "Direction" ]; "Line2", [ "P0"; "P1" ]; "Line3", [ "P0"; "P1" ]; "Triangle2", [ "P0"; "P1"; "P2" ]; "Triangle3", [ "P0"; "P1"; "P2" ]; "Quad2", [ "P0"; "P1"; "P2"; "P3" ]; "Quad3", [ "P0"; "P1"; "P2"; "P3" ] ] do (try convParts (t + "f") (t + "d") parts with _ -> ())
for KeyValue(n, xs) in List.ofSeq samples do
    if n <> "Boolean" && not (n.EndsWith "[]") then samples[n + "[]"] <- [| (let a = Array.CreateInstance((if xs[0].GetType().Namespace = "System" then xs[0].GetType() else ty n), xs.Length) in (xs |> Array.iteri (fun i x -> a.SetValue(x, i)); box a)) |]
tryAdd "Polygon2d" (fun () -> [ make "Polygon2d" [| samples["V2d[]"][0] |] ])
tryAdd "Polygon3d" (fun () -> [ make "Polygon3d" [| samples["V3d[]"][0] |] ])
tryAdd "Polygon2f" (fun () -> [ make "Polygon2f" [| samples["V2f[]"][0] |] ])
tryAdd "Polygon3f" (fun () -> [ make "Polygon3f" [| samples["V3f[]"][0] |] ])
let shapes = Text.Json.JsonSerializer.Deserialize<Dictionary<string, string[]>>(IO.File.ReadAllText(IO.Path.Combine(__SOURCE_DIRECTORY__, "..", "..", "tests", "mirror", "shapes.json")))
// ---- values as JSON ----
let rec write (sb: StringBuilder) (v: obj) : bool =
    let number (d: float) = if Double.IsNaN d then sb.Append("\"NaN\"") |> ignore elif Double.IsPositiveInfinity d then sb.Append("\"Infinity\"") |> ignore elif Double.IsNegativeInfinity d then sb.Append("\"-Infinity\"") |> ignore else sb.Append(d.ToString("R", Globalization.CultureInfo.InvariantCulture)) |> ignore
    let numbers (xs: seq<float>) = (sb.Append '[' |> ignore; xs |> Seq.iteri (fun i x -> (if i > 0 then sb.Append ',' |> ignore); number x); sb.Append ']' |> ignore)
    let tagged (t: string) (body: unit -> bool) = (sb.Append("{\"t\":\"").Append(t).Append("\",\"v\":") |> ignore; let ok = body () in sb.Append '}' |> ignore; ok)
    let parts (t: string) (ps: obj list) = tagged t (fun () -> (sb.Append '[' |> ignore; let ok = ps |> List.mapi (fun i p -> (if i > 0 then sb.Append ',' |> ignore); write sb p) |> List.forall id in sb.Append ']' |> ignore; ok))
    match v with
    | null -> sb.Append("null") |> ignore; true
    | :? bool as b -> sb.Append(if b then "true" else "false") |> ignore; true
    | :? float as d -> number d; true
    | :? float32 as d -> number (float d); true
    | :? int as i -> sb.Append(i) |> ignore; true
    | :? int64 as i -> sb.Append(i) |> ignore; true
    | :? uint32 as i -> sb.Append(i) |> ignore; true
    | :? Array as a when (a.GetType().GetElementType().Namespace = "Aardvark.Base" || a.GetType().GetElementType().IsPrimitive) ->
        tagged (a.GetType().GetElementType().Name + "[]") (fun () -> (sb.Append '[' |> ignore; let mutable ok = true in (for i in 0 .. a.Length - 1 do ((if i > 0 then sb.Append ',' |> ignore); ok <- write sb (a.GetValue i) && ok)); sb.Append ']' |> ignore; ok))
    | _ ->
        let t = v.GetType()
        let n = t.Name
        let comps (names: string list) = tagged n (fun () -> numbers (names |> List.map (fun c -> num (prop v c))); true)
        if t.Namespace <> "Aardvark.Base" then false
        elif n.Length = 4 && n[0] = 'M' && Char.IsDigit n[1] then tagged n (fun () -> numbers (prop v "Elements" :?> Collections.IEnumerable |> Seq.cast<obj> |> Seq.map num); true)
        else
        // A type is its parts (tests/mirror/shapes.json, shared with the test that reads these files).
        let family = if n.Length > 2 && Char.IsDigit n[n.Length - 2] && "dfil".Contains n[n.Length - 1] && not (n.StartsWith "Cell") then n.Substring(0, n.Length - 1) else n
        match shapes.TryGetValue family with
        | true, names -> parts n [ for name in names -> prop v name ]
        | _ -> false
let rec typeName (t: Type) = if t.IsArray then typeName (t.GetElementType()) + "[]" else t.Name
let flags = BindingFlags.Public ||| BindingFlags.Instance ||| BindingFlags.Static ||| BindingFlags.DeclaredOnly
let swizzle = Text.RegularExpressions.Regex "^[XYZWOIN]{2,4}$"
let isSwizzle (t: Type) (n: string) = t.Name.Length >= 3 && t.Name[0] = 'V' && Char.IsDigit t.Name[1] && swizzle.IsMatch n   // a cell's XYZ is a member like any other
let skipName (n: string) = n = "Equals" || n = "GetHashCode" || n = "ToString" || n = "Parse" || n = "GetObjectData" || n = "CopyTo" || n = "GetEnumerator" || n.StartsWith "set_" || n = "op_Explicit" || n = "op_Implicit"
IO.Directory.CreateDirectory outDir |> ignore
let mutable written = 0
for typeNameArg in args[2..] do
    let t = ty typeNameArg
    let members = List<string>()
    let indexLimit =
        let n = typeNameArg
        if n.Length >= 3 && n[0] = 'V' && Char.IsDigit n[1] then int n[1] - int '0'
        elif n.Length >= 4 && n[0] = 'M' && Char.IsDigit n[1] && Char.IsDigit n[2] then min (int n[1] - int '0') (int n[2] - int '0')
        else 0
    let emit (kind: string) (isStatic: bool) (name: string) (ps: ParameterInfo[]) (ret: Type) (from: string) (invoke: obj -> obj[] -> obj) =
        let mutator = ret = typeof<Void> && not isStatic && kind = "method"
        // A float matrix with a double number (Aardvark.Base answers with the double matrix) cannot be told from the
        // same call with a float number where every number is a double: only the float form is mirrored.
        let floatMatrix = typeNameArg.Length = 4 && typeNameArg[0] = 'M' && typeNameArg.EndsWith "f"
        if floatMatrix && kind = "operator" && ps |> Array.exists (fun p -> p.ParameterType = typeof<float>) then () else
        if skipName name || (ret = typeof<Void> && not mutator) || ps |> Array.exists (fun p -> p.ParameterType.IsByRef || p.IsOut) then () else
        let kind = if mutator then "mutator" else kind
        let ret = if mutator then t else ret
        let need = [ if not isStatic then typeNameArg
                     for p in ps -> typeName p.ParameterType ]
        let sb = StringBuilder()
        sb.Append("{\"kind\":\"").Append(kind).Append("\",\"static\":").Append(if isStatic then "true" else "false").Append(",\"name\":\"").Append(name).Append("\",\"from\":\"").Append(from).Append("\",\"params\":[").Append(String.Join(",", ps |> Array.map (fun p -> "\"" + typeName p.ParameterType + "\""))).Append("],\"returns\":\"").Append(typeName ret).Append("\",\"cases\":[") |> ignore
        let mutable cases = 0
        if need |> List.forall samples.ContainsKey then
            for i in 0 .. 3 do
                let pick (n: string) (j: int) = let xs = samples[n] in xs[(i + j) % xs.Length]
                // A copy goes in (a struct is copied when boxed anew): a mutator must not change the samples.
                // A type that holds an array (a hull, a polygon) is copied by its own copy constructor, so the array is not shared.
                let self = if isStatic then null else (let o = pick typeNameArg 0 in match t.GetConstructor [| t |] with null -> (if o.GetType().IsValueType then Runtime.CompilerServices.RuntimeHelpers.GetObjectValue o else o) | copy -> copy.Invoke [| o |])
                let a = ps |> Array.mapi (fun j p -> pick (typeName p.ParameterType) (j + 1))
                // An index beyond the type's components reads whatever lies behind the value in Aardvark.Base: no such call.
                let indexed = (name = "GetValue" || name = "SetValue" || name = "Row" || name = "Column" || name = "get_Item" || name = "Minor") && indexLimit > 0
                let beyond (x: obj) =
                    match x with
                    | :? int as i -> i >= indexLimit
                    | :? int64 as i -> i >= int64 indexLimit
                    | null -> false
                    | v when v.GetType().Name.StartsWith "V2" && (v.GetType().Name.EndsWith "l" || v.GetType().Name.EndsWith "i") -> Convert.ToInt64(prop v "X") >= int64 indexLimit || Convert.ToInt64(prop v "Y") >= int64 indexLimit || Convert.ToInt64(prop v "X") < 0L || Convert.ToInt64(prop v "Y") < 0L
                    | _ -> false
                if indexed && a |> Array.exists beyond then () else
                    let one = StringBuilder()
                    let ok =
                        try
                            one.Append("{\"self\":") |> ignore
                            let s = write one self
                            one.Append(",\"args\":[") |> ignore
                            let aok = a |> Array.mapi (fun j x -> (if j > 0 then one.Append ',' |> ignore); write one x) |> Array.forall id
                            // Copies go in: a member that changes its receiver must not change the samples.
                            // A few members never return for some values (a polygon's or a cell's enumerations); they are left without a call.
                            let result = (let work = Threading.Tasks.Task.Run(fun () -> invoke self a) in if work.Wait 3000 then work.Result else failwith "no answer")
                            let result = if mutator then self else result
                            one.Append("],\"result\":") |> ignore
                            let r = write one result
                            one.Append('}') |> ignore
                            s && aok && r
                        with _ -> false
                    if ok then ((if cases > 0 then sb.Append ',' |> ignore); sb.Append(one) |> ignore; cases <- cases + 1)
        sb.Append("]}") |> ignore
        members.Add(sb.ToString())
    let emit kind isStatic name ps ret from invoke = try emit kind isStatic name ps ret from invoke with _ -> ()
    for c in t.GetConstructors flags do emit "ctor" true ".ctor" (c.GetParameters()) t t.Name (fun _ a -> c.Invoke a)
    for p in t.GetProperties flags do
        if p.GetIndexParameters().Length = 0 && not (isNull p.GetMethod) && not (isSwizzle t p.Name) then emit "property" p.GetMethod.IsStatic p.Name [||] p.PropertyType t.Name (fun s _ -> p.GetValue s)
    for f in t.GetFields flags do if not (isSwizzle t f.Name) then emit "property" f.IsStatic f.Name [||] f.FieldType t.Name (fun s _ -> f.GetValue s)
    for m in t.GetMethods flags do
        if not m.IsSpecialName && not m.IsGenericMethod then emit "method" m.IsStatic m.Name (m.GetParameters()) m.ReturnType t.Name (fun s a -> m.Invoke(s, a))
        elif m.Name.StartsWith "op_" then emit "operator" true m.Name (m.GetParameters()) m.ReturnType t.Name (fun _ a -> m.Invoke(null, a))
    for holder in asm.GetTypes() do
        if holder.IsAbstract && holder.IsSealed && holder.IsPublic then
            for m in holder.GetMethods(BindingFlags.Public ||| BindingFlags.Static) do
                let ps = m.GetParameters()
                if ps.Length >= 1 && ps[0].ParameterType = t && m.IsDefined(typeof<Runtime.CompilerServices.ExtensionAttribute>, false) && not m.IsGenericMethod then
                    emit "extension" false m.Name ps[1..] m.ReturnType holder.Name (fun s a -> m.Invoke(null, Array.append [| s |] a))
    IO.File.WriteAllText(IO.Path.Combine(outDir, typeNameArg + ".json"), "{\"type\":\"" + typeNameArg + "\",\"members\":[\n" + String.Join(",\n", members) + "\n]}\n")
    written <- written + members.Count
    printfn "%s: %d members" typeNameArg members.Count
printfn "%d members in all" written
