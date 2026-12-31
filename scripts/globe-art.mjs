import { atlas } from "../globe/atlas.ts";

// Orthographic view of the same latitude runs as the interactive globe.
export function globeArt(trips) {
  const rad = Math.PI / 180,
    tilt = 42 * rad;
  const project = (lon, lat) => {
    lon += 17 * rad;
    const x = Math.sin(lon) * Math.cos(lat),
      z = Math.cos(lon) * Math.cos(lat),
      y = Math.sin(lat);
    if (z * Math.cos(tilt) + y * Math.sin(tilt) < 0) return null;
    return [
      Math.round(933 + 336 * x),
      Math.round(355 - 336 * (y * Math.cos(tilt) - z * Math.sin(tilt))),
    ];
  };
  const visited = new Set(trips.map((t) => t.code));
  const data = Buffer.from(atlas[0], "base64");
  let offset = 0;
  function next() {
    offset += 2;
    return data.readUInt16LE(offset - 2);
  }
  const dots = ["", ""];
  while (offset < data.length) {
    const layer = Number(
      visited.has(data.toString("ascii", offset, offset + 3)),
    );
    offset += 3;
    for (let runs = next(); runs > 0; runs--) {
      const row = next(),
        start = next(),
        end = next();
      if (row % 2) continue;
      const latitude = ((row + 0.5) / 300 - 0.5) * Math.PI;
      const count = Math.round(600 * Math.cos(latitude));
      for (let i = start + (start % 2); i < end; i += 2) {
        const point = project((2 * Math.PI * i) / count - Math.PI, latitude);
        if (point) dots[layer] += "M" + point + "h.1";
      }
    }
  }
  const stops = trips
    .flatMap((t) => t.places)
    .map((p) => project(p.lon * rad, p.lat * rad));
  let paths = "",
    pins = "";
  for (const [i, point] of stops.entries()) {
    if (!point) continue;
    const [x, y] = point;
    const from = stops[i - 1];
    if (from && Math.abs(x - from[0]) > 55)
      paths +=
        "M" +
        from +
        " Q" +
        (x + from[0]) / 2 +
        " " +
        (Math.min(y, from[1]) - 74) +
        " " +
        point;
    pins += "M" + point + "h.1";
  }
  return `<defs><radialGradient id="sea" cx="35%" cy="34%" r="68%"><stop stop-color="#293a77"/><stop offset=".87" stop-color="#182346"/><stop offset="1" stop-color="#364e99"/></radialGradient></defs><circle cx="933" cy="355" r="336" fill="url(#sea)" stroke="#809aff" stroke-width="2"/><g fill="none" stroke-linecap="round"><path d="${dots[0]}" stroke="#6077c4" stroke-width="4"/><path d="${dots[1]}" stroke="#abbcff" stroke-width="5"/><path d="${paths}" stroke="#ffcf81" stroke-width="2.4"/><path d="${pins}" stroke="#ffe1ac" stroke-width="9"/></g>`;
}
