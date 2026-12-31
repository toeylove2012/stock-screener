/* 📤 แชร์รูปตึก 9:16 · วาดตึกใหม่ลง canvas (ไม่จับหน้าจอ) แล้วส่งให้ share.js
   ความเป็นส่วนตัว: ไม่มีจำนวนเงิน จำนวนหุ้น หรือสัดส่วน · ห้องกว้างเท่ากันและเรียงตามตัวอักษร จึงเดาไม่ได้ว่าถือตัวไหนมากสุด · % พอร์ตโชว์เมื่อเจ้าของเลือกเท่านั้น */
(function(){
const K='#2b2350', W=936, MAX=24;
const FONT=()=>getComputedStyle(document.body).fontFamily||'sans-serif';
function img(svg,w,h,defs){ return new Promise(ok=>{ let s=String(svg); const t=s.match(/<svg[^>]*>/); if(!t){ ok(null); return; }
  let tag=t[0].replace(/\s(width|height|style|class)="[^"]*"/g,''); tag=tag.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+Math.round(w)+'" height="'+Math.round(h)+'"');
  s=tag.replace(/\sxmlns="[^"]*"(?=.*\sxmlns=")/,'')+(defs||'')+s.slice(s.indexOf(t[0])+t[0].length); const u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'})), i=new Image(); const end=v=>{ setTimeout(()=>URL.revokeObjectURL(u),0); ok(v); }; i.onload=()=>end(i); i.onerror=()=>end(null); i.src=u; }); }
const rr=(c,x,y,w,h,r)=>{ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
async function canvas(o){
  const T=TOWER, L=[...o.list].sort((a,b)=>a.t<b.t?-1:1).slice(0,MAX), n=L.length, U=n<=2?1:n<=10?2:n<=18?3:4, N=Math.ceil(n/U), H=1156;
  const ph=T.phase(), sk=T.SKY[ph], night=ph==='night', on=o.deco||[], fc=window.TWSHOP?TWSHOP.fac(on):['#fff','#aeb9e6','#cfd7f7','#ff5f7e'];
  const FH=Math.round(Math.min(n<=2?230:190,(H-330)/(N+1))), BW=n<=2?620:828, X=(W-BW)/2, G=86, BH=FH*(N+1), Y=H-G-BH, SH=56, IW=BW-SH;
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d');
  c.save(); rr(c,0,0,W,H,28); c.clip();
  const g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,sk[0]); g.addColorStop(1,sk[1]); c.fillStyle=g; c.fillRect(0,0,W,H);
  c.fillStyle=night?'#fff6c9':ph==='evening'?'#ffb14d':'#ffe066'; c.beginPath(); c.arc(W-110,110,44,0,7); c.fill();
  c.fillStyle='rgba(255,255,255,'+(night?.3:.9)+')'; [[90,150,1.5],[560,90,1.1]].forEach(q=>{ c.save(); c.translate(q[0],q[1]); c.scale(q[2],q[2]); c.fill(new Path2D('M12 38a12 12 0 0 1 2-24 18 18 0 0 1 34-6 15 15 0 0 1 22 12 9 9 0 0 1 1 18z')); c.restore(); });
  c.fillStyle=T.FAR[ph]; [70,110,86,140,96,60,124,80,150,100,72,118,90].forEach((h,i)=>c.fillRect(i*76,H-G-h*2.2,66,h*2.2));
  if(on.includes('balloon')){ const b=await img(TWART.deco('balloon'),110,150); if(b){ const k=Math.min(110/b.width,150/b.height); c.drawImage(b,300,30,b.width*k,b.height*k); } }
  /* พื้น */ c.fillStyle='#8a86a8'; c.fillRect(0,H-G,W,18); c.fillStyle='#6d6994'; c.fillRect(0,H-G+18,W,40); c.fillStyle='#6fcf7f'; c.fillRect(0,H-G+58,W,G); c.fillStyle='#ffe27a'; for(let x=10;x<W;x+=56) c.fillRect(x,H-G+36,28,5);
  /* ดาดฟ้า ป้าย ตัวตึก */
  const rf=await img(TWART.roof(BW,on),BW,110); if(rf) c.drawImage(rf,X,Y-108,BW,110);
  c.fillStyle=K; rr(c,X-14,Y-14,BW+28,BH+18,16); c.fill(); c.fillStyle=fc[0]; rr(c,X-10,Y-10,BW+20,BH+12,13); c.fill(); c.fillStyle=K; c.fillRect(X-4,Y-4,BW+8,BH+6);
  c.font='800 30px '+FONT(); c.textAlign='center'; c.textBaseline='middle'; const nm=o.sim?'ตึกเงินปลอม':'ตึกของฉัน', sw=c.measureText(nm).width+56; c.fillStyle=K; c.fillRect(W/2-sw/2+30,Y-40,6,34); c.fillRect(W/2+sw/2-36,Y-40,6,34); rr(c,W/2-sw/2,Y-100,sw,66,16); c.fill(); c.fillStyle=fc[3]; rr(c,W/2-sw/2+4,Y-96,sw-8,56,12); c.fill(); c.fillStyle='#fff'; c.fillText(nm,W/2,Y-67);
  const defs=TWART.SKYDEF(sk[0],sk[1]).replace(/^<svg[^>]*>|<\/svg>$/g,''), k=FH/150, cs=Math.min(FH*.62,130);
  const shaft=(y,no)=>{ const q=c.createLinearGradient(X,0,X+SH,0); q.addColorStop(0,fc[1]); q.addColorStop(.45,fc[2]); q.addColorStop(1,fc[1]); c.fillStyle=q; c.fillRect(X,y,SH,FH); c.fillStyle=K; rr(c,X+13,y+10,30,26,7); c.fill(); c.fillStyle='#ffd34d'; c.font='800 18px '+FONT(); c.fillText(no,X+28,y+24); };
  const who=async(d,x,base)=>{ const s=typeof charSVG==='function'?charSVG(d):''; const i=await img(s,cs,cs*1.15); if(i) c.drawImage(i,x-cs/2,base-cs*1.15,cs,cs*1.15); };
  for(let f=0;f<N;f++){ const R=L.slice(f*U,f*U+U), y=Y+f*FH, w=IW/R.length; shaft(y,N-f+1);
    for(let j=0;j<R.length;j++){ const d=R[j], S=T.SEC[d.sec]||T.DEF, x=X+SH+j*w, q=d.chg, m=typeof q==='number'&&isFinite(q);
      const i=await img(TWART.room(d,w/k,S,{mood:m&&q>=2?'up':m&&q<=-2?'dn':'',sky:sk,night,dc:o.rm&&o.rm[d.t]}),w,FH,defs); if(i) c.drawImage(i,x,y,w,FH);
      if(j){ c.fillStyle=K; c.fillRect(x-2,y,4,FH*.45); }
      await who(d,x+w*(w>260?.56:.5),y+FH*.95);
      c.font='800 21px '+FONT(); c.textAlign='left'; const a=d.t, b=m?(q>=0?'+':'−')+Math.abs(q).toFixed(1)+'%':'', wa=c.measureText(a).width, wb=b?c.measureText(b).width+9:0; c.fillStyle=K; rr(c,x+9,y+9,wa+wb+26,38,11); c.fill(); c.fillStyle='#fff'; rr(c,x+12,y+12,wa+wb+20,32,9); c.fill(); c.fillStyle=K; c.fillText(a,x+22,y+29); if(b){ c.fillStyle=q>=0?'#17794a':'#b42318'; c.fillText(b,x+22+wa+9,y+29); } c.textAlign='center'; }
    c.fillStyle=K; c.fillRect(X,y+FH-5,BW,5); }
  const ly=Y+N*FH, xm=typeof THEME!=='undefined'&&THEME&&/christmas|newyear/.test(THEME.k), lb=await img(TWART.lobby(BW/k,xm,SH/k),BW,FH,defs); if(lb) c.drawImage(lb,X,ly,BW,FH); shaft(ly,1);
  const pets=on.filter(p=>/^(cat|dog|penguin)$/.test(p)); for(let i=0;i<pets.length;i++){ const s=cs*.62, p=await img(TWART.deco(pets[i]),s,s); if(p) c.drawImage(p,X+SH+BW*(.36+i*.13),ly+FH*.95-s,s,s); }
  c.restore(); return cv; }
const pct=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(2)+'%';
function open(o){ let day=false, cv=null, go=0; const has=typeof o.day==='number'&&isFinite(o.day), n=o.list.length;
  o.box.innerHTML='<div class="glass pop tshr" role="document"><h2>📤 แชร์รูปตึก</h2><div class="tsp" id="tsp"><span>กำลังวาดตึก…</span></div>'+(has?'<label><input type="checkbox" id="tsd"> โชว์ % พอร์ตวันนี้</label>':'')+'<p>ในรูปเห็นว่ามีหุ้นตัวไหนบ้าง แต่ไม่มีจำนวนเงิน จำนวนหุ้น หรือสัดส่วน</p><div class="acts"><button type="button" class="btn" id="tsg" disabled><i>📤</i>แชร์ หรือบันทึกรูป</button><button type="button" class="btn alt" id="tsx"><i>✕</i>ปิด</button></div></div>'; o.show();
  const opt=()=>({canvas:cv,title:o.sim?'ตึกเงินปลอมของฉัน':'ตึกหุ้นของฉัน',sub:'ลูกบ้าน '+n+' ตัว'+(o.sim?' · พอร์ตซ้อม':''),badge:day&&has?{t:'วันนี้ '+pct(o.day),up:o.day>=0}:null,cap:'หุ้นที่ถือ ย้ายมาอยู่ในตึกเดียวกัน',bg:['#2a2f6b','#6b4bd0'],boxH:day&&has?1140:1180,name:'my-stock-tower'});
  const q=s=>o.box.querySelector(s), draw=async()=>{ const id=++go; try{ if(!cv) cv=await canvas(o); const c=await window.shareRender(opt()); if(id!==go||!q('#tsp')) return; c.style.cssText='width:100%;height:auto;display:block'; c.setAttribute('role','img'); c.setAttribute('aria-label','ตัวอย่างรูปตึก'); q('#tsp').replaceChildren(c); q('#tsg').disabled=false; }catch(e){ if(q('#tsp')) q('#tsp').textContent='วาดรูปไม่สำเร็จ ลองใหม่อีกครั้ง'; } };
  if(q('#tsd')) q('#tsd').onchange=e=>{ day=e.target.checked; draw(); };
  q('#tsx').onclick=o.close; q('#tsg').onclick=()=>{ window.track&&track('tower-share'); shareImg(opt()); }; draw(); }
const st=document.createElement('style'); st.textContent='.tshr{text-align:center}.tshr h2{margin:0 0 10px;font-size:19px}.tshr .tsp{width:min(236px,58vw);aspect-ratio:9/16;margin:0 auto 10px;border-radius:14px;overflow:hidden;background:#e9e8f8;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--sv-muted)}.tshr label{display:inline-flex;align-items:center;gap:9px;min-height:44px;font-size:15px;font-weight:700;cursor:pointer}.tshr label input{width:20px;height:20px}.tshr p{font-size:14px;line-height:1.5;color:var(--sv-muted);margin:0 0 12px}'; document.head.appendChild(st);
window.TWSHARE={open,canvas};
})();
