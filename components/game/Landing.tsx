"use client";
import { gameConfig } from "@/lib/game/config";
import type { CSSProperties } from "react";
import type { AudioControls } from "./useGameAudio";

export function Landing({ enter, busy, error, audio }: { enter: () => void; busy: boolean; error: string; audio: AudioControls }) {
  return <main className="landing">
    <div className="landing-bg layer-far" /><div className="landing-fog" /><div className="embers" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</div>
    <header className="landing-top"><div className="brand-mark"><span>{gameConfig.logoLead[0]}{gameConfig.logoTail[0]}</span></div><div className="server-state"><i /> {gameConfig.region} · {gameConfig.realm}</div><button className={`sound-button ${audio.enabled ? "playing" : ""}`} aria-label={audio.enabled ? "Вимкнути музику" : "Увімкнути музику"} onClick={() => void audio.toggle()}>{audio.enabled ? "◖))" : "◖×"}</button></header>
    <section className="hero-copy"><p className="eyebrow">{gameConfig.genre}</p><h1>{gameConfig.logoLead}<span>{gameConfig.logoTail}</span></h1><div className="hero-rule"><b /><i>◆</i><b /></div><p className="tagline">{gameConfig.tagline}</p><div className="hero-actions"><button className="primary-game-btn" onClick={enter} disabled={busy}>{busy ? "ВІДЧИНЯЄМО БРАМУ…" : "УВІЙТИ ДО ГРИ"}</button><button className="ghost-game-btn" onClick={enter} disabled={busy}>СТВОРИТИ ПЕРСОНАЖА</button></div>{error && <p className="landing-error">{error}</p>}</section>
    <section className="world-pulse"><article><span className="live-dot" /><b>1 284</b><small>БІЙЦІВ У МІСТІ</small></article><article><b>6 731</b><small>БОЇВ СЬОГОДНІ</small></article><article><b>Vesper</b><small>№1 · 1849 РЕЙТИНГУ</small></article><article className="news-card"><em>НОВИНИ СВІТУ</em><b>Ворота Підземної арени відчинено</b><small>12 хв тому</small></article></section>
    <footer className="landing-footer"><span>{gameConfig.name.toUpperCase()} · {gameConfig.versionLabel}</span><span>Світ живе, навіть коли ти поза грою</span></footer>
  </main>;
}
