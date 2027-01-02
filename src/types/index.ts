import { z } from "zod";

export const settingsSchema = z.strictObject({
  user: z.string(),
  password: z.string(),
  access: z.enum(["Read only", "Upload", "Full"]),
  mode: z.enum(["Both", "FTPS", "SFTP"]),
  theme: z.enum(["System", "Light", "Dark", "AMOLED"]),
  accent: z.string(),
  dynamic: z.string(),
  folder: z.string().optional(),
  compact: z.boolean().optional(),
  host: z.string(),
  publicKey: z.string().optional(),
  ftp: z.int(),
  ssh: z.int(),
  min: z.int(),
  max: z.int(),
  idle: z.int(),
  limit: z.int(),
  rate: z.int(),
  auto: z.int(),
  days: z.int(),
  mb: z.int(),
});

export type Settings = z.infer<typeof settingsSchema>;

/** Numeric text fields retain unfinished user input until the form is saved. */
export type SettingsDraft = {
  [K in keyof Settings]: Settings[K] extends number ? number | string : Settings[K];
};

const count = z.int().nonnegative();
const clientSchema = z.strictObject({
  ID: z.string(),
  IP: z.string(),
  ElapsedMS: count.optional(),
  Protocol: z.enum(["SFTP", "FTPS"]),
});
const transferSchema = z.strictObject({
  name: z.string(),
  write: z.boolean(),
  bytes: count,
  elapsedMs: count.optional(),
  size: z.int(),
});

const serviceSchema = z.strictObject({
  running: z.boolean(),
  ips: z.array(z.string()),
  address: z.string(),
  error: z.string(),
  hotspot: z.string().optional(),
  usage: count,
  verbose: z.boolean(),
  logging: z.boolean().optional(),
  preferences: z.boolean().optional(),
});

// Kotlin sends service fields alone until the Go engine publishes a snapshot.
// Keep clients undefined while starting or stopped, and [] when online and idle.
export const statusSchema = z.union([
  serviceSchema.extend({
    clients: z.array(clientSchema),
    up: count,
    down: count,
    active: count,
    files: z.array(transferSchema),
    tls: z.string(),
    ssh: z.string(),
  }),
  serviceSchema.transform((service) => ({
    ...service,
    clients: undefined,
    files: undefined,
    up: 0,
    down: 0,
    active: 0,
    tls: "",
    ssh: "",
  })),
]);

export type State = z.infer<typeof statusSchema>;
export type Client = z.infer<typeof clientSchema>;
export type Transfer = z.infer<typeof transferSchema>;

export const logsSchema = z.array(
  z.strictObject({
    time: count,
    level: z.enum(["DEBUG", "INFO", "WARN", "ERROR", "FATAL"]),
    tag: z.string(),
    message: z.string(),
  }),
);
export type Entry = z.infer<typeof logsSchema>[number];
