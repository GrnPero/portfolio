# Portfolio refactor — spec

Source of truth for layout and copy: `docs/mockup/Main.dc.html` (Home) and `docs/mockup/About.dc.html` (About), from the "Rodrigo portfolio v1" design canvas.
This file covers the behavior and decisions the mockup can't show. Sizes are rem (the site is already converted).

Goal: the site should read fast for recruiters and hiring managers: tech stack up front, fewer competing elements, less "techy" decoration.

---

## 1. Global

### Header (every page)

- Left: the `~/rodrigo_` wordmark (`~/` in accent 1, `_` in accent 2), bold, links home. (Kept from v1; the mockup's plain `rodrigo` was dropped.)
- Right nav: `about / github ↗ / linkedin ↗ / resume ↗`.
  - GitHub and LinkedIn use the full foreground color; `about` and `resume` stay muted.
  - On About, `about` gets `aria-current="page"` and the accent color.

### Footer (every page)

- One row: `email me` (mailto) on the left, `© 2026 rodrigo · built with Next.js` on the right.
- Social links are no longer in the footer (they moved to the header).

### Highlight style (the "glow")

Used for anything a skimmer must not miss. Same style as the old "I've been shipping ever since" line.

- `color: var(--a1)`, `background: none`, weight 500 (700 for the inline stack words in the hero).
- Text shadow:
  - dark themes: `0 0 0.375rem rgba(a1, 0.65), 0 0 1rem rgba(a1, 0.35)`
  - light themes: `0 0 0.375rem rgba(a1, 0.30), 0 0 0.875rem rgba(a1, 0.18)`
- "Dark" = background luminance < 0.5. Make it one reusable class/component.
- Tech names and the hero's experience facts (years, industries) glow. Connecting words ("and", commas) stay plain.

---

## 2. Home page

Order, top to bottom:

### 2.1 Hero

- `<h1>`: **Rodrigo Alvarez Cobarruvias** — 2.5rem, bold, plain text.
  - **Removed:** the seven-segment clock name and its blinking colon.
- Lead (1.125rem):

  > A full-stack engineer building with **Laravel**, **React** and **TypeScript**. I build APIs, webhooks, web apps and React Native mobile apps, with ~3 years across mortgage lending, healthcare and real estate.

  Laravel, React and TypeScript get the glow (bold).

- Second line, muted:

  > I learned Laravel reading the docs on my breaks at a UPS warehouse, and I've been shipping ever since. [more about me →](/about)

  No highlight on this line anymore.

- Status block:
  - `● open to full-time roles` (dot in accent, text muted, 0.8125rem)
  - Under it, the full core stack, each item glowing, as a wrapping list: **Laravel · React · React Native · TypeScript · PostgreSQL**.

### 2.2 Featured projects

- Tabbed (one tab per featured project; a single project still gets its tab, so the layout is ready for the next one). Each tab: project name (bold) + category line (accent, small).
- Selected tab panel:
  1. Demo video (16:9, rounded), **only when one is attached**. No video → no panel and no placeholder; the card starts at the name row.
  2. Name (1.25rem bold) + status badge (accent background, e.g. `shipped`).
  3. One- to two-line description. Focus on what it does, not backstory.
  4. Up to 3 short highlight bullets (`›` in accent).
  5. Stack line in accent: **3–5 main technologies max**, not the whole stack.
  6. Link (`github ↗`, or `code on request` when the repo is private).
- Current content (matches the live site):
  - **Intake Desk** · `Healthcare · AI` · `shipped`
    - "Turns messy patient intake forms into reviewed, structured data with AI extraction, human review and automated accuracy tests. Synthetic data, HIPAA-style practices."
    - Bullets: signed partner webhooks, identifiers stripped before any model call, cost and latency logged per call / uncertain or urgent extractions go to a reviewer who saves corrections as a diff / a CI eval gate fails any PR that lowers field accuracy or misses an urgent case.
    - Stack: `Laravel · React · PostgreSQL · Redis · Claude API` · link: `code on request`.
- Hide the section when the featured list is empty.

### 2.3 Past work (replaces "Archive")

- Same tab + video pattern as Featured; status is a small muted label instead of a badge; no bullets.
- Current content:
  - **VentSpace** · `offline` · "Write what's on your mind and get one AI reply. Vents are never stored." · `React · TypeScript · Firebase · OpenAI API`
  - **MyAdventureLog** · `retired` · "My first mobile app. Shipped to Google Play, since retired." · `Java · Android · Laravel · MySQL`
- No videos yet, so these cards render without the video panel (same as the live site today).

### 2.4 Coming soon — removed

- Halibut is off the site for now (not built yet; Intake Desk already carries the AI story). The repo stays public.
- Keep the section in the data model: it renders only when `comingSoon` has items, so it's hidden today.

### 2.5 Removed from Home

- Now-playing terminal card and the egg theme switcher (both moved to About).
- The old "I've been shipping ever since" glow (moved to a plain second line).
- Footer social links (moved to header).

---

## 3. About page (new route: `/about`)

- `<h1>`: **About**
- Copy, in order:
  1. (1.0625rem) "I studied Computer Systems at CSUSB and got into Laravel in 2020 through side projects. I was working at a UPS warehouse at the time, and I learned it by reading the docs during downtime. That turned into my first job as a backend API developer."
  2. "Since then I've spent ~3 years building full-stack Laravel apps: APIs, webhooks, React and Livewire front ends, and a React Native app for surgical staff that ran on kiosk tablets. Along the way I got a little obsessed with ports and migrations."
  3. "I love building, reading documentation and trying new things. I'm a Laravel fanboy at heart. Back in 2021, before my first dev job, I sent a PR to the Laravel docs. Taylor Otwell closed it with "I'm not sure all this context is necessary." Fair. I'm framing it."
  4. "Outside of code, I play guitar, produce in REAPER and I'm working toward my own metalcore EP. I also fish Southern California piers (Long Beach, San Pedro, Santa Monica) with my girlfriend, and I cook what I catch."
  5. (muted) "Every theme on this site except light is one of my favorite albums. Crack an egg below to try one."
- **Terminal card** (`rodrigo — zsh`, traffic-light dots):
  - `now-playing --week` → album cover + album name + `listen ↗`. Still set by hand via the secret Gist, with the repo JSON as fallback (unchanged).
  - Closed state (as today): `# site theme: <label>  [ change theme ▾ ]`. The egg list stays behind this toggle; it is client-only, so its labels never reach the static HTML.
  - Opened, under the dashed rule:
    - `theme --list  # pick an egg` + `--mute`, then the egg buttons (same eggs, crack animation and click sound as today).
    - `theme --reset` → `[ reset to system ]` button. Disabled/muted when no theme is saved.
    - Status comment under it:
      - nothing saved: `# following your system: dark → glass beach` (or `light → light`)
      - saved: `# saved: <theme> (sticks until you reset)`

---

## 4. Theme behavior

1. **First visit / nothing saved:** follow `prefers-color-scheme`.
   - dark → **Glass Beach** (default dark)
   - light → **Light** theme (its own theme; see §4.1)
   - React live to OS changes while nothing is saved.
2. **Pick an egg (About page):** save the theme key to `localStorage`. It applies site-wide and sticks across pages and visits, and it overrides the system setting.
3. **Reset:** clear the saved key and go back to step 1 (system light/dark default).
4. **No flash:** set the theme in a blocking inline script in `<head>` (reads `localStorage`, falls back to `matchMedia`) before first paint. `next-themes` or a small hand-rolled script are both fine.
5. The egg list includes the light theme, so it can be picked explicitly too.

### 4.1 Light theme

| token       | value     |
| ----------- | --------- |
| bg          | `#F7F7F4` |
| fg          | `#16161A` |
| muted       | `#5C6070` |
| line        | `#DEDED8` |
| panel       | `#EFEFEA` |
| a1 (accent) | `#0B766D` |
| onA1        | `#FFFFFF` |
| a2          | `#B8323D` |
| a3          | `#9A3A6E` |

All text pairs pass 4.5:1. Label in the picker: `light`.

---

## 5. Content data

Featured, Past work and Coming soon stay typed data in `lib/content.ts` (no JSON file, no Zod). Home order: hero → Featured → Past work → Coming soon. Empty sections are hidden.

```ts
featured: [
  { slug: "intake-desk", name: "Intake Desk", category: "Healthcare · AI", status: "shipped",
    hook: "Turns messy patient intake forms into reviewed, structured data with AI extraction, human review and automated accuracy tests. Synthetic data, HIPAA-style practices.",
    bullets: ["…", "…", "…"],
    stack: ["Laravel", "React", "PostgreSQL", "Redis", "Claude API"],
    media: { kind: "youtube", src: "…", alt: "…" } }, // repo unset: "code on request"
],
past: [
  { slug: "ventspace", name: "VentSpace", status: "offline", hook: "…",
    stack: ["React", "TypeScript", "Firebase", "OpenAI API"] },
  { slug: "myadventurelog", name: "MyAdventureLog", status: "retired", hook: "…",
    stack: ["Java", "Android", "Laravel", "MySQL"] },
],
comingSoon: [],
```

- A build-time check (`validateProjects()` in `lib/projects.ts`, run at module load so it fails `npm run build`) enforces `stack` length 1–5 (main technologies only).
- `category` (string) is required for `featured` items (shown under the tab name). `bullets`: 0–3 short bullets, featured only.
- Keep the full stacks somewhere else if wanted (README, case study); the site shows the trimmed list only.
- `media`: optional (`youtube` or `image`). When missing, don't render the media panel at all (no placeholder).
- `repo`: optional. Featured without one shows `code on request`; past work without one shows no link.

---

## 6. Open items

- [ ] Later: record videos for VentSpace and MyAdventureLog. Adding a `media` entry in `lib/content.ts` is all it takes for the panel to appear.
- [x] Light theme: final palette and label (`light`). It isn't tied to an album (the About copy already says so).
