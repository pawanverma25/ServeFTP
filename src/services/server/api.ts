import type { ZodType } from "zod";
import { ServeModule, type AppEvent, type SystemOption } from "../../../modules/serve";
import {
  logsSchema,
  settingsSchema,
  statusSchema,
  type SettingsDraft,
} from "../../types";
import { validate } from "../storage/validation";

function decode<T>(raw: string, schema: ZodType<T>, label: string): T {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // JSON parser errors can include fragments of passwords and other secrets.
    throw Error("Invalid " + label + " returned by ServeFTP.");
  }
  const result = schema.safeParse(parsed);
  if (!result.success) throw Error("Unexpected " + label + " returned by ServeFTP.");
  return result.data;
}

export const api = {
  async settings() {
    return validate(decode(await ServeModule.settings(), settingsSchema, "settings"));
  },
  async status() {
    return decode(await ServeModule.status(), statusSchema, "server status");
  },
  async logs(limit = -1) {
    return decode(await ServeModule.logs(limit), logsSchema, "log entries");
  },
  async save(draft: SettingsDraft) {
    await ServeModule.save(JSON.stringify(validate(draft)));
  },
  event: (event: AppEvent) => ServeModule.event(event),
  option: (option: SystemOption) => ServeModule.option(option),
  reset: () => ServeModule.reset(),
  logging: (enabled: boolean) => ServeModule.logging(enabled),
  clear: () => ServeModule.clear(),
  toggle: () => ServeModule.toggle(),
  pick: () => ServeModule.pick(),
  random: () => ServeModule.random(),
  disconnect: (id: string) => ServeModule.disconnect(id),
};
