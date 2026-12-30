import { Chips, Field, T } from "@components/ui";
import type { Filters } from "../utils/filterLogs";
export function LogFilters({
  filters: f,
  update,
  categories,
}: {
  filters: Filters;
  update: (f: Filters) => void;
  categories: string[];
}) {
  return (
    <>
      <Field
        label="Search messages or category"
        value={f.query}
        set={(query: string) => update({ ...f, query })}
        placeholder="Transfer, Auth, Server…"
      />
      <Field
        label="Date · UTC"
        value={f.day}
        set={(day: string) => update({ ...f, day })}
        placeholder="YYYY-MM-DD"
      />
      <Chips
        items={["All", "DEBUG", "INFO", "WARN", "ERROR", "FATAL"]}
        value={f.level}
        set={(level: string) => update({ ...f, level })}
      />
      {categories.length > 1 && (
        <>
          <T bold>Category</T>
          <Chips
            items={categories}
            value={f.category}
            set={(category: string) => update({ ...f, category })}
          />
        </>
      )}
    </>
  );
}
