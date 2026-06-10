import { HOTBAR } from "./blocks";
import { isTouch, joy, keys, P, stateRefs } from "./state";
import { mine, pick, place, undo } from "./actions";
import { setPlaying, syncHotbar, toggleNight } from "./ui";
import { sound } from "./sound";

const PITCH_LIMIT = 1.55;

const onKeyDown = (e: KeyboardEvent): void => {
  keys[e.code] = true;
  if (e.code === "Space" && stateRefs.playing.current) e.preventDefault();
  if (e.key >= "1" && e.key <= "9") {
    const i = Number(e.key) - 1;
    if (HOTBAR[i] != null) {
      stateRefs.selIdx.current = i;
      syncHotbar();
      sound("pick");
    }
  } else if (e.code === "KeyN") {
    toggleNight();
  } else if (e.code === "KeyZ" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    undo();
  }
};

const onKeyUp = (e: KeyboardEvent): void => {
  keys[e.code] = false;
};

const onBlur = (): void => {
  for (const k in keys) keys[k] = false;
};

const viewportEl = (): HTMLElement | null => document.getElementById("viewport");

const requestLock = (): void => {
  const v = viewportEl();
  if (!v) return;
  if (isTouch) setPlaying(true);
  else v.requestPointerLock();
};

const onPointerLockChange = (): void => {
  const v = viewportEl();
  setPlaying(document.pointerLockElement === v || (isTouch && stateRefs.playing.current));
};

const onMouseMove = (e: MouseEvent): void => {
  if (!stateRefs.playing.current) return;
  if (isTouch) return;
  const v = viewportEl();
  if (document.pointerLockElement !== v) return;
  P.yaw += e.movementX * 0.0026;
  P.pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, P.pitch - e.movementY * 0.0026));
};

const onMouseDown = (e: MouseEvent): void => {
  if (!stateRefs.playing.current) return;
  const v = viewportEl();
  if (document.pointerLockElement !== v) return;
  e.preventDefault();
  if (e.button === 0) mine();
  else if (e.button === 2) place();
  else if (e.button === 1) pick();
};

const onContextMenu = (e: MouseEvent): void => {
  e.preventDefault();
};

const onWheel = (e: WheelEvent): void => {
  if (!stateRefs.playing.current) return;
  stateRefs.selIdx.current =
    (stateRefs.selIdx.current + (e.deltaY > 0 ? 1 : -1) + HOTBAR.length) % HOTBAR.length;
  syncHotbar();
};

const bindTouch = (): void => {
  document.body.classList.add("touch");
  const desk = document.getElementById("deskKeys");
  const touch = document.getElementById("touchKeys");
  if (desk) desk.style.display = "none";
  if (touch) touch.style.display = "block";

  const zone = document.getElementById("joyZone");
  const knob = document.getElementById("joyKnob");
  const viewport = viewportEl();
  if (!zone || !knob || !viewport) return;

  let joyId: number | null = null;
  const joyMove = (e: PointerEvent): void => {
    const rct = zone.getBoundingClientRect();
    let dx = e.clientX - (rct.left + rct.width / 2);
    let dy = e.clientY - (rct.top + rct.height / 2);
    const m = Math.hypot(dx, dy);
    const max = rct.width / 2 - 10;
    if (m > max) {
      dx *= max / m;
      dy *= max / m;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    joy.r = dx / max;
    joy.f = -dy / max;
  };
  const joyEnd = (e: PointerEvent): void => {
    if (e.pointerId === joyId) {
      joyId = null;
      joy.f = 0;
      joy.r = 0;
      knob.style.transform = "translate(-50%,-50%)";
    }
  };
  zone.addEventListener("pointerdown", (e) => {
    joyId = e.pointerId;
    zone.setPointerCapture(joyId);
    joyMove(e);
  });
  zone.addEventListener("pointermove", (e) => {
    if (e.pointerId === joyId) joyMove(e);
  });
  zone.addEventListener("pointerup", joyEnd);
  zone.addEventListener("pointercancel", joyEnd);

  let lookId: number | null = null;
  let llx = 0;
  let lly = 0;
  viewport.addEventListener("pointerdown", (e) => {
    if (!stateRefs.playing.current || lookId !== null) return;
    lookId = e.pointerId;
    llx = e.clientX;
    lly = e.clientY;
  });
  viewport.addEventListener("pointermove", (e) => {
    if (e.pointerId !== lookId) return;
    P.yaw += (e.clientX - llx) * 0.0045;
    P.pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, P.pitch - (e.clientY - lly) * 0.0045));
    llx = e.clientX;
    lly = e.clientY;
  });
  const lookEnd = (e: PointerEvent): void => {
    if (e.pointerId === lookId) lookId = null;
  };
  viewport.addEventListener("pointerup", lookEnd);
  viewport.addEventListener("pointercancel", lookEnd);

  const hold = (id: string, on: () => void, off?: () => void): void => {
    const b = document.getElementById(id);
    if (!b) return;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); on(); });
    if (off) {
      b.addEventListener("pointerup", off);
      b.addEventListener("pointercancel", off);
    }
  };
  hold("btnJump", () => { joy.jump = true; }, () => { joy.jump = false; });
  hold("btnMine", mine);
  hold("btnPlace", place);
};

export const bindInput = (): void => {
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);

  document.getElementById("btnPlay")?.addEventListener("click", requestLock);
  document.addEventListener("pointerlockchange", onPointerLockChange);
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mousedown", onMouseDown);
  window.addEventListener("contextmenu", onContextMenu);
  window.addEventListener("wheel", onWheel, { passive: true });

  if (isTouch) bindTouch();
};
