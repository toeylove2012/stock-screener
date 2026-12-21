/* ?perf=1 : หน้าจอวัดประสิทธิภาพ (เปิดเฉพาะเมื่อใส่ ?perf=1 ใน URL · วาดบน canvas เพื่อไม่ก่อ DOM Layout ตอนวัดผล) */
(function(){ if(!/[?&]perf=1/.test(location.search)) return;
  const el=document.createElement('canvas'); el.id='perfhud'; el.width=460; el.height=120;
  el.style.cssText='position:fixed;left:6px;top:6px;z-index:99999;width:230px;height:60px;border-radius:8px;pointer-events:none;contain:strict';
  const ctx=el.getContext('2d');
  const ft=[]; let last=performance.now(), longN=0, longMs=0, loopMs=0;
  try{ new PerformanceObserver(l=>l.getEntries().forEach(e=>{ longN++; longMs=Math.max(longMs,e.duration); })).observe({entryTypes:['longtask']}); }catch(e){}
  window.PERF={ft,mark:(ms)=>{ loopMs=loopMs*.9+ms*.1; }, reset(){ ft.length=0; longN=0; longMs=0; }, stats(){ const a=ft.slice(-600).slice().sort((x,y)=>y-x); const avg=a.length?1000/(a.reduce((s,x)=>s+x,0)/a.length):0; const low=a.length?1000/a[Math.floor(a.length*.01)]:0; return {fps:+avg.toFixed(1),low1:+low.toFixed(1),loopMs:+loopMs.toFixed(2),longN,longMs:Math.round(longMs),tiles:typeof CT!=='undefined'?CT.cache.size:null,gl:(typeof FX3D!=='undefined'&&FX3D.r)?FX3D.r.info.memory:null,dom:document.getElementsByTagName('*').length}; } };
  const f=t=>{ ft.push(t-last); if(ft.length>1200) ft.splice(0,600); last=t; requestAnimationFrame(f); }; requestAnimationFrame(f);
  setInterval(()=>{ if(!document.body||!ctx) return; if(!el.parentNode) document.body.appendChild(el);
    const s=PERF.stats(), lines=['FPS '+s.fps+'  1%low '+s.low1,'loop '+s.loopMs+'ms  long '+s.longN+' (max '+s.longMs+'ms)','tiles '+s.tiles+'  DOM '+s.dom];
    if(s.gl) lines.push('GL tex '+s.gl.textures+' geo '+s.gl.geometries);
    ctx.clearRect(0,0,460,120); ctx.fillStyle='rgba(0,0,0,0.78)'; ctx.fillRect(0,0,460,120);
    ctx.fillStyle='#7CFC9A'; ctx.font='21px ui-monospace,monospace';
    for(let i=0;i<lines.length;i++) ctx.fillText(lines[i],14,28+i*27);
  },1000);
})();
