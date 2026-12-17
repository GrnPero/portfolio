import { describe, expect, it } from "vitest";
import {
  type Content,
  type FeaturedProject,
  LIST_SEPARATOR,
  type LinkKey,
  content,
  leadText,
} from "@/lib/content";
import { YOUTUBE_WATCH_URL, llmsTxt } from "@/lib/llms";
import { THEMES } from "@/lib/themes";

/** A stand-in origin, so the tests don't depend on the real domain. */
const URL_UNDER_TEST = "https://example.dev";

/** A featured project with every optional field, independent of the real data. */
const featuredSample: FeaturedProject = {
  slug: "sample",
  name: "Sample",
  hook: "A sample project.",
  bullets: ["First point", "Second point"],
  stack: ["TypeScript", "Vitest"],
  repo: "https://github.com/example/sample",
  category: "sample",
  media: { kind: "image", src: "/sample.png", alt: "Sample screenshot" },
  status: "building",
};

const out = llmsTxt(content, URL_UNDER_TEST);
const lines = out.split("\n");

describe("llmsTxt", () => {
  it("starts with the name as the H1 and the description as the summary", () => {
    expect(lines[0]).toBe(`# ${content.name}`);
    expect(out).toContain(`> ${content.meta.description}`);
  });

  it("includes the full hero lead, summary and status", () => {
    expect(out).toContain(leadText(content.hero.lead));
    expect(out).toContain(content.hero.summary);
    expect(out).toContain(`${content.llms.statusLabel} ${content.status}`);
  });

  it("includes the About copy, but not the egg picker note", () => {
    const { lead, body, note } = content.about;

    expect(out).toContain(`## ${content.llms.aboutHeading}`);
    expect(out).toContain(lead);

    for (const paragraph of body) expect(out).toContain(paragraph);

    expect(out).not.toContain(note);
  });

  it("links the About page", () => {
    expect(out).toContain(
      `- [${content.llms.aboutName}](${URL_UNDER_TEST}${content.nav.about.href})`,
    );
  });

  it("lists the core stack joined like the page", () => {
    expect(out).toContain(`## ${content.llms.stackHeading}`);
    expect(out).toContain(content.hero.stack.join(LIST_SEPARATOR));
  });

  it("gives each visible project section a heading, in page order", () => {
    const featured = out.indexOf(`## ${content.sectionLabels.featured}`);
    const past = out.indexOf(`## ${content.sectionLabels.past}`);

    expect(featured).toBeGreaterThan(-1);
    expect(past).toBeGreaterThan(featured);
    expect(out).not.toContain(`## ${content.sectionLabels.comingSoon}`);
  });

  it("lists every project with its tag, hook and stack", () => {
    for (const p of content.past) {
      expect(out).toContain(
        `- **${p.name}** (${content.statusLabels[p.status]}): ${p.hook}`,
      );
      expect(out).toContain(
        `${content.llms.stackLabel} ${p.stack.join(LIST_SEPARATOR)}`,
      );
    }
  });

  it("leaves out an empty project section", () => {
    const empty: Content = { ...content, past: [], featured: [] };
    const text = llmsTxt(empty, URL_UNDER_TEST);

    expect(text).not.toContain(`## ${content.sectionLabels.past}`);
    expect(text).not.toContain(`## ${content.sectionLabels.featured}`);
  });

  it("links a featured project's repo and lists its bullets", () => {
    const withFeatured: Content = { ...content, featured: [featuredSample] };
    const text = llmsTxt(withFeatured, URL_UNDER_TEST);
    const status = content.statusLabels[featuredSample.status];

    expect(text).toContain(`## ${content.sectionLabels.featured}`);
    expect(text).toContain(
      `- [${featuredSample.name}](${featuredSample.repo}) (${status}): ${featuredSample.hook}`,
    );

    for (const bullet of featuredSample.bullets ?? [])
      expect(text).toContain(`  - ${bullet}`);

    expect(text).not.toContain(`  - ${content.repoOnRequest}`);
    expect(text).not.toContain(
      `  - ${content.llms.demoLabel} ${YOUTUBE_WATCH_URL}`,
    );
  });

  it("links a private project's demo video and says the code is on request", () => {
    const privateDemo: FeaturedProject = {
      ...featuredSample,
      repo: undefined,
      media: {
        kind: "youtube",
        src: "VIDEO_ID",
        alt: "A demo of the sample project",
      },
    };

    const withPrivate: Content = { ...content, featured: [privateDemo] };
    const text = llmsTxt(withPrivate, URL_UNDER_TEST);

    expect(text).toContain(
      `  - ${content.llms.demoLabel} ${YOUTUBE_WATCH_URL}${privateDemo.media?.src}`,
    );
    expect(text).toContain(`  - ${content.repoOnRequest}`);
  });

  it("links the site and every outbound link by its plain name", () => {
    expect(out).toContain(`- [${content.llms.site}](${URL_UNDER_TEST})`);

    for (const key of Object.keys(content.links) as LinkKey[]) {
      const href = content.links[key];
      const full = href.startsWith("/") ? `${URL_UNDER_TEST}${href}` : href;

      expect(out).toContain(`- [${content.llms.linkNames[key]}](${full})`);
    }
  });

  it("never names a theme label or theme album", () => {
    for (const theme of Object.values(THEMES)) {
      expect(out).not.toContain(theme.label);
      if ("album" in theme) expect(out).not.toContain(theme.album);
    }
  });

  it("ends with exactly one newline", () => {
    expect(out.endsWith("\n")).toBe(true);
    expect(out.endsWith("\n\n")).toBe(false);
  });
});
