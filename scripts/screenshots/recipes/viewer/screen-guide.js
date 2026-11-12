// 「各画面の説明」用: 書庫を見開きにし、右パネル（詳細情報）を開いて、上端にマウスを乗せたときのタイトルバーを出す。
// 番号の位置を決めるため、各部品の位置を画面に対する % で返す
const sl=(ms)=>new Promise(r=>setTimeout(r,ms));
const key=(k)=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
for (let i=0;i<60;i++){ if(!document.querySelector('.vw-loading') && (document.querySelector('img.vw-image')||document.querySelector('.vw-spread__page'))) break; await sl(250); }
await sl(800);
const sp=document.querySelector('.vw-bar__left .vw-bar__loop');
if(sp && !sp.classList.contains('vw-bar__loop--on')){ sp.click(); await sl(1500); }
for (let i=0;i<12 && document.querySelectorAll('.vw-spread__page').length!==2;i++){ key('ArrowRight'); await sl(1200); }
// タイトルバーはルート要素の mousemove で上端 60px 以内のときだけ出る
const move=(y)=>document.querySelector('#viewer-root').dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:window.innerWidth/2,clientY:y}));
move(5); await sl(500);
if(!document.querySelector('.vw-side-panel')){ document.querySelector('.vw-titlebar__btn').click(); await sl(1200); }
move(5); await sl(600);
const W=window.innerWidth,H=window.innerHeight;
const pct=(e)=>{ if(!e) return null; const r=e.getBoundingClientRect(); return [+(r.left/W*100).toFixed(1),+(r.top/H*100).toFixed(1),+(r.width/W*100).toFixed(1),+(r.height/H*100).toFixed(1)]; };
const q=(s)=>document.querySelector(s); const qa=(s)=>Array.from(document.querySelectorAll(s));
return { pages: qa('.vw-spread__page').length, titlebar: pct(q('.vw-titlebar')), titleBtns: qa('.vw-titlebar__btn, .vw-titlebar__close').map(pct), panel: pct(q('.vw-side-panel')), name: pct(q('.vw-filename, .vw-title, [class*=filename]')), left: pct(q('.vw-bar__left')), leftBtns: qa('.vw-bar__left .vw-bar__loop').map(pct), filebar: pct(q('.vw-filebar-wrap')), right: pct(q('.vw-bar__right')), rightBtns: qa('.vw-bar__right > *').map(e=>[e.className, pct(e)]), bar: pct(q('.vw-bar')) };
