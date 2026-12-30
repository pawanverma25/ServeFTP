import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { run, tools } from "../tools.mjs";

const directory = join(tools, "ktlint");
const filename = "ktlint-cli-1.7.1-all.jar";
const jar = join(directory, filename);
const checksum = "5f3de4ee4014137b05c72ed68eb46fe686aeb11fbdef27faf77f55d51c1b2536";
const present = existsSync(jar);

async function download() {
  const response = await fetch(
    "https://repo.maven.apache.org/maven2/com/pinterest/ktlint/ktlint-cli/1.7.1/" +
      filename,
  );
  if (!response.ok) throw new Error("ktlint download failed " + response.status);
  return Buffer.from(await response.arrayBuffer());
}

const bytes = present ? readFileSync(jar) : await download();
if (createHash("sha256").update(bytes).digest("hex") !== checksum)
  throw new Error("ktlint checksum mismatch for " + jar);
if (!present) {
  mkdirSync(directory, { recursive: true });
  writeFileSync(jar, bytes);
}

run("java", [
  "-Xmx384m",
  "-jar",
  jar,
  ...(process.argv.includes("--format") ? ["--format"] : []),
  "modules/serve/android/src/**/*.kt",
]);
