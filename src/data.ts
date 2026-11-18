/** live: a public site you can open · offline tool: installs and runs locally · archived: no longer maintained. */
export type ProjectState = 'live' | 'offline tool' | 'archived';

export interface CaseStudy {
  problem: string;
  approach: string;
  result: string;
  /** What it does not do, left standing (the ice-press raise). */
  limits: string;
  /** Ahmad's role; omitted until confirmed, never guessed. */
  role?: string;
}

export interface Project {
  id: string | number;
  /** URL-safe id for the proof's address (#work/<slug>). */
  slug: string;
  title: string;
  description: string;
  year: string;
  state: ProjectState;
  /** One fact the project's scene sets in type: a number or a mechanism, never a made-up metric. */
  keyFact: string;
  tags: string[];
  repo?: string;
  demo?: string;
  image?: string;
  caseStudy: CaseStudy;
}

export interface Skill {
  name: string;
  icon: string;
  color: string;
}

export interface SkillGroup {
  domain: string;
  items: Skill[];
}

export interface ExperienceItem {
  period: string;
  title: string;
  org?: string;
  description: string;
  tags: string[];
}

export interface EducationItem {
  period: string;
  title: string;
  org: string;
  description: string;
}

export interface AchievementItem {
  year: string;
  title: string;
  description: string;
}

export interface PersonalInfo {
  name: string;
  /** Short handle, used where the name would be too long (the 3D still life). */
  handle: string;
  role: string;
  bio: string;
  /** Short line under the hero actions, e.g. study status or availability. */
  status: string;
  location: string;
  socials: {
    github: string;
    email: string;
    whatsapp?: string;
  };
  skills: SkillGroup[];
  formspreeId: string;
}

export const personalInfo: PersonalInfo = {
  name: "Ahmad Syahmi",
  handle: "miiidev",
  role: "Software & AI Developer",
  bio: "I build AI-powered and security-focused applications, focusing on machine learning, computer vision, and real-time systems that solve practical problems.",
  status: "CS @ IIUM · graduating 2030",
  location: "Malaysia",
  socials: {
    github: "https://github.com/miiidev",
    email: "ahmad.syahmi3211@gmail.com",
    whatsapp: "https://wa.me/60104246750",
  },
  skills: [
    {
      domain: "AI/ML & Data",
      items: [
        { name: "Python", icon: "python", color: "#3776AB" },
        { name: "PyTorch", icon: "pytorch", color: "#EE4C2C" },
      ],
    },
    {
      domain: "Frontend",
      items: [
        { name: "React", icon: "react", color: "#61DAFB" },
        { name: "TypeScript", icon: "typescript", color: "#3178C6" },
        { name: "Tailwind CSS", icon: "tailwindcss", color: "#10B981" },
        { name: "Next.js", icon: "nextdotjs", color: "#FFFFFF" },
        { name: "Framer Motion", icon: "framer", color: "#EF0076" },
      ],
    },
    {
      domain: "Tools & Backend",
      items: [
        { name: "Node.js", icon: "nodedotjs", color: "#5FA04E" },
        { name: "Git", icon: "git", color: "#F05032" },
        { name: "Vite", icon: "vite", color: "#646CFF" },
      ],
    },
  ],
  formspreeId: "mnjkyepw",
};

export const experience: ExperienceItem[] = [
  {
    period: "August 2026 - September 2026",
    title: "Programming Tutor",
    description: "Teaching Java to one-on-one to beginners, which keeps my fundamentals sharp and my communication clear.",
    tags: ["Java"],
  },
];

export const education: EducationItem[] = [
  {
    period: "Now",
    title: "Bachelor in Computer Science",
    org: "International Islamic University Malaysia, IIUM Gombak",
    description: "",
  },
  {
    period: "Jul 2025 - Jun 2026",
    title: "Foundation in Computer Science",
    org: "Centre for Foundation Studies, IIUM",
    description: "• 4.00 CGPA",
  },
  {
    period: "2020 - 2024",
    title: "Secondary School",
    org: "SMK Bandar Tasik Puteri",
    description: "• 9A SPM",
  },
];

