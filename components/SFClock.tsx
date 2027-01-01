import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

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
  const hour = Number(
    now.toLocaleTimeString("en-US", {
      timeZone,
      hour: "2-digit",
      hourCycle: "h23",
    }),
  );
  const Icon = hour >= 6 && hour < 18 ? Sun : Moon;
  return (
    <figcaption className="sf-clock">
      <Icon size={14} aria-hidden="true" />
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
