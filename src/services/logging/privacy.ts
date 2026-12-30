import type { Entry } from "@domain";

// Native diagnostics use a fixed vocabulary. Never forward free-form provider errors.
const tags = new Set([
  "App",
  "Auth",
  "Session",
  "Server",
  "Logs",
  "Network",
  "Transfer",
  "Settings",
  "Storage",
  "Tile",
  "Widget",
  "FTPS",
  "SFTP",
]);
const allowed = new Set([
  "Preferences saved",
  "Folder selected",
  "Opened",
  "Action failed",
  "Screen changed",
  "Export prepared",
  "Interface crashed",
  "Diagnostic mode changed",
  "Hotspot unavailable",
  "Open ServeFTP to start sharing",
  "Stopped",
  "Toggle requested",
  "Signed in",
  "Login rejected",
  "Connected",
  "Disconnected",
  "Select a readable folder in Settings",
  "Connect to Wi-Fi or enable a hotspot and select its address",
  "Check ports, SSH key and local network permissions",
  "Network disconnected",
  "Idle shutdown",
]);
export function sanitize({ time, level, tag, message }: Entry): Entry {
  const safe =
    allowed.has(message) ||
    /^(Upload|Download) closed · \d+ bytes$/.test(message) ||
    /^Started (FTPS \d+( · SFTP \d+)?|SFTP \d+)$/.test(message);
  return {
    time,
    level,
    tag: tags.has(tag) ? tag : "App",
    message: safe ? message : "Details withheld",
  };
}
