import type { Room, Corridor } from '../types/game';

interface Props {
  rooms: Room[];
  corridors: Corridor[];
  t: number; // Date.now() / 1000 for animations
}

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  base:      '#0b1220',
  panel1:    '#0e1828',
  panel2:    '#111e30',
  panel3:    '#141f35',
  graphite:  '#141820',
  seamDark:  '#1a2a44',
  cyan:      '#06b6d4',
  cyanDim:   '#06b6d430',
  cyanFaint: '#06b6d412',
  blue:      '#2563eb',
  neon:      '#38bdf8',
  violetDim: '#1e1a4a',
  alert:     '#c2440c',
  alertFaint:'#c2440c18',
  metal:     '#1c2a3a',
  metalHi:   '#253545',
  vent:      '#0d1a28',
  ventLine:  '#1a2d42',
};

function seededRand(seed: number) {
  const x = Math.sin(seed + 1) * 43758.5453;
  return x - Math.floor(x);
}

// ─── Static sub-components ────────────────────────────────────────────────────

function PanelGrid({ x, y, w, h, cols, rows, variant = 0 }: {
  x: number; y: number; w: number; h: number;
  cols: number; rows: number; variant?: number;
}) {
  const pw = w / cols;
  const ph = h / rows;
  const panels = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = x + c * pw;
      const py = y + r * ph;
      const seed = variant * 1000 + r * 37 + c * 13;
      const v = seededRand(seed);
      const fill = v < 0.15 ? C.panel3 : v < 0.5 ? C.panel2 : v < 0.8 ? C.panel1 : C.graphite;
      const finalFill = seededRand(seed + 77) < 0.08 ? C.violetDim : fill;
      panels.push(
        <rect key={`${r}-${c}`}
          x={px + 1} y={py + 1} width={pw - 2} height={ph - 2}
          fill={finalFill} rx={1}
        />
      );
    }
  }
  return <>{panels}</>;
}

function SeamLines({ x, y, w, h, cols, rows }: {
  x: number; y: number; w: number; h: number;
  cols: number; rows: number;
}) {
  const pw = w / cols;
  const ph = h / rows;
  const lines = [];
  for (let c = 1; c < cols; c++)
    lines.push(<line key={`v${c}`} x1={x + c * pw} y1={y} x2={x + c * pw} y2={y + h} stroke={C.seamDark} strokeWidth={1} />);
  for (let r = 1; r < rows; r++)
    lines.push(<line key={`h${r}`} x1={x} y1={y + r * ph} x2={x + w} y2={y + r * ph} stroke={C.seamDark} strokeWidth={1} />);
  return <>{lines}</>;
}

/** Animated light strip with running dashes */
function LightStrip({ x1, y1, x2, y2, color, t, speed = 0.4, opacity = 0.5, dash = '40 60' }: {
  x1: number; y1: number; x2: number; y2: number;
  color: string; t: number; speed?: number; opacity?: number; dash?: string;
}) {
  const offset = (t * speed * 80) % 100;
  return (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={4} opacity={opacity * 0.15} />
      <line x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={color} strokeWidth={1.5}
        strokeDasharray={dash}
        strokeDashoffset={-offset}
        opacity={opacity}
      />
    </>
  );
}

function PCBTraces({ x, y, w, h, seed = 0, color = C.cyanDim }: {
  x: number; y: number; w: number; h: number; seed?: number; color?: string;
}) {
  const traces = [];
  const count = Math.floor(w / 60);
  for (let i = 0; i < count; i++) {
    const s  = seededRand(seed + i * 7);
    const s2 = seededRand(seed + i * 7 + 1);
    const s3 = seededRand(seed + i * 7 + 2);
    const tx = x + s * w;
    const ty = y + s2 * h;
    const len = 40 + s3 * 80;
    const horiz = seededRand(seed + i * 7 + 3) > 0.5;
    const mx = horiz ? tx + len : tx;
    const my = horiz ? ty : ty + len;
    traces.push(<path key={i} d={`M${tx},${ty} L${mx},${my}`} stroke={color} strokeWidth={0.8} fill="none" opacity={0.7} />);
    traces.push(<circle key={`d${i}`} cx={tx} cy={ty} r={1.5} fill={color} opacity={0.6} />);
  }
  return <>{traces}</>;
}

function ServiceHatch({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-14} y={-9} width={28} height={18} rx={2} fill={C.metal} stroke={C.metalHi} strokeWidth={0.8} />
      <rect x={-11} y={-6} width={22} height={12} rx={1} fill={C.vent} stroke={C.ventLine} strokeWidth={0.5} />
      <rect x={-4} y={-1.5} width={8} height={3} rx={1.5} fill={C.metalHi} />
      {[[-11,-6],[9,-6],[-11,4],[9,4]].map(([bx,by],i) => (
        <circle key={i} cx={bx} cy={by} r={1.2} fill={C.metalHi} opacity={0.7} />
      ))}
    </g>
  );
}

