import { filterLogs, initial } from "@features/logs/utils/filterLogs";
import { formatLogs } from "@features/logs/utils/formatLogs";
import { shareLogFile } from "@services/logging/export";
import { events } from "../fixtures/server";
import { File } from "expo-file-system";
import { shareAsync } from "expo-sharing";
it("combines category, text, UTC and severity filters", () => {
  const subset = filterLogs(events, {
    level: "WARN",
    day: "2026-01-01",
    query: "REJECT",
    category: "Auth",
  });
  expect(subset).toEqual(events.slice(0, 1));
  expect(JSON.parse(formatLogs(subset, true))).toEqual(subset);
  expect(formatLogs(subset, false)).not.toContain("Opened");
  expect(filterLogs(events, initial)).toEqual(events);
  expect(
    filterLogs(events, { ...initial, category: "App", day: "2026-01-01" }),
  ).toHaveLength(0);
});
it.each([true, false])(
  "withholds arbitrary secrets and private paths in export (JSON %s)",
  (json) => {
    const raw = {
      ...events[0],
      tag: "192.0.2.1",
      message: "pass secret /storage/user/file",
      extra: "private",
    };
    expect(formatLogs([raw], json)).not.toMatch(/192|secret|storage|private/);
    expect(
      formatLogs([{ ...events[0], message: "Upload closed · 42 bytes" }], json),
    ).toContain("42 bytes");
  },
);
it("shares a cache file then removes it after the Android handoff", async () => {
  jest.useFakeTimers();
  try {
    const file = { uri: "test", write: jest.fn(), delete: jest.fn(), exists: true };
    (File as unknown as jest.Mock).mockImplementation(() => file);
    await shareLogFile("[]", true);
    expect(file.write).toHaveBeenCalledWith("[]");
    expect(shareAsync).toHaveBeenCalledWith("test", { mimeType: "application/json" });
    expect(file.delete).not.toHaveBeenCalled();
    jest.advanceTimersByTime(600000);
    expect(file.delete).toHaveBeenCalled();
  } finally {
    jest.useRealTimers();
  }
});
