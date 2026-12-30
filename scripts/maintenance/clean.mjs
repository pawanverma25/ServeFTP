import { existsSync, realpathSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { root } from "../tools.mjs";

// Explicit outputs only. Preserve toolchains, logs, credentials and generated native projects.
const knownOutputs = [
  ".artifacts/apk/ServeFTP.apk",
  ".artifacts/aab/ServeFTP.aab",
  "modules/serve/android/libs/engine.aar",
  "modules/serve/android/libs/engine-sources.jar",
];
const preview = process.argv.includes("--dry-run");
for (const output of knownOutputs) {
  const file = join(realpathSync(root), output);
  if (!existsSync(file)) continue;
  if (realpathSync(file) !== file) throw new Error("Refusing linked path: " + file);
  console.log(preview ? "Would remove" : "Removing", output);
  if (!preview) unlinkSync(file);
}
