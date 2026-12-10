// スプライト: ビューアーのシークバーの上でマウスを動かすと、その位置の場面が浮かぶ様子
// 横長で場面がよく変わる動画を使う。先に type:video で絞り、open-viewer-by-name.json で開いておく:
//   drive.mjs eval recipes/open-viewer-by-name.json --vars '{"__wcName":"nature-002.mp4"}'
//   node cdp-record.mjs 9333 viewer=1 sprite recipes/video/sprite.mjs --screen "WhiteCanvas Viewer"
// スプライトはビューアーを開いた時点で読むので、作り直したあとはビューアーを閉じて開き直す。
// 動きの時間は、以前に手で録ったもの（10 秒）に合わせている: 上からシークバーへ下ろし（約 1 秒）、
// 右の 8 割あたりまでなぞり（約 4 秒）、真ん中より少し左まで戻して（約 2.5 秒）止める。
// 矢印の先はいつもシークバーの線の上に置く（手で録ったときは線の下にはみ出していた）。
// 動画は先頭から流しておく（手で録ったものと同じ）。
export async function prepare({ evaluate, sleep }) {
  await evaluate("const v=document.querySelector('video'); v.pause(); v.currentTime=0; await new Promise(r=>v.addEventListener('seeked',r,{once:true})); await v.play(); return 1;")
  await sleep(300)
}

export default async ({ evaluate, move, glide, sleep }) => {
  const bar = await evaluate("const r=document.querySelector('.vw-vbar__seek').getBoundingClientRect(); return {x:r.left,y:r.top+r.height/2,w:r.width};")
  const y = bar.y
  const x = (t) => bar.x + bar.w * t
  // 映像の上のほうから、シークバーの左寄りへ下ろす（操作部が出る）
  await move(x(0.22), y - 190)
  await sleep(250)
  await glide(x(0.22), y - 190, x(0.05), y, 750)
  // 右へなぞる → 戻す → 止める
  await glide(x(0.05), y, x(0.82), y, 4000)
  await sleep(150)
  await glide(x(0.82), y, x(0.42), y, 2600)
  await sleep(2250)
}
