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
// ---- sample values per type (three each, none degenerate) ----
let samples = Dictionary<string, obj[]>()
let add n (xs: obj list) = samples[n] <- Array.ofList xs
add "Double" [ box 0.5; box -2.0; box 3.25 ]
add "Single" [ box 0.5f; box -2.0f; box 3.25f ]
add "Int32" [ box 2; box 1; box 0 ]
add "Int64" [ box 2L; box 1L; box 0L ]
add "Boolean" [ box true; box false; box true ]
add "V2d" [ v2 1.0 2.0; v2 -0.5 4.0; v2 3.0 -1.25 ]
add "V3d" [ v3 1.0 2.0 3.0; v3 -0.5 4.0 0.25; v3 3.0 -1.25 2.0 ]
add "V4d" [ v4 1.0 2.0 3.0 4.0; v4 -0.5 4.0 0.25 2.0; v4 3.0 -1.25 2.0 1.0 ]
let conv (target: string) (source: string) = samples[target] <- samples[source] |> Array.map (fun v -> Activator.CreateInstance(ty target, [| v |]))
for (t, s) in [ "V2f", "V2d"; "V3f", "V3d"; "V4f", "V4d"; "V2i", "V2d"; "V3i", "V3d"; "V4i", "V4d"; "V2l", "V2d"; "V3l", "V3d"; "V4l", "V4d" ] do (try conv t s with _ -> ())
let rot (axis: obj) (angle: float) = call (ty "Rot3d") "Rotation" [| axis; box angle |]
let unit (v: obj) = prop v "Normalized"
add "Rot3d" [ rot (unit (v3 1.0 2.0 3.0)) 0.7; rot (v3 0.0 0.0 1.0) -1.2; rot (unit (v3 -1.0 0.5 0.25)) 2.1 ]
add "Euclidean3d" [ for (r, t) in Array.zip samples["Rot3d"] samples["V3d"] -> make "Euclidean3d" [| r; t |] ]
add "Similarity3d" [ for (s, e) in Array.zip [| 2.0; 0.5; 1.5 |] samples["Euclidean3d"] -> make "Similarity3d" [| box s; e |] ]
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
add "Ray3d" [ for (o, d) in Array.zip samples["V3d"] [| v3 0.0 0.0 1.0; unit (v3 1.0 1.0 0.5); unit (v3 -2.0 1.0 0.0) |] -> make "Ray3d" [| o; d |] ]
add "Plane3d" [ for (n, p) in Array.zip [| v3 0.0 0.0 1.0; unit (v3 1.0 1.0 0.5); unit (v3 -2.0 1.0 0.0) |] samples["V3d"] -> make "Plane3d" [| n; p |] ]
add "Line3d" [ make "Line3d" [| v3 0.0 0.0 0.0; v3 1.0 2.0 3.0 |]; make "Line3d" [| v3 -1.0 0.5 2.0; v3 3.0 0.5 -2.0 |]; make "Line3d" [| v3 2.0 2.0 2.0; v3 2.5 -1.0 4.0 |] ]
add "Sphere3d" [ make "Sphere3d" [| v3 0.0 0.0 0.0; box 1.0 |]; make "Sphere3d" [| v3 1.0 2.0 3.0; box 2.5 |]; make "Sphere3d" [| v3 -2.0 0.5 1.0; box 0.75 |] ]
add "Hull3d" [ for b in samples["Box3d"] -> make "Hull3d" [| b |] ]
add "FastHull3d" [ for h in samples["Hull3d"] -> make "FastHull3d" [| h |] ]
add "OrientedBox3d" [ for (b, e) in Array.zip samples["Box3d"] samples["Euclidean3d"] -> make "OrientedBox3d" [| b; e |] ]
for KeyValue(n, xs) in List.ofSeq samples do
    if n <> "Boolean" && not (n.EndsWith "[]") then samples[n + "[]"] <- [| (let a = Array.CreateInstance((if xs[0].GetType().Namespace = "System" then xs[0].GetType() else ty n), xs.Length) in (xs |> Array.iteri (fun i x -> a.SetValue(x, i)); box a)) |]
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
        elif n.Length = 3 && n[0] = 'V' && n[1] = '2' then comps [ "X"; "Y" ]
        elif n.Length = 3 && n[0] = 'V' && n[1] = '3' then comps [ "X"; "Y"; "Z" ]
        elif n.Length = 3 && n[0] = 'V' && n[1] = '4' then comps [ "X"; "Y"; "Z"; "W" ]
        elif n.Length = 4 && n[0] = 'M' then tagged n (fun () -> numbers (prop v "Elements" :?> Collections.IEnumerable |> Seq.cast<obj> |> Seq.map num); true)
        else
        match n with
        | "Rot3d" -> comps [ "W"; "X"; "Y"; "Z" ]
        | "Rot2d" -> comps [ "Angle" ]
        | "Euclidean3d" -> parts n [ prop v "Rot"; prop v "Trans" ]
        | "Similarity3d" -> parts n [ prop v "Scale"; prop v "Euclidean" ]
        | "Scale3d" | "Shift3d" -> comps [ "X"; "Y"; "Z" ]
        | "Affine3d" -> parts n [ prop v "Linear"; prop v "Trans" ]
        | "Trafo3d" -> parts n [ prop v "Forward"; prop v "Backward" ]
        | "Box3d" | "Box2d" | "Box3f" | "Box2f" | "Box3i" | "Box2i" | "Range1d" | "Range1f" | "Range1i" -> parts n [ prop v "Min"; prop v "Max" ]
        | "Ray3d" | "Ray2d" -> parts n [ prop v "Origin"; prop v "Direction" ]
        | "Plane3d" -> parts n [ prop v "Normal"; prop v "Distance" ]
        | "Line3d" | "Line2d" -> parts n [ prop v "P0"; prop v "P1" ]
        | "Sphere3d" -> parts n [ prop v "Center"; prop v "Radius" ]
        | "Hull3d" -> parts n [ prop v "PlaneArray" ]
        | "FastHull3d" -> parts n [ prop v "Hull" ]
        | "OrientedBox3d" -> parts n [ prop v "Box"; prop v "Trafo" ]
        | _ -> false
