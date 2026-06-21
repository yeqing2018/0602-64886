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
  initialAngularVelocity: 0.15,
  frictionCoefficient: 0.9985,
  minAngularVelocity: 0.005,
  whipPowerMultiplier: 0.0008,
  maxChargePower: 100,
  chargeRate: 1.2,
  stabilityHighSpeed: 0.08,
  stabilityLowSpeed: 0.01,
  scoreMultiplier: 10,
  maxAngularVelocity: 0.3,
  whipAnimationSpeed: 0.08,
  tiltRecoveryRate: 0.02,
  tiltIncreaseRate: 0.003,
  gameOverTiltAngle: 0.8
} as const
