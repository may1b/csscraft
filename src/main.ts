import "./styles.css";

import { HOTBAR, TYPES } from "./blocks";
import { renderCamera, resize, updateTarget } from "./camera";
import { bindInput } from "./input";
import { physics } from "./physics";
import { stateRefs, world } from "./state";
import { generate } from "./terrain";
import { bindMenu, buildHotbar } from "./ui";

const hudEl = (() => {
  const el = document.getElementById("hud");
  if (!el) throw new Error("Missing #hud");
  return el;
})();

let last = performance.now();
let fps = 0;
let fpsT = 0;
let fpsN = 0;

const loop = (now: number): void => {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (stateRefs.playing.current) physics(dt);
  renderCamera();
  updateTarget();
  fpsN++;
  fpsT += dt;
  if (fpsT >= 0.5) {
    fps = Math.round(fpsN / fpsT);
    fpsN = 0;
    fpsT = 0;
  }
  const tgt = stateRefs.target.current;
  const sel = HOTBAR[stateRefs.selIdx.current];
  hudEl.innerHTML =
    `Hand: <b>${sel ? TYPES[sel].name : "—"}</b><br>` +
    (tgt ? `Target: <b>${TYPES[tgt.type].name}</b><br>` : "Target: —<br>") +
    `Blocks: <b>${world.size}</b> &nbsp; FPS: <b>${fps}</b>`;
  requestAnimationFrame(loop);
};

const boot = (): void => {
  resize();
  window.addEventListener("resize", resize);
  buildHotbar();
  bindMenu();
  bindInput();
  generate(false);
  requestAnimationFrame(loop);
};

boot();

