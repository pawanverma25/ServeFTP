import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { api } from "../index";
export async function shareLogFile(body: string, json: boolean) {
  const file = new File(
    Paths.cache,
    "ServeFTP-" + Date.now() + (json ? ".json" : ".txt"),
  );
  try {
    await file.write(body);
    await api.event("export");
    await Sharing.shareAsync(file.uri, {
      mimeType: json ? "application/json" : "text/plain",
    });
  } finally {
    // Android recipients can still be reading the file after the share sheet closes.
    setTimeout(() => {
      if (file.exists) void Promise.resolve(file.delete()).catch(() => undefined);
    }, 600000);
  }
}
