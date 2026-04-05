
import { motion } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';
import type { Bot } from '../types/game';

interface Props {
  bots: Bot[];
  onAccuse: (botId: string) => void;
  onClose: () => void;
}

export default function AccusationModal({ bots, onAccuse, onClose }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 100, fontFamily: 'monospace'
      }}
    >
      <motion.div
        initial={{ scale: 0.8, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        style={{
          background: 'rgba(20,10,5,0.98)',
          border: '2px solid #f59e0b',
          borderRadius: 16, padding: 32, maxWidth: 480, width: '90%',
          boxShadow: '0 0 40px #f59e0b44'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <AlertTriangle size={22} color="#f59e0b" />
          <span style={{ color: '#f59e0b', fontSize: 14, fontWeight: 'bold', letterSpacing: 2 }}>ОБВИНЕНИЕ</span>
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff60' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{
          background: 'rgba(60,30,0,0.5)', border: '1px solid #f59e0b44',
          borderRadius: 8, padding: '10px 14px', marginBottom: 20,
          color: '#f59e0b', fontSize: 12
        }}>
          ⚠ Внимание! Неверное обвинение приведёт к поражению.
          Наблюдайте за поведением сотрудников и выбирайте осторожно.
        </div>

        <div style={{ color: '#ffffff80', fontSize: 11, marginBottom: 16 }}>Кто является импостером?</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {bots.map(bot => (
            <motion.button
              key={bot.id}
              whileHover={{ scale: 1.05, boxShadow: `0 0 20px ${bot.color}66` }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onAccuse(bot.id)}
              style={{
                background: `${bot.color}22`,
                border: `2px solid ${bot.color}66`,
                borderRadius: 12, padding: '16px 12px',
                cursor: 'pointer', display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: 8
              }}
            >
              {/* Mini character avatar */}
              <svg width={40} height={50}>
                <ellipse cx={20} cy={28} rx={14} ry={18} fill={bot.color} />
                <ellipse cx={25} cy={22} rx={8} ry={6} fill="#a0e0ff" opacity={0.85} />
                <rect x={3} y={22} width={8} height={12} rx={3} fill={bot.color} opacity={0.8} />
              </svg>
              <span style={{ color: '#ffffff', fontSize: 13, fontWeight: 'bold' }}>{bot.name}</span>
            </motion.button>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          onClick={onClose}
          style={{
            marginTop: 20, width: '100%', padding: '10px',
            background: 'transparent', border: '1px solid #ffffff30',
            borderRadius: 8, color: '#ffffff60', cursor: 'pointer',
            fontFamily: 'monospace', fontSize: 12
          }}
        >
          Отмена
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
