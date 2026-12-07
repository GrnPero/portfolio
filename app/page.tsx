import Footer from "@/components/Footer";
import Header, { TOP_ID } from "@/components/Header";
import Hero from "@/components/Hero";
import ProjectList from "@/components/ProjectList";
import { LIST_SEPARATOR, type Project, content } from "@/lib/content";
import {
  ABOUT_SECTION,
  NOW_PLAYING_SECTION,
  PROJECT_SECTIONS,
  type SectionId,
  isProjectSection,
  visibleSections,
} from "@/lib/sections";

/**
 * Placeholder for Featured projects, empty (so hidden) in v1; the Featured tabs story replaces it.
 *
 * @param props - The section's anchor id, its label and its projects.
 * @returns The section with a label and one article per project.
 */
function ProjectSection({
  id,
  label,
  projects,
}: {
  id: SectionId;
  label: string;
  projects: Project[];
}) {
  return (
    <section id={id}>
      <h2 className="text-a2">{label}</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.slug}>
            <article>
              <h3>{p.name}</h3>
              <p>{p.hook}</p>
              <p className="text-muted">{p.stack.join(LIST_SEPARATOR)}</p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Home page: header, every visible section from `lib/content.ts` and footer, all in the static HTML.
 *
 * @returns The page; project sections with no entries and their nav link are left out.
 */
export default function Home() {
  return (
    <div id={TOP_ID} className="px-6 pt-14 pb-18">
      <div className="mx-auto flex max-w-page flex-col gap-16">
        <Header />
        <main className="flex flex-col gap-16">
          {visibleSections(content).map((id) => {
            if (isProjectSection(id)) {
              const key = PROJECT_SECTIONS[id];

              if (key !== "featured")
                return (
                  <ProjectList
                    key={id}
                    id={id}
                    listKey={key}
                    projects={content[key]}
                  />
                );

              return (
                <ProjectSection
                  key={id}
                  id={id}
                  label={content.sectionLabels[key]}
                  projects={content[key]}
                />
              );
            }

            if (id === ABOUT_SECTION) return <Hero key={id} />;

            // The now-playing story fills this in.
            return <section key={id} id={NOW_PLAYING_SECTION} />;
          })}
        </main>
        <Footer />
      </div>
    </div>
  );
}
