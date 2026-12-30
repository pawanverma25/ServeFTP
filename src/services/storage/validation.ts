import { settingsSchema, type Settings, type SettingsDraft } from "../../types";

export const numbers = {
  ftp: ["FTPS port", 1024, 65535],
  ssh: ["SFTP port", 1024, 65535],
  min: ["First passive port", 1024, 65535],
  max: ["Last passive port", 1024, 65535],
  limit: ["Client limit", 1, 50],
  idle: ["Client timeout · seconds", 10, 86400],
  rate: ["Transfer limit · KiB/s per file (0 unlimited)", 0, 1000000],
  auto: ["Stop when idle · minutes (0 off)", 0, 1440],
  days: ["Keep logs · days", 1, 90],
  mb: ["Log budget · MB", 1, 20],
} as const;

export function validate(draft: SettingsDraft): Settings {
  const values = { ...draft };
  for (const key of Object.keys(numbers) as (keyof typeof numbers)[]) {
    const [title, min, max] = numbers[key];
    const value = Number(values[key]);
    if (!/^\d+$/.test(String(values[key])) || value < min || value > max) {
      throw Error(title + " must be between " + min + " and " + max);
    }
    values[key] = value;
  }
  const parsed = settingsSchema.safeParse(values);
  if (!parsed.success) throw Error("Check the format of the server settings.");
  const settings = parsed.data;
  const { min, max, ftp, ssh, user, password, accent } = settings;
  if (min > max || ftp === ssh || [ftp, ssh].some((port) => port >= min && port <= max)) {
    throw Error(
      "Choose different ports outside the passive range, with the first passive port ≤ the last.",
    );
  }
  if (
    !/^[a-zA-Z0-9_.-]{1,40}$/.test(user) ||
    password.trim().length < 12 ||
    /[\r\n]/.test(password)
  ) {
    throw Error("Use a simple username and a password of at least 12 characters.");
  }
  if (!/^#[0-9a-f]{6}$/i.test(accent)) {
    throw Error("Enter a six-digit hex color, e.g. #087C68.");
  }
  return settings;
}
