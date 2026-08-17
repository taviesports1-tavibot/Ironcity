"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { classWeapons, professionDefinitions, professionName, rarityLabel } from "@/lib/game/data";
import type { GameAction, PlayerState, ProfessionMilestone, ProfessionPath } from "@/lib/game/types";

type CombatPath = Exclude<ProfessionPath, "none">;

export function ProfessionScreen({ state, act }: { state: PlayerState; act: (type: GameAction["type"], payload?: Record<string, unknown>) => Promise<void> }) {
  const initial = state.profession.path === "none" ? "dodger" : state.profession.path;
  const [preview, setPreview] = useState<CombatPath>(initial);
  const definition = professionDefinitions.find((item) => item.key === preview) ?? professionDefinitions[0];
  const weapons = useMemo(() => classWeapons.filter((item) => item.classKey === preview), [preview]);
  const currentDefinition = professionDefinitions.find((item) => item.key === state.profession.path);
  const select = (milestone: ProfessionMilestone, key: string) => act("profession_select", { milestone, key });

  return <section className={`content-screen profession-screen path-${preview}`} style={{ "--path-accent": definition.accent } as CSSProperties}>
    <header className="profession-heading">
      <div><small>ШЛЯХ БІЙЦЯ · РІВНІ 10 / 25 / 45</small><h1>ПРОФЕСІЇ IRONCITY</h1><p>Твій вибір змінює серверний розрахунок бою, доступну зброю та розвиток характеристик.</p></div>
      <div className="profession-status"><span>ПОТОЧНИЙ ШЛЯХ</span><b>{state.profession.title}</b><small>{state.profession.tier ? `Ранг ${state.profession.tier} з 3` : `Відкриється на 10 рівні · зараз ${state.level}`}</small></div>
    </header>

    <div className="milestone-track glass-panel">{([10, 25, 45] as ProfessionMilestone[]).map((level, index) => {
      const active = state.profession.tier > index; const available = state.level >= level;
      return <div className={active ? "complete" : available ? "ready" : "locked"} key={level}><i>{active ? "✓" : level}</i><span><b>{level} РІВЕНЬ</b><small>{index === 0 ? "Вибір класу" : index === 1 ? "Спеціалізація" : "Вища майстерність"}</small></span></div>;
    })}</div>

    <div className="path-selector">{professionDefinitions.map((path) => {
      const chosen = state.profession.path === path.key;
      return <button key={path.key} onClick={() => setPreview(path.key)} className={`${preview === path.key ? "active" : ""} ${chosen ? "chosen" : ""}`} style={{ "--card-accent": path.accent } as CSSProperties}><i>{path.symbol}</i><span><b>{path.name}</b><small>{path.role}</small></span>{chosen && <em>ОБРАНО</em>}</button>;
    })}</div>

    <div className="profession-focus">
      <article className="path-hero glass-panel"><div className="path-visual"><div className="weapon-halo" /><Image src={definition.image} width={1536} height={1024} unoptimized alt={`Оригінальний комплект зброї класу ${definition.name}`} /></div><div className="path-copy"><small>БОЙОВИЙ КЛАС</small><h2>{definition.name}</h2><b>{definition.role}</b><p>{definition.description}</p><div className="path-bonus"><span>БАЗОВИЙ БОНУС</span><strong>{definition.baseBonus}</strong></div><div className="weapon-tags">{definition.weapons.map((weapon) => <span key={weapon}>{weapon}</span>)}</div>{state.profession.path === "none" ? <button className="primary-game-btn" disabled={state.level < 10} onClick={() => select(10, definition.key)}>{state.level < 10 ? `ПОТРІБЕН 10 РІВЕНЬ · ЩЕ ${10 - state.level}` : `ОБРАТИ ШЛЯХ «${definition.name}»`}</button> : state.profession.path === definition.key ? <div className="path-confirmed">✦ ЦЕ ТВІЙ ПОТОЧНИЙ ШЛЯХ</div> : <div className="path-unavailable">Шлях уже визначено. Зміна класу потребуватиме рідкісного жетона перенавчання.</div>}</div></article>

      <aside className="advancement-panel glass-panel"><small>ДЕРЕВО МАЙСТЕРНОСТІ</small><h3>{currentDefinition ? professionName(state.profession.path) : "СПОЧАТКУ ОБЕРИ КЛАС"}</h3>{([25, 45] as const).map((milestone) => <div className="advance-tier" key={milestone}><header><b>{milestone} РІВЕНЬ</b><span>{milestone === 25 ? "СПЕЦІАЛІЗАЦІЯ" : "ВИЩА МАЙСТЕРНІСТЬ"}</span></header>{(currentDefinition ?? definition).advancements[milestone].map((choice) => { const selected = state.profession.selections[milestone] === choice.key; const locked = state.profession.path === "none" || state.level < milestone || (milestone === 45 && state.profession.tier < 2) || Boolean(state.profession.selections[milestone]); return <button className={selected ? "selected" : ""} disabled={locked} onClick={() => select(milestone, choice.key)} key={choice.key}><i>{selected ? "✓" : milestone === 25 ? "Ⅱ" : "Ⅲ"}</i><span><b>{choice.title}</b><small>{choice.description}</small><em>{choice.bonus}</em></span></button>; })}</div>)}</aside>
    </div>

    <section className="class-arsenal"><header><div><small>КЛАСОВЕ ОЗБРОЄННЯ</small><h2>АРСЕНАЛ: {definition.name}</h2></div><span>{weapons.length} моделей · рівні 10–45</span></header><div className="weapon-showcase">{weapons.map((item) => { const classLocked = state.profession.path !== item.classKey; const levelLocked = state.level < item.level; return <article className={`weapon-model-card rarity-${item.rarity}`} key={item.id}><div className="weapon-model"><Image src={item.image!} width={1536} height={1024} unoptimized alt={item.name} /></div><small>{rarityLabel[item.rarity]} · {item.weaponStyle}</small><h3>{item.name}</h3><p>{item.description}</p><div className="weapon-stats"><span>УРОН <b>{item.power}</b></span><span>КРИТ <b>+{item.crit}%</b></span><span>РІВ. <b>{item.level}</b></span></div><footer><b>◆ {item.value.toLocaleString("uk-UA")}</b><span className={classLocked || levelLocked ? "locked" : "ready"}>{classLocked ? `Лише ${definition.name}` : levelLocked ? `Потрібен ${item.level} рів.` : "Доступно"}</span></footer></article>; })}</div></section>
  </section>;
}
