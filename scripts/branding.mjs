import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { PNG } from "pngjs";

const mark = readFileSync("assets/branding/mark.svg", "utf8");
const feature = readFileSync("assets/branding/feature.svg", "utf8").replace(
  /<image href="mark.svg"[^>]+\/>/,
  mark.replace("<svg ", '<svg width="24" height="24" '),
);
const store = "store/google-play/en-US";
const font = {
  loadSystemFonts: false,
  fontFiles: ["700Bold", "500Medium"].map((weight) =>
    resolve("node_modules/@expo-google-fonts/inter", weight, "Inter_" + weight + ".ttf"),
  ),
};

function render(file, width, viewBox, transparent = false) {
  const banner = !viewBox;
  const height = banner ? 500 : width;
  const source = banner ? feature : mark.replace("0 0 24 24", viewBox);
  const image = new Resvg(source, {
    background: transparent ? "transparent" : "black",
    fitTo: { mode: "width", value: width },
    font,
  }).render();
  const rgba = image.asPng();
  // The Play feature image must be 24-bit RGB, even when all alpha values are opaque.
  const expected = banner ? PNG.sync.write(PNG.sync.read(rgba), { colorType: 2 }) : rgba;
  if (process.argv.includes("--write")) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, expected);
  }
  const saved = readFileSync(file);
  const decoded = PNG.sync.read(saved);
  assert.equal(decoded.width, width, file);
  assert.equal(decoded.height, height, file);
  assert.equal(saved[25], banner ? 2 : 6, file);
  assert.ok(decoded.data.equals(PNG.sync.read(expected).data), "Regenerate " + file);
  if (width === 512) assert.ok(saved.length <= 1024 * 1024, file);
  console.log(file, width + " × " + height);
}

render("assets/icons/launcher.png", 1024, "-3 -3 30 30");
render("assets/icons/foreground.png", 1024, "-9 -9 42 42", true);
render("assets/icons/monochrome.png", 1024, "-9 -9 42 42", true);
render("assets/splash/logo.png", 1024, "-7 -7 38 38", true);
render(store + "/icon/serveftp.png", 512, "-3 -3 30 30");
render(store + "/feature-graphic/serveftp.png", 1024);

const shots = store + "/screenshots";
const captures = existsSync(shots)
  ? readdirSync(shots).filter((file) => file.endsWith(".png"))
  : [];
for (const file of captures) {
  const data = readFileSync(resolve(shots, file));
  const { width, height } = PNG.sync.read(data);
  assert.equal(width, 1080, file);
  assert.equal(height, 1920, file);
  assert.equal(data[25], 2, file);
}
assert.ok(captures.length <= 8, "Play accepts at most eight phone screenshots");
if (captures.length < 2)
  console.warn("Listing incomplete. Capture at least two genuine phone screenshots.");
