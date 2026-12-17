/** One project card, shared by Featured, Coming soon and Archive. */
export type Project = {
  /** Tab id and anchor. */
  slug: string;
  name: string;
  /** Tab subtitle, such as "job search · tooling". */
  category?: string;
  /** The one-line description. */
  hook: string;
  /** Featured only, at most 3. */
  bullets?: string[];
  /** Official names, such as "Next.js" and "PostgreSQL". */
  stack: string[];
  /** Featured only. */
  repo?: string;
  /** Featured only: the 16:9 slot. `src` is an image path, or a YouTube video id for a demo. */
  media?: { kind: "image" | "youtube"; src: string; alt: string };
  status: "building" | "shipped" | "soon" | "archived";
};

/** A project in the Featured tabs: it needs a screenshot or demo video, so its panel never shows an empty slot. */
export type FeaturedProject = Project & {
  media: NonNullable<Project["media"]>;
};

/** The album shown in the now-playing terminal; `lib/now-playing.json` and the gist follow this shape. */
export type NowPlaying = {
  artist: string;
  album: string;
  /** MusicBrainz release-group id. */
  mbid: string;
  /** album.link URL. */
  url: string;
};

/** The content keys that hold a project list; an empty list hides its section. */
export type ProjectListKey = "featured" | "comingSoon" | "archive";

/** The plain project lists: one row per project with a status tag, no tabs. */
export type ListSectionKey = Exclude<ProjectListKey, "featured">;

/** Joins stack names and other short inline lists, as in "Laravel · React". */
export const LIST_SEPARATOR = " · ";

/**
 * The secret gist's raw file, fetched in the browser to swap in this week's album.
 * No commit hash, so it always serves the latest edit (GitHub caches it for about 5 minutes).
 * Public by design: anyone can read it from the site anyway.
 */
export const NOW_PLAYING_URL =
  "https://gist.githubusercontent.com/GrnPero/a0125e7a690e2b631730a7fb98592bd6/raw/now-playing.json";

/** The site's canonical origin; metadata, JSON-LD and llms.txt resolve their URLs against it. */
export const SITE_URL = "https://rodrigoalvarezcobarruvias.com";

/** The outbound links: profiles, email and the site's source. */
export type LinkKey = "github" | "linkedin" | "email" | "source";

/** Everything the page says, typed so a missing field fails the build. */
export type Content = {
  name: string;
  /** Search, link-preview and JSON-LD copy; not shown on the page. */
  meta: {
    /** The `<title>` and the Open Graph title. */
    title: string;
    /** The meta and Open Graph description, from the hero lead. */
    description: string;
    /** JSON-LD `Person.jobTitle`. */
    jobTitle: string;
    /** Open Graph `siteName`. */
    siteName: string;
    /** Open Graph locale. */
    locale: string;
    /** The link-preview image in `public/`: a 1200 × 630 screenshot of the hero in Glass Beach. */
    ogImage: { path: string; alt: string; width: number; height: number };
  };
  /** The header's `~/rodrigo_` link: prefix in a1, cursor in a2. */
  wordmark: { prefix: string; name: string; cursor: string };
  /** Letters drawn by the seven-segment name. */
  segmentName: string;
  status: string;
  /** The hero copy under the name. */
  hero: {
    /** The intro paragraph; `highlight` gets the a1 glow. */
    lead: { before: string; highlight: string; after: string };
    /** The muted line under the lead. */
    summary: string;
    /** Core stack shown in the meta row. */
    stack: string[];
    /** Prefixes for the meta row's status and stack. */
    labels: { status: string; stack: string };
  };
  links: Record<LinkKey, string>;
  /** Link text; external links end in ↗. */
  linkLabels: Record<LinkKey, string>;
  footer: {
    /** The social links, in nav order. */
    social: LinkKey[];
    /** Name after the © and the build year. */
    owner: string;
    builtWith: string;
  };
  nav: { projects: string; about: string };
  sectionLabels: Record<ProjectListKey, string>;
  /** The tag at the end of each row in a plain project list. */
  listTags: Record<ListSectionKey, string>;
  /** Prefix for a project's stack line. */
  stackLabel: string;
  /** Shown in a featured panel's meta row in place of the repo link when the repo is private. */
  repoOnRequest: string;
  /** The solid tag beside a featured project's title; a status with no entry gets no tag. */
  featuredTags: Partial<Record<Project["status"], string>>;
  /** The link that closes each featured panel: `next: halibut →`, or `← back: halibut` on the last one. */
  tabNav: { next: string; back: string; arrow: string };
  /** The now-playing terminal's chrome; the album itself comes from `lib/now-playing.json` or the gist. */
  nowPlaying: {
    /** The section's accessible name. */
    label: string;
    /** Centered in the title bar. */
    windowTitle: string;
    /** The prompt: user in a1, path and `%` in a2, then the command. */
    prompt: { user: string; path: string; command: string };
    /** Starts the album line. */
    note: string;
    /** Between artist and album. */
    separator: string;
    listen: string;
  };
  /** Headings and link names for `/llms.txt`, the plain-text summary for AI tools. */
  llms: {
    stackHeading: string;
    linksHeading: string;
    /** Prefix for a featured project's demo link. */
    demoLabel: string;
    /** The site's own link. */
    site: string;
    /** Plain link names: the page's labels carry ↗, which reads as noise in Markdown. */
    linkNames: Record<LinkKey, string>;
  };
  featured: FeaturedProject[];
} & Record<ListSectionKey, Project[]>;

