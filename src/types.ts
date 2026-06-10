export type BlockId =
  | "grass"
  | "dirt"
  | "stone"
  | "cobble"
  | "planks"
  | "log"
  | "leaves"
  | "sand"
  | "brick"
  | "glass"
  | "water"
  | "snow"
  | "gold"
  | "diamond"
  | "tnt"
  | "bedrock";

export type FaceCls = "top" | "bottom" | "side" | "south" | "north" | "east" | "west";

export interface FaceDef {
  cls: FaceCls;
  n: readonly [number, number, number];
}

export interface BlockDef {
  name: string;
  top?: string;
  side?: string;
  bottom?: string;
  all?: string;
  transparent?: boolean;
  fluid?: boolean;
  tnt?: boolean;
  unbreakable?: boolean;
}

export type BlockTypeMap = Record<BlockId, BlockDef>;

export interface Player {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  pitch: number;
  onGround: boolean;
  inWater: boolean;
}

export interface Target {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  type: BlockId;
}

export interface UndoEntry {
  x: number;
  y: number;
  z: number;
  prev: BlockId | null;
}

export interface JoyState {
  f: number;
  r: number;
  jump: boolean;
}

export type SoundKind = "place" | "break" | "pick" | "fuse" | "boom" | "jump";
