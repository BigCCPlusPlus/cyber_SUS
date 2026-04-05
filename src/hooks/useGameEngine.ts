import { useEffect, useRef, useCallback } from 'react';
import type { GameState, Bot, BotNotification } from '../types/game';
import {
  clampToWalkable, getRoomCenter, getRoomAtPoint,
  getRoomAtPointStrict,
  MAP_WIDTH, MAP_HEIGHT, VIEW_WIDTH, VIEW_HEIGHT,
  ACCUSATION_TERMINAL, KNOWLEDGE_PC,
} from '../data/mapData';
import { createSabotages } from '../data/tasks';

const TICK_MS          = 50;
const PLAYER_SPEED     = 6;
const BOT_SPEED        = 2.8;
const IMPOSTOR_SPEED   = 2.4;
const CAMERA_SMOOTH    = 0.08;
const BREAK_DURATION   = 5000;   // ms impostor spends "breaking" a task
const BREAK_COOLDOWN   = 18000;  // ms between breaks

interface Keys {
  w: boolean; a: boolean; s: boolean; d: boolean;
  ArrowUp: boolean; ArrowLeft: boolean; ArrowDown: boolean; ArrowRight: boolean;
  e: boolean;
}

function moveToward(bot: Bot, tx: number, ty: number, speed: number,
  rooms: GameState['rooms'], corridors: GameState['corridors']): Bot {
  const dx = tx - bot.x, dy = ty - bot.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < speed + 1) return { ...bot, x: tx, y: ty, facingLeft: dx < 0 };
  const nx = dx / dist, ny = dy / dist;
  const nb = clampToWalkable(bot.x + nx * speed, bot.y + ny * speed, bot.x, bot.y, rooms, corridors);
  return { ...bot, x: nb.x, y: nb.y, facingLeft: nx < 0 };
}

function distTo(bot: Bot, tx: number, ty: number) {
  return Math.sqrt((bot.x - tx) ** 2 + (bot.y - ty) ** 2);
}

