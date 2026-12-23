/* 🛡️ ด่านรับ + 🎯 ด่านเก็บกำไร (ใช้ร่วมกันทุกหน้า)
   - หมวดหุ้นและด่านรับคำนวณทุกเช้าใน scripts/levels.py → data/levels.json
   - แผนเก็บกำไร: ผู้ใช้เลือกสูตรเอง เว็บแค่คำนวณตัวเลขจากทุนจริงในพอร์ตของฉัน
   - ห้ามใช้คำว่า "ควรซื้อ/ควรขาย/จุดเข้า/ราคาเป้าหมาย" · ทุกตัวเลขคือ "ระดับอ้างอิงตามสูตร" ไม่ใช่คำแนะนำการลงทุน */
(function(){
const CATS={
  rocket:['🚀','หุ้นซิ่ง','ขึ้นลงแรงกว่าหุ้นทั่วไป (ความผันผวนสูง)'],
  steady:['🏔️','หุ้นโตมั่นคง','ราคาเดินค่อนข้างนิ่ง ธุรกิจโตต่อเนื่อง'],
  div:['💌','หุ้นปันผล','ปันผลสูง ราคาแกว่งไม่มาก'],
  cycle:['🔄','หุ้นวัฏจักร','ขึ้นลงตามรอบเศรษฐกิจ/ราคาสินค้า'],
  new:['🐣','หุ้นใหม่','กราฟยังน้อยกว่า 3 เดือน ข้อมูลยังไม่พอ']};
const F={
  r:['หน่วย R','วัดกำไรเป็นเท่าของ "ความเสี่ยง" (R = 2×ATR) · ด่าน 2R และ 3R แล้วปล่อยที่เหลือวิ่งพร้อมเส้นถอย'],
  x2:['แบ่งครึ่งเมื่อขึ้นเท่าตัว','ขึ้น +100% แบ่งครึ่ง = ได้ทุนคืน ที่เหลือถือต่อพร้อมเส้นถอย 20% จากจุดสูงสุด'],
  ladder:['ขั้นบันได','แบ่งทีละ 1/3 ตามเปอร์เซ็นต์ที่ตั้ง ส่วนสุดท้ายใช้เส้น 50 วันเป็นเส้นถอย'],
  pct:['ขั้นบันได + เส้นถอย 20%','แบ่งทีละ 1/3 ส่วนสุดท้ายถอยเมื่อราคาลงจากจุดสูงสุดเกิน 20%'],
  r5:['เป้า 5 เท่าของความเสี่ยง','เส้นถอยอยู่ใต้ด่านรับที่ใกล้ที่สุดนิดเดียว แล้วด่านกำไรต้องห่างอย่างน้อย 5 เท่าของระยะนั้น ถ้าเส้นถอยไกล ด่านก็จะไกลตาม'],
  reb:['เพดานสัดส่วนพอร์ต','ไม่ดูราคา ดูสัดส่วน: ถ้าหุ้นตัวนี้โตจนเกินเพดานของพอร์ต ให้แบ่งส่วนเกินออก']};
const DEF={rocket:'r',steady:'x2',div:'reb',cycle:'ladder',new:'pct'};
const POP={rocket:['r','r5','ladder'],steady:['x2','reb'],div:['reb','ladder'],cycle:['ladder','r'],new:['pct','ladder']};
const LAB={swing:'จุดต่ำที่เคยเด้ง',ma50:'เส้น 50 วัน',ma200:'เส้น 200 วัน',poc:'โซนวอลุ่มหนาแน่น',val:'ขอบล่างโซนวอลุ่ม'};
const STR=['','อ่อน','กลาง','แข็ง'];
const LV={D:null,CATS,F,DEF,POP};
let P=null;
LV.load=function(){ return P||(P=fetch('data/levels.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>{ LV.D=(o&&o.v)||{}; return LV.D; }).catch(()=>{ LV.D={}; return LV.D; })); };
LV.get=t=>LV.D&&LV.D[t]||null;
const $f=v=>'$'+(v>=100?v.toFixed(1):v.toFixed(2)), pc=v=>(v>=0?'+':'')+v.toFixed(1)+'%';
LV.catChip=function(t){ const L=LV.get(t); if(!L||!CATS[L.cat]) return ''; const c=CATS[L.cat]; return '<span class="lvcat" title="'+c[2]+'">'+c[0]+' '+c[1]+'</span>'; };

/* 🛡️ ด่านรับตามกราฟ (ข้อมูล ไม่ใช่จุดซื้อ) */
LV.supHTML=function(t,px){ const L=LV.get(t); if(!L) return '';
  const c=CATS[L.cat]||['','',''];
  const Z=(L.sup||[]).map((z,i)=>{ const mid=(z[0]+z[1])/2, dist=px?(mid/px-1)*100:null;
    return '<div class="lvz s'+z[2]+'"><b>🛡️ ด่านรับ '+(i+1)+'</b><span class="lvp">'+(z[0]===z[1]?$f(z[0]):$f(z[0])+'–'+$f(z[1]))+'</span><span class="lvs">'+STR[z[2]]+'</span>'
      +(dist!=null?'<small>ต่ำกว่าราคาตอนนี้ '+Math.abs(dist).toFixed(1)+'%</small>':'')+'<em>'+z[3].map(x=>LAB[x]||x).join(' · ')+'</em></div>'; }).join('');
  return '<div class="lvbox"><div class="lvh"><b>🛡️ ด่านรับตามกราฟ</b>'+(c[0]?'<span class="lvcat" title="'+c[2]+'">'+c[0]+' '+c[1]+'</span>':'')+'</div>'
    +(Z||'<div class="lvnote">ตอนนี้ยังไม่มีด่านรับที่ชัดในระยะใกล้</div>')
    +'<div class="lvnote">ด่านรับ = ระดับที่ราคาเคยหยุดลง/มีคนซื้อขายหนาแน่น ยิ่งหลายวิธีตรงกันยิ่ง "แข็ง" · ราคาหลุดด่านรับได้เสมอ · ข้อมูลจากกราฟ ไม่ใช่คำแนะนำการลงทุน</div></div>'; };

/* ⚖️ ตาชั่งกราฟ: แปลรหัสสัญญาณจาก levels.py เป็นข้อความ (ข้อมูลกราฟ ไม่ใช่เหตุผลให้ซื้อ/ขาย) */
const SCT={hhhl:()=>'จุดสูงและจุดต่ำยกตัวขึ้น (แนวโน้มขึ้น)',lhll:()=>'จุดสูงและจุดต่ำต่ำลงเรื่อยๆ (แนวโน้มลง)',
  volup:v=>'วันขึ้นมี volume มากกว่าวันลง ~'+v+' เท่า (20 วัน)',voldn:v=>'วันลงมี volume มากกว่าวันขึ้น ~'+v+' เท่า (20 วัน)',
  dry:v=>'ย่อ '+v+' วันแล้ว volume หดลง',heavy:v=>'วันล่าสุดลงพร้อม volume หนา '+v+' เท่าของปกติ',
  ma:(v,up)=>up?'เส้น 10/20/50 วัน หันหัวขึ้นและรองอยู่ใต้ราคา ('+v+' ใน 3 เส้น)':'เส้น 10/20/50 วัน หันหัวลงและกดอยู่เหนือราคา ('+v+' ใน 3 เส้น)',
  tight:v=>'ช่วงแกว่ง 10 วันล่าสุดแคบลงเหลือ '+v+'% ของช่วงก่อนหน้า',chan:()=>'ราคาเดินในช่องขาลงชัดเจน (20 วัน)',
  retest:v=>'ย่อลงมาแตะจุดสูงเดิมที่เคยทะลุ ($'+v+')',brklow:v=>'หลุดจุดต่ำล่าสุด ($'+v+')',
  ma200hold:v=>'ย่อมาแตะเส้น 200 วัน ($'+v+') แล้วยืนได้',ma200lost:v=>'หลุดเส้น 200 วัน ($'+v+') แล้วยังกลับขึ้นไม่ได้',
  stack:v=>v+' เส้น/ด่านมากองที่ราคาใกล้กัน'};
LV.scale=t=>{ const L=LV.get(t); return L&&L.sc||null; };
LV.scaleDiff=t=>{ const s=LV.scale(t); return s?s.u.length-s.d.length:null; };
LV.scaleHTML=function(t){ const S=LV.scale(t); if(!S) return '';
  const box=(n,c)=>('<i class="scb '+c+'"></i>').repeat(n);
  const li=(x,up)=>'<li class="'+(up?'u':'d')+'">'+(up?'✔':'✖')+' '+(SCT[x[0]]?SCT[x[0]](x[1],up):x[0])+'</li>';
  return '<div class="lvbox scbox"><div class="lvh"><b>⚖️ ตาชั่งกราฟ</b><span class="lvnote" style="margin:0">นับจากกราฟรายวัน</span></div>'
   +'<div class="scrow"><span>สัญญาณขาขึ้น '+S.u.length+'</span>'+box(S.u.length,'u')+'</div><div class="scrow"><span>สัญญาณขาลง '+S.d.length+'</span>'+box(S.d.length,'d')+'</div>'
   +(S.z?'<div class="sczone">📍 เส้นและด่านรับ '+S.z[2]+' อย่าง มากองที่ $'+S.z[0].toFixed(2)+(S.z[1]!==S.z[0]?'–'+S.z[1].toFixed(2):'')+'</div>':'')
   +'<ul class="scl">'+S.u.map(x=>li(x,1)).join('')+S.d.map(x=>li(x,0)).join('')+'</ul>'
   +'<div class="lvnote">ยิ่งฝั่งไหนมีสัญญาณมากกว่าชัดๆ ยิ่งบอกว่ากราฟเอียงไปทางนั้น แต่<b>ไม่ใช่การทำนาย</b> หุ้นที่สัญญาณดีก็ลงต่อได้ · ข้อมูลจากกราฟ ไม่ใช่คำแนะนำการลงทุน</div></div>'; };
/* สถานะราคาเทียบด่านรับ (ใช้ราคาล่าสุด) · in = อยู่ในโซน · near = เหนือด่านรับ 1 ไม่เกิน 3% · brk = ต่ำกว่าด่านรับ 1 แล้ว */
LV.SUPST={in:['🛡️','อยู่ในโซนด่านรับ','ราคาล่าสุดอยู่ในโซนด่านรับระดับกลาง/แข็ง'],near:['👀','ใกล้ด่านรับ','ราคาล่าสุดอยู่เหนือด่านรับไม่เกินครึ่งหนึ่งของการแกว่งปกติต่อวัน (0.5×ATR)'],brk:['⚠️','หลุดด่านรับ','ราคาล่าสุดต่ำกว่าด่านรับระดับกลาง/แข็งที่ใกล้ที่สุดแล้ว']};
/* ใช้เฉพาะด่านรับระดับกลาง/แข็ง (หลายวิธีตรงกัน) และวัดระยะด้วย ATR ของหุ้นตัวนั้น เพื่อไม่ให้ขึ้นป้ายเกือบทุกตัว */
LV.supState=function(t,px){ const L=LV.get(t); if(!L||!px) return null; const a=L.atr||px*0.02, Z=(L.sup||[]).map((z,i)=>({z,i})).filter(x=>x.z[2]>=2); if(!Z.length) return null;
  for(const x of Z){ if(px>=x.z[0]-0.25*a&&px<=x.z[1]+0.25*a) return {k:'in',i:x.i,z:x.z}; }
  const f=Z[0]; if(px>f.z[1]+0.25*a&&px<=f.z[1]+0.5*a) return {k:'near',i:f.i,z:f.z};
  if(px<f.z[0]-0.25*a&&!Z.slice(1).some(x=>px>=x.z[0]-0.25*a)) return {k:'brk',i:f.i,z:f.z}; return null; };
LV.supBadge=function(t,px){ const s=LV.supState(t,px); if(!s) return ''; const m=LV.SUPST[s.k];
  return '<span class="supb '+s.k+'" title="'+m[2]+' · ด่านรับ '+(s.i+1)+' $'+s.z[0].toFixed(2)+(s.z[1]!==s.z[0]?'–'+s.z[1].toFixed(2):'')+' ('+STR[s.z[2]]+') · ข้อมูลกราฟ ไม่ใช่คำแนะนำการลงทุน">'+m[0]+' '+(s.k==='in'?'ด่านรับ '+(s.i+1):s.k==='brk'?'หลุดด่านรับ '+(s.i+1):m[1])+'</span>'; };
/* 🎯 คำนวณแผนเก็บกำไรจากทุนจริง · ctx={t,avg,q,px,peak,tot,w} · opt={f,a,b,cap} */
LV.plan=function(ctx,opt){ const L=LV.get(ctx.t)||{}, cat=L.cat||'steady', f=(opt&&opt.f)||DEF[cat]||'pct', o=opt||{};
  const avg=ctx.avg, px=ctx.px, peak=Math.max(ctx.peak||0,px||0), atr=L.atr||(avg*0.04), S=[], st=(lab,lv,frac,sub)=>S.push({lab,px:lv,frac,sub,done:peak>=lv,dist:px?(lv/px-1)*100:null});
  let trail=null, stop=null;
  if(f==='r'){ const R=2*atr; stop={lab:'เส้นถอยเริ่มต้น (ทุน − 1R)',px:avg-R}; st('ด่าน 1 · +2R',avg+2*R,'1/3','1R = $'+R.toFixed(2)); st('ด่าน 2 · +3R',avg+3*R,'1/3'); trail={lab:'ส่วนที่เหลือ: เส้นถอย = จุดสูงสุด − 2.5×ATR',px:peak-2.5*atr}; }
  else if(f==='r5'){ const z=(L.sup||[]).find(z=>z[1]<avg), base=z?z[0]-0.25*atr:avg-1.5*atr, R=Math.max(avg-base,avg*0.01);
    stop={lab:'เส้นถอย: ใต้'+(z?'ด่านรับที่ใกล้ที่สุด':'ทุน 1.5×ATR')+' (ห่าง '+(R/avg*100).toFixed(1)+'%)',px:avg-R};
    st('ด่าน 1 · +3R',avg+3*R,'1/3','1R = $'+R.toFixed(2)); st('ด่าน 2 · +5R',avg+5*R,'1/3','เป้า 5 เท่าของความเสี่ยง'); trail={lab:'ส่วนที่เหลือ: เส้นถอย = จุดสูงสุด − 2.5×ATR',px:peak-2.5*atr};
    if(R/avg>0.08) S.push({lab:'⚠️ เส้นถอยห่างจากทุนเกิน 8%',px:null,frac:'',sub:'ด่าน 5 เท่าจะอยู่ไกลมาก ลองดูว่าราคาซื้ออยู่ใกล้ด่านรับไหม',done:false}); }
  else if(f==='x2'){ st('ด่าน 1 · +100%',avg*2,'1/2','ได้ทุนคืน'); trail={lab:'ส่วนที่เหลือ: ลงจากจุดสูงสุดเกิน 20%',px:peak*0.8}; }
  else if(f==='ladder'||f==='pct'){ const a=+o.a||(f==='pct'?25:20), b=+o.b||(f==='pct'?50:40); st('ด่าน 1 · +'+a+'%',avg*(1+a/100),'1/3'); st('ด่าน 2 · +'+b+'%',avg*(1+b/100),'1/3');
    trail=f==='ladder'&&L.m50?{lab:'ส่วนที่เหลือ: ราคาปิดต่ำกว่าเส้น 50 วัน',px:L.m50}:{lab:'ส่วนที่เหลือ: ลงจากจุดสูงสุดเกิน 20%',px:peak*0.8}; }
  else if(f==='reb'){ const cap=Math.min(60,Math.max(2,+o.cap||10))/100, V=ctx.q*px, rest=(ctx.tot||V)-V;
    if(rest<=0){ S.push({lab:'หุ้นตัวนี้เป็นทั้งพอร์ต',px:null,frac:'',sub:'เพิ่มหุ้นตัวอื่นก่อน สูตรนี้ถึงจะคำนวณได้',done:false}); }
    else { const pcap=cap*rest/(ctx.q*(1-cap)); if(V/(rest+V)>cap){ const keep=cap*rest/((1-cap)*px); S.push({lab:'เกินเพดาน '+(cap*100).toFixed(0)+'% แล้ว',px:px,frac:'ส่วนเกิน ≈ '+Math.max(0,ctx.q-keep).toFixed(ctx.q<10?2:0)+' หุ้น',sub:'ตอนนี้ '+(V/(rest+V)*100).toFixed(1)+'% ของพอร์ต',done:true,dist:0}); }
      else st('ถึงเพดาน '+(cap*100).toFixed(0)+'% ของพอร์ต',pcap,'ส่วนที่เกิน','ถ้าหุ้นตัวอื่นราคาเท่าเดิม'); }
    trail={lab:'กันกำไร: ลงจากจุดสูงสุดเกิน 15%',px:peak*0.85}; }
  return {f,cat,steps:S,trail,stop,peak}; };

LV.planHTML=function(ctx,opt){ const L=LV.get(ctx.t); const p=LV.plan(ctx,opt), cat=CATS[p.cat]||CATS.steady, o=opt||{};
  const sel='<select data-plan-f="'+ctx.t+'">'+Object.keys(F).map(k=>'<option value="'+k+'"'+(k===p.f?' selected':'')+'>'+F[k][0]+((POP[p.cat]||[]).includes(k)?' · นิยมในหมวดนี้':'')+'</option>').join('')+'</select>';
  const par=(p.f==='ladder'||p.f==='pct')?'<div class="lvpar">ด่าน 1 +<input type="number" min="1" max="500" data-plan-a="'+ctx.t+'" value="'+(o.a||(p.f==='pct'?25:20))+'">% · ด่าน 2 +<input type="number" min="1" max="1000" data-plan-b="'+ctx.t+'" value="'+(o.b||(p.f==='pct'?50:40))+'">%</div>'
    :p.f==='reb'?'<div class="lvpar">เพดาน <input type="number" min="2" max="60" data-plan-cap="'+ctx.t+'" value="'+(o.cap||10)+'">% ของพอร์ต</div>':'';
  const medal=['🥉','🥈','🥇'];
  const rows=p.steps.map((s,i)=>'<div class="lvst'+(s.done?' ok':'')+'"><span>'+(medal[i]||'🎯')+'</span><div><b>'+s.lab+(s.px!=null?' · '+$f(s.px):'')+'</b><small>'+(s.frac?'แบ่ง '+s.frac:'')+(s.sub?(s.frac?' · ':'')+s.sub:'')+'</small></div><em>'+(s.done?'✅ เคยถึงแล้ว':s.dist!=null?'ห่างอีก '+pc(s.dist):'')+'</em></div>').join('');
  const line=x=>x&&x.px>0?'<div class="lvst tr"><span>🧵</span><div><b>'+x.lab+'</b><small>ตอนนี้อยู่ที่ '+$f(x.px)+(ctx.px?' ('+pc((x.px/ctx.px-1)*100)+' จากราคาตอนนี้)':'')+'</small></div></div>':'';
  return '<div class="lvplan"><div class="lvh"><b>🎯 แผนเก็บกำไรของคุณ · '+ctx.t+'</b><span class="lvcat" title="'+cat[2]+'">'+cat[0]+' '+cat[1]+'</span></div>'
    +(L&&L.cand&&L.cand!==L.cat?'<div class="lvnote">📣 ช่วงนี้ '+ctx.t+' เริ่มมีลักษณะแบบ '+CATS[L.cand][0]+' '+CATS[L.cand][1]+' (ถ้าเป็นแบบนี้ต่ออีก '+Math.max(1,3-L.cn)+' วันจะย้ายหมวด) แผนของคุณไม่เปลี่ยนเอง</div>':'')
    +'<div class="lvf">สูตร '+sel+'</div><div class="lvnote">'+F[p.f][1]+'</div>'+par
    +'<div class="lvnote">ทุนเฉลี่ย '+$f(ctx.avg)+(p.peak?' · ราคาสูงสุดตั้งแต่ซื้อ '+$f(p.peak):'')+'</div>'
    +line(p.stop)+rows+line(p.trail)
    +'<button type="button" class="lvalert" data-plan-alert="'+ctx.t+'">🔔 แจ้งเตือนเมื่อถึงด่าน</button>'
    +'<div class="lvnote">ตัวเลขคำนวณจากสูตรที่คุณเลือกและทุนจริงของคุณ ไม่ใช่คำแนะนำการลงทุน</div></div>'; };
/* ระดับที่จะตั้งแจ้งเตือน: ด่านที่ยังไม่ถึง (ราคาขึ้นถึง) + เส้นถอย (ราคาลงถึง) */
LV.alertLevels=function(ctx,opt){ const p=LV.plan(ctx,opt), A=[]; p.steps.forEach(s=>{ if(s.px&&!s.done&&s.px>ctx.px) A.push({op:'>',px:+s.px.toFixed(2)}); });
  [p.stop,p.trail].forEach(x=>{ if(x&&x.px>0&&x.px<ctx.px) A.push({op:'<',px:+x.px.toFixed(2)}); }); return A; };
window.LVL=LV;
/* สไตล์ของกล่องด่านรับ/แผนเก็บกำไร (ใช้ได้ทุกหน้าโดยไม่ต้องแก้ CSS ของแต่ละหน้า) */
const css='.lvbox,.lvplan{box-sizing:border-box;max-width:min(620px,calc(100vw - 44px));white-space:normal;margin:10px 0;padding:12px;border-radius:14px;background:var(--sv-card);border:1px solid var(--sv-line);color:var(--sv-ink);font-size:13px;text-align:left}'
+'.lvh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap}.lvh b{font-size:14px}'
+'.lvcat{display:inline-block;padding:2px 9px;border-radius:999px;background:#fff;border:1px solid var(--sv-line);font-size:12px;font-weight:700;white-space:nowrap}'
+'.lvz{display:grid;grid-template-columns:auto 1fr auto;gap:2px 8px;align-items:center;padding:8px 10px;margin:6px 0;border-radius:10px;background:#fff;border-left:4px solid #c9c2e8}'
+'.lvz.s2{border-left-color:var(--sv-accent)}.lvz.s3{border-left-color:#2fb36d}.lvz .lvp{font-weight:800}.lvz .lvs{font-size:12px;font-weight:800;padding:1px 7px;border-radius:8px;background:#eee}'
+'.lvz.s3 .lvs{background:var(--sv-up-bg);color:var(--sv-up)}.lvz.s2 .lvs{background:var(--sv-accent-2);color:var(--sv-accent)}.lvz small,.lvz em{grid-column:1/-1;font-size:12px;color:var(--sv-muted);font-style:normal}'
+'.lvnote{font-size:12px;color:var(--sv-muted);margin:4px 0;line-height:1.5}.lvf select{font:inherit;padding:4px 6px;border-radius:8px;border:1px solid var(--sv-line);width:100%;max-width:100%;margin-top:4px}'
+'.lvpar{margin:6px 0;font-size:12.5px}.lvpar input{width:60px;font:inherit;padding:3px 5px;border-radius:7px;border:1px solid var(--sv-line)}'
+'.lvst{display:grid;grid-template-columns:28px 1fr auto;gap:6px;align-items:center;padding:8px;margin:6px 0;border-radius:10px;background:#fff}.lvst>span{font-size:20px;text-align:center}'
+'.lvst small{display:block;color:var(--sv-muted);font-size:12px}.lvst em{font-style:normal;font-size:12px;font-weight:700;color:var(--sv-accent);text-align:right}.lvst.ok{background:#eafaf1}.lvst.ok em{color:var(--sv-up)}.lvst.tr{background:#fff7e6}'
+'.lvalert{margin-top:6px;width:100%;padding:9px;border:0;border-radius:10px;background:var(--sv-accent);color:#fff;font:inherit;font-weight:800;cursor:pointer}'
+'.supb{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:8px;font-size:12px;font-weight:800;white-space:nowrap;vertical-align:middle}.supb.in{background:var(--sv-up-bg);color:var(--sv-up)}.supb.near{background:var(--sv-accent-2);color:var(--sv-accent)}.supb.brk{background:var(--sv-dn-bg);color:var(--sv-dn)}'
+'.scrow{display:flex;align-items:center;gap:4px;margin:4px 0;font-size:12.5px}.scrow span{min-width:112px}.scb{display:inline-block;width:16px;height:16px;border-radius:4px}.scb.u{background:#3b6fd8}.scb.d{background:#d64545}'
+'.sczone{margin:6px 0;padding:6px 9px;border-radius:9px;background:#fff6dc;font-size:12.5px;font-weight:700}.scl{list-style:none;margin:6px 0;padding:0}.scl li{font-size:12.5px;padding:3px 0}.scl li.u{color:#1d4fb8}.scl li.d{color:#b42318}'
+'.exb{display:inline-block;padding:0 6px;border-radius:7px;background:#fff1d6;color:#8a5a00;font-weight:700}'
+'body.dark .lvbox,body.dark .lvplan,[data-theme=dark] .lvbox,[data-theme=dark] .lvplan{background:#1f1d33;border-color:#3a3560;color:#e8e6ff}'
+'body.dark .lvz,body.dark .lvst,[data-theme=dark] .lvz,[data-theme=dark] .lvst{background:#2a2745}';
try{ const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st); }catch(e){}
})();
