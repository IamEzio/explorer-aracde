import { describe, it, expect } from "vitest";
import { CONTENT, getNpc, NPC_IDS } from "../src/content";

describe("content", () => {
  it("has all 8 overworld NPCs + boss", () => {
    expect(NPC_IDS).toEqual([
      "welcome", "the-boss", "colleague", "curator",
      "inventor", "professor", "barista", "mysterious-stranger", "goblin",
    ]);
  });

  it("every NPC has at least one greeting bubble", () => {
    NPC_IDS.forEach((id) => {
      const npc = getNpc(id);
      expect(npc.greeting.length).toBeGreaterThan(0);
    });
  });

  it("every NPC has a non-empty name and topic", () => {
    NPC_IDS.forEach((id) => {
      const npc = getNpc(id);
      expect(npc.name).toMatch(/.+/);
      expect(npc.topic).toMatch(/.+/);
    });
  });

  it("resume data has required fields", () => {
    expect(CONTENT.resume.name).toMatch(/.+/);
    expect(CONTENT.resume.headline).toMatch(/.+/);
    expect(CONTENT.resume.experience.length).toBeGreaterThan(0);
  });

  it("getNpc throws on unknown id", () => {
    // @ts-expect-error
    expect(() => getNpc("nope")).toThrow();
  });
});
