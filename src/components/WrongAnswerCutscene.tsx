import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  taskTitle: string;
  wrongAnswer: string;
  correctAnswer: string;
  consequence: string;   // what went wrong
  lesson: string;        // what should have been done
  onDone: () => void;
}

// ── NES pixel astronaut (SVG, Among-Us meets 8-bit) ──────────────────────
function PixelAstronaut({ frame }: { frame: number }) {
  // breathing + leg bob animation frames
  const legOffset = frame % 2 === 0 ? 0 : 1;
  const bodyY = Math.sin(frame * 0.15) * 1.5;

  // NES palette
  const suit   = '#c8c8c8'; // light grey visor suit
  const dark   = '#484848'; // dark grey
  const visor  = '#3888f8'; // NES blue
  const visorH = '#78b8f8'; // visor highlight
  const red    = '#d82800'; // NES red – warning light
  const black  = '#000000';
  const white  = '#f8f8f8';
  const green  = '#00a800'; // NES green – status light
  const orange = '#fc7460'; // warning stripe

  const px = 3; // 1 pixel = 3px

  // Draw a filled rectangle in pixel-art style
  const R = (x: number, y: number, w: number, h: number, fill: string, key?: string) => (
    <rect key={key} x={x * px} y={(y + bodyY) * px} width={w * px} height={h * px} fill={fill} />
  );

  return (
    <svg
      width={28 * px} height={44 * px}
      style={{ imageRendering: 'pixelated', display: 'block' }}
      viewBox={`0 0 ${28 * px} ${44 * px}`}
    >
      {/* ── helmet ── */}
      {R(8,  1, 12, 1, dark)}   {/* top border */}
      {R(6,  2,  2, 1, dark)}   {/* left top */}
      {R(20, 2,  2, 1, dark)}   {/* right top */}
      {R(5,  3,  1, 8, dark)}   {/* left side */}
      {R(22, 3,  1, 8, dark)}   {/* right side */}
      {R(6,  2, 16, 1, suit)}   {/* top fill */}
      {R(6,  3, 16, 8, suit)}   {/* helmet fill */}
      {R(6, 11, 16, 1, dark)}   {/* bottom border */}

      {/* visor window */}
      {R(8,  3, 12, 7, visor)}
      {R(8,  3,  4, 2, visorH)}  {/* highlight */}
      {R(9,  3,  2, 1, white)}   {/* shine */}

      {/* ── neck ── */}
      {R(11, 12, 6, 2, dark)}
      {R(12, 12, 4, 2, suit)}

      {/* ── torso ── */}
      {R(5, 14, 18, 10, dark)}   {/* outline */}
      {R(6, 14, 16, 10, suit)}   {/* fill */}

      {/* chest panel */}
      {R(9, 16,  5, 4, dark)}
      {R(10,17,  3, 2, '#202060')}
      {/* status lights */}
      {R(10,17, 1, 1, green)}
      {R(12,17, 1, 1, red)}
      {R(10,18, 1, 1, red)}
      {R(12,18, 1, 1, green)}

      {/* warning stripes on torso */}
      {R(15, 16, 2, 6, orange)}
      {R(17, 16, 1, 6, dark)}
      {R(18, 16, 2, 6, orange)}

      {/* ── backpack ── */}
      {R(23, 14, 4, 9, dark)}
      {R(24, 15, 3, 7, '#606060')}
      {R(24, 17, 2, 1, red)}
      {R(24, 19, 2, 1, green)}

      {/* ── left arm ── */}
      {R(2, 15, 4, 7, dark)}
      {R(3, 15, 3, 7, suit)}
      {/* glove */}
      {R(2, 22, 4, 3, dark)}
      {R(3, 22, 3, 2, '#808080')}

      {/* ── right arm ── */}
      {/* (behind backpack, partially hidden) */}

      {/* ── legs ── */}
      {/* left leg */}
      {R(7, 24, 5, 7, dark)}
      {R(8, 24, 4, 7, suit)}
      {/* left boot */}
      {R(6, 31, 6, 3, dark)}
      {R(7, 31, 5, 2, '#484848')}
      {/* right leg */}
      {R(14, 24, 5, 7 - legOffset, dark)}
      {R(15, 24, 4, 7 - legOffset, suit)}
      {/* right boot */}
      {R(13, 31 - legOffset, 6, 3, dark)}
      {R(14, 31 - legOffset, 5, 2, '#484848')}

      {/* ── warning light blinking on helmet ── */}
      {frame % 4 < 2 && R(20, 2, 2, 2, red)}

      {/* ── scan line overlay (NES feel) ── */}
      {Array.from({ length: 15 }).map((_, i) => (
        <rect key={`sl${i}`} x={0} y={i * 9} width={28 * px} height={1}
          fill={black} opacity={0.08} />
      ))}
    </svg>
  );
}