/** Intake Desk, the AI patient-intake demo. Its repo is private. */
const intakeDesk: FeaturedProject = {
  slug: "intake-desk",
  name: "Intake Desk",
  category: "healthcare · AI",
  hook: "Messy patient intake forms become reviewed, structured data, with AI extraction, human review and automated accuracy tests. All data is synthetic, and the app follows HIPAA-style practices.",
  bullets: [
    "Signed partner webhooks; identifiers are stripped before any model call, and every call is logged with its cost and latency.",
    "Uncertain or urgent extractions go to a reviewer, who sees the evidence and saves corrections as a diff.",
    "An eval gate in CI fails any PR that drops field accuracy or misses an urgent case.",
  ],
  stack: ["Laravel", "React", "PostgreSQL", "Redis", "Claude API"],
  media: {
    kind: "youtube",
    src: "6D6JhiYlROc",
    alt: "Intake Desk demo: an intake from webhook to review, a worse prompt failing the eval gate, and what happens after approval",
  },
  status: "shipped",
};

/** Halibut, the job search helper being built now. */
const halibut: Project = {
  slug: "halibut",
  name: "Halibut",
  hook: "Personal job search helper: JSearch, Larajobs and Gmail alerts in one feed, matched against the resume.",
  stack: [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "shadcn/ui",
    "PostgreSQL",
    "pgvector",
    "Prisma",
    "Better Auth",
    "Zod",
    "Claude API",
    "OpenAI API",
    "Vitest",
  ],
  status: "soon",
};

/** MyAdventureLog, the first mobile app. */
const myAdventureLog: Project = {
  slug: "myadventurelog",
  name: "MyAdventureLog",
  hook: "First mobile app, shipped to Google Play, since retired.",
  stack: [
    "Java",
    "Android",
    "Google Maps SDK",
    "Retrofit",
    "Laravel",
    "PHP",
    "MySQL",
    "Laravel Sanctum",
    "Pusher",
    "Swagger",
    "PHPUnit",
    "Docker",
    "Nginx",
    "Gatsby",
    "React",
    "TypeScript",
  ],
  status: "archived",
};

