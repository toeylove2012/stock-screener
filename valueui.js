/* หน้าคัดหุ้น 4 ด่าน (value.html): 4 แท็บ คัดหุ้น · แผนแบ่งเงิน · ขายดีไหม · เกมฝึกใจ  ตัวคำนวณอยู่ใน value.js */
(function(){
const $=s=>document.querySelector(s), esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }, SS=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
const n0=v=>Math.round(v).toLocaleString('en-US'), n1=v=>(+v).toFixed(1);
let J=null, G=[], BY={}, RATE=33, idx='', q='', fresh=[];
const B=v=>'฿'+n0(v), BK=v=>v>=1e6?(v/1e6).toFixed(1)+' ล้าน':v>=1e5?(v/1e5).toFixed(1)+' แสน':v>=1e4?(v/1e4).toFixed(1)+' หมื่น':B(v);

/* ---------- ข้อมูล: โหลดใหม่เองทุก 5 นาที และเมื่อกลับมาที่หน้านี้ ---------- */
async function load(first){
  try{ const r=await fetch('data.json',{cache:'no-cache'}); if(!r.ok) throw 0; const j=await r.json(); if(J&&j.updated_at===J.updated_at){ stamp(); return; }
    J=j; const num=(j.macro&&j.macro.num)||{}, tnx=num.tnx&&num.tnx.v; if(num.thb&&num.thb.v>0) RATE=num.thb.v;
    G=j.stocks.filter(d=>d.px!=null).map(d=>VALUE.grade(d,tnx)); BY={}; G.forEach(o=>BY[o.t]=o);
    diff(); stamp(); pick(); if(first){ plan(); exit(); } else exitOut();
  }catch(e){ if(first) $('#p-pick').innerHTML='<div class="box no">โหลดข้อมูลไม่สำเร็จ <button class="ch" onclick="location.reload()">ลองใหม่</button></div>'; }
}
const day=()=>String(J.updated_at||'').slice(0,10);
function diff(){ /* เทียบกับรายชื่อของวันก่อน → ป้าย "เข้าใหม่" */
  const now=VALUE.picks(G,12).map(o=>o.t), s=LS('valSeen',null);
  if(!s) SS('valSeen',{d:day(),l:now,p:null}); else if(s.d!==day()) SS('valSeen',{d:day(),l:now,p:s.l}); else SS('valSeen',{d:s.d,l:now,p:s.p});
  const p=LS('valSeen',{}).p; fresh=Array.isArray(p)?now.filter(t=>!p.includes(t)):[]; }
function stamp(){ const t=new Date(J.updated_at); if(isNaN(t)) return; const m=Math.max(0,Math.round((Date.now()-t)/6e4));
  $('#stamp').textContent='ข้อมูล '+t.toLocaleString('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' น. · '+(m<60?m+' นาทีก่อน':m<2880?Math.round(m/60)+' ชม.ก่อน':Math.round(m/1440)+' วันก่อน'); }
setInterval(()=>{ if(!document.hidden) load(); },3e5);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) load(); });

/* ---------- 1) คัดหุ้น ---------- */
const priceTxt=o=>{ const k=o.p/o.fair-1; return o.mos>=0?'ถูกกว่าเกณฑ์ <b>'+n0(o.mos)+'%</b>':'แพงกว่าเกณฑ์ <b>'+n0(k*100)+'%</b>'; };
function card(o){ const d=o.d, kn=LS('valKnow',{})[o.t], P=typeof personaOf==='function'?personaOf(d):null, L=(c,i,t)=>'<li class="'+c+'"><i>'+i+'</i><span>'+t+'</span></li>', yn=(b,t)=>L(b?'y':'x',b?'✓':'✕',t);
  const v=x=>x==null?'ไม่มีข้อมูล':n0(x)+'%';
  return '<article class="box c" data-t="'+esc(o.t)+'"><div class="h"><div class="pc" data-c="'+esc(o.t)+'"></div><div class="n"><b>'+esc(o.t)+'</b>'+(fresh.includes(o.t)?'<em class="new">เข้าใหม่</em>':'')+'<span>'+esc(d.n)+' · '+esc(d.sec)+'</span></div>'
    +'<div class="px">$'+Number(d.px).toLocaleString('en-US',{maximumFractionDigits:2})+(d.chg!=null?'<small class="'+(d.chg>=0?'up':'dn')+'">'+(d.chg>=0?'▲ ':'▼ ')+Math.abs(d.chg).toFixed(1)+'%</small>':'')+'</div></div>'
    +(o.skip?'<div class="w">ใช้สูตรนี้ไม่ได้: '+esc(o.skip)+'</div>'
     :'<p class="big">'+priceTxt(o)+' · คะแนน '+o.score+'/100</p><ul class="g4">'
      +yn(o.q,'<b>ธุรกิจแกร่ง</b> ทุน 100 บาททำกำไรปีละ '+n0(d.roe)+' บาท'+(o.bank?'':' ขายของ 100 เหลือกำไรจากงาน '+n0(d.om))+' ยอดขาย'+(d.g>=0?'โต ':'หด ')+n0(Math.abs(d.g))+'%')
      +yn(o.h,'<b>การเงินมั่นคง</b> '+(o.bank?'กำไรสุทธิ '+v(d.nm)+' ของรายได้ (ธนาคารและประกันดูหนี้แบบปกติไม่ได้)':'หนี้ '+(d.de==null?'ไม่มีข้อมูล':n1(d.de)+' เท่าของทุน')+' เงินสดเหลือจริง '+v(o.fm)+' ของรายได้'))
      +yn(o.m,'<b>ราคามีส่วนลด</b> จ่าย '+n1(o.p)+' เท่าของกำไร เกณฑ์ให้ไม่เกิน '+n1(o.fair)+' เท่า')
      +'</ul>'+o.warn.map(w=>'<div class="w">⚠️ '+esc(w)+'</div>').join(''))
    +'<label class="kn"><input type="checkbox" data-kn="'+esc(o.t)+'"'+(kn?' checked':'')+'><span><b>ด่านของคุณ:</b> ฉันรู้ว่าบริษัทนี้หาเงินจากอะไร'+(P&&P.desc?' <span class="mu">('+esc(P.desc)+')</span>':'')+'</span></label>'
    +'<div class="ac"><a class="b" href="./#'+encodeURIComponent(o.t)+'" data-s="'+esc(o.t)+'">ดูข่าวและกราฟ</a><a class="b p" href="home.html?add='+encodeURIComponent(o.t)+'">＋ เข้าตึก</a></div></article>'; }
