<script setup lang="ts">
/*
 * 帯の背景に敷く、光る線の束（飾り）。冒頭（HomePage の .hero-lines）と同じ描き方で、
 * AI の帯・末尾など、冒頭以外の場所に弱めに出すために使う。
 * 色は親が --hero-line-violet / --hero-line-coral で決める（冒頭と同じ変数）。
 */
import { useId } from 'vue'
import type { HeroLine } from './homeTypes'

defineProps<{
  violet?: HeroLine[]
  coral?: HeroLine[]
  /** 絵のどこを基準に切り取るか（preserveAspectRatio の前半。例: xMaxYMin） */
  align?: string
  /**
   * 切り取らずに箱いっぱいに引き伸ばす（線の端を必ず箱の端まで届かせたいとき。末尾の線で使う）。
   * 線の太さは引き伸ばさない（vector-effect）
   */
  stretch?: boolean
  /** 絵の高さ（viewBox の高さ。幅は 1600）。縦長の箱に描くときに、引き伸ばしの歪みを減らすため変える */
  viewHeight?: number
}>()

// ぼかしの filter の id はページの中で一意にする（同じ部品を何か所かに置くため）
const glowId = `bg-glow-${useId()}`
</script>

<template>
  <svg
    class="bg-lines"
    :viewBox="`0 0 1600 ${viewHeight ?? 900}`"
    :preserveAspectRatio="stretch ? 'none' : `${align ?? 'xMidYMid'} slice`"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <filter :id="glowId" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
    <!-- ぼかした太い線を下に敷き、上に細い線を重ねて光って見せる（冒頭と同じ） -->
    <g v-if="violet" class="bg-violet" fill="none" stroke="currentColor" stroke-linecap="round">
      <g :filter="`url(#${glowId})`">
        <path v-for="(l, i) in violet" :key="`vg${i}`" :d="l.d" :vector-effect="stretch ? 'non-scaling-stroke' : undefined" :stroke-width="l.w * 4" :stroke-opacity="l.o * 0.5" />
      </g>
      <path v-for="(l, i) in violet" :key="`v${i}`" :d="l.d" :vector-effect="stretch ? 'non-scaling-stroke' : undefined" :stroke-width="l.w" :stroke-opacity="l.o" />
    </g>
    <g v-if="coral" class="bg-coral" fill="none" stroke="currentColor" stroke-linecap="round">
      <g :filter="`url(#${glowId})`">
        <path v-for="(l, i) in coral" :key="`cg${i}`" :d="l.d" :vector-effect="stretch ? 'non-scaling-stroke' : undefined" :stroke-width="l.w * 4" :stroke-opacity="l.o * 0.5" />
      </g>
      <path v-for="(l, i) in coral" :key="`c${i}`" :d="l.d" :vector-effect="stretch ? 'non-scaling-stroke' : undefined" :stroke-width="l.w" :stroke-opacity="l.o" />
    </g>
  </svg>
</template>

<style scoped>
.bg-lines {
  display: block;
  width: 100%;
  height: 100%;
}

.bg-violet {
  color: var(--hero-line-violet);
}

.bg-coral {
  color: var(--hero-line-coral);
}
</style>
