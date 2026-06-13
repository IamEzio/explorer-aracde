const DEFAULT_ITEMS: [string, string][] = [
  ["WASD / Arrows", "Move"],
  ["SPACE", "Talk · advance · enter area"],
  ["R", "Open resume"],
  ["M", "Mute / unmute music"],
  ["ESC", "Close dialogue or modal"],
];

const DUNGEON_ITEMS: [string, string][] = [
  ["WASD / Arrows", "Move · dodge"],
  ["SPACE", "Attack (only while boss rests)"],
  ["Charging", "Boss is invulnerable + contact damages you"],
  ["Resting", "Boss is vulnerable — get hits in"],
  ["HP", "5 hits each. Last side standing wins."],
];

let root: HTMLDivElement | null = null;
let header: HTMLDivElement | null = null;
let list: HTMLDivElement | null = null;

function render(title: string, items: [string, string][]) {
  if (!list || !header) return;
  header.textContent = title;
  list.innerHTML = "";
  for (const [key, label] of items) {
    const row = document.createElement("div");
    row.style.cssText = "display: flex; justify-content: space-between; gap: 12px;";
    const k = document.createElement("span");
    k.textContent = key;
    k.style.cssText = "opacity: 0.95; white-space: nowrap;";
    const v = document.createElement("span");
    v.textContent = label;
    v.style.cssText = "opacity: 0.7; text-align: right;";
    row.append(k, v);
    list.appendChild(row);
  }
}

export function mountControlsHelp(): void {
  if (root) return;
  root = document.createElement("div");
  root.classList.add("controls-help");
  root.setAttribute("aria-hidden", "true");
  root.style.cssText = `
    position: fixed; left: 12px; bottom: 12px; z-index: 140;
    padding: 8px 12px; box-sizing: border-box;
    background: rgba(20, 20, 40, 0.78); color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.25); border-radius: 6px;
    font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.45;
    user-select: none; pointer-events: none;
    max-width: 260px;
  `;
  header = document.createElement("div");
  header.style.cssText = "font-weight: bold; color: #ffd700; margin-bottom: 4px; font-size: 11px;";
  list = document.createElement("div");
  root.append(header, list);
  document.body.appendChild(root);

  render("Controls", DEFAULT_ITEMS);
}

export function setControlsDefault(): void {
  render("Controls", DEFAULT_ITEMS);
}

export function setControlsDungeon(): void {
  render("Boss fight", DUNGEON_ITEMS);
}
