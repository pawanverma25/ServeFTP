import { useState } from "react";
import { View } from "react-native";
import { CalendarDays, ListFilter } from "lucide-react-native";
import { Btn, Chips, Field, T } from "@components/ui";
import { row, useT } from "@theme";
import { run } from "@services";
import { initial, type Filters } from "../utils/filterLogs";
export function LogFilters({
  filters: f,
  update,
  categories,
}: {
  filters: Filters;
  update: (f: Filters) => void;
  categories: string[];
}) {
  const [open, toggle] = useState(false);
  const t = useT();
  const active = [
    f.day,
    f.level === "All" ? "" : f.level,
    f.category === "All" ? "" : f.category,
  ].filter(Boolean);
  async function choose() {
    const { DateTimePickerAndroid } =
      await import("@react-native-community/datetimepicker");
    DateTimePickerAndroid.open({
      value: f.day ? new Date(f.day) : new Date(),
      mode: "date",
      timeZoneName: "UTC",
      onValueChange: (_, date) => update({ ...f, day: date.toISOString().slice(0, 10) }),
    });
  }
  return (
    <>
      <Field
        label="Search messages or category"
        value={f.query}
        set={(query) => update({ ...f, query })}
        placeholder="Transfer, Auth, Server…"
      />
      <View style={{ ...row, flexWrap: "wrap" }}>
        <Btn icon={ListFilter} action={() => toggle(!open)}>
          {open ? "Hide filters" : "Filters"}
        </Btn>
        {(!!f.query || active.length > 0) && (
          <Btn action={() => update(initial)}>Reset filters</Btn>
        )}
      </View>
      {!open && active.length > 0 && (
        <T color={t.muted} size={13}>
          {active.join(" · ")}
        </T>
      )}
      {open && (
        <>
          <Btn icon={CalendarDays} action={() => run(choose)}>
            {f.day ? f.day + " · UTC" : "Choose date · UTC"}
          </Btn>
          {f.day && <Btn action={() => update({ ...f, day: "" })}>All dates</Btn>}
          <T bold>Severity</T>
          <Chips
            items={["All", "DEBUG", "INFO", "WARN", "ERROR", "FATAL"]}
            value={f.level}
            set={(level) => update({ ...f, level })}
          />
          {categories.length > 1 && (
            <>
              <T bold>Category</T>
              <Chips
                items={categories}
                value={f.category}
                set={(category) => update({ ...f, category })}
              />
            </>
          )}
        </>
      )}
    </>
  );
}
