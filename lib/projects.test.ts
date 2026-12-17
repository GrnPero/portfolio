import { describe, expect, it } from "vitest";
import {
  type Content,
  type FeaturedProject,
  type Project,
  content,
} from "@/lib/content";
import { MAX_BULLETS, MAX_STACK, validateProjects } from "@/lib/projects";

/** A valid past-work project, independent of the real data. */
const past: Project = {
  slug: "past",
  name: "Past",
  hook: "A past project.",
  stack: ["TypeScript"],
  status: "retired",
};

/** A valid featured project, independent of the real data. */
const featured: FeaturedProject = {
  ...past,
  slug: "featured",
  name: "Featured",
  category: "tooling",
  bullets: ["One"],
  status: "shipped",
};

/** Test content with one valid project per list. */
const valid: Content = {
  ...content,
  featured: [featured],
  past: [past],
  comingSoon: [past],
};

/**
 * Builds a list of placeholder strings.
 *
 * @param length - How many items.
 * @returns The list.
 */
function items(length: number): string[] {
  return Array.from({ length }, (_, i) => `item-${i}`);
}

describe("validateProjects", () => {
  it("accepts the real content", () => {
    expect(() => validateProjects(content)).not.toThrow();
  });

  it("accepts valid projects in every list", () => {
    expect(() => validateProjects(valid)).not.toThrow();
  });

  it("accepts the stack limits", () => {
    const edge: Content = {
      ...valid,
      past: [
        { ...past, stack: items(1) },
        { ...past, slug: "max", stack: items(MAX_STACK) },
      ],
    };

    expect(() => validateProjects(edge)).not.toThrow();
  });

  it("throws on an empty stack", () => {
    expect(() =>
      validateProjects({ ...valid, past: [{ ...past, stack: [] }] }),
    ).toThrow(past.slug);
  });

  it("throws on a stack over the limit", () => {
    expect(() =>
      validateProjects({
        ...valid,
        comingSoon: [{ ...past, stack: items(MAX_STACK + 1) }],
      }),
    ).toThrow(past.slug);
  });

  it("throws on a featured project with no category", () => {
    const noCategory = { ...featured, category: undefined } as unknown;

    expect(() =>
      validateProjects({
        ...valid,
        featured: [noCategory as FeaturedProject],
      }),
    ).toThrow(featured.slug);
  });

  it("accepts the bullet limit on a featured project", () => {
    expect(() =>
      validateProjects({
        ...valid,
        featured: [{ ...featured, bullets: items(MAX_BULLETS) }],
      }),
    ).not.toThrow();
  });

  it("throws on too many bullets", () => {
    expect(() =>
      validateProjects({
        ...valid,
        featured: [{ ...featured, bullets: items(MAX_BULLETS + 1) }],
      }),
    ).toThrow(featured.slug);
  });

  it.each(["past", "comingSoon"] as const)("throws on bullets in %s", (key) => {
    expect(() =>
      validateProjects({ ...valid, [key]: [{ ...past, bullets: ["One"] }] }),
    ).toThrow(past.slug);
  });
});
