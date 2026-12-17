import Image from "next/image";
import ProjectTabs from "@/components/ProjectTabs";
import {
  LIST_SEPARATOR,
  type Project,
  type ProjectListKey,
  content,
} from "@/lib/content";
import type { ProjectSectionId } from "@/lib/sections";

/** Embeds demo videos without YouTube's tracking cookies until the visitor presses play. */
export const YOUTUBE_EMBED_URL = "https://www.youtube-nocookie.com/embed/";

/**
 * Player options: suggested videos from the uploader's channel only (YouTube no longer allows none),
 * and captions off by default, since the demos have them burned in.
 */
export const YOUTUBE_EMBED_PARAMS = "?rel=0&cc_load_policy=0";

/** What the YouTube player may use; the set YouTube's own embed code asks for. */
const YOUTUBE_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

/** Marks each bullet, in a1. */
const BULLET = "›";

/**
 * The 16:9 slot: an image, or a lazy YouTube player that loads only once its panel is shown.
 *
 * @param props - The project's media.
 * @returns The framed image or video.
 */
function Media({ media }: { media: NonNullable<Project["media"]> }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg border border-line bg-panel">
      {media.kind === "image" ? (
        <Image src={media.src} alt={media.alt} fill className="object-cover" />
      ) : (
        <iframe
          src={`${YOUTUBE_EMBED_URL}${media.src}${YOUTUBE_EMBED_PARAMS}`}
          title={media.alt}
          loading="lazy"
          allow={YOUTUBE_ALLOW}
          // YouTube refuses to play embeds that send no referrer.
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="size-full"
        />
      )}
    </div>
  );
}

/**
 * The link at the end of a card: the repo when public, or the on-request note for a private featured project; none otherwise.
 *
 * @param props - The project, and whether it is featured.
 * @returns The link or note, or nothing.
 */
function CardLink({
  project: p,
  isFeatured,
}: {
  project: Project;
  isFeatured: boolean;
}) {
  if (p.repo)
    return (
      <a href={p.repo} target="_blank" rel="noopener" className="text-muted">
        {content.linkLabels.github}
      </a>
    );

  if (isFeatured) return <p className="text-muted">{content.repoOnRequest}</p>;

  return null;
}

/**
 * One project's card: optional media, name and status, hook, bullets (featured only), stack line and link.
 *
 * @param props - The project, and whether it is in the featured list.
 * @returns The article; the tab row and `next` link come from `ProjectTabs`.
 */
function ProjectCard({
  project: p,
  isFeatured,
}: {
  project: Project;
  isFeatured: boolean;
}) {
  const status = content.statusLabels[p.status];

  return (
    <article id={p.slug} className="flex flex-col gap-3.5">
      {p.media && <Media media={p.media} />}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-title font-bold">{p.name}</h3>
        {isFeatured ? (
          <span className="bg-a1 px-2 py-0.5 text-label font-bold text-on-a1">
            {status}
          </span>
        ) : (
          <span className="text-label text-muted">{status}</span>
        )}
      </div>
      <p>{p.hook}</p>
      {isFeatured && p.bullets && p.bullets.length > 0 && (
        <ul className="flex flex-col gap-1 text-detail">
          {p.bullets.map((b) => (
            <li key={b} className="flex gap-2.5">
              <span aria-hidden="true" className="text-a1">
                {BULLET}
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap justify-between gap-2 text-meta">
        <p className="font-medium text-a1">{p.stack.join(LIST_SEPARATOR)}</p>
        <CardLink project={p} isFeatured={isFeatured} />
      </div>
    </article>
  );
}

/**
 * A project section (Featured, Past work or Coming soon): a tab row and one card per project, every card in the static HTML.
 *
 * @param props - The section's anchor id, which content list it shows, and that list's projects; the first is the strongest.
 * @returns The section with its label, tabs and cards.
 */
export default function ProjectSection({
  id,
  listKey,
  projects,
}: {
  id: ProjectSectionId;
  listKey: ProjectListKey;
  projects: Project[];
}) {
  const labelId = `${id}-label`;
  const isFeatured = listKey === "featured";

  return (
    <section id={id} className="flex flex-col gap-4">
      <h2 id={labelId} className="section-label">
        {content.sectionLabels[listKey]}
      </h2>
      <ProjectTabs
        labelId={labelId}
        tabs={projects.map(({ slug, name, category }) => ({
          slug,
          name,
          category: isFeatured ? category : undefined,
        }))}
        panels={projects.map((p) => (
          <ProjectCard key={p.slug} project={p} isFeatured={isFeatured} />
        ))}
        nav={content.tabNav}
      />
    </section>
  );
}
