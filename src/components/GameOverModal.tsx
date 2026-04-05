
import { motion } from 'framer-motion';
import type { GameState } from '../types/game';

interface Props {
  gs: GameState;
  onRestart: () => void;
}

export default function GameOverModal({ gs, onRestart }: Props) {
  const won = gs.gamePhase === 'won';
  const impostor = gs.bots.find(b => b.id === gs.impostorId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: 'fixed', inset: 0,
        background: won ? 'rgba(0,20,10,0.95)' : 'rgba(20,0,0,0.95)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 200, fontFamily: 'monospace'
      }}
    >
      <motion.div
        initial={{ scale: 0.5, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        style={{
          background: won ? 'rgba(0,30,15,0.98)' : 'rgba(30,5,5,0.98)',
          border: `3px solid ${won ? '#22c55e' : '#ef4444'}`,
          borderRadius: 20, padding: '48px 56px', textAlign: 'center',
          maxWidth: 480, width: '90%',
          boxShadow: `0 0 80px ${won ? '#22c55e' : '#ef4444'}44`
        }}
      >
        {/* Icon */}
        <motion.div
          animate={{ rotate: won ? [0, 10, -10, 5, -5, 0] : [0, -5, 5, -3, 3, 0] }}
          transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
          style={{ fontSize: 72, marginBottom: 16 }}
        >
          {won ? '🏆' : '💀'}
        </motion.div>

        {/* Title */}
        <motion.div
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            fontSize: 36, fontWeight: 'bold',
            color: won ? '#22c55e' : '#ef4444',
            letterSpacing: 4, marginBottom: 12
          }}
        >
          {won ? 'ПОБЕДА!' : 'ПОРАЖЕНИЕ'}
        </motion.div>

        {/* Status */}
        <div style={{ color: '#ffffff80', fontSize: 13, marginBottom: 8 }}>
          {won
            ? '✓ Импостер успешно разоблачён!'
            : gs.lostReason || 'Система безопасности скомпрометирована'
          }
        </div>

        {/* System status */}
        <div style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 10, padding: '14px 20px', margin: '20px 0',
          textAlign: 'left'
        }}>
          <div style={{ color: '#06b6d4', fontSize: 11, marginBottom: 8, letterSpacing: 2 }}>СТАТУС СИСТЕМЫ</div>
          <div style={{ color: '#ffffff80', fontSize: 12 }}>
            Безопасность: <span style={{ color: gs.securityLevel > 30 ? '#22c55e' : '#ef4444' }}>
              {Math.round(gs.securityLevel)}%
            </span>
          </div>
          <div style={{ color: '#ffffff80', fontSize: 12, marginTop: 4 }}>
            Заданий выполнено: <span style={{ color: '#22c55e' }}>
              {gs.tasksCompleted}/{gs.totalTasks}
            </span>
          </div>
          {impostor && (
            <div style={{ color: '#ffffff80', fontSize: 12, marginTop: 4 }}>
              Импостер: <span style={{ color: impostor.color, fontWeight: 'bold' }}>{impostor.name}</span>
            </div>
          )}
        </div>

        {/* Restart */}
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: `0 0 30px ${won ? '#22c55e' : '#ef4444'}66` }}
          whileTap={{ scale: 0.95 }}
          onClick={onRestart}
          style={{
            width: '100%', padding: '14px',
            background: won ? '#22c55e22' : '#ef444422',
            border: `2px solid ${won ? '#22c55e' : '#ef4444'}`,
            borderRadius: 12, color: won ? '#22c55e' : '#ef4444',
            fontSize: 16, fontWeight: 'bold', cursor: 'pointer',
            fontFamily: 'monospace', letterSpacing: 2
          }}
        >
          ▶ ИГРАТЬ СНОВА
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
