import { PH, PW, S } from "./config";
import { els, P, inBounds, key3, stateRefs, undoStack, world } from "./state";
import { HOTBAR, TYPES, faceTexture } from "./blocks";
import { setBlock } from "./world";
import { sound } from "./sound";
import { syncHotbar, toast } from "./ui";
import type { BlockId } from "./types";

export const spawnParticles = (x: number, y: number, z: number, typeId: BlockId): void => {
  const tex = faceTexture(typeId, "top");
  const scene = document.getElementById("scene");
  if (!scene) return;
  for (let i = 0; i < 5; i++) {
    const p = document.createElement("div");
    p.className = `particle ${tex}`;
    p.style.transform = `translate3d(${(x + 0.5) * S}px, ${-(y + 0.5) * S}px, ${(z + 0.5) * S}px)`;
    p.style.setProperty("--px", `${Math.random() * 180 - 90}px`);
    p.style.setProperty("--py", `${-(Math.random() * 140 + 40)}px`);
    p.style.setProperty("--pz", `${Math.random() * 180 - 90}px`);
    scene.appendChild(p);
    setTimeout(() => p.remove(), 650);
  }
};

export const explode = (x: number, y: number, z: number): void => {
  const k = key3(x, y, z);
  if (world.get(k) !== "tnt") return;
  const el = els.get(k);
  if (el) el.classList.add("fused");
  sound("fuse");
  setTimeout(() => {
    if (world.get(k) !== "tnt") return;
    sound("boom");
    const fl = document.getElementById("flash");
    if (fl) {
      fl.classList.remove("go");
      void fl.offsetWidth;
      fl.classList.add("go");
    }
    const kx = P.x - (x + 0.5);
    const ky = P.y + 1 - (y + 0.5);
    const kz = P.z - (z + 0.5);
    const d = Math.hypot(kx, ky, kz);
    if (d < 6) {
      const s = (14 * (1 - d / 6)) / Math.max(d, 0.5);
      P.vx += kx * s;
      P.vy += Math.abs(ky * s) * 0.5 + 3;
      P.vz += kz * s;
      P.onGround = false;
    }
    const R = 2.4;
    const chained: [number, number, number][] = [];
    setBlock(x, y, z, null, false);
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.hypot(dx, dy, dz) > R) continue;
          const bx = x + dx;
          const by = y + dy;
          const bz = z + dz;
          const t = world.get(key3(bx, by, bz));
          if (!t || TYPES[t].unbreakable) continue;
          if (t === "tnt") { chained.push([bx, by, bz]); continue; }
          spawnParticles(bx, by, bz, t);
          setBlock(bx, by, bz, null, false);
        }
      }
    }
    chained.forEach(([cx, cy, cz], i) => {
      setTimeout(() => explode(cx, cy, cz), 160 + i * 120);
    });
  }, 500);
};

export const mine = (): void => {
  const target = stateRefs.target.current;
  if (!target) return;
  const { x, y, z, type } = target;
  if (TYPES[type].tnt) { explode(x, y, z); return; }
  if (TYPES[type].unbreakable) { toast("Bedrock is unbreakable"); return; }
  spawnParticles(x, y, z, type);
  sound("break");
  setBlock(x, y, z, null);
};

export const place = (): void => {
  const target = stateRefs.target.current;
  if (!target) return;
  const x = target.x + target.nx;
  const y = target.y + target.ny;
  const z = target.z + target.nz;
  if (!inBounds(x, y, z)) { toast("World edge"); return; }
  if (world.get(key3(x, y, z))) return;
  const ix = P.x - PW < x + 1 && P.x + PW > x;
  const iy = P.y < y + 1 && P.y + PH > y;
  const iz = P.z - PW < z + 1 && P.z + PW > z;
  if (ix && iy && iz) { toast("You're standing there!"); return; }
  sound("place");
  const id = HOTBAR[stateRefs.selIdx.current];
  if (id) setBlock(x, y, z, id);
};

export const pick = (): void => {
  const target = stateRefs.target.current;
  if (!target) return;
  if (!HOTBAR.includes(target.type)) return;
  stateRefs.selIdx.current = HOTBAR.indexOf(target.type);
  sound("pick");
  syncHotbar();
};

export const undo = (): void => {
  const a = undoStack.pop();
  if (!a) { toast("Nothing to undo"); return; }
  setBlock(a.x, a.y, a.z, a.prev, false);
};
