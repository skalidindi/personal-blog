import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "personal-blog",
    entrypoint: "./src/server.ts",
    compatibilityDate: "2026-10-20",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
    },
    env: {
      ASSETS: bindings.assets(),
      SITE_EVENTS: bindings.analyticsEngineDataset({
        name: "personal_site_events",
      }),
    },
  }),
});
