import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { TagList } from "@/components/TagList";
import { formatDate } from "@/util/date";
import type { PostMetadata } from "@/util/post";

type PostLinkProps = {
  post: Pick<
    PostMetadata,
    | "description"
    | "publishedAt"
    | "readingTimeMinutes"
    | "slug"
    | "tags"
    | "title"
  >;
};

export function PostLink({ post }: PostLinkProps) {
  return (
    <article className="entry">
      <div className="byline">
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        <span aria-hidden="true">/</span>
        <span>{post.readingTimeMinutes} min read</span>
      </div>
      <h2
        className="post-title"
        style={{ viewTransitionName: "article-" + post.slug }}
      >
        <Link to="/blog/$slug" params={{ slug: post.slug }}>
          {post.title} <ArrowUpRight size={22} aria-hidden="true" />
        </Link>
      </h2>
      <p>{post.description}</p>
      <TagList tags={post.tags} />
    </article>
  );
}
