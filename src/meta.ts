import type { PostMetadata } from "@/util/post";
import { absoluteUrl, siteConfig } from "@/util/site";
export function pageHead(
  path: string,
  title: string,
  description: string,
  post?: PostMetadata,
) {
  const url = absoluteUrl(path);
  const image = absoluteUrl(
    post?.socialImage ??
      (post ? path + "/opengraph-image" : "/opengraph-image"),
  );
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
