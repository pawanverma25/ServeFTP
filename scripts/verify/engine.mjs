import { engine, run } from "../tools.mjs";

const go = (...args) => run("go", args, engine);
go("mod", "verify");
const unformatted = run("gofmt", ["-l", "."], engine, true);
if (unformatted) throw new Error("Run gofmt on:\n" + unformatted);
go("vet", "./...");
go("test", "-timeout", "45s", "-count=1", "./...");
