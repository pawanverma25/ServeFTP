import { run } from "../tools.mjs";

const npm = process.env.npm_execpath;
if (!npm) throw new Error("Run npm run verify from the repository root.");
for (const task of [
  "format:check",
  "branding:check",
  "privacy:check",
  "lint",
  "lint:kotlin",
  "typecheck",
  "test",
  "test:engine",
]) {
  run(process.execPath, [npm, "run", task]);
}
