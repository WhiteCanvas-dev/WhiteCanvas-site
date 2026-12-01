<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import ZoomOverlay from './ZoomOverlay.vue'
import ShotMedia from './ShotMedia.vue'

// スクリーンショットの表示部品。1 枚ならそのまま、複数ならタブで切り替える。
// `zoom` を付けると、押したときに画像の全体を拡大して出す（ガイド・リファレンスのページ。theme/index.ts で付けて登録する。
// トップは Shots を直に読み込むので付かない）。スライドショーでは拡大しない。
// `auto` を付けるとスライドショー（クロスフェードで自動的に進み、下に点の目印。ホバー中は止まる）。
// 項目に `video` を書くと動画で見せる（ShotMedia.vue。スライドショーでは、動画は流し終えてから次へ進む）。
// Markdown からは 1 行で書く（タグが複数行になると markdown-it が HTML ブロックとして扱わない）:
//   <Shots dir="/screenshots/features/" :items="[{ src: 'view-grid.webp', label: 'グリッド' }]" />

/** 画像の中の範囲。左上の x, y と幅・高さを、画像の幅・高さに対する % で */
type Rect = [x: number, y: number, w: number, h: number]

interface Shot {
  /** public/ からのパス。`/` で始まらなければ dir を前に付ける */
  src: string
  /** タブの見出し。複数枚のときに使う。alt を省略したときは alt にもなる */
  label?: string
  alt?: string
  /** 強調する範囲。枠で囲み、外側を少し暗くする */
  mark?: Rect
  /** 枠に出す範囲（ズーム）。省略して mark があれば、mark の周りを少し広げた範囲を出す。枠の比率（16:10）に合わせて広げられる */
  focus?: Rect
  /** この画像の縦横比（幅 ÷ 高さ）。16:10 でない画像だけ書く */
  ratio?: number
  /**
   * 動画で見せるときの動画のパス（public/ から。`/` で始まらなければ dir を前に付ける）。
   * WebM と MP4 の片方だけでもよい（両方あれば WebM を先に試す）。src の画像は動画の最初の 1 枚と、拡大表示に使う
   */
  video?: { webm?: string; mp4?: string }
}

const props = defineProps<{
  items: Shot[]
  /** 相対の src に前置するフォルダ（例 '/screenshots/features/'） */
  dir?: string
  /** 画像の下に出す補足 */
  caption?: string
  /** スライドショーにする。ミリ秒ごとに次の画像へ（focus は使えない） */
  auto?: number
  /** 画像の縦横比（幅 ÷ 高さ）。既定は 16:10 のスクリーンショット。1 枚だけ違うなら Shot.ratio で */
  ratio?: number
  /** 押したときに拡大して出す */
  zoom?: boolean
  /**
   * 複数のときの切り替えの見せ方。'thumbs' は各項目の最初の 1 枚を小さく並べたタブ（動画を切り替える欄向け。押せば替わることが見た目で分かる）。
   * 省略すると文字だけの小さなタブ
   */
  tabStyle?: 'pill' | 'thumbs'
}>()

/** 枠の縦横比。どの項目も同じ高さに見えるよう、出す範囲にかかわらずこの比率で固定する */
const FRAME = 16 / 10

/**
 * 範囲を、枠の比率（16:10）で表示できる大きさに広げる。
 * % の単位では w/h = FRAME / 画像の比率 のとき枠と同じ比率になる。足りない側を中心を保って広げ、
 * 画像からはみ出す分はずらす（それでも入らなければ 100% で頭打ち）
 */
function fitToFrame(r: Rect, imageRatio: number): Rect {
  const t = FRAME / imageRatio
  let [x, y, w, h] = r
  if (w / h < t) { const nw = h * t; x -= (nw - w) / 2; w = nw } else { const nh = w / t; y -= (nh - h) / 2; h = nh }
  if (w > 100) { w = 100; h = 100 / t }
  if (h > 100) { h = 100; w = 100 * t }
  x = Math.min(Math.max(x, 0), 100 - w)
  y = Math.min(Math.max(y, 0), 100 - h)
  return [x, y, w, h]
}

/** mark から枠に出す範囲を決める: 周りに余白を足してから枠の比率に広げる */
function focusFromMark(m: Rect, imageRatio: number): Rect {
  const pad = 5
  return fitToFrame([m[0] - pad, m[1] - pad * imageRatio, m[2] + pad * 2, m[3] + pad * 2 * imageRatio], imageRatio)
}

/** 範囲を % 指定の position スタイルにする */
function rectStyle(r: Rect): Record<string, string> {
  return { left: `${r[0]}%`, top: `${r[1]}%`, width: `${r[2]}%`, height: `${r[3]}%` }
}

const idx = ref(0)

/** public/ からのパスにする（`/` で始まらなければ dir を前に付ける） */
function resolvePath(p: string): string {
  return withBase(p.startsWith('/') ? p : `${props.dir ?? ''}${p}`)
}

