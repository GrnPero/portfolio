import type { Content, Project } from "@/lib/content";

/** The most technologies a project's stack line may list: main ones only. */
export const MAX_STACK = 5;

/** The most bullets a featured project may have. */
export const MAX_BULLETS = 3;

/**
 * Checks one project against the data rules.
 *
 * @param p - The project.
 * @param isFeatured - Whether it sits in the featured list.
 * @returns The rule it breaks, or undefined when it is valid.
 */
function problem(p: Project, isFeatured: boolean): string | undefined {
  if (p.stack.length < 1 || p.stack.length > MAX_STACK)
    return `stack must have 1–${MAX_STACK} items, has ${p.stack.length}`;

  if (isFeatured && !p.category) return "featured projects need a category";

  if (!isFeatured && p.bullets) return "only featured projects have bullets";

  if ((p.bullets?.length ?? 0) > MAX_BULLETS)
    return `bullets must have at most ${MAX_BULLETS} items`;

  return undefined;
}

/**
 * Fails the build when a project breaks the data rules (stack size, featured category, bullets).
 *
 * @param c - The site content.
 * @throws When any project breaks a rule; the message names the project.
 */
export function validateProjects(c: Content): void {
  const lists = [
    [c.featured, true],
    [c.past, false],
    [c.comingSoon, false],
  ] as const;

  for (const [projects, isFeatured] of lists)
    for (const p of projects) {
      const message = problem(p, isFeatured);

      if (message) throw new Error(`Project "${p.slug}": ${message}`);
    }
}
