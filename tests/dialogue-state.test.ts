import { describe, it, expect } from "vitest";
import { createDialogueState } from "../src/dialogue/state";

const bubbles = [
  { text: "Hello" },
  { text: "Want to chat more?", choices: [
    { label: "Yes", next: 2 },
    { label: "No", next: 3 },
  ]},
  { text: "Cool, here's more." },
  { text: "OK, bye!" },
];

describe("dialogue state", () => {
  it("starts at bubble 0", () => {
    const s = createDialogueState(bubbles);
    expect(s.current()).toEqual({ text: "Hello" });
    expect(s.isDone()).toBe(false);
  });

  it("advances linearly", () => {
    const s = createDialogueState(bubbles);
    s.advance();
    expect(s.current().text).toBe("Want to chat more?");
  });

  it("respects choice branches", () => {
    const s = createDialogueState(bubbles);
    s.advance();
    s.choose(0); // Yes -> next: 2
    expect(s.current().text).toBe("Cool, here's more.");
  });

  it("marks done after last bubble", () => {
    const s = createDialogueState(bubbles);
    s.advance(); s.choose(1); // No -> next: 3
    expect(s.current().text).toBe("OK, bye!");
    s.advance();
    expect(s.isDone()).toBe(true);
  });

  it("hasChoices reflects current bubble", () => {
    const s = createDialogueState(bubbles);
    expect(s.hasChoices()).toBe(false);
    s.advance();
    expect(s.hasChoices()).toBe(true);
  });
});
