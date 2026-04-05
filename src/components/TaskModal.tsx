import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Terminal } from 'lucide-react';
import type { Task } from '../types/game';
import WrongAnswerCutscene from './WrongAnswerCutscene';
import { getConsequence } from '../data/taskConsequences';

interface Props {
  task: Task;
  onAnswer: (correct: boolean) => void;
  onClose: () => void;
  isSabotage?: boolean;
}

export default function TaskModal({ task, onAnswer, onClose, isSabotage }: Props) {
  const [selected, setSelected]       = useState<number | null>(null);
  const [submitted, setSubmitted]     = useState(false);
  const [showCutscene, setShowCutscene] = useState(false);

  const accent      = isSabotage ? '#ef4444' : '#06b6d4';
  const bgColor     = isSabotage ? 'rgba(30,5,5,0.98)' : 'rgba(6,15,30,0.98)';
  const borderColor = isSabotage ? '#ef4444' : '#06b6d4';

  const handleSubmit = () => {
    if (selected === null) return;
    setSubmitted(true);

    const correct = selected === task.correctIndex;

    if (!correct && !isSabotage) {
      // Show the NES cutscene before reporting the wrong answer
      setTimeout(() => setShowCutscene(true), 500);
    } else {
      setTimeout(() => onAnswer(correct), 600);
    }
  };

  const handleCutsceneDone = () => {
    setShowCutscene(false);
    onAnswer(false);
  };

  const { consequence, lesson } = getConsequence(task.id);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100, fontFamily: 'monospace',
          overflowY: 'auto', padding: '12px',
        }}
      >
        <motion.div
          initial={{ scale: 0.8, y: 30 }}
          animate={isSabotage ? { scale: 1, y: 0, x: [0, -4, 4, -2, 2, 0] } : { scale: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            background: bgColor,
            border: `2px solid ${borderColor}`,
            borderRadius: 16, padding: 32, maxWidth: 520, width: '90%',
            boxShadow: `0 0 40px ${borderColor}44`,
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <Terminal size={20} color={accent} />
            <span style={{ color: accent, fontSize: 11, letterSpacing: 3, fontWeight: 'bold' }}>
              {isSabotage ? '⚠ САБОТАЖ — УСТРАНИТЬ НЕМЕДЛЕННО' : 'ЗАДАНИЕ КИБЕРБЕЗОПАСНОСТИ'}
            </span>
            <button onClick={onClose}
              style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#ffffff60' }}>
              <X size={18} />
            </button>
          </div>

          {/* Title */}
          <div style={{ color: '#ffffff', fontSize: 16, fontWeight: 'bold', marginBottom: 16 }}>
            {task.title}
          </div>

          {/* Question */}
          <div style={{
            background: isSabotage ? 'rgba(60,0,0,0.5)' : 'rgba(6,18,40,0.8)',
            border: `1px solid ${borderColor}44`,
            borderRadius: 10, padding: '14px 18px', marginBottom: 20,
            color: '#e0e0e0', fontSize: 13, lineHeight: 1.6,
          }}>
            {task.question}
          </div>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
            {task.options.map((opt, i) => {
              let bg = 'rgba(15,26,46,0.8)';
              let border = '#1e3a5f';
              let color = '#c0c0c0';
              if (selected === i) {
                bg = isSabotage ? 'rgba(60,0,0,0.8)' : 'rgba(6,50,80,0.8)';
                border = accent; color = '#ffffff';
              }
              if (submitted) {
                if (i === task.correctIndex) { bg = 'rgba(0,40,20,0.8)'; border = '#22c55e'; color = '#22c55e'; }
                else if (selected === i)     { bg = 'rgba(60,0,0,0.8)';  border = '#ef4444'; color = '#ef4444'; }
              }
              return (
                <motion.label key={i} whileHover={{ scale: submitted ? 1 : 1.02 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    background: bg, border: `1px solid ${border}`,
                    borderRadius: 8, padding: '12px 16px',
                    cursor: submitted ? 'default' : 'pointer',
                    color, fontSize: 13, transition: 'all 0.2s',
                  }}
                >
                  <input type="radio" name="answer" value={i}
                    checked={selected === i}
                    onChange={() => !submitted && setSelected(i)}
                    style={{ accentColor: accent }}
                  />
                  {opt}
                </motion.label>
              );
            })}
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={selected === null || submitted}
            style={{
              width: '100%', padding: '12px',
              background: selected !== null && !submitted ? accent : '#1e3a5f',
              border: 'none', borderRadius: 10,
              color: '#ffffff', fontSize: 14, fontWeight: 'bold',
              cursor: selected !== null && !submitted ? 'pointer' : 'not-allowed',
              letterSpacing: 1, fontFamily: 'monospace',
              transition: 'background 0.2s',
            }}
          >
            {submitted ? 'ОБРАБОТКА...' : 'ПОДТВЕРДИТЬ'}
          </motion.button>
        </motion.div>
      </motion.div>

      {/* NES cutscene on wrong answer */}
      <AnimatePresence>
        {showCutscene && (
          <WrongAnswerCutscene
            taskTitle={task.title}
            wrongAnswer={task.options[selected ?? 0]}
            correctAnswer={task.options[task.correctIndex]}
            consequence={consequence}
            lesson={lesson}
            onDone={handleCutsceneDone}
          />
        )}
      </AnimatePresence>
    </>
  );
}