function pics(root){ if(typeof charSVG!=='function') return; root.querySelectorAll('.pc[data-c]').forEach(e=>{ const o=BY[e.dataset.c]; e.removeAttribute('data-c'); if(o) try{ e.innerHTML=charSVG(o.d); }catch(x){} }); }
function pick(){ const el=$('#p-pick');
  if(!$('#vq')){ el.innerHTML='<div class="box hd"><h2 id="vh"></h2><p class="mu">ราคาเปลี่ยน รายชื่อก็เปลี่ยน หน้านี้คำนวณใหม่เองทุกครั้งที่มีข้อมูลรอบใหม่</p>'
     +'<div class="fl" id="vf"></div><label style="display:block;margin-top:12px"><span class="mu">เช็กหุ้นที่คุณสนใจ</span><input class="in" id="vq" type="search" placeholder="พิมพ์ชื่อย่อหรือชื่อบริษัท เช่น AAPL" autocomplete="off"></label></div><div id="vp" hidden></div><div id="vo"></div>';
    $('#vq').oninput=e=>{ q=e.target.value.trim(); out(); };
    el.addEventListener('change',e=>{ const t=e.target.dataset.kn; if(!t) return; const k=LS('valKnow',{}); if(e.target.checked) k[t]=1; else delete k[t]; SS('valKnow',k); }); }
  out(); proof(); }
function out(){ const inI=o=>!idx||(o.d.th||[]).includes(idx), A=G.filter(inI), pass=A.filter(o=>o.pass&&!o.trap), trap=A.filter(o=>o.trap).sort((a,b)=>b.score-a.score), top=VALUE.picks(G,9,idx);
  $('#vh').textContent='ผ่านเกณฑ์ '+pass.length+' จาก '+A.length+' ตัว';
  $('#vf').innerHTML=[['','ทั้งหมด'],['S&P 500','S&P 500'],['Nasdaq-100','Nasdaq 100']].map(x=>'<button class="ch" data-i="'+esc(x[0])+'" aria-pressed="'+(idx===x[0])+'">'+esc(x[1])+'</button>').join('');
  $('#vf').querySelectorAll('button').forEach(b=>b.onclick=()=>{ idx=b.dataset.i; out(); });
  const O=$('#vo');
  if(q){ const Q=q.toUpperCase(), r=G.filter(o=>o.t.startsWith(Q)||String(o.d.n).toUpperCase().includes(Q)).sort((a,b)=>(b.t===Q)-(a.t===Q)||(b.d.mc||0)-(a.d.mc||0)).slice(0,6);
    O.innerHTML=r.length?'<div class="gr">'+r.map(card).join('')+'</div>':'<div class="box no">ไม่พบ "'+esc(q)+'" ในหุ้น S&amp;P 500 และ Nasdaq 100</div>'; pics(O); return; }
  const rest=pass.filter(o=>!top.includes(o));
  O.innerHTML=(top.length?'<div class="gr">'+top.map(card).join('')+'</div>':'<div class="box no">วันนี้ไม่มีตัวไหนผ่านครบ ซึ่งเป็นเรื่องปกติเวลาตลาดแพง</div>')
    +(rest.length?'<h3 class="sec">ผ่านเหมือนกัน แต่หมวดซ้ำกับข้างบน</h3><p class="mu">แสดงข้างบนหมวดละไม่เกิน 2 ตัว จะได้ไม่กระจุก</p><div class="fl">'+rest.map(o=>'<button class="ch" data-g="'+esc(o.t)+'">'+esc(o.t)+'</button>').join('')+'</div>':'')
    +(trap.length?'<h3 class="sec">ถูก แต่มีสัญญาณเตือน '+trap.length+' ตัว</h3><p class="mu">ตัวเลขเข้าเกณฑ์ แต่ P/E ต่ำอาจหลอกตา แตะเพื่อดูว่าต้องระวังอะไร</p><div class="fl">'+trap.map(o=>'<button class="ch" data-g="'+esc(o.t)+'">⚠️ '+esc(o.t)+'</button>').join('')+'</div>':'')
    +'<details class="box how"><summary>เกณฑ์คิดยังไง</summary><ul><li><b>ด่าน 1 เข้าใจธุรกิจ</b> คุณติ๊กเอง คอมพิวเตอร์ตอบแทนไม่ได้</li><li><b>ด่าน 2 ธุรกิจแกร่ง</b> ROE ตั้งแต่ 15% กำไรจากการดำเนินงานตั้งแต่ 15% และยอดขายไม่หด (ธนาคารใช้ ROE 12%)</li><li><b>ด่าน 3 การเงินมั่นคง</b> หนี้ไม่เกินทุน และเงินสดเหลือตั้งแต่ 5% ของรายได้ (ธนาคารและประกันดูกำไรสุทธิ 15% แทน)</li><li><b>ด่าน 4 ราคามีส่วนลด</b> P/E ต่ำกว่าเกณฑ์อย่างน้อย 15% โดยเกณฑ์ใช้สูตรของเกรแฮม (8.5 + 2 × การเติบโต) × 4.4 ÷ ดอกเบี้ย คิดการเติบโตให้ไม่เกิน 10% และใช้ P/E ตัวที่แพงกว่าระหว่างย้อนหลังกับคาดการณ์</li></ul><p>สูตรนี้เข้มกับหุ้นโตเร็ว จึงมักบอกว่าหุ้นดังแพง รายชื่อมักเป็นหุ้นการเงินเยอะเพราะ P/E ต่ำทั้งกลุ่ม และมองไม่เห็นข่าว คดีความ หรือคู่แข่งใหม่ ราคาอัปเดตวันละหลายรอบในวันที่ตลาดเปิด ส่วนงบการเงินอัปเดตวันละครั้ง ไม่ใช่ราคาวินาทีต่อวินาที</p></details>';
  O.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{ q=b.dataset.g; $('#vq').value=q; out(); $('#vq').scrollIntoView({block:'center'}); }); pics(O); }

