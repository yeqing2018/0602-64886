<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, reactive } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'
import type { TopState } from '../types/game'

const gameStore = useGameStore()
const { state, tops, whip, particles, canvasWidth, canvasHeight, sceneConfig } = storeToRefs(gameStore)

const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationId: number | null = null
let lastTime = 0

interface TextureLine {
  x1: number
  y1: number
  x2: number
  y2: number
}

interface SceneDecor {
  x: number
  y: number
  size: number
}

const textureCache = reactive({
  sceneType: '' as string,
  width: 0,
  height: 0,
  lines: [] as TextureLine[],
  decor: [] as SceneDecor[]
})

function generateTexture(sceneType: string, width: number, height: number) {
  if (textureCache.sceneType === sceneType &&
      textureCache.width === width &&
      textureCache.height === height &&
      textureCache.lines.length > 0) {
    return
  }
  textureCache.sceneType = sceneType
  textureCache.width = width
  textureCache.height = height
  textureCache.lines = []
  textureCache.decor = []

  for (let i = 0; i < 20; i++) {
    const y = Math.random() * height
    const x1 = Math.random() * width
    const x2 = Math.random() * width
    textureCache.lines.push({
      x1,
      y1: y,
      x2,
      y2: y + (Math.random() - 0.5) * 10
    })
  }

  if (sceneType === 'ice' || sceneType === 'sand') {
    const count = sceneType === 'ice' ? 30 : 50
    const prime1 = sceneType === 'ice' ? 137.5 : 97
    const prime2 = sceneType === 'ice' ? 89.3 : 53
    const offset1 = sceneType === 'ice' ? 0 : 31
    const offset2 = sceneType === 'ice' ? 0 : 17
    const horizonY = height * 0.3

    for (let i = 0; i < count; i++) {
      textureCache.decor.push({
        x: (i * prime1 + offset1) % width,
        y: horizonY + ((i * prime2 + offset2) % (height - horizonY)),
        size: sceneType === 'ice' ? 2 + (i % 3) : 1.5
      })
    }
  }
}

function drawGround(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const scene = sceneConfig.value
  generateTexture(scene.type, width, height)

  const gradient = ctx.createLinearGradient(0, height * 0.3, 0, height)
  gradient.addColorStop(0, scene.groundColors[0])
  gradient.addColorStop(0.5, scene.groundColors[1])
  gradient.addColorStop(1, scene.groundColors[2])

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = scene.gridColor
  ctx.lineWidth = 1

  const horizonY = height * 0.3
  const vanishX = width / 2

  for (let i = -10; i <= 10; i++) {
    const x = vanishX + i * 80
    ctx.beginPath()
    ctx.moveTo(vanishX, horizonY)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  for (let i = 1; i <= 8; i++) {
    const y = horizonY + (height - horizonY) * (i / 8)
    const spread = (y - horizonY) * 1.5
    ctx.beginPath()
    ctx.moveTo(vanishX - spread, y)
    ctx.lineTo(vanishX + spread, y)
    ctx.stroke()
  }

  ctx.strokeStyle = scene.textureColor
  ctx.lineWidth = 2
  for (const line of textureCache.lines) {
    ctx.beginPath()
    ctx.moveTo(line.x1, line.y1)
    ctx.lineTo(line.x2, line.y2)
    ctx.stroke()
  }

  if (textureCache.decor.length > 0) {
    const isIce = scene.type === 'ice'
    const color = isIce ? 'rgba(255, 255, 255, 0.4)' : 'rgba(160, 120, 60, 0.3)'
    ctx.fillStyle = color
    for (const d of textureCache.decor) {
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.3, width / 2, height / 2, height * 0.8)
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)')
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.4)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)
}

