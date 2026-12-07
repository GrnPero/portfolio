import FeaturedProjects from "@/components/FeaturedProjects";
import Footer from "@/components/Footer";
import Header, { TOP_ID } from "@/components/Header";
import Hero from "@/components/Hero";
import ProjectList from "@/components/ProjectList";
import { content } from "@/lib/content";
import {
  ABOUT_SECTION,
  NOW_PLAYING_SECTION,
  PROJECT_SECTIONS,
  isProjectSection,
  visibleSections,
} from "@/lib/sections";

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
                <FeaturedProjects key={id} id={id} projects={content[key]} />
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