/* ---------- ผลงานของเกณฑ์: อ่าน data/picks.json (จดโดย scripts/picks.js) ---------- */
let LOG=null;
fetch('data/picks.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{ LOG=j; proof(); }).catch(()=>{});
const sg=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(1)+'%', cc=v=>v>=0?'up':'dn', dth=s=>new Date(s+'T12:00:00Z').toLocaleDateString('th-TH',{day:'numeric',month:'short',timeZone:'UTC'});
function proof(){ const el=$('#vp'); if(!el||!J) return; const X=LOG&&Array.isArray(LOG.days)?LOG.days.filter(x=>x&&x.p&&x.s>0):[]; if(!X.length){ el.hidden=true; return; } el.hidden=false;
  const spx=J.macro&&J.macro.num&&J.macro.num.spx&&J.macro.num.spx.v, live=x=>{ const P=k=>BY[k]?BY[k].d.px:(LOG.last||{})[k], K=Object.keys(x.p).filter(P); return K.length&&spx?[K.reduce((s,k)=>s+(P(k)/x.p[k]-1)*100,0)/K.length,(spx/x.s-1)*100]:null; };
  const done=X.filter(x=>x.r&&x.r[0]!=null), f=X[0], end=new Date(Date.parse(f.d)+30*864e5).toISOString().slice(0,10), op=o=>el.dataset.open==='1';
  let sum,body='';
  if(done.length){ const a=done.reduce((s,x)=>s+x.r[0],0)/done.length, b=done.reduce((s,x)=>s+x.r[1],0)/done.length, w=done.filter(x=>x.r[0]>x.r[1]).length;
    sum='ถือครบ 30 วันแล้วเฉลี่ย <b class="'+cc(a)+'">'+sg(a)+'</b> เทียบ S&amp;P 500 <b class="'+cc(b)+'">'+sg(b)+'</b>';
    body='<p>ชนะดัชนี '+w+' จาก '+done.length+' วันที่จด'+(done.length<20?' ยังน้อยเกินกว่าจะสรุป':'')+' '+(a>=b?'':'ตอนนี้เกณฑ์นี้แพ้ดัชนี')+'</p>'; }
  else sum='เริ่มจดผลแล้ว '+X.length+' วัน รู้ผลชุดแรก '+dth(end);
  const row=(x,v,t)=>'<tr><td>'+dth(x.d)+'<small>'+Object.keys(x.p).map(esc).join(' ')+'</small></td><td>'+t+'</td><td class="'+(v?cc(v[0]):'')+'">'+(v?sg(v[0]):'–')+'</td><td class="'+(v?cc(v[1]):'')+'">'+(v?sg(v[1]):'–')+'</td></tr>';
  const rows=[...X].reverse().slice(0,10).map(x=>x.r?(x.r[0]==null?'':row(x,x.r,'ครบแล้ว')):row(x,x.d===X[X.length-1].d?null:live(x),x.d===X[X.length-1].d?'เพิ่งจด':'ผ่านมา '+Math.max(0,Math.round((Date.parse(day())-Date.parse(x.d))/864e5))+' วัน')).join('');
  el.innerHTML='<details class="box how"'+(op()?' open':'')+'><summary><span>📒 เกณฑ์นี้ใช้ได้จริงไหม<small>'+sum+'</small></span></summary>'+body+'<table class="pf"><thead><tr><th>วันที่ผ่านเกณฑ์</th><th>สถานะ</th><th>หุ้นเฉลี่ย</th><th>S&amp;P 500</th></tr></thead><tbody>'+rows+'</tbody></table><p class="mu">ทุกวันทำการ ระบบจดหุ้นที่โชว์ในหน้านี้ไว้เอง แล้วดูว่าอีก 30 วันราคาเปลี่ยนไปเท่าไร โดยสมมุติว่าแบ่งเงินเท่ากันทุกตัว ไม่รวมปันผลและค่าธรรมเนียม ผลที่ครบแล้วไม่แก้ย้อนหลังและไม่ลบวันที่แพ้ · ผลในอดีตไม่รับประกันอนาคต</p></details>';
  el.querySelector('details').ontoggle=e=>{ el.dataset.open=e.target.open?'1':''; }; }

/* ---------- 2) แผนแบ่งเงิน ---------- */
const TIER=[
 {n:'เริ่มต้น',min:0,to:1000,f:'สร้างนิสัยก่อนสร้างพอร์ต',d:'เงินก้อนเล็ก รายได้ที่หาเพิ่มได้สำคัญกว่าผลตอบแทน กองทุนดัชนีช่วยให้ได้เรียนรู้ตลาดโดยไม่ต้องเดาหุ้นรายตัว',q:'ในจดหมายถึงผู้ถือหุ้นปี 2013 บัฟเฟตต์เล่าว่าเงินที่จะทิ้งไว้ให้ภรรยา ให้ลงกองทุนดัชนี S&P 500 ค่าธรรมเนียมต่ำ 90% และพันธบัตรระยะสั้น 10%',a:[['กองทุนดัชนี S&P 500 (เช่น VOO)',65,'แกนหลัก กระจาย 500 บริษัท'],['กองทุนดัชนี Nasdaq 100 (เช่น QQQM)',25,'หุ้นเทคเยอะ แกว่งแรงกว่า'],['เงินสด',10,'ฝึกมีเงินสำรองติดมือ']],k:['มีเงินฉุกเฉินแยกไว้ 3–6 เดือนก่อน','เติมเงินสม่ำเสมอทุกเดือน','อ่าน P/E กับ ROE ให้เข้าใจ']},
 {n:'เริ่มคัด',min:1000,to:10000,f:'แกนดัชนี แล้วเริ่มเลือกหุ้นเอง',d:'เก็บดัชนีไว้ครึ่งหนึ่ง แล้วใช้ส่วนที่เหลือฝึกเลือกบริษัทที่เข้าใจจริงและราคาไม่แพง 2–3 ตัว',q:'แนวคิดจากจดหมายปี 2008: จะซื้อถุงเท้าหรือซื้อหุ้น เขาชอบของคุณภาพดีตอนลดราคา',a:[['กองทุนดัชนี',50,'S&P 500 ราว 35 + Nasdaq 100 ราว 15'],['หุ้นรายตัว 2–3 ตัว',40,'เลือกจากตัวที่ผ่าน 4 ด่านและคุณเข้าใจ'],['เงินสด',10,'ไว้ใช้ตอนตลาดลดราคา']],k:['อธิบายได้ใน 2 ประโยคว่าบริษัทหาเงินยังไง','ไม่ซื้อเพราะเห็นราคาวิ่ง','หุ้นตัวเดียวไม่เกิน 15–20% ของพอร์ต']},
 {n:'สะสมของดี',min:10000,to:100000,f:'ถือธุรกิจเยี่ยมให้นาน',d:'เงินเริ่มใหญ่พอให้ทบต้นเห็นผล เน้นบริษัทที่คู่แข่งแย่งลูกค้ายาก และซื้อขายให้น้อยลง',q:'แนวคิดจากจดหมายปี 1989: ซื้อบริษัทที่ยอดเยี่ยมในราคาพอสมควร ดีกว่าซื้อบริษัทพอใช้ในราคายอดเยี่ยม',a:[['หุ้นธุรกิจแกร่ง 4–6 ตัว',52,'ต่างหมวดกัน'],['กองทุนดัชนี',30,'กันพลาดจากการเลือกเอง'],['เงินสดหรือพันธบัตรสั้น',18,'รอจังหวะ และช่วยให้นอนหลับ']],k:['เอาปันผลกลับไปลงทุนต่อ','ทบทวนงบอย่างน้อยปีละครั้ง','ไม่ขายเพียงเพราะกำไร 20–30%']},
 {n:'รักษาเงิน',min:100000,to:null,f:'ไม่พลาดหนัก สำคัญกว่าชนะเร็ว',d:'พอร์ตใหญ่ขาดทุนครั้งเดียวก็ใช้เวลานานกว่าจะกลับมา จึงถือเงินสำรองมากขึ้น',q:'แนวคิดจากจดหมายปี 2004: กลัวตอนคนอื่นโลภ และโลภตอนคนอื่นกลัว',a:[['หุ้นธุรกิจแกร่ง 5–8 ตัว',55,'ตัวที่มั่นใจและติดตามไหว'],['กองทุนดัชนี',20,'โตไปกับตลาด'],['เงินสดหรือพันธบัตรสั้น',25,'รับดอกเบี้ยระหว่างรอ']],k:['ดูภาษีและค่าเงินบาทให้ครบ','แบ่งไม้เวลาซื้อ','พิจารณาปรึกษาผู้แนะนำการลงทุนที่มีใบอนุญาต']}];
const COL=['#1e5b43','#c79a2b','#8d97ab'], tierOf=u=>TIER.findIndex(t=>t.to==null||u<t.to);
let cap=Math.max(0,+LS('valCap',17000))||17000;
const held=()=>{ try{ return PF.summary(PF.realLots(),J.stocks,day()); }catch(e){ return {val:0,pos:[]}; } };
function plan(){ const h=held(), el=$('#p-plan');
  el.innerHTML='<div class="box hd"><h2>ถ้ามีเงินเท่านี้ แบ่งยังไงดี</h2><p class="mu">ตัวอย่างการแบ่งตามขนาดเงิน ปรับตามความเสี่ยงที่คุณรับไหว</p><label style="display:block;margin-top:12px"><span class="mu">เงินลงทุนของคุณ (บาท)</span><input class="in" id="cp" type="number" inputmode="numeric" min="0" step="1000"></label><div class="fl">'
   +[5000,17000,50000,200000,1000000,5000000].map(v=>'<button class="ch" data-v="'+v+'">'+B(v)+'</button>').join('')+(h.val>0?'<button class="ch" data-v="'+Math.round(h.val*RATE)+'">📒 เท่าพอร์ตจริงของฉัน</button>':'')+'</div><div class="st" id="ct"></div></div><div id="co"></div>';
  const i=$('#cp'); i.value=cap; i.oninput=()=>{ cap=Math.max(0,Math.min(+i.value||0,1e10)); SS('valCap',cap); planOut(); };
  el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ i.value=b.dataset.v; i.oninput(); }); planOut(); }
