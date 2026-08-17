"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface AudioEngine { context: AudioContext; master: GainNode; timer: number; }
export interface AudioControls { enabled: boolean; volume: number; toggle: () => Promise<void>; setVolume: (next: number) => void; }

function buildEngine(volume: number): AudioEngine {
  const AudioConstructor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const context = new AudioConstructor();
  const master = context.createGain();
  master.gain.value = volume * .22;
  master.connect(context.destination);

  const filter = context.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 640; filter.Q.value = .7; filter.connect(master);
  const droneGain = context.createGain(); droneGain.gain.value = .18; droneGain.connect(filter);
  [55, 82.41, 110].forEach((frequency, index) => {
    const oscillator = context.createOscillator(); oscillator.type = index === 1 ? "triangle" : "sine"; oscillator.frequency.value = frequency;
    const gain = context.createGain(); gain.gain.value = index === 0 ? .55 : .2; oscillator.connect(gain); gain.connect(droneGain); oscillator.start();
  });
  const lfo = context.createOscillator(), lfoGain = context.createGain(); lfo.frequency.value = .07; lfoGain.gain.value = .09; lfo.connect(lfoGain); lfoGain.connect(droneGain.gain); lfo.start();

  const noiseBuffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate), channel = noiseBuffer.getChannelData(0);
  for (let index = 0; index < channel.length; index += 1) channel[index] = (Math.random() * 2 - 1) * (1 - index / channel.length * .25);
  const wind = context.createBufferSource(), windFilter = context.createBiquadFilter(), windGain = context.createGain();
  wind.buffer = noiseBuffer; wind.loop = true; windFilter.type = "bandpass"; windFilter.frequency.value = 230; windFilter.Q.value = .35; windGain.gain.value = .035; wind.connect(windFilter); windFilter.connect(windGain); windGain.connect(master); wind.start();

  const notes = [146.83, 174.61, 196, 220, 261.63, 293.66];
  const playBell = () => {
    if (context.state !== "running") return;
    const now = context.currentTime, oscillator = context.createOscillator(), bellGain = context.createGain(), shimmer = context.createBiquadFilter();
    oscillator.type = "sine"; oscillator.frequency.value = notes[Math.floor(Math.random() * notes.length)] * (Math.random() > .82 ? 2 : 1); shimmer.type = "bandpass"; shimmer.frequency.value = 1100; shimmer.Q.value = 1.4;
    bellGain.gain.setValueAtTime(0, now); bellGain.gain.linearRampToValueAtTime(.12, now + .035); bellGain.gain.exponentialRampToValueAtTime(.0001, now + 3.6); oscillator.connect(shimmer); shimmer.connect(bellGain); bellGain.connect(master); oscillator.start(now); oscillator.stop(now + 3.8);
  };
  playBell();
  const timer = window.setInterval(playBell, 4400);
  return { context, master, timer };
}

export function useGameAudio() {
  const engine = useRef<AudioEngine | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolumeState] = useState(.45);

  const toggle = useCallback(async () => {
    if (!engine.current) engine.current = buildEngine(volume);
    if (enabled) { await engine.current.context.suspend(); setEnabled(false); }
    else { if (engine.current.context.state !== "running") await engine.current.context.resume(); setEnabled(true); }
  }, [enabled, volume]);

  const setVolume = useCallback((next: number) => {
    const safe = Math.min(1, Math.max(0, next)); setVolumeState(safe); localStorage.setItem("ironcity-volume", String(safe));
    const current = engine.current; if (current) current.master.gain.setTargetAtTime(safe * .22, current.context.currentTime, .08);
  }, []);

  useEffect(() => {
    const saved = Number(localStorage.getItem("ironcity-volume"));
    if (!Number.isFinite(saved) || saved < 0 || saved > 1) return;
    const frame = window.requestAnimationFrame(() => setVolumeState(saved));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => () => { const current = engine.current; if (current) { window.clearInterval(current.timer); void current.context.close(); } }, []);
  return { enabled, volume, toggle, setVolume };
}
