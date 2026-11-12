const sl=(ms)=>new Promise(r=>setTimeout(r,ms));
const key=(k)=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
let found=null;
for (let i=0;i<20;i++){ await sl(1200); const n=document.querySelectorAll('.vw-spread__page').length; const c=(document.querySelector('.vw-bar__count')||{}).textContent; if(n===2){ found=c; break; } key('ArrowRight'); }
await sl(1000);
return { found, pages: document.querySelectorAll('.vw-spread__page').length, count: (document.querySelector('.vw-bar__count')||{}).textContent };
