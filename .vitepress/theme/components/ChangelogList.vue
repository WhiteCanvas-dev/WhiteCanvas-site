<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { data } from '../../data/changelog.data'

// 更新情報の一覧。changelog/*.md から自動で作る（.vitepress/data/changelog.data.ts）。
// 一覧ページでは全件、トップページでは limit 件だけを出す

const props = defineProps<{
  /** 表示する件数。省略時は全件 */
  limit?: number
}>()

const { lang } = useData()
const isJa = computed(() => lang.value.startsWith('ja'))

const entries = computed(() => {
  const list = isJa.value ? data.ja : data.en
  return props.limit ? list.slice(0, props.limit) : list
})

const t = computed(() =>
  isJa.value
    ? { empty: 'まだお知らせはありません。', locale: 'ja-JP' }
    : { empty: 'No updates yet.', locale: 'en-US' },
)

/** 2026-11-02 → 2026年11月2日 / Nov 2, 2026 */
function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00`)
  if (Number.isNaN(d.getTime())) return date
  return d.toLocaleDateString(t.value.locale, { year: 'numeric', month: isJa.value ? 'long' : 'short', day: 'numeric' })
}
</script>

<template>
  <ul v-if="entries.length" class="changelog-list">
    <li v-for="e in entries" :key="e.url" class="item">
      <a class="link" :href="withBase(e.url)">
        <span class="meta">
          <time :datetime="e.date">{{ formatDate(e.date) }}</time>
          <span v-if="e.version" class="version">{{ e.version }}</span>
        </span>
        <span class="title">{{ e.title }}</span>
        <span v-if="e.summary" class="summary">{{ e.summary }}</span>
      </a>
    </li>
  </ul>
  <p v-else class="empty">{{ t.empty }}</p>
</template>

<style scoped>
.changelog-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--vp-c-divider);
}

.item {
  margin: 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

/* .vp-doc の li の余白やリンク色を受けないよう、ここで指定する */
.link {
  display: grid;
  grid-template-columns: 11em minmax(0, 1fr);
  column-gap: 24px;
  row-gap: 2px;
  padding: 18px 4px;
  color: inherit;
  text-decoration: none;
}

.link:hover .title {
  color: var(--vp-c-brand-1);
}

.meta {
  grid-row: span 2;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.version {
  width: fit-content;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 20px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.title {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--vp-c-text-1);
  transition: color 0.2s;
}

.summary {
  font-size: 15px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.empty {
  color: var(--vp-c-text-2);
}

@media (max-width: 640px) {
  .link {
    grid-template-columns: 1fr;
  }

  .meta {
    grid-row: auto;
    flex-direction: row;
    align-items: center;
  }
}
</style>
