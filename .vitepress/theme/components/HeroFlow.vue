<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'

// トップページ冒頭のカバーフロー。複数のスクリーンショットを 3D で横に並べ、中央の 1 枚を正面に、
// 左右は奥へ傾けて重ねる。AUTO_MS ごとに自動で次へ送り、掴んで左右に引く（マウス・タッチ）か、横の 1 枚・下の点・
// ← → キーでも送れる。見た目だけの部品なので、画像は 16:10 にそろえておく

interface Item {
  /** public/ からのパス */
  src: string
  /** 中央に来たときに下に出す名前（alt にもなる） */
  label: string
}

const props = defineProps<{ items: Item[] }>()

const n = computed(() => props.items.length)
/** 中央にある画像の番号 */
const idx = ref(0)
/** 表示上の位置。ドラッグ中だけ idx から小数ぶんずれ、離すと idx に戻る */
const pos = ref(0)
const dragging = ref(false)

/** 中央からの位置（-n/2 〜 n/2。ドラッグ中は小数）。端で折り返して、最後の次が最初になるように */
function offsetOf(i: number): number {
  const half = n.value / 2
  const d = i - pos.value + half
  return ((d % n.value) + n.value) % n.value - half
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)

const cards = computed(() =>
  props.items.map((it, i) => {
    const o = offsetOf(i)
    const a = Math.abs(o)
    return {
      ...it,
      url: withBase(it.src),
      o,
      // 見えるのは中央と左右 2 枚ずつ。それより外は消しておく（折り返しの移動が見えないように）
      hidden: a > 2.5,
      style: {
        transform:
          `translateX(calc(-50% + ${o * 52}%)) translateZ(${-a * 180}px) ` +
          `rotateY(${-clamp(o, -1, 1) * 45}deg) scale(${1 - a * 0.06})`,
        zIndex: String(Math.round(10 - a)),
        // 中央 1.0 → 隣 0.85 → その外 0.5、それより外は消す
        opacity: a > 2.5 ? '0' : String(a <= 1 ? 1 - a * 0.15 : clamp(0.85 - (a - 1) * 0.35, 0.5, 0.85)),
      },
    }
  }),
)
const current = computed(() => props.items[idx.value])

/** manual: 人が送ったとき。自動の送りの時計を測り直して、送った直後に勝手に動かないようにする */
function select(i: number, manual = true): void {
  idx.value = ((i % n.value) + n.value) % n.value
  pos.value = idx.value
  if (manual) startAuto()
}
const prev = () => select(idx.value - 1)
const next = () => select(idx.value + 1)

// ── 自動の送り ──
// マウスが上にある・掴んでいる・キーで操作している（フォーカスがある）・タブが見えていない間は送らない。
// OS の「動きを減らす」設定のときは自動では送らない
const AUTO_MS = 3000
const hovering = ref(false)
const focused = ref(false)
let timer: ReturnType<typeof setInterval> | null = null
let reducedMotion = false
function stopAuto(): void {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}
function startAuto(): void {
  stopAuto()
  if (reducedMotion || n.value < 2) return
  timer = setInterval(() => {
    if (hovering.value || dragging.value || focused.value || document.hidden) return
    select(idx.value + 1, false)
  }, AUTO_MS)
}
onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  startAuto()
})
onUnmounted(stopAuto)
/** キーで操作しているとき（:focus-visible）だけ止める。クリックでも focus が付くので、それでは止めない */
function onFocusIn(e: FocusEvent): void {
  focused.value = (e.target as HTMLElement).matches(':focus-visible')
}

// ── ドラッグ ──
// 押した位置からの横移動を「カード何枚ぶん」に換算して pos を動かし、離したら一番近い番号に吸着する。
// 少し動いただけなら、その直後のクリック（横のカードを選ぶ）は無効にする
const stage = ref<HTMLElement | null>(null)
let startX = 0
let startPos = 0
let moved = false
/** 押したときに指の下にあったカードの番号。setPointerCapture すると click がカードに届かないので、離したときに自分で見る */
let pressedCard = -1
/** 横に動かした距離をカード枚数にする係数（カード 1 枚ぶんの間隔 = カード幅の 52%） */
function perCard(): number {
  const w = stage.value?.getBoundingClientRect().width ?? 1000
  return w * 0.56 * 0.52
}
function onDown(e: PointerEvent): void {
  if (e.button !== 0) return
  dragging.value = true
  moved = false
  startX = e.clientX
  startPos = pos.value
  const card = (e.target as HTMLElement).closest<HTMLElement>('.card')
  pressedCard = card ? Number(card.dataset.index) : -1
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onMove(e: PointerEvent): void {
  if (!dragging.value) return
  const dx = e.clientX - startX
  if (Math.abs(dx) > 4) moved = true
  pos.value = startPos - dx / perCard()
}
function onUp(): void {
  if (!dragging.value) return
  dragging.value = false
  // 動かさずに横のカードを押しただけなら、そのカードを中央へ
  if (!moved) {
    if (pressedCard >= 0 && pressedCard !== idx.value) select(pressedCard)
    else pos.value = idx.value
    return
  }
  // 1/4 枚以上動いていれば次（前）へ。半端な位置からは一番近いカードに吸着する
  const delta = pos.value - idx.value
  const step = Math.abs(delta) < 0.25 ? 0 : Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta)))
  select(idx.value + step)
}
function onKey(e: KeyboardEvent): void {
  if (e.key === 'ArrowLeft') prev()
  else if (e.key === 'ArrowRight') next()
  else return
  e.preventDefault()
}
</script>

