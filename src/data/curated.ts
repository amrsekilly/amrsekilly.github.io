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
  ama: "https://github.com/amrsekilly/AMA",
  amaVideoRequests: "https://github.com/amrsekilly/AMA/issues/1",
  amaPortfolioReviews: "https://github.com/amrsekilly/AMA/issues/2",
  amaNewIssue: "https://github.com/amrsekilly/AMA/issues/new/choose",
  footprintUrl: "https://amrsekilly.com/amrsekilly/",
  instagram: "https://instagram.com/amrsekilly",
};

export const FEATURED_PROJECTS: FeaturedProject[] = [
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
        name: "MacBook Pro 16\" (M1 Pro)",
        detail: "Primary work machine—powerful enough for large monorepos and effortless on battery.",
        badge: "2022 post",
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
    title: "Diving & Underwater Videography",
    subtitle: "Off-screen kit in Dahab — ready to fill with your exact gear list",
    items: [
      {
        name: "Training Milestone",
        detail: "Working toward PADI Divemaster certification in the Red Sea.",
      },
      {
        name: "Camera & Housing",
        detail: "Add your underwater camera, housing, lights, or filters here anytime.",
        badge: "Editable slot",
      },
      {
        name: "Dive Computer & Kit",
        detail: "Add your BCD, regulator, fins, and dive computer details here anytime.",
        badge: "Editable slot",
      },
    ],
  },
];

export interface DivingGallerySlot {
  title: string;
  location: string;
  caption: string;
  badge: string;
}

export const DIVING_GALLERY_SLOTS: DivingGallerySlot[] = [
  {
    title: "Blue Hole & Arch",
    location: "Dahab, South Sinai",
    caption: "Drop a 16:9 underwater still or YouTube reel embed here anytime.",
    badge: "Media Slot 01",
  },
  {
    title: "The Canyon",
    location: "Dahab, South Sinai",
    caption: "Light shafts filtering through coral fissures along the Red Sea wall.",
    badge: "Media Slot 02",
  },
  {
    title: "Eel Garden & Reef Drift",
    location: "Dahab, South Sinai",
    caption: "Calm morning dives and wide-angle reef videography practice.",
    badge: "Media Slot 03",
  },
];
