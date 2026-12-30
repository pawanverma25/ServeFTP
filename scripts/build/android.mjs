import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { root, run, windows } from "../tools.mjs";

const format = process.argv[2];
if (!["apk", "aab"].includes(format)) throw new Error("Choose apk or aab.");
process.env.NODE_ENV = "production";
await import("../setup/setup.mjs");

const android = join(root, "android");
const apk = format === "apk";
const args = [
  ":serve:testDebugUnitTest",
  apk ? ":app:assembleRelease" : ":app:bundleRelease",
  "--max-workers=1",
  "--no-parallel",
  "--no-daemon",
];
if (windows) run("cmd.exe", ["/d", "/c", "gradlew.bat", ...args], android);
else run("sh", ["./gradlew", ...args], android);

const output = join(
  android,
  "app",
  "build",
  "outputs",
  apk ? "apk" : "bundle",
  "release",
);
const destination = join(root, ".artifacts", format);
mkdirSync(destination, { recursive: true });
const artifact = join(destination, "ServeFTP." + format);
copyFileSync(join(output, "app-release." + format), artifact);
console.log("Local release-mode test build:", artifact);
console.log("Use production credentials through EAS before distribution.");
