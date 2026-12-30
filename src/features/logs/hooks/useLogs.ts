import { useMemo, useState } from "react";
import type { Entry } from "@domain";
import { api } from "@services";
import { useForegroundPoll } from "@hooks";
import { sanitize } from "@services/logging/privacy";
import { filterLogs, initial } from "../utils/filterLogs";
export function useLogs() {
  const [items, set] = useState<Entry[]>([]);
  const [filters, update] = useState(initial);
  const [paused, pause] = useState(false);
  const [error, fail] = useState(false);
  const [clearing, busy] = useState(false);
  useForegroundPoll(
    () => api.logs(-1),
    (data) => {
      set(data.map(sanitize));
      fail(false);
    },
    () => fail(true),
    4000,
    !paused && !clearing,
  );
  const entries = useMemo(() => filterLogs(items, filters), [items, filters]);
  const categories = useMemo(() => ["All", ...new Set(items.map((e) => e.tag))], [items]);
  async function clear() {
    busy(true);
    try {
      await api.clear();
      set([]);
      update(initial);
    } finally {
      busy(false);
    }
  }
  return { filters, update, paused, pause, error, entries, categories, clear };
}
