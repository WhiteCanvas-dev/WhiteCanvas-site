<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import Shots from './Shots.vue'
import type { HomeItem } from './homeTypes'

// トップの「ひと目で分かる」で使う形。画面が主役で、文字は一言だけ。
// 上のタブで項目を切り替え、その下に一言とリンク、さらに下に画面を出す。
// 画面は左に大きな 1 枚、右に残りを小さく縦に積む。小さいほうを押すと大きいほうと入れ替わる。
// タブは自動で進む: 選んでいるタブの下線が AUTO_MS かけて左から伸び、伸びきったら隣のタブへ（Slack のトップを参考にした）

const props = defineProps<{
  items: HomeItem[]
  placeholder: string
  renderInline: (text: string) => string
}>()

const activeIndex = ref(0)
const active = computed(() => props.items[activeIndex.value])
// 注意書き（note）を持つ項目が 1 つでもあれば、どのタブでも注意書きの 1 行ぶんの高さを取る（タブを替えても下の位置を変えない）
const hasNotes = computed(() => props.items.some((it) => it.note))

/** 画面の並び（active.shots の番号）。先頭が大きく出るもの。タブを替えたら元の順に戻す */
const order = ref<number[]>([])
watch(
  active,
  (it) => {
    order.value = (it.shots ?? []).map((_, i) => i)
  },
  { immediate: true },
)
const bigShot = computed(() => active.value.shots?.[order.value[0] ?? 0])
const smallShots = computed(() => order.value.slice(1).map((i) => ({ i, shot: active.value.shots![i] })))
/** 小さいほうの i 番の画面を、大きいほうと入れ替える */
function promote(i: number): void {
  const pos = order.value.indexOf(i)
  if (pos <= 0) return
  const next = [...order.value]
  ;[next[0], next[pos]] = [next[pos], next[0]]
  order.value = next
}

// ── 自動で進む ──
// 利用者がタブや画面を押したら、それ以降は自動では進めない（下線は伸びきった形で出す）。
// キーで操作している・画面に出ていない・タブが見えていない間は一時停止する（下線の伸びも止まる）。
// OS の「動きを減らす」設定のときは自動では進めず、下線は最初から伸びきった形で出す
const AUTO_MS = 6000
const root = ref<HTMLElement | null>(null)
/** 利用者がタブや画面を押した。以後は自動で進めない */
const stopped = ref(false)
const focused = ref(false)
const onScreen = ref(false)
const docHidden = ref(false)
const reducedMotion = ref(false)
const paused = computed(() => focused.value || !onScreen.value || docHidden.value)
const autoplay = computed(() => !reducedMotion.value && !stopped.value)
/** 下線を最初から伸ばし直すための番号（タブを選ぶたびに増やし、下線を作り直す） */
const cycle = ref(0)
/** user: 利用者が選んだとき（自動で進めるのをやめる） */
function select(i: number, user = false): void {
  if (user) stopped.value = true
  activeIndex.value = i
  cycle.value += 1
}
/** 下線が伸びきったら隣のタブへ */
function onBarEnd(): void {
  select((activeIndex.value + 1) % props.items.length)
}
/** キーで操作しているとき（:focus-visible）だけ止める。クリックでも focus が付くので、それでは止めない */
function onFocusIn(e: FocusEvent): void {
  focused.value = (e.target as HTMLElement).matches(':focus-visible')
}
let observer: IntersectionObserver | null = null
function onVisibility(): void {
  docHidden.value = document.hidden
}
onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  observer = new IntersectionObserver(([entry]) => (onScreen.value = entry.isIntersecting), { threshold: 0.3 })
  if (root.value) observer.observe(root.value)
  document.addEventListener('visibilitychange', onVisibility)
})
onUnmounted(() => {
  observer?.disconnect()
  document.removeEventListener('visibilitychange', onVisibility)
})

/** ← → でタブを移る（タブの並びの標準の操作） */
function onKey(e: KeyboardEvent): void {
  const n = props.items.length
  if (e.key === 'ArrowRight') select((activeIndex.value + 1) % n, true)
  else if (e.key === 'ArrowLeft') select((activeIndex.value - 1 + n) % n, true)
  else return
  e.preventDefault()
  ;(document.getElementById(`sc-tab-${props.items[activeIndex.value].id}`) as HTMLElement | null)?.focus()
}
</script>

