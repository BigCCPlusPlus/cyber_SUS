export interface Room {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  tasks: Task[];
  isCompromised: boolean;
  sabotage?: Sabotage;
}

export interface Corridor {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Task {
  id: string;
  roomId: string;
  title: string;
  question: string;
  options: string[];
  correctIndex: number;
  completed: boolean;
  penaltyPercent: number;
  incidentMessage: string;
}

// ── Sabotage mini-game types ──────────────────────────────────────────────

export type SabotageKind =
  | 'phishing_wave' // mail     — фишинг-кампания
  | 'wire_fraud'    // finance  — скимминг / мошенничество
  | 'ransomware'    // accounts — брутфорс / подбор пароля
  | 'social_eng'    // messages — социальная инженерия / вишинг
  | 'ddos'          // server   — инсайдерская угроза
  | 'mitm'          // network  — Evil Twin / MITM
  | 'sql_inject'    // auth     — SQL-инъекция
  | 'malware_ota';  // mobile   — шпионское ПО

export interface SabotageStep {
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface Sabotage {
  id: string;
  roomId: string;
  kind: SabotageKind;
  title: string;
  description: string;
  /** Multi-step mini-game steps */
  steps: SabotageStep[];
  timer: number;
  active: boolean;
}

export interface Bot {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  state: 'idle' | 'walking' | 'working';
  mode: 'home' | 'fixing' | 'breaking' | 'sabotage_gather' | 'returning';
  isImpostor: boolean;
  facingLeft: boolean;
  waitTimer: number;
  targetRoomId: string | null;
  homeRoomId: string;
  fixTaskId: string | null;
  /** Task id the impostor is currently breaking */
  breakTaskId: string | null;
  /** Cooldown before impostor can break next task (ms) */
  breakCooldown: number;
  sabotageTimer: number;
  sabotageCooldown: number;
}

export interface Player {
  x: number;
  y: number;
  facingLeft: boolean;
  moving: boolean;
}

export interface Camera {
  x: number;
  y: number;
}

export interface Incident {
  id: string;
  message: string;
  roomName: string;
  timestamp: number;
}

export interface BotNotification {
  id: string;
  botId: string;
  botName: string;
  botColor: string;
  taskTitle: string;
  correctAnswer: string;
  timestamp: number;
}

export interface ActiveSabotage {
  sabotage: Sabotage;
  roomId: string;
  roomName: string;
  timeLeft: number;
  /** Current step index in the mini-game */
  currentStep: number;
  /** Steps already passed */
  stepsCompleted: number;
}

export interface GameState {
  player: Player;
  camera: Camera;
  bots: Bot[];
  rooms: Room[];
  corridors: Corridor[];
  securityLevel: number;
  tasksCompleted: number;
  totalTasks: number;
  activeSabotage: ActiveSabotage | null;
  incidents: Incident[];
  gamePhase: 'playing' | 'won' | 'lost';
  impostorId: string;
  lostReason?: string;
  showTaskModal: boolean;
  currentTask: Task | null;
  showAccusation: boolean;
  showSabotageModal: boolean;
  currentSabotage: Sabotage | null;
  showKnowledge: boolean;
  message: { text: string; type: 'success' | 'error' } | null;
  compromisedCount: number;
  errorFlash: boolean;
  sabotageIntervalMultiplier: number;
  botNotifications: BotNotification[];
  activeSabotageRoomId: string | null;
  brokenTaskIds: string[];

}
