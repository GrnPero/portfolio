import type { Content, ProjectListKey } from "@/lib/content";

/** The hero's section id; the `about` nav link points here. */
export const ABOUT_SECTION = "about";

/** The now-playing terminal's section id. */
export const NOW_PLAYING_SECTION = "now-playing";

/** Project section ids mapped to the content list each one renders. */
export const PROJECT_SECTIONS = {
  featured: "featured",
  "coming-soon": "comingSoon",
  archive: "archive",
} as const satisfies Record<string, ProjectListKey>;

/** The id of a section that lists projects and hides when empty. */
export type ProjectSectionId = keyof typeof PROJECT_SECTIONS;

/** Every section id, in page order. */
export const SECTION_IDS = [
  ABOUT_SECTION,
  "featured",
  "coming-soon",
  "archive",
  NOW_PLAYING_SECTION,
] as const satisfies readonly string[];

/** One section's id, also its anchor. */
export type SectionId = (typeof SECTION_IDS)[number];

/** One header nav link. */
export type NavLink = { label: string; href: string; external?: true };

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

/**
 * Builds the header nav. `projects` points at the first visible project section and is dropped when none is visible.
 *
 * @param c - The site content.
 * @returns The links in nav order.
 */
export function navLinks(c: Content): NavLink[] {
  const firstProjects = visibleSections(c).find(isProjectSection);
  const links: NavLink[] = [];

  if (firstProjects)
    links.push({ label: c.nav.projects, href: `#${firstProjects}` });

  links.push(
    { label: c.nav.about, href: `#${ABOUT_SECTION}` },
    { label: c.nav.resume, href: c.links.resume, external: true },
  );

  return links;
}
