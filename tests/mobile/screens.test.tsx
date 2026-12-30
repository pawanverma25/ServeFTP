import { Alert } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { DashboardScreen } from "@features/dashboard";
import { SettingsScreen } from "@features/settings";
import { ActivityScreen } from "@features/activity";
import { theme } from "@theme";
import { statusSchema } from "@domain";
import { online, settings, stopped } from "../fixtures/server";
import { ServeModule } from "../mocks/serve";

jest.mock("react-native-qrcode-svg", () => {
  const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
  return function MockQr({ value }: { value: string }) {
    return <Text>{value}</Text>;
  };
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it("offers a folder picker before starting the server", () => {
  const pick = jest.fn(),
    toggle = jest.fn();
  render(
    <DashboardScreen
      c={settings}
      s={statusSchema.parse(stopped)}
      pick={pick}
      toggle={toggle}
      nav={jest.fn()}
    />,
  );
  fireEvent.press(screen.getByLabelText("Choose folder"));
  expect(pick).toHaveBeenCalledTimes(1);
  expect(toggle).not.toHaveBeenCalled();
});

it("masks credentials again and excludes passwords from QR codes", () => {
  jest.useFakeTimers();
  render(
    <DashboardScreen
      c={{ ...settings, folder: "Test" }}
      s={statusSchema.parse(online)}
      pick={jest.fn()}
      toggle={jest.fn()}
      nav={jest.fn()}
    />,
  );
  fireEvent.press(screen.getByText("Show QR code"));
  expect(screen.getByText("ftps://serveftp@192.0.2.3:2121")).toBeTruthy();
  expect(screen.queryByText(settings.password)).toBeNull();
  fireEvent.press(screen.getByLabelText("Show or hide password"));
  expect(screen.getByText(settings.password)).toBeTruthy();
  act(() => jest.advanceTimersByTime(15000));
  expect(screen.queryByText(settings.password)).toBeNull();
});

it("requires explicit confirmation for full access", () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  const save = jest.fn().mockResolvedValue(undefined);
  render(
    <SettingsScreen
      c={settings}
      s={statusSchema.parse(stopped)}
      save={save}
      pick={jest.fn()}
    />,
  );
  fireEvent.press(screen.getByText("Full"));
  fireEvent.press(screen.getByText("Save settings"));
  expect(save).not.toHaveBeenCalled();
  alert.mock.calls[0][2]?.find((button) => button.text === "Allow")?.onPress?.();
  expect(save).toHaveBeenCalledWith({ ...settings, access: "Full" });
});

it("disconnects the selected session", () => {
  render(<ActivityScreen s={statusSchema.parse(online)} />);
  fireEvent.press(screen.getByText("Disconnect"));
  expect(ServeModule.disconnect).toHaveBeenCalledWith("1");
});

it("adapts accent contrast, OLED background and density", () => {
  const white = theme(
    { ...settings, theme: "AMOLED", compact: true, accent: "#FFFFFF" },
    true,
  );
  const black = theme({ ...settings, accent: "#000000" }, false);
  expect(white.on).toBe("#000000");
  expect(white.bg).toBe("#000000");
  expect(black.on).toBe("#FFFFFF");
  expect(white.gap).toBeLessThan(black.gap);
});
