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
