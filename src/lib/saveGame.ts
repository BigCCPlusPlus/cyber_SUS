import type { GameState } from '../types/game';

// Everything we persist — including achievements inside save_data
export interface SaveData {
  // Game progress
  rooms: GameState['rooms'];
  securityLevel: number;
  tasksCompleted: number;
  totalTasks: number;
  impostorId: string;
  brokenTaskIds: string[];
  compromisedCount: number;
  sabotageIntervalMultiplier: number;
  gamePhase: GameState['gamePhase'];
  lostReason?: string;
  // Profile stats (stored inside save_data so no extra columns needed)
  games_played: number;
  best_security: number;
  total_tasks_done: number;
  achievements_unlocked: string[];
}

// Subset used for save/load of game state only
export type SavePayload = SaveData;

export interface ProfileStats {
  games_played: number;
  best_security: number;
  total_tasks_done: number;
  achievements_unlocked: string[];
}

export function defaultStats(): ProfileStats {
  return { games_played: 0, best_security: 0, total_tasks_done: 0, achievements_unlocked: [] };
}

export function extractSaveData(gs: GameState, stats: ProfileStats): SaveData {
  return {
    rooms: gs.rooms.map(r => ({
      ...r,
      tasks: r.tasks.map(t => ({ ...t })),
    })) as SaveData['rooms'],
    securityLevel:              gs.securityLevel,
    tasksCompleted:             gs.tasksCompleted,
    totalTasks:                 gs.totalTasks,
    impostorId:                 gs.impostorId,
    brokenTaskIds:              gs.brokenTaskIds,
    compromisedCount:           gs.compromisedCount,
    sabotageIntervalMultiplier: gs.sabotageIntervalMultiplier,
    gamePhase:                  gs.gamePhase,
    lostReason:                 gs.lostReason,
    // Profile
    games_played:          stats.games_played,
    best_security:         stats.best_security,
    total_tasks_done:      stats.total_tasks_done,
    achievements_unlocked: stats.achievements_unlocked,
  };
}

export async function saveToServer(
  token: string,
  gs: GameState,
  stats: ProfileStats,
): Promise<boolean> {
  if (!token) { console.warn('[save] no token'); return false; }
  try {
    const saveData = extractSaveData(gs, stats);
    const body = JSON.stringify({
      save_data:        saveData,
      games_played:     stats.games_played,
      best_security:    stats.best_security,
      total_tasks_done: stats.total_tasks_done,
    });
    const res = await fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { console.error('[save] server error:', json); return false; }
    console.log('[save] ✓ saved | games:', stats.games_played, '| tasks:', stats.total_tasks_done, '| achievements:', stats.achievements_unlocked.length);
    return true;
  } catch (e) {
    console.error('[save] fetch failed:', e);
    return false;
  }
}

export async function loadFromServer(token: string): Promise<{
  gameState: Partial<SaveData> | null;
  stats: ProfileStats;
}> {
  if (!token) return { gameState: null, stats: defaultStats() };
  try {
    const res = await fetch('/api/save', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) { console.error('[load] HTTP', res.status); return { gameState: null, stats: defaultStats() }; }
    const json = await res.json();
    if (!json.save || !json.save.save_data) {
      console.log('[load] no save found');
      return { gameState: null, stats: defaultStats() };
    }
    const d: SaveData = json.save.save_data;
    const stats: ProfileStats = {
      games_played:          d.games_played          ?? json.save.games_played          ?? 0,
      best_security:         d.best_security         ?? json.save.best_security         ?? 0,
      total_tasks_done:      d.total_tasks_done      ?? json.save.total_tasks_done      ?? 0,
      achievements_unlocked: d.achievements_unlocked ?? [],
    };
    console.log('[load] ✓ | games:', stats.games_played, '| achievements:', stats.achievements_unlocked);
    return { gameState: d, stats };
  } catch (e) {
    console.error('[load] failed:', e);
    return { gameState: null, stats: defaultStats() };
  }
}
