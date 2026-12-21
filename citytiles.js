/* ทำให้เลื่อน/ซูมแผนที่เมืองลื่น: แปลงภาพแผนที่ (SVG ลายเส้นเดิม) เป็นแผ่นภาพเล็กๆ ขนาด 512px
   แผ่นภาพวางอยู่ใน "กล่องเดียวกัน" กับชั้นแอนิเมชันของเมือง (#fxl) ใช้พิกัดและการเลื่อนชุดเดียวกับ SVG ทุกประการ
   การกดตึก/ชี้ตึก ยังคำนวณจาก SVG ตัวจริงเหมือนเดิม (แค่ซ่อนไม่ให้เบราว์เซอร์วาด) จึงจิ้มตรงเหมือนเดิม
   - วาดเฉพาะแผ่นที่อยู่ในจอ ทีละแผ่นต่อเฟรม · ซูมไกล/ใกล้ ใช้ความคมคนละระดับ · มีภาพทั้งประเทศรองพื้น
   - ถ้ามีปัญหาใดๆ จะกลับไปใช้ SVG แบบเดิมเองทันที · ปิดได้ด้วย ?svg=1 */
const CT={on:false,paused:false,cache:new Map(),queue:[],busy:false,gen:0,hidden:new Set()};
const CT_P=512, CT_LV=[.125,.25,.5,1,2], CT_B=1024;
const ctP=()=>VPW<700?384:CT_P;
const CT_MAX=()=>VPW<700?48:80;
/* ความละเอียดจอ: อ่าน devicePixelRatio ตอนโหลด/เปลี่ยนขนาดจอเท่านั้น · เพดาน 2 (โหมดประหยัด 1.5) */
let CT_DPR=devicePixelRatio||1; addEventListener('resize',()=>{ CT_DPR=devicePixelRatio||1; });
const ctDpr=()=>Math.min(CT_DPR,window.LITE?1.5:2);
/* คำนวณกรอบ bounding box ของ SVG element ด้วย pure JS (ไม่ต้องเรียก getBBox() → ไม่บังคับ SVG Layout 250ms บน #citysvg!) */
const _svgMul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
function svgParseTf(str){ let M=[1,0,0,1,0,0]; if(!str) return M;
  const re=/([a-zA-Z]+)\s*\(([^)]*)\)/g; let m;
  while((m=re.exec(str))){ const fn=m[1], v=m[2].trim().split(/[\s,]+/).map(Number); let B=null;
    if(fn==='translate') B=[1,0,0,1,v[0]||0,v[1]||0];
    else if(fn==='scale') B=[v[0],0,0,v.length>1?v[1]:v[0],0,0];
    else if(fn==='rotate'){ const a=(v[0]||0)*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
      B=v.length>=3?_svgMul([1,0,0,1,v[1],v[2]],_svgMul([c,s,-s,c,0,0],[1,0,0,1,-v[1],-v[2]])):[c,s,-s,c,0,0]; }
    else if(fn==='skewY') B=[1,Math.tan((v[0]||0)*Math.PI/180),0,1,0,0];
    else if(fn==='skewX') B=[1,0,Math.tan((v[0]||0)*Math.PI/180),1,0,0];
    else if(fn==='matrix'&&v.length>=6) B=v.slice(0,6);
    if(B) M=_svgMul(M,B); }
  return M; }
function svgMatrixOf(el,stop){ let M=[1,0,0,1,0,0];
  for(let e=el;e&&e!==stop;e=e.parentNode){ const t=e.getAttribute&&e.getAttribute('transform'); if(t) M=_svgMul(svgParseTf(t),M); }
  return {a:M[0],b:M[1],c:M[2],d:M[3],e:M[4],f:M[5]}; }
