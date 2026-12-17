import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

/** A stand-in page, independent of the real routes. */
const PAGE = {
  path: "/sample",
  title: "Sample title",
  description: "Sample description.",
};

describe("pageMetadata", () => {
  const meta = pageMetadata(PAGE);

  it("sets the title and description", () => {
    expect(meta.title).toBe(PAGE.title);
    expect(meta.description).toBe(PAGE.description);
  });

  it("points the canonical URL at the page's own path", () => {
    expect(meta.alternates?.canonical).toBe(PAGE.path);
  });

  it("gives Open Graph the page's path, title, description and the preview image", () => {
    expect(meta.openGraph).toMatchObject({
      url: PAGE.path,
      title: PAGE.title,
      description: PAGE.description,
      siteName: content.meta.siteName,
      locale: content.meta.locale,
    });

    expect(meta.openGraph?.images).toEqual([
      {
        url: content.meta.ogImage.path,
        width: content.meta.ogImage.width,
        height: content.meta.ogImage.height,
        alt: content.meta.ogImage.alt,
      },
    ]);
  });

  it("gives Twitter the same title, description and image", () => {
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      title: PAGE.title,
      description: PAGE.description,
    });

    expect(meta.twitter?.images).toEqual(meta.openGraph?.images);
  });
});
