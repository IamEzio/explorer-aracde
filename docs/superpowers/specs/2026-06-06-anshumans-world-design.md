# Anshuman's World — Design Spec

**Status:** Draft for review
**Date:** 2026-06-06
**Owner:** Anshuman

## 1. What we're building

A personal website built as a top-down 2D RPG explorer. Visitors control a custom pixel-art avatar walking through a small village. Each zone represents a facet of Anshuman's life. NPCs gate the content via dialogue. A persistent **Resume** button gives one-click access for visitors who don't want to play. A hidden cave contains a boss fight; defeating the boss unlocks a hidden personal reward (a private contact form).

The site has to serve two visitors well: (a) a recruiter who wants the resume in 5 seconds, (b) a curious person willing to spend 5–10 minutes exploring.

## 2. Goals & non-goals

**Goals**
- Make a personal site memorable enough to share.
- Let visitors learn about Anshuman's career, awards, projects, education, personality, and reading taste *without reading a wall of text*.
- Never block resume access behind game progress.
- Mobile-playable. Many recruiters open links on phones.
- Ship in roughly 1–2 weeks of focused work.

**Non-goals**
- Multiplayer.
- Account / login / cross-device save.
- Deep combat mechanics. The boss fight is a vibe moment, not a game challenge.
- Real-time audio mixing — a single Mute toggle is enough.
- Pixel-perfect Mario homage. Custom protagonist instead.

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Engine | **KaPlay** (formerly Kaboom.js) | ~1/3 the code of Phaser for this scope; built-in scenes, sprites, tilemaps, collisions, sound. |
| Renderer | Canvas (KaPlay default) | Sufficient at 16/32px scale. |
| Persistence | `localStorage` | Single-device only is fine. |
| Hosting | Static (Vercel or Netlify) | No backend — see §10 for the one exception. |
| Build | Vite + TypeScript | KaPlay has good TS types; Vite is fast and standard. |
| Deploy branch model | `main` = production manual deploy; `dev` = auto-deploy preview. | Matches workspace convention. |

## 4. Art direction

All assets are **CC0** — public domain, zero attribution required. A "thanks to Kenney + OpenGameArt creators" line in the footer is courtesy, not obligation.

