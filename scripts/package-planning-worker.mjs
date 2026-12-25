import { access, copyFile, cp, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Next may omit dynamically resolved files when no route imports the planner.
// Keep the worker and its TypeScript import together in the standalone root.
const root = fileURLToPath(new URL("../", import.meta.url));
const next = join(root, "frontend", ".next");
const standalone = join(next, "standalone");
const app = join(standalone, "frontend");
await access(join(app, "server.js"));
const engine = join(standalone, "finance_engine");
await mkdir(engine, { recursive: true });
for (const file of ["planning.worker.mjs", "engine.ts"]) {
  await copyFile(join(root, "finance_engine", file), join(engine, file));
}
// Next's standalone output does not copy static or public assets automatically.
await cp(join(next, "static"), join(app, ".next", "static"), { recursive: true });
try {
  await access(join(root, "frontend", "public"));
  await cp(join(root, "frontend", "public"), join(app, "public"), { recursive: true });
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
console.log("Planning worker and assets packaged in frontend/.next/standalone");
