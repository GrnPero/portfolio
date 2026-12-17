import { Fragment } from "react";
import Highlight from "@/components/Highlight";
import { content } from "@/lib/content";
import { HERO_SECTION } from "@/lib/sections";

/**
 * Hero: the name as the page's `<h1>`, the lead with its stack words glowing, the muted About line,
 * the open-to-work status and the core stack list.
 *
 * @returns The hero section.
 */
export default function Hero() {
  const { lead, summary, aboutLink, stackLabel, stack } = content.hero;

  return (
    <section id={HERO_SECTION} className="flex flex-col gap-5">
      <h1 className="text-display font-bold tracking-display">
        {content.name}
      </h1>
      <p className="text-hero-lead">
        {lead.map((part, i) =>
          typeof part === "string" ? (
            <Fragment key={i}>{part}</Fragment>
          ) : (
            <Highlight key={i} strong>
              {part.tech}
            </Highlight>
          ),
        )}
      </p>
      <p className="text-muted">
        {summary}{" "}
        <a href={aboutLink.href} className="text-a1">
          {aboutLink.label}
        </a>
      </p>
      <div className="flex flex-col gap-2.5 pt-1">
        <span className="text-meta text-muted">
          <span aria-hidden="true" className="text-a1">
            ●
          </span>{" "}
          {content.status}
        </span>
        <ul aria-label={stackLabel} className="flex flex-wrap gap-x-5 gap-y-1">
          {stack.map((tech) => (
            <li key={tech}>
              <Highlight>{tech}</Highlight>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
