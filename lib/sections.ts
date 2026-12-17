import type { Content, ProjectListKey } from "@/lib/content";

/** The hero's section id; it always shows. */
export const HERO_SECTION = "hero";

/** Project section ids mapped to the content list each one renders. */
export const PROJECT_SECTIONS = {
  featured: "featured",
  "past-work": "past",
  "coming-soon": "comingSoon",
} as const satisfies Record<string, ProjectListKey>;

/** The id of a section that lists projects and hides when empty. */
export type ProjectSectionId = keyof typeof PROJECT_SECTIONS;

/** Every section id, in page order. */
export const SECTION_IDS = [
  HERO_SECTION,
  "featured",
  "past-work",
  "coming-soon",
] as const satisfies readonly string[];

/** One section's id, also its anchor. */
export type SectionId = (typeof SECTION_IDS)[number];

/**
 * Tells project sections apart from the always-shown ones.
 *
 * @param id - A section id.
 * @returns Whether the section lists projects.
 */
export function isProjectSection(id: SectionId): id is ProjectSectionId {
  return id in PROJECT_SECTIONS;
}

/**
 * Lists the sections to render: project sections with an empty list are left out.
 *
 * @param c - The site content.
 * @returns Section ids in page order.
 */
export function visibleSections(c: Content): SectionId[] {
  return SECTION_IDS.filter(
    (id) => !isProjectSection(id) || c[PROJECT_SECTIONS[id]].length > 0,
  );
}
