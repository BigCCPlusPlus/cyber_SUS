import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, LogIn, UserPlus, Eye, EyeOff, AlertCircle } from 'lucide-react';
import supabase from '../lib/supabase';
import { signInWithGoogle } from '../lib/googleAuth';

interface Props {
  onAuth: () => void;
}

export default function AuthScreen({ onAuth }: Props) {
  const [mode, setMode]         = useState<'login' | 'register'>('login');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [success, setSuccess]   = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setSuccess(null); setLoading(true);
    try {
      if (mode === 'register') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setSuccess('Аккаунт создан! Проверьте почту для подтверждения, затем войдите.');
        setMode('login');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onAuth();
      }
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('Invalid login')) setError('Неверный email или пароль');
      else if (msg.includes('already registered')) setError('Этот email уже зарегистрирован');
      else if (msg.includes('Password should')) setError('Пароль должен быть не менее 6 символов');
      else if (msg.includes('Email not confirmed')) setError('Подтвердите email перед входом');
      else setError(msg || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      width: '100vw', height: '100vh', overflow: 'hidden',
      background: '#04080f', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'monospace', position: 'relative',
    }}>

      {/* ── Animated background SVG ── */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.5 }}>
        <defs>
          <radialGradient id="bgGlow" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </radialGradient>
          <pattern id="authGrid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#0e1f35" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#authGrid)" />
        <rect width="100%" height="100%" fill="url(#bgGlow)" />
        {/* Floating particles */}
        {Array.from({ length: 18 }).map((_, i) => {
          const x = (i * 137.5) % 100;
          const y = (i * 97.3) % 100;
          const r = 1 + (i % 3) * 0.8;
          const opacity = 0.2 + (i % 4) * 0.12;
          return (
            <motion.circle key={i} cx={`${x}%`} cy={`${y}%`} r={r}
              fill="#06b6d4" opacity={opacity}
              animate={{ cy: [`${y}%`, `${(y + 8) % 100}%`, `${y}%`], opacity: [opacity, opacity * 2, opacity] }}
              transition={{ duration: 4 + (i % 5), repeat: Infinity, delay: i * 0.3 }}
            />
          );
        })}
        {/* Scanning line */}
        <motion.rect x="0" y="0" width="100%" height="2" fill="#06b6d4" opacity="0.06"
          animate={{ y: ['0%', '100%'] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />
      </svg>

      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 480, padding: '0 20px' }}>

        {/* ── Logo / Title ── */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          style={{ textAlign: 'center', marginBottom: 40 }}
        >
          {/* Animated logo */}
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: 16 }}>
            <svg width={80} height={80}>
              <defs>
                <radialGradient id="logoGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                </radialGradient>
              </defs>
              <motion.circle cx={40} cy={40} r={38} fill="none" stroke="#06b6d4" strokeWidth={1.5}
                strokeDasharray="60 180"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '40px 40px' }}
              />
              <motion.circle cx={40} cy={40} r={28} fill="none" stroke="#2563eb" strokeWidth={1}
                strokeDasharray="30 90"
                animate={{ rotate: -360 }}
                transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '40px 40px' }}
              />
              <circle cx={40} cy={40} r={38} fill="url(#logoGlow)" />
              {/* Among-Us body */}
              <ellipse cx={40} cy={44} rx={14} ry={18} fill="#06b6d4" />
              <ellipse cx={45} cy={36} rx={9} ry={7} fill="#a0e0ff" opacity={0.9} />
              <rect x={26} y={36} width={8} height={12} rx={3} fill="#06b6d4" opacity={0.8} />
            </svg>
          </div>

          <motion.h1
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 3, repeat: Infinity }}
            style={{
              fontSize: 42, fontWeight: 900, letterSpacing: 6, margin: 0,
              background: 'linear-gradient(135deg, #06b6d4, #2563eb, #8b5cf6)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}
          >CYBERSUS</motion.h1>
          <p style={{ color: '#06b6d450', fontSize: 11, letterSpacing: 4, margin: '6px 0 0' }}>
            КИБЕРБЕЗОПАСНОСТЬ · ОБНАРУЖЕНИЕ УГРОЗ
          </p>
        </motion.div>

        {/* ── Auth card ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{
            background: 'rgba(8,15,28,0.95)',
            border: '1px solid #1e3a5f',
            borderRadius: 20, padding: '32px 36px',
            boxShadow: '0 0 60px #06b6d415, 0 0 120px #06b6d408',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Tab switcher */}
          <div style={{
            display: 'flex', background: '#060e1c', borderRadius: 12,
            padding: 4, marginBottom: 28, border: '1px solid #1e3a5f',
          }}>
            {(['login', 'register'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setError(null); setSuccess(null); }}
                style={{
                  flex: 1, padding: '10px', border: 'none', borderRadius: 9,
                  background: mode === m ? '#06b6d420' : 'transparent',
                  color: mode === m ? '#06b6d4' : '#ffffff50',
                  fontSize: 12, fontWeight: 'bold', letterSpacing: 1,
                  cursor: 'pointer', fontFamily: 'monospace',
                  borderBottom: mode === m ? '2px solid #06b6d4' : '2px solid transparent',
                  transition: 'all 0.2s',
                }}
              >
                {m === 'login' ? '→ ВХОД' : '+ РЕГИСТРАЦИЯ'}
              </button>
            ))}
          </div>

          {/* Success message */}
          <AnimatePresence>
            {success && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{
                  background: 'rgba(34,197,94,0.1)', border: '1px solid #22c55e44',
                  borderRadius: 10, padding: '10px 14px', marginBottom: 16,
                  color: '#22c55e', fontSize: 12,
                }}
              >✓ {success}</motion.div>
            )}
          </AnimatePresence>

          {/* Error message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                style={{
                  background: 'rgba(239,68,68,0.1)', border: '1px solid #ef444444',
                  borderRadius: 10, padding: '10px 14px', marginBottom: 16,
                  color: '#ef4444', fontSize: 12, display: 'flex', alignItems: 'center', gap: 8,
                }}
              >
                <AlertCircle size={14} />{error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: '#06b6d480', fontSize: 10, letterSpacing: 2, display: 'block', marginBottom: 6 }}>EMAIL</label>
              <div style={{ position: 'relative' }}>
                <Mail size={14} color="#06b6d450" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="agent@cybersus.io"
                  required
                  style={{
                    width: '100%', padding: '12px 14px 12px 38px',
                    background: '#06101e', border: '1px solid #1e3a5f',
                    borderRadius: 10, color: '#e0eaff', fontSize: 13,
                    fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => (e.target.style.borderColor = '#06b6d4')}
                  onBlur={e  => (e.target.style.borderColor = '#1e3a5f')}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ color: '#06b6d480', fontSize: 10, letterSpacing: 2, display: 'block', marginBottom: 6 }}>ПАРОЛЬ</label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} color="#06b6d450" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Минимум 6 символов' : '••••••••'}
                  required minLength={6}
                  style={{
                    width: '100%', padding: '12px 42px 12px 38px',
                    background: '#06101e', border: '1px solid #1e3a5f',
                    borderRadius: 10, color: '#e0eaff', fontSize: 13,
                    fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => (e.target.style.borderColor = '#06b6d4')}
                  onBlur={e  => (e.target.style.borderColor = '#1e3a5f')}
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#06b6d450' }}>
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <motion.button type="submit" disabled={loading}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              style={{
                width: '100%', padding: '14px',
                background: loading ? '#0f1a2e' : 'linear-gradient(135deg, #06b6d4, #2563eb)',
                border: 'none', borderRadius: 12,
                color: '#fff', fontSize: 13, fontWeight: 'bold',
                letterSpacing: 2, cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'monospace', display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: 8,
              }}
            >
              {loading ? (
                <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 0.8, repeat: Infinity }}>ОБРАБОТКА...</motion.span>
              ) : mode === 'login' ? (
                <><LogIn size={15} /> ВОЙТИ В СИСТЕМУ</>
              ) : (
                <><UserPlus size={15} /> СОЗДАТЬ АККАУНТ</>
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#1e3a5f' }} />
            <span style={{ color: '#ffffff30', fontSize: 11 }}>или</span>
            <div style={{ flex: 1, height: 1, background: '#1e3a5f' }} />
          </div>

          {/* Google */}
          <motion.button
            whileHover={{ scale: 1.02, borderColor: '#4285f4' }}
            whileTap={{ scale: 0.98 }}
            onClick={() => signInWithGoogle('CyberSus')}
            style={{
              width: '100%', padding: '12px',
              background: 'transparent', border: '1px solid #1e3a5f',
              borderRadius: 12, color: '#e0eaff', fontSize: 12,
              cursor: 'pointer', fontFamily: 'monospace',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              transition: 'border-color 0.2s',
            }}
          >
            <svg width={16} height={16} viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Войти через Google
          </motion.button>

          {/* Security note */}
          <p style={{ textAlign: 'center', color: '#ffffff20', fontSize: 10, marginTop: 20, marginBottom: 0, lineHeight: 1.6 }}>
            🔒 Данные защищены шифрованием · Прогресс сохраняется автоматически
          </p>
        </motion.div>
      </div>
    </div>
  );
}