function planOut(){ const u=cap/RATE, k=tierOf(u), T=TIER[k];
  $('#ct').innerHTML=TIER.map((t,i)=>'<div class="'+(i===k?'on':'')+'"><b>'+t.n+'</b>'+(t.to?'ไม่ถึง '+BK(t.to*RATE):'มากกว่านั้น')+'</div>').join('');
  $('#co').innerHTML='<div class="two"><div class="box pad"><h3>'+T.f+'</h3><p class="mu">'+T.d+'</p><div class="al">'+T.a.map((a,i)=>'<span style="width:'+a[1]+'%;background:'+COL[i]+'"></span>').join('')+'</div>'
   +T.a.map((a,i)=>'<div class="row"><div><span style="color:'+COL[i]+'" aria-hidden="true">■</span> '+esc(a[0])+'<small>'+a[2]+'</small></div><b>'+B(cap*a[1]/100)+' · '+a[1]+'%</b></div>').join('')+'</div>'
   +'<div class="box pad"><h3>'+(T.to?'ก่อนไปขั้นต่อไป ('+B(T.to*RATE)+')':'สิ่งที่ต้องรักษา')+'</h3>'+T.k.map(x=>'<div class="row"><div>'+x+'</div></div>').join('')+(T.to?'<div class="fl"><button class="ch" id="cn">ลองดูตอนถึง '+B(T.to*RATE)+' ›</button></div>':'')+'<p class="mu" style="margin-top:14px">💬 '+esc(T.q)+'</p></div></div>';
  const n=$('#cn'); if(n) n.onclick=()=>{ const i=$('#cp'); i.value=Math.ceil(T.to*RATE); i.oninput(); }; }

