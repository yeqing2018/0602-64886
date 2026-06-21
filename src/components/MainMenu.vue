<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'
import { storeToRefs } from 'pinia'
import { TOP_TEMPLATES, SCENE_CONFIGS, type TopTemplate, type SceneType } from '../types/game'

const gameStore = useGameStore()
const { coins, highScore, unlockedTops, selectedTemplateId, selectedSceneType, gameMode } = storeToRefs(gameStore)

function getStars(value: number, max: number): string {
  const stars = Math.round((value / max) * 5)
  return '★'.repeat(stars) + '☆'.repeat(5 - stars)
}

function getFrictionColor(friction: number): string {
  if (friction <= 0.3) return 'bg-green-500'
  if (friction <= 0.5) return 'bg-yellow-500'
  if (friction <= 0.7) return 'bg-orange-500'
  return 'bg-red-500'
}

function selectTemplate(template: TopTemplate) {
  if (unlockedTops.value.includes(template.id)) {
    gameStore.selectTemplate(template.id)
  } else {
    gameStore.unlockTop(template.id)
  }
}

function selectScene(type: SceneType) {
  gameStore.selectScene(type)
}

function startTraining() {
  gameStore.startTraining()
}

function startBattle() {
  gameStore.startBattle()
}

function openCustomize() {
  gameStore.openCustomize()
}

function goBack() {
  gameStore.setMode('menu')
}
</script>

