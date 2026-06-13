# Anshuman's World Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal website as a top-down 2D RPG explorer where visitors learn about Anshuman by talking to NPCs in a small village, with an always-accessible resume and a hidden boss-fight reward.

**Architecture:** Single-page Vite app. KaPlay handles game (canvas-based, scenes, sprites, collisions). Plain DOM handles resume modal, HUD, mobile controls — sits above canvas, no engine coupling. All NPC copy and resume data centralized in `content.ts` for easy editing. Game state persists in `localStorage`. The hidden contact form POSTs to a Vercel/Netlify built-in form handler — the only "backend."

**Tech Stack:** TypeScript, Vite, KaPlay 3000+, Vitest (with happy-dom), Vercel deploy.

---

## File structure

```
anshumans-world/
├── public/
│   ├── assets/
│   │   ├── tiles/             # Kenney CC0 tileset PNGs
│   │   ├── characters/        # OGA + custom protagonist
│   │   ├── ui/                # Kenney UI panels
│   │   └── audio/             # BGM + SFX
│   └── resume.pdf
├── src/
│   ├── main.ts                # Entry: KaPlay init, scene registration, route dispatch
│   ├── engine/
│   │   ├── kaplay.ts          # KaPlay singleton config
│   │   └── assets.ts          # Asset loading manifest
│   ├── scenes/
│   │   ├── title.ts
│   │   ├── village.ts
│   │   ├── interior.ts        # Shared interior scene builder
│   │   └── cave.ts            # Boss arena
│   ├── npc/
│   │   ├── npc.ts             # NPC factory + interaction zone
│   │   └── placements.ts      # NPC positions per scene
│   ├── dialogue/
│   │   ├── box.ts             # Dialogue box DOM overlay
│   │   └── state.ts           # Pure dialogue state machine
│   ├── combat/
│   │   ├── player.ts          # Player HP, attack, dash math
│   │   └── boss.ts            # Boss HP + AI state machine
│   ├── ui/
│   │   ├── resume-modal.ts    # DOM modal
│   │   ├── hud.ts             # Top-right Resume button
│   │   └── mobile-controls.ts # On-screen D-pad + interact button
│   ├── content.ts             # ALL copy: NPC dialogue, resume data, boss text
│   ├── persistence.ts         # Typed localStorage wrapper
│   └── routes.ts              # /resume and /contact-secret URL handling
├── tests/
│   ├── persistence.test.ts
│   ├── content.test.ts
│   ├── dialogue-state.test.ts
│   ├── player-combat.test.ts
│   ├── boss-ai.test.ts
│   └── resume-modal.test.ts
├── index.html
├── resume.html                # Standalone /resume page
├── contact-secret.html        # Hidden contact form page
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
├── package.json
├── .gitignore
├── README.md
└── vercel.json                # Routing + form handling
```

**Decomposition rationale:** `content.ts` and `persistence.ts` have zero engine imports — editing copy or save logic never requires touching KaPlay code. Combat math (`combat/player.ts`, `combat/boss.ts`) is pure functions and a state machine — testable in isolation, then wired into the cave scene. The interior scene builder is one function reused by 5 interiors so they don't duplicate code.

---

## Phase 0 — Project Bootstrap

### Task 1: Initialize Vite + TypeScript + KaPlay + Vitest

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `.gitignore`, `index.html`, `src/main.ts`

- [ ] **Step 1: Init Vite project**

Run from `~/anshumans-world`:
```bash
npm create vite@latest . -- --template vanilla-ts
```
When prompted about non-empty directory, choose **"Ignore files and continue"**.

- [ ] **Step 2: Install runtime + dev deps**

```bash
npm install kaplay
npm install -D vitest happy-dom @types/node
```

- [ ] **Step 3: Replace `vite.config.ts`**

```ts
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target: "es2020",
    rollupOptions: {
      input: {
        main: "index.html",
        resume: "resume.html",
        contactSecret: "contact-secret.html",
      },
    },
  },
});
```

