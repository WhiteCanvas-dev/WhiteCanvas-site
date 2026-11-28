<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'

// スクリーンショットを押したときの拡大表示（Shots.vue・ScreenGuide.vue から使う）。
// 画像の全体を画面いっぱいに出す（Shots の枠のズーム（focus）はかけない）。強調の枠（mark）と番号の目印（pins）は重ねる。
// 外・✕ を押す・Esc で閉じる。複数あるときは ← → とボタンで切り替える

type Rect = [x: number, y: number, w: number, h: number]
interface Pin { x: number; y: number; label?: string }

const props = defineProps<{
  open: boolean
  src: string
  alt?: string
  label?: string
  /** 画像の縦横比（幅 ÷ 高さ） */
  ratio: number
  mark?: Rect
  pins?: Pin[]
  /** 全部で何枚か（2 枚以上なら前後のボタンを出す） */
  count?: number
  index?: number
}>()
const emit = defineEmits<{ close: []; prev: []; next: [] }>()

const many = computed(() => (props.count ?? 1) > 1)
const markStyle = computed(() =>
  props.mark ? { left: `${props.mark[0]}%`, top: `${props.mark[1]}%`, width: `${props.mark[2]}%`, height: `${props.mark[3]}%` } : undefined,
)
// 画面に収まる大きさ: 幅は画面の 94%、高さは 88%（下にラベルを出す分を空ける）のどちらか小さい方で決める
const boxStyle = computed(() => ({ width: `min(94vw, calc(88vh * ${props.ratio}))`, aspectRatio: String(props.ratio) }))

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') { e.preventDefault(); emit('close') }
  else if (many.value && e.key === 'ArrowLeft') { e.preventDefault(); emit('prev') }
  else if (many.value && e.key === 'ArrowRight') { e.preventDefault(); emit('next') }
}
// 開いている間だけキーを受け、後ろのページがスクロールしないようにする
watch(
  () => props.open,
  (v) => {
    if (typeof document === 'undefined') return
    if (v) {
      document.addEventListener('keydown', onKey)
      document.documentElement.style.overflow = 'hidden'
    } else {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  },
)
onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('keydown', onKey)
  document.documentElement.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="zoom-fade">
      <div v-if="open" class="zoom" role="dialog" aria-modal="true" :aria-label="label || alt" @click.self="emit('close')">
        <button type="button" class="zoom__close" aria-label="Close" @click="emit('close')">✕</button>
        <button v-if="many" type="button" class="zoom__nav zoom__nav--prev" aria-label="Previous" @click="emit('prev')">‹</button>
        <figure class="zoom__figure" @click.self="emit('close')">
          <div class="zoom__box" :style="boxStyle">
            <img :src="src" :alt="alt" decoding="async" />
            <span v-if="markStyle" class="zoom__mark" :style="markStyle" aria-hidden="true" />
            <span
              v-for="(p, i) in pins ?? []"
              :key="i"
              class="zoom__pin"
              :style="{ left: `${p.x}%`, top: `${p.y}%` }"
              :title="p.label"
            >{{ i + 1 }}</span>
          </div>
          <figcaption v-if="label || many" class="zoom__label">
            <span v-if="label">{{ label }}</span>
            <span v-if="many" class="zoom__count">{{ (index ?? 0) + 1 }} / {{ count }}</span>
          </figcaption>
        </figure>
        <button v-if="many" type="button" class="zoom__nav zoom__nav--next" aria-label="Next" @click="emit('next')">›</button>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.zoom {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.82);
  cursor: zoom-out;
}
.zoom__figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.zoom__box {
  position: relative;
  max-width: 94vw;
  cursor: default;
}
.zoom__box img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
}
.zoom__mark {
  position: absolute;
  box-sizing: border-box;
  border: 3px solid var(--vp-c-brand-1);
  border-radius: 8px;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.18);
  pointer-events: none;
}
.zoom__pin {
  position: absolute;
  transform: translate(-50%, -50%);
  min-width: 26px;
  height: 26px;
  padding: 0 6px;
  box-sizing: border-box;
  border-radius: 13px;
  background: var(--vp-c-brand-1);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  line-height: 26px;
  text-align: center;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.85);
}
.zoom__label {
  display: flex;
  gap: 12px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  line-height: 1.4;
  cursor: default;
}
.zoom__count {
  color: rgba(255, 255, 255, 0.6);
}
.zoom__close,
.zoom__nav {
  position: absolute;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  cursor: pointer;
}
.zoom__close:hover,
.zoom__nav:hover {
  background: rgba(255, 255, 255, 0.24);
}
.zoom__close {
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  font-size: 18px;
}
.zoom__nav {
  top: 50%;
  width: 44px;
  height: 44px;
  margin-top: -22px;
  font-size: 30px;
  line-height: 40px;
}
.zoom__nav--prev { left: 12px; }
.zoom__nav--next { right: 12px; }

.zoom-fade-enter-active,
.zoom-fade-leave-active {
  transition: opacity 0.15s ease;
}
.zoom-fade-enter-from,
.zoom-fade-leave-to {
  opacity: 0;
}
</style>
