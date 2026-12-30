import { useRates } from "@store/ServerProvider";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { AppState, PermissionsAndroid, Platform } from "react-native";
import { ServerProvider, useServer } from "@store";
import { permissions } from "@services";
import { ServeModule } from "../mocks/serve";
import { settings, stopped, online } from "../fixtures/server";

afterEach(() => {
  jest.restoreAllMocks();
});
it("stops permission requests when hotspot access is denied", async () => {
  const request = jest.spyOn(PermissionsAndroid, "request").mockResolvedValue("denied");
  await expect(permissions(true)).rejects.toThrow("Allow hotspot access");
  expect(request).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledWith(
    Number(Platform.Version) >= 33
      ? "android.permission.NEARBY_WIFI_DEVICES"
      : "android.permission.ACCESS_FINE_LOCATION",
  );
});

it("consumes the tile request once and refreshes settings after picking a folder", async () => {
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, listener) => {
    (listener as (state: string) => void)("active");
    return { remove: jest.fn() };
  });
  ServeModule.status.mockResolvedValueOnce(
    JSON.stringify({ ...stopped, preferences: true }),
  );
  const { result, unmount } = renderHook(() => useServer(), { wrapper: ServerProvider });
  await waitFor(() => expect(result.current.preferencesRequested).toBe(true));
  act(() => result.current.consumePreferences());
  ServeModule.pick.mockResolvedValueOnce("Test");
  ServeModule.settings.mockResolvedValueOnce(
    JSON.stringify({ ...settings, folder: "Test" }),
  );
  await act(async () => {
    await result.current.pick();
  });
  expect(result.current.settings?.folder).toBe("Test");
  expect(result.current.preferencesRequested).toBe(false);
  unmount();
});

it("samples live rates and resets the graph when sharing ends", async () => {
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, listener) => {
    (listener as (state: string) => void)("active");
    return { remove: jest.fn() };
  });
  ServeModule.status
    .mockResolvedValueOnce(JSON.stringify(online))
    .mockResolvedValueOnce(JSON.stringify({ ...online, up: 1025 }));
  const { result, unmount } = renderHook(
    () => ({ server: useServer(), rates: useRates("up") }),
    { wrapper: ServerProvider },
  );
  await waitFor(() => expect(result.current.server.status?.up).toBe(1));
  act(() => result.current.server.refresh());
  await waitFor(() => expect(result.current.rates[0]).toBeGreaterThan(0));
  act(() => result.current.server.refresh());
  await waitFor(() => expect(result.current.rates).toHaveLength(0));
  unmount();
});
