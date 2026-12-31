import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function SocialTag({
  href,
  title,
  label,
  svgIcon,
}: {
  href: "/blog" | "/projects" | `https://${string}`;
  title: string;
  label: string;
  svgIcon?: ReactNode;
}) {
  const content = (
    <>
      {svgIcon && <figure>{svgIcon}</figure>}
      <span>{label}</span>
    </>
  );
  const className = "inline-flex flex-row-reverse items-center gap-1";

  if (href !== "/blog" && href !== "/projects")
    return (
      <a
        href={href}
        className={className}
        rel="noopener noreferrer external"
        target="_blank"
        title={title}
      >
        {content}
      </a>
    );
  return (
    <Link className={className} to={href} title={title}>
      {content}
    </Link>
  );
}
