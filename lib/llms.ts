import {
  type Content,
  LIST_SEPARATOR,
  type LinkKey,
  type Project,
  leadText,
} from "@/lib/content";
import {
  PROJECT_SECTIONS,
  isProjectSection,
  visibleSections,
} from "@/lib/sections";

/** The watch page for a demo video; `media.src` holds only the video id. */
export const YOUTUBE_WATCH_URL = "https://www.youtube.com/watch?v=";

/**
 * Resolves a site-relative link such as `/resume.pdf` against the origin; other links pass through.
 *
 * @param href - The link from `content.links`.
 * @param origin - The site's canonical origin.
 * @returns An absolute URL for site paths, otherwise the link unchanged.
 */
function absolute(href: string, origin: string): string {
  return href.startsWith("/") ? `${origin}${href}` : href;
}

/**
 * Formats one project as a Markdown list item, with its stack, demo and any bullets nested under it.
 *
 * @param p - The project.
 * @param status - Its status label, such as `shipped`.
 * @param stackLabel - The prefix for the stack line.
 * @param demoLabel - The prefix for the demo line, used only when the media is a YouTube video.
 * @param onRequest - The note for a featured project with no repo; none for other lists, which link nothing.
 * @returns The project's lines.
 */
function projectLines(
  p: Project,
  status: string,
  stackLabel: string,
  demoLabel: string,
  onRequest: string | undefined,
): string[] {
  const name = p.repo ? `[${p.name}](${p.repo})` : `**${p.name}**`;
  const head = `${name} (${status})`;

  return [
    `- ${head}: ${p.hook}`,
    `  - ${stackLabel} ${p.stack.join(LIST_SEPARATOR)}`,
    ...(p.media?.kind === "youtube"
      ? [`  - ${demoLabel} ${YOUTUBE_WATCH_URL}${p.media.src}`]
      : []),
    ...(onRequest ? [`  - ${onRequest}`] : []),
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
  const lead = leadText(hero.lead);

  const projectSections = visibleSections(content)
    .filter(isProjectSection)
    .map((id) => {
      const key = PROJECT_SECTIONS[id];
      const projects: Project[] = content[key];

      const lines = projects.flatMap((p) =>
        projectLines(
          p,
          content.statusLabels[p.status],
          llms.stackLabel,
          llms.demoLabel,
          key === "featured" && !p.repo ? content.repoOnRequest : undefined,
        ),
      );

      return [`## ${content.sectionLabels[key]}`, "", ...lines].join("\n");
    });

  const about = [
    `## ${llms.aboutHeading}`,
    content.about.lead,
    ...content.about.body,
  ].join("\n\n");

  const links = [
    `- [${llms.site}](${url})`,
    `- [${llms.aboutName}](${absolute(content.nav.about.href, url)})`,
    ...(Object.keys(content.links) as LinkKey[]).map(
      (key) =>
        `- [${llms.linkNames[key]}](${absolute(content.links[key], url)})`,
    ),
  ];

  const blocks = [
    `# ${content.name}`,
    `> ${content.meta.description}`,
    lead,
    hero.summary,
    `${llms.statusLabel} ${content.status}`,
    `## ${llms.stackHeading}\n\n${hero.stack.join(LIST_SEPARATOR)}`,
    ...projectSections,
    about,
    `## ${llms.linksHeading}\n\n${links.join("\n")}`,
  ];

  return `${blocks.join("\n\n")}\n`;
}
