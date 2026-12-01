// スプライト: ビューアーのシークバーの上でマウスを動かすと、その位置の場面が浮かぶ様子
// 横長で場面がよく変わる動画を使う。先に type:video で絞り、open-viewer-by-name.json で開いておく:
//   drive.mjs eval recipes/open-viewer-by-name.json --vars '{"__wcName":"TROPICS Rocket Launch.mp4"}'
//   node cdp-record.mjs 9333 viewer=1 sprite recipes/video/sprite.mjs
// スプライトはビューアーを開いた時点で読むので、作り直したあとはビューアーを閉じて開き直す。
// 動画は止めておく（浮かぶ場面のほうに目が行くように）。先頭は題字の画面なので、録画の前に本編の場面を映しておく
export async function prepare({ evaluate, sleep }) {
  await evaluate("const v=document.querySelector('video'); v.pause(); v.currentTime=20; await new Promise(r=>v.addEventListener('seeked',r,{once:true})); return 1;")
  await sleep(500)
}

export default async ({ evaluate, move, glide, sleep }) => {
  const bar = await evaluate("const r=document.querySelector('.vw-vbar__seek').getBoundingClientRect(); return {x:r.left,y:r.top+r.height/2,w:r.width};")
  const y = bar.y
  const x = (t) => bar.x + bar.w * t
  // 画面の真ん中から、シークバーへ下ろす（操作部が出る）
  await move(x(0.45), y - 380)
  await sleep(500)
  await glide(x(0.45), y - 380, x(0.12), y, 450)
  await sleep(500)
  // 右へなぞる → 少し戻る
  await glide(x(0.12), y, x(0.82), y, 2600)
  await sleep(600)
  await glide(x(0.82), y, x(0.5), y, 900)
  await sleep(900)
}
