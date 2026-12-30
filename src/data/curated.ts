export interface FeaturedProduct {
  name: string;
  slug: string;
  badge: string;
  tagline: string;
  description: string;
  url: string;
  primaryCtaLabel: string;
  secondaryLinks: { label: string; url: string }[];
  applicationCategory: string;
  operatingSystem: string;
  keywords: string;
  highlights: string[];
  stack: string[];
  embedUrl?: string;
  embedLabel?: string;
  embedLinkLabel?: string;
  embedLinkUrl?: string;
  previewImage?: string;
  previewImageAlt?: string;
  previewCaption?: string;
  previewLinkLabel?: string;
  previewBadges?: string[];
}

export interface FeaturedProject {
  name: string;
  repo: string;
  tagline: string;
  url: string;
  category: "AI Workflows" | "Open Source" | "Community" | "Tooling";
  language: string;
  languageColor: string;
  highlight?: string;
}

export const SITE_META = {
  name: "Amr Elsekilly",
  handle: "amrsekilly",
  role: "Engineering Manager at Procore Technologies",
  location: "Dahab, South Sinai, Egypt",
  email: "github@amrsekilly.com",
  github: "https://github.com/amrsekilly",
  linkedin: "https://www.linkedin.com/in/amrsekilly/",
  youtube: "https://www.youtube.com/@AmrSekilly",
  nodtab: "https://nodtab.com/@amrsekilly",
  ama: "https://github.com/amrsekilly/AMA",
  amaVideoRequests: "https://github.com/amrsekilly/AMA/issues/1",
  amaPortfolioReviews: "https://github.com/amrsekilly/AMA/issues/2",
  amaNewIssue: "https://github.com/amrsekilly/AMA/issues/new/choose",
  footprintUrl: "https://amrsekilly.com/amrsekilly/",
  instagram: "https://instagram.com/amrsekilly",
};

