"use client";

import {
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import type { Content, Project } from "@/lib/content";
import { nextTabIndex } from "@/lib/tabs";

/** What a tab shows: the project's name, and its category under it when it has one. */
export type ProjectTab = Pick<Project, "slug" | "name" | "category">;

/** The tab's look per state: the selected one sits on the panel colour with an a1 top edge (3:1 for WCAG 1.4.11), joined to the line below. */
const TAB_TONE = {
  selected: "border-line border-t-a1 bg-panel text-fg",
  idle: "border-transparent text-muted",
} as const;

/**
 * The tab row and panel switching for Featured projects. Every panel renders; inactive ones are `hidden`, so parsers read them all.
 *
 * @param props - The section label's id, one tab per project, the server-rendered panels in the same order, and the `next` link copy.
 * @returns The tablist and its panels, each ending in a `next` (or `back`) link.
 */
export default function ProjectTabs({
  labelId,
  tabs,
  panels,
  nav,
}: {
  labelId: string;
  tabs: ProjectTab[];
  panels: ReactNode[];
  nav: Content["tabNav"];
}) {
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  /**
   * Shows a panel and moves focus to its tab, so focus isn't lost when the clicked `next` link hides.
   *
   * @param index - The tab to select.
   */
  function select(index: number) {
    setSelected(index);
    tabRefs.current[index]?.focus();
  }

  /**
   * Arrow keys, Home and End move between tabs; other keys keep their default.
   *
   * @param e - The key press on a tab.
   */
  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const next = nextTabIndex(selected, e.key, tabs.length);

    if (next === null) return;

    e.preventDefault();
    select(next);
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="tablist"
        aria-labelledby={labelId}
        className="flex flex-wrap items-end gap-1 border-b border-line"
      >
        {tabs.map(({ slug, name, category }, i) => {
          const isSelected = i === selected;

          return (
            <button
              key={slug}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${slug}-tab`}
              aria-selected={isSelected}
              aria-controls={`${slug}-panel`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(i)}
              onKeyDown={onKeyDown}
              className={`flex min-h-11 cursor-pointer flex-col items-start rounded-t-lg border border-t-2 border-b-0 px-3.5 py-2 text-left text-meta leading-snug ${isSelected ? TAB_TONE.selected : TAB_TONE.idle}`}
            >
              <span className="font-bold">{name}</span>
              {category && (
                <span className="text-tab-meta text-a1">{category}</span>
              )}
            </button>
          );
        })}
      </div>
      {panels.map((panel, i) => {
        const { slug } = tabs[i];
        const isActive = i === selected;
        const isLast = i === tabs.length - 1;
        const target = isLast ? 0 : i + 1;
        const targetName = tabs[target].name;

        return (
          <div
            key={slug}
            role="tabpanel"
            id={`${slug}-panel`}
            aria-labelledby={`${slug}-tab`}
            tabIndex={0}
            hidden={!isActive}
            className="flex flex-col gap-3 pb-2"
          >
            {/* Remount on hide so a playing YouTube iframe stops. */}
            <Fragment key={isActive ? "active" : "idle"}>{panel}</Fragment>
            {tabs.length > 1 && (
              <button
                type="button"
                onClick={() => select(target)}
                className="min-h-11 cursor-pointer self-end px-1 text-meta text-a1 hover:underline hover:underline-offset-3"
              >
                {isLast
                  ? `${nav.back} ${targetName}`
                  : `${nav.next} ${targetName} ${nav.arrow}`}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
