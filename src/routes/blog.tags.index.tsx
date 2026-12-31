import { createFileRoute, Link } from "@tanstack/react-router";

import { BackNav } from "@/components/BackNav";
import { SectionHeader } from "@/components/SectionHeader";

import { pageHead } from "../meta";
const title = "Topics";
const description = "Browse engineering notes by topic.";

import { tags } from "../content.gen";

export const Route = createFileRoute("/blog/tags/")({
  component: TagsPage,
  head: () => pageHead("/blog/tags", title, description),
});
function TagsPage() {
  return (
    <main className="journal">
      <BackNav href="/blog" heading="Engineering notes" />
      <SectionHeader title="Topics">
        <p>Browse engineering notes by topic.</p>
      </SectionHeader>
      <ul className="grid gap-3">
        {tags.map((tag) => (
          <li key={tag.slug}>
            <Link
              className="flex items-center justify-between border-b border-gray-200 py-4 font-semibold dark:border-gray-800"
              to="/blog/tags/$tag"
              params={{ tag: tag.slug }}
            >
              <span>{tag.name}</span>
              <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                {tag.count} {tag.count === 1 ? "post" : "posts"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
