import { useLogs } from "@features/logs/hooks/useLogs";
import { AppState, Alert } from "react-native";
import {
  render,
  screen,
  fireEvent,
  renderHook,
  waitFor,
  act,
} from "@testing-library/react-native";
import App from "@app/App";
import { ServeModule } from "../mocks/serve";
import { stopped } from "../fixtures/server";
beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, callback) => {
    callback("active");
    return { remove: jest.fn() };
  });
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});
it("navigates and filters diagnostics", async () => {
  const dialog = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  render(<App />);
  await screen.findByText("Share in three steps");
  fireEvent.press(screen.getByText("Activity"));
  expect(screen.getByText("Connected devices")).toBeTruthy();
  fireEvent.press(screen.getByText("Logs"));
  await screen.findByText("Login rejected");
  fireEvent.press(screen.getByText("Disable local logging"));
  expect(ServeModule.logging).toHaveBeenCalledWith(false);
  fireEvent.press(screen.getByText("Pause"));
  expect(screen.getByText("Resume")).toBeTruthy();
  fireEvent.changeText(screen.getByLabelText("Search messages or category"), "login");
  expect(screen.queryByText("Opened")).toBeNull();
  fireEvent.press(screen.getByText("Login rejected"));
  expect(screen.getByText("Copy event")).toBeTruthy();
  fireEvent.press(screen.getByText("Export"));
  expect(screen.getByText("Export 1 event")).toBeTruthy();
  fireEvent.press(screen.getByText("Cancel"));
  fireEvent.press(screen.getByText("Reset filters"));
  expect(screen.getByText("Opened")).toBeTruthy();
  fireEvent.press(screen.getByText("Clear logs"));
  expect(dialog).toHaveBeenCalledWith(
    "Clear local logs?",
    expect.any(String),
    expect.any(Array),
  );
  expect(ServeModule.clear).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText("Settings"));
  expect(screen.getByText("Sharing")).toBeTruthy();
  fireEvent.press(screen.getByText("Home"));
  expect(screen.getByText("Share in three steps")).toBeTruthy();
});
it("opens Settings on tile long press and lets the user leave", async () => {
  ServeModule.status.mockResolvedValueOnce(
    JSON.stringify({ ...stopped, preferences: true }),
  );
  render(<App />);
  await screen.findByText("Sharing");
  fireEvent.press(screen.getByText("Home"));
  await screen.findByText("Share in three steps");
});
it("recovers after a failed native read", async () => {
  ServeModule.status.mockRejectedValueOnce(Error("failed"));
  render(<App />);
  fireEvent.press(await screen.findByText("Retry"));
  await screen.findByText("Share in three steps");
});

it("clears paused history on confirmation and resumes fresh reads", async () => {
  const { result } = renderHook(() => useLogs());
  await waitFor(() => expect(result.current.entries).toHaveLength(2));
  act(() => result.current.pause(true));
  await act(() => result.current.clear());
  expect(result.current.entries).toEqual([]);
  expect(ServeModule.clear).toHaveBeenCalledTimes(1);
  act(() => result.current.pause(false));
  await waitFor(() => expect(result.current.entries).toHaveLength(2));
});
