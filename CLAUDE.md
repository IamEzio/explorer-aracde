# Claude / agent context

> **For Claude:** this file exists so future sessions can land cold and ship safely. It documents decisions made in earlier sessions, code conventions, gotchas that aren't obvious from reading source, and user preferences you must honor.

If something here contradicts what you're about to do, **stop and reconsider** — most of these notes were earned by tripping over a real bug.

---

## What this project is

A personal website for **Anshuman Maurya** built as a top-down 2D RPG explorer. Visitors walk a small village, talk to NPCs to learn about Anshuman, and can always hit `R` for the resume. A hidden cave contains a boss fight; defeating the boss unlocks a private contact form.

Two visitors must be served well:
1. **Recruiters on phones** — must reach the resume in ≤ 3 seconds (persistent button + `R` hotkey + `/resume` standalone URL).
2. **Curious explorers** — want to wander, talk, and find the secret.

Don't let either persona regress.

---

## Tech stack

- **KaPlay 3001** (`kaplay` npm package) — canvas game engine. Note: **not** Phaser or pixi.
- **Vite 8** — dev server + bundler. Three HTML entries (`index.html`, `resume.html`, `contact-secret.html`).
- **TypeScript 6** strict mode (`noUnusedLocals`, `noUnusedParameters`).
- **Vitest 4** + **happy-dom** — unit tests for pure logic.
- **No UI framework.** All overlays are plain DOM + inline CSS. Keep it that way.

---

## Where things live (and why)

```
src/
├── main.ts               Entry. Order matters: loadAssets → mountHud → mountControlsHelp →
│                         mountMobileControls → registerScenes → k.go("title").
├── engine/
│   ├── kaplay.ts         Single KaPlay instance, exported as `k`. NEVER call kaplay() again.
│   │                     `letterbox: false` so CSS controls canvas display size.
│   └── assets.ts         loadAssets() — sprite + sound load manifest.
├── content.ts            ALL user-visible copy: NPC dialogue, resume data, AREAS metadata.
│                         Zero engine imports. Editing copy MUST NOT touch scene code.
├── persistence.ts        Typed localStorage wrapper. Zero engine imports.
├── scenes/               One file per scene. Each scene calls setControls* + hideHealthBars
│                         on entry and registers door proximity + SPACE handlers.
├── npc/
│   ├── npc.ts            spawnNpc(id, x, y) factory.
│   └── placements.ts     VILLAGE_NPCS / WILDERNESS_NPCS / INTERIOR_NPCS records.
├── dialogue/
│   ├── state.ts          Pure state machine (closure factory). Tested in isolation.
│   └── box.ts            DOM overlay. Drives the state machine. Owns SPACE/ENTER/ESC keys.
├── combat/
│   ├── player.ts         HP / i-frames / cooldowns. Pure, tested.
│   └── boss.ts           3-phase state machine. Pure, tested.
├── ui/                   All DOM overlays. Each module exports show/hide/update fns.
│   ├── hud.ts            Resume + Mute buttons + R/M hotkeys.
│   ├── area-prompt.ts    Top banner ("Press SPACE to enter X").
│   ├── controls-help.ts  Bottom-left key reference (hidden on mobile via CSS).
│   ├── health-bars.ts    Top-of-screen HP bars during boss fight.
│   ├── toast.ts          Transient "you fainted" notice.
│   ├── mobile-controls.ts Retro arcade pad + body-tap-as-SPACE.
│   └── resume-modal.ts   The R modal.
└── routes/
    ├── resume-page.ts          /resume standalone (no KaPlay)
    └── contact-secret-page.ts  /contact-secret gated on bossDefeated
```

**Decomposition rule:** any module that doesn't import from `engine/` is a candidate for unit tests. Currently tested: `persistence`, `content`, `dialogue/state`, `combat/player`, `combat/boss`, `ui/resume-modal`. Don't put `k.*` calls in those files.

---

## Code conventions