// ── Typewriter hook ───────────────────────────────────────────────────────
function useTypewriter(text: string, speed = 28, startDelay = 0) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    let i = 0;
    const delay = setTimeout(() => {
      const id = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) { clearInterval(id); setDone(true); }
      }, speed);
      return () => clearInterval(id);
    }, startDelay);
    return () => clearTimeout(delay);
  }, [text, speed, startDelay]);

  return { displayed, done };
}

// ── CRT scanline overlay ──────────────────────────────────────────────────
function CRTOverlay() {
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10,
      background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.18) 2px, rgba(0,0,0,0.18) 4px)',
    }} />
  );
}

// ── Blinking cursor ───────────────────────────────────────────────────────
function Cursor({ visible }: { visible: boolean }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setOn(v => !v), 400);
    return () => clearInterval(id);
  }, []);
  if (!visible) return null;
  return <span style={{ color: '#f8f8f8', opacity: on ? 1 : 0 }}>█</span>;
}

// ── Main component ────────────────────────────────────────────────────────
export default function WrongAnswerCutscene({
  correctAnswer, consequence, lesson, onDone
}: Props) {
  const [frame, setFrame] = useState(0);
  const [phase, setPhase] = useState<'header' | 'consequence' | 'lesson' | 'done'>('header');
  const [canSkip, setCanSkip] = useState(false);

  // Astronaut animation
  useEffect(() => {
    const id = setInterval(() => setFrame(f => f + 1), 180);
    return () => clearInterval(id);
  }, []);

  // Allow skip after 1.5s
  useEffect(() => {
    const id = setTimeout(() => setCanSkip(true), 1500);
    return () => clearTimeout(id);
  }, []);

  const headerText  = `> ОШИБКА БЕЗОПАСНОСТИ`;
  const consText    = `ПОСЛЕДСТВИЯ:\n${consequence}`;
  const lessonText  = `КАК НАДО БЫЛО:\n${lesson}\n\n> ПРАВИЛЬНЫЙ ОТВЕТ:\n  ${correctAnswer}`;

  const { displayed: hDisp, done: hDone } = useTypewriter(headerText, 22, 200);
  const { displayed: cDisp, done: cDone } = useTypewriter(consText,   26, hDone ? 400 : 99999);
  const { displayed: lDisp, done: lDone } = useTypewriter(lessonText, 24, cDone ? 500 : 99999);

  // Advance phases
  useEffect(() => { if (hDone) setPhase('consequence'); }, [hDone]);
  useEffect(() => { if (cDone) setPhase('lesson'); }, [cDone]);
  useEffect(() => { if (lDone) setPhase('done'); }, [lDone]);

  const handleSkip = useCallback(() => {
    if (canSkip) onDone();
  }, [canSkip, onDone]);

  // NES-style font stack
  const nesFontStyle: React.CSSProperties = {
    fontFamily: '"Press Start 2P", "Courier New", monospace',
    imageRendering: 'pixelated',
  };

  return (
    <AnimatePresence>
      <motion.div
        key="cutscene"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        onClick={handleSkip}
        style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: '#000',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: canSkip ? 'pointer' : 'default',
          overflow: 'hidden',
        }}
      >
        <CRTOverlay />

        {/* ── Outer border – NES UI frame ── */}
        <div style={{
          position: 'relative', zIndex: 5,
          width: '92%', maxWidth: 820,
          border: '4px solid #f8f8f8',
          boxShadow: '0 0 0 8px #000, 0 0 0 12px #f8f8f8, 0 0 40px #f8f8f822',
          background: '#000',
          display: 'flex', flexDirection: 'column',
          padding: 0, overflow: 'hidden',
        }}>

          {/* Title bar */}
          <div style={{
            background: '#d82800', // NES red
            padding: '6px 16px',
            display: 'flex', alignItems: 'center', gap: 12,
            borderBottom: '3px solid #f8f8f8',
          }}>
            <span style={{ ...nesFontStyle, color: '#f8f8f8', fontSize: 9, letterSpacing: 2 }}>★ CYBERSUS</span>
            <span style={{ ...nesFontStyle, color: '#f8f800', fontSize: 9, marginLeft: 'auto', letterSpacing: 1 }}>!! НАРУШЕНИЕ ПРОТОКОЛА !!</span>
          </div>

          {/* Body */}
          <div style={{ display: 'flex', gap: 0, minHeight: 340 }}>

            {/* ── Left: astronaut panel ── */}
            <div style={{
              width: 180, flexShrink: 0,
              background: '#080818',
              borderRight: '3px solid #f8f8f8',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'flex-end',
              padding: '16px 0 8px',
              gap: 12,
            }}>
              {/* Status label */}
              <div style={{ ...nesFontStyle, color: '#d82800', fontSize: 7, letterSpacing: 1, textAlign: 'center', lineHeight: 2 }}>
                АГЕНТ\nСТАТУС
              </div>
              <div style={{
                ...nesFontStyle, color: '#f8f800', fontSize: 7,
                background: '#200000', border: '2px solid #d82800',
                padding: '4px 8px', letterSpacing: 1,
              }}>ОШИБКА</div>

              {/* Astronaut */}
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{ marginBottom: 8 }}
              >
                <PixelAstronaut frame={frame} />
              </motion.div>

              {/* HP bar style */}
              <div style={{ width: '80%' }}>
                <div style={{ ...nesFontStyle, color: '#f8f8f8', fontSize: 6, marginBottom: 4 }}>ЗАЩИТА</div>
                <div style={{ background: '#200000', border: '2px solid #f8f8f8', height: 10, width: '100%' }}>
                  <motion.div
                    initial={{ width: '100%' }}
                    animate={{ width: '25%' }}
                    transition={{ duration: 1.2, delay: 0.5 }}
                    style={{ height: '100%', background: '#d82800' }}
                  />
                </div>
              </div>

              {/* Blinking warning */}
              <motion.div
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                style={{ ...nesFontStyle, color: '#f8f800', fontSize: 7, letterSpacing: 1 }}
              >
                ▼ УГРОЗА ▼
              </motion.div>
            </div>

            {/* ── Right: text panel ── */}
            <div style={{
              flex: 1,
              background: '#000814',
              padding: '20px 24px',
              display: 'flex', flexDirection: 'column', gap: 16,
              overflowY: 'auto',
            }}>

              {/* Header block */}
              <div>
                <pre style={{
                  ...nesFontStyle,
                  color: '#d82800',
                  fontSize: 8,
                  lineHeight: 2.2,
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}>{hDisp}<Cursor visible={!hDone} /></pre>
              </div>

              {/* Consequence block */}
              {phase !== 'header' && (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                  style={{
                    borderTop: '2px solid #d82800',
                    paddingTop: 12,
                  }}
                >
                  <pre style={{
                    ...nesFontStyle,
                    color: '#f8c000',
                    fontSize: 7,
                    lineHeight: 2.4,
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}>{cDisp}<Cursor visible={phase === 'consequence'} /></pre>
                </motion.div>
              )}

              {/* Lesson block */}
              {(phase === 'lesson' || phase === 'done') && (
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                  style={{
                    borderTop: '2px solid #00a800',
                    paddingTop: 12,
                  }}
                >
                  <pre style={{
                    ...nesFontStyle,
                    color: '#58f858',
                    fontSize: 7,
                    lineHeight: 2.4,
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}>{lDisp}<Cursor visible={phase === 'lesson'} /></pre>
                </motion.div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div style={{
            borderTop: '3px solid #f8f8f8',
            background: '#0a0a1a',
            padding: '8px 16px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <motion.span
              animate={{ opacity: canSkip ? [0.5, 1, 0.5] : 0.3 }}
              transition={{ duration: 0.8, repeat: Infinity }}
              style={{ ...nesFontStyle, color: '#f8f8f8', fontSize: 7, letterSpacing: 1 }}
            >
              {canSkip ? '[ НАЖМИТЕ ЧТОБЫ ПРОДОЛЖИТЬ ]' : '[ ЗАГРУЗКА... ]'}
            </motion.span>
            <span style={{ ...nesFontStyle, color: '#484848', fontSize: 6 }}>CYBERSUS v2.0</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
