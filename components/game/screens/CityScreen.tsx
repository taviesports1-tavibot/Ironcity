"use client";
import type { GameAction, Screen } from "@/lib/game/types";

const districts: { id: Screen; label: string; sub: string; className: string; icon: string }[] = [
  { id: "arena", label: "АРЕНА", sub: "6 731 боїв сьогодні", className: "poi-arena", icon: "⚔" }, { id: "market", label: "РИНОК", sub: "248 активних лотів", className: "poi-market", icon: "◈" }, { id: "forge", label: "КУЗНЯ", sub: "Майстер Гаррік", className: "poi-forge", icon: "♨" }, { id: "clan", label: "КЛАНОВИЙ КВАРТАЛ", sub: "37 гільдій онлайн", className: "poi-clan", icon: "♜" }, { id: "quests", label: "ТАВЕРНА", sub: "Нові доручення", className: "poi-tavern", icon: "♢" },
];
export function CityScreen({ setScreen, act }: { setScreen: (screen: Screen) => void; act: (type: GameAction["type"], payload?: Record<string, unknown>) => Promise<void> }) {
  return <section className="city-scene"><div className="scene-vignette" /><div className="scene-title"><p>СЕРЦЕ ЗАЛІЗНОГО КОРОЛІВСТВА</p><h1>ВЕРХНЄ МІСТО</h1><span>Ніч Ворона · 22:41</span></div>{districts.map((district) => <button key={district.id} className={`city-poi ${district.className}`} onClick={() => setScreen(district.id)}><i>{district.icon}</i><span><b>{district.label}</b><small>{district.sub}</small></span></button>)}
    <aside className="city-event glass-panel"><span className="event-icon">!</span><div><small>СВІТОВА ПОДІЯ · 01:42:18</small><b>Червоний місяць сходить</b><p>Нагороди на Арені збільшено на 25%</p></div></aside>
    <button className="daily-reward" onClick={() => act("daily")}><i>✦</i><span><b>ЩОДЕННИЙ ДАР</b><small>Забрати нагороду</small></span></button>
  </section>;
}
