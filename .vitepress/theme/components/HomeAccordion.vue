<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import Shots from './Shots.vue'
import type { HomeItem } from './homeTypes'

// トップの「集めて整理する」などで使う形（Slack のトップを参考にした）。
// 左に項目を縦に並べ、開くのは 1 つだけ（本文とリンクを出す）。右の画面は開いた項目のものに替わる。
// 左の下に大きな数字を 1 つ出せる（stat）

const props = defineProps<{
  items: HomeItem[]
  /** 大きく出す数字と、その説明 */
  stat?: { value: string; label: string }
  /** 画面を左、項目を右に置く（同じ形の節が続くときに左右を変える） */
  reverse?: boolean
  /** 画像が無い項目の枠に出す文言 */
  placeholder: string
  renderInline: (text: string) => string
}>()

const openIndex = ref(0)
const active = computed(() => props.items[openIndex.value])
</script>

<template>
  <div class="acc" :class="{ reverse }">
    <div class="acc-list">
      <div v-for="(it, i) in items" :id="it.id" :key="it.id" class="acc-item" :class="{ open: i === openIndex }">
        <button
          type="button"
          class="acc-head"
          :aria-expanded="i === openIndex"
          :aria-controls="`acc-body-${it.id}`"
          @click="openIndex = i"
        >
          <span v-if="it.eyebrow" class="acc-eyebrow">{{ it.eyebrow }}</span>
          {{ it.title }}
        </button>
        <div v-show="i === openIndex" :id="`acc-body-${it.id}`" class="acc-body">
          <p class="acc-text" v-html="renderInline(it.body)" />
          <ul v-if="it.checks" class="acc-checks wc-spark-list">
            <li v-for="c in it.checks" :key="c" v-html="renderInline(c)" />
          </ul>
          <p v-if="it.note" class="acc-note">{{ it.note }}</p>
          <a v-if="it.link" class="acc-link" :href="withBase(it.link.href)">{{ it.link.text }} →</a>
          <a v-for="l in it.links" :key="l.href" class="acc-link acc-link-more" :href="withBase(l.href)">{{ l.text }} →</a>
        </div>
      </div>
      <p v-if="stat" class="acc-stat">
        <span class="acc-stat-value">{{ stat.value }}</span>
        <span class="acc-stat-label">{{ stat.label }}</span>
      </p>
    </div>
    <!-- 開いた項目の画面。項目を替えたら作り直し（スライドショーの位置を最初に戻す）、フェードで切り替える -->
    <div class="acc-shot">
      <Transition name="shot-fade">
        <Shots v-if="active.shots" :key="active.id" :items="active.shots" :auto="4000" />
        <div v-else :key="`ph-${active.id}`" class="acc-placeholder" role="img" :aria-label="`${placeholder}: ${active.title}`">
          <span>{{ placeholder }}</span>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.acc {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 8fr);
  gap: 56px;
  align-items: start;
  margin-top: 32px;
}

.acc-item {
  border-left: 2px solid var(--vp-c-divider);
  padding: 4px 0 4px 20px;
  transition: border-color 0.2s;
}

.acc-item + .acc-item {
  margin-top: 8px;
}

/* 開いている項目だけ、左の線を差し色に */
.acc-item.open {
  border-left-color: var(--vp-c-brand-1);
}

.acc-head {
  display: block;
  width: 100%;
  padding: 10px 0;
  text-align: left;
  font-family: var(--home-heading-font);
  font-size: clamp(18px, 1.6vw, 22px);
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1.4;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: color 0.2s;
}

.acc-head:hover,
.acc-item.open .acc-head {
  color: var(--vp-c-text-1);
}

/* 見出しの上の英字の小見出し（見出しを押しても同じ項目が開くよう、ボタンの中に置く） */
.acc-eyebrow {
  display: block;
  margin-bottom: 6px;
  font-family: 'Outfit', var(--home-font);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2em;
  line-height: 1;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}

.acc-item.open .acc-eyebrow {
  color: var(--vp-c-text-2);
}

.acc-body {
  padding-bottom: 12px;
}

/* 本文の下の要点。頭の印（光の線のかけら）は custom.css の .wc-spark-list（トップの .point-checks と共有） */
.acc-checks {
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 6px;
}

.acc-checks li {
  font-size: 14px;
  line-height: 1.6;
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.acc-checks :deep(code) {
  font-size: 0.85em;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.acc-text {
  margin: 0;
  font-family: var(--home-body-font);
  font-size: 15px;
  line-height: 1.9;
  color: var(--home-body-color);
}

.acc-text :deep(code) {
  font-size: 0.85em;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}

.acc-note {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.acc-link {
  display: inline-block;
  margin-top: 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

/* 2 つ目以降のリンクは横に並べる */
.acc-link-more {
  margin-left: 16px;
}

.acc-link:hover {
  text-decoration: underline;
}

/* 大きな数字（Slack の「5 時間」のように） */
.acc-stat {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 40px 0 0;
}

.acc-stat-value {
  font-family: var(--home-heading-font);
  font-size: clamp(40px, 4.5vw, 60px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--vp-c-brand-1);
}

.acc-stat-label {
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.acc-shot {
  display: grid;
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
}

/* 画像がまだ無い項目の枠（16:10） */
.acc-placeholder {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 10;
  border-radius: 14px;
  border: 1px dashed var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--vp-c-text-3);
}

.acc-shot > * {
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

.acc.reverse {
  grid-template-columns: minmax(0, 8fr) minmax(0, 5fr);
}

.acc.reverse .acc-shot {
  order: -1;
}

/* 狭い画面は画面を上、項目を下に重ねる */
@media (max-width: 860px) {
  .acc,
  .acc.reverse {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }

  .acc-shot {
    position: static;
    order: -1;
  }

  .acc-stat {
    margin-top: 28px;
  }
}
</style>
