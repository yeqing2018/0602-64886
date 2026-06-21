import { defineStore } from 'pinia'
import type { GameState, TopState, WhipState, Particle } from '../types/game'
import { PHYSICS_CONFIG } from '../types/game'

const HIGH_SCORE_KEY = 'spinning-top-high-score'

function createInitialTop(canvasWidth: number, canvasHeight: number): TopState {
  return {
    x: canvasWidth / 2,
    y: canvasHeight / 2 + 50,
    rotation: 0,
    angularVelocity: 0,
    stability: 100,
    tiltAngle: 0,
    tiltDirection: 0,
    radius: 60
  }
}

function createInitialWhip(canvasWidth: number, canvasHeight: number): WhipState {
  return {
    isCharging: false,
    chargePower: 0,
    isWhipping: false,
    whipProgress: 0,
    whipAngle: -Math.PI / 4,
    whipStartX: canvasWidth * 0.15,
    whipStartY: canvasHeight * 0.75
  }
}

export const useGameStore = defineStore('game', {
  state: () => ({
    state: 'idle' as GameState,
    score: 0,
    highScore: 0,
    canvasWidth: 960,
    canvasHeight: 600,
    top: createInitialTop(960, 600) as TopState,
    whip: createInitialWhip(960, 600) as WhipState,
    particles: [] as Particle[],
    elapsedTime: 0
  }),

  actions: {
    loadHighScore() {
      const saved = localStorage.getItem(HIGH_SCORE_KEY)
      if (saved) {
        this.highScore = parseInt(saved, 10) || 0
      }
    },

    saveHighScore() {
      if (this.score > this.highScore) {
        this.highScore = this.score
        localStorage.setItem(HIGH_SCORE_KEY, this.highScore.toString())
      }
    },

    setCanvasSize(width: number, height: number) {
      this.canvasWidth = width
      this.canvasHeight = height
      this.top.x = width / 2
      this.top.y = height / 2 + 50
      this.whip.whipStartX = width * 0.15
      this.whip.whipStartY = height * 0.75
    },

    startGame() {
      this.loadHighScore()
      this.score = 0
      this.elapsedTime = 0
      this.particles = []
      this.top = createInitialTop(this.canvasWidth, this.canvasHeight)
      this.top.angularVelocity = PHYSICS_CONFIG.initialAngularVelocity
      this.whip = createInitialWhip(this.canvasWidth, this.canvasHeight)
      this.state = 'playing'
    },

    pauseGame() {
      if (this.state === 'playing') {
        this.state = 'paused'
      }
    },

    resumeGame() {
      if (this.state === 'paused') {
        this.state = 'playing'
      }
    },

    endGame() {
      this.state = 'gameover'
      this.saveHighScore()
    },

    resetToIdle() {
      this.state = 'idle'
    },

    addScore(delta: number) {
      this.score += Math.floor(delta * PHYSICS_CONFIG.scoreMultiplier)
    },

    addElapsedTime(delta: number) {
      this.elapsedTime += delta
    },

    updateTopRotation() {
      this.top.rotation += this.top.angularVelocity
      if (this.top.rotation > Math.PI * 2) {
        this.top.rotation -= Math.PI * 2
      }
      if (this.top.rotation < 0) {
        this.top.rotation += Math.PI * 2
      }
    },

    applyFriction() {
      this.top.angularVelocity *= PHYSICS_CONFIG.frictionCoefficient
      if (this.top.angularVelocity < PHYSICS_CONFIG.minAngularVelocity) {
        this.top.angularVelocity = PHYSICS_CONFIG.minAngularVelocity
      }
    },

    calculateStability() {
      const { angularVelocity } = this.top
      const { stabilityHighSpeed, stabilityLowSpeed } = PHYSICS_CONFIG

      if (angularVelocity >= stabilityHighSpeed) {
        this.top.stability = 100
      } else if (angularVelocity <= stabilityLowSpeed) {
        this.top.stability = 0
      } else {
        const ratio = (angularVelocity - stabilityLowSpeed) / (stabilityHighSpeed - stabilityLowSpeed)
        this.top.stability = ratio * 100
      }
    },

    updateTilt() {
      const stabilityFactor = this.top.stability / 100

      if (stabilityFactor > 0.7) {
        this.top.tiltAngle = Math.max(0, this.top.tiltAngle - PHYSICS_CONFIG.tiltRecoveryRate)
      } else {
        this.top.tiltAngle += PHYSICS_CONFIG.tiltIncreaseRate * (1 - stabilityFactor)
        if (Math.random() < 0.02) {
          this.top.tiltDirection = Math.random() * Math.PI * 2
        }
      }

      if (this.top.tiltAngle >= PHYSICS_CONFIG.gameOverTiltAngle) {
        this.endGame()
      }
    },

    whipImpact(power: number) {
      const normalizedPower = power / PHYSICS_CONFIG.maxChargePower
      const velocityIncrease = normalizedPower * PHYSICS_CONFIG.whipPowerMultiplier * 100
      this.top.angularVelocity += velocityIncrease

      if (this.top.angularVelocity > PHYSICS_CONFIG.maxAngularVelocity) {
        this.top.angularVelocity = PHYSICS_CONFIG.maxAngularVelocity
      }

      this.top.tiltAngle = Math.max(0, this.top.tiltAngle - normalizedPower * 0.1)
      this.createWhipParticles(normalizedPower)
    },

    createWhipParticles(power: number) {
      const particleCount = Math.floor(8 + power * 15)
      const colors = ['#FFD700', '#FFA500', '#FF6347', '#DAA520']

      for (let i = 0; i < particleCount; i++) {
        const angle = this.top.rotation + Math.random() * Math.PI - Math.PI / 2
        const distance = this.top.radius * (0.8 + Math.random() * 0.4)

        this.particles.push({
          x: this.top.x + Math.cos(angle) * distance,
          y: this.top.y + Math.sin(angle) * distance,
          vx: Math.cos(angle) * (2 + Math.random() * 4),
          vy: Math.sin(angle) * (2 + Math.random() * 4) - 2,
          life: 1,
          maxLife: 30 + Math.random() * 20,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2 + Math.random() * 3 * power
        })
      }
    },

    createDustParticles() {
      if (this.top.angularVelocity > 0.05 && Math.random() < 0.3) {
        this.particles.push({
          x: this.top.x + (Math.random() - 0.5) * this.top.radius,
          y: this.top.y + this.top.radius * 0.4,
          vx: (Math.random() - 0.5) * 1,
          vy: -Math.random() * 0.5,
          life: 1,
          maxLife: 20 + Math.random() * 15,
          color: '#8B7355',
          size: 1.5 + Math.random() * 2
        })
      }
    },

    updateParticles() {
      this.particles = this.particles.filter(p => {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.1
        p.life -= 1 / p.maxLife
        return p.life > 0
      })
    },

    startCharging() {
      if (this.state === 'playing' && !this.whip.isWhipping) {
        this.whip.isCharging = true
        this.whip.chargePower = 0
      }
    },

    updateCharge() {
      if (this.whip.isCharging) {
        this.whip.chargePower += PHYSICS_CONFIG.chargeRate
        if (this.whip.chargePower > PHYSICS_CONFIG.maxChargePower) {
          this.whip.chargePower = PHYSICS_CONFIG.maxChargePower
        }
      }
    },

    releaseWhip() {
      if (this.whip.isCharging && this.state === 'playing') {
        this.whip.isCharging = false
        this.whip.isWhipping = true
        this.whip.whipProgress = 0
        this.whipImpact(this.whip.chargePower)
        this.whip.chargePower = 0
      }
    },

    updateWhipAnimation() {
      if (this.whip.isWhipping) {
        this.whip.whipProgress += PHYSICS_CONFIG.whipAnimationSpeed
        if (this.whip.whipProgress >= 1) {
          this.whip.isWhipping = false
          this.whip.whipProgress = 0
        }
      }
    },

    gameTick(deltaTime: number) {
      if (this.state !== 'playing') return

      this.addElapsedTime(deltaTime)
      this.addScore(deltaTime * (this.top.angularVelocity / PHYSICS_CONFIG.initialAngularVelocity))

      this.updateTopRotation()
      this.applyFriction()
      this.calculateStability()
      this.updateTilt()
      this.updateCharge()
      this.updateWhipAnimation()
      this.createDustParticles()
      this.updateParticles()
    }
  }
})
