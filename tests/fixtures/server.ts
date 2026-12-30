import type { Settings, Entry } from "@domain";
export const settings: Settings = {
  user: "serveftp",
  password: "synthetic-test-password",
  access: "Read only",
  mode: "Both",
  theme: "System",
  accent: "#087C68",
  dynamic: "#087C68",
  host: "",
  ftp: 2121,
  ssh: 2222,
  min: 50000,
  max: 50020,
  idle: 300,
  limit: 5,
  rate: 0,
  auto: 0,
  days: 7,
  mb: 10,
};
export const stopped = {
  running: false,
  ips: ["192.0.2.3"],
  address: "",
  error: "",
  usage: 0,
  verbose: false,
};
export const online = {
  ...stopped,
  running: true,
  address: "192.0.2.3",
  clients: [{ ID: "1", IP: "192.0.2.4", Protocol: "FTPS" }],
  up: 1,
  down: 2,
  active: 0,
  files: [],
  tls: "example",
  ssh: "example",
};
export const events: Entry[] = [
  { time: Date.UTC(2026, 0, 1), tag: "Auth", level: "WARN", message: "Login rejected" },
  { time: Date.UTC(2026, 0, 2), tag: "App", level: "INFO", message: "Opened" },
];
