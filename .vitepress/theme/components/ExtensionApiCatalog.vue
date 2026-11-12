<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import {
  bundledExtensions,
  hooks,
  namespaces,
  type ApiMethod,
  type ApiNamespace,
  type BundledExtension,
  type HookEntry,
} from '../../data/extension-api'
import { en } from '../../data/extension-api.en'

type Mode = 'api' | 'hook'

const props = defineProps<{ mode: Mode }>()

const { lang } = useData()
const isEn = computed<boolean>(() => lang.value.startsWith('en'))

const messages = {
  ja: {
    searchApi: 'API 名・説明・権限で検索（例: tags, keychain, media:write）',
    searchHook: 'Hook 名・説明で検索',
    search: '検索',
    onlyNoPermission: '権限不要のみ',
    onlyUsed: '同梱 Extension で使用中のみ',
    filterByExt: 'Extension で絞り込む…',
    coreGroup: 'コア Extension',
    extGroup: '通常 Extension',
    count: (n: number) => `${n} 件`,
    bannerApi: 'この Extension が使っている API だけを表示中',
    bannerHook: 'この Extension が購読している Hook だけを表示中',
    clear: '解除',
    namespacesTitle: '名前空間',
    categoriesTitle: 'カテゴリ',
    deprecated: '非推奨',
    permissionTitle: (p: string) => `必要な権限: ${p}`,
    noPermission: '権限不要',
    used: (n: number) => `使用 ${n}`,
    returns: '戻り値',
    permission: '権限',
    none: '不要',
    example: '使い方の例',
    copy: 'コピー',
    copied: 'コピーしました',
    usedBy: '同梱 Extension での使用例',
    permalinkApi: 'この API へのリンク',
    permalinkHook: 'この Hook へのリンク',
    emptyApi: '条件に合う API はありません。',
    emptyHook: '条件に合う Hook はありません。',
    reset: '絞り込みを解除',
    hasReturn: '戻り値あり',
    payload: 'ペイロード',
    copyFailed: 'コピーに失敗しました',
  },
  en: {
    searchApi: 'Search by name, description, or permission (e.g. tags, keychain, media:write)',
    searchHook: 'Search by hook name or description',
    search: 'Search',
    onlyNoPermission: 'No permission required',
    onlyUsed: 'Used by bundled extensions',
    filterByExt: 'Filter by extension…',
    coreGroup: 'Core extensions',
    extGroup: 'Extensions',
    count: (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`,
    bannerApi: 'Showing only the APIs this extension uses',
    bannerHook: 'Showing only the hooks this extension subscribes to',
    clear: 'Clear',
    namespacesTitle: 'Namespaces',
    categoriesTitle: 'Categories',
    deprecated: 'Deprecated',
    permissionTitle: (p: string) => `Requires permission: ${p}`,
    noPermission: 'No permission',
    used: (n: number) => `Used by ${n}`,
    returns: 'Returns',
    permission: 'Permission',
    none: 'None',
    example: 'Example',
    copy: 'Copy',
    copied: 'Copied',
    usedBy: 'Used by bundled extensions',
    permalinkApi: 'Link to this API',
    permalinkHook: 'Link to this hook',
    emptyApi: 'No APIs match these filters.',
    emptyHook: 'No hooks match these filters.',
    reset: 'Clear filters',
    hasReturn: 'Has return value',
    payload: 'Payload',
    copyFailed: 'Copy failed',
  },
}
const t = computed(() => (isEn.value ? messages.en : messages.ja))

// 英訳はキー（ID・シグネチャ・Hook 名）で引き、無いものは日本語のまま出す。
// 英訳漏れがあってもページが壊れないようにするため
const locExtensions = computed<BundledExtension[]>(() =>
  bundledExtensions.map((e) => {
    const tr = isEn.value ? en.bundled[e.id] : undefined
    return tr ? { ...e, name: tr.name, summary: tr.summary } : e
  }),
)

const locNamespaces = computed<ApiNamespace[]>(() =>
  namespaces.map((ns) => ({
    ...ns,
    summary: (isEn.value ? en.namespaces[ns.id]?.summary : undefined) ?? ns.summary,
    methods: ns.methods.map((m) => {
      const tr = isEn.value ? en.methods[m.signature] : undefined
      if (!tr) return m
      return {
        ...m,
        summary: tr.summary,
        returns: tr.returns === undefined ? m.returns : tr.returns,
        example: tr.example ?? m.example,
      }
    }),
  })),
)

// カテゴリ名は表示用に訳すが、アンカーは言語で変わらないよう元の並び順の番号で作る
interface LocHook extends HookEntry {
  categoryLabel: string
}
const locHooks = computed<LocHook[]>(() =>
  hooks.map((h) => {
    const tr = isEn.value ? en.hooks[h.name] : undefined
    return {
      ...h,
      summary: tr?.summary ?? h.summary,
      payload: tr?.payload ?? h.payload,
      returns: tr?.returns === undefined ? h.returns : tr.returns,
      categoryLabel: (isEn.value ? en.hookCategories[h.category] : undefined) ?? h.category,
    }
  }),
)

const query = ref('')
const onlyNoPermission = ref(false)
const onlyUsed = ref(false)
// 空文字は「Extension で絞り込まない」
const extFilter = ref('')
const opened = ref<Set<string>>(new Set())

const extById = computed(() => new Map(locExtensions.value.map((e) => [e.id, e])))

/** シグネチャから `app.media.search` のような呼び出し名だけを取り出す */
function methodName(m: ApiMethod): string {
  return m.signature.split('(')[0]
}

// ハッシュはそのまま共有 URL になるので、記号を含まない安定した形にしておく
function anchorOf(name: string): string {
  return name.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase()
}

// データの説明文は `code` 記法を含むので、エスケープした上でその部分だけ <code> にする
function renderInline(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
  return escaped.replace(/`([^`]+)`/g, '<code>$1</code>')
}

function matchesText(target: string[], q: string): boolean {
  return target.some((s) => s.toLowerCase().includes(q))
}

function methodVisible(m: ApiMethod): boolean {
  const q = query.value.trim().toLowerCase()
  if (q && !matchesText([m.signature, m.summary, m.permission ?? ''], q)) return false
  if (onlyNoPermission.value && m.permission !== null) return false
  if (onlyUsed.value && m.usedBy.length === 0) return false
  if (extFilter.value && !m.usedBy.includes(extFilter.value)) return false
  return true
}

function hookVisible(h: LocHook): boolean {
  const q = query.value.trim().toLowerCase()
  if (q && !matchesText([h.name, h.summary, h.payload, h.categoryLabel], q)) return false
  if (onlyUsed.value && h.usedBy.length === 0) return false
  if (extFilter.value && !h.usedBy.includes(extFilter.value)) return false
  return true
}

const visibleNamespaces = computed<ApiNamespace[]>(() =>
  locNamespaces.value
    .map((ns) => ({ ...ns, methods: ns.methods.filter(methodVisible) }))
    .filter((ns) => ns.methods.length > 0),
)

const categoryOrder = [...new Set(hooks.map((h) => h.category))]

const hookCategories = computed<{ key: string; label: string; items: LocHook[] }[]>(() => {
  const groups = new Map<string, LocHook[]>()
  for (const h of locHooks.value.filter(hookVisible)) {
    const list = groups.get(h.category) ?? []
    list.push(h)
    groups.set(h.category, list)
  }
  return [...groups.entries()].map(([category, items]) => ({
    key: `hookcat-${categoryOrder.indexOf(category)}`,
    label: items[0].categoryLabel,
    items,
  }))
})

const visibleCount = computed<number>(() =>
  props.mode === 'api'
    ? visibleNamespaces.value.reduce((n, ns) => n + ns.methods.length, 0)
    : hookCategories.value.reduce((n, c) => n + c.items.length, 0),
)

const selectedExt = computed(() => (extFilter.value ? extById.value.get(extFilter.value) ?? null : null))

function toggle(key: string): void {
  const next = new Set(opened.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  opened.value = next
}

function filterByExt(id: string): void {
  extFilter.value = id
  document.querySelector('.catalog')?.scrollIntoView({ behavior: 'smooth' })
}

function resetFilters(): void {
  query.value = ''
  onlyNoPermission.value = false
  onlyUsed.value = false
  extFilter.value = ''
}

const copied = ref('')
async function copyExample(key: string, code: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(code)
    copied.value = key
    setTimeout(() => {
      if (copied.value === key) copied.value = ''
    }, 1500)
  } catch (e: unknown) {
    // クリップボード権限が無い環境（http 配信等）でも閲覧自体は続けられるようにする
    console.warn(t.value.copyFailed, e)
  }
}

onMounted(() => {
  // 共有された #app-media-search のような URL で開いたときに、その項目を展開して見せる
  const hash = decodeURIComponent(window.location.hash.slice(1))
  if (!hash) return
  opened.value = new Set([hash])
  requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ block: 'center' }))
})
</script>

