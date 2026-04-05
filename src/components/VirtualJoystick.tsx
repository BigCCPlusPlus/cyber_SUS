import { useRef, useEffect, useCallback } from 'react';

interface Keys {
  w: boolean; a: boolean; s: boolean; d: boolean;
  ArrowUp: boolean; ArrowLeft: boolean; ArrowDown: boolean; ArrowRight: boolean;
  e: boolean;
}

interface Props {
  keysRef: React.MutableRefObject<Keys>;
}

const DEAD_ZONE   = 12;   // px — ignore tiny movements
const BASE_RADIUS = 56;   // outer ring radius
const KNOB_RADIUS = 24;   // inner knob radius

export default function VirtualJoystick({ keysRef }: Props) {
  const baseRef  = useRef<HTMLDivElement>(null);
  const knobRef  = useRef<HTMLDivElement>(null);
  const touchId  = useRef<number | null>(null);
  const originRef = useRef({ x: 0, y: 0 });

  const clearKeys = useCallback(() => {
    const k = keysRef.current;
    k.w = k.a = k.s = k.d = false;
    k.ArrowUp = k.ArrowLeft = k.ArrowDown = k.ArrowRight = false;
  }, [keysRef]);

  const applyDirection = useCallback((dx: number, dy: number) => {
    const k   = keysRef.current;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < DEAD_ZONE) { clearKeys(); return; }

    // Clamp knob visually
    const clamp = Math.min(len, BASE_RADIUS);
    const nx = (dx / len) * clamp;
    const ny = (dy / len) * clamp;
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(calc(-50% + ${nx}px), calc(-50% + ${ny}px))`;
    }

    // Set directional keys based on angle + magnitude
    const angle = Math.atan2(dy, dx) * 180 / Math.PI; // -180..180
    k.w = k.ArrowUp    = angle < -45 && angle > -135;
    k.s = k.ArrowDown  = angle > 45  && angle < 135;
    k.a = k.ArrowLeft  = angle > 135 || angle < -135;
    k.d = k.ArrowRight = angle > -45 && angle < 45;
  }, [keysRef, clearKeys]);

  const resetKnob = useCallback(() => {
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate(-50%, -50%)';
    }
    clearKeys();
  }, [clearKeys]);

  useEffect(() => {
    const base = baseRef.current;
    if (!base) return;

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      if (touchId.current !== null) return;
      const touch = e.changedTouches[0];
      touchId.current = touch.identifier;
      const rect = base.getBoundingClientRect();
      originRef.current = {
        x: rect.left + rect.width  / 2,
        y: rect.top  + rect.height / 2,
      };
      applyDirection(touch.clientX - originRef.current.x, touch.clientY - originRef.current.y);
    };

    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const touch = Array.from(e.changedTouches).find(t => t.identifier === touchId.current);
      if (!touch) return;
      applyDirection(touch.clientX - originRef.current.x, touch.clientY - originRef.current.y);
    };

    const onTouchEnd = (e: TouchEvent) => {
      const touch = Array.from(e.changedTouches).find(t => t.identifier === touchId.current);
      if (!touch) return;
      touchId.current = null;
      resetKnob();
    };

    base.addEventListener('touchstart', onTouchStart, { passive: false });
    base.addEventListener('touchmove',  onTouchMove,  { passive: false });
    base.addEventListener('touchend',   onTouchEnd,   { passive: false });
    base.addEventListener('touchcancel',onTouchEnd,   { passive: false });
    return () => {
      base.removeEventListener('touchstart', onTouchStart);
      base.removeEventListener('touchmove',  onTouchMove);
      base.removeEventListener('touchend',   onTouchEnd);
      base.removeEventListener('touchcancel',onTouchEnd);
    };
  }, [applyDirection, resetKnob]);

  return (
    <div style={{
      position: 'absolute',
      bottom: 28,
      left: 28,
      zIndex: 60,
      userSelect: 'none',
      touchAction: 'none',
      pointerEvents: 'auto',
    }}>
      {/* Outer ring */}
      <div
        ref={baseRef}
        style={{
          width:  BASE_RADIUS * 2,
          height: BASE_RADIUS * 2,
          borderRadius: '50%',
          background: 'rgba(6,182,212,0.08)',
          border: '2px solid rgba(6,182,212,0.35)',
          position: 'relative',
          boxShadow: '0 0 24px rgba(6,182,212,0.15)',
        }}
      >
        {/* Direction arrows */}
        {[['↑','50%','6px'],['↓','50%','auto'],['←','6px','50%'],['→','auto','50%']].map(([arrow, l, t], i) => (
          <span key={i} style={{
            position: 'absolute',
            left: l === 'auto' ? undefined : l,
            right: l === 'auto' ? '6px' : undefined,
            top: t === 'auto' ? undefined : t,
            bottom: t === 'auto' ? '6px' : undefined,
            transform: 'translate(-50%,-50%)',
            color: 'rgba(6,182,212,0.4)',
            fontSize: 11,
            fontFamily: 'monospace',
            pointerEvents: 'none',
            lineHeight: 1,
          }}>{arrow}</span>
        ))}

        {/* Inner knob */}
        <div
          ref={knobRef}
          style={{
            position: 'absolute',
            top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width:  KNOB_RADIUS * 2,
            height: KNOB_RADIUS * 2,
            borderRadius: '50%',
            background: 'rgba(6,182,212,0.25)',
            border: '2px solid rgba(6,182,212,0.7)',
            boxShadow: '0 0 12px rgba(6,182,212,0.4)',
            transition: 'transform 0.05s linear',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
}
