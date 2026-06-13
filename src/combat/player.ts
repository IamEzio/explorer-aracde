export type PlayerCombat = {
  hp(): number;
  alive(): boolean;
  takeHit(): void;
  canDash(): boolean;
  useDash(): void;
  canAttack(): boolean;
  useAttack(): void;
};

const MAX_HP = 5;
export const PLAYER_MAX_HP = MAX_HP;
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
