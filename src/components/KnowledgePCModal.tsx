import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, ChevronRight, ChevronLeft, CheckCircle, XCircle, Lightbulb } from 'lucide-react';
import { KNOWLEDGE_BASE } from '../data/knowledgeBase';
import type { KBSection } from '../data/knowledgeBase';

interface Props {
  onClose: () => void;
}

type View = 'sections' | 'theory' | 'quiz';

export default function KnowledgePCModal({ onClose }: Props) {
  const [view, setView]           = useState<View>('sections');
  const [section, setSection]     = useState<KBSection | null>(null);
  const [exIdx, setExIdx]         = useState(0);
  const [selected, setSelected]   = useState<number | null>(null);
  const [revealed, setRevealed]   = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone]   = useState(false);

  const openSection = (s: KBSection) => {
    setSection(s);
    setView('theory');
    setExIdx(0);
    setSelected(null);
    setRevealed(false);
    setQuizScore(0);
    setQuizDone(false);
  };

  const goQuiz = () => {
    setView('quiz');
    setExIdx(0);
    setSelected(null);
    setRevealed(false);
    setQuizScore(0);
    setQuizDone(false);
  };

  const handleAnswer = () => {
    if (selected === null || !section) return;
    setRevealed(true);
    const correct = selected === section.examples[exIdx].correctIndex;
    if (correct) setQuizScore(s => s + 1);
  };

  const nextExample = () => {
    if (!section) return;
    if (exIdx + 1 >= section.examples.length) {
      setQuizDone(true);
    } else {
      setExIdx(e => e + 1);
      setSelected(null);
      setRevealed(false);
    }
  };

  const accent = section?.color ?? '#06b6d4';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 120,
        background: 'rgba(0,0,0,0.85)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'monospace',
      }}
    >
      <motion.div
        initial={{ scale: 0.88, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.88, y: 24 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        style={{
          background: '#07101e',
          border: '1px solid #1e3a5f',
          borderRadius: 20,
          width: 720, maxHeight: '88vh',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 0 80px #06b6d420',
          overflow: 'hidden',
        }}
      >
        {/* ── Header ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '18px 24px',
          borderBottom: '1px solid #1e3a5f',
          background: 'rgba(6,182,212,0.04)',
          flexShrink: 0,
        }}>
          {/* Back button */}
          {view !== 'sections' && (
            <button onClick={() => view === 'quiz' ? setView('theory') : setView('sections')}
              style={{ background: 'none', border: '1px solid #1e3a5f', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', color: '#06b6d4', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <ChevronLeft size={14} /> Назад
            </button>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
            {/* PC monitor icon */}
            <svg width={28} height={28} viewBox="0 0 28 28">
              <rect x={2} y={2} width={24} height={17} rx={3} fill="#0a1628" stroke="#06b6d4" strokeWidth={1.5} />
              <rect x={4} y={4} width={20} height={13} rx={2} fill="#040e1c" />
              {/* Screen lines */}
              {[0,1,2].map(i => <rect key={i} x={6} y={6+i*4} width={12+i*2} height={2} rx={1} fill="#06b6d430" />)}
              <rect x={11} y={20} width={6} height={3} rx={1} fill="#1e3a5f" />
              <rect x={8} y={23} width={12} height={2} rx={1} fill="#1e3a5f" />
            </svg>
            <div>
              <div style={{ color: '#06b6d4', fontSize: 11, letterSpacing: 3 }}>БАЗА ЗНАНИЙ</div>
              <div style={{ color: '#ffffff80', fontSize: 12 }}>
                {view === 'sections' ? 'Выберите раздел'
                  : view === 'theory' ? `Теория — ${section?.title}`
                  : `Практика — ${section?.title}`}
              </div>
            </div>
          </div>

          <button onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff40' }}
          ><X size={20} /></button>
        </div>

        {/* ── Content ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          <AnimatePresence mode="wait">

            {/* ─── SECTIONS LIST ─── */}
            {view === 'sections' && (
              <motion.div key="sections"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              >
                <p style={{ color: '#ffffff50', fontSize: 11, marginBottom: 20, lineHeight: 1.7 }}>
                  💻 Обучающий терминал СИБ. Выберите раздел — сначала теория, потом практические задания.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {KNOWLEDGE_BASE.map(s => (
                    <motion.button key={s.id}
                      whileHover={{ scale: 1.03, borderColor: s.color }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => openSection(s)}
                      style={{
                        background: `${s.color}0a`,
                        border: `1px solid ${s.color}30`,
                        borderRadius: 14, padding: '16px 18px',
                        cursor: 'pointer', textAlign: 'left',
                        display: 'flex', alignItems: 'center', gap: 14,
                        transition: 'border-color 0.2s',
                      }}
                    >
                      <span style={{ fontSize: 28 }}>{s.icon}</span>
                      <div>
                        <div style={{ color: '#e0eaff', fontSize: 13, fontWeight: 'bold' }}>{s.title}</div>
                        <div style={{ color: '#ffffff40', fontSize: 10, marginTop: 3 }}>
                          {s.theory.length} тем · {s.examples.length} задания
                        </div>
                      </div>
                      <ChevronRight size={16} color={s.color} style={{ marginLeft: 'auto', opacity: 0.6 }} />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ─── THEORY ─── */}
            {view === 'theory' && section && (
              <motion.div key="theory"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              >
                {/* Section header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                  <span style={{ fontSize: 36 }}>{section.icon}</span>
                  <div>
                    <div style={{ color: accent, fontSize: 16, fontWeight: 'bold' }}>{section.title}</div>
                    <div style={{ color: '#ffffff40', fontSize: 10 }}>Теоретическая часть</div>
                  </div>
                </div>

                {/* Theory blocks */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                  {section.theory.map((t, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07 }}
                      style={{
                        background: `${accent}0c`,
                        border: `1px solid ${accent}25`,
                        borderLeft: `3px solid ${accent}`,
                        borderRadius: 10, padding: '12px 16px',
                        color: '#d0dff0', fontSize: 13, lineHeight: 1.7,
                        display: 'flex', gap: 10, alignItems: 'flex-start',
                      }}
                    >
                      <span style={{ color: accent, fontWeight: 'bold', flexShrink: 0, marginTop: 1 }}>{i + 1}.</span>
                      {t}
                    </motion.div>
                  ))}
                </div>

                {/* Rules */}
                <div style={{
                  background: 'rgba(6,182,212,0.05)',
                  border: '1px solid #06b6d420',
                  borderRadius: 12, padding: '14px 18px', marginBottom: 24,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <Lightbulb size={14} color="#f59e0b" />
                    <span style={{ color: '#f59e0b', fontSize: 11, letterSpacing: 2 }}>ПРАВИЛА ЗАщИТЫ</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {section.rules.map((r, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', color: '#b0c4d8', fontSize: 12 }}>
                        <span style={{ color: '#22c55e', flexShrink: 0 }}>✓</span>{r}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Go to quiz */}
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={goQuiz}
                  style={{
                    width: '100%', padding: '14px',
                    background: `linear-gradient(135deg, ${accent}20, ${accent}10)`,
                    border: `2px solid ${accent}`,
                    borderRadius: 12, color: accent,
                    fontSize: 13, fontWeight: 'bold', letterSpacing: 1,
                    cursor: 'pointer', fontFamily: 'monospace',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  <BookOpen size={16} /> Практические задания →
                </motion.button>
              </motion.div>
            )}

            {/* ─── QUIZ ─── */}
            {view === 'quiz' && section && (
              <motion.div key="quiz"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              >
                {quizDone ? (
                  // ── Results ──
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    style={{ textAlign: 'center', padding: '32px 0' }}
                  >
                    <div style={{ fontSize: 56, marginBottom: 16 }}>
                      {quizScore === section.examples.length ? '🏆' : quizScore > 0 ? '💪' : '📚'}
                    </div>
                    <div style={{ color: '#e0eaff', fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>
                      {quizScore} / {section.examples.length} правильно
                    </div>
                    <div style={{ color: '#ffffff60', fontSize: 12, marginBottom: 28 }}>
                      {quizScore === section.examples.length
                        ? 'Отлично! Вы освоили тему.'
                        : 'Прочитайте теорию ещё раз.'}
                    </div>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                      <button onClick={goQuiz}
                        style={{ padding: '10px 20px', background: `${accent}20`, border: `1px solid ${accent}`, borderRadius: 10, color: accent, cursor: 'pointer', fontFamily: 'monospace', fontSize: 12 }}
                      >Повторить</button>
                      <button onClick={() => setView('theory')}
                        style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #1e3a5f', borderRadius: 10, color: '#ffffff60', cursor: 'pointer', fontFamily: 'monospace', fontSize: 12 }}
                      >К теории</button>
                    </div>
                  </motion.div>
                ) : (
                  // ── Question ──
                  <>
                    {/* Progress */}
                    <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
                      {section.examples.map((_, i) => (
                        <div key={i} style={{
                          flex: 1, height: 3, borderRadius: 2,
                          background: i < exIdx ? accent : i === exIdx ? `${accent}60` : '#1e3a5f',
                        }} />
                      ))}
                    </div>

                    <div style={{ color: '#ffffff40', fontSize: 10, marginBottom: 6 }}>
                      ЗАДАНИЕ {exIdx + 1} ИЗ {section.examples.length}
                    </div>

                    {/* Situation */}
                    <div style={{
                      background: `${accent}0c`,
                      border: `1px solid ${accent}30`,
                      borderRadius: 12, padding: '16px 18px', marginBottom: 18,
                      color: '#dde8f0', fontSize: 13, lineHeight: 1.7,
                    }}>
                      📌 {section.examples[exIdx].situation}
                    </div>

                    {/* Options */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 20 }}>
                      {section.examples[exIdx].options.map((opt, i) => {
                        const isCorrect = i === section.examples[exIdx].correctIndex;
                        let bg = 'rgba(10,22,40,0.9)', border = '#1e3a5f', color = '#b0bec5';
                        if (selected === i && !revealed) { bg = `${accent}18`; border = accent; color = '#fff'; }
                        if (revealed) {
                          if (isCorrect)          { bg = 'rgba(0,40,20,0.9)';  border = '#22c55e'; color = '#22c55e'; }
                          else if (selected === i) { bg = 'rgba(60,0,0,0.9)';   border = '#ef4444'; color = '#ef4444'; }
                        }
                        return (
                          <motion.label key={i} whileHover={{ scale: revealed ? 1 : 1.02 }}
                            style={{
                              display: 'flex', alignItems: 'flex-start', gap: 10,
                              background: bg, border: `1px solid ${border}`,
                              borderRadius: 10, padding: '12px 14px',
                              cursor: revealed ? 'default' : 'pointer',
                              color, fontSize: 13, lineHeight: 1.5, transition: 'all 0.18s',
                            }}
                          >
                            <input type="radio" name="kb_answer" checked={selected === i}
                              onChange={() => !revealed && setSelected(i)}
                              style={{ accentColor: accent, marginTop: 2, flexShrink: 0 }}
                            />
                            {opt}
                            {revealed && isCorrect  && <CheckCircle size={16} color="#22c55e" style={{ marginLeft: 'auto', flexShrink: 0 }} />}
                            {revealed && !isCorrect && selected === i && <XCircle size={16} color="#ef4444" style={{ marginLeft: 'auto', flexShrink: 0 }} />}
                          </motion.label>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <AnimatePresence>
                      {revealed && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                          style={{
                            background: 'rgba(6,182,212,0.08)',
                            border: '1px solid #06b6d430',
                            borderRadius: 10, padding: '12px 16px', marginBottom: 16,
                            color: '#a0c8e0', fontSize: 12, lineHeight: 1.7,
                          }}
                        >
                          <span style={{ color: '#06b6d4', fontWeight: 'bold' }}>💡 Пояснение: </span>
                          {section.examples[exIdx].explanation}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Buttons */}
                    <div style={{ display: 'flex', gap: 10 }}>
                      {!revealed ? (
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                          onClick={handleAnswer}
                          disabled={selected === null}
                          style={{
                            flex: 1, padding: '12px',
                            background: selected !== null ? `${accent}20` : '#0f1a2e',
                            border: `2px solid ${selected !== null ? accent : '#1e3a5f'}`,
                            borderRadius: 10, color: selected !== null ? accent : '#ffffff30',
                            fontSize: 12, fontWeight: 'bold', letterSpacing: 1,
                            cursor: selected !== null ? 'pointer' : 'not-allowed',
                            fontFamily: 'monospace',
                          }}
                        >ПРОВЕРИТЬ</motion.button>
                      ) : (
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                          onClick={nextExample}
                          style={{
                            flex: 1, padding: '12px',
                            background: `${accent}20`,
                            border: `2px solid ${accent}`,
                            borderRadius: 10, color: accent,
                            fontSize: 12, fontWeight: 'bold', letterSpacing: 1,
                            cursor: 'pointer', fontFamily: 'monospace',
                          }}
                        >
                          {exIdx + 1 >= section.examples.length ? 'Увидеть результат →' : 'Следующее →'}
                        </motion.button>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
