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