export function useGameEngine(
  stateRef: React.MutableRefObject<GameState>,
  setStateTrigger: React.Dispatch<React.SetStateAction<number>>,
  keysRef: React.MutableRefObject<Keys>,
) {
  const tickRef            = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextSabotageRef    = useRef<number>(120000); // first sabotage not before 2 minutes
  const sabotageElapsedRef = useRef<number>(0);
  const eWasPressed        = useRef(false);

  const triggerRender = useCallback(() => setStateTrigger(n => n + 1), [setStateTrigger]);

  const tick = useCallback(() => {
    const gs = stateRef.current;
    if (gs.gamePhase !== 'playing') return;

    const keys = keysRef.current;
    let { player, camera, bots, rooms, corridors,
          securityLevel, activeSabotage, incidents,
          sabotageIntervalMultiplier, botNotifications,
          activeSabotageRoomId, brokenTaskIds,
    } = gs;

    // ── Player movement ───────────────────────────────────────────────────
    const moveX = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0);
    const moveY = (keys.s || keys.ArrowDown  ? 1 : 0) - (keys.w || keys.ArrowUp   ? 1 : 0);
    let newPX = player.x, newPY = player.y, moving = false;

    if (!gs.showTaskModal && !gs.showAccusation && !gs.showSabotageModal && !gs.showKnowledge) {
      if (moveX !== 0 || moveY !== 0) {
        const len = Math.sqrt(moveX * moveX + moveY * moveY);
        newPX = player.x + (moveX / len) * PLAYER_SPEED;
        newPY = player.y + (moveY / len) * PLAYER_SPEED;
        moving = true;
      }
    }
    const clamped = clampToWalkable(newPX, newPY, player.x, player.y, rooms, corridors);
    newPX = Math.max(20, Math.min(MAP_WIDTH - 20, clamped.x));
    newPY = Math.max(20, Math.min(MAP_HEIGHT - 20, clamped.y));
    const newFacingLeft = moveX < 0 ? true : moveX > 0 ? false : player.facingLeft;

    // ── Camera ────────────────────────────────────────────────────────────
    const newCamX = camera.x + (newPX - VIEW_WIDTH  / 2 - camera.x) * CAMERA_SMOOTH;
    const newCamY = camera.y + (newPY - VIEW_HEIGHT / 2 - camera.y) * CAMERA_SMOOTH;
    const clampedCamX = Math.max(0, Math.min(MAP_WIDTH  - VIEW_WIDTH,  newCamX));
    const clampedCamY = Math.max(0, Math.min(MAP_HEIGHT - VIEW_HEIGHT, newCamY));

    // ── E key ─────────────────────────────────────────────────────────────
    const ePressed = keys.e;
    let newShowTask = gs.showTaskModal, newCurrentTask = gs.currentTask;
    let newShowAccusation = gs.showAccusation;
    let newShowSabotage = gs.showSabotageModal, newCurrentSabotage = gs.currentSabotage;
    let newShowKnowledge = gs.showKnowledge;

    if (ePressed && !eWasPressed.current && !gs.showTaskModal && !gs.showAccusation && !gs.showSabotageModal && !gs.showKnowledge) {
      eWasPressed.current = true;

      // Use STRICT room hit-test only — no fuzzy fallback
      const playerRoom = getRoomAtPointStrict(newPX, newPY, rooms);

      if (playerRoom?.id === 'center') {
        const distKnowledge   = Math.hypot(newPX - KNOWLEDGE_PC.x,        newPY - KNOWLEDGE_PC.y);
        const distAccusation  = Math.hypot(newPX - ACCUSATION_TERMINAL.x, newPY - ACCUSATION_TERMINAL.y);

        if (distKnowledge < 110) {
          // ★ Knowledge PC — highest priority in center room
          newShowKnowledge = true;
        } else if (distAccusation < 110) {
          // ★ Accusation terminal — only when close enough
          newShowAccusation = true;
        }
        // If player is just walking through center room, nothing opens
      } else if (playerRoom) {
        // Non-center room
        if (activeSabotage && activeSabotage.roomId === playerRoom.id) {
          newShowSabotage    = true;
          newCurrentSabotage = activeSabotage.sabotage;
        } else {
          // Find nearest incomplete task terminal (strict distance)
          const TERM_DIST = 130;
          let closestTask = null;
          let closestDist = Infinity;
          playerRoom.tasks.forEach((task, slotIdx) => {
            if (task.completed) return;
            const tx = playerRoom.x + (playerRoom.width  / 4) * ((slotIdx % 3) + 1);
            const ty = playerRoom.y + playerRoom.height - 70;
            const d  = Math.hypot(newPX - tx, newPY - ty);
            if (d < closestDist) { closestDist = d; closestTask = task; }
          });
          if (closestTask && closestDist < TERM_DIST) {
            newShowTask = true; newCurrentTask = closestTask;
          }
        }
      }
    } else if (!ePressed) {
      eWasPressed.current = false;
    }

    // ── Bot AI ────────────────────────────────────────────────────────────
    let newBotNotifications = [...botNotifications];
    let newRooms = rooms;
    let newBrokenTaskIds = [...brokenTaskIds];

    const newBots: Bot[] = bots.map(bot => {
      let b = { ...bot };
      const speed = b.isImpostor ? IMPOSTOR_SPEED : BOT_SPEED;

      // ════════════════════════════════════════════════════════════════════
      // IMPOSTOR AI
      // ════════════════════════════════════════════════════════════════════
      if (b.isImpostor) {
        // Tick break cooldown
        if (b.breakCooldown > 0) b.breakCooldown = Math.max(0, b.breakCooldown - TICK_MS);

        // ── BREAKING mode ──────────────────────────────────────────────
        if (b.mode === 'breaking' && b.breakTaskId) {
          if (b.state === 'walking') {
            const moved = moveToward(b, b.targetX, b.targetY, speed, rooms, corridors);
            b = { ...b, ...moved };
            if (distTo(b, b.targetX, b.targetY) < speed + 1) {
              b.state = 'working';
              b.waitTimer = BREAK_DURATION;
            }
          } else if (b.state === 'working') {
            b.waitTimer -= TICK_MS;
            if (b.waitTimer <= 0) {
              // ★ Break the task — reset it to uncompleted
              const taskId = b.breakTaskId!;
              newRooms = newRooms.map(r => ({
                ...r,
                tasks: r.tasks.map(t =>
                  t.id === taskId && t.completed
                    ? { ...t, completed: false }
                    : t
                ),
              }));
              // Track broken tasks for visual indicator
              if (!newBrokenTaskIds.includes(taskId)) {
                newBrokenTaskIds = [...newBrokenTaskIds, taskId];
              }
              b.breakTaskId  = null;
              b.mode         = 'home';
              b.state        = 'idle';
              b.breakCooldown = BREAK_COOLDOWN;
              b.waitTimer    = 2000;
            }
          }
          return b;
        }

        // ── Decide to break a task ─────────────────────────────────────
        if (b.mode === 'home' && b.breakCooldown === 0 && !activeSabotage) {
          // Find a completed task in any non-center room
          const completedTasks: Array<{ task: typeof rooms[0]['tasks'][0]; room: typeof rooms[0] }> = [];
          newRooms.forEach(room => {
            if (room.id === 'center') return;
            room.tasks.forEach(task => {
              if (task.completed) completedTasks.push({ task, room });
            });
          });

          if (completedTasks.length > 0) {
            const pick = completedTasks[Math.floor(Math.random() * completedTasks.length)];
            const taskRoom = pick.room;
            const taskIdx  = taskRoom.tasks.findIndex(t => t.id === pick.task.id);
            const termX    = taskRoom.x + (taskRoom.width  / 4) * ((taskIdx % 3) + 1);
            const termY    = taskRoom.y + taskRoom.height - 70;

            b.mode        = 'breaking';
            b.breakTaskId = pick.task.id;
            b.targetX     = termX;
            b.targetY     = termY;
            b.targetRoomId = taskRoom.id;
            b.state       = 'walking';
            b.waitTimer   = 0;
            return b;
          }
        }

        // ── Impostor home patrol ───────────────────────────────────────
        if (b.waitTimer > 0) { b.waitTimer -= TICK_MS; return b; }
        if (b.state === 'idle') {
          // Roam between rooms (not center)
          const nonCenter = rooms.filter(r => r.id !== 'center');
          const target = nonCenter[Math.floor(Math.random() * nonCenter.length)];
          const c = getRoomCenter(target);
          b.targetX = c.x + (Math.random() - 0.5) * 120;
          b.targetY = c.y + (Math.random() - 0.5) * 80;
          b.targetRoomId = target.id;
          b.state = 'walking';
        } else if (b.state === 'walking') {
          const moved = moveToward(b, b.targetX, b.targetY, speed, rooms, corridors);
          b = { ...b, ...moved };
          if (distTo(b, b.targetX, b.targetY) < speed + 1) {
            b.state = 'idle';
            b.waitTimer = 3000 + Math.random() * 5000;
          }
        }
        return b;
      }

      // ════════════════════════════════════════════════════════════════════
      // REGULAR BOT AI
      // ════════════════════════════════════════════════════════════════════

      // ── SABOTAGE GATHER ────────────────────────────────────────────────
      if (activeSabotageRoomId) {
        if (b.mode !== 'sabotage_gather') {
          const sabRoom = rooms.find(r => r.id === activeSabotageRoomId)!;
          const c = getRoomCenter(sabRoom);
          const idx = bots.filter(x => !x.isImpostor).indexOf(bot);
          const angle = (idx / 5) * Math.PI * 1.4 - 0.7;
          b.targetX = c.x + Math.cos(angle) * 90;
          b.targetY = c.y + Math.sin(angle) * 70;
          b.targetRoomId = activeSabotageRoomId;
          b.mode  = 'sabotage_gather';
          b.state = 'walking';
          b.waitTimer = 0;
        }
        if (b.state === 'walking') {
          const moved = moveToward(b, b.targetX, b.targetY, speed, rooms, corridors);
          b = { ...b, ...moved };
          if (distTo(b, b.targetX, b.targetY) < speed + 1) b.state = 'idle';
        }
        return b;
      }

      // ── RETURN from sabotage ───────────────────────────────────────────
      if (b.mode === 'sabotage_gather' && !activeSabotageRoomId) {
        b.mode  = 'returning';
        b.state = 'walking';
        const homeRoom = rooms.find(r => r.id === b.homeRoomId)!;
        const c = getRoomCenter(homeRoom);
        b.targetX = c.x + (Math.random() - 0.5) * 100;
        b.targetY = c.y + (Math.random() - 0.5) * 80;
        b.targetRoomId = b.homeRoomId;
      }

      if (b.mode === 'returning') {
        if (b.state === 'walking') {
          const moved = moveToward(b, b.targetX, b.targetY, speed, rooms, corridors);
          b = { ...b, ...moved };
          if (distTo(b, b.targetX, b.targetY) < speed + 1) {
            b.state = 'idle'; b.mode = 'home'; b.waitTimer = 2000 + Math.random() * 3000;
          }
        }
        return b;
      }

      // ── FIXING mode ────────────────────────────────────────────────────
      if (b.mode === 'fixing' && b.fixTaskId) {
        const task = newRooms.flatMap(r => r.tasks).find(t => t.id === b.fixTaskId);
        if (!task || task.completed) {
          b.mode = 'returning'; b.fixTaskId = null; b.state = 'walking';
          const homeRoom = rooms.find(r => r.id === b.homeRoomId)!;
          const c = getRoomCenter(homeRoom);
          b.targetX = c.x + (Math.random() - 0.5) * 100;
          b.targetY = c.y + (Math.random() - 0.5) * 80;
          b.targetRoomId = b.homeRoomId;
          return b;
        }
        if (b.state === 'walking') {
          const moved = moveToward(b, b.targetX, b.targetY, speed, rooms, corridors);
          b = { ...b, ...moved };
          if (distTo(b, b.targetX, b.targetY) < speed + 1) {
            b.state = 'working'; b.waitTimer = 3000;
          }
        } else if (b.state === 'working') {
          b.waitTimer -= TICK_MS;
          if (b.waitTimer <= 0) {
            b.fixTaskId = `done:${b.fixTaskId}`;
            b.state = 'idle'; b.mode = 'returning';
            const homeRoom = rooms.find(r => r.id === b.homeRoomId)!;
            const c = getRoomCenter(homeRoom);
            b.targetX = c.x + (Math.random() - 0.5) * 100;
            b.targetY = c.y + (Math.random() - 0.5) * 80;
            b.targetRoomId = b.homeRoomId;
          }
        }
        return b;
      }

      // ── HOME patrol ────────────────────────────────────────────────────
      if (b.waitTimer > 0) { b.waitTimer -= TICK_MS; return b; }
      if (b.state === 'idle') {
        const homeRoom = rooms.find(r => r.id === b.homeRoomId)!;
        const c = getRoomCenter(homeRoom);
        b.targetX = c.x + (Math.random() - 0.5) * (homeRoom.width  * 0.5);
        b.targetY = c.y + (Math.random() - 0.5) * (homeRoom.height * 0.4);
        b.targetRoomId = b.homeRoomId;
        b.state = 'walking';
      } else if (b.state === 'walking') {
        const moved = moveToward(b, b.targetX, b.targetY, speed, rooms, corridors);
        b = { ...b, ...moved };
        if (distTo(b, b.targetX, b.targetY) < speed + 1) {
          b.state = 'idle'; b.waitTimer = 2000 + Math.random() * 4000;
        }
      }
      return b;
    });

    // ── Process "done" fix signals ────────────────────────────────────────
    newBots.forEach((b, idx) => {
      if (b.fixTaskId?.startsWith('done:')) {
        const taskId = b.fixTaskId.replace('done:', '');
        const task   = newRooms.flatMap(r => r.tasks).find(t => t.id === taskId);
        if (task && !task.completed) {
          newRooms = newRooms.map(r => ({
            ...r,
            tasks: r.tasks.map(t => t.id === taskId ? { ...t, completed: true } : t),
          }));
          // Remove from broken list
          newBrokenTaskIds = newBrokenTaskIds.filter(id => id !== taskId);
          const notification: BotNotification = {
            id: `${Date.now()}_${idx}`,
            botId: b.id, botName: b.name, botColor: b.color,
            taskTitle: task.title,
            correctAnswer: task.options[task.correctIndex],
            timestamp: Date.now(),
          };
          newBotNotifications = [notification, ...newBotNotifications.slice(0, 2)];
        }
        newBots[idx] = { ...b, fixTaskId: null };
      }
    });

    // ── Sabotage timer ────────────────────────────────────────────────────
    let newActiveSabotage       = activeSabotage;
    let newSecurityLevel        = securityLevel;
    let newIncidents            = incidents;
    let newErrorFlash           = gs.errorFlash;
    let newCompromisedCount     = gs.compromisedCount;
    let newSabotageMultiplier   = sabotageIntervalMultiplier;
    let newActiveSabotageRoomId = activeSabotageRoomId;

    if (activeSabotage) {
      const newTime = activeSabotage.timeLeft - TICK_MS;
      if (newTime <= 0) {
        newActiveSabotage       = null;
        newActiveSabotageRoomId = null;
        newSecurityLevel        = Math.max(0, securityLevel - 25);
        newRooms = newRooms.map(r =>
          r.id === activeSabotage.roomId ? { ...r, isCompromised: true } : r
        );
        newCompromisedCount   = newRooms.filter(r => r.isCompromised).length;
        newSabotageMultiplier = Math.min(2, sabotageIntervalMultiplier * 1.3);
        newIncidents = [
          { id: Date.now().toString(), message: `${activeSabotage.sabotage.title} не остановлен! -25% безопасности`, roomName: activeSabotage.roomName, timestamp: Date.now() },
          ...incidents.slice(0, 2),
        ];
        newErrorFlash = true;
        setTimeout(() => {
          stateRef.current = { ...stateRef.current, errorFlash: false };
          triggerRender();
        }, 600);
      } else {
        newActiveSabotage = { ...activeSabotage, timeLeft: newTime };
      }
    } else {
      // Pause sabotage timer while any modal/theory is open
      const modalOpen = gs.showTaskModal || gs.showSabotageModal || gs.showKnowledge || gs.showAccusation;
      if (!modalOpen) sabotageElapsedRef.current += TICK_MS;
      if (sabotageElapsedRef.current >= nextSabotageRef.current / sabotageIntervalMultiplier) {
        sabotageElapsedRef.current = 0;
        nextSabotageRef.current    = 35000 + Math.random() * 20000;

        const impostor = newBots.find(b => b.isImpostor);
        if (impostor) {
          const impostorRoom = getRoomAtPoint(impostor.x, impostor.y, rooms);
          if (impostorRoom && impostorRoom.id !== 'center') {
            const sab = createSabotages().find(s => s.roomId === impostorRoom.id);
            if (sab && !impostorRoom.isCompromised) {
              newActiveSabotage = {
                sabotage:       sab,
                roomId:         impostorRoom.id,
                roomName:       impostorRoom.name,
                timeLeft:       sab.timer * 1000,
                currentStep:    0,
                stepsCompleted: 0,
              };
              newActiveSabotageRoomId = impostorRoom.id;
              // Interrupt impostor's breaking
              newBots.forEach((b, i) => {
                if (b.isImpostor && b.mode === 'breaking') {
                  newBots[i] = { ...b, mode: 'home', breakTaskId: null, state: 'idle', waitTimer: 500 };
                }
              });
            }
          }
        }
      }
    }

    // ── Cleanup ───────────────────────────────────────────────────────────
    const now = Date.now();
    newIncidents        = newIncidents.filter(i => now - i.timestamp < 8000);
    newBotNotifications = newBotNotifications.filter(n => now - n.timestamp < 10000);

    // ── Win / lose ────────────────────────────────────────────────────────
    let newPhase: 'playing' | 'won' | 'lost' = gs.gamePhase;
    let newLostReason = gs.lostReason;
    if (newSecurityLevel <= 0) { newPhase = 'lost'; newLostReason = 'Уровень безопасности упал до 0%'; }

    const newTasksCompleted = newRooms.flatMap(r => r.tasks).filter(t => t.completed).length;

    stateRef.current = {
      ...gs,
      player:    { ...player, x: newPX, y: newPY, facingLeft: newFacingLeft, moving },
      camera:    { x: clampedCamX, y: clampedCamY },
      bots:      newBots,
      rooms:     newRooms,
      securityLevel:           newSecurityLevel,
      tasksCompleted:          newTasksCompleted,
      activeSabotage:          newActiveSabotage,
      activeSabotageRoomId:    newActiveSabotageRoomId,
      incidents:               newIncidents,
      gamePhase:               newPhase,
      lostReason:              newLostReason,
      showTaskModal:           newShowTask,
      currentTask:             newCurrentTask,
      showAccusation:          newShowAccusation,
      showSabotageModal:       newShowSabotage,
      currentSabotage:         newCurrentSabotage,
      showKnowledge:           newShowKnowledge,
      message:                 gs.message,
      errorFlash:              newErrorFlash,
      compromisedCount:        newCompromisedCount,
      sabotageIntervalMultiplier: newSabotageMultiplier,
      botNotifications:        newBotNotifications,
      brokenTaskIds:           newBrokenTaskIds,
    };
    triggerRender();
  }, [stateRef, triggerRender, keysRef]);

  useEffect(() => {
    tickRef.current = setInterval(tick, TICK_MS);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [tick]);
}
