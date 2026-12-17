import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

/**
 * The frame both pages share: padding, the centered column, header and footer around the page's sections.
 *
 * @param props - The page's sections as `children`, and `current` to mark the page in the nav.
 * @returns The page frame.
 */
export default function PageShell({
  children,
  current,
}: {
  children: ReactNode;
  current?: "about";
}) {
  return (
    <div className="px-6 pt-11 pb-18">
      <div className="mx-auto flex max-w-page flex-col gap-16">
        <Header current={current} />
        <main className="flex flex-col gap-16">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
