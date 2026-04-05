import type { Room, Corridor } from '../types/game';

export const CORRIDORS: Corridor[] = [
  // Центр → Сообщения (вертикальный, сверху центра): заходит в центр и в комнату сообщений
  { id: 'c1', x: 1650, y: 520, width: 150, height: 480 },
  // Центр → Сервер (вертикальный, снизу центра): заходит в центр и в серверную
  { id: 'c2', x: 1650, y: 1400, width: 150, height: 350 },
  // Центр → Лево (горизонтальный): заходит в центр и в сетевую комнату
  { id: 'c3', x: 700, y: 1100, width: 750, height: 120 },
  // Центр → Право (горизонтальный): заходит в центр и в отдел аккаунтов
  { id: 'c4', x: 2150, y: 1100, width: 750, height: 120 },
  // Левый вертикальный: соединяет Почту, Сеть, Финансы
  { id: 'c5', x: 650, y: 580, width: 120, height: 1320 },
  // Правый вертикальный: соединяет Авторизацию, Аккаунты, Мобильную
  { id: 'c6', x: 2750, y: 580, width: 120, height: 1320 },
  // Верхний горизонтальный: соединяет Почту, Сообщения, Авторизацию
  { id: 'c7', x: 700, y: 400, width: 2250, height: 120 },
  // Нижний горизонтальный: соединяет Финансы, Сервер, Мобильную
  { id: 'c8', x: 700, y: 1800, width: 2300, height: 120 },
];

export function createRooms(): Room[] {
  return [
    {
      id: 'center',
      name: 'Центр управления',
      x: 1400, y: 950, width: 800, height: 500,
      color: '#1a365d',
      tasks: [],
      isCompromised: false,
    },
    {
      id: 'mail',
      name: 'Почтовый отдел',
      x: 200, y: 200, width: 600, height: 450,
      color: '#1e3a5f',
      tasks: [],
      isCompromised: false,
    },
    {
      id: 'messages',
      name: 'Комната сообщений',
      x: 1400, y: 150, width: 600, height: 450,
      color: '#1e3a5f',
      tasks: [],
      isCompromised: false,
    },
    {
      id: 'auth',
      name: 'Комната авторизации',
      x: 2800, y: 200, width: 600, height: 450,
      color: '#1e3a5f',
      tasks: [],
      isCompromised: false,
    },
    {
      id: 'network',
      name: 'Сетевая комната',
      x: 200, y: 1000, width: 550, height: 400,
      color: '#1e3a5f',
      tasks: [],
      isCompromised: false,
    },
    {
      id: 'server',
      name: 'Серверная',
      x: 1350, y: 1700, width: 700, height: 450,
      color: '#0f2744',
      tasks: [],
      isCompromised: false,
    },
    {
      id: 'accounts',
      name: 'Отдел аккаунтов',
      x: 2850, y: 1000, width: 550, height: 400,
      color: '#1e3a5f',
      tasks: [],
      isCompromised: false,
    },
    {
      id: 'finance',
      name: 'Финансовый терминал',
      x: 200, y: 1650, width: 550, height: 400,
      color: '#1a4731',
      tasks: [],
      isCompromised: false,
    },
    {
      id: 'mobile',
      name: 'Мобильная зона',
      x: 2850, y: 1650, width: 550, height: 400,
      color: '#4a1d6a',
      tasks: [],
      isCompromised: false,
    },
  ];
}

export function isWalkable(x: number, y: number, rooms: Room[], corridors: Corridor[]): boolean {
  // Check if point is inside any room or corridor (with small margin from outer walls only)
  const margin = 12;
  for (const room of rooms) {
    if (x >= room.x + margin && x <= room.x + room.width - margin &&
        y >= room.y + margin && y <= room.y + room.height - margin) {
      return true;
    }
  }
  for (const cor of corridors) {
    if (x >= cor.x + margin && x <= cor.x + cor.width - margin &&
        y >= cor.y + margin && y <= cor.y + cor.height - margin) {
      return true;
    }
  }
  return false;
}

export function getRoomCenter(room: Room): { x: number; y: number } {
  return { x: room.x + room.width / 2, y: room.y + room.height / 2 };
}

export function getRoomAtPoint(x: number, y: number, rooms: Room[]): Room | null {
  // Strict hit-test first
  for (const room of rooms) {
    if (x >= room.x && x <= room.x + room.width &&
        y >= room.y && y <= room.y + room.height) {
      return room;
    }
  }
  // Fallback: player may be in a corridor that overlaps a room boundary.
  // Return the closest room whose edge is within 160px.
  let best: Room | null = null;
  let bestDist = 160;
  for (const room of rooms) {
    const cx = room.x + room.width  / 2;
    const cy = room.y + room.height / 2;
    // Clamp point to room rect to get nearest point on/in rect
    const nearX = Math.max(room.x, Math.min(room.x + room.width,  x));
    const nearY = Math.max(room.y, Math.min(room.y + room.height, y));
    const dist  = Math.hypot(x - nearX, y - nearY);
    if (dist < bestDist) { bestDist = dist; best = room; void cx; void cy; }
  }
  return best;
}

export function clampToWalkable(
  newX: number, newY: number,
  oldX: number, oldY: number,
  rooms: Room[], corridors: Corridor[]
): { x: number; y: number } {
  if (isWalkable(newX, newY, rooms, corridors)) return { x: newX, y: newY };
  if (isWalkable(newX, oldY, rooms, corridors)) return { x: newX, y: oldY };
  if (isWalkable(oldX, newY, rooms, corridors)) return { x: oldX, y: newY };
  return { x: oldX, y: oldY };
}

export const MAP_WIDTH = 3600;
export const MAP_HEIGHT = 2400;
export const VIEW_WIDTH = 1200;
export const VIEW_HEIGHT = 700;

// World positions of special interactables in the center room
export const ACCUSATION_TERMINAL = { x: 1800, y: 1200 } as const; // center of center room
export const KNOWLEDGE_PC        = { x: 1470, y: 1030 } as const; // top-left area of center room

// Strict hit-test only — no fuzzy fallback (used for interactions)
export function getRoomAtPointStrict(x: number, y: number, rooms: Room[]): Room | null {
  for (const room of rooms) {
    if (x >= room.x && x <= room.x + room.width &&
        y >= room.y && y <= room.y + room.height) {
      return room;
    }
  }
  return null;
}
