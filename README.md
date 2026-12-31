# Personal Blog

[![CI](https://github.com/skalidindi/personal-blog/actions/workflows/ci.yml/badge.svg)](https://github.com/skalidindi/personal-blog/actions/workflows/ci.yml)

A personal site built with TanStack Start and React on Cloudflare Workers.
TanStack Router generates typed routes from `src/routes`. The build prerenders
the public pages and bundles the standalone travel globe. MDX posts, responsive
images and metadata are compiled from the repository.

## Local development

Requirements:

- Node.js 24.22.1 (`.node-version`)
- pnpm 12.14.0

The Volta settings in `package.json` pin both versions. Install dependencies and
start the development server with:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

Open <http://localhost:3000>. `pnpm dev` enables Fast Refresh. `pnpm start`
serves the most recent production build without watching source files.
Restart the dev server after editing post metadata, media, or travel data.
To rebuild the globe and its social card, run `pnpm globe`.

## Quality checks

The project uses Oxlint, Oxfmt, Vitest, React Testing Library, Playwright, Knip,
and Sharp.

```sh
pnpm lint          # lint the project
pnpm lint:fix      # apply safe lint fixes
pnpm fmt:check     # check formatting
pnpm fmt           # format the project
pnpm typecheck     # run TypeScript without emitting files
pnpm test          # run Vitest once
pnpm test:watch    # run Vitest in watch mode
pnpm knip          # find unused files, exports, and dependencies
pnpm build         # create a production build
pnpm test:e2e      # run Playwright against a production build
pnpm check         # lint, format, types, Vitest, and Knip
pnpm check:all     # run check, the production build, and Playwright
```

Lefthook runs Oxlint and Oxfmt on staged files before commits. CI runs the
complete quality suite and production E2E tests on pull requests and pushes to
`main`.

## Adding a post

Add a `.mdx` file under `posts/` and export a `metadata` object. The source file
name is only the module name; the validated `slug` determines the public URL.

```mdx
export const metadata = {
  title: "Four ES2026 features worth using",
  description: "Practical examples of useful ES2026 APIs.",
  slug: "es2026-features",
  publishedAt: "2026-09-13",
  tags: ["JavaScript", "ECMAScript"],
  // updatedAt: "2026-09-14",
  // draft: true,
  // socialImage: "/og/es2026-features.png",
};

## The post starts here

Write Markdown and, where needed, JSX or imported React components.
```

The loader validates every module and exposes a typed `PostMetadata` record.
Authors provide these fields:

| Field         | Required | Contract                                                                                            |
| ------------- | -------- | --------------------------------------------------------------------------------------------------- |
| `title`       | Yes      | Non-empty string.                                                                                   |
| `description` | Yes      | Non-empty string used for summaries and metadata.                                                   |
| `slug`        | Yes      | Lowercase letters and numbers separated by single hyphens; it must be unique.                       |
| `publishedAt` | Yes      | Valid calendar date in `YYYY-MM-DD` format.                                                         |
| `updatedAt`   | No       | Same date format; it cannot precede `publishedAt`.                                                  |
| `tags`        | No       | String array; defaults to `[]`, trims values, and rejects empty or case-insensitive duplicate tags. |
| `draft`       | No       | Boolean; defaults to `false`.                                                                       |
| `socialImage` | No       | Root-relative path or absolute URL for sharing metadata.                                            |

`author` is site-wide configuration in `util/site.ts`, not a per-post field.
The loader calculates `wordCount` and `readingTimeMinutes` from the MDX source
at 220 words per minute, rounding reading time up and never returning less than
one minute. Fenced code blocks do not count toward either value. These calculated
fields must not be authored in the MDX metadata.

Draft behavior depends on the loader used:

- Development listings include drafts by default so they can be previewed.
- Production listings, tag pages, RSS, and the sitemap include published posts
  only.
- Invalid metadata and duplicate slugs fail with the source filename in the
  error message.

Tags are displayed using their authored names and routed using a normalized
lowercase hyphen slug. The tag index is available at `/blog/tags`; a tag page is
available at `/blog/tags/<tag-slug>`.

> **Security boundary:** Files under `posts/` are trusted source code. MDX can
> import modules and execute JavaScript or JSX during the build and on the
> server. Never compile user-provided, CMS-provided, uploaded, or otherwise
> untrusted MDX directly. Render untrusted content with a sanitized Markdown
> pipeline or isolate it in a separate sandboxed service.

## MDX and styling pipeline

Vite compiles local `.mdx` files with `@mdx-js/rollup`. The configuration in
`scripts/mdx.ts` uses:

- `remark-gfm` for GitHub-Flavored Markdown.
- `rehype-slug` and `rehype-autolink-headings` for stable linked headings.
- Shiki with GitHub light and dark themes for syntax highlighting. Unknown code
  languages fall back to plain text.

`mdx-components.tsx` provides shared renderers for internal and external links,
copyable code blocks, and horizontally scrollable tables. Tailwind CSS 4 and
`@tailwindcss/typography` style the rendered article with the `prose` classes.

## Performance and diagnostics

`scripts/prepare.mjs` validates posts, creates explicit MDX imports for the
published articles, and generates AVIF and WebP portraits from `media/`.
TanStack prerenders each page listed in `src/pages.gen.json`. After rendering,
`scripts/static-routes.mjs` adds internal Cloudflare rewrites to preserve clean
URLs. Hashed JavaScript and CSS use immutable caching. HTML revalidates on
navigation. The globe stays separate at `/where.html`.

The production hostname loads Cloudflare Web Analytics after hydration.
Browser exceptions load Sentry on demand. There is no session replay or
Next.js instrumentation. Use Workers logs for server errors.

## Site URL, metadata, and feeds

`SITE_URL` controls absolute URLs used by canonical metadata, Open Graph data,
RSS items, and the sitemap. It defaults to:

```text
https://www.santoshk.me
```

Set it for previews or other deployments, for example:

```sh
SITE_URL=https://preview.example.com pnpm build
```

`SITE_URL` must be an absolute `http:` or `https:` URL without a username or
password. The site configuration removes any path, query string, or fragment
and keeps only the origin. Invalid values fail during configuration rather than
silently producing incorrect links.

Route metadata provides the site title template, canonical URL, RSS alternate,
Open Graph defaults, and Twitter card defaults. Post metadata supplies the post
title, description, publication dates, tags, and optional `socialImage`.

The public discovery endpoints are:

| URL            | Purpose                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| `/rss.xml`     | RSS feed containing published posts, ordered newest first. XML values are escaped before serialization. |
| `/sitemap.xml` | Sitemap for the home page, blog pages, tag pages, and published posts.                                  |
| `/robots.txt`  | Crawler policy with a link to the sitemap.                                                              |
| `/icon.png`    | Compatibility redirect to the generated icon.                                                           |

Open Graph images are generated at build time. The Worker keeps older preview
links working through redirects. Use `socialImage` for a custom post image.

## Deployment

The `personal-blog` Worker serves [www.santoshk.me](https://www.santoshk.me).
The existing Workers Builds configuration uses the production branch `main`
with `pnpm check && pnpm build` followed by `pnpm exec cf deploy --prebuilt`.
Workers Builds needs a separate preview artifact for non-production branches.
Set the version command to
`CLOUDFLARE_PREVIEW_BUILD=true pnpm build && pnpm exec cf previews deploy --prebuilt`.
Validate locally with `pnpm test:e2e` and `pnpm exec cf deploy --prebuilt --dry-run`.
The Worker entry is `src/server.ts`. Its bindings are in `cloudflare.config.ts`.
Keep the static asset headers and the Worker policy in sync.

#### Dependency updates

Dependabot opens one grouped npm PR and one grouped GitHub Actions PR per week,
including major upgrades. Grouping npm updates keeps packages that share the
lockfile together, including the Cloudflare CLI and Vite plugin.

After CI succeeds, the auto-merge workflow verifies that the PR is still open,
comes from Dependabot in this repository, and has the exact commit that passed
CI. It waits for reported checks and merges that commit without bypassing
repository rules. Failed checks or a changed commit prevent the merge. The
privileged workflow does not check out or execute PR code.

## License

Distributed under the MIT License. See [LICENSE](LICENSE).

## Interaction counts

After deployment, run `pnpm analytics` while signed in to Cloudflare with Analytics read access.
This queries the last 30 days of the Workers Analytics Engine dataset
`personal_site_events`, created on the first write. Standard Web Analytics stays separate.

Counts include direct globe loads, project website or source clicks, and homepage
social or email clicks. They measure actions, not unique people or completed visits
to external sites. The Worker stores only allowlisted labels. Blocked beacons can
undercount and automated requests can overcount.

## Performance budgets

Run `pnpm build && pnpm perf` after installing Playwright Chromium. CI reuses
the production build after browser tests. The mobile audits cover home,
projects, the blog and a published article. A missed threshold triggers two
more runs and each metric uses its median. GitHub Actions publishes the results
in the job summary and keeps the HTML reports for seven days.

- Minimum scores are 95 for performance, SEO and best practices and 100 for accessibility.
- Maximum LCP is 2.5 seconds, CLS is 0.1 and total blocking time is 200 ms.
- Initial decoded JavaScript is capped at 410 KiB per page. The standalone globe
  has a separate 175 KiB gzip budget.
