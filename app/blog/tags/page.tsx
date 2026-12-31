import type { Metadata } from "next";
import Link from "next/link";

import { BackNav } from "@/components/BackNav";
import { SectionHeader } from "@/components/SectionHeader";
import { getTags } from "@/util/post";

const title = "Topics";
const description = "Browse engineering notes by topic.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/tags" },
  openGraph: { type: "website", url: "/blog/tags", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default async function TagsPage() {
  const tags = await getTags();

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
              href={`/blog/tags/${tag.slug}`}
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
