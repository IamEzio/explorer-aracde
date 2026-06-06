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
