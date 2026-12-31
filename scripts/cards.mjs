import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

import sharp from "sharp";

import { trips } from "../globe/trips.ts";
import { projects } from "../util/projects.ts";
import { escapeXml } from "../util/xml.ts";
import { globeArt } from "./globe-art.mjs";

const ink = "#17213b",
  blue = "#415be1",
  pale = "#f8f9fc",
  lavender = "#aebcff";
function text(x, y, value, size, color = ink, weight = 400) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" letter-spacing="${-size * 0.035}">${escapeXml(value)}</text>`;
}
function plane(x, y, angle = 0, color = blue) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})" fill="${color}"><path d="M0 0 -78 30 -46 39 -36 73Z"/><path fill="${pale}" d="M-46 39 -12 12 -42 44 -36 73Z"/></g>`;
}
function underline(y, width) {
  return `<path d="M82 ${y}q${width * 0.44} -22 ${width} -5" stroke="${blue}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
}
function art(content, bg = pale) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="sans-serif"><rect width="1200" height="630" fill="${bg}"/>${content}</svg>`,
  );
}
async function picture(file, width, x, y, rotate = 0) {
  const data = await sharp(file).rotate().resize(width).png().toBuffer();
  return `<image xmlns:xlink="http://www.w3.org/1999/xlink" xlink:href="data:image/png;base64,${data.toString("base64")}" x="${x}" y="${y}" width="${width}" height="${(await sharp(data).metadata()).height}" transform="rotate(${rotate} ${x} ${y})"/>`;
}

// Measure the painted text so long titles fit even with different system fonts.
async function headline(title, width, height, color) {
  const words = title.split(/\s+/);
  const lines = [""];
  const target = Math.max(
    12,
    Math.ceil(title.length / 3),
    Math.min(22, title.length),
  );
  for (const word of words) {
    const last = lines.at(-1);
    if (last && last.length + 1 + word.length > target) lines.push(word);
    else lines[lines.length - 1] = last ? last + " " + word : word;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" font-family="sans-serif" width="${Math.max(...lines.map((l) => l.length)) * 110 + 60}" height="${lines.length * 120 + 30}">${lines.map((line, i) => text(10, 96 + 120 * i, line, 100, color, 700)).join("")}</svg>`;
  const titleImage = await sharp(Buffer.from(svg)).trim().png().toBuffer();
  return sharp(titleImage)
    .resize({ width, height, fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer({ resolveWithObject: true });
}

export async function renderCards(site, posts, tags) {
  await mkdir("public/images/cards", { recursive: true });
  const cards = {};
  async function save(path, id, svg, heading) {
    const image = sharp(svg);
    if (heading)
      image.composite([
        {
          input: heading.data,
          left: 80,
          top: Math.round(304 - heading.info.height / 2),
        },
      ]);
    const png = await image.png().toBuffer();
    const version = createHash("sha256").update(png).digest("hex").slice(0, 12);
    const file = "/images/cards/" + id + ".png";
    await writeFile("public" + file, png);
    cards[path] = file + "?v=" + version;
  }
  const brand = text(
    80,
    98,
    site.url.hostname.replace(/^www\./, ""),
    34,
    blue,
    700,
  );
  const signature = text(80, 551, site.name, 32, ink, 700);
  await save(
    "/",
    "home",
    art(
      brand +
        text(76, 271, "Santosh", 112, ink, 700) +
        text(76, 384, "Kalidindi", 112, ink, 700) +
        underline(413, 434) +
        text(80, 551, "Software engineer  ·  SF Bay Area", 34) +
        '<g transform="rotate(6 794 96)"><rect x="778" y="80" width="356" height="403" fill="#dbe1f5" rx="8"/></g>' +
        (await picture("public/images/santosh-448.webp", 328, 794, 96, 6)) +
        '<path d="M600 403 C720 310 762 530 661 498 S857 398 987 532" fill="none" stroke="#415be1" stroke-width="5" stroke-dasharray="11 13"/>' +
        plane(1070, 535, 56),
    ),
  );
  const project = projects.find((p) => p.id === "pastry");
  await save(
    "/projects",
    "projects",
    art(
      brand +
        text(74, 256, "Projects", 116, ink, 700) +
        underline(289, 452) +
        (project
          ? text(
              82,
              367,
              project.name + "  /  " + project.tags.join("  ·  "),
              32,
            ) +
            (await picture("media/pastry-icon.webp", 240, 858, 85, -8)) +
            (await picture("media/pastry-light.webp", 1120, 44, 403, -2))
          : signature),
      "#eef1ff",
    ),
  );
  const sketch =
    '<g transform="translate(810 115) rotate(9)" fill="none" stroke="#415be1" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><rect x="0" y="0" width="286" height="350" rx="22"/><path d="M47 0v350M87 78h146m-146 42h85m-45 73-35 36 35 36m84-72 35 36-35 36m-27-91-32 109"/></g>';
  for (const [path, id, title] of [
    ["/blog", "blog", "Engineering notes"],
    ["/blog/tags", "topics", "Topics"],
    ...tags.map((t) => [
      "/blog/tags/" + t.slug,
      "topic-" + t.slug,
      t.name + " notes",
    ]),
  ]) {
    await save(
      path,
      id,
      art(brand + sketch + signature),
      await headline(title, 630, 242, ink),
    );
  }
  for (const post of posts) {
    const label = post.tags[0] || "Engineering notes";
    const title = await headline(post.title, 940, 288, pale);
    await save(
      "/blog/" + post.slug,
      "post-" + post.slug,
      art(
        text(80, 95, label, 34, lavender, 700) +
          '<path d="M78 486H1122" stroke="#374264" stroke-width="2"/>' +
          text(80, 559, site.name, 34, pale, 700) +
          text(865, 559, post.readingTimeMinutes + " min read", 32, lavender) +
          plane(1118, 69, 0, lavender),
        "#101421",
      ),
      title,
    );
  }
  const places = new Set(trips.flatMap((t) => t.places.map((p) => p.name)))
    .size;
  const countries = new Set(trips.map((t) => t.code)).size;
  const continents = new Set(trips.map((t) => t.continent)).size;
  await save(
    "/where.html",
    "travel",
    art(
      globeArt(trips) +
        text(76, 98, site.name, 32, lavender, 700) +
        text(72, 263, "Where I’ve", 90, pale, 700) +
        text(72, 357, "been", 90, pale, 700) +
        text(
          78,
          472,
          places + " places  ·  " + continents + " continents",
          34,
          pale,
        ) +
        text(78, 525, countries + " countries & territories", 32, lavender),
      "#101421",
    ),
  );
  return cards;
}
