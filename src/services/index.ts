import { Alert } from "react-native";
import { api } from "./server/api";

export { api };
export { validate, numbers } from "./storage/validation";
export { permissions } from "./permissions";

export function run(action: () => Promise<unknown>): void {
  void action().catch((error: unknown) => {
    void api.event("error").catch(() => {});
    Alert.alert(
      "Could not complete action",
      error instanceof Error ? error.message : "Try again from Settings.",
    );
  });
}
