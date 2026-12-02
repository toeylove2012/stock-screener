/* วาดแผนที่เมืองด้วย PixiJS (การ์ดจอ)
   หลักการ: ภาพแผนที่ยังสร้างจาก SVG ลายเส้นเดิมทุกอย่าง แต่แปลงเป็น "แผ่นภาพ" ขนาด 512px ทีละแผ่น
   แล้วให้การ์ดจอเลื่อน/ซูมแผ่นภาพแทนการให้เบราว์เซอร์วาด SVG หลายหมื่นชิ้นใหม่ทุกครั้ง
   - ซูมไกล/ใกล้ ใช้แผ่นความละเอียดต่างกัน (5 ระดับ) วาดเฉพาะแผ่นที่อยู่ในจอ ทีละแผ่น ไม่ทำให้จอค้าง
   - มีภาพทั้งประเทศความละเอียดต่ำรองพื้นไว้เสมอ ระหว่างรอแผ่นคมชัดจะไม่เห็นที่ว่าง
   - ถ้าเครื่องไม่รองรับ WebGL หรือโหลดไม่สำเร็จ จะใช้ SVG แบบเดิมต่อไปอัตโนมัติ */
const GL={on:false,ready:false,cache:new Map(),queue:[],busy:false,gen:0,hidden:new Set()};
const GL_P=512, GL_LV=[.125,.25,.5,1,2], GL_MAX=() => innerWidth<700?48:90;
function glLoadLib(){ if(window.PIXI) return Promise.resolve(true); if(GL.lib) return GL.lib;
  GL.lib=new Promise(res=>{ const s=document.createElement('script'); s.src='vendor/pixi.min.js'; s.onload=()=>res(!!window.PIXI); s.onerror=()=>res(false); document.head.appendChild(s); }); return GL.lib; }
async function glInit(){
  if(GL.app) return true; if(GL.failed||/[?&]svg=1/.test(location.search)) return false;   // ?svg=1 = ใช้แบบเดิม (ไว้เทียบ)
  try{ const t=document.createElement('canvas'); if(!(t.getContext('webgl2')||t.getContext('webgl'))) throw new Error('no webgl');
    if(!await glLoadLib()) throw new Error('no pixi');
    const app=new PIXI.Application();
    await app.init({backgroundAlpha:0,width:innerWidth,height:innerHeight,resolution:Math.min(2,devicePixelRatio||1),autoDensity:true,antialias:false,autoStart:false,preference:'webgl'});
    app.ticker.stop(); app.canvas.id='citygl'; app.canvas.style.cssText='position:absolute;left:0;top:0;pointer-events:none';
    const root=new PIXI.Container(), tiles=new PIXI.Container(); tiles.sortableChildren=true; app.stage.addChild(root); GL.root=root; GL.tiles=tiles; GL.app=app;
    addEventListener('resize',()=>{ app.renderer.resize(innerWidth,innerHeight); glDraw(); });
    return true;
  }catch(e){ console.warn('citygl',e&&e.message); GL.failed=true; return false; }
}
/* แบ่งชิ้นส่วนแผนที่ลงตารางพิกัด เพื่อให้แต่ละแผ่นภาพใส่เฉพาะชิ้นที่ทับแผ่นนั้น (แผ่นละไม่กี่ร้อยชิ้น วาดเร็ว) */
const GL_B=1024;
function glIndex(svg){
  const head=[], items=[], buckets=new Map(), NB=Math.ceil(CW/GL_B);
  [...svg.children].forEach((el,i)=>{ const tag=el.tagName.toLowerCase();
    if(tag==='defs'||tag==='style'){ head.push(el.outerHTML); return; }
    let b; try{ b=el.getBBox(); }catch(e){ return; } if(!b||(!b.width&&!b.height)) return;
    let x0=b.x,y0=b.y,x1=b.x+b.width,y1=b.y+b.height; const tr=el.transform&&el.transform.baseVal&&el.transform.baseVal.consolidate();
    if(tr){ const m=tr.matrix, P=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]); x0=Math.min(...P.map(p=>p[0])); x1=Math.max(...P.map(p=>p[0])); y0=Math.min(...P.map(p=>p[1])); y1=Math.max(...P.map(p=>p[1])); }
    const pad=14; x0-=pad; y0-=pad; x1+=pad; y1+=pad;
    const it={i,el,html:el.outerHTML,x0,y0,x1,y1}; items.push(it);
    for(let bx=Math.max(0,Math.floor(x0/GL_B));bx<=Math.min(NB,Math.floor(x1/GL_B));bx++) for(let by=Math.max(0,Math.floor(y0/GL_B));by<=Math.floor(Math.min(CH,y1)/GL_B);by++){ const k=bx+','+by; let a=buckets.get(k); if(!a) buckets.set(k,a=[]); a.push(it); } });
  return {head:head.join(''),items,buckets};
}
function glItemsIn(x0,y0,x1,y1){ const I=GL.idx, set=new Set();
  for(let bx=Math.floor(x0/GL_B);bx<=Math.floor(x1/GL_B);bx++) for(let by=Math.floor(y0/GL_B);by<=Math.floor(y1/GL_B);by++){ const a=I.buckets.get(bx+','+by); if(a) a.forEach(it=>{ if(it.x1>=x0&&it.x0<=x1&&it.y1>=y0&&it.y0<=y1&&!GL.hidden.has(it.el)) set.add(it); }); }
  return [...set].sort((a,b)=>a.i-b.i); }
