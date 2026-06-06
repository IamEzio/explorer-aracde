// Node v26 defines localStorage as a getter returning undefined, which
// prevents vitest/happy-dom from automatically overriding it (populateGlobal
// skips keys already present in global unless they're in its hardcoded list).
// Manually install happy-dom's Storage implementation so tests can use
// localStorage.clear(), setItem(), getItem(), etc.
import { Window } from "happy-dom";

const win = new Window({ url: "http://localhost:3000" });

Object.defineProperty(globalThis, "localStorage", {
  value: win.localStorage,
  writable: true,
  configurable: true,
});

Object.defineProperty(globalThis, "sessionStorage", {
  value: win.sessionStorage,
  writable: true,
  configurable: true,
});
