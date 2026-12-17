# Portfolio — Design Doc

Dec 5, 2026 · @Rodrigo Alvarez

## Overview

A two-page, monospace-minimalist portfolio at rodrigoalvarezcobarruvias.com: **Home** (hero, core stack, projects) and **About** (story, now playing, the hidden egg theme picker). One font (JetBrains Mono), one accent per theme. It follows the system light/dark setting until someone cracks an egg.

**Principles**

- Monospace minimalism; recruiters read the stack and projects first, and nothing decorative competes with them.
- Content lives in one typed file (`content.ts`). Every section is built; a section with no data does not render.
- Bots and recruiters' AI tools read a clean, static page. Personality (themes, eggs, sound) is client-only, lives on `/about` and is hidden behind a click.
- Glass Beach is the default dark theme and Light the default light theme. Ten more album themes are unlockable through the Easter egg.

**Mockups:** `docs/mockup/Main.dc.html` (Home) and `docs/mockup/About.dc.html` (About) hold the exact values to port. [`docs/PORTFOLIO-REFACTOR.md`](PORTFOLIO-REFACTOR.md) is the v2 spec and wins where it differs from older text here until sc-485 lands.

## Stack & hosting

Next.js (App Router) with `output: 'export'`, Tailwind CSS v4 and TypeScript, deployed to Vercel on the free Hobby plan. No UI library.

| Piece     | Choice                                | Notes                                                                   |
| --------- | ------------------------------------- | ----------------------------------------------------------------------- |
| Framework | Next.js, static export                | All content rendered at build time; `images: { unoptimized: true }`     |
| Styling   | Tailwind v4                           | Theme tokens as CSS variables; keyframes and egg rules in `globals.css` |
| Font      | JetBrains Mono via `next/font/google` | Weights 400, 500, 700, 800; self-hosted by Next                         |
| Tests     | Vitest                                | Pure modules in `lib/`, `*.test.ts` next to the file they test          |
| Hosting   | Vercel Hobby                          | Personal, non-commercial use; push to `main` auto-deploys               |
| Domain    | rodrigoalvarezcobarruvias.com         | Point DNS at Vercel                                                     |

**Repo layout**

```
app/
  layout.tsx          # font, metadata, JSON-LD, no-flash theme script
  page.tsx            # Home: hero + project sections from lib/content.ts
  about/page.tsx      # About: story, now playing, egg picker
  globals.css         # tokens, glow + egg styles
  llms.txt/route.ts   # force-static: writes out/llms.txt from lib/llms.ts
  favicon.png/route.ts  apple-touch-icon.png/route.ts  # force-static: render SegmentIcon to PNG
  favicon.ico/route.ts  # force-static: the favicon PNG wrapped in an ICO
components/           # flat: one file per section
  PageShell.tsx  Header.tsx  Footer.tsx  Hero.tsx  Highlight.tsx
  ProjectSection.tsx  ProjectTabs.tsx  # tabs: 'use client'
  NowPlaying.tsx  NowPlayingAlbum.tsx  # About only; album swap-in: 'use client'
  SegmentIcon.tsx     # the favicon's seven-segment r, for ImageResponse
  easter-egg/         # the one self-contained feature
    EggPicker.tsx     # 'use client'
    EggIcon.tsx       # whole + cracked SVG
    crack.ts          # crackEgg(): switch, save, squeak unless muted; resetTheme()
    status.ts         # themeStatus(): the comment under the reset button
    browser-state.ts  # saved theme + OS scheme as external stores
    sound.ts          # eggSound()
    storage.ts        # theme + mute in localStorage, clearTheme()
lib/
  content.ts          # copy, projects, links (typed)
  projects.ts         # validateProjects(): stack, category and bullet limits
  sections.ts         # section order, hide-when-empty
  page-metadata.ts    # pageMetadata(): per-page title, canonical, Open Graph, Twitter
  tabs.ts             # arrow-key / Home / End focus helper for the project tabs
  themes.ts           # 12 palettes + system theme map
  theme-script.ts     # no-flash inline <head> script
  now-playing.ts      # parse + fetch the gist album, fallback on failure, cover URL
  now-playing.json    # fallback album (live one is in a gist)
  json-ld.ts          # JSON-LD Person + safe serializer
  llms.ts             # builds llms.txt from content
  segment-icon.ts     # favicon layout, sizes and paths
  ico.ts              # pngToIco(): wraps a PNG in an ICO header
public/
  og.png              # 1200 × 630 Open Graph image (hero screenshot)
docs/
  design.md  PORTFOLIO-REFACTOR.md  mockup/Main.dc.html  mockup/About.dc.html  mockup/glass-beach.png
  experiments/first-squeak.md  # the silent-first-squeak investigation
LICENSE               # MIT, code only
```

