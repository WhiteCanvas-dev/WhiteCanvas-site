<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import ZoomOverlay from './ZoomOverlay.vue'

// 画面の説明用のスクリーンショット。画像の上に番号の目印を置き、本文の番号付きリストと対応させる。
// 説明の文章は Markdown 側（番号付きリスト）に書く。ここは画像と番号の位置だけを持つ。
// Markdown からは 1 行で書く（タグが複数行になると markdown-it が HTML ブロックとして扱わない）:
//   <ScreenGuide src="/screenshots/screens/screen-list.webp" alt="一覧画面" :pins="[{ x: 8, y: 2, label: 'タブ' }]" />

interface Pin {
  /** 目印の中心。画像の幅・高さに対する %（左上が 0, 0） */
  x: number
  y: number
  /** マウスを乗せたときに出す短い名前（読み上げにも使う） */
  label?: string
}

const props = defineProps<{
  /** public/ からのパス */
  src: string
  alt: string
  /** 並び順が番号になる（1 から） */
  pins: Pin[]
  /** 画像の縦横比（幅 ÷ 高さ）。既定は 16:10 のスクリーンショット */
  ratio?: number
}>()

const url = computed(() => withBase(props.src))
const frameStyle = computed(() => ({ aspectRatio: String(props.ratio ?? 1.6) }))
// 押すと番号ごと拡大して出す（番号が小さくて読みにくいとき用）
const zoomOpen = ref(false)
</script>

<template>
  <figure class="screen-guide">
    <div
      class="screen-guide__frame"
      :style="frameStyle"
      role="button"
      tabindex="0"
      @click="zoomOpen = true"
      @keydown.enter.prevent="zoomOpen = true"
    >
      <img :src="url" :alt="alt" loading="lazy" />
      <span
        v-for="(p, i) in pins"
        :key="i"
        class="screen-guide__pin"
        :style="{ left: `${p.x}%`, top: `${p.y}%` }"
        :title="p.label"
        :aria-label="p.label ? `${i + 1}. ${p.label}` : String(i + 1)"
        role="img"
      >{{ i + 1 }}</span>
    </div>
    <ZoomOverlay :open="zoomOpen" :src="url" :alt="alt" :label="alt" :ratio="ratio ?? 1.6" :pins="pins" @close="zoomOpen = false" />
  </figure>
</template>

<style scoped>
.screen-guide {
  margin: 20px 0;
}
.screen-guide__frame {
  cursor: zoom-in;
}
/* 番号の大きさを枠の幅に合わせるため、枠を inline-size のコンテナにする */
.screen-guide__frame {
  position: relative;
  container-type: inline-size;
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  /* 端に置いた番号が切れないよう、枠からはみ出しても見せる（角の丸めは画像の側で行う） */
  overflow: visible;
  background: var(--vp-c-bg-soft);
  line-height: 0;
}
.screen-guide__frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 11px;
}
/* 番号の目印。どんな背景（明るい写真・暗い UI）の上でも読めるよう、ブランド色に白い縁と影を付ける */
.screen-guide__pin {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  /* スマートフォン幅では近い番号どうしが重ならないよう、下限を小さめにする */
  width: clamp(12px, 2.4cqw, 26px);
  height: clamp(12px, 2.4cqw, 26px);
  transform: translate(-50%, -50%);
  box-sizing: border-box;
  border: 2px solid #fff;
  border-radius: 999px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: clamp(7px, 1.3cqw, 13px);
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.55);
  cursor: default;
  user-select: none;
}
.screen-guide__pin:hover {
  background: var(--vp-c-brand-2);
  transform: translate(-50%, -50%) scale(1.15);
}
</style>
