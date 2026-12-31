import { vector, rad, type Point } from "./camera";
import { trips } from "./trips";
export const find = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!;
type Group = (typeof trips)[number] & {
  start: number;
  end: number;
  element: HTMLElement;
  button: HTMLButtonElement;
  toggle?: HTMLButtonElement;
  children: HTMLElement;
};
type Stop = Group["places"][number] & {
  coords: [number, number];
  point: Point;
  group: Group;
  button?: HTMLButtonElement;
};
export function createTimeline(
  go: (index: number, end?: number | null) => void,
  paused: () => boolean,
) {
  const clock = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  function tick() {
    find("time").textContent = clock.format(new Date());
  }
  tick();
  setInterval(tick, 10000);
  const timeline = find("#timeline");
  const stops: Stop[] = [],
    groups: Group[] = [];
  for (const trip of trips) {
    const group: Group = {
      ...trip,
      start: stops.length,
      end: stops.length + trip.places.length - 1,
      element: document.createElement("div"),
      button: document.createElement("button"),
      children: document.createElement("div"),
    };
    groups.push(group);
    for (const place of trip.places) {
      const coords: [number, number] = [place.lon * rad, place.lat * rad];
      stops.push({ ...place, group, coords, point: vector(...coords) });
    }
  }
  const last = stops.length - 1;
  const countryCodes = new Set(groups.map((g) => g.code));
  const continents = new Set(groups.map((g) => g.continent));
  const distinct = new Set(stops.map((s) => s.name));
  find("#stats").textContent =
    distinct.size +
    " places · " +
    countryCodes.size +
    " countries & territories · " +
    continents.size +
    " continents";
  let selected = last;
  function button(text: string | number, style: string, action: () => void) {
    const b = document.createElement("button");
    b.className = style;
    b.textContent = String(text);
    b.onclick = action;
    return b;
  }
  function expand(group: Group, open: boolean) {
    if (!group.toggle) return;
    group.children.hidden = !open;
    group.toggle.setAttribute("aria-expanded", String(open));
  }
  for (const group of groups) {
    const outer = group.element,
      row = document.createElement("div");
    outer.className = "group";
    row.className = "row";

    const multiple = group.start !== group.end;
    const label = multiple
      ? group.title || group.country
      : group.places[0].name;
    const trip = group.button;
    trip.className = "trip";
    trip.onclick = () => go(group.start, multiple ? group.end : null);
    const date = document.createElement("small");
    date.textContent = group.date;
    trip.append(date, document.createElement("i"), label);
    trip.title = multiple ? "Play " + label + " trip" : "Fly to " + label;

    row.append(trip);
    outer.append(row);
    if (multiple) {
      group.toggle = button(group.places.length, "toggle", () =>
        expand(group, Boolean(group.children.hidden)),
      );
      group.toggle.setAttribute("aria-label", "Show stops in " + label);

      group.children.className = "children";
      group.children.id = "trip-" + group.start;
      group.toggle.setAttribute("aria-controls", group.children.id);
      row.append(group.toggle);
      outer.append(group.children);
      for (let i = group.start; i <= group.end; i++) {
        const stop = stops[i];
        stop.button = button(stop.name, "", () => go(i));
        group.children.append(stop.button);
      }
      expand(group, false);
    }
    timeline.prepend(outer);
  }
  function centerRow() {
    const stop = stops[selected],
      group = stop.group;
    const row =
      stop.button && !group.children.hidden ? stop.button : group.button;
    const top =
      timeline.scrollTop +
      row.getBoundingClientRect().top -
      timeline.getBoundingClientRect().top;
    timeline.scrollTo({
      top: top - (timeline.clientHeight - row.offsetHeight) / 2,
      behavior: paused() ? "instant" : "smooth",
    });
  }
  function selectStop(index: number) {
    const old = stops[selected];
    old.group.element.classList.remove("current");
    old.group.button.removeAttribute("aria-current");
    old.button?.removeAttribute("aria-current");
    selected = index;
    const stop = stops[index],
      group = stop.group;

    if (old.group !== group) expand(old.group, false);
    expand(group, true);
    group.element.classList.add("current");
    (stop.button || group.button).setAttribute("aria-current", "true");
    find("#place").textContent = stop.name;
    find("#context").textContent =
      group.date +
      " · " +
      (stop.region || group.country) +
      (stop.button
        ? " · " + (index - group.start + 1) + " of " + group.places.length
        : "");
    centerRow();
  }
  return { stops, last, countryCodes, selectStop, centerRow };
}
