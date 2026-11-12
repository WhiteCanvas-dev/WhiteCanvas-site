import { nextTick, onMounted, onUnmounted, watch } from 'vue'
import { getScrollOffset, useRoute } from 'vitepress'

// サイドバーに出しているページ内の見出し（config.ts の withHeadingLookup）のうち、いま読んでいる位置の
// 見出しに印を付ける。VitePress 標準の is-active は URL の # でしか決まらず、スクロールしても追従しないため、
// 右側の目次（useActiveAnchor）と同じ考え方で自前に判定する。
// 印は data 属性にする。class は Vue が描画のたびに書き戻すので、付けても消えることがある
const ATTR = 'data-scroll-active'

/** 右側の目次と同じく、見出しがスクロール補正位置から 4px 以内に来たら「読んでいる」とみなす */
const MARGIN = 4

function update(): void {
  const items = Array.from(
    document.querySelectorAll<HTMLElement>('.VPSidebarItem.level-1.is-active .VPSidebarItem.level-2'),
  )
  let current: HTMLElement | null = null
  if (items.length > 0 && window.scrollY >= 1) {
    const atBottom = Math.abs(window.scrollY + window.innerHeight - document.body.offsetHeight) < 1
    if (atBottom) {
      // 最後の見出しが画面上端まで届かないページでも、末尾まで読んだら最後の項目を示す
      current = items[items.length - 1]
    } else {
      // 見出しへのジャンプも getScrollOffset() の位置に止まるので、同じ基準にしないと 1 つ手前が選ばれる
      const limit = getScrollOffset() + MARGIN
      for (const item of items) {
        const hash = item.querySelector('a')?.hash
        const heading = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
        if (!heading) continue
        if (heading.getBoundingClientRect().top > limit) break
        current = item
      }
    }
  }
  document.querySelectorAll(`.VPSidebarItem[${ATTR}]`).forEach((el) => {
    if (el !== current) el.removeAttribute(ATTR)
  })
  current?.setAttribute(ATTR, '')
}

/** テーマの setup から呼ぶ。スクロールとページ移動のたびに印を付け直す */
export function useSidebarScrollSpy(): void {
  const route = useRoute()
  let frame = 0
  const schedule = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(update)
  }
  onMounted(() => {
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    schedule()
  })
  onUnmounted(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    cancelAnimationFrame(frame)
  })
  // ページを移るとサイドバーの項目が描き直されて印が消えるので、描画後に付け直す
  watch(
    () => route.path,
    () => nextTick(schedule),
  )
}
