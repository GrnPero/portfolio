import type { Metadata } from "next";
import NowPlaying from "@/components/NowPlaying";
import PageShell from "@/components/PageShell";
import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

/** The About page's path; its canonical and Open Graph URLs resolve it against the layout's `metadataBase`. */
const ABOUT_PATH = "/about";

/** About's title, description, canonical URL and link-preview tags. */
export const metadata: Metadata = pageMetadata({
  path: ABOUT_PATH,
  title: content.about.title,
  description: content.about.description,
});

/**
 * About page: the story in five short paragraphs, then the terminal with this week's album and the hidden egg theme picker.
 *
 * @returns The page, all copy in the static HTML; the theme picker mounts in the browser.
 */
export default function About() {
  const { heading, lead, body, note } = content.about;

  return (
    <PageShell current="about">
      <section className="flex flex-col gap-5">
        <h1 className="text-display font-bold tracking-display">{heading}</h1>
        <p className="text-lead">{lead}</p>
        {body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="text-muted">{note}</p>
      </section>
      <NowPlaying />
    </PageShell>
  );
}
