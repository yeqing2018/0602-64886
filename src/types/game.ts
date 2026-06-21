export type GameState = 'idle' | 'playing' | 'paused' | 'gameover'
export type GameMode = 'menu' | 'training' | 'battle' | 'customize'
export type SceneType = 'wood' | 'ice' | 'sand' | 'stone'
export type TopMaterial = 'wood' | 'plastic' | 'metal' | 'ceramic'

export interface TopAppearance {
  bodyColor: string
  ringColor1: string
  ringColor2: string
  tipColor: string
  glowColor: string
}

export interface TopStats {
  maxSpeed: number
  stability: number
  collisionResistance: number
  whipEfficiency: number
}

export interface TopTemplate {
  id: string
  name: string
  description: string
  material: TopMaterial
  baseRadius: number
  baseMass: number
  baseMomentOfInertia: number
  frictionMultiplier: number
  whipTransferEfficiency: number
  collisionResistance: number
  defaultAppearance: TopAppearance
  stats: TopStats
  unlocked: boolean
  price: number
}

export interface SceneConfig {
  type: SceneType
  name: string
  description: string
  icon: string
  groundColors: [string, string, string]
  gridColor: string
  textureColor: string
  frictionMultiplier: number
  particleColor: string
  dustEnabled: boolean
}

export interface TopState {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  angularVelocity: number
  stability: number
  tiltAngle: number
  tiltDirection: number
  radius: number
  mass: number
  momentOfInertia: number
  frictionMultiplier: number
  whipEfficiency: number
  collisionResistance: number
  appearance: TopAppearance
  isPlayer: boolean
  isActive: boolean
  score: number
  _tiltRandomTimer: number
}

