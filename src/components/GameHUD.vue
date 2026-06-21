<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'
import { PHYSICS_CONFIG } from '../types/game'

const gameStore = useGameStore()
const { score, highScore, top, whip, elapsedTime } = storeToRefs(gameStore)

const stabilityColor = computed(() => {
  const s = top.value.stability
  if (s > 60) return '#2E8B57'
  if (s > 30) return '#FFD700'
  return '#DC143C'
})

const speedPercentage = computed(() => {
  const ratio = top.value.angularVelocity / PHYSICS_CONFIG.maxAngularVelocity
  return Math.min(100, ratio * 100)
})

const speedColor = computed(() => {
  const s = speedPercentage.value
  if (s > 50) return '#2E8B57'
  if (s > 25) return '#FFD700'
  return '#DC143C'
})

const formattedTime = computed(() => {
  const total = Math.floor(elapsedTime.value)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
})

const rpm = computed(() => {
  return Math.floor(top.value.angularVelocity * 60 / (Math.PI * 2) * 60)
})
</script>

<template>
  <div class="absolute inset-0 pointer-events-none p-4">
    <div class="absolute top-4 left-4 hud-card min-w-[180px]">
      <div class="text-[#FFD700] text-sm font-title mb-1">当前分数</div>
      <div class="text-white text-3xl font-bold font-title tracking-wider">
        {{ score.toLocaleString() }}
      </div>
      <div class="text-[#B8860B] text-xs mt-1">
        最高分: {{ highScore.toLocaleString() }}
      </div>
    </div>

    <div class="absolute top-4 right-4 hud-card min-w-[180px]">
      <div class="text-[#FFD700] text-sm font-title mb-1">游戏时间</div>
      <div class="text-white text-3xl font-bold font-title tracking-wider">
        {{ formattedTime }}
      </div>
      <div class="text-[#B8860B] text-xs mt-1">
        转速: {{ rpm }} RPM
      </div>
    </div>

    <div class="absolute bottom-4 left-4 hud-card w-[220px]">
      <div class="flex justify-between items-center mb-1">
        <span class="text-[#FFD700] text-sm font-title">稳定性</span>
        <span class="text-white text-sm font-bold">{{ Math.floor(top.stability) }}%</span>
      </div>
      <div class="stability-bar-container">
        <div
          class="stability-bar-fill"
          :style="{ width: `${top.stability}%`, backgroundColor: stabilityColor }"
        />
      </div>
      <div class="flex justify-between items-center mt-3 mb-1">
        <span class="text-[#FFD700] text-sm font-title">旋转速度</span>
        <span class="text-white text-sm font-bold">{{ Math.floor(speedPercentage) }}%</span>
      </div>
      <div class="stability-bar-container">
        <div
          class="stability-bar-fill"
          :style="{ width: `${speedPercentage}%`, backgroundColor: speedColor }"
        />
      </div>
    </div>

    <div class="absolute bottom-4 right-4 hud-card w-[220px]">
      <div class="flex justify-between items-center mb-2">
        <span class="text-[#FFD700] text-sm font-title">鞭打力度</span>
        <span class="text-white text-sm font-bold">{{ Math.floor(whip.chargePower) }}%</span>
      </div>
      <div class="charge-bar-container">
        <div
          class="charge-bar-fill"
          :style="{ width: `${whip.chargePower}%` }"
        />
      </div>
      <div class="text-[#8B7355] text-xs mt-2 text-center">
        按住鼠标蓄力，松开发射
      </div>
    </div>
  </div>
</template>
