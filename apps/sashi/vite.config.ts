import { ownerSiteRun, servesPage } from "@r_masseater/cloudflare-site/run-tasks";
import { defineConfig } from "vite-plus";

import { PAGE_URL } from "./src/config/index.ts";

export default defineConfig({
  msch: {
    devDependencies: {
      "workers-otel lists the OpenTelemetry API as a peer": { use: ["instrumentation"] },
    },
  },
  run: ownerSiteRun([servesPage({ url: PAGE_URL, marker: "<title>Sashi</title>" })]),
});