const shots = computed(() =>
  props.items.map((s) => {
    const ratio = s.ratio ?? props.ratio ?? 1.6
    const focus = s.focus ? fitToFrame(s.focus, ratio) : s.mark ? focusFromMark(s.mark, ratio) : undefined
    return {
      ...s,
      url: resolvePath(s.src),
      video: s.video
        ? { webm: s.video.webm ? resolvePath(s.video.webm) : undefined, mp4: s.video.mp4 ? resolvePath(s.video.mp4) : undefined }
        : undefined,
      alt: s.alt ?? s.label ?? '',
      focus,
      // 画像を枠より大きく置いて、出す範囲だけが見えるようにずらす
      viewStyle: focus
        ? {
            left: `${(-focus[0] / focus[2]) * 100}%`,
            top: `${(-focus[1] / focus[3]) * 100}%`,
            width: `${(100 / focus[2]) * 100}%`,
            height: `${(100 / focus[3]) * 100}%`,
          }
        : undefined,
      markStyle: s.mark ? rectStyle(s.mark) : undefined,
    }
  }),
)
const current = computed(() => shots.value[Math.min(idx.value, shots.value.length - 1)])
const many = computed(() => shots.value.length > 1)
const slideshow = computed(() => many.value && (props.auto ?? 0) > 0)

// ── スライドショー ──
// ホバー中・タブが裏にあるときは進めない。手で選んだら、そこから改めて数え直す
const hovering = ref(false)
let timer: ReturnType<typeof setInterval> | null = null
/** 表示中の 1 枚が動画で、流している最中か（流している間は時間で次へ進めず、流し終えたら進む） */
const videoPlaying = ref(false)

function stopAuto(): void {
  if (timer !== null) { clearInterval(timer); timer = null }
}
function next(): void {
  videoPlaying.value = false
  idx.value = (idx.value + 1) % shots.value.length
}
function startAuto(): void {
  stopAuto()
  if (!slideshow.value || typeof document === 'undefined') return
  timer = setInterval(() => {
    if (hovering.value || document.hidden || videoPlaying.value) return
    next()
  }, props.auto)
}
/** スライドショーの動画が流し終えたら次へ（乗せている間は、時間で進むときと同じく止めておく） */
function onSlideEnded(i: number): void {
  if (i !== idx.value) return
  videoPlaying.value = false
  if (hovering.value || document.hidden) return
  next()
  startAuto()
}
function select(i: number): void {
  videoPlaying.value = false
  idx.value = i
  startAuto()
}

// ── 拡大表示 ──
const zoomOpen = ref(false)
const canZoom = computed(() => !!props.zoom && !slideshow.value)
function openZoom(): void {
  if (canZoom.value) zoomOpen.value = true
}
function stepZoom(d: number): void {
  idx.value = (idx.value + d + shots.value.length) % shots.value.length
}

onMounted(startAuto)
onBeforeUnmount(stopAuto)
</script>

<template>
  <figure class="shots" :class="{ 'shots--slideshow': slideshow }">
    <div
      class="shots-frame"
      :class="{ 'shots-frame--focus': !slideshow && current.focus, 'shots-frame--zoom': canZoom }"
      :role="canZoom ? 'button' : undefined"
      :tabindex="canZoom ? 0 : undefined"
      @mouseenter="hovering = true"
      @mouseleave="hovering = false"
      @click="openZoom"
      @keydown.enter.prevent="openZoom"
    >
      <!-- スライドショーは全枚を重ねておき、不透明度でクロスフェードする -->
      <template v-if="slideshow">
        <ShotMedia
          v-for="(s, i) in shots"
          :key="s.url"
          class="shots-slide"
          :class="{ active: i === idx }"
          :src="s.url"
          :alt="s.alt"
          :video="s.video"
          :active="i === idx"
          :loop="false"
          :aria-hidden="i !== idx"
          @playing="i === idx && (videoPlaying = true)"
          @ended="onSlideEnded(i)"
        />
      </template>
      <!-- focus / mark 付き: 画像（動画）と強調枠を同じ箱に入れ、箱ごとずらして出す範囲だけを見せる -->
      <div v-else :key="current.url" class="shots-view" :style="current.viewStyle">
        <ShotMedia :src="current.url" :alt="current.alt" :video="current.video" active loop lazy />
        <span v-if="current.markStyle" class="shots-mark" :style="current.markStyle" aria-hidden="true" />
      </div>
    </div>
    <div v-if="slideshow" class="shots-dots">
      <button
        v-for="(s, i) in shots"
        :key="s.url"
        type="button"
        class="shots-dot"
        :class="{ active: i === idx }"
        :aria-label="s.label ?? String(i + 1)"
        :aria-pressed="i === idx"
        @click="select(i)"
      />
      <span v-if="current.label" class="shots-dots-label">{{ current.label }}</span>
    </div>
    <!-- サムネイルのタブ: 各項目の最初の 1 枚を小さく並べ、押すと切り替わることを見た目で伝える（動画を切り替える欄で使う） -->
    <div v-else-if="many && tabStyle === 'thumbs'" class="shots-thumbs" role="tablist" :style="{ '--shots-thumbs-n': shots.length }">
      <button
        v-for="(s, i) in shots"
        :key="s.url"
        type="button"
        role="tab"
        class="shots-thumb"
        :class="{ active: i === idx }"
        :aria-selected="i === idx"
        @click="select(i)"
      >
        <img class="shots-thumb__img" :src="s.url" alt="" loading="lazy" decoding="async" />
        <span class="shots-thumb__label">
          <svg v-if="s.video" class="shots-thumb__play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
          {{ s.label ?? i + 1 }}
        </span>
      </button>
    </div>
    <div v-else-if="many" class="shots-tabs" role="tablist">
      <button
        v-for="(s, i) in shots"
        :key="s.url"
        type="button"
        role="tab"
        class="shots-tab"
        :class="{ active: i === idx }"
        :aria-selected="i === idx"
        @click="select(i)"
      >
        {{ s.label ?? i + 1 }}
      </button>
    </div>
    <figcaption v-if="caption" class="shots-caption">{{ caption }}</figcaption>
    <ZoomOverlay
      v-if="canZoom"
      :open="zoomOpen"
      :src="current.url"
      :alt="current.alt"
      :label="current.label"
      :ratio="current.ratio ?? ratio ?? 1.6"
      :mark="current.mark"
      :count="shots.length"
      :index="idx"
      @close="zoomOpen = false"
      @prev="stepZoom(-1)"
      @next="stepZoom(1)"
    />
  </figure>