<template>
  <div class="hero-flow" @pointerenter="hovering = true" @pointerleave="hovering = false">
    <div
      ref="stage"
      class="stage"
      :class="{ dragging }"
      tabindex="0"
      role="group"
      :aria-label="current.label"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @keydown="onKey"
      @focusin="onFocusIn"
      @focusout="focused = false"
    >
      <div
        v-for="(c, i) in cards"
        :key="c.url"
        class="card"
        :class="{ center: i === idx, side: i !== idx, hidden: c.hidden }"
        :style="c.style"
        :data-index="i"
        :aria-hidden="i !== idx"
        :inert="c.hidden || undefined"
      >
        <img class="shot" :src="c.url" :alt="c.label" decoding="async" draggable="false" :loading="Math.abs(c.o) <= 1 ? 'eager' : 'lazy'" />
        <!-- 下だけの短い映り込み。中央と左右 1 枚ずつにだけ付ける（画像は同じものを上下反転） -->
        <img v-if="Math.abs(c.o) <= 1.5" class="reflection" :src="c.url" alt="" aria-hidden="true" decoding="async" draggable="false" />
      </div>
    </div>
    <div class="nav">
      <button
        v-for="(it, i) in items"
        :key="it.src"
        type="button"
        class="dot"
        :class="{ active: i === idx }"
        :aria-label="it.label"
        :aria-pressed="i === idx"
        @click="select(i)"
      />
    </div>
  </div>
</template>

<style scoped>
.hero-flow {
  /* 中央のカードの幅（ステージに対する割合）。左右はこの 58% ずつずらして置く */
  --card-w: 56%;
  margin-top: 56px;
}

.stage {
  position: relative;
  width: 100%;
  /* カード（16:10）の高さ + 下の映り込みのぶん。左右にはみ出す奥のカードは切る */
  aspect-ratio: 100 / 45;
  overflow: hidden;
  perspective: 1400px;
  perspective-origin: 50% 45%;
  /* 横に掴んで動かす。縦のスクロールはブラウザに任せる */
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
  outline: none;
}

.stage.dragging {
  cursor: grabbing;
}

.stage:focus-visible {
  box-shadow: 0 0 0 2px var(--vp-c-brand-1);
  border-radius: 14px;
}

/* ドラッグ中はカードが指に付いてくるように、トランジションを切る */
.stage.dragging .card {
  transition: none;
  /* 中央の後ろにほんのり光を置いて、奥行きを出す */
  background: radial-gradient(50% 60% at 50% 55%, var(--vp-c-brand-soft), transparent 70%);
}

.card {
  position: absolute;
  top: 0;
  left: 50%;
  width: var(--card-w);
  aspect-ratio: 16 / 10;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--vp-c-bg-soft);
  /* 影はぼかしを控えめに（大きなぼかしは描画が重い） */
  box-shadow: 0 20px 40px -20px rgba(0, 0, 0, 0.6);
  backface-visibility: hidden;
  transition: transform 0.8s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 0.8s ease;
}

/* 見えていないカードは描画の対象から外す */
.card.hidden {
  visibility: hidden;
}

.card .shot {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 13px;
}

/*
 * 映り込み：同じ画像を上下反転して下に置き、上から下へ消えるマスクで下 26% だけ見せる。
 * box-reflect と違って高さを絞れるので、描く量は元の 1/4 ほど
 */
.card .reflection {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  width: 100%;
  height: 26%;
  object-fit: cover;
  object-position: bottom;
  border-radius: 13px 13px 0 0;
  transform: scaleY(-1);
  opacity: 0.35;
  pointer-events: none;
  /* scaleY(-1) で上下が入れ替わるので、マスクは「下へ向かって濃く」書く */
  -webkit-mask-image: linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.9));
  mask-image: linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.9));
}

.card.side {
  cursor: pointer;
}

.stage.dragging .card.side {
  cursor: grabbing;
}

/* 横のカードは少し暗くして、中央が主役に見えるように */
.card.side::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 13px;
  background: rgba(0, 0, 0, 0.18);
}

html:not(.dark) .card {
  border-color: var(--vp-c-divider);
  box-shadow: 0 20px 40px -22px rgba(61, 53, 48, 0.45);
}

.nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 18px;
}

.dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--vp-c-text-3);
  opacity: 0.45;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.2s, background-color 0.2s;
}

.dot:hover {
  opacity: 0.8;
}

.dot.active {
  opacity: 1;
  background: var(--vp-c-brand-1);
  transform: scale(1.25);
}

@media (max-width: 860px) {
  .hero-flow {
    --card-w: 84%;
    margin-top: 36px;
  }

  .stage {
    aspect-ratio: 100 / 68;
    perspective: 900px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
}
</style>
