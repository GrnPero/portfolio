<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Portfolio

Rodrigo Alvarez Cobarruvias's personal portfolio at rodrigoalvarezcobarruvias.com: a two-page (Home and `/about`), monospace-minimalist static site. The repo is public, and its history is part of the portfolio.

## Read first

- [`docs/design.md`](docs/design.md): the design doc. It is the source of truth for structure, content, themes and behavior, and its repo tree is the layout to follow.
- [`docs/PORTFOLIO-REFACTOR.md`](docs/PORTFOLIO-REFACTOR.md): the v2 spec for Home, `/about` and the system light/dark default. Where it and `design.md` differ, the spec wins until sc-485 lands.
- [`docs/mockup/Main.dc.html`](docs/mockup/Main.dc.html) (Home) and [`docs/mockup/About.dc.html`](docs/mockup/About.dc.html) (About): the approved mockups' source. Port exact values from them (theme palettes, egg SVG paths, keyframes, `eggSound()`; the seven-segment geometry now only drives the favicon). They are references, not code to ship: their markup format is specific to the design tool.

**Items tagged with a story, like "(sc-230)", don't exist yet.** That story builds them. Until it lands, don't run, import or create them. The story that builds an item removes its tag in the same PR.

## Stack

Next.js App Router with `output: 'export'` (fully static), TypeScript and Tailwind CSS v4. No UI library. Hosted on Vercel (Hobby); every push to `main` deploys.

Tailwind loads through the `@tailwindcss/turbopack` loader in `next.config.ts`; there is no PostCSS config. Import from the repo root with `@/...`.

## Run and check

```sh
npm run dev                   # http://localhost:3000
npm run build                 # static export to out/; must succeed before a story is done
npm run lint
npm run typecheck             # next typegen && tsc --noEmit (typegen writes LayoutProps and other route types)
npm run format                # Prettier; format:check only lists unformatted files
npm test                      # Vitest
```

## Rules

- **Monospace minimalism.** JetBrains Mono everywhere. No showpiece decoration: the stack and projects lead.
- **Components stay flat in `components/`**, one file per section. The only feature folder is `components/easter-egg/`, because it has its own client logic, sound and storage. Feature folders like Halibut's `src/features/` are for apps, not a two-page site.
- **All copy and data live in `lib/content.ts`.** A section with no data doesn't render, and its nav link is dropped.
- **Everything recruiters need is in the static HTML.** Nothing important loads after mount. Personality (egg theme picker, squeak, theme persistence) is client-only, lives on `/about` and appears only after a click. The egg picker's theme labels and album list never appear in the static HTML (Home or About); the now-playing album is content and is exempt.
- **Theme tokens are CSS variables on `<html data-theme="…">`.** There are 12 themes, including Light. Glass Beach is the default and is what the server HTML ships; the head script swaps to Light when the OS is light and nothing is saved. A saved theme wins, and is applied before first paint.
- **No magic numbers or strings.** Palettes go in `lib/themes.ts`, copy in `lib/content.ts`, and sizes and timings in named constants or CSS variables. Tests import the same constants instead of repeating literals.
- **Accessibility:** real `<button>` and `<a href>` elements, 44px touch targets, `prefers-reduced-motion` turns off all animation, and 4.5:1 text contrast in every theme.
- **Never commit secrets, `.env*` files or private data.** The repo is public. Run `git diff --cached --name-only` before every commit.
- **Rodrigo comes from Laravel.** When he brings up a Laravel feature (config, Blade components, lang files, Pest/PHPUnit, …), name the equivalent here, or say plainly that none exists and what the closest option is.

## Code style

- **Every exported function, component, constant and type gets a TSDoc comment.** One summary line, then `@param name - …`, `@returns` and `@throws` where they apply. Don't repeat types in the tags; the signature has them.
  ```ts
  /**
   * Checks that a stored value is one of the 12 theme keys.
   *
   * @param value - The raw value read from localStorage.
   * @returns Whether the value is a theme key.
   */
  ```
- **Blank lines between steps:** before every `return`, after declarations, and around blocks. ESLint enforces it (`@stylistic/padding-line-between-statements`); `npx eslint --fix` adds them, Prettier only keeps them.
- **Comments are short and to the point.** One line where one line does it. Inline `//` comments explain why, not what.
- **`'use client'` only where interaction needs it.** Server components by default; keep client components small and push them to the leaves.
- **No barrel `index.ts` files.** Import from the file that defines the thing.
- **Types live with their owner; never a global `types.ts`.** Derive first (`typeof`, `keyof`), then define in the file that uses it, then export from the owning module in `lib/` when another file needs it. `.d.ts` files only for augmenting a library's types.

## How we work

