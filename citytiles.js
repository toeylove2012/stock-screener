/* ทำให้เลื่อน/ซูมแผนที่เมืองลื่น: แปลงภาพแผนที่ (SVG ลายเส้นเดิม) เป็นแผ่นภาพเล็กๆ ขนาด 512px
   แผ่นภาพวางอยู่ใน "กล่องเดียวกัน" กับชั้นแอนิเมชันของเมือง (#fxl) ใช้พิกัดและการเลื่อนชุดเดียวกับ SVG ทุกประการ
   การกดตึก/ชี้ตึก ยังคำนวณจาก SVG ตัวจริงเหมือนเดิม (แค่ซ่อนไม่ให้เบราว์เซอร์วาด) จึงจิ้มตรงเหมือนเดิม
   - วาดเฉพาะแผ่นที่อยู่ในจอ ทีละแผ่นต่อเฟรม · ซูมไกล/ใกล้ ใช้ความคมคนละระดับ · มีภาพทั้งประเทศรองพื้น
   - ถ้ามีปัญหาใดๆ จะกลับไปใช้ SVG แบบเดิมเองทันที · ปิดได้ด้วย ?svg=1 */
const CT={on:false,paused:false,cache:new Map(),queue:[],busy:false,gen:0,hidden:new Set()};
const CT_P=512, CT_LV=[.125,.25,.5,1,2], CT_B=1024;
const CT_MAX=()=>VPW<700?40:80;
/* ความละเอียดจอ: อ่าน devicePixelRatio ตอนโหลด/เปลี่ยนขนาดจอเท่านั้น · เพดาน 2 (โหมดประหยัด 1.5) */
let CT_DPR=devicePixelRatio||1; addEventListener('resize',()=>{ CT_DPR=devicePixelRatio||1; });
const ctDpr=()=>Math.min(CT_DPR,window.LITE?1.5:2);
function ctIndex(svg){ const head=[], items=[], buckets=new Map();
  [...svg.children].forEach((el,i)=>{ const tag=el.tagName.toLowerCase(); if(tag==='defs'||tag==='style'){ head.push(el.outerHTML); return; }
    let b; try{ b=el.getBBox(); }catch(e){ return; } if(!b||(!b.width&&!b.height)) return;
    let x0=b.x,y0=b.y,x1=b.x+b.width,y1=b.y+b.height; const tr=el.transform&&el.transform.baseVal&&el.transform.baseVal.consolidate();
    if(tr){ const m=tr.matrix, P=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]); x0=Math.min(...P.map(p=>p[0])); x1=Math.max(...P.map(p=>p[0])); y0=Math.min(...P.map(p=>p[1])); y1=Math.max(...P.map(p=>p[1])); }
    x0-=14; y0-=14; x1+=14; y1+=14; const it={i,el,html:el.outerHTML,x0,y0,x1,y1}; items.push(it);
    for(let bx=Math.floor(x0/CT_B);bx<=Math.floor(x1/CT_B);bx++) for(let by=Math.floor(y0/CT_B);by<=Math.floor(y1/CT_B);by++){ const k=bx+','+by; let a=buckets.get(k); if(!a) buckets.set(k,a=[]); a.push(it); } });
  return {head:head.join(''),items,buckets}; }
function ctItemsIn(x0,y0,x1,y1){ const I=CT.idx, set=new Set();
  for(let bx=Math.floor(x0/CT_B);bx<=Math.floor(x1/CT_B);bx++) for(let by=Math.floor(y0/CT_B);by<=Math.floor(y1/CT_B);by++){ const a=I.buckets.get(bx+','+by); if(a) a.forEach(it=>{ if(it.x1>=x0&&it.x0<=x1&&it.y1>=y0&&it.y0<=y1&&!CT.hidden.has(it.el)) set.add(it); }); }
  return [...set].sort((a,b)=>a.i-b.i); }
async function ctRaster(x,y,w,h,pw,ph,items){
  const s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="'+x+' '+y+' '+w+' '+h+'" width="'+pw+'" height="'+ph+'">'+CT.idx.head+items.map(it=>it.html).join('')+'</svg>';
  const url=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));
  // วาด SVG ลง canvas ครั้งเดียว แล้วแปลงเป็นรูป <img> (canvas หลายสิบแผ่นถูกส่งให้การ์ดจอใหม่ทุกเฟรม ทำให้ทั้งเมืองหน่วง)
  let c;
  try{ const im=new Image(); im.src=url; await im.decode(); c=document.createElement('canvas'); c.width=pw; c.height=ph; c.getContext('2d').drawImage(im,0,0,pw,ph); } finally{ URL.revokeObjectURL(url); }
  const blob=await new Promise(res=>c.toBlob(res,'image/png')); c.width=0; c.height=0;   // คืนหน่วยความจำของ canvas ทันที (กัน iOS Safari แท็บเด้ง)
  if(!blob) throw new Error('toBlob');
  const u=URL.createObjectURL(blob), img=new Image(); img.decoding='async'; img.draggable=false; img.alt=''; img.src=u; img._u=u;
  try{ await img.decode(); }catch(e){ URL.revokeObjectURL(u); throw e; }
  return img; }
