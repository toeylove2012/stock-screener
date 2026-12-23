/* quickadd.js — ＋ เพิ่มหุ้นเข้าตึกโดยไม่ต้องออกจากตึก: แตะหุ้น → เลือกจำนวน → ย้ายเข้า
   บันทึกลงพอร์ตเดียวกับหน้า "พอร์ตของฉัน" (PF) · โหมดเงินปลอมใช้พอร์ตซ้อมเดิม ($10,000 ซื้อที่ราคาล่าสุดเท่านั้น)
   QADD.open({data,rate,date,box,close,done,star,t,sim}) */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f2=v=>(+v).toLocaleString('en-US',{maximumFractionDigits:2}), qf=v=>(+v).toLocaleString('en-US',{maximumFractionDigits:v<1?4:2});
function css(){ if(document.getElementById('qacss')) return; const s=document.createElement('style'); s.id='qacss'; s.textContent=`
#modal .pop.qa{background:var(--sv-surface);width:min(520px,100%);max-width:520px;box-sizing:border-box;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;text-align:left;max-height:88vh;overflow:hidden}
.qa h2{margin:0;font-size:19px;line-height:1.35}.qah{display:flex;align-items:center;gap:8px;margin-bottom:10px}.qah h2{flex:1}.qa button{font:inherit;color:inherit;cursor:pointer}
.qaic{width:44px;height:44px;flex:none;border:0;border-radius:12px;background:var(--sv-bg);font-size:17px!important}
.qaseg{display:flex;gap:4px;background:var(--sv-bg);border-radius:12px;padding:4px;margin-bottom:10px}.qaseg button{flex:1;min-height:44px;border:0;border-radius:9px;background:none;font-size:14px;font-weight:700}.qaseg button[aria-pressed=true]{background:#fff;box-shadow:0 1px 4px rgba(20,30,60,.18)}
.qa input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;min-height:48px;padding:8px 14px;border-radius:12px;border:2px solid var(--sv-line);background:#fff;color:var(--sv-ink)}.qa input:focus{outline:0;border-color:var(--sv-accent)}
.qag{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;overflow-y:auto;margin-top:10px;padding:2px;-webkit-overflow-scrolling:touch}@media (max-width:420px){.qag{grid-template-columns:repeat(3,1fr)}}
.qag button{border:2px solid var(--sv-line);border-radius:14px;background:#fff;padding:8px 4px 7px;text-align:center;min-width:0}.qag button:hover,.qag button:focus-visible{border-color:var(--sv-accent)}.qag svg{width:54px;height:58px;display:block;margin:0 auto 2px}.qag svg *,.qab svg *{animation:none!important}
.qag b{display:block;font-size:14px}.qag small{display:block;font-size:12px;color:var(--sv-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.qab{display:flex;align-items:center;gap:12px;margin-bottom:12px}.qab svg{width:66px;height:70px;flex:none}.qab b{font-size:18px}.qab small{display:block;font-size:13px;color:var(--sv-muted)}
.qac{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 10px}.qac button{min-height:48px;border-radius:12px;border:2px solid var(--sv-line);background:#fff;font-size:15px;font-weight:800}.qac button[aria-pressed=true]{border-color:var(--sv-accent);background:var(--sv-accent-2);color:var(--sv-accent)}
.qal{font-size:14px;font-weight:700;margin:0}.qar{display:flex;gap:8px}.qar input{flex:1;min-width:0}.qar .qaseg{margin:0;flex:none}.qar .qaseg button{padding:0 12px}
.qas{font-size:13.5px;line-height:1.5;color:var(--sv-muted);margin:10px 0}.qas b{color:var(--sv-ink)}.qae{color:#c4243d;font-size:14px;font-weight:700;min-height:0}
.qago{width:100%;min-height:54px;border:0;border-radius:14px;background:var(--sv-accent)!important;color:#fff!important;font-size:17px!important;font-weight:800}
.qa details{font-size:14px;margin-bottom:10px}.qa summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700;color:var(--sv-accent)}.qa2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.qa2 label{font-size:13px;font-weight:700}.qan{padding:22px 8px;text-align:center;color:var(--sv-muted);font-size:14px;grid-column:1/-1}
`; document.head.appendChild(s); }
let C=null, sim=false;
const role=d=>{ try{ return roleOf(d)||d.n; }catch(e){ return d.n||d.t; } };
const pic=d=>typeof charSVG==='function'?charSVG(d):'';
const seg=()=>'<div class="qaseg" role="group" aria-label="ประเภทพอร์ต"><button type="button" data-m="0" aria-pressed="'+!sim+'">ซื้อจริงแล้ว</button><button type="button" data-m="1" aria-pressed="'+sim+'">ลองเงินปลอม</button></div>';
function frame(html){ C.box.innerHTML='<div class="glass pop qa">'+html+'</div>'; C.box.classList.add('on'); C.box.querySelector('.qax').onclick=C.close; }
function open(o){ css(); C=o; if(o.sim!=null) sim=!!o.sim; const d=o.t&&o.data.find(x=>x.t===o.t); d?amount(d):list(''); }
/* ขั้น 1: เลือกหุ้น */
function list(q){
  frame('<div class="qah"><h2>เลือกหุ้นที่จะย้ายเข้าตึก</h2><button type="button" class="qaic qax" aria-label="ปิด">✕</button></div>'+seg()+'<input type="search" id="qaq" placeholder="ค้นชื่อบริษัทหรือชื่อย่อ เช่น Apple, NVDA" autocomplete="off" autocapitalize="off" aria-label="ค้นหาหุ้น" value="'+esc(q)+'"><div class="qag" id="qagr"></div>');
  const box=C.box, inp=box.querySelector('#qaq'), gr=box.querySelector('#qagr'), D=C.data.filter(d=>d.px>0);
  const big=[...D].sort((a,b)=>(b.mc||0)-(a.mc||0)), star=big.filter(d=>C.star&&C.star.has(d.t)), pop=[...star,...big.filter(d=>!star.includes(d))].slice(0,24);
  const draw=()=>{ const s=inp.value.trim().toLowerCase(); let L=pop;
    if(s){ const sc=d=>{ const t=d.t.toLowerCase(), n=String(d.n||'').toLowerCase(), r=String(role(d)).toLowerCase(); return t===s?0:t.startsWith(s)?1:n.startsWith(s)?2:n.includes(s)?3:r.includes(s)?4:9; }; L=big.map(d=>[sc(d),d]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,24).map(x=>x[1]); }
    gr.innerHTML=L.map(d=>'<button type="button" data-t="'+esc(d.t)+'">'+pic(d)+'<b>'+esc(d.t)+'</b><small>'+esc(d.n||'')+'</small></button>').join('')||'<div class="qan">ไม่พบ "'+esc(inp.value)+'"<br>เว็บนี้มีหุ้นใน S&amp;P 500 และ Nasdaq-100</div>'; };
  inp.oninput=draw; inp.onkeydown=e=>{ if(e.key==='Enter'){ const b=gr.querySelector('button'); if(b&&inp.value.trim()) b.click(); } };
  gr.onclick=e=>{ const b=e.target.closest('button'); if(b) amount(D.find(d=>d.t===b.dataset.t),inp.value); };
  box.querySelectorAll('.qaseg button').forEach(b=>b.onclick=()=>{ sim=b.dataset.m==='1'; list(inp.value); });
  draw(); if(matchMedia('(hover:hover) and (min-width:701px)').matches) inp.focus(); }   // มือถือไม่เด้งคีย์บอร์ดบังรายการ
