import { CONTENT } from "../content";

let root: HTMLDivElement | null = null;
let onKeyHandler: ((e: KeyboardEvent) => void) | null = null;

export function isResumeOpen(): boolean {
  return root !== null;
}

export function openResume(): void {
  if (root) return;
  const r = CONTENT.resume;
  root = document.createElement("div");
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Resume");
  root.style.cssText = `
    position: fixed; inset: 0; background: rgba(0, 0, 0, 0.85);
    color: #fff; z-index: 200; overflow: auto; padding: 24px;
    font-family: ui-sans-serif, system-ui, sans-serif;
  `;
  root.innerHTML = `
    <div style="max-width: 720px; margin: 0 auto; background: #1a1a2e; border-radius: 12px; padding: 32px; line-height: 1.5;">
      <button id="resume-close" aria-label="Close" style="float: right; background: transparent; color: #fff; border: 1px solid #fff; padding: 4px 10px; cursor: pointer; border-radius: 4px;">&#x2715;</button>
      <h1 style="margin: 0;">${esc(r.name)}</h1>
      <p style="opacity: 0.85;">${esc(r.headline)}</p>
      <p>
        <a download href="${esc(r.pdfUrl)}" style="color: #ffd700;">&#x2B07; Download PDF</a>
        &nbsp;|&nbsp;
        <a href="mailto:${esc(r.contact.email)}" style="color: #ffd700;">${esc(r.contact.email)}</a>
      </p>
      <h2>Experience</h2>
      <ul>${r.experience.map((e) => `
        <li><strong>${esc(e.role)}</strong> &mdash; ${esc(e.company)} (${esc(e.period)})
          <ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        </li>`).join("")}</ul>
      <h2>Education</h2>
      <ul>${r.education.map((e) => `<li>${esc(e.degree)}, ${esc(e.school)} (${esc(e.period)})</li>`).join("")}</ul>
      <h2>Awards</h2>
      <ul>${r.awards.map((a) => `<li>${esc(a.title)} &mdash; ${esc(a.year)}</li>`).join("")}</ul>
      <p style="margin-top: 24px;">
        <button id="resume-back" style="padding: 8px 16px; background: #333; color: #fff; border: 1px solid #fff; border-radius: 4px; cursor: pointer;">&#x2B05; Back to game</button>
      </p>
    </div>
  `;
  document.body.appendChild(root);
  root.querySelector("#resume-close")?.addEventListener("click", closeResume);
  root.querySelector("#resume-back")?.addEventListener("click", closeResume);

  onKeyHandler = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeResume();
  };
  window.addEventListener("keydown", onKeyHandler);
}

export function closeResume(): void {
  if (root) {
    root.remove();
    root = null;
  }
  if (onKeyHandler) {
    window.removeEventListener("keydown", onKeyHandler);
    onKeyHandler = null;
  }
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
  );
}
