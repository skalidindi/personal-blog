import type { Metadata } from "next";

import { BackNav } from "@/components/BackNav";
import { projects } from "@/util/projects";

const title = "Projects";
const description = "Things I have built and published.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  openGraph: { type: "website", url: "/projects", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Projects() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-6xl px-5 py-8 pb-16 lg:px-8">
      <BackNav href="/" heading="Home" />
      <header className="my-16 max-w-3xl">
        <h1 className="text-5xl leading-none font-bold tracking-[-0.055em] sm:text-7xl">
          Projects
        </h1>
        <p className="mt-5 text-lg leading-8 text-gray-600 dark:text-gray-300">
          {description}
        </p>
      </header>
      <section aria-label="Projects" className="grid gap-4">
        {projects.map((project) => (
          <article
            key={project.name}
            className="rounded-xl border border-gray-200 p-6 dark:border-gray-800"
          >
            <h2 className="text-2xl font-bold tracking-tight">
              <a
                className="hover:text-blue-600 dark:hover:text-blue-400"
                href={project.href}
                rel="noopener noreferrer external"
                target="_blank"
              >
                {project.name}
              </a>
            </h2>
            <p className="mt-2 leading-7 text-gray-600 dark:text-gray-300">
              {project.description}
            </p>
            <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                >
                  {tag}
                </li>
              ))}
            </ul>
            <p className="mt-4 flex gap-4 font-semibold">
              <a
                className="underline underline-offset-4 hover:text-blue-600 dark:hover:text-blue-400"
                href={project.href}
                rel="noopener noreferrer external"
                target="_blank"
              >
                Website
              </a>
              <a
                className="underline underline-offset-4 hover:text-blue-600 dark:hover:text-blue-400"
                href={project.sourceHref}
                rel="noopener noreferrer external"
                target="_blank"
              >
                Source
              </a>
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}
