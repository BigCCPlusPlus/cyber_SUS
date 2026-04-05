import { motion, AnimatePresence } from 'framer-motion';
import { Shield, CheckSquare, AlertTriangle } from 'lucide-react';
import type { GameState } from '../types/game';
import MiniMap from './MiniMap';

interface Props {
  gs: GameState;
  isMobile?: boolean;
}

export default function GameUI({ gs, isMobile }: Props) {
  const {
    securityLevel, tasksCompleted, totalTasks,
    activeSabotage, incidents, compromisedCount, message,
  } = gs;

  const t         = Date.now() / 1000;
  const secColor  = securityLevel > 60 ? '#22c55e' : securityLevel > 30 ? '#f59e0b' : '#ef4444';
  const timeLeft  = activeSabotage ? Math.ceil(activeSabotage.timeLeft / 1000) : 0;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', fontFamily: 'monospace' }}>

      {/* ── Top Left — Security ── */}
      <div style={{
        position: 'absolute', top: 12, left: 12,
        background: 'rgba(6,10,16,0.92)', border: '1px solid #1e3a5f',
        borderRadius: 12,
        padding: isMobile ? '8px 12px' : '12px 16px',
        minWidth: isMobile ? 130 : 190,
        backdropFilter: 'blur(8px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Shield size={16} color={secColor} />
          <span style={{ color: '#06b6d4', fontSize: 10, letterSpacing: 2 }}>БЕЗОПАСНОСТЬ</span>
        </div>
        <div style={{ color: secColor, fontSize: isMobile ? 20 : 26, fontWeight: 'bold', lineHeight: 1 }}>
          {Math.round(securityLevel)}%
        </div>
        <div style={{ marginTop: 7, background: '#0f1a2e', borderRadius: 4, height: 5, overflow: 'hidden' }}>
          <motion.div
            style={{ height: '100%', background: secColor, borderRadius: 4 }}
            animate={{ width: `${securityLevel}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>
        {compromisedCount > 0 && (
          <div style={{ marginTop: 7, color: '#f59e0b', fontSize: 9, letterSpacing: 0.5 }}>
            ⚠ Скомпрометировано: {compromisedCount} комнат
          </div>
        )}
      </div>

      {/* ── Top Right — Tasks ── */}
      <div style={{
        position: 'absolute', top: 12, right: 12,
        background: 'rgba(6,10,16,0.92)', border: '1px solid #1e3a5f',
        borderRadius: 12,
        padding: isMobile ? '8px 12px' : '12px 16px',
        minWidth: isMobile ? 140 : 220,
        backdropFilter: 'blur(8px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <CheckSquare size={16} color="#22c55e" />
          <span style={{ color: '#06b6d4', fontSize: 10, letterSpacing: 2 }}>ЗАДАНИЯ</span>
          <span style={{ marginLeft: 'auto', color: '#22c55e', fontSize: 13, fontWeight: 'bold' }}>
            {tasksCompleted} / {totalTasks}
          </span>
        </div>
        <div style={{ marginBottom: 8, background: '#0f1a2e', borderRadius: 4, height: 4, overflow: 'hidden' }}>
          <motion.div
            style={{ height: '100%', background: '#22c55e', borderRadius: 4 }}
            animate={{ width: `${totalTasks > 0 ? (tasksCompleted / totalTasks) * 100 : 0}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>
        {/* Room-by-room grid — hidden on mobile to save space */}
        {!isMobile && <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
          {gs.rooms.filter(r => r.id !== 'center').map(room => {
            const done  = room.tasks.filter(t => t.completed).length;
            const total = room.tasks.length;
            const allDone = done === total;
            const comp    = room.isCompromised;
            return (
              <div key={room.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '3px 6px', borderRadius: 5,
                background: allDone ? 'rgba(34,197,94,0.08)' : comp ? 'rgba(245,158,11,0.08)' : '#0a1422',
                border: `1px solid ${allDone ? '#22c55e33' : comp ? '#f59e0b44' : '#1e3a5f'}`,
              }}>
                <span style={{
                  fontSize: 9, color: allDone ? '#22c55e' : comp ? '#f59e0b' : '#ffffff60',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 72,
                }}>
                  {room.name.split(' ')[0]}
                </span>
                <span style={{
                  fontSize: 9, fontWeight: 'bold', flexShrink: 0, marginLeft: 4,
                  color: allDone ? '#22c55e' : comp ? '#f59e0b' : '#ffffff50',
                }}>
                  {done}/{total}
                </span>
              </div>
            );
          })}
        </div>}
      </div>

      {/* ── Center Top — Sabotage Alert ── */}
      <AnimatePresence>
        {activeSabotage && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            style={{
              position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(50,0,0,0.97)', border: '2px solid #ef4444',
              borderRadius: 12, padding: '10px 20px', textAlign: 'center',
              backdropFilter: 'blur(10px)', minWidth: 260,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
                <AlertTriangle size={16} color="#ef4444" />
              </motion.div>
              <span style={{ color: '#ef4444', fontSize: 11, fontWeight: 'bold', letterSpacing: 1 }}>САБОТАЖ!</span>
            </div>
            <div style={{ color: '#ffffff', fontSize: 13, fontWeight: 'bold', marginTop: 4 }}>
              {activeSabotage.sabotage.title}
            </div>
            <div style={{ color: '#ffffff70', fontSize: 10, marginTop: 2 }}>
              📍 {activeSabotage.roomName}
            </div>
            {/* Step progress */}
            <div style={{ display: 'flex', gap: 4, justifyContent: 'center', marginTop: 6 }}>
              {activeSabotage.sabotage.steps.map((_, i) => (
                <div key={i} style={{
                  width: 18, height: 3, borderRadius: 2,
                  background: i < activeSabotage.stepsCompleted ? '#22c55e'
                    : i === activeSabotage.currentStep ? '#ef444488'
                    : '#1e3a5f',
                }} />
              ))}
            </div>
            <motion.div
              style={{
                marginTop: 6, fontSize: 20, fontWeight: 'bold',
                color: timeLeft <= 10 ? '#ef4444' : '#f59e0b',
              }}
              animate={timeLeft <= 10 ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              {timeLeft}с
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Right side — Incidents ── */}
      <div style={{
        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
        display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 230,
      }}>
        <AnimatePresence>
          {incidents.slice(0, 3).map(inc => (
            <motion.div
              key={inc.id}
              initial={{ x: 260, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 260, opacity: 0 }}
              style={{
                background: 'rgba(50,15,0,0.96)', border: '1px solid #ef4444',
                borderRadius: 8, padding: '8px 12px', backdropFilter: 'blur(8px)',
              }}
            >
              <div style={{ color: '#ef4444', fontSize: 10, fontWeight: 'bold' }}>⚠ ИНЦИДЕНТ</div>
              <div style={{ color: '#ffffff', fontSize: 10, marginTop: 3 }}>{inc.message}</div>
              <div style={{ color: '#ffffff50', fontSize: 9, marginTop: 2 }}>📍 {inc.roomName}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* ── Bottom Left — Controls (PC only) ── */}
      {!isMobile && (
        <div style={{
          position: 'absolute', bottom: 12, left: 12,
          background: 'rgba(6,10,16,0.88)', border: '1px solid #1e3a5f',
          borderRadius: 10, padding: '9px 13px',
          backdropFilter: 'blur(8px)',
        }}>
          <div style={{ color: '#06b6d4', fontSize: 9, marginBottom: 5, letterSpacing: 2 }}>УПРАВЛЕНИЕ</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 3, textAlign: 'center' }}>
            <div />
            <Key label="W" />
            <div />
            <Key label="A" />
            <Key label="S" />
            <Key label="D" />
          </div>
          <div style={{ marginTop: 4, display: 'flex', gap: 4, alignItems: 'center' }}>
            <Key label="E" />
            <span style={{ color: '#ffffff50', fontSize: 9 }}>взаимодействие</span>
          </div>
          <div style={{ marginTop: 5, color: '#f59e0b80', fontSize: 9 }}>
            ⚖ Обвинение — в Центре управления
          </div>
        </div>
      )}
      {/* Mobile hint */}
      {isMobile && (
        <div style={{
          position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
          color: '#f59e0b60', fontSize: 9, fontFamily: 'monospace', textAlign: 'center', pointerEvents: 'none',
        }}>
          ⚖ Обвинение — в Центре управления
        </div>
      )}

      {/* ── Bottom Right — MiniMap ── */}
      <MiniMap gs={gs} t={t} />

      {/* ── Center Bottom — Message ── */}
      <AnimatePresence>
        {message && (
          <motion.div
            key={message.text}
            initial={{ y: 40, opacity: 0 }}
            animate={message.type === 'error'
              ? { y: 0, opacity: 1, x: [0, -8, 8, -6, 6, 0] }
              : { y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute', bottom: 60, left: '50%', transform: 'translateX(-50%)',
              background: message.type === 'success' ? 'rgba(0,35,18,0.97)' : 'rgba(55,0,0,0.97)',
              border: `2px solid ${message.type === 'success' ? '#22c55e' : '#ef4444'}`,
              borderRadius: 10, padding: '10px 24px', textAlign: 'center',
              color: message.type === 'success' ? '#22c55e' : '#ef4444',
              fontSize: 13, fontWeight: 'bold',
              backdropFilter: 'blur(8px)', whiteSpace: 'nowrap',
            }}
          >
            {message.type === 'success' ? '✓ ' : '✗ '}{message.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Key({ label }: { label: string }) {
  return (
    <div style={{
      background: '#0f1a2e', border: '1px solid #1e3a5f',
      borderRadius: 4, padding: '3px 6px',
      color: '#06b6d4', fontSize: 10, fontWeight: 'bold',
      minWidth: 22, textAlign: 'center',
    }}>
      {label}
    </div>
  );
}
