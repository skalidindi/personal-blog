import mdx from "@mdx-js/rollup";
import rehypeShiki from "@shikijs/rehype";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

const compiler = mdx({
  providerImportSource: "@/mdx-components",
  remarkPlugins: [remarkGfm],
  rehypePlugins: [
    rehypeSlug,
    [rehypeAutolinkHeadings, { behavior: "wrap" }],
    [
      rehypeShiki,
      {
        fallbackLanguage: "text",
        langs: [
          "bash",
          "css",
          "html",
          "javascript",
          "json",
          "markdown",
          "text",
          "tsx",
          "typescript",
        ],
        colorReplacements: { "github-dark": { "#6a737d": "#a0aab5" } },
        themes: {
          light: "github-light-high-contrast",
          dark: "github-dark",
        },
      },
    ],
  ],
});

export const mdxPlugin = {
  ...compiler,
  enforce: "pre" as const,
  transform: {
    filter: { id: { exclude: /\?raw(?:&|$)/ } },
    handler: compiler.transform,
  },
};