export const achievements: AchievementItem[] = [
  {
    year: "2023",
    title: "3rd Place, Pertandingan Pembangunan Aplikasi Android",
    description: "My team built an Android app, CourseFit, an app that helps student to discover their career pathways through questionnaire and placed 3rd in a state-level competition.",
  },
];

export const githubFallback = {
  publicRepos: 24,
  topLanguages: ["Python", "TypeScript", "JavaScript"],
  lastPush: null,
};

/*
 * Case studies DRAFTED on 2026-11-18 from each project's GitHub README (facts stated there only).
 * To review: problem/approach/result wording, add `role`, and any real result numbers.
 */
export const projects: Project[] = [
  {
    id: 1,
    slug: "autoteambuild",
    title: "autoteambuild",
    description: "Pokémon VGC team builder with RL-powered optimization.",
    year: "2026",
    state: "live",
    keyFact: "MaskablePPO agent on a Gymnasium environment",
    tags: ["React", "Tailwind", "Python", "TypeScript"],
    repo: "https://github.com/miiidev/autoteambuild",
    demo: "https://autoteambuild.my",
    image: "/assets/projects/autoteambuild.webp",
    caseStudy: {
      problem: "Building a competitive VGC team means weighing hundreds of species and matchups against a metagame that keeps shifting.",
      approach: "A React and TypeScript front end with an optimizer, evaluator and advisor, backed by a FastAPI optimization endpoint that trains a reinforcement-learning agent (MaskablePPO) on a custom Gymnasium environment.",
      result: "A live team builder that draws on current usage stats from the Champions Battle Data API.",
      limits: "Suggestions follow the usage stats it fetches from the Champions Battle Data API, so they are only as current as that data.",
    },
  },
  {
    id: 2,
    slug: "rikugan",
    title: "rikugan",
    description: "Local, offline deepfake video detection tool.",
    year: "2026",
    state: "offline tool",
    keyFact: "3 independent forensic signals",
    tags: ["React", "Tailwind", "Python", "TypeScript", "PyTorch"],
    repo: "https://github.com/miiidev/rikugan",
    image: "/assets/projects/rikugan.webp",
    caseStudy: {
      problem: "Checking a video for manipulation usually means uploading it and trusting a score nobody explains.",
      approach: "Runs locally, with no cloud upload. An EfficientNet-V2 classifier with Grad-CAM heatmaps and per-region scoring across six facial zones, forensic artifact checks (skin texture, face-swap seams, highlights, noise) and rPPG pulse analysis are fused into one weighted score.",
      result: "A pip-installable tool that produces heatmap overlays, per-region breakdowns and a PDF report, with every signal and threshold disclosed.",
      limits: "Needs a one-time model-weights download. Videos up to 3 minutes and 500 MB. No single signal is definitive; the score reflects agreement between them.",
    },
  },
  {
    id: 3,
    slug: "lawcator",
    title: "LAWCATOR",
    description: "A lightweight static web application for discovering lawyers and law firms in Malaysia.",
    year: "2026",
    state: "live",
    keyFact: "Fuzzy search and a map, no backend",
    tags: ["JavaScript", "HTML", "CSS"],
    repo: "https://github.com/miiidev/LAWCATOR",
    demo: "https://lawcator.vercel.app",
    image: "/assets/projects/lawcator.webp",
    caseStudy: {
      problem: "Discovering lawyers and law firms in Malaysia by name, firm, speciality or location, in one place.",
      approach: "A static site that loads JSON datasets in the browser, with Fuse.js fuzzy search and an interactive map of lawyers and firms.",
      result: "Searchable lawyer profiles and firm listings that host anywhere static, deployed on Vercel.",
      limits: "Listings are only as current as the bundled JSON data; there is no backend to update them.",
    },
  },
];
