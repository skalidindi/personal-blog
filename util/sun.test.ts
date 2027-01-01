import { expect, it } from "vitest";

import { sfLight, sunlight } from "./sun";

it("places the sun near Greenwich at noon on the equinox and opposite at midnight", () => {
  const noon = sunlight(Date.parse("2026-03-20T12:00Z"));
  expect(noon[2]).toBeGreaterThan(0.999);
  expect(Math.hypot(...noon)).toBeCloseTo(1, 8);
  expect(sunlight(Date.parse("2026-03-20T00:00Z"))[2]).toBeLessThan(-0.999);
});

it("tracks the seasons and both twilights in San Francisco", () => {
  expect(sfLight(Date.parse("2026-06-21T02:00Z"))).toBe("day");
  expect(sfLight(Date.parse("2026-12-21T02:00Z"))).toBe("night");
  expect(sfLight(Date.parse("2026-06-21T13:00Z"))).toBe("sunrise");
  expect(sfLight(Date.parse("2026-06-21T03:00Z"))).toBe("sunset");
});
