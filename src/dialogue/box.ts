import type { DialogueBubble } from "../content";
import { createDialogueState } from "./state";

let active: { close: () => void } | null = null;
let activeOwner: string | null = null;
let lastClosedAt = 0;

export function isDialogueOpen(): boolean {
  return active !== null;
}

/**
 * The owner id (e.g., NPC id) of the currently-open dialogue, or null if none.
 * Used by callers so they can decide if "their" dialogue is the active one
 * (e.g., to auto-close it when the player walks away from that specific NPC).
 */
export function activeDialogueOwner(): string | null {
  return activeOwner;
}

export function closeDialogue(): void {
  if (active) active.close();
}

/**
 * True if a dialogue was closed within the last 250 ms. NPC interaction uses
 * this to avoid immediately reopening on the same SPACE press that closed it.
 */
export function justClosedDialogue(): boolean {
  return Date.now() - lastClosedAt < 250;
}

export function openDialogue(
  name: string,
  bubbles: DialogueBubble[],
  onClose?: () => void,
  ownerId?: string,
): void {
  if (active) active.close();
  const state = createDialogueState(bubbles);
  activeOwner = ownerId ?? null;

  const root = document.createElement("div");
  root.classList.add("dialogue-box");
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", `Dialogue with ${name}`);
  // WCAG AA: #fff on rgba(20,20,40,0.95) → ~16:1 contrast (passes AA + AAA).
  root.style.cssText = `
    position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
    width: min(640px, 90vw); padding: 14px 18px; box-sizing: border-box;
    background: rgba(20, 20, 40, 0.95); color: #fff;
    border: 2px solid #fff; border-radius: 8px;
    font-family: ui-monospace, monospace; font-size: 14px; line-height: 1.4;
    z-index: 100;
  `;
  const heading = document.createElement("div");
  heading.textContent = name;
  heading.style.cssText = "font-weight: bold; margin-bottom: 6px; color: #ffd700;";

  const body = document.createElement("div");
  const choices = document.createElement("div");
  choices.style.cssText = "margin-top: 8px; display: flex; gap: 8px;";

  const hint = document.createElement("div");
  hint.style.cssText = "margin-top: 6px; font-size: 11px; opacity: 0.7;";

  root.append(heading, body, choices, hint);
  document.body.appendChild(root);

  function render() {
    const bubble = state.current();
    body.textContent = bubble.text;
    choices.innerHTML = "";
    if (state.hasChoices()) {
      bubble.choices!.forEach((c, i) => {
        const btn = document.createElement("button");
        btn.textContent = `${i + 1}. ${c.label}`;
        btn.style.cssText = "padding: 4px 10px; cursor: pointer; background: #333; color: #fff; border: 1px solid #fff; border-radius: 4px;";
        btn.onclick = () => { state.choose(i); render(); };
        choices.appendChild(btn);
      });
      hint.textContent = "Click an option or press 1/2";
    } else if (state.isDone()) {
      hint.textContent = "Press SPACE to close";
    } else {
      hint.textContent = "Press SPACE to continue";
    }
  }
  render();

  const onKey = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter" || e.key === "e") {
      // Prevent the canvas (KaPlay) from also reading SPACE as an attack.
      e.preventDefault();
      if (state.hasChoices()) return;
      if (state.isDone()) { close(); return; }
      state.advance();
      render();
    } else if (e.key === "1" || e.key === "2") {
      if (state.hasChoices()) {
        state.choose(parseInt(e.key, 10) - 1);
        render();
      }
    } else if (e.key === "Escape") {
      close();
    }
  };
  window.addEventListener("keydown", onKey);

  function close() {
    window.removeEventListener("keydown", onKey);
    root.remove();
    active = null;
    activeOwner = null;
    lastClosedAt = Date.now();
    onClose?.();
  }
  active = { close };
}
