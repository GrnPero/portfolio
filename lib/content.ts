/** One project card, shared by Featured, Past work and Coming soon. */
export type Project = {
  /** Tab id and anchor. */
  slug: string;
  name: string;
  /** Tab subtitle, such as "Healthcare · AI"; required on featured projects. */
  category?: string;
  /** The one-line description. */
  hook: string;
  /** Featured only, at most 3. */
  bullets?: string[];
  /** Main technologies only (1–5), official names such as "Next.js" and "PostgreSQL". */
  stack: string[];
  /** Public repo link; unset means private (featured shows "code on request", past work shows no link). */
  repo?: string;
  /** Optional 16:9 slot; without it the card has no media panel. `src` is an image path, or a YouTube video id for a demo. */
  media?: { kind: "image" | "youtube"; src: string; alt: string };
  status: ProjectStatus;
};

/** Where a project stands; `statusLabels` holds the text shown for each. */
export type ProjectStatus =
  "shipped" | "building" | "soon" | "offline" | "retired";

/** A project in the Featured tabs: it needs a category for its tab. */
export type FeaturedProject = Project & { category: string };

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
export type ProjectListKey = "featured" | "past" | "comingSoon";

/** The lists besides Featured: tabs without bullets, and a muted status label. */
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

/** One piece of the hero lead: plain text, or words that get the glow (tech names and the experience facts). */
export type LeadPart = string | { tech: string };

/**
 * Flattens a lead into plain text, for llms.txt and other places the glow doesn't apply.
 *
 * @param lead - The lead's parts.
 * @returns The lead as one string.
 */
export function leadText(lead: LeadPart[]): string {
  return lead
    .map((part) => (typeof part === "string" ? part : part.tech))
    .join("");
}

/** The outbound links: profiles, email, the resume and the site's source. */
export type LinkKey = "github" | "linkedin" | "email" | "resume" | "source";

/** The links that have on-page text: everything but the site's source, which only llms.txt lists. */
export type NavLinkKey = Exclude<LinkKey, "source">;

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
  /** The header's `~/rodrigo_` link home: prefix in a1, cursor in a2. */
  wordmark: { prefix: string; name: string; cursor: string };
  status: string;
  /** The hero copy under the name. */
  hero: {
    /** The intro paragraph; each `{ tech }` part gets the bold glow. */
    lead: LeadPart[];
    /** The muted line under the lead, before the About link. */
    summary: string;
    /** The link that ends the muted line. */
    aboutLink: { label: string; href: string };
    /** The core stack list's accessible name. */
    stackLabel: string;
    /** Core stack: each item glows, and the lead's tech names come from it. */
    stack: string[];
  };
  links: Record<LinkKey, string>;
  /** Link text; external links end in ↗. */
  linkLabels: Record<NavLinkKey, string>;
  footer: {
    /** Name after the © and the build year. */
    owner: string;
    builtWith: string;
  };
  /** The header nav: the About page, then the outbound links in order. */
  nav: { about: { label: string; href: string }; links: NavLinkKey[] };
  sectionLabels: Record<ProjectListKey, string>;
  /** The text for each status: the a1 badge on featured projects, a muted label elsewhere. */
  statusLabels: Record<ProjectStatus, string>;
  /** Shown in a featured panel in place of the repo link when the repo is private. */
  repoOnRequest: string;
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
    /** Heading for the About copy. */
    aboutHeading: string;
    linksHeading: string;
    /** Link name for the About page. */
    aboutName: string;
    /** Prefix for a featured project's demo link. */
    demoLabel: string;
    /** Prefix for a project's stack line. */
    stackLabel: string;
    /** Prefix for the open-to-work status line. */
    statusLabel: string;
    /** The site's own link. */
    site: string;
    /** Plain link names: the page's labels carry ↗, which reads as noise in Markdown. */
    linkNames: Record<LinkKey, string>;
  };
  /** The About page: its metadata and copy. */
  about: {
    /** The page's `<h1>`. */
    heading: string;
    /** The `<title>` and Open Graph title. */
    title: string;
    /** The meta and Open Graph description. */
    description: string;
    /** The first paragraph, set at lead size. */
    lead: string;
    /** The paragraphs after it. */
    body: string[];
    /** The closing paragraph, muted; it points at the egg picker. */
    note: string;
  };
  featured: FeaturedProject[];
} & Record<ListSectionKey, Project[]>;

/** Intake Desk, the AI patient-intake demo. Its repo is private. */
const intakeDesk: FeaturedProject = {
  slug: "intake-desk",
  name: "Intake Desk",
  category: "Healthcare · AI",
  hook: "Turns messy patient intake forms into reviewed, structured data with AI extraction, human review and automated accuracy tests. Synthetic data, HIPAA-style practices.",
  bullets: [
    "Signed partner webhooks; identifiers stripped before any model call, with cost and latency logged per call",
    "Uncertain or urgent extractions go to a reviewer, who sees the evidence and saves corrections as a diff",
    "A CI eval gate fails any PR that lowers field accuracy or misses an urgent case",
  ],
  stack: ["Laravel", "React", "PostgreSQL", "Redis", "Claude API"],
  media: {
    kind: "youtube",
    src: "6D6JhiYlROc",
    alt: "Intake Desk demo: an intake from webhook to review, a worse prompt failing the eval gate, and what happens after approval",
  },
  status: "shipped",
};