function svgGeomBBox(root,applySelfTf){
  const dbb=root.getAttribute&&root.getAttribute('data-bb');
  if(dbb){ const v=dbb.split(',').map(Number); if(v.length===4&&isFinite(v[0])) return {x:v[0],y:v[1],width:v[2]-v[0],height:v[3]-v[1]}; }
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  const pt=(M,x,y)=>{ const tx=M[0]*x+M[2]*y+M[4], ty=M[1]*x+M[3]*y+M[5]; if(tx<x0)x0=tx; if(tx>x1)x1=tx; if(ty<y0)y0=ty; if(ty>y1)y1=ty; };
  const box=(M,ax,ay,bx,by)=>{ pt(M,ax,ay); pt(M,bx,ay); pt(M,ax,by); pt(M,bx,by); };
  const pathBB=(M,d)=>{ if(!d) return; const toks=d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi); if(!toks) return;
    let i=0, cmd='', cx=0, cy=0, sx=0, sy=0; const num=()=>+toks[i++];
    while(i<toks.length){
      if(/^[a-zA-Z]$/.test(toks[i])) cmd=toks[i++];
      if(cmd==='Z'||cmd==='z'){ cx=sx; cy=sy; continue; }
      if(cmd==='M'||cmd==='m'){ const x=num(), y=num(); cx=cmd==='m'?cx+x:x; cy=cmd==='m'?cy+y:y; sx=cx; sy=cy; pt(M,cx,cy); cmd=cmd==='m'?'l':'L'; }
      else if(cmd==='L'||cmd==='l'){ const x=num(), y=num(); cx=cmd==='l'?cx+x:x; cy=cmd==='l'?cy+y:y; pt(M,cx,cy); }
      else if(cmd==='H'||cmd==='h'){ const x=num(); cx=cmd==='h'?cx+x:x; pt(M,cx,cy); }
      else if(cmd==='V'||cmd==='v'){ const y=num(); cy=cmd==='v'?cy+y:y; pt(M,cx,cy); }
      else if(cmd==='Q'||cmd==='q'){ const x1p=num(),y1p=num(),x2p=num(),y2p=num(); const rel=cmd==='q'; pt(M,rel?cx+x1p:x1p,rel?cy+y1p:y1p); cx=rel?cx+x2p:x2p; cy=rel?cy+y2p:y2p; pt(M,cx,cy); }
      else if(cmd==='T'||cmd==='t'){ const x=num(),y=num(); cx=cmd==='t'?cx+x:x; cy=cmd==='t'?cy+y:y; pt(M,cx,cy); }
      else if(cmd==='C'||cmd==='c'){ const a1=num(),b1=num(),a2=num(),b2=num(),a3=num(),b3=num(); const rel=cmd==='c'; pt(M,rel?cx+a1:a1,rel?cy+b1:b1); pt(M,rel?cx+a2:a2,rel?cy+b2:b2); cx=rel?cx+a3:a3; cy=rel?cy+b3:b3; pt(M,cx,cy); }
      else if(cmd==='S'||cmd==='s'){ const a2=num(),b2=num(),a3=num(),b3=num(); const rel=cmd==='s'; pt(M,rel?cx+a2:a2,rel?cy+b2:b2); cx=rel?cx+a3:a3; cy=rel?cy+b3:b3; pt(M,cx,cy); }
      else if(cmd==='A'||cmd==='a'){ const rx=Math.abs(num()),ry=Math.abs(num()); num(); num(); num(); const ex=num(),ey=num(); const nx=cmd==='a'?cx+ex:ex, ny=cmd==='a'?cy+ey:ey;
        const mx=(cx+nx)/2, my=(cy+ny)/2; box(M,mx-rx,my-ry,mx+rx,my+ry); pt(M,nx,ny); cx=nx; cy=ny; }
      else i++; } };
  const walk=(el,M,isRoot)=>{
    const tag=(el.tagName||'').toLowerCase(); if(tag==='defs'||tag==='style') return;
    if(!isRoot||applySelfTf){ const t=el.getAttribute('transform'); if(t) M=_svgMul(M,svgParseTf(t)); }
    if(tag==='path') pathBB(M,el.getAttribute('d'));
    else if(tag==='rect'){ const x=+(el.getAttribute('x')||0), y=+(el.getAttribute('y')||0), w=+(el.getAttribute('width')||0), h=+(el.getAttribute('height')||0); if(w||h) box(M,x,y,x+w,y+h); }
    else if(tag==='circle'){ const cx=+(el.getAttribute('cx')||0), cy=+(el.getAttribute('cy')||0), r=+(el.getAttribute('r')||0); if(r) box(M,cx-r,cy-r,cx+r,cy+r); }
    else if(tag==='ellipse'){ const cx=+(el.getAttribute('cx')||0), cy=+(el.getAttribute('cy')||0), rx=+(el.getAttribute('rx')||0), ry=+(el.getAttribute('ry')||0); if(rx||ry) box(M,cx-rx,cy-ry,cx+rx,cy+ry); }
    else if(tag==='text'){ const x=+(el.getAttribute('x')||0), y=+(el.getAttribute('y')||0), fs=+(el.getAttribute('font-size')||16), len=(el.textContent||'').length||2; box(M,x-len*fs*.35,y-fs,x+len*fs*.35,y+fs*.25); }
    else { const ch=el.children; for(let i=0;i<ch.length;i++) walk(ch[i],M,false); } };
  walk(root,[1,0,0,1,0,0],true);
  return x1>=x0&&y1>=y0?{x:x0,y:y0,width:x1-x0,height:y1-y0}:null; }