export const FEATURED_PRODUCTS: FeaturedProduct[] = [
  {
    name: "Turing Chain (TRNG)",
    slug: "turing-chain",
    badge: "Open Source · L1 Crypto",
    tagline: "Sound money for the autonomous AI economy.",
    description:
      "A fair-launch sovereign Layer-1 cryptocurrency with a 0% pre-mine and an immutable 21,000,000 TRNG hard cap. Sub-second decoupled BFT finalizes blocks while 100% of new coin issuance rewards verifiable open-weight AI inference — complete with protocol-enforced Native Agent Accounts, durable redb storage, authenticated TCP P2P sync, and a live web explorer.",
    url: "https://turingchain.org",
    primaryCtaLabel: "Visit turingchain.org",
    secondaryLinks: [
      { label: "Live Explorer", url: "https://turingchain.org/explorer.html" },
      { label: "GitHub Repo", url: "https://github.com/amrsekilly/turing-chain" },
      {
        label: "Whitepaper",
        url: "https://github.com/amrsekilly/turing-chain/blob/main/WHITEPAPER.md",
      },
    ],
    applicationCategory: "FinanceApplication",
    operatingSystem: "Linux, macOS, Docker, Web",
    keywords:
      "turing chain trng cryptocurrency ai compute native agent accounts rust bft wasmtime blood redb",
    highlights: [
      "0% Pre-Mine · 21M TRNG Hard Cap",
      "Decoupled BFT + Verifiable AI Compute",
      "Native Agent Accounts & Kill-Switch",
      "10 Rust Crates + Live Web Explorer",
    ],
    stack: [
      "Rust",
      "Ed25519 / BLAKE3",
      "Wasmtime",
      "Blood SDK",
      "redb",
      "Tokio P2P",
      "Docker",
    ],
  },
  {
    name: "NodTab",
    slug: "nodtab",
    badge: "Live Product",
    tagline: "Don't post. Just nod the tab.",
    description:
      "A zero-typing social network and Chrome extension for curators. Follow people with great taste and see only the YouTube videos, Medium stories, and articles they genuinely love — shared in one click, with an optional Smart New Tab grid, RSS feeds, and mobile sharing.",
    url: "https://nodtab.com",
    primaryCtaLabel: "Visit nodtab.com",
    secondaryLinks: [
      { label: "My Curated Feed", url: "https://nodtab.com/@amrsekilly" },
      {
        label: "Chrome Extension",
        url: "https://chromewebstore.google.com/detail/kenfjpgioeehkccbpbcpgcphhamahmkc",
      },
    ],
    applicationCategory: "SocialNetworkingApplication",
    operatingSystem: "Web, Chrome",
    keywords: "nodtab curated feed chrome extension social bookmarking rss",
    embedUrl: "https://nodtab.com/embed/@amrsekilly",
    embedLabel: "Live curated feed",
    embedLinkLabel: "nodtab.com/@amrsekilly",
    embedLinkUrl: "https://nodtab.com/@amrsekilly",
    highlights: [
      "1-Click Chrome & YouTube Nodding",
      "For You Unseen Feed Algorithm",
      "Smart New Tab Bento Grid",
      "Zero-JS Embeds & Open RSS",
    ],
    stack: [
      "Cloudflare Workers",
      "D1 SQLite",
      "Workers AI",
      "React",
      "TypeScript",
      "Chrome MV3",
    ],
  },
  {
    name: "Nomads Horizons",
    slug: "nomads-horizons",
    badge: "Live Product · PWA",
    tagline: "Curated Dahab adventures with trusted local guides.",
    description:
      "A multilingual booking platform and installable PWA connecting travelers in Dahab, Egypt with vetted local diving, hiking, safari, and yoga guides — featuring instant guest checkout, 7 localized languages (including Arabic RTL), offline caching, Web Push booking alerts, and a Payload CMS operations dashboard.",
    url: "https://nomadshorizons.com",
    primaryCtaLabel: "Visit nomadshorizons.com",
    secondaryLinks: [
      { label: "Explore Activities", url: "https://nomadshorizons.com/en/activities" },
      { label: "Local Guides", url: "https://nomadshorizons.com/en/hosts" },
    ],
    applicationCategory: "TravelApplication",
    operatingSystem: "Web, iOS PWA, Android PWA",
    keywords:
      "nomads horizons dahab activities diving hiking safari yoga booking pwa payload nextjs",
    highlights: [
      "7 Languages (incl. Arabic RTL) & 3 Currencies",
      "Installable PWA + Offline Caching & Web Push",
      "Frictionless Guest Booking (Cash & InstaPay)",
      "Payload CMS Admin, R2 Media & Auto-Watermarking",
    ],
    stack: [
      "Next.js 16",
      "Payload CMS",
      "React 19",
      "TypeScript",
      "PostgreSQL (Neon)",
      "Cloudflare R2",
      "next-intl",
      "Web Push",
    ],
    previewImage: "/images/projects/nomads-horizons.jpg",
    previewImageAlt: "Nomads Horizons — Find Your Next Adventure in Dahab, Egypt",
    previewCaption: "Installable PWA · 7 languages",
    previewLinkLabel: "nomadshorizons.com",
    previewBadges: ["7 Locales + RTL", "USD · EUR · EGP", "Offline PWA", "Web Push Alerts"],
  },
];

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    name: "turing-chain",
    repo: "turing-chain",
    tagline:
      "Fair-launch sovereign L1 cryptocurrency (TRNG) for verifiable open-weight AI compute and Native Agent Accounts with protocol-enforced spending guardrails.",
    url: "https://github.com/amrsekilly/turing-chain",
    category: "AI Workflows",
    language: "Rust",
    languageColor: "#dea584",
    highlight: "New · v0.3",
  },
  {
    name: "skills",
    repo: "skills",
    tagline:
      "Reusable AI agent skills and workflows designed to make modern software engineering teams faster and more consistent.",
    url: "https://github.com/amrsekilly/skills",
    category: "AI Workflows",
    language: "Markdown",
    languageColor: "#083fa1",
    highlight: "Active Focus",
  },
  {
    name: "33-js-concepts",
    repo: "33-js-concepts",
    tagline:
      "Arabic guide covering 33 foundational JavaScript concepts every developer should understand deeply.",
    url: "https://github.com/amrsekilly/33-js-concepts",
    category: "Community",
    language: "JavaScript",
    languageColor: "#f1e05a",
  },
  {
    name: "amr-elsekilly-resume-template",
    repo: "amr-elsekilly-resume-template",
    tagline:
      "Free, ATS-friendly LaTeX resume template built as a giveaway for the YouTube developer community.",
    url: "https://github.com/amrsekilly/amr-elsekilly-resume-template",
    category: "Community",
    language: "TeX",
    languageColor: "#3D6117",
  },
  {
    name: "dotfiles",
    repo: "dotfiles",
    tagline:
      "Generalized macOS developer setup: Zsh/Bash profiles, Ghostty, Starship (Catppuccin Mocha), Brewfile, Node LTS via nvm, and a companion AI skill.",
    url: "https://github.com/amrsekilly/dotfiles",
    category: "Tooling",
    language: "Shell",
    languageColor: "#89e051",
  },
  {
    name: "unix-bash-course",
    repo: "unix-bash-course",
    tagline:
      "Hands-on introduction to Unix fundamentals and Bash scripting with practical terminal examples.",
    url: "https://amrsekilly.com/unix-bash-course/",
    category: "Community",
    language: "Shell",
    languageColor: "#89e051",
  },
  {
    name: "react-fancy-loader",
    repo: "react-fancy-loader",
    tagline:
      "Lightweight set of fancy loading indicators for React applications packaged as tree-shakable ESM.",
    url: "https://github.com/amrsekilly/react-fancy-loader",
    category: "Open Source",
    language: "CSS",
    languageColor: "#663399",
  },
];

