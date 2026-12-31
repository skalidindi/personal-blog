import { access, readFile, writeFile } from "node:fs/promises";

// Apply rewrites only after the prerendering Worker has served the source URLs.
const assets = ".cloudflare/output/v1/workers/default/assets";
const pages = JSON.parse(await readFile("src/pages.gen.json", "utf8"));
const rules = await Promise.all(
  pages.map(async ({ path }) => {
    const file = (path === "/" ? "/index" : path) + ".html";
    await access(assets + file);
    return path + " " + file + " 200";
  }),
);
await writeFile(assets + "/_redirects", rules.join("\n") + "\n");
