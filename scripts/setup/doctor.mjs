import { existsSync } from "node:fs";
import { join } from "node:path";
import { expo, ndkVersion, root, run } from "../tools.mjs";

const [major, minor] = process.versions.node.split(".").map(Number);
const sdk = process.env.ANDROID_HOME;
const problems = [];
if (major < 22 || (major === 22 && minor < 13))
  problems.push("Use Node.js 22.13 or later.");
if (!existsSync(expo))
  problems.push("Run npm ci to install the locked Expo dependencies.");

try {
  const version = run("go", ["version"], root, true);
  console.log(version);
  const match = version.match(/go(\d+)\.(\d+)\.(\d+)/);
  if (
    !match ||
    Number(match[1]) * 1000000 + Number(match[2]) * 1000 + Number(match[3]) < 1027005
  ) {
    problems.push("Install Go 1.27.5 or later.");
  }
} catch {
  problems.push("Install Go on PATH or in .tools/go.");
}
try {
  const java = run("javac", ["-version"], root, true);
  console.log(java);
  if (!/^javac 21(\.|$)/.test(java)) problems.push("Set JAVA_HOME to JDK 21.");
} catch {
  problems.push("Install JDK 21 and set JAVA_HOME.");
}
if (!sdk) problems.push("Set ANDROID_HOME to the Android SDK.");
else {
  for (const path of [
    existsSync(join(sdk, "platforms/android-37.0/android.jar"))
      ? "platforms/android-37.0/android.jar"
      : "platforms/android-37/android.jar",
    "build-tools/37.0.0/source.properties",
    "ndk/" + ndkVersion + "/source.properties",
    "cmake/3.22.1/source.properties",
  ]) {
    if (!existsSync(join(sdk, path))) problems.push("Missing Android SDK file " + path);
  }
}
if (problems.length) throw new Error(problems.join("\n"));
console.log("Android build prerequisites available.");
