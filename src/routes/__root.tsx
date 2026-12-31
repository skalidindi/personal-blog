import {
  createRootRoute,
  HeadContent,
  Link,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { ThemeToggle } from "@/components/ThemeToggle";

import { monitorErrors, reportError } from "../monitoring";
import { contentSecurityPolicy } from "../security";

import styles from "../globals.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "icon", type: "image/png", href: "/images/icon-48.png" },
      { rel: "apple-touch-icon", href: "/images/icon-180.png" },
      { rel: "alternate", type: "application/rss+xml", href: "/rss.xml" },
    ],
  }),
  headers: () => ({
    "Content-Security-Policy": contentSecurityPolicy,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": "public, max-age=0, must-revalidate",
  }),
  shellComponent: Document,
  onCatch: reportError,
  notFoundComponent: () => (
    <main className="journal">
      <h1 className="mb-5 text-4xl font-bold">Page not found</h1>
      <Link to="/">Return home</Link>
    </main>
  ),
  errorComponent: () => (
    <main className="journal">
      <h1 className="mb-5 text-4xl font-bold">This page couldn’t load</h1>
      <a href="/">Return home</a>
    </main>
  ),
});

const theme = `try{const t=localStorage.getItem("theme");document.documentElement.classList.toggle("dark",t==="dark"||(!t&&matchMedia("(prefers-color-scheme:dark)").matches))}catch{}`;
function Document({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (!import.meta.env.PROD || location.hostname !== "www.santoshk.me")
      return undefined;
    const beacon = document.createElement("script");
    beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
    beacon.dataset.cfBeacon = JSON.stringify({
      token: "9ff6bf2901bc4fffbb763dea4086a34a",
    });
    document.body.append(beacon);
    const stopMonitoring = monitorErrors();
    return () => {
      beacon.remove();
      stopMonitoring();
    };
  }, []);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        <HeadContent />
        <meta
          name="theme-color"
          content="#101421"
          media="(prefers-color-scheme: dark)"
        />
        <meta
          name="theme-color"
          content="#f8f9fc"
          media="(prefers-color-scheme: light)"
        />
      </head>
      <body className="bg-background text-foreground font-sans antialiased">
        <ThemeToggle />
        {children}
        <Scripts />
      </body>
    </html>
  );
}
