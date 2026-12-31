import { MapPin } from "lucide-react";

export function WhereAmI() {
  return (
    // oxlint-disable-next-line next/no-html-link-for-pages -- The globe is a standalone HTML document.
    <a className="where" href="/where.html">
      Where I’ve been <MapPin aria-hidden="true" size={17} />
    </a>
  );
}