export interface ResourceItem {
  title: string;
  description: string;
  href: string;
  tag: string;
  meta: string;
}

export const RESOURCES: ResourceItem[] = [
  {
    title: "Developer LaTeX Resume Template",
    description:
      "Clean, single-column ATS-friendly LaTeX template used across my resume review videos on YouTube.",
    href: "https://github.com/amrsekilly/amr-elsekilly-resume-template",
    tag: "Template",
    meta: "Free · TeX",
  },
  {
    title: "33 JS Concepts (Arabic)",
    description:
      "Comprehensive Arabic translation and curated reading guide to 33 essential JavaScript concepts.",
    href: "https://github.com/amrsekilly/33-js-concepts",
    tag: "Guide",
    meta: "Arabic · 139+ ★",
  },
  {
    title: "Unix & Bash Course",
    description:
      "Practical guide covering filesystem navigation, piping, scripting, and everyday terminal fluency.",
    href: "https://amrsekilly.com/unix-bash-course/",
    tag: "Course",
    meta: "Free · Self-paced",
  },
  {
    title: "macOS Developer Dotfiles",
    description:
      "Bootstrap script for Zsh, Ghostty, Starship, Homebrew, nvm Node LTS, and AI CLI tooling on a fresh Mac.",
    href: "https://github.com/amrsekilly/dotfiles",
    tag: "Tooling",
    meta: "macOS · Shell",
  },
  {
    title: "Reusable AI Agent Skills",
    description:
      "Practical agent skills and engineering workflow patterns for modern software development.",
    href: "https://github.com/amrsekilly/skills",
    tag: "AI Workflows",
    meta: "Open Source",
  },
  {
    title: "Portfolio Review & AMA",
    description:
      "Submit your portfolio for feedback or vote on upcoming video topics via GitHub issues.",
    href: "https://github.com/amrsekilly/AMA",
    tag: "Mentorship",
    meta: "Async · Community",
  },
];

export interface UsesCategory {
  id?: string;
  accent?: "orange" | "ocean";
  title: string;
  subtitle: string;
  items: {
    name: string;
    detail: string;
    url?: string;
    badge?: string;
  }[];
}

