import type { NpcId } from "../content";

export type Placement = { id: NpcId; x: number; y: number };

export const VILLAGE_NPCS: Placement[] = [
  { id: "welcome", x: 16 * 12, y: 16 * 6 },            // near spawn
  { id: "mysterious-stranger", x: 16 * 17, y: 16 * 6 }, // near tree cluster
];

// Each interior gets the relevant NPC. Doors handled in Task 11.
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