<template>
  <div
    ref="root"
    class="sc"
    :class="{ paused }"
    :style="{ '--sc-auto': `${AUTO_MS}ms` }"
    @focusin="onFocusIn"
    @focusout="focused = false"
  >
    <div class="sc-tabs" role="tablist" @keydown="onKey">
      <button
        v-for="(it, i) in items"
        :id="`sc-tab-${it.id}`"
        :key="it.id"
        type="button"
        role="tab"
        class="sc-tab"
        :class="{ active: i === activeIndex }"
        :aria-selected="i === activeIndex"
        :aria-controls="`sc-panel-${it.id}`"
        :tabindex="i === activeIndex ? 0 : -1"
        @click="select(i, true)"
      >
        {{ it.title }}
        <span
          v-if="i === activeIndex"
          :key="cycle"
          class="sc-tab-bar"
          :class="{ auto: autoplay }"
          aria-hidden="true"
          @animationend="onBarEnd"
        />
      </button>
    </div>
    <div :id="`sc-panel-${active.id}`" class="sc-panel" role="tabpanel" :aria-labelledby="`sc-tab-${active.id}`">
      <p class="sc-text">
        <span v-html="renderInline(active.body)" />
        <a v-if="active.link" class="sc-link" :href="withBase(active.link.href)">{{ active.link.text }} →</a>
        <a v-for="l in active.links" :key="l.href" class="sc-link" :href="withBase(l.href)">{{ l.text }} →</a>
        <span v-if="hasNotes" class="sc-note">{{ active.note ?? '' }}</span>
      </p>
      <!-- 左に大きな 1 枚、右に残りを小さく積む。タブを替えたら全体を、入れ替えたら大きいほうをフェードで切り替える -->
      <div class="sc-stage" @click="stopped = true">
      <Transition name="shot-fade">
        <div v-if="active.shots && bigShot" :key="active.id" class="sc-bento" :class="{ single: active.shots.length === 1 }">
          <div class="sc-big">
            <Transition name="shot-fade">
              <div :key="bigShot.src" class="sc-big-item">
                <Shots class="sc-shot" :items="[bigShot]" />
                <span class="sc-small-label sc-big-label">{{ bigShot.label ?? active.title }}</span>
              </div>
            </Transition>
          </div>
          <div v-if="smallShots.length" class="sc-smalls" :class="{ two: smallShots.length >= 2 }">
            <button
              v-for="sm in smallShots"
              :key="sm.shot.src"
              type="button"
              class="sc-small"
              :aria-label="sm.shot.label ?? active.title"
              @click="promote(sm.i)"
            >
              <img :src="withBase(sm.shot.src)" :alt="sm.shot.alt ?? ''" loading="lazy" />
              <span class="sc-small-label">{{ sm.shot.label }}</span>
            </button>
          </div>
        </div>
        <div v-else :key="`ph-${active.id}`" class="sc-placeholder" role="img" :aria-label="`${placeholder}: ${active.title}`">
          <span>{{ placeholder }}</span>
        </div>
      </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sc {
  margin-top: 32px;
}

/* タブ: 文字だけを横に並べ、下に区切りの線。選んでいるタブは文字を濃くし、差し色の下線を引く */
.sc-tabs {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid var(--vp-c-divider);
  overflow-x: auto;
  scrollbar-width: none;
}

.sc-tab {
  position: relative;
  flex-shrink: 0;
  /* 下線を区切りの線の上に重ねる */
  margin-bottom: -1px;
  padding: 12px 18px 14px;
  font-family: var(--home-heading-font);
  font-size: 16px;
  font-weight: 900;
  white-space: nowrap;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s;
}

.sc-tab:hover {
  color: var(--vp-c-text-1);
}

.sc-tab.active {
  color: var(--vp-c-text-1);
}

/* 選んでいるタブの下線。自動で進むときは左から伸び、伸びきったら隣のタブへ（animationend） */
.sc-tab-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--vp-c-brand-1);
  transform-origin: left center;
}

.sc-tab-bar.auto {
  animation: sc-fill var(--sc-auto) linear forwards;
}

.sc.paused .sc-tab-bar {
  animation-play-state: paused;
}

@keyframes sc-fill {
  from {
    transform: scaleX(0);
  }

  to {
    transform: scaleX(1);
  }
}