/** MyAdventureLog, the first mobile app. */
const myAdventureLog: Project = {
  slug: "myadventurelog",
  name: "MyAdventureLog",
  hook: "My first mobile app. Shipped to Google Play, since retired.",
  stack: ["Java", "Android", "Laravel", "MySQL"],
  status: "retired",
};

/** VentSpace, the AI venting app, now offline. */
const ventSpace: Project = {
  slug: "ventspace",
  name: "VentSpace",
  hook: "Write what's on your mind and get one AI reply. Vents are never stored.",
  stack: ["React", "TypeScript", "Firebase", "OpenAI API"],
  status: "offline",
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
  /** The command the reset button "runs". */
  resetCommand: string;
  /** The reset button; disabled when nothing is saved. */
  reset: string;
  /** Starts the status comment while nothing is saved, before the OS scheme. */
  followingSystem: string;
  /** Between the OS scheme and the theme it maps to. */
  arrow: string;
  /** How each OS colour scheme reads in the status comment. */
  schemeLabels: { dark: string; light: string };
  /** Starts the status comment when a theme is saved, before its label. */
  saved: string;
  /** Ends the status comment when a theme is saved. */
  savedNote: string;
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
  resetCommand: "theme --reset",
  reset: "[ reset to system ]",
  followingSystem: "# following your system:",
  arrow: "→",
  schemeLabels: { dark: "dark", light: "light" },
  saved: "# saved:",
  savedNote: "(sticks until you reset)",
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
      alt: "Rodrigo Alvarez Cobarruvias's portfolio: his name in large bold type above the intro, with Laravel, React and TypeScript glowing, his open-to-work status and his core stack.",
    },
  },
  wordmark: { prefix: "~/", name: "rodrigo", cursor: "_" },
  status: "open to full-time roles",
  hero: {
    lead: [
      "A full-stack engineer building with ",
      { tech: "Laravel" },
      ", ",
      { tech: "React" },
      " and ",
      { tech: "TypeScript" },
      ". I build APIs, webhooks, web apps and React Native mobile apps, with ",
      { tech: "~3 years" },
      " across ",
      { tech: "mortgage lending" },
      ", ",
      { tech: "healthcare" },
      " and ",
      { tech: "real estate" },
      ".",
    ],
    summary:
      "I learned Laravel reading the docs on my breaks at a UPS warehouse, and I've been shipping ever since.",
    aboutLink: { label: "more about me →", href: "/about" },
    stackLabel: "Core stack",
    stack: ["Laravel", "React", "React Native", "TypeScript", "PostgreSQL"],
  },
  about: {
    heading: "About",
    title: "About — Rodrigo Alvarez Cobarruvias",
    description:
      "Rodrigo Alvarez Cobarruvias studied Computer Systems at CSUSB, learned Laravel at a UPS warehouse and has spent about 3 years building full-stack apps.",
    lead: "I studied Computer Systems at CSUSB and got into Laravel in 2020 through side projects. I was working at a UPS warehouse at the time, and I learned it by reading the docs during downtime. That turned into my first job as a backend API developer.",
    body: [
      "Since then I've spent ~3 years building full-stack Laravel apps: APIs, webhooks, React and Livewire front ends, and a React Native app for surgical staff that ran on kiosk tablets. Along the way I got a little obsessed with ports and migrations.",
      "I love building, reading documentation and trying new things. I'm a Laravel fanboy at heart. Back in 2021, before my first dev job, I sent a PR to the Laravel docs. Taylor Otwell closed it with \"I'm not sure all this context is necessary.\" Fair. I'm framing it.",
      "Outside of code, I play guitar, produce in REAPER and I'm working toward my own metalcore EP. I also fish Southern California piers (Long Beach, San Pedro, Santa Monica) with my girlfriend, and I cook what I catch.",
    ],
    note: "Every theme on this site except light is one of my favorite albums. Crack an egg below to try one.",
  },
  featured: [intakeDesk],
  past: [ventSpace, myAdventureLog],
  comingSoon: [],
  links: {
    github: "https://github.com/GrnPero",
    linkedin: "https://www.linkedin.com/in/rodrigo-alvarez-722220123/",
    email: "mailto:r.alvarezcobarruvias@gmail.com",
    resume: "/resume.pdf",
    source: "https://github.com/GrnPero/portfolio",
  },
  linkLabels: {
    github: "github ↗",
    linkedin: "linkedin ↗",
    email: "email me",
    resume: "resume ↗",
  },
  footer: {
    owner: "rodrigo",
    builtWith: "built with Next.js",
  },
  nav: {
    about: { label: "about", href: "/about" },
    links: ["github", "linkedin", "resume"],
  },
  llms: {
    stackHeading: "Stack",
    aboutHeading: "About",
    linksHeading: "Links",
    aboutName: "About",
    demoLabel: "demo:",
    stackLabel: "stack:",
    statusLabel: "status:",
    site: "Website",
    linkNames: {
      github: "GitHub",
      linkedin: "LinkedIn",
      email: "Email",
      resume: "Resume",
      source: "Site source",
    },
  },
  sectionLabels: {
    featured: "Featured projects",
    past: "Past work",
    comingSoon: "Coming soon",
  },
  statusLabels: {
    shipped: "shipped",
    building: "building",
    soon: "soon",
    offline: "offline",
    retired: "retired",
  },
  repoOnRequest: "code on request",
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
