import { S } from "./config";
import { FACES, els, inBounds, key3, undoStack, world } from "./state";
import { TYPES, faceTexture, isTransparent } from "./blocks";
import type { BlockId } from "./types";

export const scene = (() => {
  const el = document.getElementById("scene");
  if (!el) throw new Error("Missing #scene");
  return el;
})();

export const blockTransform = (x: number, y: number, z: number): string =>
  `translate3d(${x * S}px, ${-(y + 1) * S}px, ${(z + 0.5) * S}px)`;

const buildBlockEl = (x: number, y: number, z: number, typeId: BlockId): HTMLElement => {
  const el = document.createElement("div");
  el.className = "block";
  el.style.transform = blockTransform(x, y, z);
  for (const f of FACES) {
    const nb = world.get(key3(x + f.n[0], y + f.n[1], z + f.n[2]));
    if (nb && !isTransparent(nb)) continue;
    if (nb && nb === typeId && TYPES[typeId].fluid) continue;
    const face = document.createElement("div");
    face.className = `face ${f.cls} ${faceTexture(typeId, f.cls)}`;
    if (TYPES[typeId].tnt && f.cls !== "top" && f.cls !== "bottom") {
      const lab = document.createElement("div");
      lab.className = "tnt-label";
      lab.textContent = "TNT";
      face.appendChild(lab);
    }
    el.appendChild(face);
  }
  return el;
};

export const refresh = (x: number, y: number, z: number): void => {
  const k = key3(x, y, z);
  const old = els.get(k);
  if (old) {
    old.remove();
    els.delete(k);
  }
  const t = world.get(k);
  if (!t) return;
  let visible = false;
  for (const f of FACES) {
    if (isTransparent(world.get(key3(x + f.n[0], y + f.n[1], z + f.n[2])))) {
      visible = true;
      break;
    }
  }
  if (!visible) return;
  const el = buildBlockEl(x, y, z, t);
  els.set(k, el);
  scene.appendChild(el);
};

export const setBlock = (
  x: number,
  y: number,
  z: number,
  typeId: BlockId | null,
  recordUndo = true,
): boolean => {
  if (!inBounds(x, y, z)) return false;
  const k = key3(x, y, z);
  const prev = world.get(k) ?? null;
  if (prev === typeId) return false;
  if (recordUndo) undoStack.push({ x, y, z, prev });
  if (typeId) world.set(k, typeId);
  else world.delete(k);
  refresh(x, y, z);
  for (const f of FACES) refresh(x + f.n[0], y + f.n[1], z + f.n[2]);
  return true;
};