export const USES_CATEGORIES: UsesCategory[] = [
  {
    title: "Terminal & Shell",
    subtitle: "Seeded from my dotfiles repository",
    items: [
      {
        name: "Ghostty",
        detail: "Fast, GPU-accelerated native terminal configured cleanly via dotfiles.",
        url: "https://github.com/amrsekilly/dotfiles",
      },
      {
        name: "Starship Prompt",
        detail: "Minimal prompt styled with Catppuccin Mocha and JetBrainsMono Nerd Font.",
        url: "https://starship.rs/",
      },
      {
        name: "Zsh + Oh My Zsh",
        detail: "Portable shell profiles with Apple Silicon & Intel Homebrew auto-detection.",
        url: "https://github.com/amrsekilly/dotfiles",
      },
      {
        name: "tmux & Homebrew",
        detail: "Session management and reproducible CLI tooling via Brewfile + nvm Node LTS.",
      },
    ],
  },
  {
    title: "AI & Engineering Workflows",
    subtitle: "Practical tools I use daily for building and leading",
    items: [
      {
        name: "amrsekilly/skills",
        detail: "My open-source collection of reusable AI agent skills and workflow templates.",
        url: "https://github.com/amrsekilly/skills",
      },
      {
        name: "Claude Code & Gemini CLI",
        detail: "Terminal-first AI coding agents included in my dotfiles extras bootstrap.",
      },
      {
        name: "GitHub CLI & Actions",
        detail: "Automated profile metrics, content syncing, and static site deployments.",
      },
      {
        name: "Astro + MDX + Tailwind CSS",
        detail: "Powering this site—near-zero JavaScript by default with fast static output.",
      },
    ],
  },
  {
    title: "Workstation & Desk",
    subtitle: "Seeded from my My Desk Setup article — tweak anytime as gear changes",
    items: [
      {
        name: "MacBook Pro 14\" (M1 Pro)",
        detail: "Personal laptop (2021, 16 GB)—fast enough for large repos and effortless on battery wherever I travel.",
        badge: "Personal",
      },
      {
        name: "Samsung 34\" Curved Ultrawide",
        detail: "Single Quantum Dot ultrawide paired with Magnet for crisp window tiling.",
        badge: "2022 post",
      },
      {
        name: "IKEA JÄRVFJÄLLET Chair",
        detail: "Ergonomic seating that solved long-session back fatigue.",
        badge: "2022 post",
      },
      {
        name: "IKEA BEKANT Standing Desk",
        detail: "Dialed-in seated ergonomics with optional standing height adjustment.",
        badge: "2022 post",
      },
    ],
  },
  {
    id: "diving-gear",
    accent: "ocean",
    title: "Diving & Underwater Videography",
    subtitle: "My real Red Sea scuba & underwater filming kit in Dahab",
    items: [
      {
        name: "SCUBAPRO Seawing Nova & Jet Fins",
        detail:
          "Seawing Nova for relaxed reef dives and snorkeling; heavy-duty Jet Fins for Divemaster coursework, precision trim, and rescue missions.",
        badge: "Fins",
      },
      {
        name: "Tecline Wing & Backplate",
        detail:
          "Backplate and wing configuration for clean horizontal trim and modular stability across reef and deep wall dives.",
        badge: "Buoyancy",
      },
      {
        name: "Tecline Regulator",
        detail:
          "Primary Tecline regulator rig supporting Air 21% and Nitrox 29–32% profiles around Dahab and offshore Red Sea reefs.",
        badge: "Regulator",
      },
      {
        name: "xDEEP Radical Mask (Black)",
        detail:
          "Low-volume frameless black silicone mask built for a wide field of view and effortless clearing.",
        badge: "Mask",
      },
      {
        name: "Insta360 X5 & GoPro HERO10 Black",
        detail:
          "Dual underwater filming setup—360° storytelling with the Insta360 X5 alongside classic action footage on the GoPro HERO10 Black.",
        badge: "Cameras",
      },
      {
        name: "Rash Guard & Swim Shorts",
        detail:
          "Not a wetsuit fan—warm Red Sea waters mean a rash guard and swim shorts are my default exposure kit.",
        badge: "No Wetsuit",
      },
      {
        name: "Apple Watch + Oceanic+",
        detail:
          "Wrist dive computer logging 107+ Red Sea scuba dives with live depth and temperature telemetry synced to my logbook.",
        url: "/off-screen/",
        badge: "Dive Computer",
      },
      {
        name: "PADI Divemaster Track",
        detail:
          "6 PADI & EFR certifications earned (through Rescue & Deep Diver); Divemaster in progress at Orca Dive Dahab.",
        url: "/off-screen/#certifications",
        badge: "Milestone",
      },
    ],
  },
];

