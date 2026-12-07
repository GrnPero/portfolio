import { Fragment } from "react";
import { LIST_SEPARATOR, type LinkKey, content } from "@/lib/content";

/**
 * One footer link; web links open in a new tab, `mailto:` stays put.
 *
 * @param props - The link to render.
 * @returns The anchor.
 */
function FooterLink({ link }: { link: LinkKey }) {
  const href = content.links[link];
  const external = href.startsWith("https://");

  return (
    <a href={href} {...(external && { target: "_blank", rel: "noopener" })}>
      {content.linkLabels[link]}
    </a>
  );
}

/**
 * Site footer: social links, then the copyright, build credit and source link.
 *
 * @returns The footer; the year is the build year, baked into the static HTML.
 */
export default function Footer() {
  const { social, owner, builtWith } = content.footer;
  // Runs at build time (static export), so the year updates on the next deploy.
  const year = new Date().getFullYear();

  return (
    <footer className="flex flex-col gap-3.5 border-t border-line pt-6 text-meta text-muted">
      <nav aria-label="Social" className="flex flex-wrap gap-2.5">
        {social.map((link, i) => (
          <Fragment key={link}>
            {i > 0 && <span aria-hidden="true">/</span>}
            <FooterLink link={link} />
          </Fragment>
        ))}
      </nav>
      <p>
        © {year} {owner}
        {LIST_SEPARATOR}
        {builtWith}
        {LIST_SEPARATOR}
        <FooterLink link="source" />
      </p>
    </footer>
  );
}
