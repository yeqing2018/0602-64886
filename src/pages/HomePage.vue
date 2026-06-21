<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'
import GameCanvas from '../components/GameCanvas.vue'
import GameHUD from '../components/GameHUD.vue'
import StartScreen from '../components/StartScreen.vue'
import GameOverScreen from '../components/GameOverScreen.vue'

const gameStore = useGameStore()
const { state } = storeToRefs(gameStore)
</script>

<template>
  <div class="relative w-full h-full flex items-center justify-center">
    <div class="relative">
      <GameCanvas />

      <GameHUD v-if="state === 'playing' || state === 'paused'" />

      <StartScreen v-if="state === 'idle'" />

      <GameOverScreen v-if="state === 'gameover'" />
    </div>
  </div>
</template>
