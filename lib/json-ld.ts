import type { Content } from "@/lib/content";

/** The schema.org Person block in `<head>`, for search engines and AI parsers. */
export type PersonJsonLd = {
  "@context": "https://schema.org";
  "@type": "Person";
  name: string;
  jobTitle: string;
  url: string;
  /** Profiles that are the same person: GitHub and LinkedIn. */
  sameAs: string[];
  /** The core stack. */
  knowsAbout: string[];
};

/**
 * Builds the JSON-LD Person from the page's content.
 *
 * @param content - The site content.
 * @param url - The site's canonical origin.
 * @returns The Person object, ready to serialize.
 */
export function personJsonLd(content: Content, url: string): PersonJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: content.name,
    jobTitle: content.meta.jobTitle,
    url,
    sameAs: [content.links.github, content.links.linkedin],
    knowsAbout: content.hero.stack,
  };
}

/**
 * Serializes JSON-LD for an inline `<script>`, escaping `<` so no value can close the tag.
 *
 * @param data - The JSON-LD object.
 * @returns JSON text safe to inline in HTML.
 */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
