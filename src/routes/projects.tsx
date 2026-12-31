import { SiGithub } from "@icons-pack/react-simple-icons";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { BackNav } from "@/components/BackNav";
import { SectionHeader } from "@/components/SectionHeader";
import { trackLink } from "@/util/events";
import { projects } from "@/util/projects";

import { pageHead } from "../meta";
const title = "Projects";
const description = "Things I have built and published.";

export const Route = createFileRoute("/projects")({
  component: Projects,
  head: () => pageHead("/projects", title, description),
});
function Projects() {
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
                {...trackLink(`project/${project.id}/website`)}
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
                {...trackLink(`project/${project.id}/website`)}
                rel="noopener noreferrer external"
                target="_blank"
              >
                Website <ArrowUpRight aria-hidden="true" size={17} />
              </a>
              <a
                href={project.sourceHref}
                {...trackLink(`project/${project.id}/source`)}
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
