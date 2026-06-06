import type { DialogueBubble } from "../content";

export type DialogueState = {
  current(): DialogueBubble;
  advance(): void;
  choose(choiceIndex: number): void;
  hasChoices(): boolean;
  isDone(): boolean;
};

export function createDialogueState(bubbles: DialogueBubble[]): DialogueState {
  let index = 0;
  let done = false;
  return {
    current: () => bubbles[index],
    advance() {
      if (done) return;
      if (index + 1 >= bubbles.length) { done = true; return; }
      index += 1;
    },
    choose(choiceIndex: number) {
      const choices = bubbles[index].choices;
      if (!choices || !choices[choiceIndex]) return;
      const target = choices[choiceIndex].next;
      if (target >= bubbles.length) { done = true; return; }
      index = target;
    },
    hasChoices: () => Boolean(bubbles[index].choices?.length),
    isDone: () => done,
  };
}