| Need | Pack | License |
|---|---|---|
| Outdoor tilesets (town, park, exterior) | [Kenney Tiny Town](https://kenney.nl/assets/tiny-town) | CC0 |
| Cave / boss area | [Kenney Tiny Dungeon](https://kenney.nl/assets/tiny-dungeon) | CC0 |
| Interior tilesets (office, cafe, library, workshop, trophy hall) | [Kenney Roguelike/RPG Pack](https://kenney.nl/assets/roguelike-rpg-pack) | CC0 |
| 9 NPCs (4-direction walk) | [OpenGameArt Top Down Adventure Assets](https://opengameart.org/content/top-down-adventure-assets) | CC0 |
| Boss sprite (goblin) | [Tiny Creatures by clintbellanger](https://opengameart.org/content/tiny-creatures) | CC0 |
| UI / dialogue panels | [Kenney UI Pack RPG Expansion](https://kenney.nl/assets/ui-pack-rpg-expansion) | CC0 |
| Background music | [15 Melodic RPG Chiptunes](https://opengameart.org/content/15-melodic-rpg-chiptunes) | CC0 |
| SFX (footsteps, dialogue blips, jingles) | Kenney audio packs | CC0 |
| **Protagonist** | **Custom — see §11** | Owned by Anshuman |

**Style mixing rule:** characters (OGA) and tiles (Kenney) are different artists. This is fine — players parse them as separate visual layers — but don't blend NPC sets within a single zone (e.g. don't mix Kenney villagers with OGA villagers).

## 5. Map layout

A single connected outdoor map with interior sub-scenes you enter through doors. 7 zones total.

```
                ┌─── Trophy Hall ───┐
                │ (Curator NPC)     │
                │                   │
   Office District ─── Town Square ─── Cafe & Reading Nook
   (Boss + Colleague)  (Welcome NPC)    (Barista NPC)
                │                   │
                └──── Workshop ─────┘
                  (Inventor NPC)
                         │
                Education Wing ─── trail ──> ╔═════════════╗
                (Professor NPC)              ║ Mysterious  ║
                                             ║   Cave      ║
                       Mysterious Stranger ──║ (Boss area) ║
                       (sits at trail edge)  ╚═════════════╝
```

**Scene structure:**
- One outdoor "village" scene with all building exteriors visible.
- Each interior is its own scene loaded on door-entry. This keeps tilemap files small and lets each interior have its own music.
- The cave is gated by walking through a tree cluster on the far edge — visible if you look, not signposted.

## 6. NPCs and content

Each NPC has 2–3 dialogue bubbles + an optional follow-up choice. Dialogue is loaded from a single `content.ts` file (one source of truth, easy to edit text without touching engine code).

| # | NPC | Location | Topic | Sprite (from OGA pack) |
|---|---|---|---|---|
| 1 | Welcome Guide | Town Square spawn | Controls, points at map, "Press R for resume" | Old man / sage |
| 2 | The Boss | Office District | Career arc: companies, roles, years, headline impact | Suited character |
| 3 | Colleague | Office District | Deep dive on one project you're proud of | Worker character |
| 4 | Curator | Trophy Hall | Awards, recognitions, certifications | Scholarly character |
| 5 | Inventor | Workshop | Side projects, open source, hobbies-as-projects | Tinkerer character |
| 6 | Professor | Education Wing | Degrees, school, formative learning | Robed character |
| 7 | Barista | Cafe & Reading Nook | Personality, hobbies, **books I love**, music, languages | Apron character |
| 8 | Mysterious Stranger | Trail edge near cave | Cryptic hint pointing toward cave entrance | Hooded character |
| 9 | Procrastination Goblin | Cave | Boss fight | Tiny Creatures goblin |

**Content surface (the spec freezes structure, not copy):** Anshuman provides the actual dialogue copy during implementation. The structure per NPC is fixed: a short greeting → 1–2 follow-up info bubbles → optional "Tell me more" branch to a second info screen.

## 7. Controls

| Input | Action |
|---|---|
| WASD / Arrows | Move |
| Space / E | Interact / advance dialogue |
| R | Open resume modal (works everywhere, anytime) |
| M | Mute/unmute audio |
| Esc | Close any open modal / return to title |
| Tap (mobile) | Move toward tap point + interact when in range |

**Mobile:** On-screen D-pad in bottom-left, interact button in bottom-right, Resume button persistent top-right. Auto-detected by viewport width and touch support.

## 8. Resume quickview

The most important escape hatch for non-players.

- **📄 Resume** button is always visible in the top-right corner — same z-index as a sticky nav.
- Hotkey `R` opens it anywhere — including over an in-progress dialogue.
- Modal contains: clean HTML resume + **Download PDF** button + **Back to game** button.
- Direct URL `/resume` renders the modal contents as a standalone page without ever booting the game. Use this URL for sharing.

## 9. Secret area and boss fight

**Discovery path:**
1. Visitor talks to Mysterious Stranger → gets a cryptic hint about "trees that hide more than shade."
2. Tree cluster on the east edge of Education Wing has a walkable gap behind it. Visible on close inspection. Cave entrance is right behind.
3. Cave is a short corridor leading to a single boss arena.

**Boss: Procrastination Goblin.** Playful self-deprecating theme. Sprite from Tiny Creatures pack.

**Combat (intentionally light):**
- Top-down, same camera as overworld.
- Player has a short-range melee attack on `Space` and a dash on `Shift`.
- Boss has 4 HP. Three attack patterns, telegraphed clearly: (a) charge toward player, (b) spawn 3 stationary "distraction" puddles that drain a hit if touched, (c) brief pause (window to attack).
- Player has 3 HP. Death → respawn at cave entrance, no penalty.
- Win condition: boss HP → 0. ~30–60 seconds of fight.

**Reward:** A **hidden contact form** unique to this URL — a route that only renders once `localStorage.boss_defeated === true`. The form posts to a serverless function (Vercel edge function or Netlify form) that emails Anshuman. Tagline: "You found me. The shortcut works."

Why this reward: anyone who reaches it has demonstrably engaged. It becomes a self-selecting high-signal contact channel.

## 10. Backend (the single exception)

Almost everything is static, but the hidden contact form needs to receive a submission. Options:
- **Vercel/Netlify built-in form handling** — zero code, just an HTML form with a special attribute. **Recommended.**
- A Vercel edge function posting to email.
- Re-use existing trupeer-platform endpoint — **rejected**, this is a personal project, keep it isolated.

## 11. Custom protagonist

**Visual brief:** A stylized pixel-art version of Anshuman. Top-down, 32×32 (matches OGA NPC dimensions so collisions and z-ordering line up cleanly). 4-direction walk anim, 4 frames per direction. 2-frame idle (subtle breathing).

**Creation path — decided at implementation start, not now:**
1. **Self-pixel in Aseprite** — Anshuman draws it; ~half-day of work, free, most personal.
2. **Commission on Fiverr** — $20–50, ~3 days turnaround.
3. **AI-generate + pixel cleanup in Aseprite** — fast but artistically uneven; needs ~1 hr of cleanup.

Spec recommends option 1 or 2. Option 3 is a fallback if both are blocked.

**Hard constraints regardless of path:**
- Must visually slot in next to OGA Top Down Adventure NPCs (similar outline weight, palette saturation, eye/face proportions).
- Must have a recognizable silhouette — visitors look at this character for 5+ minutes.
- Must include a sprite sheet exported as a single PNG with documented frame coordinates.

## 12. Persistence (localStorage)

| Key | Type | Purpose |
|---|---|---|
| `aw.npcs_spoken` | `string[]` | NPC IDs the visitor has talked to. Drives "✓" on map. |
| `aw.boss_defeated` | `boolean` | Unlocks hidden contact form. |
| `aw.muted` | `boolean` | Audio preference. |
| `aw.last_position` | `{x,y,scene}` | Resume game on revisit. |

Pause menu has a **"New game"** option that clears all keys.

## 13. Accessibility

- All NPC dialogue navigable by keyboard alone.
- Resume modal is real semantic HTML (h1, sections, lists) — screen-reader friendly.
- `/resume` direct URL is the screen-reader-friendly path. The game canvas is decorative; we add `aria-label="Decorative game. Press R or tap Resume for accessible content."` to it.
- Color contrast on dialogue boxes verified ≥ 4.5:1.
- Respects `prefers-reduced-motion` — disables sprite-sheet flickering on the title screen and reduces shake on boss-fight hits.

## 14. Component boundaries

Each unit owns one thing.

| Unit | Responsibility | Depends on |
|---|---|---|
| `engine/` | KaPlay setup, scene registry, global input | KaPlay |
| `scenes/village.ts` | Overworld scene assembly | engine, tilemap loaders, NPC system |
| `scenes/interior-*.ts` | One per interior | engine, NPC system |
| `scenes/cave.ts`, `scenes/boss.ts` | Boss arena and fight logic | engine, combat system |
| `npc/` | NPC sprite, interaction zone, dialogue trigger | content |
| `dialogue/` | Dialogue box rendering, text reveal, choice handling | UI atlas |
| `ui/resume-modal.ts` | Resume modal — pure DOM, sits above canvas | none |
| `ui/hud.ts` | Top-right Resume button, mobile controls | dialogue (for visibility) |
| `combat/` | Player attack, dash, HP, boss AI | engine |
| `content.ts` | All NPC dialogue, resume data, boss flavor text | nothing |
| `persistence.ts` | localStorage wrapper, typed accessors | nothing |

Rule: `content.ts` has no imports from engine/scenes. Updating copy never touches engine code.

## 15. Build phases

| Phase | Output | Estimate |
|---|---|---|
| 1 | KaPlay setup, tilemap loader, **placeholder** OGA character walking the village outdoor scene | 1–2 days |
| 2 | NPC system, dialogue box, all 8 overworld NPCs placed with placeholder text | 1–2 days |
| 3 | Real content pass + resume modal + `/resume` route + mobile controls | 1–2 days |
| 4 | Cave scene, boss fight, hidden contact form, persistence | 2 days |
| 5 | Music + SFX + accessibility pass + deploy to dev branch + smoke test on mobile | 1–2 days |

**Total: 1–2 weeks of focused work.**

## 16. Risks

| Risk | Mitigation |
|---|---|
| Custom protagonist takes longer than planned | Ship phase 1 with OGA placeholder character; swap to custom in phase 5. |
| Mobile controls feel bad | Test on real phone at end of phase 3; fallback is "click Resume" being so prominent that mobile visitors don't *need* the game. |
| Visitors don't discover cave | Mysterious Stranger's hint is unmissable, and the tree cluster has a subtle path break. If analytics show <5% discover rate after 2 weeks, add a visual sparkle on the tree gap. |
| Boss fight is too hard / too easy | Tune in playtests with 2–3 friends before launch. |
| Free hosting form spam | Vercel/Netlify forms have built-in honeypot; add hCaptcha if abused. |

## 17. Out of scope (explicit no's)

- Saving progress across devices.
- Multiplayer / leaderboards.
- Achievements system beyond the one boss reward.
- Localization (English only at launch).
- Real-time multiplayer combat.
- A blog. The game is the content surface.

## 18. Success criteria

- Recruiter loading on mobile can access the resume in ≤ 3 seconds.
- Curious visitor on desktop completes a full NPC-circuit in under 10 minutes.
- At least one engaged visitor per month finds the boss and submits the hidden contact form. (Set a baseline; revisit after 60 days.)
- Page weight under 2 MB total (game + assets).
- Lighthouse score: Performance ≥ 85, Accessibility ≥ 90.
