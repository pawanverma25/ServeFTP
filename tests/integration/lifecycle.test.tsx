import { act, renderHook } from "@testing-library/react-native";
import { AppState, type AppStateStatus } from "react-native";
import { useForegroundPoll } from "@hooks";

it("coalesces refreshes, handles failure and suspends while backgrounded", async () => {
  jest.useFakeTimers();
  let change: (state: AppStateStatus) => void = () => {};
  const remove = jest.fn();
  const listener = jest
    .spyOn(AppState, "addEventListener")
    .mockImplementation((_, fn) => {
      change = fn as typeof change;
      return { remove };
    });
  let resolve: (value: number) => void = () => {};
  const read = jest
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<number>((done) => {
          resolve = done;
        }),
    )
    .mockRejectedValueOnce(Error("offline"))
    .mockResolvedValue(2);
  const onValue = jest.fn(),
    onError = jest.fn();
  try {
    const { result, unmount } = renderHook(() =>
      useForegroundPoll(read, onValue, onError, 100),
    );
    act(() => change("active"));
    act(() => {
      result.current.refresh();
      result.current.refresh();
    });
    expect(read).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolve(1);
    });
    expect(read).toHaveBeenCalledTimes(2);
    expect(onError).toHaveBeenCalledTimes(1);
    act(() => change("background"));
    await act(async () => {
      jest.advanceTimersByTime(500);
    });
    expect(read).toHaveBeenCalledTimes(2);
    await act(async () => {
      change("active");
    });
    expect(onValue).toHaveBeenLastCalledWith(2);
    unmount();
    expect(remove).toHaveBeenCalled();
    const reads = read.mock.calls.length;
    await act(async () => {
      jest.advanceTimersByTime(500);
    });
    expect(read).toHaveBeenCalledTimes(reads);
  } finally {
    listener.mockRestore();
    jest.useRealTimers();
  }
});