1. **Pure logic ↔ engine separation.** Combat, dialogue state, persistence, and content schema are pure — no `k.*` imports. Scene files and `npc/npc.ts` glue pure modules to KaPlay. Keep this split when adding features.
2. **All copy in `content.ts`.** NPC dialogue, resume data, area names + descriptions, boss flavor text — all there. Editing copy must not require touching scene code.
3. **No new top-level files in `src/`.** Pick the right subdir. Add a subdir if you need a new domain.
4. **DOM overlays are inline CSS via `style.cssText`.** Don't add a CSS-in-JS lib. Class names where shared styling is needed (e.g., `.mobile-pad`, `.dialogue-box`).
5. **Type all KaPlay API workarounds.** When KaPlay's types are wrong, write the cast next to a comment explaining why.
6. **Mobile-first means the desktop case still wins.** Don't break desktop layout to fix mobile.
7. **Persistence keys are prefixed `aw.`** and stored as JSON strings. New keys go in `persistence.ts`, never inline.

---

## Gotchas (read before editing)

### KaPlay
- `letterbox: false` in `engine/kaplay.ts`. KaPlay renders to a fixed 960×720 bitmap; **CSS controls the canvas DISPLAY size** (`width: 100vw !important; height: 100vh !important; object-fit: contain/cover`). Don't add `letterbox: true` back without rethinking the mobile CSS.
- `player.getCurAnim()?.name` — `curAnim()` was deprecated. Use the optional-chained `?.name` form.
- `k.camPos` deprecation warning is benign — game still works. Replace with `k.setCamPos / k.getCamPos` if you have an hour.
- **`addLevel` tile tags don't reliably surface in `k.get("door")`.** This caused a silent bug. All door / exit proximity checks **scan the MAP array directly** — see `village.ts`, `wilderness.ts`, `interior.ts`, `cave.ts`. Don't rewrite them to use `k.get()`.
- KaPlay sets inline `width: 960px; height: 720px` on the canvas element. Any CSS override needs `!important`.
- KaPlay's render loop is **throttled when the tab is hidden**. The Chrome MCP runs tabs in a hidden state, so MCP screenshots show a blank canvas — that's not a bug, it's a verification limitation. Use the MCP for DOM/CSS verification only; ask the user for screenshots of actual rendering.

### Mobile controls
- `mobile-controls.ts` **monkey-patches `k.isKeyDown` and `k.isKeyPressed`** via `Object.defineProperty` so touch state drives KaPlay's input. Don't remove the patches.
- `fireSpaceAction()` dispatches a `KeyboardEvent("keydown", { code: "Space" })` on **window + document + canvas** — three targets. KaPlay's `onKeyPress` listener is on the canvas; the dialogue box listens on window. All three dispatches are needed.
- `state.interactPending` flag covers the `isKeyPressed` polling path; the synthetic keydown covers the `onKeyPress` callback path. Both are necessary.
- **Body-tap-as-SPACE** has a `SKIP_TAP_SELECTOR` for elements that should NOT trigger SPACE (buttons, mobile pad, dialogs, form fields). If you add a new interactive overlay, ensure it's covered by the selector or its parent.
- Mobile detection is `(pointer: coarse)` OR `width < 700`. The arcade pad is **always mounted** in the DOM; CSS toggles `display: none` / `grid` based on the media query. This way DevTools device-emulation flips it on without needing a JS rerun.
- **Player spawn in interiors is `(6 * TILE, 4 * TILE)`**, NOT `(5 * TILE, 6 * TILE)`. The old position was adjacent to the exit tiles — combined with body-tap-as-SPACE, a stray tap would auto-exit. Don't move it back.

