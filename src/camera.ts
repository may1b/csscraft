import { EYE, FOV, REACH, S } from "./config";
import { FACES, P, key3, stateRefs, world } from "./state";
import { TYPES } from "./blocks";
import { blockTransform, refresh, scene } from "./world";
import type { Target } from "./types";

export const hl: HTMLElement = (() => {
  const el = document.createElement("div");
  el.id = "hl";
  for (const f of FACES) {
    const face = document.createElement("div");
    face.className = `face ${f.cls}`;
    el.appendChild(face);
  }
  return el;
})();

export const rebuildAll = (): void => {
  scene.innerHTML = "";
  scene.appendChild(hl);
  for (const k of world.keys()) {
    const [x, y, z] = k.split(",").map(Number) as [number, number, number];
    refresh(x, y, z);
  }
};

let PERSP = 700;

export const resize = (): void => {
  PERSP = (window.innerHeight / 2) / Math.tan((FOV / 2) * Math.PI / 180);
  const v = document.getElementById("viewport");
  if (v) v.style.perspective = `${PERSP}px`;
};

export const renderCamera = (): void => {
  const cx = P.x * S;
  const cyy = -(P.y + EYE) * S;
  const cz = P.z * S;
  scene.style.transform =
    `translateZ(${PERSP}px) rotateX(${P.pitch}rad) rotateY(${P.yaw}rad) ` +
    `translate3d(${-cx}px, ${-cyy}px, ${-cz}px)`;
};

export const raycast = (): Target | null => {
  const ox = P.x;
  const oy = P.y + EYE;
  const oz = P.z;
  const cp = Math.cos(P.pitch);
  const sp = Math.sin(P.pitch);
  const sy = Math.sin(P.yaw);
  const cy = Math.cos(P.yaw);
  const dx = sy * cp;
  const dy = sp;
  const dz = -cy * cp;
  let x = Math.floor(ox);
  let y = Math.floor(oy);
  let z = Math.floor(oz);
  const stx = Math.sign(dx) || 1;
  const sty = Math.sign(dy) || 1;
  const stz = Math.sign(dz) || 1;
  const tdx = Math.abs(1 / (dx || 1e-9));
  const tdy = Math.abs(1 / (dy || 1e-9));
  const tdz = Math.abs(1 / (dz || 1e-9));
  let tmx = (stx > 0 ? x + 1 - ox : ox - x) * tdx;
  let tmy = (sty > 0 ? y + 1 - oy : oy - y) * tdy;
  let tmz = (stz > 0 ? z + 1 - oz : oz - z) * tdz;
  let nx = 0;
  let ny = 0;
  let nz = 0;
  let t = 0;
  for (let i = 0; i < 64; i++) {
    if (tmx < tmy && tmx < tmz) {
      x += stx;
      t = tmx;
      tmx += tdx;
      nx = -stx;
      ny = 0;
      nz = 0;
    } else if (tmy < tmz) {
      y += sty;
      t = tmy;
      tmy += tdy;
      ny = -sty;
      nx = 0;
      nz = 0;
    } else {
      z += stz;
      t = tmz;
      tmz += tdz;
      nz = -stz;
      nx = 0;
      ny = 0;
    }
    if (t > REACH) break;
    const b = world.get(key3(x, y, z));
    if (b && !TYPES[b].fluid) return { x, y, z, nx, ny, nz, type: b };
  }
  return null;
};

export const updateTarget = (): void => {
  stateRefs.target.current = raycast();
  const tgt = stateRefs.target.current;
  if (tgt) {
    hl.style.display = "block";
    hl.style.transform = `${blockTransform(tgt.x, tgt.y, tgt.z)} scale3d(1.04,1.04,1.04)`;
  } else {
    hl.style.display = "none";
  }
};
