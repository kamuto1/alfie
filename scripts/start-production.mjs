import { cp, mkdir } from "node:fs/promises";
import path from "node:path";

const appRoot = process.cwd();
const standaloneRoot = path.join(appRoot, ".next", "standalone");

await mkdir(path.join(standaloneRoot, ".next"), { recursive: true });
await Promise.all([
  cp(path.join(appRoot, "public"), path.join(standaloneRoot, "public"), {
    recursive: true,
    force: true,
  }),
  cp(
    path.join(appRoot, ".next", "static"),
    path.join(standaloneRoot, ".next", "static"),
    { recursive: true, force: true },
  ),
]);

await import("../.next/standalone/server.js");