function VentGrille({ x, y, w = 50, h = 28 }: { x: number; y: number; w?: number; h?: number }) {
  const slats = Math.floor(h / 5);
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={0} y={0} width={w} height={h} rx={2} fill={C.vent} stroke={C.ventLine} strokeWidth={0.8} />
      {Array.from({ length: slats }).map((_, i) => (
        <rect key={i} x={2} y={2 + i * 5} width={w - 4} height={2} fill={C.ventLine} rx={0.5} />
      ))}
      {[[3,3],[w-3,3],[3,h-3],[w-3,h-3]].map(([sx,sy],i) => (
        <circle key={i} cx={sx} cy={sy} r={1.2} fill={C.metalHi} opacity={0.5} />
      ))}
    </g>
  );
}

function MetalInsert({ x, y, w, h, horizontal = true }: {
  x: number; y: number; w: number; h: number; horizontal?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={C.metal} stroke={C.metalHi} strokeWidth={0.6} />
      {horizontal
        ? Array.from({ length: Math.floor(h / 3) }).map((_, i) => (
            <line key={i} x1={x+2} y1={y+1.5+i*3} x2={x+w-2} y2={y+1.5+i*3} stroke={C.metalHi} strokeWidth={0.4} opacity={0.4} />
          ))
        : Array.from({ length: Math.floor(w / 3) }).map((_, i) => (
            <line key={i} x1={x+1.5+i*3} y1={y+2} x2={x+1.5+i*3} y2={y+h-2} stroke={C.metalHi} strokeWidth={0.4} opacity={0.4} />
          ))
      }
    </g>
  );
}

function TechCorner({ x, y, size = 20, flip = false }: {
  x: number; y: number; size?: number; flip?: boolean;
}) {
  const s = flip ? -1 : 1;
  return (
    <g transform={`translate(${x},${y}) scale(${s},1)`}>
      <path d={`M0,0 L${size},0 L${size},${size*0.3}`} stroke={C.cyan} strokeWidth={1} fill="none" opacity={0.5} />
      <path d={`M0,0 L0,${size} L${size*0.3},${size}`} stroke={C.cyan} strokeWidth={1} fill="none" opacity={0.5} />
      <circle cx={0} cy={0} r={2} fill={C.cyan} opacity={0.6} />
    </g>
  );
}

function TechHexPattern({ x, y, w, h, color = C.cyanFaint }: {
  x: number; y: number; w: number; h: number; color?: string;
}) {
  const size = 22;
  const cols = Math.ceil(w / (size * 1.5)) + 1;
  const rows = Math.ceil(h / (size * 0.87)) + 1;
  const hexes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hx = x + c * size * 1.5;
      const hy = y + r * size * 0.87 + (c % 2) * size * 0.435;
      if (hx > x + w || hy > y + h) continue;
      const pts = Array.from({ length: 6 }).map((_, i) => {
        const a = (i * 60 - 30) * Math.PI / 180;
        return `${hx + size * 0.45 * Math.cos(a)},${hy + size * 0.45 * Math.sin(a)}`;
      }).join(' ');
      hexes.push(<polygon key={`${r}-${c}`} points={pts} fill="none" stroke={color} strokeWidth={0.5} opacity={0.7} />);
    }
  }
  return <>{hexes}</>;
}

// ─── Room floor ───────────────────────────────────────────────────────────────

