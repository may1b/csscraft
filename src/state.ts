import { S, W, D, H } from "./config";
import type { BlockId, FaceDef, JoyState, Player, Target } from "./types";

export const key3 = (x: number, y: number, z: number): string =>
  `${x},${y},${z}`;

export const inBounds = (x: number, y: number, z: number): boolean =>
  x >= 0 && x < W && z >= 0 && z < D && y >= 0 && y < H;

export const isTouch: boolean =
  typeof window !== "undefined" &&
  (("ontouchstart" in window) || (navigator.maxTouchPoints ?? 0) > 0);

export const world: Map<string, BlockId> = new Map();
export const els: Map<string, HTMLElement> = new Map();
export const undoStack: { x: number; y: number; z: number; prev: BlockId | null }[] = [];

export const P: Player = {
  x: 7,
  y: 8,
  z: 7,
  vx: 0,
  vy: 0,
  vz: 0,
  yaw: 0,
  pitch: 0,
  onGround: false,
  inWater: false,
};

export const keys: Record<string, boolean> = {};
export const joy: JoyState = { f: 0, r: 0, jump: false };

export const FACES: readonly FaceDef[] = [
  { cls: "top",    n: [0,  1, 0] },
  { cls: "bottom", n: [0, -1, 0] },
  { cls: "south",  n: [0,  0, 1] },
  { cls: "north",  n: [0,  0, -1] },
  { cls: "east",   n: [1,  0, 0] },
  { cls: "west",   n: [-1, 0, 0] },
] as const;

export const S_BLOCK = S;

export const targetRef: { current: Target | null } = { current: null };

export const stateRefs = {
  selIdx: { current: 0 },
  soundOn: { current: true },
  playing: { current: false },
  target: targetRef,
};

export const requireEl = (id: string): HTMLElement => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el;
};