- **Never push to `main`.** Vercel deploys it. Work on a branch named `<type>/sc-<id>` (for example `feature/sc-230`, `chore/sc-222`), open a PR with `gh`, and merge only after Rodrigo approves. Opening the PR triggers the Claude review workflow, which posts inline comments.
- **One story per branch and PR.** Stories follow the Build checklist in `docs/design.md`.
- **Build each story in phases. After each phase, stop and let Rodrigo review. Start the next phase only after he says so.** The phases are listed as the story's checklist in Shortcut; tick each one as it's approved.
- **Write tests first where there's logic.** Pure modules (theme key validation, storage, now-playing parsing and fallback, the segment letter map, the hide-when-empty helper, contrast checks) get failing Vitest tests first, then the code. Visual markup is checked with `npm run build` and a visual pass instead.
- **Small PRs and clear commit messages.** The history is public.
- **PR descriptions follow `.github/pull_request_template.md`.** `gh pr create --body` skips the template, so write the body to a file in the scratchpad from the template and pass it with `--body-file`. Keep every heading, and write "None." under any that don't apply. **Leave every QA checkbox unticked:** they're for the reviewer's manual testing. When QA doesn't apply to the PR (tooling or docs only), remove all the checkboxes: write one line under "QA" saying why, and "N/A." under each subheading. Never mix "N/A" lines in with checkboxes. Report checks Claude ran in "Additional Notes" as plain text. End with the Claude Code attribution line.
- **Assign every PR to Rodrigo and label it** when it's opened (`gh pr create --assignee @me --label <label>`): `enhancement` for features, setup and tooling, `documentation` for docs-only PRs, `bug` for fixes.
- **Stories live in Shortcut**, workspace "Personal Projects" (Standard workflow), epic [483](https://app.shortcut.com/personal-projects-15/epic/483) "Portfolio - v2" (v1 was epic [221](https://app.shortcut.com/personal-projects-15/epic/221)).
  - Put the bracketed tag, e.g. `[sc-230]`, in commit messages and PR bodies. Shortcut only links a PR to a story when it sees the bracketed form. Link stories the PR only partly fixes, or just mentions, by URL without the tag, so the merge doesn't close them.
  - When the PR opens, move the story to In Review. After the merge, move it to Done.
- **Update `docs/design.md` on the branch before the PR.** Tick the story's item in the Build checklist, clear any placeholder it fills, and fix any part of the doc that no longer matches the code. When a story is added, closed or moved, update the epic description too.
- **Whenever work is left uncommitted, end the reply with a ready-to-paste commit command.** Give a one-line summary with the story tag in the first `-m`, and one bullet per change in the second `-m`. Give only the `git commit` command: no `git add` and no `git diff --cached` lines, because Rodrigo stages and checks the files himself:
  ```sh
  git commit -m "Summary of change [sc-230]" -m "- First change
  - Second change"
  ```

## Code review

The Claude review workflow follows this section, and so does Claude when triaging review comments.

### Severity

Every finding's title starts with one circle:

- 🔴 **Blocking:** the change breaks the build or the static export, leaves content out of the static HTML, breaks the main flow (the page renders and reads correctly in every theme, the theme picker switches and saves the theme), or makes something worse than it is on `main`.
- 🟡 **Minor:** a real bug in the PR's code, but the trigger is unlikely (an old browser, storage disabled, the gist being down) or the impact is small.
- 🟢 **Nit:** style, naming, refactors, extra hardening, tests that could be stronger, and "what if" cases with no realistic trigger.
- 🟣 **Pre-existing:** a bug that's also on `main`, which the PR doesn't make worse.

Weigh how likely it is. Exception: these are **always 🔴**, however unlikely the trigger:

- the egg picker's theme labels or album list in the static HTML (the now-playing album is exempt)
- a secret, `.env*` file or private data committed
- `npm run build` failing
- a theme flash on load (`data-theme` not set before first paint)
- an animation that ignores `prefers-reduced-motion`

### Reviewer limits

- Post every 🔴 finding, and at most 3 🟡/🟢 findings per run in total.
- Post 🟣 only for lines the PR touches.
- Code written to fix an earlier finding only gets a new finding if it's 🔴.

### Triage

This is for Claude in the working session, after the review posts. The reviewer only comments: it never files stories or touches Shortcut.

1. **Verify the finding.** Read the code and check that the failure scenario can really happen. If it's wrong or hallucinated, reply with why, resolve the thread, and file nothing.
2. **Check the circle.** If it's missing or wrong, set it by the rules above and tell Rodrigo.
3. **Act on it:**
   - 🔴: the PR doesn't merge until it's fixed. Fix it in this PR, under the PR's existing story. No new story.
   - 🟡: list it for Rodrigo with a recommendation. File a To Do story in epic 483 only if he says yes, and link it by URL in the PR's "Related" line, not as a tag. Not fixed in this PR.
   - 🟢: no story. Reply "Nit, not fixing" and resolve the thread.
   - 🟣: search epic 483 for an existing story and link it if there is one. Otherwise propose one, and file it only if Rodrigo says yes. Not fixed in this PR.
   - Each filed story is a `bug` or a `chore`, and includes the problem, the failure scenario, and a fix code snippet.
4. **Stop after two rounds of review fixes.** If a third push still draws a 🔴, ask Rodrigo before fixing it.

## Open work

Shortcut epic [483](https://app.shortcut.com/personal-projects-15/epic/483) is the source of truth, and its description carries the ordered story list. **What to pick up next:** the first open story in that list.
