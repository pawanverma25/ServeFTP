import type { PropsWithChildren } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ServerProvider } from "@store";
import { ErrorBoundary } from "./ErrorBoundary";
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <ServerProvider>{children}</ServerProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
