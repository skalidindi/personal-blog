import { readFile, writeFile } from "node:fs/promises";

import { build } from "vite";

import { escapeXml } from "../util/xml.ts";

// Keep the globe portable and independent of the React runtime.
const [result] = await build({
  configFile: false,
  publicDir: false,
  logLevel: "warn",
  build: {
    write: false,
    lib: { entry: "globe/main.ts", formats: ["iife"], name: "TravelGlobe" },
    minify: "oxc",
  },
});
const cards = JSON.parse(await readFile("src/cards.gen.json", "utf8"));
const site = process.env.SITE_URL || "https://www.santoshk.me";
const template = await readFile("globe/template.html", "utf8");
await writeFile(
  "public/where.html",
  template
    .replaceAll("{{travelUrl}}", escapeXml(new URL("/where.html", site).href))
    .replaceAll(
      "{{travelImage}}",
      escapeXml(new URL(cards["/where.html"], site).href),
    )
    .replace("/* bundle */", () => result.output[0].code),
);
