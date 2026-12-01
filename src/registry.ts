// The package's classes under one global name, globalThis.__wombatVectors. Bindings from other languages (the F#
// ones of Aardvark.Portable) read a class's static members there, without an import of their own per member; the
// object is the package's own namespace, so it holds whatever the package exports.
import * as all from "./index.js";

(globalThis as { __wombatVectors?: unknown }).__wombatVectors = all;
