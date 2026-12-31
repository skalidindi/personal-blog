type EventPath =
  | "globe/open"
  | `social/${"github" | "linkedin" | "x" | "email"}`
  | `project/${string}/${"website" | "source"}`;

export function track(event: EventPath) {
  if (location.hostname !== "www.santoshk.me") return;
  navigator.sendBeacon?.("/events/" + event);
}

export function trackLink(event: EventPath) {
  return {
    onClick: () => track(event),
    onAuxClick: (e: { button: number }) => {
      if (e.button === 1) track(event);
    },
  };
}
