import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import { useForegroundPoll } from "../hooks";
import { api, permissions } from "../services";
import type { Settings, SettingsDraft, State } from "../types";

type Sample = { time: number; up: number; down: number };
const TrafficContext = createContext<Sample[]>([]);
export function useRates(key: "up" | "down") {
  const history = useContext(TrafficContext);
  return history
    .slice(1)
    .map(
      (p, i) =>
        (1000 * (p[key] - history[i][key])) / Math.max(1, p.time - history[i].time),
    );
}
type ServerContextValue = {
  settings?: Settings;
  status?: State;
  error?: string;
  visible: boolean;
  preferencesRequested: boolean;
  consumePreferences(): void;
  refresh(): void;
  pick(): Promise<boolean>;
  save(draft: SettingsDraft): Promise<void>;
  toggle(): Promise<void>;
};

const ServerContext = createContext<ServerContextValue | null>(null);

export function ServerProvider({ children }: PropsWithChildren) {
  const [history, append] = useState<Sample[]>([]);
  const [settings, setSettings] = useState<Settings>();
  const [status, setStatus] = useState<State>();
  const [error, setError] = useState<string>();
  const [preferencesRequested, requestPreferences] = useState(false);

  useEffect(() => {
    void api.event("open").catch(() => {});
  }, []);

  const { visible, refresh } = useForegroundPoll(
    async () => {
      if (!settings) setSettings(await api.settings());
      return api.status();
    },
    (next) => {
      setError(undefined);
      setStatus(next);
      const now = { time: Date.now(), up: next.up, down: next.down };
      append((prev) => {
        const last = prev.at(-1);
        if (!next.clients) return [];
        if (
          !last ||
          last.up > now.up ||
          last.down > now.down ||
          now.time - last.time > 6000
        )
          return [now];
        return [...prev.slice(-20), now];
      });

      if (next.preferences) requestPreferences(true);
    },
    () => {
      setError("ServeFTP could not read the server state. Try again.");
    },
    1500,
  );

  async function reloadSettings() {
    setSettings(await api.settings());
    refresh();
  }

  async function pick() {
    if (!(await api.pick())) return false;
    await reloadSettings();
    return true;
  }

  async function save(draft: SettingsDraft) {
    await api.save(draft);
    await reloadSettings();
  }

  async function toggle() {
    if (!status?.running) await permissions();
    await api.toggle();
    refresh();
  }

  return (
    <ServerContext.Provider
      value={{
        settings,
        status,
        visible,
        error,
        refresh,
        preferencesRequested,
        consumePreferences: () => requestPreferences(false),
        pick,
        save,
        toggle,
      }}
    >
      <TrafficContext.Provider value={history}>{children}</TrafficContext.Provider>
    </ServerContext.Provider>
  );
}

export function useServer(): ServerContextValue {
  const context = useContext(ServerContext);
  if (!context) throw Error("useServer must be inside ServerProvider.");
  return context;
}
