import { useCallback, useEffect, useState, type ReactNode } from "react";

import pastryPreview from "@/media/pastry-light.webp";
import { trackLink } from "@/util/events";
import type { Project } from "@/util/projects";

export function ProjectLink({
  project,
  children,
}: {
  project: Project;
  children: ReactNode;
}) {
  const [position, setPosition] = useState<{
    left: number;
    top: number;
  } | null>(null);
  const src = project.id === "pastry" ? pastryPreview : null;

  function show(link: HTMLAnchorElement) {
    if (
      !src ||
      !matchMedia(
        "(min-width: 720px) and (min-height: 360px) and (hover: hover) and (pointer: fine)",
      ).matches
    )
      return;
    const bounds = link.getBoundingClientRect();
    // Keep the card alongside the link and out of the pointer's path.
    setPosition({
      left: Math.min(bounds.right + 32, innerWidth - 460),
      top: Math.max(12, Math.min(bounds.bottom - 101, innerHeight - 120)),
    });
  }
  const hide = useCallback(() => setPosition(null), []);
  useEffect(() => {
    if (!position) return undefined;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    window.addEventListener("scroll", hide, options);
    window.addEventListener("resize", hide, options);
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") hide();
      },
      options,
    );
    return () => controller.abort();
  }, [position, hide]);

  return (
    <>
      <a
        href={project.href}
        {...trackLink(`project/${project.id}/website`)}
        rel="noopener noreferrer external"
        target="_blank"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") show(e.currentTarget);
        }}
        onPointerLeave={hide}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) show(e.currentTarget);
        }}
        onBlur={hide}
      >
        {children}
      </a>
      {src && position && (
        <img
          src={src}
          alt=""
          className="project-preview"
          style={position}
          width={1400}
          height={334}
          decoding="async"
          fetchPriority="low"
        />
      )}
    </>
  );
}
