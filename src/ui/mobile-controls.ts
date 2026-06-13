import { k } from "../engine/kaplay";

export function isMobile(): boolean {
  return matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
}

const state = {
  up: false,
  down: false,
  left: false,
  right: false,
  /** True for one isKeyPressed("space"/"e") check, then auto-cleared. */
  interactPending: false,
};

export function getMobileInput() {
  return state;
}

// ─────────────────────────────────────────────────────────────────────────────
// Retro dungeon-style mobile pad (bottom-center on mobile, hidden on desktop).
//
//        ▲
//      ◀ ● ▶          ● = action button (fires SPACE)
//        ▼
//
// Visual: cream "card" buttons with a stacked-shadow depth effect and bold
// pixelated arrows. Pressing a button drops it onto its shadow.
// Hidden on desktop via a CSS media query in index.html.
// ─────────────────────────────────────────────────────────────────────────────

const BUTTON_SIZE = 64;
const GAP = 8;
const SHADOW_OFFSET = 4; // how far the "back card" is offset

const COLOR_BG = "#e3e0cf";          // cream front card
const COLOR_FRAME = "#1a1a2a";       // dark frame
const COLOR_ARROW = "#1a1a2a";       // dark arrow
const COLOR_ACTION_BG = "#c44a4a";   // red action card

// Pixel-art arrow paths for a 16x16 SVG viewBox. Chunky block-arrow shape:
// wide triangle head + thin shaft. Each path is closed and uses straight
// edges only, so `shape-rendering="crispEdges"` gives sharp pixel-style lines.
const ARROWS: Record<"up" | "down" | "left" | "right", string> = {
  up:    "M8,1 L15,8 L10,8 L10,15 L6,15 L6,8 L1,8 Z",
  down:  "M8,15 L1,8 L6,8 L6,1 L10,1 L10,8 L15,8 Z",
  left:  "M1,8 L8,1 L8,6 L15,6 L15,10 L8,10 L8,15 Z",
  right: "M15,8 L8,1 L8,6 L1,6 L1,10 L8,10 L8,15 Z",
};

function arrowSvg(dir: "up" | "down" | "left" | "right"): string {
  return `<svg viewBox="0 0 16 16" width="100%" height="100%" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" style="display:block">
    <path d="${ARROWS[dir]}" fill="${COLOR_ARROW}" />
  </svg>`;
}

function actionSvg(): string {
  // White filled square ("A" button style) with a pixel border inside.
  return `<svg viewBox="0 0 16 16" width="100%" height="100%" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" style="display:block">
    <rect x="3" y="3" width="10" height="10" fill="#fff" />
    <rect x="5" y="5" width="6" height="6" fill="${COLOR_ACTION_BG}" />
  </svg>`;
}

function makeButton(dir: "up" | "down" | "left" | "right" | "action", area: string): HTMLDivElement {
  const btn = document.createElement("div");
  btn.setAttribute("role", "button");
  btn.classList.add("dungeon-btn");
  if (dir === "action") btn.classList.add("dungeon-btn--action");
  btn.style.gridArea = area;
  btn.innerHTML = dir === "action" ? actionSvg() : arrowSvg(dir);
  return btn;
}

/**
 * Fire a SPACE keydown so KaPlay's `onKeyPress("space", ...)` callbacks
 * also trigger — used by the title scene to begin the game, by area-entry
 * prompts, etc. The patched `k.isKeyPressed` covers polling, but registered
 * event-style callbacks need a real KeyboardEvent.
 */
function fireSpaceAction(): void {
  state.interactPending = true; // covers k.isKeyPressed polling

  const make = () => new KeyboardEvent("keydown", {
    key: " ", code: "Space", keyCode: 32, which: 32,
    bubbles: true, cancelable: true,
  });
  // Dispatch on multiple targets — KaPlay attaches its keydown listener to
  // the canvas; the dialogue box and area-prompt listen on window.
  window.dispatchEvent(make());
  document.dispatchEvent(make());
  const canvas = document.getElementById("game");
  canvas?.dispatchEvent(make());
}

