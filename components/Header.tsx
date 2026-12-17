import { Fragment } from "react";
import { content } from "@/lib/content";

/**
 * Where the wordmark links: the top of home. A plain fragment jump on home (browsers scroll to the top for `#top`
 * with no matching id), a normal navigation from other pages.
 */
export const HOME_HREF = "/#top";

/** The nav links shown in the full foreground colour; the rest stay muted. */
const STRONG_LINKS = ["github", "linkedin"];

/** A tappable nav item: 44px tall without changing the row's look. */
const LINK_BOX = "inline-flex min-h-11 items-center";

/**
 * Site header: the `~/rodrigo_` wordmark and the slash-separated nav.
 *
 * @param props - `current` marks the page being shown, so its nav link gets `aria-current` and the accent colour.
 * @returns The header.
 */
export default function Header({ current }: { current?: "about" }) {
  const { about, links } = content.nav;
  const { prefix, name, cursor } = content.wordmark;

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-3 text-nav">
      {/* Not <Link>: on the same page Next skips the scroll after the first click (PR #13 review) */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href={HOME_HREF} className={`${LINK_BOX} font-bold`}>
        <span className="text-a1">{prefix}</span>
        {name}
        <span className="text-a2">{cursor}</span>
      </a>
      <nav aria-label="Main" className="flex flex-wrap items-center gap-x-2.5">
        <a
          href={about.href}
          aria-current={current === "about" ? "page" : undefined}
          className={`${LINK_BOX} ${current === "about" ? "text-a1" : "text-muted"}`}
        >
          {about.label}
        </a>
        {links.map((key) => (
          <Fragment key={key}>
            <span aria-hidden="true" className="text-muted">
              /
            </span>
            <a
              href={content.links[key]}
              target="_blank"
              rel="noopener"
              className={`${LINK_BOX} ${STRONG_LINKS.includes(key) ? "text-fg" : "text-muted"}`}
            >
              {content.linkLabels[key]}
            </a>
          </Fragment>
        ))}
      </nav>
    </header>
  );
}