Layout rule: flat components; a folder only for a self-contained feature with its own client logic, sound and storage. Feature folders like `features/(auth)/` are for apps such as Halibut, not a two-page static site.

**Open source & license.** The repo is public from the first commit; the site is built in the open. Repo name: portfolio; the old site's repo is renamed (for example portfolio-2021) and archived first. Code is under the MIT license (`LICENSE`). The README states that the content is not licensed for reuse: copy, resume, name and likeness, the album-theme curation and the Easter egg's design. The README also carries a screenshot and a short note on the build. Add .env\* to .gitignore before the first commit and never commit a `.env` file or secret; write clear commit messages from day one, since the history is part of the portfolio.

## Page structure

Both routes share `PageShell`: one centered column, `max-width: 720px`, 24px side padding, Header and Footer. Font sizes and the column width are rem tokens in `globals.css` (`--text-body`, `--text-lead`, `--text-nav`, `--text-meta`, `--text-display`, `--container-page`), so text follows the browser's font-size setting. Section labels: 12px, bold, 0.14em letter-spacing, uppercase, accent 2 (`.section-label`).

**Header (both pages).** The `~/rodrigo_` wordmark (`~/` in a1, `_` in a2), linking home. Nav: `about / github ↗ / linkedin ↗ / resume ↗`; github and linkedin in the full foreground colour, `about` and `resume` muted. On About, `about` gets `aria-current="page"` and the accent colour. The resume is `/resume.pdf`.

**Footer (both pages).** One row: `email me` (mailto) on the left, `© <year> rodrigo · built with Next.js` on the right. The year is the build year (`new Date().getFullYear()` runs at build time).

**Home**

1. **Hero.** Visible `<h1>` with the full name (2.5rem, bold). Lead (1.125rem): the Laravel / React / TypeScript sentence, with the three tech names glowing (`Highlight`, bold). A muted line about learning Laravel at a UPS warehouse, with `more about me →` to `/about`. Status `● open to full-time roles`, then the core stack as a wrapping list of glowing items: Laravel · React · React Native · TypeScript · PostgreSQL.
2. **Featured** (hidden when empty). Tabbed, one tab per project (name + category). Panel: optional 16:9 media, name + status badge, hook, up to 3 `›` bullets, stack line in accent, link (`github ↗` or `code on request`).
3. **Past work** (hidden when empty). Same tab pattern; muted status label instead of a badge, no bullets, no link unless `repo` is set.
4. **Coming soon** (hidden when empty; empty today). Same pattern.

**About (`/about`).** `<h1>About`, five paragraphs (the first at lead size, the last muted), then the terminal card (see Now playing and Easter egg).

## Content model

All copy and data live in `content.ts`, typed so a missing field or a typo fails the build. It is read at build time and baked into static HTML; visitors never receive or change it. A project section whose array is empty does not render. `lib/sections.ts` decides this: `visibleSections()` lists the project sections to render in order (`featured`, `past-work`, `coming-soon`). The nav is static (`about`, github, linkedin, resume). `validateProjects()` in `lib/projects.ts` runs at module load and fails the build when `stack` is outside 1–5, a featured project has no `category`, `bullets` exceed 3, or a non-featured project has bullets.

