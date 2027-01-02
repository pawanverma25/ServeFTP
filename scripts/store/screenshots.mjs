// Frame reviewed Android captures for the Google Play listing.
import { Buffer } from "node:buffer";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { PNG } from "pngjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const captions = [
  ["Your phone.", "Your file server."],
  ["Start sharing", "in seconds."],
  ["Connect", "with a scan."],
  ["Secure", "by design."],
  ["Watch transfers", "live."],
  ["Control who can", "change files."],
  ["Make it", "yours."],
  ["One tap to", "start sharing."],
];
const mark = readFileSync(join(root, "assets/branding/mark.svg"), "utf8").match(
  / d="([^"]+)"/,
)[1];
const logo = (x, y, s, c) =>
  `<path transform="translate(${x} ${y}) scale(${s / 24})" d="${mark}" fill="${c}" fill-rule="evenodd"/>`;
const box = (x, y, w, h, r, c) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const path = (x, y, d, c, w = 2) =>
  `<path transform="translate(${x} ${y})" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const type = (x, y, value, size, color, weight = 500, anchor = "start") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`;
function art(n, total, content, [a, b], width) {
  const left = (1080 - width) / 2;
  let lines = "";
  for (let i = 0; i < 17; i++) {
    const y = 838 + i * 38;
    lines += path(
      0,
      y,
      "M-5 0H35Q75 0 111 45L187 139M900 248L991 156Q1020 128 1085 128",
      "#343434",
      3,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1920" font-family="Inter">
 <clipPath id="screen"><rect width="${width}" height="1496" rx="36"/></clipPath>
 ${box(0, 0, 1080, 1920, 0, "#0C0C0C")}${lines}
 ${logo(79, 51, 54, "white")}${type(148, 91, "ServeFTP", 34, "white", 700)}
 ${type(994, 91, "0" + n + " / 0" + total, 26, "#ABABAB", 500, "end")}
 ${type(80, 212, a, 90, "white", 700)}${type(80, 308, b, 90, "#C0C0C0", 700)}
 ${box(left - 7, 357, width + 14, 1510, 43, "#383838")}
 <g transform="translate(${left} 364)" clip-path="url(#screen)">${content}</g>
 </svg>`;
}

const target = join(root, "store/google-play/en-US/screenshots");
const fontFiles = ["500Medium/Inter_500Medium.ttf", "700Bold/Inter_700Bold.ttf"].map(
  (name) => join(root, "node_modules/@expo-google-fonts/inter", name),
);
const source = join(root, ".artifacts/play-captures");
const labels = join(source, "captions.json");
const custom = existsSync(labels) ? JSON.parse(readFileSync(labels, "utf8")) : {};
const files = captions
  .map((lines, i) => {
    const name = String(i + 1).padStart(2, "0") + ".png";
    if (!existsSync(join(source, name))) return null;
    const data = readFileSync(join(source, name));
    const { width, height } = PNG.sync.read(data);
    if (width < 800 || height < 1496 || height <= width)
      throw Error("Use a portrait Android capture of at least 800 × 1496 pixels.");
    const frameWidth = Math.min(882, Math.round((width * 1496) / height));
    const safeLines = custom[name] ?? lines;
    if (
      !Array.isArray(safeLines) ||
      safeLines.length !== 2 ||
      safeLines.some(
        (x) => typeof x !== "string" || !x || x.length > 17 || /[<>&]/.test(x),
      )
    )
      throw Error("Use two plain caption lines, 17 characters or fewer each.");
    return {
      name,
      lines: safeLines,
      width: frameWidth,
      content: `<image width="${frameWidth}" height="1496" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/png;base64,${data.toString("base64")}"/>`,
    };
  })
  .filter(Boolean);
if (!files.length) throw Error("No captures. See docs/branding/README.md.");
mkdirSync(target, { recursive: true });
for (const [index, { name, content, lines, width }] of files.entries()) {
  const rendered = new Resvg(art(index + 1, files.length, content, lines, width), {
    font: { loadSystemFonts: false, fontFiles },
  }).render();
  if (rendered.width !== 1080 || rendered.height !== 1920)
    throw Error("Unexpected image dimensions.");
  const png = PNG.sync.write(
    { width: 1080, height: 1920, data: Buffer.from(rendered.pixels) },
    { colorType: 2, deflateLevel: 6 },
  );
  writeFileSync(join(target, name), png);
}