export interface DivingGallerySlot {
  id: string;
  image: string;
  alt: string;
  category: string;
  title: string;
  location: string;
  caption: string;
  spanClass: string;
  objectPosition: string;
}

export const DIVING_GALLERY_SLOTS: DivingGallerySlot[] = [
  {
    id: "shark-brothers-divers",
    image: "/images/off-screen/08-shark-brothers-divers.jpg",
    alt: "Oceanic whitetip shark gliding closely past two scuba divers beneath sunlit waves at Brothers Islands",
    category: "Shark Encounter",
    title: "Oceanic Whitetip at Brothers",
    location: "Brothers Islands, Red Sea",
    caption: "September 2024 BDE liveaboard—an oceanic whitetip cruising right above us in deep blue water. Shot by @karo.explorer.",
    spanClass: "lg:col-span-7",
    objectPosition: "50% 60%",
  },
  {
    id: "shark-brothers-closeup",
    image: "/images/off-screen/09-shark-brothers-closeup.jpg",
    alt: "Close-up of an oceanic whitetip shark showing its white-tipped pectoral and dorsal fins in electric blue water",
    category: "Shark Encounter",
    title: "Who's the Boss",
    location: "Brothers Islands, Red Sea",
    caption: "Iconic rounded white-tipped fins beneath shimmering Red Sea surface rays. Shot by @karo.explorer.",
    spanClass: "lg:col-span-5",
    objectPosition: "50% 58%",
  },
  {
    id: "shark-daedalus-diver",
    image: "/images/off-screen/10-shark-daedalus-diver.jpg",
    alt: "Scuba diver face-to-face with a shark in open blue water at Daedalus Reef",
    category: "Shark Encounter",
    title: "That Moment at Daedalus",
    location: "Daedalus Reef, Red Sea",
    caption: "Face-to-face along the isolated offshore drop-off during the BDE shark safari. Shot by @bykarimhany.",
    spanClass: "lg:col-span-4",
    objectPosition: "50% 46%",
  },
  {
    id: "red-sea-moonrise",
    image: "/images/off-screen/06-red-sea-moonrise.jpg",
    alt: "Full moon rising over dark Red Sea waves beneath a starry night sky in Dahab",
    category: "Night Sky",
    title: "Moonrise Over the Red Sea",
    location: "Dahab, South Sinai",
    caption: "A quiet night along the shoreline as the moon broke over the Gulf of Aqaba. Photo by @ahmedkapooo.",
    spanClass: "lg:col-span-4",
    objectPosition: "50% 52%",
  },
  {
    id: "blue-lagoon",
    image: "/images/off-screen/03-blue-lagoon.jpg",
    alt: "Crystal emerald-turquoise shallows reflecting dramatic sunrise clouds at Dahab Blue Lagoon",
    category: "Red Sea",
    title: "Blue Lagoon at First Light",
    location: "Blue Lagoon, Dahab",
    caption: "Glassy emerald shallows and morning cloud bands before the wind picks up.",
    spanClass: "lg:col-span-4",
    objectPosition: "50% 50%",
  },
  {
    id: "cave-dive",
    image: "/images/off-screen/01-cave-dive.jpg",
    alt: "Scuba diver emerging near a coral-covered cave overhang underwater in Dahab",
    category: "Underwater",
    title: "Under the Overhang",
    location: "Dahab Reefs, Red Sea",
    caption: "Exploring overhangs and practicing controlled buoyancy during training dives.",
    spanClass: "lg:col-span-5",
    objectPosition: "50% 38%",
  },
  {
    id: "reef-dive",
    image: "/images/off-screen/02-reef-dive.jpg",
    alt: "Scuba diver swimming over a vibrant Red Sea coral reef with rising bubbles and sunlight",
    category: "Underwater",
    title: "Natural Breath",
    location: "Dahab, Red Sea",
    caption: "Hanging weightless above the coral shelf—nothing else on the schedule.",
    spanClass: "lg:col-span-7",
    objectPosition: "50% 82%",
  },
  {
    id: "dahab-cliff",
    image: "/images/off-screen/04-dahab-cliff.jpg",
    alt: "Amr standing on a rocky coastal cliff overlooking the Red Sea shoreline in Dahab",
    category: "Coastline",
    title: "Above the Shoreline",
    location: "Dahab, South Sinai",
    caption: "Late afternoon ridge walk where the desert cliffs drop straight into the reef.",
    spanClass: "lg:col-span-6",
    objectPosition: "50% 50%",
  },
  {
    id: "sinai-camp",
    image: "/images/off-screen/07-sinai-camp.jpg",
    alt: "Desert camping setup with a blue tent, camp chairs, and car in front of South Sinai mountains",
    category: "Sinai",
    title: "Basecamp in the Mountains",
    location: "South Sinai, Egypt",
    caption: "Stepping completely offline—just granite peaks, camp coffee, and zero notifications.",
    spanClass: "lg:col-span-6",
    objectPosition: "50% 46%",
  },
];