```ts
export type Project = {
  slug: string; // tab id + anchor
  name: string;
  category?: string; // tab subtitle; required on featured
  hook: string;
  bullets?: string[]; // featured only, max 3
  stack: string[]; // main technologies only, 1–5, official names
  repo?: string; // unset: featured shows "code on request", past shows no link
  media?: { kind: "image" | "youtube"; src: string; alt: string }; // optional everywhere; youtube: src is the video id
  status: "shipped" | "building" | "soon" | "offline" | "retired";
};

export type FeaturedProject = Project & { category: string };

export const content: Content = {
  name: "Rodrigo Alvarez Cobarruvias",
  featured: [intakeDesk],
  past: [ventSpace, myAdventureLog],
  comingSoon: [],
  about: [/* five paragraphs */],
  links: { github, linkedin, email, resume: "/resume.pdf", source },
  // …hero parts, footer, nav, sectionLabels, meta
};

// The shape of lib/now-playing.json and the gist
export type NowPlaying = {
  artist: string;
  album: string;
  mbid: string; // MusicBrainz release-group id
  url: string; // album.link URL
};
```

**Data**

| Section     | Entries                                                                                                                                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Featured    | Intake Desk: AI patient-intake demo with synthetic data and HIPAA-style practices; 2-minute YouTube demo, private repo (`code on request`). Laravel · React · PostgreSQL · Redis · Claude API                         |
| Past work   | VentSpace (offline): write a vent, get one AI reply, nothing stored. React · TypeScript · Firebase · OpenAI API. MyAdventureLog (retired): first mobile app, shipped to Google Play. Java · Android · Laravel · MySQL |
| Coming soon | None. Halibut is off the site until it is built; the section stays in the data model and renders only when it has items.                                                                                              |

Not on the site: Warehouse Scheduler (back burner) and Breakdown (kept quiet).

## Theme system

Twelve palettes: eleven from album covers (Glass Beach by default) plus Light. Each theme is a set of CSS variables on `<html data-theme="…">`; Tailwind v4 reads them through `@theme`, so `bg-bg`, `text-a1` and so on swap with the attribute.

| Theme                 | bg      | fg      | muted   | line    | panel   | a1      | a2      | a3      |
| --------------------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- |
| glass-beach (default) | #0B0B10 | #F3EEE3 | #9AA3B5 | #272B38 | #12141C | #33D1C1 | #F25560 | #F07AB0 |
| away-with-words       | #FBF6F4 | #141414 | #5E5757 | #E6D5D8 | #F6EAEC | #C2185B | #141414 | #A8465C |
| spider-webs           | #F2DFDF | #1A1416 | #634F53 | #DDBEC1 | #EBD1D2 | #A3242F | #1A1416 | #7E3A44 |
| collage               | #ECEBE3 | #1C1D1A | #5A5C55 | #D3D1C4 | #E2E0D5 | #9D4A3A | #4C5848 | #706152 |
| casio-dad             | #3A2540 | #F2E9DA | #CDBBCB | #56395C | #442C4B | #F28C4E | #9DCBEB | #C7C291 |
| angel                 | #100E1C | #ECE8F7 | #9C95BA | #2B2742 | #17142A | #B6A7F2 | #DE90CE | #D2D2E4 |
| kse                   | #F3ECDD | #2B2218 | #685A48 | #D9CCB2 | #EBE0C9 | #A8361C | #5D5A2E | #7D6010 |
| converge              | #16110E | #EFE6D8 | #A69A8A | #30261F | #1E1712 | #E8592E | #D8B76E | #EFE6D8 |
| times-of-grace        | #121413 | #E6E8E6 | #9DA2A0 | #2A2E2C | #1A1D1C | #D8DDDE | #A9B6B2 | #C5CBC9 |
| blackening            | #070707 | #E9E7E2 | #9A9894 | #262626 | #101010 | #C9CBCD | #E9E7E2 | #9A9894 |
| horse-the-band        | #0C0B0B | #EFE7DA | #A39C93 | #2A2624 | #151312 | #E0503F | #5B8BEA | #CDAE7E |
| light                 | #F7F7F4 | #16161A | #5C6070 | #DEDED8 | #EFEFEA | #0B766D | #B8323D | #9A3A6E |

