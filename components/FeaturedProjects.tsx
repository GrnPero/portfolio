import Image from "next/image";
import ProjectTabs from "@/components/ProjectTabs";
import { type FeaturedProject, LIST_SEPARATOR, content } from "@/lib/content";
import type { SectionId } from "@/lib/sections";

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
function Media({ media }: { media: FeaturedProject["media"] }) {
  return (
    <div className="relative aspect-video overflow-hidden border border-line bg-panel">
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
 * One featured project's panel body: title and tag, hook, media, bullets, then stack and repo link (or the code-on-request note).
 *
 * @param props - The project to show.
 * @returns The article; the tab row and `next` link come from `ProjectTabs`.
 */
function FeaturedPanel({ project: p }: { project: FeaturedProject }) {
  const tag = content.featuredTags[p.status];

  return (
    <article id={p.slug} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-title font-bold">{p.name}</h3>
        {tag && (
          <span className="bg-a1 px-2 py-0.5 text-label font-bold text-on-a1">
            {tag}
          </span>
        )}
      </div>
      <p>{p.hook}</p>
      <Media media={p.media} />
      {p.bullets && p.bullets.length > 0 && (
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
      <div className="flex flex-wrap justify-between gap-2 text-meta text-muted">
        <p>
          {content.stackLabel} {p.stack.join(LIST_SEPARATOR)}
        </p>
        {p.repo ? (
          <a href={p.repo} target="_blank" rel="noopener" className="text-a1">
            {content.linkLabels.github}
          </a>
        ) : (
          <p>{content.repoOnRequest}</p>
        )}
      </div>
    </article>
  );
}

/**
 * Featured projects: a terminal-style tab row and one panel per project, every panel in the static HTML.
 *
 * @param props - The section's anchor id and its projects; the first is the strongest.
 * @returns The section with its label, tabs and panels.
 */
export default function FeaturedProjects({
  id,
  projects,
}: {
  id: SectionId;
  projects: FeaturedProject[];
}) {
  const labelId = `${id}-label`;

  return (
    <section id={id} className="flex flex-col gap-4">
      <h2 id={labelId} className="section-label">
        {content.sectionLabels.featured}
      </h2>
      <ProjectTabs
        labelId={labelId}
        tabs={projects.map(({ slug, category }) => ({ slug, category }))}
        panels={projects.map((p) => (
          <FeaturedPanel key={p.slug} project={p} />
        ))}
        nav={content.tabNav}
      />
    </section>
  );
}