export interface DiveCertification {
  id: string;
  shortLabel: string;
  title: string;
  agency: "PADI" | "EFR";
  category: string;
  dateLabel: string;
  shortDate: string;
  standardOrNote: string;
  editionTag?: string;
  diveCenter?: string;
  detail: string;
  tier: "blue" | "gold" | "efr";
}

export interface DiveCertificationInProgress {
  title: string;
  agency: "PADI";
  category: string;
  startedLabel: string;
  diveCenter: string;
  detail: string;
  status: string;
}

export const DIVE_CERTIFICATIONS: DiveCertification[] = [
  {
    id: "open-water",
    shortLabel: "OW",
    title: "Open Water Diver",
    agency: "PADI",
    category: "Core",
    dateLabel: "May 25, 2024",
    shortDate: "May '24",
    standardOrNote: "ISO 24801-2",
    detail: "Autonomous open water scuba certification—the foundation of my Red Sea diving journey.",
    tier: "blue",
  },
  {
    id: "advanced-open-water",
    shortLabel: "AOW",
    title: "Advanced Open Water Diver",
    agency: "PADI",
    category: "Core",
    dateLabel: "Jun 5, 2024",
    shortDate: "Jun '24",
    standardOrNote: "Adventure Dives",
    editionTag: "Shark Limited Ed.",
    detail: "Expanded underwater navigation, buoyancy control, and deeper reef diving experience.",
    tier: "blue",
  },
  {
    id: "enriched-air",
    shortLabel: "Nitrox",
    title: "Enriched Air (Nitrox) Diver",
    agency: "PADI",
    category: "Specialty",
    dateLabel: "Jun 6, 2024",
    shortDate: "Jun '24",
    standardOrNote: "Max 40% O₂ · ISO 11107",
    detail: "Enriched Air Nitrox gas analysis and no-decompression planning for longer bottom times.",
    tier: "blue",
  },
  {
    id: "efr-primary-secondary",
    shortLabel: "EFR",
    title: "EFR Primary & Secondary Care",
    agency: "EFR",
    category: "CPR & First Aid",
    dateLabel: "Aug 17, 2024",
    shortDate: "Aug '24",
    standardOrNote: "Adult CPR / 1st Aid",
    diveCenter: "Orca Dive Dahab",
    detail: "Emergency First Response life-saving primary care (CPR) and secondary first-aid training.",
    tier: "efr",
  },
  {
    id: "rescue-diver",
    shortLabel: "Rescue",
    title: "Rescue Diver",
    agency: "PADI",
    category: "Core Rescue",
    dateLabel: "Aug 22, 2024",
    shortDate: "Aug '24",
    standardOrNote: "Gold eCard",
    editionTag: "PADI 60th Ed.",
    diveCenter: "Orca Dive Dahab",
    detail: "Self-rescue, diver stress recognition, search patterns, and underwater emergency management.",
    tier: "gold",
  },
  {
    id: "deep-diver",
    shortLabel: "Deep",
    title: "Deep Diver",
    agency: "PADI",
    category: "Specialty",
    dateLabel: "Jun 30, 2025",
    shortDate: "Jun '25",
    standardOrNote: "Gold eCard · 40 m",
    diveCenter: "Orca Dive Dahab",
    detail: "Deep recreational diving procedures, gas management, and wall dives down to 40 meters.",
    tier: "gold",
  },
];

