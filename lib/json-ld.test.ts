import { describe, expect, it } from "vitest";
import { type Content, content } from "@/lib/content";
import { personJsonLd, serializeJsonLd } from "@/lib/json-ld";

/** A stand-in origin, so the tests don't depend on the build environment. */
const URL_UNDER_TEST = "https://example.dev";

describe("personJsonLd", () => {
  const person = personJsonLd(content, URL_UNDER_TEST);

  it("describes a schema.org Person", () => {
    expect(person["@context"]).toBe("https://schema.org");
    expect(person["@type"]).toBe("Person");
  });

  it("takes name, job title and stack from content", () => {
    expect(person.name).toBe(content.name);
    expect(person.jobTitle).toBe(content.meta.jobTitle);
    expect(person.knowsAbout).toEqual(content.hero.stack);
  });

  it("points url at the site", () => {
    expect(person.url).toBe(URL_UNDER_TEST);
  });

  it("lists the GitHub and LinkedIn profiles only, not email or source", () => {
    expect(person.sameAs).toEqual([
      content.links.github,
      content.links.linkedin,
    ]);
  });

  it("follows content changes", () => {
    const changed: Content = {
      ...content,
      name: "Someone Else",
      hero: { ...content.hero, stack: ["Rust"] },
    };

    const changedPerson = personJsonLd(changed, URL_UNDER_TEST);

    expect(changedPerson.name).toBe("Someone Else");
    expect(changedPerson.knowsAbout).toEqual(["Rust"]);
  });
});

describe("serializeJsonLd", () => {
  it("round-trips through JSON.parse", () => {
    const person = personJsonLd(content, URL_UNDER_TEST);

    expect(JSON.parse(serializeJsonLd(person))).toEqual(person);
  });

  it("escapes < so a value can't close the script tag", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)" });

    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)");
  });
});
