const rad = Math.PI / 180;

// Approximate solar coordinates relative to J2000, in the globe's x/y/z axes.
export function sunlight(ms: number): [number, number, number] {
  const days = (ms - Date.UTC(2000, 0, 1, 12)) / 86400000;
  const anomaly = (357.529 + 0.98560028 * days) * rad;
  const mean = (280.459 + 0.98564736 * days) * rad;
  const ecliptic =
    mean + rad * (1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly));
  const tilt = 23.439 * rad;
  const x = Math.cos(ecliptic);
  const y = Math.cos(tilt) * Math.sin(ecliptic);
  const rotation = mean + (days % 1) * 2 * Math.PI;
  return [
    y * Math.cos(rotation) - x * Math.sin(rotation),
    Math.sin(tilt) * Math.sin(ecliptic),
    x * Math.cos(rotation) + y * Math.sin(rotation),
  ];
}

export function sfLight(ms: number) {
  const [x, y, z] = sunlight(ms);
  const lat = 37.775 * rad,
    lon = -122.419 * rad;
  const height =
    Math.sin(lat) * y + Math.cos(lat) * (x * Math.sin(lon) + z * Math.cos(lon));
  if (height < Math.sin(-6 * rad)) return "night";
  if (height > Math.sin(6 * rad)) return "day";
  return x * Math.cos(lon) > z * Math.sin(lon) ? "sunrise" : "sunset";
}
