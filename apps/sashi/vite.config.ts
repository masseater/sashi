import { ownerSiteRun, servesPage } from "@r_masseater/cloudflare-site/run-tasks";
import { defineConfig } from "vite-plus";

import { PAGE_URL } from "./src/config/index.ts";

export default defineConfig({
  run: ownerSiteRun([servesPage({ url: PAGE_URL, marker: "<title>Sashi</title>" })]),
});
