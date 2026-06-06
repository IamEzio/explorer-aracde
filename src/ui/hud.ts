import { openResume } from "./resume-modal";

export function mountHud(): void {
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

  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "r" && !isTypingInInput(e.target)) {
      e.preventDefault();
      openResume();
    }
  });
}

function isTypingInInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
}
