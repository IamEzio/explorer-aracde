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
        { text: "[PLACEHOLDER] Career arc bubble 1." },
        { text: "[PLACEHOLDER] Career arc bubble 2." },
      ],
    },
    colleague: {
      id: "colleague", name: "Colleague", topic: "Project",
      sprite: "npc-miner.png",
      greeting: [{ text: "[PLACEHOLDER] Project deep-dive bubble 1." }],
    },
    curator: {
      id: "curator", name: "Curator", topic: "Awards",
      sprite: "npc-old-woman.png",
      greeting: [{ text: "[PLACEHOLDER] Awards bubble 1." }],
    },
    inventor: {
      id: "inventor", name: "Inventor", topic: "Side projects",
      sprite: "npc-kid.png",
      greeting: [{ text: "[PLACEHOLDER] Side projects bubble 1." }],
    },
    professor: {
      id: "professor", name: "Professor", topic: "Education",
      sprite: "npc-woman.png",
      greeting: [{ text: "[PLACEHOLDER] Education bubble 1." }],
    },
    barista: {
      id: "barista", name: "Barista", topic: "Personality & books",
      sprite: "npc-girl.png",
      greeting: [{ text: "[PLACEHOLDER] Personality + books I love bubble 1." }],
    },
    "mysterious-stranger": {
      id: "mysterious-stranger", name: "???", topic: "Hint",
      sprite: "npc-hood.png",
      greeting: [{ text: "Trees that hide more than shade... look east." }],
    },
    goblin: {
      id: "goblin", name: "Procrastination Goblin", topic: "Boss",
      sprite: "goblin.png",
      greeting: [{ text: "You can fight me later. There's always... later." }],
    },
  } satisfies Record<NpcId, Npc>,
  resume: {
    name: "Anshuman",
    headline: "[PLACEHOLDER] One-line headline",
    contact: { email: "[placeholder]@example.com" },
    experience: [
      { company: "[Company]", role: "[Role]", period: "[YYYY–YYYY]", bullets: ["[bullet]"] },
    ],
    education: [{ school: "[School]", degree: "[Degree]", period: "[YYYY–YYYY]" }],
    awards: [{ title: "[Award]", year: "[YYYY]" }],
    pdfUrl: "/resume.pdf",
  } satisfies ResumeData,
};

export function getNpc(id: NpcId): Npc {
  const npc = CONTENT.npcs[id];
  if (!npc) throw new Error(`Unknown NPC id: ${id}`);
  return npc;
}
