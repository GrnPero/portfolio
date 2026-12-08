import { Fragment } from "react";
import { content } from "@/lib/content";
import { navLinks } from "@/lib/sections";

/**
 * Where the wordmark links: the top of home. A plain fragment jump on home (browsers scroll to the top for `#top`
 * with no matching id), a normal navigation from v2's post pages.
 */
export const HOME_HREF = "/#top";

/**
 * Site header: the `~/rodrigo_` wordmark and the slash-separated nav.
 *
 * @returns The header; the nav drops `projects` when no project section is visible.
 */
export default function Header() {
  const { prefix, name, cursor } = content.wordmark;

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 text-nav">
      {/* Not <Link>: on the same page Next skips the scroll after the first click (PR #13 review) */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href={HOME_HREF} className="font-bold">
        <span className="text-a1">{prefix}</span>
        {name}
        <span className="text-a2">{cursor}</span>
      </a>
      <nav aria-label="Main" className="flex gap-2.5 text-muted">
        {navLinks(content).map((link, i) => (
          <Fragment key={link.href}>
            {i > 0 && <span aria-hidden="true">/</span>}
            <a href={link.href}>{link.label}</a>
          </Fragment>
        ))}
      </nav>
    </header>
  );
}
