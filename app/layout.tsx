import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { SITE_URL, content } from "@/lib/content";
import { personJsonLd, serializeJsonLd } from "@/lib/json-ld";
import { ICONS, ICON_TYPE, iconSizes } from "@/lib/segment-icon";
import { THEME_SCRIPT } from "@/lib/theme-script";
import { DEFAULT_THEME } from "@/lib/themes";
import "./globals.css";

/** JetBrains Mono, self-hosted by Next; globals.css reads it through --font-jetbrains-mono. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

/** Site-wide metadata: the origin, icons and a fallback title. Each page adds its own via `pageMetadata()`. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: content.meta.title,
  description: content.meta.description,
  icons: {
    icon: [
      {
        url: ICONS.favicon.path,
        type: ICON_TYPE,
        sizes: iconSizes(ICONS.favicon.size),
      },
    ],
    apple: [
      {
        url: ICONS.apple.path,
        type: ICON_TYPE,
        sizes: iconSizes(ICONS.apple.size),
      },
    ],
  },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(personJsonLd(content, SITE_URL)),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
