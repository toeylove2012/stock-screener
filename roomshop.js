/* roomshop.js — 🛋️ แต่งห้องของลูกบ้านทีละตัว: ลองดูในห้องก่อน แล้วค่อยซื้อด้วยเหรียญในเกม
   เก็บใน twDeco.rm = {TICKER:{own:[...],wp,s,neon}} (ซิงก์ไปกับ twDeco) · ภาพของแต่งมาจาก coart.js */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const WP={sky:'ฟ้าใส',mint:'มินต์',peach:'พีช',grape:'องุ่น',lemon:'เลมอน',night:'กลางคืน'}, PRICE={s:60,neon:45,wp:30};
const css=()=>{ if(document.getElementById('rscss')) return; const s=document.createElement('style'); s.id='rscss'; s.textContent=`
#modal .pop.rs{background:var(--sv-surface);width:min(560px,100%);max-width:560px;box-sizing:border-box;padding:14px 16px 0;text-align:left;max-height:90vh;overflow-y:auto}
.rs .rh{display:flex;align-items:center;gap:8px;margin-bottom:10px}.rs h2{margin:0;font-size:19px;flex:1}.rs .co{font-size:16px;font-weight:800;background:#fff6d6;color:#2b2350;border-radius:999px;padding:8px 13px}
.rs .rv{position:relative;border:3px solid #2b2350;border-radius:16px;overflow:hidden;aspect-ratio:178/150;max-height:38vh;width:100%;background:#cfe9ff}.rs .rv>svg{position:absolute;inset:0;width:100%;height:100%}.rs .rv .me{position:absolute;right:2%;bottom:2%;width:23%}.rs .rv .me svg{width:100%;height:auto;display:block}
.rs .rn{display:flex;gap:8px;margin-top:10px}.rs .rn button{flex:1;min-height:44px;border:2px solid var(--sv-line);border-radius:12px;background:#fff;color:#2b2350;font:inherit;font-weight:700;cursor:pointer}.rs .rn b{flex:2;text-align:center;align-self:center;font-size:15px}
.rs h3{margin:14px 0 6px;font-size:15px}.rs p{margin:8px 0 0;font-size:14px;line-height:1.5;color:var(--sv-muted)}
.rs .rg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.rs .rg button{position:relative;font:inherit;color:#2b2350;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;border:2px solid var(--sv-line);border-radius:14px;background:#fff;padding:9px 5px;min-height:112px;min-width:0}.rs .rg svg{width:100%;height:58px}.rs .rg b{font-size:14px;line-height:1.3}.rs .rg small{font-size:13px;font-weight:700;color:#5b5778}.rs .rg i{display:block;width:52px;height:46px;border-radius:12px;border:2.5px solid #2b2350}
.rs .rg button.try{border-color:#ffb800;background:#fffaeb}.rs .rg button[aria-pressed=true]{border-color:#12a474;background:#effcf6}.rs .rg button[aria-pressed=true] small{color:#0a7d56}
.rs .rb{position:sticky;bottom:0;background:var(--sv-surface);padding:12px 0 14px;margin-top:6px}.rs .rb button{width:100%;min-height:50px;border:0;border-radius:14px;background:#ffd34d;color:#2b2350;font:inherit;font-size:16px;font-weight:800;cursor:pointer}.rs .rb button[disabled]{background:#eceaf4;color:#5b5778;cursor:default}
.tsr{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px}.tsr button{flex:none;width:124px;border:2px solid var(--sv-line);border-radius:14px;background:#fff;color:#2b2350;padding:5px;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.tsr svg{width:100%;height:92px;border-radius:9px;display:block;margin-bottom:4px}
`; document.head.appendChild(s); };
const S=d=>TOWER.SEC[d.sec]||TOWER.DEF;
const pic=(d,dc)=>TWART.room(d,178,S(d),{mood:'',dc});
const G=s=>'<g stroke="#2b2350" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+s+'</g>';
/* แถวเลือกห้องในร้านแต่งตึก */
const row=L=>{ css(); const rm=TWSHOP.load().rm; return '<h3>แต่งห้องทีละตัว</h3><div class="tsr">'+L.map(d=>'<button type="button" data-room="'+esc(d.t)+'">'+pic(d,rm[d.t])+esc(d.t)+'</button>').join('')+'</div>'; };
/* o: {t,list,box,close,back,change(item,bought)} */
function open(o){ css(); const L=o.list, i=L.findIndex(x=>x.t===o.t), d=L[i]; if(!d) return; const A=COART.of(d), D=TWSHOP.load(), R=D.rm[d.t]||{own:[]}, c=TWSHOP.coins(), T=o.tr;
  const on=k=>k==='s'||k==='neon'?!!R[k]:R.wp===k.slice(3), price=k=>PRICE[k]||PRICE.wp, name=k=>k==='s'?A.sn:k==='neon'?'ป้ายไฟ '+d.t:'วอลเปเปอร์'+WP[k.slice(3)];
  const put=(r,k,v)=>{ const n={...r}; if(k==='s'||k==='neon'){ if(v) n[k]=1; else delete n[k]; } else if(v) n.wp=k.slice(3); else delete n.wp; return n; };
  const cell=(k,art)=>{ const own=R.own.includes(k), u=on(k); return '<button type="button" data-k="'+k+'" aria-pressed="'+u+'" class="'+(T===k?'try':'')+'">'+art+'<b>'+esc(k.startsWith('wp-')?WP[k.slice(3)]:k==='neon'?'ป้ายไฟชื่อ':name(k))+'</b><small>'+(u?'ใช้อยู่':own?'แตะเพื่อใช้':T===k?'กำลังลอง':'🪙 '+price(k))+'</small></button>'; };
  o.box.innerHTML='<div class="glass pop rs"><div class="rh"><h2>แต่งห้อง '+esc(d.t)+'</h2><span class="co">🪙 '+c+'</span><button type="button" class="tsx" style="width:44px;height:44px;border:0;border-radius:12px;background:var(--sv-bg);font:inherit;font-size:17px;cursor:pointer;color:inherit" aria-label="ปิด">✕</button></div>'
    +'<div class="rv">'+pic(d,T?put(R,T,1):R)+'<div class="me">'+(typeof charSVG==='function'?charSVG(d):'')+'</div></div>'
    +(L.length>1?'<div class="rn"><button type="button" data-n="-1" aria-label="ห้องก่อนหน้า">‹</button><b>ห้อง '+(i+1)+' จาก '+L.length+'</b><button type="button" data-n="1" aria-label="ห้องถัดไป">›</button></div>':'')
    +(A.bn?'<p>มีให้ฟรีในห้อง: <b>'+esc(A.bn)+'</b></p>':'')
    +'<h3>ของที่เข้ากับธุรกิจ</h3><div class="rg">'+cell('s','<svg viewBox="-3 80 46 54" aria-hidden="true">'+G(A.s())+'</svg>')+cell('neon','<svg viewBox="0 -12 92 46" aria-hidden="true">'+G(COART.neon(d.t,92))+'</svg>')+'</div>'
    +'<h3>วอลเปเปอร์</h3><div class="rg">'+Object.keys(WP).map(k=>cell('wp-'+k,'<i style="background:linear-gradient('+TWART.PAL[k][0]+' 66%,'+TWART.PAL[k][1]+' 66%)"></i>')).join('')+'</div>'
    +'<p>วาดขึ้นเองตามประเภทธุรกิจ ไม่ใช่สินค้าหรือโลโก้จริง · เหรียญเป็นของในเกม ไม่ใช่เงินจริง</p>'
    +'<div class="rb">'+(T?'<button type="button" class="buy"'+(c<price(T)?' disabled':'')+'>'+(c<price(T)?'เหรียญขาดอีก '+(price(T)-c):'ซื้อ'+esc(name(T))+' 🪙 '+price(T))+'</button>':'<button type="button" class="bk">'+(o.back?'‹ กลับร้านแต่งตึก':'เสร็จแล้ว')+'</button>')+'</div></div>';
  o.box.classList.add('on'); const pop=o.box.querySelector('.rs'), Q=s=>o.box.querySelector(s); pop.scrollTop=o.y||0; const again=(x)=>open({...o,y:pop.scrollTop,tr:'',...x});
  Q('.tsx').onclick=o.close; { const b=Q('.bk'); if(b) b.onclick=o.back||o.close; }
  o.box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>again({t:L[(i+ +b.dataset.n+L.length)%L.length].t,y:0}));
  const keep=(k,v,buy)=>{ const D=TWSHOP.load(), r=D.rm[d.t]||{own:[]}; if(buy){ if(TWSHOP.coins()<price(k)||r.own.includes(k)) return; localStorage.setItem('coins',String(TWSHOP.coins()-price(k))); r.own=r.own.concat(k); } D.rm[d.t]=put(r,k,v); TWSHOP.save(D); o.change({n:name(k)},buy); again(); };
  { const b=Q('.buy'); if(b) b.onclick=()=>keep(T,1,true); }
  o.box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const k=b.dataset.k; if(R.own.includes(k)) keep(k,!on(k)); else again({tr:T===k?'':k,y:0}); }); }
window.TWROOM={open,row,css};
})();
