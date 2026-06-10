import { HOTBAR, TYPES, faceTexture } from "./blocks";
import { stateRefs } from "./state";
import { sound } from "./sound";
import { generate } from "./terrain";

const toastEl = (() => {
  const el = document.getElementById("toast");
  if (!el) throw new Error("Missing #toast");
  return el;
})();

type TimeoutHolder = { _h?: ReturnType<typeof setTimeout> };
const toastTimers = new WeakMap<HTMLElement, TimeoutHolder>();

export const toast = (msg: string): void => {
  toastEl.textContent = msg;
  toastEl.style.opacity = "1";
  const holder = toastTimers.get(toastEl) ?? {};
  clearTimeout(holder._h);
  holder._h = setTimeout(() => { toastEl.style.opacity = "0"; }, 1600);
  toastTimers.set(toastEl, holder);
};

const hotbarEl = (() => {
  const el = document.getElementById("hotbar");
  if (!el) throw new Error("Missing #hotbar");
  return el;
})();

export const buildHotbar = (): void => {
  hotbarEl.innerHTML = "";
  HOTBAR.forEach((id, i) => {
    const slot = document.createElement("div");
    slot.className = "slot";
    slot.dataset.i = String(i);
    const mini = document.createElement("div");
    mini.className = `mini ${faceTexture(id, TYPES[id].all ? "top" : "side")}`;
    slot.appendChild(mini);
    if (i < 9) {
      const k = document.createElement("div");
      k.className = "key";
      k.textContent = String(i + 1);
      slot.appendChild(k);
    }
    const nm = document.createElement("div");
    nm.className = "nm";
    nm.textContent = TYPES[id].name;
    slot.appendChild(nm);
    slot.addEventListener("pointerdown", () => {
      stateRefs.selIdx.current = i;
      syncHotbar();
      sound("pick");
    });
    hotbarEl.appendChild(slot);
  });
  syncHotbar();
};

export const syncHotbar = (): void => {
  const slots = hotbarEl.querySelectorAll<HTMLElement>(".slot");
  slots.forEach((s) => {
    s.classList.toggle("sel", Number(s.dataset.i) === stateRefs.selIdx.current);
  });
};

export const toggleNight = (): void => {
  const night = document.body.classList.toggle("night");
  const btn = document.getElementById("btnDay");
  if (btn) btn.textContent = night ? "☀ Toggle day" : "🌙 Toggle night";
};

export const setPlaying = (on: boolean): void => {
  stateRefs.playing.current = on;
  document.body.classList.toggle("playing", on);
};

export const bindMenu = (): void => {
  const btnPlay = document.getElementById("btnPlay");
  const btnGen = document.getElementById("btnGen");
  const btnFlat = document.getElementById("btnFlat");
  const btnDay = document.getElementById("btnDay");
  const btnSound = document.getElementById("btnSound");
  const btnMenu = document.getElementById("btnMenu");

  btnPlay?.addEventListener("click", () => setPlaying(true));
  btnGen?.addEventListener("click", () => generate(false));
  btnFlat?.addEventListener("click", () => generate(true));
  btnDay?.addEventListener("click", toggleNight);
  btnSound?.addEventListener("click", function onSound() {
    stateRefs.soundOn.current = !stateRefs.soundOn.current;
    this.textContent = stateRefs.soundOn.current ? "🔊 Sound: on" : "🔇 Sound: off";
  });
  btnMenu?.addEventListener("click", () => setPlaying(false));
};
