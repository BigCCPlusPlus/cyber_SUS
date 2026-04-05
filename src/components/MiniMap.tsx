
import type { GameState } from '../types/game';

// Full map dimensions
const MAP_W = 3600;
const MAP_H = 2400;

// Minimap display dimensions
const MM_W = 220;
const MM_H = Math.round(MM_W * (MAP_H / MAP_W)); // ≈ 147

// Scale helpers
const sx = (v: number) => (v / MAP_W) * MM_W;
const sy = (v: number) => (v / MAP_H) * MM_H;

// Room accent colors for the minimap
const ROOM_COLORS: Record<string, string> = {
  center:   '#1a365d',
  mail:     '#1a2f4a',
  messages: '#1a2f4a',
  auth:     '#1a2f4a',
  network:  '#1a2f4a',
  server:   '#0d1e38',
  accounts: '#1a2f4a',
  finance:  '#122a1e',
  mobile:   '#2a1040',
};

interface Props {
  gs: GameState;
  t: number; // Date.now()/1000 for animations
}

export default function MiniMap({ gs, t }: Props) {
  const { player, bots, rooms, corridors, activeSabotage } = gs;

  // Smooth player dot position via CSS transition (no framer needed)
  const px = sx(player.x);
  const py = sy(player.y);

  // Sabotaged room id
  const sabRoomId = activeSabotage?.roomId ?? null;

  // Pulse value 0→1→0 for blinking
  const pulse = Math.sin(t * Math.PI * 4) * 0.5 + 0.5; // 2 Hz
  const fastPulse = Math.sin(t * Math.PI * 8) * 0.5 + 0.5; // 4 Hz

  return (
    <div style={{
      position: 'absolute',
      bottom: 12,
      right: 12,
      width: MM_W + 16,
      pointerEvents: 'none',
      userSelect: 'none',
    }}>
      {/* Panel */}
      <div style={{
        background: 'rgba(4, 8, 16, 0.92)',
        border: '1px solid #1e3a5f',
        borderRadius: 12,
        padding: '8px 8px 6px',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 0 24px rgba(6,182,212,0.08)',
      }}>
        {/* Header */}
        <div style={{ marginBottom: 6, paddingLeft: 2 }}>
          <span style={{ color: '#06b6d480', fontSize: 9, letterSpacing: 2, fontFamily: 'monospace' }}>
            МИНИ-КАРТА
          </span>
        </div>

        {/* SVG map */}
        <div style={{ position: 'relative', borderRadius: 6, overflow: 'hidden', border: '1px solid #0f1e30' }}>
          <svg
            width={MM_W}
            height={MM_H}
            style={{ display: 'block', background: '#04080e' }}
          >
            {/* Background micro-grid */}
            <defs>
              <pattern id="mmGrid" width={sx(200)} height={sy(200)} patternUnits="userSpaceOnUse">
                <rect width={sx(200)} height={sy(200)} fill="none" stroke="#0a1624" strokeWidth={0.4} />
              </pattern>
              {/* Sabotage room glow filter */}
              <filter id="mmGlow">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <rect width={MM_W} height={MM_H} fill="url(#mmGrid)" />

            {/* ── Corridors ── */}
            {corridors.map(cor => (
              <rect
                key={cor.id}
                x={sx(cor.x)} y={sy(cor.y)}
                width={sx(cor.width)} height={sy(cor.height)}
                fill="#0e1a2a"
                stroke="#152030"
                strokeWidth={0.4}
              />
            ))}

            {/* ── Rooms ── */}
            {rooms.map(room => {
              const isSab  = room.id === sabRoomId;
              const isComp = room.isCompromised && !isSab;
              const baseColor = ROOM_COLORS[room.id] ?? '#1a2f4a';

              // Overlay color
              let overlayColor = 'none';
              let overlayOpacity = 0;
              if (isSab) {
                overlayColor = '#ef4444';
                overlayOpacity = fastPulse * 0.55 + 0.1;
              } else if (isComp) {
                overlayColor = '#f59e0b';
                overlayOpacity = pulse * 0.3 + 0.05;
              }

              // Border color
              const borderColor = isSab ? '#ef4444'
                : isComp ? '#f59e0b'
                : room.id === 'center' ? '#06b6d430'
                : '#152030';
              const borderW = isSab ? 1.2 : isComp ? 1 : 0.5;

              return (
                <g key={room.id}>
                  {/* Base fill */}
                  <rect
                    x={sx(room.x)} y={sy(room.y)}
                    width={sx(room.width)} height={sy(room.height)}
                    fill={baseColor}
                    stroke={borderColor}
                    strokeWidth={borderW}
                    rx={1}
                  />
                  {/* State overlay */}
                  {overlayOpacity > 0 && (
                    <rect
                      x={sx(room.x)} y={sy(room.y)}
                      width={sx(room.width)} height={sy(room.height)}
                      fill={overlayColor}
                      opacity={overlayOpacity}
                      rx={1}
                    />
                  )}
                  {/* Room label (abbreviated) */}
                  <text
                    x={sx(room.x + room.width / 2)}
                    y={sy(room.y + room.height / 2) + 2}
                    textAnchor="middle"
                    fontSize={isSab ? 5.5 : 5}
                    fontFamily="monospace"
                    fill={isSab ? '#ef4444' : isComp ? '#f59e0b' : '#ffffff50'}
                    fontWeight={isSab ? 'bold' : 'normal'}
                  >
                    {ROOM_ABBR[room.id] ?? room.name.slice(0, 4)}
                  </text>
                  {/* Task progress dots */}
                  {room.id !== 'center' && (() => {
                    const total = room.tasks.length;
                    const done  = room.tasks.filter(t => t.completed).length;
                    const dotW  = sx(room.width) / (total + 1);
                    return Array.from({ length: total }).map((_, i) => (
                      <circle
                        key={i}
                        cx={sx(room.x) + dotW * (i + 1)}
                        cy={sy(room.y + room.height) - 2}
                        r={1}
                        fill={i < done ? '#22c55e' : '#1e3a5f'}
                      />
                    ));
                  })()}
                  {/* Sabotage pulse ring */}
                  {isSab && (
                    <rect
                      x={sx(room.x) - 1} y={sy(room.y) - 1}
                      width={sx(room.width) + 2} height={sy(room.height) + 2}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth={fastPulse * 1.5 + 0.3}
                      opacity={0.8}
                      rx={2}
                    />
                  )}
                </g>
              );
            })}

            {/* ── Corridor direction arrows (center lines) ── */}
            {corridors.map(cor => {
              const isH = cor.width > cor.height;
              const cx  = sx(cor.x + cor.width  / 2);
              const cy  = sy(cor.y + cor.height / 2);
              const len = isH ? sx(Math.min(cor.width * 0.3, 80)) : sy(Math.min(cor.height * 0.3, 80));
              // Animated dash offset
              const dashOff = -((t * 20) % 20);
              return (
                <line
                  key={`arr_${cor.id}`}
                  x1={isH ? cx - len : cx}
                  y1={isH ? cy : cy - len}
                  x2={isH ? cx + len : cx}
                  y2={isH ? cy : cy + len}
                  stroke="#06b6d4"
                  strokeWidth={0.6}
                  strokeDasharray="3 4"
                  strokeDashoffset={dashOff}
                  opacity={0.35}
                />
              );
            })}

            {/* ── Bots ── */}
            {bots.map(bot => {
              const bx = sx(bot.x);
              const by = sy(bot.y);
              const isImpostor = bot.isImpostor;
              return (
                <g key={bot.id}>
                  {/* Soft halo */}
                  <circle cx={bx} cy={by} r={3.5}
                    fill={bot.color} opacity={0.15} />
                  {/* Body dot */}
                  <circle cx={bx} cy={by} r={2.2}
                    fill={isImpostor && gs.gamePhase !== 'playing' ? '#ef4444' : bot.color}
                    opacity={0.9}
                  />
                  {/* Impostor skull (only shown after game over) */}
                  {isImpostor && gs.gamePhase !== 'playing' && (
                    <text x={bx} y={by - 4} fontSize={5} textAnchor="middle">💀</text>
                  )}
                </g>
              );
            })}

            {/* ── Player ── */}
            {/* Outer pulse ring */}
            <circle
              cx={px} cy={py}
              r={4 + pulse * 2}
              fill="none"
              stroke="#06b6d4"
              strokeWidth={0.8}
              opacity={0.4 - pulse * 0.3}
            />
            {/* Inner glow */}
            <circle cx={px} cy={py} r={4}
              fill="#06b6d4" opacity={0.25} />
            {/* Core dot */}
            <circle cx={px} cy={py} r={2.8}
              fill="#06b6d4" opacity={1} />
            {/* Direction arrow */}
            <polygon
              points={getArrowPoints(px, py, player.facingLeft)}
              fill="#06b6d4"
              opacity={0.9}
            />
          </svg>

          {/* Smooth player position overlay (CSS transition) */}
          {/* We use the SVG above for rendering, this is just for the CSS-smoothed dot */}
        </div>


      </div>
    </div>
  );
}

// Room abbreviations for labels
const ROOM_ABBR: Record<string, string> = {
  center:   'ЦУ',
  mail:     'ПОЧТА',
  messages: 'ЧАТ',
  auth:     'АВТО',
  network:  'СЕТЬ',
  server:   'СЕРВЕР',
  accounts: 'АКК',
  finance:  'ФИН',
  mobile:   'МОБ',
};

// Small direction arrow pointing left or right of the player dot
function getArrowPoints(cx: number, cy: number, facingLeft: boolean): string {
  const size = 3;
  const dir  = facingLeft ? -1 : 1;
  // Triangle: tip in front, base behind
  const tipX  = cx + dir * (size + 1.5);
  const baseX = cx + dir * 0.5;
  const p1 = `${tipX},${cy}`;
  const p2 = `${baseX},${cy - size * 0.7}`;
  const p3 = `${baseX},${cy + size * 0.7}`;
  return `${p1} ${p2} ${p3}`;
}
