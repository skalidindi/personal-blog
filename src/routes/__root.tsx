import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { NotFound } from "@/components/NotFound";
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
  notFoundComponent: NotFound,
  errorComponent: () => (
    <main className="journal">
      <h1 className="mb-5 text-4xl font-bold">This page couldn’t load</h1>
      <a href="/">Return home</a>
    </main>
  ),
});

const beforePaint = `
try {
  const root = document.documentElement;
  const theme = localStorage.getItem("theme");
  root.classList.toggle("dark", theme === "dark" || (!theme && matchMedia("(prefers-color-scheme:dark)").matches));
  if (!localStorage.getItem("signature-seen") && matchMedia("(prefers-reduced-motion:no-preference)").matches) {
    root.classList.add("draw-signature");
    document.addEventListener("animationend", function done(event) {
      if (event.animationName !== "autograph") return;
      document.removeEventListener("animationend", done);
      root.classList.remove("draw-signature");
      try { localStorage.setItem("signature-seen","1") } catch {}
    });
  }
} catch {}`;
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
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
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
