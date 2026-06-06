import { openResume } from "./resume-modal";
import { toggleMute } from "../audio";
import { load } from "../persistence";

export function mountHud(): void {
  // Resume button (top-right)
  const btn = document.createElement("button");
  btn.textContent = "📄 Resume";
  btn.setAttribute("aria-label", "Open resume");
  btn.style.cssText = `
    position: fixed; top: 12px; right: 12px; z-index: 150;
    padding: 8px 14px; background: #ffd700; color: #000;
    border: 2px solid #000; border-radius: 6px;
    font-family: ui-sans-serif, system-ui, sans-serif; font-weight: bold;
    cursor: pointer;
  `;
  btn.addEventListener("click", openResume);
  document.body.appendChild(btn);

  // Mute button (to the left of Resume button)
  const mute = document.createElement("button");
  mute.textContent = load().muted ? "🔇" : "🔊";
  mute.setAttribute("aria-label", "Toggle audio");
  mute.style.cssText = `
    position: fixed; top: 12px; right: 130px; z-index: 150;
    padding: 8px 12px; background: #222; color: #fff;
    border: 2px solid #fff; border-radius: 6px; cursor: pointer;
  `;
  mute.addEventListener("click", () => { mute.textContent = toggleMute() ? "🔇" : "🔊"; });
  document.body.appendChild(mute);

  window.addEventListener("keydown", (e) => {
    if (isTypingInInput(e.target)) return;
    if (e.key.toLowerCase() === "r") {
      e.preventDefault();
      openResume();
    } else if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      mute.textContent = toggleMute() ? "🔇" : "🔊";
    }
  });
}

function isTypingInInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
}