.sc-text {
  max-width: 52em;
  /* 説明が 1 行のタブでも 2 行分の高さを取り、タブを替えても下の位置を変えない */
  min-height: calc(1.9em * 2);
  margin: 24px 0 28px;
  font-family: var(--home-body-font);
  font-size: 16px;
  line-height: 1.9;
  color: var(--home-body-color);
}

.sc-text :deep(code) {
  font-size: 0.85em;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.sc-link {
  margin-left: 12px;
  font-family: var(--home-font);
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  white-space: nowrap;
}

/* 注意書きは本文の下に小さく。空のタブでも 1 行ぶんの高さを取る */
.sc-note {
  display: block;
  min-height: 1.6em;
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--vp-c-text-3);
}

.sc-link:hover {
  text-decoration: underline;
}

.sc-stage {
  display: grid;
}

/* 左に大きな 1 枚（幅の 2/3）、右に小さい画面を縦に積む。大きいほうの大きさは枚数によらず同じなので、
   タブを替えても高さが変わらない。右が 2 枚のときは、2 枚を合わせた高さを大きいほうにそろえる */
.sc-bento {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.sc-bento:has(.sc-smalls.two) {
  align-items: stretch;
}

/* 1 枚だけのタブは、大きい 1 枚を真ん中に */
.sc-bento.single {
  grid-template-columns: calc((100% - 20px) * 2 / 3);
  justify-content: center;
}

.sc-big {
  display: grid;
}

.sc-big > * {
  grid-area: 1 / 1;
}

.sc-big-item {
  position: relative;
}

/* Shots の上下の余白を消し、画面の上下と右の 2 枚の上下をそろえる */
.sc-big-item :deep(.shots) {
  margin: 0;
}

/* 大きいほうの名前は、拡大のボタンなどと重ならないよう左下に */
.sc-big-label {
  left: 14px;
  bottom: 14px;
  pointer-events: none;
}

.sc-smalls {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 2 枚のときは、大きいほうの高さを 2 枚で分ける（16:10 にこだわらず、はみ出した分は切る） */
.sc-smalls.two .sc-small {
  flex: 1 1 0;
  min-height: 0;
  aspect-ratio: auto;
}

/* 小さい画面: 押すと大きいほうと入れ替わる。名前は画面の上に重ねる（下に出すと高さが増えるため） */
.sc-small {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  padding: 0;
  overflow: hidden;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  cursor: pointer;
  transition: border-color 0.2s, transform 0.2s;
}

.sc-small:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}

.sc-small img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top left;
}

.sc-small-label {
  position: absolute;
  left: 10px;
  bottom: 10px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  background: rgba(0, 0, 0, 0.6);
}

/* 狭い画面は大きい 1 枚の下に、小さい画面を横に 2 つ並べる。1 枚だけのタブも同じ高さを空けておく */
@media (max-width: 860px) {
  .sc-bento,
  .sc-bento.single {
    /* 1fr だと画像のもとの幅まで広がって画面からはみ出すので、minmax(0, 1fr) にする */
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .sc-smalls {
    flex-direction: row;
    gap: 12px;
  }

  .sc-small,
  .sc-smalls.two .sc-small {
    flex: none;
    width: calc((100% - 12px) / 2);
    aspect-ratio: 16 / 10;
  }

  .sc-bento.single::after {
    content: '';
    aspect-ratio: 3.3 / 1;
  }

  /* 狭い画面は説明が長く折り返すので 4 行分を取る */
  .sc-text {
    min-height: calc(1.9em * 4);
  }
}

.sc-stage > * {
  grid-area: 1 / 1;
}

/* 画面の切り替え: 前の画面と次の画面を同じ場所に重ね、入れ替わるようにフェードする（速めに）。
   前を消してから出す（out-in）と、一瞬枠が空になってページの高さが揺れるため */
/* 出てくるほうは少しゆっくり、消えるほうは速めに */
.shot-fade-enter-active {
  transition: opacity 0.4s ease;
}

.shot-fade-leave-active {
  transition: opacity 0.18s ease;
}

.shot-fade-enter-from,
.shot-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .shot-fade-enter-active,
  .shot-fade-leave-active {
    transition: none;
  }
}

.sc-placeholder {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 9;
  border-radius: 16px;
  border: 1px dashed var(--vp-c-divider);
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}
</style>