- [ ] **Step 4: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "happy-dom",
    globals: true,
  },
});
```

- [ ] **Step 5: Replace `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals"]
  },
  "include": ["src", "tests"]
}
```

- [ ] **Step 6: Replace `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Anshuman's World</title>
    <style>
      html, body { margin: 0; padding: 0; background: #000; overflow: hidden; }
      #game { display: block; margin: 0 auto; image-rendering: pixelated; }
    </style>
  </head>
  <body>
    <canvas id="game"></canvas>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 7: Replace `src/main.ts` with a minimal hello**

```ts
console.log("Anshuman's World — boot");
```

- [ ] **Step 8: Add scripts to `package.json`**

In `package.json`, set `"scripts"` to:
```json
{
  "dev": "vite",
  "build": "tsc --noEmit && vite build",
  "preview": "vite preview",
  "test": "vitest"
}
```

- [ ] **Step 9: Verify the dev server starts**

```bash
npm run dev
```
Expected: Vite prints `Local: http://localhost:5173/`. Open the URL — console shows "Anshuman's World — boot". Stop with Ctrl+C.

- [ ] **Step 10: Verify tests run**

```bash
npm test -- --run
```
Expected: `No test files found` (zero tests so far) and exit code 0 with `--run` flag, or interactive watch mode exits cleanly.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: bootstrap Vite + TS + KaPlay + Vitest"
```

---

### Task 2: Download CC0 art and audio assets

**Files:**
- Create: `public/assets/` with subfolders for tiles, characters, ui, audio
- Create: `public/assets/README.md` (provenance log)

- [ ] **Step 1: Create the assets folders**

```bash
mkdir -p public/assets/{tiles,characters,ui,audio}
```

- [ ] **Step 2: Download Kenney Tiny Town**

```bash
curl -L -o /tmp/tiny-town.zip "https://kenney.nl/media/pages/assets/tiny-town/9dd99d4b58-1677578774/kenney_tiny-town.zip"
unzip -q -o /tmp/tiny-town.zip -d /tmp/tiny-town
cp /tmp/tiny-town/Tilemap/*.png public/assets/tiles/
mv public/assets/tiles/tilemap.png public/assets/tiles/tiny-town.png 2>/dev/null || true
```

If the URL has changed, browse `https://kenney.nl/assets/tiny-town`, click Download, replace the URL above.

- [ ] **Step 3: Download Kenney Tiny Dungeon**

```bash
curl -L -o /tmp/tiny-dungeon.zip "https://kenney.nl/media/pages/assets/tiny-dungeon/4a1c4b06ad-1677578769/kenney_tiny-dungeon.zip"
unzip -q -o /tmp/tiny-dungeon.zip -d /tmp/tiny-dungeon
cp /tmp/tiny-dungeon/Tilemap/*.png public/assets/tiles/
mv public/assets/tiles/tilemap.png public/assets/tiles/tiny-dungeon.png 2>/dev/null || true
```

- [ ] **Step 4: Download Kenney Roguelike/RPG Pack**

Browse `https://kenney.nl/assets/roguelike-rpg-pack`, click Download, save to `/tmp/roguelike-rpg.zip`. Then:
```bash
unzip -q -o /tmp/roguelike-rpg.zip -d /tmp/roguelike-rpg
cp /tmp/roguelike-rpg/Spritesheet/*.png public/assets/tiles/
```

- [ ] **Step 5: Download Top Down Adventure Assets (OGA)**

Browse `https://opengameart.org/content/top-down-adventure-assets`, download the zip, save to `/tmp/top-down-adventure.zip`. Then:
```bash
unzip -q -o /tmp/top-down-adventure.zip -d /tmp/top-down-adventure
cp /tmp/top-down-adventure/*.png public/assets/characters/ 2>/dev/null || true
find /tmp/top-down-adventure -name "*.png" -exec cp {} public/assets/characters/ \;
```

- [ ] **Step 6: Download Tiny Creatures (boss goblin)**

Browse `https://opengameart.org/content/tiny-creatures`, download, save to `/tmp/tiny-creatures.zip`. Then:
```bash
unzip -q -o /tmp/tiny-creatures.zip -d /tmp/tiny-creatures
find /tmp/tiny-creatures -iname "*goblin*" -exec cp {} public/assets/characters/ \;
```

- [ ] **Step 7: Download Kenney UI Pack RPG Expansion**

```bash
curl -L -o /tmp/ui-pack-rpg.zip "https://kenney.nl/media/pages/assets/ui-pack-rpg-expansion/47b04cad44-1677578794/kenney_ui-pack-rpg-expansion.zip"
unzip -q -o /tmp/ui-pack-rpg.zip -d /tmp/ui-pack-rpg
find /tmp/ui-pack-rpg -iname "panel*.png" -exec cp {} public/assets/ui/ \;
```

- [ ] **Step 8: Download a chiptune BGM track**

Browse `https://opengameart.org/content/15-melodic-rpg-chiptunes`, download the zip, save to `/tmp/chiptunes.zip`. Then:
```bash
unzip -q -o /tmp/chiptunes.zip -d /tmp/chiptunes
find /tmp/chiptunes -iname "*town*" -exec cp {} public/assets/audio/bgm-village.ogg \; 2>/dev/null || \
  find /tmp/chiptunes -iname "*.ogg" | head -1 | xargs -I{} cp {} public/assets/audio/bgm-village.ogg
```

- [ ] **Step 9: Write provenance log**

Create `public/assets/README.md`:

```markdown
# Asset Provenance

All assets are public domain (CC0). Listed for record-keeping; no attribution required by license.

| File(s) | Source | License | URL |
|---|---|---|---|
| tiles/tiny-town.png | Kenney Tiny Town | CC0 | https://kenney.nl/assets/tiny-town |
| tiles/tiny-dungeon.png | Kenney Tiny Dungeon | CC0 | https://kenney.nl/assets/tiny-dungeon |
| tiles/roguelike*.png | Kenney Roguelike/RPG Pack | CC0 | https://kenney.nl/assets/roguelike-rpg-pack |
| characters/*.png (non-goblin, non-custom) | OpenGameArt Top Down Adventure Assets | CC0 | https://opengameart.org/content/top-down-adventure-assets |
| characters/goblin*.png | OpenGameArt Tiny Creatures (clintbellanger) | CC0 | https://opengameart.org/content/tiny-creatures |
| ui/panel*.png | Kenney UI Pack RPG Expansion | CC0 | https://kenney.nl/assets/ui-pack-rpg-expansion |
| audio/bgm-village.ogg | OpenGameArt 15 Melodic RPG Chiptunes | CC0 | https://opengameart.org/content/15-melodic-rpg-chiptunes |
```

- [ ] **Step 10: Verify assets land**

```bash
ls public/assets/tiles | head
ls public/assets/characters | head
ls public/assets/ui | head
ls public/assets/audio
```
Expected: each folder has at least one file. Tiles ≥ 3 PNGs.

- [ ] **Step 11: Commit**

```bash
git add public/assets/
git commit -m "feat: add CC0 art and audio assets"
```

---

## Phase 1 — Foundation

### Task 3: Persistence wrapper (TDD)

**Files:**
- Create: `src/persistence.ts`
- Create: `tests/persistence.test.ts`

- [ ] **Step 1: Write failing tests**

`tests/persistence.test.ts`:
```ts
import { describe, it, expect, beforeEach } from "vitest";
import { save, load, reset } from "../src/persistence";

describe("persistence", () => {
  beforeEach(() => localStorage.clear());

  it("returns defaults when nothing saved", () => {
    const state = load();
    expect(state.npcsSpoken).toEqual([]);
    expect(state.bossDefeated).toBe(false);
    expect(state.muted).toBe(false);
    expect(state.lastPosition).toBeNull();
  });

  it("round-trips a saved state", () => {
    save({
      npcsSpoken: ["welcome", "boss"],
      bossDefeated: true,
      muted: true,
      lastPosition: { x: 100, y: 50, scene: "village" },
    });
    const state = load();
    expect(state.npcsSpoken).toEqual(["welcome", "boss"]);
    expect(state.bossDefeated).toBe(true);
    expect(state.lastPosition).toEqual({ x: 100, y: 50, scene: "village" });
  });

  it("reset clears all keys", () => {
    save({ npcsSpoken: ["a"], bossDefeated: true, muted: true, lastPosition: null });
    reset();
    expect(load().npcsSpoken).toEqual([]);
    expect(load().bossDefeated).toBe(false);
  });

  it("gracefully handles corrupt JSON", () => {
    localStorage.setItem("aw.npcs_spoken", "{not json");
    expect(() => load()).not.toThrow();
    expect(load().npcsSpoken).toEqual([]);
  });
});
```

- [ ] **Step 2: Run tests — confirm they fail**

```bash
npm test -- --run persistence
```
Expected: fails — module not found.

- [ ] **Step 3: Implement `src/persistence.ts`**

```ts
export type Position = { x: number; y: number; scene: string };
export type SaveState = {
  npcsSpoken: string[];
  bossDefeated: boolean;
  muted: boolean;
  lastPosition: Position | null;
};

const KEYS = {
  npcs: "aw.npcs_spoken",
  boss: "aw.boss_defeated",
  muted: "aw.muted",
  pos: "aw.last_position",
} as const;

function safeJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}

export function load(): SaveState {
  return {
    npcsSpoken: safeJSON<string[]>(localStorage.getItem(KEYS.npcs), []),
    bossDefeated: safeJSON<boolean>(localStorage.getItem(KEYS.boss), false),
    muted: safeJSON<boolean>(localStorage.getItem(KEYS.muted), false),
    lastPosition: safeJSON<Position | null>(localStorage.getItem(KEYS.pos), null),
  };
}

export function save(state: SaveState): void {
  localStorage.setItem(KEYS.npcs, JSON.stringify(state.npcsSpoken));
  localStorage.setItem(KEYS.boss, JSON.stringify(state.bossDefeated));
  localStorage.setItem(KEYS.muted, JSON.stringify(state.muted));
  localStorage.setItem(KEYS.pos, JSON.stringify(state.lastPosition));
}

export function reset(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}

export function markNpcSpoken(id: string): void {
  const state = load();
  if (!state.npcsSpoken.includes(id)) {
    state.npcsSpoken.push(id);
    save(state);
  }
}

export function markBossDefeated(): void {
  const state = load();
  state.bossDefeated = true;
  save(state);
}
```

- [ ] **Step 4: Run tests — confirm pass**

```bash
npm test -- --run persistence
```
Expected: 4 passing.

- [ ] **Step 5: Commit**

```bash
git add src/persistence.ts tests/persistence.test.ts
git commit -m "feat: typed localStorage persistence layer"
```

---

### Task 4: Content schema + types (TDD)

**Files:**
- Create: `src/content.ts`
- Create: `tests/content.test.ts`

- [ ] **Step 1: Write failing tests**

`tests/content.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { CONTENT, getNpc, NPC_IDS } from "../src/content";

describe("content", () => {
  it("has all 8 overworld NPCs + boss", () => {
    expect(NPC_IDS).toEqual([
      "welcome", "the-boss", "colleague", "curator",
      "inventor", "professor", "barista", "mysterious-stranger", "goblin",
    ]);
  });

  it("every NPC has at least one greeting bubble", () => {
    NPC_IDS.forEach((id) => {
      const npc = getNpc(id);
      expect(npc.greeting.length).toBeGreaterThan(0);
    });
  });

  it("every NPC has a non-empty name and topic", () => {
    NPC_IDS.forEach((id) => {
      const npc = getNpc(id);
      expect(npc.name).toMatch(/.+/);
      expect(npc.topic).toMatch(/.+/);
    });
  });

  it("resume data has required fields", () => {
    expect(CONTENT.resume.name).toMatch(/.+/);
    expect(CONTENT.resume.headline).toMatch(/.+/);
    expect(CONTENT.resume.experience.length).toBeGreaterThan(0);
  });

  it("getNpc throws on unknown id", () => {
    // @ts-expect-error
    expect(() => getNpc("nope")).toThrow();
  });
});
```

- [ ] **Step 2: Run tests — confirm they fail**

```bash
npm test -- --run content
```
Expected: fails — module not found.

- [ ] **Step 3: Implement `src/content.ts`**

```ts
export type NpcId =
  | "welcome" | "the-boss" | "colleague" | "curator"
  | "inventor" | "professor" | "barista" | "mysterious-stranger" | "goblin";

export const NPC_IDS: NpcId[] = [
  "welcome", "the-boss", "colleague", "curator",
  "inventor", "professor", "barista", "mysterious-stranger", "goblin",
];

export type DialogueBubble = { text: string; choices?: { label: string; next: number }[] };

export type Npc = {
  id: NpcId;
  name: string;
  topic: string;
  sprite: string;          // filename in public/assets/characters/
  greeting: DialogueBubble[];
};

export type ResumeData = {
  name: string;
  headline: string;
  contact: { email: string; linkedin?: string; github?: string };
  experience: { company: string; role: string; period: string; bullets: string[] }[];
  education: { school: string; degree: string; period: string }[];
  awards: { title: string; year: string }[];
  pdfUrl: string;
};

export const CONTENT = {
  npcs: {
    welcome: {
      id: "welcome",
      name: "Guide",
      topic: "Tutorial",
      sprite: "npc-sage.png",
      greeting: [
        { text: "Welcome to my world! Use WASD or arrow keys to walk." },
        { text: "Press SPACE to talk to people. Press R any time for my resume." },
        { text: "Each villager has a story about me. Explore!" },
      ],
    },
    "the-boss": {
      id: "the-boss",
      name: "The Boss",
      topic: "Career",
      sprite: "npc-suit.png",
      greeting: [
        { text: "[PLACEHOLDER] Career arc bubble 1." },
        { text: "[PLACEHOLDER] Career arc bubble 2." },
      ],
    },
    colleague: {
      id: "colleague", name: "Colleague", topic: "Project",
      sprite: "npc-worker.png",
      greeting: [{ text: "[PLACEHOLDER] Project deep-dive bubble 1." }],
    },
    curator: {
      id: "curator", name: "Curator", topic: "Awards",
      sprite: "npc-scholar.png",
      greeting: [{ text: "[PLACEHOLDER] Awards bubble 1." }],
    },
    inventor: {
      id: "inventor", name: "Inventor", topic: "Side projects",
      sprite: "npc-tinkerer.png",
      greeting: [{ text: "[PLACEHOLDER] Side projects bubble 1." }],
    },
    professor: {
      id: "professor", name: "Professor", topic: "Education",
      sprite: "npc-robed.png",
      greeting: [{ text: "[PLACEHOLDER] Education bubble 1." }],
    },
    barista: {
      id: "barista", name: "Barista", topic: "Personality & books",
      sprite: "npc-apron.png",
      greeting: [{ text: "[PLACEHOLDER] Personality + books I love bubble 1." }],
    },
    "mysterious-stranger": {
      id: "mysterious-stranger", name: "???", topic: "Hint",
      sprite: "npc-hooded.png",
      greeting: [{ text: "Trees that hide more than shade... look east." }],
    },
    goblin: {
      id: "goblin", name: "Procrastination Goblin", topic: "Boss",
      sprite: "goblin.png",
      greeting: [{ text: "You can fight me later. There's always... later." }],
    },
  } satisfies Record<NpcId, Npc>,
  resume: {
    name: "Anshuman",
    headline: "[PLACEHOLDER] One-line headline",
    contact: { email: "[placeholder]@example.com" },
    experience: [
      { company: "[Company]", role: "[Role]", period: "[YYYY–YYYY]", bullets: ["[bullet]"] },
    ],
    education: [{ school: "[School]", degree: "[Degree]", period: "[YYYY–YYYY]" }],
    awards: [{ title: "[Award]", year: "[YYYY]" }],
    pdfUrl: "/resume.pdf",
  } satisfies ResumeData,
};

export function getNpc(id: NpcId): Npc {
  const npc = CONTENT.npcs[id];
  if (!npc) throw new Error(`Unknown NPC id: ${id}`);
  return npc;
}
```

- [ ] **Step 4: Run tests — confirm pass**

```bash
npm test -- --run content
```
Expected: 5 passing.

- [ ] **Step 5: Commit**

```bash
git add src/content.ts tests/content.test.ts
git commit -m "feat: content schema for NPCs and resume"
```

---

### Task 5: KaPlay engine bootstrap + title scene

**Files:**
- Create: `src/engine/kaplay.ts`, `src/engine/assets.ts`, `src/scenes/title.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Write `src/engine/kaplay.ts`**

```ts
import kaplay from "kaplay";

export const k = kaplay({
  width: 320,
  height: 240,
  scale: 3,
  canvas: document.querySelector("#game") as HTMLCanvasElement,
  background: [20, 20, 40],
  letterbox: true,
  global: false,
  debug: false,
});
```

- [ ] **Step 2: Write `src/engine/assets.ts`**

```ts
import { k } from "./kaplay";

// Slices the OGA Top Down Adventure player sheet. Adjust frame coords if your
// downloaded file differs — open the PNG and inspect to confirm 16x16 frames.
export function loadAssets(): void {
  k.loadSprite("player", "/assets/characters/player.png", {
    sliceX: 4, sliceY: 4,
    anims: {
      "idle-down": 0,
      "walk-down": { from: 0, to: 3, loop: true, speed: 8 },
      "idle-left": 4,
      "walk-left": { from: 4, to: 7, loop: true, speed: 8 },
      "idle-right": 8,
      "walk-right": { from: 8, to: 11, loop: true, speed: 8 },
      "idle-up": 12,
      "walk-up": { from: 12, to: 15, loop: true, speed: 8 },
    },
  });

  k.loadSprite("tiny-town", "/assets/tiles/tiny-town.png", {
    sliceX: 12, sliceY: 11,
  });

  k.loadSprite("tiny-dungeon", "/assets/tiles/tiny-dungeon.png", {
    sliceX: 12, sliceY: 11,
  });

  k.loadSprite("goblin", "/assets/characters/goblin.png", { sliceX: 4, sliceY: 1 });

  k.loadSound("bgm-village", "/assets/audio/bgm-village.ogg");
}
```

If a sprite filename differs from what landed in `public/assets/`, rename the actual file to match, or change the path here.

- [ ] **Step 3: Write `src/scenes/title.ts`**

```ts
import { k } from "../engine/kaplay";

export function registerTitleScene(): void {
  k.scene("title", () => {
    k.add([
      k.text("Anshuman's World", { size: 24 }),
      k.pos(k.center().x, k.center().y - 30),
      k.anchor("center"),
    ]);
    k.add([
      k.text("Press SPACE to begin", { size: 10 }),
      k.pos(k.center().x, k.center().y + 10),
      k.anchor("center"),
    ]);
    k.onKeyPress("space", () => k.go("village"));
  });
}
```

- [ ] **Step 4: Update `src/main.ts`**

```ts
import { k } from "./engine/kaplay";
import { loadAssets } from "./engine/assets";
import { registerTitleScene } from "./scenes/title";

loadAssets();
registerTitleScene();

k.scene("village", () => {
  k.add([k.text("Village placeholder", { size: 16 }), k.pos(20, 20)]);
});

k.go("title");
```

- [ ] **Step 5: Run dev server, verify title shows**

```bash
npm run dev
```
Open `http://localhost:5173/`. Expect "Anshuman's World" + "Press SPACE to begin". Pressing Space shows "Village placeholder". Stop with Ctrl+C.

- [ ] **Step 6: Commit**

```bash
git add src/engine src/scenes/title.ts src/main.ts
git commit -m "feat: KaPlay engine bootstrap + title scene"
```

---

### Task 6: Village outdoor scene with tilemap

**Files:**
- Create: `src/scenes/village.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Write `src/scenes/village.ts`**

```ts
import { k } from "../engine/kaplay";

// Legend:
//   #  wall / tree boundary
//   .  grass walkable
//   o  office district door
//   t  trophy hall door
//   c  cafe & reading nook door
//   w  workshop door
//   e  education door
//   T  tree cluster hiding cave (walkable gap at position behind it)
//   p  player spawn
const MAP = [
  "########################",
  "#......................#",
  "#..o........t..........#",
  "#......................#",
  "#......................#",
  "#..............T.T.....#",
  "#...........p..........#",
  "#..............T.T.....#",
  "#......................#",
  "#......................#",
  "#..w........e..........#",
  "#......................#",
  "#..........c...........#",
  "#......................#",
  "########################",
];

const TILE = 16;

export function registerVillageScene(): void {
  k.scene("village", () => {
    k.addLevel(MAP, {
      tileWidth: TILE,
      tileHeight: TILE,
      tiles: {
        "#": () => [
          k.sprite("tiny-town", { frame: 5 }),     // tree/wall frame
          k.area(),
          k.body({ isStatic: true }),
        ],
        ".": () => [k.sprite("tiny-town", { frame: 0 })], // grass
        "T": () => [
          k.sprite("tiny-town", { frame: 5 }),
          k.area(),
          k.body({ isStatic: true }),
          "tree-cluster",
        ],
        "o": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "office" }],
        "t": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "trophy" }],
        "c": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "cafe" }],
        "w": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "workshop" }],
        "e": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "education" }],
        "p": () => [k.sprite("tiny-town", { frame: 0 })],   // grass under player spawn
      },
    });

    // placeholder NPCs and player placed in next tasks
    k.add([
      k.text("Village", { size: 8 }),
      k.pos(8, 8),
      k.fixed(),
    ]);
  });
}
```

Tile frame numbers (`frame: 0`, `5`, `60`) are best-guess for Tiny Town's grid. Adjust by opening the PNG and counting columns/rows. Wrong frame is purely cosmetic — the scene still runs.

- [ ] **Step 2: Wire into `src/main.ts`**

Replace the inline village stub with:
```ts
import { k } from "./engine/kaplay";
import { loadAssets } from "./engine/assets";
import { registerTitleScene } from "./scenes/title";
import { registerVillageScene } from "./scenes/village";

loadAssets();
registerTitleScene();
registerVillageScene();
k.go("title");
```

- [ ] **Step 3: Smoke test**

```bash
npm run dev
```
Press SPACE on title — village renders a grid of grass with walls. Tiles may look off if frame numbers don't match the actual tileset; that's expected and fixed in Task 29. Stop server.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/village.ts src/main.ts
git commit -m "feat: village outdoor scene with tilemap layout"
```

---

### Task 7: Player character + 4-directional movement + camera

**Files:**
- Modify: `src/scenes/village.ts`

- [ ] **Step 1: Add player spawn and movement to village scene**

In `src/scenes/village.ts`, add this after the `addLevel(...)` call inside `k.scene("village", () => { ... })`:

```ts
    // Player spawn (find "p" tile coordinate in MAP)
    let spawn = { x: 0, y: 0 };
    MAP.forEach((row, y) => {
      const x = row.indexOf("p");
      if (x !== -1) spawn = { x: x * TILE, y: y * TILE };
    });

    const player = k.add([
      k.sprite("player", { anim: "idle-down" }),
      k.pos(spawn.x, spawn.y),
      k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
      k.body(),
      k.anchor("top"),
      "player",
    ]);

    const SPEED = 80;
    let facing: "up" | "down" | "left" | "right" = "down";

    k.onUpdate(() => {
      const dir = k.vec2(0, 0);
      if (k.isKeyDown("left") || k.isKeyDown("a")) { dir.x -= 1; facing = "left"; }
      if (k.isKeyDown("right") || k.isKeyDown("d")) { dir.x += 1; facing = "right"; }
      if (k.isKeyDown("up") || k.isKeyDown("w")) { dir.y -= 1; facing = "up"; }
      if (k.isKeyDown("down") || k.isKeyDown("s")) { dir.y += 1; facing = "down"; }

      if (dir.x !== 0 || dir.y !== 0) {
        player.move(dir.unit().scale(SPEED));
        const anim = `walk-${facing}`;
        if (player.curAnim() !== anim) player.play(anim);
      } else {
        const anim = `idle-${facing}`;
        if (player.curAnim() !== anim) player.play(anim);
      }

      k.camPos(player.pos);
    });
```

- [ ] **Step 2: Smoke test**

```bash
npm run dev
```
Press SPACE on title. Walk with WASD/arrows. Player faces 4 directions, animates while walking, camera follows. Walls stop the player. Stop server.

- [ ] **Step 3: Commit**

```bash
git add src/scenes/village.ts
git commit -m "feat: player movement with 4-directional anim and camera follow"
```

---

## Phase 2 — NPCs and Dialogue

### Task 8: Dialogue state machine (TDD)

**Files:**
- Create: `src/dialogue/state.ts`
- Create: `tests/dialogue-state.test.ts`

- [ ] **Step 1: Write failing tests**

`tests/dialogue-state.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { createDialogueState } from "../src/dialogue/state";

const bubbles = [
  { text: "Hello" },
  { text: "Want to chat more?", choices: [
    { label: "Yes", next: 2 },
    { label: "No", next: 3 },
  ]},
  { text: "Cool, here's more." },
  { text: "OK, bye!" },
];

describe("dialogue state", () => {
  it("starts at bubble 0", () => {
    const s = createDialogueState(bubbles);
    expect(s.current()).toEqual({ text: "Hello" });
    expect(s.isDone()).toBe(false);
  });

  it("advances linearly", () => {
    const s = createDialogueState(bubbles);
    s.advance();
    expect(s.current().text).toBe("Want to chat more?");
  });

  it("respects choice branches", () => {
    const s = createDialogueState(bubbles);
    s.advance();
    s.choose(0); // Yes -> next: 2
    expect(s.current().text).toBe("Cool, here's more.");
  });

  it("marks done after last bubble", () => {
    const s = createDialogueState(bubbles);
    s.advance(); s.choose(1); // No -> next: 3
    expect(s.current().text).toBe("OK, bye!");
    s.advance();
    expect(s.isDone()).toBe(true);
  });

  it("hasChoices reflects current bubble", () => {
    const s = createDialogueState(bubbles);
    expect(s.hasChoices()).toBe(false);
    s.advance();
    expect(s.hasChoices()).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests — confirm they fail**

```bash
npm test -- --run dialogue-state
```
Expected: fails — module not found.

- [ ] **Step 3: Implement `src/dialogue/state.ts`**

```ts
import type { DialogueBubble } from "../content";

export type DialogueState = {
  current(): DialogueBubble;
  advance(): void;
  choose(choiceIndex: number): void;
  hasChoices(): boolean;
  isDone(): boolean;
};

export function createDialogueState(bubbles: DialogueBubble[]): DialogueState {
  let index = 0;
  let done = false;
  return {
    current: () => bubbles[index],
    advance() {
      if (done) return;
      if (index + 1 >= bubbles.length) { done = true; return; }
      index += 1;
    },
    choose(choiceIndex: number) {
      const choices = bubbles[index].choices;
      if (!choices || !choices[choiceIndex]) return;
      const target = choices[choiceIndex].next;
      if (target >= bubbles.length) { done = true; return; }
      index = target;
    },
    hasChoices: () => Boolean(bubbles[index].choices?.length),
    isDone: () => done,
  };
}
```

- [ ] **Step 4: Run tests — confirm pass**

```bash
npm test -- --run dialogue-state
```
Expected: 5 passing.

- [ ] **Step 5: Commit**

```bash
git add src/dialogue/state.ts tests/dialogue-state.test.ts
git commit -m "feat: dialogue state machine"
```

---

### Task 9: Dialogue box DOM overlay

**Files:**
- Create: `src/dialogue/box.ts`

- [ ] **Step 1: Implement the DOM dialogue box**

`src/dialogue/box.ts`:
```ts
import type { DialogueBubble } from "../content";
import { createDialogueState } from "./state";

let active: { close: () => void } | null = null;

export function isDialogueOpen(): boolean {
  return active !== null;
}

export function openDialogue(name: string, bubbles: DialogueBubble[], onClose?: () => void): void {
  if (active) active.close();
  const state = createDialogueState(bubbles);

  const root = document.createElement("div");
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", `Dialogue with ${name}`);
  root.style.cssText = `
    position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
    width: min(640px, 90vw); padding: 14px 18px; box-sizing: border-box;
    background: rgba(20, 20, 40, 0.95); color: #fff;
    border: 2px solid #fff; border-radius: 8px;
    font-family: ui-monospace, monospace; font-size: 14px; line-height: 1.4;
    z-index: 100;
  `;
  const heading = document.createElement("div");
  heading.textContent = name;
  heading.style.cssText = "font-weight: bold; margin-bottom: 6px; color: #ffd700;";

  const body = document.createElement("div");
  const choices = document.createElement("div");
  choices.style.cssText = "margin-top: 8px; display: flex; gap: 8px;";

  const hint = document.createElement("div");
  hint.style.cssText = "margin-top: 6px; font-size: 11px; opacity: 0.7;";

  root.append(heading, body, choices, hint);
  document.body.appendChild(root);

  function render() {
    const bubble = state.current();
    body.textContent = bubble.text;
    choices.innerHTML = "";
    if (state.hasChoices()) {
      bubble.choices!.forEach((c, i) => {
        const btn = document.createElement("button");
        btn.textContent = `${i + 1}. ${c.label}`;
        btn.style.cssText = "padding: 4px 10px; cursor: pointer; background: #333; color: #fff; border: 1px solid #fff; border-radius: 4px;";
        btn.onclick = () => { state.choose(i); render(); };
        choices.appendChild(btn);
      });
      hint.textContent = "Click an option or press 1/2";
    } else {
      hint.textContent = state.isDone() ? "Press SPACE to close" : "Press SPACE to continue";
    }
  }
  render();

  const onKey = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter" || e.key === "e") {
      if (state.hasChoices()) return;
      if (state.isDone()) { close(); return; }
      state.advance();
      render();
    } else if (e.key === "1" || e.key === "2") {
      if (state.hasChoices()) {
        state.choose(parseInt(e.key, 10) - 1);
        render();
      }
    } else if (e.key === "Escape") {
      close();
    }
  };
  window.addEventListener("keydown", onKey);

  function close() {
    window.removeEventListener("keydown", onKey);
    root.remove();
    active = null;
    onClose?.();
  }
  active = { close };
}
```

- [ ] **Step 2: Quick visual test from console**

Add a one-shot test trigger in `src/main.ts` just below `k.go("title");`:

```ts
// Temp: press T to test dialogue
window.addEventListener("keydown", (e) => {
  if (e.key === "t") {
    import("./dialogue/box").then(({ openDialogue }) => {
      openDialogue("Tester", [
        { text: "First bubble." },
        { text: "Choose:", choices: [{ label: "A", next: 2 }, { label: "B", next: 3 }] },
        { text: "Branch A reached." },
        { text: "Branch B reached." },
      ]);
    });
  }
});
```

Run `npm run dev`, press T, verify dialogue opens, advances on SPACE, branches on 1/2.

- [ ] **Step 3: Remove the temp trigger**

Delete the `window.addEventListener("keydown", ...)` block you just added.

- [ ] **Step 4: Commit**

```bash
git add src/dialogue/box.ts
git commit -m "feat: dialogue box DOM overlay"
```

---

### Task 10: NPC factory + interaction zones

**Files:**
- Create: `src/npc/npc.ts`
- Create: `src/npc/placements.ts`

- [ ] **Step 1: Write `src/npc/npc.ts`**

```ts
import { k } from "../engine/kaplay";
import { getNpc, type NpcId } from "../content";
import { openDialogue, isDialogueOpen } from "../dialogue/box";
import { markNpcSpoken } from "../persistence";

export function spawnNpc(id: NpcId, x: number, y: number): void {
  const data = getNpc(id);

  // Pre-load the sprite if not already loaded. Treat missing sprite as a
  // soft failure — show a magenta square so the NPC is still interactable.
  let spriteName = `npc-${id}`;
  try {
    k.loadSprite(spriteName, `/assets/characters/${data.sprite}`);
  } catch {
    spriteName = "missing-npc";
    if (!k.getSprite("missing-npc")) {
      // Build a tiny magenta sprite as fallback
      const canvas = document.createElement("canvas");
      canvas.width = 16; canvas.height = 16;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#f0f"; ctx.fillRect(0, 0, 16, 16);
      k.loadSprite("missing-npc", canvas.toDataURL());
    }
  }

  const npc = k.add([
    k.sprite(spriteName),
    k.pos(x, y),
    k.area(),
    k.body({ isStatic: true }),
    k.anchor("top"),
    "npc",
    { id, name: data.name },
  ]);

  // Interaction prompt above NPC
  const prompt = k.add([
    k.text("!", { size: 8 }),
    k.pos(x + 4, y - 8),
    k.color(255, 215, 0),
    k.opacity(0),
  ]);

  k.onUpdate(() => {
    const player = k.get("player")[0];
    if (!player) return;
    const dist = player.pos.dist(npc.pos);
    prompt.opacity = dist < 24 && !isDialogueOpen() ? 1 : 0;

    if (dist < 24 && (k.isKeyPressed("space") || k.isKeyPressed("e")) && !isDialogueOpen()) {
      openDialogue(data.name, data.greeting, () => markNpcSpoken(id));
    }
  });
}
```

- [ ] **Step 2: Write `src/npc/placements.ts`**

```ts
import type { NpcId } from "../content";

export type Placement = { id: NpcId; x: number; y: number };

export const VILLAGE_NPCS: Placement[] = [
  { id: "welcome", x: 16 * 12, y: 16 * 6 },           // near spawn
  { id: "mysterious-stranger", x: 16 * 17, y: 16 * 6 }, // near tree cluster
];

// Each interior gets the relevant NPC. Doors handled in Task 11.
export const INTERIOR_NPCS: Record<string, Placement[]> = {
  office: [
    { id: "the-boss", x: 16 * 4, y: 16 * 3 },
    { id: "colleague", x: 16 * 8, y: 16 * 3 },
  ],
  trophy: [{ id: "curator", x: 16 * 5, y: 16 * 3 }],
  workshop: [{ id: "inventor", x: 16 * 5, y: 16 * 3 }],
  education: [{ id: "professor", x: 16 * 5, y: 16 * 3 }],
  cafe: [{ id: "barista", x: 16 * 5, y: 16 * 3 }],
};
```

- [ ] **Step 3: Wire NPCs into village scene**

In `src/scenes/village.ts`, add at the top:
```ts
import { spawnNpc } from "../npc/npc";
import { VILLAGE_NPCS } from "../npc/placements";
```

And at the end of the `k.scene("village", () => { ... })` body, after the player update block:
```ts
    VILLAGE_NPCS.forEach((p) => spawnNpc(p.id, p.x, p.y));
```

- [ ] **Step 4: Smoke test**

```bash
npm run dev
```
Walk near the Welcome NPC, see "!" prompt, press SPACE → dialogue opens. Walk away, prompt vanishes. Stop server.

- [ ] **Step 5: Commit**

```bash
git add src/npc src/scenes/village.ts
git commit -m "feat: NPC factory with interaction zones; place 2 village NPCs"
```

---

### Task 11: Shared interior scene builder + door transitions

**Files:**
- Create: `src/scenes/interior.ts`
- Modify: `src/main.ts`, `src/scenes/village.ts`

- [ ] **Step 1: Write `src/scenes/interior.ts`**

```ts
import { k } from "../engine/kaplay";
import { spawnNpc } from "../npc/npc";
import { INTERIOR_NPCS } from "../npc/placements";

const TILE = 16;

// Small generic interior, 12x8 tiles. # = wall, . = floor, x = exit (door back).
const INTERIOR_MAP = [
  "############",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#####xx#####",
];

export function registerInteriorScenes(): void {
  Object.keys(INTERIOR_NPCS).forEach((sceneName) => {
    k.scene(sceneName, () => {
      k.addLevel(INTERIOR_MAP, {
        tileWidth: TILE,
        tileHeight: TILE,
        tiles: {
          "#": () => [
            k.sprite("tiny-dungeon", { frame: 5 }),
            k.area(),
            k.body({ isStatic: true }),
          ],
          ".": () => [k.sprite("tiny-dungeon", { frame: 0 })],
          "x": () => [
            k.sprite("tiny-dungeon", { frame: 60 }),
            k.area(),
            "exit",
          ],
        },
      });

      // Player spawn at exit
      const player = k.add([
        k.sprite("player", { anim: "idle-up" }),
        k.pos(5 * TILE, 6 * TILE),
        k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
        k.body(),
        k.anchor("top"),
        "player",
      ]);

      const SPEED = 80;
      let facing: "up" | "down" | "left" | "right" = "up";

      k.onUpdate(() => {
        const dir = k.vec2(0, 0);
        if (k.isKeyDown("left") || k.isKeyDown("a")) { dir.x -= 1; facing = "left"; }
        if (k.isKeyDown("right") || k.isKeyDown("d")) { dir.x += 1; facing = "right"; }
        if (k.isKeyDown("up") || k.isKeyDown("w")) { dir.y -= 1; facing = "up"; }
        if (k.isKeyDown("down") || k.isKeyDown("s")) { dir.y += 1; facing = "down"; }
        if (dir.x !== 0 || dir.y !== 0) {
          player.move(dir.unit().scale(SPEED));
          const anim = `walk-${facing}`;
          if (player.curAnim() !== anim) player.play(anim);
        } else {
          const anim = `idle-${facing}`;
          if (player.curAnim() !== anim) player.play(anim);
        }
        k.camPos(player.pos);
      });

      // Exit on stepping onto exit tile
      player.onCollide("exit", () => k.go("village"));

      INTERIOR_NPCS[sceneName].forEach((p) => spawnNpc(p.id, p.x, p.y));

      k.add([k.text(sceneName, { size: 8 }), k.pos(8, 8), k.fixed()]);
    });
  });
}
```

- [ ] **Step 2: Add door collision handling to village**

In `src/scenes/village.ts`, after `VILLAGE_NPCS.forEach(...)`:
```ts
    const playerRef = k.get("player")[0];
    if (playerRef) {
      playerRef.onCollide("door", (door) => {
        const to = (door as { to?: string }).to;
        if (to) k.go(to);
      });
    }
```

- [ ] **Step 3: Register interior scenes in `src/main.ts`**

```ts
import { registerInteriorScenes } from "./scenes/interior";
// ...
registerInteriorScenes();
```

- [ ] **Step 4: Smoke test**

```bash
npm run dev
```
Walk onto the `o` door tile → enters office interior with The Boss + Colleague NPCs. Walk to exit tile → returns to village. Repeat for `t`, `c`, `w`, `e`. Stop server.

- [ ] **Step 5: Commit**

```bash
git add src/scenes/interior.ts src/scenes/village.ts src/main.ts
git commit -m "feat: shared interior scene builder; door transitions for 5 buildings"
```

---

## Phase 3 — Resume and Mobile

### Task 12: Resume modal component (TDD)

**Files:**
- Create: `src/ui/resume-modal.ts`
- Create: `tests/resume-modal.test.ts`

- [ ] **Step 1: Write failing tests**

`tests/resume-modal.test.ts`:
```ts
import { describe, it, expect, beforeEach } from "vitest";
import { openResume, closeResume, isResumeOpen } from "../src/ui/resume-modal";

describe("resume modal", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    closeResume();
  });

  it("starts closed", () => {
    expect(isResumeOpen()).toBe(false);
  });

  it("openResume creates a dialog in the DOM", () => {
    openResume();
    expect(isResumeOpen()).toBe(true);
    expect(document.querySelector('[role="dialog"][aria-label="Resume"]')).toBeTruthy();
  });

  it("renders the resume name and headline", () => {
    openResume();
    const text = document.body.textContent ?? "";
    expect(text).toContain("Anshuman");
  });

  it("renders a Download PDF link", () => {
    openResume();
    const link = document.querySelector('a[download]') as HTMLAnchorElement;
    expect(link).toBeTruthy();
    expect(link.href).toContain("resume.pdf");
  });

  it("closeResume removes the dialog", () => {
    openResume();
    closeResume();
    expect(isResumeOpen()).toBe(false);
    expect(document.querySelector('[role="dialog"][aria-label="Resume"]')).toBeNull();
  });

  it("Escape closes the modal", () => {
    openResume();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(isResumeOpen()).toBe(false);
  });
});
```

- [ ] **Step 2: Run tests — confirm they fail**

```bash
npm test -- --run resume-modal
```
Expected: fails — module not found.

- [ ] **Step 3: Implement `src/ui/resume-modal.ts`**

```ts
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
      <button id="resume-close" aria-label="Close" style="float: right; background: transparent; color: #fff; border: 1px solid #fff; padding: 4px 10px; cursor: pointer; border-radius: 4px;">✕</button>
      <h1 style="margin: 0;">${escape(r.name)}</h1>
      <p style="opacity: 0.85;">${escape(r.headline)}</p>
      <p>
        <a download href="${escape(r.pdfUrl)}" style="color: #ffd700;">⬇ Download PDF</a>
        &nbsp;|&nbsp;
        <a href="mailto:${escape(r.contact.email)}" style="color: #ffd700;">${escape(r.contact.email)}</a>
      </p>
      <h2>Experience</h2>
      <ul>${r.experience.map(e => `
        <li><strong>${escape(e.role)}</strong> — ${escape(e.company)} (${escape(e.period)})
          <ul>${e.bullets.map(b => `<li>${escape(b)}</li>`).join("")}</ul>
        </li>`).join("")}</ul>
      <h2>Education</h2>
      <ul>${r.education.map(e => `<li>${escape(e.degree)}, ${escape(e.school)} (${escape(e.period)})</li>`).join("")}</ul>
      <h2>Awards</h2>
      <ul>${r.awards.map(a => `<li>${escape(a.title)} — ${escape(a.year)}</li>`).join("")}</ul>
      <p style="margin-top: 24px;">
        <button id="resume-back" style="padding: 8px 16px; background: #333; color: #fff; border: 1px solid #fff; border-radius: 4px; cursor: pointer;">⬅ Back to game</button>
      </p>
    </div>
  `;
  document.body.appendChild(root);
  root.querySelector("#resume-close")?.addEventListener("click", closeResume);
  root.querySelector("#resume-back")?.addEventListener("click", closeResume);

  onKeyHandler = (e: KeyboardEvent) => { if (e.key === "Escape") closeResume(); };
  window.addEventListener("keydown", onKeyHandler);
}

export function closeResume(): void {
  if (root) { root.remove(); root = null; }
  if (onKeyHandler) { window.removeEventListener("keydown", onKeyHandler); onKeyHandler = null; }
}

function escape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
```

- [ ] **Step 4: Run tests — confirm pass**

```bash
npm test -- --run resume-modal
```
Expected: 6 passing.

- [ ] **Step 5: Commit**

```bash
git add src/ui/resume-modal.ts tests/resume-modal.test.ts
git commit -m "feat: resume modal with PDF + back button"
```

---

### Task 13: HUD with R hotkey and persistent Resume button

**Files:**
- Create: `src/ui/hud.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Write `src/ui/hud.ts`**

```ts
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
```

- [ ] **Step 2: Mount HUD in `src/main.ts`**

After `loadAssets()`:
```ts
import { mountHud } from "./ui/hud";
// ...
mountHud();
```

- [ ] **Step 3: Smoke test**

```bash
npm run dev
```
Title page shows the Resume button top-right. Press R → modal opens. Press Escape → closes. Click button → opens. Stop server.

- [ ] **Step 4: Commit**

```bash
git add src/ui/hud.ts src/main.ts
git commit -m "feat: HUD with always-visible Resume button + R hotkey"
```

---

### Task 14: /resume standalone route

**Files:**
- Create: `resume.html`
- Modify: `vite.config.ts` (already configured in Task 1, verify)
- Create: `vercel.json`

- [ ] **Step 1: Create `resume.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Anshuman — Resume</title>
    <style>
      body { font-family: ui-sans-serif, system-ui, sans-serif; max-width: 720px; margin: 24px auto; padding: 0 16px; line-height: 1.5; color: #222; }
      h1 { margin-bottom: 0; }
      h2 { margin-top: 24px; }
      a { color: #c47900; }
      .actions { margin: 16px 0; }
      .actions a { display: inline-block; padding: 8px 14px; background: #ffd700; color: #000; border-radius: 6px; text-decoration: none; font-weight: bold; margin-right: 8px; }
    </style>
  </head>
  <body>
    <div id="resume-root"></div>
    <script type="module" src="/src/routes/resume-page.ts"></script>
  </body>
</html>
```

- [ ] **Step 2: Create `src/routes/resume-page.ts`**

```ts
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
```

- [ ] **Step 3: Create `vercel.json` for URL rewriting**

```json
{
  "cleanUrls": true,
  "rewrites": [
    { "source": "/resume", "destination": "/resume.html" },
    { "source": "/contact-secret", "destination": "/contact-secret.html" }
  ]
}
```

- [ ] **Step 4: Smoke test in dev**

```bash
npm run dev
```
Open `http://localhost:5173/resume.html`. Renders resume without game. Open `/` — game loads. Stop server.

- [ ] **Step 5: Commit**

```bash
git add resume.html src/routes/ vercel.json
git commit -m "feat: /resume standalone route bypassing game"
```

---

### Task 15: Mobile detection + on-screen D-pad

**Files:**
- Create: `src/ui/mobile-controls.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Write `src/ui/mobile-controls.ts`**

```ts
import { k } from "../engine/kaplay";

export function isMobile(): boolean {
  return matchMedia("(pointer: coarse)").matches || window.innerWidth < 700;
}

const state = { up: false, down: false, left: false, right: false, interact: false };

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
  const cells: { key: keyof typeof state | null; pos: string }[] = [
    { key: null, pos: "1 / 1" }, { key: "up", pos: "1 / 2" }, { key: null, pos: "1 / 3" },
    { key: "left", pos: "2 / 1" }, { key: null, pos: "2 / 2" }, { key: "right", pos: "2 / 3" },
    { key: null, pos: "3 / 1" }, { key: "down", pos: "3 / 2" }, { key: null, pos: "3 / 3" },
  ];
  cells.forEach((c) => {
    const cell = document.createElement("div");
    cell.style.cssText = `grid-area: ${c.pos}; ${c.key ? "background: rgba(255,255,255,0.2); border: 1px solid #fff; border-radius: 8px;" : ""}`;
    if (c.key) {
      cell.textContent = ({ up: "▲", down: "▼", left: "◀", right: "▶" } as const)[c.key];
      cell.style.color = "#fff"; cell.style.fontSize = "20px";
      cell.style.display = "flex"; cell.style.alignItems = "center"; cell.style.justifyContent = "center";
      const press = (on: boolean) => () => { state[c.key!] = on; };
      cell.addEventListener("touchstart", press(true));
      cell.addEventListener("touchend", press(false));
      cell.addEventListener("touchcancel", press(false));
    }
    dpad.appendChild(cell);
  });
  document.body.appendChild(dpad);

  const interact = document.createElement("button");
  interact.textContent = "A";
  interact.style.cssText = `
    position: fixed; right: 16px; bottom: 32px; z-index: 150;
    width: 72px; height: 72px; border-radius: 50%;
    background: #ffd700; color: #000; font-weight: bold; font-size: 24px;
    border: 2px solid #000; touch-action: none;
  `;
  const fireSpace = () => window.dispatchEvent(new KeyboardEvent("keydown", { key: " " }));
  interact.addEventListener("touchstart", fireSpace);
  document.body.appendChild(interact);
}

// Drive KaPlay keys from touch input by patching k.isKeyDown via global polling
const originalIsKeyDown = k.isKeyDown.bind(k);
k.isKeyDown = ((key: string) => {
  if (originalIsKeyDown(key as Parameters<typeof originalIsKeyDown>[0])) return true;
  if (key === "left" || key === "a") return state.left;
  if (key === "right" || key === "d") return state.right;
  if (key === "up" || key === "w") return state.up;
  if (key === "down" || key === "s") return state.down;
  return false;
}) as typeof k.isKeyDown;
```

- [ ] **Step 2: Mount in `src/main.ts`**

```ts
import { mountMobileControls } from "./ui/mobile-controls";
// ...
mountMobileControls();
```

- [ ] **Step 3: Test on real mobile (or DevTools device emulation)**

```bash
npm run dev -- --host
```
Open the LAN URL on your phone. D-pad appears, drives player. Interact button fires SPACE for dialogue.

- [ ] **Step 4: Commit**

```bash
git add src/ui/mobile-controls.ts src/main.ts
git commit -m "feat: mobile detection + on-screen D-pad + interact button"
```

---

### Task 16: Real content pass

**Files:**
- Modify: `src/content.ts`

- [ ] **Step 1: Replace placeholders with real copy**

Edit `src/content.ts`. Replace every `"[PLACEHOLDER] ..."` string with real text. Each NPC: 2–3 short bubbles. The Barista should cover both personality AND books-I-love. Fill in `CONTENT.resume` with full data (real headline, all jobs, education, awards, real email).

There is no "right answer" code to paste here — this is Anshuman's content. Aim for: tight bubbles (≤ 80 chars each), authentic voice, no resume-prose padding.

- [ ] **Step 2: Re-run content tests**

```bash
npm test -- --run content
```
Expected: 5 passing. If any test fails, the schema is now mismatched — fix the content to match the schema rather than weakening the test.

- [ ] **Step 3: Add a placeholder `public/resume.pdf`**

Drop a real PDF resume into `public/resume.pdf`. If not ready yet, leave a 1-page placeholder so the link doesn't 404.

- [ ] **Step 4: Smoke test**

```bash
npm run dev
```
Talk to every NPC; verify dialogue reads naturally. Press R, verify resume modal shows real info. Click Download PDF, verify download works.

- [ ] **Step 5: Commit**

```bash
git add src/content.ts public/resume.pdf
git commit -m "content: real dialogue and resume data"
```

---

## Phase 4 — Cave and Boss

### Task 17: Mysterious Stranger hint + cave entrance discovery

**Files:**
- Modify: `src/scenes/village.ts`

- [ ] **Step 1: Add hidden cave entrance tile**

In `src/scenes/village.ts`, modify `MAP` to add a `C` tile inside the tree cluster on the east side. Update line 6 (the row with `T.T`) so one of the gaps reveals a cave entrance:

```ts
const MAP = [
  "########################",
  "#......................#",
  "#..o........t..........#",
  "#......................#",
  "#......................#",
  "#..............T.T.....#",
  "#...........p..........#",
  "#..............T.T.....#",
  "#................C.....#",  // ← cave entrance behind trees
  "#......................#",
  "#..w........e..........#",
  "#......................#",
  "#..........c...........#",
  "#......................#",
  "########################",
];
```

In the `tiles:` map of `addLevel`, add:
```ts
"C": () => [k.sprite("tiny-dungeon", { frame: 30 }), k.area(), "door", { to: "cave" }],
```

- [ ] **Step 2: Smoke test**

```bash
npm run dev
```
Walk to the cave tile. Stepping on it triggers `k.go("cave")`. Cave scene doesn't exist yet — Kaplay errors. Confirm the error names "cave", then stop.

- [ ] **Step 3: Commit**

```bash
git add src/scenes/village.ts
git commit -m "feat: hidden cave entrance tile behind tree cluster"
```

---

### Task 18: Player combat module (TDD)

**Files:**
- Create: `src/combat/player.ts`
- Create: `tests/player-combat.test.ts`

- [ ] **Step 1: Write failing tests**

`tests/player-combat.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createPlayerCombat } from "../src/combat/player";

describe("player combat", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("starts with 3 HP, alive", () => {
    const p = createPlayerCombat();
    expect(p.hp()).toBe(3);
    expect(p.alive()).toBe(true);
  });

  it("takeHit reduces HP", () => {
    const p = createPlayerCombat();
    p.takeHit();
    expect(p.hp()).toBe(2);
  });

  it("dies at 0 HP", () => {
    const p = createPlayerCombat();
    p.takeHit(); p.takeHit(); p.takeHit();
    expect(p.hp()).toBe(0);
    expect(p.alive()).toBe(false);
  });

  it("i-frames prevent stacking damage", () => {
    const p = createPlayerCombat();
    p.takeHit();
    p.takeHit(); // within i-frames
    expect(p.hp()).toBe(2);
    vi.advanceTimersByTime(1000);
    p.takeHit();
    expect(p.hp()).toBe(1);
  });

  it("dash has a cooldown", () => {
    const p = createPlayerCombat();
    expect(p.canDash()).toBe(true);
    p.useDash();
    expect(p.canDash()).toBe(false);
    vi.advanceTimersByTime(800);
    expect(p.canDash()).toBe(true);
  });

  it("attack has a cooldown", () => {
    const p = createPlayerCombat();
    expect(p.canAttack()).toBe(true);
    p.useAttack();
    expect(p.canAttack()).toBe(false);
    vi.advanceTimersByTime(300);
    expect(p.canAttack()).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests — confirm fail**

```bash
npm test -- --run player-combat
```
Expected: fails — module not found.

- [ ] **Step 3: Implement `src/combat/player.ts`**

```ts
export type PlayerCombat = {
  hp(): number;
  alive(): boolean;
  takeHit(): void;
  canDash(): boolean;
  useDash(): void;
  canAttack(): boolean;
  useAttack(): void;
};

const MAX_HP = 3;
const IFRAME_MS = 800;
const DASH_CD_MS = 800;
const ATTACK_CD_MS = 300;

export function createPlayerCombat(): PlayerCombat {
  let hp = MAX_HP;
  let lastHitAt = -Infinity;
  let lastDashAt = -Infinity;
  let lastAttackAt = -Infinity;
  return {
    hp: () => hp,
    alive: () => hp > 0,
    takeHit() {
      const now = Date.now();
      if (now - lastHitAt < IFRAME_MS) return;
      hp = Math.max(0, hp - 1);
      lastHitAt = now;
    },
    canDash: () => Date.now() - lastDashAt >= DASH_CD_MS,
    useDash() { lastDashAt = Date.now(); },
    canAttack: () => Date.now() - lastAttackAt >= ATTACK_CD_MS,
    useAttack() { lastAttackAt = Date.now(); },
  };
}
```

- [ ] **Step 4: Run tests — confirm pass**

```bash
npm test -- --run player-combat
```
Expected: 6 passing.

- [ ] **Step 5: Commit**

```bash
git add src/combat/player.ts tests/player-combat.test.ts
git commit -m "feat: player combat module — HP, i-frames, dash/attack cooldowns"
```

---

### Task 19: Boss AI state machine (TDD)

**Files:**
- Create: `src/combat/boss.ts`
- Create: `tests/boss-ai.test.ts`

- [ ] **Step 1: Write failing tests**

`tests/boss-ai.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { createBoss } from "../src/combat/boss";

describe("boss AI", () => {
  it("starts at 4 HP, alive, in 'rest' state", () => {
    const b = createBoss();
    expect(b.hp()).toBe(4);
    expect(b.alive()).toBe(true);
    expect(b.state()).toBe("rest");
  });

  it("cycles through states: rest -> charge -> puddle -> rest", () => {
    const b = createBoss();
    b.advance(1500); expect(b.state()).toBe("charge");
    b.advance(1500); expect(b.state()).toBe("puddle");
    b.advance(1500); expect(b.state()).toBe("rest");
  });

  it("only vulnerable during rest", () => {
    const b = createBoss();
    expect(b.vulnerable()).toBe(true);
    b.advance(1500);
    expect(b.vulnerable()).toBe(false);
  });

  it("takeHit only counts when vulnerable", () => {
    const b = createBoss();
    b.takeHit(); expect(b.hp()).toBe(3);
    b.advance(1500); // -> charge, not vulnerable
    b.takeHit(); expect(b.hp()).toBe(3);
  });

  it("dies at 0 HP", () => {
    const b = createBoss();
    b.takeHit(); b.takeHit(); b.takeHit(); b.takeHit();
    expect(b.hp()).toBe(0);
    expect(b.alive()).toBe(false);
  });
});
```

- [ ] **Step 2: Run — confirm fail**

```bash
npm test -- --run boss-ai
```

- [ ] **Step 3: Implement `src/combat/boss.ts`**

```ts
export type BossState = "rest" | "charge" | "puddle";
export type Boss = {
  hp(): number;
  alive(): boolean;
  state(): BossState;
  vulnerable(): boolean;
  takeHit(): void;
  advance(deltaMs: number): void;
};

const MAX_HP = 4;
const PHASE_MS = 1500;
const ORDER: BossState[] = ["rest", "charge", "puddle"];

export function createBoss(): Boss {
  let hp = MAX_HP;
  let phaseIdx = 0;
  let acc = 0;
  return {
    hp: () => hp,
    alive: () => hp > 0,
    state: () => ORDER[phaseIdx],
    vulnerable: () => ORDER[phaseIdx] === "rest",
    takeHit() {
      if (ORDER[phaseIdx] !== "rest") return;
      hp = Math.max(0, hp - 1);
    },
    advance(deltaMs: number) {
      acc += deltaMs;
      while (acc >= PHASE_MS) {
        acc -= PHASE_MS;
        phaseIdx = (phaseIdx + 1) % ORDER.length;
      }
    },
  };
}
```

- [ ] **Step 4: Run — confirm pass**

```bash
npm test -- --run boss-ai
```

- [ ] **Step 5: Commit**

```bash
git add src/combat/boss.ts tests/boss-ai.test.ts
git commit -m "feat: boss AI state machine — rest/charge/puddle phases"
```

---

### Task 20: Cave scene + boss fight integration

**Files:**
- Create: `src/scenes/cave.ts`
- Modify: `src/main.ts`

- [ ] **Step 1: Write `src/scenes/cave.ts`**

```ts
import { k } from "../engine/kaplay";
import { createPlayerCombat } from "../combat/player";
import { createBoss } from "../combat/boss";
import { markBossDefeated, load } from "../persistence";

const TILE = 16;
const ARENA = [
  "############",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#####xx#####",
];

export function registerCaveScene(): void {
  k.scene("cave", () => {
    if (load().bossDefeated) {
      // Boss already beaten — show reward signpost, no fight
      k.add([k.text("The goblin won't come back. The shortcut is yours.", { size: 8 }), k.pos(20, 20)]);
      k.add([k.text("Press SPACE to claim", { size: 8 }), k.pos(20, 40)]);
      k.onKeyPress("space", () => { window.location.href = "/contact-secret"; });
      return;
    }

    k.addLevel(ARENA, {
      tileWidth: TILE, tileHeight: TILE,
      tiles: {
        "#": () => [k.sprite("tiny-dungeon", { frame: 5 }), k.area(), k.body({ isStatic: true })],
        ".": () => [k.sprite("tiny-dungeon", { frame: 0 })],
        "x": () => [k.sprite("tiny-dungeon", { frame: 60 }), k.area(), "exit"],
      },
    });

    const player = k.add([
      k.sprite("player", { anim: "idle-up" }),
      k.pos(2 * TILE, 6 * TILE),
      k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
      k.body(), k.anchor("top"), "player",
    ]);

    const boss = k.add([
      k.sprite("goblin"),
      k.pos(8 * TILE, 2 * TILE),
      k.area(),
      k.body({ isStatic: true }),
      k.anchor("top"),
      "boss",
    ]);

    const playerCombat = createPlayerCombat();
    const bossAi = createBoss();

    const hpText = k.add([
      k.text(`HP: ${playerCombat.hp()}  Boss: ${bossAi.hp()}`, { size: 8 }),
      k.pos(8, 8), k.fixed(),
    ]);
    const stateText = k.add([
      k.text(`Boss: ${bossAi.state()}`, { size: 8 }),
      k.pos(8, 20), k.fixed(),
    ]);

    let facing: "up" | "down" | "left" | "right" = "up";
    const SPEED = 80;

    k.onUpdate(() => {
      // Movement
      const dir = k.vec2(0, 0);
      if (k.isKeyDown("left") || k.isKeyDown("a")) { dir.x -= 1; facing = "left"; }
      if (k.isKeyDown("right") || k.isKeyDown("d")) { dir.x += 1; facing = "right"; }
      if (k.isKeyDown("up") || k.isKeyDown("w")) { dir.y -= 1; facing = "up"; }
      if (k.isKeyDown("down") || k.isKeyDown("s")) { dir.y += 1; facing = "down"; }
      if (dir.x !== 0 || dir.y !== 0) {
        player.move(dir.unit().scale(SPEED));
        const anim = `walk-${facing}`;
        if (player.curAnim() !== anim) player.play(anim);
      } else {
        const anim = `idle-${facing}`;
        if (player.curAnim() !== anim) player.play(anim);
      }
      k.camPos(player.pos);

      // Advance boss AI
      bossAi.advance(k.dt() * 1000);

      // Boss charge: move toward player
      if (bossAi.state() === "charge") {
        const toPlayer = player.pos.sub(boss.pos);
        if (toPlayer.len() > 4) boss.pos = boss.pos.add(toPlayer.unit().scale(40 * k.dt()));
      }

      // Boss contact damages player
      if (player.pos.dist(boss.pos) < 14) playerCombat.takeHit();

      // Player attack
      if (k.isKeyPressed("space") && playerCombat.canAttack()) {
        playerCombat.useAttack();
        if (player.pos.dist(boss.pos) < 20 && bossAi.vulnerable()) bossAi.takeHit();
      }

      // Update HUD
      hpText.text = `HP: ${playerCombat.hp()}  Boss: ${bossAi.hp()}`;
      stateText.text = `Boss: ${bossAi.state()}`;

      // Death/Victory
      if (!playerCombat.alive()) k.go("cave");        // respawn
      if (!bossAi.alive()) {
        markBossDefeated();
        k.go("cave");
      }
    });

    player.onCollide("exit", () => k.go("village"));
  });
}
```

- [ ] **Step 2: Register in `src/main.ts`**

```ts
import { registerCaveScene } from "./scenes/cave";
// ...
registerCaveScene();
```

- [ ] **Step 3: Smoke test**

```bash
npm run dev
```
Reach cave (walk onto C tile). Fight boss: SPACE attacks during rest phase. Boss charges during charge phase. Player dies → respawn. Boss dies → scene reloads in "already beaten" mode. SPACE → opens `/contact-secret` (404 expected until next task).

- [ ] **Step 4: Commit**

```bash
git add src/scenes/cave.ts src/main.ts
git commit -m "feat: cave scene with boss fight; persist defeat to localStorage"
```

---

### Task 21: Hidden contact form route

**Files:**
- Create: `contact-secret.html`, `src/routes/contact-secret-page.ts`

- [ ] **Step 1: Create `contact-secret.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>You Found Me</title>
    <style>
      body { font-family: ui-sans-serif, system-ui, sans-serif; max-width: 480px; margin: 48px auto; padding: 0 16px; line-height: 1.5; color: #222; }
      input, textarea, button { font: inherit; width: 100%; box-sizing: border-box; padding: 8px; margin-top: 8px; }
      button { background: #ffd700; border: 2px solid #000; font-weight: bold; cursor: pointer; padding: 10px; margin-top: 16px; }
      .gate { background: #fee; border: 1px solid #c00; padding: 16px; border-radius: 8px; }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/routes/contact-secret-page.ts"></script>
  </body>
</html>
```

- [ ] **Step 2: Create `src/routes/contact-secret-page.ts`**

```ts
import { load } from "../persistence";

const root = document.getElementById("root")!;

if (!load().bossDefeated) {
  root.innerHTML = `
    <div class="gate">
      <h1>Not yet.</h1>
      <p>This page only unlocks after you defeat the Procrastination Goblin in-game.</p>
      <p><a href="/">⬅ Back to the game</a></p>
    </div>
  `;
} else {
  root.innerHTML = `
    <h1>You found me.</h1>
    <p>The shortcut works. Drop a note — I read every one.</p>
    <form name="secret-contact" method="POST" data-netlify="true">
      <input type="hidden" name="form-name" value="secret-contact" />
      <label>Your name <input name="name" required /></label>
      <label>Your email <input name="email" type="email" required /></label>
      <label>What's up? <textarea name="message" rows="5" required></textarea></label>
      <button type="submit">Send</button>
    </form>
    <p style="margin-top: 24px;"><a href="/">⬅ Back to the game</a></p>
  `;
}
```

The `data-netlify="true"` attribute makes Netlify auto-handle the POST. For Vercel hosting, replace with Vercel Forms or a Vercel edge function — out of scope, drop the attribute and add server logic later.

- [ ] **Step 3: Smoke test**

```bash
npm run dev
```
Open `/contact-secret.html` directly with no boss defeated → "Not yet" gate. Beat the boss, walk into the cave again, hit SPACE → opens the contact form. (In dev there's no real form backend yet; the page just renders.)

- [ ] **Step 4: Commit**

```bash
git add contact-secret.html src/routes/contact-secret-page.ts
git commit -m "feat: hidden contact form gated on boss defeat"
```

---

## Phase 5 — Polish and Deploy

### Task 22: Audio (BGM + mute toggle)

**Files:**
- Modify: `src/main.ts`, `src/scenes/village.ts`, `src/scenes/cave.ts`, `src/ui/hud.ts`
- Create: `src/audio.ts`

- [ ] **Step 1: Write `src/audio.ts`**

```ts
import { k } from "./engine/kaplay";
import { load, save } from "./persistence";

let handle: ReturnType<typeof k.play> | null = null;

export function playBgm(name: string): void {
  if (handle) handle.stop();
  if (load().muted) return;
  handle = k.play(name, { loop: true, volume: 0.4 });
}

export function stopBgm(): void {
  if (handle) { handle.stop(); handle = null; }
}

export function toggleMute(): boolean {
  const state = load();
  state.muted = !state.muted;
  save(state);
  if (state.muted) stopBgm();
  else playBgm("bgm-village");
  return state.muted;
}
```

- [ ] **Step 2: Start BGM on village entry**

In `src/scenes/village.ts`, add at the top:
```ts
import { playBgm } from "../audio";
```
And inside `k.scene("village", () => { ... })`, near the top of the scene body:
```ts
    playBgm("bgm-village");
```

- [ ] **Step 3: Add mute button to HUD**

In `src/ui/hud.ts`, after the Resume button creation, add:
```ts
import { toggleMute } from "../audio";
import { load } from "../persistence";
// ...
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
  if (e.key.toLowerCase() === "m" && !isTypingInInput(e.target)) {
    mute.textContent = toggleMute() ? "🔇" : "🔊";
  }
});
```

- [ ] **Step 4: Smoke test**

```bash
npm run dev
```
Village loads → music plays. Press M → music stops, button shows 🔇. Refresh → still muted (persisted). Press M → music resumes.

- [ ] **Step 5: Commit**

```bash
git add src/audio.ts src/scenes/village.ts src/ui/hud.ts
git commit -m "feat: BGM + mute toggle with persistence"
```

---

### Task 23: Accessibility pass

**Files:**
- Modify: `index.html`, `src/main.ts`

- [ ] **Step 1: Add ARIA label to game canvas**

In `index.html`, change the canvas to:
```html
<canvas id="game" aria-label="Decorative game. Press R or tap Resume for the accessible resume page."></canvas>
```

- [ ] **Step 2: Respect prefers-reduced-motion in title scene**

In `src/scenes/title.ts`, after the static text additions:
```ts
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduced) {
  // Optional: subtle title shake. Skipped if user prefers reduced motion.
}
```

(There's no current motion effect; this is a guard for future polish.)

- [ ] **Step 3: Verify color contrast on dialogue box**

Open the dialogue box in a browser. The text is `#fff` on `rgba(20, 20, 40, 0.95)` — that's a contrast ratio of ~16:1, well above WCAG AA 4.5:1. No change required. Document in comment:

In `src/dialogue/box.ts`, add a comment above the `cssText`:
```ts
// WCAG AA: #fff on rgba(20,20,40,0.95) → ~16:1 contrast (passes AA + AAA).
```

- [ ] **Step 4: Resume modal & /resume page are already semantic HTML**

Verify by opening `/resume.html` with a screen reader (VoiceOver: Cmd+F5 on macOS). Should announce headings (h1, h2) and list items.

- [ ] **Step 5: Commit**

```bash
git add index.html src/scenes/title.ts src/dialogue/box.ts
git commit -m "feat: a11y pass — canvas aria label, reduced-motion guard, contrast docs"
```

---

### Task 24: Custom protagonist swap-in

**Files:**
- Replace: `public/assets/characters/player.png`
- Optionally modify: `src/engine/assets.ts` (if sprite dimensions differ)

- [ ] **Step 1: Produce a 32×32 4-direction walk sheet**

Create a sprite sheet matching the layout used in `src/engine/assets.ts`: 4 columns × 4 rows. Row 0 = down, row 1 = left, row 2 = right, row 3 = up. Frame 0 of each row = idle pose. Save as `public/assets/characters/player.png`. Tools: Aseprite, Piskel, Pixilart.

Sprite specs:
- Frame size: 32×32 (NOT 16×16 — see step 2 if you keep 16×16).
- Style: stylized pixel-art Anshuman. Recognizable silhouette. Palette saturation similar to OGA NPCs.
- 2-frame idle "breathing" not required; 4 walk frames per direction is the minimum.

- [ ] **Step 2: If 32×32 (not 16×16), update sprite slicing**

In `src/engine/assets.ts`, the player loader assumed 16×16 (`sliceX: 4, sliceY: 4` over a 64×64 sheet). For 32×32 frames in a 128×128 sheet, no change is needed — `sliceX/sliceY` still describes grid dimensions, not pixel sizes.

Also update the player collision box to match the larger sprite — in both `src/scenes/village.ts`, `src/scenes/interior.ts`, and `src/scenes/cave.ts`:
```ts
k.area({ shape: new k.Rect(k.vec2(0, 0), 24, 28) }),
```

- [ ] **Step 3: Smoke test**

```bash
npm run dev
```
Walk around the village. Player renders as custom sprite, animates in 4 directions. NPCs still readable beside the new character.

- [ ] **Step 4: Commit**

```bash
git add public/assets/characters/player.png src/scenes/village.ts src/scenes/interior.ts src/scenes/cave.ts
git commit -m "feat: custom protagonist sprite + adjusted collision box"
```

---

### Task 25: Production build + Vercel deploy

**Files:**
- Create: `README.md`

- [ ] **Step 1: Run production build**

```bash
npm run build
```
Expected: TypeScript compiles, Vite emits `dist/` with `index.html`, `resume.html`, `contact-secret.html`, hashed JS bundles, and assets copied. Build size should be under 2 MB (per spec success criterion).

```bash
du -sh dist/
```

- [ ] **Step 2: Preview the production build**

```bash
npm run preview
```
Open the URL. Click through: title → village → NPC dialogue → resume modal → mobile preview (DevTools device emulation).

- [ ] **Step 3: Write `README.md`**

```markdown
# Anshuman's World

A personal website built as a top-down 2D RPG. Walk around, talk to NPCs to learn about me, or hit `R` for the resume.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Push to `dev` branch → auto-deploy preview on Vercel.
`main` is manual deploy only.

## Tech

- KaPlay (canvas game engine)
- Vite + TypeScript
- All art and audio are CC0 — see `public/assets/README.md` for provenance.

Built with help from Kenney and OpenGameArt contributors.
```

- [ ] **Step 4: Push to Vercel `dev` branch**

```bash
git checkout -b dev
git push -u origin dev
```

Connect the repo to Vercel via dashboard (one-time). It auto-deploys `dev` branch to a preview URL. `main` stays manual.

- [ ] **Step 5: Smoke test on real mobile**

Open the deployed Vercel preview URL on a real phone. Verify:
- Resume button visible and tappable.
- D-pad responds. Player walks.
- NPC interaction button (A) opens dialogue.
- Audio plays after first tap (mobile autoplay policy).
- Resume modal scrolls smoothly.

- [ ] **Step 6: Run Lighthouse**

In Chrome DevTools, Lighthouse tab, run audit on the deployed URL. Goal per spec: Performance ≥ 85, Accessibility ≥ 90.

- [ ] **Step 7: Commit + final push**

```bash
git add README.md
git commit -m "docs: readme with run + deploy instructions"
git push
```

---

## Self-review notes

- All 18 spec sections have a corresponding task or are inherent in the structure: §1–3 covered by File Structure + Tech Stack header. §4 by Task 2. §5–6 by Tasks 6, 10, 11, 17. §7 by Tasks 7, 13, 15, 22. §8 by Tasks 12–14. §9 by Tasks 17–21. §10 by Task 21. §11 by Task 24. §12 by Task 3. §13 by Task 23. §14 by File Structure section. §15 by phase ordering. §16 risks are addressed (placeholder protagonist swap = Tasks 5/24 split). §17 out-of-scope respected. §18 success criteria checked in Task 25.
- Method/property names are consistent: `markNpcSpoken`, `markBossDefeated`, `load`, `save`, `reset` used identically across persistence.ts and all callers. `openResume`/`closeResume`/`isResumeOpen` consistent. Boss `state()` returns `"rest" | "charge" | "puddle"` and combat scene uses those exact strings.
- No placeholder steps. All code blocks are full implementations.