<template>
  <div class="min-h-screen w-full flex flex-col items-center p-6 bg-gradient-to-b from-amber-900 via-amber-800 to-amber-950">
    <div class="w-full max-w-6xl flex justify-between items-start mb-6">
      <div>
        <h1 class="text-5xl font-bold text-amber-100 drop-shadow-lg" style="text-shadow: 3px 3px 6px rgba(0,0,0,0.5)">
          🎯 抽陀螺大作战
        </h1>
        <p class="text-amber-300 mt-2 text-lg">选择你的陀螺，挑战极限！</p>
      </div>
      <div class="flex gap-4">
        <div class="bg-amber-950/80 px-6 py-3 rounded-xl border-2 border-amber-600 shadow-lg">
          <div class="text-amber-400 text-sm">💰 金币</div>
          <div class="text-yellow-300 text-2xl font-bold">{{ coins }}</div>
        </div>
        <div class="bg-amber-950/80 px-6 py-3 rounded-xl border-2 border-amber-600 shadow-lg">
          <div class="text-amber-400 text-sm">🏆 最高分</div>
          <div class="text-yellow-300 text-2xl font-bold">{{ highScore }}</div>
        </div>
      </div>
    </div>

    <div class="w-full max-w-6xl mb-6">
      <h2 class="text-2xl font-bold text-amber-200 mb-4 flex items-center gap-2">
        <span>🎮</span> 选择模式
      </h2>
      <div class="grid grid-cols-2 gap-6">
        <button
          @click="startTraining"
          class="group relative bg-gradient-to-br from-green-700 to-green-900 hover:from-green-600 hover:to-green-800 p-6 rounded-2xl border-4 border-green-500 shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-green-500/30"
        >
          <div class="text-6xl mb-2">🎯</div>
          <div class="text-2xl font-bold text-white">训练模式</div>
          <div class="text-green-200 mt-2">单独练习，提升技巧</div>
          <div class="text-green-300 text-sm mt-1">追求最高分记录</div>
        </button>
        <button
          @click="startBattle"
          class="group relative bg-gradient-to-br from-red-700 to-red-900 hover:from-red-600 hover:to-red-800 p-6 rounded-2xl border-4 border-red-500 shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-red-500/30"
        >
          <div class="text-6xl mb-2">⚔️</div>
          <div class="text-2xl font-bold text-white">对战模式</div>
          <div class="text-red-200 mt-2">AI 对战，碰撞对决</div>
          <div class="text-red-300 text-sm mt-1">击败对手陀螺获胜</div>
        </button>
      </div>
    </div>

    <div class="w-full max-w-6xl mb-6">
      <h2 class="text-2xl font-bold text-amber-200 mb-4 flex items-center gap-2">
        <span>🪀</span> 选择陀螺
      </h2>
      <div class="grid grid-cols-4 gap-4">
        <div
          v-for="template in TOP_TEMPLATES"
          :key="template.id"
          @click="selectTemplate(template)"
          :class="[
            'relative p-4 rounded-xl border-4 cursor-pointer transition-all duration-300 hover:scale-105',
            selectedTemplateId === template.id && unlockedTops.includes(template.id)
              ? 'bg-amber-700/50 border-yellow-400 shadow-lg shadow-yellow-500/30'
              : unlockedTops.includes(template.id)
                ? 'bg-amber-900/50 border-amber-600 hover:border-amber-400'
                : 'bg-gray-800/50 border-gray-600 hover:border-gray-400'
          ]"
        >
          <div class="absolute top-2 right-2" v-if="!unlockedTops.includes(template.id)">
            <span class="bg-yellow-500 text-amber-900 px-2 py-1 rounded-full text-xs font-bold">
              🔒 {{ template.price }} 💰
            </span>
          </div>
          <div class="absolute top-2 right-2" v-else-if="selectedTemplateId === template.id">
            <span class="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">✓ 已选择</span>
          </div>
          
          <div class="text-center mb-2">
            <div 
              class="w-16 h-16 mx-auto rounded-full border-4"
              :style="{ 
                backgroundColor: unlockedTops.includes(template.id) ? template.defaultAppearance.bodyColor : '#666',
                borderColor: unlockedTops.includes(template.id) ? template.defaultAppearance.ringColor1 : '#444'
              }"
            ></div>
          </div>
          <div :class="['font-bold text-center', unlockedTops.includes(template.id) ? 'text-amber-100' : 'text-gray-400']">
            {{ template.name }}
          </div>
          <div class="text-xs text-amber-400 text-center mb-2">{{ template.material }}</div>
          
          <div class="space-y-1 text-xs" :class="unlockedTops.includes(template.id) ? 'text-amber-200' : 'text-gray-500'">
            <div class="flex justify-between">
              <span>转速</span>
              <span class="text-yellow-400">{{ getStars(template.stats.maxSpeed, 18) }}</span>
            </div>
            <div class="flex justify-between">
              <span>稳定性</span>
              <span class="text-yellow-400">{{ getStars(template.stats.stability, 1.0) }}</span>
            </div>
            <div class="flex justify-between">
              <span>碰撞力</span>
              <span class="text-yellow-400">{{ getStars(template.stats.collisionResistance, 1.5) }}</span>
            </div>
            <div class="flex justify-between">
              <span>鞭打效率</span>
              <span class="text-yellow-400">{{ getStars(template.stats.whipEfficiency, 1.5) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="w-full max-w-6xl mb-6">
      <h2 class="text-2xl font-bold text-amber-200 mb-4 flex items-center gap-2">
        <span>🌍</span> 选择场地
      </h2>
      <div class="grid grid-cols-4 gap-4">
        <div
          v-for="(config, type) in SCENE_CONFIGS"
          :key="type"
          @click="selectScene(type as SceneType)"
          :class="[
            'p-4 rounded-xl border-4 cursor-pointer transition-all duration-300 hover:scale-105',
            selectedSceneType === type
              ? 'bg-amber-700/50 border-yellow-400 shadow-lg shadow-yellow-500/30'
              : 'bg-amber-900/50 border-amber-600 hover:border-amber-400'
          ]"
        >
          <div class="text-center text-4xl mb-2">{{ config.icon }}</div>
          <div class="font-bold text-amber-100 text-center">{{ config.name }}</div>
          <div class="mt-3">
            <div class="flex justify-between text-xs text-amber-300 mb-1">
              <span>摩擦系数</span>
              <span>{{ (config.frictionMultiplier * 100).toFixed(0) }}%</span>
            </div>
            <div class="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div 
                class="h-full rounded-full transition-all duration-300"
                :class="getFrictionColor(config.frictionMultiplier)"
                :style="{ width: (config.frictionMultiplier * 100) + '%' }"
              ></div>
            </div>
          </div>
          <div class="text-xs text-amber-400 text-center mt-2">{{ config.description }}</div>
        </div>
      </div>
    </div>

    <div class="w-full max-w-6xl flex justify-between items-center">
      <div class="text-amber-300">
        当前选择：
        <span class="text-yellow-300 font-bold">
          {{ TOP_TEMPLATES.find(t => t.id === selectedTemplateId)?.name || '未选择' }}
        </span>
        在
        <span class="text-yellow-300 font-bold">
          {{ SCENE_CONFIGS[selectedSceneType as SceneType]?.name || '未选择' }}
        </span>
      </div>
      <div class="flex gap-4">
        <button
          @click="goBack"
          class="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-bold transition-all duration-200 border-2 border-gray-500"
        >
          ← 返回
        </button>
        <button
          @click="openCustomize"
          class="px-6 py-3 bg-purple-700 hover:bg-purple-600 text-white rounded-xl font-bold transition-all duration-200 border-2 border-purple-500"
        >
          🎨 自定义外观
        </button>
        <button
          @click="startTraining"
          class="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white rounded-xl font-bold text-lg transition-all duration-200 border-2 border-green-400 shadow-lg hover:shadow-green-500/30"
        >
          ▶ 开始游戏
        </button>
      </div>
    </div>
  </div>
</template>
