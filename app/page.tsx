import FeaturedProjects from "@/components/FeaturedProjects";
import Hero from "@/components/Hero";
import NowPlaying from "@/components/NowPlaying";
import PageShell from "@/components/PageShell";
import ProjectList from "@/components/ProjectList";
import { content } from "@/lib/content";
import { validateProjects } from "@/lib/projects";
import {
  PROJECT_SECTIONS,
  isProjectSection,
  visibleSections,
} from "@/lib/sections";

// Validated at build time: a project that breaks the data rules fails `npm run build`.
validateProjects(content);

/**
 * Home page: header, every visible section from `lib/content.ts` and footer, all in the static HTML.
 *
 * @returns The page; project sections with no entries are left out.
 */
export default function Home() {
  return (
    <PageShell>
      {visibleSections(content).map((id) => {
        if (!isProjectSection(id)) return <Hero key={id} />;

        const key = PROJECT_SECTIONS[id];

        if (key === "featured")
          return <FeaturedProjects key={id} id={id} projects={content[key]} />;

        return (
          <ProjectList key={id} id={id} listKey={key} projects={content[key]} />
        );
      })}
      <NowPlaying />
    </PageShell>
  );
}
