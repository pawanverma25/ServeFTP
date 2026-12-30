import { useEffect, useRef, useState } from "react";
import {
  View,
  ScrollView,
  StatusBar,
  useColorScheme,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FolderOpen } from "lucide-react-native";
import { Theme, theme, row } from "@theme";
import { T, Btn } from "@components/ui";
import { api, run } from "@services";
import { useServer } from "@store";
import { DashboardScreen } from "@features/dashboard";
import { ActivityScreen } from "@features/activity";
import { SettingsScreen } from "@features/settings";
import { LogsScreen } from "@features/logs";

import { TabBar, tabs } from "./TabBar";
export function Navigation() {
  const {
    settings: c,
    status: s,
    visible,
    error,
    refresh,
    preferencesRequested,
    consumePreferences,
    pick: selectFolder,
    save,
    toggle: toggleServer,
  } = useServer();
  const [selected, set] = useState(0);
  const page = preferencesRequested ? 3 : selected;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scheme = useColorScheme();
  function nav(n: number) {
    if (preferencesRequested) consumePreferences();
    set(n);
    scroll.current?.scrollTo({ y: 0, animated: false });
    run(() => api.event("debug"));
  }
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [page]);
  if (!c || !s)
    return (
      <SafeAreaView>
        <T>{error ?? "Loading ServeFTP…"}</T>
        {error && <Btn action={refresh}>Retry</Btn>}
      </SafeAreaView>
    );
  const dark = c.theme === "System" ? scheme === "dark" : c.theme !== "Light",
    t = theme(c, dark);
  const pick = () =>
    run(async () => {
      if (await selectFolder()) nav(0);
    });
  const toggle = () => run(toggleServer);
  return (
    <Theme.Provider value={t}>
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
        <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
        <KeyboardAvoidingView behavior="height" style={{ flex: 1 }}>
          <View style={{ ...row, paddingHorizontal: 21, paddingVertical: 15 }}>
            <View style={{ backgroundColor: t.a, padding: 9, borderRadius: 13 }}>
              <FolderOpen size={22} color={t.on} />
            </View>
            <T bold size={24} style={{ flex: 1, letterSpacing: -0.8 }}>
              {page ? tabs[page] : "ServeFTP"}
            </T>
            <T size={12} bold color={t.muted}>
              {s.clients ? "●  ONLINE" : "LOCAL SHARE"}
            </T>
          </View>
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: t.gap,
              gap: 14,
              paddingBottom: 32,
              maxWidth: 660,
              width: "100%",
              alignSelf: "center",
            }}
          >
            {error && <T>{error}</T>}
            {visible && page === 0 && (
              <DashboardScreen {...{ c, s, toggle, pick, nav }} />
            )}
            {page === 1 && <ActivityScreen s={s} />}
            {page === 2 && <LogsScreen status={s} />}
            {page === 3 && (
              <SettingsScreen
                key={c.folder}
                c={c}
                s={s}
                pick={pick}
                save={async (draft) => {
                  await save(draft);
                  nav(0);
                }}
              />
            )}{" "}
          </ScrollView>
        </KeyboardAvoidingView>
        <TabBar page={page} nav={nav} />{" "}
      </SafeAreaView>
    </Theme.Provider>
  );
}
