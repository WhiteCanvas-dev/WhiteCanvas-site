const sl=(ms)=>new Promise(r=>setTimeout(r,ms));
const key=(k)=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
key('ArrowRight'); await sl(2500); key('ArrowLeft'); 
for (let i=0;i<40;i++){ const img=document.querySelector('img.vw-image'); if(img && img.complete && img.naturalWidth>0 && !document.querySelector('.vw-loading')) break; await sl(250); }
await sl(1500);
const img=document.querySelector('img.vw-image'); const r=img.getBoundingClientRect();
return { nat:[img.naturalWidth,img.naturalHeight], rect:[r.x,r.y,r.width,r.height], count: (document.querySelector('.vw-bar__count')||{}).textContent };