async function ctIndex(svg,g){ const head=[], items=[], buckets=new Map(), ch=[...svg.children];
  let t0=performance.now();
  for(let i=0;i<ch.length;i++){
    if(i&&i%10===0&&performance.now()-t0>4){ await new Promise(r=>setTimeout(r,0)); if(g!==CT.gen) return null; t0=performance.now(); }
    const el=ch[i], tag=el.tagName.toLowerCase(); if(tag==='defs'||tag==='style'){ head.push(el.outerHTML); continue; }
    const b=svgGeomBBox(el,true); if(!b||(!b.width&&!b.height)) continue;
    const x0=b.x-14, y0=b.y-14, x1=b.x+b.width+14, y1=b.y+b.height+14;
    const it={i,el,html:el.outerHTML,x0,y0,x1,y1}; items.push(it);
    for(let bx=Math.floor(x0/CT_B);bx<=Math.floor(x1/CT_B);bx++) for(let by=Math.floor(y0/CT_B);by<=Math.floor(y1/CT_B);by++){ const k=bx+','+by; let a=buckets.get(k); if(!a) buckets.set(k,a=[]); a.push(it); } }
  return {head:head.join(''),items,buckets}; }
function ctItemsIn(x0,y0,x1,y1){ const I=CT.idx, set=new Set();
  for(let bx=Math.floor(x0/CT_B);bx<=Math.floor(x1/CT_B);bx++) for(let by=Math.floor(y0/CT_B);by<=Math.floor(y1/CT_B);by++){ const a=I.buckets.get(bx+','+by); if(a) a.forEach(it=>{ if(it.x1>=x0&&it.x0<=x1&&it.y1>=y0&&it.y0<=y1&&!CT.hidden.has(it.el)) set.add(it); }); }
  return [...set].sort((a,b)=>a.i-b.i); }
let CT_FMT='image/webp';
async function ctRaster(x,y,w,h,pw,ph,items){
  const s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="'+x+' '+y+' '+w+' '+h+'" width="'+pw+'" height="'+ph+'">'+CT.idx.head+items.map(it=>it.html).join('')+'</svg>';
  const url=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));
  // วาด SVG ลง canvas ครั้งเดียว แล้วแปลงเป็นรูป <img> (WebP เร็วกว่า PNG 3-5 เท่า พร้อม fallback PNG อัตโนมัติ)
  let c;
  try{ const im=new Image(); im.src=url; await im.decode();
    await new Promise(res=>setTimeout(res,0));   // แยก drawImage+toBlob ออกจาก task ของ im.decode() (กัน Long Task > 150ms บนมือถือ)
    c=document.createElement('canvas'); c.width=pw; c.height=ph; c.getContext('2d').drawImage(im,0,0,pw,ph); } finally{ URL.revokeObjectURL(url); }
  if(VPW<700) await new Promise(res=>setTimeout(res,0));
  let blob=await new Promise(res=>c.toBlob(res,CT_FMT,CT_FMT==='image/webp'?(VPW<700?.85:.9):undefined));
  if(!blob||blob.type!==CT_FMT){ CT_FMT='image/png'; blob=await new Promise(res=>c.toBlob(res,'image/png')); }
  c.width=0; c.height=0;   // คืนหน่วยความจำของ canvas ทันที (กัน iOS Safari แท็บเด้ง)
  if(!blob) throw new Error('toBlob');
  const u=URL.createObjectURL(blob), img=new Image(); img.decoding='async'; img.draggable=false; img.alt=''; img.src=u; img._u=u;
  try{ await img.decode(); }catch(e){ URL.revokeObjectURL(u); throw e; }
  return img; }
