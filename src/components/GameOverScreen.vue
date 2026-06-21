<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'

const gameStore = useGameStore()
const { score, highScore, elapsedTime } = storeToRefs(gameStore)

const isNewRecord = computed(() => score.value >= highScore.value && score.value > 0)

const formattedTime = computed(() => {
  const total = Math.floor(elapsedTime.value)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
})

function restart() {
  gameStore.startGame()
}

function backToMenu() {
  gameStore.resetToIdle()
}
</script>

<template>
  <div class="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-md rounded-2xl">
    <div class="glass-panel rounded-3xl p-10 max-w-md text-center">
      <div class="mb-4">
        <div class="text-6xl mb-2">{{ isNewRecord ? '🏆' : '💫' }}</div>
        <h2 class="font-title text-4xl text-[#FFD700] mb-1 tracking-widest">
          {{ isNewRecord ? '新纪录！' : '游戏结束' }}
        </h2>
        <p class="text-[#C4A882] font-title">陀螺已停止旋转</p>
      </div>

      <div class="my-6 space-y-4">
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