### Dialogue & area entry
- `closeDialogue()` is called **before every `k.go(...)`** so dialogue doesn't linger across scenes. New scene transitions must do this.
- `justClosedDialogue()` returns true for 250 ms after close. Used by area-entry handlers to prevent "close dialogue → same tap triggers door" cascades.
- `activeDialogueOwner()` returns the NPC id that opened the active dialogue (if any). Used in `npc.ts` to auto-close dialogue when the player walks > 40 px from THAT specific NPC.
- Dialogue advances on `SPACE`, `ENTER`, or `E`. Closes on `ESC`. Mobile body-tap fires SPACE through the keydown path so the dialogue handler picks it up.
- Door / area transitions check `k.isKeyPressed("space")` **inside `onUpdate`**, not `k.onKeyPress("space", ...)`. The patched `k.isKeyPressed` is what mobile-controls feeds into; `onKeyPress` doesn't see synthetic events on all targets reliably. Order in cave.ts matters — the exit check runs first with an early `return` so SPACE at the exit tile doesn't also trigger a boss attack.

### Boss fight
- Boss has a static body during `rest` and `puddle`, **none during `charge`**. Otherwise a static body being moved via `boss.pos = ...` shoves the player off-arena. The `setBossSolid(solid)` helper toggles `boss.use(k.body({ isStatic: true }))` / `boss.unuse("body")` and nudges the boss away from the player before re-attaching to avoid snap-pushes.
- Contact damage **only fires during `charge`** — `if (bossAi.state() === "charge" && player.pos.dist(boss.pos) < 14) playerCombat.takeHit();`
- `hitThisCharge` flag (in cave.ts) ensures only ONE hit per charge — without it, a slow player gets drained while the boss is grinding into them.
- Death → `k.go("village", "fainted")`. Village reads the entry param and shows the `showToast(...)` notice.

### Build / deploy
- Three Vite entries. The resume page must NOT pull in KaPlay. Verify after any change to `resume-page.ts` or `vite.config.ts` — the resume bundle should stay under ~5 KB.
- `vercel.json` does clean-URL rewrites (`/resume` → `/resume.html`, `/contact-secret` → `/contact-secret.html`). Don't break those.
- Contact form has `data-netlify="true"` — works on Netlify, no-ops on Vercel. Hosting decision is still open; document the choice when made and update the form handler.

---

## Hard user rules

1. **Don't auto-commit.** The user's memory at the workspace level explicitly says wait for explicit go-ahead before `git add` / `git commit` / `git push`. This applies even to docs. The user will commit when they're ready.
2. **Don't push to `main`.** No deployment branches are configured yet — when they are, `main` is manual-deploy-only.
3. **No paid assets.** All bundled art and audio is CC0 or equivalent (Pixabay/Unsplash License). If you add an asset, verify the license verbatim on the source page and update `public/assets/README.md`.
4. **Don't blindly commit secrets, large binaries, or `node_modules`.**
5. **Speak plainly.** The user values direct feedback; if a request is technically problematic, say so before doing it.

---

## Common operations

```bash
# Dev server
npm run dev                    # → http://localhost:5173/

# Tests
npm test -- --run              # one-shot CI mode; 31 tests across 6 files
npm test -- --run combat       # subset

# Production build (verifies types + bundle)
npm run build

# Quick mobile testing in DevTools:
#   - Open DevTools → Toggle device toolbar (Cmd+Shift+M)
#   - Pick iPhone 12 Pro
#   - The mobile pad shows; controls-help hides; canvas fills screen.
#   - The retro arcade pad is always in the DOM; CSS shows/hides on the media query.

# Reset boss state (DevTools console, to re-fight):
localStorage.removeItem('aw.boss_defeated')

# Wipe all save state:
localStorage.clear()
```

---

## What's done vs pending

### Shipped (don't redo without reason)
Title, village (24×15), 5 interior scenes, wilderness (48×30 maze with 3×3 cell layout), cave + boss fight, all 8 NPCs (placeholders + real career/award/project copy), dialogue system, area-entry confirmation, resume modal + `/resume` page + persistent button + R hotkey, hidden contact form, audio + mute, accessibility pass, 31 passing tests, mobile responsive layout, retro dungeon arcade pad with pressed-state animation, body-tap-as-SPACE, fainted toast on death, health bars in cave, dungeon-mode controls help, boss body phase-toggle, dialogue auto-close on walk-away, scene-aware backdrops (currently reverted to plain dark; see history below).

