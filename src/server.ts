import handler from "@tanstack/react-start/server-entry";
import { createServerEntry } from "@tanstack/react-start/server-entry";
import { env } from "cloudflare:workers";

import { posts } from "./content.gen";
import { recordEvent } from "./events.server";

// Keep shared article previews and the old portrait URL working after migration.
export default createServerEntry({
  fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/events/"))
      return recordEvent(request, env.SITE_EVENTS);
    const article = /^\/blog\/([a-z0-9-]+)\/opengraph-image$/.exec(
      url.pathname,
    );
    if (article && posts.some((post) => post.slug === article[1]))
      return Response.redirect(
        new URL("/images/" + article[1] + "-og.png", url),
        302,
      );
    if (url.pathname === "/icon.png")
      return Response.redirect(new URL("/images/icon-180.png", url), 301);
    if (url.pathname === "/opengraph-image")
      return Response.redirect(new URL("/images/home-og.png", url), 302);
    if (
      url.pathname === "/santosh.jpg" ||
      (url.pathname === "/_next/image" &&
        url.searchParams.get("url") === "/santosh.jpg")
    )
      return Response.redirect(new URL("/images/santosh-448.webp", url), 301);
    return handler.fetch(request);
  },
});