/** VentSpace, the AI venting app, now offline. */
const ventSpace: Project = {
  slug: "ventspace",
  name: "VentSpace",
  hook: "A place to vent: write what's on your mind and get one kind AI reply back. The vent is never stored. Since taken offline.",
  stack: [
    "React",
    "TypeScript",
    "Vite",
    "Material UI",
    "Firebase Cloud Functions",
    "Cloud Firestore",
    "OpenAI API",
    "Jest",
  ],
  status: "archived",
};

/** The egg theme picker's terminal copy. */
export type EggPickerCopy = {
  /** Starts the theme line, before the current theme key. */
  themeLine: string;
  /** The toggle while the list is closed. */
  open: string;
  /** The toggle while the list is open. */
  close: string;
  /** The command the list "runs". */
  listCommand: string;
  /** The muted comment after the command. */
  listNote: string;
  /** Before each egg's label in its accessible name: "theme: casio dad". */
  ariaLabelPrefix: string;
  /** The squeak's on/off toggle beside the list command. */
  mute: string;
};

/**
 * The egg picker's copy. Client-only: EggPicker imports it directly, so it is never in the static HTML.
 * A separate export, not part of `content`, so it isn't serialized as a server prop.
 */
export const eggPickerCopy: EggPickerCopy = {
  themeLine: "# site theme:",
  open: "[ change theme ▾ ]",
  close: "[ close ▴ ]",
  listCommand: "theme --list",
  listNote: "# pick an egg",
  ariaLabelPrefix: "theme: ",
  mute: "--mute",
};

/** All copy and data for the site, read at build time and baked into the static HTML. */
export const content: Content = {
  name: "Rodrigo Alvarez Cobarruvias",
  meta: {
    title: "Rodrigo Alvarez Cobarruvias — Full-Stack Engineer",
    description:
      "Rodrigo Alvarez Cobarruvias, a full-stack engineer building with Laravel, React and TypeScript.",
    jobTitle: "Full-Stack Engineer",
    siteName: "Rodrigo Alvarez Cobarruvias",
    locale: "en_US",
    ogImage: {
      path: "/og.png",
      width: 1200,
      height: 630,
      alt: "Rodrigo Alvarez Cobarruvias's portfolio: the name in teal seven-segment digits above the intro, status and stack.",
    },
  },
  wordmark: { prefix: "~/", name: "rodrigo", cursor: "_" },
  segmentName: "rOdrIGO",
  status: "open to full-time roles",
  hero: {
    lead: {
      before:
        "Hi, I'm Rodrigo Alvarez Cobarruvias, a full-stack engineer building with Laravel, React and TypeScript. I learned Laravel reading the docs on my breaks at a UPS warehouse, and ",
      highlight: "I've been shipping ever since",
      after: ".",
    },
    summary:
      "~3 years building APIs, webhooks, and React and React Native apps across mortgage lending, healthcare and real estate.",
    stack: ["Laravel", "React", "TypeScript", "PostgreSQL"],
    labels: { status: "status:", stack: "stack:" },
  },
  featured: [intakeDesk],
  comingSoon: [halibut],
  archive: [ventSpace, myAdventureLog],
  links: {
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
  llms: {
    stackHeading: "Stack",
    linksHeading: "Links",
    demoLabel: "demo:",
    site: "Website",
    linkNames: {
      github: "GitHub",
      linkedin: "LinkedIn",
      email: "Email",
      source: "Site source",
    },
  },
  sectionLabels: {
    featured: "Featured projects",
    comingSoon: "Coming soon",
    archive: "Archive",
  },
  listTags: { comingSoon: "[soon]", archive: "[archived]" },
  stackLabel: "stack:",
  repoOnRequest: "code shared on request",
  featuredTags: { building: "building", shipped: "shipped" },
  tabNav: { next: "next:", back: "← back:", arrow: "→" },
  nowPlaying: {
    label: "On repeat this week",
    windowTitle: "rodrigo — zsh",
    prompt: {
      user: "rodrigo@site",
      path: "~ %",
      command: "now-playing --week",
    },
    note: "♪",
    separator: " — ",
    listen: "listen ↗",
  },
};