async function glRaster(x,y,w,h,pw,ph,items){
  const s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="'+x+' '+y+' '+w+' '+h+'" width="'+pw+'" height="'+ph+'">'+GL.idx.head+items.map(it=>it.html).join('')+'</svg>';
  const url=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));
  try{ const im=new Image(); im.src=url; await im.decode(); const c=document.createElement('canvas'); c.width=pw; c.height=ph; c.getContext('2d').drawImage(im,0,0,pw,ph); return c; }
  finally{ URL.revokeObjectURL(url); } }
/* เรียกหลังวาดแผนที่ SVG ใหม่ (และย้ายชิ้นที่ขยับไปชั้นบนแล้ว) */
async function glBuild(svg,scene){
  const g=++GL.gen; GL.on=false;
  if(!await glInit()||g!==GL.gen) return false;
  scene.prepend(GL.app.canvas);
  GL.svg=svg; GL.idx=glIndex(svg); glClear();
  // ภาพทั้งประเทศ 1/16 รองพื้น
  const bw=Math.round(CW/16), bh=Math.round(CH/16);
  let base; try{ base=await glRaster(0,0,CW,CH,bw,bh,GL.idx.items.filter(it=>!GL.hidden.has(it.el))); }catch(e){ console.warn('citygl base',e); return false; }
  if(g!==GL.gen) return false;
  if(GL.base){ GL.root.removeChild(GL.base); GL.base.destroy(true); }
  GL.base=new PIXI.Sprite(PIXI.Texture.from(base)); GL.base.scale.set(16); GL.root.addChildAt(GL.base,0); if(!GL.tiles.parent) GL.root.addChild(GL.tiles);
  GL.on=true; GL.ready=false; glDraw();
  return true;
}
function glClear(){ GL.cache.forEach(t=>{ GL.tiles.removeChild(t.sp); t.sp.destroy(true); }); GL.cache.clear(); GL.queue=[]; }
function glOff(){ GL.on=false; GL.gen++; if(GL.app&&GL.app.canvas.parentNode) GL.app.canvas.remove(); const s=document.getElementById('citysvg'); if(s) s.style.visibility=''; }
/* ระดับความคมที่ต้องใช้ตามการซูม */
function glLevel(s){ const need=s*Math.min(2,devicePixelRatio||1)*.85; let L=GL_LV.findIndex(r=>r>=need); if(L<0) L=GL_LV.length-1; if(innerWidth<700) L=Math.min(L,3); return L; }
function glDraw(){
  if(!GL.on||!GL.app) return; const f=cityFit();
  GL.root.position.set(f.ox,f.oy); GL.root.scale.set(f.s);
  const L=glLevel(f.s), r=GL_LV[L], T=GL_P/r, m=T*.5;
  const x0=(-f.ox)/f.s-m, y0=(-f.oy)/f.s-m, x1=(innerWidth-f.ox)/f.s+m, y1=(innerHeight-f.oy)/f.s+m;
  const vis=(t)=>t.x1>=x0&&t.x0<=x1&&t.y1>=y0&&t.y0<=y1;
  // แสดงแผ่นที่มีอยู่แล้ว (ระดับต่ำกว่าอยู่ล่าง) ซ่อนแผ่นนอกจอ
  const now=performance.now();
  GL.cache.forEach(t=>{ const v=vis(t)&&t.L<=L+1; t.sp.visible=v; if(v) t.last=now; });
  // ต่อคิวแผ่นที่ยังไม่มี เรียงจากกลางจอออกไป
  const need=[], cx=(x0+x1)/2, cy=(y0+y1)/2;
  for(let i=Math.max(0,Math.floor(x0/T));i<=Math.floor(Math.min(CW,x1)/T);i++) for(let j=Math.max(0,Math.floor(y0/T));j<=Math.floor(Math.min(CH,y1)/T);j++){ const k=L+':'+i+':'+j; if(!GL.cache.has(k)) need.push({k,L,i,j,d:Math.hypot((i+.5)*T-cx,(j+.5)*T-cy)}); }
  need.sort((a,b)=>a.d-b.d); GL.queue=need;
  GL.app.render(); glPump();
  // แผ่นในจอครบแล้ว → ซ่อน SVG ตัวจริง (ไม่ต้องให้เบราว์เซอร์วาดอีก)
  if(!need.length&&!GL.ready){ GL.ready=true; if(GL.svg) GL.svg.style.visibility='hidden'; }
}
async function glPump(){
  if(GL.busy) return; GL.busy=true; let did=0;
  try{ while(GL.on&&GL.queue.length){ const q=GL.queue.shift(), g=GL.gen; if(GL.cache.has(q.k)) continue;
      const r=GL_LV[q.L], T=GL_P/r, x=q.i*T, y=q.j*T;
      let c; try{ c=await glRaster(x,y,T,T,GL_P,GL_P,glItemsIn(x,y,x+T,y+T)); }catch(e){ continue; }
      if(g!==GL.gen||!GL.on) break;
      const sp=new PIXI.Sprite(PIXI.Texture.from(c)); sp.position.set(x,y); sp.scale.set(1/r); sp.zIndex=q.L; GL.tiles.addChild(sp);
      GL.cache.set(q.k,{sp,L:q.L,x0:x,y0:y,x1:x+T,y1:y+T,last:performance.now()});
      glEvict(); GL.app.render(); did++;
      await new Promise(res=>requestAnimationFrame(res)); }   // ทีละแผ่นต่อเฟรม จอไม่ค้าง
  } finally{ GL.busy=false; }
  if(did&&GL.on&&!GL.queue.length) glDraw();   // วาดครบแล้ว เช็กอีกรอบ (เช่น ซ่อน SVG ตัวจริง)
}
function glEvict(){ const max=GL_MAX(); if(GL.cache.size<=max) return;
  [...GL.cache.entries()].filter(([k,t])=>!t.sp.visible).sort((a,b)=>a[1].last-b[1].last).slice(0,GL.cache.size-max).forEach(([k,t])=>{ GL.tiles.removeChild(t.sp); t.sp.destroy(true); GL.cache.delete(k); }); }
/* วาดแผ่นใหม่ในบริเวณที่ตึกเปลี่ยน (เช่น ตึกเด้งขึ้นจากพื้น) */
function glInvalidate(x0,y0,x1,y1){ if(!GL.on) return; [...GL.cache.entries()].forEach(([k,t])=>{ if(t.x1>=x0&&t.x0<=x1&&t.y1>=y0&&t.y0<=y1){ GL.tiles.removeChild(t.sp); t.sp.destroy(true); GL.cache.delete(k); } }); glDraw(); }
function glHideEl(el,on){ if(!GL.idx) return; const it=GL.idx.items.find(x=>x.el===el); if(!it) return; if(on) GL.hidden.add(el); else GL.hidden.delete(el); glInvalidate(it.x0,it.y0,it.x1,it.y1); }
/* ชิ้นที่อยู่ด้านหน้าตึกที่ชี้ (วาดทับไว้ ไม่ให้ขอบขาวบังตึกข้างหน้า) */
function glFrontOf(el){ if(!GL.idx) return []; const it=GL.idx.items.find(x=>x.el===el); if(!it) return []; return glItemsIn(it.x0,it.y0,it.x1,it.y1).filter(x=>x.i>it.i&&x.y1>it.y1-40).map(x=>x.el); }
