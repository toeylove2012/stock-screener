/* 🌍 ภาพรวมโลกวันนี้ + แผนผังเหตุการณ์ + 🔔 หุ้นของฉันวันนี้ (ใช้ร่วมกันทั้งหมู่บ้านและหน้าตาราง)
   - ตัวเลขทุกตัวมาจากข้อมูลจริง: data.json (macro) · data/fed.json (ดอกเบี้ย Fed) · data/levels.json · events.json
   - ลูกศร "มักขึ้น/มักลง" = แนวโน้มที่เห็นบ่อยในอดีต ไม่ใช่คำทำนาย · แจ้งเตือนบอกแค่ "เกิดอะไรขึ้น" ไม่บอกให้ซื้อขาย */
(function(){
const W={};
/* แต่ละแถว: [ไอคอน, ชื่อ, ทิศ up/dn/mx, เหตุผล, กลุ่มหุ้นที่เกี่ยว] */
const EV={
 cut:['🏦','Fed ลดดอกเบี้ย','เงินกู้ถูกลง เงินไหลหาสินทรัพย์เสี่ยง',[
  ['📈','หุ้นโดยรวม','up','ต้นทุนเงินถูกลง บริษัทกู้ขยายง่าย','all'],['💻','หุ้นเทค/โตเร็ว','up','กำไรในอนาคตมีค่ามากขึ้นเมื่อดอกเบี้ยต่ำ','tech'],
  ['🏢','อสังหา/REIT','up','ผ่อนบ้านถูกลง ภาระหนี้ลดลง','reit'],['🥇','ทองคำ','up','ฝากเงินได้ดอกน้อยลง ถือทองไม่เสียโอกาสมาก'],
  ['💵','ดอลลาร์','dn','ดอกเบี้ยสหรัฐน่าสนใจน้อยลง'],['📜','ผลตอบแทนบอนด์','dn','ดอกเบี้ยใหม่ต่ำลง'],['🏛️','หุ้นธนาคาร','mx','ปล่อยกู้ได้มากขึ้น แต่ส่วนต่างดอกเบี้ยแคบลง','bank']]],
 hike:['📈','Fed ขึ้นดอกเบี้ย','เงินกู้แพงขึ้น เงินไหลกลับไปฝาก/บอนด์',[
  ['📉','หุ้นโดยรวม','dn','ต้นทุนเงินแพง กำไรถูกกดดัน','all'],['💻','หุ้นเทค/โตเร็ว','dn','มักโดนหนักสุดเพราะพึ่งกำไรในอนาคต','tech'],
  ['🏢','อสังหา/REIT','dn','ภาระดอกเบี้ยหนักขึ้น','reit'],['🥇','ทองคำ','dn','ฝากเงินได้ดอกสูง ถือทองเสียโอกาส'],
  ['💵','ดอลลาร์','up','เงินไหลเข้าสหรัฐเพราะดอกสูง'],['🏛️','หุ้นธนาคาร','up','ส่วนต่างดอกเบี้ยกว้างขึ้นช่วงแรก','bank']]],
 yup:['📜','ผลตอบแทนบอนด์พุ่ง','ตลาดคาดว่าดอกเบี้ยจะสูงนานขึ้น',[
  ['💻','หุ้นเทค/โตเร็ว','dn','ไวต่อดอกเบี้ยที่สุด','tech'],['🏢','อสังหา/REIT','dn','ต้นทุนกู้แพงขึ้น','reit'],
  ['🏛️','หุ้นธนาคาร','up','ส่วนต่างดอกเบี้ยดีขึ้น','bank'],['💵','ดอลลาร์','up','ผลตอบแทนสหรัฐน่าสนใจขึ้น']]],
 ydn:['📜','ผลตอบแทนบอนด์ร่วง','ตลาดคาดว่าดอกเบี้ยจะลดลง',[
  ['💻','หุ้นเทค/โตเร็ว','up','ได้ประโยชน์จากดอกเบี้ยต่ำ','tech'],['🏢','อสังหา/REIT','up','ต้นทุนกู้ถูกลง','reit'],['🥇','ทองคำ','up','ถือทองเสียโอกาสน้อยลง']]],
 cpi:['🧾','เงินเฟ้อสูงกว่าคาด','ตลาดกลัวว่า Fed จะไม่ลด หรือต้องขึ้นดอก',[
  ['📉','หุ้นโดยรวม','dn','คาดว่าดอกเบี้ยจะสูงนานขึ้น','all'],['💻','หุ้นเทค/โตเร็ว','dn','ไวต่อความคาดหวังดอกเบี้ยที่สุด','tech'],
  ['📜','ผลตอบแทนบอนด์','up','นักลงทุนขอผลตอบแทนชดเชยเงินเฟ้อ'],['💵','ดอลลาร์','up','ตามความคาดหวังดอกเบี้ยสูง'],['🥇','ทองคำ','mx','ระยะสั้นมักลง ระยะยาวใช้กันเงินเฟ้อ']]],
 oil:['🛢️','น้ำมันพุ่ง','ต้นทุนพลังงานและขนส่งแพงขึ้นทั้งระบบ',[
  ['🔥','หุ้นพลังงาน','up','ขายน้ำมันได้ราคาดีขึ้น','energy'],['✈️','สายการบิน/ขนส่ง','dn','ค่าน้ำมันคือต้นทุนก้อนใหญ่','indus'],
  ['🛍️','หุ้นค้าปลีก/ผู้บริโภค','dn','คนมีเงินเหลือใช้น้อยลง','retail'],['🧾','เงินเฟ้อ','up','ราคาของแพงขึ้นตามค่าขนส่ง']]],
 oildn:['🛢️','น้ำมันร่วงแรง','ต้นทุนพลังงานถูกลง',[
  ['🔥','หุ้นพลังงาน','dn','ขายน้ำมันได้ราคาน้อยลง','energy'],['✈️','สายการบิน/ขนส่ง','up','ต้นทุนน้ำมันลดลง','indus'],['🛍️','หุ้นค้าปลีก/ผู้บริโภค','up','คนมีเงินเหลือใช้มากขึ้น','retail']]],
 usd:['💵','ดอลลาร์แข็งค่า','เงินสหรัฐแพงขึ้นเทียบสกุลอื่น',[
  ['🥇','ทองคำ','dn','ทองตั้งราคาเป็นดอลลาร์ คนประเทศอื่นซื้อแพงขึ้น'],['🌏','บริษัทที่ขายต่างประเทศเยอะ','dn','รายได้ต่างประเทศแปลงกลับเป็นดอลลาร์ได้น้อยลง','tech'],
  ['🪙','บิตคอยน์','dn','มักเคลื่อนสวนดอลลาร์'],['🇹🇭','พอร์ตหุ้นสหรัฐของคนไทย (คิดเป็นบาท)','up','แลกดอลลาร์กลับเป็นบาทได้มากขึ้น','all']]],
 usddn:['💵','ดอลลาร์อ่อนค่า','เงินสหรัฐถูกลงเทียบสกุลอื่น',[
  ['🥇','ทองคำ','up','คนประเทศอื่นซื้อทองถูกลง'],['🌏','บริษัทที่ขายต่างประเทศเยอะ','up','รายได้ต่างประเทศแปลงเป็นดอลลาร์ได้มากขึ้น','tech'],
  ['🇹🇭','พอร์ตหุ้นสหรัฐของคนไทย (คิดเป็นบาท)','dn','แลกดอลลาร์กลับเป็นบาทได้น้อยลง','all']]],
 fear:['😱','ตลาดตกใจ (VIX สูง)','คนรีบหนีจากความเสี่ยง',[
  ['📉','หุ้นโดยรวม','dn','เทขายพร้อมกันทั้งกระดาน','all'],['🥇','ทองคำ','up','สินทรัพย์ปลอดภัยที่คนนึกถึงก่อน'],
  ['📜','ผลตอบแทนบอนด์','dn','คนแห่ซื้อบอนด์ ราคาขึ้น ผลตอบแทนลง'],['🛡️','หุ้นปันผล/ของจำเป็น','mx','มักลงน้อยกว่าตลาด','def'],['🪙','บิตคอยน์','dn','มักถูกขายพร้อมหุ้นเสี่ยง']]]};
const EXPLORE=['cut','hike','cpi','oil','usd','fear'];
const LBL={up:'⬆️ มักขึ้น',dn:'⬇️ มักลง',mx:'↔️ ไม่แน่นอน'};
const GRP={all:()=>true,tech:d=>d.sec==='เทคโนโลยี'||W.cat(d)==='rocket',reit:d=>d.sec==='อสังหาริมทรัพย์',bank:d=>d.sec==='การเงิน',energy:d=>d.sec==='พลังงาน',
  indus:d=>d.sec==='อุตสาหกรรม',retail:d=>d.sec==='สินค้าฟุ่มเฟือย',def:d=>d.sec==='สินค้าจำเป็น'||d.sec==='สาธารณูปโภค'||W.cat(d)==='div'};
W.cat=d=>{ const L=window.LVL&&LVL.get&&LVL.get(d.t); return L&&L.cat; };
W.EV=EV;
let FED=null, FP=null;
W.loadFed=()=>FP||(FP=fetch('data/fed.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>FED=o).catch(()=>null));
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pc=v=>v==null?'–':(v>0?'+':'')+(+v).toFixed(1)+'%';
const today=()=>{ const n=new Date(); return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0'); };
const days=(a,b)=>Math.round((new Date(a+'T12:00:00')-new Date(b+'T12:00:00'))/864e5);

/* เหตุการณ์ที่เกิดจริงวันนี้ จากตัวเลขจริง */
W.active=function(M){ M=M||{}; const A=[], g=k=>M[k]||{};
  if(FED&&FED.last_change&&days(today(),FED.last_change.date)<=7) A.push([FED.last_change.bp<0?'cut':'hike','Fed '+(FED.last_change.bp<0?'ลด':'ขึ้น')+'ดอกเบี้ย '+Math.abs(FED.last_change.bp)+' bp เมื่อ '+FED.last_change.date]);
  const bp=g('tnx').bp1; if(bp!=null&&bp>=10) A.push(['yup','บอนด์ 10 ปีขึ้น '+bp+' bp ในวันเดียว']); else if(bp!=null&&bp<=-10) A.push(['ydn','บอนด์ 10 ปีลง '+Math.abs(bp)+' bp ในวันเดียว']);
  const o=g('oil').d1; if(o>=3) A.push(['oil','น้ำมันขึ้น '+pc(o)+' วันนี้']); else if(o<=-3) A.push(['oildn','น้ำมันลง '+pc(o)+' วันนี้']);
  const x=g('dxy').d1; if(x>=0.6) A.push(['usd','ดอลลาร์แข็งค่า '+pc(x)]); else if(x<=-0.6) A.push(['usddn','ดอลลาร์อ่อนค่า '+pc(x)]);
  const v=g('vix'); if(v.v>=25||v.d1>=15) A.push(['fear','VIX อยู่ที่ '+(v.v||0).toFixed(1)+(v.d1>=15?' (พุ่ง '+pc(v.d1)+')':'')]);
  return A; };
W.nextFomc=()=>{ if(!FED||!FED.fomc) return null; const t=today(); const d=FED.fomc.find(x=>x>=t); return d?{d,n:days(d,t)}:null; };

function rowsHTML(key,my){ const e=EV[key]; return e[3].map(r=>{ const mine=r[4]&&my&&my.length?my.filter(GRP[r[4]]||(()=>false)).slice(0,6).map(d=>d.t):[];
  return '<div class="wfx"><span class="wic">'+r[0]+'</span><div><b>'+r[1]+'</b><small>'+r[3]+'</small>'+(mine.length?'<small class="wmine">หุ้นของคุณในกลุ่มนี้: '+mine.join(', ')+'</small>':'')+'</div><em class="'+r[2]+'">'+LBL[r[2]]+'</em></div>'; }).join(''); }

/* การ์ดภาพรวมโลก · ctx={mac, my:[stock]} */
W.overviewHTML=function(ctx){ const M=(ctx&&ctx.mac)||{}, my=(ctx&&ctx.my)||[], g=k=>M[k]||{};
  const F=FED, nx=W.nextFomc(), spx=g('spx'), vix=g('vix');
  const mood=vix.v>=30?['😱','ตลาดกลัวมาก']:vix.v>=22?['😟','ตลาดกังวล']:vix.v>=16?['🙂','ตลาดปกติ']:['😎','ตลาดชิล'];
  const R=[
    ['🏦','ดอกเบี้ย Fed',F?F.lo.toFixed(2)+'–'+F.hi.toFixed(2)+'%':'–',nx?'ประชุมครั้งหน้าอีก '+nx.n+' วัน ('+nx.d+')':'','ดอกเบี้ยสูง = เงินกู้แพง หุ้นโตเร็วมักถูกกดดัน'],
    ['📜','บอนด์สหรัฐ 10 ปี',g('tnx').v!=null?g('tnx').v.toFixed(2)+'%':'–',g('tnx').bp1!=null?(g('tnx').bp1>0?'+':'')+g('tnx').bp1+' bp วันนี้':'','ผลตอบแทนที่ "ปลอดภัย" ถ้าสูงขึ้น หุ้นต้องแข่งดึงเงินยากขึ้น'],
    ['💵','ดอลลาร์ (DXY)',g('dxy').v!=null?g('dxy').v.toFixed(1):'–',pc(g('dxy').d1)+' วันนี้','ดอลลาร์แข็ง ทองกับบริษัทที่ขายต่างประเทศมักถูกกดดัน'],
    ['🥇','ทองคำ',g('gold').v!=null?'$'+Math.round(g('gold').v).toLocaleString():'–',pc(g('gold').d1)+' วันนี้','มักขึ้นตอนคนกังวลหรือดอกเบี้ยลด'],
    ['🛢️','น้ำมัน WTI',g('oil').v!=null?'$'+g('oil').v.toFixed(1):'–',pc(g('oil').d1)+' วันนี้','กระทบหุ้นพลังงาน สายการบิน และเงินเฟ้อ'],
    ['😱','ความกลัว (VIX)',vix.v!=null?vix.v.toFixed(1):'–',pc(vix.d1)+' วันนี้','ต่ำกว่า 16 = ชิล · 16–22 ปกติ · เกิน 25 = ตกใจ'],
    ['🇹🇭','ดอลลาร์/บาท',g('thb').v!=null?g('thb').v.toFixed(2)+' บาท':'–',pc(g('thb').d1)+' วันนี้','บาทอ่อน = พอร์ตหุ้นสหรัฐคิดเป็นบาทได้มากขึ้น']];
  const act=W.active(M);
  return (ctx&&ctx.all?W.mrMarketHTML(M,ctx.all):'')+'<div class="wbox"><div class="wh"><b>🌍 ภาพรวมโลกวันนี้</b><span>'+mood[0]+' '+mood[1]+' · S&amp;P 500 '+pc(spx.d1)+'</span></div>'
   +R.map(r=>'<div class="wrow"><span class="wic">'+r[0]+'</span><div><b>'+r[1]+' <span class="wv">'+r[2]+'</span></b><small>'+(r[3]?r[3]+' · ':'')+r[4]+'</small></div></div>').join('')
   +'<div class="wsub">⚡ เหตุการณ์ที่เกิดจริงวันนี้</div>'
   +(act.length?act.map(a=>'<div class="wact"><div class="wah">'+EV[a[0]][0]+' <b>'+EV[a[0]][1]+'</b><small>'+esc(a[1])+' · '+EV[a[0]][2]+'</small></div>'+rowsHTML(a[0],my)+'</div>').join('')
      :'<div class="wnote">วันนี้ยังไม่มีปัจจัยมหภาคไหนขยับแรงผิดปกติ ราคาหุ้นส่วนใหญ่ขยับตามข่าวของแต่ละบริษัท</div>')
   +'<div class="wsub">🧪 ลองเลือกเหตุการณ์ ดูว่าอะไรมักกระทบ</div><div class="wexp">'+EXPLORE.map((k,i)=>'<button type="button" data-wev="'+k+'"'+(i?'':' aria-pressed="true"')+'>'+EV[k][0]+' '+EV[k][1]+'</button>').join('')+'</div><div class="wexr" data-my="1">'+'<div class="wnote">'+EV.cut[2]+'</div>'+rowsHTML('cut',my)+'</div>'
   +'<div class="wnote">ลูกศรคือแนวโน้มที่เห็นบ่อยในอดีต ไม่ใช่ทุกครั้ง · ราคามักขยับตั้งแต่ตอนตลาด "คาด" ก่อนประกาศจริง · ข้อมูลจริง ไม่ใช่คำแนะนำการลงทุน</div></div>'; };
W.bind=function(root,my){ if(!root) return; root.querySelectorAll('[data-wev]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const k=b.dataset.wev;
  root.querySelectorAll('[data-wev]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));
  const r=root.querySelector('.wexr'); if(r) r.innerHTML='<div class="wnote">'+EV[k][2]+'</div>'+rowsHTML(k,my||[]); }); };

/* 🔔 หุ้นของฉันวันนี้ · my=[stock] · ev=events.json.ev */
function step(px){ return px<20?1:px<50?5:px<200?10:px<500?25:px<1000?50:100; }
W.alerts=function(my,ev){ const out=[], t0=today();
  (my||[]).forEach(d=>{ if(!d||d.px==null) return; const L=window.LVL&&LVL.get?LVL.get(d.t):null, chg=d.chg||0, prev=d.px/(1+chg/100), s=step(d.px);
    const a=Math.floor(prev/s), b=Math.floor(d.px/s);
    if(a!==b){ const lv=chg<0?a*s:b*s; out.push({t:d.t,sev:2,ic:chg<0?'🔻':'🔺',txt:(chg<0?'หลุด':'ทะลุ')+' $'+lv+' (ตอนนี้ $'+d.px.toFixed(2)+', '+pc(chg)+' วันนี้)',tip:'เลขกลมเป็นจุดที่คนจำง่าย ข่าวมักหยิบมาพูด แต่ไม่ได้มีความหมายพิเศษทางธุรกิจ'}); }
    const atrp=L&&L.atrp||2.5; if(Math.abs(chg)>=Math.max(4,2*atrp)) out.push({t:d.t,sev:3,ic:chg<0?'⚡':'🚀',txt:(chg<0?'ลงแรง ':'ขึ้นแรง ')+pc(chg)+' วันนี้ (ปกติแกว่งราว '+atrp.toFixed(1)+'% ต่อวัน)',tip:'ลองดูว่าขยับเพราะข่าวของบริษัทเอง หรือขยับทั้งกลุ่ม/ทั้งตลาด'});
    if(L&&L.h52&&d.px>=L.h52*0.999) out.push({t:d.t,sev:2,ic:'🏔️',txt:'ราคาสูงสุดในรอบ 52 สัปดาห์ ($'+d.px.toFixed(2)+')',tip:'จุดสูงสุดใหม่แปลว่ามีคนยอมจ่ายแพงขึ้นเรื่อยๆ ถ้ามีแผนเก็บกำไรไว้ ลองเช็กด่านในพอร์ตของฉัน'});
    if(L&&L.l52&&d.px<=L.l52*1.001) out.push({t:d.t,sev:3,ic:'🕳️',txt:'ราคาต่ำสุดในรอบ 52 สัปดาห์ ($'+d.px.toFixed(2)+')',tip:'ลองดูว่าธุรกิจเปลี่ยนไปจริงไหม หรือแค่ทั้งตลาดลง'});
    if(L&&L.m200){ if(prev>=L.m200&&d.px<L.m200) out.push({t:d.t,sev:2,ic:'📉',txt:'หลุดเส้นค่าเฉลี่ย 200 วัน ($'+L.m200.toFixed(2)+')',tip:'เส้น 200 วันคือราคาเฉลี่ยราว 10 เดือน หลายคนใช้ดูแนวโน้มใหญ่'});
      else if(prev<L.m200&&d.px>=L.m200) out.push({t:d.t,sev:1,ic:'📈',txt:'กลับขึ้นเหนือเส้นค่าเฉลี่ย 200 วัน ($'+L.m200.toFixed(2)+')',tip:'เส้น 200 วันคือราคาเฉลี่ยราว 10 เดือน หลายคนใช้ดูแนวโน้มใหญ่'}); }
    const st=window.LVL&&LVL.supState?LVL.supState(d.t,d.px):null;
    if(st&&st.k==='in') out.push({t:d.t,sev:1,ic:'🛡️',txt:'อยู่ในโซนด่านรับ '+(st.i+1)+' ($'+st.z[0].toFixed(2)+(st.z[1]!==st.z[0]?'–'+st.z[1].toFixed(2):'')+')',tip:'ด่านรับคือระดับที่ราคาเคยหยุดลง ราคาหลุดได้เสมอถ้ามีข่าวร้าย'});
    if(st&&st.k==='brk') out.push({t:d.t,sev:2,ic:'⚠️',txt:'ราคาต่ำกว่าด่านรับ '+(st.i+1)+' ($'+st.z[0].toFixed(2)+') แล้ว',tip:'หลุดด่านรับไม่ได้แปลว่าจะลงต่อเสมอ แต่ระดับที่เคยช่วยพยุงไม่ทำงานในรอบนี้'});
    const E=ev&&ev[d.t]; if(E){ if(E.e){ const n=days(E.e,t0); if(n>=0&&n<=5) out.push({t:d.t,sev:2,ic:'📣',txt:(n===0?'ประกาศงบวันนี้':'ประกาศงบในอีก '+n+' วัน')+' ('+E.e+')',tip:'ช่วงประกาศงบ ราคามักแกว่งแรงกว่าปกติทั้งขึ้นและลง'}); }
      if(E.xd){ const n=days(E.xd,t0); if(n>=0&&n<=5) out.push({t:d.t,sev:1,ic:'💌',txt:(n===0?'วันขึ้นเครื่องหมาย XD วันนี้':'XD ในอีก '+n+' วัน')+' ('+E.xd+')',tip:'ต้องถือหุ้นก่อนวัน XD ถึงจะได้ปันผลรอบนี้ และราคามักลดลงเท่าปันผลในวัน XD'}); } } });
  return out.sort((a,b)=>b.sev-a.sev); };
W.alertsHTML=function(list,max,opt){ opt=opt||{};
  if(opt.none) return '<div class="wbox"><div class="uiempty"><span style="font-size:30px">⭐</span><b>ยังไม่มีหุ้นของฉัน</b><span>ติดดาวหุ้นที่สนใจ หรือจดหุ้นที่ถือในพอร์ตของฉัน แล้วจะเห็นเหตุการณ์ของหุ้นคุณที่นี่ทุกวัน</span>'+(opt.cta||'')+'</div></div>';
  if(!list.length) return '<div class="wbox"><div class="wh"><b>🔔 หุ้นของฉันวันนี้</b></div><div class="wnote">วันนี้หุ้นของคุณยังไม่มีเหตุการณ์พิเศษ ราคาขยับตามปกติ</div></div>';
  const L=max?list.slice(0,max):list;
  return '<div class="wbox"><div class="wh"><b>🔔 หุ้นของฉันวันนี้</b><span>'+list.length+' เรื่อง</span></div>'
   +L.map(a=>'<div class="walr s'+a.sev+'"><span class="wic">'+a.ic+'</span><div><b>'+a.t+' · '+esc(a.txt)+'</b><small>💡 '+esc(a.tip)+'</small></div></div>').join('')
   +(max&&list.length>max?'<button type="button" class="wmore" data-wall="1">ดูทั้งหมด '+list.length+' เรื่อง ›</button>':'')
   +'<div class="wnote">บอกว่าเกิดอะไรขึ้นจากข้อมูลจริง ไม่ใช่คำแนะนำให้ซื้อหรือขาย</div></div>'; };


/* 🎩 Mr. Market: ตัวละครสมมติจากหนังสือลงทุนคลาสสิก (ปี 1949) ที่มาเสนอราคาหุ้นทุกวันตามอารมณ์
   คะแนน 0–100 จากข้อมูลจริง 5 อย่าง (เฉลี่ยเท่ากัน): VIX · หุ้นขึ้นวันนี้ · เหนือเส้น 50 วัน · เหนือเส้น 200 วัน · S&P 500 ห้าวัน
   บอกแค่ "อารมณ์ตลาด" ไม่ใช่สัญญาณซื้อ/ขาย */
const clamp=v=>Math.max(0,Math.min(100,v));
const MOODS=[[20,'😱','ตกใจสุดขีด','เขาวิ่งมาตะโกนเสนอราคาต่ำลงเรื่อยๆ เหมือนโลกจะแตก แต่ธุรกิจจริงไม่ได้เปลี่ยนเร็วเท่าอารมณ์ของเขา'],
  [40,'😟','กังวล','เขาหน้าเครียดและเสนอราคาต่ำกว่าปกติ อารมณ์แบบนี้เปลี่ยนได้ในไม่กี่วัน'],
  [60,'😐','เฉยๆ','วันนี้เขาอารมณ์ปกติ เสนอราคาแบบไม่ตื่นเต้นไปทางไหน'],
  [80,'😄','คึกคัก','เขาอารมณ์ดีและเสนอราคาสูงขึ้น ราคาที่สูงขึ้นไม่ได้แปลว่าธุรกิจดีขึ้นเท่ากันเสมอ'],
  [101,'🤩','ฟินสุดขีด','เขามั่นใจสุดๆ จนเสนอราคาสูงลิ่ว คนรอบตัวมักพูดถึงหุ้นกันเยอะในช่วงแบบนี้']];
W.mrMarket=function(M,all){ M=M||{}; all=(all||[]).filter(d=>d&&d.px!=null); const P=[];
  const vix=(M.vix||{}).v, spx=(M.spx||{}).d5;
  if(vix!=null) P.push(['😱','ความกลัว VIX',vix.toFixed(1),clamp((35-vix)/(35-12)*100)]);
  if(all.length>50){ const n=all.length, f=k=>all.filter(k).length/n*100;
    const up=f(d=>(d.chg||0)>0), a50=f(d=>d.tech&&d.tech.a50), a200=f(d=>d.tech&&d.tech.a200);
    P.push(['📈','หุ้นขึ้นวันนี้',Math.round(up)+'%',clamp(up)],['〰️','อยู่เหนือเส้น 50 วัน',Math.round(a50)+'%',clamp(a50)],['🏔️','อยู่เหนือเส้น 200 วัน',Math.round(a200)+'%',clamp(a200)]); }
  if(spx!=null) P.push(['🗓️','S&amp;P 500 ห้าวัน',(spx>0?'+':'')+spx.toFixed(1)+'%',clamp((spx+5)*10)]);
  if(P.length<3) return null; const sc=Math.round(P.reduce((a,p)=>a+p[3],0)/P.length), m=MOODS.find(x=>sc<x[0]);
  return {sc,ic:m[1],lab:m[2],say:m[3],parts:P}; };
W.mrMarketHTML=function(M,all){ const R=W.mrMarket(M,all); if(!R) return '';
  let hist=[]; try{ const k='mrMkt', d=new Date().toISOString().slice(0,10), H=JSON.parse(localStorage.getItem(k)||'{}'); H[d]=R.sc;
    hist=Object.keys(H).sort().slice(-7); const keep={}; hist.forEach(x=>keep[x]=H[x]); localStorage.setItem(k,JSON.stringify(keep)); hist=hist.map(x=>[x,keep[x]]); }catch(e){}
  const bar=v=>'<i style="display:block;height:6px;border-radius:6px;background:linear-gradient(90deg,var(--sv-dn) 0%,#f2c94c 50%,var(--sv-up) 100%);position:relative"><i style="position:absolute;left:calc('+v+'% - 5px);top:-3px;width:10px;height:12px;border-radius:4px;background:var(--sv-ink);border:2px solid var(--sv-card)"></i></i>';
  return '<div class="wbox mrm"><div class="wh"><b>🎩 อารมณ์ Mr. Market วันนี้</b><span>คะแนน '+R.sc+'/100</span></div>'
   +'<div class="mrmh"><span class="mrmf">'+R.ic+'</span><div><b>'+R.lab+'</b><small>'+R.say+'</small></div></div>'+bar(R.sc)
   +'<div class="mrml"><span>กลัว</span><span>เฉยๆ</span><span>โลภ</span></div>'
   +(hist.length>1?'<div class="mrmd">'+hist.map(h=>'<span title="'+h[0]+'">'+(MOODS.find(x=>h[1]<x[0])||[])[1]+'<small>'+h[0].slice(8)+'</small></span>').join('')+'</div>':'')
   +'<details class="mrmx"><summary>วัดจากอะไร</summary>'+R.parts.map(p=>'<div class="wrow"><span class="wic">'+p[0]+'</span><div><b>'+p[1]+' <span class="wv">'+p[2]+'</span></b>'+bar(Math.round(p[3]))+'</div></div>').join('')
   +'<div class="wnote">นับจากหุ้น S&amp;P 500 + Nasdaq-100 ทุกตัวในเว็บ แต่ละอย่างแปลงเป็นคะแนน 0–100 แล้วเฉลี่ย</div></details>'
   +'<details class="mrmx"><summary>Mr. Market คือใคร</summary><div class="wnote">ตัวละครสมมติจากหนังสือลงทุนคลาสสิกปี 1949 · ลองนึกว่าคุณมีหุ้นส่วนธุรกิจคนหนึ่ง ทุกวันเขาจะมาเสนอราคาขอซื้อหรือขายหุ้นส่วนของคุณ บางวันอารมณ์ดีเสนอแพง บางวันตกใจเสนอถูก ราคาที่เขาเสนอขึ้นกับอารมณ์ของเขามากกว่าตัวธุรกิจ และคุณ<b>ไม่จำเป็นต้องตอบรับข้อเสนอทุกวัน</b> · บทเรียนคือให้แยก "อารมณ์ตลาด" ออกจาก "ธุรกิจจริง"</div></details>'
   +'<div class="wnote">บอกอารมณ์ตลาดจากข้อมูลจริง ไม่ใช่การทำนายและไม่ใช่คำแนะนำการลงทุน</div></div>'; };
const css='.wbox{box-sizing:border-box;margin:10px 0;padding:12px;border-radius:14px;background:var(--sv-card);border:1px solid var(--sv-line);color:var(--sv-ink);font-size:13px;text-align:left}'
+'.wh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:6px}.wh b{font-size:15px}.wh span{font-size:12px;color:var(--sv-muted)}'
+'.wrow,.wfx,.walr{display:grid;grid-template-columns:28px 1fr auto;gap:4px 8px;align-items:center;padding:7px 0;border-bottom:1px solid var(--sv-line)}.wrow{grid-template-columns:28px 1fr}'
+'.wic{font-size:19px;text-align:center}.wrow b,.wfx b,.walr b{display:block;font-size:13px}.wv{font-weight:800;color:var(--sv-accent)}.wrow small,.wfx small,.walr small{display:block;font-size:12px;color:var(--sv-muted);line-height:1.5}'
+'.wmine{color:var(--sv-accent)!important;font-weight:700}.wfx em{font-style:normal;font-size:12px;font-weight:800;padding:2px 8px;border-radius:8px;white-space:nowrap}'
+'.wfx em.up{background:var(--sv-up-bg);color:var(--sv-up)}.wfx em.dn{background:var(--sv-dn-bg);color:var(--sv-dn)}.wfx em.mx{background:#eceef6;color:var(--sv-muted)}'
+'.wsub{margin:12px 0 4px;font-weight:800;font-size:13px}.wact{background:#fff;border-radius:12px;padding:8px 10px;margin:6px 0;border:1px solid var(--sv-line)}.wah small{display:block;color:var(--sv-muted);font-size:12px}'
+'.wexp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0}.wexp button{font:inherit;font-size:12.5px;padding:8px;border-radius:10px;border:1px solid var(--sv-line);background:#fff;color:var(--sv-ink);cursor:pointer;text-align:left}'
+'.wexp button[aria-pressed=true]{border-color:var(--sv-accent);background:var(--sv-accent-2);color:var(--sv-accent);font-weight:700}.wexr{background:#fff;border-radius:12px;padding:4px 10px}'
+'.walr.s3{background:#fff4f4}.walr.s2{background:#fffaf0}.walr{padding:8px 6px;border-radius:10px;margin:4px 0;border:0}.wnote{font-size:12px;color:var(--sv-muted);margin:6px 0;line-height:1.5}'
+'.mrmh{display:flex;gap:10px;align-items:center;margin:4px 0 10px}.mrmf{font-size:40px;line-height:1}.mrmh b{font-size:16px;display:block}.mrmh small{display:block;font-size:12.5px;color:var(--sv-muted);line-height:1.5}'
+'.mrml{display:flex;justify-content:space-between;font-size:11px;color:var(--sv-muted);margin:4px 0 6px}.mrmd{display:flex;gap:6px;justify-content:center;margin:6px 0}.mrmd span{font-size:18px;text-align:center}.mrmd small{display:block;font-size:10px;color:var(--sv-muted)}'
+'.mrmx{margin:6px 0}.mrmx summary{cursor:pointer;font-weight:700;font-size:12.5px;color:var(--sv-accent);padding:4px 0}.mrmx .wrow b{margin-bottom:4px}'
+'.wmore{width:100%;margin-top:6px;padding:8px;border:0;border-radius:10px;background:var(--sv-accent);color:#fff;font:inherit;font-weight:700;cursor:pointer}';
try{ const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st); }catch(e){}
window.WORLD=W;
})();
