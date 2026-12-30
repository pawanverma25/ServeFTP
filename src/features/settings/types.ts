import type { SettingsDraft } from "@domain";
export type ChangeSetting = <Key extends keyof SettingsDraft>(
  key: Key,
  value: SettingsDraft[Key],
) => void;
