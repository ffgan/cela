import { spawn } from "node:child_process";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { build } from "esbuild";

const entryPoints = (await readdir("scripts/lib"))
  .filter((name) => name.endsWith(".test.ts"))
  .map((name) => join("scripts/lib", name));

await build({
  entryPoints,
  bundle: true,
  platform: "node",
  format: "cjs",
  outdir: "build/test",
  outbase: "scripts/lib",
});

const testFiles = (await readdir("build/test"))
  .filter((name) => name.endsWith(".test.js"))
  .map((name) => `build/test/${name}`);

const child = spawn("node", ["--test", ...testFiles], { stdio: "inherit" });
const code = await new Promise<number>((resolve, reject) => {
  child.on("error", reject);
  child.on("exit", (status) => resolve(status ?? 1));
});
process.exit(code);
