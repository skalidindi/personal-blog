import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Rss } from "lucide-react";

import { BackNav } from "@/components/BackNav";
import { PostLink } from "@/components/PostLink";
import { SectionHeader } from "@/components/SectionHeader";

import { pageHead } from "../meta";
const title = "Engineering notes";
const description =
  "Notes on JavaScript, web platforms, and reliable software engineering.";

import { posts } from "../content.gen";

export const Route = createFileRoute("/blog/")({
  component: BlogsList,
  head: () => pageHead("/blog", title, description),
});
function BlogsList() {
  return (
    <main className="journal">
      <BackNav href="/" heading="Home" />
      <SectionHeader prefix="Engineering" title="notes" sketch="notes">
        <p>Things I’ve learned building software.</p>
        <div className="section-links">
          <Link to="/blog/tags">
            Browse by topic <ArrowUpRight size={16} aria-hidden="true" />
          </Link>

          <a href="/rss.xml">
            <Rss aria-hidden="true" size={15} /> RSS
          </a>
        </div>
      </SectionHeader>
      <section aria-label="Posts" className="grid gap-4">
        {posts.map((post) => (
          <PostLink key={post.slug} post={post} />
        ))}
      </section>
    </main>
  );
}