<template>
  <div class="catalog">
    <div class="toolbar">
      <input
        v-model="query"
        class="search"
        type="search"
        :placeholder="mode === 'api' ? t.searchApi : t.searchHook"
        :aria-label="t.search"
      />
      <div class="filters">
        <label v-if="mode === 'api'" class="check">
          <input v-model="onlyNoPermission" type="checkbox" /> {{ t.onlyNoPermission }}
        </label>
        <label class="check">
          <input v-model="onlyUsed" type="checkbox" /> {{ t.onlyUsed }}
        </label>
        <select v-model="extFilter" class="ext-select" :aria-label="t.filterByExt">
          <option value="">{{ t.filterByExt }}</option>
          <optgroup :label="t.coreGroup">
            <option v-for="e in locExtensions.filter((x) => x.kind === 'core')" :key="e.id" :value="e.id">
              {{ e.id }}
            </option>
          </optgroup>
          <optgroup :label="t.extGroup">
            <option v-for="e in locExtensions.filter((x) => x.kind === 'extension')" :key="e.id" :value="e.id">
              {{ e.id }}
            </option>
          </optgroup>
        </select>
        <span class="count">{{ t.count(visibleCount) }}</span>
      </div>
      <div v-if="selectedExt" class="ext-banner">
        <span class="runtime" :data-runtime="selectedExt.runtime">{{ selectedExt.runtime }}</span>
        <strong>{{ selectedExt.name }}</strong>
        <span class="muted">— {{ selectedExt.summary }} {{ mode === 'api' ? t.bannerApi : t.bannerHook }}</span>
        <button class="link" @click="extFilter = ''">{{ t.clear }}</button>
      </div>
    </div>

    <div v-if="mode === 'api'" class="layout">
      <nav class="index" :aria-label="t.namespacesTitle">
        <p class="index-title">{{ t.namespacesTitle }}</p>
        <a v-for="ns in visibleNamespaces" :key="ns.id" :href="`#ns-${ns.id}`">
          <span>{{ ns.name }}</span>
          <span class="n">{{ ns.methods.length }}</span>
        </a>
      </nav>

      <div class="content">
        <section v-for="ns in visibleNamespaces" :id="`ns-${ns.id}`" :key="ns.id" class="ns">
          <h2 class="ns-title">
            <code>{{ ns.name }}</code>
          </h2>
          <p class="ns-summary" v-html="renderInline(ns.summary)" />

          <ul class="rows">
            <li
              v-for="m in ns.methods"
              :id="anchorOf(methodName(m))"
              :key="m.signature"
              class="row"
              :class="{ open: opened.has(anchorOf(methodName(m))), deprecated: m.status === 'deprecated' }"
            >
              <button class="row-head" :aria-expanded="opened.has(anchorOf(methodName(m)))" @click="toggle(anchorOf(methodName(m)))">
                <span class="sig">{{ m.signature }}</span>
                <span class="desc" v-html="renderInline(m.summary)" />
                <span class="badges">
                  <span v-if="m.status === 'deprecated'" class="badge warn">{{ t.deprecated }}</span>
                  <span v-if="m.permission" class="badge perm" :title="t.permissionTitle(m.permission)">🔑 {{ m.permission }}</span>
                  <span v-else class="badge free">{{ t.noPermission }}</span>
                  <span v-if="m.usedBy.length" class="badge used" :title="m.usedBy.join(', ')">{{ t.used(m.usedBy.length) }}</span>
                </span>
                <span class="chevron" aria-hidden="true">›</span>
              </button>

              <div v-if="opened.has(anchorOf(methodName(m)))" class="detail">
                <dl class="meta">
                  <div v-if="m.returns"><dt>{{ t.returns }}</dt><dd><code>{{ m.returns }}</code></dd></div>
                  <div><dt>{{ t.permission }}</dt><dd><code v-if="m.permission">{{ m.permission }}</code><span v-else>{{ t.none }}</span></dd></div>
                </dl>
                <div class="code">
                  <div class="code-head">
                    <span>{{ t.example }}</span>
                    <button class="link" @click="copyExample(m.signature, m.example)">
                      {{ copied === m.signature ? t.copied : t.copy }}
                    </button>
                  </div>
                  <pre><code>{{ m.example }}</code></pre>
                </div>
                <!-- 使っている同梱 Extension が無いときは、節ごと出さない -->
                <div v-if="m.usedBy.length" class="used-by">
                  <p class="label">{{ t.usedBy }}</p>
                  <div class="chips">
                    <button v-for="id in m.usedBy" :key="id" class="chip" :title="extById.get(id)?.summary" @click="filterByExt(id)">
                      <span class="runtime" :data-runtime="extById.get(id)?.runtime">{{ extById.get(id)?.runtime }}</span>
                      {{ id }}
                    </button>
                  </div>
                </div>
                <a class="permalink" :href="`#${anchorOf(methodName(m))}`">{{ t.permalinkApi }}</a>
              </div>
            </li>
          </ul>
        </section>

        <div v-if="visibleNamespaces.length === 0" class="empty">
          {{ t.emptyApi }}<button class="link" @click="resetFilters">{{ t.reset }}</button>
        </div>
      </div>
    </div>

    <div v-else class="layout">
      <nav class="index" :aria-label="t.categoriesTitle">
        <p class="index-title">{{ t.categoriesTitle }}</p>
        <a v-for="c in hookCategories" :key="c.key" :href="`#${c.key}`">
          <span>{{ c.label }}</span>
          <span class="n">{{ c.items.length }}</span>
        </a>
      </nav>

      <div class="content">
        <section v-for="c in hookCategories" :id="c.key" :key="c.key" class="ns">
          <h2 class="ns-title">{{ c.label }}</h2>
          <ul class="rows">
            <li
              v-for="h in c.items"
              :id="`hook-${anchorOf(h.name)}`"
              :key="h.name"
              class="row"
              :class="{ open: opened.has(`hook-${anchorOf(h.name)}`) }"
            >
              <button class="row-head" :aria-expanded="opened.has(`hook-${anchorOf(h.name)}`)" @click="toggle(`hook-${anchorOf(h.name)}`)">
                <span class="sig">{{ h.name }}</span>
                <span class="desc" v-html="renderInline(h.summary)" />
                <span class="badges">
                  <span v-if="h.returns" class="badge perm">{{ t.hasReturn }}</span>
                  <span v-if="h.usedBy.length" class="badge used">{{ t.used(h.usedBy.length) }}</span>
                </span>
                <span class="chevron" aria-hidden="true">›</span>
              </button>
              <div v-if="opened.has(`hook-${anchorOf(h.name)}`)" class="detail">
                <dl class="meta">
                  <div><dt>{{ t.payload }}</dt><dd><code>{{ h.payload }}</code></dd></div>
                  <div v-if="h.returns"><dt>{{ t.returns }}</dt><dd v-html="renderInline(h.returns)" /></div>
                </dl>
                <div class="code">
                  <div class="code-head"><span>{{ t.example }}</span></div>
                  <pre><code>app.hooks.register('{{ h.name }}', payload => {
  // payload: {{ h.payload }}
})</code></pre>
                </div>
                <!-- 使っている同梱 Extension が無いときは、節ごと出さない -->
                <div v-if="h.usedBy.length" class="used-by">
                  <p class="label">{{ t.usedBy }}</p>
                  <div class="chips">
                    <button v-for="id in h.usedBy" :key="id" class="chip" :title="extById.get(id)?.summary" @click="filterByExt(id)">
                      <span class="runtime" :data-runtime="extById.get(id)?.runtime">{{ extById.get(id)?.runtime }}</span>
                      {{ id }}
                    </button>
                  </div>
                </div>
                <a class="permalink" :href="`#hook-${anchorOf(h.name)}`">{{ t.permalinkHook }}</a>
              </div>
            </li>
          </ul>
        </section>
        <div v-if="hookCategories.length === 0" class="empty">
          {{ t.emptyHook }}<button class="link" @click="resetFilters">{{ t.reset }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.catalog {
  margin-top: 24px;
}

.toolbar {
  position: sticky;
  top: var(--vp-nav-height);
  z-index: 10;
  background: var(--vp-c-bg);
  padding: 12px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  display: grid;
  gap: 10px;
}
.search {
  width: 100%;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 15px;
  background: var(--vp-c-bg-soft);
}
.search:focus {
  outline: none;
  border-color: var(--vp-c-brand-1);
}
.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 18px;
  font-size: 14px;
}
.check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  color: var(--vp-c-text-2);
}
.ext-select {
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  padding: 4px 8px;
  background: var(--vp-c-bg);
  font-size: 14px;
}
.count {
  margin-left: auto;
  color: var(--vp-c-text-3);
  font-variant-numeric: tabular-nums;
}
.ext-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  background: var(--vp-c-brand-soft);
  border-radius: 8px;
  padding: 8px 12px;
}

.layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 40px;
  margin-top: 24px;
}
.index {
  position: sticky;
  top: calc(var(--vp-nav-height) + 150px);
  align-self: start;
  display: grid;
  gap: 2px;
  font-size: 13px;
  max-height: calc(100vh - var(--vp-nav-height) - 170px);
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--vp-c-divider) transparent;
}
.index-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--vp-c-text-3);
  margin: 0 0 6px;
}
.index a {
  display: flex;
  justify-content: space-between;
  padding: 4px 8px;
  border-radius: 6px;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  text-decoration: none;
}
.index a:hover {
  background: var(--vp-c-bg-mute);
  color: var(--vp-c-text-1);
}
.index .n {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-base);
}

.ns {
  margin-bottom: 40px;
  scroll-margin-top: calc(var(--vp-nav-height) + 150px);
}
/* .vp-doc の見出し・リスト・リンクの装飾を打ち消す（Markdown ページ内に置くため） */
.ns .ns-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 4px;
  border: none;
  padding: 0;
  letter-spacing: normal;
}
.ns-title :deep(.header-anchor) {
  display: none;
}
.ns .ns-title code {
  font-size: 20px;
  background: none;
  padding: 0;
  color: var(--vp-c-text-1);
}
.ns-summary {
  margin: 0 0 12px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}