export interface WhipState {
  isCharging: boolean
  chargePower: number
  isWhipping: boolean
  whipProgress: number
  whipAngle: number
  whipStartX: number
  whipStartY: number
  targetTopId: string
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

export interface CollisionEvent {
  aId: string
  bId: string
  impulse: number
  x: number
  y: number
}

export interface GameData {
  state: GameState
  mode: GameMode
  scene: SceneType
  score: number
  highScore: number
  coins: number
  selectedTopId: string
  opponentTopId: string
  tops: TopState[]
  whip: WhipState
  particles: Particle[]
  collisions: CollisionEvent[]
  elapsedTime: number
  battleWinner: string | null
}

export const PHYSICS_CONFIG = {
  initialAngularVelocity: 9,
  baseFrictionPerSecond: 0.75,
  minAngularVelocity: 0.3,
  whipPowerMultiplier: 0.036,
  maxChargePower: 100,
  chargeRatePerSecond: 72,
  stabilityHighSpeed: 7,
  stabilityLowSpeed: 0.6,
  scoreMultiplier: 10,
  maxAngularVelocity: 18,
  whipAnimationSpeed: 4.8,
  tiltRecoveryRate: 1.2,
  tiltIncreaseRate: 0.5,
  gameOverTiltAngle: 0.8,
  targetFPS: 60,
  bounceRestitution: 0.6,
  collisionVelocityTransfer: 0.3,
  minCollisionSpeed: 2,
  aiWhipInterval: [1.5, 3.0] as [number, number],
  aiWhipPower: [0.5, 0.95] as [number, number]
} as const

export const TOP_TEMPLATES: TopTemplate[] = [
  {
    id: 'classic-wood',
    name: '经典木陀螺',
    description: '传统木质陀螺，平衡性好，适合新手',
    material: 'wood',
    baseRadius: 60,
    baseMass: 1,
    baseMomentOfInertia: 0.5,
    frictionMultiplier: 1.0,
    whipTransferEfficiency: 1.0,
    collisionResistance: 1.0,
    defaultAppearance: {
      bodyColor: '#DAA520',
      ringColor1: '#FF4500',
      ringColor2: '#FFD700',
      tipColor: '#2F1810',
      glowColor: '#FFD700'
    },
    stats: {
      maxSpeed: 12,
      stability: 0.8,
      collisionResistance: 1.0,
      whipEfficiency: 1.0
    },
    unlocked: true,
    price: 0
  },
  {
    id: 'speed-plastic',
    name: '极速塑料',
    description: '轻量化设计，旋转速度快但抗撞性差',
    material: 'plastic',
    baseRadius: 55,
    baseMass: 0.7,
    baseMomentOfInertia: 0.35,
    frictionMultiplier: 0.85,
    whipTransferEfficiency: 1.25,
    collisionResistance: 0.7,
    defaultAppearance: {
      bodyColor: '#00BFFF',
      ringColor1: '#FF1493',
      ringColor2: '#00FFFF',
      tipColor: '#1a1a2e',
      glowColor: '#00FFFF'
    },
    stats: {
      maxSpeed: 16,
      stability: 0.6,
      collisionResistance: 0.7,
      whipEfficiency: 1.3
    },
    unlocked: true,
    price: 500
  },
  {
    id: 'titan-metal',
    name: '钢铁战士',
    description: '金属材质，重量大，抗碰撞能力强',
    material: 'metal',
    baseRadius: 65,
    baseMass: 1.8,
    baseMomentOfInertia: 0.9,
    frictionMultiplier: 1.25,
    whipTransferEfficiency: 0.75,
    collisionResistance: 1.6,
    defaultAppearance: {
      bodyColor: '#C0C0C0',
      ringColor1: '#FF0000',
      ringColor2: '#FFD700',
      tipColor: '#2F2F2F',
      glowColor: '#FF6347'
    },
    stats: {
      maxSpeed: 9,
      stability: 0.9,
      collisionResistance: 1.5,
      whipEfficiency: 0.7
    },
    unlocked: false,
    price: 1200
  },
  {
    id: 'jade-ceramic',
    name: '翡翠青瓷',
    description: '陶瓷材质，摩擦力极小，持久旋转',
    material: 'ceramic',
    baseRadius: 58,
    baseMass: 1.2,
    baseMomentOfInertia: 0.6,
    frictionMultiplier: 0.6,
    whipTransferEfficiency: 0.9,
    collisionResistance: 0.85,
    defaultAppearance: {
      bodyColor: '#2E8B57',
      ringColor1: '#DA70D6',
      ringColor2: '#98FB98',
      tipColor: '#0a1f0a',
      glowColor: '#98FB98'
    },
    stats: {
      maxSpeed: 14,
      stability: 0.85,
      collisionResistance: 0.85,
      whipEfficiency: 0.9
    },
    unlocked: false,
    price: 2000
  }
]

export const SCENE_CONFIGS: Record<SceneType, SceneConfig> = {
  wood: {
    type: 'wood',
    name: '木质场地',
    description: '平整木板地，摩擦力适中',
    icon: '🪵',
    groundColors: ['#8B7355', '#6B5344', '#4A3728'],
    gridColor: 'rgba(139, 90, 43, 0.3)',
    textureColor: 'rgba(101, 67, 33, 0.15)',
    frictionMultiplier: 1.0,
    particleColor: '#8B7355',
    dustEnabled: true
  },
  ice: {
    type: 'ice',
    name: '冰面场地',
    description: '光滑冰面，摩擦力极小，碰撞更滑',
    icon: '🧊',
    groundColors: ['#E0F7FA', '#B3E5FC', '#81D4FA'],
    gridColor: 'rgba(0, 150, 200, 0.2)',
    textureColor: 'rgba(255, 255, 255, 0.25)',
    frictionMultiplier: 0.35,
    particleColor: '#E0F7FA',
    dustEnabled: false
  },
  sand: {
    type: 'sand',
    name: '沙地场地',
    description: '粗糙沙地，摩擦力大，陀螺容易减速',
    icon: '🏜️',
    groundColors: ['#DEB887', '#D2B48C', '#C4A66A'],
    gridColor: 'rgba(139, 119, 42, 0.3)',
    textureColor: 'rgba(160, 120, 60, 0.2)',
    frictionMultiplier: 2.0,
    particleColor: '#DEB887',
    dustEnabled: true
  },
  stone: {
    type: 'stone',
    name: '石板场地',
    description: '坚硬石板，碰撞反弹更强烈',
    icon: '🪨',
    groundColors: ['#708090', '#5A6A7A', '#4A5568'],
    gridColor: 'rgba(100, 120, 140, 0.3)',
    textureColor: 'rgba(80, 100, 120, 0.2)',
    frictionMultiplier: 1.15,
    particleColor: '#708090',
    dustEnabled: false
  }
}
