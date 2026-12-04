/* ?perf=1 : หน้าจอวัดประสิทธิภาพ (เปิดเฉพาะเมื่อใส่ ?perf=1 ใน URL) */
(function(){ if(!/[?&]perf=1/.test(location.search)) return;
  const el=document.createElement('div'); el.id='perfhud'; el.style.cssText='position:fixed;left:6px;top:6px;z-index:99999;background:rgba(0,0,0,.78);color:#7CFC9A;font:11px/1.35 ui-monospace,monospace;padding:6px 8px;border-radius:8px;pointer-events:none;white-space:pre';
  const ft=[]; let last=performance.now(), longN=0, longMs=0, loopMs=0;
  try{ new PerformanceObserver(l=>l.getEntries().forEach(e=>{ longN++; longMs=Math.max(longMs,e.duration); })).observe({entryTypes:['longtask']}); }catch(e){}
  window.PERF={ft,mark:(ms)=>{ loopMs=loopMs*.9+ms*.1; }, reset(){ ft.length=0; longN=0; longMs=0; }, stats(){ const a=ft.slice(-600).slice().sort((x,y)=>y-x); const avg=a.length?1000/(a.reduce((s,x)=>s+x,0)/a.length):0; const low=a.length?1000/a[Math.floor(a.length*.01)]:0; return {fps:+avg.toFixed(1),low1:+low.toFixed(1),loopMs:+loopMs.toFixed(2),longN,longMs:Math.round(longMs),tiles:typeof CT!=='undefined'?CT.cache.size:null,gl:(typeof FX3D!=='undefined'&&FX3D.r)?FX3D.r.info.memory:null,dom:document.getElementsByTagName('*').length}; } };
  const f=t=>{ ft.push(t-last); if(ft.length>1200) ft.splice(0,600); last=t; requestAnimationFrame(f); }; requestAnimationFrame(f);
  setInterval(()=>{ if(!document.body) return; if(!el.parentNode) document.body.appendChild(el); const s=PERF.stats(); el.textContent='FPS '+s.fps+'  1%low '+s.low1+'\nloop '+s.loopMs+'ms  long '+s.longN+' (max '+s.longMs+'ms)\ntiles '+s.tiles+'  DOM '+s.dom+(s.gl?'\nGL tex '+s.gl.textures+' geo '+s.gl.geometries:''); },500);
})();
