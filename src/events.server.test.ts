import { expect, it, vi } from "vitest";

import { recordEvent } from "./events.server";

const site = "https://www.santoshk.me";
function send(path: string, origin = site, method = "POST") {
  const writeDataPoint = vi.fn<(point: { blobs: string[] }) => void>();
  const result = recordEvent(
    new Request(site + "/events/" + path, { method, headers: { origin } }),
    { writeDataPoint },
  );
  return { status: result.status, writeDataPoint };
}

it.each([
  "globe/open",
  "social/github",
  "project/pastry/source",
  "project/pastry/website",
])("stores only approved labels for %s", (path) => {
  const { status, writeDataPoint } = send(path + "?ignored=xyz");
  expect(status).toBe(204);
  const [category, target, action = ""] = path.split("/");
  expect(writeDataPoint).toHaveBeenCalledExactlyOnceWith({
    blobs: [category, target, action],
  });
});
it.each([
  ["social/unknown", site, "POST"],
  ["globe/open/extra", site, "POST"],
  ["project/missing/source", site, "POST"],
  ["social/x", "https://example.org", "POST"],
  ["globe/open", site, "GET"],
])("rejects unexpected requests for %s", (path, origin, method) => {
  const { status, writeDataPoint } = send(path, origin, method);
  expect(status).toBeGreaterThanOrEqual(400);
  expect(writeDataPoint).not.toHaveBeenCalled();
});
