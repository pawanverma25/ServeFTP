import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const windows = process.platform === "win32";
export const engine = join(root, "engine");
export const libraries = join(root, "modules", "serve", "android", "libs");
export const tools = join(root, ".tools");
export const expo = join(root, "node_modules", "expo", "bin", "cli");
export const ndkVersion = "27.1.12297006";

const env = process.env;
env.GOBIN = join(tools, "bin");
const goRoot = join(tools, "go");
if (existsSync(join(goRoot, "bin", windows ? "go.exe" : "go"))) {
  env.GOROOT = goRoot;
  env.PATH = join(goRoot, "bin") + delimiter + env.PATH;
}

if (windows) {
  const jbr = join(
    env.ProgramFiles ?? "C:\\Program Files",
    "Android",
    "Android Studio",
    "jbr",
  );
  if (existsSync(jbr)) env.JAVA_HOME ||= jbr;
  if (env.LOCALAPPDATA)
    env.ANDROID_HOME ||= env.ANDROID_SDK_ROOT || join(env.LOCALAPPDATA, "Android", "Sdk");
}
if (env.ANDROID_SDK_ROOT) env.ANDROID_HOME ||= env.ANDROID_SDK_ROOT;
if (env.ANDROID_HOME) env.ANDROID_NDK_HOME = join(env.ANDROID_HOME, "ndk", ndkVersion);
if (env.JAVA_HOME) env.PATH = join(env.JAVA_HOME, "bin") + delimiter + env.PATH;
env.PATH = env.GOBIN + delimiter + env.PATH;

export function run(program, args, cwd = root, capture = false) {
  const result = spawnSync(program, args, {
    cwd,
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(
      [program, ...args].join(" ") + " failed with " + (result.signal || result.status),
    );
  }
  return result.stdout?.trim();
}

export function prebuild() {
  run(process.execPath, [
    expo,
    "prebuild",
    "--platform",
    "android",
    "--no-install",
    "--no-clean",
  ]);
}
