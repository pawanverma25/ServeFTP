import "../setup/doctor.mjs";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { engine, libraries, run } from "../tools.mjs";

mkdirSync(process.env.GOBIN, { recursive: true });
mkdirSync(libraries, { recursive: true });
run("go", ["mod", "download"], engine);
run(
  "go",
  ["install", "golang.org/x/mobile/cmd/gomobile", "golang.org/x/mobile/cmd/gobind"],
  engine,
);
run("go", ["test", "-timeout", "45s", "./..."], engine);
run(
  "gomobile",
  [
    "bind",
    // Android 15 devices may use 16 KB memory pages.
    "-ldflags",
    "-extldflags=-Wl,-z,max-page-size=16384",
    "-androidapi",
    "26",
    "-target=android",
    "-o",
    join(libraries, "engine.aar"),
    ".",
  ],
  engine,
);
