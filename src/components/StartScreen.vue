<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'

const gameStore = useGameStore()
const { highScore } = storeToRefs(gameStore)

function startGame() {
  gameStore.startGame()
}
</script>

<template>
  <div class="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl">
    <div class="glass-panel rounded-3xl p-10 max-w-lg text-center float-animation">
      <div class="mb-6">
        <div class="text-7xl mb-4">🪀</div>
        <h1 class="font-title text-5xl text-[#FFD700] mb-2 tracking-widest drop-shadow-lg">
          抽陀螺
        </h1>
        <p class="text-[#D2B48C] text-lg font-title tracking-wide">
          经典怀旧游戏
        </p>
      </div>

      <div class="mb-8 text-[#C4A882] text-sm space-y-2">
        <p>🎯 按住鼠标/屏幕蓄力</p>
        <p>⚡ 松开抽打陀螺加速旋转</p>
        <p>⏱️ 旋转越久，分数越高</p>
        <p>💥 注意保持陀螺稳定！</p>
      </div>

      <div v-if="highScore > 0" class="mb-6 py-3 px-6 rounded-xl bg-[#FFD700]/10 border border-[#FFD700]/30">
        <div class="text-[#B8860B] text-sm font-title">🏆 历史最高分</div>
        <div class="text-[#FFD700] text-3xl font-bold font-title">
          {{ highScore.toLocaleString() }}
        </div>
      </div>

      <button @click="startGame" class="btn-primary text-2xl px-12 py-4 glow-effect">
        开始游戏
      </button>

      <div class="mt-6 text-[#6B5344] text-xs">
        提示：蓄力越久，抽打力度越大
      </div>
    </div>
  </div>
</template>
