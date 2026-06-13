import kaplay from "kaplay";

export const k = kaplay({
  width: 320,
  height: 240,
  scale: 3,
  canvas: document.querySelector("#game") as HTMLCanvasElement,
  background: [20, 20, 40],
  // letterbox false → KaPlay renders at width*scale × height*scale (960×720).
  // CSS sets the canvas DISPLAY size, so the same render scales to fit any
  // viewport — full-screen on mobile via the media query in index.html.
  letterbox: false,
  global: false,
  debug: false,
});
