import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export function NotFound() {
  return (
    <main className="journal lost">
      <title>Page not found | Santosh Kalidindi</title>
      <meta name="robots" content="noindex" />
      <div className="lost-code" aria-hidden="true">
        4
        <svg
          viewBox="0 0 120 120"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <g transform="rotate(16 60 60)">
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="currentColor"
              fillOpacity=".08"
            />
            <ellipse className="meridian" cx="60" cy="60" rx="48" ry="48" />
            <ellipse className="meridian" cx="60" cy="60" rx="48" ry="48" />
            <ellipse className="meridian" cx="60" cy="60" rx="48" ry="48" />
            <path d="M12 60h96M19 35q41 10 82 0M19 85q41-10 82 0" />
          </g>
          <path
            strokeDasharray="3 5"
            strokeWidth="1.8"
            d="M14 58C-36 114 66 74 113 27"
          />
          <path
            fill="currentColor"
            strokeLinejoin="round"
            d="m99 27 18-6-6 18-3-10z"
          />
        </svg>
        4
      </div>
      <h1>
        <span className="sr-only">404. </span>Looks like you’re lost.
      </h1>
      <p>
        This page doesn’t exist.
        <br /> <a href="/where.html">The globe</a> is worth a detour, though.
      </p>
      <Link to="/" className="lost-home">
        <ArrowLeft size={19} aria-hidden="true" />
        Return home
      </Link>
    </main>
  );
}
