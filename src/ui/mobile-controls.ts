import { k } from "../engine/kaplay";

export function isMobile(): boolean {
  return matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
}

const state = {
  up: false,
  down: false,
  left: false,
  right: false,
  /** True for one isKeyPressed check, then auto-cleared. */
  interactPending: false,
};

export function getMobileInput() {
  return state;
}

export function mountMobileControls(): void {
  if (!isMobile()) return;

  const dpad = document.createElement("div");
  dpad.style.cssText = `
    position: fixed; left: 16px; bottom: 16px; z-index: 150;
    display: grid; grid-template-columns: repeat(3, 56px); grid-template-rows: repeat(3, 56px); gap: 4px;
    touch-action: none; user-select: none;
  `;

  const cells: { key: keyof Pick<typeof state, "up" | "down" | "left" | "right"> | null; pos: string }[] = [
    { key: null, pos: "1 / 1" }, { key: "up", pos: "1 / 2" }, { key: null, pos: "1 / 3" },
    { key: "left", pos: "2 / 1" }, { key: null, pos: "2 / 2" }, { key: "right", pos: "2 / 3" },
    { key: null, pos: "3 / 1" }, { key: "down", pos: "3 / 2" }, { key: null, pos: "3 / 3" },
  ];

  cells.forEach((c) => {
    const cell = document.createElement("div");
    cell.style.cssText = `grid-area: ${c.pos}; ${
      c.key
        ? "background: rgba(255,255,255,0.2); border: 1px solid #fff; border-radius: 8px;"
        : ""
    }`;
    if (c.key) {
      cell.textContent = ({ up: "▲", down: "▼", left: "◀", right: "▶" } as const)[c.key];
      cell.style.color = "#fff";
      cell.style.fontSize = "20px";
      cell.style.display = "flex";
      cell.style.alignItems = "center";
      cell.style.justifyContent = "center";
      const press = (on: boolean) => () => {
        state[c.key!] = on;
      };
      cell.addEventListener("touchstart", press(true));
      cell.addEventListener("touchend", press(false));
      cell.addEventListener("touchcancel", press(false));
    }
    dpad.appendChild(cell);
  });
  document.body.appendChild(dpad);

  const interactBtn = document.createElement("button");
  interactBtn.textContent = "A";
  interactBtn.style.cssText = `
    position: fixed; right: 16px; bottom: 32px; z-index: 150;
    width: 72px; height: 72px; border-radius: 50%;
    background: #ffd700; color: #000; font-weight: bold; font-size: 24px;
    border: 2px solid #000; touch-action: none;
  `;
  // Set interactPending on touchstart so it's caught by isKeyPressed on the
  // next frame. KaPlay attaches keydown to the canvas, not window, so
  // synthesised keyboard events don't reach k.isKeyPressed — we handle it
  // by wrapping k.isKeyPressed below.
  interactBtn.addEventListener("touchstart", () => {
    state.interactPending = true;
  });
  document.body.appendChild(interactBtn);
}

// ---------------------------------------------------------------------------
// Patch k.isKeyDown to honour touch D-pad state.
// Runs unconditionally at module-load time; negligible overhead on desktop
// because state.left/right/up/down are always false there.
// ---------------------------------------------------------------------------
const originalIsKeyDown = k.isKeyDown.bind(k);
Object.defineProperty(k, "isKeyDown", {
  value: (key: Parameters<typeof originalIsKeyDown>[0]) => {
    if (originalIsKeyDown(key)) return true;
    if (key === "left" || key === "a") return state.left;
    if (key === "right" || key === "d") return state.right;
    if (key === "up" || key === "w") return state.up;
    if (key === "down" || key === "s") return state.down;
    return false;
  },
  writable: true,
  configurable: true,
});

// ---------------------------------------------------------------------------
// Patch k.isKeyPressed to honour the A-button interact tap.
// interactPending is cleared after the first positive read, mimicking KaPlay's
// "pressed" set which is cleared at the end of each frame.
// ---------------------------------------------------------------------------
const originalIsKeyPressed = k.isKeyPressed.bind(k);
Object.defineProperty(k, "isKeyPressed", {
  value: (key: Parameters<typeof originalIsKeyPressed>[0]) => {
    if (originalIsKeyPressed(key)) return true;
    if ((key === "space" || key === "e") && state.interactPending) {
      state.interactPending = false;
      return true;
    }
    return false;
  },
  writable: true,
  configurable: true,
});
