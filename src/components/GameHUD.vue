<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'
import { PHYSICS_CONFIG } from '../types/game'
import type { TopState } from '../types/game'

const gameStore = useGameStore()
const { mode, whip, elapsedTime, score, highScore, sceneConfig, tops } = storeToRefs(gameStore)

const isTrainingMode = computed(() => mode.value === 'training')

const playerTop = computed(() => tops.value.find(t => t.isPlayer))
const opponentTop = computed(() => tops.value.find(t => !t.isPlayer))

function stabilityColor(stability: number): string {
  if (stability > 60) return '#2E8B57'
  if (stability > 30) return '#FFD700'
  return '#DC143C'
}

function speedPercentage(velocity: number): number {
  const ratio = velocity / PHYSICS_CONFIG.maxAngularVelocity
  return Math.min(100, ratio * 100)
}

function speedColor(speedPct: number): string {
  if (speedPct > 50) return '#2E8B57'
  if (speedPct > 25) return '#FFD700'
  return '#DC143C'
}

const formattedTime = computed(() => {
  const total = Math.floor(elapsedTime.value)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
})

function rpm(velocity: number): number {
  return Math.floor(velocity * 60 / (Math.PI * 2) * 60)
}

const frictionDescription = computed(() => {
  const f = sceneConfig.value.frictionMultiplier
  if (f <= 0.3) return '摩擦力极小，旋转超持久'
  if (f <= 0.5) return '摩擦力较小，旋转较持久'
  if (f <= 0.7) return '摩擦力适中，需要勤抽打'
  return '摩擦力较大，需要持续抽打'
})
</script>

<template>
  <div class="absolute inset-0 pointer-events-none p-4">
    <template v-if="isTrainingMode">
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
          转速: {{ playerTop ? rpm(playerTop.angularVelocity) : 0 }} RPM
        </div>
      </div>

      <div class="absolute bottom-4 left-4 hud-card w-[220px]" v-if="playerTop">
        <div class="flex justify-between items-center mb-1">
          <span class="text-[#FFD700] text-sm font-title">稳定性</span>
          <span class="text-white text-sm font-bold">{{ Math.floor(playerTop.stability) }}%</span>
        </div>
        <div class="stability-bar-container">
          <div
            class="stability-bar-fill"
            :style="{ width: `${playerTop.stability}%`, backgroundColor: stabilityColor(playerTop.stability) }"
          />
        </div>
        <div class="flex justify-between items-center mt-3 mb-1">
          <span class="text-[#FFD700] text-sm font-title">旋转速度</span>
          <span class="text-white text-sm font-bold">{{ Math.floor(speedPercentage(playerTop.angularVelocity)) }}%</span>
        </div>
        <div class="stability-bar-container">
          <div
            class="stability-bar-fill"
            :style="{ width: `${speedPercentage(playerTop.angularVelocity)}%`, backgroundColor: speedColor(speedPercentage(playerTop.angularVelocity)) }"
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
    </template>

    <template v-else>
      <div 
        class="absolute top-4 left-4 hud-card min-w-[240px]"
        :class="{ 'opacity-50 grayscale': playerTop && !playerTop.isActive }"
      >
        <div class="flex justify-between items-center mb-2">
          <span class="text-green-400 text-sm font-title">👤 玩家</span>
          <span v-if="playerTop && !playerTop.isActive" class="text-red-400 text-xs font-bold">已倒下</span>
        </div>
        <div class="text-white text-2xl font-bold font-title mb-2">
          {{ playerTop?.score?.toLocaleString() || 0 }}
        </div>
        <div class="space-y-2">
          <div v-if="playerTop">
            <div class="flex justify-between items-center mb-1">
              <span class="text-[#FFD700] text-xs">稳定性</span>
              <span class="text-white text-xs">{{ Math.floor(playerTop.stability) }}%</span>
            </div>
            <div class="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                :style="{ width: `${playerTop.stability}%`, backgroundColor: stabilityColor(playerTop.stability) }"
              />
            </div>
          </div>
          <div v-if="playerTop">
            <div class="flex justify-between items-center mb-1">
              <span class="text-[#FFD700] text-xs">速度</span>
              <span class="text-white text-xs">{{ rpm(playerTop.angularVelocity) }} RPM</span>
            </div>
            <div class="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                :style="{ width: `${speedPercentage(playerTop.angularVelocity)}%`, backgroundColor: speedColor(speedPercentage(playerTop.angularVelocity)) }"
              />
            </div>
          </div>
        </div>
      </div>

      <div 
        class="absolute top-4 right-4 hud-card min-w-[240px]"
        :class="{ 'opacity-50 grayscale': opponentTop && !opponentTop.isActive }"
      >
        <div class="flex justify-between items-center mb-2">
          <span class="text-red-400 text-sm font-title">🤖 对手</span>
          <span v-if="opponentTop && !opponentTop.isActive" class="text-red-400 text-xs font-bold">已倒下</span>
        </div>
        <div class="text-white text-2xl font-bold font-title mb-2">
          {{ opponentTop?.score?.toLocaleString() || 0 }}
        </div>
        <div class="space-y-2">
          <div v-if="opponentTop">
            <div class="flex justify-between items-center mb-1">
              <span class="text-[#FFD700] text-xs">稳定性</span>
              <span class="text-white text-xs">{{ Math.floor(opponentTop.stability) }}%</span>
            </div>
            <div class="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                :style="{ width: `${opponentTop.stability}%`, backgroundColor: stabilityColor(opponentTop.stability) }"
              />
            </div>
          </div>
          <div v-if="opponentTop">
            <div class="flex justify-between items-center mb-1">
              <span class="text-[#FFD700] text-xs">速度</span>
              <span class="text-white text-xs">{{ rpm(opponentTop.angularVelocity) }} RPM</span>
            </div>
            <div class="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all"
                :style="{ width: `${speedPercentage(opponentTop.angularVelocity)}%`, backgroundColor: speedColor(speedPercentage(opponentTop.angularVelocity)) }"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="absolute bottom-4 left-4 hud-card w-[220px]">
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

      <div class="absolute bottom-4 right-4 hud-card min-w-[200px]">
        <div class="text-[#FFD700] text-sm font-title mb-1">{{ sceneConfig.icon }} {{ sceneConfig.name }}</div>
        <div class="text-white text-xl font-bold font-title mb-1">
          {{ formattedTime }}
        </div>
        <div class="text-[#B8860B] text-xs">
          摩擦: {{ (sceneConfig.frictionMultiplier * 100).toFixed(0) }}%
        </div>
        <div class="text-[#8B7355] text-xs mt-1">
          {{ frictionDescription }}
        </div>
      </div>
    </template>
  </div>
</template>
