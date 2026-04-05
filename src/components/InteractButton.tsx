import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

interface Keys {
  w: boolean; a: boolean; s: boolean; d: boolean;
  ArrowUp: boolean; ArrowLeft: boolean; ArrowDown: boolean; ArrowRight: boolean;
  e: boolean;
}

interface Props {
  keysRef: React.MutableRefObject<Keys>;
  hasSabotage: boolean;
  hasTask: boolean;
  inCenter: boolean;
}

export default function InteractButton({ keysRef, hasSabotage, hasTask, inCenter }: Props) {
  const pressRef = useRef(false);

  const press = useCallback(() => {
    if (pressRef.current) return;
    pressRef.current = true;
    keysRef.current.e = true;
    // Release after one tick so the engine picks it up
    setTimeout(() => {
      keysRef.current.e = false;
      pressRef.current  = false;
    }, 120);
  }, [keysRef]);

  // Decide label + color
  const label  = hasSabotage ? '⚠ УСТРАНИТЬ' : inCenter ? '⚖ ОБВИНИТЬ' : hasTask ? '⚡ ЗАДАНИЕ' : '[E]';
  const color  = hasSabotage ? '#ef4444' : inCenter ? '#f59e0b' : hasTask ? '#22c55e' : '#06b6d4';
  const active = hasSabotage || hasTask || inCenter;

  return (
    <motion.button
      onTouchStart={e => { e.preventDefault(); press(); }}
      onPointerDown={e => { e.preventDefault(); press(); }}
      whileTap={{ scale: 0.88 }}
      style={{
        position: 'absolute',
        bottom: 28,
        right: 28,
        zIndex: 60,
        width: 76,
        height: 76,
        borderRadius: '50%',
        background: active ? `${color}22` : 'rgba(6,10,20,0.7)',
        border: `2px solid ${active ? color : 'rgba(6,182,212,0.3)'}`,
        color: active ? color : 'rgba(6,182,212,0.5)',
        fontSize: active ? 10 : 14,
        fontWeight: 'bold',
        fontFamily: 'monospace',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        lineHeight: 1.2,
        boxShadow: active ? `0 0 20px ${color}44` : '0 0 12px rgba(6,182,212,0.1)',
        touchAction: 'none',
        userSelect: 'none',
        pointerEvents: 'auto',
        padding: '4px',
      }}
    >
      {label}
    </motion.button>
  );
}