function RoomFloor({ room, t }: { room: Room; t: number }) {
  const { x, y, width: w, height: h, id } = room;
  const isServer  = id === 'server';
  const isFinance = id === 'finance';
  const isMobile  = id === 'mobile';
  const isCenter  = id === 'center';
  const isAlert   = room.isCompromised;

  const cols = isCenter ? 8 : isServer ? 7 : 5;
  const rows = isCenter ? 5 : 4;

  const accent = isServer ? C.neon
    : isMobile  ? '#7c3aed'
    : isFinance ? '#22c55e'
    : C.cyan;

  const glowId = `rg_${id}`;

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={C.base} />
      <PanelGrid x={x} y={y} w={w} h={h} cols={cols} rows={rows} variant={x + y} />
      <SeamLines x={x} y={y} w={w} h={h} cols={cols} rows={rows} />

      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="60%">
          <stop offset="0%"   stopColor={accent} stopOpacity={isAlert ? 0.07 : 0.05} />
          <stop offset="100%" stopColor={accent} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${glowId})`} />

      {isAlert && <rect x={x} y={y} width={w} height={h} fill={C.alertFaint} />}

      {/* Perimeter accent */}
      <rect x={x+4} y={y+4} width={w-8} height={h-8} fill="none" stroke={accent} strokeWidth={0.6} opacity={0.22} rx={2} />

      {/* Corner ornaments */}
      <TechCorner x={x+8}   y={y+8}   size={18} />
      <TechCorner x={x+w-8} y={y+8}   size={18} flip />
      <TechCorner x={x+8}   y={y+h-8} size={18} />
      <TechCorner x={x+w-8} y={y+h-8} size={18} flip />

      {/* PCB traces */}
      <PCBTraces x={x+10}       y={y+50}       w={w*0.3} h={h*0.3} seed={x*3+y}       color={`${accent}28`} />
      <PCBTraces x={x+w*0.65}   y={y+h*0.55}   w={w*0.3} h={h*0.35} seed={x+y*2+99}   color={`${accent}22`} />

      {/* Metal inserts */}
      <MetalInsert x={x+20}     y={y+h-18} w={w*0.25} h={8} />
      <MetalInsert x={x+w*0.6}  y={y+h-18} w={w*0.2}  h={8} />
      <MetalInsert x={x+8}      y={y+h*0.4} w={8} h={h*0.2} horizontal={false} />

      {/* Service hatches */}
      <ServiceHatch x={x+w*0.15} y={y+h*0.75} />
      {w > 600 && <ServiceHatch x={x+w*0.78} y={y+h*0.72} />}

      {/* Vent grilles */}
      <VentGrille x={x+w*0.35} y={y+h-36} w={60} h={24} />
      {isServer && <VentGrille x={x+w*0.6} y={y+h-36} w={80} h={24} />}
      {isCenter && <VentGrille x={x+w*0.15} y={y+h-36} w={70} h={24} />}

      {/* Hex patterns */}
      {isCenter && <TechHexPattern x={x+w*0.3} y={y+h*0.35} w={w*0.4} h={h*0.5} color={`${C.cyan}18`} />}
      {isServer && <TechHexPattern x={x+20}    y={y+60}     w={w*0.35} h={h*0.5} color={`${C.neon}14`} />}

      {/* Animated light lines */}
      <LightStrip x1={x+20} y1={y+h*0.5} x2={x+w-20} y2={y+h*0.5} color={accent} t={t} speed={0.35} opacity={0.45} dash="50 80" />
      {isCenter && <LightStrip x1={x+20} y1={y+h*0.75} x2={x+w-20} y2={y+h*0.75} color={C.blue} t={t} speed={0.22} opacity={0.3} dash="30 120" />}

      {/* Terminal glow spots */}
      {id !== 'center' && [0.25, 0.5, 0.75].map((frac, i) => {
        const gid = `tglow_${id}_${i}`;
        return (
          <g key={i}>
            <defs>
              <radialGradient id={gid} cx="50%" cy="50%" r="50%">
                <stop offset="0%"   stopColor={accent} stopOpacity={0.15} />
                <stop offset="100%" stopColor={accent} stopOpacity={0} />
              </radialGradient>
            </defs>
            <ellipse cx={x+w*frac} cy={y+h-70} rx={55} ry={40} fill={`url(#${gid})`} />
          </g>
        );
      })}

      {/* Center terminal glow */}
      {id === 'center' && (() => {
        const gid = `tglow_center`;
        return (
          <g>
            <defs>
              <radialGradient id={gid} cx="50%" cy="50%" r="50%">
                <stop offset="0%"   stopColor={C.cyan} stopOpacity={0.18} />
                <stop offset="100%" stopColor={C.cyan} stopOpacity={0} />
              </radialGradient>
            </defs>
            <ellipse cx={x+w/2} cy={y+h/2} rx={120} ry={80} fill={`url(#${gid})`} />
          </g>
        );
      })()}

      {/* Alert accent lines */}
      {isAlert && (
        <>
          <line x1={x+10} y1={y+10}   x2={x+w-10} y2={y+10}   stroke={C.alert} strokeWidth={1.5} opacity={0.4} />
          <line x1={x+10} y1={y+h-10} x2={x+w-10} y2={y+h-10} stroke={C.alert} strokeWidth={1.5} opacity={0.4} />
        </>
      )}
    </g>
  );
}

// ─── Corridor floor ───────────────────────────────────────────────────────────