function ctFree(c){ if(!c) return; if(c._u){ URL.revokeObjectURL(c._u); c._u=null; } if(c.tagName==='CANVAS'){ c.width=0; c.height=0; } else c.removeAttribute('src'); c.remove(); }
const ctPlace=(c,x,y,w,h,z)=>{ c.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;z-index:'+z+';pointer-events:none'; return c; };
/* เรียกหลังวาดเมืองใหม่ และหลังย้ายชิ้นที่ขยับไปชั้น #fxl แล้ว */
async function ctBuild(svg,fx){
  const g=++CT.gen; ctOff(true); CT.paused=false; if(/[?&]svg=1/.test(location.search)||!svg||!fx){ if(svg){ svg.style.display=''; svg.style.visibility=''; } return false; }
  try{
    let box=fx.querySelector('#ctl'); if(!box){ box=document.createElement('div'); box.id='ctl'; box.style.cssText='position:absolute;left:0;top:0;width:'+CW+'px;height:'+CH+'px;pointer-events:none'; fx.prepend(box); }
    CT.box=box; CT.svg=svg; CT.idx=await ctIndex(svg,g);
    if(!CT.idx||g!==CT.gen) return false;
    const div=VPW<700?24:16, bw=Math.round(CW/div), bh=Math.round(CH/div);
    // ภาพรองพื้นทั้งประเทศ (ย่อ 1/16-1/24): ใส่เฉพาะภูมิประเทศ/ถนน/บล็อกเมือง (ข้าม <text>/<g> เพื่อให้ถอดรหัสไว ~15ms) ส่วนตึก/ป้าย/ต้นไม้วาดคมบนแผ่น 512px ทับทันที
    const baseItems=CT.idx.items.filter(it=>{ const tg=it.el.tagName.toLowerCase(); return !it.el.classList.contains('pl')&&tg!=='g'&&tg!=='text'&&it.html.length<5000&&(it.x1-it.x0>=500||it.y1-it.y0>=500); });
    const base=await ctRaster(0,0,CW,CH,bw,bh,baseItems.length?baseItems:CT.idx.items);
    if(g!==CT.gen) return false; box.appendChild(ctPlace(base,0,0,CW,CH,0)); CT.base=base;
    CT.on=true; CT.ready=true; svg.style.display='none'; svg.style.visibility=''; svg.classList.add('ctdone');   // มีภาพรองพื้นทั้งประเทศแล้ว: ซ่อน SVG ตัวจริงด้วย display:none (ตัดโหนดทั้งหมดออกจาก style recalc/layout)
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
function ctDrawNow(){ if(!CT.on||CT.paused) return; const f=cityFit(), L=ctLevel(f.s), r=CT_LV[L], T=ctP()/r, m=T*.25;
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
      // พักวาดแผ่นใหม่ระหว่างลาก/ซูม/บินเมฆ 3D/เปิดมือถือเต็มจอ (ไม่แข่งเฟรมกับแอนิเมชันหรือฟีด)
      while(CT.on&&!CT.paused&&(CITY_PANNING||(typeof FX3D!=='undefined'&&FX3D.flying)||document.body.classList.contains('phopen')||performance.now()-CT_LT<120)) await new Promise(res=>setTimeout(res,110));
      if(!CT.on||CT.paused||!CT.queue.length) break;
      const q=CT.queue.shift(), g=CT.gen; if(CT.cache.has(q.k)) continue; const r=CT_LV[q.L], P2=ctP(), T=P2/r, x=q.i*T, y=q.j*T;
      let c; try{ c=await ctRaster(x,y,T,T,P2,P2,ctItemsIn(x,y,x+T,y+T)); }catch(e){ continue; } if(g!==CT.gen||!CT.on) break;
      CT.box.appendChild(ctPlace(c,x,y,T,T,1+q.L)); CT.cache.set(q.k,{c,L:q.L,x0:x,y0:y,x1:x+T,y1:y+T,v:true,last:performance.now()}); did++; ctEvict();
      await new Promise(res=>setTimeout(()=>requestAnimationFrame(res),VPW<700?48:0)); } }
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