/* ---------- 3) ขายดีไหม ---------- */
let X={t:'',c:1000,v:2000,a:false,b:false,n:false};
function exit(){ const H=held().pos.filter(p=>p.q>1e-9&&p.val>0), el=$('#p-exit');
  el.innerHTML='<div class="box hd"><h2>กำไรแล้ว ขายดีไหม</h2><p class="mu">เช็ก 3 เหตุผลที่นักลงทุนเน้นคุณค่าใช้ตัดสินใจขาย "ได้กำไรแล้ว" ไม่ใช่หนึ่งในนั้น</p></div><div class="two"><div class="box pad"><label><span class="mu">หุ้นที่ถืออยู่</span><select class="in" id="xt"><option value="">กรอกเอง</option>'+H.map(p=>'<option value="'+esc(p.t)+'">'+esc(p.t)+' (จากพอร์ตของฉัน)</option>').join('')+'</select></label>'
   +'<div class="two" style="grid-template-columns:1fr 1fr;margin:12px 0"><label><span class="mu">ทุน (บาท)</span><input class="in" id="xc" type="number" inputmode="numeric" min="0"></label><label><span class="mu">ตอนนี้ (บาท)</span><input class="in" id="xv" type="number" inputmode="numeric" min="0"></label></div>'
   +[['a','ธุรกิจพังถาวรแล้ว','เช่น เสียลูกค้าให้คู่แข่งขาดลอย หรือผู้บริหารโกง ข้อนี้คุณต้องตัดสินเอง'],['b','ราคาแพงกว่าที่ควรมากกว่า 50%','ถ้าเลือกหุ้นจากพอร์ต ระบบติ๊กให้จากข้อมูลล่าสุด'],['n','เจอตัวที่ดีกว่าและถูกกว่าชัดเจน','ดูได้ในแท็บ "วันนี้ผ่านเกณฑ์"']].map(c=>'<label class="ck"><input type="checkbox" data-x="'+c[0]+'"><span><b>'+c[1]+'</b><small>'+c[2]+'</small></span></label>').join('')
   +'</div><div><div id="xo"></div><div class="box pad cht" id="xg"></div></div></div>';
  if(H.length&&!X.t){ X.t=H.sort((a,b)=>b.val-a.val)[0].t; }
  const fill=()=>{ const p=H.find(p=>p.t===X.t); if(p){ X.c=Math.round(p.cost*RATE); X.v=Math.round(p.val*RATE); const o=BY[X.t]; X.b=!!(o&&!o.skip&&o.p/o.fair>1.5); } $('#xt').value=p?X.t:''; $('#xc').value=X.c; $('#xv').value=X.v; el.querySelectorAll('[data-x]').forEach(i=>i.checked=X[i.dataset.x]); exitOut(); };
  $('#xt').onchange=e=>{ X.t=e.target.value; X.a=X.b=X.n=false; fill(); };
  $('#xc').oninput=e=>{ X.c=Math.max(0,+e.target.value||0); exitOut(); }; $('#xv').oninput=e=>{ X.v=Math.max(0,+e.target.value||0); exitOut(); };
  el.querySelectorAll('[data-x]').forEach(i=>i.onchange=()=>{ X[i.dataset.x]=i.checked; exitOut(); }); fill(); }
