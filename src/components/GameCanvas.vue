<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, reactive } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'

const gameStore = useGameStore()
const { state, top, whip, particles, canvasWidth, canvasHeight } = storeToRefs(gameStore)

const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationId: number | null = null
let lastTime = 0

interface TextureLine {
  x1: number
  y1: number
  x2: number
  y2: number
}

const textureCache = reactive({
  width: 0,
  height: 0,
  lines: [] as TextureLine[]
})

function generateTexture(width: number, height: number) {
  if (textureCache.width === width && textureCache.height === height && textureCache.lines.length > 0) {
    return
  }
  textureCache.width = width
  textureCache.height = height
  textureCache.lines = []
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
}

function drawGround(ctx: CanvasRenderingContext2D, width: number, height: number) {
  generateTexture(width, height)

  const gradient = ctx.createLinearGradient(0, height * 0.3, 0, height)
  gradient.addColorStop(0, '#8B7355')
  gradient.addColorStop(0.5, '#6B5344')
  gradient.addColorStop(1, '#4A3728')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  ctx.strokeStyle = 'rgba(139, 90, 43, 0.3)'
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

  ctx.strokeStyle = 'rgba(101, 67, 33, 0.15)'
  ctx.lineWidth = 2
  for (const line of textureCache.lines) {
    ctx.beginPath()
    ctx.moveTo(line.x1, line.y1)
    ctx.lineTo(line.x2, line.y2)
    ctx.stroke()
  }

  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.3, width / 2, height / 2, height * 0.8)
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)')
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.4)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)
}

function drawTop(ctx: CanvasRenderingContext2D) {
  const t = top.value
  const { x, y, rotation, angularVelocity, radius, tiltAngle, tiltDirection, stability } = t

  ctx.save()

  const shadowOffsetX = Math.cos(tiltDirection) * tiltAngle * radius * 0.5
  const shadowOffsetY = Math.sin(tiltDirection) * tiltAngle * radius * 0.3 + radius * 0.2
  const shadowScale = 1 + tiltAngle * 0.3
  const shadowAlpha = 0.3 + (1 - stability / 100) * 0.3

  ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`
  ctx.beginPath()
  ctx.ellipse(x + shadowOffsetX, y + radius * 0.6 + shadowOffsetY, radius * 0.6 * shadowScale, radius * 0.2 * shadowScale, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.translate(x, y)

  const tiltX = Math.cos(tiltDirection) * tiltAngle * 0.3
  const tiltY = Math.sin(tiltDirection) * tiltAngle * 0.3
  ctx.translate(tiltX, tiltY)
  ctx.rotate(rotation)

  const wobble = stability < 30 ? (Math.random() - 0.5) * (30 - stability) * 0.3 : 0
  ctx.translate(wobble, wobble)

  const bodyGradient = ctx.createRadialGradient(-radius * 0.2, -radius * 0.3, 0, 0, 0, radius)
  bodyGradient.addColorStop(0, '#DAA520')
  bodyGradient.addColorStop(0.3, '#CD853F')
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
    ctx.strokeStyle = i % 2 === 0 ? '#FF4500' : '#FFD700'
    ctx.lineWidth = 3
    ctx.beginPath()
    const ringWidth = radius * (0.55 - i * 0.08)
    ctx.moveTo(-ringWidth, ringY)
    ctx.lineTo(ringWidth, ringY)
    ctx.stroke()
  }

  ctx.fillStyle = '#2F1810'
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

  if (angularVelocity > 4) {
    const trailAlpha = Math.min(0.4, angularVelocity * 0.05)
    ctx.globalAlpha = trailAlpha
    for (let i = 1; i <= 5; i++) {
      ctx.rotate(-0.15 * i)
      ctx.globalAlpha = trailAlpha * (1 - i * 0.15)
      ctx.fillStyle = `rgba(255, 215, 0, ${0.3 - i * 0.05})`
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

  if (angularVelocity > 5) {
    const glowSize = radius * 1.5 + Math.sin(Date.now() * 0.01) * 5
    const glowAlpha = Math.min(0.3, (angularVelocity - 5) * 0.04)
    const topGlow = ctx.createRadialGradient(x, y, 0, x, y, glowSize)
    topGlow.addColorStop(0, `rgba(255, 215, 0, ${glowAlpha})`)
    topGlow.addColorStop(1, 'rgba(255, 215, 0, 0)')
    ctx.fillStyle = topGlow
    ctx.beginPath()
    ctx.arc(x, y, glowSize, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawWhip(ctx: CanvasRenderingContext2D) {
  const w = whip.value
  const t = top.value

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

  const endX = t.x
  const endY = t.y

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
    const impactX = t.x + Math.cos(t.rotation) * t.radius
    const impactY = t.y + Math.sin(t.rotation) * t.radius * 0.5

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
  drawTop(ctx)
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

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)

  if (canvasRef.value) {
    canvasRef.value.addEventListener('pointerdown', handlePointerDown)
    canvasRef.value.addEventListener('pointerup', handlePointerUp)
    canvasRef.value.addEventListener('pointerleave', handlePointerUp)
  }

  animationId = requestAnimationFrame(gameLoop)
  gameStore.loadHighScore()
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
