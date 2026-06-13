import type { AreaInfo } from "../content";

let root: HTMLDivElement | null = null;
let currentKey: string | null = null;

export function showAreaPrompt(key: string, info: AreaInfo, action: "enter" | "leave"): void {
  // Idempotent: if already showing this exact prompt, do nothing
  if (currentKey === key && root) return;
  hideAreaPrompt();

  currentKey = key;
  root = document.createElement("div");
  root.setAttribute("role", "status");
  root.setAttribute("aria-live", "polite");
  root.style.cssText = `
    position: fixed; left: 50%; top: 16px; transform: translateX(-50%);
    padding: 10px 16px; box-sizing: border-box;
    background: rgba(20, 20, 40, 0.92); color: #fff;
    border: 2px solid #ffd700; border-radius: 8px;
    font-family: ui-monospace, monospace; font-size: 13px; line-height: 1.4;
    z-index: 130; max-width: min(540px, 92vw);
    text-align: center; pointer-events: none;
  `;
  const verb = action === "enter" ? "enter" : "leave";
  root.innerHTML = `
    <div style="font-weight: bold; color: #ffd700; margin-bottom: 2px;">${escape(info.name)}</div>
    <div style="opacity: 0.85; margin-bottom: 6px;">${escape(info.description)}</div>
    <div style="font-size: 11px; opacity: 0.75;">Press <strong>SPACE</strong> to ${verb}</div>
  `;
  document.body.appendChild(root);
}

export function hideAreaPrompt(): void {
  if (root) { root.remove(); root = null; }
  currentKey = null;
}

export function activeAreaKey(): string | null {
  return currentKey;
}

function escape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
