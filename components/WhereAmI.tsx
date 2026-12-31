import { MapPin } from "lucide-react";

export function WhereAmI() {
  return (
    <a className="where" href="/where.html">
      Where I’ve been <MapPin aria-hidden="true" size={17} />
    </a>
  );
}