function exitOut(){ if(!$('#xo')) return; const g=X.v-X.c, pc=X.c>0?g/X.c*100:0, o=X.t&&BY[X.t];
  const R=X.a?['r','เข้าเหตุผลขายข้อที่หนักที่สุด','ถ้าธุรกิจพังถาวรจริง ราคาทุนไม่ใช่เหตุผลให้ถือต่อ ลองถามตัวเองว่า ถ้าวันนี้ยังไม่มีหุ้นตัวนี้ จะซื้อไหม']
   :X.b||X.n?['m','มีเหตุผลให้ลดสัดส่วน','หลายคนใช้วิธีลดบางส่วน เช่น 25–30% ('+B(X.v*.25)+' ถึง '+B(X.v*.3)+') แทนการขายหมด เพราะราคาแพงแล้วยังแพงต่อได้อีกนาน']
   :['','ยังไม่เข้าเหตุผลขายสักข้อ','ได้กำไรอย่างเดียวไม่ใช่เหตุผลขายของแนวนี้ แต่ถ้าต้องใช้เงินเร็วๆ นี้ หรือหุ้นตัวเดียวใหญ่จนนอนไม่หลับ การลดบางส่วนก็สมเหตุสมผล'];
  $('#xo').innerHTML='<div class="vd '+R[0]+'"><h3>'+R[1]+'</h3><p>'+R[2]+'</p><p style="margin-top:8px"><b class="'+(g>=0?'up':'dn')+'">'+(g>=0?'กำไร ':'ขาดทุน ')+B(Math.abs(g))+' ('+(g>=0?'+':'−')+n1(Math.abs(pc))+'%)</b>'+(o?' · '+esc(X.t)+' '+(o.skip?esc(o.skip):priceTxt(o)):'')+'</p></div>'; chart(X.v); }
function chart(s){ const S=[['ถ้าโตปีละ 10%',.10,'#1e5b43'],['ถ้าโตปีละ 5%',.05,'#c79a2b'],['ขายแล้วเก็บเงินสด',0,'#8d97ab']], W=520,H=210,L=8,T=12,bt=26, mx=s*Math.pow(1.1,10)*1.05||1, x=y=>L+y/10*(W-L*2), y=v=>T+(1-v/mx)*(H-T-bt);
  $('#xg').innerHTML='<h3>ถือต่ออีก 10 ปี เทียบกับขายเก็บเงินสด</h3><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="กราฟเงินใน 10 ปี">'+[0,5,10].map(k=>'<line x1="'+x(k)+'" x2="'+x(k)+'" y1="'+T+'" y2="'+(H-bt)+'" stroke="#e3e6f8"/><text x="'+x(k)+'" y="'+(H-6)+'" font-size="14" fill="#5d6490" text-anchor="'+(k===0?'start':k===10?'end':'middle')+'">'+(k?'ปีที่ '+k:'วันนี้')+'</text>').join('')
   +S.map(l=>'<polyline fill="none" stroke="'+l[2]+'" stroke-width="3" stroke-linejoin="round" points="'+Array.from({length:11},(_,k)=>x(k).toFixed(1)+','+y(s*Math.pow(1+l[1],k)).toFixed(1)).join(' ')+'"/>').join('')+'</svg><div class="lg">'+S.map(l=>'<div><i style="background:'+l[2]+'"></i>'+l[0]+'<b>'+B(s*Math.pow(1+l[1],10))+'</b></div>').join('')+'</div><p class="mu" style="margin-top:10px">เส้นเรียบเป็นการสมมุติ ของจริงขึ้นลงแรง ปี 2008 ดัชนี S&amp;P 500 ลดลงราว 37% ในปีเดียว</p>'; }

