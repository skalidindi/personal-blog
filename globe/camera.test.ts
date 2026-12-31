import { expect, it } from "vitest";

import {
  interpolate,
  rad,
  sampleFlight,
  startFlight,
  still,
  vector,
} from "./camera";

it("crosses the date line along the short arc and stops on target", () => {
  const view = { lon: 179 * rad, lat: 0, zoom: 1 },
    velocity = still();
  const f = startFlight(
    view,
    velocity,
    vector(view.lon, 0),
    vector(-179 * rad, 0),
    [-179 * rad, 0],
    2,
    true,
  );
  expect(f.duration).toBeLessThan(0.6);
  expect(f.end.lon).toBeCloseTo(181 * rad);
  sampleFlight(f, f.duration, view, velocity);
  expect(view).toEqual(f.end);
  expect(velocity.lon).toBeCloseTo(0);
});
it("keeps the current position and velocity when a flight is interrupted", () => {
  const view = { lon: 0, lat: 0, zoom: 1 },
    velocity = still();
  const f = startFlight(
    view,
    velocity,
    vector(0, 0),
    vector(2, 0.4),
    [2, 0.4],
    2,
    false,
  );
  sampleFlight(f, 0.23, view, velocity);
  const position = { ...view },
    momentum = { ...velocity };
  const origin = interpolate(f.origin, f.dest, f.angle, f.progress);
  const next = startFlight(
    view,
    velocity,
    origin,
    vector(-1, 0.7),
    [-1, 0.7],
    1,
    false,
  );
  sampleFlight(next, 0, view, velocity);
  for (const key of ["lon", "lat", "zoom"] as const) {
    expect(view[key]).toBeCloseTo(position[key]);
    expect(velocity[key]).toBeCloseTo(momentum[key]);
  }
  expect(next.duration).toBeLessThan(1.31);
  sampleFlight(next, next.duration, view, velocity);
  expect(view).toEqual(next.end);
});
