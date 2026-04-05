import { useRef, useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { User } from '@supabase/supabase-js';
import type { GameState } from './types/game';
import { createRooms, CORRIDORS, VIEW_WIDTH, VIEW_HEIGHT } from './data/mapData';
import { createBots } from './data/bots';
import { createTasks } from './data/tasks';
import { useGameEngine } from './hooks/useGameEngine';
import { handleGoogleRedirect } from './lib/googleAuth';
import supabase from './lib/supabase';
import { saveToServer, loadFromServer, defaultStats } from './lib/saveGame';
import type { ProfileStats } from './lib/saveGame';
import { ALL_ACHIEVEMENTS } from './lib/achievements';
import type { AchievCtx } from './lib/achievements';
import GameWorld from './components/GameWorld';
import GameUI from './components/GameUI';
import TaskModal from './components/TaskModal';
import SabotageModal from './components/SabotageModal';
import AccusationModal from './components/AccusationModal';
import GameOverModal from './components/GameOverModal';
import KnowledgeModal from './components/KnowledgeModal';
import AuthScreen from './components/AuthScreen';
import MainMenu from './components/MainMenu';

handleGoogleRedirect();

const PENALTY_MAP: Record<string, number> = {
  mail: 12, messages: 15, auth: 18, network: 15,
  server: 20, accounts: 18, finance: 22, mobile: 12,
};
const INCIDENT_MAP: Record<string, string> = {
  mail:     'Фишинговая атака распространилась по офису',
  messages: 'Злоумышленник получил доступ к внутренним сервисам',
  auth:     'Учётные записи скомпрометированы',
  network:  'Сеть подключена через опасный канал',
  server:   'Подозрительный доступ остаётся активным',
  accounts: 'Несколько аккаунтов скомпрометированы',
  finance:  'Финансовый инцидент: возможна потеря средств',
  mobile:   'Мобильные устройства заражены',
};

const TASKS_PER_ROOM = 3;

function shufflePick<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

function createInitialState(saved?: Partial<any> | null): GameState {
  const rooms    = createRooms();
  const allTasks = createTasks();
  // Randomly pick TASKS_PER_ROOM tasks per room from the full pool
  rooms.forEach(room => {
    const pool = allTasks.filter(t => t.roomId === room.id);
    room.tasks = shufflePick(pool, Math.min(TASKS_PER_ROOM, pool.length));
  });

  if (saved?.rooms) {
    rooms.forEach(room => {
      const sr = saved.rooms.find((r: any) => r.id === room.id);
      if (!sr) return;
      // Restore the exact same tasks that were saved (by id), with saved completion state
      const pool = allTasks.filter(t => t.roomId === room.id);
      const savedTaskIds: string[] = (sr.tasks ?? []).map((t: any) => t.id);
      const restoredTasks = savedTaskIds
        .map((id: string) => pool.find(t => t.id === id))
        .filter(Boolean) as typeof pool;
      // If saved tasks still valid, use them; otherwise keep the random pick
      if (restoredTasks.length === TASKS_PER_ROOM) {
        room.tasks = restoredTasks;
      }
      room.tasks = room.tasks.map(task => {
        const st = sr.tasks?.find((t: any) => t.id === task.id);
        return st ? { ...task, completed: !!st.completed } : task;
      });
      room.isCompromised = !!sr.isCompromised;
    });
  }

  const { bots, impostorId } = createBots();
  const center = rooms.find(r => r.id === 'center')!;

  return {
    player:   { x: center.x + center.width / 2, y: center.y + center.height / 2, facingLeft: false, moving: false },
    camera:   { x: center.x + center.width / 2 - VIEW_WIDTH / 2, y: center.y + center.height / 2 - VIEW_HEIGHT / 2 },
    bots, rooms, corridors: CORRIDORS,
    securityLevel:              saved?.securityLevel              ?? 100,
    tasksCompleted:             saved?.tasksCompleted             ?? 0,
    totalTasks:                 saved?.totalTasks                 ?? rooms.reduce((s, r) => s + r.tasks.length, 0),
    activeSabotage:             null,
    activeSabotageRoomId:       null,
    incidents:                  [],
    gamePhase:                  'playing',
    impostorId:                 saved?.impostorId                 ?? impostorId,
    lostReason:                 undefined,
    showTaskModal:              false, currentTask:     null,
    showAccusation:             false,
    showSabotageModal:          false, currentSabotage: null,
    message:                    null,
    compromisedCount:           saved?.compromisedCount           ?? 0,
    errorFlash:                 false,
    sabotageIntervalMultiplier: saved?.sabotageIntervalMultiplier ?? 1,
    botNotifications:           [],
    brokenTaskIds:              saved?.brokenTaskIds              ?? [],
    showKnowledge:              false,
  };
}

type Screen = 'loading' | 'auth' | 'menu' | 'game';

export default function App() {
  // ── ALL hooks must be at the top — no hooks after early returns ───────────
  const [screen, setScreen]                     = useState<Screen>('loading');
  const [user,   setUser]                       = useState<User | null>(null);
  const [, setHasSave]                          = useState(false);
  const [savedGameState, setSavedGameState]     = useState<Partial<any> | null>(null);
  const [stats,  setStats]                      = useState<ProfileStats>(defaultStats());
  const [newAchievements, setNewAchievements]   = useState<string[]>([]);

  const tokenRef        = useRef('');
  const statsRef        = useRef<ProfileStats>(defaultStats());
  const stateRef        = useRef<GameState>(createInitialState());
  const gameStartTs     = useRef(0);
  const sabsNeutralized = useRef(0);

  useEffect(() => { statsRef.current = stats; }, [stats]);

  const [tick, setTick] = useState(0);
  const keysRef = useRef({
    w:false, a:false, s:false, d:false,
    ArrowUp:false, ArrowLeft:false, ArrowDown:false, ArrowRight:false,
    e:false,
  });

  // ── Core save — reads only from refs ─────────────────────────────────────
  const persistSave = useCallback(async (overrideStats?: ProfileStats) => {
    const token = tokenRef.current;
    if (!token) return;
    const st = overrideStats ?? statsRef.current;
    const gs = stateRef.current;
    await saveToServer(token, gs, st);
  }, []);

  // ── Load from server and apply to React state ─────────────────────────────
  const loadAndApply = useCallback(async (token: string) => {
    const { gameState, stats: s } = await loadFromServer(token);
    statsRef.current = s;
    setStats(s);
    const activeGame = gameState && gameState.gamePhase === 'playing';
    setSavedGameState(activeGame ? gameState : null);
    setHasSave(!!activeGame);
    return { gameState, stats: s };
  }, []);

  // ── Bootstrap ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const init = async (token: string, u: User) => {
      tokenRef.current = token;
      setUser(u);
      await loadAndApply(token);
      setScreen('menu');
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) init(session.access_token, session.user);
      else setScreen('auth');
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED' && session) {
        tokenRef.current = session.access_token;
      } else if (event === 'SIGNED_IN' && session?.user) {
        init(session.access_token, session.user);
      } else if (event === 'SIGNED_OUT') {
        tokenRef.current = '';
        setUser(null);
        setScreen('auth');
      }
    });
    return () => subscription.unsubscribe();
  }, [loadAndApply]);

  // ── Auto-save every 30s during gameplay ───────────────────────────────────
  useEffect(() => {
    if (screen !== 'game') return;
    const id = setInterval(() => persistSave(), 30_000);
    return () => clearInterval(id);
  }, [screen, persistSave]);

  // ── Keyboard ──────────────────────────────────────────────────────────────
  useGameEngine(stateRef, setTick, keysRef);
  useEffect(() => {
    const dn = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k==='w'||k==='arrowup')    { keysRef.current.w=true;  keysRef.current.ArrowUp=true; }
      if (k==='a'||k==='arrowleft')  { keysRef.current.a=true;  keysRef.current.ArrowLeft=true; }
      if (k==='s'||k==='arrowdown')  { keysRef.current.s=true;  keysRef.current.ArrowDown=true; }
      if (k==='d'||k==='arrowright') { keysRef.current.d=true;  keysRef.current.ArrowRight=true; }
      if (k==='e') keysRef.current.e=true;
      if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k==='w'||k==='arrowup')    { keysRef.current.w=false; keysRef.current.ArrowUp=false; }
      if (k==='a'||k==='arrowleft')  { keysRef.current.a=false; keysRef.current.ArrowLeft=false; }
      if (k==='s'||k==='arrowdown')  { keysRef.current.s=false; keysRef.current.ArrowDown=false; }
      if (k==='d'||k==='arrowright') { keysRef.current.d=false; keysRef.current.ArrowRight=false; }
      if (k==='e') keysRef.current.e=false;
    };
    window.addEventListener('keydown', dn);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); };
  }, []);

  // ── Navigation ────────────────────────────────────────────────────────────
  const startNewGame = useCallback(() => {
    stateRef.current = createInitialState(null);
    gameStartTs.current = Date.now();
    sabsNeutralized.current = 0;
    setTick(n => n + 1);
    setScreen('game');
  }, []);

  const continueGame = useCallback(() => {
    stateRef.current = createInitialState(savedGameState);
    gameStartTs.current = Date.now();
    sabsNeutralized.current = 0;
    setTick(n => n + 1);
    setScreen('game');
  }, [savedGameState]);

  const handleSignOut = useCallback(async () => {
    if (screen === 'game') await persistSave();
    await supabase.auth.signOut();
  }, [screen, persistSave]);

  const goToMenu = useCallback(async () => {
    await persistSave();
    await loadAndApply(tokenRef.current);
    setScreen('menu');
  }, [persistSave, loadAndApply]);

  // ── Game over: update stats + achievements, save, go to menu ──────────────
  const handleGameOver = useCallback(async () => {
    const gs      = stateRef.current;
    const won     = gs.gamePhase === 'won';
    const elapsed = (Date.now() - gameStartTs.current) / 1000;
    const prev    = statsRef.current;

    const actualTasksDone = gs.rooms.flatMap(r => r.tasks).filter(t => t.completed).length;

    const newStats: ProfileStats = {
      games_played:          prev.games_played + 1,
      best_security:         Math.max(prev.best_security, Math.round(gs.securityLevel)),
      total_tasks_done:      prev.total_tasks_done + actualTasksDone,
      achievements_unlocked: [...(prev.achievements_unlocked ?? [])],
    };

    const ctx: AchievCtx = {
      gamesPlayed:              newStats.games_played,
      bestSecurity:             newStats.best_security,
      totalTasksDone:           newStats.total_tasks_done,
      lastWon:                  won,
      lastSecurity:             gs.securityLevel,
      lastTasksDone:            actualTasksDone,
      lastTotalTasks:           gs.totalTasks,
      lastCompromised:          gs.compromisedCount,
      lastSabotagesNeutralized: sabsNeutralized.current,
      lastImpostorFound:        won,
      lastPerfect:              won && gs.securityLevel >= 99,
      lastNoMistakes:           won && gs.compromisedCount === 0,
      lastFastWin:              won && elapsed < 180,
    };

    const earned: string[] = [];
    for (const ach of ALL_ACHIEVEMENTS) {
      if (!newStats.achievements_unlocked.includes(ach.id) && ach.check(ctx)) {
        earned.push(ach.id);
      }
    }
    if (earned.length > 0) {
      newStats.achievements_unlocked = [...newStats.achievements_unlocked, ...earned];
      setNewAchievements(earned);
    }

    statsRef.current = newStats;
    await saveToServer(tokenRef.current, gs, newStats);
    setStats({ ...newStats });
    await loadAndApply(tokenRef.current);
    setScreen('menu');
  }, [loadAndApply]);

  // ── Task answered ─────────────────────────────────────────────────────────
  const handleTaskAnswer = useCallback((correct: boolean) => {
    const gs   = stateRef.current;
    const task = gs.currentTask;
    if (!task) return;

    let newRooms = gs.rooms.map(r => ({
      ...r,
      tasks: r.tasks.map(t => t.id === task.id ? { ...t, completed: correct || t.completed } : t),
    }));
    let newSec = gs.securityLevel, newDone = gs.tasksCompleted;
    let newInc = gs.incidents, newFlash = gs.errorFlash;
    let newComp = gs.compromisedCount, newMult = gs.sabotageIntervalMultiplier;
    let newBots = gs.bots, newBroken = gs.brokenTaskIds;
    let msg: GameState['message'];

    if (correct) {
      newSec    = Math.min(100, newSec + 2);
      newDone  += 1;
      newBroken = newBroken.filter(id => id !== task.id);
      msg = { text: 'Правильно! +2% безопасности', type: 'success' };
    } else {
      const pen = PENALTY_MAP[task.roomId] || 15;
      newSec    = Math.max(0, newSec - pen);
      newRooms  = newRooms.map(r => r.id === task.roomId ? { ...r, isCompromised: true } : r);
      newComp   = newRooms.filter(r => r.isCompromised).length;
      newMult   = Math.min(2, gs.sabotageIntervalMultiplier * 1.3);
      const roomName = gs.rooms.find(r => r.id === task.roomId)?.name || '';
      newInc    = [{ id: `${Date.now()}`, message: INCIDENT_MAP[task.roomId] || 'Инцидент', roomName, timestamp: Date.now() }, ...gs.incidents.slice(0, 2)];
      newFlash  = true;
      msg = { text: `Ошибка! -${pen}% безопасности`, type: 'error' };
      const freeBot = gs.bots.find(b => !b.isImpostor && (b.mode === 'home' || b.mode === 'returning'));
      if (freeBot) {
        const tr = newRooms.find(r => r.id === task.roomId)!;
        const ti = tr.tasks.findIndex(t => t.id === task.id);
        newBots = gs.bots.map(b => b.id === freeBot.id
          ? { ...b, mode: 'fixing' as const, fixTaskId: task.id, state: 'walking' as const,
              targetX: tr.x + (tr.width / 4) * ((ti % 3) + 1),
              targetY: tr.y + tr.height - 70,
              targetRoomId: task.roomId, waitTimer: 0 }
          : b);
      }
      setTimeout(() => { stateRef.current = { ...stateRef.current, errorFlash: false }; setTick(n=>n+1); }, 600);
    }

    const phase: 'playing'|'won'|'lost' = newSec <= 0 ? 'lost' : gs.gamePhase;
    stateRef.current = {
      ...gs, rooms: newRooms, bots: newBots,
      securityLevel: newSec, tasksCompleted: newDone,
      incidents: newInc, errorFlash: newFlash,
      compromisedCount: newComp, sabotageIntervalMultiplier: newMult,
      brokenTaskIds: newBroken,
      showTaskModal: false, currentTask: null,
      message: msg, gamePhase: phase,
      lostReason: phase === 'lost' ? 'Уровень безопасности упал до 0%' : gs.lostReason,
    };
    setTick(n => n+1);
    setTimeout(() => { stateRef.current = { ...stateRef.current, message: null }; setTick(n=>n+1); }, 3000);
  }, []);

  // ── Sabotage step ─────────────────────────────────────────────────────────
  const handleSabotageStep = useCallback((correct: boolean) => {
    const gs  = stateRef.current;
    const act = gs.activeSabotage;
    if (!act) return;

    if (!correct) {
      const newSec = Math.max(0, gs.securityLevel - 20);
      stateRef.current = {
        ...gs, securityLevel: newSec,
        activeSabotage: null, activeSabotageRoomId: null,
        showSabotageModal: false, currentSabotage: null,
        errorFlash: true,
        message: { text: 'Неверно! -20% безопасности', type: 'error' },
        gamePhase:  newSec <= 0 ? 'lost' : gs.gamePhase,
        lostReason: newSec <= 0 ? 'Уровень безопасности упал до 0%' : gs.lostReason,
      };
      setTick(n=>n+1);
      setTimeout(() => { stateRef.current = { ...stateRef.current, errorFlash: false }; setTick(n=>n+1); }, 600);
      setTimeout(() => { stateRef.current = { ...stateRef.current, message: null }; setTick(n=>n+1); }, 3000);
      return;
    }

    const next = act.currentStep + 1;
    if (next >= act.sabotage.steps.length) {
      sabsNeutralized.current += 1;
      stateRef.current = {
        ...gs, securityLevel: Math.min(100, gs.securityLevel + 5),
        activeSabotage: null, activeSabotageRoomId: null,
        showSabotageModal: false, currentSabotage: null,
        message: { text: 'Саботаж нейтрализован! +5% безопасности', type: 'success' },
      };
      setTick(n=>n+1);
      setTimeout(() => { stateRef.current = { ...stateRef.current, message: null }; setTick(n=>n+1); }, 3000);
    } else {
      stateRef.current = { ...gs, activeSabotage: { ...act, currentStep: next, stepsCompleted: act.stepsCompleted + 1 }, showSabotageModal: false };
      setTick(n=>n+1);
      setTimeout(() => { stateRef.current = { ...stateRef.current, showSabotageModal: true }; setTick(n=>n+1); }, 80);
    }
  }, []);

  // ── Accusation ────────────────────────────────────────────────────────────
  const handleAccuse = useCallback((botId: string) => {
    const gs      = stateRef.current;
    const correct = botId === gs.impostorId;
    stateRef.current = {
      ...gs, showAccusation: false,
      gamePhase:  correct ? 'won' : 'lost',
      lostReason: correct ? undefined : 'Неверное обвинение — невиновный сотрудник отстранён',
    };
    setTick(n=>n+1);
  }, []);

  const gs = stateRef.current;
  const closeTask       = useCallback(() => { stateRef.current = { ...stateRef.current, showTaskModal: false, currentTask: null }; setTick(n=>n+1); }, []);
  const closeAccusation = useCallback(() => { stateRef.current = { ...stateRef.current, showAccusation: false }; setTick(n=>n+1); }, []);
  const closeSabotage   = useCallback(() => { stateRef.current = { ...stateRef.current, showSabotageModal: false, currentSabotage: null }; setTick(n=>n+1); }, []);

  // ── Render — early returns AFTER all hooks ────────────────────────────────
  if (screen === 'loading') {
    return (
      <div style={{ width:'100vw', height:'100vh', background:'#04080f', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <motion.div animate={{ opacity:[0.3,1,0.3] }} transition={{ duration:1.4, repeat:Infinity }}
          style={{ color:'#06b6d4', fontFamily:'monospace', fontSize:13, letterSpacing:4 }}>
          ИНИЦИАЛИЗАЦИЯ...
        </motion.div>
      </div>
    );
  }

  if (screen === 'auth' || !user) return <AuthScreen onAuth={() => {}} />;

  if (screen === 'menu') {
    return (
      <MainMenu
        user={user}
        existingSave={savedGameState as any}
        stats={stats}
        newAchievements={newAchievements}
        onClearNewAchievements={() => setNewAchievements([])}
        onNewGame={startNewGame}
        onContinue={continueGame}
        onSignOut={handleSignOut}
      />
    );
  }

  // ── Game screen ───────────────────────────────────────────────────────────
  return (
    <div style={{ width:'100vw', height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#030609', overflow:'hidden' }}>
      <div style={{ position:'relative', width: VIEW_WIDTH, height: VIEW_HEIGHT }}>
        <GameWorld gs={gs} tick={tick} />
        {gs.gamePhase === 'playing' && <GameUI gs={gs} />}

        {gs.gamePhase === 'playing' && (
          <button onClick={goToMenu} style={{
            position:'absolute', top:12, left:'50%', transform:'translateX(-50%)',
            background:'rgba(6,10,20,0.85)', border:'1px solid #1e3a5f44',
            borderRadius:8, padding:'5px 14px', color:'#ffffff35',
            fontSize:10, cursor:'pointer', fontFamily:'monospace', letterSpacing:1, zIndex:30,
          }}>⟵ МЕНЮ</button>
        )}

        {/* Bot notifications */}
        <div style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', display:'flex', flexDirection:'column', gap:8, maxWidth:260, pointerEvents:'none', zIndex:40 }}>
          <AnimatePresence>
            {gs.botNotifications.map(n => (
              <motion.div key={n.id}
                initial={{ x:-280, opacity:0 }} animate={{ x:0, opacity:1 }} exit={{ x:-280, opacity:0 }}
                transition={{ type:'spring', stiffness:260, damping:24 }}
                style={{ background:'rgba(6,10,22,0.97)', border:`1px solid ${n.botColor}88`, borderLeft:`3px solid ${n.botColor}`, borderRadius:10, padding:'10px 14px' }}
              >
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                  <svg width={22} height={28}><ellipse cx={11} cy={16} rx={9} ry={11} fill={n.botColor}/><ellipse cx={14} cy={11} rx={5} ry={4} fill="#a0e0ff" opacity={0.85}/><rect x={2} y={11} width={5} height={8} rx={2} fill={n.botColor} opacity={0.8}/></svg>
                  <span style={{ color:n.botColor, fontWeight:'bold', fontSize:12, fontFamily:'monospace' }}>{n.botName}</span>
                  <span style={{ color:'#ffffff50', fontSize:10, fontFamily:'monospace', marginLeft:'auto' }}>исправил</span>
                </div>
                <div style={{ color:'#ffffff90', fontSize:10, fontFamily:'monospace', marginBottom:5 }}>📋 {n.taskTitle}</div>
                <div style={{ background:'rgba(34,197,94,0.12)', border:'1px solid #22c55e44', borderRadius:6, padding:'5px 8px', color:'#22c55e', fontSize:11, fontFamily:'monospace' }}>✓ {n.correctAnswer}</div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {gs.showTaskModal && gs.currentTask && (
            <TaskModal key="task" task={gs.currentTask} onAnswer={handleTaskAnswer} onClose={closeTask} />
          )}
          {gs.showSabotageModal && gs.activeSabotage && (
            <SabotageModal key={`sab_${gs.activeSabotage.currentStep}`} activeSabotage={gs.activeSabotage} onStepAnswer={handleSabotageStep} onClose={closeSabotage} />
          )}
          {gs.showAccusation && (
            <AccusationModal key="accusation" bots={gs.bots} onAccuse={handleAccuse} onClose={closeAccusation} />
          )}
          {gs.gamePhase !== 'playing' && (
            <GameOverModal key="gameover" gs={gs} onRestart={handleGameOver} />
          )}
          {gs.showKnowledge && (
            <KnowledgeModal key="knowledge" onClose={() => {
              stateRef.current = { ...stateRef.current, showKnowledge: false };
              setTick(n => n + 1);
            }} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
