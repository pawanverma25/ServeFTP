import { api, validate } from "@services";
import { statusSchema } from "@domain";
import { settings, online, stopped, events } from "../fixtures/server";
import { ServeModule as native } from "../mocks/serve";

it("preserves the native contract and converts numeric drafts before saving", async () => {
  expect(await api.settings()).toEqual(settings);
  expect(await api.logs()).toEqual(events);
  expect(native.logs).toHaveBeenCalledWith(-1);
  await api.save({ ...settings, ftp: "2122" });
  expect(JSON.parse(native.save.mock.calls[0][0])).toEqual({ ...settings, ftp: 2122 });
  expect((await api.status()).clients).toBeUndefined();
  expect(statusSchema.parse(online)).toEqual(online);
  expect(statusSchema.parse({ ...stopped, running: true })).toMatchObject({
    up: 0,
    active: 0,
  });
});
it.each([
  { user: "bad name" },
  { password: "short" },
  { ftp: 2222 },
  { ssh: 50000 },
  { min: 60000 },
  { idle: "1.5" },
  { limit: 0 },
  { accent: "#123" },
  { ftp: 65536 },
  { rate: -1 },
])("rejects invalid options %p", (patch) => {
  expect(() => validate({ ...settings, ...patch })).toThrow();
});
it("rejects corrupted settings and snapshots without leaking raw input", async () => {
  native.settings.mockResolvedValueOnce("super-secret");
  await expect(api.settings()).rejects.toThrow(
    /^Invalid settings returned by ServeFTP\.$/,
  );
  native.status.mockResolvedValueOnce(JSON.stringify({ ...online, key: "private" }));
  await expect(api.status()).rejects.toThrow(
    /^Unexpected server status returned by ServeFTP\.$/,
  );
  expect(() =>
    validate({ ...settings, access: "invalid" } as unknown as typeof settings),
  ).toThrow();
});
it("delegates the remaining actions to the correct native method", async () => {
  await api.event("debug");
  await api.option("tile");
  await api.clear();
  await api.toggle();
  await api.pick();
  await api.random();
  await api.disconnect("3");
  expect(native.event).toHaveBeenCalledWith("debug");
  expect(native.option).toHaveBeenCalledWith("tile");
  expect(native.disconnect).toHaveBeenCalledWith("3");
});
