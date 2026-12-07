import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { THEME_SCRIPT } from "@/lib/theme-script";
import { DEFAULT_THEME } from "@/lib/themes";
import "./globals.css";

/** JetBrains Mono, self-hosted by Next; globals.css reads it through --font-jetbrains-mono. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

/** Page title and description for search engines and link previews. */
export const metadata: Metadata = {
  title: "Rodrigo Alvarez Cobarruvias — Full-Stack Engineer",
  description:
    "Rodrigo Alvarez Cobarruvias, a full-stack engineer building with Laravel, React and TypeScript.",
};

/**
 * Root layout: sets the language, default theme, font and body shell for every page.
 *
 * @param props - The layout props; `children` is the page to render.
 * @returns The html and body wrapping the page.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The head script may change data-theme before React hydrates.
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
