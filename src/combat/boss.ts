export type BossState = "rest" | "charge";
export type Boss = {
  hp(): number;
  alive(): boolean;
  state(): BossState;
  vulnerable(): boolean;
  takeHit(): void;
  advance(deltaMs: number): void;
};

const MAX_HP = 5;
export const BOSS_MAX_HP = MAX_HP;
const PHASE_MS = 1500;
const ORDER: BossState[] = ["rest", "charge"];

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
