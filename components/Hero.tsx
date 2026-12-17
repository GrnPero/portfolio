import Highlight from "@/components/Highlight";
import SegmentName from "@/components/SegmentName";
import { LIST_SEPARATOR, content } from "@/lib/content";
import { HERO_SECTION } from "@/lib/sections";

/**
 * Hero: the hidden `<h1>` name, the seven-segment name, the lead with its glow highlight, the muted summary and the meta row.
 *
 * @returns The about section.
 */
export default function Hero() {
  const { lead, summary, stack, labels } = content.hero;

  return (
    <section id={HERO_SECTION} className="flex flex-col gap-4.5">
      <h1 className="sr-only">{content.name}</h1>
      <SegmentName />
      <p className="text-lead">
        {lead.before}
        <Highlight>{lead.highlight}</Highlight>
        {lead.after}
      </p>
      <p className="text-muted">{summary}</p>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-meta text-muted">
        <span>
          <span aria-hidden="true" className="text-a1">
            ●
          </span>{" "}
          {labels.status} {content.status}
        </span>
        <span>
          {labels.stack} {stack.join(LIST_SEPARATOR)}
        </span>
      </div>
    </section>
  );
}
