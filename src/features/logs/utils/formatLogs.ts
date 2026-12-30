import type { Entry } from "@domain";
import { sanitize } from "@services/logging/privacy";
export function formatEntry(e: Entry) {
  const { time, level, tag, message } = sanitize(e);
  return [new Date(time).toISOString(), level, tag, message].join("  ");
}
export function formatLogs(entries: Entry[], json: boolean) {
  return json
    ? JSON.stringify(entries.map(sanitize), null, 2)
    : entries.map(formatEntry).join("\n");
}
