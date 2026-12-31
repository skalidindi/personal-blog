import { SiGithub } from "@icons-pack/react-simple-icons";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";

import { BackNav } from "@/components/BackNav";
import { SectionHeader } from "@/components/SectionHeader";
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
    <main className="journal">
      <BackNav href="/" heading="Home" />
      <SectionHeader title="Projects" sketch="projects">
        <p>Little tools I’ve built for myself and shared.</p>
      </SectionHeader>
      <section aria-label="Projects" className="grid gap-4">
        {projects.map((project) => (
          <article key={project.name} className="entry">
            <h2>
              <a
                href={project.href}
                rel="noopener noreferrer external"
                target="_blank"
              >
                {project.name}
              </a>
            </h2>
            <p>{project.description}</p>
            <ul aria-label="Technologies" className="labels">
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <div className="section-links">
              <a
                href={project.href}
                rel="noopener noreferrer external"
                target="_blank"
              >
                Website <ArrowUpRight aria-hidden="true" size={17} />
              </a>
              <a
                href={project.sourceHref}
                rel="noopener noreferrer external"
                target="_blank"
              >
                <SiGithub aria-hidden="true" size={16} /> Source
              </a>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