Each theme also needs `onA1` (text on a solid a1 tag; copy it from `THEMES` in the mockup file) and, except Light, an album label for now-playing. Light has no album.

Three values differ from the mockup so every text token reaches 4.5:1 on both `bg` and `panel`: collage a1 `#A44E3D` → `#9D4A3A`, collage a3 `#7A6A5A` → `#706152`, kse a3 `#8A6A12` → `#7D6010`. The table above and `lib/themes.ts` hold the shipped values.

**Roles:** a1 = links, tags, glow, active nav; a2 = section labels, prompt `~ %`; a3 = `[soon]` tags.

**System default and persistence without a flash.** An inline script in `<head>` (`lib/theme-script.ts`), before `<body>`, sets `data-theme` before first paint: a saved `localStorage['theme']` wins (checked only for shape, `THEME_KEY_PATTERN`, so no theme label or album ships in the static HTML); otherwise `prefers-color-scheme` picks `SYSTEM_THEMES` (`dark` → `glass-beach`, `light` → `light`). While nothing is saved it listens for OS changes and re-applies live. The exact `isThemeKey()` check runs in client code. The server HTML always ships `data-theme="glass-beach"` (the `:root` default), so bots see the default. Reset clears the saved key and returns to the system theme. Wrap storage reads and writes in `try/catch`.

## Signature components

**Seven-segment glyphs.** The seven-segment name is gone from the page; `lib/segments.ts` keeps the geometry and letter map, and `SegmentIcon` draws the favicon's `r` from them.

