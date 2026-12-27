// Test-only worker for exercising failure and cleanup paths.
import { parentPort } from "node:worker_threads";

parentPort.once("message", (request) => {
  const mode = request.goal?.name;
  if (mode === "throw") throw new Error("Fixture worker failure");
  if (mode === "exit") process.exit(7);
  if (mode === "exit-zero") process.exit(0);
  if (mode === "invalid") {
    parentPort.postMessage({ unexpected: true });
    return;
  }
  if (mode === "hang") {
    setInterval(() => {}, 1000);
    return;
  }
  setTimeout(() => {
    parentPort.postMessage({ ok: true, result: 123 });
    parentPort.close();
  }, 150);
});