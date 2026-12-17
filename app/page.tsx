import type { Metadata } from "next";
import Hero from "@/components/Hero";
import PageShell from "@/components/PageShell";
import ProjectSection from "@/components/ProjectSection";
import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";
import { validateProjects } from "@/lib/projects";
import {
  PROJECT_SECTIONS,
  isProjectSection,
  visibleSections,
} from "@/lib/sections";

/** The home page's path; its canonical and Open Graph URLs resolve it against the layout's `metadataBase`. */
const HOME_PATH = "/";

/** Home's title, description, canonical URL and link-preview tags. */
export const metadata: Metadata = pageMetadata({
  path: HOME_PATH,
  title: content.meta.title,
  description: content.meta.description,
});

// Validated at build time: a project that breaks the data rules fails `npm run build`.
validateProjects(content);

/**
 * Home page: the hero, then every visible project section from `lib/content.ts`, all in the static HTML.
 *
 * @returns The page; project sections with no entries are left out.
 */
export default function Home() {
  return (
    <PageShell>
      {visibleSections(content).map((id) => {
        if (!isProjectSection(id)) return <Hero key={id} />;

        const key = PROJECT_SECTIONS[id];

        return (
          <ProjectSection
            key={id}
            id={id}
            listKey={key}
            projects={content[key]}
          />
        );
      })}
    </PageShell>
  );
}