### Pending (user-driven)
1. **Custom protagonist sprite** — current `player.png` is a composited OGA hero. User intends Aseprite / Fiverr / etc.
2. **Barista books TODO** — placeholder line in `src/content.ts`.
3. **Deploy decision** — Vercel vs Netlify. Affects contact form handler.
4. **Goblin sprite frame** — currently renders full Tiny Creatures tilemap. Pick a frame index.
5. **`toggleMute` scene-aware track choice.**
6. **`aw.last_position` write at runtime.**

If user asks for these, the work is **content / asset / hosting**, not code rewrites.

---

## History — choices made & reverted

These are decisions to know about so you don't redo work that was tried and rolled back.

- **Wilderness map size:** went from 96×60 (way too laggy — 5760 entities) → 48×30 with sparse barriers (~370 physics entities). Stay around that count. Don't add solid 22×30 forest blocks.
- **Backdrops (fantasy images):** added twice (first a single CC0 OpenGameArt landscape, then 7 Unsplash interior + outdoor photos with per-scene swapping). **Both were reverted at the user's request.** Don't add background images again unless the user explicitly asks for a third attempt with a different brief.
- **Object-fit on canvas:** `cover` was cropping the title text on portrait mobile. Now uses `contain` on mobile (with small letterbox bars in body bg) and `contain` on desktop. Don't switch back to `cover` without a smaller title font.
- **Dialogue close key:** was experimented as "SPACE always closes" then reverted to classic "SPACE advances / closes at end." Current behavior is the classic one.
- **Canvas internal dimensions:** stayed at 320×240 (4:3). Switching to portrait dimensions (e.g., 320×600 for mobile) was considered but rejected — would distort village layout.
- **Door / exit detection via `k.get("door")` tags:** tried, didn't work reliably. Replaced with direct MAP scanning. Don't go back.
- **Stretch / cover on Kaplay config:** tried `letterbox: false, stretch: true` once → canvas rendered nothing. Stretch is broken or incompatible. Use `letterbox: false` alone.
- **Cave aspect of boss design** — boss has a `puddle` phase that does nothing visually. The user spec mentioned visible "distraction puddles" but they were never wired. Possible polish if the user asks.

---

## When you're stuck

- KaPlay's published types are sometimes wrong. Check `node_modules/kaplay/dist/types.d.ts` directly.
- KaPlay's source `node_modules/kaplay/dist/kaplay.js` is minified — readable if you must, but slow. Prefer reasoning from types + behavior.
- Chrome MCP screenshots can't show canvas rendering (tab hidden → render throttled). For visual verification, ask the user to test on real device.
- If tests fail mysteriously, check `tests/setup.ts` — there's a happy-dom localStorage shim that must run.
- If you find a duplicate cave entrance or duplicated map data: just delete the duplicate. The maze design has ONE cave entrance at `grid[2][40]` in cell C.

---

## Don't

- **Don't** add a CSS-in-JS lib, a React, or a UI framework.
- **Don't** add a backend (Express, Next API routes, etc.) — this is a static site. The only server piece is the contact form, which goes to Netlify Forms or a Vercel edge function.
- **Don't** make the canvas internal dimensions vary between mobile and desktop. The scenes assume 320×240 internal.
- **Don't** re-introduce `letterbox: true` without a coordinated CSS rewrite.
- **Don't** introduce new save state outside `persistence.ts`.
- **Don't** call `git commit` without explicit go-ahead.

---

## Date / contact

- User: Anshuman Maurya (`anshuman.m.work@gmail.com`)
- Today's date (per workspace `CLAUDE.md`): around **2026-06-07**, give or take a day.
- Workspace root (when working through trupeer-workspace): `/Users/anshuman/trupeer-workspace`
- This project root: `/Users/anshuman/anshumans-world`
