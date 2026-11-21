<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import Shots from './Shots.vue'
import type { HomeItem } from './homeTypes'

// トップの「ひと目で分かる」で使う形。画面が主役で、文字は一言だけ。
// 上のタブで項目を切り替え、その下に一言とリンク、さらに下に全幅の大きな画面を出す

const props = defineProps<{
  items: HomeItem[]
  placeholder: string
  renderInline: (text: string) => string
}>()

const activeIndex = ref(0)
const active = computed(() => props.items[activeIndex.value])

/** ← → でタブを移る（タブの並びの標準の操作） */
function onKey(e: KeyboardEvent): void {
  const n = props.items.length
  if (e.key === 'ArrowRight') activeIndex.value = (activeIndex.value + 1) % n
  else if (e.key === 'ArrowLeft') activeIndex.value = (activeIndex.value - 1 + n) % n
  else return
  e.preventDefault()
  ;(document.getElementById(`sc-tab-${props.items[activeIndex.value].id}`) as HTMLElement | null)?.focus()
}
</script>

<template>
  <div class="sc">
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
        @click="activeIndex = i"
      >
        {{ it.title }}
      </button>
    </div>
    <div :id="`sc-panel-${active.id}`" class="sc-panel" role="tabpanel" :aria-labelledby="`sc-tab-${active.id}`">
      <p class="sc-text">
        <span v-html="renderInline(active.body)" />
        <a v-if="active.link" class="sc-link" :href="withBase(active.link.href)">{{ active.link.text }} →</a>
      </p>
      <!-- タブの画面は送らずに横に並べ、それぞれの下に名前を添える。タブを替えたらフェードで切り替える -->
      <div class="sc-stage">
      <Transition name="shot-fade">
        <div v-if="active.shots" :key="active.id" class="sc-row" :style="{ '--sc-cols': active.shots.length }">
          <Shots v-for="sh in active.shots" :key="sh.src" class="sc-shot" :items="[sh]" :caption="sh.label" />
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

/* タブ: 丸いボタンを横に並べる。選んでいるものだけ塗る */
.sc-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.sc-tab {
  padding: 10px 22px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  font-family: var(--home-heading-font);
  font-size: 16px;
  font-weight: 900;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: color 0.2s, border-color 0.2s, background-color 0.2s;
}

.sc-tab:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-text-3);
}

.sc-tab.active {
  color: var(--vp-c-white);
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
}

.sc-text {
  max-width: 52em;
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

.sc-link:hover {
  text-decoration: underline;
}

/* 全幅だと画面が大きすぎるので、幅に上限を付けて真ん中に置く */
.sc-stage {
  display: grid;
}

/* 画面を横に並べる（枚数は --sc-cols）。狭い画面は縦に積む */
.sc-row {
  display: grid;
  grid-template-columns: repeat(var(--sc-cols, 1), minmax(0, 1fr));
  gap: 20px;
}

@media (max-width: 860px) {
  .sc-row {
    grid-template-columns: 1fr;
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
