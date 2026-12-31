import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BackNav } from "@/components/BackNav";
import { PostLink } from "@/components/PostLink";
import { SectionHeader } from "@/components/SectionHeader";
import { getPublishedPosts, getTags, tagSlug } from "@/util/post";

type TagPageProps = {
  params: Promise<{ tag: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getTags()).map(({ slug }) => ({ tag: slug }));
}

async function findTag(slug: string) {
  const tag = (await getTags()).find((candidate) => candidate.slug === slug);
  if (!tag) {
    notFound();
  }
  return tag;
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { tag: slug } = await params;
  const tag = await findTag(slug);
  const title = `${tag.name} notes`;
  const description = `Engineering notes filed under ${tag.name}.`;
  const url = `/blog/tags/${tag.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag: slug } = await params;
  const tag = await findTag(slug);
  const posts = (await getPublishedPosts()).filter((post) =>
    post.tags.some((name) => tagSlug(name) === tag.slug),
  );

  return (
    <main className="journal">
      <BackNav href="/blog/tags" heading="Topics" />
      <SectionHeader title={tag.name}>
        <p>
          {tag.count}{" "}
          {tag.count === 1 ? "engineering note" : "engineering notes"}
        </p>
      </SectionHeader>
      <section aria-label={`${tag.name} posts`} className="grid gap-4">
        {posts.map((post) => (
          <PostLink key={post.slug} post={post} />
        ))}
      </section>
    </main>
  );
}