</template>

<style scoped>
.shots {
  margin: 20px 0;
}

/* 押すと拡大できる枠 */
.shots-frame--zoom {
  cursor: zoom-in;
}
.shots-frame--zoom:hover {
  border-color: var(--vp-c-brand-1);
}

/* 枠は常に 16:10。どの項目も同じ高さになり、中身（全体 / ズーム / スライド）は枠いっぱいに敷く */
.shots-frame {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  box-sizing: border-box;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
  line-height: 0;
}

.shots-frame img,
.shots-frame video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 画像と強調枠を入れる箱。全体表示なら枠に重ね、ズームなら枠より大きくして位置をずらす（viewStyle） */
.shots-view {
  position: absolute;
  inset: 0;
  line-height: 0;
}

.shots-frame--focus .shots-view {
  inset: auto;
}

/* 強調する範囲：ブランド色の枠 + 外側を少し暗く（影を大きく広げて外側を覆う。枠の overflow で切れる） */
.shots-mark {
  position: absolute;
  box-sizing: border-box;
  border: 2px solid var(--vp-c-brand-1);
  border-radius: 6px;
  box-shadow:
    0 0 0 2px rgba(255, 255, 255, 0.35),
    0 0 0 9999px rgba(0, 0, 0, 0.32);
  pointer-events: none;
}

/* スライドショー：全枚を枠に重ねて不透明度で入れ替える */
.shots-slide {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.9s ease;
}

.shots-slide.active {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .shots-slide {
    transition: none;
  }
}

.shots-dots {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.shots-dot {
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

.shots-dot:hover {
  opacity: 0.8;
}

.shots-dot.active {
  opacity: 1;
  background: var(--vp-c-brand-1);
  transform: scale(1.25);
}

.shots-dots-label {
  margin-left: 6px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.shots-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.shots-tab {
  padding: 4px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.shots-tab:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-text-3);
}

.shots-tab.active {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

/* サムネイルのタブ: 項目の数だけ横に並べる。表示中のものは枠を差し色に、ほかは少し暗く */
.shots-thumbs {
  display: grid;
  grid-template-columns: repeat(var(--shots-thumbs-n), minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
}

.shots-thumb {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--vp-c-text-2);
  cursor: pointer;
  text-align: left;
}

.shots-thumb__img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 8px;
  outline: 2px solid transparent;
  outline-offset: 2px;
  opacity: 0.55;
  transition: opacity 0.2s, outline-color 0.2s, transform 0.2s;
}

.shots-thumb:hover .shots-thumb__img {
  opacity: 0.9;
}

.shots-thumb.active .shots-thumb__img {
  opacity: 1;
  outline-color: var(--vp-c-brand-1);
}

.shots-thumb:focus-visible {
  outline: none;
}

.shots-thumb:focus-visible .shots-thumb__img {
  outline-color: var(--vp-c-brand-2);
}

.shots-thumb__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  line-height: 1.4;
  transition: color 0.2s;
}

.shots-thumb.active .shots-thumb__label {
  color: var(--vp-c-brand-1);
}

.shots-thumb__play {
  width: 12px;
  height: 12px;
  flex: none;
}

.shots-caption {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-3);
}
</style>
