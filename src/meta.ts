import type { PostMetadata } from "@/util/post";
import { absoluteUrl, siteConfig } from "@/util/site";

import generated from "./cards.gen.json";

const cards: Record<string, string> = generated;

export function pageHead(
  path: string,
  title: string,
  description: string,
  post?: PostMetadata,
) {
  const url = absoluteUrl(path);
  const image = absoluteUrl(post?.socialImage ?? cards[path] ?? cards["/"]);
  const alt =
    path === "/"
      ? siteConfig.name + " · Software engineer in the SF Bay Area"
      : title + " · " + siteConfig.name;
  return {
    meta: [
      { title: path === "/" ? title : title + " | " + siteConfig.name },
      { name: "description", content: description },
      { name: "author", content: siteConfig.name },
      { property: "og:site_name", content: siteConfig.name },
      { property: "og:url", content: url },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: image },
      ...(!post?.socialImage
        ? [
            { property: "og:image:type", content: "image/png" },
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
            { property: "og:image:alt", content: alt },
            { name: "twitter:image:alt", content: alt },
          ]
        : []),
      { property: "og:type", content: post ? "article" : "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      ...(post
        ? [
            { property: "article:published_time", content: post.publishedAt },
            {
              property: "article:modified_time",
              content: post.updatedAt ?? post.publishedAt,
            },
            { name: "keywords", content: post.tags.join(", ") },
          ]
        : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
