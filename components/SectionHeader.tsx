import type { ReactNode } from "react";

function Sketch({ project }: { project: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="section-sketch"
      viewBox="0 0 180 140"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M23 48q1 10 9 11-8 1-9 11-2-10-9-11 8-2 9-11ZM148 82q2 14 13 16-11 2-13 16-2-14-13-16 11-2 13-16Z" />
      <path d="M128 22l7-11m1 18 14-6m-9 15 12 2" />
      {project ? (
        <g transform="rotate(8 90 70)">
          <path
            fill="currentColor"
            fillOpacity=".09"
            d="M41 32q0-6 6-6l78 1q6 0 6 7l-1 65q0 6-6 6l-78-1q-6 0-6-6Z"
          />
          <path d="M41 45h89M51 36h1m7 0h1m7 0h1M71 63 58 74l12 10m31-21 12 11-12 10m-10-28L80 91" />
          <path
            strokeDasharray="3 6"
            d="M83 109q-6 20-43 12t-24-23q11-5 12 6t-25 13"
          />
        </g>
      ) : (
        <g transform="rotate(10 90 70)">
          <path
            fill="currentColor"
            fillOpacity=".09"
            d="M49 26q0-5 6-5l62 1q5 0 5 5l-1 80q0 6-6 6l-61-1q-6 0-6-6Z"
          />
          <path d="M52 114q0 4 6 4h60q9 0 9-9V43M42 34h13M42 51h13M42 68h13M42 85h13M42 102h13M68 43l36-1m-36 12 26-1M69 87l8-11 9 10 19-20" />
          <path
            strokeDasharray="3 6"
            d="M81 93q-5 15-24 29t-36-2q-6-14 6-14t3 14Q20 132 4 126"
          />
        </g>
      )}
    </svg>
  );
}

export function SectionHeader({
  title,
  prefix,
  children,
  sketch,
}: {
  title: string;
  prefix?: string;
  children: ReactNode;
  sketch?: "notes" | "projects";
}) {
  return (
    <header className="section-header">
      <h1>
        {prefix && prefix + " "}
        <span>
          {title}
          <svg aria-hidden="true" viewBox="0 0 300 22" fill="currentColor">
            <path d="M2 17Q110 -6 290 7Q306 10 292 13Q155 6 6 21Q-1 22 2 17Z" />
          </svg>
        </span>
      </h1>
      {children}
      {sketch && <Sketch project={sketch === "projects"} />}
    </header>
  );
}
