import { content } from "@/lib/content";

/**
 * Where the wordmark links: the top of home. A plain fragment jump on home (browsers scroll to the top for `#top`
 * with no matching id), a normal navigation from v2's post pages.
 */
export const HOME_HREF = "/#top";

/**
 * Site header: the `~/rodrigo_` wordmark. The nav returns in the header rework.
 *
 * @returns The header.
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
    </header>
  );
}
