# Anshuman's World

> A personal website built as a top-down 2D RPG explorer. Walk a small village, talk to NPCs to learn about Anshuman, or hit `R` for the resume. Find the hidden cave, beat the boss, and unlock a private contact channel.

Tech: **KaPlay** (canvas game engine) + **Vite** + **TypeScript** + **Vitest**. Static site, no backend except a single contact form. All art and audio is **CC0** (Kenney + OpenGameArt).

## Live demo

Not deployed yet. Run locally — see **[Running locally](#running-locally)**.

---

## Quick tour

| Surface | What it is |
|---|---|
| **Title screen** | "Anshuman's World" — `SPACE` to start (or any tap on mobile). |
| **Village** | Small home screen with the Welcome NPC and doors to 5 buildings + one path to the wilderness. |
| **Office, Trophy Hall, Workshop, Education Wing, Cafe** | One NPC per interior. Each NPC covers a chunk of Anshuman's life (career, awards, side projects, education, personality + books). |
| **Wilderness** | A 3×3 cell maze with bushes, trees, water and dead-end decoys. The real path leads to the hidden cave in the NE corner. |
| **Cave (boss fight)** | "Procrastination Goblin" — 5 HP each. Only attack while boss is in `rest` phase. Avoid contact during `charge`. |
| **`/resume`** | Standalone HTML page with the full resume — for recruiters who don't want to play. Also opened via the persistent 📄 button or `R` hotkey. |
| **`/contact-secret`** | Hidden contact form. Only unlocks after defeating the boss in-game (gated on `localStorage`). |

## Controls

| Input | Action |
|---|---|
| `WASD` / Arrows | Move |
| `SPACE` | Talk · advance dialogue · enter area · attack (in cave) |
| `R` | Open resume modal (anywhere except inside form inputs) |
| `M` | Mute / unmute music |
| `ESC` | Close dialogue or modal |

**Mobile:** retro dungeon-style arcade pad bottom-center (4-direction + center action button). Any tap on the background also fires `SPACE`. Buttons that interact (Resume, Mute, dialogue choices) are excluded from the body-tap handler.

---

## Tech stack

- **[KaPlay](https://kaplayjs.com)** 3001 — 2D canvas game engine
- **Vite** 8 — dev server + production bundler (3 HTML entries: `index.html`, `resume.html`, `contact-secret.html`)
- **TypeScript** 6 (strict mode)
- **Vitest** 4 + **happy-dom** — unit tests for pure logic (persistence, content schema, dialogue state, combat math, resume modal)
- **CSS only** for all UI overlays (no React/UI library) — keeps the bundle small

---

## Project structure

```
.
├── docs/superpowers/                # Design spec + implementation plan
├── public/
│   └── assets/
│       ├── audio/         bgm-village.ogg (CC0 chiptune)
│       ├── characters/    player + 10 NPCs + goblin (CC0 OGA + Kenney)
│       ├── tiles/         Kenney Tiny Town / Tiny Dungeon / Roguelike RPG
│       └── ui/            Kenney UI panel PNGs
├── src/
│   ├── main.ts                      Entry — loads assets, registers scenes, k.go("title")
│   ├── engine/
│   │   ├── kaplay.ts                KaPlay instance config
│   │   └── assets.ts                loadAssets() — sprites + sounds
│   ├── content.ts                   ALL copy: NPC dialogue + resume data + area metadata
│   ├── persistence.ts               Typed localStorage wrapper
│   ├── scenes/
│   │   ├── title.ts                 Title screen
│   │   ├── village.ts               Home screen
│   │   ├── interior.ts              Shared 12×8 interior template, registers 5 scenes
│   │   ├── wilderness.ts            48×30 maze with hidden cave
│   │   └── cave.ts                  Boss fight scene
│   ├── npc/
│   │   ├── npc.ts                   spawnNpc() — sprite + interaction zone + dialogue trigger
│   │   └── placements.ts            Where each NPC stands
│   ├── dialogue/
│   │   ├── state.ts                 Pure dialogue state machine (tested)
│   │   └── box.ts                   DOM overlay (renders bubbles, handles SPACE/ENTER/ESC)
│   ├── combat/
│   │   ├── player.ts                HP + i-frames + dash/attack cooldowns (tested)
│   │   └── boss.ts                  3-phase state machine: rest → charge → puddle (tested)
│   ├── ui/
│   │   ├── hud.ts                   Top-right Resume + Mute buttons + R/M hotkeys
│   │   ├── resume-modal.ts          Resume DOM overlay (tested)
│   │   ├── area-prompt.ts           Top banner "Press SPACE to enter <area>"
│   │   ├── controls-help.ts         Bottom-left key reference; swaps content in dungeon
│   │   ├── health-bars.ts           Top-of-screen HP bars during boss fight
│   │   ├── toast.ts                 Transient "you fainted" notice
│   │   └── mobile-controls.ts       Retro arcade pad + body-tap-as-SPACE
│   ├── routes/
│   │   ├── resume-page.ts           /resume standalone renderer
│   │   └── contact-secret-page.ts   /contact-secret gated on boss defeat
│   └── audio.ts                     BGM play/stop/mute
├── tests/
│   ├── persistence.test.ts
│   ├── content.test.ts
│   ├── dialogue-state.test.ts
│   ├── player-combat.test.ts
│   ├── boss-ai.test.ts
│   ├── resume-modal.test.ts
│   └── setup.ts                     happy-dom localStorage shim
├── index.html                       Game shell (canvas + mobile-responsive CSS)
├── resume.html                      /resume standalone page
├── contact-secret.html              /contact-secret hidden contact form
├── vite.config.ts                   3 entry points
├── vitest.config.ts
├── tsconfig.json
├── vercel.json                      Clean URL rewrites: /resume, /contact-secret
└── package.json
```

---

## Running locally

```bash
npm install
npm run dev      # → http://localhost:5173/
```

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Type-check + production bundle into `dist/` (3 HTML entries, ~218 KB main JS) |
| `npm run preview` | Serve the production build |
| `npm test` | Vitest in watch mode |
| `npm test -- --run` | Vitest one-shot (CI mode) — **31 tests** across 6 files |

---

## Status (what's in)

### Game scenes
- ✅ Title screen
- ✅ Village (24×15 tilemap, 5 building doors, path to wilderness)
- ✅ Office, Trophy Hall, Workshop, Education, Cafe interiors
- ✅ Wilderness — 48×30 maze, 3×3 cell layout with thin walls, sparse decorative trees, dead-end decoys, lake, scattered bushes
- ✅ Hidden cave entrance in NE corner of wilderness (not visible from village)
- ✅ Cave boss arena

### NPCs (8 + boss)
Welcome Guide · The Boss · Colleague · Curator · Inventor · Professor · Barista · Mysterious Stranger · Procrastination Goblin (boss). Real career/projects/awards content; **`[TODO]` placeholder for Barista's favorite books**.

### Dialogue
- ✅ Pure state machine with linear advance + branching choices
- ✅ DOM overlay with `role="dialog"`, ARIA label, contrast docs
- ✅ `SPACE` advances, closes at end. `ENTER`/`E` also work. `ESC` force-closes.
- ✅ Auto-closes when player walks > 40 px from the NPC who opened it
- ✅ 250 ms debounce so close-press doesn't immediately reopen
- ✅ Active-owner tracking so unrelated NPCs don't interrupt

### Area entry (doors)
- ✅ Doors are barriers (`k.body({ isStatic: true })`) — player can't walk through
- ✅ Proximity banner ("Cafe & Reading Nook — Press SPACE to enter") on approach
- ✅ Confirmation via `SPACE` (or any tap on mobile background)
- ✅ Exiting interior closes any open dialogue first
- ✅ Cave exit lands you near where you entered (cell C), not back at village

### Combat (cave)
- ✅ Player 5 HP, boss 5 HP
- ✅ Boss cycles rest → charge → puddle every 1.5 s
- ✅ Attack only lands when boss is `vulnerable` (rest)
- ✅ Charging boss damages on contact (single hit per charge — `hitThisCharge` flag)
- ✅ Boss body toggles per phase: solid during rest/puddle (you bump into it), no-body during charge (so charge doesn't push the player off-arena)
- ✅ HP bars at top with Anshuman / Procrastination Goblin labels and smooth fill animation
- ✅ Boss-state indicator text (so you know when to attack)
- ✅ Hit-flash + screen shake feedback on both player and boss hits
- ✅ Defeat → village with a "You fainted at the battle. Our healers brought you here." toast
- ✅ Victory → `bossDefeated: true` persisted → cave reloads as reward signpost

### Resume access
- ✅ Persistent 📄 Resume button top-right (every scene)
- ✅ `R` hotkey from anywhere (suppressed in form inputs)
- ✅ DOM modal with download PDF + email + back-to-game
- ✅ `/resume` standalone HTML route — clean light style, shareable URL
- ✅ Real resume PDF at `public/resume.pdf` (109 KB)
- ✅ Resume modal uses `CONTENT.resume` (single source of truth)

### Hidden contact form
- ✅ `/contact-secret` route
- ✅ Gated on `localStorage["aw.boss_defeated"] === true`
- ✅ Renders Netlify-style form (form-name + name + email + message)
- ⚠️ Form attribute is `data-netlify="true"` — needs a Vercel function or Netlify deploy to actually send

### Mobile support
- ✅ Mobile detected via `(pointer: coarse)` or viewport `< 700px`
- ✅ Canvas fills viewport (`width/height 100vw/100vh !important`, `object-fit: contain`) — title and other text never cropped
- ✅ Controls help auto-hides on mobile (the arcade pad takes its place)
- ✅ Retro dungeon arcade pad bottom-center: 4-direction + center action, cream-card style with stacked-shadow depth and clear pressed-state animation
- ✅ Body-tap fires `SPACE` (skips real buttons + dialogs + form fields)
- ✅ Dialogue box repositioned to top-of-viewport on mobile (between navbar and canvas), so it doesn't overlap the pad
- ✅ Interior player spawn moved off the exit tile so a stray tap doesn't auto-leave

### Persistence (localStorage)
| Key | Type | Purpose |
|---|---|---|
| `aw.npcs_spoken` | `string[]` | Which NPCs the visitor has talked to |
| `aw.boss_defeated` | `boolean` | Unlocks the hidden contact form |
| `aw.muted` | `boolean` | Audio preference |
| `aw.last_position` | `Position \| null` | Schema exists, not yet written at runtime |

Debug reset (no in-game UI yet — DevTools console):
```js
localStorage.clear()         // wipe all
localStorage.removeItem('aw.boss_defeated')   // re-fight the boss
```

### Audio
- ✅ Town chiptune loops in village + wilderness + interiors
- ✅ Mute toggle persists across sessions
- ✅ Respects browser autoplay policy (starts after first user gesture)

### Accessibility
- ✅ Canvas `aria-label` directs screen readers to the resume page
- ✅ All overlays have `role="dialog"` / `role="status"` + `aria-label`
- ✅ Dialogue contrast documented at AAA level (~16:1)
- ✅ `prefers-reduced-motion` guard in the title scene
- ✅ Resume modal + `/resume` page are semantic HTML (h1, h2, ul, li)

### Test coverage (Vitest)
| File | What it covers |
|---|---|
| `persistence.test.ts` | Defaults, round-trip, reset, corrupt JSON |
| `content.test.ts` | NPC ID list, greeting + name + topic non-empty, resume required fields, getNpc throws on unknown |
| `dialogue-state.test.ts` | Linear advance, choice branching, done detection, hasChoices |
| `player-combat.test.ts` | Starting HP, hit reduces HP, dies at 0, i-frames, dash + attack cooldowns |
| `boss-ai.test.ts` | Starting HP/state, phase cycle, vulnerable-only-in-rest, hit during charge ignored, dies at 0 |
| `resume-modal.test.ts` | Open/close, DOM dialog presence, name + download link rendered, Escape closes |

**31 tests, all passing.**

---

## Status (what's pending)

| # | Item | Owner |
|---|---|---|
| 1 | **Custom protagonist sprite** — current `player.png` is a composited OGA "Top Down Adventure" hero | Anshuman (Aseprite / Fiverr / etc.) |
| 2 | **`Barista` favourite-books copy** — there's a `[TODO Anshuman: drop your current reading list + a few all-time favorites here.]` line in `src/content.ts` | Anshuman |
| 3 | **Deploy** — Vercel or Netlify? Affects the contact form: Vercel needs a serverless function, Netlify Forms works as-is | Anshuman |
| 4 | **Goblin sprite frame** — currently renders the full Tiny Creatures tilemap (170×306) as one sprite. Pick a single goblin tile index and set `frame: N` | polish |
| 5 | **`toggleMute` scene-aware track** | low |
| 6 | **`aw.last_position` write at runtime** — schema exists, no caller persists current position | low |

---

## Asset provenance

All bundled assets are **CC0** (or CC0-equivalent Unsplash License for any photo backdrops if added back). See `public/assets/README.md` for the full provenance table — every PNG / OGG is traceable to a Kenney or OpenGameArt source URL.

No attribution is required by license. A "thanks to Kenney + OpenGameArt + Luis Zuno (ansimuz) + clintbellanger" line is courtesy, not obligation.

---

## URLs

| Path | What |
|---|---|
| `/` | Title → game |
| `/resume` | Standalone resume page (no game JS) — share this with recruiters |
| `/contact-secret` | Hidden contact form, gated on `bossDefeated` |

`vercel.json` rewrites the clean URLs (`/resume`, `/contact-secret`) to the corresponding `.html` files.

---

## Bundle sizes (production build)

```
dist/index.html                   ~1 KB
dist/resume.html                  ~1 KB
dist/contact-secret.html          ~1 KB
dist/assets/main-*.js           ~219 KB raw / ~78 KB gzip   (KaPlay + all game logic)
dist/assets/content-*.js          ~7 KB                     (NPC dialogue + resume data — shared chunk)
dist/assets/resume-*.js           ~1 KB                     (resume page renderer)
dist/assets/contactSecret-*.js    ~1 KB                     (contact gate)
dist/assets/persistence-*.js      ~1 KB
```

Resume + contact pages have their own tiny JS bundles — they do NOT pull in KaPlay. The standalone resume page is `≈ 0.9 KB` of JavaScript.

---

## Deployment notes

Static site. Drop `dist/` on any static host. The game runs entirely client-side.

The only server piece is the hidden contact form:

- **Netlify:** add `data-netlify="true"` (already present in `contact-secret.html`). Form submissions appear in the Netlify dashboard, optional email-on-submit.
- **Vercel:** write a serverless function at `api/contact.ts` that reads the POST body and forwards to your inbox or a service like Resend.

---

## Credits

- **Concept + code:** Anshuman Maurya (with Claude as pair-programmer)
- **Player sprite composite:** OpenGameArt "Top Down Adventure Assets" by Luis Zuno (ansimuz), CC0
- **NPC sprites:** same pack, CC0
- **Boss sprite:** OpenGameArt "Tiny Creatures" by clintbellanger, CC0
- **Tilesets:** Kenney "Tiny Town", "Tiny Dungeon", "Roguelike / RPG Pack", CC0
- **UI panels:** Kenney "UI Pack RPG Expansion", CC0
- **BGM:** OpenGameArt "15 Melodic RPG Chiptunes", track 03 (Town), CC0
