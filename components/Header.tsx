import Link from "next/link";
import { Fragment } from "react";
import { content } from "@/lib/content";
import { navLinks } from "@/lib/sections";

/** Where the wordmark links: home, which also works from v2's post pages. */
export const HOME_HREF = "/";

/**
 * Site header: the `~/rodrigo_` wordmark and the slash-separated nav.
 *
 * @returns The header; the nav drops `projects` when no project section is visible.
 */
export default function Header() {
  const { prefix, name, cursor } = content.wordmark;

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 text-nav">
      <Link href={HOME_HREF} className="font-bold">
        <span className="text-a1">{prefix}</span>
        {name}
        <span className="text-a2">{cursor}</span>
      </Link>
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
