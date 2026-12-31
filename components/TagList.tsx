import Link from "next/link";

import { tagSlug } from "@/util/post";

export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <ul aria-label="Tags" className="labels">
      {tags.map((tag) => (
        <li key={tag}>
          <Link href={`/blog/tags/${tagSlug(tag)}`}>{tag}</Link>
        </li>
      ))}
    </ul>
  );
}
