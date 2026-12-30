import { Component, type PropsWithChildren } from "react";
import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@services";
export class ErrorBoundary extends Component<PropsWithChildren> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    void api.event("fatal").catch(() => undefined);
  }
  render() {
    return this.state.failed ? (
      <SafeAreaView>
        <Text>ServeFTP could not display this screen. Reopen the app.</Text>
      </SafeAreaView>
    ) : (
      this.props.children
    );
  }
}
