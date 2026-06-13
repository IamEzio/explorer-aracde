export type NpcId =
  | "welcome" | "the-boss" | "colleague" | "curator"
  | "inventor" | "professor" | "barista" | "mysterious-stranger" | "goblin";

export const NPC_IDS: NpcId[] = [
  "welcome", "the-boss", "colleague", "curator",
  "inventor", "professor", "barista", "mysterious-stranger", "goblin",
];

export type DialogueBubble = { text: string; choices?: { label: string; next: number }[] };

export type Npc = {
  id: NpcId;
  name: string;
  topic: string;
  sprite: string;          // filename in public/assets/characters/
  greeting: DialogueBubble[];
};

export type ResumeData = {
  name: string;
  headline: string;
  contact: { email: string; linkedin?: string; github?: string };
  experience: { company: string; role: string; period: string; bullets: string[] }[];
  education: { school: string; degree: string; period: string }[];
  awards: { title: string; year: string }[];
  pdfUrl: string;
};

export const CONTENT = {
  npcs: {
    welcome: {
      id: "welcome",
      name: "Guide",
      topic: "Tutorial",
      sprite: "npc-sage.png",
      greeting: [
        { text: "Welcome to my world! Use WASD or arrow keys to walk." },
        { text: "Press SPACE to talk to people. Press R any time for my resume." },
        { text: "Each villager has a story about me. Explore!" },
      ],
    },
    "the-boss": {
      id: "the-boss",
      name: "The Boss",
      topic: "Career",
      sprite: "npc-captain.png",
      greeting: [
        { text: "Anshuman Maurya. Software engineer, Bangalore." },
        { text: "Two years at Oracle Cloud Infrastructure as Member of Technical Staff." },
        { text: "Joined Trupeer.ai in May 2026 — building product video tooling." },
        { text: "Focus: cloud-native backends, identity & access, AI integrations." },
      ],
    },
    colleague: {
      id: "colleague", name: "Colleague", topic: "Project",
      sprite: "npc-miner.png",
      greeting: [
        { text: "His proudest ship at Oracle? OSA — OCI Security Assistant." },
        { text: "Automates dependency upgrades and security patches across OCI repos." },
        { text: "Detects upgrades, raises PRs, kicks off releases. 25–50% less manual work." },
        { text: "Won the OCI Platform Org Hackathon 2025 for it." },
      ],
    },
    curator: {
      id: "curator", name: "Curator", topic: "Awards",
      sprite: "npc-old-woman.png",
      greeting: [
        { text: "Five trophies on these shelves. Let me show you." },
        { text: "Gold Medal — Inter IIT Tech Meet 12.0 — gamifying rural planning." },
        { text: "Silver Medal — Inter IIT 11.0 — CloudPhysician Vital Extraction Challenge." },
        { text: "Prof. B.B. Bansal Memorial Gold Medal at IIT BHU." },
        { text: "Winner — OCI Platform Org Hackathon 2025. Runner-up — Dark Pattern Buster Hackathon." },
      ],
    },
    inventor: {
      id: "inventor", name: "Inventor", topic: "Side projects",
      sprite: "npc-kid.png",
      greeting: [
        { text: "Side projects? Let me think..." },
        { text: "DarkBuster: Chrome extension that flags 13 types of UI dark patterns." },
        { text: "Built on a multilingual transformer model. Runner-up at the India Ministry of Consumer Affairs hackathon." },
        { text: "Also Google Summer of Code twice — Oppia (2022) and Mathesar (2023)." },
      ],
    },
    professor: {
      id: "professor", name: "Professor", topic: "Education",
      sprite: "npc-woman.png",
      greeting: [
        { text: "Anshuman? IIT (BHU) Varanasi. B.Tech CSE." },
        { text: "Graduated June 2024. 9.52 GPA." },
        { text: "Also published in IEEE 2024 — a transformer tracker for satellite videos." },
      ],
    },
    barista: {
      id: "barista", name: "Barista", topic: "Personality & books",
      sprite: "npc-girl.png",
      greeting: [
        { text: "Anshuman's here most evenings. Always with a book." },
        { text: "Avid reader — fiction, tech, whatever's on the shelf." },
        { text: "[TODO Anshuman: drop your current reading list + a few all-time favorites here.]" },
      ],
    },
    "mysterious-stranger": {
      id: "mysterious-stranger", name: "???", topic: "Hint",
      sprite: "npc-hood.png",
      greeting: [
        { text: "You found the path out. Good." },
        { text: "What you seek is east — but the obvious door is a lie." },
        { text: "When the road won't go straight, look up. Mind the dead ends." },
      ],
    },
    goblin: {
      id: "goblin", name: "Procrastination Goblin", topic: "Boss",
      sprite: "goblin.png",
      greeting: [{ text: "You can fight me later. There's always... later." }],
    },
  } satisfies Record<NpcId, Npc>,
  resume: {
    name: "Anshuman Maurya",
    headline: "Software Engineer focused on scalable cloud-native backend systems and AI integrations",
    contact: {
      email: "anshuman.m.work@gmail.com",
      linkedin: "https://linkedin.com/in/anshuman-maurya",
    },
    experience: [
      {
        company: "Trupeer.ai",
        role: "Software Engineer",
        period: "May 2026 – Present",
        bullets: [
          "Building the platform that turns screen recordings into polished product videos and documentation.",
        ],
      },
      {
        company: "Oracle (Oracle Cloud Infrastructure)",
        role: "Member of Technical Staff",
        period: "Jul 2024 – May 2026",
        bullets: [
          "Led redesign of Service Manager Proxy authentication from token-based auth to OAuth2, building secure identity and access flows and provisioning authorization infrastructure using Terraform across multiple OCI realms.",
          "Built distributed pipelines to collect, validate, and monitor SLA metrics across Service Manager Proxy and downstream services, improving observability for real-time request processing and reducing incident response time.",
          "Designed and shipped a Kubernetes Helm-based CI/CD pipeline using OCI DevOps, enabling automated build, test, and multi-region production deployments.",
          "Extended the OCI DevOps web portal by designing and implementing backend RESTful APIs to retrieve tenant data using Customer Support Index, integrating database access and exposing structured responses to the frontend.",
          "Collaborated cross-functionally with product and security teams to deliver features end-to-end.",
        ],
      },
      {
        company: "Mathesar — Google Summer of Code",
        role: "Software Engineer (OSS)",
        period: "Jun 2023 – Sep 2023",
        bullets: [
          "Extended Mathesar's ingestion engine to support structured and semi-structured formats, improving pipeline flexibility.",
          "Improved onboarding efficiency for Mathesar by enabling JSON/Excel imports, increasing user adoption by 15%.",
          "Took project from requirements through design, development, testing, and production in an open-source environment.",
        ],
      },
      {
        company: "Oppia Foundation — Google Summer of Code",
        role: "Software Engineer (OSS)",
        period: "May 2022 – Oct 2022",
        bullets: [
          "Implemented lesson checkpointing to persist user state, increasing course completion and engagement by 20%.",
          "Developed secure content processing and sanitization systems to mitigate injection risks from user-submitted content.",
          "Partnered with designers and educators to translate product requirements into scalable backend features.",
        ],
      },
    ],
    education: [
      {
        school: "Indian Institute of Technology (BHU) Varanasi",
        degree: "B.Tech in Computer Science and Engineering — 9.52 GPA",
        period: "Nov 2020 – Jun 2024",
      },
    ],
    awards: [
      { title: "Prof. B.B. Bansal Memorial Gold Medal — IIT BHU (academic & co-curricular excellence)", year: "2024" },
      { title: "Gold Medal — Inter IIT Tech Meet 12.0 (Ministry of Panchayati Raj, India)", year: "2024" },
      { title: "Silver Medal — Inter IIT Tech Meet 11.0 — CloudPhysician Vital Extraction Challenge", year: "2023" },
      { title: "Winner — OCI Platform Org Hackathon 2025 (OCI Security Assistant)", year: "2025" },
      { title: "Runner-Up — Dark Pattern Buster Hackathon (Ministry of Consumer Affairs, India)", year: "2023" },
    ],
    pdfUrl: "/resume.pdf",
  } satisfies ResumeData,
};

export function getNpc(id: NpcId): Npc {
  const npc = CONTENT.npcs[id];
  if (!npc) throw new Error(`Unknown NPC id: ${id}`);
  return npc;
}

export type AreaInfo = { name: string; description: string };

export const AREAS: Record<string, AreaInfo> = {
  office: { name: "Office District", description: "Where Anshuman's career stories live." },
  trophy: { name: "Trophy Hall", description: "Awards, medals, and the IEEE paper." },
  workshop: { name: "Workshop", description: "Side projects and tinkering." },
  education: { name: "Education Wing", description: "IIT (BHU) Varanasi — the road to graduation." },
  cafe: { name: "Cafe & Reading Nook", description: "Personality, hobbies, books." },
  cave: { name: "Mysterious Cave", description: "Something stirs inside..." },
  village: { name: "Village", description: "Back to the open map." },
  wilderness: { name: "Wilderness", description: "Tangled forest east of the village. Something hides deep within." },
};
