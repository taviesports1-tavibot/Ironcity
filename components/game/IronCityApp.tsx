"use client";

import { useCallback, useState } from "react";
import type { GameAction, PlayerState, Screen } from "@/lib/game/types";
import { Landing } from "./Landing";
import { GameHud } from "./GameHud";
import { CityScreen } from "./screens/CityScreen";
import { CharacterScreen } from "./screens/CharacterScreen";
import { InventoryScreen } from "./screens/InventoryScreen";
import { ArenaScreen } from "./screens/ArenaScreen";
import { QuestScreen } from "./screens/QuestScreen";
import { WorldScreen } from "./screens/WorldScreen";
import { ProfessionScreen } from "./screens/ProfessionScreen";
import { useGameAudio } from "./useGameAudio";

function nextActionId() { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`; }

export function IronCityApp() {
  const [entered, setEntered] = useState(false); const [screen, setScreen] = useState<Screen>("city"); const [state, setState] = useState<PlayerState | null>(null); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const audio = useGameAudio();
  const enter = useCallback(async () => { setBusy(true); setError(""); try { const response = await fetch("/api/game", { cache: "no-store" }); if (!response.ok) throw new Error(); const data = await response.json() as { state: PlayerState }; setState(data.state); setEntered(true); } catch { setError("Брама міста тимчасово зачинена. Спробуй ще раз."); } finally { setBusy(false); } }, []);
  const act = useCallback(async (type: GameAction["type"], payload?: Record<string, unknown>) => { setBusy(true); setError(""); try { const response = await fetch("/api/game", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type, payload, actionId: nextActionId() }) }); const data = await response.json() as { state?: PlayerState; error?: string }; if (!response.ok || !data.state) throw new Error(data.error); setState(data.state); } catch (actionError) { console.error("[IronCity action]", actionError); setError("Дію не виконано. Дані не були змінені."); } finally { setBusy(false); } }, []);
  if (!entered || !state) return <Landing enter={enter} busy={busy} error={error} audio={audio} />;
  return <div className={`game-root screen-${screen}`}><GameHud state={state} screen={screen} setScreen={setScreen} act={act} audio={audio} /><main className="game-stage">
    {screen === "city" && <CityScreen setScreen={setScreen} act={act} />}
    {screen === "character" && <CharacterScreen state={state} act={act} setScreen={setScreen} />}
    {screen === "profession" && <ProfessionScreen state={state} act={act} />}
    {screen === "inventory" && <InventoryScreen state={state} act={act} />}
    {screen === "arena" && <ArenaScreen state={state} act={act} setScreen={setScreen} busy={busy} />}
    {screen === "quests" && <QuestScreen state={state} act={act} />}
    {(["market", "clan", "rating", "forge"] as Screen[]).includes(screen) && <WorldScreen screen={screen} state={state} act={act} />}
  </main>{error && <div className="toast error-toast">{error}</div>}<div className={`action-loader ${busy ? "visible" : ""}`}><span /></div></div>;
}
