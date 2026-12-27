import { fileURLToPath } from "node:url";

export default {
  output: "standalone",
  outputFileTracingRoot: fileURLToPath(new URL("../", import.meta.url)),
  outputFileTracingIncludes: {
    "/**": ["../finance_engine/planning.worker.mjs", "../finance_engine/engine.ts"],
  },
  experimental: { externalDir: true },
};
