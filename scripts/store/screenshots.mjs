// Store artwork only. UI studies and actual Android captures use separate outputs.
import { Buffer } from "node:buffer";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { PNG } from "pngjs";
import QRCode from "qrcode";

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
const power = (x, y, c) => path(x, y, "M0 -16V0 M-10 -10A15 15 0 1 0 10 -10", c, 3);
const folder = "M2 7V5Q2 3 4 3H9L12 6H20Q22 6 22 8V10M2 7V19Q2 21 4 21H19L23 10H7L3 20";
const tabIcons = [
  "M2 10L12 2L22 10V21H15V14H9V21H2Z",
  "M1 12H6L10 2L15 22L19 12H23",
  "M3 4H18V20H3ZM7 9H14M7 14H13",
  "M2 7H6M12 7H22M2 17H12M18 17H22M6 7a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M12 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
];

// All content below is synthetic. The QR points into a reserved documentation network.
function study(n) {
  const dark = [3, 5, 7, 8].includes(n);
  const bg = dark ? "#0D161B" : "#F2F5F7",
    panel = dark ? "#18242B" : "#FFFFFF";
  const ink = dark ? "#F6F9FA" : "#13282E",
    muted = dark ? "#B0BFC7" : "#536972",
    line = dark ? "#32434A" : "#DFE7EB";
  const accent = n === 7 ? "#8250CB" : "#087C68",
    green = dark ? "#7EE8BB" : "#08624A",
    tint = dark ? "#183835" : "#DFF2EE";
  const title = (y, v, size = 19) => type(32, y, v, size, ink, 700);
  const text = (y, v) => type(32, y, v, 14, muted);
  const mid = (x, y, v, size = 14, c = ink) => type(x, y, v, size, c, 700, "middle");
  const btn = (x, y, w, v, on = false) =>
    box(x, y, w, 48, 16, on ? accent : bg) +
    mid(x + w / 2, y + 29, v, 14, on ? "white" : ink);
  const card = (y, h) => box(16, y, 368, h, 24, panel);
  const chips = (y, labels, selected = 0) =>
    labels
      .map((label, i) => {
        const width = (336 - (labels.length - 1) * 8) / labels.length;
        return btn(32 + i * (width + 8), y, width, label, i === selected);
      })
      .join("");
  const shortcuts = (y) =>
    card(y, 142) +
    btn(32, y + 16, 336, "How to connect") +
    btn(32, y + 78, 336, "Add Android shortcuts");
  const group = (y, label, value, open = false) =>
    title(y, label, 16) +
    text(y + 22, value) +
    path(342, y, open ? "M0 9L7 2L14 9" : "M0 2L7 9L14 2", muted);
  const tab = n === 5 ? 1 : n === 6 || n === 7 ? 3 : 0;
  const active = [1, 3, 5].includes(n);
  let ui =
    box(0, 0, 400, 748, 0, bg) +
    box(16, 14, 40, 40, 13, accent) +
    path(24, 21, folder, "white") +
    type(66, 43, ["ServeFTP", "Activity", "", "Settings"][tab], 24, ink, 700) +
    box(306, 19, 78, 31, 16, tint) +
    mid(345, 39, active ? "Online" : "Offline", 12, active ? green : muted);
  if (n === 1 || n === 3) {
    ui +=
      card(68, 306) +
      box(32, 91, 10, 10, 5, green) +
      type(51, 101, "Server online", 14, green, 700) +
      type(288, 101, "192.0.2.3", 14, muted) +
      box(143, 119, 114, 114, 57, accent) +
      box(145, 121, 110, 110, 55, tint) +
      box(155, 131, 90, 90, 45, accent) +
      power(200, 176, "white") +
      mid(200, 261, "Stop server", 22) +
      mid(200, 285, "FTPS + SFTP · Read only", 14, muted) +
      box(32, 300, 336, 1, 0, line);
    ["Connected", "Uploads", "Downloads"].forEach((v, i) => {
      ui +=
        mid(86 + i * 114, 330, ["2", "2.4 MB/s", "8.2 MB/s"][i]) +
        mid(86 + i * 114, 350, v, 12, muted);
    });
    ui +=
      card(388, 245) +
      title(425, "Connect a device") +
      chips(443, ["FTPS", "SFTP"], 1) +
      text(519, "Connection URL") +
      title(544, "sftp://serveftp@192.0.2.3:2222", 16) +
      btn(32, 568, 163, "Show QR code", true) +
      btn(205, 568, 163, "Login details");
  }
  if (n === 2 || n === 4) {
    ui +=
      card(68, n === 2 ? 385 : 580) +
      title(108, "Share in three steps", 20) +
      type(332, 106, n === 2 ? "1 / 3" : "3 / 3", 13, muted);
    for (let i = 0; i < 3; i++)
      ui += box(32 + i * 115, 131, 106, 5, 3, i === 0 || n === 4 ? accent : line);
    ui +=
      box(163, 154, 74, 74, 37, tint) +
      `<g transform="translate(181 171) scale(1.6)">` +
      path(
        0,
        0,
        n === 2 ? folder : "M12 3L21 7V12Q21 19 12 23Q3 19 3 12V7ZM8 12L11 15L16 10",
        ink,
      ) +
      "</g>";
    if (n === 2)
      ui +=
        title(268, "What would you like to share?") +
        text(301, "Only the folder you choose and its contents") +
        text(324, "will be visible. Connect both devices to the") +
        text(347, "same Wi-Fi or hotspot.") +
        btn(32, 385, 336, "Choose folder", true) +
        shortcuts(467);
    else
      ui +=
        title(265, "Choose a secure connection") +
        chips(284, ["Both", "FTPS", "SFTP"]) +
        text(362, "FTPS and SFTP both encrypt transfers.") +
        text(384, "Choose Both if you are unsure which your") +
        text(406, "client supports.") +
        text(440, "Username") +
        title(462, "serveftp", 16) +
        text(496, "Password") +
        title(518, "••••••••••••", 16) +
        text(551, "You can change your login in Settings.") +
        text(572, "Start the server on Home when you are ready.") +
        btn(32, 585, 336, "Save and go to Home", true);
  }
  if (n === 5) {
    ui += card(68, 328) + title(108, "2 active transfers", 20);
    [0, 1].forEach((i) => {
      const x = 32 + i * 174;
      ui +=
        type(x, 145, i ? "Downloads" : "Uploads", 14, muted) +
        type(x, 174, i ? "8.2 MB/s" : "2.4 MB/s", 18, ink, 700);
      const heights = [
        14, 6, 3, 17, 23, 34, 22, 27, 18, 12, 10, 15, 37, 30, 43, 33, 29, 24, 28, 36,
      ];
      for (let k = 0; k < 20; k++) {
        const h = heights[(k + i * 7) % 20];
        ui += box(x + k * 8, 234 - h, 6, h, 3, i ? ink : green);
      }
      ui += type(x, 258, i ? "156.0 MB total" : "42.0 MB total", 13, muted);
    });
    ui +=
      title(287, "Holiday.zip", 15) +
      text(309, "Sending · 156 MB / 240 MB · 65% · ~11s left") +
      box(32, 321, 336, 7, 4, line) +
      box(32, 321, 218, 7, 4, green) +
      title(355, "Album.zip", 15) +
      text(377, "Receiving · 42 MB") +
      card(410, 235) +
      title(450, "Connected devices");
    [0, 1].forEach((i) => {
      const y = 470 + i * 83;
      ui +=
        box(32, y, 336, 1, 0, line) +
        title(y + 30, "192.0.2." + (4 + i), 16) +
        box(32, y + 42, 62, 23, 11, tint) +
        mid(63, y + 58, i ? "FTPS" : "SFTP", 12) +
        type(106, y + 58, i ? "32s" : "1m 12s", 13, muted) +
        box(249, y + 16, 119, 48, 16, bg) +
        mid(309, y + 45, "Disconnect", 14, "#FFABA6");
    });
  }
  if (n === 6)
    ui +=
      card(68, 360) +
      title(107, "Sharing") +
      btn(32, 126, 336, "Photos") +
      text(203, "Changing folders immediately resets access") +
      text(225, "to read-only.") +
      title(257, "File permissions", 16) +
      chips(275, ["Read only", "Upload", "Full"]) +
      text(352, "Clients can browse and download files.") +
      group(385, "Authentication", "Username and password") +
      card(442, 218) +
      title(481, "Server") +
      group(516, "Network &amp; hotspot", "Automatic") +
      group(570, "Transfer protocols", "FTPS + SFTP") +
      group(624, "Connection limits", "5 clients · 300s timeout");
  if (n === 7) {
    ui +=
      card(68, 560) +
      title(108, "Preferences") +
      group(148, "Appearance", "Dark · Comfortable", true) +
      box(32, 192, 336, 78, 16, bg) +
      box(48, 209, 44, 44, 16, accent) +
      path(58, 218, folder, "white") +
      type(105, 227, "Preview", 16, ink, 700) +
      type(105, 249, "Dark · Iris", 14, muted) +
      chips(288, ["System", "Light", "Dark", "AMOLED"], 2);
    ["#087C68", "#385FC6", "#8250CB", "#CC5841", "#E7B43E", "#5199A4"].forEach(
      (color, i) => {
        ui += box(39 + i * 54, 358, 38, 38, 19, color);
      },
    );
    ui +=
      path(157, 369, "M0 8L6 14L18 2", "white", 2.5) +
      text(428, "Custom accent · hex") +
      box(32, 440, 336, 48, 14, bg) +
      type(48, 471, "#8250CB", 16, ink) +
      chips(505, ["Comfortable", "Compact"]) +
      group(587, "Log retention", "7 days · 10 MB");
  }
  ui += box(0, 672, 400, 76, 0, panel);
  ["Home", "Activity", "Logs", "Settings"].forEach((v, i) => {
    const x = 50 + 100 * i;
    if (tab === i) ui += box(x - 29, 680, 58, 35, 18, accent);
    ui +=
      path(x - 12, 686, tabIcons[i], tab === i ? "white" : muted) +
      mid(x, 735, v, 12, tab === i ? ink : muted);
  });
  if (n === 3) {
    ui +=
      '<rect width="400" height="748" fill="black" opacity=".45"/>' +
      box(0, 87, 400, 735, 28, panel) +
      title(132, "Connection details") +
      btn(280, 102, 88, "Close") +
      chips(166, ["FTPS", "SFTP"], 1);
    const qr = QRCode.create("sftp://serveftp@192.0.2.3:2222").modules;
    ui += box(84, 232, 232, 232, 16, "white");
    const unit = Math.floor(232 / (qr.size + 8));
    for (let i = 0; i < qr.size; i++)
      for (let j = 0; j < qr.size; j++)
        if (qr.get(i, j))
          ui += box(
            200 + (j - qr.size / 2) * unit,
            348 + (i - qr.size / 2) * unit,
            unit,
            unit,
            0,
            "black",
          );
    ui +=
      mid(200, 495, "Scan with a compatible file transfer app.", 13, muted) +
      mid(200, 516, "Enter the password separately.", 13, muted);
    ["Host", "SFTP port", "Username", "Password"].forEach((name, i) => {
      ui +=
        text(551 + 52 * i, name) +
        title(572 + 52 * i, ["192.0.2.3", "2222", "serveftp", "••••••••••••"][i], 16) +
        path(342, 540 + 52 * i, "M0 0H14V14H0ZM5 14V19H19V5H14", muted);
    });
  }
  if (n === 8) {
    ui =
      box(0, 0, 400, 748, 0, "#202124") +
      type(32, 63, "Quick Settings", 20, "white", 700) +
      box(32, 90, 336, 96, 48, "#C2EDD9") +
      logo(56, 117, 42, "#152D26") +
      type(119, 132, "ServeFTP", 19, "#152D26", 700) +
      type(119, 157, "2 devices", 15, "#152D26") +
      type(32, 268, "Home screen", 20, "white", 700) +
      box(32, 297, 94, 94, 34, "#C2EDD9") +
      power(79, 344, "#152D26") +
      box(146, 297, 222, 94, 34, "#C2EDD9") +
      type(166, 338, "ServeFTP", 16, "#152D26", 700) +
      type(166, 360, "Online", 14, "#152D26") +
      box(291, 314, 60, 60, 30, "#195943") +
      power(321, 344, "white") +
      box(32, 413, 336, 179, 34, "#C2EDD9") +
      type(57, 467, "ServeFTP", 21, "#152D26", 700) +
      type(57, 492, "Online", 16, "#152D26") +
      box(278, 433, 66, 66, 33, "#195943") +
      power(311, 466, "white") +
      type(57, 537, "2 devices", 15, "#152D26", 700) +
      type(57, 566, "↑ 2.4 MB/s      ↓ 8.2 MB/s", 17, "#152D26", 700);
  }
  return `<g transform="scale(2)">${ui}</g>`;
}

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

const captures = process.argv.includes("--captures");
const target = join(
  root,
  "store",
  captures ? "google-play/en-US/screenshots" : "previews/en-US",
);
const fontFiles = ["500Medium/Inter_500Medium.ttf", "700Bold/Inter_700Bold.ttf"].map(
  (name) => join(root, "node_modules/@expo-google-fonts/inter", name),
);
const source = join(root, ".artifacts/play-captures");
const labels = join(source, "captions.json");
const custom =
  captures && existsSync(labels) ? JSON.parse(readFileSync(labels, "utf8")) : {};
const files = captions
  .map((lines, i) => {
    const name = String(i + 1).padStart(2, "0") + ".png";
    if (!captures) return { name, content: study(i + 1), lines, width: 800 };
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
if (!files.length) throw Error("No captures. See store/previews/README.md.");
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
