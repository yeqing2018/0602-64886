export type GameState = 'idle' | 'playing' | 'paused' | 'gameover'

export interface TopState {
  x: number
  y: number
  rotation: number
  angularVelocity: number
  stability: number
  tiltAngle: number
  tiltDirection: number
  radius: number
}

export interface WhipState {
  isCharging: boolean
  chargePower: number
  isWhipping: boolean
  whipProgress: number
  whipAngle: number
  whipStartX: number
  whipStartY: number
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

export interface GameData {
  state: GameState
  score: number
  highScore: number
  top: TopState
  whip: WhipState
  particles: Particle[]
  elapsedTime: number
}

export const PHYSICS_CONFIG = {
  initialAngularVelocity: 9,
  frictionPerSecond: 0.75,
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
  targetFPS: 60
} as const
