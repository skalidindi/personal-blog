import { mkdir, writeFile } from "node:fs/promises";

import sharp from "sharp";
import { createServer } from "vite";

import { mdxPlugin } from "./mdx.ts";

const production = !process.argv.includes("--dev");
const server = await createServer({
  configFile: false,
  appType: "custom",
  resolve: { alias: { "@": process.cwd() } },
  plugins: [mdxPlugin],
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  define: {
    "import.meta.env.SITE_URL": JSON.stringify(
      process.env.SITE_URL || "https://www.santoshk.me",
    ),
  },
});
try {
  const { getPosts, getTags } = await server.ssrLoadModule("/util/post.ts");
  const { absoluteUrl, siteConfig } =
    await server.ssrLoadModule("/util/site.ts");
  const { buildRssFeed, escapeXml } =
    await server.ssrLoadModule("/util/rss.ts");
  const posts = (await getPosts({ includeDrafts: !production })).map(
    ({ Content, ...post }) => {
      if (!Content) throw new Error(post.sourceFile);
      return post;
    },
  );
  const tags = await getTags();
  const published = posts.filter((post) => !post.draft);
  const index = posts.map(
    ({ slug, sourceFile }) =>
      JSON.stringify(slug) +
      ":lazyRouteComponent(()=>import(" +
      JSON.stringify("../posts/" + sourceFile) +
      "))",
  );
  await writeFile(
    "src/content.gen.ts",
    [
      'import {lazyRouteComponent,type RouteComponent} from "@tanstack/react-router"',
      'import type {Post} from "../util/post"',
      'export const posts: Omit<Post,"Content">[]=' + JSON.stringify(posts),
      "export const tags:{name:string;slug:string;count:number}[]=" +
        JSON.stringify(tags),
      "export const articles: Record<string,RouteComponent>={" +
        index.join(",") +
        "}",
    ].join("\n"),
  );
  await mkdir("public/images", { recursive: true });
  const sizes = [128, 224, 336, 448, 672];
  const portrait = sharp("media/santosh.jpg").rotate();
  await Promise.all(
    sizes.map(async (width) => {
      const scaled = portrait
        .clone()
        .resize(width, Math.round(width / 0.88), { fit: "cover" });
      await Promise.all([
        scaled
          .clone()
          .webp({ quality: 84 })
          .toFile("public/images/santosh-" + width + ".webp"),
        scaled
          .avif({ quality: 60, effort: 4 })
          .toFile("public/images/santosh-" + width + ".avif"),
      ]);
    }),
  );
  for (const size of [48, 180])
    await sharp("media/icon.png")
      .resize(size)
      .png({ palette: true })
      .toFile("public/images/icon-" + size + ".png");
  const pages = [
    "/",
    "/projects",
    "/blog",
    "/blog/tags",
    "/where.html",
    ...tags.map((t) => "/blog/tags/" + t.slug),
    ...published.map((p) => "/blog/" + p.slug),
  ];
  const routes = pages.filter((path) => path !== "/where.html");
  await writeFile(
    "src/pages.gen.json",
    JSON.stringify(routes.map((path) => ({ path }))),
  );
  await writeFile(
    "public/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      pages
        .map(
          (path) =>
            "<url><loc>" + escapeXml(absoluteUrl(path)) + "</loc></url>",
        )
        .join("\n") +
      "</urlset>",
  );
  await writeFile(
    "public/robots.txt",
    "User-agent: *\nAllow: /\nSitemap: " + absoluteUrl("/sitemap.xml") + "\n",
  );
  await writeFile("public/rss.xml", buildRssFeed(published));
  for (const post of [null, ...published]) {
    const title = post?.title || siteConfig.name;
    const lines = title.split(" ").reduce(
      (acc, word) => {
        if (acc.at(-1).length + word.length >= 27) acc.push(word);
        else acc[acc.length - 1] += " " + word;
        return acc;
      },
      [""],
    );
    const svg =
      '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#101421"/><g fill="#93a4ff" font-family="sans-serif" font-size="32"><text x="80" y="108">' +
      escapeXml(siteConfig.url.hostname) +
      "</text>" +
      lines
        .slice(0, 4)
        .map(
          (line, i) =>
            '<text x="80" y="' +
            (235 + i * 78) +
            '" fill="#f5f6fc" font-weight="700" font-size="68">' +
            escapeXml(line) +
            "</text>",
        )
        .join("") +
      '<text x="80" y="552">' +
      (post
        ? "Santosh Kalidindi · " + post.readingTimeMinutes + " min read"
        : "Engineering notes · Projects · Travel") +
      "</text></g></svg>";
    await sharp(Buffer.from(svg))
      .png()
      .toFile("public/images/" + (post ? post.slug : "home") + "-og.png");
  }
} finally {
  await server.close();
}
