/* 📤 แชร์รูปแนวตั้ง 9:16 (1080×1920) สำหรับไอจีสตอรี่ / TikTok
   วาดภาพ SVG ที่อยู่บนจอจริง (มีม/มาสคอต) ลง canvas พร้อมฝังสไตล์ที่คำนวณแล้ว → ได้สีหน้า/ท่าทางตรงกับที่เห็น
   ทุกรูปมีลายน้ำ "ข้อมูลจริง ไม่ใช่คำแนะนำการลงทุน • หมู่บ้านหุ้น" เสมอ
   ไม่มีไลบรารีเพิ่ม · GIF จากเว็บอื่นวาดไม่ได้ (เบราว์เซอร์ห้าม) จึงใช้เฉพาะภาพของเราเอง */
(function(){
const W=1080, H=1920, MARK='ข้อมูลจริง ไม่ใช่คำแนะนำการลงทุน • หมู่บ้านหุ้น';
const PROPS=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-linecap','stroke-linejoin','stroke-dasharray','opacity','display','visibility',
  'transform','transform-origin','transform-box','font-size','font-weight','font-family','text-anchor','dominant-baseline','paint-order','filter','mix-blend-mode'];
const FONT=()=>{ try{ return getComputedStyle(document.body).fontFamily||'sans-serif'; }catch(e){ return 'sans-serif'; } };

/* คัดลอก SVG พร้อมสไตล์ที่คำนวณแล้ว (CSS ภายนอกไม่ติดไปกับรูป SVG ที่วาดลง canvas) */
function inlineSVG(svg, w, h){
  const cl=svg.cloneNode(true), A=[svg,...svg.querySelectorAll('*')], B=[cl,...cl.querySelectorAll('*')];
  for(let i=0;i<A.length;i++){ const cs=getComputedStyle(A[i]); let st='';
    for(const p of PROPS){ const v=cs.getPropertyValue(p); if(v) st+=p+':'+v+';'; }
    st+='animation:none;transition:none;'; B[i].setAttribute('style',st); B[i].removeAttribute('class'); }
  cl.setAttribute('xmlns','http://www.w3.org/2000/svg'); cl.setAttribute('width',w); cl.setAttribute('height',h);
  return new XMLSerializer().serializeToString(cl); }
const loadImg=src=>new Promise((ok,no)=>{ const im=new Image(); im.decoding='async'; im.onload=()=>ok(im); im.onerror=no; im.src=src; });
async function drawSVG(ctx, svg, x, y, w, h){
  try{ const url=URL.createObjectURL(new Blob([inlineSVG(svg,w,h)],{type:'image/svg+xml'})); const im=await loadImg(url); ctx.drawImage(im,x,y,w,h); URL.revokeObjectURL(url); }catch(e){} }

/* วาดฉากที่อยู่บนจอ (ทุก SVG/รูปพื้นหลังในกล่อง) ลงพื้นที่ box ของ canvas ตามตำแหน่งจริง */
async function drawScene(ctx, el, box){
  const R=el.getBoundingClientRect(); if(!R.width||!R.height) return; const k=Math.min(box.w/R.width, box.h/R.height);
  const ox=box.x+(box.w-R.width*k)/2, oy=box.y+(box.h-R.height*k)/2;
  ctx.save(); ctx.beginPath(); roundRect(ctx,box.x,box.y,box.w,box.h,36); ctx.clip();
  const items=[...el.querySelectorAll('svg, img')].filter(n=>n.tagName.toLowerCase()==='img'||!n.parentElement.closest('svg'));
  for(const n of items){ const r=n.getBoundingClientRect(); if(!r.width||!r.height) continue; const cs=getComputedStyle(n); if(cs.display==='none'||cs.visibility==='hidden') continue;
    const x=ox+(r.left-R.left)*k, y=oy+(r.top-R.top)*k, w=r.width*k, h=r.height*k;
    if(n.tagName.toLowerCase()==='img'){ if(/^https?:/.test(n.src)&&new URL(n.src).origin!==location.origin) continue; try{ ctx.drawImage(n,x,y,w,h); }catch(e){} }
    else await drawSVG(ctx,n,x,y,w,h); }
  ctx.restore(); }
function roundRect(c,x,y,w,h,r){ c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
/* ตัดบรรทัดภาษาไทย (ไม่มีเว้นวรรค) ด้วยตัวตัดคำของเบราว์เซอร์ */
function wrap(ctx, text, maxW){ const seg=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('th',{granularity:'word'}).segment(text)].map(s=>s.segment):[...text];
  const L=[]; let cur=''; for(const s of seg){ if(ctx.measureText(cur+s).width>maxW&&cur){ L.push(cur.trim()); cur=s.trimStart(); } else cur+=s; } if(cur.trim()) L.push(cur.trim()); return L; }
function text(ctx, t, x, y, o){ o=o||{}; ctx.font=(o.w||700)+' '+(o.s||48)+'px '+FONT(); ctx.textAlign=o.a||'center'; ctx.textBaseline='alphabetic';
  const L=wrap(ctx,String(t||''),o.max||W-140).slice(0,o.lines||3); L.forEach((l,i)=>{ const yy=y+i*(o.s||48)*1.3; if(o.stroke){ ctx.lineWidth=o.stroke; ctx.strokeStyle='#000'; ctx.lineJoin='round'; ctx.strokeText(l,x,yy); } ctx.fillStyle=o.c||'#fff'; ctx.fillText(l,x,yy); }); return y+L.length*(o.s||48)*1.3; }
const strip=t=>String(t||'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').trim();

/* o = {scene:Element, title, sub, badge:{t,up}, top, bot, cap, lines:[...], bg:[c1,c2], name} */
async function render(o){
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d');
  const g=c.createLinearGradient(0,0,W,H); g.addColorStop(0,(o.bg&&o.bg[0])||'#1b1f3a'); g.addColorStop(1,(o.bg&&o.bg[1])||'#4a2f7a'); c.fillStyle=g; c.fillRect(0,0,W,H);
  c.globalAlpha=.08; for(let i=0;i<40;i++){ c.fillStyle='#fff'; c.beginPath(); c.arc((i*277)%W,(i*613)%H,3+(i%4)*2,0,7); c.fill(); } c.globalAlpha=1;
  text(c,'🏙️ หมู่บ้านหุ้น',W/2,110,{s:40,w:800,c:'#ffd86b'});
  let y=text(c,strip(o.title),W/2,190,{s:58,w:900,lines:2});
  if(o.sub) y=text(c,strip(o.sub),W/2,y-10,{s:36,w:600,c:'#cfd6ff',lines:1});
  if(o.badge&&o.badge.t){ c.font='900 54px '+FONT(); const bw=c.measureText(o.badge.t).width+70, bx=(W-bw)/2, by=y+4; c.fillStyle=o.badge.up?'#16a34a':'#dc2626'; c.beginPath(); roundRect(c,bx,by,bw,84,42); c.fill(); text(c,o.badge.t,W/2,by+60,{s:54,w:900}); y=by+100; }
  const box={x:60,y:Math.max(y+10,400),w:W-120,h:o.boxH||1180};
  c.fillStyle='rgba(255,255,255,.08)'; c.beginPath(); roundRect(c,box.x,box.y,box.w,box.h,36); c.fill();
  if(o.scene) await drawScene(c,o.scene,box);
  if(o.canvas){ const C=o.canvas, k=Math.min((box.w-24)/C.width,(box.h-24)/C.height); c.drawImage(C,box.x+(box.w-C.width*k)/2,box.y+(box.h-C.height*k)/2,C.width*k,C.height*k); }
  if(o.top) text(c,strip(o.top),W/2,box.y+110,{s:64,w:900,stroke:12,lines:2,max:box.w-60});
  if(o.bot) text(c,strip(o.bot),W/2,box.y+box.h-70,{s:58,w:900,stroke:12,lines:2,max:box.w-60});
  let cy=box.y+box.h+80;
  (o.lines||[]).forEach(l=>{ cy=text(c,strip(l),W/2,cy,{s:44,w:800,lines:2})+6; });
  if(o.cap) cy=text(c,strip(o.cap),W/2,cy,{s:40,w:600,c:'#e6e9ff',lines:2});
  c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(0,H-120,W,120);
  text(c,MARK,W/2,H-62,{s:34,w:700,c:'#fff',lines:1}); text(c,location.host||'หมู่บ้านหุ้น',W/2,H-20,{s:24,w:500,c:'#b9c0e0',lines:1});
  return cv; }

let busy=false;
window.shareImg=async function(o){ if(busy) return; busy=true; const tip=toast('⏳ กำลังทำรูป…');
  try{ const cv=await render(o), blob=await new Promise(r=>cv.toBlob(r,'image/png')); if(!blob) throw new Error('blob');
    const name=(o.name||'stock-village')+'.png', file=new File([blob],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file],title:'หมู่บ้านหุ้น'}); } catch(e){ if(e&&e.name!=='AbortError') download(blob,name); } }
    else download(blob,name);
    window.SHARE_LAST=cv; }
  catch(e){ toast('ทำรูปไม่สำเร็จ ลองใหม่อีกครั้ง'); }
  finally{ busy=false; tip.remove(); } };
function download(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500); toast('📥 บันทึกรูปแล้ว'); }
function toast(t){ const e=document.createElement('div'); e.className='shtoast'; e.textContent=t; document.body.appendChild(e); setTimeout(()=>e.remove(),2600); return e; }
window.shareRender=render;   // ใช้ทดสอบ
})();
