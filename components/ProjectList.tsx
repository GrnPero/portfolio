import {
  LIST_SEPARATOR,
  type ListSectionKey,
  type Project,
  content,
} from "@/lib/content";
import type { SectionId } from "@/lib/sections";

/** Tag colour per list: a3 for `[soon]`; `[archived]` stays muted so it reads as past. */
export const TAG_TONE = {
  comingSoon: "text-a3",
  archive: "text-muted",
} as const satisfies Record<ListSectionKey, string>;

/**
 * A plain project list (Coming soon or Archive): name, hook, stack line and a status tag per row. No links.
 *
 * @param props - The section's anchor id, which content list it shows, and that list's projects.
 * @returns The section with a label and one article per project.
 */
export default function ProjectList({
  id,
  listKey,
  projects,
}: {
  id: SectionId;
  listKey: ListSectionKey;
  projects: Project[];
}) {
  const tag = content.listTags[listKey];

  return (
    <section id={id} className="flex flex-col gap-4">
      <h2 className="section-label">{content.sectionLabels[listKey]}</h2>
      <ul className="flex flex-col gap-4">
        {projects.map((p) => (
          <li key={p.slug}>
            <article className="flex justify-between gap-4">
              <div>
                <h3 className="font-bold">{p.name}</h3>
                <p className="text-detail text-muted">{p.hook}</p>
                <p className="mt-2 text-meta text-muted">
                  {content.stackLabel} {p.stack.join(LIST_SEPARATOR)}
                </p>
              </div>
              <span
                className={`text-label whitespace-nowrap ${TAG_TONE[listKey]}`}
              >
                {tag}
              </span>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
