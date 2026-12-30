import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

export function useForegroundPoll<T>(
  fetchValue: () => Promise<T>,
  onValue: (value: T) => void,
  onError: (error: unknown) => void,
  intervalMs: number,
  enabled = true,
) {
  const [visible, setVisible] = useState(AppState.currentState === "active");
  const callbacks = useRef({ fetchValue, onValue, onError });
  const pending = useRef<Promise<void> | null>(null);
  const trigger = useRef<(() => void) | null>(null);
  const refresh = useCallback(() => trigger.current?.(), []);

  useEffect(() => {
    callbacks.current = { fetchValue, onValue, onError };
  }, [fetchValue, onValue, onError]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      setVisible(state === "active");
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!visible || !enabled) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let queued = false;

    async function read() {
      try {
        const value = await callbacks.current.fetchValue();
        if (!stopped) callbacks.current.onValue(value);
      } catch (error) {
        if (!stopped) callbacks.current.onError(error);
      }
    }

    // Only schedule the next request after the current one has settled. An
    // explicit refresh while busy coalesces into one immediate follow-up.
    function start() {
      if (stopped) return;
      clearTimeout(timer);
      if (pending.current) {
        if (!queued) {
          queued = true;
          void pending.current.then(() => {
            queued = false;
            start();
          });
        }
        return;
      }
      pending.current = read().finally(() => {
        pending.current = null;
        if (!stopped && !queued) timer = setTimeout(start, intervalMs);
      });
    }

    trigger.current = start;
    start();
    return () => {
      stopped = true;
      clearTimeout(timer);
      trigger.current = null;
    };
  }, [enabled, intervalMs, visible]);

  return { visible, refresh };
}
