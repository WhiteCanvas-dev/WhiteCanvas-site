<script setup lang="ts">
/*
 * Shots.vue の中身 1 枚ぶん（画像か動画）。
 * 動画があれば <video>（音なし・スマホでも画面の中で再生）で出し、無ければ <img>。動画の最初の 1 枚（poster）は画像（src）を使う。
 *
 * 重さを抑えるため、動画のファイルは「画面に入って、かつ表示中（active）」になって初めて読み込む（それまでは画像だけ）。
 * 一度読み込んだら持ち続け、画面から外れたら止める。形式は WebM を先に書き、再生できないブラウザは MP4 を使う。
 * OS で「動きを減らす」にしている人には動画を出さず、画像だけにする。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export interface ShotVideo {
  /** WebM のパス（withBase 済み）。小さいので先に試す */
  webm?: string
  /** MP4 のパス（withBase 済み）。WebM を再生できないブラウザ向け */
  mp4?: string
}

const props = defineProps<{
  /** 画像のパス（withBase 済み）。動画では最初の 1 枚に使う */
  src: string
  alt: string
  video?: ShotVideo
  /** 表示中か（スライドショーで裏にある 1 枚は false。止めて、読み込みもしない） */
  active: boolean
  /** くり返す（スライドショーでは、流し終えたら次へ進むので false） */
  loop: boolean
  /** <img> の loading 属性（スライドショーは全枚を重ねるので先に読む） */
  lazy?: boolean
}>()

const emit = defineEmits<{
  /** 再生が始まった（スライドショーは、流している間は次へ進まない） */
  playing: []
  /** 最後まで流し終えた（loop が false のとき） */
  ended: []
}>()

const el = ref<HTMLElement | null>(null)
const videoEl = computed(() => (el.value instanceof HTMLVideoElement ? el.value : null))

/** 動きを減らす設定。SSR では分からないので、画面で確かめるまでは動画として出す（poster だけなので見た目は同じ） */
const reducedMotion = ref(false)
const visible = ref(false)
/** 動画のファイルを読み込んだか（一度 true にしたら戻さない） */
const loaded = ref(false)

/** WebM を再生できなかった（そのときは MP4 だけにして読み直す） */
const webmFailed = ref(false)
/** どの形式も再生できなかった（画像に戻す） */
const broken = ref(false)

const hasVideo = computed(() => !!(props.video?.webm || props.video?.mp4))
const showVideo = computed(() => hasVideo.value && !reducedMotion.value && !broken.value)

/**
 * 再生できなかったとき。<source> の読み込みの失敗は <source> に、途中のデコードの失敗は <video> に届くので、
 * 両方を <video> の捕捉（capture）で受ける。デコードの失敗では、ブラウザは次の <source> を試さないので自分で切り替える
 */
async function onError(): Promise<void> {
  const v = videoEl.value
  const usingWebm = !!props.video?.webm && !webmFailed.value && (!v?.currentSrc || v.currentSrc.endsWith('.webm'))
  if (usingWebm && props.video?.mp4) {
    webmFailed.value = true
    await nextTick()
    videoEl.value?.load()
    void sync()
    return
  }
  // もう試せる形式が無い。画像に戻し、スライドショーは次へ進めてもらう
  broken.value = true
  emit('ended')
}

let observer: IntersectionObserver | null = null
let motionQuery: MediaQueryList | null = null
function onMotionChange(): void {
  reducedMotion.value = motionQuery?.matches ?? false
}

/** 見えていて表示中なら読み込んで流し、そうでなければ止める */
async function sync(): Promise<void> {
  if (!showVideo.value) return
  const shouldPlay = visible.value && props.active
  if (shouldPlay && !loaded.value) {
    loaded.value = true
    // <source> を足したあとは load() で読み直さないと再生されない
    await nextTick()
    videoEl.value?.load()
  }
  const v = videoEl.value
  if (!v) return
  if (shouldPlay) {
    // 自動再生を止めているブラウザでは断られる。そのときは poster のまま
    v.play().catch(() => undefined)
  } else if (!v.paused) {
    v.pause()
  }
}

function observe(): void {
  observer?.disconnect()
  if (!el.value || !showVideo.value) return
  observer = new IntersectionObserver(
    (entries) => {
      visible.value = entries.some((e) => e.isIntersecting)
    },
    // 画面に入る少し前から読み込み始める
    { rootMargin: '200px 0px' },
  )
  observer.observe(el.value)
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  onMotionChange()
  motionQuery.addEventListener('change', onMotionChange)
  observe()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  motionQuery?.removeEventListener('change', onMotionChange)
})

watch([visible, () => props.active], () => void sync())
// 画像 / 動画が入れ替わったら（動きを減らす設定の切り替え）、見張る要素を付け直す
watch(showVideo, async () => {
  await nextTick()
  observe()
})
// スライドショーで表示中になったら、最初から流す
watch(
  () => props.active,
  (now) => {
    if (now && videoEl.value && loaded.value) videoEl.value.currentTime = 0
  },
)
</script>

<template>
  <video
    v-if="showVideo"
    ref="el"
    :poster="src"
    :aria-label="alt"
    :loop="loop"
    muted
    playsinline
    disablepictureinpicture
    preload="none"
    @playing="emit('playing')"
    @ended="emit('ended')"
    @error.capture="onError"
  >
    <template v-if="loaded">
      <source v-if="video?.webm && !webmFailed" :src="video.webm" type="video/webm" />
      <source v-if="video?.mp4" :src="video.mp4" type="video/mp4" />
    </template>
  </video>
  <img v-else ref="el" :src="src" :alt="alt" :loading="lazy ? 'lazy' : undefined" decoding="async" />
</template>
