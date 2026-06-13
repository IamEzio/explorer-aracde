// Two HP bars at the top of the screen for the boss fight.
// Plain DOM overlay — sits above the canvas via z-index.

let root: HTMLDivElement | null = null;
let playerFill: HTMLDivElement | null = null;
let bossFill: HTMLDivElement | null = null;
let playerLabel: HTMLDivElement | null = null;
let bossLabel: HTMLDivElement | null = null;

let playerMax = 5;
let bossMax = 5;

function buildBar(label: string, color: string, align: "left" | "right") {
  const wrap = document.createElement("div");
  wrap.style.cssText = `display: flex; flex-direction: column; align-items: ${align === "left" ? "flex-start" : "flex-end"}; gap: 3px; flex: 1; max-width: 220px;`;

  const name = document.createElement("div");
  name.textContent = label;
  name.style.cssText = `font-size: 11px; font-weight: bold; color: #fff; text-shadow: 0 1px 2px #000;`;

  const track = document.createElement("div");
  track.style.cssText = `width: 100%; height: 14px; background: rgba(0,0,0,0.6); border: 2px solid #fff; border-radius: 4px; overflow: hidden;`;

  const fill = document.createElement("div");
  fill.style.cssText = `width: 100%; height: 100%; background: ${color}; transition: width 180ms ease-out;`;
  track.appendChild(fill);

  wrap.append(name, track);
  return { wrap, fill, name };
}

export function showHealthBars(playerName: string, playerHp: number, bossName: string, bossHp: number): void {
  hideHealthBars();
  playerMax = playerHp;
  bossMax = bossHp;

  root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  root.style.cssText = `
    position: fixed; top: 12px; left: 50%; transform: translateX(-50%);
    width: min(640px, 92vw); display: flex; justify-content: space-between; align-items: flex-start;
    gap: 24px; z-index: 130; padding: 0 8px; box-sizing: border-box;
    pointer-events: none; font-family: ui-sans-serif, system-ui, sans-serif;
  `;

  const player = buildBar(playerName, "#52d96a", "left");
  const boss = buildBar(bossName, "#e85050", "right");

  playerFill = player.fill;
  playerLabel = player.name;
  bossFill = boss.fill;
  bossLabel = boss.name;

  root.append(player.wrap, boss.wrap);
  document.body.appendChild(root);

  updateHealthBars(playerHp, bossHp);
}

export function updateHealthBars(playerHp: number, bossHp: number): void {
  if (playerFill) playerFill.style.width = `${Math.max(0, (playerHp / playerMax) * 100)}%`;
  if (bossFill) bossFill.style.width = `${Math.max(0, (bossHp / bossMax) * 100)}%`;
  if (playerLabel) playerLabel.textContent = `Anshuman  ${playerHp}/${playerMax}`;
  if (bossLabel) bossLabel.textContent = `Procrastination Goblin  ${bossHp}/${bossMax}`;
}

export function hideHealthBars(): void {
  if (root) { root.remove(); root = null; }
  playerFill = null;
  bossFill = null;
  playerLabel = null;
  bossLabel = null;
}
