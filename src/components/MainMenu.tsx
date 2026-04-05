import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Play, RotateCcw, LogOut, Trophy,
  Zap, User, ChevronRight, Star, Lock, HelpCircle, BookOpen,
} from 'lucide-react';
import type { User as SupaUser } from '@supabase/supabase-js';
import type { ProfileStats, SavePayload } from '../lib/saveGame';
import { ALL_ACHIEVEMENTS } from '../lib/achievements';
import HowToPlayModal from './HowToPlayModal';
import KnowledgeModal from './KnowledgeModal';

interface Props {
  user: SupaUser;
  existingSave: SavePayload | null;
  stats: ProfileStats;
  newAchievements: string[];
  onClearNewAchievements: () => void;
  onNewGame: () => void;
  onContinue: () => void;
  onSignOut: () => void;
}

type Tab = 'play' | 'achievements';

export default function MainMenu({
  user, existingSave, stats, newAchievements,
  onClearNewAchievements, onNewGame, onContinue, onSignOut,
}: Props) {
  const [tab, setTab]               = useState<Tab>('play');
  const [confirmNew, setConfirmNew] = useState(false);
  const [showHowTo, setShowHowTo]   = useState(false);
  const [showKnowledge, setShowKnowledge] = useState(false);
  const [toastIds, setToastIds]     = useState<string[]>([]);

  // Background animation tick
  const bgRef = useRef(0);
  const [bgT, setBgT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => { bgRef.current += 1; setBgT(bgRef.current * 0.05); }, 50);
    return () => clearInterval(id);
  }, []);

  // Achievement toasts
  useEffect(() => {
    if (newAchievements.length === 0) return;
    setToastIds(newAchievements);
    const id = setTimeout(() => { setToastIds([]); onClearNewAchievements(); }, 5500);
    return () => clearTimeout(id);
  }, [newAchievements, onClearNewAchievements]);

  const unlocked    = stats.achievements_unlocked ?? [];
  const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Агент';
  const avatar      = user.user_metadata?.avatar_url;
  const hasSave     = !!existingSave;

  const secPct      = existingSave?.securityLevel  ?? 0;
  const tasksDone   = existingSave?.tasksCompleted ?? 0;
  const totalTasks  = existingSave?.totalTasks     ?? 24;
  const compromised = existingSave?.compromisedCount ?? 0;

  return (
    <div style={{
      width: '100vw', height: '100vh', overflow: 'hidden',
      background: '#04080f', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'monospace', position: 'relative',
    }}>

      {/* ── Animated background ── */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <defs>
          <radialGradient id="mGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </radialGradient>
          <pattern id="mGrid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#0d1e33" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mGrid)" />
        <rect width="100%" height="100%" fill="url(#mGlow)" />
        {Array.from({ length: 14 }).map((_, i) => {
          const angle = (i / 14) * Math.PI * 2 + bgT * 0.22;
          const cx = 50 + 38 * Math.cos(angle);
          const cy = 50 + 22 * Math.sin(angle);
          return <circle key={i} cx={`${cx}%`} cy={`${cy}%`} r={1.4} fill="#06b6d4" opacity={0.09 + (i % 3) * 0.06} />;
        })}
        <line x1="0" y1={`${(bgT * 7) % 100}%`} x2="100%" y2={`${(bgT * 7) % 100}%`}
          stroke="#06b6d4" strokeWidth="0.4" opacity="0.04" />
      </svg>

      {/* ── Achievement toasts ── */}
      <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 300, display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 280 }}>
        <AnimatePresence>
          {toastIds.map(id => {
            const ach = ALL_ACHIEVEMENTS.find(a => a.id === id);
            if (!ach) return null;
            return (
              <motion.div key={id}
                initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 300, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                style={{
                  background: 'rgba(6,10,22,0.97)',
                  border: '1px solid #f59e0b88', borderLeft: '3px solid #f59e0b',
                  borderRadius: 12, padding: '12px 16px',
                  boxShadow: '0 0 24px #f59e0b22',
                }}
              >
                <div style={{ color: '#f59e0b', fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>🏆 ДОСТИЖЕНИЕ РАЗБЛОКИРОВАНО</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 22 }}>{ach.icon}</span>
                  <div>
                    <div style={{ color: '#fff', fontSize: 13, fontWeight: 'bold' }}>{ach.title}</div>
                    <div style={{ color: '#ffffff70', fontSize: 10, marginTop: 2 }}>{ach.description}</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* ── Modals (rendered at top level, above everything) ── */}
      <AnimatePresence>
        {showHowTo && <HowToPlayModal onClose={() => setShowHowTo(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showKnowledge && <KnowledgeModal onClose={() => setShowKnowledge(false)} />}
      </AnimatePresence>

      {/* ── Main content ── */}
      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 560, padding: '0 20px' }}>

        {/* Logo row */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 20, position: 'relative' }}
        >
          <motion.h1
            animate={{ opacity: [0.85, 1, 0.85] }} transition={{ duration: 3, repeat: Infinity }}
            style={{
              fontSize: 44, fontWeight: 900, letterSpacing: 8, margin: 0,
              background: 'linear-gradient(135deg, #06b6d4 0%, #2563eb 50%, #8b5cf6 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}
          >CYBERSUS</motion.h1>
          <p style={{ color: '#06b6d440', fontSize: 10, letterSpacing: 4, margin: '4px 0 0' }}>
            СИСТЕМА КИБЕРБЕЗОПАСНОСТИ v2.0
          </p>
        </motion.div>

        {/* ── Action buttons row: How To Play + Knowledge Base ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}
          style={{ display: 'flex', gap: 10, marginBottom: 14 }}
        >
          <motion.button
            whileHover={{ scale: 1.03, borderColor: '#06b6d4', color: '#06b6d4' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowHowTo(true)}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              background: 'rgba(6,182,212,0.06)', border: '1px solid #1e3a5f',
              borderRadius: 12, padding: '10px 14px',
              color: '#ffffff60', fontSize: 11, fontWeight: 'bold',
              cursor: 'pointer', fontFamily: 'monospace', letterSpacing: 1,
              transition: 'all 0.2s',
            }}
          >
            <HelpCircle size={14} /> КАК ИГРАТЬ?
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03, borderColor: '#8b5cf6', color: '#8b5cf6' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowKnowledge(true)}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              background: 'rgba(139,92,246,0.06)', border: '1px solid #1e3a5f',
              borderRadius: 12, padding: '10px 14px',
              color: '#ffffff60', fontSize: 11, fontWeight: 'bold',
              cursor: 'pointer', fontFamily: 'monospace', letterSpacing: 1,
              transition: 'all 0.2s',
            }}
          >
            <BookOpen size={14} /> БАЗА ЗНАНИЙ
          </motion.button>
        </motion.div>

        {/* ── User card ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 }}
          style={{
            background: 'rgba(6,10,20,0.95)', border: '1px solid #1e3a5f',
            borderRadius: 14, padding: '12px 18px', marginBottom: 14,
            display: 'flex', alignItems: 'center', gap: 12,
          }}
        >
          {avatar
            ? <img src={avatar} style={{ width: 38, height: 38, borderRadius: '50%', border: '2px solid #06b6d4' }} alt="" />
            : <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,#06b6d4,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={18} color="#fff" /></div>
          }
          <div style={{ flex: 1 }}>
            <div style={{ color: '#e0eaff', fontSize: 13, fontWeight: 'bold' }}>{displayName}</div>
            <div style={{ color: '#06b6d460', fontSize: 10 }}>{user.email}</div>
          </div>
          <div style={{ display: 'flex', gap: 16, marginRight: 8 }}>
            {[
              { icon: <Trophy size={12} color="#f59e0b" />, val: stats.games_played, label: 'игр' },
              { icon: <Shield size={12} color="#22c55e" />, val: `${stats.best_security}%`, label: 'рекорд' },
              { icon: <Star size={12} color="#a855f7" />, val: `${unlocked.length}/${ALL_ACHIEVEMENTS.length}`, label: 'ачив.' },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, justifyContent: 'center' }}>
                  {s.icon}
                  <span style={{ color: '#e0eaff', fontSize: 12, fontWeight: 'bold' }}>{s.val}</span>
                </div>
                <div style={{ color: '#ffffff30', fontSize: 9 }}>{s.label}</div>
              </div>
            ))}
          </div>
          <button onClick={onSignOut}
            style={{ background: 'none', border: '1px solid #1e3a5f', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: '#ffffff40', display: 'flex', alignItems: 'center' }}
          ><LogOut size={13} /></button>
        </motion.div>

        {/* ── Tabs: ИГРАТЬ / ДОСТИЖЕНИЯ ── */}
        <div style={{ display: 'flex', background: '#060e1c', borderRadius: 12, padding: 4, marginBottom: 14, border: '1px solid #1e3a5f' }}>
          {([
            ['play', '🎮 ИГРАТЬ'],
            ['achievements', '🏆 ДОСТИЖЕНИЯ'],
          ] as [Tab, string][]).map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                flex: 1, padding: '9px', border: 'none', borderRadius: 9,
                background: tab === t ? '#06b6d418' : 'transparent',
                color: tab === t ? '#06b6d4' : '#ffffff40',
                fontSize: 11, fontWeight: 'bold', letterSpacing: 1,
                cursor: 'pointer', fontFamily: 'monospace',
                borderBottom: tab === t ? '2px solid #06b6d4' : '2px solid transparent',
                transition: 'all 0.2s', position: 'relative',
              }}
            >
              {label}
              {t === 'achievements' && toastIds.length > 0 && (
                <span style={{ position: 'absolute', top: 6, right: 8, width: 7, height: 7, borderRadius: '50%', background: '#f59e0b' }} />
              )}
            </button>
          ))}
        </div>

        {/* ── Tab content ── */}
        <AnimatePresence mode="wait">

          {/* PLAY TAB */}
          {tab === 'play' && (
            <motion.div key="play"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {hasSave && (
                <div style={{
                  background: 'rgba(6,182,212,0.06)', border: '1px solid #06b6d430',
                  borderRadius: 14, padding: '12px 18px', marginBottom: 14,
                }}>
                  <div style={{ color: '#06b6d4', fontSize: 10, letterSpacing: 2, marginBottom: 8 }}>📂 АКТИВНОЕ СОХРАНЕНИЕ</div>
                  <div style={{ display: 'flex', gap: 24, marginBottom: 8 }}>
                    {[
                      { label: 'БЕЗОПАСНОСТЬ', val: `${Math.round(secPct)}%`, color: secPct > 50 ? '#22c55e' : secPct > 25 ? '#f59e0b' : '#ef4444' },
                      { label: 'ЗАДАНИЯ', val: `${tasksDone}/${totalTasks}`, color: '#06b6d4' },
                      { label: 'УГРОЗЫ', val: `${compromised}⚠`, color: '#f59e0b' },
                    ].map((s, i) => (
                      <div key={i}>
                        <div style={{ color: '#ffffff50', fontSize: 9 }}>{s.label}</div>
                        <div style={{ color: s.color, fontSize: 20, fontWeight: 'bold' }}>{s.val}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: '#0f1a2e', borderRadius: 4, height: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${totalTasks > 0 ? (tasksDone / totalTasks) * 100 : 0}%`, height: '100%', background: '#06b6d4', borderRadius: 4, transition: 'width 0.5s' }} />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {hasSave && !confirmNew && (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onContinue}
                    style={{
                      width: '100%', padding: '15px',
                      background: 'linear-gradient(135deg,#06b6d420,#2563eb20)',
                      border: '2px solid #06b6d4', borderRadius: 14,
                      color: '#06b6d4', fontSize: 14, fontWeight: 'bold', letterSpacing: 2,
                      cursor: 'pointer', fontFamily: 'monospace',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                    }}
                  >
                    <Play size={17} fill="#06b6d4" /> ПРОДОЛЖИТЬ ИГРУ
                    <ChevronRight size={15} style={{ marginLeft: 'auto' }} />
                  </motion.button>
                )}

                <AnimatePresence mode="wait">
                  {confirmNew ? (
                    <motion.div key="confirm"
                      initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                      style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid #ef444440', borderRadius: 14, padding: '16px 18px', textAlign: 'center' }}
                    >
                      <div style={{ color: '#ef4444', fontSize: 12, marginBottom: 12 }}>⚠ Текущее сохранение будет удалено. Продолжить?</div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button onClick={() => setConfirmNew(false)}
                          style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid #1e3a5f', borderRadius: 10, color: '#ffffff60', cursor: 'pointer', fontFamily: 'monospace', fontSize: 12 }}>
                          ОТМЕНА
                        </button>
                        <button onClick={onNewGame}
                          style={{ flex: 1, padding: '10px', background: '#ef444420', border: '1px solid #ef4444', borderRadius: 10, color: '#ef4444', cursor: 'pointer', fontFamily: 'monospace', fontSize: 12, fontWeight: 'bold' }}>
                          НАЧАТЬ ЗАНОВО
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.button key="newgame" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={() => hasSave ? setConfirmNew(true) : onNewGame()}
                      style={{
                        width: '100%', padding: '15px',
                        background: hasSave ? 'transparent' : 'linear-gradient(135deg,#06b6d4,#2563eb)',
                        border: hasSave ? '1px solid #1e3a5f' : 'none',
                        borderRadius: 14,
                        color: hasSave ? '#ffffff50' : '#fff',
                        fontSize: 14, fontWeight: 'bold', letterSpacing: 2,
                        cursor: 'pointer', fontFamily: 'monospace',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                      }}
                    >
                      {hasSave ? <><RotateCcw size={15} /> НОВАЯ ИГРА</> : <><Zap size={17} /> НАЧАТЬ ИГРУ</>}
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              <p style={{ textAlign: 'center', color: '#ffffff15', fontSize: 10, marginTop: 14, marginBottom: 0 }}>
                WASD — движение · E — взаимодействие · Обвинение только в Центре управления
              </p>
            </motion.div>
          )}

          {/* ACHIEVEMENTS TAB */}
          {tab === 'achievements' && (
            <motion.div key="achievements"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: '#ffffff30', fontSize: 10, letterSpacing: 2 }}>
                  РАЗБЛОКИРОВАНО: {unlocked.length} / {ALL_ACHIEVEMENTS.length}
                </span>
                <span style={{ color: '#a855f7', fontSize: 11, fontWeight: 'bold' }}>
                  {Math.round((unlocked.length / ALL_ACHIEVEMENTS.length) * 100)}%
                </span>
              </div>

              <div style={{ background: '#0f1a2e', borderRadius: 4, height: 4, overflow: 'hidden', marginBottom: 14 }}>
                <motion.div
                  animate={{ width: `${(unlocked.length / ALL_ACHIEVEMENTS.length) * 100}%` }}
                  transition={{ duration: 0.6 }}
                  style={{ height: '100%', background: 'linear-gradient(90deg,#06b6d4,#8b5cf6)', borderRadius: 4 }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, maxHeight: 360, overflowY: 'auto', paddingRight: 2 }}>
                {ALL_ACHIEVEMENTS.map(ach => {
                  const isUnlocked = unlocked.includes(ach.id);
                  const isNew      = newAchievements.includes(ach.id);
                  return (
                    <motion.div key={ach.id}
                      animate={isNew ? { boxShadow: ['0 0 0px #f59e0b00', '0 0 20px #f59e0b66', '0 0 0px #f59e0b00'] } : {}}
                      transition={{ duration: 1.5, repeat: isNew ? Infinity : 0 }}
                      style={{
                        background: isUnlocked ? 'rgba(6,182,212,0.07)' : 'rgba(6,10,20,0.7)',
                        border: isUnlocked
                          ? `1px solid ${isNew ? '#f59e0b' : '#06b6d430'}`
                          : '1px solid #1e3a5f28',
                        borderRadius: 12, padding: '11px 13px',
                        opacity: isUnlocked ? 1 : 0.42,
                        transition: 'opacity 0.3s, border-color 0.3s',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                        <span style={{ fontSize: 20, lineHeight: 1, filter: isUnlocked ? 'none' : 'grayscale(1) brightness(0.4)', flexShrink: 0 }}>
                          {isUnlocked ? ach.icon : <Lock size={16} color="#ffffff20" />}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ color: isUnlocked ? '#e0eaff' : '#ffffff30', fontSize: 11, fontWeight: 'bold', lineHeight: 1.3 }}>
                            {ach.title}
                            {isNew && <span style={{ marginLeft: 5, color: '#f59e0b', fontSize: 9 }}>NEW!</span>}
                          </div>
                          <div style={{ color: isUnlocked ? '#ffffff55' : '#ffffff20', fontSize: 9.5, marginTop: 3, lineHeight: 1.4 }}>
                            {ach.description}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {unlocked.length === 0 && (
                <div style={{ textAlign: 'center', color: '#ffffff20', fontSize: 12, marginTop: 16 }}>
                  Сыграйте первую игру, чтобы разблокировать достижения
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
