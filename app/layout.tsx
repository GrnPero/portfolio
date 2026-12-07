import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Page title and description for search engines and link previews. */
export const metadata: Metadata = {
  title: "Rodrigo Alvarez Cobarruvias — Full-Stack Engineer",
  description:
    "Rodrigo Alvarez Cobarruvias, a full-stack engineer building with Laravel, React and TypeScript.",
};

/**
 * Root layout: sets the language, fonts and body shell for every page.
 *
 * @param props - The layout props; `children` is the page to render.
 * @returns The html and body wrapping the page.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
