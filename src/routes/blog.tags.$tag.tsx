import { createFileRoute, notFound } from "@tanstack/react-router";

import { BackNav } from "@/components/BackNav";
import { PostLink } from "@/components/PostLink";
import { SectionHeader } from "@/components/SectionHeader";
import { tagSlug } from "@/util/tag";

import { posts as allPosts, tags } from "../content.gen";
import { pageHead } from "../meta";

export const Route = createFileRoute("/blog/tags/$tag")({
  component: TagPage,
  loader: ({ params }) => {
    const tag = tags.find((t) => t.slug === params.tag);
    if (!tag) throw notFound();
    return tag;
  },
  head: ({ loaderData: tag }) =>
    tag
      ? pageHead(
          "/blog/tags/" + tag.slug,
          tag.name + " notes",
          "Engineering notes filed under " + tag.name + ".",
        )
      : {},
});
function TagPage() {
  const tag = Route.useLoaderData();
  const posts = allPosts.filter(
    (post) =>
      !post.draft && post.tags.some((name) => tagSlug(name) === tag.slug),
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
