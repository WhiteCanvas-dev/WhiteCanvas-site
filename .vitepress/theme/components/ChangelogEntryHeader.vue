<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

// 更新情報の各ページ（changelog/*.md）の先頭に、日付・バージョン・見出しを出す。
// 書く人は frontmatter に title / date / version を書くだけでよく、本文に見出しを書かなくて済む

const { frontmatter, page, lang } = useData()
const isJa = computed(() => lang.value.startsWith('ja'))

/** 一覧ページ以外の changelog のページだけで出す */
const visible = computed(() => /(^|\/)changelog\/(?!index\.md$)[^/]+\.md$/.test(page.value.relativePath))

const dateText = computed(() => {
  // YAML の日付はビルド時に Date になり、ページには ISO 形式の文字列（2026-11-02T00:00:00.000Z）で届くので、日付部分だけを使う
  const raw = frontmatter.value.date
  const text = raw instanceof Date ? raw.toISOString() : String(raw ?? '')
  const date = text.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? text
  const d = new Date(`${date}T00:00:00`)
  if (Number.isNaN(d.getTime())) return date
  return d.toLocaleDateString(isJa.value ? 'ja-JP' : 'en-US', {
    year: 'numeric',
    month: isJa.value ? 'long' : 'short',
    day: 'numeric',
  })
})

const backHref = computed(() => withBase(isJa.value ? '/changelog/' : '/en/changelog/'))
const backText = computed(() => (isJa.value ? '← 更新情報の一覧' : '← All updates'))
</script>

<template>
  <div v-if="visible" class="changelog-entry-header">
    <a class="back" :href="backHref">{{ backText }}</a>
    <p class="meta">
      <time>{{ dateText }}</time>
      <span v-if="frontmatter.version" class="version">{{ frontmatter.version }}</span>
    </p>
    <h1 class="title">{{ frontmatter.title }}</h1>
  </div>
</template>

<style scoped>
.changelog-entry-header {
  margin-bottom: 24px;
}

.back {
  font-size: 14px;
  color: var(--vp-c-text-2);
  text-decoration: none;
}

.back:hover {
  color: var(--vp-c-brand-1);
}

.meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 20px 0 8px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.version {
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 20px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.title {
  margin: 0;
  font-size: 32px;
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.02em;
}
</style>
