<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'
import GameCanvas from '../components/GameCanvas.vue'
import GameHUD from '../components/GameHUD.vue'
import MainMenu from '../components/MainMenu.vue'
import TopCustomizer from '../components/TopCustomizer.vue'
import GameOverScreen from '../components/GameOverScreen.vue'

const gameStore = useGameStore()
const { mode, state } = storeToRefs(gameStore)
</script>

<template>
  <div class="relative w-full h-full flex items-center justify-center">
    <MainMenu v-if="mode === 'menu'" />

    <TopCustomizer v-else-if="mode === 'customize'" />

    <div
      v-else-if="mode === 'training' || mode === 'battle'"
      class="relative p-8 rounded-3xl bg-gradient-to-br from-amber-900 via-amber-800 to-amber-950 border-4 border-amber-600 shadow-2xl"
    >
      <div class="absolute inset-0 rounded-3xl opacity-20 pointer-events-none" style="background-image: repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(0,0,0,0.1) 50px, rgba(0,0,0,0.1) 51px), repeating-linear-gradient(0deg, transparent, transparent 50px, rgba(0,0,0,0.1) 50px, rgba(0,0,0,0.1) 51px);" />

      <div class="relative">
        <GameCanvas />

        <GameHUD v-if="state === 'playing' || state === 'paused'" />

        <GameOverScreen v-if="state === 'gameover'" />
      </div>
    </div>
  </div>
</template>
