import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createPlayerCombat } from "../src/combat/player";

describe("player combat", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("starts with 3 HP, alive", () => {
    const p = createPlayerCombat();
    expect(p.hp()).toBe(3);
    expect(p.alive()).toBe(true);
  });

  it("takeHit reduces HP", () => {
    const p = createPlayerCombat();
    p.takeHit();
    expect(p.hp()).toBe(2);
  });

  it("dies at 0 HP", () => {
    const p = createPlayerCombat();
    p.takeHit();
    vi.advanceTimersByTime(1000);
    p.takeHit();
    vi.advanceTimersByTime(1000);
    p.takeHit();
    expect(p.hp()).toBe(0);
    expect(p.alive()).toBe(false);
  });

  it("i-frames prevent stacking damage", () => {
    const p = createPlayerCombat();
    p.takeHit();
    p.takeHit(); // within i-frames
    expect(p.hp()).toBe(2);
    vi.advanceTimersByTime(1000);
    p.takeHit();
    expect(p.hp()).toBe(1);
  });

  it("dash has a cooldown", () => {
    const p = createPlayerCombat();
    expect(p.canDash()).toBe(true);
    p.useDash();
    expect(p.canDash()).toBe(false);
    vi.advanceTimersByTime(800);
    expect(p.canDash()).toBe(true);
  });

  it("attack has a cooldown", () => {
    const p = createPlayerCombat();
    expect(p.canAttack()).toBe(true);
    p.useAttack();
    expect(p.canAttack()).toBe(false);
    vi.advanceTimersByTime(300);
    expect(p.canAttack()).toBe(true);
  });
});
