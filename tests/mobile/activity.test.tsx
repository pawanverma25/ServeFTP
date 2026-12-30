import { render, screen } from "@testing-library/react-native";
import { ActivityScreen } from "@features/activity";
import { statusSchema } from "@domain";
import { online } from "../fixtures/server";

it("shows duration and estimates downloads only when the size is known", () => {
  const state = statusSchema.parse({
    ...online,
    clients: online.clients.map((c) => ({ ...c, ElapsedMS: 61000 })),
    active: 2,
    files: [false, true].map((write) => ({
      write,
      name: "Sample",
      size: 100,
      bytes: 25,
      elapsedMs: 2000,
    })),
  });
  render(<ActivityScreen s={state} />);
  expect(screen.getByText("1m 1s")).toBeTruthy();
  expect(screen.getByText(/25% · ~6s left/)).toBeTruthy();
  expect(screen.getAllByRole("progressbar")).toHaveLength(1);
  expect(screen.getByText("Receiving · 25 B")).toBeTruthy();
});
