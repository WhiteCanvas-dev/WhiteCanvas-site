<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { data } from '../../data/changelog.data'

// 最新の版の ZIP を、GitHub のページを挟まずに直接落とすボタン。
// 版は更新情報（changelog/*.md の frontmatter の version）のいちばん新しいものから取る。
// ZIP の名前に版が入っていて releases/latest/download/ では指せないので、ビルド時に URL を組み立てる。
// 版を出すたびに更新情報を足すので、ここを手で直す必要はない（足すまでの間は前の版につながる）

const RELEASE_REPO = 'https://github.com/WhiteCanvas-dev/WhiteCanvas-site'

const { lang } = useData()
const isJa = computed(() => lang.value.startsWith('ja'))

/** "v0.1.5" → [0, 1, 5]。プレリリースなど数字 3 つの形でないものは最新の候補にしない */
function parseVersion(v: string): [number, number, number] | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(v.trim())
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null
}

const version = computed<string | null>(() => {
  // 英語版の更新情報が無い版もあるので、日本語と英語の両方から探す
  let best: [number, number, number] | null = null
  for (const e of [...data.ja, ...data.en]) {
    const p = e.version ? parseVersion(e.version) : null
    if (!p) continue
    // 上の桁から比べ、最初に違った桁で決める
    const diff = best ? p[0] - best[0] || p[1] - best[1] || p[2] - best[2] : 1
    if (diff > 0) best = p
  }
  return best ? best.join('.') : null
})

const fileName = computed(() => (version.value ? `WhiteCanvas-${version.value}-portable.zip` : null))

// 版が分からないとき（更新情報が 1 件も無いなど）は、Releases のページへ案内する
const href = computed(() =>
  version.value
    ? `${RELEASE_REPO}/releases/download/v${version.value}/${fileName.value}`
    : `${RELEASE_REPO}/releases/latest`,
)

const t = computed(() =>
  isJa.value
    ? {
        label: version.value ? `WhiteCanvas ${version.value} をダウンロード` : 'ダウンロードのページを開く',
        note: 'Windows 10 / 11（x64）・ZIP',
        older: '以前の版',
      }
    : {
        label: version.value ? `Download WhiteCanvas ${version.value}` : 'Open the download page',
        note: 'Windows 10 / 11 (x64), ZIP',
        older: 'Older versions',
      },
)
</script>

<template>
  <div class="download-button">
    <a class="button" :href="href" data-testid="download-zip">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14" />
      </svg>
      <span>{{ t.label }}</span>
    </a>
    <p class="note">
      <span v-if="fileName"><code>{{ fileName }}</code> ・ </span>{{ t.note }} ・
      <a :href="`${RELEASE_REPO}/releases`">{{ t.older }}</a>
    </p>
  </div>
</template>

<style scoped>
.download-button {
  margin: 20px 0 24px;
}

.button {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 26px;
  border-radius: 10px;
  background: var(--vp-c-brand-2);
  color: #fff;
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.3;
  text-decoration: none;
  transition: background-color 0.15s;
}

.button:hover {
  background: var(--vp-c-brand-1);
  color: #fff;
}

.button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.icon {
  width: 20px;
  height: 20px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.note {
  margin: 10px 0 0;
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
  line-height: 1.6;
}
</style>