**Glow highlight.** `Highlight` renders `<mark class="glow">`: a1, weight 500 (700 with `strong`, for the hero's inline stack words), no background, `text-shadow: 0 0 0.375rem` a1 65% `, 0 0 1rem` a1 35% (30% / 18% and a 0.875rem outer blur on light themes). The `.glow` rule in `globals.css` mixes a1 with `color-mix()` and reads its strength from `--glow-near`, `--glow-far` and `--glow-far-blur`. The dark values sit in `@theme`; light themes override them. `GLOW`, `glowVars()` and `isLightTheme()` in `lib/themes.ts` hold the values, and `lib/themes.test.ts` checks the CSS against them. Tech names and the hero's experience facts glow; connecting words stay plain.

**Project tabs.** Real tabs: `role="tablist"`, `role="tab"` + `aria-selected`, arrow-key navigation (wraps around; Home/End jump to the ends; `nextTabIndex()` in `lib/tabs.ts`), 44px tall. The selected tab sits on the panel colour with a 2px a1 top edge; idle tabs keep a transparent 2px edge so the row doesn't shift. Tabs show the project's name (and category on featured). Every panel renders into the HTML; inactive panels get `hidden`, so parsers read all of them. `ProjectSection` renders the panels on the server and passes them to the small `'use client'` `ProjectTabs`, which only tracks the selected tab. The first tab is the strongest project. No counter; the `next: … →` / `← back` button closes each panel and moves focus to the new tab. Media is optional: with none, the card starts at the name row. Otherwise it is an image, or a demo video on YouTube embedded through `youtube-nocookie.com`, lazy-loaded so a hidden panel's player doesn't load. The embed adds `rel=0` (suggested videos only from the uploader's channel; YouTube no longer allows none) and `cc_load_policy=0` (captions start off, since the demos have them burned in).

**Now-playing terminal (About).** 10px radius, 1px line border, panel background, title bar with #FF5F57 / #FEBC2E / #28C840 dots and centered `rodrigo — zsh`. Body: 72px cover, prompt line, album line with `listen ↗`, theme line with the Easter-egg toggle. The body is a two-column grid: the cover spans the three text lines, and the egg list, once open, spans both columns below. `NowPlayingAlbum` takes `EggPicker` as children for the theme line and list. The box is server-rendered with the fallback album (`NowPlaying`); the small `'use client'` `NowPlayingAlbum` swaps in the gist album on mount. The whole theme line and the egg list are client-only.

## Easter egg: the egg theme picker

On `/about`, clicking `[ change theme ▾ ]` in the terminal "runs" `theme --list # pick an egg` and shows 12 egg pills (Light included); cracking an egg switches the theme, plays a whisper-quiet squeak and saves the choice.

**Client-only.** `EggPicker` is a `'use client'` component. Until it mounts it renders an empty line of the same height, so the terminal doesn't grow; then it shows `# site theme: <label>  [ change theme ▾ ]`, read from `<html data-theme>`, and the list only after the click. The opened block also holds `theme --reset` with `[ reset to system ]` (disabled and muted when nothing is saved) and a status comment: `# following your system: dark → glass beach` (or `light → light`) when nothing is saved, `# saved: <label> (sticks until you reset)` when an egg is saved. Picking the egg already shown still saves it, pinning the system theme. It imports `THEMES` and its copy (`eggPickerCopy` in `lib/content.ts`, a separate export) directly instead of taking them as props, since server props are serialized into the HTML. Static HTML never contains the theme labels, album names or picker copy, so scrapers and AI tools reading the page never see them. They are readable in the client JS; that is accepted.

**Egg pills.** Pill button (32px tall, 999px radius; an exception to the 44px touch-target rule: 32px with 6px gaps meets WCAG 2.2 AA's 24px minimum, and the picker is an optional Easter egg), 20 × 25px egg icon + album label. Unselected: egg outline in that theme's a1, 2px stroke, a1 fill at 18%. Selected: cracked along a zigzag, lid tilted off, a 3px yolk dot in that theme's a2; pill gets the current a1 border and bold label. Hover: the egg wobbles. SVG paths are in `Main.dc.html`.

**Crack animation.** Lid: `lift` keyframes, 0.55s, `cubic-bezier(.3,1.4,.5,1)`, ending at `translate(-1.5px,-5px) rotate(-18deg)` around (12, 14). Yolk: scale-in pop, 0.4s, 0.2s delay.

**Squeak.** Web Audio, no audio file, plays only when a new egg cracks: a 25ms high-passed tick at gain 0.03, then a sine chirp 1700 → 2600 → 2250Hz over 0.16s with an 18Hz flutter, peak gain 0.018. Ported from the mockup's `eggSound()` into `sound.ts`, values in `EGG_SOUND`. The audio context is created on the first crack, inside that click, so nothing touches audio until someone cracks an egg; the squeak is scheduled only once the context runs. On slow Bluetooth output (Windows + AirPods) the first squeak after a few minutes of silence can still be swallowed while the headphones wake; a browser can't fix that, and the attempts are written up in [`docs/experiments/first-squeak.md`](experiments/first-squeak.md). On by default.

**Mute.** A `--mute` toggle (`aria-pressed`, a1 when muted) at the right of the `theme --list` line, saved in `localStorage['egg-sound']` as `on` / `off` and read on the first open.

**Accessibility.** Each egg is a real `<button>` with `aria-pressed` and `aria-label="theme: casio dad"`. Under `prefers-reduced-motion`, the egg shows already open with no lid, yolk or wobble animation.

## Now playing

The album lives in a secret GitHub Gist and is fetched in the visitor's browser, so changing it needs no commit and no deploy. Edits show up within about 5 minutes (GitHub caches raw gist files); that delay is fine.

**Setup (once)**

1. On gist.github.com, create a **secret** gist with one file, `now-playing.json` (shape: `NowPlaying` in the content model).
2. Copy its raw URL **without** the commit hash, `https://gist.githubusercontent.com/<user>/<gist-id>/raw/now-playing.json`, so it always serves the latest version. Store it as `NOW_PLAYING_URL` in `lib/content.ts` (it is public anyway).
3. Keep `lib/now-playing.json` in the repo as the **fallback**: the same shape, rendered into the static HTML.

**Changing the album:** open the gist on the GitHub website or app, tap Edit, change artist, album, `mbid` and `url`, then "Update secret gist". Or `gh gist edit <gist-id>` from a terminal.

**On the site**

- The terminal box renders the fallback album at build time, then a small client component fetches the gist URL on mount (`cache: 'no-store'`, 3s timeout) and swaps in the result if it is valid.
- On any failure (offline, timeout, bad JSON), the fallback stays. The box is never empty.
- The cover loads in the browser from `https://coverartarchive.org/release-group/<mbid>/front-250`, 72px, `loading="lazy"`; if it fails, an a1 block stands in.
- `mbid` comes from the album's release-group page on musicbrainz.org. `url` is an album.link (Odesli) URL, so visitors pick their own service. Make it from whichever streaming link resolves cleanly: open `https://album.link/<streaming URL>` and check that the page title names the right artist (a YouTube Music link can come back as "by YouTube"; Spotify usually works). Odesli's public API is closed, so this is done by hand; `listen ↗` opens it in a new tab with `rel="noopener"`.

No music plays on the site; the only sound is the egg squeak.

## SEO, AI parsing, accessibility & responsive

**For recruiters' AI tools and search**

- Every word of content is in the static HTML; nothing important loads after mount.
- Semantic markup: one `<h1>` per page (the full name on Home, `About` on `/about`), `<section>` per area, `<h2>` labels, `<article>` + `<h3>` per project, `<ul>` for bullets and stack.
- Tech names in plain text, official spelling: Laravel, Next.js, TypeScript, PostgreSQL. No icon-only badges.
- JSON-LD `Person` in `<head>`: name, jobTitle "Full-Stack Engineer", url, `sameAs` (GitHub, LinkedIn), `knowsAbout` (the five core stack items). `lib/json-ld.ts` builds it from `content` and escapes `<` before it is inlined.
- Each route has its own metadata and canonical URL (`/` and `/about`). Home: title "Rodrigo Alvarez Cobarruvias — Full-Stack Engineer", description from the hero lead, canonical URL, Open Graph and `summary_large_image` Twitter tags. The copy lives in `content.meta`; `SITE_URL` in `lib/content.ts` is the canonical origin (a constant: it is the same on every environment, and Vercel previews must still point at production).
- Open Graph image: `public/og.png`, a 1200 × 630 screenshot of the built site's hero in Glass Beach, listed in `metadata.openGraph.images` with its alt text from `content.meta.ogImage`. Not the `opengraph-image.png` file convention: Turbopack ignores `opengraph-image.alt.txt`, so it would ship no alt. Re-take it when the hero changes: build, serve `out/`, and capture at a 1200 × 630 viewport with reduced motion and everything below the hero hidden (a one-off Playwright script or Chrome DevTools' device toolbar). `lib/og-image.test.ts` checks the file's size against the metadata.
- `/llms.txt`: a Markdown summary in the llms.txt format (name, summary, lead, stack, visible project sections, the About copy, links), built by `lib/llms.ts` from `content` and written to `out/llms.txt` by a force-static route, so it can't drift from the page. Each project nests its stack, then its demo video's watch link (from `media.src` when the media is YouTube) and its bullets; a featured project with no repo adds the same `code on request` note the panel shows, so the file never implies a repo that isn't there.
- Favicon: a seven-segment `r` in Glass Beach, lit bars glowing and the rest ghosted, skewed. `components/SegmentIcon.tsx` draws it from `lib/segments.ts`, and force-static routes render it with `ImageResponse` to `/favicon.png` (32px, rounded) and `/apple-touch-icon.png` (180px, square). Routes with a `.png` folder name rather than the `icon.tsx` convention, whose export has no file extension. `/favicon.ico` is the same 32px PNG behind an ICO header (`pngToIco()` in `lib/ico.ts`), for clients that request it by convention without reading the `<link>` tags; it isn't linked in `<head>`.
- Not in static HTML (Home or About): the egg list, its theme labels and its albums. The now-playing album is content, not part of the picker, so it ships in the HTML even when it matches a theme's album (Glass Beach does).

**Accessibility**

- Text contrast 4.5:1 or better in every theme: fg, muted, a1, a2 and a3 on bg and panel, and onA1 on a1. `lib/themes.test.ts` enforces it.
- Non-text contrast 3:1 or better for state indicators (WCAG 1.4.11): the selected tab's a1 top edge on bg and panel, also in `lib/themes.test.ts`. The panel fill and line border alone (about 1.1–1.4:1) aren't enough. The selected egg pill passes through its a1 border.
- Real `<button>` and `<a href>` elements; touch targets 44px where tappable (tabs, links in the terminal); the egg pills are the one exception, at 32px (see Easter egg).
- `prefers-reduced-motion`: no egg crack or wobble.
- External links marked with ↗ and opened with `rel="noopener"`.

**Responsive**

- 720px column on desktop, full width with 24px padding on phones.
- The header nav, core stack list and egg pills wrap.
- Check at 390px: the name, the tab row and the terminal must not overflow.

## v2: Blog

Markdown posts live in the same public repo; unfinished drafts never enter it.

- Posts: `content/posts/<slug>.md` with frontmatter (title, date, tags, description), rendered with `gray-matter` + `remark` and one page per post via `generateStaticParams`. Same static export, same hosting.
- Drafts: written outside the repo (a gitignored `drafts/` folder or a notes app). A post moves into `content/posts/` only when it is ready to publish, because anything committed to a public repo stays visible in its history.
- License: posts are content, covered by the README's "content not licensed for reuse" line; code stays MIT.
- Projects already follow the same data-file pattern, so adding posts needs no rework of the homepage.

## Build checklist

Build in this order; each step leaves a working, deployable site.

- [x] Scaffold Next.js + TypeScript + Tailwind v4; set `output: 'export'`; deploy the empty site to Vercel and connect the domain
- [x] `themes.ts` + `globals.css` tokens; no-flash theme script in `<head>`
- [x] `content.ts` with types and v1 data; sections hidden when empty
- [x] Header, Hero (copy, glow highlight, meta row), Footer
- [x] `SegmentName` with blink, flicker, hidden `<h1>` and `clamp()` sizing (removed in v2)
- [x] Coming soon + Archive lists
- [x] Featured projects tabs (test with sample data, then empty it)
- [x] Now-playing terminal + gist fetch with repo fallback
- [x] `EggPicker`: client-only list, egg SVGs, crack animation, squeak, `--mute`, `localStorage`
- [x] JSON-LD, metadata, OG image, `llms.txt`, favicon
- [x] Reduced-motion pass; 390px phone pass; contrast check on all 11 themes
- [x] Lighthouse run, then ship

**v2** ([epic 483](https://app.shortcut.com/personal-projects-15/epic/483))

- [x] Intake Desk in Featured with its demo video (sc-484)
- [x] Recruiter-first refactor: new Home hero and project cards, `/about`, Light theme following the system setting (sc-485)

**Placeholders to fill**

| Value                                  | Where                     |
| -------------------------------------- | ------------------------- |
| Halibut's third bullet, repo and media | when it moves to Featured |
