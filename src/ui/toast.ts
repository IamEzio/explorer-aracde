// Transient on-screen message. Auto-dismisses after `durationMs`.
// Used for the "you fainted" notice when player dies in the boss fight.

let activeRoot: HTMLDivElement | null = null;
let activeTimer: number | null = null;

export function showToast(message: string, durationMs = 3500): void {
  hideToast();

  const root = document.createElement("div");
  root.setAttribute("role", "status");
  root.setAttribute("aria-live", "polite");
  root.style.cssText = `
    position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%);
    padding: 18px 28px; box-sizing: border-box;
    background: rgba(20, 20, 40, 0.96); color: #fff;
    border: 2px solid #ffd700; border-radius: 10px;
    font-family: ui-sans-serif, system-ui, sans-serif; font-size: 15px;
    line-height: 1.4; text-align: center; max-width: min(480px, 88vw);
    box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    z-index: 250; pointer-events: none;
    opacity: 0; transition: opacity 200ms ease-out;
  `;
  root.textContent = message;
  document.body.appendChild(root);
  activeRoot = root;

  // Fade in on next frame
  requestAnimationFrame(() => { if (root === activeRoot) root.style.opacity = "1"; });

  activeTimer = window.setTimeout(() => {
    if (!root.parentElement) return;
    root.style.opacity = "0";
    window.setTimeout(() => { if (root === activeRoot) hideToast(); }, 250);
  }, durationMs);
}

export function hideToast(): void {
  if (activeTimer !== null) { window.clearTimeout(activeTimer); activeTimer = null; }
  if (activeRoot) { activeRoot.remove(); activeRoot = null; }
}
