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
.qal{font-size:14px;font-weight:700;margin:0}.qar{display:flex;gap:8px}.qar input{flex:1;min-width:0}.qar .qaseg{margin:0;flex:none}.qar .qaseg button{padding:0 10px}@media (max-width:420px){.qar{flex-direction:column}.qar .qaseg button{flex:1}}
.qas{font-size:13.5px;line-height:1.5;color:var(--sv-muted);margin:10px 0}.qas b{color:var(--sv-ink)}.qae{color:#c4243d;font-size:14px;font-weight:700;min-height:0}
.qago{width:100%;min-height:54px;border:0;border-radius:14px;background:var(--sv-accent)!important;color:#fff!important;font-size:17px!important;font-weight:800}
.qaw{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 12px;margin:0 0 10px;border-radius:12px;background:#eaf8ef;font-size:14.5px;font-weight:700;cursor:pointer}.qaw[hidden]{display:none}.qa .qaw input{width:22px;height:22px;min-height:0;flex:none;padding:0;accent-color:var(--sv-accent)}.qaw small{display:block;font-size:13px;font-weight:500;color:#3d5a4a}
.qa details{font-size:14px;margin-bottom:10px}.qa summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700;color:var(--sv-accent)}.qa2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.qa2 label{font-size:13px;font-weight:700}.qan{padding:22px 8px;text-align:center;color:var(--sv-muted);font-size:14px;grid-column:1/-1}
`; document.head.appendChild(s); }
let C=null, sim=false;
const role=d=>{ try{ return roleOf(d)||d.n; }catch(e){ return d.n||d.t; } };
const pic=d=>typeof charSVG==='function'?charSVG(d):'';
const seg=()=>'<div class="qaseg" role="group" aria-label="ประเภทพอร์ต"><button type="button" data-m="0" aria-pressed="'+!sim+'">ซื้อจริงแล้ว</button><button type="button" data-m="1" aria-pressed="'+sim+'">ลองเงินปลอม</button></div>';
function frame(html){ C.box.innerHTML='<div class="glass pop qa">'+html+'</div>'; C.box.classList.add('on'); C.box.querySelector('.qax').onclick=C.close; }
function open(o){ css(); C=o; if(o.sim!=null) sim=!!o.sim; const d=o.t&&o.data.find(x=>x.t===o.t); d?amount(d,'',o.side):list(''); }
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
/* จำนวนที่ถืออยู่ในพอร์ตที่กำลังใช้ (จริง/เงินปลอม) ณ วันที่ dt */
const curPort=o=>sim?o.ports.find(x=>x.sim):(o.ports.find(x=>x.id===o.cur&&!x.sim)||o.ports.find(x=>!x.sim));
function heldQ(t,dt){ const o=PF.load(), P=o.ports.filter(x=>!!x.sim===sim), c=curPort(o); let best=null; const q=p=>{ const h=PF.positions(p.lots.filter(l=>l.t===t&&(!dt||l.dt<=dt)))[0]; return h&&h.q>1e-9?h.q:0; };
  if(c&&q(c)) best=c; else best=P.find(q)||null; return {q:best?q(best):0,P:best}; }   // ถืออยู่พอร์ตไหน ขายจากพอร์ตนั้น
/* ขั้น 2: ซื้อ/ขายเท่าไหร่ */
function amount(d,back,side){
  const H0=heldQ(d.t), sell=side==='s'&&H0.q>0, cash=sim?simCash():null, U=[...(C.rate>0?[['thb','บาท']]:[]),['usd','ดอลลาร์'],['q','หุ้น']], CH={thb:[500,1000,5000,10000],usd:sim?[500,1000,2000,5000]:[50,100,500,1000]};
  let unit=sell?'q':U[0][0];
  frame('<div class="qah">'+(sell||(C.t&&!back)?'':'<button type="button" class="qaic" id="qabk" aria-label="กลับไปเลือกหุ้น">‹</button>')+'<h2>'+(sell?'ขายเท่าไหร่':sim?'ลองซื้อเท่าไหร่':H0.q?'ซื้อเพิ่มเท่าไหร่':'ซื้อไว้เท่าไหร่')+(sim?' <small style="font-size:13px;color:var(--sv-muted)">เงินปลอม</small>':'')+'</h2><button type="button" class="qaic qax" aria-label="ปิด">✕</button></div>'
    +'<div style="overflow-y:auto">'+(H0.q?'<div class="qaseg" role="group" aria-label="ซื้อหรือขาย"><button type="button" data-sd="b" aria-pressed="'+!sell+'">ซื้อเพิ่ม</button><button type="button" data-sd="s" aria-pressed="'+sell+'">ขาย</button></div>':'')
    +'<div class="qab">'+pic(d)+'<div><b>'+esc(d.t)+'</b> · '+esc(role(d))+'<small>'+(H0.q?'ถืออยู่ '+qf(H0.q)+' หุ้น':esc(d.n||''))+' · ราคาล่าสุด $'+f2(d.px)+'</small></div></div>'
    +'<div class="qac" id="qach"></div>'
    +'<div class="qar"><input id="qav" type="number" inputmode="decimal" min="0" step="any" aria-label="จำนวน"><div class="qaseg">'+U.map(u=>'<button type="button" data-u="'+u[0]+'">'+u[1]+'</button>').join('')+'</div></div>'
    +'<div class="qas" id="qas"></div>'
    +(sim?'':'<details><summary>'+(sell?'ขาย':'ซื้อ')+'ไว้ก่อนหน้านี้? ใส่ราคาและวันที่</summary><div class="qa2"><label>ราคาต่อหุ้น ($)<input id="qap" type="number" inputmode="decimal" min="0" step="any" value="'+d.px+'"></label><label>วันที่'+(sell?'ขาย':'ซื้อ')+'<input id="qad" type="date" max="'+PF.today()+'" value="'+PF.today()+'"></label></div></details>')
    +(sim||!sell&&!PF.cashUsed()?'':'<label class="qaw"><input type="checkbox" id="qaw"><span>👛 '+(sell?'เงินเข้ากระเป๋า':'จ่ายจากกระเป๋า')+'<small>ตอนนี้มี '+(localStorage.getItem('pfHide')==='1'?'••••':'$'+f2(PF.cash()))+'</small></span></label>')
    +'<div class="qae" id="qae" role="alert"></div><button type="button" class="qago" id="qago"></button></div>');
  const box=C.box, v=box.querySelector('#qav'), px=()=>sim?d.px:+box.querySelector('#qap').value, date=()=>sim?PF.today():box.querySelector('#qad').value, S=box.querySelector('#qas'), E=box.querySelector('#qae'), G=box.querySelector('#qago'), ch=box.querySelector('#qach');
  /* กระเป๋ากลาง: ขาย = เงินเข้าเสมอ · ซื้อ = หักถ้ามีเงินอยู่ · รายการย้อนหลังไม่แตะกระเป๋าเอง (ติ๊กเองได้) */
  const W=box.querySelector('#qaw'), bal=PF.cash(); let wt=false; const wset=()=>{ if(W&&!wt) W.checked=date()===PF.today()&&(sell||bal>.005); }, wOn=()=>!!(W&&W.checked), lack=()=>!sell&&wOn()?Math.max(0,qty()*px()-Math.max(0,bal)):0; if(W) W.onchange=()=>{ wt=true; upd(); };
  let all=0;   // ขายเป็นสัดส่วน (.25 .5 .75 1): ใช้จำนวนที่ถือจริง ไม่ปัดเศษ ขายหมดแล้วไม่เหลือเศษค้าง
  const have=()=>heldQ(d.t,date()).q, conv=(q,u)=>u==='q'?q:q*px()*(u==='thb'?C.rate:1);
  const qty=()=>{ if(all) return all===1?have():Math.round(have()*all*1e6)/1e6; const a=+v.value, p=px(); if(!(a>0)||!(p>0)) return 0; return Math.round((unit==='q'?a:(unit==='thb'?a/C.rate:a)/p)*1e6)/1e6; };
  const show=q=>{ v.value=q?+conv(q,unit).toFixed(unit==='q'?6:2):''; };
  const chips=()=>{ ch.innerHTML=(sell?[[.25,'25%'],[.5,'ครึ่งหนึ่ง'],[.75,'75%'],[1,'ทั้งหมด']]:(CH[unit]||[1,2,5,10]).map(c=>[c,unit==='thb'?'฿'+f2(c):unit==='usd'?'$'+f2(c):f2(c)+' หุ้น'])).map(c=>'<button type="button" data-v="'+c[0]+'">'+c[1]+'</button>').join('');
    ch.querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(sell){ all=+b.dataset.v; show(qty()); } else v.value=b.dataset.v; upd(); }); };
  const upd=()=>{ const q=qty(), usd=q*px(), thb=C.rate>0?' (฿'+f2(Math.round(usd*C.rate))+')':''; E.textContent='';
    S.innerHTML=!q?(sell?'เลือกว่าจะขายเท่าไหร่':'ใส่จำนวนที่ซื้อ'):sell?'ขาย <b>'+qf(q)+' หุ้น</b> · ได้เงิน <b>$'+f2(usd)+'</b>'+thb+'<br>'+(have()-q>1e-6?'เหลือ '+qf(have()-q)+' หุ้น':q-have()>1e-6?'':'ขายหมด '+esc(d.t)+' จะย้ายออกจากตึก'):'ได้ <b>'+qf(q)+' หุ้น</b> · มูลค่า $'+f2(usd)+thb+(sim?'<br>เงินปลอมเหลือ $'+f2(cash)+(C.rate>0?' (฿'+f2(Math.round(cash*C.rate))+')':''):'');
    const lk=lack(), lt=lk>.005?(C.rate>0?'฿'+f2(Math.ceil(lk*C.rate)):'$'+f2(lk)):''; if(lt&&q) S.innerHTML+='<br>เงินในกระเป๋าขาดอีก <b>'+lt+'</b> จะจดว่าเติมเข้ามาให้พอดี';
    G.textContent=sell?(all===1?'ขายทั้งหมด':'บันทึกการขาย'):lt&&q?'เติมอีก '+lt+' แล้วซื้อ':H0.q?'ซื้อเพิ่ม':'ย้ายเข้าตึก';
    ch.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',sell?all===+b.dataset.v:+v.value===+b.dataset.v)); box.querySelectorAll('[data-u]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.u===unit)); };
  v.oninput=()=>{ all=0; upd(); }; box.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{ if(unit===b.dataset.u) return; const q=qty(); unit=b.dataset.u; if(sell) show(q); chips(); if(!sell) v.value=ch.querySelectorAll('button')[unit==='q'?0:1].dataset.v; upd(); });
  box.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>amount(d,back,b.dataset.sd));
  ['#qap','#qad'].forEach(k=>{ const p=box.querySelector(k); if(p) p.oninput=()=>{ wset(); if(all) show(qty()); upd(); }; }); const bk=box.querySelector('#qabk'); if(bk) bk.onclick=()=>list(back||'');
  wset(); chips(); if(sell){ all=1; show(qty()); } else v.value=CH[unit][1]; upd();
  G.onclick=()=>{ const q=qty(), pr=px(), dt=date();
    if(!(pr>0)) return E.textContent='ใส่ราคาต่อหุ้นมากกว่า 0'; if(!dt||dt>PF.today()) return E.textContent='วันที่ต้องไม่เกินวันนี้';
    if(sell){ const h=have(); if(!h) return E.textContent='วันนั้นยังไม่ได้ถือ '+d.t; if(!q) return E.textContent='ใส่จำนวนที่ขายมากกว่า 0'; if(q>h+1e-6) return E.textContent='ขายได้ไม่เกิน '+qf(h)+' หุ้น'; }
    else { if(!q) return E.textContent='ใส่จำนวนที่ซื้อมากกว่า 0'; if(sim&&q*pr>cash+1e-6) return E.textContent='เงินปลอมเหลือ $'+f2(cash)+' ลดจำนวนลงหน่อย'; }
    const o=PF.load(); let P=sell?o.ports.find(x=>x.id===heldQ(d.t,dt).P.id):curPort(o); if(!P){ P=sim?{id:PF.uid(),name:'พอร์ตซ้อม',sim:true,cash0:10000,lots:[]}:{id:PF.uid(),name:'พอร์ตหลัก',lots:[]}; sim?o.ports.push(P):o.ports.unshift(P); }
    const fq=sell?Math.min(q,have()):q, w=wOn(), lk=lack(); if(lk>.005) PF.cashAdd(o,lk,{dt,n:'เติมให้พอดีซื้อ '+d.t}); P.lots.push(Object.assign({id:PF.uid(),t:d.t,s:sell?'s':'b',q:fq,px:pr,dt,fx:C.rate||null},w?{w:1}:{})); PF.save(o); const c=C, gone=sell&&!heldQ(d.t).q; c.close(); c.done(d,sim,fq,sell?'s':'b',gone,w?(sell?1:-1)*fq*pr:0); }; }
function simCash(){ const P=PF.load().ports.find(x=>x.sim); return P?PF.simCash(P):10000; }
window.QADD={open,held:(t,sm)=>{ const k=sim; sim=!!sm; const q=heldQ(t).q; sim=k; return q; }};
})();
