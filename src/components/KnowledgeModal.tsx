import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Shield, Wifi, Mail, MessageSquare, Server, Smartphone, CreditCard, Lock } from 'lucide-react';

interface Article {
  id: string;
  icon: React.ReactNode;
  title: string;
  color: string;
  tips: string[];
}

const ARTICLES: Article[] = [
  {
    id: 'phishing',
    icon: <Mail size={16} />,
    title: 'Фишинг и email-угрозы',
    color: '#ef4444',
    tips: [
      'Проверяй домен отправителя — bank-secure.xyz ≠ bank.ru',
      'Файл .pdf.exe — это исполняемый файл, не документ',
      'Банки никогда не просят данные карты по email',
      'Подозрительные письма — сразу в спам и удалить',
      'Ссылки в письмах наводи мышью перед кликом, смотри URL',
    ],
  },
  {
    id: 'social',
    icon: <MessageSquare size={16} />,
    title: 'Социальная инженерия',
    color: '#ec4899',
    tips: [
      'Никто из IT не попросит пароль — никогда и ни при каких условиях',
      'Срочность в запросе — красный флаг атаки',
      '"Директор" в чате просит код 2FA? Позвони ему лично',
      'Незапрошенный код 2FA = кто-то пытается войти в твой аккаунт',
      'Проверяй личность через другой канал связи',
    ],
  },
  {
    id: 'auth',
    icon: <Lock size={16} />,
    title: 'Безопасная авторизация',
    color: '#3b82f6',
    tips: [
      'Проверяй https:// и точный домен перед вводом пароля',
      'Буква "0" вместо "o" в домене — классический фишинг',
      'Форма, просящая пароль дважды "для безопасности" — подделка',
      'Используй менеджер паролей — он не введёт пароль на фишинговом сайте',
      'Включи 2FA на всех важных аккаунтах',
    ],
  },
  {
    id: 'network',
    icon: <Wifi size={16} />,
    title: 'Сетевая безопасность',
    color: '#22c55e',
    tips: [
      'Выбирай только корпоративные сети WPA3 для работы',
      'Гостевая сеть не должна просить рабочий пароль',
      '"CORP_FREE" рядом с "CORP" — почти всегда подделка (Evil Twin)',
      'На публичном Wi-Fi используй VPN',
      'ARP-спуфинг — признак атаки MITM, немедленно отключись',
    ],
  },
  {
    id: 'server',
    icon: <Server size={16} />,
    title: 'Безопасность серверов',
    color: '#38bdf8',
    tips: [
      'Вход из другой страны ночью — немедленно блокировать сессию',
      'Массовое копирование файлов в нерабочее время — инцидент',
      'Уволенные сотрудники должны терять доступ в день увольнения',
      'Логи — твой главный инструмент расследования',
      'DDoS: блокируй атакующие ASN, включай scrubbing-центр',
    ],
  },
  {
    id: 'passwords',
    icon: <Shield size={16} />,
    title: 'Пароли и аккаунты',
    color: '#f59e0b',
    tips: [
      'Надёжный пароль: 12+ символов, цифры, спецсимволы, разный регистр',
      'Один пароль для всего = одна утечка = все аккаунты скомпрометированы',
      'Вход из незнакомой страны — сразу менять пароль и включать 2FA',
      'Ransomware: изолируй ПК, восстанови из бэкапа, не плати выкуп',
      'Менеджер паролей — единственный разумный способ управлять паролями',
    ],
  },
  {
    id: 'finance',
    icon: <CreditCard size={16} />,
    title: 'Финансовая безопасность',
    color: '#10b981',
    tips: [
      'Новые реквизиты по email — всегда звонить поставщику для проверки',
      'CEO просит перевод по email? Позвони ему лично прежде чем действовать',
      'Оплата в крипте незнакомому "партнёру" — 99% мошенничество',
      'BEC-атака: мошенники имитируют CEO через похожий email',
      'Крупные переводы должны требовать голосового подтверждения',
    ],
  },
  {
    id: 'mobile',
    icon: <Smartphone size={16} />,
    title: 'Мобильная безопасность',
    color: '#a855f7',
    tips: [
      'Устанавливай приложения только из официальных магазинов',
      'Калькулятор с доступом к микрофону — шпионское ПО',
      '"Ваш телефон заражён" во всплывающем окне — сам вирус и есть',
      'OTA-обновления должны иметь верифицированную подпись',
      'MDM позволяет удалённо отозвать вредоносное приложение',
    ],
  },
];

interface Props {
  onClose: () => void;
}

