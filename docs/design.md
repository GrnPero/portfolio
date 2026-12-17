# Portfolio v1 — Design Doc

Dec 5, 2026 · @Rodrigo Alvarez

## Overview

v1 is a single-page, monospace-minimalist portfolio at rodrigoalvarezcobarruvias.com: one font (JetBrains Mono), one accent per theme, and two signature details: a seven-segment clock name and a hidden egg theme picker.

**Principles**

- Monospace minimalism everywhere; the name is the only showpiece.
- Content lives in one typed file (`content.ts`). Every section is built; a section with no data does not render.
- Bots and recruiters' AI tools read a clean, static page. Personality (themes, eggs, sound) is client-only and hidden behind a click.
- Glass Beach is the default theme. Ten more album themes are unlockable through the Easter egg.

**v1 ships:** hero, Coming soon (Halibut), Archive (VentSpace, MyAdventureLog), now-playing terminal, footer. **Built but hidden in v1:** Featured projects with tabs. **v2 adds:** Intake Desk in Featured with its demo video, which turns the section on; markdown articles come later.

**Mockups:** [Portfolio v1 canvas](https://claude.ai/artifact/Qw4TRgFrfymH7o64rHHyfB). The Glass Beach board is the reference; its Featured projects use sample data. The board's source, `Main.dc.html`, goes in the repo at `docs/mockup/` and holds the exact values to port.

## Stack & hosting

Next.js (App Router) with `output: 'export'`, Tailwind CSS v4 and TypeScript, deployed to Vercel on the free Hobby plan. No UI library.

| Piece     | Choice                                | Notes                                                                           |
| --------- | ------------------------------------- | ------------------------------------------------------------------------------- |
| Framework | Next.js, static export                | All content rendered at build time; `images: { unoptimized: true }`             |
| Styling   | Tailwind v4                           | Theme tokens as CSS variables; keyframes and segment/egg rules in `globals.css` |
| Font      | JetBrains Mono via `next/font/google` | Weights 400, 500, 700, 800; self-hosted by Next                                 |
| Tests     | Vitest                                | Pure modules in `lib/`, `*.test.ts` next to the file they test                  |
| Hosting   | Vercel Hobby                          | Personal, non-commercial use; push to `main` auto-deploys                       |
| Domain    | rodrigoalvarezcobarruvias.com         | Point DNS at Vercel                                                             |

**Repo layout**

```
app/
  layout.tsx          # font, metadata, JSON-LD, no-flash theme script
  page.tsx            # renders sections from lib/content.ts
  globals.css         # tokens, keyframes, segment + egg styles
  llms.txt/route.ts   # force-static: writes out/llms.txt from lib/llms.ts
  favicon.png/route.ts  apple-touch-icon.png/route.ts  # force-static: render SegmentIcon to PNG
  favicon.ico/route.ts  # force-static: the favicon PNG wrapped in an ICO
components/           # flat: one file per section
  Header.tsx  Hero.tsx  SegmentName.tsx
  FeaturedProjects.tsx  ProjectTabs.tsx  # tabs: 'use client'
  ProjectList.tsx
  NowPlaying.tsx  NowPlayingAlbum.tsx  # album swap-in: 'use client'
  Footer.tsx
  SegmentIcon.tsx     # the favicon's seven-segment r, for ImageResponse
  easter-egg/         # the one self-contained feature
    EggPicker.tsx     # 'use client'
    EggIcon.tsx       # whole + cracked SVG
    crack.ts          # crackEgg(): switch, save, squeak unless muted
    sound.ts          # eggSound()
    storage.ts        # theme + mute in localStorage
lib/
  content.ts          # copy, projects, links (typed)
  sections.ts         # section order, hide-when-empty, nav links
  tabs.ts             # arrow-key / Home / End focus helper for the project tabs
  themes.ts           # 11 palettes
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
  design.md  mockup/Main.dc.html  mockup/glass-beach.png
  experiments/first-squeak.md  # the silent-first-squeak investigation
LICENSE               # MIT, code only
```

Layout rule: flat components; a folder only for a self-contained feature with its own client logic, sound and storage. Feature folders like `features/(auth)/` are for apps such as Halibut, not a one-page static site.

**Open source & license.** The repo is public from the first commit; the site is built in the open. Repo name: portfolio; the old site's repo is renamed (for example portfolio-2021) and archived first. Code is under the MIT license (`LICENSE`). The README states that the content is not licensed for reuse: copy, resume, name and likeness, the album-theme curation and the Easter egg's design. The README also carries a screenshot and a short note on the build. Add .env\* to .gitignore before the first commit and never commit a `.env` file or secret; write clear commit messages from day one, since the history is part of the portfolio.

## Page structure

One centered column, `max-width: 720px`, 24px side padding (56px top, 72px bottom), 64px between sections, body text 15px / line-height 1.7. Font sizes and the column width are rem tokens in `globals.css` (`--text-body`, `--text-lead`, `--text-nav`, `--text-meta`, `--container-page`), so text follows the browser's font-size setting; the px values here are at the 16px default. Sections in order:

1. **Header.** Wordmark `~/rodrigo_` (the `~/` in accent 1, the `_` in accent 2), a plain link to `/#top`: a fragment jump to the top on home (browsers scroll to the top for `#top` with no matching id), a normal navigation from other pages. Nav: `projects / about`, slash-separated, muted. No resume link: visitors have usually seen the resume already, and the site is the supplement.
2. **Hero.** Seven-segment name (see Signature components), a plain-text `<h1>` behind it, then:
   - Lead (17px): _Hi, I'm Rodrigo Alvarez Cobarruvias, a full-stack engineer building with Laravel, React and TypeScript. I learned Laravel reading the docs on my breaks at a UPS warehouse, and_ **I've been shipping ever since** _(glow highlight)._
   - Muted line: _\~3 years building APIs, webhooks, and React and React Native apps across mortgage lending, healthcare and real estate._
   - Meta row (13px, muted): `● status: open to full-time roles` · `stack: Laravel · React · TypeScript · PostgreSQL`.
3. **Featured projects** (hidden when empty). Label, terminal-style tab row, one panel per project: title + solid `building` or `shipped` tag, one-line hook, 16:9 media slot, 3 `›` bullets, `stack:` line + `github ↗` (muted `code shared on request` when the repo is private), and a `next: <project> →` link at the panel's end once there are two or more projects.
4. **Coming soon** (hidden when empty). One row per project (`components/ProjectList.tsx`): bold name, one-line hook (14px, muted) and, 8px below it, a `stack:` line (13px, muted, as in Featured), with a `[soon]` tag (12px, a3) on the right. No links.
5. **Archive** (hidden when empty). Same row as Coming soon, with an `[archived]` tag in muted.
6. **Now playing.** macOS-style terminal window (`rodrigo — zsh`): 72px cover, `rodrigo@site ~ % now-playing --week`, `♪ Artist — Album  listen ↗`, `# site theme: glass-beach  [ change theme ▾ ]`.
7. **Footer.** `github ↗ / linkedin ↗ / email`, then `© <year> rodrigo · built with Next.js · source ↗`. The year is the build year (`new Date().getFullYear()` runs at build time in the static export), so it updates on the first deploy after Jan 1. No resume link here either.

Section labels: 12px, bold, 0.14em letter-spacing, uppercase, accent 2 (the `.section-label` class in `globals.css`).

## Content model

All copy and data live in `content.ts`, typed so a missing field or a typo fails the build. It is read at build time and baked into static HTML; visitors never receive or change it. A project section whose array is empty does not render. `lib/sections.ts` decides this: `visibleSections()` lists the sections to render in page order, and `navLinks()` builds the nav. The single `projects` link points at the first visible project section (Featured, then Coming soon, then Archive) and is dropped only when all three are empty.

```ts
export type Project = {
  slug: string; // tab id + anchor
  name: string;
  category?: string; // tab subtitle, e.g. "job search · tooling"
  hook: string;
  bullets?: string[]; // featured only, max 3
  stack: string[]; // official names: "Next.js", "PostgreSQL"
  repo?: string; // featured only
  media?: { kind: "image" | "youtube"; src: string; alt: string }; // youtube: src is the video id
  status: "building" | "shipped" | "soon" | "archived";
};

// Featured entries must have media, so the 16:9 slot is never empty
export type FeaturedProject = Project & {
  media: NonNullable<Project["media"]>;
};

export const content: Content = {
  name: "Rodrigo Alvarez Cobarruvias",
  wordmark: { prefix: "~/", name: "rodrigo", cursor: "_" },
  segmentName: "rOdrIGO",
  status: "open to full-time roles",
  hero: {
    lead: {
      before: "Hi, I'm Rodrigo … and ",
      highlight: "I've been shipping ever since",
      after: ".",
    },
    summary: "~3 years building APIs, …",
    stack: ["Laravel", "React", "TypeScript", "PostgreSQL"],
    labels: { status: "status:", stack: "stack:" },
  },
  featured: [intakeDesk],
  comingSoon: [halibut],
  archive: [ventSpace, myAdventureLog],
  links: {
    // Record<LinkKey, string>; https:// links open in a new tab
    github: "https://github.com/GrnPero",
    linkedin: "https://www.linkedin.com/in/rodrigo-alvarez-722220123/",
    email: "mailto:r.alvarezcobarruvias@gmail.com",
    source: "https://github.com/GrnPero/portfolio",
  },
  linkLabels: {
    github: "github ↗",
    linkedin: "linkedin ↗",
    email: "email",
    source: "source ↗",
  },
  footer: {
    social: ["github", "linkedin", "email"],
    owner: "rodrigo",
    builtWith: "built with Next.js",
  },
  nav: { projects: "projects", about: "about" },
  sectionLabels: {
    featured: "Featured projects",
    comingSoon: "Coming soon",
    archive: "Archive",
  },
};

// The shape of lib/now-playing.json and the gist (now-playing story)
export type NowPlaying = {
  artist: string;
  album: string;
  mbid: string; // MusicBrainz release-group id
  url: string; // album.link URL
};
```

**v1 data**

| Section     | Entries                                                                                                                                                                                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Featured    | v1: none (section hidden). v2: Intake Desk, AI patient-intake demo with synthetic data and HIPAA-style practices; 2-minute YouTube demo, private repo (code shared on request). Laravel · React · PostgreSQL · Redis · Claude API                                |
| Coming soon | Halibut: personal job search helper; JSearch, Larajobs and Gmail alerts in one feed, matched against the resume. Next.js · React · TypeScript · Tailwind CSS · shadcn/ui · PostgreSQL · pgvector · Prisma · Better Auth · Zod · Claude API · OpenAI API · Vitest |
| Archive     | VentSpace: write a vent, get one kind AI reply; nothing stored; since taken offline (private repo, no link). Stack as shipped: React · TypeScript · Vite · Material UI · Firebase Cloud Functions · Cloud Firestore · OpenAI API · Jest                          |
|             | MyAdventureLog: first mobile app, shipped to Google Play, since retired. Stack taken from its server, Android app and landing page repos                                                                                                                         |

Not on the site in v1: Warehouse Scheduler (back burner) and Breakdown (kept quiet). Shipping Halibut later means moving its entry from `comingSoon` to `featured` and adding bullets, repo and media.

## Theme system

Eleven palettes taken from album covers, Glass Beach by default. Each theme is a set of CSS variables on `<html data-theme="…">`; Tailwind v4 reads them through `@theme`, so `bg-bg`, `text-a1` and so on swap with the attribute.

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

Each theme also needs `onA1` (text on a solid a1 tag; copy it from `THEMES` in the mockup file) and an album label for now-playing.

Three values differ from the mockup so every text token reaches 4.5:1 on both `bg` and `panel`: collage a1 `#A44E3D` → `#9D4A3A`, collage a3 `#7A6A5A` → `#706152`, kse a3 `#8A6A12` → `#7D6010`. The table above and `lib/themes.ts` hold the shipped values.

**Roles:** a1 = name segments, links, tags, glow; a2 = section labels, prompt `~ %`; a3 = `[soon]` tags.

**Persistence without a flash.** A one-line inline script in `<head>` (`lib/theme-script.ts`), before `<body>`, reads `localStorage['theme']` and sets `data-theme` before first paint. It checks only the value's shape (`THEME_KEY_PATTERN`: lowercase letters and hyphens), not the 11 keys, so no theme name ships in the static HTML. Glass Beach's tokens are the `:root` default, so an unknown key renders Glass Beach; the exact `isThemeKey()` check runs in client code. The server HTML always ships `data-theme="glass-beach"`, so bots see the default. Wrap storage reads and writes in `try/catch`.

## Signature components

**Seven-segment name (`SegmentName`).** `rOdrIGO` drawn from CSS segments, like an LCD clock. The letter map and geometry live in `lib/segments.ts` (ported from `Main.dc.html`); an unmapped letter in `content.segmentName` fails the build.

- Each glyph is a 56 × 100px cell; segments are 9px thick, 3px radius, gap 14px between cells.
- Segment map: `r = eg`, `O = abcdef`, `d = bcdeg`, `I = ef`, `G = acdef` (a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle).
- Lit segments: a1 with `box-shadow: 0 0 10px` a1 at 55% (25% on light themes); the 10px blur is at full size and scales with `--seg-u`. Unlit segments stay visible at a1 9% (12% light), like LCD ghosting. `.seg-on` / `.seg-off` in `globals.css` read `--seg-glow` and `--seg-ghost`; the light themes override them, and `SEGMENT_LIGHT` holds the values.
- Row: `skewX(-7deg)`, a slow flicker every 6s, then a two-dot colon that blinks once per second (`animate-flick` / `animate-blink`, applied with `motion-safe:`).
- The row is `aria-hidden`; a visually hidden `<h1>Rodrigo Alvarez Cobarruvias</h1>` carries the name for screen readers and parsers.
- Phones: every length is a multiple of `--seg-u`, one mockup px at `clamp(24px, 8.7vw, 56px) / 56`, so the cell is about 34px wide at 390px and 7 glyphs + colon fit.

**Glow highlight.** "I've been shipping ever since" in a1, weight 500, no background, `text-shadow: 0 0 6px` a1 65% `, 0 0 16px` a1 35% (30% / 18% and a 14px outer blur on light themes). The `.glow` rule in `globals.css` mixes a1 with `color-mix()` and reads its strength from `--glow-near`, `--glow-far` and `--glow-far-blur`. The dark values sit in `@theme`, and the four light themes override them. `GLOW`, `glowVars()` and `isLightTheme()` in `lib/themes.ts` hold the values, and `lib/themes.test.ts` checks the CSS against them. The seven-segment glow and ghost can reuse `isLightTheme()`.

**Project tabs.** Real tabs: `role="tablist"`, `role="tab"` + `aria-selected`, arrow-key navigation (wraps around; Home/End jump to the ends; `nextTabIndex()` in `lib/tabs.ts`), 44px tall. The selected tab sits on the panel colour with a 2px a1 top edge; idle tabs keep a transparent 2px edge so the row doesn't shift. Tabs and the closing link show the project's slug, terminal-style. Every panel renders into the HTML; inactive panels get `hidden`, so parsers read all of them. `FeaturedProjects` renders the panels on the server and passes them to the small `'use client'` `ProjectTabs`, which only tracks the selected tab. The first tab is the strongest project. No counter; the `next: … →` / `← back` button closes each panel and moves focus to the new tab. Media is required on a featured project: an image, or a demo video on YouTube embedded through `youtube-nocookie.com`, lazy-loaded so a hidden panel's player doesn't load. The embed adds `rel=0` (suggested videos only from the uploader's channel; YouTube no longer allows none) and `cc_load_policy=0` (captions start off, since the demos have them burned in).

**Now-playing terminal.** 10px radius, 1px line border, panel background, title bar with #FF5F57 / #FEBC2E / #28C840 dots and centered `rodrigo — zsh`. Body: 72px cover, prompt line, album line with `listen ↗`, theme line with the Easter-egg toggle. The body is a two-column grid: the cover spans the three text lines, and the egg list, once open, spans both columns below. `NowPlayingAlbum` takes `EggPicker` as children for the theme line and list. The box is server-rendered with the fallback album (`NowPlaying`); the small `'use client'` `NowPlayingAlbum` swaps in the gist album on mount. The whole theme line and the egg list are client-only.

## Easter egg: the egg theme picker

Clicking `[ change theme ▾ ]` in the terminal "runs" `theme --list # pick an egg` and shows 11 egg pills; cracking an egg switches the theme, plays a whisper-quiet squeak and saves the choice.

**Client-only.** `EggPicker` is a `'use client'` component. Until it mounts it renders an empty line of the same height, so the terminal doesn't grow; then it shows `# site theme: <key>  [ change theme ▾ ]`, read from `<html data-theme>`, and the list only after the click. It imports `THEMES` and its copy (`eggPickerCopy` in `lib/content.ts`, a separate export) directly instead of taking them as props, since server props are serialized into the HTML. Static HTML never contains the theme labels, album names or picker copy, so scrapers and AI tools reading the page never see them. They are readable in the client JS; that is accepted.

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
- Semantic markup: one `<h1>` (the full name), `<section>` per area, `<h2>` labels, `<article>` + `<h3>` per project, `<ul>` for bullets and stack.
- Tech names in plain text, official spelling: Laravel, Next.js, TypeScript, PostgreSQL. No icon-only badges.
- JSON-LD `Person` in `<head>`: name, jobTitle "Full-Stack Engineer", url, `sameAs` (GitHub, LinkedIn), `knowsAbout` (core stack). `lib/json-ld.ts` builds it from `content` and escapes `<` before it is inlined.
- Metadata: title "Rodrigo Alvarez Cobarruvias — Full-Stack Engineer", description from the hero lead, canonical URL, Open Graph and `summary_large_image` Twitter tags. The copy lives in `content.meta`; `SITE_URL` in `lib/content.ts` is the canonical origin (a constant: it is the same on every environment, and Vercel previews must still point at production).
- Open Graph image: `public/og.png`, a 1200 × 630 screenshot of the built site's hero in Glass Beach, listed in `metadata.openGraph.images` with its alt text from `content.meta.ogImage`. Not the `opengraph-image.png` file convention: Turbopack ignores `opengraph-image.alt.txt`, so it would ship no alt. Re-take it when the hero changes: build, serve `out/`, and capture at a 1200 × 630 viewport with reduced motion and everything below the hero hidden (a one-off Playwright script or Chrome DevTools' device toolbar). `lib/og-image.test.ts` checks the file's size against the metadata.
- `/llms.txt`: a Markdown summary in the llms.txt format (name, summary, lead, stack, visible project sections, links), built by `lib/llms.ts` from `content` and written to `out/llms.txt` by a force-static route, so it can't drift from the page. Each project nests its stack, then its demo video's watch link (from `media.src` when the media is YouTube) and its bullets; a featured project with no repo adds the same `code shared on request` note the panel shows, so the file never implies a repo that isn't there.
- Favicon: the seven-segment name's first glyph (`r`) in Glass Beach, lit bars glowing and the rest ghosted, skewed like the hero. `components/SegmentIcon.tsx` draws it from `lib/segments.ts`, and force-static routes render it with `ImageResponse` to `/favicon.png` (32px, rounded) and `/apple-touch-icon.png` (180px, square). Routes with a `.png` folder name rather than the `icon.tsx` convention, whose export has no file extension. `/favicon.ico` is the same 32px PNG behind an ICO header (`pngToIco()` in `lib/ico.ts`), for clients that request it by convention without reading the `<link>` tags; it isn't linked in `<head>`.
- Not in static HTML: the egg list, its theme labels and its albums. The now-playing album is content, not part of the picker, so it ships in the HTML even when it matches a theme's album (Glass Beach does).

**Accessibility**

- Text contrast 4.5:1 or better in every theme: fg, muted, a1, a2 and a3 on bg and panel, and onA1 on a1. `lib/themes.test.ts` enforces it.
- Non-text contrast 3:1 or better for state indicators (WCAG 1.4.11): the selected tab's a1 top edge on bg and panel, also in `lib/themes.test.ts`. The panel fill and line border alone (about 1.1–1.4:1) aren't enough. The selected egg pill passes through its a1 border.
- Real `<button>` and `<a href>` elements; touch targets 44px where tappable (tabs, links in the terminal); the egg pills are the one exception, at 32px (see Easter egg).
- `prefers-reduced-motion`: no colon blink, flicker, egg crack or wobble.
- External links marked with ↗ and opened with `rel="noopener"`.

**Responsive**

- 720px column on desktop, full width with 24px padding on phones.
- Segment name scales with `clamp()`; header and meta rows wrap; the egg pills wrap.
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
- [x] `SegmentName` with blink, flicker, hidden `<h1>` and `clamp()` sizing
- [x] Coming soon + Archive lists
- [x] Featured projects tabs (test with sample data, then empty it)
- [x] Now-playing terminal + gist fetch with repo fallback
- [x] `EggPicker`: client-only list, egg SVGs, crack animation, squeak, `--mute`, `localStorage`
- [x] JSON-LD, metadata, OG image, `llms.txt`, favicon
- [x] Reduced-motion pass; 390px phone pass; contrast check on all 11 themes
- [x] Lighthouse run, then ship

**v2** ([epic 483](https://app.shortcut.com/personal-projects-15/epic/483))

- [x] Intake Desk in Featured with its demo video (sc-484)

**Placeholders to fill**

| Value                                  | Where                     |
| -------------------------------------- | ------------------------- |
| Halibut's third bullet, repo and media | when it moves to Featured |
