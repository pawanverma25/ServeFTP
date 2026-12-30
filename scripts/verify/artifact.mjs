import { createHash } from "node:crypto";
import { createReadStream, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { root, run, windows } from "../tools.mjs";

const format = process.argv[2] ?? "apk";
if (!["apk", "aab"].includes(format)) throw new Error("Choose apk or aab.");
const artifact = join(root, ".artifacts", format, "ServeFTP." + format);
const entries = new Set(run("jar", ["tf", artifact], root, true).split(/\r?\n/));
const apk = format === "apk";
const prefix = apk ? "" : "base/";
for (const entry of [
  apk ? "AndroidManifest.xml" : "manifest/AndroidManifest.xml",
  apk ? "classes.dex" : "dex/classes.dex",
  "assets/index.android.bundle",
  "lib/arm64-v8a/libgojni.so",
  "lib/x86_64/libgojni.so",
]) {
  if (!entries.has(prefix + entry)) throw new Error("Missing " + entry);
}

if (apk) {
  const sdk = join(process.env.ANDROID_HOME, "build-tools", "37.0.0");
  run("java", [
    "-jar",
    join(sdk, "lib", "apksigner.jar"),
    "verify",
    "--verbose",
    artifact,
  ]);
  run(join(sdk, windows ? "zipalign.exe" : "zipalign"), [
    "-c",
    "-P",
    "16",
    "4",
    artifact,
  ]);
} else {
  const report = run(
    "jarsigner",
    ["-J-Duser.language=en", "-verify", artifact],
    root,
    true,
  );
  if (!report.includes("jar verified.")) throw new Error("Unsigned Android bundle");
}

const hash = createHash("sha256");
for await (const chunk of createReadStream(artifact)) hash.update(chunk);
const checksum = hash.digest("hex") + "  " + basename(artifact);
writeFileSync(artifact + ".sha256", checksum + "\n");
console.log(checksum);