export const DIVE_CERTIFICATION_IN_PROGRESS: DiveCertificationInProgress = {
  title: "PADI Divemaster",
  agency: "PADI",
  category: "Pro / Leadership Track",
  startedLabel: "Started Jul 1, 2025",
  diveCenter: "Orca Dive Dahab, South Sinai",
  detail: "Active PADI Divemaster eLearning alongside reef guiding, dive supervision, and rescue workshops in Dahab.",
  status: "In Progress",
};

export interface LifeCard {
  id: string;
  title: string;
  badge: string;
  accent: "orange" | "ocean" | "warm";
  detail: string;
  thumbnail?: {
    src: string;
    alt: string;
  };
}

export const LIFE_SECTION = {
  eyebrow: "Beyond the Keyboard · Home & Family",
  title: "Life in Dahab",
  headline: "Home by the sea with Nola & Oreo",
  intro:
    "Away from engineering pods and terminals, I've built a slower, sunlit home in Dahab with my wife Nola and our curly black toy poodle, Oreo. Most days revolve around the Red Sea, coastal morning rides, desert trails, and enjoying life while trying to max out the game.",
  photo: {
    src: "/images/life/amr-nola-dahab.jpg",
    alt: "Amr and Nola smiling together along the calm Red Sea shoreline in Dahab with the Sinai mountains behind them",
    location: "Dahab, South Sinai",
    quote: "Grateful for this life.",
    caption: "Amr & Nola · Red Sea Shoreline",
  },
  places: ["Dahab", "Sinai Canyons", "Zanzibar", "Petra", "Siwa", "Fayoum"],
  cards: [
    {
      id: "amr-nola",
      title: "Amr & Nola",
      badge: "Family",
      accent: "orange",
      detail:
        "Life partners based in Dahab—coastal morning rides, backyard dinners under string lights, and chasing horizons from Zanzibar to Petra.",
    },
    {
      id: "oreo",
      title: "Oreo",
      badge: "Toy Poodle",
      accent: "warm",
      detail:
        "Our curly black poodle who joined the family in 2025—always first into the Red Sea, hiking Sinai trails, or napping on a garden kilim rug.",
      thumbnail: {
        src: "/images/life/oreo-garden.jpg",
        alt: "Oreo, a curly black toy poodle, resting beside a colorful woven kilim rug in a sunlit Dahab garden",
      },
    },
    {
      id: "diving-outdoors",
      title: "Diving & Outdoors",
      badge: "Red Sea",
      accent: "ocean",
      detail:
        "107+ Red Sea dives and PADI Divemaster training at Orca Dive Dahab, underwater filming, White & Colored Canyon hikes, and desert campfires.",
    },
    {
      id: "hobbies-rituals",
      title: "Travel & Slow Rituals",
      badge: "Hobbies",
      accent: "orange",
      detail:
        "Road trips across Egypt (Siwa, Fayoum, Alexandria), exploring Jordan & Zanzibar, dialing in espresso, painting, and hunting used bookshops.",
    },
  ] as LifeCard[],
};