let mounted = false;
export function mountMobileControls(): void {
  if (mounted) return;
  mounted = true;

  // Tap anywhere on the page also fires SPACE — but skip if the tap landed on
  // a real interactive element (mobile pad button, Resume / Mute, dialogue
  // buttons, the resume modal, links, form fields).
  const SKIP_TAP_SELECTOR =
    ".mobile-pad, button, .controls-help, [role=\"dialog\"], a, input, textarea, select";
  document.addEventListener("touchstart", (e) => {
    const t = e.target as HTMLElement | null;
    if (!t || t.closest(SKIP_TAP_SELECTOR)) return;
    fireSpaceAction();
  }, { passive: true });

  // Inject the styles once. Keeps the visual tied to the pad.
  const style = document.createElement("style");
  style.textContent = `
    .mobile-pad {
      position: fixed;
      left: 50%;
      bottom: 20px;
      transform: translateX(-50%);
      z-index: 150;
      grid-template-columns: repeat(3, ${BUTTON_SIZE}px);
      grid-template-rows: repeat(3, ${BUTTON_SIZE}px);
      gap: ${GAP}px;
      touch-action: none;
      user-select: none;
      /* Leave room on the right + bottom for the offset shadow card */
      padding: 0 ${SHADOW_OFFSET + 1}px ${SHADOW_OFFSET + 1}px 0;
      box-sizing: content-box;
    }
    .dungeon-btn {
      width: ${BUTTON_SIZE}px;
      height: ${BUTTON_SIZE}px;
      background: ${COLOR_BG};
      border: 4px solid ${COLOR_FRAME};
      border-radius: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 6px;
      box-sizing: border-box;
      /* Stacked "back card" effect — second cream card with its own dark
         frame, offset down-right. */
      box-shadow:
        ${SHADOW_OFFSET}px ${SHADOW_OFFSET}px 0 0 ${COLOR_BG},
        ${SHADOW_OFFSET}px ${SHADOW_OFFSET}px 0 4px ${COLOR_FRAME};
      image-rendering: pixelated;
      cursor: pointer;
      touch-action: none;
      user-select: none;
      transition: transform 70ms ease-out, box-shadow 70ms ease-out, background 70ms;
    }
    .dungeon-btn svg {
      width: 100%;
      height: 100%;
    }
    .dungeon-btn--action {
      background: ${COLOR_ACTION_BG};
      box-shadow:
        ${SHADOW_OFFSET}px ${SHADOW_OFFSET}px 0 0 ${COLOR_ACTION_BG},
        ${SHADOW_OFFSET}px ${SHADOW_OFFSET}px 0 4px ${COLOR_FRAME};
    }
    /* Pressed: button drops onto its shadow card; outer shadow disappears,
       a soft inset shadow gives the "pressed in" feel. */
    .dungeon-btn--pressed {
      transform: translate(${SHADOW_OFFSET}px, ${SHADOW_OFFSET}px);
      background: #c9bd92;
      box-shadow:
        0 0 0 0 ${COLOR_BG},
        inset 2px 2px 0 rgba(0, 0, 0, 0.25),
        inset -1px -1px 0 rgba(255, 255, 255, 0.18);
    }
    .dungeon-btn--action.dungeon-btn--pressed {
      background: #8a2a2a;
      box-shadow:
        0 0 0 0 ${COLOR_ACTION_BG},
        inset 2px 2px 0 rgba(0, 0, 0, 0.35),
        inset -1px -1px 0 rgba(255, 255, 255, 0.15);
    }
  `;
  document.head.appendChild(style);

  const pad = document.createElement("div");
  pad.classList.add("mobile-pad");
  pad.setAttribute("aria-hidden", "true");

  type Cell =
    | { type: "empty"; area: string }
    | { type: "dir"; key: "up" | "down" | "left" | "right"; area: string }
    | { type: "action"; area: string };

  const cells: Cell[] = [
    { type: "empty", area: "1 / 1" },
    { type: "dir", key: "up", area: "1 / 2" },
    { type: "empty", area: "1 / 3" },
    { type: "dir", key: "left", area: "2 / 1" },
    { type: "action", area: "2 / 2" },
    { type: "dir", key: "right", area: "2 / 3" },
    { type: "empty", area: "3 / 1" },
    { type: "dir", key: "down", area: "3 / 2" },
    { type: "empty", area: "3 / 3" },
  ];

  cells.forEach((c) => {
    if (c.type === "empty") {
      const spacer = document.createElement("div");
      spacer.style.gridArea = c.area;
      pad.appendChild(spacer);
      return;
    }

    const btn = makeButton(c.type === "action" ? "action" : c.key, c.area);

    const setPressed = (on: boolean) => {
      btn.classList.toggle("dungeon-btn--pressed", on);
      if (c.type === "dir") {
        state[c.key] = on;
      } else if (c.type === "action" && on) {
        fireSpaceAction();
      }
    };

    btn.addEventListener("touchstart", (e) => { e.preventDefault(); setPressed(true); });
    btn.addEventListener("touchend", (e) => { e.preventDefault(); setPressed(false); });
    btn.addEventListener("touchcancel", (e) => { e.preventDefault(); setPressed(false); });
    // Also wire mouse for DevTools device emulation (which doesn't simulate touch reliably)
    btn.addEventListener("mousedown", (e) => { e.preventDefault(); setPressed(true); });
    btn.addEventListener("mouseup", (e) => { e.preventDefault(); setPressed(false); });
    btn.addEventListener("mouseleave", () => setPressed(false));

    pad.appendChild(btn);
  });

  document.body.appendChild(pad);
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
// Patch k.isKeyPressed to honour the action button tap.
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