let rec typeName (t: Type) = if t.IsArray then typeName (t.GetElementType()) + "[]" else t.Name
let flags = BindingFlags.Public ||| BindingFlags.Instance ||| BindingFlags.Static ||| BindingFlags.DeclaredOnly
let swizzle = Text.RegularExpressions.Regex "^[XYZWOIN]{2,4}$"
let skipName (n: string) = n = "Equals" || n = "GetHashCode" || n = "ToString" || n = "Parse" || n = "GetObjectData" || n = "CopyTo" || n = "GetEnumerator" || n.StartsWith "set_" || n = "op_Explicit" || n = "op_Implicit"
IO.Directory.CreateDirectory outDir |> ignore
let mutable written = 0
for typeNameArg in args[2..] do
    let t = ty typeNameArg
    let members = List<string>()
    let emit (kind: string) (isStatic: bool) (name: string) (ps: ParameterInfo[]) (ret: Type) (from: string) (invoke: obj -> obj[] -> obj) =
        if skipName name || ret = typeof<Void> || ps |> Array.exists (fun p -> p.ParameterType.IsByRef || p.IsOut) then () else
        let need = [ if not isStatic then typeNameArg
                     for p in ps -> typeName p.ParameterType ]
        let sb = StringBuilder()
        sb.Append("{\"kind\":\"").Append(kind).Append("\",\"static\":").Append(if isStatic then "true" else "false").Append(",\"name\":\"").Append(name).Append("\",\"from\":\"").Append(from).Append("\",\"params\":[").Append(String.Join(",", ps |> Array.map (fun p -> "\"" + typeName p.ParameterType + "\""))).Append("],\"returns\":\"").Append(typeName ret).Append("\",\"cases\":[") |> ignore
        let mutable cases = 0
        if need |> List.forall samples.ContainsKey then
            for i in 0 .. 2 do
                let pick (n: string) (j: int) = let xs = samples[n] in xs[(i + j) % xs.Length]
                let self = if isStatic then null else pick typeNameArg 0
                let a = ps |> Array.mapi (fun j p -> pick (typeName p.ParameterType) (j + 1))
                let one = StringBuilder()
                let ok =
                    try
                        one.Append("{\"self\":") |> ignore
                        let s = write one self
                        one.Append(",\"args\":[") |> ignore
                        let aok = a |> Array.mapi (fun j x -> (if j > 0 then one.Append ',' |> ignore); write one x) |> Array.forall id
                        // Copies go in: a member that changes its receiver must not change the samples.
                        let result = invoke self a
                        one.Append("],\"result\":") |> ignore
                        let r = write one result
                        one.Append('}') |> ignore
                        s && aok && r
                    with _ -> false
                if ok then ((if cases > 0 then sb.Append ',' |> ignore); sb.Append(one) |> ignore; cases <- cases + 1)
        sb.Append("]}") |> ignore
        members.Add(sb.ToString())
    for c in t.GetConstructors flags do emit "ctor" true ".ctor" (c.GetParameters()) t t.Name (fun _ a -> c.Invoke a)
    for p in t.GetProperties flags do
        if p.GetIndexParameters().Length = 0 && not (isNull p.GetMethod) && not (swizzle.IsMatch p.Name) then emit "property" p.GetMethod.IsStatic p.Name [||] p.PropertyType t.Name (fun s _ -> p.GetValue s)
    for f in t.GetFields flags do if not (swizzle.IsMatch f.Name) then emit "property" f.IsStatic f.Name [||] f.FieldType t.Name (fun s _ -> f.GetValue s)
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
