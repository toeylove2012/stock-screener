/* wallet.js — 👛 กระเป๋าเงินกลาง: เงินพักที่นี่ก่อน ซื้อหุ้นก็หัก ขายหุ้นก็กลับเข้ามา ใช้ร่วมกันทุกพอร์ตจริง
   เป็นสมุดจดของผู้เล่นเท่านั้น เว็บไม่รับฝาก ไม่โอนเงินจริง · ข้อมูลอยู่ใน PF (pf.wal + ล็อตที่มี w:1) · พอร์ตซ้อมมีเงินปลอมของตัวเอง ไม่ปนกัน
   WALLET.open({box,close,rate,change,buy}) · WALLET.short(usd) = ข้อความสั้นบนแถบ */
(function(){
const f2=v=>Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}), f0=v=>Math.round(Math.abs(v)).toLocaleString('en-US');
const usd=v=>(v<0?'−':'')+'$'+f2(v), esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hid=()=>localStorage.getItem('pfHide')==='1';
const short=v=>hid()?'•••':v<0.005&&v>-0.005?'':(v<0?'−':'')+'$'+(Math.abs(v)>=1e6?(Math.abs(v)/1e6).toFixed(1)+'M':Math.abs(v)>=1e4?(Math.abs(v)/1e3).toFixed(1)+'K':f0(v));
function css(){ if(document.getElementById('wlcss')) return; const s=document.createElement('style'); s.id='wlcss'; s.textContent=`
#modal .pop.wlt{background:#fff;color:var(--sv-ink);width:min(480px,100%);max-width:480px;box-sizing:border-box;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));text-align:left;max-height:88vh;overflow-y:auto}.wlt button{font:inherit;color:inherit;cursor:pointer}
.wlh{display:flex;align-items:center;gap:8px}.wlh h2{flex:1;margin:0;font-size:19px}.wlh button{width:44px;height:44px;border:0;border-radius:12px;background:var(--sv-bg);font-size:17px}
.wlb{position:relative;background:linear-gradient(150deg,#e2f7ea,#f3fbe9);border-radius:18px;padding:16px;margin:10px 0 12px;overflow:hidden}.wlb small{display:block;font-size:13.5px;color:#3d5a4a}.wlb b{display:block;font-size:32px;line-height:1.25;font-variant-numeric:tabular-nums}.wlb.neg b{color:var(--sv-dn)}
.wlp{position:absolute;right:14px;bottom:10px;width:110px;height:74px}.wlp i{position:absolute;font-style:normal;font-size:26px;line-height:1}
.wla{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.wla button{min-height:60px;border:2px solid var(--sv-line);border-radius:14px;background:#fff;font-size:14.5px;font-weight:700}.wla button i{display:block;font-style:normal;font-size:20px;line-height:1.2}.wla button[aria-pressed=true]{border-color:var(--sv-accent);background:var(--sv-accent-2)}
.wlf{background:var(--sv-bg);border-radius:16px;padding:12px;margin-top:10px}.wlc{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px}.wlc button,.wlu button{min-height:44px;border:0;border-radius:10px;background:#fff;font-size:14px;font-weight:700}.wlr{display:flex;gap:8px}.wlr input{flex:1;min-width:0;font:inherit;font-size:17px;min-height:48px;padding:6px 12px;border:2px solid var(--sv-line);border-radius:12px;background:#fff;color:var(--sv-ink);box-sizing:border-box}.wlu{display:flex;gap:4px}.wlu button{padding:0 12px}.wlu button[aria-pressed=true]{background:var(--sv-ink);color:#fff}
.wls{font-size:13.5px;line-height:1.5;color:var(--sv-muted);margin:8px 2px}.wle{color:var(--sv-dn);font-weight:700;font-size:14px}.wlg{width:100%;min-height:52px;border:0;border-radius:14px;background:var(--sv-accent)!important;color:#fff!important;font-size:16px!important;font-weight:800}
.wlt h3{margin:18px 0 4px;font-size:15px}.wlt ul{list-style:none;margin:0;padding:0}.wlt li{display:flex;align-items:center;gap:10px;min-height:52px;border-bottom:1px solid var(--sv-line)}.wlt li>i{font-style:normal;font-size:20px;width:26px;text-align:center}.wlt li span{flex:1;min-width:0;font-size:14.5px;font-weight:700}.wlt li small{display:block;font-weight:500;font-size:12.5px;color:var(--sv-muted)}.wlt li em{font-style:normal;font-weight:800;font-size:15px;font-variant-numeric:tabular-nums}.wlt li em.in{color:var(--sv-up)}.wlt li button{min-width:44px;min-height:40px;border:0;background:none;font-size:14px;color:var(--sv-muted)}
.wln{font-size:13px;line-height:1.55;color:var(--sv-muted);margin:14px 0 0}.wlt button:focus-visible{outline:3px solid #7aa7ff;outline-offset:1px}`; document.head.appendChild(s); }
/* กองเงิน: ยิ่งมีมาก กองยิ่งสูง (สูงสุด 12 ปึก) */
const pile=v=>{ const n=v<1?0:Math.min(12,1+Math.round(Math.log10(v)*2.6)), row=[5,4,3]; let h='', k=0; row.forEach((m,r)=>{ for(let i=0;i<m&&k<n;i++,k++) h+='<i style="left:'+(r*9+i*19)+'px;bottom:'+(r*17)+'px">💵</i>'; }); return '<div class="wlp" aria-hidden="true">'+h+'</div>'; };
const at=id=>parseInt(String(id).slice(0,-4),36)||0;   // เวลาที่จด ฝังอยู่ในรหัสรายการ (PF.uid)
const dd=s=>s===PF.today()?'วันนี้':s.split('-').reverse().join('/');
let O=null, mode='', unit='', see=false;
function open(o){ css(); O=o; mode=o.mode||''; see=!hid(); if(!unit||unit==='thb'&&!(o.rate>0)) unit=o.rate>0?'thb':'usd'; window.track&&track('wallet'); draw(); O.box.classList.add('on'); }
function draw(){ const o=PF.load(), C=PF.cash(o), R=O.rate, mk=s=>see?s:'••••', th=v=>R>0?'฿'+f0(v*R):'';
  const L=PF.wal(o).map(m=>({i:m.a>=0?'📥':'📤',n:m.n||(m.a>=0?'เติมเงิน':'ถอนเงิน'),s:dd(m.dt)+(m.th?' · ฿'+f0(m.th)+' เรต '+(+m.fx).toFixed(2):''),a:m.a,dt:m.dt,id:m.id,o:at(m.id)}))
    .concat(PF.realLots(o).filter(l=>l.w).map(l=>({i:l.s==='s'?'💰':'🛒',n:(l.s==='s'?'ขาย ':'ซื้อ ')+l.t,s:dd(l.dt)+' · '+(+l.q).toLocaleString('en-US',{maximumFractionDigits:4})+' หุ้น',a:(l.s==='s'?1:-1)*l.q*l.px,dt:l.dt,o:at(l.id)+.5}))).sort((a,b)=>a.dt<b.dt?1:a.dt>b.dt?-1:b.o-a.o);
  O.box.innerHTML='<div class="glass pop wlt"><div class="wlh"><h2>👛 กระเป๋าเงิน</h2><button type="button" data-w="eye" aria-label="'+(see?'ซ่อนตัวเลข':'แสดงตัวเลข')+'">'+(see?'🙈':'👁️')+'</button><button type="button" data-w="x" aria-label="ปิด">✕</button></div>'
   +'<div class="wlb'+(C<-.005?' neg':'')+'">'+(see?pile(C):'')+'<small>เงินพร้อมซื้อหุ้น</small><b>'+mk(usd(C))+'</b><small>'+(R>0?mk('≈ '+(C<0?'−':'')+th(C)):'&nbsp;')+'</small></div>'
   +'<div class="wla"><button type="button" data-w="in" aria-pressed="'+(mode==='in')+'"><i>📥</i>เติมเงิน</button><button type="button" data-w="out" aria-pressed="'+(mode==='out')+'"><i>📤</i>ถอนเงิน</button><button type="button" data-w="buy"><i>🛒</i>ซื้อหุ้น</button></div>'
   +(mode?form(R):'<p class="wls">เติมเงินมาพักไว้ก่อน ซื้อหุ้นก็หักจากที่นี่ ขายหุ้นเงินก็กลับมาที่นี่</p>')
   +(L.length?'<h3>ความเคลื่อนไหว</h3><ul>'+L.slice(0,40).map(x=>'<li><i aria-hidden="true">'+x.i+'</i><span>'+esc(x.n)+'<small>'+x.s+'</small></span><em class="'+(x.a>=0?'in':'')+'">'+mk((x.a>=0?'+':'−')+'$'+f2(x.a))+'</em>'+(x.id?'<button type="button" data-del="'+esc(x.id)+'" aria-label="ลบรายการ">🗑️</button>':'')+'</li>').join('')+'</ul>':'')
   +'<p class="wln">กระเป๋านี้เป็นสมุดจดของคุณ ใช้ร่วมกันทุกพอร์ตจริง เว็บไม่รับฝากหรือโอนเงินจริง'+(R>0?' · เงินบาทแปลงเป็นดอลลาร์ตามเรตวันที่จด ยอดบาทจึงขยับตามเรตได้':'')+'</p></div>';
  const q=s=>O.box.querySelector(s), E=k=>q('[data-w='+k+']');
  E('x').onclick=O.close; E('eye').onclick=()=>{ see=!see; draw(); }; E('in').onclick=()=>{ mode=mode==='in'?'':'in'; draw(); }; E('out').onclick=()=>{ mode=mode==='out'?'':'out'; draw(); }; E('buy').onclick=()=>O.buy();
  O.box.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ if(!b.dataset.sure){ b.dataset.sure=1; b.textContent='ลบ?'; setTimeout(()=>{ if(b.isConnected){ delete b.dataset.sure; b.textContent='🗑️'; } },2500); return; } const o=PF.load(); o.wal=PF.wal(o).filter(m=>m.id!==b.dataset.del); PF.save(o); O.change&&O.change(0); draw(); });
  if(mode) bind(q,R,C); }