export default function KnowledgeModal({ onClose }: Props) {
  const [selected, setSelected] = useState<string>(ARTICLES[0].id);
  const article = ARTICLES.find(a => a.id === selected)!;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.85)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 100, fontFamily: 'monospace',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.88, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.88, y: 24 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        style={{
          background: '#07101e',
          border: '1px solid #8b5cf640',
          borderRadius: 18,
          width: 720, maxWidth: '95vw',
          maxHeight: '90vh',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 0 60px #8b5cf620',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '18px 24px', borderBottom: '1px solid #1e3a5f',
          flexShrink: 0,
        }}>
          <BookOpen size={18} color="#8b5cf6" />
          <span style={{ color: '#8b5cf6', fontSize: 12, letterSpacing: 3, fontWeight: 'bold' }}>
            БАЗА ЗНАНИЙ · КИБЕРБЕЗОПАСНОСТЬ
          </span>
          <button onClick={onClose} style={{
            marginLeft: 'auto', background: 'none', border: 'none',
            cursor: 'pointer', color: '#ffffff50', padding: 4,
          }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Sidebar */}
          <div style={{
            width: 200, flexShrink: 0,
            borderRight: '1px solid #1e3a5f',
            overflowY: 'auto', padding: '12px 8px',
            background: '#060d1a',
          }}>
            {ARTICLES.map(a => (
              <button key={a.id} onClick={() => setSelected(a.id)}
                style={{
                  width: '100%', textAlign: 'left',
                  padding: '9px 12px', borderRadius: 8, border: 'none',
                  background: selected === a.id ? `${a.color}18` : 'transparent',
                  borderLeft: selected === a.id ? `3px solid ${a.color}` : '3px solid transparent',
                  color: selected === a.id ? a.color : '#ffffff50',
                  fontSize: 11, cursor: 'pointer', fontFamily: 'monospace',
                  display: 'flex', alignItems: 'center', gap: 8,
                  transition: 'all 0.15s', marginBottom: 2,
                }}
              >
                <span style={{ color: selected === a.id ? a.color : '#ffffff30', flexShrink: 0 }}>
                  {a.icon}
                </span>
                {a.title}
              </button>
            ))}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div key={selected}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.18 }}
              style={{ flex: 1, overflowY: 'auto', padding: '24px 28px' }}
            >
              {/* Article header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: `${article.color}20`,
                  border: `1px solid ${article.color}50`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: article.color, flexShrink: 0,
                }}>
                  {article.icon}
                </div>
                <h2 style={{
                  margin: 0, fontSize: 16, fontWeight: 'bold',
                  color: '#e0eaff',
                }}>
                  {article.title}
                </h2>
              </div>

              {/* Tips */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {article.tips.map((tip, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 12,
                      background: `${article.color}0a`,
                      border: `1px solid ${article.color}20`,
                      borderRadius: 10, padding: '12px 16px',
                    }}
                  >
                    <span style={{
                      color: article.color, fontWeight: 'bold', fontSize: 12,
                      flexShrink: 0, marginTop: 1,
                    }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span style={{ color: '#c8d8e8', fontSize: 12, lineHeight: 1.65 }}>
                      {tip}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Footer hint */}
              <div style={{
                marginTop: 20, padding: '10px 14px',
                background: '#8b5cf610', border: '1px solid #8b5cf620',
                borderRadius: 8, color: '#8b5cf680', fontSize: 10,
              }}>
                💡 Эти знания помогут тебе правильно отвечать на задания в игре
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 24px', borderTop: '1px solid #1e3a5f',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexShrink: 0, background: '#060d1a',
        }}>
          <span style={{ color: '#ffffff25', fontSize: 10 }}>
            {ARTICLES.findIndex(a => a.id === selected) + 1} / {ARTICLES.length} разделов
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => {
                const idx = ARTICLES.findIndex(a => a.id === selected);
                if (idx > 0) setSelected(ARTICLES[idx - 1].id);
              }}
              disabled={ARTICLES.findIndex(a => a.id === selected) === 0}
              style={{
                padding: '7px 14px', background: 'transparent',
                border: '1px solid #1e3a5f', borderRadius: 8,
                color: '#ffffff50', cursor: 'pointer', fontFamily: 'monospace', fontSize: 11,
              }}
            >← Назад</button>
            <button
              onClick={() => {
                const idx = ARTICLES.findIndex(a => a.id === selected);
                if (idx < ARTICLES.length - 1) setSelected(ARTICLES[idx + 1].id);
                else onClose();
              }}
              style={{
                padding: '7px 14px',
                background: 'linear-gradient(135deg,#8b5cf620,#6d28d920)',
                border: '1px solid #8b5cf650', borderRadius: 8,
                color: '#8b5cf6', cursor: 'pointer', fontFamily: 'monospace', fontSize: 11,
                fontWeight: 'bold',
              }}
            >
              {ARTICLES.findIndex(a => a.id === selected) < ARTICLES.length - 1 ? 'Далее →' : 'Закрыть ✓'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
