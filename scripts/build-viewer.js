import { build } from "esbuild";

await build({
  entryPoints: ["viewer/app.js"],
  outfile: "viewer/app.bundle.js",
  bundle: true,
  minify: true,
  sourcemap: true,
  platform: "browser",
  target: ["es2022"]
});

console.log("Built viewer/app.bundle.js");
