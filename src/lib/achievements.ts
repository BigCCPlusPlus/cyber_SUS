export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  secret?: boolean;
  /** Returns true if unlocked given cumulative stats + last game result */
  check: (ctx: AchievCtx) => boolean;
}

export interface AchievCtx {
  gamesPlayed: number;
  bestSecurity: number;
  totalTasksDone: number;
  /** Last game */
  lastWon: boolean;
  lastSecurity: number;
  lastTasksDone: number;
  lastTotalTasks: number;
  lastCompromised: number;
  lastSabotagesNeutralized: number;
  lastImpostorFound: boolean;
  lastPerfect: boolean; // won with 100% security
  lastNoMistakes: boolean; // won without any compromised rooms
  lastFastWin: boolean; // won in under 3 minutes
}

export const ALL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_win',
    icon: '🏆',
    title: 'Первая победа',
    description: 'Впервые успешно вычислить импостера',
    check: ctx => ctx.lastWon,
  },
  {
    id: 'perfect_security',
    icon: '🛡️',
    title: 'Неприступная крепость',
    description: 'Завершить игру с уровнем безопасности 100%',
    check: ctx => ctx.lastWon && ctx.lastPerfect,
  },
  {
    id: 'no_compromised',
    icon: '✅',
    title: 'Чистый офис',
    description: 'Победить без единой скомпрометированной комнаты',
    check: ctx => ctx.lastWon && ctx.lastNoMistakes,
  },
  {
    id: 'all_tasks',
    icon: '📋',
    title: 'Всё под контролем',
    description: 'Выполнить все 24 задания за одну игру',
    check: ctx => ctx.lastTasksDone >= 24,
  },
  {
    id: 'sabotage_stopper',
    icon: '🚨',
    title: 'Антисаботажник',
    description: 'Нейтрализовать 3 саботажа за одну игру',
    check: ctx => ctx.lastSabotagesNeutralized >= 3,
  },
  {
    id: 'veteran',
    icon: '🎖️',
    title: 'Ветеран',
    description: 'Сыграть 10 игр',
    check: ctx => ctx.gamesPlayed >= 10,
  },
  {
    id: 'centurion',
    icon: '💯',
    title: 'Центурион',
    description: 'Решить суммарно 100 заданий',
    check: ctx => ctx.totalTasksDone >= 100,
  },
  {
    id: 'survivor',
    icon: '💀',
    title: 'Выживший',
    description: 'Победить с уровнем безопасности ниже 10%',
    check: ctx => ctx.lastWon && ctx.lastSecurity < 10,
  },
  {
    id: 'detective',
    icon: '🔍',
    title: 'Детектив',
    description: 'Правильно обвинить импостера 5 раз',
    check: ctx => ctx.gamesPlayed >= 5 && ctx.lastImpostorFound,
  },
  {
    id: 'fast_agent',
    icon: '⚡',
    title: 'Молниеносный агент',
    description: 'Победить за менее чем 3 минуты',
    check: ctx => ctx.lastWon && ctx.lastFastWin,
  },
  {
    id: 'resilient',
    icon: '🔄',
    title: 'Несгибаемый',
    description: 'Победить после того, как 5+ комнат были скомпрометированы',
    check: ctx => ctx.lastWon && ctx.lastCompromised >= 5,
  },
  {
    id: 'cyber_expert',
    icon: '🧠',
    title: 'Эксперт кибербезопасности',
    description: 'Получить все остальные достижения',
    check: ctx => ctx.gamesPlayed >= 10 && ctx.bestSecurity >= 90 && ctx.totalTasksDone >= 100,
  },
];

export function checkNewAchievements(
  ctx: AchievCtx,
  alreadyUnlocked: string[]
): string[] {
  const newOnes: string[] = [];
  for (const ach of ALL_ACHIEVEMENTS) {
    if (!alreadyUnlocked.includes(ach.id) && ach.check(ctx)) {
      newOnes.push(ach.id);
    }
  }
  return newOnes;
}