function drawSingleTop(ctx: CanvasRenderingContext2D, top: TopState) {
  const { x, y, rotation, angularVelocity, radius, tiltAngle, tiltDirection, stability, appearance, isPlayer } = top

  ctx.save()

  if (!top.isActive) {
    ctx.globalAlpha = 0.5
  }

  const shadowOffsetX = Math.cos(tiltDirection) * tiltAngle * radius * 0.5
  const shadowOffsetY = Math.sin(tiltDirection) * tiltAngle * radius * 0.3 + radius * 0.2
  const shadowScale = 1 + tiltAngle * 0.3
  const shadowAlpha = 0.3 + (1 - stability / 100) * 0.3

  ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`
  ctx.beginPath()
  ctx.ellipse(x + shadowOffsetX, y + radius * 0.6 + shadowOffsetY, radius * 0.6 * shadowScale, radius * 0.2 * shadowScale, 0, 0, Math.PI * 2)
  ctx.fill()

  if (isPlayer && top.isActive) {
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.4)'
    ctx.lineWidth = 3
    ctx.setLineDash([8, 8])
    ctx.beginPath()
    ctx.arc(x, y, radius * 1.1, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
  } else if (!isPlayer && top.isActive) {
    ctx.strokeStyle = 'rgba(255, 100, 100, 0.4)'
    ctx.lineWidth = 3
    ctx.setLineDash([8, 8])
    ctx.beginPath()
    ctx.arc(x, y, radius * 1.1, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
  }

  ctx.save()
  ctx.translate(x, y)

  const tiltX = Math.cos(tiltDirection) * tiltAngle * 0.3
  const tiltY = Math.sin(tiltDirection) * tiltAngle * 0.3
  ctx.translate(tiltX, tiltY)
  ctx.rotate(rotation)

  const wobble = stability < 30 ? (Math.random() - 0.5) * (30 - stability) * 0.3 : 0
  ctx.translate(wobble, wobble)

  const bodyGradient = ctx.createRadialGradient(-radius * 0.2, -radius * 0.3, 0, 0, 0, radius)
  bodyGradient.addColorStop(0, appearance.bodyColor)
  bodyGradient.addColorStop(0.3, appearance.bodyColor)
  bodyGradient.addColorStop(0.6, '#8B4513')
  bodyGradient.addColorStop(1, '#4A2C0A')

  ctx.fillStyle = bodyGradient
  ctx.beginPath()
  ctx.moveTo(0, -radius * 0.2)
  ctx.lineTo(radius * 0.6, radius * 0.3)
  ctx.lineTo(radius * 0.45, radius * 0.55)
  ctx.lineTo(-radius * 0.45, radius * 0.55)
  ctx.lineTo(-radius * 0.6, radius * 0.3)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = '#5C3317'
  ctx.lineWidth = 2
  ctx.stroke()

  for (let i = 0; i < 4; i++) {
    const ringY = radius * 0.15 + i * radius * 0.1
    ctx.strokeStyle = i % 2 === 0 ? appearance.ringColor1 : appearance.ringColor2
    ctx.lineWidth = 3
    ctx.beginPath()
    const ringWidth = radius * (0.55 - i * 0.08)
    ctx.moveTo(-ringWidth, ringY)
    ctx.lineTo(ringWidth, ringY)
    ctx.stroke()
  }

  ctx.fillStyle = appearance.tipColor
  ctx.beginPath()
  ctx.arc(0, radius * 0.6, radius * 0.08, 0, Math.PI * 2)
  ctx.fill()

  const tipGlow = ctx.createRadialGradient(0, radius * 0.6, 0, 0, radius * 0.6, radius * 0.2)
  tipGlow.addColorStop(0, 'rgba(255, 100, 0, 0.6)')
  tipGlow.addColorStop(1, 'rgba(255, 100, 0, 0)')
  ctx.fillStyle = tipGlow
  ctx.beginPath()
  ctx.arc(0, radius * 0.6, radius * 0.2, 0, Math.PI * 2)
  ctx.fill()

  if (angularVelocity > 4 && top.isActive) {
    const trailAlpha = Math.min(0.4, angularVelocity * 0.05)
    for (let i = 1; i <= 5; i++) {
      ctx.rotate(-0.15 * i)
      const alpha = Math.max(0, trailAlpha * (1 - i * 0.15))
      const fillAlpha = Math.max(0, 0.3 - i * 0.05)
      ctx.globalAlpha = alpha
      ctx.fillStyle = appearance.glowColor + Math.floor(fillAlpha * 255).toString(16).padStart(2, '0')
      ctx.beginPath()
      ctx.moveTo(0, -radius * 0.2)
      ctx.lineTo(radius * 0.6, radius * 0.3)
      ctx.lineTo(radius * 0.45, radius * 0.55)
      ctx.lineTo(-radius * 0.45, radius * 0.55)
      ctx.lineTo(-radius * 0.6, radius * 0.3)
      ctx.closePath()
      ctx.fill()
    }
  }

  ctx.restore()

  if (angularVelocity > 5 && top.isActive) {
    const glowSize = radius * 1.5 + Math.sin(Date.now() * 0.01) * 5
    const glowAlpha = Math.min(0.3, (angularVelocity - 5) * 0.04)
    const topGlow = ctx.createRadialGradient(x, y, 0, x, y, glowSize)
    topGlow.addColorStop(0, appearance.glowColor + Math.floor(glowAlpha * 255).toString(16).padStart(2, '0'))
    topGlow.addColorStop(1, appearance.glowColor + '00')
    ctx.fillStyle = topGlow
    ctx.beginPath()
    ctx.arc(x, y, glowSize, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

function drawTops(ctx: CanvasRenderingContext2D) {
  const sortedTops = [...tops.value].sort((a, b) => {
    if (a.isActive && !b.isActive) return -1
    if (!a.isActive && b.isActive) return 1
    return a.y - b.y
  })
  sortedTops.forEach(top => drawSingleTop(ctx, top))
}

function drawWhip(ctx: CanvasRenderingContext2D) {
  const w = whip.value
  const player = tops.value.find(t => t.id === w.targetTopId)
  if (!player) return

  if (!w.isCharging && !w.isWhipping) return

  let startX = w.whipStartX
  let startY = w.whipStartY
  let angle = w.whipAngle

  if (w.isCharging) {
    const pullBack = w.chargePower / 100 * 0.5
    angle = w.whipAngle - pullBack
  }

  if (w.isWhipping) {
    const progress = w.whipProgress
    angle = w.whipAngle + progress * Math.PI * 0.8
  }

  const endX = player.x
  const endY = player.y

  ctx.save()
  ctx.strokeStyle = '#DC143C'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'

  ctx.beginPath()
  ctx.moveTo(startX, startY)

  const segments = 20
  for (let i = 1; i <= segments; i++) {
    const t2 = i / segments
    const wave = Math.sin(t2 * Math.PI * 4 + Date.now() * 0.01) * (w.isCharging ? w.chargePower / 100 * 15 : w.isWhipping ? 20 : 5)
    const px = startX + (endX - startX) * t2 + Math.cos(angle + Math.PI / 2) * wave * (1 - t2 * 0.5)
    const py = startY + (endY - startY) * t2 + Math.sin(angle + Math.PI / 2) * wave * (1 - t2 * 0.5)
    ctx.lineTo(px, py)
  }
  ctx.stroke()

  ctx.strokeStyle = '#8B0000'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  for (let i = 1; i <= segments; i++) {
    const t2 = i / segments
    const wave = Math.sin(t2 * Math.PI * 4 + Date.now() * 0.01) * (w.isCharging ? w.chargePower / 100 * 15 : w.isWhipping ? 20 : 5)
    const px = startX + (endX - startX) * t2 + Math.cos(angle + Math.PI / 2) * wave * (1 - t2 * 0.5)
    const py = startY + (endY - startY) * t2 + Math.sin(angle + Math.PI / 2) * wave * (1 - t2 * 0.5)
    ctx.lineTo(px, py)
  }
  ctx.stroke()

  ctx.fillStyle = '#654321'
  ctx.beginPath()
  ctx.arc(startX, startY, 8, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()

  if (w.isWhipping && w.whipProgress < 0.3) {
    const impactX = player.x + Math.cos(player.rotation) * player.radius
    const impactY = player.y + Math.sin(player.rotation) * player.radius * 0.5

    const impactGlow = ctx.createRadialGradient(impactX, impactY, 0, impactX, impactY, 40)
    impactGlow.addColorStop(0, 'rgba(255, 255, 200, 0.8)')
    impactGlow.addColorStop(0.5, 'rgba(255, 200, 0, 0.4)')
    impactGlow.addColorStop(1, 'rgba(255, 150, 0, 0)')
    ctx.fillStyle = impactGlow
    ctx.beginPath()
    ctx.arc(impactX, impactY, 40, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawParticles(ctx: CanvasRenderingContext2D) {
  particles.value.forEach(p => {
    ctx.save()
    ctx.globalAlpha = p.life
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
    ctx.fill()

    ctx.globalAlpha = p.life * 0.5
    ctx.beginPath()
    ctx.arc(p.x - p.vx * 0.016, p.y - p.vy * 0.016, p.size * p.life * 0.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
}

function render(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.clearRect(0, 0, width, height)
  drawGround(ctx, width, height)
  drawParticles(ctx)
  drawWhip(ctx)
  drawTops(ctx)
}

function gameLoop(currentTime: number) {
  if (!canvasRef.value) return

  const deltaTime = lastTime ? Math.min((currentTime - lastTime) / 1000, 0.1) : 0
  lastTime = currentTime

  if (state.value === 'playing') {
    gameStore.gameTick(deltaTime)
  }

  const ctx = canvasRef.value.getContext('2d')
  if (ctx) {
    render(ctx, canvasWidth.value, canvasHeight.value)
  }

  animationId = requestAnimationFrame(gameLoop)
}

function handlePointerDown(e: PointerEvent) {
  e.preventDefault()
  gameStore.startCharging()
}

function handlePointerUp(e: PointerEvent) {
  e.preventDefault()
  gameStore.releaseWhip()
}

function handleResize() {
  if (!canvasRef.value) return

  const container = canvasRef.value.parentElement
  if (!container) return

  const maxWidth = Math.min(window.innerWidth - 40, 1280)
  const maxHeight = Math.min(window.innerHeight - 40, 800)
  const aspectRatio = 16 / 9

  let width = maxWidth
  let height = width / aspectRatio

  if (height > maxHeight) {
    height = maxHeight
    width = height * aspectRatio
  }

  canvasRef.value.width = width
  canvasRef.value.height = height
  textureCache.lines = []
  textureCache.decor = []
  gameStore.setCanvasSize(width, height)
}

watch(
  () => state.value,
  (newState) => {
    if (newState === 'playing') {
      lastTime = 0
    }
  }
)

watch(
  () => sceneConfig.value.type,
  () => {
    textureCache.lines = []
    textureCache.decor = []
  }
)

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)

  if (canvasRef.value) {
    canvasRef.value.addEventListener('pointerdown', handlePointerDown)
    canvasRef.value.addEventListener('pointerup', handlePointerUp)
    canvasRef.value.addEventListener('pointerleave', handlePointerUp)
  }

  animationId = requestAnimationFrame(gameLoop)
  gameStore.loadPersistentData()
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)

  if (canvasRef.value) {
    canvasRef.value.removeEventListener('pointerdown', handlePointerDown)
    canvasRef.value.removeEventListener('pointerup', handlePointerUp)
    canvasRef.value.removeEventListener('pointerleave', handlePointerUp)
  }

  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})
</script>

<template>
  <canvas ref="canvasRef" class="cursor-pointer select-none touch-none" />
</template>
