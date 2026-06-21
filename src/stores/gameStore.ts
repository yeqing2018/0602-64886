import { defineStore } from 'pinia'
import type {
  GameState,
  GameMode,
  SceneType,
  TopState,
  WhipState,
  Particle,
  CollisionEvent,
  TopTemplate,
  TopAppearance
} from '../types/game'
import {
  PHYSICS_CONFIG,
  TOP_TEMPLATES,
  SCENE_CONFIGS
} from '../types/game'

const HIGH_SCORE_KEY = 'spinning-top-high-score'
const COINS_KEY = 'spinning-top-coins'
const UNLOCKED_TOPS_KEY = 'spinning-top-unlocked'
const SELECTED_TOP_KEY = 'spinning-top-selected'
const SELECTED_SCENE_KEY = 'spinning-top-scene'

function createTopFromTemplate(
  template: TopTemplate,
  x: number,
  y: number,
  isPlayer: boolean,
  customAppearance?: Partial<TopAppearance>
): TopState {
  const appearance = { ...template.defaultAppearance, ...customAppearance }
  return {
    id: `${template.id}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    x,
    y,
    vx: 0,
    vy: 0,
    rotation: Math.random() * Math.PI * 2,
    angularVelocity: 0,
    stability: 100,
    tiltAngle: 0,
    tiltDirection: Math.random() * Math.PI * 2,
    radius: template.baseRadius,
    mass: template.baseMass,
    momentOfInertia: template.baseMomentOfInertia,
    frictionMultiplier: template.frictionMultiplier,
    whipEfficiency: template.whipTransferEfficiency,
    collisionResistance: template.collisionResistance,
    appearance,
    isPlayer,
    isActive: true,
    score: 0,
    _tiltRandomTimer: 0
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
    whipStartY: canvasHeight * 0.75,
    targetTopId: ''
  }
}

function getTopTemplate(id: string): TopTemplate | undefined {
  return TOP_TEMPLATES.find(t => t.id === id)
}

export const useGameStore = defineStore('game', {
  state: () => ({
    state: 'idle' as GameState,
    mode: 'menu' as GameMode,
    scene: 'wood' as SceneType,
    score: 0,
    highScore: 0,
    coins: 0,
    selectedTopId: 'classic-wood',
    opponentTopId: 'classic-wood',
    customAppearance: null as Partial<TopAppearance> | null,
    currentAppearance: {
      bodyColor: '#DAA520',
      ringColor1: '#FF4500',
      ringColor2: '#FFD700',
      tipColor: '#2F1810',
      glowColor: '#FFD700'
    } as TopAppearance,
    unlockedTops: ['classic-wood', 'speed-plastic'] as string[],
    canvasWidth: 960,
    canvasHeight: 600,
    tops: [] as TopState[],
    whip: createInitialWhip(960, 600),
    particles: [] as Particle[],
    collisions: [] as CollisionEvent[],
    elapsedTime: 0,
    battleWinner: null as string | null,
    _aiWhipTimer: 0,
    _aiNextWhipTime: 2
  }),

  getters: {
    sceneConfig: (state) => SCENE_CONFIGS[state.scene],
    selectedTemplate: (state) => getTopTemplate(state.selectedTopId),
    playerTop: (state) => state.tops.find(t => t.isPlayer && t.isActive),
    opponentTop: (state) => state.tops.find(t => !t.isPlayer && t.isActive),
    availableTemplates: (state) => TOP_TEMPLATES.map(t => ({
      ...t,
      unlocked: state.unlockedTops.includes(t.id)
    })),
    selectedTemplateId: (state) => state.selectedTopId,
    selectedSceneType: (state) => state.scene,
    gameMode: (state) => state.mode
  },

  actions: {
    loadPersistentData() {
      const savedHighScore = localStorage.getItem(HIGH_SCORE_KEY)
      if (savedHighScore) this.highScore = parseInt(savedHighScore, 10) || 0

      const savedCoins = localStorage.getItem(COINS_KEY)
      if (savedCoins) this.coins = parseInt(savedCoins, 10) || 0

      const savedUnlocked = localStorage.getItem(UNLOCKED_TOPS_KEY)
      if (savedUnlocked) {
        try {
          const parsed = JSON.parse(savedUnlocked)
          if (Array.isArray(parsed)) this.unlockedTops = parsed
        } catch (e) { /* ignore */ }
      }

      const savedTop = localStorage.getItem(SELECTED_TOP_KEY)
      if (savedTop && this.unlockedTops.includes(savedTop)) {
        this.selectedTopId = savedTop
      }

      const savedScene = localStorage.getItem(SELECTED_SCENE_KEY) as SceneType | null
      if (savedScene && SCENE_CONFIGS[savedScene]) {
        this.scene = savedScene
      }
    },

    saveHighScore() {
      if (this.score > this.highScore) {
        this.highScore = this.score
        localStorage.setItem(HIGH_SCORE_KEY, this.highScore.toString())
      }
    },

    saveCoins() {
      localStorage.setItem(COINS_KEY, this.coins.toString())
    },

    saveUnlockedTops() {
      localStorage.setItem(UNLOCKED_TOPS_KEY, JSON.stringify(this.unlockedTops))
    },

    selectTop(templateId: string) {
      if (this.unlockedTops.includes(templateId)) {
        this.selectedTopId = templateId
        localStorage.setItem(SELECTED_TOP_KEY, templateId)
      }
    },

    selectScene(scene: SceneType) {
      this.scene = scene
      localStorage.setItem(SELECTED_SCENE_KEY, scene)
    },

    purchaseTop(templateId: string): boolean {
      const template = getTopTemplate(templateId)
      if (!template) return false
      if (this.unlockedTops.includes(templateId)) return false
      if (this.coins < template.price) return false

      this.coins -= template.price
      this.unlockedTops.push(templateId)
      this.saveCoins()
      this.saveUnlockedTops()
      return true
    },

    selectTemplate(id: string) {
      this.selectTop(id)
    },

    unlockTop(id: string): boolean {
      const success = this.purchaseTop(id)
      if (!success) {
        console.log('解锁陀螺失败：金币不足或陀螺不存在')
      }
      return success
    },

    setCustomAppearance(appearance: Partial<TopAppearance> | null) {
      this.customAppearance = appearance
    },

    updateAppearance(partial: Partial<TopAppearance>) {
      this.currentAppearance = { ...this.currentAppearance, ...partial }
    },

    resetAppearance() {
      const template = getTopTemplate(this.selectedTopId) || TOP_TEMPLATES[0]
      this.currentAppearance = { ...template.defaultAppearance }
    },

    applyAppearance() {
      this.customAppearance = { ...this.currentAppearance }
    },

    closeCustomize() {
      this.mode = 'menu'
    },

    openCustomize() {
      const template = getTopTemplate(this.selectedTopId) || TOP_TEMPLATES[0]
      this.currentAppearance = this.customAppearance
        ? { ...template.defaultAppearance, ...this.customAppearance }
        : { ...template.defaultAppearance }
      this.mode = 'customize'
    },

    setCanvasSize(width: number, height: number) {
      this.canvasWidth = width
      this.canvasHeight = height
      this.whip.whipStartX = width * 0.15
      this.whip.whipStartY = height * 0.75
    },

    setMode(mode: GameMode) {
      this.mode = mode
      this.state = 'idle'
    },

    startTraining() {
      this.mode = 'training'
      this._initializeGame(false)
    },

    startBattle() {
      this.mode = 'battle'
      this._initializeGame(true)
    },

    _initializeGame(withOpponent: boolean) {
      this.loadPersistentData()
      this.score = 0
      this.elapsedTime = 0
      this.particles = []
      this.collisions = []
      this.battleWinner = null
      this._aiWhipTimer = 0
      this._aiNextWhipTime = 2

      const playerTemplate = getTopTemplate(this.selectedTopId) || TOP_TEMPLATES[0]
      const playerX = withOpponent ? this.canvasWidth * 0.35 : this.canvasWidth / 2
      const playerY = this.canvasHeight / 2 + 50

      const playerTop = createTopFromTemplate(
        playerTemplate,
        playerX,
        playerY,
        true,
        this.customAppearance || undefined
      )
      playerTop.angularVelocity = PHYSICS_CONFIG.initialAngularVelocity

      this.tops = [playerTop]

      if (withOpponent) {
        const opponentTemplate = getTopTemplate(this.opponentTopId) || TOP_TEMPLATES[1]
        const opponentTop = createTopFromTemplate(
          opponentTemplate,
          this.canvasWidth * 0.65,
          playerY,
          false
        )
        opponentTop.angularVelocity = PHYSICS_CONFIG.initialAngularVelocity
        this.tops.push(opponentTop)
      }

      this.whip = createInitialWhip(this.canvasWidth, this.canvasHeight)
      this.whip.targetTopId = playerTop.id

      this.state = 'playing'
    },

    pauseGame() {
      if (this.state === 'playing') this.state = 'paused'
    },

    resumeGame() {
      if (this.state === 'paused') this.state = 'playing'
    },

    endGame() {
      this.state = 'gameover'
      this.saveHighScore()

      const earnedCoins = Math.floor(this.score / 100)
      this.coins += earnedCoins
      this.saveCoins()

      if (this.mode === 'battle') {
        const player = this.tops.find(t => t.isPlayer)
        const opponent = this.tops.find(t => !t.isPlayer)
        if (player && opponent) {
          if (!player.isActive && !opponent.isActive) {
            this.battleWinner = player.score >= opponent.score ? player.id : opponent.id
          } else if (!player.isActive) {
            this.battleWinner = opponent.id
          } else {
            this.battleWinner = player.id
          }
        }
      }
    },

    resetToMenu() {
      this.state = 'idle'
      this.mode = 'menu'
      this.tops = []
    },

    updateTop(top: TopState, deltaTime: number, sceneFriction: number) {
      if (!top.isActive) return

      top.rotation += top.angularVelocity * deltaTime
      const twoPi = Math.PI * 2
      if (top.rotation > twoPi) top.rotation -= twoPi * Math.floor(top.rotation / twoPi)
      if (top.rotation < 0) top.rotation += twoPi * Math.ceil(-top.rotation / twoPi)

      const totalFriction = PHYSICS_CONFIG.baseFrictionPerSecond *
        top.frictionMultiplier * sceneFriction
      const decayFactor = Math.pow(totalFriction, deltaTime)
      top.angularVelocity *= decayFactor
      if (top.angularVelocity < PHYSICS_CONFIG.minAngularVelocity) {
        top.angularVelocity = PHYSICS_CONFIG.minAngularVelocity
      }

      const translationFriction = Math.pow(0.85 * sceneFriction, deltaTime * 60)
      top.vx *= translationFriction
      top.vy *= translationFriction
      top.x += top.vx * deltaTime
      top.y += top.vy * deltaTime

      const margin = top.radius * 1.2
      if (top.x < margin) { top.x = margin; top.vx = Math.abs(top.vx) * 0.5 }
      if (top.x > this.canvasWidth - margin) { top.x = this.canvasWidth - margin; top.vx = -Math.abs(top.vx) * 0.5 }
      if (top.y < this.canvasHeight * 0.3 + margin) { top.y = this.canvasHeight * 0.3 + margin; top.vy = Math.abs(top.vy) * 0.5 }
      if (top.y > this.canvasHeight - margin) { top.y = this.canvasHeight - margin; top.vy = -Math.abs(top.vy) * 0.5 }

      const { stabilityHighSpeed, stabilityLowSpeed } = PHYSICS_CONFIG
      if (top.angularVelocity >= stabilityHighSpeed) {
        top.stability = 100
      } else if (top.angularVelocity <= stabilityLowSpeed) {
        top.stability = 0
      } else {
        const ratio = (top.angularVelocity - stabilityLowSpeed) / (stabilityHighSpeed - stabilityLowSpeed)
        top.stability = ratio * 100
      }

      const stabilityFactor = top.stability / 100
      if (stabilityFactor > 0.7) {
        top.tiltAngle = Math.max(0, top.tiltAngle - PHYSICS_CONFIG.tiltRecoveryRate * deltaTime)
      } else {
        top.tiltAngle += PHYSICS_CONFIG.tiltIncreaseRate * (1 - stabilityFactor) * deltaTime
        top._tiltRandomTimer += deltaTime
        if (top._tiltRandomTimer >= 0.05) {
          if (Math.random() < 0.4 * (1 - stabilityFactor)) {
            top.tiltDirection = Math.random() * Math.PI * 2
          }
          top._tiltRandomTimer = 0
        }
      }

      if (top.tiltAngle >= PHYSICS_CONFIG.gameOverTiltAngle) {
        top.isActive = false
      }

      if (this.state === 'playing' && top.isActive) {
        top.score += Math.floor(deltaTime * PHYSICS_CONFIG.scoreMultiplier *
          (top.angularVelocity / PHYSICS_CONFIG.initialAngularVelocity))
      }
    },

    checkCollisions(): CollisionEvent[] {
      const events: CollisionEvent[] = []
      const activeTops = this.tops.filter(t => t.isActive)

      for (let i = 0; i < activeTops.length; i++) {
        for (let j = i + 1; j < activeTops.length; j++) {
          const a = activeTops[i]
          const b = activeTops[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const minDist = a.radius + b.radius

          if (dist < minDist && dist > 0) {
            const overlap = minDist - dist
            const nx = dx / dist
            const ny = dy / dist

            const totalMass = a.mass + b.mass
            a.x -= nx * overlap * (b.mass / totalMass)
            a.y -= ny * overlap * (b.mass / totalMass)
            b.x += nx * overlap * (a.mass / totalMass)
            b.y += ny * overlap * (a.mass / totalMass)

            const relVx = a.vx - b.vx
            const relVy = a.vy - b.vy
            const relAngV = a.angularVelocity - b.angularVelocity
            const relVelAlongNormal = relVx * nx + relVy * ny

            if (relVelAlongNormal < 0 || Math.abs(relAngV) > PHYSICS_CONFIG.minCollisionSpeed) {
              const restitution = PHYSICS_CONFIG.bounceRestitution
              const impulseMag = -(1 + restitution) * relVelAlongNormal / (1 / a.mass + 1 / b.mass)

              a.vx += impulseMag * nx / a.mass
              a.vy += impulseMag * ny / a.mass
              b.vx -= impulseMag * nx / b.mass
              b.vy -= impulseMag * ny / b.mass

              const angTransfer = PHYSICS_CONFIG.collisionVelocityTransfer
              const angImpulse = relAngV * angTransfer * 0.5
              a.angularVelocity -= angImpulse / a.momentOfInertia
              b.angularVelocity += angImpulse / b.momentOfInertia

              const resistanceRatio = a.collisionResistance / (a.collisionResistance + b.collisionResistance)
              a.angularVelocity *= (0.9 + 0.1 * resistanceRatio)
              b.angularVelocity *= (0.9 + 0.1 * (1 - resistanceRatio))

              a.tiltAngle = Math.min(PHYSICS_CONFIG.gameOverTiltAngle * 0.9,
                a.tiltAngle + Math.abs(relAngV) * 0.01 / a.collisionResistance)
              b.tiltAngle = Math.min(PHYSICS_CONFIG.gameOverTiltAngle * 0.9,
                b.tiltAngle + Math.abs(relAngV) * 0.01 / b.collisionResistance)

              const impulse = Math.abs(impulseMag) + Math.abs(relAngV)
              events.push({ aId: a.id, bId: b.id, impulse, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
              this._createCollisionParticles((a.x + b.x) / 2, (a.y + b.y) / 2, impulse, a.appearance.glowColor, b.appearance.glowColor)
            }
          }
        }
      }

      return events
    },

    _createCollisionParticles(x: number, y: number, impulse: number, color1: string, color2: string) {
      const count = Math.floor(6 + Math.min(impulse, 20))
      const colors = [color1, color2, '#FFFFFF']

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 50 + Math.random() * 150
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 50,
          life: 1,
          maxLife: 0.3 + Math.random() * 0.4,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2 + Math.random() * 4
        })
      }
    },

    whipImpact(topId: string, power: number) {
      const top = this.tops.find(t => t.id === topId && t.isActive)
      if (!top) return

      const normalizedPower = power / PHYSICS_CONFIG.maxChargePower
      const baseIncrease = normalizedPower * PHYSICS_CONFIG.whipPowerMultiplier * 100
      const velocityIncrease = baseIncrease * top.whipEfficiency / top.momentOfInertia
      top.angularVelocity += velocityIncrease

      if (top.angularVelocity > PHYSICS_CONFIG.maxAngularVelocity) {
        top.angularVelocity = PHYSICS_CONFIG.maxAngularVelocity
      }

      top.tiltAngle = Math.max(0, top.tiltAngle - normalizedPower * 0.1)

      const kickAngle = top.rotation + Math.PI / 2
      const kickForce = normalizedPower * 80 * top.whipEfficiency
      top.vx += Math.cos(kickAngle) * kickForce
      top.vy += Math.sin(kickAngle) * kickForce

      this._createWhipParticles(top, normalizedPower)
    },

    _createWhipParticles(top: TopState, power: number) {
      const particleCount = Math.floor(8 + power * 15)
      const colors = ['#FFD700', '#FFA500', '#FF6347', '#DAA520', top.appearance.glowColor]

      for (let i = 0; i < particleCount; i++) {
        const angle = top.rotation + Math.random() * Math.PI - Math.PI / 2
        const distance = top.radius * (0.8 + Math.random() * 0.4)

        this.particles.push({
          x: top.x + Math.cos(angle) * distance,
          y: top.y + Math.sin(angle) * distance,
          vx: Math.cos(angle) * (120 + Math.random() * 240),
          vy: Math.sin(angle) * (120 + Math.random() * 240) - 120,
          life: 1,
          maxLife: 0.5 + Math.random() * 0.35,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2 + Math.random() * 3 * power
        })
      }
    },

    createDustParticles(top: TopState, deltaTime: number, sceneConfig: typeof SCENE_CONFIGS[SceneType]) {
      if (!sceneConfig.dustEnabled) return
      if (top.angularVelocity <= 4) return

      const spawnProbability = 1 - Math.pow(0.7, deltaTime * 60)
      if (Math.random() < spawnProbability) {
        this.particles.push({
          x: top.x + (Math.random() - 0.5) * top.radius,
          y: top.y + top.radius * 0.4,
          vx: (Math.random() - 0.5) * 60,
          vy: -Math.random() * 30,
          life: 1,
          maxLife: 0.35 + Math.random() * 0.25,
          color: sceneConfig.particleColor,
          size: 1.5 + Math.random() * 2
        })
      }
    },

    updateParticles(deltaTime: number) {
      const gravity = 600
      this.particles = this.particles.filter(p => {
        p.x += p.vx * deltaTime
        p.y += p.vy * deltaTime
        p.vy += gravity * deltaTime
        p.life -= deltaTime / p.maxLife
        return p.life > 0
      })
    },

    startCharging() {
      const player = this.playerTop
      if (!player || this.state !== 'playing' || this.whip.isWhipping) return

      this.whip.isCharging = true
      this.whip.chargePower = 0
      this.whip.targetTopId = player.id
    },

    updateCharge(deltaTime: number) {
      if (this.whip.isCharging) {
        this.whip.chargePower += PHYSICS_CONFIG.chargeRatePerSecond * deltaTime
        if (this.whip.chargePower > PHYSICS_CONFIG.maxChargePower) {
          this.whip.chargePower = PHYSICS_CONFIG.maxChargePower
        }
      }
    },

    releaseWhip() {
      if (!this.whip.isCharging || this.state !== 'playing') return

      const targetId = this.whip.targetTopId
      const power = this.whip.chargePower
      this.whip.isCharging = false
      this.whip.isWhipping = true
      this.whip.whipProgress = 0
      this.whip.chargePower = 0
      this.whipImpact(targetId, power)
    },

    updateWhipAnimation(deltaTime: number) {
      if (this.whip.isWhipping) {
        this.whip.whipProgress += PHYSICS_CONFIG.whipAnimationSpeed * deltaTime
        if (this.whip.whipProgress >= 1) {
          this.whip.isWhipping = false
          this.whip.whipProgress = 0
        }
      }
    },

    updateAI(deltaTime: number) {
      if (this.mode !== 'battle') return

      const opponent = this.opponentTop
      if (!opponent || !opponent.isActive) return

      this._aiWhipTimer += deltaTime

      if (this._aiWhipTimer >= this._aiNextWhipTime && !this.whip.isWhipping) {
        const [minInterval, maxInterval] = PHYSICS_CONFIG.aiWhipInterval
        const [minPower, maxPower] = PHYSICS_CONFIG.aiWhipPower

        const stabilityFactor = opponent.stability / 100
        const urgency = Math.max(0, 1 - stabilityFactor * 0.6)

        const power = PHYSICS_CONFIG.maxChargePower * (minPower + Math.random() * (maxPower - minPower))
        this.whipImpact(opponent.id, power)

        this._aiWhipTimer = 0
        this._aiNextWhipTime = minInterval + Math.random() * (maxInterval - minInterval) * (1 - urgency * 0.5)
      }
    },

    gameTick(deltaTime: number) {
      if (this.state !== 'playing') return

      this.elapsedTime += deltaTime

      const sceneConfig = this.sceneConfig

      for (const top of this.tops) {
        this.updateTop(top, deltaTime, sceneConfig.frictionMultiplier)
        if (top.isActive) {
          this.createDustParticles(top, deltaTime, sceneConfig)
        }
      }

      const activeTops = this.tops.filter(t => t.isActive)
      if (this.mode === 'battle' && activeTops.length <= 1) {
        const player = this.tops.find(t => t.isPlayer)
        if (player?.isActive) {
          this.score = player.score
        }
        this.endGame()
        return
      } else if (this.mode === 'training' && activeTops.length === 0) {
        const player = this.tops.find(t => t.isPlayer)
        if (player) this.score = player.score
        this.endGame()
        return
      }

      const player = this.playerTop
      if (player && player.isActive && this.mode === 'training') {
        this.score = player.score
      }

      if (this.tops.length > 1) {
        this.collisions = this.checkCollisions()
      }

      this.updateCharge(deltaTime)
      this.updateWhipAnimation(deltaTime)
      this.updateAI(deltaTime)
      this.updateParticles(deltaTime)
    }
  }
})
