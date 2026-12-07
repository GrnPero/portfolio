import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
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
 * Root layout: sets the language, font and body shell for every page.
 *
 * @param props - The layout props; `children` is the page to render.
 * @returns The html and body wrapping the page.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
