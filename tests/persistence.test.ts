import { describe, it, expect, beforeEach } from "vitest";
import { save, load, reset } from "../src/persistence";

describe("persistence", () => {
  beforeEach(() => localStorage.clear());

  it("returns defaults when nothing saved", () => {
    const state = load();
    expect(state.npcsSpoken).toEqual([]);
    expect(state.bossDefeated).toBe(false);
    expect(state.muted).toBe(false);
    expect(state.lastPosition).toBeNull();
  });

  it("round-trips a saved state", () => {
    save({
      npcsSpoken: ["welcome", "boss"],
      bossDefeated: true,
      muted: true,
      lastPosition: { x: 100, y: 50, scene: "village" },
    });
    const state = load();
    expect(state.npcsSpoken).toEqual(["welcome", "boss"]);
    expect(state.bossDefeated).toBe(true);
    expect(state.lastPosition).toEqual({ x: 100, y: 50, scene: "village" });
  });

  it("reset clears all keys", () => {
    save({ npcsSpoken: ["a"], bossDefeated: true, muted: true, lastPosition: null });
    reset();
    expect(load().npcsSpoken).toEqual([]);
    expect(load().bossDefeated).toBe(false);
  });

  it("gracefully handles corrupt JSON", () => {
    localStorage.setItem("aw.npcs_spoken", "{not json");
    expect(() => load()).not.toThrow();
    expect(load().npcsSpoken).toEqual([]);
  });
});
