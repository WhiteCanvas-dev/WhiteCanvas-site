const sl=(ms)=>new Promise(r=>setTimeout(r,ms));
const x=document.querySelector('.vw-sp__close'); if(x){ x.click(); }
await sl(1500);
return { panel: !!document.querySelector('.vw-side-panel') };