function CorridorFloor({ cor, t }: { cor: Corridor; t: number }) {
  const { x, y, width: w, height: h } = cor;
  const isHoriz = w > h;
  const long  = isHoriz ? w : h;
  const short = isHoriz ? h : w;
  const segs  = Math.ceil(long / 80);

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={C.graphite} />

      {/* Panel segments */}
      {Array.from({ length: segs }).map((_, i) => {
        const v    = seededRand(i * 17 + x + y);
        const fill = v < 0.4 ? C.panel1 : v < 0.75 ? C.panel2 : C.panel3;
        const px   = isHoriz ? x + i * 80 : x;
        const py   = isHoriz ? y : y + i * 80;
        const pw   = isHoriz ? Math.min(80, x + w - px) : w;
        const ph   = isHoriz ? h : Math.min(80, y + h - py);
        return <rect key={i} x={px+0.5} y={py+0.5} width={pw-1} height={ph-1} fill={fill} rx={1} />;
      })}

      {/* Cross seams */}
      {Array.from({ length: segs - 1 }).map((_, i) => {
        const sx = isHoriz ? x + (i+1)*80 : x;
        const sy = isHoriz ? y : y + (i+1)*80;
        return <line key={i} x1={sx} y1={sy} x2={isHoriz ? sx : x+w} y2={isHoriz ? y+h : sy} stroke={C.seamDark} strokeWidth={1} />;
      })}

      {/* Edge metal strips */}
      {isHoriz ? (
        <><MetalInsert x={x} y={y}     w={w} h={4} /><MetalInsert x={x} y={y+h-4} w={w} h={4} /></>
      ) : (
        <><MetalInsert x={x}     y={y} w={4} h={h} horizontal={false} /><MetalInsert x={x+w-4} y={y} w={4} h={h} horizontal={false} /></>
      )}

      {/* Animated running lights along corridors */}
      {isHoriz ? (
        <>
          <line x1={x} y1={y+h/2} x2={x+w} y2={y+h/2} stroke={C.seamDark} strokeWidth={1} />
          <LightStrip x1={x} y1={y+h/2} x2={x+w} y2={y+h/2} color={C.cyan} t={t} speed={0.7} opacity={0.5} dash="28 42" />
          <LightStrip x1={x+w} y1={y+h/2} x2={x} y2={y+h/2} color={C.blue} t={t} speed={0.4} opacity={0.18} dash="60 200" />
          <line x1={x} y1={y+6}   x2={x+w} y2={y+6}   stroke={C.cyanDim} strokeWidth={1} opacity={0.6} />
          <line x1={x} y1={y+h-6} x2={x+w} y2={y+h-6} stroke={C.cyanDim} strokeWidth={1} opacity={0.6} />
        </>
      ) : (
        <>
          <line x1={x+w/2} y1={y} x2={x+w/2} y2={y+h} stroke={C.seamDark} strokeWidth={1} />
          <LightStrip x1={x+w/2} y1={y} x2={x+w/2} y2={y+h} color={C.cyan} t={t} speed={0.7} opacity={0.5} dash="28 42" />
          <LightStrip x1={x+w/2} y1={y+h} x2={x+w/2} y2={y} color={C.blue} t={t} speed={0.4} opacity={0.18} dash="60 200" />
          <line x1={x+6}   y1={y} x2={x+6}   y2={y+h} stroke={C.cyanDim} strokeWidth={1} opacity={0.6} />
          <line x1={x+w-6} y1={y} x2={x+w-6} y2={y+h} stroke={C.cyanDim} strokeWidth={1} opacity={0.6} />
        </>
      )}

      {/* PCB traces */}
      <PCBTraces
        x={isHoriz ? x+10 : x+4}
        y={isHoriz ? y+4  : y+10}
        w={isHoriz ? Math.min(w*0.4, 200) : short-8}
        h={isHoriz ? short-8 : Math.min(h*0.4, 200)}
        seed={x*2+y*3}
        color={C.cyanDim}
      />

      {/* Vent grilles */}
      {long > 300 && Array.from({ length: Math.floor(long / 200) }).map((_, i) => {
        const pos = 100 + i * 200;
        const vx  = isHoriz ? x + pos : x + (short - 40) / 2;
        const vy  = isHoriz ? y + (short - 20) / 2 : y + pos;
        return <VentGrille key={i} x={vx} y={vy} w={isHoriz ? 40 : short-8} h={isHoriz ? short-8 : 20} />;
      })}
    </g>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function TechFloor({ rooms, corridors, t }: Props) {
  void t; // passed down to sub-components via closure if needed
  return (
    <g>
      <rect x={0} y={0} width={3600} height={2400} fill="#05080e" />
      <defs>
        <pattern id="macrogrid" width={200} height={200} patternUnits="userSpaceOnUse">
          <rect width={200} height={200} fill="none" stroke="#0d1624" strokeWidth={0.5} />
        </pattern>
        <pattern id="microgrid" width={40} height={40} patternUnits="userSpaceOnUse">
          <rect width={40} height={40} fill="none" stroke="#0a1220" strokeWidth={0.3} />
        </pattern>
      </defs>
      <rect x={0} y={0} width={3600} height={2400} fill="url(#macrogrid)" />
      <rect x={0} y={0} width={3600} height={2400} fill="url(#microgrid)" />

      {corridors.map(cor => <CorridorFloor key={cor.id} cor={cor} t={t} />)}
      {rooms.map(room => <RoomFloor key={room.id} room={room} t={t} />)}
    </g>
  );
}
