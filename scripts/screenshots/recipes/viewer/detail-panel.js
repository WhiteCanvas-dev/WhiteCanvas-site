const sl=(ms)=>new Promise(r=>setTimeout(r,ms));
for (let i=0;i<40;i++){ const img=document.querySelector('img.vw-image'); if(img && img.complete && img.naturalWidth>0 && !document.querySelector('.vw-loading')) break; await sl(250); }
await sl(800);
if(!document.querySelector('.vw-side-panel')){ document.querySelector('.vw-titlebar__btn').click(); await sl(1200); }
return { panel: !!document.querySelector('.vw-side-panel'), tags: Array.from(document.querySelectorAll('.vw-side-panel [class*=tag]')).map(e=>e.textContent.trim()).filter(t=>t && t.length<20).slice(0,8), name: (document.querySelector('.vw-detail__value')||{}).textContent };
