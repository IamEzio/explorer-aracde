import type { NpcId } from "../content";

export type Placement = { id: NpcId; x: number; y: number };

// VILLAGE: only Welcome NPC (small home screen)
export const VILLAGE_NPCS: Placement[] = [
  { id: "welcome", x: 16 * 12, y: 16 * 6 },
];

// WILDERNESS: Mysterious Stranger near west entry, before the maze
export const WILDERNESS_NPCS: Placement[] = [
  { id: "mysterious-stranger", x: 16 * 6, y: 16 * 15 },
];

// Each interior gets the relevant NPC
export const INTERIOR_NPCS: Record<string, Placement[]> = {
  office: [
    { id: "the-boss", x: 16 * 4, y: 16 * 3 },
    { id: "colleague", x: 16 * 8, y: 16 * 3 },
  ],
  trophy: [{ id: "curator", x: 16 * 5, y: 16 * 3 }],
  workshop: [{ id: "inventor", x: 16 * 5, y: 16 * 3 }],
  education: [{ id: "professor", x: 16 * 5, y: 16 * 3 }],
  cafe: [{ id: "barista", x: 16 * 5, y: 16 * 3 }],
};
