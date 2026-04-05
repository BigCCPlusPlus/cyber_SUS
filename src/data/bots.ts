import type { Bot } from '../types/game';
import { createRooms } from './mapData';

const BOT_NAMES  = ['Алекс', 'Мария', 'Дмитрий', 'Елена', 'Сергей', 'Анна'];
const BOT_COLORS = ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];
const HOME_ROOMS = ['mail', 'messages', 'auth', 'network', 'accounts', 'finance'];

export function createBots(): { bots: Bot[]; impostorId: string } {
  const impostorIndex = Math.floor(Math.random() * 6);
  const rooms = createRooms();

  const bots: Bot[] = BOT_NAMES.map((name, i) => {
    const homeRoomId = HOME_ROOMS[i];
    const homeRoom   = rooms.find(r => r.id === homeRoomId)!;
    const spawnX = homeRoom.x + homeRoom.width  / 2 + (Math.random() - 0.5) * 80;
    const spawnY = homeRoom.y + homeRoom.height / 2 + (Math.random() - 0.5) * 60;

    return {
      id:            `bot_${i}`,
      name,
      color:         BOT_COLORS[i],
      x:             spawnX,
      y:             spawnY,
      targetX:       spawnX,
      targetY:       spawnY,
      state:         'idle',
      mode:          'home',
      isImpostor:    i === impostorIndex,
      facingLeft:    false,
      waitTimer:     1000 + Math.random() * 2000,
      targetRoomId:  homeRoomId,
      homeRoomId,
      fixTaskId:     null,
      breakTaskId:   null,
      breakCooldown: 0,
      sabotageTimer: 0,
      sabotageCooldown: 0,
    };
  });

  return { bots, impostorId: bots[impostorIndex].id };
}
