import type { Entry } from "@domain";
export interface Filters {
  level: string;
  query: string;
  day: string;
  category: string;
}
export const initial: Filters = { level: "All", query: "", day: "", category: "All" };
export function filterLogs(entries: Entry[], { level, query, day, category }: Filters) {
  const term = query.trim().toLowerCase();
  return entries.filter(
    (e) =>
      (level === "All" || level === e.level) &&
      (category === "All" || category === e.tag) &&
      (!term || (e.tag + " " + e.message).toLowerCase().includes(term)) &&
      (!day || new Date(e.time).toISOString().startsWith(day)),
  );
}
