import {
  type Content,
  LIST_SEPARATOR,
  type LinkKey,
  type Project,
} from "@/lib/content";
import {
  PROJECT_SECTIONS,
  isProjectSection,
  visibleSections,
} from "@/lib/sections";

/**
 * Formats one project as a Markdown list item, with its stack and any bullets nested under it.
 *
 * @param p - The project.
 * @param tag - Its status tag, such as `[soon]`; none when the status has no tag.
 * @param stackLabel - The prefix for the stack line.
 * @returns The project's lines.
 */
function projectLines(
  p: Project,
  tag: string | undefined,
  stackLabel: string,
): string[] {
  const name = p.repo ? `[${p.name}](${p.repo})` : `**${p.name}**`;
  const head = tag ? `${name} ${tag}` : name;

  return [
    `- ${head}: ${p.hook}`,
    `  - ${stackLabel} ${p.stack.join(LIST_SEPARATOR)}`,
    ...(p.bullets ?? []).map((b) => `  - ${b}`),
  ];
}

/**
 * Builds `/llms.txt`: a Markdown summary of who, stack, projects and links, for AI tools.
 *
 * Follows the llms.txt format (H1 name, `>` summary, H2 sections). Project sections
 * with no entries are left out, as on the page. Never includes the egg picker's themes.
 *
 * @param content - The site content.
 * @param url - The site's canonical origin.
 * @returns The file's text, ending in one newline.
 */
export function llmsTxt(content: Content, url: string): string {
  const { hero, llms } = content;
  const lead = hero.lead.before + hero.lead.highlight + hero.lead.after;

  const projectSections = visibleSections(content)
    .filter(isProjectSection)
    .map((id) => {
      const key = PROJECT_SECTIONS[id];
      const projects: Project[] = content[key];

      const lines = projects.flatMap((p) =>
        projectLines(
          p,
          key === "featured"
            ? content.featuredTags[p.status]
            : content.listTags[key],
          content.stackLabel,
        ),
      );

      return [`## ${content.sectionLabels[key]}`, "", ...lines].join("\n");
    });

  const links = [
    `- [${llms.site}](${url})`,
    ...(Object.keys(content.links) as LinkKey[]).map(
      (key) => `- [${llms.linkNames[key]}](${content.links[key]})`,
    ),
  ];

  const blocks = [
    `# ${content.name}`,
    `> ${content.meta.description}`,
    lead,
    hero.summary,
    `${hero.labels.status} ${content.status}`,
    `## ${llms.stackHeading}\n\n${hero.stack.join(LIST_SEPARATOR)}`,
    ...projectSections,
    `## ${llms.linksHeading}\n\n${links.join("\n")}`,
  ];

  return `${blocks.join("\n\n")}\n`;
}
