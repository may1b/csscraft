import { D, H, W, WATER_LEVEL } from "./config";
import { P, inBounds, key3, undoStack, world } from "./state";
import { isSolidType } from "./blocks";
import { rebuildAll } from "./camera";
import { toast } from "./ui";
import type { BlockId } from "./types";

const noiseGrid = (n: number): number[][] => {
  const g: number[][] = [];
  for (let i = 0; i <= n; i++) {
    g.push([]);
    for (let j = 0; j <= n; j++) g[i]!.push(Math.random());
  }
  return g;
};

const smooth = (t: number): number => t * t * (3 - 2 * t);

const sampleNoise = (g: number[][], n: number, u: number, v: number): number => {
  const x = u * n;
  const y = v * n;
  const x0 = Math.min(Math.floor(x), n - 1);
  const y0 = Math.min(Math.floor(y), n - 1);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const a = g[x0]![y0]! * (1 - fx) + g[x0 + 1]![y0]! * fx;
  const b = g[x0]![y0 + 1]! * (1 - fx) + g[x0 + 1]![y0 + 1]! * fx;
  return a * (1 - fy) + b * fy;
};

export const generate = (flat = false): void => {
  world.clear();
  undoStack.length = 0;
  const g = noiseGrid(3);
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      let h = flat ? 4 : Math.round(1 + sampleNoise(g, 3, x / (W - 1), z / (D - 1)) * 6);
      h = Math.max(1, Math.min(H - 5, h));
      world.set(key3(x, 0, z), "bedrock");
      for (let y = 1; y <= h; y++) {
        let t: BlockId;
        if (y === h) {
          if (h <= WATER_LEVEL) t = "sand";
          else if (h >= 7) t = "snow";
          else t = "grass";
        } else if (y >= h - 2) {
          t = "dirt";
        } else {
          t = "stone";
        }
        world.set(key3(x, y, z), t);
      }
      for (let y = h + 1; y <= WATER_LEVEL; y++) {
        world.set(key3(x, y, z), "water");
      }
    }
  }
  if (!flat) {
    for (let i = 0; i < 12; i++) {
      const x = (Math.random() * W) | 0;
      const z = (Math.random() * D) | 0;
      const y = 1 + ((Math.random() * 2) | 0);
      if (world.get(key3(x, y, z)) === "stone") {
        world.set(key3(x, y, z), Math.random() < 0.5 ? "gold" : "diamond");
      }
    }
    let trees = 0;
    for (let a = 0; a < 50 && trees < 4; a++) {
      const x = 1 + ((Math.random() * (W - 2)) | 0);
      const z = 1 + ((Math.random() * (D - 2)) | 0);
      let top = 0;
      for (let y = H - 1; y >= 1; y--) {
        if (world.get(key3(x, y, z))) { top = y; break; }
      }
      if (world.get(key3(x, top, z)) !== "grass") continue;
      const th = 3 + ((Math.random() * 2) | 0);
      for (let y = top + 1; y <= top + th; y++) world.set(key3(x, y, z), "log");
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          for (let dy = 0; dy <= 1; dy++) {
            const lx = x + dx;
            const ly = top + th + 1 - dy;
            const lz = z + dz;
            if (!inBounds(lx, ly, lz)) continue;
            if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && Math.random() < 0.4) continue;
            if (!world.get(key3(lx, ly, lz))) world.set(key3(lx, ly, lz), "leaves");
          }
        }
      }
      if (inBounds(x, top + th + 2, z)) world.set(key3(x, top + th + 2, z), "leaves");
      trees++;
    }
  }
  rebuildAll();
  respawn();
  toast(flat ? "Flat world ready" : "New world generated");
};

export const respawn = (): void => {
  const cx = (W / 2) | 0;
  const cz = (D / 2) | 0;
  let top = 1;
  for (let y = H - 1; y >= 0; y--) {
    if (isSolidType(world.get(key3(cx, y, cz)))) { top = y; break; }
  }
  P.x = cx + 0.5;
  P.z = cz + 0.5;
  P.y = top + 1.01;
  P.vx = 0;
  P.vy = 0;
  P.vz = 0;
  P.yaw = Math.PI * 0.25;
  P.pitch = -0.15;
};
