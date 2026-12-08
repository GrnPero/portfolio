import { SITE_URL, content } from "@/lib/content";
import { llmsTxt } from "@/lib/llms";

/** Rendered once at build: the static export writes it to `out/llms.txt`. */
export const dynamic = "force-static";

/** llms.txt is Markdown served as plain text, per the format's convention. */
const CONTENT_TYPE = "text/plain; charset=utf-8";

/**
 * Serves `/llms.txt`, built from `lib/content.ts` so it can't drift from the page.
 *
 * @returns The file as plain text.
 */
export function GET(): Response {
  return new Response(llmsTxt(content, SITE_URL), {
    headers: { "Content-Type": CONTENT_TYPE },
  });
}
