import { motion } from 'framer-motion';
import type { GameState } from '../types/game';
import TechFloor from './TechFloor';
import { KNOWLEDGE_PC, ACCUSATION_TERMINAL } from '../data/mapData';

interface Props {
  gs: GameState;
  tick: number;
}

// ── Character ─────────────────────────────────────────────────────────────────
function Character({
  x, y, color, name, facingLeft, state, isPlayer, isImpostor, showImpostor, isBreaking,
}: {
  x: number; y: number; color: string; name: string;
  facingLeft: boolean; state: string; isPlayer: boolean;
  isImpostor?: boolean; showImpostor?: boolean; isBreaking?: boolean;
}) {
  const t            = Date.now() / 1000;
  const bobY         = state === 'walking' ? Math.sin(t * 12) * 3 : 0;
  const breatheScale = state === 'idle'    ? 1 + Math.sin(t * 2) * 0.01 : 1;
  const scaleX       = facingLeft ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y + bobY})`}>
      <ellipse cx={0} cy={18} rx={16} ry={5} fill="rgba(0,0,0,0.5)" />

      {isPlayer && (
        <motion.circle cx={0} cy={0} r={28} fill="none" stroke="#06b6d4" strokeWidth={2}
          animate={{ opacity: [0.3, 0.8, 0.3], r: [26, 30, 26] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <g transform={`scale(${scaleX * breatheScale}, ${breatheScale})`}>
        <ellipse cx={0}  cy={2}  rx={14} ry={18} fill={color} />
        <ellipse cx={5}  cy={-4} rx={8}  ry={6}  fill="#a0e0ff" opacity={0.85} />
        <ellipse cx={5}  cy={-4} rx={6}  ry={4}  fill="#d0f0ff" opacity={0.5} />
        <rect    x={-17} y={-4}  width={8}  height={12} rx={3} fill={color} opacity={0.8} />
        <rect    x={-6}  y={12}  width={12} height={5}  rx={2} fill="#ffffff22" />
      </g>

      {state === 'working' && !isBreaking && (
        <text x={16} y={-20} fontSize={14} textAnchor="middle">⚙</text>
      )}
      {isBreaking && (
        <motion.text x={16} y={-20} fontSize={14} textAnchor="middle"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 0.4, repeat: Infinity }}
        >💀</motion.text>
      )}

      <rect x={-24} y={24} width={48} height={14} rx={4} fill="rgba(0,0,0,0.75)" />
      <text x={0} y={34} fontSize={9} fill="white" textAnchor="middle" fontFamily="monospace">
        {isPlayer ? '▶ ВЫ' : name}
      </text>

      {showImpostor && isImpostor && (
        <text x={0} y={-30} fontSize={10} fill="#ef4444" textAnchor="middle" fontFamily="monospace">
          ИМПОСТЕР
        </text>
      )}
    </g>
  );
}

// ── Terminal ──────────────────────────────────────────────────────────────────
function Terminal({ x, y, hasTask, hasSabotage, active, isBroken, playerNear }: {
  x: number; y: number; roomId?: string;
  hasTask: boolean; hasSabotage: boolean; active: boolean;
  isBroken?: boolean; playerNear?: boolean;
}) {
  const t     = Date.now() / 1000;
  const blink = Math.sin(t * 4) > 0;
  const glitch = hasSabotage ? Math.sin(t * 22) * 4 : isBroken ? Math.sin(t * 9) * 1.5 : 0;

  const borderColor = hasSabotage ? '#ef4444'
    : isBroken    ? '#f97316'
    : playerNear  ? '#06b6d4'
    : active      ? '#06b6d488'
    : '#1e3a5f';

  const bodyFill   = hasSabotage ? '#3d0a0a' : isBroken ? '#1a0a00' : '#080f1e';
  const screenFill = hasSabotage ? '#1a0505' : '#040a14';
  const lineColor  = hasSabotage ? '#ef4444' : isBroken ? '#f97316' : '#06b6d4';
  const ledFill    = hasSabotage ? '#ef4444' : isBroken ? '#f97316' : hasTask ? '#22c55e' : '#374151';

  // Animated line widths
  const lineWidths = [
    36 + Math.sin(t * 2.1) * 18,
    36 + Math.sin(t * 1.7 + 1) * 22,
    36 + Math.sin(t * 2.5 + 2) * 14,
  ];

  return (
    <g transform={`translate(${x + glitch}, ${y})`}>
      {/* Outer glow when player is near or task active */}
      {(playerNear || hasSabotage) && (
        <rect x={-54} y={-36} width={108} height={73} rx={9}
          fill="none"
          stroke={hasSabotage ? '#ef4444' : '#06b6d4'}
          strokeWidth={hasSabotage ? 1.5 : 1}
          opacity={hasSabotage ? (blink ? 0.6 : 0.2) : 0.35}
        />
      )}

      {/* Terminal body */}
      <rect x={-50} y={-32} width={100} height={65} rx={6}
        fill={bodyFill}
        stroke={borderColor}
        strokeWidth={hasSabotage || isBroken || playerNear ? 2 : 1.5}
      />

      {/* Screen */}
      <rect x={-42} y={-26} width={84} height={38} rx={3} fill={screenFill} />

      {/* Animated screen content lines */}
      {lineWidths.map((w, i) => (
        <rect key={i}
          x={-36} y={-20 + i * 10}
          width={Math.max(8, w)} height={4} rx={2}
          fill={lineColor}
          opacity={(0.35 + Math.sin(t * 1.8 + i) * 0.25) * (hasSabotage || active ? 1 : 0.4)}
        />
      ))}

      {/* Blinking cursor on active terminals */}
      {active && blink && (
        <rect x={-36 + Math.min(lineWidths[2], 68)} y={10} width={5} height={7} rx={1}
          fill={lineColor} opacity={0.9}
        />
      )}

      {/* Blinking LED */}
      <circle cx={38} cy={-26} r={4}
        fill={ledFill}
        opacity={(hasSabotage || hasTask || isBroken) ? (blink ? 1 : 0.45) : 0.3}
      />

      {/* Keyboard */}
      <rect x={-42} y={16} width={84} height={10} rx={3} fill="#0a1422" />
      {[0, 1, 2, 3].map(i => (
        <rect key={i} x={-36 + i * 22} y={18} width={18} height={6} rx={2} fill="#1a2e4a" />
      ))}

      {/* ── Interaction indicators ── */}

      {/* Broken by impostor */}
      {isBroken && !hasSabotage && (
        <motion.text x={0} y={-42} fontSize={10} fill="#f97316" textAnchor="middle"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.7, repeat: Infinity }}
        >☠ СБРОС</motion.text>
      )}

      {/* Task available — show [E] prompt when player is near */}
      {hasTask && !hasSabotage && !isBroken && (
        <motion.g
          animate={{ opacity: playerNear ? [0.7, 1, 0.7] : [0.3, 0.6, 0.3] }}
          transition={{ duration: playerNear ? 0.8 : 2, repeat: Infinity }}
        >
          {/* Background pill */}
          {playerNear && (
            <rect x={-22} y={-50} width={44} height={18} rx={9}
              fill="#06b6d4" opacity={0.18}
            />
          )}
          <text x={0} y={-38} fontSize={playerNear ? 11 : 10}
            fill={playerNear ? '#06b6d4' : '#22c55e'}
            textAnchor="middle" fontFamily="monospace" fontWeight="bold"
          >
            {playerNear ? '[ E ]' : '[E]'}
          </text>
        </motion.g>
      )}

      {/* Sabotage warning */}
      {hasSabotage && (
        <motion.g
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 0.45, repeat: Infinity }}
        >
          <rect x={-28} y={-50} width={56} height={18} rx={9}
            fill="#ef4444" opacity={0.2}
          />
          <text x={0} y={-38} fontSize={11} fill="#ef4444"
            textAnchor="middle" fontFamily="monospace" fontWeight="bold"
          >⚠ [E]</text>
        </motion.g>
      )}
    </g>
  );
}

// ── Knowledge PC ─────────────────────────────────────────────────────────────
function KnowledgePC({ x, y, playerNear, t }: {
  x: number; y: number; playerNear: boolean; t: number;
}) {
  const blink = Math.sin(t * 3) > 0;
  const scanY = ((t * 18) % 34) - 2; // scanning line inside screen

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Outer glow when player near */}
      {playerNear && (
        <rect x={-58} y={-44} width={116} height={82} rx={10}
          fill="none" stroke="#8b5cf6" strokeWidth={1.5}
          opacity={blink ? 0.55 : 0.2}
        />
      )}

      {/* Monitor body */}
      <rect x={-52} y={-38} width={104} height={68} rx={7}
        fill="#0d0a1e"
        stroke={playerNear ? '#8b5cf6' : '#2d1f5e'}
        strokeWidth={playerNear ? 2 : 1.5}
      />

      {/* Screen bezel */}
      <rect x={-44} y={-32} width={88} height={48} rx={4} fill="#07050f" />

      {/* Screen content — scrolling text lines */}
      {[0, 1, 2, 3].map(i => (
        <rect key={i}
          x={-38} y={-26 + i * 10}
          width={30 + ((i * 23 + Math.floor(t * 0.4)) % 42)} height={3} rx={1.5}
          fill="#8b5cf6"
          opacity={0.25 + (i === 1 ? 0.3 : 0)}
        />
      ))}
      {/* Book icon on screen */}
      <text x={0} y={-8} fontSize={16} textAnchor="middle">📖</text>

      {/* Scanning line */}
      <rect x={-44} y={-32 + scanY} width={88} height={1.5}
        fill="#8b5cf6" opacity={0.15} rx={1}
      />

      {/* LED indicator */}
      <circle cx={40} cy={-32} r={3.5}
        fill="#8b5cf6"
        opacity={blink ? 0.9 : 0.35}
      />

      {/* Stand */}
      <rect x={-6} y={30} width={12} height={6} rx={2} fill="#1a1030" />
      <rect x={-18} y={35} width={36} height={4} rx={2} fill="#1a1030" />

      {/* Label */}
      <rect x={-38} y={42} width={76} height={14} rx={4} fill="rgba(0,0,0,0.7)" />
      <text x={0} y={52} fontSize={9} fill="#8b5cf6" textAnchor="middle" fontFamily="monospace">
        БАЗА ЗНАНИЙ
      </text>

      {/* [E] prompt */}
      {playerNear && (
        <motion.g
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        >
          <rect x={-22} y={-58} width={44} height={18} rx={9} fill="#8b5cf6" opacity={0.2} />
          <text x={0} y={-46} fontSize={11} fill="#8b5cf6"
            textAnchor="middle" fontFamily="monospace" fontWeight="bold"
          >[ E ]</text>
        </motion.g>
      )}
    </g>
  );
}

// ── GameWorld ─────────────────────────────────────────────────────────────────
export default function GameWorld({ gs, tick }: Props) {
  const { player, camera, bots, rooms, corridors, activeSabotage, errorFlash } = gs;
  const t = Date.now() / 1000;

  // Compute which terminals the player is near (within 100px)
  const nearTerminals = new Set<string>();
  if (Math.hypot(player.x - ACCUSATION_TERMINAL.x, player.y - ACCUSATION_TERMINAL.y) < 120)
    nearTerminals.add('center_acc');
  if (Math.hypot(player.x - KNOWLEDGE_PC.x, player.y - KNOWLEDGE_PC.y) < 110)
    nearTerminals.add('center_know');
  rooms.forEach(room => {
    if (room.id === 'center') {
      // handled above
    } else {
      room.tasks.slice(0, 3).forEach((task, i) => {
        const tx = room.x + (room.width  / 4) * (i + 1);
        const ty = room.y +  room.height - 70;
        if (Math.hypot(player.x - tx, player.y - ty) < 100) nearTerminals.add(task.id);
      });
    }
  });

  // Sabotage flash using t
  const sabFlash = activeSabotage
    ? (Math.sin(t * 8) * 0.5 + 0.5) * 0.18 + 0.04
    : 0;

  // void tick to suppress unused warning — it drives re-renders for animations
  void tick;

  return (
    <div style={{ width: 1200, height: 700, overflow: 'hidden', position: 'relative', background: '#05080e', touchAction: 'none' }}>

      {errorFlash && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 50, pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, transparent 40%, #ef444488 100%)',
          animation: 'pulse 0.3s ease-out',
        }} />
      )}

      <svg width={1200} height={700} style={{ display: 'block' }}
        viewBox={`${camera.x} ${camera.y} 1200 700`}
      >
        {/* ── Tech floor ── */}
        <TechFloor rooms={rooms} corridors={corridors} t={t} />

        {/* ── Room overlays + terminals ── */}
        {rooms.map(room => {
          const isSabotaged = activeSabotage?.roomId === room.id;
          const compFlash   = room.isCompromised
            ? (Math.sin(t * 3) * 0.5 + 0.5) * 0.10 + 0.02
            : 0;

          return (
            <g key={room.id}>
              {/* Animated sabotage pulse */}
              {isSabotaged && (
                <rect x={room.x} y={room.y} width={room.width} height={room.height}
                  fill="#ef4444" opacity={sabFlash} rx={4}
                />
              )}
              {/* Animated compromised pulse */}
              {room.isCompromised && !isSabotaged && (
                <rect x={room.x} y={room.y} width={room.width} height={room.height}
                  fill="#f59e0b" opacity={compFlash} rx={4}
                />
              )}

              {/* Room border */}
              <rect x={room.x} y={room.y} width={room.width} height={room.height}
                fill="none"
                stroke={isSabotaged ? '#ef4444' : room.isCompromised ? '#f59e0b' : '#1e3a5f66'}
                strokeWidth={isSabotaged ? 2.5 : room.isCompromised ? 1.5 : 1}
                rx={4}
              />

              {/* Room name */}
              <text x={room.x + room.width / 2} y={room.y + 22} textAnchor="middle"
                fill={isSabotaged ? '#ef4444' : room.isCompromised ? '#f59e0b' : '#06b6d4'}
                fontSize={13} fontFamily="monospace" fontWeight="bold"
              >{room.name}</text>

              {/* Task count */}
              <text x={room.x + room.width / 2} y={room.y + 38} textAnchor="middle"
                fill="#ffffff45" fontSize={10} fontFamily="monospace"
              >{room.tasks.filter(t => t.completed).length}/{room.tasks.length} заданий</text>

              {/* Terminals */}
              {room.id !== 'center' && room.tasks.slice(0, 3).map((task, i) => {
                const tx       = room.x + (room.width  / 4) * (i + 1);
                const ty       = room.y +  room.height - 70;
                const hasSab   = isSabotaged && i === 0;
                const isBroken = gs.brokenTaskIds.includes(task.id);
                const near     = nearTerminals.has(task.id);
                return (
                  <Terminal key={task.id} x={tx} y={ty}
                    hasTask={!task.completed}
                    hasSabotage={hasSab}
                    active={hasSab || !task.completed}
                    isBroken={isBroken}
                    playerNear={near}
                  />
                );
              })}

              {/* Centre room: accusation terminal + knowledge PC */}
              {room.id === 'center' && (
                <g>
                  {/* ── Accusation terminal (centre) ── */}
                  <Terminal
                    x={ACCUSATION_TERMINAL.x}
                    y={ACCUSATION_TERMINAL.y}
                    hasTask={false} hasSabotage={false} active={true}
                    playerNear={nearTerminals.has('center_acc')}
                  />
                  <text
                    x={ACCUSATION_TERMINAL.x}
                    y={ACCUSATION_TERMINAL.y + 55}
                    textAnchor="middle" fill="#f59e0b" fontSize={10} fontFamily="monospace"
                  >⚖ ОБВИНЕНИЕ [E]</text>

                  {/* ── Knowledge PC (top-left of center room) ── */}
                  <KnowledgePC
                    x={KNOWLEDGE_PC.x}
                    y={KNOWLEDGE_PC.y}
                    playerNear={nearTerminals.has('center_know')}
                    t={t}
                  />
                </g>
              )}
            </g>
          );
        })}

        {/* ── Bots ── */}
        {bots.map(bot => (
          <Character key={bot.id}
            x={bot.x} y={bot.y}
            color={bot.color} name={bot.name}
            facingLeft={bot.facingLeft} state={bot.state}
            isPlayer={false}
            isImpostor={bot.isImpostor}
            showImpostor={gs.gamePhase !== 'playing'}
            isBreaking={bot.isImpostor && bot.mode === 'breaking' && bot.state === 'working'}
          />
        ))}

        {/* ── Player ── */}
        <Character
          x={player.x} y={player.y}
          color="#06b6d4" name="ВЫ"
          facingLeft={player.facingLeft}
          state={player.moving ? 'walking' : 'idle'}
          isPlayer={true}
        />
      </svg>
    </div>
  );
}
