const sl=(ms)=>new Promise(r=>setTimeout(r,ms));
for (let i=0;i<60;i++){ if(!document.querySelector('.vw-loading') && (document.querySelector('img.vw-image')||document.querySelector('.vw-spread__page'))) break; await sl(250); }
await sl(1000);
const key=(k)=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
const btn=document.querySelector('.vw-bar__left .vw-bar__loop'); let info={ hasBtn: !!btn };
if(btn && !btn.classList.contains('vw-bar__loop--on')){ btn.click(); await sl(1500); }
key('ArrowRight'); await sl(2500);
return { ...info, spread: !!document.querySelector('.vw-spread'), pages: document.querySelectorAll('.vw-spread__page').length, count: (document.querySelector('.vw-bar__count')||{}).textContent, title: (document.querySelector('.vw-filename, .vw-title')||{}).textContent };
