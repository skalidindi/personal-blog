import { projects } from "../util/projects";

const socials = new Set(["github", "linkedin", "x", "email"]);

export function recordEvent(
  request: Request,
  dataset: { writeDataPoint(point: { blobs: string[] }): void },
) {
  const url = new URL(request.url);
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  if (
    url.origin !== "https://www.santoshk.me" ||
    request.headers.get("Origin") !== url.origin
  )
    return new Response(null, { status: 403 });
  const parts = url.pathname.slice("/events/".length).split("/");
  const [category, target, action] = parts;
  const valid =
    (parts.length === 2 &&
      ((category === "globe" && target === "open") ||
        (category === "social" && socials.has(target)))) ||
    (parts.length === 3 &&
      category === "project" &&
      projects.some((p) => p.id === target) &&
      (action === "website" || action === "source"));
  if (!valid) return new Response(null, { status: 400 });
  dataset.writeDataPoint({ blobs: [category, target, action ?? ""] });
  return new Response(null, { status: 204 });
}
