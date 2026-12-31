import { Link } from "@tanstack/react-router";

import { tagSlug } from "@/util/tag";

export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <ul aria-label="Tags" className="labels">
      {tags.map((tag) => (
        <li key={tag}>
          <Link to="/blog/tags/$tag" params={{ tag: tagSlug(tag) }}>
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
