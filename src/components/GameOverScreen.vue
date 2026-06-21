<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'

const gameStore = useGameStore()
const { score, highScore, elapsedTime, mode, battleWinner, tops } = storeToRefs(gameStore)

const isTrainingMode = computed(() => mode.value === 'training')

const isNewRecord = computed(() => score.value >= highScore.value && score.value > 0)

const playerTop = computed(() => tops.value.find(t => t.isPlayer))
const opponentTop = computed(() => tops.value.find(t => !t.isPlayer))

const playerWon = computed(() => {
  if (mode.value !== 'battle') return false
  return battleWinner.value === playerTop.value?.id
})

const opponentWon = computed(() => {
  if (mode.value !== 'battle') return false
  return battleWinner.value === opponentTop.value?.id
})

const formattedTime = computed(() => {
  const total = Math.floor(elapsedTime.value)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
})

function restart() {
  if (mode.value === 'training') {
    gameStore.startTraining()
  } else {
    gameStore.startBattle()
  }
}

function backToMenu() {
  gameStore.resetToMenu()
}
</script>

<template>
  <div class="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-md rounded-2xl">
    <div class="glass-panel rounded-3xl p-10 max-w-lg text-center">
      <div class="mb-4">
        <div class="text-6xl mb-2">
          {{ isTrainingMode ? (isNewRecord ? '🏆' : '💫') : (playerWon ? '🎉' : '😔') }}
        </div>
        <h2 class="font-title text-4xl text-[#FFD700] mb-1 tracking-widest">
          {{ isTrainingMode ? (isNewRecord ? '新纪录！' : '游戏结束') : (playerWon ? '胜利！' : '失败...') }}
        </h2>
        <p class="text-[#C4A882] font-title">
          {{ isTrainingMode ? '陀螺已停止旋转' : (playerWon ? '你击败了对手！' : '你的陀螺先倒下了') }}
        </p>
      </div>

      <div v-if="isTrainingMode" class="my-6 space-y-4">
        <div class="py-4 px-6 rounded-xl bg-gradient-to-r from-[#8B4513]/40 to-[#654321]/40 border border-[#DAA520]/30">
          <div class="text-[#B8860B] text-sm font-title mb-1">本次得分</div>
          <div class="text-white text-4xl font-bold font-title tracking-wider">
            {{ score.toLocaleString() }}
          </div>
        </div>

        <div class="flex gap-4">
          <div class="flex-1 py-3 px-4 rounded-xl bg-[#000]/30 border border-[#8B7355]/30">
            <div class="text-[#8B7355] text-xs font-title mb-1">游戏时长</div>
            <div class="text-[#FFD700] text-xl font-bold font-title">
              {{ formattedTime }}
            </div>
          </div>
          <div class="flex-1 py-3 px-4 rounded-xl bg-[#000]/30 border border-[#8B7355]/30">
            <div class="text-[#8B7355] text-xs font-title mb-1">最高分</div>
            <div class="text-[#FFD700] text-xl font-bold font-title">
              {{ highScore.toLocaleString() }}
            </div>
          </div>
        </div>
      </div>

      <div v-else class="my-6 space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div 
            class="py-4 px-4 rounded-xl border-2 transition-all"
            :class="playerWon 
              ? 'bg-gradient-to-br from-green-900/60 to-green-800/40 border-green-500' 
              : 'bg-gradient-to-br from-gray-900/60 to-gray-800/40 border-gray-600'"
          >
            <div class="text-lg font-bold mb-1" :class="playerWon ? 'text-green-300' : 'text-gray-400'">
              👤 玩家
            </div>
            <div class="text-xs mb-2" :class="playerWon ? 'text-green-400' : 'text-gray-500'">
              {{ playerWon ? '🏆 胜利者' : (playerTop?.isActive ? '旋转中' : '已倒下') }}
            </div>
            <div class="text-3xl font-bold" :class="playerWon ? 'text-green-400' : 'text-gray-400'">
              {{ playerTop?.score?.toLocaleString() || 0 }}
            </div>
          </div>
          <div 
            class="py-4 px-4 rounded-xl border-2 transition-all"
            :class="opponentWon 
              ? 'bg-gradient-to-br from-red-900/60 to-red-800/40 border-red-500' 
              : 'bg-gradient-to-br from-gray-900/60 to-gray-800/40 border-gray-600'"
          >
            <div class="text-lg font-bold mb-1" :class="opponentWon ? 'text-red-300' : 'text-gray-400'">
              🤖 对手
            </div>
            <div class="text-xs mb-2" :class="opponentWon ? 'text-red-400' : 'text-gray-500'">
              {{ opponentWon ? '🏆 胜利者' : (opponentTop?.isActive ? '旋转中' : '已倒下') }}
            </div>
            <div class="text-3xl font-bold" :class="opponentWon ? 'text-red-400' : 'text-gray-400'">
              {{ opponentTop?.score?.toLocaleString() || 0 }}
            </div>
          </div>
        </div>

        <div class="flex gap-4">
          <div class="flex-1 py-3 px-4 rounded-xl bg-[#000]/30 border border-[#8B7355]/30">
            <div class="text-[#8B7355] text-xs font-title mb-1">游戏时长</div>
            <div class="text-[#FFD700] text-xl font-bold font-title">
              {{ formattedTime }}
            </div>
          </div>
          <div class="flex-1 py-3 px-4 rounded-xl bg-[#000]/30 border border-[#8B7355]/30">
            <div class="text-[#8B7355] text-xs font-title mb-1">获得金币</div>
            <div class="text-yellow-400 text-xl font-bold font-title">
              +{{ Math.floor(score / 100) }} 💰
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-3">
        <button @click="restart" class="btn-primary text-xl w-full">
          再来一局
        </button>
        <button @click="backToMenu" class="btn-secondary w-full">
          返回主菜单
        </button>
      </div>
    </div>
  </div>
</template>
