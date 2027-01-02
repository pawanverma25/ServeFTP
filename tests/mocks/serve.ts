import type { NativeServe } from "../../modules/serve";
import { settings, stopped, events } from "../fixtures/server";
export const ServeModule: jest.Mocked<NativeServe> = {
  settings: jest.fn().mockResolvedValue(JSON.stringify(settings)),
  status: jest.fn().mockResolvedValue(JSON.stringify(stopped)),
  logs: jest.fn().mockResolvedValue(JSON.stringify(events)),
  event: jest.fn().mockResolvedValue(undefined),
  option: jest.fn().mockResolvedValue(undefined),
  save: jest.fn().mockResolvedValue(undefined),
  reset: jest.fn().mockResolvedValue(undefined),
  logging: jest.fn().mockResolvedValue(undefined),
  clear: jest.fn().mockResolvedValue(undefined),
  toggle: jest.fn().mockResolvedValue(undefined),
  pick: jest.fn().mockResolvedValue(null),
  random: jest.fn().mockResolvedValue(settings.password),
  disconnect: jest.fn().mockResolvedValue(undefined),
};
