<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'
import type { TopAppearance } from '../types/game'

const gameStore = useGameStore()
const { currentAppearance } = storeToRefs(gameStore)

const previewCanvasRef = ref<HTMLCanvasElement | null>(null)
let previewAnimationId: number | null = null
let previewRotation = 0

const PRESET_COLORS = [
  '#D2691E', '#8B4513', '#CD853F', '#A0522D', '#DEB887',
  '#F4A460', '#DAA520', '#B8860B', '#4682B4', '#2E8B57',
  '#DC143C', '#9932CC', '#2F4F4F'
]

const colorSections: { key: keyof TopAppearance; label: string }[] = [
  { key: 'bodyColor', label: '主体颜色' },
  { key: 'ringColor1', label: '环纹颜色1' },
  { key: 'ringColor2', label: '环纹颜色2' },
  { key: 'tipColor', label: '尖端颜色' },
  { key: 'glowColor', label: '光晕颜色' }
]

let activeSection: keyof TopAppearance = 'bodyColor'

function setActiveSection(key: keyof TopAppearance) {
  activeSection = key
}

function selectColor(color: string) {
  gameStore.updateAppearance({ [activeSection]: color } as Partial<TopAppearance>)
}

function randomize() {
  const randomColor = () => PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)]
  gameStore.updateAppearance({
    bodyColor: randomColor(),
    ringColor1: randomColor(),
    ringColor2: randomColor(),
    tipColor: randomColor(),
    glowColor: randomColor()
  })
}

function reset() {
  gameStore.resetAppearance()
}

function apply() {
  gameStore.applyAppearance()
}

function close() {
  gameStore.closeCustomize()
}

function drawPreview() {
  const canvas = previewCanvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const width = canvas.width
  const height = canvas.height
  const appearance = currentAppearance.value
  const radius = Math.min(width, height) * 0.35
  const x = width / 2
  const y = height / 2

  ctx.clearRect(0, 0, width, height)

  const bgGradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(width, height) * 0.7)
  bgGradient.addColorStop(0, '#4a3728')
  bgGradient.addColorStop(1, '#2d1f14')
  ctx.fillStyle = bgGradient
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.beginPath()
  ctx.ellipse(x, y + radius * 0.7, radius * 0.6, radius * 0.15, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(previewRotation)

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

  ctx.restore()

  const glowSize = radius * 1.5 + Math.sin(Date.now() * 0.005) * 5
  const topGlow = ctx.createRadialGradient(x, y, 0, x, y, glowSize)
  topGlow.addColorStop(0, appearance.glowColor + '40')
  topGlow.addColorStop(1, appearance.glowColor + '00')
  ctx.fillStyle = topGlow
  ctx.beginPath()
  ctx.arc(x, y, glowSize, 0, Math.PI * 2)
  ctx.fill()

  previewRotation += 0.05
  previewAnimationId = requestAnimationFrame(drawPreview)
}

watch(
  () => currentAppearance.value,
  () => {},
  { deep: true }
)

onMounted(() => {
  if (previewCanvasRef.value) {
    previewCanvasRef.value.width = 400
    previewCanvasRef.value.height = 400
  }
  drawPreview()
})

onUnmounted(() => {
  if (previewAnimationId) {
    cancelAnimationFrame(previewAnimationId)
  }
})
</script>

<template>
  <div class="min-h-screen w-full flex flex-col items-center p-6 bg-gradient-to-b from-amber-900 via-amber-800 to-amber-950">
    <div class="w-full max-w-6xl mb-6">
      <h1 class="text-4xl font-bold text-amber-100 text-center drop-shadow-lg" style="text-shadow: 3px 3px 6px rgba(0,0,0,0.5)">
        🎨 陀螺外观自定义
      </h1>
    </div>

    <div class="w-full max-w-6xl flex gap-6">
      <div class="flex-1 bg-amber-950/80 rounded-2xl p-6 border-2 border-amber-700">
        <h2 class="text-2xl font-bold text-amber-200 mb-6">选择颜色</h2>
        
        <div class="space-y-6">
          <div v-for="section in colorSections" :key="section.key">
            <button
              @click="setActiveSection(section.key)"
              :class="[
                'w-full text-left px-4 py-3 rounded-xl mb-3 font-bold transition-all duration-200',
                activeSection === section.key
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-900/50 text-amber-300 hover:bg-amber-800/50'
              ]"
            >
              <div class="flex items-center justify-between">
                <span>{{ section.label }}</span>
                <div 
                  class="w-8 h-8 rounded-full border-2 border-amber-400"
                  :style="{ backgroundColor: currentAppearance[section.key] }"
                ></div>
              </div>
            </button>
            
            <div v-if="activeSection === section.key" class="grid grid-cols-5 gap-2 pl-4">
              <button
                v-for="color in PRESET_COLORS"
                :key="color"
                @click="selectColor(color)"
                :class="[
                  'w-12 h-12 rounded-lg border-4 transition-all duration-200 hover:scale-110',
                  currentAppearance[section.key] === color
                    ? 'border-yellow-400 shadow-lg shadow-yellow-500/50'
                    : 'border-amber-700 hover:border-amber-500'
                ]"
                :style="{ backgroundColor: color }"
              ></button>
            </div>
          </div>
        </div>
      </div>

      <div class="w-96 flex flex-col">
        <div class="bg-amber-950/80 rounded-2xl p-6 border-2 border-amber-700 mb-6">
          <h2 class="text-2xl font-bold text-amber-200 mb-4 text-center">实时预览</h2>
          <div class="flex justify-center">
            <canvas 
              ref="previewCanvasRef" 
              class="rounded-xl border-4 border-amber-600"
            ></canvas>
          </div>
        </div>

        <div class="space-y-3">
          <button
            @click="randomize"
            class="w-full py-3 bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-500 hover:to-purple-700 text-white rounded-xl font-bold transition-all duration-200 border-2 border-purple-400"
          >
            🎲 随机配色
          </button>
          <button
            @click="reset"
            class="w-full py-3 bg-gradient-to-r from-gray-600 to-gray-800 hover:from-gray-500 hover:to-gray-700 text-white rounded-xl font-bold transition-all duration-200 border-2 border-gray-400"
          >
            ↺ 恢复默认
          </button>
          <button
            @click="apply"
            class="w-full py-3 bg-gradient-to-r from-green-600 to-green-800 hover:from-green-500 hover:to-green-700 text-white rounded-xl font-bold transition-all duration-200 border-2 border-green-400"
          >
            ✓ 应用配色
          </button>
          <button
            @click="close"
            class="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white rounded-xl font-bold transition-all duration-200 border-2 border-amber-400"
          >
            ← 返回菜单
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
