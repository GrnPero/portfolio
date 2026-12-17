import { describe, expect, it } from "vitest";
import {
  type Content,
  type FeaturedProject,
  type Project,
  content,
} from "@/lib/content";
import {
  PROJECT_SECTIONS,
  type ProjectSectionId,
  SECTION_IDS,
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

/** The stand-in as a featured project, which needs a category. */
const featuredSample: FeaturedProject = { ...sample, category: "sample" };

/** Test content with every project section filled, independent of the real data. */
const full: Content = {
  ...content,
  featured: [featuredSample],
  comingSoon: [sample],
  past: [sample],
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

describe("visibleSections", () => {
  it("orders the sections hero, featured, past work, coming soon", () => {
    expect(SECTION_IDS).toEqual([
      "hero",
      "featured",
      "past-work",
      "coming-soon",
    ]);
  });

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
