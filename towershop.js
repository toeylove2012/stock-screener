/* towershop.js — 🛍️ ร้านแต่งตึก (ใช้เหรียญในเกม) + ค่าเช่ารายวัน
   เก็บใน localStorage: twDeco {own:[...],on:[...],rm:{หุ้น:ของในห้อง (roomshop.js)}} · rent {d:'วันที่เก็บล่าสุด'} (ซิงก์ผ่าน auth.js)
   ค่าเช่าคิดจากจำนวนห้อง ไม่เกี่ยวกับจำนวนเงินหรือกำไร จะได้ไม่ชวนให้ซื้อหุ้นเพิ่มเพื่อเหรียญ */
(function(){
const ITEMS=[
 {k:'mint',g:'fac',n:'ตึกสีมินต์',p:40},{k:'peach',g:'fac',n:'ตึกสีพีช',p:40},{k:'grape',g:'fac',n:'ตึกสีองุ่น',p:60},{k:'gold',g:'fac',n:'ตึกทอง',p:150},
 {k:'lights',g:'roof',n:'ไฟระย้าดาดฟ้า',p:50},{k:'scope',g:'roof',n:'กล้องดูดาว',p:90},{k:'pool',g:'roof',n:'สระเป็ดน้อย',p:120},{k:'balloon',g:'sky',n:'บอลลูนลอยฟ้า',p:160},
 {k:'cat',g:'pet',n:'แมวส้ม',p:80},{k:'dog',g:'pet',n:'หมาน้อย',p:80},{k:'penguin',g:'pet',n:'เพนกวิน',p:120},
 {k:'flag',g:'roof',n:'ธงประจำตึก',p:0,wk:1}];   // wk = ได้จากเป้าหมายรายสัปดาห์เท่านั้น ซื้อไม่ได้
const FAC={sky:['#ffffff','#aeb9e6','#cfd7f7','#ff5f7e'],mint:['#7fe3bd','#7fd9b8','#bdf3dd','#12a474'],peach:['#ffb48f','#ffbd9c','#ffe0cf','#f2643d'],grape:['#c3a2ff','#b797f5','#dfcfff','#7b45e0'],gold:['#ffd34d','#f7c53a','#ffeaa0','#c98a00']};
const KEYS=new Set(ITEMS.map(i=>i.k)), RK=new Set(['s','neon','wp-sky','wp-mint','wp-peach','wp-grape','wp-lemon','wp-night']);
/* อ่านของแต่งอย่างปลอดภัย (ของเพื่อนมาจากบัญชีคนอื่น): รับเฉพาะชื่อที่รู้จัก */
function norm(o){ try{ if(typeof o==='string') o=JSON.parse(o); }catch(e){ o=null; } const f=a=>Array.isArray(a)?[...new Set(a.filter(k=>KEYS.has(k)))]:[]; o=o||{}; const own=f(o.own), rm={};
  if(o.rm&&typeof o.rm==='object') Object.keys(o.rm).slice(0,200).forEach(t=>{ const r=o.rm[t]; if(!/^[A-Z0-9.\-]{1,8}$/.test(t)||!r||!Array.isArray(r.own)) return; const w=[...new Set(r.own.filter(k=>RK.has(k)))], n={own:w}; if(r.s&&w.includes('s')) n.s=1; if(r.neon&&w.includes('neon')) n.neon=1; if(w.includes('wp-'+r.wp)) n.wp=r.wp; rm[t]=n; });
  return {own,on:f(o.on).filter(k=>own.includes(k)),rm}; }
const load=()=>{ let v=null; try{ v=localStorage.getItem('twDeco'); }catch(e){} return norm(v); };
const save=D=>localStorage.setItem('twDeco',JSON.stringify(D));
const coins=()=>+(localStorage.getItem('coins')||0);
const fac=on=>FAC[(on||[]).find(k=>FAC[k])]||FAC.sky;
/* ค่าเช่า */
const today=()=>PF.today();
const rentDue=n=>{ if(!n) return 0; let r=null; try{ r=JSON.parse(localStorage.getItem('rent')||'null'); }catch(e){} return r&&r.d===today()?0:5+2*Math.min(n,10); };
const rentTake=n=>{ const v=rentDue(n); if(v) localStorage.setItem('rent',JSON.stringify({d:today()})); return v; };
function css(){ if(document.getElementById('tscss')) return; const s=document.createElement('style'); s.id='tscss'; s.textContent=`
#modal .pop.ts{background:var(--sv-surface);width:min(560px,100%);max-width:560px;box-sizing:border-box;padding:16px;text-align:left;max-height:88vh;overflow-y:auto}
.ts h2{margin:0;font-size:19px;flex:1}.tsh{display:flex;align-items:center;gap:8px;margin-bottom:4px}.tsc{font-size:17px;font-weight:800;background:#fff6d6;border-radius:999px;padding:8px 14px}.tsx{width:44px;height:44px;border:0;border-radius:12px;background:var(--sv-bg);font:inherit;font-size:17px;cursor:pointer;color:inherit}
.wkb{background:#f4f1ff;border-radius:14px;padding:10px 12px;margin-bottom:12px}.ts .wkb h3{margin:0 0 4px}.wkb h3 span{color:var(--sv-accent)}.wkr{display:flex;align-items:center;gap:10px;min-height:40px;font-size:15px}.wkr i{font-style:normal;width:24px;text-align:center}.wkr b{flex:1;font-weight:600}.wkr em{font-style:normal;font-weight:700;color:var(--sv-muted)}.wkr a{font-weight:700;color:var(--sv-accent);text-decoration:none;padding:10px 0}.wkr.ok i{color:#0a7d56;font-weight:800}.wkr.ok b{color:var(--sv-muted)}.ts .wkb p{margin:4px 0 0}.wkg{width:100%;min-height:46px;margin-top:6px;border:0;border-radius:12px;background:#ffd34d;color:#2b2350;font:inherit;font-size:15px;font-weight:800;cursor:pointer}
.ts p{margin:0 0 12px;font-size:14px;line-height:1.5;color:var(--sv-muted)}.ts h3{margin:12px 0 6px;font-size:15px}
.tsg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}@media (max-width:480px){.tsg{grid-template-columns:repeat(2,1fr)}}
.tsg button{font:inherit;color:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid var(--sv-line);border-radius:14px;background:#fff;padding:10px 6px;min-height:128px}.tsg button svg{width:64px;height:56px}.tsg b{font-size:14px}.tsg small{font-size:13px;font-weight:700;color:var(--sv-muted)}
.tsg button[aria-pressed=true]{border-color:#12a474;background:#effcf6}.tsg button[aria-pressed=true] small{color:#0a7d56}.tsg button.can small{color:#a86b00}.tsg button.no{opacity:.6;cursor:default}
`; document.head.appendChild(s); }
function pic(i){ if(i.g==='fac'){ const c=FAC[i.k]; return '<svg viewBox="0 0 64 56" aria-hidden="true"><g stroke="#2b2350" stroke-width="2.500" stroke-linejoin="round"><rect x="12" y="14" width="40" height="38" rx="4" fill="'+c[0]+'"/><rect x="17" y="19" width="9" height="33" fill="'+c[1]+'"/><rect x="30" y="20" width="8" height="8" rx="1.500" fill="#cfefff"/><rect x="41" y="20" width="8" height="8" rx="1.500" fill="#cfefff"/><rect x="30" y="33" width="8" height="8" rx="1.500" fill="#cfefff"/><rect x="41" y="33" width="8" height="8" rx="1.500" fill="#cfefff"/><rect x="20" y="4" width="24" height="10" rx="3" fill="'+c[3]+'"/></g></svg>'; } return TWART.deco(i.k,1); }
/* o: {box,close,change()} */
function open(o){ css(); const D=load(), c=coins(), G=[['fac','สีตึก'],['roof','ดาดฟ้าและท้องฟ้า'],['pet','สัตว์เลี้ยงในล็อบบี้']];
  o.box.innerHTML='<div class="glass pop ts"><div class="tsh"><h2>ร้านแต่งตึก</h2><span class="tsc">🪙 '+c+'</span><button type="button" class="tsx" aria-label="ปิด">✕</button></div><p>ได้เหรียญจากค่าเช่าทุกวัน ทายใจเมือง และบทเรียน เป็นเหรียญในเกม ไม่ใช่เงินจริง</p>'+(window.WEEK?WEEK.html():'')+(o.list&&o.list.length&&window.TWROOM?TWROOM.row(o.list):'')
    +G.map(g=>'<h3>'+g[1]+'</h3><div class="tsg">'+ITEMS.filter(i=>i.g===g[0]||g[0]==='roof'&&i.g==='sky').map(i=>{ const own=D.own.includes(i.k), on=D.on.includes(i.k), can=!i.wk&&c>=i.p; return '<button type="button" data-k="'+i.k+'" aria-pressed="'+on+'" class="'+(own?'':can?'can':'no')+'">'+pic(i)+'<b>'+i.n+'</b><small>'+(on?'ใช้อยู่ · แตะเพื่อเอาออก':own?'แตะเพื่อใช้':i.wk?'ทำเป้าหมายสัปดาห์ครบ':can?'ซื้อ 🪙 '+i.p:'🪙 '+i.p+' · ขาดอีก '+(i.p-c))+'</small></button>'; }).join('')+'</div>').join('')+'</div>';
  o.box.classList.add('on'); o.box.querySelector('.tsx').onclick=o.close; const pop=o.box.querySelector('.ts'); pop.scrollTop=o.y||0;
  o.box.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>TWROOM.open({t:b.dataset.room,list:o.list,box:o.box,close:o.close,change:o.change,back:()=>{ o.y=0; open(o); }}));
  { const g=o.box.querySelector('.wkg'); if(g) g.onclick=()=>{ const v=WEEK.claim(); if(!v) return; localStorage.setItem('coins',String(coins()+v)); const D=load(), i=ITEMS.find(x=>x.wk), had=D.own.includes(i.k); if(!had){ D.own.push(i.k); D.on.push(i.k); save(D); } o.change(i,!had); o.y=0; open(o); }; }
  o.box.querySelectorAll('.tsg button').forEach(b=>b.onclick=()=>{ const i=ITEMS.find(x=>x.k===b.dataset.k), D=load(); let bought=false;
    if(!D.own.includes(i.k)){ if(i.wk||coins()<i.p) return; localStorage.setItem('coins',String(coins()-i.p)); D.own.push(i.k); bought=true; }
    const on=D.on.includes(i.k); D.on=D.on.filter(k=>k!==i.k&&!(i.g==='fac'&&FAC[k])); if(!on||bought) D.on.push(i.k); save(D); o.change(i,bought); o.y=pop.scrollTop; open(o); }); }
window.TWSHOP={open,load,save,norm,fac,rentDue,rentTake,coins};
})();
