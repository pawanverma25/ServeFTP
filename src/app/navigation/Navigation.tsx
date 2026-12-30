import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import {
  View,
  ScrollView,
  StatusBar,
  useColorScheme,
  KeyboardAvoidingView,
  ToastAndroid,
  Animated,
  AccessibilityInfo,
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
  const [guided, setGuided] = useState(false);
  const [saveAction, setSaveAction] = useState<{ save: () => void } | null>(null);
  const [opacity] = useState(() => new Animated.Value(1));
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
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (live && !reduced) {
        opacity.setValue(0.72);
        Animated.timing(opacity, {
          toValue: 1,
          duration: 165,
          useNativeDriver: true,
        }).start();
      }
    });
    return () => {
      live = false;
      opacity.stopAnimation();
      opacity.setValue(1);
    };
  }, [page, opacity]);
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
      if (await selectFolder()) {
        setGuided(!c.folder && page === 0);
        nav(0);
      }
    });
  const toggle = () =>
    run(async () => {
      await toggleServer();
      void Haptics.selectionAsync().catch(() => {});
    });
  return (
    <Theme.Provider value={t}>
      <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
        <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
        <KeyboardAvoidingView behavior="height" style={{ flex: 1 }}>
          <View style={{ ...row, paddingHorizontal: t.gap, paddingVertical: 12 }}>
            <View style={{ backgroundColor: t.a, padding: 9, borderRadius: 13 }}>
              <FolderOpen size={22} color={t.on} />
            </View>
            <T bold size={24} style={{ flex: 1, letterSpacing: -0.8 }}>
              {page ? tabs[page] : "ServeFTP"}
            </T>
            <View
              style={{
                ...row,
                gap: 6,
                backgroundColor: t.tint,
                borderRadius: 22,
                paddingVertical: 7,
                paddingHorizontal: 12,
              }}
            >
              <T
                accessibilityLiveRegion="polite"
                size={12}
                bold
                color={s.clients ? t.success : s.error ? t.danger : t.muted}
              >
                {s.clients
                  ? "Online"
                  : s.running
                    ? "Starting"
                    : s.error
                      ? "Error"
                      : "Offline"}
              </T>
            </View>
          </View>
          <Animated.View style={{ flex: 1, opacity }}>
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
                <DashboardScreen
                  {...{
                    c,
                    s,
                    toggle,
                    pick,
                    nav,
                    save,
                    guided,
                    onSkip: () => setGuided(false),
                  }}
                />
              )}
              {page === 1 && <ActivityScreen s={s} />}
              {page === 2 && <LogsScreen status={s} />}
              {page === 3 && (
                <SettingsScreen
                  onSaveAction={setSaveAction}
                  key={c.folder}
                  c={c}
                  s={s}
                  pick={pick}
                  save={async (draft) => {
                    await save(draft);
                    ToastAndroid.show("Settings saved", ToastAndroid.SHORT);
                    nav(0);
                  }}
                />
              )}
            </ScrollView>
          </Animated.View>
          {page === 3 && saveAction && (
            <View style={{ padding: 12, backgroundColor: t.panel }}>
              <Btn primary action={saveAction.save}>
                Save settings
              </Btn>
            </View>
          )}
        </KeyboardAvoidingView>
        <TabBar count={s.clients?.length ?? 0} page={page} nav={nav} />
      </SafeAreaView>
    </Theme.Provider>
  );
}