.rows {
  list-style: none;
  padding: 0;
  margin: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: hidden;
}
.row {
  margin: 0;
  border-top: 1px solid var(--vp-c-divider);
  scroll-margin-top: calc(var(--vp-nav-height) + 170px);
}
.row:first-child {
  border-top: none;
}
.row-head {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(220px, 34%) minmax(0, 1fr) auto 16px;
  gap: 16px;
  align-items: center;
  text-align: left;
  padding: 12px 16px;
}
.row-head:hover,
.row.open .row-head {
  background: var(--vp-c-bg-soft);
}
.sig {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-brand-1);
  font-weight: 600;
  word-break: break-all;
}
.deprecated .sig {
  color: var(--vp-c-text-3);
  text-decoration: line-through;
}
.desc :deep(code),
.ns-summary :deep(code) {
  font-size: 12px;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--vp-c-bg-mute);
}
.desc {
  font-size: 14px;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}
.badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
  max-width: 220px;
}
.badge {
  font-size: 11px;
  border-radius: 999px;
  padding: 1px 8px;
  white-space: nowrap;
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}
.badge.perm {
  background: var(--vp-c-brand-soft);
  border-color: transparent;
  color: var(--vp-c-brand-2);
  font-family: var(--vp-font-family-mono);
}
.badge.free {
  color: var(--vp-c-text-3);
}
.badge.used {
  background: rgba(107, 191, 138, 0.15);
  border-color: transparent;
  color: #3f8a5c;
}
.badge.warn {
  background: rgba(240, 168, 87, 0.18);
  border-color: transparent;
  color: #a8681c;
}
.chevron {
  color: var(--vp-c-text-3);
  font-size: 18px;
  transition: transform 0.15s;
}
.row.open .chevron {
  transform: rotate(90deg);
}

