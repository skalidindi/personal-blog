import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { useEffect, useState } from "react";

import { sfLight } from "../util/sun";

const icons = { night: Moon, day: Sun, sunrise: Sunrise, sunset: Sunset };
const timeZone = "America/Los_Angeles";

export function SFClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const date = new Date();
      setNow(date);
      timer = window.setTimeout(sync, 60_000 - (date.getTime() % 60_000));
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  if (!now) return null;
  const label = now.toLocaleTimeString("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  });
  const phase = sfLight(now.getTime());
  const Icon = icons[phase];
  return (
    <figcaption className="sf-clock">
      <Icon data-light={phase} size={14} aria-hidden="true" />
      <span>
        SF<span className="bay-area"> Bay Area</span>
      </span>
      <time
        dateTime={now.toISOString()}
        aria-label={"San Francisco time, " + label}
      >
        {label}
      </time>
    </figcaption>
  );
}
