import type { Metadata } from "next";
import { content } from "@/lib/content";

/** What differs between pages' metadata. */
export type PageMeta = {
  /** The page's path, such as `/about`; the canonical and Open Graph URLs resolve it against `metadataBase`. */
  path: string;
  title: string;
  description: string;
};

/**
 * The preview image, listed explicitly: Turbopack ignores `opengraph-image.alt.txt`, so the file convention would ship no alt.
 */
const { path: imagePath, ...imageRest } = content.meta.ogImage;
const ogImage = { url: imagePath, ...imageRest };

/**
 * Builds a page's search and link-preview metadata.
 *
 * A page's `openGraph` and `twitter` replace the layout's rather than merge with them, so each page states all of it.
 *
 * @param page - The page's path, title and description.
 * @returns The title, description, canonical URL, Open Graph and Twitter tags.
 */
export function pageMetadata({ path, title, description }: PageMeta): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: content.meta.siteName,
      title,
      description,
      locale: content.meta.locale,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
