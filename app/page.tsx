import { type Project, content } from "@/lib/content";
import {
  ABOUT_SECTION,
  NOW_PLAYING_SECTION,
  PROJECT_SECTIONS,
  type SectionId,
  isProjectSection,
  navLinks,
  visibleSections,
} from "@/lib/sections";

/**
 * Placeholder list of one project section; the real Featured, Coming soon and Archive markup lands in later stories.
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
              <p className="text-muted">{p.stack.join(" · ")}</p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Home page: the nav and every visible section from `lib/content.ts`, all in the static HTML.
 *
 * @returns The page; project sections with no entries and their nav link are left out.
 */
export default function Home() {
  return (
    <>
      <header>
        <nav>
          <ul>
            {navLinks(content).map((link) => (
              <li key={link.label}>
                {link.external ? (
                  <a href={link.href} target="_blank" rel="noopener">
                    {link.label} ↗
                  </a>
                ) : (
                  <a href={link.href}>{link.label}</a>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        {visibleSections(content).map((id) => {
          if (isProjectSection(id)) {
            const key = PROJECT_SECTIONS[id];

            return (
              <ProjectSection
                key={id}
                id={id}
                label={content.sectionLabels[key]}
                projects={content[key]}
              />
            );
          }

          if (id === ABOUT_SECTION) {
            return (
              <section key={id} id={id}>
                <h1>{content.name}</h1>
              </section>
            );
          }

          // The now-playing story fills this in.
          return <section key={id} id={NOW_PLAYING_SECTION} />;
        })}
      </main>
    </>
  );
}