/* ---------- 4) เกมฝึกใจ: 6 เหตุการณ์ ---------- buy=ซื้อด้วยเงินสดในพอร์ต, add=เงินออมใหม่ (ไม่นับเป็นกำไร), sell=สัดส่วนที่ขาย */
const EV=[
 {e:'😱',m:-.2,t:'ดอกเบี้ยขึ้น หุ้นเทคร่วงหนัก',d:'พอร์ตหุ้นของคุณลดลง 20% ข่าวพาดหัวว่าจบยุคหุ้นเทค คุณมีเงินสดเหลืออยู่',c:[['ใช้เงินสดซื้อเพิ่มในกองทุนดัชนี',{buy:1},20,'กล้าซื้อของดีตอนลดราคา แต่ไม่มีใครรู้ว่าจุดต่ำสุดอยู่ไหน หลายคนจึงแบ่งซื้อหลายครั้ง'],['ถือเฉยๆ รอดูก่อน',{},12,'ไม่ขายตามความกลัวก็ชนะไปครึ่งทางแล้ว'],['ขายหมด รอขาขึ้นค่อยกลับมา',{sell:1},0,'ขาดทุนในกระดาษกลายเป็นขาดทุนจริง และการเดาจังหวะกลับเข้ายากกว่าที่คิด']]},
 {e:'📉',m:-.1,t:'บริษัทที่ถือ กำไรต่ำกว่าคาดเล็กน้อย',d:'ต้นทุนสูงขึ้นชั่วคราว ลูกค้ายังอยู่ครบ แต่ตลาดเทขาย พอร์ตลดลง 10%',c:[['เช็กแล้วธุรกิจยังดี ถือต่อและเติมเงินออม ฿1,500',{add:1500},18,'แยกปัญหาชั่วคราวออกจากปัญหาถาวรได้ นี่คือทักษะสำคัญที่สุด'],['ขายครึ่งหนึ่งให้สบายใจ',{sell:.5},6,'ช่วยให้นอนหลับ แต่เหตุผลมาจากอารมณ์ ไม่ใช่ธุรกิจ'],['ขายหมด ไปซื้อตัวที่กำลังวิ่ง',{sell:1},0,'ขายของถูกไปไล่ของแพง เป็นวงจรที่ทำให้คนส่วนใหญ่แพ้ดัชนี']]},
 {e:'🎉',m:.35,t:'ตลาดฟื้นแรง',d:'พอร์ตหุ้นเพิ่มขึ้น 35% เพื่อนบอกให้รีบขายก่อนจะลง',c:[['ถือต่อ เพราะเหตุผลที่ซื้อยังอยู่',{},18,'กำไรไม่ใช่เหตุผลขาย ถ้าธุรกิจยังดีและราคายังไม่เกินไป'],['เติมเงินออม ฿3,000 ตามแผนเดิม',{add:3000},16,'ทำตามแผนไม่ว่าตลาดจะขึ้นหรือลง เรียบง่ายแต่ทำยาก'],['ขายหมด เก็บเงินสด',{sell:1},4,'คำถามที่ยากกว่าคือจะกลับเข้ามาเมื่อไร']]},
 {e:'🤑',m:.45,t:'ทุกคนพูดถึง AI หุ้นพุ่งไม่หยุด',d:'พอร์ตหุ้นขึ้นอีก 45% บางตัว P/E เกิน 60 เท่า',c:[['ขายบางส่วน 25% ตัวที่แพงเกินไป',{sell:.25},18,'ลดความเสี่ยงตอนราคาเกินเหตุผล และมีเงินไว้ใช้รอบหน้า'],['กู้เงินมาซื้อเพิ่ม',{},-10,'หนี้ทำให้คนที่คิดถูกก็หมดตัวได้ ถ้าตลาดลงก่อนที่จะขึ้น'],['ถือเท่าเดิม เงินออมใหม่ ฿3,000 เก็บเป็นเงินสด',{cash:3000},15,'ไม่ไล่ราคา และเริ่มมีเงินรอโอกาส']]},
 {e:'😟',m:-.18,t:'ฟองสบู่เริ่มแฟบ',d:'ตลาดปรับลง 18% คนที่ซื้อบนยอดขาดทุนหนัก หุ้นดีหลายตัวกลับมาราคาน่าสนใจ',c:[['ใช้เงินสดครึ่งหนึ่งทยอยซื้อ',{buy:.5},14,'นี่คือเหตุผลที่ถือเงินสดไว้ และยังเหลืออีกครึ่งเผื่อลงต่อ'],['อยู่เฉยๆ ตามสัดส่วนเดิม',{},10,'ตลาดลง 10–20% เกิดขึ้นเป็นระยะอยู่แล้ว อยู่นิ่งได้ก็เก่ง'],['ตกใจ ขายหมด',{sell:1},0,'พลาดซ้ำแบบรอบแรก และมักพลาดช่วงฟื้นตัว']]},
 {e:'🏁',m:.22,t:'หลายปีผ่านไป พอร์ตโตขึ้น',d:'กำไรของบริษัทเพิ่มขึ้น หุ้นขึ้นตามอีก 22% คุณจะทำอะไรต่อ',c:[['ปรับแผนตามขนาดเงินใหม่ แล้วทำต่อ',{},12,'พอร์ตโตจากระบบและความนิ่ง ไม่ใช่การเดาตลาด'],['ถอน 40% ไปซื้อของที่อยากได้',{out:.4},3,'ให้รางวัลตัวเองได้ แต่ถอนมากไปก้อนหิมะจะไม่โต']]}];
