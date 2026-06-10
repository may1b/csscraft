import type { BlockId, BlockTypeMap, FaceCls } from "./types";

export const TYPES: BlockTypeMap = {
  grass:   { name: "Grass",   top: "t-grass-top", side: "t-grass-side", bottom: "t-dirt" },
  dirt:    { name: "Dirt",    all: "t-dirt" },
  stone:   { name: "Stone",   all: "t-stone" },
  cobble:  { name: "Cobble",  all: "t-cobble" },
  planks:  { name: "Planks",  all: "t-planks" },
  log:     { name: "Log",     top: "t-log-top", side: "t-log-side", bottom: "t-log-top" },
  leaves:  { name: "Leaves",  all: "t-leaves", transparent: true },
  sand:    { name: "Sand",    all: "t-sand" },
  brick:   { name: "Brick",   all: "t-brick" },
  glass:   { name: "Glass",   all: "t-glass", transparent: true },
  water:   { name: "Water",   all: "t-water", transparent: true, fluid: true },
  snow:    { name: "Snow",    top: "t-snow-top", side: "t-snow-side", bottom: "t-dirt" },
  gold:    { name: "Gold",    all: "t-gold" },
  diamond: { name: "Diamond", all: "t-diamond" },
  tnt:     { name: "TNT",     top: "t-tnt-top", side: "t-tnt-side", bottom: "t-tnt-top", tnt: true },
  bedrock: { name: "Bedrock", all: "t-bedrock", unbreakable: true },
};

export const HOTBAR: readonly BlockId[] = [
  "grass", "dirt", "stone", "cobble", "planks", "log", "leaves",
  "sand", "brick", "glass", "water", "snow", "gold", "diamond", "tnt",
];

export const isTransparent = (id: BlockId | null | undefined): boolean =>
  !id || !!TYPES[id].transparent;

export const isSolidType = (id: BlockId | null | undefined): boolean =>
  !!id && !TYPES[id].fluid;

export const faceTexture = (typeId: BlockId, faceCls: FaceCls): string => {
  const t = TYPES[typeId];
  if (t.all) return t.all;
  if (faceCls === "top") return t.top as string;
  if (faceCls === "bottom") return (t.bottom ?? t.side) as string;
  return t.side as string;
};
