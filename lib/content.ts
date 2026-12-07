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
  media?: { kind: "image" | "video"; src: string; alt: string };
  status: "building" | "shipped" | "soon" | "archived";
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

/** Everything the page says, typed so a missing field fails the build. */
export type Content = {
  name: string;
  /** The header's `~/rodrigo_` link: prefix in a1, cursor in a2. */
  wordmark: { prefix: string; name: string; cursor: string };
  /** Letters drawn by the seven-segment name. */
  segmentName: string;
  status: string;
  links: { github: string; linkedin: string; email: string };
  nav: { projects: string; about: string };
  sectionLabels: Record<ProjectListKey, string>;
} & Record<ProjectListKey, Project[]>;

/** Halibut, the job search helper being built now. */
const halibut: Project = {
  slug: "halibut",
  name: "Halibut",
  hook: "Personal job search helper: JSearch, Larajobs and Gmail alerts in one feed, matched against the resume.",
  stack: ["Next.js", "TypeScript"],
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

/** All copy and data for the site, read at build time and baked into the static HTML. */
export const content: Content = {
  name: "Rodrigo Alvarez Cobarruvias",
  wordmark: { prefix: "~/", name: "rodrigo", cursor: "_" },
  segmentName: "rOdrIGO",
  status: "open to full-time roles",
  featured: [],
  comingSoon: [halibut],
  archive: [myAdventureLog],
  links: {
    github: "https://github.com/GrnPero",
    linkedin: "https://www.linkedin.com/in/rodrigo-alvarez-722220123/",
    email: "mailto:r.alvarezcobarruvias@gmail.com",
  },
  nav: { projects: "projects", about: "about" },
  sectionLabels: {
    featured: "Featured projects",
    comingSoon: "Coming soon",
    archive: "Archive",
  },
};
