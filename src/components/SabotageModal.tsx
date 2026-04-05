import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle } from 'lucide-react';
import type { ActiveSabotage } from '../types/game';

interface Props {
  activeSabotage: ActiveSabotage;
  onStepAnswer: (correct: boolean) => void;
  onClose: () => void;
}

const KIND_ICONS: Record<string, string> = {
  ddos:          '🌊',
  ransomware:    '🔒',
  mitm:          '🕵️',
  social_eng:    '🎭',
  phishing_wave: '📧',
  sql_inject:    '💉',
  malware_ota:   '📱',
  wire_fraud:    '💸',
};

const KIND_COLOR: Record<string, string> = {
  ddos:          '#ef4444',
  ransomware:    '#f97316',
  mitm:          '#a855f7',
  social_eng:    '#ec4899',
  phishing_wave: '#ef4444',
  sql_inject:    '#22d3ee',
  malware_ota:   '#84cc16',
  wire_fraud:    '#facc15',
};

export default function SabotageModal({ activeSabotage, onStepAnswer, onClose }: Props) {
  const { sabotage, currentStep, stepsCompleted, timeLeft } = activeSabotage;
  const step     = sabotage.steps[currentStep];
  const totalSteps = sabotage.steps.length;
  const accent   = KIND_COLOR[sabotage.kind] ?? '#ef4444';
  const icon     = KIND_ICONS[sabotage.kind] ?? '⚠️';

  const [selected, setSelected]   = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [shake, setShake]         = useState(false);

  const timeLeftSec = Math.ceil(timeLeft / 1000);
  const timerPct    = (timeLeft / (sabotage.timer * 1000)) * 100;
  const timerColor  = timeLeftSec > 20 ? accent : '#ef4444';

  const handleSubmit = () => {
    if (selected === null) return;
    setSubmitted(true);
    const correct = selected === step.correctIndex;
    if (!correct) { setShake(true); setTimeout(() => setShake(false), 500); }
    setTimeout(() => onStepAnswer(correct), 700);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.88)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 100, fontFamily: 'monospace',
        overflowY: 'auto', padding: '12px',
      }}
    >
      <motion.div
        initial={{ scale: 0.85, y: 30 }}
        animate={shake
          ? { scale: 1, y: 0, x: [-8, 8, -6, 6, -3, 3, 0] }
          : { scale: 1, y: 0, x: 0 }
        }
        transition={{ duration: 0.35 }}
        style={{
          background: '#07101e',
          border: `2px solid ${accent}`,
          borderRadius: 18, padding: '28px 32px',
          maxWidth: 560, width: '92%',
          boxShadow: `0 0 60px ${accent}33, 0 0 120px ${accent}11`,
        }}
      >
        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <motion.span
            animate={{ scale: [1, 1.18, 1] }}
            transition={{ duration: 0.6, repeat: Infinity }}
            style={{ fontSize: 26 }}
          >{icon}</motion.span>
          <div style={{ flex: 1 }}>
            <div style={{ color: accent, fontSize: 11, letterSpacing: 3, fontWeight: 'bold' }}>
              ⚠ САБОТАЖ — УСТРАНИТЬ НЕМЕДЛЕННО
            </div>
            <div style={{ color: '#fff', fontSize: 15, fontWeight: 'bold', marginTop: 2 }}>
              {sabotage.title}
            </div>
          </div>
          <button onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff50' }}>
            <X size={18} />
          </button>
        </div>

        {/* ── Description ── */}
        <div style={{
          background: `${accent}12`, border: `1px solid ${accent}30`,
          borderRadius: 8, padding: '10px 14px', marginBottom: 16,
          color: '#c0c8d8', fontSize: 12, lineHeight: 1.6,
        }}>
          {sabotage.description}
        </div>

        {/* ── Step progress ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          {sabotage.steps.map((_, i) => (
            <div key={i} style={{
              flex: 1, height: 4, borderRadius: 2,
              background: i < stepsCompleted ? accent
                : i === currentStep ? `${accent}60`
                : '#1e3a5f',
              transition: 'background 0.3s',
            }} />
          ))}
          <span style={{ color: accent, fontSize: 11, whiteSpace: 'nowrap' }}>
            {stepsCompleted}/{totalSteps}
          </span>
        </div>

        {/* ── Timer bar ── */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#ffffff60', fontSize: 10 }}>ВРЕМЯ</span>
            <motion.span
              animate={timeLeftSec <= 10 ? { opacity: [1, 0.4, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
              style={{ color: timerColor, fontSize: 13, fontWeight: 'bold' }}
            >{timeLeftSec}с</motion.span>
          </div>
          <div style={{ background: '#0f1a2e', borderRadius: 4, height: 5, overflow: 'hidden' }}>
            <motion.div
              animate={{ width: `${timerPct}%` }}
              transition={{ duration: 0.1 }}
              style={{ height: '100%', background: timerColor, borderRadius: 4 }}
            />
          </div>
        </div>

        {/* ── Step question ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div style={{
              background: '#0a1628', border: `1px solid ${accent}30`,
              borderRadius: 10, padding: '14px 16px', marginBottom: 16,
              color: '#dde8f0', fontSize: 12.5, lineHeight: 1.7,
              whiteSpace: 'pre-line',
            }}>
              <span style={{ color: accent, fontSize: 10, display: 'block', marginBottom: 6 }}>
                ШАГ {currentStep + 1} из {totalSteps}
              </span>
              {step.prompt}
            </div>

            {/* ── Options ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 20 }}>
              {step.options.map((opt, i) => {
                let bg     = 'rgba(10,22,40,0.9)';
                let border = '#1e3a5f';
                let color  = '#b0bec5';
                if (selected === i) { bg = `${accent}18`; border = accent; color = '#fff'; }
                if (submitted) {
                  if (i === step.correctIndex) { bg = 'rgba(0,40,20,0.9)'; border = '#22c55e'; color = '#22c55e'; }
                  else if (selected === i)     { bg = 'rgba(60,0,0,0.9)';  border = '#ef4444'; color = '#ef4444'; }
                }
                return (
                  <motion.label key={i}
                    whileHover={{ scale: submitted ? 1 : 1.02 }}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 10,
                      background: bg, border: `1px solid ${border}`,
                      borderRadius: 8, padding: '11px 14px',
                      cursor: submitted ? 'default' : 'pointer',
                      color, fontSize: 12.5, lineHeight: 1.5,
                      transition: 'all 0.18s',
                    }}
                  >
                    <input type="radio" name="sab_answer" value={i}
                      checked={selected === i}
                      onChange={() => !submitted && setSelected(i)}
                      style={{ accentColor: accent, marginTop: 2, flexShrink: 0 }}
                    />
                    {opt}
                  </motion.label>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* ── Submit ── */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={selected === null || submitted}
          style={{
            width: '100%', padding: '13px',
            background: selected !== null && !submitted ? `${accent}22` : '#0f1a2e',
            border: `2px solid ${selected !== null && !submitted ? accent : '#1e3a5f'}`,
            borderRadius: 10, color: selected !== null && !submitted ? accent : '#ffffff40',
            fontSize: 13, fontWeight: 'bold', cursor: selected !== null && !submitted ? 'pointer' : 'not-allowed',
            letterSpacing: 1, fontFamily: 'monospace', transition: 'all 0.2s',
          }}
        >
          {submitted
            ? (selected === step.correctIndex ? '✓ ПРИНЯТО — СЛЕДУЮЩИЙ ШАГ...' : '✗ ОШИБКА!')
            : `ПРИМЕНИТЬ МЕРу — ШАГ ${currentStep + 1}`
          }
        </motion.button>

        {/* Completed steps indicator */}
        {stepsCompleted > 0 && (
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle size={14} color="#22c55e" />
            <span style={{ color: '#22c55e', fontSize: 11 }}>
              {stepsCompleted} {stepsCompleted === 1 ? 'шаг выполнен' : 'шага выполнено'}
            </span>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
