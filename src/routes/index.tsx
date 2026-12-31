import { SiGithub, SiX } from "@icons-pack/react-simple-icons";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Mail } from "lucide-react";

import { LinkedInIcon } from "@/components/LinkedInIcon";
import { SocialTag } from "@/components/SocialTag";
import {
  UserPortrait,
  portraitSizes,
  sources,
} from "@/components/UserPortrait";
import { WhereAmI } from "@/components/WhereAmI";
import { trackLink } from "@/util/events";

import { pageHead } from "../meta";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => {
    const head = pageHead(
      "/",
      "Santosh Kalidindi",
      "Software engineer on the Experimentation team at Netflix. Engineering notes, projects, and places I’ve been.",
    );
    return {
      ...head,
      links: [
        ...head.links,
        {
          rel: "preload",
          as: "image",
          type: "image/avif",
          imageSrcSet: sources("avif"),
          imageSizes: portraitSizes,
          fetchPriority: "high" as const,
        },
      ],
    };
  },
});
function Home() {
  return (
    <main className="home">
      <article>
        <UserPortrait />
        <h1>
          Hey, I’m{" "}
          <span>
            Santosh
            <svg aria-hidden="true" viewBox="0 0 300 22" fill="currentColor">
              <path d="M2 17Q110 -6 290 7Q306 10 292 13Q155 6 6 21Q-1 22 2 17Z" />
            </svg>
          </span>
          <span className="sr-only"> Kalidindi</span>.
        </h1>
        <div className="intro">
          <p>
            I’m a software engineer on the Experimentation team at{"\u00a0"}
            <strong>Netflix</strong>.
          </p>
          <p>Outside of work, I’m building ERP integration software.</p>
          <p>
            I’ll cross time zones for a good meal. <br />
            Especially if it’s spicy. 🌶️
          </p>
        </div>
        <nav aria-label="Explore">
          <SocialTag
            href="/projects"
            title="Projects"
            label="Projects"
            svgIcon={<ArrowUpRight size={17} />}
          />
          <SocialTag
            href="/blog"
            title="Blog"
            label="Blog"
            svgIcon={<ArrowUpRight size={17} />}
          />
          <WhereAmI />
          <div className="socials">
            <a
              target="_blank"
              rel="noopener noreferrer external"
              href="https://github.com/skalidindi"
              aria-label="GitHub"
              {...trackLink("social/github")}
            >
              <SiGithub size={20} />
            </a>
            <a
              target="_blank"
              rel="noopener noreferrer external"
              href="https://www.linkedin.com/in/skalidin"
              aria-label="LinkedIn"
              {...trackLink("social/linkedin")}
            >
              <LinkedInIcon width={19} height={19} />
            </a>
            <a
              target="_blank"
              rel="noopener noreferrer external"
              href="https://x.com/malfunkt1on"
              aria-label="X"
              {...trackLink("social/x")}
            >
              <SiX size={17} />
            </a>
            <a
              href="mailto:skalidindi8@gmail.com?subject=Hello"
              aria-label="Email"
              {...trackLink("social/email")}
            >
              <Mail size={21} />
            </a>
          </div>
        </nav>
      </article>
    </main>
  );
}