function form(R){ return '<div class="wlf"><div class="wlc" id="wlc"></div><div class="wlr"><input id="wlv" type="number" inputmode="decimal" min="0" step="any" aria-label="จำนวนเงิน" placeholder="จำนวนเงิน">'+(R>0?'<div class="wlu"><button type="button" data-u="thb">บาท</button><button type="button" data-u="usd">$</button></div>':'')+'</div><p class="wls" id="wls" role="status">&nbsp;</p><button type="button" class="wlg" id="wlg"></button></div>'; }
function bind(q,R,C){ const v=q('#wlv'), S=q('#wls'), G=q('#wlg'), out=mode==='out'; let all=false; const val=()=>all?C:(+v.value||0)/(unit==='thb'?R:1);
  const upd=()=>{ const a=val(); S.className='wls'; S.innerHTML=a>0?(unit==='thb'?'เท่ากับ $'+f2(a)+' (เรต '+R.toFixed(2)+')':R>0?'ประมาณ ฿'+f0(a*R):'&nbsp;'):out?'ถอนได้ไม่เกิน '+(see?usd(Math.max(0,C)):'ยอดที่มี'):'ใส่จำนวนที่เติมเข้ามาพักไว้'; G.textContent=out?'ถอนออก':'เติมเข้ากระเป๋า'; O.box.querySelectorAll('[data-u]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.u===unit)); };
  const chips=()=>{ q('#wlc').innerHTML=(out?[[.25,'25%'],[.5,'ครึ่งหนึ่ง'],[.75,'75%'],[1,'ทั้งหมด']]:(unit==='thb'?[1000,5000,10000,50000]:[50,100,500,1000]).map(n=>[n,(unit==='thb'?'฿':'$')+n.toLocaleString('en-US')])).map(c=>'<button type="button" data-c="'+c[0]+'">'+c[1]+'</button>').join('');
    O.box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ const n=+b.dataset.c; if(out){ all=n===1; v.value=C>0?(C*n*(unit==='thb'?R:1)).toFixed(2):''; } else v.value=n; upd(); }); };
  v.oninput=()=>{ all=false; upd(); }; O.box.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{ unit=b.dataset.u; all=false; v.value=''; chips(); upd(); }); chips(); upd();
  const err=t=>{ S.className='wls wle'; S.textContent=t; };
  G.onclick=()=>{ const a=val(); if(!(a>=.01)) return err('ใส่จำนวนเงินก่อน'); if(a>1e9) return err('จำนวนมากเกินไป'); if(out&&a>C+.005) return err('ถอนได้ไม่เกินเงินที่มีในกระเป๋า');
    const o=PF.load(); PF.cashAdd(o,out?-Math.min(a,C):a,unit==='thb'&&!all?{th:+v.value,fx:R}:{}); PF.save(o); mode=''; window.track&&track(out?'wallet-out':'wallet-in'); O.change&&O.change(out?-a:a); draw(); }; }
window.WALLET={open,short,usd,f2};
})();
