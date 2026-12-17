import type { ReactNode } from "react";

/**
 * The glow highlight for anything a skimmer must not miss: a1 text with a soft glow (`.glow` in `globals.css`).
 * Only tech names get it; connecting words stay plain.
 *
 * @param props - The words to highlight, and whether to set them bold (the hero's inline stack words).
 * @returns The `<mark>` element.
 */
export default function Highlight({
  children,
  strong = false,
}: {
  children: ReactNode;
  strong?: boolean;
}) {
  return <mark className={strong ? "glow font-bold" : "glow"}>{children}</mark>;
}
