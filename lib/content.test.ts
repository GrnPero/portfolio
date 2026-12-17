import { describe, expect, it } from "vitest";
import { content, leadText } from "@/lib/content";

describe("leadText", () => {
  it("joins plain text and tech names into one sentence", () => {
    expect(
      leadText([
        "Building with ",
        { tech: "Laravel" },
        " and ",
        { tech: "Vue" },
      ]),
    ).toBe("Building with Laravel and Vue");
  });

  it("returns an empty string for an empty lead", () => {
    expect(leadText([])).toBe("");
  });
});

describe("content.hero", () => {
  it("highlights the core stack the lead names", () => {
    const highlighted = content.hero.lead.flatMap((part) =>
      typeof part === "string" ? [] : [part.tech],
    );

    for (const tech of ["Laravel", "React", "TypeScript"]) {
      expect(highlighted).toContain(tech);
      expect(content.hero.stack).toContain(tech);
    }
  });

  it("keeps the glowing parts free of stray punctuation", () => {
    const text = leadText(content.hero.lead);

    expect(text).not.toMatch(/\.\s+across/);
    expect(text).not.toMatch(/\s{2,}/);
  });

  it("reads as plain text without the markup", () => {
    expect(leadText(content.hero.lead)).not.toMatch(/[{}[\]]/);
  });
});
