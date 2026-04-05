import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface Section {
  id: string;
  icon: string;
  title: string;
  color: string;
  content: React.ReactNode;
}

const SECTIONS: Section[] = [
  {
    id: 'overview',
    icon: '🎮',
    title: 'Что такое CyberSus?',
    color: '#06b6d4',
    content: (
      <div>
        <p style={{ color:'#c8d8e8', fontSize:13, lineHeight:1.8, marginBottom:16 }}>
          <strong style={{ color:'#06b6d4' }}>CyberSus</strong> — одиночная игра в стиле Among Us,
          но в сеттинге кибербезопасности. Ты — специалист по ИБ в офисе,
          где среди 6 коллег-ботов скрывается <strong style={{ color:'#ef4444' }}>импостер</strong> — злоумышленник.
        </p>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:16 }}>
          {[
            { icon:'🗺️', label:'Карта 3600×2400', desc:'9 комнат, 8 коридоров' },
            { icon:'📋', label:'24 задания', desc:'3 на каждую из 8 комнат' },
            { icon:'🤖', label:'6 ботов-коллег', desc:'Один из них — импостер' },
            { icon:'🏆', label:'Цель', desc:'Вычислить и обвинить импостера' },
          ].map((c,i) => (
            <div key={i} style={{ background:'#06b6d410', border:'1px solid #06b6d420', borderRadius:10, padding:'12px 14px' }}>
              <div style={{ fontSize:22, marginBottom:6 }}>{c.icon}</div>
              <div style={{ color:'#e0eaff', fontSize:12, fontWeight:'bold' }}>{c.label}</div>
              <div style={{ color:'#ffffff50', fontSize:11, marginTop:3 }}>{c.desc}</div>
            </div>
          ))}
        </div>
        <div style={{ background:'#22c55e0d', border:'1px solid #22c55e30', borderRadius:10, padding:'12px 16px' }}>
          <div style={{ color:'#22c55e', fontSize:11, fontWeight:'bold', marginBottom:6 }}>✓ ПОБЕДА</div>
          <div style={{ color:'#c8d8e8', fontSize:12, lineHeight:1.7 }}>Правильно обвинить импостера в Центре управления</div>
        </div>
        <div style={{ background:'#ef44440d', border:'1px solid #ef444430', borderRadius:10, padding:'12px 16px', marginTop:8 }}>
          <div style={{ color:'#ef4444', fontSize:11, fontWeight:'bold', marginBottom:6 }}>✗ ПОРАЖЕНИЕ</div>
          <div style={{ color:'#c8d8e8', fontSize:12, lineHeight:1.7 }}>
            Уровень безопасности упал до 0% · Обвинил невиновного
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'controls',
    icon: '🕹️',
    title: 'Управление',
    color: '#38bdf8',
    content: (
      <div>
        <p style={{ color:'#c8d8e8', fontSize:13, lineHeight:1.7, marginBottom:16 }}>
          Управляй своим персонажем (голубой) по всей карте офиса.
        </p>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {[
            { keys:['W','A','S','D'], desc:'Движение персонажа (или стрелки ↑←↓→)' },
            { keys:['E'], desc:'Взаимодействие с терминалом / открыть задание' },
            { keys:['E'], desc:'Открыть меню обвинения (только в Центре управления)' },
          ].map((row,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:14, background:'#38bdf410', border:'1px solid #38bdf420', borderRadius:10, padding:'12px 16px' }}>
              <div style={{ display:'flex', gap:5, flexShrink:0 }}>
                {row.keys.map(k => (
                  <kbd key={k} style={{
                    background:'#0a1628', border:'1px solid #1e3a5f',
                    borderRadius:6, padding:'4px 10px',
                    color:'#38bdf4', fontSize:13, fontWeight:'bold', fontFamily:'monospace',
                    boxShadow:'0 2px 0 #06b6d430',
                  }}>{k}</kbd>
                ))}
              </div>
              <div style={{ color:'#c8d8e8', fontSize:12, lineHeight:1.6 }}>{row.desc}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop:16, background:'#38bdf408', border:'1px solid #38bdf420', borderRadius:10, padding:'12px 16px' }}>
          <div style={{ color:'#38bdf4', fontSize:11, fontWeight:'bold', marginBottom:8 }}>💡 ПОДСКАЗКИ</div>
          <ul style={{ margin:0, padding:'0 0 0 16px', color:'#c8d8e8', fontSize:12, lineHeight:2 }}>
            <li>Зелёный индикатор <strong style={{ color:'#22c55e' }}>[E]</strong> над терминалом — доступно задание</li>
            <li>Красный <strong style={{ color:'#ef4444' }}>⚠ [E]</strong> — активный саботаж, требует немедленного решения</li>
            <li>Оранжевый <strong style={{ color:'#f97316' }}>☠ СБРОС</strong> — задание сломано импостером</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: 'tasks',
    icon: '📋',
    title: 'Задания',
    color: '#22c55e',
    content: (
      <div>
        <p style={{ color:'#c8d8e8', fontSize:13, lineHeight:1.8, marginBottom:14 }}>
          В каждой из 8 рабочих комнат есть <strong style={{ color:'#22c55e' }}>3 терминала с заданиями</strong>.
          Подойди к терминалу, нажми <kbd style={{ background:'#0a1628', border:'1px solid #1e3a5f', borderRadius:4, padding:'2px 7px', color:'#22c55e', fontSize:12, fontFamily:'monospace' }}>E</kbd> и ответь на вопрос по кибербезопасности.
        </p>
        <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:14 }}>
          {[
            { room:'📧 Почтовый отдел',   theme:'Фишинг, вредоносные письма', penalty:'−12%', color:'#ef4444' },
            { room:'💬 Комната сообщений', theme:'Социальная инженерия в чатах', penalty:'−15%', color:'#ec4899' },
            { room:'🔐 Авторизация',       theme:'Поддельные формы входа, SQL', penalty:'−18%', color:'#3b82f6' },
            { room:'📡 Сетевая комната',   theme:'Wi-Fi атаки, MITM', penalty:'−15%', color:'#22c55e' },
            { room:'🖥️ Серверная',         theme:'Анализ логов, взломы', penalty:'−20%', color:'#38bdf8' },
            { room:'👤 Отдел аккаунтов',   theme:'Пароли, 2FA, ransomware', penalty:'−18%', color:'#f59e0b' },
            { room:'💰 Финансовый терминал',theme:'BEC, мошеннические переводы', penalty:'−22%', color:'#10b981' },
            { room:'📱 Мобильная зона',    theme:'Вредоносные приложения, OTA', penalty:'−12%', color:'#a855f7' },
          ].map((r,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, background:'#22c55e08', border:'1px solid #22c55e18', borderRadius:8, padding:'9px 14px' }}>
              <div style={{ flex:1 }}>
                <div style={{ color:'#e0eaff', fontSize:12, fontWeight:'bold' }}>{r.room}</div>
                <div style={{ color:'#ffffff50', fontSize:10, marginTop:2 }}>{r.theme}</div>
              </div>
              <div style={{ color:r.color, fontSize:11, fontWeight:'bold', flexShrink:0 }}>Штраф: {r.penalty}</div>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <div style={{ flex:1, background:'#22c55e0d', border:'1px solid #22c55e30', borderRadius:8, padding:'10px 14px' }}>
            <div style={{ color:'#22c55e', fontSize:11, fontWeight:'bold' }}>✓ Правильный ответ</div>
            <div style={{ color:'#c8d8e8', fontSize:11, marginTop:4 }}>+2% к безопасности</div>
          </div>
          <div style={{ flex:1, background:'#ef44440d', border:'1px solid #ef444430', borderRadius:8, padding:'10px 14px' }}>
            <div style={{ color:'#ef4444', fontSize:11, fontWeight:'bold' }}>✗ Неверный ответ</div>
            <div style={{ color:'#c8d8e8', fontSize:11, marginTop:4 }}>Штраф + комната скомпрометирована</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'impostor',
    icon: '🕵️',
    title: 'Импостер',
    color: '#ef4444',
    content: (
      <div>
        <p style={{ color:'#c8d8e8', fontSize:13, lineHeight:1.8, marginBottom:14 }}>
          Один из 6 ботов — <strong style={{ color:'#ef4444' }}>импостер</strong>. Он выглядит как обычный коллега,
          но тайно вредит системе безопасности.
        </p>
        <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:16 }}>
          {[
            { icon:'💀', title:'Взлом заданий', color:'#f97316', desc:'Импостер подходит к выполненным терминалам и сбрасывает их — задание нужно решать заново. Над терминалом появляется ☠ СБРОС.' },
            { icon:'🌊', title:'Запуск саботажей', color:'#ef4444', desc:'Находясь в комнате, импостер запускает уникальную кибератаку. Если не остановить за 50 секунд — −25% безопасности.' },
            { icon:'🚶', title:'Роуминг по картe', color:'#f59e0b', desc:'Импостер свободно перемещается между всеми комнатами, выбирая жертву — выполненное задание или комнату для саботажа.' },
          ].map((item,i) => (
            <div key={i} style={{ background:`${item.color}0d`, border:`1px solid ${item.color}30`, borderRadius:10, padding:'12px 16px', display:'flex', gap:12, alignItems:'flex-start' }}>
              <span style={{ fontSize:22, flexShrink:0 }}>{item.icon}</span>
              <div>
                <div style={{ color:item.color, fontSize:12, fontWeight:'bold', marginBottom:4 }}>{item.title}</div>
                <div style={{ color:'#c8d8e8', fontSize:12, lineHeight:1.65 }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ background:'#f59e0b0d', border:'1px solid #f59e0b30', borderRadius:10, padding:'12px 16px' }}>
          <div style={{ color:'#f59e0b', fontSize:11, fontWeight:'bold', marginBottom:6 }}>🔍 КАК ВЫЧИСЛИТЬ ИМПОСТЕРА</div>
          <ul style={{ margin:0, padding:'0 0 0 16px', color:'#c8d8e8', fontSize:12, lineHeight:2 }}>
            <li>Наблюдай — импостер долго стоит у уже выполненных терминалов</li>
            <li>Замечай, откуда начинаются саботажи — импостер рядом</li>
            <li>Боты-коллеги ходят только в свою комнату, импостер — везде</li>
            <li>Над головой импостера при взломе — значок 💀</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: 'sabotage',
    icon: '🚨',
    title: 'Саботажи',
    color: '#ef4444',
    content: (
      <div>
        <p style={{ color:'#c8d8e8', fontSize:13, lineHeight:1.8, marginBottom:14 }}>
          Саботажи — это уникальные кибератаки в 3 шага. Каждая комната имеет свой тип атаки.
          <strong style={{ color:'#ef4444' }}> Таймер: 50 секунд</strong>. Один неверный ответ — атака проходит.
        </p>
        <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:14 }}>
          {[
            { icon:'🌊', room:'Серверная',          type:'DDoS-атака',            desc:'Блокируй волны ботнета в 3 этапа' },
            { icon:'🔒', room:'Отдел аккаунтов',    type:'Ransomware',            desc:'Останови шифровальщик файлов' },
            { icon:'🕵️', room:'Сетевая комната',    type:'Man-in-the-Middle',     desc:'Найди и изолируй перехватчик' },
            { icon:'🎭', room:'Комната сообщений',  type:'Социальная инженерия',  desc:'Разоблачи фейкового сотрудника' },
            { icon:'📧', room:'Почтовый отдел',     type:'Фишинг-кампания',       desc:'Блокируй домены и включи DMARC' },
            { icon:'💉', room:'Авторизация',        type:'SQL-инъекция',          desc:'Закрой уязвимость в форме входа' },
            { icon:'📱', room:'Мобильная зона',     type:'Вредоносное OTA',       desc:'Отзови приложение через MDM' },
            { icon:'💸', room:'Финансовый терминал',type:'BEC-мошенничество',     desc:'Останови поддельный перевод CEO' },
          ].map((s,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, background:'#ef44440a', border:'1px solid #ef444420', borderRadius:8, padding:'9px 14px' }}>
              <span style={{ fontSize:18, flexShrink:0 }}>{s.icon}</span>
              <div style={{ flex:1 }}>
                <div style={{ color:'#e0eaff', fontSize:12, fontWeight:'bold' }}>{s.type}</div>
                <div style={{ color:'#ffffff40', fontSize:10 }}>{s.room} · {s.desc}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <div style={{ flex:1, background:'#22c55e0d', border:'1px solid #22c55e30', borderRadius:8, padding:'10px 14px' }}>
            <div style={{ color:'#22c55e', fontSize:11, fontWeight:'bold' }}>Нейтрализован</div>
            <div style={{ color:'#c8d8e8', fontSize:11, marginTop:4 }}>+5% к безопасности</div>
          </div>
          <div style={{ flex:1, background:'#ef44440d', border:'1px solid #ef444430', borderRadius:8, padding:'10px 14px' }}>
            <div style={{ color:'#ef4444', fontSize:11, fontWeight:'bold' }}>Провалился</div>
            <div style={{ color:'#c8d8e8', fontSize:11, marginTop:4 }}>−25% к безопасности</div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'bots',
    icon: '🤖',
    title: 'Боты-коллеги',
    color: '#8b5cf6',
    content: (
      <div>
        <p style={{ color:'#c8d8e8', fontSize:13, lineHeight:1.8, marginBottom:14 }}>
          6 ботов-коллег помогают тебе — каждый закреплён за своей комнатой и ведёт себя предсказуемо.
          Это помогает вычислить импостера по отклонениям в поведении.
        </p>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:14 }}>
          {[
            { name:'Алекс', color:'#ef4444', room:'Почтовый отдел' },
            { name:'Мария', color:'#22c55e', room:'Комната сообщений' },
            { name:'Дмитрий', color:'#3b82f6', room:'Авторизация' },
            { name:'Елена', color:'#f59e0b', room:'Сетевая комната' },
            { name:'Сергей', color:'#8b5cf6', room:'Отдел аккаунтов' },
            { name:'Анна', color:'#ec4899', room:'Финансовый терминал' },
          ].map((b,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:10, background:`${b.color}10`, border:`1px solid ${b.color}30`, borderRadius:8, padding:'10px 12px' }}>
              <svg width={24} height={30}><ellipse cx={12} cy={18} rx={10} ry={12} fill={b.color}/><ellipse cx={15} cy={12} rx={6} ry={5} fill="#a0e0ff" opacity={0.85}/><rect x={2} y={12} width={6} height={9} rx={2} fill={b.color} opacity={0.8}/></svg>
              <div>
                <div style={{ color:b.color, fontSize:12, fontWeight:'bold' }}>{b.name}</div>
                <div style={{ color:'#ffffff40', fontSize:10 }}>{b.room}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {[
            { icon:'🔧', title:'Помощь при ошибке', desc:'Если ты ответил неверно — ближайший свободный бот идёт к терминалу, решает задание и присылает уведомление с правильным ответом.' },
            { icon:'🚨', title:'Сбор при саботаже', desc:'При активном саботаже все боты бегут в комнату атаки и ждут, пока ты не нейтрализуешь угрозу.' },
          ].map((item,i) => (
            <div key={i} style={{ background:'#8b5cf60d', border:'1px solid #8b5cf630', borderRadius:10, padding:'12px 14px', display:'flex', gap:12 }}>
              <span style={{ fontSize:20, flexShrink:0 }}>{item.icon}</span>
              <div>
                <div style={{ color:'#8b5cf6', fontSize:12, fontWeight:'bold', marginBottom:4 }}>{item.title}</div>
                <div style={{ color:'#c8d8e8', fontSize:12, lineHeight:1.65 }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'accusation',
    icon: '⚖️',
    title: 'Обвинение',
    color: '#f59e0b',
    content: (
      <div>
        <p style={{ color:'#c8d8e8', fontSize:13, lineHeight:1.8, marginBottom:16 }}>
          Когда ты уверен, кто импостер — иди в <strong style={{ color:'#f59e0b' }}>Центр управления</strong>
          и нажми <kbd style={{ background:'#0a1628', border:'1px solid #1e3a5f', borderRadius:4, padding:'2px 7px', color:'#f59e0b', fontSize:12, fontFamily:'monospace' }}>E</kbd> у центрального терминала.
        </p>
        <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:16 }}>
          <div style={{ background:'#f59e0b0d', border:'2px solid #f59e0b40', borderRadius:12, padding:'16px 18px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <span style={{ fontSize:28 }}>⚖️</span>
              <div>
                <div style={{ color:'#f59e0b', fontSize:14, fontWeight:'bold' }}>Терминал обвинения</div>
                <div style={{ color:'#ffffff50', fontSize:11 }}>Только в Центре управления</div>
              </div>
            </div>
            <ul style={{ margin:0, padding:'0 0 0 16px', color:'#c8d8e8', fontSize:12, lineHeight:2 }}>
              <li>Откроется список всех 6 ботов с их цветами и именами</li>
              <li>Выбери того, кого считаешь импостером</li>
              <li>Решение окончательное — отмены нет</li>
            </ul>
          </div>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <div style={{ flex:1, background:'#22c55e0d', border:'1px solid #22c55e30', borderRadius:10, padding:'14px 16px', textAlign:'center' }}>
            <div style={{ fontSize:28, marginBottom:6 }}>🏆</div>
            <div style={{ color:'#22c55e', fontSize:12, fontWeight:'bold' }}>Правильно!</div>
            <div style={{ color:'#c8d8e8', fontSize:11, marginTop:4 }}>Победа! Система защищена</div>
          </div>
          <div style={{ flex:1, background:'#ef44440d', border:'1px solid #ef444430', borderRadius:10, padding:'14px 16px', textAlign:'center' }}>
            <div style={{ fontSize:28, marginBottom:6 }}>💀</div>
            <div style={{ color:'#ef4444', fontSize:12, fontWeight:'bold' }}>Неверно!</div>
            <div style={{ color:'#c8d8e8', fontSize:11, marginTop:4 }}>Поражение — невиновный отстранён</div>
          </div>
        </div>
        <div style={{ marginTop:12, background:'#f59e0b0d', border:'1px solid #f59e0b20', borderRadius:8, padding:'10px 14px', color:'#f59e0b80', fontSize:11, textAlign:'center' }}>
          💡 Не торопись! Наблюдай за поведением ботов прежде чем обвинять
        </div>
      </div>
    ),
  },
  {
    id: 'security',
    icon: '🛡️',
    title: 'Уровень безопасности',
    color: '#22c55e',
    content: (
      <div>
        <p style={{ color:'#c8d8e8', fontSize:13, lineHeight:1.8, marginBottom:14 }}>
          Уровень безопасности — главный ресурс игры. Начинается с <strong style={{ color:'#22c55e' }}>100%</strong>.
          Упадёт до 0% — поражение.
        </p>
        <div style={{ marginBottom:14 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
            <span style={{ color:'#22c55e', fontSize:11 }}>100%</span>
            <span style={{ color:'#f59e0b', fontSize:11 }}>50%</span>
            <span style={{ color:'#ef4444', fontSize:11 }}>0%</span>
          </div>
          <div style={{ background:'#0f1a2e', borderRadius:6, height:12, overflow:'hidden', position:'relative' }}>
            <div style={{ position:'absolute', left:0, top:0, bottom:0, width:'70%', background:'linear-gradient(90deg,#22c55e,#f59e0b,#ef4444)', borderRadius:6 }}/>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
            <span style={{ color:'#22c55e80', fontSize:9 }}>Безопасно</span>
            <span style={{ color:'#f59e0b80', fontSize:9 }}>Опасно</span>
            <span style={{ color:'#ef444480', fontSize:9 }}>Критично</span>
          </div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {[
            { label:'Правильный ответ на задание', change:'+2%', color:'#22c55e', icon:'✓' },
            { label:'Нейтрализованный саботаж', change:'+5%', color:'#22c55e', icon:'🛡️' },
            { label:'Неверный ответ (зависит от комнаты)', change:'−12%…−22%', color:'#ef4444', icon:'✗' },
            { label:'Неверный ответ на саботаж', change:'−20%', color:'#ef4444', icon:'💥' },
            { label:'Пропущенный саботаж (таймер)', change:'−25%', color:'#ef4444', icon:'⏰' },
            { label:'Каждая ошибка ускоряет следующий саботаж', change:'×1.3', color:'#f97316', icon:'⚡' },
          ].map((row,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, background:`${row.color}08`, border:`1px solid ${row.color}20`, borderRadius:8, padding:'9px 14px' }}>
              <span style={{ fontSize:16, flexShrink:0 }}>{row.icon}</span>
              <div style={{ flex:1, color:'#c8d8e8', fontSize:12 }}>{row.label}</div>
              <div style={{ color:row.color, fontSize:13, fontWeight:'bold', flexShrink:0 }}>{row.change}</div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
];

interface Props {
  onClose: () => void;
}

export default function HowToPlayModal({ onClose }: Props) {
  const [idx, setIdx] = useState(0);
  const section = SECTIONS[idx];

  return (
    <motion.div
      initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.88)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:150, fontFamily:'monospace' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale:0.88, y:24 }} animate={{ scale:1, y:0 }} exit={{ scale:0.88, y:24 }}
        transition={{ type:'spring', stiffness:280, damping:26 }}
        style={{
          background:'#07101e', border:'1px solid #1e3a5f',
          borderRadius:20, width:700, maxWidth:'95vw', maxHeight:'90vh',
          display:'flex', flexDirection:'column',
          boxShadow:'0 0 80px #06b6d415',
          overflow:'hidden',
        }}
      >
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', gap:12, padding:'18px 24px', borderBottom:'1px solid #1e3a5f', flexShrink:0 }}>
          <span style={{ fontSize:22 }}>❓</span>
          <span style={{ color:'#06b6d4', fontSize:12, letterSpacing:3, fontWeight:'bold' }}>КАК ИГРАТЬ · CYBERSUS</span>
          <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ color:'#ffffff30', fontSize:11 }}>{idx+1} / {SECTIONS.length}</span>
            <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'#ffffff50', padding:4 }}>
              <X size={18}/>
            </button>
          </div>
        </div>

        {/* Section tabs — horizontal scroll */}
        <div style={{ display:'flex', gap:4, padding:'10px 16px', borderBottom:'1px solid #1e3a5f', overflowX:'auto', flexShrink:0, scrollbarWidth:'none' }}>
          {SECTIONS.map((s,i) => (
            <button key={s.id} onClick={() => setIdx(i)}
              style={{
                flexShrink:0, padding:'6px 12px', border:'none', borderRadius:8,
                background: idx===i ? `${s.color}20` : 'transparent',
                color: idx===i ? s.color : '#ffffff30',
                fontSize:10, fontWeight:'bold', cursor:'pointer', fontFamily:'monospace',
                borderBottom: idx===i ? `2px solid ${s.color}` : '2px solid transparent',
                transition:'all 0.15s', display:'flex', alignItems:'center', gap:5,
              }}
            >
              <span>{s.icon}</span>{s.title}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex:1, overflowY:'auto', padding:'24px 28px' }}>
          <AnimatePresence mode="wait">
            <motion.div key={idx}
              initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-16 }}
              transition={{ duration:0.18 }}
            >
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
                <div style={{ width:42, height:42, borderRadius:12, background:`${section.color}18`, border:`1px solid ${section.color}40`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>
                  {section.icon}
                </div>
                <h2 style={{ margin:0, fontSize:17, fontWeight:'bold', color:'#e0eaff' }}>{section.title}</h2>
              </div>
              {section.content}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer nav */}
        <div style={{ padding:'14px 24px', borderTop:'1px solid #1e3a5f', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0, background:'#060d1a' }}>
          <button onClick={() => setIdx(i => Math.max(0, i-1))} disabled={idx===0}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 16px', background:'transparent', border:'1px solid #1e3a5f', borderRadius:9, color: idx===0 ? '#ffffff20' : '#ffffff60', cursor: idx===0 ? 'default' : 'pointer', fontFamily:'monospace', fontSize:11 }}>
            <ChevronLeft size={14}/> Назад
          </button>

          {/* Dot indicators */}
          <div style={{ display:'flex', gap:5 }}>
            {SECTIONS.map((_,i) => (
              <button key={i} onClick={() => setIdx(i)}
                style={{ width: i===idx ? 18 : 6, height:6, borderRadius:3, border:'none', background: i===idx ? section.color : '#1e3a5f', cursor:'pointer', transition:'all 0.2s', padding:0 }}
              />
            ))}
          </div>

          <button
            onClick={() => idx < SECTIONS.length-1 ? setIdx(i => i+1) : onClose()}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 16px', background: idx===SECTIONS.length-1 ? `${section.color}20` : 'transparent', border:`1px solid ${idx===SECTIONS.length-1 ? section.color : '#1e3a5f'}`, borderRadius:9, color: idx===SECTIONS.length-1 ? section.color : '#ffffff60', cursor:'pointer', fontFamily:'monospace', fontSize:11, fontWeight: idx===SECTIONS.length-1 ? 'bold' : 'normal' }}>
            {idx < SECTIONS.length-1 ? <>Далее <ChevronRight size={14}/></> : <>Играть ✓</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
