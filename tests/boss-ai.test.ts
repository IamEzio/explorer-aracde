import { describe, it, expect } from "vitest";
import { createBoss } from "../src/combat/boss";

describe("boss AI", () => {
  it("starts at 5 HP, alive, in 'rest' state", () => {
    const b = createBoss();
    expect(b.hp()).toBe(5);
    expect(b.alive()).toBe(true);
    expect(b.state()).toBe("rest");
  });

  it("cycles between rest and charge", () => {
    const b = createBoss();
    b.advance(1500); expect(b.state()).toBe("charge");
    b.advance(1500); expect(b.state()).toBe("rest");
    b.advance(1500); expect(b.state()).toBe("charge");
  });

  it("only vulnerable during rest", () => {
    const b = createBoss();
    expect(b.vulnerable()).toBe(true);
    b.advance(1500);
    expect(b.vulnerable()).toBe(false);
  });

  it("takeHit only counts when vulnerable", () => {
    const b = createBoss();
    b.takeHit(); expect(b.hp()).toBe(4);
    b.advance(1500); // -> charge, not vulnerable
    b.takeHit(); expect(b.hp()).toBe(4);
  });

  it("dies at 0 HP", () => {
    const b = createBoss();
    for (let i = 0; i < 5; i++) b.takeHit(); // boss starts in rest, all hits land
    expect(b.hp()).toBe(0);
    expect(b.alive()).toBe(false);
  });
});
