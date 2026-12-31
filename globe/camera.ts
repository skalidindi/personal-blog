export type Point = [number, number, number];
export const rad = Math.PI / 180;
export const clamp = (x: number, a: number, b: number) =>
  Math.max(a, Math.min(x, b));
export function vector(lon: number, lat: number): Point {
  return [
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.cos(lon),
  ];
}
export function distance(a: Point, b: Point) {
  return Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
}
export function interpolate(
  a: Point,
  b: Point,
  angle: number,
  t: number,
): Point {
  if (angle < 1e-6) return b;
  const x = Math.sin((1 - t) * angle) / Math.sin(angle);
  const y = Math.sin(t * angle) / Math.sin(angle);
  return [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y];
}
export type Route = {
  origin: Point;
  dest: Point;
  angle: number;
  progress: number;
};
export type Trail = Route & { arrival: number };
export type View = { lon: number; lat: number; zoom: number };
export const still = () => ({ lon: 0, lat: 0, zoom: 0 });
export function startFlight(
  view: View,
  speed: View,
  origin: Point,
  dest: Point,
  [lon, lat]: number[],
  zoom: number,
  nearby: boolean,
) {
  const angle = distance(origin, dest);
  const delta = lon - view.lon;
  const duration = 0.42 + 0.5 * Math.sqrt(angle);
  return {
    origin,
    dest,
    angle,
    duration,
    progress: 0,
    time: 0,
    start: { ...view },
    speed: { ...speed },
    end: {
      lon: view.lon + Math.atan2(Math.sin(delta), Math.cos(delta)),
      lat,
      zoom,
    },
    dip:
      Math.min(view.zoom, zoom) -
      Math.min(view.zoom, zoom, nearby ? Math.max(1, 0.72 / angle) : 0.91),
  };
}
export type Flight = ReturnType<typeof startFlight>;

// Critically damped step with a short settling window for exact arrival.
// Analytic position and velocity keep interruptions independent of frame rate.
export function sampleFlight(
  f: Flight,
  dt: number,
  view: View,
  velocity: View,
) {
  f.time += dt;
  const t = Math.min(1, f.time / f.duration);
  const decay = Math.exp(-6 * t);
  const weight = (1 - t * t) ** 2;
  const slope = -4 * t * (1 - t * t);
  const p = 1 - (1 + 6 * t) * decay * weight;
  const dp = (36 * t * weight - (1 + 6 * t) * slope) * decay;
  f.progress = p;
  for (const key of ["lon", "lat", "zoom"] as const) {
    const offset = f.start[key] - f.end[key];
    const initial = f.speed[key] * f.duration;
    view[key] = f.end[key] + offset * (1 - p) + initial * t * decay * weight;
    velocity[key] =
      (-offset * dp + initial * decay * ((1 - 6 * t) * weight + t * slope)) /
      f.duration;
  }
  view.zoom -= f.dip * Math.sin(Math.PI * p) ** 2;
  velocity.zoom -=
    (f.dip * Math.PI * Math.sin(2 * Math.PI * p) * dp) / f.duration;
  view.zoom = clamp(view.zoom, 0.68, 10);
  view.lat = clamp(view.lat, -1.55, 1.55);
  return t === 1;
}
