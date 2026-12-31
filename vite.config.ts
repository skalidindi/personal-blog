import { readFileSync } from "node:fs";

import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { mdxPlugin } from "./scripts/mdx.ts";
export default defineConfig({
  resolve: { alias: { "@": process.cwd() } },
  define: {
    "import.meta.env.SITE_URL": JSON.stringify(
      process.env.SITE_URL || "https://www.santoshk.me",
    ),
  },
  plugins: [
    mdxPlugin,
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      pages: JSON.parse(readFileSync("src/pages.gen.json", "utf8")),
      prerender: {
        enabled: true,
        crawlLinks: false,
        autoSubfolderIndex: false,
        autoStaticPathsDiscovery: false,
        concurrency: 3,
      },
    }),
    react(),
  ],
});
