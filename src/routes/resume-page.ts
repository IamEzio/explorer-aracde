import { CONTENT } from "../content";

const r = CONTENT.resume;
const root = document.getElementById("resume-root")!;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

root.innerHTML = `
  <h1>${esc(r.name)}</h1>
  <p>${esc(r.headline)}</p>
  <div class="actions">
    <a download href="${esc(r.pdfUrl)}">⬇ Download PDF</a>
    <a href="/">⬅ Back to game</a>
  </div>
  <p><a href="mailto:${esc(r.contact.email)}">${esc(r.contact.email)}</a></p>
  <h2>Experience</h2>
  <ul>${r.experience.map(e => `
    <li><strong>${esc(e.role)}</strong> — ${esc(e.company)} (${esc(e.period)})
      <ul>${e.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
    </li>`).join("")}</ul>
  <h2>Education</h2>
  <ul>${r.education.map(e => `<li>${esc(e.degree)}, ${esc(e.school)} (${esc(e.period)})</li>`).join("")}</ul>
  <h2>Awards</h2>
  <ul>${r.awards.map(a => `<li>${esc(a.title)} — ${esc(a.year)}</li>`).join("")}</ul>
`;
