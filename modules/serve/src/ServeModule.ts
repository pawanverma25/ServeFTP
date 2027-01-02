import { requireNativeModule } from "expo";

export type AppEvent = "open" | "debug" | "error" | "fatal" | "export";
export type SystemOption = "tile" | "widget" | "wifi" | "hotspot" | "verbose";

/** Mirrors the Kotlin Expo module. JSON decoding belongs in the services layer. */
export interface NativeServe {
  settings(): Promise<string>;
  status(): Promise<string>;
  logs(limit: number): Promise<string>;
  event(name: AppEvent): Promise<void>;
  save(raw: string): Promise<void>;
  toggle(): Promise<void>;
  random(): Promise<string>;
  option(name: SystemOption): Promise<void>;
  reset(): Promise<void>;
  logging(enabled: boolean): Promise<void>;
  clear(): Promise<void>;
  pick(): Promise<string | null>;
  disconnect(id: string): Promise<void>;
}

export const ServeModule = requireNativeModule<NativeServe>("Serve");
