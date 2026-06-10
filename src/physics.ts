import { EYE, H, PH, PW, W, D } from "./config";
import { P, joy, key3, keys, world } from "./state";
import { isSolidType } from "./blocks";
import { respawn } from "./terrain";
import { sound } from "./sound";

const waterTint = (() => {
  const el = document.getElementById("waterTint");
  if (!el) throw new Error("Missing #waterTint");
  return el;
})();

const solidAt = (bx: number, by: number, bz: number): boolean => {
  if (by < 0) return true;
  if (bx < 0 || bx >= W || bz < 0 || bz >= D) return true;
  if (by >= H) return false;
  return isSolidType(world.get(key3(bx, by, bz)));
};

const collides = (px: number, py: number, pz: number): boolean => {
  const x0 = Math.floor(px - PW);
  const x1 = Math.floor(px + PW);
  const y0 = Math.floor(py);
  const y1 = Math.floor(py + PH);
  const z0 = Math.floor(pz - PW);
  const z1 = Math.floor(pz + PW);
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        if (solidAt(x, y, z)) return true;
      }
    }
  }
  return false;
};

export const physics = (dt: number): void => {
  let f = 0;
  let r = 0;
  if (keys["KeyW"] || keys["ArrowUp"]) f += 1;
  if (keys["KeyS"] || keys["ArrowDown"]) f -= 1;
  if (keys["KeyD"] || keys["ArrowRight"]) r += 1;
  if (keys["KeyA"] || keys["ArrowLeft"]) r -= 1;
  f += joy.f;
  r += joy.r;
  const len = Math.hypot(f, r);
  if (len > 1) { f /= len; r /= len; }
  const sprint = keys["ShiftLeft"] || keys["ShiftRight"];
  const speed = (sprint ? 5.6 : 4) * (P.inWater ? 0.55 : 1);
  const sy = Math.sin(P.yaw);
  const cy = Math.cos(P.yaw);
  P.vx = (f * sy + r * cy) * speed;
  P.vz = (-f * cy + r * sy) * speed;

  const feet = world.get(key3(Math.floor(P.x), Math.floor(P.y + 0.2), Math.floor(P.z)));
  const head = world.get(key3(Math.floor(P.x), Math.floor(P.y + 1.4), Math.floor(P.z)));
  P.inWater = feet === "water" || head === "water";
  waterTint.style.opacity =
    world.get(key3(Math.floor(P.x), Math.floor(P.y + EYE), Math.floor(P.z))) === "water" ? "1" : "0";

  const jump = keys["Space"] || joy.jump;
  if (P.inWater) {
    P.vy += -5 * dt;
    if (jump) P.vy = Math.min(P.vy + 18 * dt, 3);
    P.vy = Math.max(P.vy, -3);
  } else {
    P.vy += -22 * dt;
    P.vy = Math.max(P.vy, -30);
    if (jump && P.onGround) { P.vy = 7.8; sound("jump"); }
  }

  const nx = P.x + P.vx * dt;
  if (!collides(nx, P.y, P.z)) P.x = nx; else P.vx = 0;
  const nz = P.z + P.vz * dt;
  if (!collides(P.x, P.y, nz)) P.z = nz; else P.vz = 0;
  const ny = P.y + P.vy * dt;
  P.onGround = false;
  if (!collides(P.x, ny, P.z)) {
    P.y = ny;
  } else {
    if (P.vy < 0) {
      P.onGround = true;
      P.y = Math.floor(ny) + 1;
      if (collides(P.x, P.y, P.z)) P.y = Math.ceil(P.y);
    }
    P.vy = 0;
  }
  if (P.y < -5) respawn();
};
