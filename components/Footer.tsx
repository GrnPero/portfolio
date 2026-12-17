import { LIST_SEPARATOR, content } from "@/lib/content";

/**
 * Site footer, one row: the email link on the left, the copyright and build credit on the right.
 *
 * @returns The footer; the year is the build year, baked into the static HTML.
 */
export default function Footer() {
  const { owner, builtWith } = content.footer;
  // Runs at build time (static export), so the year updates on the next deploy.
  const year = new Date().getFullYear();

  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-4 border-t border-line pt-3 text-meta text-muted">
      <a
        href={content.links.email}
        className="inline-flex min-h-11 items-center"
      >
        {content.linkLabels.email}
      </a>
      <p>
        © {year} {owner}
        {LIST_SEPARATOR}
        {builtWith}
      </p>
    </footer>
  );
}