.detail {
  padding: 4px 16px 18px;
  background: var(--vp-c-bg-soft);
  display: grid;
  gap: 14px;
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 28px;
  margin: 0;
  font-size: 13px;
}
.meta dt {
  color: var(--vp-c-text-3);
  font-size: 12px;
}
.meta dd {
  margin: 0;
}
.code {
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  background: var(--vp-c-bg);
}
.code-head {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--vp-c-text-3);
  padding: 6px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.code pre {
  margin: 0;
  padding: 12px 14px;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.7;
}
.code pre code {
  background: none;
  padding: 0;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}
.used-by .label {
  font-size: 12px;
  color: var(--vp-c-text-3);
  margin: 0 0 6px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-family: var(--vp-font-family-mono);
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  padding: 3px 10px 3px 4px;
  background: var(--vp-c-bg);
}
.chip:hover {
  border-color: var(--vp-c-brand-1);
}
.runtime {
  font-size: 10px;
  font-family: var(--vp-font-family-base);
  border-radius: 4px;
  padding: 0 5px;
  background: var(--vp-c-bg-mute);
  color: var(--vp-c-text-2);
}
.runtime[data-runtime='native'] {
  background: rgba(74, 144, 226, 0.15);
  color: #2f6fb8;
}
.runtime[data-runtime='hybrid'] {
  background: rgba(155, 126, 200, 0.18);
  color: #6f53a0;
}
.permalink {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.link {
  color: var(--vp-c-brand-1);
  font-size: inherit;
}
.link:hover {
  text-decoration: underline;
}
.muted {
  color: var(--vp-c-text-3);
  font-size: 13px;
  margin: 0;
}
.empty {
  padding: 40px;
  text-align: center;
  color: var(--vp-c-text-2);
}

@media (max-width: 1280px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .index {
    display: none;
  }
}
@media (max-width: 960px) {
  .toolbar {
    position: static;
  }
  .row-head {
    grid-template-columns: minmax(0, 1fr) 16px;
    gap: 6px 12px;
  }
  .sig,
  .desc,
  .badges {
    grid-column: 1;
  }
  .badges {
    justify-content: flex-start;
    max-width: none;
  }
  .chevron {
    grid-column: 2;
    grid-row: 1;
  }
}

</style>