function ctFree(c){ if(!c) return; if(c._u){ URL.revokeObjectURL(c._u); c._u=null; } if(c.tagName==='CANVAS'){ c.width=0; c.height=0; } else c.removeAttribute('src'); c.remove(); }
const ctPlace=(c,x,y,w,h,z)=>{ c.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;z-index:'+z+';pointer-events:none'; return c; };
/* เรียกหลังวาดเมืองใหม่ และหลังย้ายชิ้นที่ขยับไปชั้น #fxl แล้ว */
async function ctBuild(svg,fx){
  const g=++CT.gen; ctOff(true); CT.paused=false; if(/[?&]svg=1/.test(location.search)||!svg||!fx) return false;
  try{
    let box=fx.querySelector('#ctl'); if(!box){ box=document.createElement('div'); box.id='ctl'; box.style.cssText='position:absolute;left:0;top:0;width:'+CW+'px;height:'+CH+'px;pointer-events:none'; fx.prepend(box); }
    CT.box=box; CT.svg=svg; CT.idx=ctIndex(svg);
    const bw=Math.round(CW/16), bh=Math.round(CH/16), base=await ctRaster(0,0,CW,CH,bw,bh,CT.idx.items);
    if(g!==CT.gen) return false; box.appendChild(ctPlace(base,0,0,CW,CH,0)); CT.base=base;
    CT.on=true; CT.ready=true; svg.style.display='none'; svg.classList.add('ctdone');   // มีภาพรองพื้นทั้งประเทศแล้ว: ซ่อน SVG ตัวจริงด้วย display:none (ตัด 11,851 โหนดออกจาก style recalc/layout)
    ctDrawNow(); dispatchEvent(new Event('ct-ready')); return true;
  }catch(e){ console.warn('citytiles',e); ctOff(); return false; } }
/* ออกจากโหมดเมือง: พักการวาดแต่เก็บแผ่นภาพไว้ (กลับมาใช้ต่อได้ทันที) */
function ctSuspend(){ CT.paused=true; CT.queue=[]; clearTimeout(CT_DT); }
function ctResume(){ if(!CT.paused) return; CT.paused=false; if(CT.on) ctDrawNow(); }
function ctOff(keep){ CT.on=false; CT.ready=false; CT.paused=false; if(!keep) CT.gen++; CT.cache.forEach(t=>ctFree(t.c)); CT.cache.clear(); CT.queue=[]; if(CT.base){ ctFree(CT.base); CT.base=null; } if(CT.svg){ CT.svg.style.display=''; CT.svg.style.visibility=''; CT.svg.classList.remove('ctdone'); } }
function ctLevel(s){ const need=s*ctDpr()*.9; let L=CT_LV.findIndex(r=>r>=need); if(L<0) L=CT_LV.length-1; if(VPW<700) L=Math.max(1,Math.min(L,3));
  // กันสลับความคมไปมาตอนซูมค้างแถวรอยต่อระดับ (ต้นเหตุภาพกระพริบ): เปลี่ยนระดับเมื่อเลยรอยต่อไปชัดๆ เท่านั้น
  const c=CT.L; if(c!=null&&c>=0&&c<CT_LV.length){ if(L>c&&need<CT_LV[c]*1.2) L=c; else if(L<c&&L>=0&&need>CT_LV[L]*.8) L=c; }
  return L; }
let CT_DT=0, CT_DL=0, CT_LT=0;
function ctDraw(){ if(!CT.on||CT.paused) return; const now0=performance.now();
  if(now0-CT_DL<120){ clearTimeout(CT_DT); CT_DT=setTimeout(ctDraw,125-(now0-CT_DL)); return; }   // ระหว่างเลื่อน คำนวณแผ่นภาพไม่เกินทุก 120ms (+ครั้งสุดท้ายตอนหยุด)
  CT_DL=now0; ctDrawNow(); }
function ctDrawNow(){ if(!CT.on||CT.paused) return; const f=cityFit(), L=ctLevel(f.s), r=CT_LV[L], T=CT_P/r, m=T*.4;
  const x0=(-f.ox)/f.s-m, y0=(-f.oy)/f.s-m, x1=(VPW-f.ox)/f.s+m, y1=(VPH-f.oy)/f.s+m, now=performance.now();
  const need=[], cx=(x0+x1)/2, cy=(y0+y1)/2;
  for(let i=Math.max(0,Math.floor(x0/T));i<=Math.floor(Math.min(CW,x1)/T);i++) for(let j=Math.max(0,Math.floor(y0/T));j<=Math.floor(Math.min(CH,y1)/T);j++){ const k=L+':'+i+':'+j; if(!CT.cache.has(k)) need.push({k,L,i,j,d:Math.hypot((i+.5)*T-cx,(j+.5)*T-cy)}); }
  // กันภาพกระพริบตอนซูม/เลื่อน: แผ่นที่วาดไว้แล้วแต่คนละระดับซูม ยังโชว์ต่อจนกว่าแผ่นของระดับใหม่จะวาดครบ (แผ่นคมกว่าอยู่ชั้นบนอยู่แล้ว)
  const busy=need.length>0||CITY_PANNING;
  CT.cache.forEach(t=>{ const inView=t.x1>=x0&&t.x0<=x1&&t.y1>=y0&&t.y0<=y1, v=inView&&t.L>=L-2&&(t.L<=L+1||busy); if(v!==t.v){ t.v=v; t.c.style.display=v?'':'none'; } if(v) t.last=now; });
  if(L!==CT.L){ CT.L=L; CT_LT=performance.now(); }
  need.sort((a,b)=>a.d-b.d); CT.queue=need; ctPump();
  if(!need.length&&!CT.ready){ CT.ready=true; if(CT.svg){ CT.svg.style.display='none'; CT.svg.classList.add('ctdone'); } } }
async function ctPump(){ if(CT.busy) return; CT.busy=true; let did=0;
  try{ while(CT.on&&!CT.paused&&CT.queue.length){
      // พักวาดแผ่นใหม่ระหว่างลาก/ซูม (ใช้ภาพรองพื้นไปก่อน) และรอให้ระดับซูมนิ่ง 120ms ก่อนวาด
      while(CT.on&&!CT.paused&&(CITY_PANNING||performance.now()-CT_LT<120)) await new Promise(res=>setTimeout(res,90));
      if(!CT.on||CT.paused||!CT.queue.length) break;
      const q=CT.queue.shift(), g=CT.gen; if(CT.cache.has(q.k)) continue; const r=CT_LV[q.L], T=CT_P/r, x=q.i*T, y=q.j*T;
      let c; try{ c=await ctRaster(x,y,T,T,CT_P,CT_P,ctItemsIn(x,y,x+T,y+T)); }catch(e){ continue; } if(g!==CT.gen||!CT.on) break;
      CT.box.appendChild(ctPlace(c,x,y,T,T,1+q.L)); CT.cache.set(q.k,{c,L:q.L,x0:x,y0:y,x1:x+T,y1:y+T,v:true,last:performance.now()}); did++; ctEvict();
      await new Promise(res=>requestAnimationFrame(res)); } }
  finally{ CT.busy=false; }
  // วาดแผ่นใหม่ไปแล้ว: ตรวจซ้ำอีกครั้งเดียวว่าครบ/ซ่อนแผ่นต่างระดับ (ไม่วนเช็กทุก 250ms อีกต่อไป · หยุดลากเมื่อไรจะเรียก ctDraw เอง)
  if(did&&CT.on&&!CT.paused&&!CT.queue.length) setTimeout(()=>{ if(CT.on&&!CT.paused&&!CT.busy&&!CITY_PANNING) ctDrawNow(); },0); }
function ctEvict(){ const max=CT_MAX(); if(CT.cache.size<=max) return;
  let excess=CT.cache.size-max;
  const off=[...CT.cache.entries()].filter(([,t])=>!t.v).sort((a,b)=>(a[1].L===CT.L)-(b[1].L===CT.L)||a[1].last-b[1].last);
  for(const [k,t] of off){ if(excess<=0) break; ctFree(t.c); CT.cache.delete(k); excess--; }
  if(excess>0){ const stale=[...CT.cache.entries()].filter(([,t])=>t.L!==CT.L).sort((a,b)=>a[1].last-b[1].last);
    for(const [k,t] of stale){ if(excess<=0) break; ctFree(t.c); CT.cache.delete(k); excess--; } }
  if(excess>0){ const oldest=[...CT.cache.entries()].sort((a,b)=>a[1].last-b[1].last);
    for(const [k,t] of oldest){ if(excess<=0) break; ctFree(t.c); CT.cache.delete(k); excess--; } } }
function ctInvalidate(x0,y0,x1,y1){ if(!CT.on) return; [...CT.cache.entries()].forEach(([k,t])=>{ if(t.x1>=x0&&t.x0<=x1&&t.y1>=y0&&t.y0<=y1){ ctFree(t.c); CT.cache.delete(k); } }); ctDraw(); }
function ctHideEl(el,on){ if(!CT.idx) return; const it=CT.idx.items.find(x=>x.el===el); if(!it) return; if(on) CT.hidden.add(el); else CT.hidden.delete(el); ctInvalidate(it.x0,it.y0,it.x1,it.y1); }
function ctFrontOf(el){ if(!CT.idx) return []; const it=CT.idx.items.find(x=>x.el===el); if(!it) return []; return ctItemsIn(it.x0,it.y0,it.x1,it.y1).filter(x=>x.i>it.i&&x.y1>it.y1-40).map(x=>x.el); }
