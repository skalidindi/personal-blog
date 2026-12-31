import { ArrowUpRight, Rss } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BackNav } from "@/components/BackNav";
import { PostLink } from "@/components/PostLink";
import { SectionHeader } from "@/components/SectionHeader";
import { getPosts } from "@/util/post";

const title = "Engineering notes";
const description =
  "Notes on JavaScript, web platforms, and reliable software engineering.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", url: "/blog", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default async function BlogsList() {
  const posts = await getPosts();

  return (
    <main className="journal">
      <BackNav href="/" heading="Home" />
      <SectionHeader prefix="Engineering" title="notes" sketch="notes">
        <p>Things I’ve learned building software.</p>
        <div className="section-links">
          <Link href="/blog/tags">
            Browse by topic <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          {/* oxlint-disable-next-line next/no-html-link-for-pages -- RSS is a document outside the page router. */}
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
