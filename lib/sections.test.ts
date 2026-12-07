import { describe, expect, it } from "vitest";
import {
  type Content,
  type FeaturedProject,
  type Project,
  content,
} from "@/lib/content";
import {
  ABOUT_SECTION,
  PROJECT_SECTIONS,
  type ProjectSectionId,
  SECTION_IDS,
  navLinks,
  visibleSections,
} from "@/lib/sections";

/** A stand-in project; the helpers only look at whether a list is empty. */
const sample: Project = {
  slug: "sample",
  name: "Sample",
  hook: "A sample project.",
  stack: ["TypeScript"],
  status: "building",
};

/** The stand-in as a featured project, which needs media. */
const featuredSample: FeaturedProject = {
  ...sample,
  media: { kind: "image", src: "/sample.png", alt: "Sample screenshot" },
};

/** Test content with every project section filled, independent of the real data. */
const full: Content = {
  ...content,
  featured: [featuredSample],
  comingSoon: [sample],
  archive: [sample],
};

/** Project section ids in page order. */
const projectIds = SECTION_IDS.filter(
  (id): id is ProjectSectionId => id in PROJECT_SECTIONS,
);

/**
 * Empties the given project sections in the full fixture.
 *
 * @param ids - The project sections to empty.
 * @returns A copy of the fixture with those lists empty.
 */
function emptied(...ids: ProjectSectionId[]): Content {
  const copy = { ...full };

  for (const id of ids) copy[PROJECT_SECTIONS[id]] = [];

  return copy;
}

/**
 * Finds the `projects` nav link.
 *
 * @param c - The content to build the nav from.
 * @returns The link, or undefined when it was dropped.
 */
function projectsLink(c: Content) {
  return navLinks(c).find((l) => l.label === content.nav.projects);
}

describe("visibleSections", () => {
  it("shows every section, in page order, when all are filled", () => {
    expect(visibleSections(full)).toEqual(SECTION_IDS);
  });

  it.each(projectIds)("hides only %s when its list is empty", (id) => {
    expect(visibleSections(emptied(id))).toEqual(
      SECTION_IDS.filter((s) => s !== id),
    );
  });

  it("hides every project section when all are empty", () => {
    expect(visibleSections(emptied(...projectIds))).toEqual(
      SECTION_IDS.filter((s) => !(s in PROJECT_SECTIONS)),
    );
  });
});

describe("navLinks", () => {
  it.each(projectIds.map((id, i) => [id, i] as const))(
    "points projects at %s when it is the first filled project section",
    (id, i) => {
      expect(projectsLink(emptied(...projectIds.slice(0, i)))?.href).toBe(
        `#${id}`,
      );
    },
  );

  it("keeps projects on the first section when a later one empties", () => {
    expect(projectsLink(emptied(projectIds[projectIds.length - 1]))?.href).toBe(
      `#${projectIds[0]}`,
    );
  });

  it("drops projects when every project section is empty", () => {
    expect(projectsLink(emptied(...projectIds))).toBeUndefined();
  });

  it("always links about to its section", () => {
    expect(navLinks(emptied(...projectIds))).toEqual([
      { label: content.nav.about, href: `#${ABOUT_SECTION}` },
    ]);
  });
});
