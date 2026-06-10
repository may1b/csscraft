import { stateRefs } from "./state";
import type { SoundKind } from "./types";

type AudioCtxCtor = new () => AudioContext;
type WindowWithAudio = Window & {
  AudioContext?: AudioCtxCtor;
  webkitAudioContext?: AudioCtxCtor;
};

let actx: AudioContext | null = null;

const getCtx = (): AudioContext | null => {
  if (actx) return actx;
  const w = window as WindowWithAudio;
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) return null;
  try {
    actx = new Ctor();
  } catch {
    return null;
  }
  return actx;
};

export const sound = (kind: SoundKind): void => {
  if (!stateRefs.soundOn.current) return;
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;
  if (kind === "boom") {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(35, t + 0.5);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.65);

    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const n = ctx.createBufferSource();
    n.buffer = buf;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.25, t);
    n.connect(ng).connect(ctx.destination);
    n.start(t);
    return;
  }
  const freqMap: Record<string, number> = {
    place: 330,
    break: 170,
    pick: 520,
    fuse: 760,
    jump: 240,
  };
  const freq = freqMap[kind] ?? 300;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = kind === "break" ? "sawtooth" : "square";
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(
    freq * (kind === "place" || kind === "jump" ? 1.6 : 0.6),
    t + 0.08,
  );
  g.gain.setValueAtTime(0.1, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + 0.12);
};
