import { track } from "../util/events";
import {
  clamp,
  distance,
  interpolate,
  startFlight,
  sampleFlight,
  still,
  type Flight,
  type Trail,
} from "./camera";
import { createRenderer } from "./renderer";
import { createTimeline, find } from "./timeline";

if ("prerendering" in document && document.prerendering)
  document.addEventListener("prerenderingchange", () => track("globe/open"), {
    once: true,
  });
else track("globe/open");

let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
const { stops, last, countryCodes, selectStop, centerRow } = createTimeline(
  go,
  () => paused,
);
const renderer = createRenderer(stops, countryCodes, schedule);
const { canvas, hover, hitPin } = renderer;
const play = find("#play"),
  speed = document.querySelector<HTMLSelectElement>("#speed")!;
let selected = paused ? last : last - 1;
const [lon, lat] = stops[selected].coords;
const view = { lon, lat, zoom: 1 };
let velocity = still(),
  flight: Flight | null = null;
let target = 1,
  limit: number | null = null,
  wait = 0,
  elapsed = 0,
  arrival = -1;
let frame = 0,
  previous = performance.now();
const trail: Trail[] = [];
const pointers = new Map<number, PointerEvent>();
let moved = 0,
  spin = 0;
function setTour(end: number | null) {
  limit = end;
  wait = 0;
  play.textContent = end === null ? "Play trips" : "Stop tour";
  play.classList.toggle("running", end !== null);
}
function stopTour() {
  setTour(null);
  flight = null;
  velocity = still();
  target = view.zoom;
}
function travel(index: number) {
  hover(-1);
  const from = stops[selected],
    to = stops[index];
  const origin = flight
    ? interpolate(flight.origin, flight.dest, flight.angle, flight.progress)
    : from.point;
  const angle = distance(origin, to.point);
  const nearby = from.group.code === to.group.code && angle < 0.45;
  target =
    index === last
      ? 1
      : from === to
        ? Math.max(2.1, view.zoom)
        : nearby
          ? clamp(0.72 / Math.max(angle, 0.015), 2, 6)
          : to.button
            ? 2.1
            : 1.3;
  selected = index;
  selectStop(index);
  wait = 0;
  arrival = -1;
  if (paused || angle < 0.0001) {
    [view.lon, view.lat] = to.coords;
    view.zoom = target;
    flight = null;
    velocity = still();
  } else
    flight = startFlight(
      view,
      velocity,
      origin,
      to.point,
      to.coords,
      target,
      nearby,
    );
  schedule();
}
function go(index: number, end: number | null = null) {
  setTour(paused ? null : end);
  travel(index);
}
play.onclick = () => {
  if (limit !== null) {
    setTour(null);
    return;
  }
  if (paused) {
    paused = false;
    motionLabel();
    previous = performance.now();
  }
  trail.length = 0;
  go(0, last);
};
find("#home").onclick = () => go(last);
find("#prev").onclick = () => go((selected + last) % stops.length);
find("#next").onclick = () => go((selected + 1) % stops.length);
function motionLabel() {
  const b = find("#motion");
  b.textContent = paused ? "▷" : "Ⅱ";
  b.title = paused ? "Resume animation" : "Pause animation";
  b.setAttribute("aria-label", b.title);
}
find("#motion").onclick = () => {
  paused = !paused;
  motionLabel();
  previous = performance.now();
  schedule();
};
function magnify(factor: number) {
  if (flight || limit !== null) stopTour();
  target = clamp(target * factor, 0.68, 10);
  schedule();
}
find("#plus").onclick = () => magnify(1.35);
find("#minus").onclick = () => magnify(1 / 1.35);
function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(update);
}
function update(now: number) {
  frame = 0;
  const drag = pointers.size > 0;
  const moving = Boolean(
    flight || drag || velocity.lon || view.zoom !== target,
  );
  const ms = Math.max(0, now - previous);
  if (!moving && !paused && ms < 30) {
    schedule();
    return;
  }
  previous = now;
  const dt = paused ? 0 : Math.min(0.09, ms / 1000);
  elapsed += dt;
  const step = dt * Number(speed.value);
  renderer.adapt(ms, moving && !paused);
  if (flight) {
    if (!paused && sampleFlight(flight, step, view, velocity)) {
      arrival = elapsed;
      trail.push({ ...flight, arrival });
      flight = null;
      wait = 0;
      velocity = still();
    }
  } else {
    if (limit !== null && (wait += step) > 1.1) {
      if (selected === limit) setTour(null);
      else travel(selected + 1);
    }
    view.lon += velocity.lon * dt;
    velocity.lon *= Math.exp(-5 * dt);
    if (Math.abs(velocity.lon) < 0.001) velocity.lon = 0;
    if (!flight) {
      view.zoom =
        paused || Math.abs(target - view.zoom) < 0.001
          ? target
          : view.zoom + (target - view.zoom) * (1 - Math.exp(-19 * dt));
    }
  }
  while (trail.length && elapsed - trail[0].arrival >= 5) trail.shift();
  renderer.render({
    view,
    flight,
    trail,
    paused,
    drag,
    elapsed,
    selected,
    arrival,
  });
  if (!paused) schedule();
}
canvas.onwheel = (e) => {
  e.preventDefault();
  magnify(Math.exp(-e.deltaY * 0.0015));
};
canvas.onpointerdown = (e) => {
  if (e.button !== 0 || pointers.size >= 2) return;
  stopTour();
  hover(-1);
  canvas.setPointerCapture(e.pointerId);
  moved = pointers.size ? 6 : 0;
  spin = 0;
  pointers.set(e.pointerId, e);
};
canvas.onpointermove = (e) => {
  const old = pointers.get(e.pointerId);
  if (!old) {
    if (!pointers.size && e.pointerType === "mouse") hover(hitPin(e));
    return;
  }
  pointers.set(e.pointerId, e);
  const dx = e.clientX - old.clientX,
    dy = e.clientY - old.clientY;
  moved += Math.hypot(dx, dy);
  const radius = renderer.radius;
  if (pointers.size === 2) {
    const [a, b] = pointers.values();
    const other = a === e ? b : a;
    const span = (p: PointerEvent) =>
      Math.max(
        12,
        Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY),
      );
    target = view.zoom = clamp((view.zoom * span(e)) / span(old), 0.68, 10);
    spin = 0;
  } else
    spin = clamp(
      ((-dx / radius) * 1000) / Math.max(10, e.timeStamp - old.timeStamp),
      -4,
      4,
    );
  view.lon -= dx / radius / pointers.size;
  view.lat = clamp(view.lat + dy / radius / pointers.size, -1.55, 1.55);
  schedule();
};
canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
  if (pointers.delete(e.pointerId)) {
    moved = 6;
    spin = 0;
    schedule();
  }
};
canvas.onpointerup = (e) => {
  const old = pointers.get(e.pointerId);
  if (!old) return;
  pointers.delete(e.pointerId);
  if (pointers.size) return;
  if (moved > 5) {
    if (!paused && e.timeStamp - old.timeStamp < 100) velocity.lon = spin;
  } else {
    const index = hitPin(e);
    if (index >= 0) go(index);
  }
  schedule();
};
canvas.onkeydown = (e) => {
  if (e.key === "Home") {
    e.preventDefault();
    go(last);
    return;
  }
  if (["+", "=", "-"].includes(e.key)) {
    magnify(e.key === "-" ? 0.74 : 1.35);
    return;
  }
  if (!e.key.startsWith("Arrow")) return;
  stopTour();
  e.preventDefault();
  if (e.key === "ArrowLeft") view.lon -= 0.2 / view.zoom;
  if (e.key === "ArrowRight") view.lon += 0.2 / view.zoom;
  if (e.key === "ArrowDown")
    view.lat = Math.max(-1.55, view.lat - 0.15 / view.zoom);
  if (e.key === "ArrowUp")
    view.lat = Math.min(1.55, view.lat + 0.15 / view.zoom);
  schedule();
};
window.addEventListener("resize", () => {
  renderer.resize();
  centerRow();
  schedule();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else {
    previous = performance.now();
    schedule();
  }
});
motionLabel();
renderer.resize();
go(last);