let S;
function game(){ S={r:0,s:13600,c:3400,put:17000,p:0}; round(); }
const hud=()=>'<div class="hud"><div class="box"><b>'+Math.min(S.r+1,6)+'/6</b>รอบ</div><div class="box"><b>'+B(S.s+S.c)+'</b>พอร์ต</div><div class="box"><b>'+B(S.c)+'</b>เงินสด</div><div class="box"><b>'+S.p+'</b>คะแนนใจ</div></div>';
function round(){ const E=EV[S.r]; S.b0=S.s; S.s*=1+E.m; const dl=S.s-S.b0;
  $('#p-game').innerHTML=hud()+'<div class="box pad"><h2>'+E.e+' '+E.t+'</h2><p>'+E.d+'</p><p class="mu">พอร์ตหุ้น'+(dl>=0?'เพิ่มขึ้น ':'ลดลง ')+B(Math.abs(dl))+'</p>'+E.c.map((c,i)=>'<button class="op" data-c="'+i+'">'+c[0]+'</button>').join('')+'<div id="gf" aria-live="polite"></div></div>';
  $('#p-game').querySelectorAll('.op').forEach(b=>b.onclick=()=>{ const c=E.c[b.dataset.c], a=c[1];
    if(a.buy){ const k=S.c*a.buy; S.c-=k; S.s+=k; } if(a.add){ S.s+=a.add; S.put+=a.add; } if(a.cash){ S.c+=a.cash; S.put+=a.cash; } if(a.sell){ const k=S.s*a.sell; S.s-=k; S.c+=k; } if(a.out){ const k=(S.s+S.c)*a.out, fs=S.s/(S.s+S.c||1); S.s-=k*fs; S.c-=k*(1-fs); S.put-=k; }
    S.p=Math.max(0,Math.min(100,S.p+c[2])); $('#p-game').querySelectorAll('.op').forEach(x=>{ x.disabled=true; x.classList.toggle('on',x===b); }); $('#p-game').querySelector('.hud').outerHTML=hud();
    $('#gf').innerHTML='<div class="vd '+(c[2]>=12?'':c[2]>0?'m':'r')+'" style="margin:12px 0"><h3>'+(c[2]>=0?'+':'−')+Math.abs(c[2])+' คะแนน</h3><p>'+c[3]+'</p></div><button class="b p" style="width:100%" id="gn">'+(S.r<5?'ไปรอบต่อไป ›':'ดูผล ›')+'</button>';
    $('#gn').onclick=()=>{ if(S.r<5){ S.r++; round(); } else end(); scrollTo({top:0}); }; $('#gn').scrollIntoView({block:'nearest'}); }); }
function end(){ const v=S.s+S.c, g=v-S.put, T=S.p>=80?['🧘 ใจนิ่งดั่งภูเขา','ไม่ขายตอนกลัว ไม่ไล่ตอนโลภ']:S.p>=55?['🌳 นักลงทุนมีวินัย','คุมอารมณ์ได้ดีในหลายรอบ ลองดูรอบที่คะแนนน้อยว่าคิดอะไรอยู่']:['🌊 ยังไหลตามตลาด','ไม่เป็นไร รู้ตัวในเกมดีกว่ารู้ตัวด้วยเงินจริง'];
  $('#p-game').innerHTML='<div class="box pad" style="text-align:center"><h2>'+T[0]+'</h2><p class="mu">'+T[1]+'</p><div class="hud" style="grid-template-columns:repeat(3,1fr);margin:16px 0"><div><b>'+B(S.put)+'</b>เงินที่ใส่ไป</div><div><b>'+B(v)+'</b>พอร์ตตอนจบ</div><div><b>'+S.p+'/100</b>คะแนนใจ</div></div><p class="'+(g>=0?'up':'dn')+'"><b>'+(g>=0?'กำไร ':'ขาดทุน ')+B(Math.abs(g))+'</b></p><p class="mu">ตลาดในเกมเขียนบทไว้ให้ฟื้น ตลาดจริงไม่มีใครรับประกัน</p><div class="ac"><button class="b" id="g2">เล่นใหม่</button><button class="b p" id="g3">ดูหุ้นที่ผ่านเกณฑ์วันนี้</button></div></div>';
  $('#g2').onclick=game; $('#g3').onclick=()=>tab('pick'); window.track&&track('value-game'); if(window.WEEK&&WEEK.hit('game')) $('#p-game .ac').insertAdjacentHTML('beforebegin','<p class="mu">🎯 ครบ 1 เป้าหมายของสัปดาห์นี้แล้ว ดูได้ในตึก กดที่ 🪙</p>'); }

/* ---------- แท็บ ---------- */
function tab(k){ if(!$('#p-'+k)) k='pick'; document.querySelectorAll('.vt button').forEach(b=>b.setAttribute('aria-selected',b.dataset.p===k)); document.querySelectorAll('.pn').forEach(p=>p.hidden=p.id!=='p-'+k); try{ history.replaceState(history.state,'',k==='pick'?location.pathname+location.search:'#'+k); }catch(e){} scrollTo({top:0}); }
document.querySelectorAll('.vt button').forEach(b=>b.onclick=()=>tab(b.dataset.p));
game(); load(true).then(()=>{ const h=location.hash.slice(1); if(['plan','exit','game'].includes(h)) tab(h); });
})();