/* ขั้น 2: ซื้อไปเท่าไหร่ */
function amount(d,back){
  const thb=!sim&&C.rate>0, cash=sim?simCash():null, cur=thb?'฿':'$', chips=thb?[500,1000,5000,10000]:sim?[500,1000,2000,5000]:[50,100,500,1000]; let unit='m', val=chips[1];
  frame('<div class="qah"><button type="button" class="qaic" id="qabk" aria-label="กลับไปเลือกหุ้น">‹</button><h2>'+(sim?'ลองซื้อเท่าไหร่':'ซื้อไว้เท่าไหร่')+'</h2><button type="button" class="qaic qax" aria-label="ปิด">✕</button></div>'
    +'<div style="overflow-y:auto"><div class="qab">'+pic(d)+'<div><b>'+esc(d.t)+'</b> · '+esc(role(d))+'<small>'+esc(d.n||'')+' · ราคาล่าสุด $'+f2(d.px)+'</small></div></div>'
    +'<div class="qac">'+chips.map(c=>'<button type="button" data-v="'+c+'">'+cur+f2(c)+'</button>').join('')+'</div>'
    +'<div class="qar"><input id="qav" type="number" inputmode="decimal" min="0" step="any" aria-label="จำนวนที่ซื้อ"><div class="qaseg"><button type="button" data-u="m">'+(thb?'บาท':'ดอลลาร์')+'</button><button type="button" data-u="q">หุ้น</button></div></div>'
    +'<div class="qas" id="qas"></div>'
    +(sim?'':'<details><summary>ซื้อไว้ก่อนหน้านี้? ใส่ราคาและวันที่</summary><div class="qa2"><label>ราคาต่อหุ้น ($)<input id="qap" type="number" inputmode="decimal" min="0" step="any" value="'+d.px+'"></label><label>วันที่ซื้อ<input id="qad" type="date" max="'+PF.today()+'" value="'+PF.today()+'"></label></div></details>')
    +'<div class="qae" id="qae" role="alert"></div><button type="button" class="qago" id="qago">ย้ายเข้าตึก</button></div>');
  const box=C.box, v=box.querySelector('#qav'), px=()=>sim?d.px:+box.querySelector('#qap').value, S=box.querySelector('#qas'), E=box.querySelector('#qae');
  const qty=()=>{ const a=+v.value, p=px(); if(!(a>0)||!(p>0)) return 0; return Math.round((unit==='q'?a:(thb?a/C.rate:a)/p)*1e6)/1e6; };
  const upd=()=>{ const q=qty(), usd=q*px(); S.innerHTML=q?'ได้ <b>'+qf(q)+' หุ้น</b> · มูลค่า $'+f2(usd)+(thb?' (฿'+f2(Math.round(usd*C.rate))+')':'')+(sim?'<br>เงินปลอมเหลือ $'+f2(cash):''):'ใส่จำนวนที่ซื้อ'; E.textContent='';
    box.querySelectorAll('.qac button').forEach(b=>b.setAttribute('aria-pressed',unit==='m'&&+v.value===+b.dataset.v)); box.querySelectorAll('[data-u]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.u===unit)); };
  v.value=val; v.oninput=upd; box.querySelectorAll('.qac button').forEach(b=>b.onclick=()=>{ unit='m'; v.value=b.dataset.v; upd(); });
  box.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{ if(unit===b.dataset.u) return; unit=b.dataset.u; v.value=unit==='q'?1:val; upd(); }); const p=box.querySelector('#qap'); if(p) p.oninput=upd;
  box.querySelector('#qabk').onclick=()=>list(back||''); upd();
  box.querySelector('#qago').onclick=()=>{ const q=qty(), pr=px(), dt=sim?PF.today():box.querySelector('#qad').value;
    if(!(pr>0)) return E.textContent='ใส่ราคาต่อหุ้นมากกว่า 0'; if(!q) return E.textContent='ใส่จำนวนที่ซื้อมากกว่า 0'; if(!dt||dt>PF.today()) return E.textContent='วันที่ซื้อต้องไม่เกินวันนี้'; if(sim&&q*pr>cash+1e-6) return E.textContent='เงินปลอมเหลือ $'+f2(cash)+' ลดจำนวนลงหน่อย';
    const o=PF.load(); let P; if(sim){ P=o.ports.find(x=>x.sim); if(!P){ P={id:PF.uid(),name:'พอร์ตซ้อม',sim:true,cash0:10000,lots:[]}; o.ports.push(P); } } else { P=o.ports.find(x=>x.id===o.cur&&!x.sim)||o.ports.find(x=>!x.sim); if(!P){ P={id:PF.uid(),name:'พอร์ตหลัก',lots:[]}; o.ports.unshift(P); } }
    P.lots.push({id:PF.uid(),t:d.t,s:'b',q,px:pr,dt,fx:C.rate||null}); PF.save(o); const c=C; c.close(); c.done(d,sim,q); }; }
function simCash(){ const P=PF.load().ports.find(x=>x.sim); return P?PF.simCash(P):10000; }
window.QADD={open};
})();
