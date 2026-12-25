/* หมู่บ้านหุ้น: ตัวเกมหลัก (เมือง · บ้าน · หอเกียรติยศ) แยกออกจาก home.html ให้เบราว์เซอร์เก็บแคชได้ */
(async function(){
const J0 = await (await fetch('data.json',{cache:'no-cache'})).json(); if(document.readyState==='loading') await new Promise(r=>addEventListener('DOMContentLoaded',r,{once:true}));   // รอสคริปต์อื่น (newsui.js) โหลดครบก่อน
const J = typeof newsLocData==='function'?newsLocData(J0):J0;
const DATA = J.stocks.filter(d=>d.px!=null);
window.FEEDLOG=null; fetch('feedlog.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>{ window.FEEDLOG=o; SOC_CACHE=null; }).catch(()=>{});
const EV_P=fetch('events.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>(o&&o.ev)||{}).catch(()=>({}));   // โหลดครั้งเดียว ใช้ร่วมกับตู้จดหมาย (mailItems)
window.EVENTS=await Promise.race([EV_P,new Promise(r=>setTimeout(()=>r({}),1500))]);
window.US_DAY=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date());
window.MARKET_OFF=(()=>{ const H={'2026-01-01':'ปีใหม่','2026-01-19':'วันมาร์ติน ลูเธอร์ คิง','2026-02-16':'วันประธานาธิบดี','2026-04-03':'Good Friday','2026-05-25':'Memorial Day','2026-06-19':'Juneteenth','2026-07-03':'วันชาติอเมริกา (ชดเชย)','2026-09-07':'Labor Day','2026-11-26':'Thanksgiving','2026-12-25':'คริสต์มาส','2027-01-01':'ปีใหม่','2027-01-18':'วันมาร์ติน ลูเธอร์ คิง','2027-02-15':'วันประธานาธิบดี','2027-03-26':'Good Friday','2027-05-31':'Memorial Day','2027-06-18':'Juneteenth (ชดเชย)','2027-07-05':'วันชาติอเมริกา (ชดเชย)','2027-09-06':'Labor Day','2027-11-25':'Thanksgiving','2027-12-24':'คริสต์มาส (ชดเชย)'}; const d=window.US_DAY, wd=new Date(d+'T12:00:00Z').getUTCDay(); return H[d]?'วันหยุด '+H[d]:(wd===0||wd===6)?'เสาร์-อาทิตย์':null; })();
const P = computePower(DATA);
computeLife(DATA);
window.PF_DATA=DATA; window.PF_DATE=(J.updated_at||'').slice(0,10);
setTimeout(()=>{ try{ PF.checkAlerts(DATA).forEach((f,i)=>setTimeout(()=>xToast('🔔 '+(personaOf(f.d)?personaOf(f.d).role:f.d.t)+' ('+f.d.t+') ราคา'+(f.a.op==='>'?'ขึ้นไปถึง':'ลงมาถึง')+' $'+(+f.a.px).toFixed(2)+' แล้ว!'),i*3500)); }catch(e){} },2500);
(()=>{ const a=document.getElementById('pfLink'); if(!a) return; const lots=PF.realLots(); if(!lots.length) return; const S=PF.summary(lots,DATA,window.PF_DATE); if(!S.pos.some(p=>p.q>1e-9)) return; a.innerHTML='<i>📒</i><span class="lbl">พอร์ตของฉัน</span> <b style="color:'+(S.dayPct>=0?'#15965a':'#d23b4a')+'">'+(S.dayPct>=0?'+':'')+S.dayPct.toFixed(2)+'%</b>'; a.title='พอร์ตของคุณวันนี้'; PF.publish(); window.HOME_SIGN={t:'พอร์ตวันนี้ '+(S.dayPct>=0?'+':'')+S.dayPct.toFixed(2)+'%',c:S.dayPct>=0?'#15965a':'#d23b4a'}; })();
const $ = s=>document.querySelector(s);
const getW=()=>{ if(window.VIEW) return new Set(window.VIEW.w); try{ return new Set(JSON.parse(localStorage.getItem('wl')||'[]')); }catch(e){ return new Set(); } };
const setW=w=>{ if(window.VIEW){ const e=document.createElement('div'); e.className='hqfx'; e.style.left='50%'; e.style.top='140px'; e.innerHTML='<b>👀 กำลังดูบ้านเพื่อน แก้ไขไม่ได้</b>'; document.body.appendChild(e); setTimeout(()=>e.remove(),2000); return; } try{ localStorage.setItem('wl',JSON.stringify([...w])); }catch(e){} };
let SKY=skyState(); const NIGHT=SKY.lights&&SKY.phase==='night';
const TCLS = t=>t==='S+'?'SP':t==='—'?'NA':t;
const n0 = v=>v==null?'—':Math.round(v);

/* ---------- scenes ---------- */
let HOME_STYLE=null;
function homeScene(list){ const D=homeIsoScene(list||[],NIGHT); HOME_STYLE=D; return D.svg; }
function hallScene(){
  const r=rng('hall'), W=1600, rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const S=skyState(), sky=[mixC('#7b5cff',S.top,.55),mixC('#ffb3d9',S.bot,.55)];
  let s='<defs><linearGradient id="ks" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sky[0]+'"/><stop offset="1" stop-color="'+sky[1]+'"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#e08a00"/></linearGradient></defs><rect width="1600" height="900" fill="url(#ks)"/>';
  s+=rep(14,i=>{const x=r()*W,y=40+r()*260,c=['#ffd23f','#ff6fd8','#7af0ff','#9dff8a'][i%4];return '<g class="spk" style="animation-delay:'+(r()*2).toFixed(1)+'s" transform="translate('+x+','+y+')">'+rep(8,j=>'<rect x="-1.5" y="-'+(18+r()*10)+'" width="3" height="10" fill="'+c+'" transform="rotate('+(j*45)+')"/>')+'</g>';});
  // castle
  s+='<g transform="translate(800,120)"><rect x="-260" y="140" width="520" height="300" fill="#efe3ff"/>'
    +[-300,-140,100,260].map(x=>'<rect x="'+x+'" y="60" width="40" height="380" fill="#e2cfff"/><path d="M'+(x-10)+' 64 L'+(x+20)+' 0 L'+(x+50)+' 64Z" fill="#b483d9"/><path d="M'+(x+20)+' 0 v-34 l26 10 l-26 10" fill="#ffd23f"/>').join('')
    +'<rect x="-70" y="10" width="140" height="430" fill="#f5ecff"/><path d="M-84 14 L0 -80 L84 14Z" fill="#8e44ad"/><circle cy="80" r="34" fill="url(#gold)"/><text y="92" text-anchor="middle" font-size="34">👑</text>'
    +'<rect x="-50" y="300" width="100" height="140" rx="50" fill="#6c2c91"/>'+rep(6,i=>'<rect x="'+(-230+i*84)+'" y="180" width="26" height="40" rx="13" fill="'+(NIGHT?'#ffd86b':'#c3a6ff')+'"/>')+'</g>';
  s+='<path d="M0 560 H1600 V900 H0Z" fill="'+(NIGHT?'#4a3a6a':'#f3e6ff')+'"/>';
  s+=rep(20,i=>'<rect x="'+(i*80)+'" y="560" width="80" height="340" fill="'+(i%2?(NIGHT?'#54436f':'#eadcff'):(NIGHT?'#4a3a6a':'#f3e6ff'))+'"/>');
  s+='<path d="M740 560 H860 L1060 900 H540Z" fill="#d6304f"/><path d="M752 560 H848 L1036 900 H564Z" fill="none" stroke="#ffd23f" stroke-width="4"/>';
  s+=[180,420,1180,1420].map(x=>'<g transform="translate('+x+',560)"><rect x="-22" y="-200" width="44" height="200" fill="#fff" opacity=".9"/><rect x="-30" y="-214" width="60" height="16" fill="url(#gold)"/><rect x="-30" y="-4" width="60" height="14" fill="url(#gold)"/><path d="M-22 -190 h44 v70 l-22 -14 l-22 14Z" fill="#8e44ad"/></g>').join('');
  s+='<path d="M0 560 H1600" stroke="url(#gold)" stroke-width="6"/>';
  return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>';
}

/* ---------- walkers ---------- */
const world=$('#world');
let walkers=[], map='home', raf=null;
/* เขียน transform เฉพาะเมื่อค่าเปลี่ยน (ลดงาน style/layer ทุกเฟรม) */
const setT=(el,v)=>{ if(el._tf!==v){ el._tf=v; el.style.transform=v; } };
const setD=(el,v)=>{ if(el._dp!==v){ el._dp=v; el.style.display=v; } };
const setZ=(el,v)=>{ if(el._zi!==v){ el._zi=v; el.style.zIndex=v; } };   // เขียน z-index เฉพาะเมื่อค่าเปลี่ยน (ลดงานคำนวณสไตล์ทุกเฟรม)
const area=()=>{ const w=typeof VPW!=='undefined'?VPW:innerWidth, h=typeof VPH!=='undefined'?VPH:innerHeight, top=map==='home'?0.58:0.65, mob=w<600; return {x0:w*0.03, x1:w*0.97-(mob?70:90), y0:h*top, y1:h*(mob?0.9:0.92)}; };
function lines(d){
  const ps=personaOf(d), NL=newsSelfLines(d), CL=custLines(d,archOf(d));
  const L=[...NL,...NL,...CL,...CL,pick(SELF[archOf(d)]||SELF.blob),pick(SELF[archOf(d)]||SELF.blob),...(ps?['ผมคือ'+ps.role+' ประจำหมู่บ้าน 😎']:[])];
  if(d.life){ const l=d.life;
    if(l.cash!=null&&l.cash>=85&&d.fm!=null) L.push('กระเป๋าตุงมาก 💰 FCF margin ตั้ง '+d.fm.toFixed(0)+'%');
    if(l.cash!=null&&l.cash<=15) L.push('ช่วงนี้เงินช็อต 💸 ต้องรัดเข็มขัดหน่อย');
    if(l.edu!=null&&l.edu>=90&&d.g!=null) L.push('ผมเรียนเก่งสุดในห้อง 🎓 รายได้โต '+d.g.toFixed(0)+'%');
    if(l.edu!=null&&l.edu<=10&&d.g!=null) L.push('สอบตกวิชาการเติบโต 📉 รายได้ '+(d.g>=0?'+':'')+d.g.toFixed(1)+'%');
    if(l.health!=null&&l.health>=90&&d.gm!=null) L.push('สุขภาพแข็งแรงมาก 💪 มาร์จินขั้นต้น '+d.gm.toFixed(0)+'%');
    if(l.happy!=null&&l.happy<=10) L.push('กำลังใจเหลือน้อยมาก 😮‍💨');
    if(l.happy!=null&&l.happy>=90) L.push('อารมณ์ดีล้นหลอด 🥳'); }
  if(d.div!=null&&d.div>=2.5) L.push('ผมจ่ายปันผล '+d.div.toFixed(1)+'% ต่อปีนะ 💰');
  if(d.pe!=null&&d.pe>0&&d.pe<12) L.push('P/E ผมแค่ '+d.pe.toFixed(1)+' เท่า ถูกจะตาย 🏷️');
  if(d.chg!=null&&Math.abs(d.chg)>=1.5) L.push(d.chg>0?'วันนี้ +'+d.chg.toFixed(1)+'% เย้! 🎉':'วันนี้ '+d.chg.toFixed(1)+'% ฮือ 😢');
  return L;
}
/* ---------- มุกและการแซว ---------- */
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SELF={
 robot:['บี๊บ บู๊บ… กำลังอัปเดตเฟิร์มแวร์ 🤖','ผมไม่ได้แพง ผมแค่มี AI 😤','ขอรีสตาร์ทแป๊บ… โหลด 99%','ใครเห็นสายชาร์จผมบ้าง 🔌'],
 banker:['ดอกเบี้ยทบต้นคือรักแท้ 💸','เวลาคือเงิน อย่ามาเดินขวาง','ขอดูสเตทเมนต์หน่อยครับ 🧐','ค่าธรรมเนียมเดินผ่าน 15 บาทนะ'],
 doctor:['กินผักบ้างนะทุกคน 🥦','ความดันพอร์ตใครสูง มาวัดหน่อย 🩺','พักผ่อนบ้าง อย่าเฝ้ากราฟทั้งคืน','อ้าปาก… อ๊าาา'],
 tv:['สัญญาณเต็มขีด 📶','ข่าวด่วน! …ยังไม่มีอะไรด่วน','กดไลก์ กดแชร์ กดกระดิ่ง 🔔','ช่วงนี้มีโฆษณาคั่นนะ'],
 bag:['ช้อปก่อน คิดทีหลัง 🛍️','โปรยังไม่จบ! รีบเลย','เงินเดือนออกยัง 👀','ลดราคา = ประหยัด… ใช่ไหม'],
 fruit:['ยังไงคนก็ต้องกิน 🍎','ตลาดพังผมก็ยังขายของได้','วิตามินซีเต็มเม็ดเต็มหน่วย'],
 gear:['งานหนักไม่เคยฆ่าใคร ⚙️','ใครเห็นประแจผมบ้าง 🔧','หมุนๆๆ ไม่มีวันหยุด','สร้างอนาคตด้วยมือ (และเครน) 🏗️'],
 bulb:['ไฟดับเมื่อไหร่ค่อยคิดถึงผม 💡','ไอเดียบรรเจิด! …ไม่ใช่ ไฟกระชาก','ผมสว่างที่สุดในห้องนี้'],
 house:['ค่าเช่าเดือนนี้ยังไม่จ่ายนะ 🏠','ทำเลดีๆ ไม่มีวันตาย','ดอกเบี้ยลงเมื่อไหร่ ผมบินแน่','ทำเลดีๆ หายากนะ'],
 crystal:['ผมแข็งแกร่งดั่งหิน 🪨','ขุดลึกๆ เจอของดี ⛏️','ประกายนี้ของแท้นะ ✨'],
 battery:['ร้อนแรงตลอดศก 🔥','น้ำมันขึ้น ผมยิ้ม','ชาร์จเต็มพร้อมลุย ⚡'],
 blob:['นุ่มนิ่ม แต่ไม่ยอมแพ้','วันนี้อากาศดีจัง']};
const SECJOKE={
 'robot>banker':[['ธนาคารยังใช้ระบบ COBOL อยู่ไหมลุง 🤖','แต่ลุงมีเงินสดนะหนู 💰'],['ผมโอนเงินได้ใน 0.1 วิ แล้วลุงล่ะ','ต้องรอวันทำการถัดไป… 😅']],
 'banker>robot':[['กำไรจริงหรือแค่ใน PowerPoint','บี๊บ… คำถามไม่อยู่ในฐานข้อมูล']],
 'battery>robot':[['AI ของนายกินไฟฉันทั้งนั้นนะ ⚡','ก็จ่ายค่าไฟแล้วไง! 😤']],
 'bulb>robot':[['Data center นายดูดไฟฉันจนหน้ามืด 💡','ขอบคุณที่สนับสนุนนะครับ 🙏']],
 'robot>bulb':[['ช่วยจ่ายไฟให้แรงๆ หน่อย จะเทรน AI','จ่ายบิลก่อนแล้วค่อยคุยกัน 💸']],
 'fruit>bag':[['ซื้อของไม่จำเป็นอีกแล้วเหรอ','ชีวิตต้องมีสีสัน 🛍️💅']],
 'bag>fruit':[['แต่งตัวจืดจังเพื่อน','จืดแต่ยืนยาว 🍎']],
 'crystal>gear':[['ไม่มีเหล็กฉัน นายก็สร้างอะไรไม่ได้','เออๆ ขอบใจ… แต่ราคาแพงไปนะ']],
 'gear>crystal':[['ขอวัตถุดิบลดราคาหน่อยสิ','ฝันไปเถอะ ⛏️']],
 'doctor>fruit':[['ดีมาก กินผลไม้ทุกวัน 👍','แต่ผมโดนกินนะหมอ 😰']],
 'doctor>battery':[['สูบควันเยอะ ปอดไม่ไหวนะ 🫁','เดี๋ยวเปลี่ยนเป็นโซลาร์ครับหมอ ☀️']],
 'tv>robot':[['ไปออกรายการด้วยกันไหม 📺','ผมเป็นคนเขียนอัลกอริทึมฟีดคุณนะ 😏']],
 'robot>tv':[['ยังดูทีวีกันอยู่อีกเหรอ','คนรุ่นพ่อยังดูอยู่นะเว้ย! 📺']],
 'house>banker':[['ลดดอกเบี้ยให้ผมหน่อยสิพี่','ขึ้นอยู่กับเฟดนะน้อง 🏦']],
 'banker>house':[['ผ่อนบ้านครบยัง','อีก 29 ปีครับ 🥲']],
 'battery>bulb':[['ผลิตไฟให้นายใช้ทุกวัน','แล้วฉันก็ขายต่อแพงกว่า 😎']]};
const gt=(x,y,m)=>x!=null&&y!=null&&x-y>=m;
const TR=['S+','S','A','B','C','—']; const tierRank=d=>TR.indexOf(d.tier);
const STATJOKE=[
 [(a,b)=>b.chg!=null&&b.chg<=-2, (a,b)=>['วันนี้ร่วง '+b.chg.toFixed(1)+'% ไหวไหมเพื่อน 😂','แค่ย่อเพื่อกระโดด! 🦘']],
 [(a,b)=>a.chg!=null&&a.chg>=2, (a,b)=>['วันนี้ผม +'+a.chg.toFixed(1)+'% ใครจะทำไม 😎','อย่าเพิ่งดีใจ พรุ่งนี้มีขายทำกำไร 🙃']],
 [(a,b)=>gt(a.pp.gro,b.pp.gro,35), (a,b)=>['โตช้าจัง '+b.t+' ช่วงนี้กินน้อยเหรอ','ช้าแต่มีกำไรนะเว้ย 😤']],
 [(a,b)=>gt(a.pp.val,b.pp.val,40)&&b.pp.val<35, (a,b)=>['ราคาแพงขนาดนี้ ขายวิญญาณหรือเปล่า '+b.t,'ของดีต้องแพง! 💅']],
 [(a,b)=>archOf(a)==='banker'&&b.pe!=null&&b.pe>=45, (a,b)=>['P/E '+Math.round(b.pe)+' เท่า ฟองสบู่หรือเปล่า '+b.t+' 🫧','นี่เรียกว่าอนาคตครับลุง 🚀']],
 [(a,b)=>gt(a.pp.mom,b.pp.mom,40), (a,b)=>['วิ่งตามมาไม่ทันเหรอ '+b.t+' 🏃','ฉันลงทุนระยะยาวย่ะ 🐢']],
 [(a,b)=>gt(a.pp.qua,b.pp.qua,40), (a,b)=>['มาร์จินบางไปนะ '+b.t+' ลดน้ำหนักเหรอ','บางแต่ขายเยอะ! 💪']],
 [(a,b)=>a.ict&&a.ict.st===1, (a,b)=>['Setup ICT ขาขึ้นครบ 5 ข้อนะจ๊ะ 🟢','นิยามใครเนี่ย 🤨']],
 [(a,b)=>a.div!=null&&a.div>=3&&!(b.div>=1), (a,b)=>['ฉันปันผล '+a.div.toFixed(1)+'% ทุกปีเลยนะ','ฉันเอาเงินไปโตต่อ ไม่แจกหรอก 🙅']]];
const archOf=d=>ARCH[d.sec]||'blob';
function banter(a,b){
  const RB=relBanter(a,b); if(RB && Math.random()<0.85){ const L=pick(RB.lines); return [(RB.type==='f'?'🤝 ':'⚔️ ')+L[0],L[1]]; }
  if(Math.random()<0.3){ const MB=macroBanter(a,b,archOf(b),J.macro); if(MB) return MB; }
  const k=archOf(a)+'>'+archOf(b), opts=[];
  if(SECJOKE[k]) SECJOKE[k].forEach(x=>{ opts.push(()=>x); opts.push(()=>x); });
  STATJOKE.forEach(([c,f])=>{ try{ if(c(a,b)) opts.push(()=>f(a,b)); }catch(e){} });
  const NB=newsBanter(a,b); if(NB){ opts.push(()=>NB); opts.push(()=>NB); opts.push(()=>NB); }
  if(archOf(a)===archOf(b)) opts.push(()=>['เพื่อนร่วมหมวด! '+b.t+' 🤝','อย่ามาแย่งลูกค้าละกัน 😆']);
  return opts.length?pick(opts)():null;
}
function spawn(list){
  world.innerHTML=''; walkers=[];
  const A=area();
  list.forEach((d,i)=>{
    const el=document.createElement('div'); el.className='walker'; el.setAttribute('role','button'); el.tabIndex=0; el.setAttribute('aria-label',d.t+' เทียร์ '+d.tier);
    el.innerHTML='<div class="fx"></div>'+(d.chg!=null&&d.chg<=-2?'<span class="raincloud" title="ร่วงแรงเมื่อวาน">🌧️</span>':'')+'<div class="bubble"></div><span class="zz">💤</span>'+((d.nw&&d.nw.ts&&Date.now()/1000-d.nw.ts<172800)?'<span class="nwflag" title="มีข่าวใหม่">📰</span>':'')+'<div class="body">'+charSVG(d)+'</div><div class="meters">'+LIFE.map(([k,e,n,c])=>'<span title="'+e+' '+n+' '+n0(d.life[k])+'"><i style="width:'+(d.life[k]==null?0:d.life[k])+'%;background:'+c+'"></i></span>').join('')+'</div>';
    const w={d,el,x:A.x0+Math.random()*(A.x1-A.x0),y:A.y0+Math.random()*(A.y1-A.y0),tx:0,ty:0,wait:Math.random()*120,sleep:false,talk:0};
    w.tx=w.x; w.ty=w.y;
    if(NIGHT && Math.random()<0.35){ w.sleep=true; el.classList.add('sleep'); }
    setTimeout(()=>setExp(w,baseExp(w)),0);
    el.onclick=()=>openP(d); el.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openP(d);} };
    world.appendChild(el); walkers.push(w);
  });
}
// เวลาแสดงตามความยาวข้อความ (อ่านทัน): ขั้นต่ำ ~4.5 วิ สูงสุด 11 วิ
const readMs=t=>Math.min(11000,4500+t.length*90);
const busy=w=>!!w.in||!!w.fly||w.talk>0||(w.busy||0)>Date.now();
const talking=()=>{ const ids=new Set(); walkers.forEach(w=>{ if(!w.in&&!w.fly&&(w.talk>0||(w.busy||0)>Date.now())) ids.add(w.conv||w.d.t); }); return ids.size; };

/* ---------- บทสนทนาหลายประโยค ---------- */
const TODAY=new Date().toLocaleDateString('en-CA');
function greetStore(){ try{ const g=JSON.parse(localStorage.getItem('greeted')||'null'); if(g&&g.day===TODAY) return g; }catch(e){} return {day:TODAY,pairs:[],rounds:[]}; }
function greetSave(g){ try{ localStorage.setItem('greeted',JSON.stringify(g)); }catch(e){} }
const pairKey=(a,b)=>[a,b].sort().join('|');
const greeted=(a,b)=>greetStore().pairs.includes(pairKey(a,b));
function markGreeted(a,b){ const g=greetStore(); const k=pairKey(a,b); if(!g.pairs.includes(k)) g.pairs.push(k); greetSave(g); }
function hello(){ const h=new Date().getHours(); return h<11?pick(['อรุณสวัสดิ์','มอร์นิ่ง','หวัดดีตอนเช้า']):h<17?pick(['หวัดดี','หวัดดีตอนบ่าย']):h<22?pick(['หวัดดีตอนค่ำ','ดีจ้า']):pick(['ยังไม่นอนอีกเหรอ','ดึกแล้วนะ']); }
function howAmI(d){
  const c=d.chg, m=d.tech&&d.tech.r1m, x=newsOf(d), P=v=>(v>=0?'+':'')+v.toFixed(1)+'%';
  if(c!=null&&c>=2) return {m:1,t:pick(['ดีมาก! เมื่อวานขึ้น '+P(c)+' 😆','ฟินสุดๆ เมื่อวาน '+P(c)+' เลย 🥳','ยิ้มไม่หุบ '+P(c)+' 😁'])};
  if(c!=null&&c<=-2) return {m:-1,t:pick(['ไม่ค่อยดีเลย เมื่อวานร่วง '+P(c)+' 😢','เหนื่อยใจ '+P(c)+' เมื่อวาน 🥲','อย่าถามเลย '+P(c)+' 😮‍💨'])};
  if(x&&x.imp!=null&&Math.abs(x.imp)>=2) return x.imp>0?{m:1,t:'มีข่าว'+(TOPIC_TH[x.tp]&&x.tp!=='gen'?(/^[A-Za-z]/.test(TOPIC_TH[x.tp])?' ':'')+TOPIC_TH[x.tp]:'')+'ดันหุ้นผม '+P(x.imp)+' อารมณ์ดีเลย 😎'}:{m:-1,t:'โดนข่าว'+(TOPIC_TH[x.tp]&&x.tp!=='gen'?(/^[A-Za-z]/.test(TOPIC_TH[x.tp])?' ':'')+TOPIC_TH[x.tp]:'')+'ไป '+P(x.imp)+' ปวดหัว 😵‍💫'};
  if(m!=null&&m>=10) return {m:1,t:'ช่วงนี้ไฟแรง เดือนนี้ '+P(m)+' 🔥'};
  if(m!=null&&m<=-10) return {m:-1,t:'ช่วงนี้แย่ เดือนนี้ '+P(m)+' 😩'};
  if(c!=null&&c>0.3) return {m:0,t:pick(['สบายดี เมื่อวานเขียวนิดๆ '+P(c)+' ☺️','ชิลๆ บวกนิดหน่อย '+P(c)])};
  if(c!=null&&c<-0.3) return {m:0,t:pick(['ก็เรื่อยๆ แดงนิดหน่อย '+P(c)+' 😌','ไม่เป็นไร ย่อนิดเดียว '+P(c)])};
  return {m:0,t:pick(['ชิลๆ สบายดี 😌','เรื่อยๆ ไม่หวือหวา ☕','นิ่งๆ ไว้ก่อน 😎'])};
}
function reactTo(st,type){
  if(type==='r') return st.m>0?pick(['ฟลุคละมั้ง 🙄','อย่าเพิ่งเหลิงนะ 😏','เดี๋ยวก็ลงแล้ว 😤']):st.m<0?pick(['สมน้ำหน้า… ล้อเล่นๆ 😏','ไม่ได้ดีใจนะ (แอบยิ้ม) 🤭','เป็นกำลังใจให้… มั้ง 😅']):pick(['งั้นเหรอ หึ 🙄','ก็ดีแล้ว 😒']);
  if(type==='f') return st.m>0?pick(['ดีใจด้วยเพื่อนซี้! 🎉','สุดยอด เลี้ยงข้าวด้วย 🍜','ภูมิใจในตัวนายนะ 🥹']):st.m<0?pick(['สู้ๆ นะเพื่อน เดี๋ยวก็เด้ง 💪','มาๆ กอดหน่อย 🫂','มีอะไรบอกได้นะ ฉันอยู่ตรงนี้ 🤝']):pick(['ชิลๆ แบบนี้แหละดี 😄','ดีแล้ว อยู่นิ่งๆ ปลอดภัย ☺️']);
  return st.m>0?pick(['อิจฉาจัง 😤','เก่งมาก 👏','โห เลี้ยงด้วยนะ 🍜']):st.m<0?pick(['ไม่เป็นไร พรุ่งนี้ยังมี 🫂','สู้ๆ นะ 💪','เดี๋ยวก็ฟื้น อย่าคิดมาก 🙏']):pick(['ดีแล้ว ไม่ต้องหวือหวา 😄','ชิลๆ แบบนี้แหละดี 👍']);
}
function greetTurns(a,b){
  const R=relOf(a.t,b.t), ty=R?R.type:null, sa=howAmI(a), sb=howAmI(b);
  const hi=ty==='f'?pick(['เพื่อนซี้','บัดดี้']):'';
  return [[0,hello()+' '+(hi?hi+' ':'')+b.t+' 👋'],[1,hello()+' '+a.t+'! '+pick(['วันนี้เป็นไงบ้าง?','สบายดีไหม?','ช่วงนี้เป็นไงบ้าง?'])],[0,sa.t],[1,reactTo(sa,ty)],[1,'ส่วนผม'+(sb.t.startsWith('ช่วง')||sb.t.startsWith('มี')||sb.t.startsWith('โดน')?' ':'นะ ')+sb.t],[0,reactTo(sb,ty)]];
}
const COMEBACK=['555 ยอมแพ้ 😂','เออ จริงของนาย 😅','ไม่เถียงละ 🤐','จำไว้เลยนะ 😤','ฮ่าๆ เอาที่สบายใจ 😆','โอเคๆ ไม่ว่ากัน 🙌'];
function converse(a,b,turns){
  const W=[a,b], id=a.d.t+'~'+b.d.t; let t=0;
  turns.forEach(([who,text],i)=>{ const dur=readMs(text); setTimeout(()=>{ const w=W[who]; if(w.el.isConnected) say(w,text,dur); },t); t+= i===turns.length-1?dur:Math.min(dur-800,2200+text.length*60); });
  const end=Date.now()+t+500; W.forEach(w=>{ w.busy=end; w.conv=id; w.wait=Math.max(w.wait,Math.round((t+500)/16)); });
}
function startGreet(a,b){ markGreeted(a.d.t,b.d.t); burst(a,'👋',1,'up'); converse(a,b,greetTurns(a.d,b.d)); setTimeout(()=>meetFx(a,b),1500); }
function startBanter(a,b){
  const r=banter(a.d,b.d); if(!r) return false;
  const turns=[[0,r[0]],[1,r[1]]]; if(Math.random()<0.45) turns.push([0,pick(COMEBACK)]);
  converse(a,b,turns); if(relOf(a.d.t,b.d.t)) setTimeout(()=>meetFx(a,b),600); return true;
}
/* ทักกันรอบเช้า: เปิดหน้าครั้งแรกของวัน (ต่อแมพ) */
function morningRound(){
  const g=greetStore(); if(g.rounds.includes(map)) return; g.rounds.push(map); greetSave(g);
  const awake=walkers.filter(w=>!w.sleep), used=new Set(), pairs=[];
  awake.forEach(a=>{ if(used.has(a)) return; const fr=awake.find(o=>o!==a&&!used.has(o)&&relOf(a.d.t,o.d.t)); if(fr){ used.add(a); used.add(fr); pairs.push([a,fr]); } });
  const rest=awake.filter(w=>!used.has(w)); for(let i=0;i+1<rest.length;i+=2) pairs.push([rest[i],rest[i+1]]);
  pairs.filter(([a,b])=>!greeted(a.d.t,b.d.t)).slice(0,4).forEach(([a,b],k)=>setTimeout(()=>{ if(!a.el.isConnected||greeted(a.d.t,b.d.t)||busy(a)||busy(b)) return; if(map==='city'){ if(!cityMeet(b,a)) return; a.wait=Math.max(a.wait,260); } else { b.tx=Math.min(Math.max(a.x+100,area().x0),area().x1); b.ty=a.y; a.wait=Math.max(a.wait,150); } setTimeout(()=>{ if(a.el.isConnected&&!a.in&&!b.in&&!greeted(a.d.t,b.d.t)) startGreet(a,b); },2200); },1200+k*14000));
}
/* ---------- อารมณ์และท่าทาง ---------- */
const EMO_RULES=[
 [/👋|หวัดดี|อรุณ|มอร์นิ่ง|ดีจ้า/,'h','wave'],
 [/🥹|🫂|💕|💗|🤝|🙏|กอด|ภูมิใจ|ขอบคุณ|ยินดี/,'l','hug'],
 [/😢|😭|🥲|😩|😰|😮‍💨|🫠|T-T|😓|💔|😵|เศร้า|แย่|เจ็บ|ปวดหัว|เหนื่อย/,'s','droop'],
 [/😤|🙄|😒|💢|อย่ามา|ฟลุค/,'a','angry'],
 [/😳|👀|😱|😬|ห๊ะ|อ่าว|จริงเหรอ/,'o','jump'],
 [/🎉|🥳|🚀|🤑|ฟิน|เย้|บิน/,'h','cheer'],
 [/😆|😎|💚|😁|☺️|😄|👏|🙌|😂|555|💪/,'h',null],
 [/😏|🤭|💅/,'h','shrug'],
 [/🤔|🤨|…|ลุ้น/,'n','think'],
];
function emoOf(text){ for(const [rx,x,g] of EMO_RULES) if(rx.test(text)) return {x,g}; return {x:null,g:null}; }
const svgOf=w=>w.el.querySelector('svg.mas');
const baseExp=w=>w.sleep?'z':(w.d.chg!=null&&w.d.chg>=1.5?'h':w.d.chg!=null&&w.d.chg<=-1.5?'s':'n');
function setExp(w,x,ms){ const sv=svgOf(w); if(!sv) return; sv.classList.remove('x-n','x-h','x-s','x-a','x-o','x-l','x-z'); sv.classList.add('x-'+x); clearTimeout(w.expT); if(ms) w.expT=setTimeout(()=>{ const v=svgOf(w); if(!v) return; v.classList.remove('x-n','x-h','x-s','x-a','x-o','x-l','x-z'); v.classList.add('x-'+baseExp(w)); },ms); }
function gesture(w,g,ms){ if(!g) return; const c='g-'+g; w.el.classList.add(c); clearTimeout((w.gT=w.gT||{})[c]); w.gT[c]=setTimeout(()=>w.el.classList.remove(c),ms||1800); }
function say(w,text,ms){ const b=w.el.querySelector('.bubble'); b.textContent=text; b.classList.add('on'); const dur=ms||readMs(text); w.talk=dur/16;
  const e=emoOf(text); if(e.x) setExp(w,e.x,dur); if(e.g) gesture(w,e.g,Math.min(dur,e.g==='wave'?2200:2800));
  w.el.classList.add('talking'); clearTimeout(w.tT); w.tT=setTimeout(()=>w.el.classList.remove('talking'),Math.min(dur,1400+text.length*55)); }
/* พฤติกรรมเล็กๆ ตอนว่าง */
function idleAct(w){
  const m=baseExp(w), r=Math.random();
  if(w.sleep){ if(r<.4){ gesture(w,'stretch',1400); setExp(w,'o',1400); } return; }
  if(m==='s'&&r<.5){ gesture(w,'droop',2500); burst(w,'💭',1,'up'); return; }
  if(m==='h'&&r<.4){ gesture(w,'cheer',1600); return; }
  const acts=['look','look','tap','scratch','stretch','shrug'];
  const a=acts[Math.floor(Math.random()*acts.length)];
  if(a==='look'){ const c=pick(['look-l','look-r','look-u']); w.el.classList.add(c); setTimeout(()=>w.el.classList.remove(c),1500); }
  else if(a==='scratch'){ gesture(w,'scratch',1500); setExp(w,'o',1500); }
  else if(a==='stretch'){ gesture(w,'stretch',1300); }
  else if(a==='tap'){ gesture(w,'tap',2000); }
  else if(a==='shrug'){ gesture(w,'shrug',1200); }
}
/* จัดบับเบิลไม่ให้ทับกัน: ตัวที่อยู่ล่างวางก่อน ตัวที่ชนจะถูกยกขึ้น/เลื่อนข้าง */
/* วัดฟองคำพูด "หลังเฟรมวาดเสร็จ" (ข้อความผ่าน MessageChannel ทำงานหลังเบราว์เซอร์คำนวณ layout ของเฟรมนี้แล้ว)
   ตอนนั้น layout ยังสะอาด การอ่านตำแหน่งจึงไม่บังคับให้คำนวณใหม่ (เดิมอ่านต้นเฟรม หลังแอนิเมชันเพิ่งขยับ = forced layout) */
let DCL_Q=false; const DCL_CH=new MessageChannel(); DCL_CH.port1.onmessage=()=>{ DCL_Q=false; declutter(); };
function declutterLater(){ if(DCL_Q) return; DCL_Q=true; DCL_CH.port2.postMessage(0); }
function declutter(){
  const bs=[...document.querySelectorAll('#world .bubble.on')]; if(bs.length<2){ bs.forEach(b=>{ if(b._oy||b._ox){ b.style.setProperty('--by','0px'); b.style.setProperty('--bx','0px'); } b._oy=0; b._ox=0; }); return; }
  // 1) อ่านอย่างเดียว: ตำแหน่ง/ขนาดของฟองทุกอัน (เบราว์เซอร์คำนวณ layout ครั้งเดียว) · กล่องแม่ที่ซ้ำกันอ่านครั้งเดียว
  const PR=new Map(), items=bs.map(b=>{ const op=b.offsetParent||b.parentNode; let q=PR.get(op); if(!q){ const P=op.getBoundingClientRect(); q={P,k:(P.width/(op.offsetWidth||1))||1}; PR.set(op,q); } const P=q.P, k=q.k;
    return {b,k,l:P.left+(b.offsetLeft-b.offsetWidth/2)*k,t:P.top+(b.offsetTop-4)*k,w:b.offsetWidth*k,h:b.offsetHeight*k}; }).sort((a,c)=>c.t-a.t);
  // 2) คำนวณล้วนๆ (ใช้ขนาดจอที่จำไว้ VPW ไม่อ่าน innerWidth)
  const placed=[], pad=6, out=[], W=VPW;
  items.forEach(it=>{ let ox=0, oy=0;
    if(it.l<4) ox=4-it.l; else if(it.l+it.w>W-4) ox=W-4-it.l-it.w;
    for(let n=0;n<8;n++){ const L=it.l+ox, T=it.t-oy, hit=placed.find(p=>L<p.l+p.w+pad&&L+it.w+pad>p.l&&T<p.t+p.h+pad&&T+it.h+pad>p.t); if(!hit) break; oy+=(T+it.h+pad)-hit.t; }
    oy=Math.min(oy,Math.max(0,it.t-70)); placed.push({l:it.l+ox,t:it.t-oy,w:it.w,h:it.h});
    if(Math.abs(oy-(it.b._oy||0))>1||Math.abs(ox-(it.b._ox||0))>1) out.push([it,ox,oy]); });
  // 3) เขียนอย่างเดียว
  out.forEach(([it,ox,oy])=>{ it.b._oy=oy; it.b._ox=ox; it.b.style.setProperty('--by',(oy/it.k).toFixed(1)+'px'); it.b.style.setProperty('--bx',(ox/it.k).toFixed(1)+'px'); });
}
/* ของประดับที่ขยับ: ขยับเฉพาะชิ้นที่อยู่ในจอ (นอกจอหยุดไว้) ได้ทั้งขยับและลื่น */
let ANIM=null, ANIM_CAM='';
/* ย้ายชิ้นที่ขยับออกจากภาพแผนที่ใหญ่ ไปไว้ชั้นบางๆ ด้านบน (ขยับแล้ววาดใหม่แค่ชิ้นเล็ก ไม่ต้องวาดแผนที่ใหม่) */
function animList(){ const svg=$('#citysvg'); if(!svg) return []; if(ANIM&&ANIM.svg===svg) return ANIM.list;
  let fx=$('#fxl'); if(fx) fx.remove(); fx=document.createElement('div'); fx.id='fxl'; svg.parentNode.appendChild(fx); if(window.HEAT_ON) setTimeout(()=>{ try{ heatOverlay(); }catch(e){} },0);
  const sel='.spinb,.flame,.smoke,.blink,.nod,.wave,.wheel,.flt', list=[], NS='http://www.w3.org/2000/svg';
  const userM=n=>{ let M=svg.createSVGMatrix(); for(let e=n;e&&e!==svg;e=e.parentNode){ const t=e.transform&&e.transform.baseVal&&e.transform.baseVal.consolidate(); if(t) M=t.matrix.multiply(M); } return M; };
  const els=[...svg.querySelectorAll(sel)].filter(el=>!el.parentNode.closest(sel)), groups=new Map();
  els.forEach(el=>{ const par=el.parentNode, M=userM(par); let bb; try{ bb=el.getBBox(); }catch(e){ return; }
    const cx=bb.x+bb.width/2, cy=bb.y+bb.height/2, wx=M.a*cx+M.c*cy+M.e, wy=M.b*cx+M.d*cy+M.f;
    /* ใบพัดกังหัน: ย้ายไปอยู่ใน <svg> เล็กของตัวเอง แล้วหมุนที่ตัว <svg> นั้น (ระดับ HTML) → การ์ดจอหมุนให้
       trace: การหมุนกลุ่มย่อยภายใน SVG ต้องคำนวณ layout + วาดชั้น #fxl ใหม่ทุกเฟรม (ตัวการหลักของ layout ~60 ครั้ง/วิ ตอนเมืองนิ่ง)
       หน้าตาเท่าเดิม: หมุนรอบจุดกลางกรอบ (เดิม transform-box:fill-box) แล้วค่อยใช้ matrix ของกลุ่มแม่ */
    if(el.classList.contains('spinb')){ const P=2, w=document.createElement('div'), s2=document.createElementNS(NS,'svg');
      w.style.cssText='position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0;transform:matrix('+[M.a,M.b,M.c,M.d,M.e,M.f].map(v=>+v.toFixed(4)).join(',')+')';
      s2.setAttribute('viewBox',[bb.x-P,bb.y-P,bb.width+2*P,bb.height+2*P].map(v=>+v.toFixed(2)).join(' ')); s2.setAttribute('width',+(bb.width+2*P).toFixed(2)); s2.setAttribute('height',+(bb.height+2*P).toFixed(2));
      s2.style.cssText='position:absolute;left:'+(bb.x-P).toFixed(2)+'px;top:'+(bb.y-P).toFixed(2)+'px;width:'+(bb.width+2*P).toFixed(2)+'px;height:'+(bb.height+2*P).toFixed(2)+'px;overflow:visible'; s2.setAttribute('class','spinb spinh');   // กำหนดขนาดเองทับกฎ #scene svg{width:100%}
      el.classList.remove('spinb'); s2.appendChild(el); w.appendChild(s2); fx.appendChild(w); list.push({el:s2,x:wx,y:wy,on:false}); return; }
    const key=[M.a,M.b,M.c,M.d,M.e,M.f].map(v=>v.toFixed(2)).join(','); let g=groups.get(key);
    if(!g){ let s=fx.firstChild; if(!s){ s=document.createElementNS(NS,'svg'); s.setAttribute('width',CW); s.setAttribute('height',CH); s.setAttribute('viewBox','0 0 '+CW+' '+CH); s.style.cssText='position:absolute;left:0;top:0;width:'+CW+'px;height:'+CH+'px;overflow:visible'; fx.appendChild(s); } g=document.createElementNS(NS,'g'); g.setAttribute('transform','matrix('+key+')'); s.appendChild(g); groups.set(key,g); }
    g.appendChild(el); list.push({el,x:wx,y:wy,on:false}); });
  positionCity(); ANIM={svg,list}; ANIM_CAM=''; if(typeof ctBuild==='function') ctBuild(svg,fx); return list; }
/* พัก/เล่นต่อแอนิเมชันของเมืองที่อยู่ในจอระหว่างลาก/ซูม (ตั้งค่าเฉพาะชิ้นนั้น ไม่กระทบสไตล์ทั้งฉาก) */
window.cityPanHook=on=>{ if(!ANIM) return; ANIM.list.forEach(a=>{ if(a.on||a.pz){ a.el.style.animationPlayState=on?'paused':''; a.pz=on; } }); };
function cullAnim(){ if(map!=='city') return; const f=cityFit(), cam=f.ox.toFixed(0)+','+f.oy.toFixed(0)+','+f.s.toFixed(3); const L=animList(); if(cam===ANIM_CAM) return; ANIM_CAM=cam;
  const m=80, x0=(-m-f.ox)/f.s, x1=(VPW+m-f.ox)/f.s, y0=(-m-f.oy)/f.s, y1=(VPH+m-f.oy)/f.s;   // ตำแหน่งคือจุดกลางของชิ้น (กังหัน/ควันกว้างไม่เกิน ~60px) · เดิมเผื่อ 200px (+300 ด้านล่าง) ทำให้ชิ้นนอกจอยังขยับและต้องคำนวณ layout ทุกเฟรม
  L.forEach(a=>{ const v=a.x>x0&&a.x<x1&&a.y>y0&&a.y<y1; if(v!==a.on){ a.on=v; a.el.classList.toggle('anon',v); } }); }
/* ================= เมืองมีชีวิต: อากาศ / อารมณ์เมือง / ภารกิจ / เหตุการณ์ / แผนที่ย่อ / ฉากขยับ ================= */
const CFX={on:false};
const sgn=v=>(v>=0?'+':'')+v.toFixed(1)+'%';
/* ----- อากาศตามตลาดจริง (S&P 500 + VIX เมื่อวาน) ----- */
function weatherOf(M){ const n=(M&&M.num)||{}, s=n.spx&&n.spx.d1, v=n.vix&&n.vix.v;
  if(s==null) return {k:'cloud',t:'☁️ ไม่มีข้อมูลตลาด'};
  if(s<=-1.5||(v!=null&&v>=28)) return {k:'storm',t:'⛈️ พายุเข้า! ตลาดหุ้นร่วงแรง ('+sgn(s)+')'};
  if(s<=-.5) return {k:'rain',t:'🌧️ ฝนตก ตลาดหุ้นลง ('+sgn(s)+')'};
  if(s>=1) return {k:'rainbow',t:'🌈 ฟ้าใสมีรุ้ง ตลาดหุ้นขึ้นแรง ('+sgn(s)+')'};
  if(s>=.2) return {k:'sun',t:'☀️ แดดดี ตลาดหุ้นขึ้น ('+sgn(s)+')'};
  return {k:'cloud',t:'⛅ เมฆครึ้ม ตลาดหุ้นทรงตัว ('+sgn(s)+')'}; }
function setupWeather(){ let w=$('#wx'); if(!w){ w=document.createElement('div'); w.id='wx'; document.body.appendChild(w); }
  const W=weatherOf(J.macro); CFX.wx=W; w.className='wx-'+W.k;
  if(WINTER&&W.k==='rain'){ W.k='snow'; W.t=W.t.replace('🌧️ ฝนตก','❄️ หิมะตก'); w.className='wx-snow'; }
  const use3=!window.LITE&&!window.LOWEND, rdy=typeof fx3dReady==='function'&&fx3dReady(), g3=use3&&rdy, k3=W.k==='snow'||WINTER?'snow':(W.k==='rain'||W.k==='storm'?(W.k==='storm'?'storm':'rain'):null);
  if(!use3&&rdy) fx3dWeather(null);   // เพิ่งเข้าโหมดประหยัด: หยุดหิมะ 3D
  const pend=!g3&&use3&&!CFX.wx3no&&typeof fx3dLoad==='function';   // กำลังโหลด three.js: ยังไม่วาดหิมะ CSS (ไม่สลับ CSS→WebGL กลางทางจนจอกระพริบ)
  if(g3) fx3dWeather(k3); else if(pend) fx3dLoad().then(r=>{ if(!r) CFX.wx3no=true; if(map==='city'&&CFX.on) setupWeather(); });
  const css3=!g3&&!pend;
  w.innerHTML=(WINTER&&css3?'<div class="snow"></div><div class="snow s2"></div>':'')+(W.k==='snow'?'<div class="ovc"></div>':'')+((W.k==='rain'||W.k==='storm')&&css3?'<div class="rain"></div><div class="rain r2"></div>':'')+(W.k==='storm'?'<div class="flash"></div>':'')+(W.k==='rainbow'?'<div class="rbow"></div>':'')+(W.k==='cloud'||W.k==='rain'||W.k==='storm'?'<div class="ovc"></div>':'');
  let b=$('#wxb'); if(!b){ b=document.createElement('div'); b.id='wxb'; document.body.appendChild(b); } b.textContent=W.t+(window.MARKET_OFF?' · 🏖️ ตลาดหุ้นอเมริกาปิด ('+window.MARKET_OFF+')':'')+(()=>{ const E=window.EVENTS||{}, d0=window.US_DAY, d6=new Date(new Date(d0+'T12:00:00Z').getTime()+6*864e5).toISOString().slice(0,10); const v=Object.values(E), td=v.filter(e=>e.e===d0).length, wk=v.filter(e=>e.e&&e.e>=d0&&e.e<=d6).length; return td?' · 📢 วันนี้ประกาศงบ '+td+' บริษัท':wk>=10?' · 🎤 ฤดูประกาศงบ: สัปดาห์นี้ '+wk+' บริษัท':''; })(); }
/* ----- อารมณ์แต่ละเมือง (ค่าเฉลี่ยราคาเมื่อวานของบริษัทในเมืองนั้น) ----- */
function cityMood(){ const acc={}; Object.entries(HQ_AT).forEach(([t,H])=>{ const d=DATA.find(x=>x.t===t); if(!d||d.chg==null) return; const a=acc[H.city]=acc[H.city]||{s:0,n:0,news:0}; a.s+=d.chg; a.n++; if(d.nwx) a.news++; });
  Object.values(acc).forEach(a=>a.avg=a.n?a.s/a.n:0); return acc; }
function setupBadges(){ document.querySelectorAll('.cbadge').forEach(e=>e.remove()); const M=cityMood(); CFX.mood=M; CFX.badges=[];
  Object.values(CITIES).forEach(C=>{ const m=M[C.id]; if(!m) return; const ic=m.avg<=-1?'⛈️':m.avg<=-.3?'🌧️':m.avg>=1?'🎆':m.avg>=.3?'☀️':'⛅';
    const e=document.createElement('button'); e.type='button'; e.className='cbadge'; e.innerHTML='<b>'+ic+' '+C.n+'</b><span class="'+(m.avg>=0?'up':'dn')+'">'+sgn(m.avg)+'</span>'+(m.news?'<span>📰 '+m.news+'</span>':'')+'<span>🏢 '+m.n+'</span>';
    e.onclick=()=>flyCam(C.id,Math.max(CITY_Z,1)); world.appendChild(e); CFX.badges.push({e,C,m}); }); }
/* ----- เหตุการณ์ ❗ (ข่าวจริงที่ขยับราคาแรง) ----- */
/* ข่าวตลาดจริง -> เหตุการณ์ในเมือง (หุ้นขยับแรง ≥3% จากข่าว) */
const newsHot=()=>DATA.filter(d=>d.nwx&&Math.abs(d.nwx.imp)>=3).sort((a,b)=>Math.abs(b.nwx.imp)-Math.abs(a.nwx.imp)).slice(0,innerWidth<600?8:12);
const NEWS_SCN={ earnU:['🎉','🎈','🎊','งบดีเกินคาด','rise'], earnD:['🌧️','💧','💧','งบไม่ปัง','fall'], deal:['🤝','🚚','📦','ดีลใหม่','rise'], drugU:['🚑','💊','✨','ข่าวยา/สุขภาพ','rise'], drugD:['🚑','💔','💊','ข่าวยาไม่ดี','fall'],
  crypto:['🪙','🚀','💥','กระแสคริปโต','rise'], cryptoD:['🪙','📉','💨','คริปโตร่วง','fall'], ai:['🤖','⚡','✨','กระแส AI','rise'], aiD:['🤖','💨','⚡','AI ร่วง','fall'], contract:['📝','🚚','📦','ได้สัญญา/ออร์เดอร์','rise'], space:['🚀','⭐','✨','ข่าวอวกาศ','rise'], layoff:['📦','🚶','💼','ลดพนักงาน','fall'], record:['🏆','🎉','⭐','ทำสถิติใหม่','rise'],
  rateU:['📈','⭐','⬆️','นักวิเคราะห์อัปเกรด','rise'], rateD:['📉','⚠️','⬇️','โดนลดเรท','fall'], legal:['🚓','📸','⚖️','ข่าวคดี/ผู้บริหาร','rise'], genU:['🎤','📸','✨','เป็นข่าวดัง','rise'], genD:['🎤','📸','💨','เป็นข่าวแรง','fall'] };
const NEWS_GND={ earnU:['🥁','🎺','💃','🎈','march'], earnD:['☂️','🚶','☂️','','idle'], deal:['🚚','📦','','','drive'], contract:['🚚','📦','📦','','drive'], drugU:['🚑','👩‍⚕️','','','drive'], drugD:['🚑','','','','drive'], rateU:['👔','📊','👏','','idle'], rateD:['👔','📊','😬','','idle'],
  legal:['🚓','📸','👥','🚓','idle'], genU:['📸','👥','🎤','📸','idle'], genD:['📸','👥','🎤','','idle'], crypto:['🪙','🙌','🪙','','idle'], cryptoD:['🪙','😱','','','idle'], ai:['🤖','👥','📸','','idle'], aiD:['🤖','😬','','','idle'], space:['👨‍🚀','📸','👥','','idle'], layoff:['📦','🚶','📦','🚶','walk'], record:['🏆','👏','👏','🎉','idle'] };
const newsKind=x=>{ const u=x.imp>=0, t=x.tp, h=(x.en||x.t||'').toLowerCase();
  if(t==='gen'||t==='drug'&&!/fda|drug|trial|cancer|therap|vaccin/.test(h)){ if(/bitcoin|crypto|ether|blockchain|stablecoin/.test(h)) return u?'crypto':'cryptoD'; if(/layoff|job cut|cuts? jobs|restructur/.test(h)) return 'layoff'; if(/record|all-time high/.test(h)&&u) return 'record'; if(/contract|order|supply|deal with|partnership|agreement/.test(h)) return u?'contract':'genD'; if(/rocket|space|satellite|launch/.test(h)&&u) return 'space'; if(/\bai\b|artificial intelligence|gpu|data center|nvidia|anthropic|openai/.test(h)) return u?'ai':'aiD'; }
  return t==='earn'?(u?'earnU':'earnD'):t==='deal'?'deal':t==='drug'?(u?'drugU':'drugD'):t==='rate'?(u?'rateU':'rateD'):t==='legal'?'legal':(u?'genU':'genD'); };
function setupEvents(){ document.querySelectorAll('.cevt,.cgnd').forEach(e=>e.remove()); CFX.evts=[];
  const big=newsHot().filter(d=>HQ_AT[d.t]&&HQ_AT[d.t].open);
  big.forEach(d=>{ const e=document.createElement('button'); e.type='button'; const K=NEWS_SCN[newsKind(d.nwx)]; e.className='cevt scn '+(d.nwx.imp>=0?'up':'dn')+' '+K[4]; e.innerHTML='<i class="f1">'+K[1]+'</i><i class="f2">'+K[2]+'</i><span class="sm">'+K[0]+'</span><span class="tx"><b>'+d.t+' '+(d.nwx.imp>=0?'▲':'▼')+Math.abs(d.nwx.imp).toFixed(1)+'%</b><small>'+K[3]+'</small></span>'; e.title='ข่าว '+d.t+': '+K[3]; const kd=newsKind(d.nwx), G=NEWS_GND[kd]||NEWS_GND.genU, g=document.createElement('div'); g.className='cgnd '+G[4]; g.innerHTML=G.slice(0,4).filter(Boolean).map((x,i)=>'<i style="--i:'+i+'">'+x+'</i>').join(''); g.onclick=ev=>{ ev.stopPropagation(); openEvent(d); }; world.appendChild(g);
    e.onclick=ev=>{ ev.stopPropagation(); openEvent(d); }; world.appendChild(e); CFX.evts.push({e,d,g}); }); }
function openEvent(d){ const x=d.nwx, P0=personaOf(d), rv=relsFor(d.t).filter(r=>r.type==='r'&&DATA.some(y=>y.t===r.other)).map(r=>DATA.find(y=>y.t===r.other)).filter(y=>y&&y.chg!=null);
  const tp=(typeof TOPIC_TH!=='undefined'&&TOPIC_TH[x.tp])||'ทั่วไป', up=x.imp>=0;
  $('#modal').innerHTML='<div class="glass pop"><div class="por">'+charSVG(d)+'</div><h2 style="margin:0 0 6px;font-size:19px;text-align:center">'+(up?'🎉 ':'😱 ')+(P0?P0.role:d.t)+(up?' มีข่าวดี!':' เจอข่าวร้าย!')+'</h2>'
   +'<p style="font-size:14px;line-height:1.6;margin:0 0 8px">มีข่าวเรื่อง<b>'+tp+'</b>ของ '+d.n+' แล้ววันที่ตลาดรับข่าว ราคาหุ้น<b class="'+(up?'up':'dn')+'">'+(up?'ขึ้น ':'ลง ')+Math.abs(x.imp).toFixed(1)+'%</b>'+(x.mk!=null?' (ทั้งตลาด '+sgn(x.mk)+')':'')+'</p>'
   +'<p style="font-size:12px;color:var(--sv-muted);margin:0 0 8px">หัวข่าว: '+(x.t||'').replace(/[<>&]/g,'')+' · '+(x.p||'')+'</p>'
   +(rv.length?'<p style="font-size:13px;margin:0 0 8px">⚔️ คู่แข่งอย่าง '+rv.slice(0,2).map(r=>(personaOf(r)?personaOf(r).role:r.t)+' ('+sgn(r.chg)+')').join(', ')+' แอบมองอยู่</p>':'')
   +'<div class="acts"><button class="btn" id="pe1"><i>👀</i>ดูตัวละคร</button><button class="btn alt" id="px"><i>✕</i>ปิด</button></div></div>';
  $('#modal').classList.add('on'); $('#px').onclick=closeP; $('#pe1').onclick=()=>openP(d); questHit('event'); }
/* ----- ภารกิจรายวัน ----- */
function questDefs(){ const act=walkers.map(w=>w.d), top=act.filter(d=>d.chg!=null).sort((a,b)=>b.chg-a.chg)[0], low=act.filter(d=>d.chg!=null).sort((a,b)=>a.chg-b.chg)[0];
  const secs=[...new Set(DATA.map(d=>d.sec))].sort(), sec=secs[(new Date(TODAY).getDate())%secs.length];
  return [top&&{id:'top',t:'หาตัวที่ราคาพุ่งที่สุดวันนี้ แล้วแตะดู',hint:'อยู่แถว'+(CITIES[(walkers.find(w=>w.d.t===top.t)||{}).city]||{n:'เมืองไหนสักแห่ง'}).n+' ลองดูตัวที่ไปปาร์ตี้ 🎉',ok:d=>d&&d.t===top.t},
    low&&{id:'low',t:'ไปปลอบใจตัวที่ราคาตกหนักที่สุดวันนี้',hint:'อยู่แถว'+(CITIES[(walkers.find(w=>w.d.t===low.t)||{}).city]||{n:'เมืองไหนสักแห่ง'}).n+' หรืออาจไปกินไอติมที่ไมอามี 🍦',ok:d=>d&&d.t===low.t},
    {id:'event',t:'กดดูเหตุการณ์ ❗ ในเมือง 1 ครั้ง',hint:'มองหาเครื่องหมาย ❗ ลอยเหนือตึก'},
    {id:'star',t:'ติดดาวบริษัทหมวด "'+sec+'" 1 ตัว',hint:'แตะตึกหรือตัวละครในหมวดนี้ แล้วกด ☆ ติดดาว',ok:d=>d&&d.sec===sec},
    {id:'lm',t:'ไปเยี่ยมสถานที่สำคัญ 2 แห่ง',hint:'เช่น แกรนด์แคนยอน น้ำตกไนแองการา (แตะที่สถานที่)',need:2}].filter(Boolean).slice(0,4); }
function qState(){ try{ const g=JSON.parse(localStorage.getItem('quest')||'null'); if(g&&g.day===TODAY) return g; }catch(e){} return {day:TODAY,done:{},cnt:{}}; }
function qSave(s){ try{ localStorage.setItem('quest',JSON.stringify(s)); }catch(e){} }
function questHit(id,d){ const s=qState(), q=questDefs().find(x=>x.id===id); if(!q||s.done[id]) return; if(q.ok&&!q.ok(d)) return;
  s.cnt[id]=(s.cnt[id]||0)+1; questUnguide(); if(s.cnt[id]>=(q.need||1)){ s.done[id]=1; setTimeout(()=>COIN.add(20,'ภารกิจสำเร็จ'),800); if(typeof fx3dConfetti==='function') fx3dConfetti(innerWidth/2,innerHeight*.35); const all=questDefs().every(x=>s.done[x.id]); if(all&&!s.reward){ s.reward=1; try{ localStorage.setItem('trophy',(+localStorage.getItem('trophy')||0)+1); }catch(e){} cfxToast('🏆 ทำภารกิจวันนี้ครบแล้ว! ได้ถ้วยรางวัล 1 ใบ'); } else cfxToast('✅ ภารกิจสำเร็จ: '+q.t); }
  qSave(s); questBtn(); }
function questBtn(){ const b=$('#questBtn'); if(!b) return; const s=qState(), Q=questDefs(), n=Q.filter(q=>s.done[q.id]).length; b.innerHTML='<i>🎯</i><span class="lbl">ภารกิจ</span><b class="cnt">'+n+'/'+Q.length+'</b>'; }
function openQuest(){ const s=qState(), Q=questDefs(), tr=+(localStorage.getItem('trophy')||0);
  $('#modal').innerHTML='<div class="glass pop"><h2 style="margin:0 0 4px;font-size:20px">🎯 ภารกิจวันนี้</h2><p style="font-size:12.5px;color:var(--sv-muted);margin:0 0 10px">เปลี่ยนทุกวันตามข้อมูลจริง · ทำครบได้ถ้วยรางวัล 🏆 (มีแล้ว '+tr+' ใบ)</p>'
   +Q.map(q=>'<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:12px;margin:0 0 6px;background:'+(s.done[q.id]?'#e9f8ef':'#f4f6fb')+'"><span style="font-size:20px">'+(s.done[q.id]?'✅':'⬜')+'</span><div style="flex:1"><b style="font-size:14px">'+q.t+(q.need?' ('+Math.min(s.cnt[q.id]||0,q.need)+'/'+q.need+')':'')+'</b><div style="font-size:12px;color:var(--sv-muted)">💡 '+q.hint+'</div></div>'+(s.done[q.id]?'':'<button class="btn qgo" data-q="'+q.id+'" style="align-self:center;padding:8px 12px;white-space:nowrap">พาไป 👉</button>')+'</div>').join('')
   +'<div class="acts"><button class="btn alt" id="px"><i>✕</i>ปิด</button></div></div>';
  $('#modal').classList.add('on'); $('#px').onclick=closeP; $('#modal').querySelectorAll('.qgo').forEach(b=>b.onclick=()=>questGo(b.dataset.q)); }
/* พาไปทำภารกิจ: บินกล้องไปที่เป้าหมาย แล้วมีลูกศรเด้งชี้ให้แตะ */
function questGo(id){ closeP(); if(map!=='city'){ show('city'); setTimeout(()=>questGo(id),1200); return; }
  const Q=questDefs(), q=Q.find(x=>x.id===id); let tg=null;
  const walkerTg=t=>{ const w=walkers.find(x=>x.d.t===t); return w?{w,msg:'👇 แตะ '+(personaOf(w.d)?personaOf(w.d).role:t)+' ตรงนี้!'}:null; };
  if(id==='top'||id==='low'){ const act=walkers.map(w=>w.d).filter(d=>d.chg!=null).sort((a,b)=>id==='top'?b.chg-a.chg:a.chg-b.chg)[0]; if(act) tg=walkerTg(act.t); }
  else if(id==='event'){ const o=(CFX.evts||[])[0]; if(o){ const H=HQ_AT[o.d.t]; tg={g:[H.c.gx+H.c.W/2,H.c.gy+H.c.D/2],up:230,msg:'👇 แตะ ❗ ตรงนี้!'}; } }
  else if(id==='star'){ const sec=(q.t.match(/"(.+)"/)||[])[1], w=walkers.find(x=>x.d.sec===sec&&!getW().has(x.d.t));
    if(w){ tg=walkerTg(w.d.t); tg.msg='👇 แตะตัวนี้ แล้วกด ☆ ติดดาว'; }
    else { const t=Object.keys(HQ_AT).find(t=>HQ_AT[t].sec===sec&&HQ_AT[t].open&&!getW().has(t)); if(t){ const H=HQ_AT[t]; tg={g:[H.c.gx+H.c.W/2,H.c.gy+H.c.D/2],up:90,msg:'👇 แตะตึกนี้ แล้วกด ☆ ติดดาว'}; } } }
  else if(id==='lm'){ let seen=[]; try{ seen=JSON.parse(localStorage.getItem('lmSeen')||'[]'); }catch(e){} const k=Object.keys(LANDMARKS).find(k=>!seen.includes(k))||'times'; tg={g:LM_POS[k],up:140,msg:'👇 แตะ '+LANDMARKS[k].n+' ตรงนี้!'}; }
  if(!tg){ cfxToast('ตอนนี้ยังหาเป้าหมายไม่เจอ ลองใหม่อีกสักครู่'); return; }
  const g=tg.w?(tg.w.fly?tg.w.fly.B:tg.w.g):tg.g; flyCamTo(g[0],g[1],Math.max(CITY_Z,1.2)).then(()=>{ CFX.guide=tg; let a=$('#qarrow'); if(!a){ a=document.createElement('div'); a.id='qarrow'; document.body.appendChild(a); } a.innerHTML='<b>'+tg.msg+'</b>'; a.style.display='block';
    if(tg.w) CFX.follow=tg.w; clearTimeout(CFX.gT); CFX.gT=setTimeout(questUnguide,25000); }); }
function questUnguide(){ CFX.guide=null; CFX.follow=null; const a=$('#qarrow'); if(a) a.style.display='none'; }
function guideStep(){ const tg=CFX.guide, a=$('#qarrow'); if(!tg||!a) return; let p;
  if(tg.w){ const w=tg.w; if(w.fly){ const F=w.fly, t=Math.min(1,(Date.now()-F.t0)/F.dur); p=gridToScreen(F.A[0]+(F.B[0]-F.A[0])*t,F.A[1]+(F.B[1]-F.A[1])*t); p.y-=80; }
    else if(w.in){ const H=placeOf(w.at), g=(H&&H.door)||w.g; p=gridToScreen(g[0],g[1]); p.y-=60*p.s; a.firstChild&&(a.firstChild.textContent='👇 อยู่ในตึกนี้ รอออกมาแป๊บนึง…'); }
    else { p=gridToScreen(w.g[0],w.g[1]); p.y-=130*Math.min(1.1,p.s*1.15); a.firstChild&&(a.firstChild.textContent=tg.msg); }
    // กล้องตามตัวละครถ้าเดินออกนอกจอ
    if(p.x<60||p.x>VPW-60||p.y<120||p.y>VPH-60){ const g=w.fly?w.fly.B:w.g; CITY_PX+=(VPW/2-p.x)*.08; CITY_PY+=(VPH/2-p.y)*.08; positionCity(); } }
  else { p=gridToScreen(tg.g[0],tg.g[1]); p.y-=(tg.up||100)*p.s; }
  setT(a,'translate('+(p.x|0)+'px,'+(p.y|0)+'px) translate(-50%,-100%)'); }
function cfxToast(t){ const e=document.createElement('div'); e.className='hqfx'; e.style.left='50%'; e.style.top='130px'; e.innerHTML='<b>'+t+'</b>'; document.body.appendChild(e); setTimeout(()=>e.remove(),2600); }
/* ----- สมุดสะสมสถานที่สำคัญ ----- */
function lmVisit(k){ let s=[]; try{ s=JSON.parse(localStorage.getItem('lmSeen')||'[]'); }catch(e){} const fresh=!s.includes(k); if(fresh){ s.push(k); try{ localStorage.setItem('lmSeen',JSON.stringify(s)); }catch(e){} }
  questHit('lm'); const n=Object.keys(LANDMARKS).length; if(fresh&&s.length===n) cfxToast('🗺️ เยี่ยมครบทุกสถานที่สำคัญแล้ว! สุดยอดนักท่องเที่ยว');
  return {n:s.length,of:n,fresh}; }
/* ----- แผนที่ย่อ ----- */
function setupMinimap(){ let c=$('#mmap'); if(!c){ c=document.createElement('canvas'); c.id='mmap'; document.body.appendChild(c);
    c.addEventListener('click',e=>{ const r=c.getBoundingClientRect(), X=(e.clientX-r.left)/r.width*CW, Y=(e.clientY-r.top)/r.height*CH, u=(X-OX)/(TW/2), v=(Y-OY)/(ITH/2); flyCamTo((u+v)/2,(v-u)/2); }); }
  const mob=innerWidth<600, w=mob?140:200, h=Math.round(w*CH/CW); c.width=w*2; c.height=h*2; c.style.width=w+'px'; c.style.height=h+'px'; CFX.mm=c; CFX.mmVW=0; drawMinimap(); }
function mmShown(){ const c=CFX.mm; if(!c) return false; const now=performance.now(); if(CFX.mmVW!==VPW||CFX.mmVH!==VPH||(!CFX.mmV&&now-(CFX.mmChk||0)>1000)){ CFX.mmChk=now; CFX.mmVW=VPW; CFX.mmVH=VPH; CFX.mmV=c.getClientRects().length>0; } return CFX.mmV; }   // ตรวจครั้งเดียวต่อขนาดจอ (มือถือซ่อนแผนที่ย่อด้วย CSS)
function drawMinimap(){ const c=CFX.mm; if(!c||!mmShown()) return; const g=c.getContext('2d'), sx=c.width/CW, sy=c.height/CH, P=(a,b)=>{ const p=iso(a,b); return [p[0]*sx,p[1]*sy]; };
  g.clearRect(0,0,c.width,c.height); g.fillStyle='#4fb3e8'; g.fillRect(0,0,c.width,c.height);
  g.beginPath(); USA.forEach((p,i)=>{ const q=P(p[0],p[1]); i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); }); g.closePath(); g.fillStyle='#7cc66a'; g.fill(); g.strokeStyle='#2b2840'; g.lineWidth=2; g.stroke();
  Object.values(CITIES).forEach(C=>{ const m=CFX.mood&&CFX.mood[C.id], q=P(C.mid[0],C.mid[1]); g.fillStyle=m?(m.avg>=0?'#2fbf6a':'#e2455f'):'#8a919c'; g.beginPath(); g.arc(q[0],q[1],7,0,7); g.fill(); g.strokeStyle='#fff'; g.lineWidth=2; g.stroke(); });
  const W=getW(); [...W].forEach(t=>{ const H=HQ_AT[t]; if(!H) return; const q=P(H.c.gx+1,H.c.gy+1); g.fillStyle='#ffd23f'; g.beginPath(); g.arc(q[0],q[1],5,0,7); g.fill(); g.strokeStyle='#2b2840'; g.lineWidth=1.5; g.stroke(); });
  walkers.forEach(w=>{ if(!w.fly) return; const F=w.fly, t=Math.min(1,(Date.now()-F.t0)/F.dur), q=P(F.A[0]+(F.B[0]-F.A[0])*t,F.A[1]+(F.B[1]-F.A[1])*t); g.font='20px sans-serif'; g.fillText('✈',q[0]-8,q[1]+7); });
  const f=cityFit(); g.strokeStyle='#fff'; g.lineWidth=3; g.strokeRect(-f.ox/f.s*sx,-f.oy/f.s*sy,VPW/f.s*sx,VPH/f.s*sy); }
/* ----- ฉากขยับ: คนเดินถนน, เรือ, บอลลูน, ฝูงนก ----- */
const PED_COL=['#e2455f','#5fa2f5','#ffd23f','#3fa34d','#c27df0','#ff8a3a'];
function setupScenery(){ document.querySelectorAll('.ped,.boat,.balloon').forEach(e=>e.remove()); CFX.peds=[]; CFX.props=[];
  if(innerWidth>=600) Object.values(CITIES).forEach((C,ci)=>{ for(let i=0;i<(C.bw*C.bh>=8?6:3);i++){ const e=document.createElement('div'); e.className='ped'; e.innerHTML='<svg viewBox="0 0 12 22" width="12" height="22"><circle cx="6" cy="4" r="3.4" fill="#f2c9a0" stroke="#2b2840" stroke-width="1"/><rect x="2.5" y="8" width="7" height="8" rx="2" fill="'+PED_COL[(ci+i)%6]+'" stroke="#2b2840" stroke-width="1"/><path d="M4 16v5M8 16v5" stroke="#2b2840" stroke-width="1.6"/></svg>'; world.appendChild(e);
      const g=[C.RX[Math.floor(Math.random()*C.RX.length)],C.RY[Math.floor(Math.random()*C.RY.length)]]; CFX.peds.push({e,C,g,path:[],lane:(Math.random()<.5?-1:1)*.42,sp:.012+Math.random()*.008}); } });
  [[[-6,70],[10,85]],[[186,40],[196,70]],[[110,104],[130,108]],[[0,40],[-8,60]]].forEach(([a,b],i)=>{ const e=document.createElement('div'); e.className='boat'; e.textContent=i%2?'🚢':'⛵'; world.appendChild(e); CFX.props.push({e,a,b,t:Math.random(),sp:.0006+i*.0001}); });
  [[60,40],[150,30],[90,60]].forEach((p,i)=>{ const e=document.createElement('div'); e.className='balloon'; e.textContent='🎈'; e.style.animationDelay=(-i*2)+'s'; world.appendChild(e); CFX.props.push({e,a:p,b:[p[0]+12,p[1]-6],t:Math.random(),sp:.0002,z:260}); }); }
function pedStep(p){ if(!p.path.length){ const pts=[]; p.C.RX.forEach(x=>p.C.RY.forEach(y=>pts.push([x,y]))); const t=pts[Math.floor(Math.random()*pts.length)]; p.path=route(p.C,p.g,t); }
  const t=p.path[0]; if(!t){ p.path=[]; return; } const dx=t[0]-p.g[0], dy=t[1]-p.g[1], d=Math.hypot(dx,dy); if(d<=p.sp){ p.g=t.slice(); p.path.shift(); } else { p.g=[p.g[0]+dx/d*p.sp,p.g[1]+dy/d*p.sp]; p.dir=Math.abs(dx)>Math.abs(dy)?'x':'y'; } }
function birds(){ if(map!=='city'||Math.random()<.5) return; const e=document.createElement('div'); e.className='birds'; e.textContent='🕊️ 🕊️  🕊️'; e.style.top=(110+Math.random()*200)+'px'; document.body.appendChild(e); setTimeout(()=>e.remove(),14000); }
/* ----- ตั้งค่า/อัปเดต/ซ่อน ----- */
function cityFxSetup(){ CFX.on=true; setupWeather(); setupBadges(); setupEvents(); setupMinimap(); setupScenery(); questBtn(); clearInterval(CFX.bt); CFX.bt=setInterval(birds,25000); document.body.classList.add('incity'); }
function cityFxHide(){ questUnguide(); CFX.on=false; if(typeof fx3dWeather==='function') fx3dWeather(null); document.body.classList.remove('incity'); clearInterval(CFX.bt); document.querySelectorAll('.cbadge,.cevt,.cgnd,.ped,.boat,.balloon,.birds').forEach(e=>e.remove()); }
function cityFxStep(){ if(!CFX.on||map!=='city') return; const f=cityFit(), W=VPW, H=VPH, vis=(x,y)=>x>-80&&x<W+80&&y>-80&&y<H+120, far=f.s<.33;
  (CFX.badges||[]).forEach(b=>{ const p=gridToScreen(b.C.mid[0],b.C.oy-1.5); const v=far&&vis(p.x,p.y); setD(b.e,v?'':'none'); if(v) setT(b.e,'translate('+(p.x|0)+'px,'+((p.y-40)|0)+'px) translate(-50%,-100%)'); });
  (CFX.evts||[]).forEach(o=>{ const H2=HQ_AT[o.d.t]; if(!H2){ setD(o.e,'none'); return; } const p=gridToScreen(H2.c.gx+H2.c.W/2,H2.c.gy+H2.c.D/2), k=Math.max(.5,Math.min(1.2,f.s*1.6)); const v=!far&&vis(p.x,p.y); setD(o.e,v?'':'none'); if(v) setT(o.e,'translate('+(p.x|0)+'px,'+((p.y-170*f.s)|0)+'px) translate(-50%,-100%) scale('+k.toFixed(2)+')');
    if(o.g){ const rd=H2.road||H2.door, q=gridToScreen(rd[0],rd[1]), vg=v&&f.s>.45; setD(o.g,vg?'':'none'); if(vg){ setT(o.g,'translate('+(q.x|0)+'px,'+(q.y|0)+'px) translate(-50%,-100%) scale('+Math.max(.6,f.s*1.4).toFixed(2)+')'); setZ(o.g,Math.round(q.y)+2); } } });
  (CFX.peds||[]).forEach(p=>{ const q=gridToScreen(p.g[0],p.g[1]); const v=f.s>=.45&&vis(q.x,q.y); setD(p.e,v?'':'none'); if(!v) return; pedStep(p); const o=p.dir==='x'?[0,p.lane]:[p.lane,0], r=gridToScreen(p.g[0]+o[0],p.g[1]+o[1]), k=Math.max(.4,f.s*1.5); setT(p.e,'translate('+(r.x|0)+'px,'+((r.y-22*k)|0)+'px) scale('+k.toFixed(2)+')'); setZ(p.e,Math.round(r.y)); });
  (CFX.props||[]).forEach(o=>{ o.t+=o.sp; const u=(Math.sin(o.t*6.283)+1)/2, g=[o.a[0]+(o.b[0]-o.a[0])*u,o.a[1]+(o.b[1]-o.a[1])*u], p=gridToScreen(g[0],g[1]); const v=vis(p.x,p.y); setD(o.e,v?'':'none'); if(v) setT(o.e,'translate('+(p.x|0)+'px,'+((p.y-(o.z||0)*f.s)|0)+'px) translate(-50%,-100%) scale('+Math.max(.6,f.s*2).toFixed(2)+')'); });
  guideStep(); const mk=CITY_PX.toFixed(0)+','+CITY_PY.toFixed(0)+','+CITY_Z.toFixed(3); CFX.mmT=(CFX.mmT||0)+1; if((mk!==CFX.mmK&&CFX.mmT%4===0)||CFX.mmT%60===0){ CFX.mmK=mk; drawMinimap(); } }
/* ================= ฟีเจอร์เสริม: ทายผล / ไดอารี่ / หนังสือพิมพ์ / ตั้งชื่อเมือง / ฤดูกาล / เพื่อน / ของขวัญ ================= */
const LSget=(k,d)=>{ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } };
const LSset=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} };
const DATA_DAY=new Date(J.updated_at).toLocaleDateString('en-CA');
const roleOf=d=>personaOf(d)?personaOf(d).role:d.t;
function xToast(t){ if(window.UIQ){ UIQ.toast(t,'hqfx',3200); return; } const e=document.createElement('div'); e.className='hqfx'; e.style.left='50%'; e.style.top='140px'; e.innerHTML='<b>'+t+'</b>'; document.body.appendChild(e); setTimeout(()=>e.remove(),3200); }
/* ----- ตั้งชื่อเมือง ----- */
const cityName=()=>LSget('cityName','')||'เมืองหุ้น';
function renameCity(){ $('#modal').innerHTML='<div class="glass pop"><h2 style="margin:0 0 8px;font-size:19px">✏️ ตั้งชื่อเมืองของคุณ</h2><input id="cnm" maxlength="24" value="'+cityName().replace(/"/g,'')+'" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px;border:2px solid var(--sv-ink);border-radius:10px"><div class="acts"><button class="btn" id="cok"><i>💾</i>บันทึก</button><button class="btn alt" id="px"><i>✕</i>ยกเลิก</button></div></div>';
  $('#modal').classList.add('on'); $('#cnm').focus(); $('#px').onclick=closeP; $('#cok').onclick=()=>{ const v=$('#cnm').value.trim().replace(/[<>&]/g,''); LSset('cityName',v); closeP(); show(map); }; }
/* ----- ทายผลพรุ่งนี้ (เกมทาย ไม่ใช่คำแนะนำลงทุน) ----- */
function predResolve(){ const P0=LSget('pred',{list:[],streak:0,best:0,win:0,n:0}); let res=[];
  P0.list=P0.list.filter(p=>{ if(p.day>=DATA_DAY) return true; let now=null;
    if(p.t==='^MKT'){ const s=J.macro&&J.macro.num&&J.macro.num.spx; now=s&&s.v; } else { const d=DATA.find(x=>x.t===p.t); now=d&&d.px; }
    if(now==null) return false; const up=now>p.px, ok=(p.dir==='up')===up; P0.n++; if(ok){ P0.win++; P0.streak++; P0.best=Math.max(P0.best,P0.streak); } else P0.streak=0;
    res.push({p,ok,chg:(now/p.px-1)*100}); return false; });
  if(res.length) P0.log=(P0.log||[]).concat(res.map(r=>({d:DATA_DAY,ok:r.ok}))).slice(-80);   // ไว้สรุปผลทายรายสัปดาห์ในหนังสือพิมพ์
  LSset('pred',P0); if(res.length) setTimeout(()=>{ const w=res.filter(r=>r.ok).length; if(w) COIN.add(w*10,'ทายพรุ่งนี้ถูก'); xToast('🔮 ผลทาย: ถูก '+w+'/'+res.length+' ข้อ'+(P0.streak>=2?' · 🔥 ถูกติดกัน '+P0.streak+' ครั้ง':'')); },2500);
  CFX.predRes=res; return P0; }
function predict(t,label,px){ const P0=LSget('pred',{list:[],streak:0,best:0,win:0,n:0}), cur=P0.list.find(p=>p.t===t);
  $('#modal').innerHTML='<div class="glass pop" style="text-align:center"><div style="font-size:44px">🔮</div><h2 style="margin:4px 0 6px;font-size:19px">ทายพรุ่งนี้: '+label+'</h2><p style="font-size:13px;color:var(--sv-muted);margin:0 0 12px">เฉลยด้วยราคาจริงในรอบอัปเดตถัดไป · เป็นเกมทายเล่นๆ ไม่ใช่คำแนะนำซื้อขาย</p>'
   +(cur?'<p style="font-size:14px;margin:0 0 10px">ทายไว้แล้วว่า <b>'+(cur.dir==='up'?'📈 ขึ้น':'📉 ลง')+'</b> · เปลี่ยนใจได้</p>':'')
   +'<div style="display:flex;gap:8px"><button class="btn" id="pu" style="flex:1;background:#1a9a55;font-size:16px">📈 ขึ้น</button><button class="btn" id="pd" style="flex:1;background:#e2455f;font-size:16px">📉 ลง</button></div>'
   +'<p style="font-size:12px;color:var(--sv-muted);margin:10px 0 0">สถิติ: ถูก '+P0.win+'/'+P0.n+' · ติดกัน 🔥'+P0.streak+' · ดีที่สุด '+P0.best+'</p><div class="acts"><button class="btn alt" id="px"><i>✕</i>ปิด</button></div></div>';
  $('#modal').classList.add('on'); $('#px').onclick=closeP;
  const pick=dir=>{ P0.list=P0.list.filter(p=>p.t!==t).concat([{t,dir,px,day:DATA_DAY}]); LSset('pred',P0); closeP(); xToast('🔮 ทาย '+label+' '+(dir==='up'?'📈 ขึ้น':'📉 ลง')+' แล้ว · มาดูผลพรุ่งนี้เช้า'); };
  $('#pu').onclick=()=>pick('up'); $('#pd').onclick=()=>pick('down'); }
/* ----- ไดอารี่ 7 วัน (จากราคาปิดและข่าวจริง) ----- */
const WD=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
async function diaryHTML(d){ const k=d.t.replace('.','-'), H=await bundleGet('hb',k), N=await loadNews(d.t)||[]; if(!H||!H.c||H.c.length<8) return '<div style="font-size:12px;opacity:.7">ยังไม่มีข้อมูลย้อนหลัง</div>';
  const n=H.c.length, rows=[]; for(let i=n-7;i<n;i++){ const ch=(H.c[i]/H.c[i-1]-1)*100, day=H.d[i], dt=new Date(day+'T12:00:00'), nw=N.find(x=>x.day===day&&x.rel!==0);
    const act=ch>=3?'🎉 ราคาพุ่ง ไปปาร์ตี้ที่เวกัส':ch>=1?'😄 อารมณ์ดี ทำงานอย่างขยัน':ch>-1?'💼 วันธรรมดา ทำงานตามปกติ':ch>-3?'😕 เซ็งนิดหน่อย ราคาลง':'🍦 โดนเทขายหนัก ไปกินไอติมทำใจ';
    rows.push('<div style="display:grid;grid-template-columns:62px 1fr auto;gap:6px;font-size:12.5px;padding:4px 0;border-bottom:1px dashed #e4e8f0"><b>'+WD[dt.getDay()]+' '+dt.getDate()+'</b><span>'+act+(nw?'<br><small style="color:var(--sv-muted)">📰 มีข่าวเรื่อง'+((typeof TOPIC_TH!=='undefined'&&TOPIC_TH[nw.tp])||'ทั่วไป')+'</small>':'')+'</span><span class="'+(ch>=0?'up':'dn')+'">'+sgn(ch)+'</span></div>'); }
  return rows.reverse().join(''); }
/* ----- หนังสือพิมพ์เมืองหุ้นประจำวัน ----- */
/* ===== หนังสือพิมพ์รายสัปดาห์ (ออกทุกเช้าวันเสาร์ หลังตลาดอเมริกาปิดวันศุกร์) · บก.นกพิราบ =====
   หน้าที่: "ทำไม และสัปดาห์หน้ามีอะไร" (รายการทีวี = เมื่อคืนเกิดอะไร, การ์ด = เรื่องของหุ้นฉัน)
   เก็บฉบับที่เคยอ่านไว้เป็นกองหนังสือพิมพ์ในเครื่อง (สะสมได้ 12 ฉบับ) */
const KNOW={ earn:['ทำไมประกาศงบแล้วหุ้นขยับแรง','ราคาหุ้นสะท้อนสิ่งที่นักลงทุน "คาดไว้" อยู่แล้ว พองบจริงออกมาดีหรือแย่กว่าที่คาด ราคาจึงปรับทันที บางครั้งกำไรโตแต่หุ้นลง เพราะโตน้อยกว่าที่ตลาดหวัง หรือบริษัทบอกแนวโน้มไตรมาสหน้าไม่สดใส'],
  drug:['ข่าวยาและ FDA สำคัญแค่ไหน','บริษัทยาใช้เวลาหลายปีพัฒนายาตัวหนึ่ง ผลทดลองหรือการอนุมัติจาก FDA (หน่วยงานอาหารและยาของสหรัฐ) จึงตัดสินว่ายาจะขายได้หรือไม่ หุ้นบริษัทยาจึงพุ่งหรือร่วงแรงในวันเดียวได้'],
  deal:['ซื้อกิจการแล้วหุ้นไหนขึ้น','บริษัทที่ "ถูกซื้อ" มักได้ราคาสูงกว่าตลาด (เรียกว่าพรีเมียม) หุ้นจึงขึ้น ส่วนบริษัทที่ "ไปซื้อ" บางครั้งหุ้นลง เพราะนักลงทุนกังวลว่าจ่ายแพงไปหรือต้องกู้เงินมาซื้อ'],
  rate:['นักวิเคราะห์อัปเกรดคืออะไร','นักวิเคราะห์จากบริษัทหลักทรัพย์ให้คำแนะนำ เช่น ซื้อ/ถือ/ขาย และราคาเป้าหมาย เมื่อปรับคำแนะนำ หุ้นมักขยับระยะสั้น แต่เป็นแค่ความเห็น ไม่ใช่การรับประกัน'],
  legal:['ผู้บริหารขายหุ้นแปลว่าอะไร','ผู้บริหารต้องรายงานการซื้อขายหุ้นบริษัทตัวเองต่อ SEC การขายอาจเป็นเพราะเรื่องส่วนตัว เช่น เสียภาษีหรือซื้อบ้าน ไม่ได้แปลว่าบริษัทแย่เสมอไป แต่ถ้าหลายคนขายพร้อมกันก็ควรสังเกต'],
  gen:['ทำไมดูผลตอบแทนรายสัปดาห์','ราคารายวันมีเสียงรบกวนเยอะ ข่าวเล็กข่าวน้อยทำให้แกว่งไปมา การดูภาพรวมทั้งสัปดาห์ช่วยให้เห็นแนวโน้มชัดขึ้น และไม่ตกใจกับการขึ้นลงวันเดียว'] };
function paperWeekInfo(){ const D=new Date(DATA_DAY+'T12:00:00'), wd=D.getDay(), full=wd===6||wd===0||wd===1, fri=new Date(D); fri.setDate(D.getDate()-({6:1,0:2,1:3}[wd]||0)-(full?0:0)); return {full,fri:full?fri.toLocaleDateString('en-CA'):null}; }
function paperBuild(){ const wi=paperWeekInfo(), r5=d=>d.tech&&d.tech.r5!=null?d.tech.r5:null, has5=DATA.some(d=>r5(d)!=null), rv=d=>has5?r5(d):d.chg;
  // กันซ้ำกับรายการทีวีวันนี้: ตัวที่เป็นดาวเด่น/ร่วงหนักของรายการ ไม่ขึ้นพาดหัวที่นี่
  const big=DATA.filter(d=>d.mc&&d.chg!=null).sort((a,b)=>b.mc-a.mc).slice(0,250), tv=new Set(big.length?[big.slice().sort((a,b)=>b.chg-a.chg)[0].t,big.slice().sort((a,b)=>a.chg-b.chg)[0].t]:[]);
  const pool=DATA.filter(d=>rv(d)!=null&&!tv.has(d.t)), top=pool.slice().sort((a,b)=>rv(b)-rv(a))[0], low=pool.slice().sort((a,b)=>rv(a)-rv(b))[0];
  const acc={}; Object.entries(HQ_AT).forEach(([t,H])=>{ const d=DATA.find(x=>x.t===t); if(!d||rv(d)==null) return; const a=acc[H.c.city]=acc[H.c.city]||{s:0,n:0}; a.s+=rv(d); a.n++; });
  const cities=Object.entries(acc).filter(([,a])=>a.n>=3).map(([k,a])=>({id:k,avg:a.s/a.n})).sort((a,b)=>b.avg-a.avg);
  // ปฏิทินสัปดาห์หน้า (จ.–ศ. ถัดไป) จาก events.json · เรียงตามขนาดบริษัท
  const base=new Date((wi.fri||DATA_DAY)+'T12:00:00'), mon=new Date(base); mon.setDate(base.getDate()+((8-base.getDay())%7||7)); const fri2=new Date(mon); fri2.setDate(mon.getDate()+4);
  const m0=mon.toLocaleDateString('en-CA'), m1=fri2.toLocaleDateString('en-CA'), E=window.EVENTS||{}, nx=[];
  DATA.forEach(d=>{ const e=E[d.t]; if(!e) return; if(e.e>=m0&&e.e<=m1) nx.push({t:d.t,k:'e',dt:e.e,mc:d.mc||0}); if(e.xd>=m0&&e.xd<=m1) nx.push({t:d.t,k:'x',dt:e.xd,mc:d.mc||0}); });
  nx.sort((a,b)=>b.mc-a.mc);
  const wk0=new Date(base); wk0.setDate(base.getDate()-6); const w0=wk0.toLocaleDateString('en-CA');
  const idx=(J.idx||[]).filter(x=>x.d>=w0).slice(-6), P0=LSget('pred',{log:[]}), lg=(P0.log||[]).filter(x=>x.d>=w0);
  const tps={}; DATA.forEach(d=>{ if(d.nwx&&d.nwx.day>=w0) tps[d.nwx.tp]=(tps[d.nwx.tp]||0)+1; }); const know=Object.entries(tps).filter(([k])=>KNOW[k]&&k!=='gen').sort((a,b)=>b[1]-a[1])[0];
  const spx=J.macro&&J.macro.num&&J.macro.num.spx;
  return {id:wi.fri||('p'+DATA_DAY),full:wi.full,has5,day:DATA_DAY,fri:wi.fri,top:top&&{t:top.t,r:rv(top)},low:low&&{t:low.t,r:rv(low)},city:cities[0]||null,cityLow:cities.length>1?cities[cities.length-1]:null,
    next:nx.slice(0,7).map(x=>({t:x.t,k:x.k,dt:x.dt})),m0,m1,idx:idx.map(x=>({t:x.t,n:x.n,a:x.a})),pred:{w:lg.filter(x=>x.ok).length,n:lg.length},know:know?know[0]:'gen',spx:spx?{v:spx.v,w:has5&&spx.d5!=null?spx.d5:spx.d1}:null}; }
function paperArc(){ try{ return JSON.parse(localStorage.getItem('paperArc')||'[]'); }catch(e){ return []; } }
function openPaper(old){
  if(!document.getElementById('npfont')){ const l=document.createElement('link'); l.id='npfont'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Itim&display=swap'; document.head.appendChild(l); }   // ฟอนต์ลายมือ (โหลดเฉพาะตอนเปิดหนังสือพิมพ์)
  let arc=paperArc(), I=old||null, preview=false;
  if(!I){ const fresh=paperBuild(); if(fresh.full){ I=fresh; if(!arc.some(a=>a.id===I.id)){ arc=[I].concat(arc).slice(0,12); try{ localStorage.setItem('paperArc',JSON.stringify(arc)); }catch(e){} } } else if(arc.length) I=arc[0]; else { I=fresh; preview=true; } }
  const BY=t=>DATA.find(x=>x.t===t), pc=v=>v==null?'—':'<span class="'+(v>=0?'up':'dn')+'">'+sgn(v)+'</span>', TM=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'], WD=['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
  const dTH=ds=>{ const d=new Date(ds+'T12:00:00'); return WD[d.getDay()]+' '+d.getDate()+' '+TM[d.getMonth()]; };
  const scr=(n,seed)=>{ const r=rng('np'+seed+I.id); let s='<svg class="npscr" viewBox="0 0 300 '+(n*26)+'" aria-hidden="true">'; for(let i=0;i<n;i++){ const y=14+i*26, w=i===n-1?120+r()*90:250+r()*45; let d='M'+(4+r()*6).toFixed(0)+' '+y, x=8; while(x<w){ const st=6+r()*8, k=r(); if(k<.35) d+=' c'+(st*.2).toFixed(1)+' -'+(7+r()*6).toFixed(1)+' '+(st*.9).toFixed(1)+' -'+(7+r()*6).toFixed(1)+' '+st.toFixed(1)+' 0'; else if(k<.55) d+=' c'+(st*.6).toFixed(1)+' -9 '+(-st*.3).toFixed(1)+' -9 '+st.toFixed(1)+' 0'; else d+=' q'+(st/2).toFixed(1)+' '+((r()-.3)*12).toFixed(1)+' '+st.toFixed(1)+' '+((r()-.5)*3).toFixed(1); x+=st; if(r()<.1){ x+=10; d+=' m10 0'; } } s+='<path d="'+d+'" fill="none" stroke="#1d2230" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'; } return s+'</svg>'; };
  const panel=(bg,inner,ico)=>'<div class="nppanel" style="background:'+bg+'">'+(ico?'<span class="ico">'+ico+'</span>':'')+inner+'</div>';
  const col=(pnl,cap,extra)=>'<div class="npcol">'+(pnl||'')+'<div class="npcap">'+cap+'</div>'+(extra||'')+'</div>';
  const wlab=I.has5?'ทั้งสัปดาห์':'วันล่าสุด', T=I.top&&BY(I.top.t), L=I.low&&BY(I.low.t), C1=I.city&&CITIES[I.city.id], C2=I.cityLow&&CITIES[I.cityLow.id];
  const topRow='<div class="npgrid">'
    +col(panel('#5161b5',T?charSVG(T):'','🏆'),T?'#1: หุ้นแห่งสัปดาห์<br><b>'+roleOf(T)+'</b> ('+T.t+') '+wlab+' '+pc(I.top.r):'#1: หุ้นแห่งสัปดาห์: ยังไม่มีข้อมูล')
    +col(panel('#a8714e',L?charSVG(L):'','🌧️'),L?'#2: สัปดาห์ซวย<br><b>'+roleOf(L)+'</b> ('+L.t+') '+wlab+' '+pc(I.low.r):'#2: สัปดาห์ซวย: ยังไม่มีข้อมูล')
    +col(panel('#e2a93a','<div style="text-align:center;font-size:44px;line-height:1">🏙️<div style="font-size:20px;margin-top:6px;color:var(--sv-ink)">'+(C1?C1.n:'—')+'</div></div>','🎉'),C1?'#3: เมืองแห่งสัปดาห์<br><b>'+C1.n+'</b> เฉลี่ย '+pc(I.city.avg)+(C2?' · เหงาสุด '+C2.n+' '+pc(I.cityLow.avg):''):'#3: เมืองแห่งสัปดาห์: —')
    +'</div>';
  const nextL=I.next.length?'<ul class="nplist">'+I.next.map(x=>'<li><b>'+x.t+'</b> '+(x.k==='e'?'📊 ประกาศงบ':'💌 ขึ้น XD')+' · '+dTH(x.dt)+'</li>').join('')+'</ul>':'<div class="nptxt">สัปดาห์หน้ายังไม่มีนัดประกาศงบ/ปันผลของบริษัทใหญ่ในปฏิทิน</div>';
  const K=KNOW[I.know]||KNOW.gen;
  const ads=I.idx.length?I.idx.map(x=>'<div class="npad"><b>'+(x.a==='in'?'🏠 ย้ายเข้า':'📦 ย้ายออก')+'</b> '+x.t+' · '+newsEsc(x.n||'')+'<br><small>'+(x.a==='in'?'เข้าเป็นสมาชิกดัชนี':'ออกจากดัชนี')+' S&P 500 / Nasdaq-100</small></div>').join(''):'<div class="npad"><b>📢 ประกาศ</b><br>สัปดาห์นี้ไม่มีบริษัทย้ายเข้า-ออกดัชนี S&P 500 / Nasdaq-100</div>';
  const botRow='<div class="npgrid npgray">'
    +col('','📅 สัปดาห์หน้า ('+dTH(I.m0)+' – '+dTH(I.m1)+')',nextL+scr(2,'a'))
    +'<div class="npcol"><div class="npcap" style="margin-top:2px">พาดหัว: '+(I.spx?'S&P 500 '+wlab+' '+pc(I.spx.w):'ตลาดสัปดาห์นี้')+'</div><div class="nptxt"><b>รู้ไว้ใช่ว่า: '+K[0]+'</b><br>'+K[1]+'</div>'+scr(4,'b')+'</div>'
    +col('','📢 หน้าประกาศ',ads+'<div class="npad"><b>🔮 ผลทายของคุณสัปดาห์นี้</b><br>'+(I.pred.n?'ถูก '+I.pred.w+' จาก '+I.pred.n+' ข้อ'+(I.pred.w/I.pred.n>=.6?' เก่งมาก! 👏':''):'ยังไม่ได้ทาย ลองทายตลาดดูสิ')+'</div>')
    +'</div>';
  const fd=I.fri?new Date(I.fri+'T12:00:00'):null; if(fd) fd.setDate(fd.getDate()+1);
  const ed=preview?'ฉบับพิเศษ (5 วันทำการล่าสุด) · ฉบับเต็มออกทุกเช้าวันเสาร์':'ฉบับวันเสาร์ที่ '+(fd?fd.getDate()+' '+TM[fd.getMonth()]+' '+(fd.getFullYear()+543):'');
  const stack=arc.length>1||(arc.length&&old)?'<div class="npstack"><small>📚 กองหนังสือพิมพ์ของคุณ</small><div>'+arc.map(a=>{ const f=new Date(a.fri+'T12:00:00'); f.setDate(f.getDate()+1); return '<button type="button" class="npold'+(a.id===I.id?' on':'')+'" data-id="'+a.id+'">🗞️<span>'+f.getDate()+' '+TM[f.getMonth()]+'</span></button>'; }).join('')+'</div></div>':'';
  $('#modal').innerHTML='<div class="npwrap"><div class="npaper" role="document"><button class="npx" id="px" type="button" aria-label="ปิด">✕</button>'
    +'<div class="npmast"><span class="nptick l">||||</span><div class="npseal" aria-hidden="true">🕊️</div><span class="nptick r">||||</span></div>'
    +'<div class="npttl">'+cityName()+'รายสัปดาห์</div><div class="npdate">'+ed+' · บก.นกพิราบ</div><div class="nprule"></div>'
    +topRow+'<div class="nprule"></div>'+botRow+stack
    +'<div class="npacts">'+(old?'':'<button class="btn" id="pmk" type="button">🔮 ทายตลาดพรุ่งนี้</button>')+'<button class="btn alt" id="px2" type="button">ปิด</button></div>'
    +'</div></div>';
  $('#modal').classList.add('on'); $('#px').onclick=closeP; $('#px2').onclick=closeP; const pm=$('#pmk'); if(pm) pm.onclick=()=>predict('^MKT','ตลาดหุ้นอเมริกา (อากาศเมือง)',J.macro.num.spx.v);
  document.querySelectorAll('.npold').forEach(b=>b.onclick=()=>{ const a=paperArc().find(x=>x.id===b.dataset.id); if(a) openPaper(a); }); }
/* ----- ฤดูกาล: ธ.ค.–ก.พ. มีหิมะ ----- */
const WINTER=[11,0,1].includes(new Date().getMonth());
/* ----- เพื่อน: แชร์บ้าน / ดูบ้านเพื่อน / ลีก / ของขวัญ ----- */
const myUid=()=>window.SB_USER&&window.SB_USER.id;
function shareLink(q){ return location.origin+location.pathname+'?'+q; }
async function copyText(t){ try{ await navigator.clipboard.writeText(t); xToast('📋 คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย'); }catch(e){ prompt('คัดลอกลิงก์นี้',t); } }
/* รหัสเพื่อน 6 ตัว (คงที่ต่อบัญชี) */
function friendCode(uid){ if(!uid) return ''; let h=2166136261; for(const ch of uid) h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0; const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c=''; for(let i=0;i<6;i++){ c+=A[h%32]; h=Math.floor(h/32)^(i*2654435761>>>0); h>>>=0; } return c; }
async function openFriends(){ const share=String(LSget('share','0'))==='1', uid=myUid(); let fr=LSget('friends',[]);
  const code=uid?friendCode(uid):''; if(uid&&LSget('fcode','')!==code) LSset('fcode',code);
  $('#modal').innerHTML='<div class="glass pop"><h2 style="margin:0 0 8px;font-size:20px">👥 เพื่อน</h2>'
   +(uid?'<div style="display:flex;gap:8px;align-items:center;background:var(--sv-accent-2);border-radius:14px;padding:9px 12px;margin-bottom:8px"><div style="flex:1"><small style="color:var(--sv-muted);font-size:11.5px">รหัสเพื่อนของคุณ</small><div style="font-size:22px;font-weight:900;letter-spacing:3px">'+code+'</div></div><button class="btn alt" id="cpc" style="padding:8px 10px">📋 คัดลอก</button><button class="btn" id="lns" style="padding:8px 10px;background:var(--sv-accent)">LINE</button></div>'
      +'<label style="display:flex;gap:8px;align-items:center;font-size:13.5px;margin:0 0 8px"><input type="checkbox" id="shr" '+(share?'checked':'')+'> เปิดให้เพื่อนเข้ามาดูบ้านฉันได้ (ต้องเปิด เพื่อนถึงจะเพิ่มคุณได้)</label>'
      +'<div style="display:flex;gap:6px;margin-bottom:10px"><input id="fci" maxlength="6" placeholder="ใส่รหัสเพื่อน เช่น K7Q2MX" style="flex:1;font:inherit;font-size:15px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:9px 12px;border-radius:12px;border:2px solid #dde1ea"><button class="btn" id="fca" style="padding:8px 12px;white-space:nowrap">➕ เพิ่ม</button></div>'
     :'<p style="font-size:13.5px;background:#fff6dc;border-radius:10px;padding:8px 10px">เข้าสู่ระบบก่อน ถึงจะเพิ่มเพื่อน ไปบ้านเพื่อน และร่วมลีกได้<button type="button" class="btn" id="frLogin" style="display:block;width:100%;margin-top:8px">เข้าสู่ระบบด้วย Google</button></p>')
   +'<div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:14px">🏡 เพื่อนบ้าน & ลีก</b><small style="color:#7a8396;font-size:11px">แตะเพื่อนเพื่อไปเยี่ยมบ้าน</small></div><div id="lg" style="margin-top:6px"><div style="font-size:12px;opacity:.7">กำลังโหลด…</div></div>'
   +'<div class="acts"><button class="btn alt" id="px">ปิด</button></div></div>'; $('#modal').classList.add('on'); $('#px').onclick=closeP; { const fl=$('#frLogin'); if(fl) fl.onclick=()=>window.SBLOGIN&&SBLOGIN(); }
  const s=$('#shr'); if(s) s.onchange=()=>{ LSset('share',s.checked?'1':'0'); xToast(s.checked?'🔓 เพื่อนดูบ้านคุณได้แล้ว':'🔒 ปิดการแชร์บ้านแล้ว'); };
  const ensureShare=()=>{ if(String(LSget('share','0'))!=='1'){ LSset('share','1'); if(s) s.checked=true; } };
  const msg='มาเป็นเพื่อนบ้านกันในหมู่บ้านหุ้น! รหัสเพื่อนของฉัน: '+code+' หรือกดลิงก์นี้ '+shareLink('friend='+uid);
  const cp=$('#cpc'); if(cp) cp.onclick=()=>{ ensureShare(); copyText(msg); };
  const ln=$('#lns'); if(ln) ln.onclick=()=>{ ensureShare(); open('https://line.me/R/share?text='+encodeURIComponent(msg),'_blank'); };
  const add=$('#fca'), inp=$('#fci'); if(add) add.onclick=async()=>{ const c=inp.value.trim().toUpperCase(); if(c.length!==6){ xToast('รหัสเพื่อนมี 6 ตัวอักษร'); return; } if(c===code){ xToast('นี่คือรหัสของคุณเอง 😄'); return; }
    add.disabled=true; const f=window.SBAPI&&window.SBAPI.byCode?await window.SBAPI.byCode(c):null; add.disabled=false;
    if(!f){ xToast('ไม่เจอรหัสนี้ หรือเพื่อนยังไม่ได้เปิดแชร์บ้าน'); return; } fr=LSget('friends',[]); if(fr.some(x=>x.uid===f.uid)){ xToast(f.name+' เป็นเพื่อนอยู่แล้ว'); return; }
    fr.push({uid:f.uid,name:f.name}); LSset('friends',fr); if(typeof sfx==='function') sfx('pop'); if(typeof fx3dConfetti==='function') fx3dConfetti(innerWidth/2,innerHeight/2,80); xToast('🎉 '+f.name+' เป็นเพื่อนบ้านแล้ว!'); openFriends(); };
  if(inp) inp.onkeydown=e=>{ if(e.key==='Enter') add.click(); };
  // รายชื่อเพื่อน + ลีก (% จากพอร์ตจริงเท่านั้น ไม่มีจำนวนเงิน)
  const MK=TODAY.slice(0,7), mine=(()=>{ PF.publish(); try{ return JSON.parse(localStorage.getItem('pfPct')||'null'); }catch(e){ return null; } })();
  const row=(name,pf,me,u)=>({name,me,uid:u,n:pf?(Array.isArray(pf.h)?pf.h.length:pf.n||0):0,d:pf&&pf.d!=null?pf.d:null,m:pf&&pf.mk===MK&&pf.m!=null?pf.m:null,t:pf&&pf.t!=null?pf.t:null,has:!!(pf&&(pf.n||pf.t!=null)),top:pf&&Array.isArray(pf.h)?pf.h[0]:null});
  const list=[row('คุณ',mine,1,uid)];
  if(window.SBAPI) await Promise.all(fr.map(async f=>{ const o=await window.SBAPI.friend(f.uid).catch(()=>null); list.push(o?row(o.name||f.name||'เพื่อน',o.pf,0,f.uid):Object.assign(row(f.name||'เพื่อน',null,0,f.uid),{locked:1})); }));
  const key=r=>r.has?(r.m!=null?r.m:r.t!=null?r.t:-1e9):-2e9; list.sort((a,b)=>key(b)-key(a)); const L=$('#lg'); if(!L) return;
  const pc=(v,lab)=>'<div style="text-align:center;min-width:48px"><small style="display:block;font-size:10px;color:#7a8396">'+lab+'</small><b class="'+(v==null?'':v>=0?'up':'dn')+'" style="font-size:12.5px">'+(v==null?'-':sgn(v))+'</b></div>';
  let rank=0; L.innerHTML=list.map(r=>{ const d=r.top&&DATA.find(x=>x.t===r.top); if(r.has) rank++;
    return '<div class="frw" data-uid="'+(r.me?'':r.uid||'')+'" style="display:flex;align-items:center;gap:8px;padding:7px 8px;border-radius:14px;margin-bottom:6px;background:'+(r.me?'#fff6dc':'#f4f6fb')+';cursor:'+(r.me?'default':'pointer')+'">'
      +'<b style="width:22px;text-align:center">'+(r.has?(['🥇','🥈','🥉'][rank-1]||rank):'·')+'</b>'
      +'<div style="width:40px;height:40px;flex:0 0 40px;border-radius:12px;background:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center">'+(d?charSVG(d):'<span style="font-size:22px">🏡</span>')+'</div>'
      +'<div style="flex:1;min-width:0"><b style="font-size:13.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+String(r.name).replace(/[<>&]/g,'')+'</b><small style="color:#7a8396;font-size:11px">'+(r.locked?'🔒 ปิดแชร์บ้านอยู่':r.has?'🔑 ลูกบ้าน '+r.n+' ตัว':'ยังไม่ได้จดหุ้น')+'</small></div>'
      +(r.has?pc(r.d,'วันนี้')+pc(r.m,'เดือนนี้'):'')+(r.me?'':'<button class="frx" data-x="'+r.uid+'" title="ลบเพื่อน" style="border:0;background:none;font-size:13px;color:#9aa3b5;padding:4px;cursor:pointer">✕</button><span style="font-size:18px">›</span>')+'</div>'; }).join('')
    +(list.length<2?'<p style="font-size:12.5px;color:var(--sv-muted)">ยังไม่มีเพื่อนบ้าน · ส่งรหัสเพื่อนให้เพื่อน หรือใส่รหัสของเพื่อนด้านบน</p>':'')
    +'<p style="font-size:11px;color:#7a8396;margin:4px 0 0">% จากหุ้นที่ซื้อจริงในพอร์ตของฉัน · ไม่เห็นจำนวนเงินของใคร</p>';
  L.querySelectorAll('.frx').forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(confirmRemove(b.dataset.x)) openFriends(); });
  L.querySelectorAll('.frw[data-uid]').forEach(x=>{ const u=x.dataset.uid; if(!u) return; x.onclick=()=>{ closeP(); setTimeout(()=>visitFriend(u),180); };
    let t=0; x.oncontextmenu=e=>{ e.preventDefault(); if(confirmRemove(u)) openFriends(); }; }); }
function confirmRemove(u){ const f=LSget('friends',[]).find(x=>x.uid===u); if(!f) return false; if(!confirm('ลบ '+(f.name||'เพื่อน')+' ออกจากรายชื่อเพื่อน?')) return false; LSset('friends',LSget('friends',[]).filter(x=>x.uid!==u)); return true; }
async function visitFriend(uid){ if(!window.SBAPI){ setTimeout(()=>visitFriend(uid),600); return; } const o=await window.SBAPI.friend(uid);
  if(!o){ xToast('🔒 เพื่อนยังไม่ได้เปิดแชร์บ้าน หรือลิงก์ไม่ถูกต้อง'); return; }
  if(uid!==myUid()){ const fr=LSget('friends',[]); if(!fr.some(f=>f.uid===uid)){ fr.push({uid,name:o.name}); LSset('friends',fr); } }
  window.VIEW={uid,name:o.name||'เพื่อน',deco:o.raw&&o.raw.twDeco,w:o.pf&&Array.isArray(o.pf.h)?o.pf.h:[]}; show('home');
  let b=$('#viewbar'); if(!b){ b=document.createElement('div'); b.id='viewbar'; document.body.appendChild(b); }
  b.innerHTML='👀 บ้านของ <b>'+window.VIEW.name.replace(/[<>&]/g,'')+'</b> · ฝากสติกเกอร์: '+['👍','❤️','🎉','😂','🔥'].map(x=>'<button class="stk" data-s="'+x+'" style="border:0;background:#fff;border-radius:999px;font-size:18px;padding:3px 7px;cursor:pointer">'+x+'</button>').join('')+' <button class="btn alt" id="vprof">🏆 โปรไฟล์</button> <button class="btn" id="vb">กลับบ้านฉัน</button>'; b.style.display='flex'; b.querySelectorAll('.stk').forEach(k=>k.onclick=async()=>{ const r=window.SBAPI&&window.SBAPI.sticker?await window.SBAPI.sticker(uid,k.dataset.s):'err'; if(r==='ok'){ xToast(k.dataset.s+' ฝากสติกเกอร์ไว้ที่บ้านเพื่อนแล้ว'); if(typeof fx3dConfetti==='function') fx3dConfetti(innerWidth/2,innerHeight/2,50); } else xToast(r==='login'?'ล็อกอินก่อนถึงจะฝากสติกเกอร์ได้':r==='notable'?'ระบบสติกเกอร์ยังไม่เปิด (เจ้าของเว็บต้องตั้งค่าฐานข้อมูลก่อน)':'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง'); }); (b.querySelector('#vprof')||{}).onclick=()=>openPhone('user:'+uid); $('#vb').onclick=()=>{ window.VIEW=null; b.style.display='none'; history.replaceState(null,'',location.pathname); show('home'); }; }
function giftOffer(t){ const d=DATA.find(x=>x.t===t); if(!d) return; const has=getW().has(t);
  $('#modal').innerHTML='<div class="glass pop" style="text-align:center"><div style="font-size:40px">🎁</div><h2 style="margin:2px 0 6px;font-size:19px">เพื่อนส่ง '+roleOf(d)+' มาให้!</h2><div class="por">'+charSVG(d)+'</div><p style="font-size:13.5px">'+(personaOf(d)?personaOf(d).desc:d.n)+'</p><div class="acts">'+(has?'<button class="btn alt" id="px"><i>👍</i>มีอยู่แล้ว</button>':'<button class="btn" id="gk"><i>⭐</i>ติดดาวบ้าน</button><button class="btn alt" id="px"><i>✕</i>ไม่เป็นไร</button>')+'</div></div>';
  $('#modal').classList.add('on'); $('#px').onclick=()=>{ closeP(); history.replaceState(null,'',location.pathname); };
  const g=$('#gk'); if(g) g.onclick=()=>{ const W=getW(); W.add(t); setW(W); closeP(); history.replaceState(null,'',location.pathname); xToast('⭐ ติดดาว '+roleOf(d)+' แล้ว ตึกบริษัทเปิดในเมือง'); show(map); }; }
/* ----- ห้องลับ: สะสมครบทุกหมวดธุรกิจ ----- */
function roofUnlocked(){ const W=window.VIEW?new Set(window.VIEW.w):new Set(PF_HELD()); return new Set(DATA.filter(d=>W.has(d.t)).map(d=>d.sec)).size>=11; }
let tick=0;
let LOOP_LAST=0;
function loop(now){
  raf=requestAnimationFrame(loop); now=now||performance.now();
  // จอ 120Hz: เดินที่ 60 เฟรม (ความเร็วเท่าเดิม และประหยัดแรงครึ่งหนึ่ง) · มีหน้าต่างเปิดทับ: เดินช้าลงเหลือ ~15 เฟรม
  if(document.body.classList.contains('phopen')&&!phOn()) document.body.classList.remove('phopen');   // กันค้าง ถ้ามือถือถูกปิดทางอื่น
  const gap=document.body.classList.contains('phopen')?250:document.querySelector('#modal.on')?62:14;
  if(now-LOOP_LAST<gap) return; LOOP_LAST=now;   // มือถือในเกมเปิดทับทั้งจอ: เมืองข้างหลังขยับช้าๆ พอ ไม่แย่งแรงเครื่อง (เดิมบรรทัดนี้ติดอยู่ในคอมเมนต์ เลยวาดเมืองเต็มสปีดทุกเฟรมแม้เปิดมือถือทับ → จอกระพริบ)
  const t0=performance.now();
  if((tick+1)%6===0) declutterLater();   // อ่านขนาดกล่องข้อความก่อนเขียนตำแหน่งใดๆ ในเฟรมนี้ (ไม่บังคับเบราว์เซอร์คำนวณ layout ซ้ำ)
  const A=area(), sp=1.1;
  tick++; if(map==='city') cityFxStep(); if(map==='city'&&tick%12===0) cullAnim();
  walkers.forEach(w=>{
    if(w.talk>0 && --w.talk<=0) w.el.querySelector('.bubble').classList.remove('on');
    if(map==='city'){ cityStep(w); return; }
    if(w.sleep){ /* stay */ }
    else if(w.wait>0){ w.wait--; w.el.classList.remove('moving'); }
    else {
      const dx=w.tx-w.x, dy=w.ty-w.y, dist=Math.hypot(dx,dy);
      if(dist<2){ w.wait=60+Math.random()*220; const fr=walkers.filter(o=>o!==w&&!o.sleep&&relOf(w.d.t,o.d.t)); if(fr.length&&Math.random()<0.45){ const o=pick(fr); w.tx=Math.min(Math.max(o.x+(Math.random()<.5?-55:55),A.x0),A.x1); w.ty=Math.min(Math.max(o.y+(Math.random()*30-15),A.y0),A.y1); } else { w.tx=A.x0+Math.random()*(A.x1-A.x0); w.ty=A.y0+Math.random()*(A.y1-A.y0); } }
      else { w.x+=dx/dist*sp; w.y+=dy/dist*sp*0.7; w.el.classList.add('moving'); w.el.style.setProperty('--lean',(dx>0?6:-6)+'deg'); }
    }
    w.x=Math.min(Math.max(w.x,A.x0),A.x1); w.y=Math.min(Math.max(w.y,A.y0),A.y1);
    const k=0.72+0.45*(w.y-A.y0)/Math.max(1,A.y1-A.y0);
    setT(w.el,'translate('+w.x+'px,'+(w.y-96*k)+'px) scale('+k.toFixed(3)+')');
    setZ(w.el,Math.round(w.y)+(w.talk>0?2000:0));
  });
  if(tick%80===40){ const c=walkers.filter(w=>!busy(w)&&w.wait>40); if(c.length) idleAct(pick(c)); }
  // ท่าพิเศษแบบสุ่ม
  if(tick%420===210 && walkers.length){ const c=walkers.filter(w=>!w.sleep&&!busy(w)); if(c.length){ const w=pick(c); if(Math.random()<0.4&&situational(w)){} else special(w); } }
  // chatter
  if(tick%360===0 && walkers.length && talking()<2){
    const w=walkers[Math.floor(Math.random()*walkers.length)];
    if(busy(w)){} else if(w.sleep) say(w,'Zzz… 💤',4000); else { const L=lines(w.d); say(w,L[Math.floor(Math.random()*L.length)]); }
  }
  // greetings when close
  if(tick%60===0 && talking()<2) greet: for(let i=0;i<walkers.length;i++) for(let j=i+1;j<walkers.length;j++){
    const a=walkers[i], b=walkers[j]; if(a.sleep||b.sleep||busy(a)||busy(b)) continue;
    const rel=relOf(a.d.t,b.d.t);
    if(Math.hypot(a.x-b.x,a.y-b.y)<(rel?120:90) && Math.random()<(rel?0.3:0.1)){
      if(!greeted(a.d.t,b.d.t)){ startGreet(a,b); break greet; }
      if(startBanter(a,b)) break greet;
    }
  }
  if(window.PERF) PERF.mark(performance.now()-t0);
}

/* ---------- การ์ดเหตุการณ์ ---------- */
let DECK=[], deckI=0;
function buildDeck(){ const my=MY_T(); DECK=eventCards(DATA,J.macro,my).filter(c=>c.t&&my.has(c.t)); deckI=0; const n=morningCards().filter(c=>c.d).length; $('#deckBtn').textContent='🃏 การ์ดของฉัน'+(n?' ('+n+')':''); }   // แจ้งเตือนเด้ง/ปุ่ม = เฉพาะหุ้นของฉัน
function openDeck(){ $('#modal').innerHTML='<div class="deck glass"><h2>🃏 การ์ดเหตุการณ์วันนี้</h2><p>สร้างจากข่าวจริงและการขยับของราคาจริง ไม่มีเหตุการณ์สมมติ · ตัวที่อยู่ในแมพนี้ขึ้นก่อน</p>'+(DECK.length?DECK.map(eventCardHTML).join(''):'<p>วันนี้ยังไม่มีเหตุการณ์ที่แรงพอ ตลาดเงียบ 😴</p>')+'<button class="btn alt" id="dx" style="width:100%">ปิด</button></div>'; $('#modal').classList.add('on'); $('#dx').onclick=closeP; $('#dx').focus(); }
/* การ์ดเหตุการณ์ (จากข้อมูลรอบล่าสุดของบอท ไม่ใช่เรียลไทม์): แต่ละใบเด้งได้ครั้งเดียวต่อวัน */
function toastSeen(){ try{ const g=JSON.parse(localStorage.getItem('toastSeen')||'null'); if(g&&g.day===TODAY) return g; }catch(e){} return {day:TODAY,ids:[]}; }
function showToast(){
  if(!DECK.length||$('#modal').classList.contains('on')) return;
  const seen=toastSeen(), key=x=>(x.t||'macro')+':'+x.title, c=DECK.find(x=>!seen.ids.includes(key(x))); if(!c) return;
  seen.ids.push(key(c)); try{ localStorage.setItem('toastSeen',JSON.stringify(seen)); }catch(e){}
  const el=$('#evtoast'); el.innerHTML=eventCardHTML(c); el.classList.add('on'); el.onclick=()=>{ el.classList.remove('on'); openDeck(); };
  setTimeout(()=>el.classList.remove('on'),7000);
  if(c.t){ const w=walkers.find(x=>x.d.t===c.t); if(w&&!busy(w)){ w.sleep=false; w.el.classList.remove('sleep'); setTimeout(()=>{ if(c.good){ gesture(w,'cheer',2200); setExp(w,'h',2600); burst(w,'🍀',4,'up'); } else { gesture(w,'droop',2600); setExp(w,'s',2600); burst(w,'💧',3,'fall'); } const L=newsSelfLines(w.d); if(L.length) say(w,L[0]); },600); } }
}
/* ---------- การ์ดข่าวเช้า (ครั้งแรกของวันที่เข้าบ้าน) ---------- */
/* การ์ด = เรื่องของหุ้น "ของฉัน" เท่านั้น (ติดดาว + ถือในพอร์ตของฉัน) · ข่าวทั้งตลาดไปอยู่ในเมือง/รายการข่าวแล้ว */
const MY_T=()=>{ const s=new Set(getW()); if(!window.VIEW) PF_HELD().forEach(t=>s.add(t)); return s; };
function morningCards(){
  const W=MY_T(), favs=DATA.filter(d=>W.has(d.t)), M=J.macro||{}, N=M.num||{}, cards=[], P=v=>(v>=0?'+':'')+v.toFixed(2)+'%';
  favs.forEach(d=>{
    const x=newsOf(d), tp=x&&TOPIC_TH[x.tp]&&x.tp!=='gen'?TOPIC_TH[x.tp]:'';
    if(x&&x.ts&&Date.now()/1000-x.ts<=3*86400){
      const v=x.imp;
      cards.push({mood:v==null?0:v>0?1:-1,badge:v==null?'📰':v>0?'😄':'😡',d,title:(tp?'ข่าว'+(/^[A-Za-z]/.test(tp)?' ':'')+tp+' · ':'ข่าว · ')+d.t,
        desc:'“'+newsEsc(x.t)+'”<small>'+newsEsc(x.p||'')+' · '+newsAgo(x.ts)+(x.u?' · <a href="'+newsEsc(x.u)+'" target="_blank" rel="noopener noreferrer">อ่านต้นฉบับ ↗</a>':'')+'</small>'+(v==null?'<small>ข่าวออกหลังตลาดปิด รอดูผลวันทำการถัดไป</small>':'<small>ตลาดรับข่าววันที่ '+x.day+(x.mk!=null?' · ทั้งตลาด (SPY) '+P(x.mk):'')+'</small>'),
        eff:v==null?null:v, effTxt:v==null?'รอตลาดเปิด':P(v), sub:'ราคา '+d.t+' วันนั้น', act:[['📒 จดซื้อ/ขาย','portfolio.html?add='+d.t],['🔔 ตั้งเตือน','portfolio.html?alert='+d.t]]});
    } else if(d.chg!=null&&Math.abs(d.chg)>=2){
      cards.push({mood:d.chg>0?1:-1,badge:d.chg>0?'🚀':'🌧️',d,title:d.t+(d.chg>0?' พุ่งแรงเมื่อวาน':' ร่วงแรงเมื่อวาน'),desc:'ยังไม่พบข่าวที่พูดถึง '+newsEsc(d.n)+' โดยตรงในหัวข้อข่าว ราคาอาจขยับตามกลุ่มหรือตามตลาด',eff:d.chg,effTxt:P(d.chg),sub:'ราคาปิดเมื่อวาน'});
    }
  });
  // นัดสำคัญ 7 วันข้างหน้า (ปฏิทินจริงจาก events.json): ประกาศงบ / วันขึ้นเครื่องหมายปันผล / วันจ่ายปันผล
  const E=window.EVENTS||{}, inD=dt=>{ if(!dt) return null; const n=Math.round((new Date(dt+'T12:00:00')-new Date(TODAY+'T12:00:00'))/864e5); return n>=0&&n<=7?n:null; }, when=n=>n===0?'วันนี้':n===1?'พรุ่งนี้':'อีก '+n+' วัน';
  favs.forEach(d=>{ const e=E[d.t]; if(!e) return; const ne=inD(e.e), nx=inD(e.xd), np=inD(e.pay);
    if(ne!=null) cards.push({mood:0,badge:'📊',d,title:d.t+' ประกาศงบ'+when(ne),desc:'วันที่ '+e.e+' (เวลาอเมริกา) · ราคามักขยับแรงกว่าปกติช่วงประกาศงบ ทั้งขึ้นและลง<small>ปฏิทินจากข้อมูลบริษัท อาจเลื่อนได้</small>',eff:null,effTxt:'นัดสำคัญ',sub:when(ne),act:[['🔔 ตั้งเตือน','portfolio.html?alert='+d.t]]});
    if(nx!=null) cards.push({mood:1,badge:'💌',d,title:d.t+' ขึ้น XD '+when(nx),desc:'ต้องถือหุ้นก่อนวันที่ '+e.xd+' ถึงจะได้ปันผลรอบนี้'+(np!=null?' · จ่ายเงินวันที่ '+e.pay:''),eff:null,effTxt:'ปันผล',sub:when(nx)});
    else if(np!=null) cards.push({mood:1,badge:'💸',d,title:d.t+' จ่ายปันผล'+when(np),desc:'วันที่ '+e.pay+' · ถ้าคุณถือก่อนวัน XD ('+(e.xd||'—')+') เงินจะเข้าบัญชีโบรกเกอร์',eff:null,effTxt:'ปันผล',sub:when(np)}); });
  // สรุปบ้าน
  const ch=favs.filter(d=>d.chg!=null);
  if(ch.length){ const avg=ch.reduce((a,d)=>a+d.chg,0)/ch.length, best=[...ch].sort((a,b)=>b.chg-a.chg)[0], worst=[...ch].sort((a,b)=>a.chg-b.chg)[0];
    cards.push({mood:avg>=0?1:-1,badge:'🏠',big:avg>=0?'🥳':'🫠',title:'สรุปบ้านของคุณเมื่อวาน',desc:'หุ้นในบ้าน '+ch.length+' ตัว เฉลี่ย (ถือเท่ากันทุกตัว) '+P(avg)+'<small>🏆 เด่นสุด: '+best.t+' '+P(best.chg)+'<br>😵 แย่สุด: '+worst.t+' '+P(worst.chg)+'</small>',eff:avg,effTxt:P(avg),sub:'เฉลี่ยทั้งบ้าน'}); }
  return cards;
}
function mcardHTML(c,i,n){
  const col=c.eff==null?'#5c6b80':c.eff>=0?'#1a9a55':'#c43b30', bg=c.mood>0?'linear-gradient(160deg,#5fd49a,#1a9a55)':c.mood<0?'linear-gradient(160deg,#ff7a7a,#c43b30)':'linear-gradient(160deg,#8fb3ff,#4a6fd6)';
  let art=c.big?'<span class="big">'+c.big+'</span>':'';
  if(c.d){ art=charSVG(c.d).replace(/x-[nhs]"/,(c.mood>0?'x-h':c.mood<0?'x-s':'x-o')+'"'); }
  return '<div class="mcard" data-i="'+i+'"><div class="badge">'+c.badge+'</div><div class="art" style="background:'+bg+'">'+art+'</div><div class="ttl">'+c.title+'</div><div class="desc">'+c.desc+(c.act?'<div class="mact">'+c.act.map(x=>'<a href="'+x[1]+'">'+x[0]+'</a>').join('')+'</div>':'')+'</div><div class="eff"><span class="ic" style="background:'+col+'">'+(c.eff==null?'⏳':c.eff>=0?'▲':'▼')+'</span><span style="color:'+col+';white-space:nowrap;font-size:'+(c.effTxt.length>9?'19px':'26px')+'">'+c.effTxt+'</span><small>'+(c.sub||'')+'</small></div><div style="position:absolute;right:14px;top:10px;font-size:12px;color:var(--sv-muted);font-weight:700">'+(i+1)+'/'+n+'</div></div>';
}
function openMorning(){
  const C=morningCards(); if(!C.length) return false;
  let k=0;
  $('#modal').innerHTML='<div><div class="mstack" id="ms">'+C.map((c,i)=>mcardHTML(c,i,C.length)).reverse().join('')+'</div><div class="mctl"><span id="mcount"></span><button type="button" id="mnext" style="background:#ffd23f">เปิดใบต่อไป ▶</button><button type="button" id="mskip" style="background:var(--sv-line)">ข้าม</button></div></div>';
  $('#modal').classList.add('on');
  const cardsEl=()=>[...document.querySelectorAll('#ms .mcard')].sort((a,b)=>a.dataset.i-b.dataset.i);
  const lay=()=>{ cardsEl().forEach((e,i)=>{ e.classList.remove('behind1','behind2'); if(i<k) e.classList.add('gone'); else if(i===k+1) e.classList.add('behind1'); else if(i>=k+2) e.classList.add('behind2'); e.style.zIndex=100-i; e.style.visibility=i>k+2?'hidden':''; }); $('#mcount').textContent='ข่าวเช้า '+Math.min(k+1,C.length)+'/'+C.length; $('#mnext').textContent=k>=C.length-1?'เข้าบ้าน 🏠':'เปิดใบต่อไป ▶'; };
  const next=()=>{ if(k>=C.length-1){ closeP(); return; } k++; lay(); };
  lay(); $('#mnext').onclick=next; $('#mskip').onclick=closeP; $('#mnext').focus();
  cardsEl().forEach(e=>e.addEventListener('click',ev=>{ if(ev.target.closest('a')) return; if(+e.dataset.i===k) next(); }));
  return true;
}
/* ข่าวเช้า: ขึ้นเป็นปุ่มเล็กให้กดเอง ไม่เด้งบังตึก · กดแล้วหายจนถึงพรุ่งนี้ (เปิดซ้ำได้จากเมนู) */
function maybeMorning(){ const old=$('#mornPill'); if(old) old.remove(); if(map!=='home'||window.VIEW) return; let last=''; try{ last=localStorage.getItem('mornDay')||''; }catch(e){} if(last===TODAY) return;
  const n=morningCards().length; if(!n) return; const b=document.createElement('button'); b.type='button'; b.id='mornPill'; b.innerHTML='📰 ข่าวเช้า <b>'+n+'</b>'; b.setAttribute('aria-label','เปิดข่าวเช้า '+n+' เรื่อง');
  b.onclick=()=>{ window.track&&track('morning-open'); if(openMorning()){ weekHit('news'); try{ localStorage.setItem('mornDay',TODAY); }catch(e){} } b.remove(); }; document.body.appendChild(b); }
/* ---------- ห้องในบ้าน ---------- */
function houseHotspot(m){
  document.querySelectorAll('.househot').forEach(e=>e.remove()); if(m!=='home'||!HOME_STYLE||!HOME_STYLE.box) return;
  const W=innerWidth,H=innerHeight, sc=Math.max(W/1600,H/900), ox=(W-1600*sc)/2, oy=H-900*sc, B=HOME_STYLE.box; // xMidYMax slice
  const b=document.createElement('button'); b.className='hot househot'; b.type='button'; b.setAttribute('aria-label','เข้าบ้าน'); b.title='🚪 เข้าบ้าน';
  b.style.left=(ox+B.x*sc)+'px'; b.style.top=(oy+B.y*sc)+'px'; b.style.width=(B.w*sc)+'px'; b.style.height=(B.h*sc)+'px'; b.onclick=()=>openRoom(0); b.innerHTML='<span class="doorsign">🚪 แตะเพื่อเข้าบ้าน</span>'; world.appendChild(b);
  // 📮 ตู้จดหมายหน้าบ้าน (อ่านจดหมายได้ที่นี่ที่เดียว) · ธงแดงตั้งขึ้นเมื่อมีจดหมายยังไม่อ่าน
  const M=HOME_STYLE.mail; if(M&&!window.VIEW){ const mb=document.createElement('button'); mb.type='button'; mb.className='househot mailhot'+(mailUnread()?' has':''); mb.id='mailhot'; mb.setAttribute('aria-label','ตู้จดหมาย');
    const k=Math.max(.7,sc*1.25); mb.style.left=(ox+M.x*sc)+'px'; mb.style.top=(oy+M.y*sc)+'px'; mb.style.transform='translate(-50%,-100%) scale('+k.toFixed(2)+')';
    mb.innerHTML='<svg viewBox="0 0 64 92" width="64" height="92" aria-hidden="true"><ellipse cx="30" cy="88" rx="18" ry="4" fill="#000" opacity=".15"/><rect x="26" y="44" width="8" height="44" fill="#8a5a3a" stroke="#1d2230" stroke-width="2"/><path d="M8 46 V26 a16 16 0 0 1 32 0 V46 Z" fill="#3d7ad6" stroke="#1d2230" stroke-width="2.5"/><path d="M8 46 V26 a16 16 0 0 1 16 -16" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/><rect x="12" y="34" width="16" height="10" rx="2" fill="#2a5aa8"/><g class="mflag"><rect x="40" y="18" width="4" height="26" fill="#1d2230"/><path d="M44 18 h14 v10 h-14z" fill="#e2455f" stroke="#1d2230" stroke-width="2"/></g></svg><b class="mcnt"></b>'; mb.title='📮 ตู้จดหมาย';
    mb.onclick=()=>{ if(typeof sfx==='function') sfx('mail'); openMail(); }; world.appendChild(mb); mailHotUpd(); }
}
function mailUnread(){ let rd=[]; try{ rd=JSON.parse(localStorage.getItem('mailRead')||'[]'); }catch(e){} return (MAIL||[]).filter(x=>!rd.includes(x.id)).length; }
function mailHotUpd(){ const b=document.getElementById('mailhot'); if(!b) return; const n=mailUnread(); b.classList.toggle('has',n>0); const c=b.querySelector('.mcnt'); if(c) c.textContent=n?n:''; }
/* แตะแจ้งเตือนจดหมายในมือถือ: พากลับบ้าน แล้วเปิดตู้ */
function goMailbox(){ const open=()=>{ const b=document.getElementById('mailhot'); if(b){ b.classList.add('ping'); setTimeout(()=>{ b.classList.remove('ping'); openMail(); },650); } else openMail(); };
  if(map!=='home'){ show('home'); setTimeout(open,1500); } else open(); }
addEventListener('resize',()=>{ if(map==='home') houseHotspot('home'); });
let ROOM_I=0;
function openRoom(i){
  if(roofUnlocked()&&!ROOMS.some(r=>r.id==='roof')) ROOMS.push({id:'roof',n:'สวนดาดฟ้า (ห้องลับ)',e:'🌻'});
  if(typeof i==='number') ROOM_I=(i+ROOMS.length)%ROOMS.length;
  houseLevel(); const W=window.VIEW?new Set(window.VIEW.w):new Set(PF_HELD()); const list=DATA.filter(d=>W.has(d.t)).sort((a,b)=>(b.pw||0)-(a.pw||0));
  const RM=ROOMS[ROOM_I], R=roomSVG(list,RM.id), nx=[1,3,6,10].find(n=>n>list.length);
  $('#modal').innerHTML='<div class="roomwrap"><div class="rh"><div><h2>'+RM.e+' '+RM.n+' <small style="font-weight:600">· '+ROOM_NAME[R.level]+'</small></h2><small>เลเวลบ้าน '+R.level+'/4 · ห้องนี้มีของ '+R.items.length+' ชิ้น'+(nx?' · มีหุ้นอีก '+(nx-list.length)+' ตัว ทั้งบ้านจะอัปเกรด':' · บ้านเต็มเลเวลแล้ว ✨')+'</small></div><button class="rexit" id="rx" type="button">🏃 ออกจากบ้าน</button></div>'
   +'<div class="roomframe" id="rf">'+R.svg+'<button class="rarrow l" id="rl" type="button" aria-label="ห้องก่อนหน้า">◀</button><button class="rarrow r" id="rr" type="button" aria-label="ห้องถัดไป">▶</button></div>'
   +'<div class="rtabs">'+ROOMS.map((r,i)=>'<button type="button" data-i="'+i+'" aria-pressed="'+(i===ROOM_I)+'">'+r.e+' '+r.n+(R.counts[r.id]?' <b>'+R.counts[r.id]+'</b>':'')+'</button>').join('')+'</div>'
   +'<div class="rbar"><span>'+(list.length?'🤔 แตะของเพื่อเดาว่ามากับหุ้นตัวไหน · ใช้ ◀ ▶ หรือปุ่มลูกศรบนคีย์บอร์ดเดินไปห้องอื่น':'บ้านยังว่างเปล่า… กด ⭐ ที่หุ้นในหน้าตารางหรือโหมดการ์ด แล้วจะมีของโผล่มาตามห้อง')+'</span></div></div>';
  if(RM.id==='office'&&!window.VIEW){ const rb=$('#modal .rbar'); if(rb) rb.insertAdjacentHTML('afterbegin','<a href="portfolio.html" class="btn" style="text-decoration:none;white-space:nowrap">📒 เปิดพอร์ตของฉัน</a>'); }
  $('#modal').classList.add('on'); $('#rx').onclick=closeP;
  $('#rl').onclick=()=>openRoom(ROOM_I-1); $('#rr').onclick=()=>openRoom(ROOM_I+1);
  $('#modal').querySelectorAll('.rtabs button').forEach(b=>b.onclick=()=>openRoom(+b.dataset.i));
  $('#rf').querySelectorAll('.ritem').forEach(g=>g.addEventListener('click',()=>guessItem(R.items[+g.dataset.i],list)));
  roomLife(list,RM.id);
  $('#rr').focus();
}
document.addEventListener('keydown',e=>{ if(!$('#rf')||!$('#modal').classList.contains('on')) return; if(e.key==='ArrowLeft') openRoom(ROOM_I-1); if(e.key==='ArrowRight') openRoom(ROOM_I+1); });
/* ---------- ตัวละครใช้ชีวิตในบ้าน: เดินไปใช้เฟอร์นิเจอร์ ---------- */
const RSPOTS={
 roof:[[300,470,'sit','☀️','อาบแดดบนดาดฟ้า'],[620,480,'busy','🌻','รดน้ำต้นไม้'],[820,460,'look','🔭','ส่องดาว'],[500,530,'walk','','']], // [x,y,ท่า,ไอคอน,คำพูด] พิกัดบนภาพห้อง 1000x560 (ตำแหน่งเท้า)
 living:[[790,428,'sit','📺','นั่งดูทีวีสบายๆ'],[330,520,'sit','🍿','ดูหนังกินป๊อปคอร์น'],[578,448,'look','🐟','ให้อาหารปลาทอง'],[600,500,'busy','📖','หยิบหนังสือมาอ่าน'],[110,500,'look','🌤️','มองวิวนอกหน้าต่าง'],[630,540,'walk','','']],
 kitchen:[[635,445,'busy','🍳','ทำกับข้าวอยู่'],[792,445,'busy','🧽','ล้างจาน'],[520,450,'busy','☕','ชงกาแฟ'],[300,520,'sit','🍜','กินข้าว อร่อย!'],[700,540,'walk','','']],
 office:[[612,505,'sit','💻','ทำงานหน้าคอม'],[265,500,'busy','📚','ค้นหนังสือ'],[485,430,'look','📌','ดูโน้ตบนบอร์ด'],[880,520,'walk','','']],
 bedroom:[[770,345,'sleep','💤','ฝันดี...'],[475,445,'busy','📱','เล่นมือถือ'],[255,470,'busy','👕','เลือกชุด'],[640,530,'walk','','']],
 bath:[[350,392,'sit','🛁','แช่น้ำอุ่น ฟินมาก'],[820,445,'busy','🪥','แปรงฟัน'],[606,430,'sit','📰','นั่งอ่านข่าว...'],[480,530,'walk','','']],
 garage:[[105,480,'busy','🔧','ซ่อมของอยู่'],[520,505,'busy','🧰','ขัดรถ'],[135,500,'look','🛞','เช็กยาง'],[760,530,'walk','','']]};
let RLIFE=null;
function roomCast(list){ const key=list.map(d=>d.t).join(','); if(RLIFE&&RLIFE.key===key) return RLIFE.cast;
  const held=window.VIEW?[]:PF_HELD(), hs=held.map(t=>list.find(d=>d.t===t)).filter(Boolean), guests=list.filter(d=>!held.includes(d.t)).sort(()=>Math.random()-.5), cast={}; ROOMS.forEach(r=>cast[r.id]=[]);
  /* ตัวที่ถือมูลค่ามากสุดได้ห้องนั่งเล่น */ [...hs,...guests].forEach((d,i)=>cast[ROOMS[i%ROOMS.length].id].push(d)); RLIFE={key,cast}; return cast; }
/* หุ้นในพอร์ตจริง เรียงจากมูลค่ามากไปน้อย (ตัวที่ถือเยอะสุดได้ห้องนั่งเล่น ห้องใหญ่สุดของบ้าน) */
/* ขนาดบ้านโตตามจำนวนหุ้นที่ถือ หรือมูลค่าพอร์ต (เอาอันที่สูงกว่า) */
function houseLevel(){ if(window.VIEW){ window.HOUSE_LV=null; window.HOUSE_SIZE=null; return; } let n=0,v=0; try{ const S=PF.summary(PF.realLots(),DATA,window.PF_DATE); n=S.pos.filter(p=>p.q>1e-9).length; v=S.val; }catch(e){}
  const byN=n>=10?4:n>=6?3:n>=3?2:1, byV=v>=50000?4:v>=20000?3:v>=5000?2:1; window.HOUSE_LV=Math.max(byN,byV); window.HOUSE_SIZE=Math.min(3,window.HOUSE_LV); }
function PF_HELD(){ try{ return PF.summary(PF.realLots(),DATA,window.PF_DATE).pos.filter(p=>p.q>1e-9).sort((a,b)=>b.val-a.val).map(p=>p.t); }catch(e){ return []; } }
function roomLife(list,roomId){ const rf=$('#rf'); if(!rf) return; clearInterval(window.RL_T); const svg=rf.querySelector('svg'), spots=RSPOTS[roomId]||[], who=(roomCast(list)[roomId]||[]).slice(0,4);
  const used=new Set(), chars=who.map(d=>{ const el=document.createElement('div'); el.className='rchar'; el.innerHTML='<span class="rdo"></span><span class="rsay"></span>'+charSVG(d); rf.appendChild(el); return {d,el,spot:-1,next:0}; });
  const pos=(c,s,inst)=>{ const p=spots[s]; if(inst) c.el.style.transition='none'; const old=parseFloat(c.el.style.left)||p[0]/10; c.el.classList.toggle('flip',p[0]/10<old); c.el.style.left=p[0]/10+'%'; c.el.style.top=p[1]/5.6+'%'; if(inst){ void c.el.offsetWidth; c.el.style.transition=''; } };
  const act=c=>{ const p=spots[c.spot]; c.el.classList.remove('moving','sit','sleep','busy','look'); if(p[2]!=='walk'){ c.el.classList.add(p[2],'act'); c.el.querySelector('.rdo').textContent=p[3]; } else c.el.classList.remove('act'); };
  const choose=c=>{ const free=spots.map((_,i)=>i).filter(i=>!used.has(i)&&i!==c.spot); if(!free.length) return; used.delete(c.spot); c.spot=free[Math.floor(Math.random()*free.length)]; used.add(c.spot); };
  chars.forEach((c,i)=>{ choose(c); pos(c,c.spot,true); act(c); c.next=Date.now()+5000+Math.random()*8000;
    c.el.onclick=e=>{ e.stopPropagation(); const p=spots[c.spot], s=c.el.querySelector('.rsay'); s.textContent=(personaOf(c.d)?personaOf(c.d).role:c.d.t)+': '+(p[4]||'เดินเล่นในบ้าน'); c.el.classList.add('saying'); setTimeout(()=>c.el.classList.remove('saying'),2600); }; });
  window.RL_T=setInterval(()=>{ if(!document.body.contains(rf)){ clearInterval(window.RL_T); return; } const now=Date.now();
    chars.forEach(c=>{ if(now<c.next) return; choose(c); c.el.classList.remove('act','sit','sleep','busy','look'); c.el.classList.add('moving'); pos(c,c.spot); setTimeout(()=>act(c),2600); c.next=now+2600+6000+Math.random()*9000; }); },500); }
function guessItem(it,list){
  const ans=it.who[0], pool=list.map(d=>d.t).filter(t=>!it.who.includes(t));
  const others=[...pool].sort(()=>Math.random()-.5).slice(0,2), opts=[ans,...others].sort(()=>Math.random()-.5);
  const box=document.createElement('div'); box.className='guess';
  box.innerHTML='<h3>'+it.name+'</h3><p>ของชิ้นนี้มากับหุ้นตัวไหนนะ?</p><div>'+opts.map(t=>'<button type="button" data-t="'+t+'">'+t+'</button>').join('')+'</div><div id="gres" style="font-size:13px;margin-top:8px"></div>';
  $('#rf').querySelectorAll('.guess').forEach(e=>e.remove()); $('#rf').appendChild(box);
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{ const ok=it.who.includes(b.dataset.t); box.querySelectorAll('button').forEach(x=>{ x.disabled=true; if(it.who.includes(x.dataset.t)) x.className='ok'; else if(x===b) x.className='no'; });
    const ps=personaOf(DATA.find(d=>d.t===ans)); box.querySelector('#gres').innerHTML=(ok?'✅ ถูกต้อง! ':'❌ ไม่ใช่… ')+'ได้มาจาก <b>'+it.who.join(', ')+'</b>'+(ps?'<br><small>'+ps.desc+'</small>':'')+'<br><button type="button" id="gx">ปิด</button>';
    box.querySelector('#gx').onclick=()=>box.remove(); });
}
/* ---------- ท่าพิเศษ ---------- */
const FAM={glow:['chip','cpu','memory','wafer','server','laser','atom','bolt','bulb2','storage'],buzz:['phone','laptop','gamepad','watch','scanner','calc','code','chartup','database'],float:['cloud','chat','search'],
 spin:['compass','crypto','coin','globe','dice','casino','fan','wind','gauge'],shield:['shield','shieldplus','lock','badge'],pop:['soda','can','beer','bottle','cylinder'],
 flip:['burger','pizza','burrito','chicken','meat','candy','cereal','toy'],steam:['coffee','fuel'],zoom:['car','evplug','truck','train','cart','pin','shoe'],launch:['rocket','plane','jet'],
 vault:['vault','vaultbox','briefcase','box','cardbox','locker','handbag','mall','warehouse'],swipe:['card','paycheck','ticket'],pump:['pipe','pumpjack','drill','excavator','tractor','hammer','wrench','tools','elevator','robotarm','scale'],
 roll:['barrel','rock','gold','steel','copper'],heal:['pill','syringe','heart','bandaid','hospital','dna','microscope','flask','tooth','paw','people'],
 cast:['bell','tower','news','megaphone','play','film','cable','network','wrestle'],grow:['sprout','tree','grain','leaf','solar','drop','flame'],build:['build','building','apartment','key','map'],
 paint:['paint','lipstick','shirt','glass'],clean:['soap','bin','umbrella'],stay:['bed','ship']};
const FAM_OF={}; Object.entries(FAM).forEach(([f,a])=>a.forEach(p=>FAM_OF[p]=f));
const EMO={bell:'🔔',pipe:'💨',chip:'⚡',cpu:'⚡',memory:'💾',wafer:'✨',server:'⚡',laser:'✨',atom:'⚛️',bolt:'⚡',bulb2:'💡',storage:'💾',phone:'🔔',laptop:'💬',gamepad:'🎮',watch:'⏱️',scanner:'📦',calc:'🧮',code:'💻',chartup:'📈',database:'🗂️',
 cloud:'💧',chat:'💬',search:'🔎',compass:'📐',crypto:'₿',coin:'🪙',globe:'✈️',dice:'🎲',casino:'🎰',fan:'❄️',wind:'🍃',gauge:'📊',shield:'💥',shieldplus:'➕',lock:'🔐',badge:'⭐',
 soda:'🫧',can:'⚡',beer:'🍺',bottle:'🥃',cylinder:'🫧',burger:'🍟',pizza:'🍕',burrito:'🌶️',chicken:'🍗',meat:'🥩',candy:'🍫',cereal:'🥣',toy:'🧸',coffee:'☕',fuel:'⛽',
 car:'💨',evplug:'⚡',truck:'💨',train:'💨',cart:'🛍️',pin:'📍',shoe:'💨',rocket:'💨',plane:'☁️',jet:'💨',vault:'🪙',vaultbox:'📄',briefcase:'💵',box:'📦',cardbox:'📦',locker:'🔑',handbag:'💎',mall:'🛍️',warehouse:'📦',
 card:'💳',paycheck:'💵',ticket:'🎟️',pumpjack:'🛢️',drill:'🔩',excavator:'🪨',tractor:'🌾',hammer:'🔨',wrench:'🔧',tools:'⚙️',elevator:'⬆️',robotarm:'⚙️',scale:'⚖️',barrel:'🛢️',rock:'🪨',gold:'✨',steel:'🔩',copper:'✨',
 pill:'💊',syringe:'💉',heart:'💗',bandaid:'🩹',hospital:'➕',dna:'🧬',microscope:'🔬',flask:'🫧',tooth:'✨',paw:'🐾',people:'🤝',tower:'📶',news:'📰',megaphone:'📢',play:'🍿',film:'🎬',cable:'📶',network:'📶',wrestle:'🥊',
 sprout:'🌱',tree:'🍃',grain:'🌾',leaf:'🍃',solar:'☀️',drop:'💧',flame:'🔥',build:'🧱',building:'🏢',apartment:'🔑',key:'🔑',map:'📍',paint:'🎨',lipstick:'💄',shirt:'✨',glass:'✨',soap:'🫧',bin:'♻️',umbrella:'💧',bed:'💤',ship:'🌊'};
const MOTION={glow:'a-glow',buzz:'a-buzz',float:'a-float',spin:'a-spin',shield:'a-hop',pop:'a-buzz',flip:'a-flip',steam:'a-sway',zoom:'a-zoom',launch:'a-launch',vault:'a-hop',swipe:'a-zoom',pump:'a-pump',roll:'a-roll',heal:'a-float',cast:'a-hop',grow:'a-sway',build:'a-hop',paint:'a-spin',clean:'a-sway',stay:'a-sway'};
const DUR={launch:3000,zoom:1800,roll:2000,float:2400,glow:2200};
function pt(w,txt,dx,dy,cls,delay){ const fx=w.el.querySelector('.fx'); if(!fx) return; const e=document.createElement('span'); e.className='pt'+(cls?' '+cls:''); e.textContent=txt; e.style.setProperty('--dx',dx+'px'); e.style.setProperty('--dy',dy+'px'); e.style.setProperty('--r',(Math.random()*80-40)+'deg'); if(delay) e.style.animationDelay=delay+'ms'; fx.appendChild(e); setTimeout(()=>e.remove(),2200+(delay||0)); }
function burst(w,emo,n,mode){ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, r=40+Math.random()*40; if(mode==='up') pt(w,emo,(Math.random()*80-40),-(50+Math.random()*60),'',i*120); else if(mode==='fall') pt(w,emo,(Math.random()*90-45),0,'fall',i*150); else pt(w,emo,Math.cos(a)*r,Math.sin(a)*r-20,'',i*60); } }
function bodyAnim(w,cls,ms){ const b=w.el.querySelector('.body'); b.classList.remove(cls); void b.offsetWidth; b.classList.add(cls); w.el.classList.remove('moving'); w.wait=Math.max(w.wait,Math.round(ms/16)+20); w.busy=Math.max(w.busy||0,Date.now()+ms); setTimeout(()=>b.classList.remove(cls),ms); }
function special(w){
  const P=personaOf(w.d), prop=P?P.prop:null, f=FAM_OF[prop]||'hop', emo=EMO[prop]||'✨', ms=DUR[f]||2000;
  bodyAnim(w,MOTION[f]||'a-hop',ms); setExp(w,f==='shield'?'a':'h',ms); if(f!=='launch'&&f!=='zoom'&&f!=='roll') gesture(w,'cheer',Math.min(ms,1600));
  if(f==='shield'){ pt(w,'🦠',0,0,'bug'); setTimeout(()=>burst(w,'💥',3),900); }
  else if(f==='cast'){ const fx=w.el.querySelector('.fx'); [0,350,700].forEach(dl=>setTimeout(()=>{ const r=document.createElement('span'); r.className='ring'; fx.appendChild(r); setTimeout(()=>r.remove(),1500); },dl)); burst(w,emo,3,'up'); }
  else if(f==='swipe'){ const fx=w.el.querySelector('.fx'); setTimeout(()=>{ const t=document.createElement('span'); t.className='tagfx'; t.textContent='ติ๊ด ✓'; fx.appendChild(t); setTimeout(()=>t.remove(),1900); },900); }
  else if(f==='float'||f==='clean'&&prop==='umbrella') burst(w,emo,7,'fall');
  else if(f==='launch'||f==='zoom') burst(w,emo,5,'up');
  else if(f==='pop'){ setTimeout(()=>burst(w,emo,9,'up'),700); }
  else if(f==='steam'||f==='heal'||f==='grow'||f==='glow') burst(w,emo,6,'up');
  else burst(w,emo,7);
}
function situational(w){
  const d=w.d;
  if(d.chg!=null&&d.chg>=2){ gesture(w,'dance',2200); setExp(w,'h',2200); bodyAnim(w,'a-dance',2000); burst(w,'🎉',4); burst(w,'🎊',4,'up'); return true; }
  if(d.chg!=null&&d.chg<=-2){ gesture(w,'droop',2600); setExp(w,'s',2600); bodyAnim(w,'a-sulk',2200); burst(w,'💧',3,'fall'); return true; }
  if(d.nw&&d.nw.ts&&Date.now()/1000-d.nw.ts<172800){ const fx=w.el.querySelector('.fx'); const p=document.createElement('span'); p.className='paper'; p.textContent='📰'; fx.appendChild(p); setTimeout(()=>p.remove(),2500); gesture(w,'think',2400); setExp(w,'o',2400); bodyAnim(w,'a-sway',2400); return true; }
  if(d.tier==='S+'){ gesture(w,'cheer',2000); setExp(w,'h',2000); bodyAnim(w,'a-pose',2000); burst(w,'✨',6); return true; }
  return false;
}
function midFx(a,b,txt){ const e=document.createElement('span'); e.className='midfx'; e.textContent=txt; e.style.left=((a.x+b.x)/2+48)+'px'; e.style.top=(Math.min(a.y,b.y)-90)+'px'; world.appendChild(e); setTimeout(()=>e.remove(),1900); }
function meetFx(a,b){
  const R=relOf(a.d.t,b.d.t); if(!R) return;
  if(R.type==='f'){ [a,b].forEach(w=>{ gesture(w,'hug',1600); setExp(w,'l',1600); }); bodyAnim(a,'a-hop',1200); bodyAnim(b,'a-hop',1200); midFx(a,b,'🙌'); setTimeout(()=>midFx(a,b,'💕'),500); }
  else { [a,b].forEach(w=>{ gesture(w,'angry',1500); setExp(w,'a',1500); }); bodyAnim(a,'a-buzz',1200); bodyAnim(b,'a-buzz',1200); midFx(a,b,'⚡'); setTimeout(()=>midFx(a,b,'😤'),400); }
}
/* ---------- เมือง ---------- */
const jit=(p,r)=>({x:p[0]+(Math.random()*2-1)*r,y:p[1]+(Math.random()*.8-.4)*r*.6});
/* ชีวิตในเมือง: ทุกตัวเริ่มอยู่ในตึกบริษัทตัวเอง (ตัวในบ้านเราเริ่มจากย่านที่พัก) → ทยอยออกมาเดินไปที่ที่อยากไป → เดินเข้าตึก
   อยู่ข้างในสักพัก แล้วสลับกันออกมาเดินเล่น/ไปที่ต่อไป · จำกัดจำนวนตัวที่อยู่ข้างนอกพร้อมกันไม่ให้แน่นจอ */
const CAP=()=>VPW<600?6:12;   // ใช้ขนาดจอที่จำไว้ (อ่าน innerWidth ระหว่างเฟรม = บังคับคำนวณ layout)
const outsideN=()=>walkers.filter(w=>!w.in).length;
function setIn(w,v){ w.in=v; w.el.classList.toggle('inside',v); if(v){ w.el.querySelector('.bubble').classList.remove('on'); w.talk=0; w.el.classList.remove('moving'); } }
const near=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<1e-3;
const onRoad=(C,p)=>onV(C,p)||onH(C,p);
/* โหลดข่าวล่วงหน้า: ตัวที่อยู่ในบ้าน/ในเมืองตอนนี้ ทยอยโหลดเงียบๆ ทีละ 4 ไฟล์ตอนเครื่องว่าง */
let PRE_DONE=false;
function preloadNews(){ if(PRE_DONE||typeof loadNews!=='function') return; PRE_DONE=true; const W=getW(), q=[...new Set([...W,...walkers.map(w=>w.d.t)])];
  const run=()=>{ const batch=q.splice(0,4); if(!batch.length) return; Promise.all(batch.map(t=>loadNews(t))).then(()=>setTimeout(()=>window.requestIdleCallback?requestIdleCallback(run):run(),150)); };
  setTimeout(run,1500); }
function citySetup(){
  const W=getW();
  walkers.forEach((w,i)=>{
    w.fav=W.has(w.d.t); w.plans=placesFor(w.d,J.macro,w.fav); w.pi=0; w.said={}; w.el.style.transformOrigin='0 0'; w.lane=(Math.random()*2-1)*.3;
    w.at=(!w.fav&&HQ_AT[w.d.t]&&HQ_AT[w.d.t].open)?'hq:'+w.d.t:'home'; const P=placeOf(w.at); w.city=P.city; w.g=P.door.slice(); w.path=[]; w.mode='leave'; w.wait=0;
    setIn(w,true); w.exitAt=Date.now()+800+i*1100+Math.random()*900;
  });
  placeHotspots(); drawPortraits(); cityNav(); setTimeout(newHQ,900); preloadNews(); cityFxSetup();
}
/* ไปที่ไหน: เมืองเดียวกันเดินตามถนน · ต่างเมืองเดินไปจุดขึ้นเครื่อง แล้วบิน */
function pathTo(w,k){ const C=CITIES[w.city], B=placeOf(k), A=placeOf(w.at), start=onRoad(C,w.g)?w.g:A.road, p=[]; if(!near(start,w.g)) p.push(start);
  if(B.city!==w.city){ w.flyTo=k; return p.concat(near(start,C.gate)?[]:route(C,start,C.gate)); }
  w.flyTo=null; return p.concat(near(start,B.road)?[]:route(C,start,B.road),[B.door]); }
function exitBuilding(w){
  const P=placeOf(w.at); w.g=P.door.slice(); setIn(w,false);
  const n=Math.min(w.plans.length,3), lv=w.mode==='leave', C=CITIES[w.city];
  if(!lv && PLACES[w.at] && (Math.random()<.5||n<2)){
    const rd=P.road, along=onV(C,rd)&&!onH(C,rd)?1:0, q=rd.slice(); q[along]=clampN(q[along]+(Math.random()<.5?-1:1)*(1+Math.random()*2),along?C.RY[0]:C.RX[0],along?C.RY[C.bh]:C.RX[C.bw]);
    w.mode='stroll'; w.path=[rd,q,rd,P.door]; }
  else { if(!lv&&PLACES[w.at]) w.pi=(w.pi+1)%n; let k=w.plans[w.pi][0];
    if(k==='jog'||k==='walk'){ const own='hq:'+w.d.t, H=placeOf(own);
      if(H.city===w.city&&w.at===own){ const rd=H.road, C2=CITIES[w.city], along=onV(C2,rd)&&!onH(C2,rd)?1:0, q=rd.slice(); q[along]=clampN(q[along]+(Math.random()<.5?-1:1)*(1.5+Math.random()*2.5),along?C2.RY[0]:C2.RX[0],along?C2.RY[C2.bh]:C2.RX[C2.bw]);
        w.mode='stroll'; w.path=[rd,q,rd,H.door]; w.pi=(w.pi+1)%n; if(k==='jog') w.el.classList.add('jog'); setTimeout(()=>w.el.classList.remove('jog'),20000); const pl=w.plans.find(x=>x[0]===k); if(pl&&!w.said[k]&&talking()<2){ w.said[k]=1; setTimeout(()=>say(w,pl[1]),800); } w.wait=20; return; }
      k=own; }
    w.target=k; w.mode='go'; w.path=pathTo(w,k); }
  w.wait=20;
}
function cityMeet(b,a){ if(b.in||a.in||b.fly||a.fly||b.city!==a.city||b.mode==='enter') return false; const C=CITIES[a.city]; if(!onRoad(C,a.g)||!onRoad(C,b.g)) return false;
  b.path=route(C,b.g,a.g.slice()); b.mode='meet'; b.flyTo=null; b.wait=0; return true; }
/* เครื่องบินระหว่างเมือง */
function takeOff(w){ const A=CITIES[w.city], B=CITIES[placeOf(w.flyTo).city]; setIn(w,true); w.in=false; w.fly={t0:Date.now(),dur:2500+Math.hypot(B.gate[0]-A.gate[0],B.gate[1]-A.gate[1])*90,A:A.gate,B:B.gate};
  const el=document.createElement('div'); el.className='plane'; el.innerHTML='<svg viewBox="-40 -24 80 48" width="80" height="48"><path d="M-30 0 Q-34 -6 -24 -6 H20 Q32 -6 34 0 Q32 6 20 6 H-24 Q-34 6 -30 0Z" fill="#fff" stroke="#2b2840" stroke-width="2.5"/><path d="M-4 -5 L-14 -22 H-6 L10 -5Z M-4 5 L-14 22 H-6 L10 5Z" fill="#5fa2f5" stroke="#2b2840" stroke-width="2"/><path d="M-26 -5 L-32 -16 H-26 L-18 -5Z" fill="#e2455f" stroke="#2b2840" stroke-width="2"/><circle cx="24" cy="-1" r="3" fill="#bfe6ff"/></svg><b>'+w.d.t+'</b>'; world.appendChild(el); w.planeEl=el; }
function flyStep(w){ const F=w.fly, t=Math.min(1,(Date.now()-F.t0)/F.dur), g=[F.A[0]+(F.B[0]-F.A[0])*t,F.A[1]+(F.B[1]-F.A[1])*t], p=gridToScreen(g[0],g[1]), lift=Math.sin(Math.PI*t)*Math.min(260,F.dur/20)*p.s*2;
  const a=gridToScreen(F.A[0],F.A[1]), b=gridToScreen(F.B[0],F.B[1]), k=clampN(p.s*1.6,.35,1.3), flip=b.x<a.x?-1:1;
  setT(w.planeEl,'translate('+(p.x-40*k)+'px,'+(p.y-lift-24*k)+'px) scale('+k.toFixed(3)+')'); w.planeEl.querySelector('svg').style.transform='scaleX('+flip+')';
  if(t>=1){ w.planeEl.remove(); w.planeEl=null; w.fly=null; const k2=w.flyTo, B=placeOf(k2), C=CITIES[B.city]; w.city=B.city; w.g=C.gate.slice(); w.flyTo=null; setIn(w,false);
    w.path=(near(C.gate,B.road)?[]:route(C,C.gate,B.road)).concat([B.door]); w.mode=w.mode==='meet'?'go':w.mode; } }
function cityStep(w){
  const now=Date.now();
  if(w.fly){ flyStep(w); return; }
  if(w.in){ if(!w.sleep&&now>=w.exitAt){ if(outsideN()<CAP()) exitBuilding(w); else w.exitAt=now+2500+Math.random()*4000; } }
  else if(w.wait>0){ w.wait--; w.el.classList.remove('moving'); }
  else if(w.mode==='enter'){ if(w.talk<=0&&(w.busy||0)<=now){ setIn(w,true); w.exitAt=now+18000+Math.random()*32000; } }
  else if(w.path&&w.path.length){
    const t=w.path[0], dx=t[0]-w.g[0], dy=t[1]-w.g[1], dist=Math.hypot(dx,dy), sp=.03;
    if(dist<=sp){ w.g=t.slice(); w.path.shift(); }
    else { w.g=[w.g[0]+dx/dist*sp, w.g[1]+dy/dist*sp]; w.el.classList.add('moving'); w.el.style.setProperty('--lean',((dx-dy)>0?6:-6)+'deg'); }
    if(!w.path.length){ w.el.classList.remove('moving');
      if(w.flyTo){ if(w.talk<=0&&(w.busy||0)<=now){ takeOff(w); return; } else w.path=[w.g.slice()]; }
      else if(w.mode==='meet'){ w.mode='go'; w.path=pathTo(w,w.target||w.plans[w.pi][0]); w.wait=60; }
      else if(w.mode==='go'){ const k=w.target||w.plans[w.pi][0]; w.at=k; const pl=w.plans.find(x=>x[0]===k);
        if(pl&&!w.said[k]&&!busy(w)&&talking()<2&&Math.random()<.75){ w.said[k]=1; say(w,pl[1]); }
        w.mode='enter'; w.wait=70+Math.random()*60; }
      else { w.mode='enter'; w.wait=30; } }
  }
  const C=CITIES[w.city], off=(onV(C,w.g)&&!onH(C,w.g))?[w.lane,0]:(onH(C,w.g)&&!onV(C,w.g))?[0,w.lane]:[0,0];
  const p=gridToScreen(w.g[0]+off[0],w.g[1]+off[1]), k=clampN(p.s*1.15,.14,1.1);
  const vis=p.x>-150&&p.x<VPW+150&&p.y>-150&&p.y<VPH+250; if(vis!==w._vis){ w._vis=vis; w.el.style.visibility=vis?'':'hidden'; w.el.classList.toggle('off',!vis); }
  if(!vis){ w.x=p.x-48; w.y=p.y; return; }
  setT(w.el,'translate('+(p.x-48*k)+'px,'+(p.y-112*k)+'px) scale('+k.toFixed(3)+')');
  w.x=p.x-48; w.y=p.y; setZ(w.el,Math.round(p.y)+(w.talk>0?2000:0));
}
/* รถ: วิ่งในเมือง + รถบรรทุกบนทางหลวงระหว่างเมือง */
let CARS=[];
function roadPts(C){ const p=[]; C.RX.forEach(x=>C.RY.forEach(y=>p.push([x,y]))); return p; }
function carNext(c){ if(c.hw){ c.back=!c.back; c.path=(c.back?c.hw.slice().reverse():c.hw.slice()).slice(1); c.wait=120; return; }
  const pts=roadPts(c.C), t=pts[Math.floor(Math.random()*pts.length)]; c.path=near(t,c.g)?[]:route(c.C,c.g,t); c.wait=20+Math.random()*120; }
/* หุ้นที่เพิ่งกดดาว: ตึกใหม่งอกขึ้น + ป้ายเล็ก "แตะไปดู" (ไม่บินกล้อง/ไม่เปลี่ยนซูมเองตอนเข้าเมือง) */
function hqRise(t){ const g=document.querySelector('#citysvg .pl[data-pl="hq:'+t+'"]'); if(!g) return; const ov=typeof CT!=='undefined'&&CT.ready&&ovl();
  if(ov){ const c=g.cloneNode(true); c.removeAttribute('data-pl'); c.setAttribute('class','hqglow'); ov.appendChild(c); setTimeout(()=>c.remove(),1500); }   // เอฟเฟกต์ทับบนชั้นบาง ไม่ลบแผ่นภาพใต้ตึก (เดิมลบแล้ววาดใหม่ จุดนั้นเบลอแล้วค่อยคม = กระพริบ)
  else { g.classList.remove('hqpop'); void g.getBBox(); g.classList.add('hqpop'); } }
function hqCheer(t){ const H=HQ_AT[t]; if(!H) return; const p=gridToScreen(H.c.gx+H.c.W/2,H.c.gy+H.c.D/2), fx=document.createElement('div'); fx.className='hqfx'; fx.style.left=p.x+'px'; fx.style.top=(p.y-60)+'px'; if(typeof fx3dConfetti==='function') fx3dConfetti(p.x,p.y-60); fx.innerHTML='<b>🎉 เปิดบริษัท '+t+' แล้ว!</b>'+['✨','🎉','⭐','✨'].map((e,i)=>'<i style="--a:'+(i*90+20)+'deg">'+e+'</i>').join(''); document.body.appendChild(fx); setTimeout(()=>fx.remove(),2600); }
function hqNotify(list){ list=list.filter(t=>HQ_AT[t]); let b=$('#hqnew'); if(!list.length||map!=='city'){ if(b) b.hidden=true; return; }
  if(!b){ b=document.createElement('button'); b.type='button'; b.id='hqnew'; document.body.appendChild(b); }
  const t=list[0]; b.innerHTML='🎉 เปิดบริษัท <b>'+t+'</b> แล้ว'+(list.length>1?' <small>(+'+(list.length-1)+')</small>':'')+' · แตะไปดู ›'; b.setAttribute('aria-label','เปิดบริษัท '+t+' แล้ว แตะเพื่อไปดู'); b.hidden=false;
  clearTimeout(b._t); b._t=setTimeout(()=>{ b.hidden=true; },10000);
  b.onclick=async()=>{ clearTimeout(b._t); b.hidden=true; if(map!=='city') return; const H=HQ_AT[t]; if(!H) return; window.track&&track('hq-go');
    await flyCamTo(H.c.gx+H.c.W/2,H.c.gy+H.c.D/2,Math.max(CITY_Z,1.1)); if(map!=='city') return; hqRise(t); hqCheer(t);
    if(list.length>1) setTimeout(()=>hqNotify(list.slice(1)),2600); }; }
async function newHQ(){ if(map!=='city') return; let seen=null; try{ seen=JSON.parse(localStorage.getItem('hqSeen2')||'null'); }catch(e){}
  const act=Object.keys(HQ_AT).filter(t=>HQ_AT[t].open); try{ localStorage.setItem('hqSeen2',JSON.stringify(act)); }catch(e){}
  if(!seen) seen=act.filter(t=>!getW().has(t));   // ครั้งแรก: โชว์เฉพาะตัวที่กดดาว
  const fresh=act.filter(t=>!seen.includes(t)), W=getW();
  fresh.filter(t=>!W.has(t)).forEach(hqRise);   // ตัวท็อปใหม่: งอกขึ้นเงียบๆ (ถ้าอยู่ในจอ)
  const mine=fresh.filter(t=>W.has(t)); if(!mine.length) return;
  if(window.UIQ) await UIQ.idle(); hqNotify(mine); }
/* ปุ่มลัดไปแต่ละเมือง */
function cityNav(){ let nav=$('#citynav'); if(!nav){ nav=document.createElement('div'); nav.id='citynav'; document.body.appendChild(nav); }
  nav.innerHTML='<select aria-label="ไปที่เมือง"><option value="">📍 ไปที่เมือง…</option><option value="__all">🗺️ ดูทั้งประเทศ</option>'+[...getW()].filter(t=>HQ_AT[t]).map(t=>'<option value="hq:'+t+'">⭐ สำนักงาน '+t+' ('+CITIES[HQ_AT[t].city].n+')</option>').join('')+Object.values(CITIES).map(C=>{ const n=walkers.filter(w=>w.city===C.id).length; return '<option value="'+C.id+'">'+C.n+(n?' · '+n+' ตัว':'')+'</option>'; }).join('')+'</select>';
  nav.querySelector('select').onchange=e=>{ const v=e.target.value; if(v.startsWith('hq:')){ const H=HQ_AT[v.slice(3)]; flyCamTo(H.c.gx+H.c.W/2,H.c.gy+H.c.D/2,Math.max(CITY_Z,1.1)).then(()=>setHover(v)); } else if(v==='__all'){ CITY_Z=.3; CITY_PX=0; CITY_PY=0; positionCity(); placeLabel(); } else if(v) flyCam(v,Math.max(CITY_Z,1)); e.target.value=''; e.target.blur(); };
  nav.style.display=map==='city'?'':'none';
  setTimeout(cullAnim,300); }   // ไม่ล้าง ANIM: แคชผูกกับ SVG ตัวเดิมอยู่แล้ว (เมืองเดิม = ใช้ชั้น #fxl และแผ่นภาพเดิมต่อ)
function placeHotspots(){
  document.querySelectorAll('.hot:not(.househot),.plabel').forEach(e=>e.remove()); PL_BOX=null; HOV=null; const dp=$('#dpad'); if(dp) dp.classList.toggle('on',map==='city'); if(map!=='city') return;
  const lb=document.createElement('button'); lb.type='button'; lb.className='plabel'; lb.id='plab'; lb.onclick=()=>{ if(HOV) openPlace(HOV); }; document.body.appendChild(lb);
}
/* ตึก: ชี้แล้วขอบขาว + ป้ายชื่อ (หาตึกจากพิกัดบนแผนที่ ไม่ต้องมีปุ่มทับ) */
let PL_BOX=null, HOV=null, HOV_T=0;
function plBoxes(){ const svg=$('#citysvg'); if(!svg) return []; if(PL_BOX&&PL_BOX.svg===svg) return PL_BOX.list;
  const list=[...svg.querySelectorAll('.pl')].map(g=>{ const b=g.getBBox(); return {k:g.dataset.pl,g,x:b.x,y:b.y,w:b.width,h:b.height}; }); PL_BOX={svg,list}; return list; }
function hitPlace(cx,cy){ const f=cityFit(), mx=(cx-f.ox)/f.s, my=(cy-f.oy)/f.s; let best=null;
  plBoxes().forEach(b=>{ if(mx>=b.x-6&&mx<=b.x+b.w+6&&my>=b.y-6&&my<=b.y+b.h+6&&(!best||b.w*b.h<best.w*best.h)) best=b; }); return best?best.k:null; }
/* ชั้นวาดทับ (ใช้ตอนแผนที่แสดงเป็นแผ่นภาพ): ขอบขาวตอนชี้ตึก + ตึกเด้ง */
function ovl(){ const fx=$('#fxl'); if(!fx) return null; let s=fx.querySelector('#hovl'); if(!s){ const NS='http://www.w3.org/2000/svg'; s=document.createElementNS(NS,'svg'); s.id='hovl'; s.setAttribute('width',CW); s.setAttribute('height',CH); s.setAttribute('viewBox','0 0 '+CW+' '+CH); s.style.cssText='position:absolute;left:0;top:0;width:'+CW+'px;height:'+CH+'px;overflow:visible;pointer-events:none'; const st=document.createElementNS(NS,'style'); st.textContent='#hovl .plo *{fill:#fff!important;stroke:#fff!important;stroke-width:11px!important;stroke-linejoin:round}'; s.appendChild(st); const ctl=fx.querySelector('#ctl'); if(ctl) ctl.after(s); else fx.prepend(s); } return s; }
function setHover(k){ const lb=$('#plab'); HOV=k; document.querySelectorAll('#citysvg .plo,#hovl .plo,#hovl .plc').forEach(e=>e.remove()); const hb=k&&plBoxes().find(b=>b.k===k); if(hb){ const c=hb.g.cloneNode(true); c.removeAttribute('data-pl'); c.setAttribute('class','plo'); c.querySelectorAll('text').forEach(t=>t.remove()); const ov=typeof CT!=='undefined'&&CT.ready&&ovl();
    if(ov){ ov.appendChild(c); const c2=hb.g.cloneNode(true); c2.removeAttribute('data-pl'); c2.setAttribute('class','plc'); ov.appendChild(c2); ctFrontOf(hb.g).forEach(e=>{ const f=e.cloneNode(true); f.setAttribute('class',(f.getAttribute('class')||'')+' plc'); f.removeAttribute('data-pl'); ov.appendChild(f); }); }
    else hb.g.parentNode.insertBefore(c,hb.g); } world.classList.toggle('ptr',!!k);
  if(!lb) return; if(!k){ lb.classList.remove('on'); return; } placeLabel(); lb.classList.add('on'); }
function placeLabel(){ const lb=$('#plab'); if(!lb||!HOV) return; const b=plBoxes().find(x=>x.k===HOV); if(!b) return; const inside=walkers.filter(w=>w.in&&w.at===HOV).length; if(HOV.startsWith('lm:')){ const L2=LANDMARKS[HOV.slice(3)]; lb.textContent=L2.e+' '+L2.n; } else if(HOV.startsWith('hq:')){ const t=HOV.slice(3), w=walkers.find(x=>x.d.t===t); const zz=HQ_AT[t]?secZ(HQ_AT[t].sec):null; lb.textContent=(HQ_AT[t]&&!HQ_AT[t].open?'🟫 ที่ดินของ '+t+' · รอเปิดบริษัท (กดดาวหรือติดท็อป)':(zz?zz[0]:'🏢')+' สำนักงาน '+t+(zz?' · โซน'+HQ_AT[t].sec:'')+(w?(w.in&&w.at===HOV?' · อยู่ข้างใน':' · ออกไปข้างนอก'):'')); } else { const P=PLACES[HOV]; lb.textContent=P.e+' '+P.n+(inside?' · 👥 '+inside:''); }
  let q=cityToScreen(b.x+b.w/2,b.y), y=q.y-8; if(y<110){ q=cityToScreen(b.x+b.w/2,b.y+b.h); y=q.y+lb.offsetHeight+8; } lb.style.left=clampN(q.x,70,innerWidth-70)+'px'; lb.style.top=y+'px'; }
function openPlace(k){
  onbHit('tap');
  if(k==='univ'||k==='tutor'||(PLACES[k]&&PLACES[k].local==='lib')){ openSchool(); return; }
  if(k.startsWith('hq:')){ const d=DATA.find(x=>x.t===k.slice(3)); if(d) openP(d); return; }
  if(k.startsWith('lm:')){ const L2=LANDMARKS[k.slice(3)], LV=lmVisit(k.slice(3)); $('#modal').innerHTML='<div class="glass pop"><h2 style="margin:0 0 6px;font-size:20px">'+L2.e+' '+L2.n+'</h2><p style="font-size:13.5px;line-height:1.55;margin:0 0 10px">'+L2.d+'</p><p style="font-size:12.5px;color:var(--sv-accent);font-weight:700;margin:0 0 10px">🗺️ สมุดสะสม: เยี่ยมแล้ว '+LV.n+'/'+LV.of+' แห่ง'+(LV.fresh?' · ✨ ใหม่!':'')+'</p><div class="acts"><button class="btn alt" id="px">ปิด</button></div></div>'; $('#modal').classList.add('on'); $('#px').onclick=closeP; $('#px').focus(); return; }
  const inN=walkers.filter(w=>w.in&&w.at===k);
  const P=PLACES[k], here=walkers.filter(w=>w.plans&&w.plans.slice(0,3).some(x=>x[0]===k));
  $('#modal').innerHTML='<div class="glass pop"><h2 style="margin:0 0 4px;font-size:20px">'+P.e+' '+P.n+'</h2><p style="font-size:12px;color:var(--sv-muted);margin:0 0 10px">'+(inN.length?'อยู่ข้างในตอนนี้: <b>'+inN.map(w=>w.d.t).join(', ')+'</b><br>':'')+'ใครแวะที่นี่วันนี้ และเพราะอะไร (จากตัวเลขจริง)</p>'
   +(here.length?here.map(w=>'<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #e4e8f0;cursor:pointer" data-t="'+w.d.t+'"><div style="width:46px;height:46px;flex:none">'+charSVG(w.d)+'</div><div style="font-size:13px"><b>'+w.d.t+'</b><br>'+w.plans.find(x=>x[0]===k)[1]+'</div></div>').join(''):'<p style="font-size:13px">วันนี้ยังไม่มีใครแวะมา</p>')
   +'<div class="acts"><button class="btn alt" id="px">ปิด</button></div></div>';
  $('#modal').classList.add('on'); $('#px').onclick=closeP; $('#px').focus();
  $('#modal').querySelectorAll('[data-t]').forEach(r=>r.onclick=()=>openP(DATA.find(d=>d.t===r.dataset.t)));
}
function drawPortraits(){
  const box=$('#portraits'); if(!box) return; if(map!=='city'){ box.innerHTML=''; return; }
  const W=getW(), team=walkers.filter(w=>W.has(w.d.t)).slice(0,4);
  const ring=d=>{ const C=2*Math.PI*30; return TWSCHED.check(d).map((x,i)=>{ const v=(x.v||0)/100, c=x.ok===false?'#d8433f':'#2fa56c'; return '<circle cx="36" cy="36" r="30" fill="none" stroke="'+c+'" stroke-width="5" stroke-dasharray="'+(C/4*v-3).toFixed(1)+' '+C+'" transform="rotate('+(i*90-90)+' 36 36)" stroke-linecap="round"/>'; }).join(''); };
  box.innerHTML=team.map((w,i)=>'<button class="port" type="button" data-t="'+w.d.t+'" title="'+TWSCHED.check(w.d).map(x=>x.e+' '+x.n+' '+(x.v==null?'–':Math.round(x.v))).join(' · ')+'"><svg viewBox="0 0 72 72" class="pring"><circle cx="36" cy="36" r="30" fill="#fff" stroke="#e4e8f0" stroke-width="5"/>'+ring(w.d)+'</svg><div class="face">'+charSVG(w.d)+'</div><b>P'+(i+1)+' '+w.d.t+'</b><small>'+LIFE.map(([k,e])=>e+Math.round(w.d.life[k]||0)).join(' ')+'</small></button>').join('');
  box.querySelectorAll('.port').forEach(b=>b.onclick=()=>openP(DATA.find(d=>d.t===b.dataset.t)));
}
addEventListener('resize',()=>{ if(map==='city'){ positionCity(); PL_BOX=null; placeLabel(); } });
/* เลื่อนเมือง: กดค้างลาก (เมาส์/นิ้ว) · ปุ่มลูกศรบนคีย์บอร์ด · ปุ่มลูกศรบนจอ */
function panCity(dx,dy){ flyCancel(); CITY_PX+=dx; CITY_PY+=dy; cityPan(); positionCity(); placeLabel(); }
(function(){ let sx=null, sy=0, px=0, py=0, moved=false, ptype='mouse';
  world.addEventListener('pointerdown',e=>{ ptype=e.pointerType; if(map!=='city'||e.button>0) return; flyCancel(); sx=e.clientX; sy=e.clientY; px=CITY_PX; py=CITY_PY; moved=false; });
  addEventListener('pointermove',e=>{
    if(sx!=null&&window.__PINCH){ sx=null; moved=true; }
    if(sx!=null){ const dx=e.clientX-sx, dy=e.clientY-sy; if(!moved&&Math.hypot(dx,dy)>6){ moved=true; world.classList.add('grabbing'); }
      if(moved){ CITY_PX=px+dx; CITY_PY=py+dy; cityPan(); positionCity(); placeLabel(); return; } }
    if(map==='city'&&e.pointerType==='mouse'&&!$('#modal').classList.contains('on')){ const k=(e.target===world||e.target.closest&&e.target.closest('#world'))?hitPlace(e.clientX,e.clientY):null; if(k!==HOV) setHover(k); } });
  addEventListener('pointerup',()=>{ sx=null; world.classList.remove('grabbing'); });
  world.addEventListener('click',e=>{ if(moved){ e.stopPropagation(); e.preventDefault(); moved=false; return; }
    if(map!=='city'||e.target!==world) return; const k=hitPlace(e.clientX,e.clientY);
    if(!k){ setHover(null); return; }
    if(ptype==='mouse'||HOV===k){ openPlace(k); return; }
    setHover(k); clearTimeout(HOV_T); HOV_T=setTimeout(()=>{ if(HOV===k) setHover(null); },3500); },true);
  world.addEventListener('pointerleave',e=>{ if(e.pointerType==='mouse'&&sx==null&&HOV) setHover(null); });
  world.style.touchAction='none'; world.classList.add('grab');
  const held=new Set(), V={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
  const loop=()=>{ if(!held.size) return; let dx=0,dy=0; held.forEach(k=>{ dx+=V[k][0]; dy+=V[k][1]; }); panCity(dx*14,dy*14); requestAnimationFrame(loop); };
  const press=k=>{ if(held.has(k)) return; held.add(k); if(held.size===1) requestAnimationFrame(loop); };
  document.addEventListener('keydown',e=>{ if(map!=='city'||!V[e.key]||$('#modal').classList.contains('on')) return; e.preventDefault(); press(e.key); });
  document.addEventListener('keyup',e=>held.delete(e.key));
  addEventListener('blur',()=>held.clear());
  const dp=document.createElement('div'); dp.className='dpad'; dp.id='dpad'; dp.setAttribute('aria-label','เลื่อนแผนที่');
  [['u','▲','ArrowUp','ขึ้น'],['l','◀','ArrowLeft','ซ้าย'],['r','▶','ArrowRight','ขวา'],['d','▼','ArrowDown','ลง']].forEach(([c,t,k,n])=>{ const b=document.createElement('button'); b.type='button'; b.className=c; b.textContent=t; b.setAttribute('aria-label','เลื่อน'+n);
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); press(k); }); ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>held.delete(k))); dp.appendChild(b); });
  { const hb=document.createElement('button'); hb.type='button'; hb.className='zh'; hb.id='heatFab'; hb.textContent='🌡️'; hb.title='สีวันนี้: ระบายตึกตาม % วันนี้'; hb.setAttribute('aria-label','สีวันนี้บนแผนที่'); hb.setAttribute('aria-pressed',!!window.HEAT_ON); hb.onclick=()=>heatToggle(); dp.appendChild(hb); }
  { const sb=document.createElement('button'); sb.type='button'; sb.className='zs'; sb.id='searchFab'; sb.textContent='🔍'; sb.title='ค้นหาหุ้น / ไปที่เมือง'; sb.setAttribute('aria-label','ค้นหาหุ้นหรือไปที่เมือง'); sb.onclick=()=>openSearch(); dp.appendChild(sb); }
  [['zi','＋',1.2,'ซูมเข้า'],['zo','－',1/1.2,'ซูมออก']].forEach(([c,t,f,n])=>{ const b=document.createElement('button'); b.type='button'; b.className=c; b.textContent=t; b.setAttribute('aria-label',n); b.onclick=()=>{ zoomCity(f,innerWidth/2,innerHeight/2); placeLabel(); }; dp.appendChild(b); });
  document.body.appendChild(dp);
  world.addEventListener('wheel',e=>{ if(map!=='city') return; e.preventDefault(); zoomCity(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY); placeLabel(); },{passive:false}); })();
/* 🤏 สองนิ้วถ่าง/หุบ = ซูม (แทนปุ่ม ＋/－ บนมือถือ) */
(function(){ const P=new Map(); let d0=0;
  const two=()=>{ const [a,b]=[...P.values()]; return [Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]; };
  world.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch'||map!=='city') return; P.set(e.pointerId,[e.clientX,e.clientY]); if(P.size===2){ d0=two()[0]; window.__PINCH=true; } });
  let raf=0;   // ซูมไม่เกินเฟรมละครั้ง (นิ้วส่งตำแหน่งถี่กว่าจอวาด)
  addEventListener('pointermove',e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId,[e.clientX,e.clientY]); if(P.size<2||!d0||raf) return;
    raf=requestAnimationFrame(()=>{ raf=0; if(P.size<2||!d0) return; const [d,cx,cy]=two(), f=d/d0; if(Math.abs(f-1)>.02){ zoomCity(f,cx,cy); placeLabel(); d0=d; } }); });
  const up=e=>{ P.delete(e.pointerId); if(P.size<2){ d0=0; if(!P.size) setTimeout(()=>{ window.__PINCH=false; },60); } };
  addEventListener('pointerup',up); addEventListener('pointercancel',up); })();
/* ---------- maps ---------- */
/* ===== 5 วินาทีแรก: ฟองคำพูดของหุ้นเด่นวันนี้ 1 ตัว (แตะ = เปิดการ์ด) + ปุ่ม Wrapped · วางใต้แถบตลาด ไม่บังกลางฉาก ===== */
function heroPick(){ const big=DATA.filter(d=>d.chg!=null&&d.mc).sort((a,b)=>b.mc-a.mc).slice(0,120); return big.sort((a,b)=>Math.abs(b.chg)-Math.abs(a.chg))[0]||null; }
function heroLine(d){ try{ const rv=typeof relsFor==='function'?relsFor(d.t).filter(r=>r.type==='r').map(r=>DATA.find(x=>x.t===r.other)).filter(Boolean)[0]:null;
    if(rv){ const b=banter(d,rv); if(b&&b[0]&&!/\d{3,}/.test(b[0])) return '<i class="hto">ถึง '+rv.t+':</i> '+b[0].replace(/^[⚔️🤝]+\s*/u,''); } }catch(e){}
  return moodLine(d); }
function heroStart(){ if(window.VIEW||document.getElementById('svhero')) return; const d=heroPick(), today=new Date().toISOString().slice(0,10), H=LSget('hero',{});
  const showWrap=typeof wrapSeason==='function'&&wrapSeason()&&!LSget('wrapSeen',0)&&!(d&&H.d!==today), showBub=d&&H.d!==today;   // ทีละใบ ไม่ซ้อนกันบังเมือง
  if(!showWrap&&!showBub) return;
  const P0=d&&personaOf(d), fresh=!localStorage.getItem('coach')&&!localStorage.getItem('tour1');
  const el=document.createElement('div'); el.id='svhero'; el.hidden=map!=='city';
  el.innerHTML=(showBub?'<div class="hrow"><button type="button" class="hbub" id="hbub" aria-label="เปิดการ์ด '+d.t+'"><span class="hav">'+charSVG(d)+'</span><span class="htx"><b>'+(P0?P0.role:d.t)+' <em class="'+(d.chg>=0?'up':'dn')+'">'+(d.chg>=0?'+':'')+d.chg.toFixed(1)+'%</em></b><span>'+heroLine(d)+'</span>'+(fresh?'<small>แตะเพื่อทำความรู้จัก ›</small>':'')+'</span></button><button type="button" class="hx" id="hbx" aria-label="ซ่อนฟองคำพูด">✕</button></div>':'')
    +(showWrap?'<button type="button" class="hwrap" id="hwrap">🎁 <b>Wrapped '+WRAP_Y+'</b> สรุปปีของคุณ ›</button>':'');
  document.body.appendChild(el);
  const done=()=>{ LSset('hero',{d:today}); const r=el.querySelector('.hrow'); if(r) r.remove(); if(!el.children.length) el.remove(); };
  const b=el.querySelector('#hbub'); if(b) b.onclick=()=>{ window.track&&track('hero-open'); done(); openP(d); };
  const x=el.querySelector('#hbx'); if(x) x.onclick=done;
  const w=el.querySelector('#hwrap'); if(w) w.onclick=()=>{ window.track&&track('hero-wrap'); w.remove(); if(!el.children.length) el.remove(); openWrapped(); }; }
/* ฉากแยก 2 กล่องใน #scene: เมือง (SVG + #fxl + แผ่นภาพ) กับ บ้าน/หอเกียรติยศ
   สลับหน้าแล้วกลับมาเมือง ใช้ของเดิม ไม่ต้องวาดแผนที่และแผ่นภาพใหม่ (สร้างใหม่เฉพาะเมื่อหน้าตาเมืองเปลี่ยนจริง) */
function sceneBox(k){ let c=document.getElementById('sc-'+k); if(!c){ c=document.createElement('div'); c.id='sc-'+k; c.className='scbox'; $('#scene').appendChild(c); } return c; }
function cityKey(list,W){ return list.map(d=>d.t).join(',')+'|'+[...W].sort().join(',')+'|'+[...(window.CITY_OPEN||[])].sort().join(',')+'|'+(window.VIEW?window.VIEW.uid:'')+'|'+NIGHT_C; }
const TW_ON=!!(window.TOWER&&window.TWART)&&!/[?&]oldhome=1/.test(location.search);
/* ตึกของฉัน: ลูกบ้านเรียงจากถือมากไปน้อย พร้อม % ในพอร์ต · ยังไม่ถือหุ้น = ตึกตัวอย่าง (หุ้นติดดาวก่อน แล้วเติมด้วยบริษัทมูลค่าตลาดใหญ่สุดของแต่ละกลุ่ม) */
function addStock(o){ if(!window.QADD) { location.href='portfolio.html'+(o&&o.t?'?add='+encodeURIComponent(o.t):''); return; } window.track&&track('qadd-open'); const m=((J.macro||{}).num||{}).thb;
  QADD.open(Object.assign({data:DATA,rate:m&&m.v>0?m.v:0,box:$('#modal'),close:closeP,star:getW(),done:(d,s,q,side,gone)=>{ window.track&&track('qadd-'+(side||'b')); LSset('twOwn',1); onbHit('house'); if(typeof sfx==='function') sfx('pop'); setTimeout(()=>{ if(map!=='home') show('home'); const was=o&&o.had; towerShow(sceneBox('other'),side==='s'||was?null:d.t); xToast(side==='s'?(gone?'👋 ขาย '+d.t+' หมดแล้ว ย้ายออกจากตึก':'🔻 ขาย '+d.t+' แล้ว'):was?'🟢 ซื้อ '+d.t+' เพิ่มแล้ว':'🔑 '+d.t+' ย้ายเข้าตึกแล้ว'+(s?' (เงินปลอม)':'')); },260); }},o||{})); }
window.addStock=addStock;
function ownTower(){ try{ return !!(window.SB_USER||LSget('twOwn',0)||localStorage.getItem('sb-wccklznlpjrnrwlcmhoh-auth-token')); }catch(e){ return false; } }
/* 🪪 การ์ดชีวิต และ 🚪 เข้าไปดูข้างในที่ที่ลูกบ้านไป (ทั้งหมดอยู่ในโหมดตึก) */
function lifeCard(t,l){ window.track&&track('tower-life'); TWLIFE.openLife({t,list:l,box:$('#modal'),show:()=>$('#modal').classList.add('on'),close:closeP,follow:x=>followTo(x,l),stock:openP}); }
function followTo(t,l){ const o=TWSCHED.at(l,t); if(!o){ lifeCard(t,l); return; } window.track&&track('tower-place'); svLoad('placeview.js').then(()=>{ const ids=TWSCHED.inside(l,o.k), mine=ids.map(x=>l.find(d=>d.t===x)).filter(Boolean), pool=DATA.filter(d=>d.pw!=null&&!l.includes(d)).sort((a,b)=>(b.mc||0)-(a.mc||0)).slice(0,40), R=TWSCHED.rng(TWSCHED.hash(o.k+TODAY+Math.floor(o.a))), extra=[]; while(extra.length<6&&pool.length) extra.push(pool.splice(Math.floor(R()*pool.length),1)[0]);
  PLACEVIEW.open({k:o.k,mine,extra:extra.slice(0,Math.max(1,5-mine.length)),until:TWSCHED.why(l.find(d=>d.t===t)).till,box:$('#modal'),show:()=>$('#modal').classList.add('on'),close:closeP,life:x=>lifeCard(x,l)}); },()=>xToast('โหลดสถานที่ไม่สำเร็จ ลองอีกครั้ง')); }
function towerShow(box,arrive){ const BY={}; DATA.forEach(d=>BY[d.t]=d); let ts=[], w=null, day=null, demo=false, sim=false; const star=window.VIEW?[]:[...getW()].map(t=>BY[t]).filter(Boolean);
  if(window.VIEW) ts=window.VIEW.w.map(t=>BY[t]).filter(Boolean);
  else { try{ const S=PF.summary(PF.realLots(),DATA,window.PF_DATE), P=S.pos.filter(p=>p.q>1e-9&&BY[p.t]).sort((a,b)=>b.val-a.val); ts=P.map(p=>BY[p.t]); if(S.val>0){ w={}; P.forEach(p=>w[p.t]=p.w); day=S.dayPct; } }catch(e){}
    if(!ts.length){ try{ const P=PF.load().ports.find(p=>p.sim); if(P&&P.lots.length){ const S=PF.summary(P.lots,DATA,window.PF_DATE), L=S.pos.filter(p=>p.q>1e-9&&BY[p.t]).sort((a,b)=>b.val-a.val); if(L.length){ sim=true; ts=L.map(p=>BY[p.t]); w={}; L.forEach(p=>w[p.t]=p.w); day=S.dayPct; } } }catch(e){} }   // ยังไม่มีหุ้นจริงแต่มีพอร์ตซ้อม: ตึกเงินปลอม
    /* ตึกตัวอย่าง: เฉพาะคนที่เพิ่งเข้าและยังไม่ล็อกอิน · ล็อกอินแล้ว/เคยเพิ่มหุ้น/กดล้างตัวอย่าง = ตึกว่างของตัวเอง */
    if(!ts.length&&!ownTower()){ demo=true; const sec=new Set(); [...DATA].filter(d=>d.mc!=null).sort((a,b)=>b.mc-a.mc).forEach(d=>{ if(ts.length<7&&!sec.has(d.sec)){ sec.add(d.sec); ts.push(d); } }); } }
  window.TW_DEMO=demo; window.TW_SIM=sim; { const k=ts.map(d=>d.t).join(); if(window.TW_KEY!==k){ window.TW_KEY=k; window.TW_LIST=ts.slice(0,30); SOC_CACHE=null; STORY_CACHE=null; } } TOWER.render(box,ts.slice(0,30),star.filter(d=>!ts.includes(d)),{open:openP,owner:window.VIEW?window.VIEW.name:'',w,day,demo,sim,arrive,deco:window.TWSHOP?(window.VIEW?TWSHOP.norm(window.VIEW.deco):TWSHOP.load()):null,rent:window.TWSHOP&&!window.VIEW&&!demo?TWSHOP.rentDue(ts.length):0,collect:()=>{ const v=TWSHOP.rentTake(ts.length); if(v){ window.track&&track('rent'); COIN.add(v,'ค่าเช่าวันนี้'); hudPill(); weekHit('rent'); } },clear:()=>{ LSset('twOwn',1); towerShow(box); },add:window.VIEW?null:addStock,life:window.TWLIFE&&window.TWSCHED?(t,l)=>lifeCard(t,l):null,follow:(t,l)=>followTo(t,l),diary:window.VIEW||!window.TWLIFE?null:l=>{ LSset('twDia',TODAY); const i=document.querySelector('.tw-dia i'); if(i) i.remove(); window.track&&track('tower-diary'); TWLIFE.openDiary({list:l,box:$('#modal'),show:()=>$('#modal').classList.add('on'),close:closeP}); },diaryNew:LSget('twDia','')!==TODAY,share:window.VIEW||demo||!window.TWSHARE?null:l=>TWSHARE.open({list:l,sim,day,deco:TWSHOP.load().on,box:$('#modal'),show:()=>$('#modal').classList.add('on'),close:closeP}),again:()=>{ if(map==='home') towerShow(box); }}); }
function show(m){ { const hz=document.getElementById('svhero'); if(hz) hz.hidden=m!=='city'; } if(window.TOWER) TOWER.stop();
  map=m; if(typeof sndScene==='function') sndScene(m); document.querySelectorAll('.maps button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m)); { const mp=$('#mornPill'); if(mp&&m!=='home') mp.remove(); }
  $('#emptyBox').innerHTML='';
  let list;
  if(m==='city'){
    const W=getW(), fav=DATA.filter(d=>W.has(d.t)), lim=innerWidth<600?14:26;
    list=[...fav.sort((a,b)=>(b.pw||0)-(a.pw||0)), ...DATA.filter(d=>!W.has(d.t)&&d.pw!=null).sort((a,b)=>b.pw-a.pw)].slice(0,lim);
    window.CITY_OPEN=new Set([...DATA.filter(d=>d.tier==='S+').map(d=>d.t),...W,...(window.VIEW?[]:PF_HELD()),...newsHot().map(d=>d.t)]);   // + บริษัทที่เป็นข่าวแรงวันนี้ โผล่ชั่วคราว   // ตึกโผล่เฉพาะ S+ / ติดดาว / ถือในพอร์ต ที่เหลือเป็นสวนหรือที่โล่ง
    const cb=sceneBox('city'), ob=sceneBox('other'), ck=cityKey(list,W);
    ob.hidden=true; ob.innerHTML=''; cb.hidden=false;
    if(cb._key!==ck||!document.getElementById('citysvg')){ cb.innerHTML=cityScene(list,W,DATA,J.macro); cb._key=ck; }
    else if(typeof ctResume==='function') ctResume();   // เมืองเดิม: ใช้แผ่นภาพที่เก็บไว้
    positionCity(); $('#scene').style.background=NIGHT_C?'linear-gradient(#16224a 0 35%,#3d6f53 35%)':'linear-gradient(#9bd8ff 0 35%,#8fd77c 35%)';
    $('#mtitle').textContent='🏙️ '+cityName()+' ✏️'; $('#msub').textContent='หุ้นที่คุณกด ⭐ ('+fav.length+') + ตัวท็อปของวัน · แต่ละตัวไปไหนขึ้นกับตัวเลขจริง · ชี้/แตะตึกเพื่อดูชื่อ · กดค้างลาก หรือปุ่มลูกศร เพื่อเลื่อนเมือง';
  } else if(m==='home'){
    houseLevel(); const W=window.VIEW?new Set(window.VIEW.w):new Set(PF_HELD()); list=DATA.filter(d=>W.has(d.t)).sort((a,b)=>(b.pw||0)-(a.pw||0)).slice(0,innerWidth<600?15:40);
    sceneBox('city').hidden=true; const ob=sceneBox('other'); ob.hidden=false;
    // 🏢 ตึกผ่าครึ่ง (tower.js) แทนบ้านแบบเดิม · ?oldhome=1 = กลับไปใช้บ้านแบบเดิม
    if(TW_ON) towerShow(ob); else ob.innerHTML=homeScene(list);
    $('#mtitle').textContent=window.VIEW?'🏢 ตึกของ '+window.VIEW.name:'🏢 ตึกของฉัน'; $('#msub').textContent=(TW_ON?'ลูกบ้านคือหุ้นที่ถือจริง · ถือมากห้องยิ่งใหญ่':list.length?'🔑 ลูกบ้าน '+list.length+' ตัว (หุ้นที่ถือจริง) · บ้านโตตามจำนวนหุ้นและมูลค่าพอร์ต · ':'')+(!TW_ON&&HOME_STYLE?HOME_STYLE.label+(HOME_STYLE.n?' · มีของแปลกๆ '+HOME_STYLE.n+' ชิ้นโผล่มาในบ้าน มาจากหุ้นตัวไหนนะ 🤔':''):'')+(NIGHT?' · กลางคืนแล้ว บางตัวหลับ 💤':'');
    if(!list.length&&(window.VIEW||!TW_ON)) $('#emptyBox').innerHTML=window.VIEW?'<div class="glass empty"><h2>บ้านของเพื่อนยังว่าง 🏚️</h2><p>เพื่อนยังไม่ได้จดหุ้นที่ซื้อในพอร์ตของฉัน</p></div>':'<div class="glass empty"><h2>บ้านยังว่างอยู่ 🏚️</h2><p>ลูกบ้านคือหุ้นที่คุณ<b>ซื้อจริง</b> · จดไว้ใน 📒 พอร์ตของฉัน แล้วหุ้นตัวนั้นจะได้กุญแจ 🔑 ย้ายเข้ามา<br>ยิ่งมีหุ้นหลายตัวหรือมูลค่าพอร์ตสูงขึ้น บ้านจะยิ่งใหญ่และสวยขึ้น</p><a class="btn" href="portfolio.html">📒 จดหุ้นที่ซื้อ</a> <a class="btn alt" href="portfolio.html?doll=1" id="tryDoll">🎮 ยังไม่ได้ซื้อ? ลองพอร์ตซ้อม (เงินปลอม) ก่อน</a></div>';
  } else {
    list=DATA.filter(d=>d.tier==='S+').sort((a,b)=>b.pw-a.pw).slice(0,innerWidth<600?12:30);
    sceneBox('city').hidden=true; const ob=sceneBox('other'); ob.hidden=false; ob.innerHTML=hallScene();
    $('#mtitle').textContent='👑 หอเกียรติยศ'; $('#msub').textContent='ตัวท็อปเทียร์ S+ ของวันนี้ ('+list.length+' ตัว) · เปลี่ยนตามข้อมูลทุกวัน';
  }
  { const it=macroBannerItems(J.macro); $('#foot').innerHTML=it.length?'<button type="button" class="mbar mini" id="mbarBtn" aria-label="ดูภาพรวมตลาดทั้งหมด">'+it.slice(0,3).map(x=>'<span><b>'+x.lab+'</b> <i class="'+(x.v>=0?'up':'dn')+'">'+x.txt+'</i></span>').join('')+'<em>ทั้งหมด ›</em></button>':''; $('#foot').insertAdjacentHTML('beforeend','<button type="button" class="mbar mini heatb" id="heatBtn" aria-pressed="'+window.HEAT_ON+'" title="ระบายสีตึกตาม % วันนี้">🌡️ สีวันนี้</button>'); const hb2=$('#heatBtn'); if(hb2) hb2.onclick=heatToggle; const mb=$('#mbarBtn'); if(mb) mb.onclick=()=>menuAct('market'); }
  spawn(document.documentElement.classList.contains('tower-on')?[]:list);
  if(window.YEDIT&&m!=='home'){ window.YEDIT=false; document.body.classList.remove('yedit'); yardBar(); }
  $('#roomBtn').hidden=true; $('#mornBtn').hidden=true; houseHotspot(m); yardBtnUpd(); if(window.YEDIT) yardBind();
  if(m==='home') setTimeout(maybeMorning,700);
  preloadNews();
  if(m==='city') citySetup(); else { if(typeof ctSuspend==='function') ctSuspend(); cityFxHide(); { const hn=$('#hqnew'); if(hn) hn.hidden=true; } document.querySelectorAll('.hot:not(.househot),.plabel').forEach(e=>e.remove()); HOV=null; const dp=$('#dpad'); if(dp) dp.classList.remove('on'); const cn=$('#citynav'); if(cn) cn.style.display='none'; walkers.forEach(w=>{ if(w.planeEl) w.planeEl.remove(); }); drawPortraits(); }
  buildDeck(); applySky();
  setTimeout(morningRound,800);
  try{ history.replaceState(null,'','#'+m); }catch(e){}
}
document.querySelectorAll('.maps button').forEach(b=>b.onclick=()=>{ const m=b.dataset.m; if(m===map) return; if(!(typeof fx3dClouds==='function'&&fx3dClouds(()=>show(m),{night:NIGHT}))) show(m); });

/* ---------- popup ---------- */
const STATS=[['mom','⚔️','ATK โมเมนตัม','#ff6b6b'],['gro','⚡','SPD การเติบโต','#ffb020'],['qua','🛡️','DEF คุณภาพ','#5fa2f5'],['val','💎','VAL ความคุ้มค่า','#1aa39a']];
/* ---------- ภาษาคนทั่วไป (ข้อมูลจริงเหมือนเดิม แค่เล่าแบบง่าย) ---------- */
const WHY_EASY={univ:'รายได้บริษัทโตเร็ว เลยไปเรียนต่อ 🎓',tutor:'รายได้บริษัทลดลง ต้องไปเรียนพิเศษ 📚',hospital:'ธุรกิจไม่ค่อยแข็งแรง ไปหาหมอ 🏥',bank:'บริษัทมีเงินเหลือเยอะ ไปฝากธนาคาร 💰',loan:'บริษัทมีหนี้เยอะ ต้องไปคุยเรื่องเงินกู้ 💸',
 icecream:'ราคาหุ้นตก เลยเศร้า ไปกินไอติมทำใจ 🍦',party:'ราคาหุ้นพุ่ง! ไปฉลอง 🎉',news:'มีข่าวใหญ่ ไปให้สัมภาษณ์ 🎤',exchange:'ไปประกาศผลประกอบการ 📊',fed:'ไปฟังข่าวเรื่องดอกเบี้ย 🏛️',
 jog:'ธุรกิจแข็งแรง ออกไปวิ่ง 💪',walk:'เดินเล่นแถวบริษัท 🚶',home:'กลับบ้านคุณ 🏡'};
const whyEasy=(k,why)=>(PLACES[k]&&PLACES[k].local==='branch'&&why&&why.includes('เงินกู้')?'บริษัทมีหนี้เยอะ แวะคุยเรื่องเงินกู้ที่ธนาคาร 💸':'')||WHY_EASY[k]||(PLACES[k]&&PLACES[k].local?({cafe:'ราคาหุ้นตก เลยแวะคาเฟ่ใกล้ๆ ทำใจ ☕',fun:'ราคาหุ้นขึ้น! ไปฉลองในเมือง '+PLACES[k].e,clinic:'ธุรกิจไม่ค่อยแข็งแรง ไปหาหมอที่คลินิก 🩺',lib:'รายได้บริษัทลดลง ไปนั่งอ่านหนังสือ 📚',branch:'บริษัทมีเงินเหลือ ไปฝากธนาคาร 🏦'})[PLACES[k].local]:'')||(k&&k.startsWith('hq:')?'ไปทำงานที่บริษัทตัวเอง 💼':'');
const LEVEL=v=>v==null?'ไม่มีข้อมูล':v>=80?'ดีมาก':v>=60?'ดี':v>=40?'ปานกลาง':v>=20?'ค่อนข้างแย่':'แย่';
const EASY_BAR={cash:'บริษัทมีเงินเหลือเก็บแค่ไหน',health:'ธุรกิจทำกำไรได้ดีแค่ไหน',edu:'บริษัทกำลังโตแค่ไหน',happy:'ช่วงนี้ราคาหุ้นขึ้นหรือลง'};
function easyBars(d){ return LIFE.map(([k,e,n,c])=>{ const v=d.life&&d.life[k];
  return '<div style="display:grid;grid-template-columns:22px 1fr auto;align-items:center;gap:6px;margin:5px 0"><span style="font-size:17px">'+e+'</span><div><div style="display:flex;justify-content:space-between;font-size:12.5px"><b>'+n+'</b><span style="color:var(--sv-muted)">'+LEVEL(v)+'</span></div><div style="height:7px;background:#e8ecf2;border-radius:9px;overflow:hidden;margin:2px 0"><i style="display:block;height:100%;width:'+(v==null?0:v)+'%;background:'+c+'"></i></div><div style="font-size:11px;color:#7a8396">'+EASY_BAR[k]+'</div></div></div>'; }).join(''); }
function moodLine(d){ if(d.chg==null) return ''; const a=Math.abs(d.chg).toFixed(1);
  return d.chg>=3?'🚀 เมื่อวานราคาหุ้นพุ่งขึ้น '+a+'% ดีใจสุดๆ':d.chg>=.5?'🙂 เมื่อวานราคาหุ้นขึ้น '+a+'%':d.chg>-.5?'😐 เมื่อวานราคาหุ้นแทบไม่เปลี่ยน':d.chg>-3?'😕 เมื่อวานราคาหุ้นลง '+a+'%':'😭 เมื่อวานราคาหุ้นร่วงหนัก '+a+'%'; }
function openP(d){ feedData();
  onbHit('tap'); viewHit(d.t);
  questHit('top',d); questHit('low',d);
  const th=TH[d.sec]||TH.all, inHome=getW().has(d.t), P0=personaOf(d), w=walkers.find(x=>x.d.t===d.t);
  const plan=w&&w.plans&&map==='city'?w.plans.slice(0,2).map(x=>whyEasy(x[0],x[1])).filter(Boolean):[];
  $('#modal').innerHTML='<div class="glass pop pcard">'
   /* ชั้น 1: ภาพรวม (เห็นทันที) */
   +'<div class="phead"><div class="por">'+charSVG(d)+'</div><div class="pid"><div class="prole">'+(P0?P0.role:d.t)+'</div>'
   +'<div class="psub">'+d.n+' ('+d.t+') · '+th.e+' '+d.sec+'</div>'
   +'<div class="ppx"><b>$'+d.px.toFixed(2)+'</b>'+(d.chg==null?'':'<span class="pchg '+(d.chg>=0?'up':'dn')+'">'+(d.chg>=0?'▲ +':'▼ ')+d.chg.toFixed(2)+'%</span>')+'</div></div></div>'
   +'<div class="pmood" style="font-size:14px;line-height:1.55;border-radius:12px;padding:9px 12px;margin:0 0 8px;background:'+(d.chg==null?'var(--sv-bg)':d.chg>=0?'var(--sv-up-bg)':'var(--sv-dn-bg)')+'">'+moodLine(d)+'</div>'
   +(P0?'<div style="font-size:14px;line-height:1.55;background:var(--sv-accent-2);border-radius:12px;padding:9px 12px;margin:0 0 8px">🏢 <b>ทำธุรกิจอะไร:</b> '+P0.desc+'</div>':'')
   +(plan.length?'<div style="font-size:13.5px;line-height:1.6;background:var(--sv-bg);border-radius:12px;padding:9px 12px;margin:0 0 8px"><b>📍 วันนี้ทำอะไร</b><br>'+plan.join('<br>')+'</div>':'')
   +(()=>{ const h=window.VIEW?null:PF.held(d.t); if(!h) return ''; const g=h.q*d.px-h.cost, gp=h.cost?g/h.cost*100:0; return '<div style="font-size:13.5px;line-height:1.55;border-radius:12px;padding:9px 12px;margin:8px 0 0;background:var(--sv-accent-2)">🔑 <b>ลูกบ้านของคุณ</b> · ถือ '+(+h.q.toFixed(4))+' หุ้น ทุนเฉลี่ย $'+h.avg.toFixed(2)+' · ตอนนี้ <b style="color:'+(g>=0?'#15965a':'#d23b4a')+'">'+(gp>=0?'+':'')+gp.toFixed(2)+'%</b><br>'+(gp>=10?'“ขอบคุณที่เชื่อใจกันนะ!” 🥰':gp>=0?'“จะพยายามต่อไป!” 💪':'“ขอโทษที่ทำให้ติดลบ จะสู้ใหม่” 🥲')+'</div>'; })()
   /* ชั้น 2: สายจริงจัง (พับไว้ แตะเปิดได้ใน 1 ครั้ง) */
   +'<div class="pdeep">'
   +'<details class="pdx"><summary>💪 สุขภาพของบริษัท <small>รายได้ กำไร หนี้ แบบเข้าใจง่าย</small></summary>'+(window.TWSCHED?TWSCHED.bars(d):easyBars(d))+'</details>'
   +'<details class="pdx" id="plv"><summary>⚖️ ตาชั่งกราฟ · 🛡️ ด่านรับ · แผนเก็บกำไร <small>สายกราฟ · เส้น 200 วัน · หุ้นประเภทไหน</small></summary><div id="plvb" style="font-size:12px;opacity:.7">กำลังโหลด…</div></details>'
   +'<details class="pdx" id="pdia"><summary>📔 ราคา 7 วันที่ผ่านมา</summary><div id="pdiab" style="font-size:12px;opacity:.7">กำลังเปิดไดอารี่…</div></details>'
   +'<details class="pdx"><summary>📊 ดูข้อมูลแบบนักลงทุน</summary>'
   +'<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--sv-muted);margin:8px 0"><span>'+(d.pwRank?'อันดับ #'+d.pwRank+' จาก '+P.PWN:'')+'</span><span>PWR '+n0(d.pw)+' <span class="tb t'+TCLS(d.tier)+'">'+d.tier+'</span></span></div>'
   +(w&&w.plans&&map==='city'?'<div style="font-size:12px;line-height:1.6;margin:0 0 8px">'+w.plans.slice(0,3).map(x=>plName(x[0])+' — '+x[1]).join('<br>')+'</div>':'')
   +'<div style="font-size:13.5px;line-height:1.7">'+LIFE_WHY.health(d)+'<br>'+'หนี้/ทุน '+(d.de==null?'—':d.de.toFixed(2)+' เท่า')+' · '+LIFE_WHY.edu(d)+'<br>'+LIFE_WHY.happy(d)+'</div>'
   +'<div style="display:flex;justify-content:space-between;margin-top:8px;font-size:15px"><span>$'+d.px.toFixed(2)+'</span>'+(d.chg==null?'':'<span class="'+(d.chg>=0?'up':'dn')+'">'+(d.chg>=0?'▲ +':'▼ ')+d.chg.toFixed(2)+'%</span>')+'</div>'
   +(()=>{ const rs=relsFor(d.t).filter(r=>DATA.some(x=>x.t===r.other)); if(!rs.length) return ''; const f=rs.filter(r=>r.type==='f'), r=rs.filter(r=>r.type==='r'); const li=a=>a.map(x=>'<span title="'+x.note+'" style="border-bottom:1px dotted;cursor:help">'+x.other+'</span>').join(', ');
     return '<div style="font-size:12.5px;line-height:1.6;margin:8px 0">'+(f.length?'🤝 <b>เพื่อนซี้:</b> '+li(f):'')+(f.length&&r.length?'<br>':'')+(r.length?'⚔️ <b>คู่ปรับ:</b> '+li(r):'')+'</div>'; })()
   +'<div style="margin-top:8px"><b style="font-size:13px">📰 ข่าวล่าสุด (ภาษาอังกฤษ)</b><div id="pnews" style="font-size:12px;opacity:.7">กำลังโหลด…</div></div></details>'
   +'</div>'
   +'<div class="pmini"><button type="button" id="ppr">🔮 ทายพรุ่งนี้</button><button type="button" id="pa">✨ โชว์ท่า</button>'+(map==='city'&&HQ_AT[d.t]&&HQ_AT[d.t].open?'<button type="button" id="phq">📍 บริษัท</button>':'')+'<a href="./#'+encodeURIComponent(d.t)+'">📈 กราฟเต็ม</a></div>'
   +'<div class="acts pacts"><button class="btn'+(inHome?'':' alt')+'" id="pf" aria-pressed="'+inHome+'"><i>'+(inHome?'★':'☆')+'</i>'+(inHome?'ติดดาวแล้ว':'ติดดาว')+'</button>'
   +(!window.VIEW&&window.QADD&&QADD.held(d.t,window.TW_SIM)?'<button class="btn alt" id="padd" data-had="1"><i>📒</i>ซื้อ/ขาย</button>':'<button class="btn alt" id="padd"><i>🔑</i>เข้าตึก</button>')
   +'<button class="btn alt" id="pgf"><i>🔗</i>แชร์</button><button class="btn alt" id="px"><i>✕</i>ปิด</button></div></div>';
  $('#modal').classList.add('on'); $('#px').focus();
  loadNews(d.t).then(n=>{ const b=document.getElementById('pnews'); if(b){ b.style.cssText=''; b.innerHTML=newsListHTML(n,3); } });
  $('#ppr').onclick=()=>predict(d.t,roleOf(d)+' ('+d.t+')',d.px); $('#pgf').onclick=()=>copyText(shareLink('gift='+encodeURIComponent(d.t)));
  { const pl=$('#plv'); if(pl) pl.addEventListener('toggle',()=>{ const b=$('#plvb'); if(!b||b.dataset.ok||!window.LVL) return; b.dataset.ok=1; LVL.load().then(()=>{ b.style.opacity=1; b.innerHTML=(LVL.scaleHTML(d.t)+LVL.supHTML(d.t,d.px))||'ยังไม่มีข้อมูลกราฟของหุ้นตัวนี้'; }); }); }
  $('#pdia').addEventListener('toggle',()=>{ const b=$('#pdiab'); if(b&&!b.dataset.ok){ b.dataset.ok=1; diaryHTML(d).then(s=>{ b.style.opacity=1; b.innerHTML=s; }); } });
  $('#px').onclick=closeP;
  $('#pa').onclick=()=>{ closeP(); const w=walkers.find(x=>x.d.t===d.t); if(w){ w.sleep=false; w.el.classList.remove('sleep'); special(w); setTimeout(()=>situational(w),(DUR[FAM_OF[(personaOf(d)||{}).prop]]||2000)+300); } };
  { const a=$('#padd'); if(a) a.onclick=()=>addStock({t:d.t,sim:!!window.TW_SIM,had:!!a.dataset.had}); }
  $('#pf').onclick=()=>{ const W=getW(); if(W.has(d.t)) W.delete(d.t); else { W.add(d.t); questHit('star',d); onbHit('star'); xToast('⭐ ติดดาว '+d.t+' แล้ว ดูเรื่องของเขาได้ที่ ฟีด › ที่ติดดาว'); } setW(W); closeP(); if(map==='home'||map==='city') show(map); };
  const hb=$('#phq'); if(hb) hb.onclick=()=>{ closeP(); const H=HQ_AT[d.t]; flyCamTo(H.c.gx+H.c.W/2,H.c.gy+H.c.D/2,Math.max(CITY_Z,1.1)).then(()=>setHover('hq:'+d.t)); };
}
/* ---------- 📮 ตู้จดหมายหน้าบ้าน: รวมทุกเรื่องของบ้านไว้ที่เดียว ---------- */
let MAIL_EV=null;
async function mailItems(){
  if(window.VIEW) return [];
  if(!MAIL_EV) MAIL_EV=await EV_P;
  const now=PF.today(), add=(dd,n)=>{ const x=new Date(dd+'T12:00:00'); x.setDate(x.getDate()+n); return x.toISOString().slice(0,10); }, out=[], BY={}; DATA.forEach(d=>BY[d.t]=d);
  const nm=t=>BY[t]?roleOf(BY[t])+' ('+t+')':t, lots=PF.realLots(), held=PF_HELD(), W=getW();
  // ย้ายเข้า/ย้ายออก (เทียบกับครั้งก่อนที่เปิดบ้าน)
  let seen=null; try{ seen=JSON.parse(localStorage.getItem('heldSeen')||'null'); }catch(e){}
  if(Array.isArray(seen)){ held.filter(t=>!seen.includes(t)).forEach(t=>out.push({id:'in:'+t+':'+now,e:'🔑',t:nm(t)+' ได้กุญแจบ้านแล้ว ย้ายเข้ามาเป็นลูกบ้าน!',fx:'in',tk:t}));
    seen.filter(t=>!held.includes(t)).forEach(t=>out.push({id:'out:'+t+':'+now,e:'🧳',t:nm(t)+' เก็บกระเป๋าย้ายออกแล้ว (ขายหมดแล้ว) ขอบคุณที่ให้อยู่ด้วยนะ',fx:'out',tk:t})); }
  localStorage.setItem('heldSeen',JSON.stringify(held));
  // แจ้งเตือนราคา
  PF.checkAlerts(DATA); PF.alerts().filter(a=>a.done&&PF.days(a.done,now)<=3).forEach(a=>out.push({id:'al:'+a.id,e:'🔔',t:nm(a.t)+': “ราคาผม'+(a.op==='>'?'ขึ้นไปถึง':'ลงมาถึง')+' $'+(+a.px).toFixed(2)+' แล้วนะ!”'}));
  // ปฏิทินบริษัท
  [...new Set([...held,...W])].forEach(t=>{ const e=MAIL_EV[t]; if(!e) return; const own=held.includes(t);
    if(e.e===now) out.push({id:'e0:'+t+e.e,e:'📢',t:'วันนี้ '+nm(t)+' ประกาศงบ ราคาอาจแกว่งแรงกว่าปกติ'});
    else if(e.e===add(now,1)) out.push({id:'e1:'+t+e.e,e:'📢',t:'พรุ่งนี้ '+nm(t)+' ประกาศงบ ลุ้นไปด้วยกัน!'});
    if(own&&e.pay&&e.pay<=now&&PF.days(e.pay,now)<=3&&(!e.xd||lots.some(l=>l.t===t&&l.s!=='s'&&l.dt<e.xd))) out.push({id:'pay:'+t+e.pay,e:'💌',t:nm(t)+': “'+(e.pay===now?'วันนี้':'เมื่อ '+PF.days(e.pay,now)+' วันก่อน ')+'เราโอนปันผลให้คุณแล้ว ขอบคุณที่ถือหุ้นเรานะ!”'});
    if(own&&e.xd&&e.xd>now&&PF.days(now,e.xd)<=7) out.push({id:'xd:'+t+e.xd,e:'✂️',t:nm(t)+' จะขึ้น XD วันที่ '+e.xd.split('-').reverse().join('/')+' ถือไว้ก่อนวันนั้นถึงจะได้ปันผลรอบนี้'}); });
  // สติกเกอร์จากเพื่อน
  try{ if(window.SBAPI&&window.SBAPI.stickers){ (await window.SBAPI.stickers()).forEach(m=>out.push({id:'stk:'+m.id,e:m.sticker,t:(m.from_name||'เพื่อน')+' มาเยี่ยมบ้านแล้วฝากสติกเกอร์ '+m.sticker+' ไว้'})); } }catch(e){}
  // วันครบรอบ
  lots.filter(l=>l.s!=='s'&&held.includes(l.t)).forEach(l=>{ const dd=PF.days(l.dt,now); if(l.dt.slice(5)===now.slice(5)&&l.dt<now) out.push({id:'ann:'+l.id+now,e:'🎂',t:'วันนี้ครบรอบ '+(+now.slice(0,4)-+l.dt.slice(0,4))+' ปีที่ '+nm(l.t)+' อยู่บ้านนี้ ปาร์ตี้!'}); else if([30,100,200,500,1000].includes(dd)) out.push({id:'ann:'+l.id+dd,e:'🎉',t:nm(l.t)+' อยู่บ้านนี้ครบ '+dd+' วันแล้ว'}); });
  return out;
}
let MAIL=[];
async function setupMail(){ const b=$('#mailBtn'); if(!b) return; if(window.VIEW){ b.hidden=true; return; }
  const items=await mailItems(); let rd=[]; try{ rd=JSON.parse(localStorage.getItem('mailRead')||'[]'); }catch(e){}
  const keep=JSON.parse(localStorage.getItem('mailBox')||'[]').filter(x=>PF.days(x.d,PF.today())<=7);   // เก็บจดหมายไว้ 7 วัน
  items.forEach(x=>{ if(!keep.some(k=>k.id===x.id)) keep.unshift(Object.assign({d:PF.today()},x)); });
  localStorage.setItem('mailBox',JSON.stringify(keep.slice(0,40))); MAIL=keep;
  const un=keep.filter(x=>!rd.includes(x.id)).length; if(un&&typeof sfx==='function') setTimeout(()=>sfx('mail'),1200); b.innerHTML='<i>📮</i><span class="lbl">จดหมาย</span>'+(un?'<b class="cnt red">'+un+'</b>':'');
  mailHotUpd(); phoneBadge();
  items.filter(x=>x.fx&&!rd.includes(x.id)).forEach((x,i)=>setTimeout(()=>{ xToast(x.e+' '+x.t); if(x.fx==='in'&&typeof fx3dConfetti==='function') fx3dConfetti(innerWidth/2,170); },1500+i*3200)); }
function openMail(){ let rd=[]; try{ rd=JSON.parse(localStorage.getItem('mailRead')||'[]'); }catch(e){}
  $('#modal').innerHTML='<div class="glass pop"><h2 style="margin:0 0 10px">📮 ตู้จดหมายหน้าบ้าน</h2>'+(MAIL.length?MAIL.map(x=>'<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:12px;margin-bottom:6px;background:'+(rd.includes(x.id)?'#f4f6fb':'#fff6dc')+'"><span style="font-size:20px">'+x.e+'</span><span style="font-size:13.5px;line-height:1.5">'+x.t+'<br><small style="color:#7a8396">'+x.d.split('-').reverse().join('/')+'</small></span></div>').join(''):'<p style="color:var(--sv-muted)">ยังไม่มีจดหมาย · เมื่อมีลูกบ้านย้ายเข้า/ออก ปันผลเข้า ราคาถึงที่ตั้งเตือนไว้ หรือบริษัทใกล้ประกาศงบ จะมีจดหมายมาที่นี่</p>')
   +'<div class="acts"><a class="btn" href="portfolio.html"><i>📒</i>พอร์ตของฉัน</a><button class="btn alt" id="mx"><i>✕</i>ปิด</button></div></div>';
  $('#modal').classList.add('on'); $('#mx').onclick=closeP;
  localStorage.setItem('mailRead',JSON.stringify([...new Set([...rd,...MAIL.map(x=>x.id)])].slice(-200))); setupMailBadge(); }
function setupMailBadge(){ const b=$('#mailBtn'); if(b) b.innerHTML='<i>📮</i><span class="lbl">จดหมาย</span>'; mailHotUpd(); phoneBadge(); }
/* ================= ชุดฟีเจอร์ใหม่: เหรียญ · เช็กอิน · ละครเช้า · ทายใจเมือง · โรงเรียนหุ้น · ร้านแต่งบ้าน · ย้อนเวลา · เหรียญลูกบ้าน · เมนู ================= */
const YDAY=(()=>{ const x=new Date(); x.setDate(x.getDate()-1); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); })();
const fmtP=v=>(v>=0?'+':'')+v.toFixed(2)+'%';
const pop=html=>{ $('#modal').innerHTML='<div class="glass pop">'+html+'</div>'; $('#modal').classList.add('on'); const x=$('#modal [data-close]'); if(x) x.onclick=closeP; };
/* ----- 🪙 เหรียญในเกม (ไม่ใช่เงินจริง) ----- */
const COIN={ get:()=>+(localStorage.getItem('coins')||0), add(n,why){ localStorage.setItem('coins',String(COIN.get()+n)); if(typeof sfx==='function') sfx('coin'); xToast('🪙 +'+n+' เหรียญ'+(why?' · '+why:'')); menuDot(); } };
/* ----- 🔥 เช็กอินทุกวัน ----- */
const STREAK_GIFT={3:[20,null],7:[50,'lamp'],14:[80,'flowers'],30:[150,'fountain'],60:[250,'bull'],100:[400,'wheel']};
function checkIn(){ if(window.VIEW) return; const s=LSget('streak',{last:null,n:0,best:0,days:0}); if(s.last===TODAY) return;
  s.n=s.last===YDAY?s.n+1:1; s.best=Math.max(s.best||0,s.n); s.days=(s.days||0)+1; s.last=TODAY; LSset('streak',s);
  const g=STREAK_GIFT[s.n]; let bonus=5, item=null; if(g){ bonus+=g[0]; item=g[1]; if(item){ const D=LSget('decor',[]); if(!D.includes(item)){ D.push(item); LSset('decor',D); } } }
  const strip=Array.from({length:7},(_,i)=>{ const day=s.n-((s.n-1)%7)+i; return '<div style="flex:1;text-align:center;padding:6px 0;border-radius:10px;background:'+(day<=s.n?'#ffd23f':'#eef0f6')+';font-size:11px;font-weight:800">'+(STREAK_GIFT[day]?'🎁':'🔥')+'<br>'+day+'</div>'; }).join('');
  if(s.days<=1&&!LSget('onb',{}).done){ COIN.add(bonus,'เช็กอินวันแรก'); return; }   // วันแรก: ไม่เด้งหน้าต่างซ้อน ให้หน้าเริ่มต้นได้ขึ้นก่อน
  setTimeout(()=>{ pop('<div style="text-align:center"><div style="font-size:46px">🔥</div><h2 style="margin:0 0 4px">เช็กอินวันที่ '+s.n+' ติดกัน!</h2><p style="font-size:13px;color:var(--sv-muted);margin:0 0 10px">เข้าหมู่บ้านทุกวัน ยิ่งติดกันนาน ยิ่งได้ของ (สถิติสูงสุด '+s.best+' วัน)</p></div><div style="display:flex;gap:4px;margin-bottom:10px">'+strip+'</div>'
    +'<div style="text-align:center;font-size:14px;margin-bottom:6px">วันนี้ได้ <b>🪙 '+bonus+' เหรียญ</b>'+(item?' + ของแต่งบ้าน <b>'+SHOP.find(x=>x.k===item).e+' '+SHOP.find(x=>x.k===item).n+'</b>':'')+'</div>'
    +'<div class="note" style="font-size:12px;color:#7a8396;text-align:center">ติดกันครบ 7 · 14 · 30 · 60 · 100 วัน ได้ของแต่งบ้านฟรี</div><div class="acts"><button class="btn" data-close><i>👍</i>เยี่ยม</button></div>'); COIN.add(bonus,'เช็กอิน'); if(typeof fx3dConfetti==='function') fx3dConfetti(innerWidth/2,200); },900); }
/* ----- 📺 ละครเมื่อวาน (เล่าจากตัวเลขจริง) ----- */
function dramaScenes(){ const L=DATA.filter(d=>d.chg!=null), S=[], nm=d=>roleOf(d)+' ('+d.t+')', up=L.slice().sort((a,b)=>b.chg-a.chg)[0], dn=L.slice().sort((a,b)=>a.chg-b.chg)[0];
  const spx=((J.macro||{}).num||{}).spx; if(spx&&spx.d1!=null) S.push({c:[],h:'📊 ทั้งตลาดเมื่อวาน',t:'ตลาดหุ้นอเมริกา (S&P 500) '+(spx.d1>=0?'ขึ้น':'ลง')+' '+fmtP(spx.d1)+(spx.d1>=1?' ทั้งเมืองเฮกันลั่น!':spx.d1<=-1?' ทั้งเมืองเงียบเหงา':' วันธรรมดาๆ วันหนึ่ง')});
  if(up) S.push({c:[up],h:'🏆 ดาวเด่นเมื่อวาน',t:nm(up)+': “เมื่อวานผมพุ่ง '+fmtP(up.chg)+'!'+(up.nw&&up.nw.t?' เพราะข่าวนี้แหละ: '+up.nw.t.slice(0,80):'')+'”'});
  if(dn) S.push({c:[dn],h:'🥲 วันแย่ของใครบางคน',t:nm(dn)+': “เมื่อวานโดนเทขาย '+fmtP(dn.chg)+' ขอไปนั่งทำใจก่อนนะ…”'});
  const pairs=[]; L.forEach(a=>relsFor(a.t).forEach(r=>{ if(a.t<r.other){ const b=L.find(x=>x.t===r.other); if(b) pairs.push({a,b,r}); } }));
  const duel=pairs.filter(p=>p.r.type==='r'&&p.a.chg*p.b.chg<0).sort((x,y)=>Math.abs(y.a.chg-y.b.chg)-Math.abs(x.a.chg-x.b.chg))[0];
  if(duel){ const [w,l]=duel.a.chg>duel.b.chg?[duel.a,duel.b]:[duel.b,duel.a]; S.push({c:[w,l],h:'⚔️ คู่ปรับวิ่งสวนกัน',t:nm(w)+': “วันนี้ฉัน '+fmtP(w.chg)+' แกล่ะ?”<br>'+nm(l)+': “'+fmtP(l.chg)+'… พรุ่งนี้เอาคืนแน่!”<br><small>('+duel.r.note+')</small>'}); }
  const pal=pairs.filter(p=>p.r.type==='f'&&p.a.chg>0&&p.b.chg>0).sort((x,y)=>(y.a.chg+y.b.chg)-(x.a.chg+x.b.chg))[0];
  if(pal) S.push({c:[pal.a,pal.b],h:'🤝 เพื่อนซี้ขึ้นพร้อมกัน',t:nm(pal.a)+' '+fmtP(pal.a.chg)+' กับ '+nm(pal.b)+' '+fmtP(pal.b.chg)+' “ไปฉลองด้วยกันนะ!”<br><small>('+pal.r.note+')</small>'});
  const sec={}; L.forEach(d=>{ (sec[d.sec]=sec[d.sec]||[]).push(d.chg); }); const best=Object.entries(sec).map(([k,a])=>[k,a.reduce((s,v)=>s+v,0)/a.length]).sort((a,b)=>b[1]-a[1]);
  if(best.length) S.push({c:[],h:'🏙️ ย่านที่คึกคักที่สุด',t:'กลุ่ม '+(TH[best[0][0]]||{}).e+' '+best[0][0]+' เฉลี่ย '+fmtP(best[0][1])+' · เงียบสุดคือ '+best[best.length-1][0]+' '+fmtP(best[best.length-1][1])});
  return S; }
function playNews(){ if(!window.NewsShow){ openDrama(0); return; } NewsShow.play({DATA,J,role:roleOf,char:charSVG,HQ:HQ_AT,events:window.EVENTS||{},usDay:window.US_DAY,onClose:()=>{ LSset('dramaDay',TODAY); menuDot(); }}); }
function openDrama(i){ const S=dramaScenes(); i=i||0; const s=S[i]; if(!s) return;
  pop('<div style="font-size:12px;color:#7a8396;font-weight:700">📺 ละครเมื่อวาน · ฉาก '+(i+1)+'/'+S.length+'</div><h2 style="margin:4px 0 8px;font-size:19px">'+s.h+'</h2>'+(s.c.length?'<div style="display:flex;justify-content:center;gap:6px;height:130px">'+s.c.map(d=>'<div style="width:130px">'+charSVG(d)+'</div>').join('')+'</div>':'')
    +'<div style="font-size:14px;line-height:1.6;background:#f4f1ff;border-radius:12px;padding:10px 12px;margin-top:6px">'+s.t+'</div><div class="acts">'+(i>0?'<button class="btn alt" id="dp"><i>◀</i>ก่อนหน้า</button>':'')+(i<S.length-1?'<button class="btn" id="dn"><i>▶</i>ฉากต่อไป</button>':'<button class="btn" data-close><i>👍</i>จบ</button>')+'</div>');
  const p=$('#dp'), n=$('#dn'); if(p) p.onclick=()=>openDrama(i-1); if(n) n.onclick=()=>openDrama(i+1); LSset('dramaDay',TODAY); menuDot(); }
/* ----- ❓ ทายใจเมือง (วันละข้อ จากตัวเลขจริง) ----- */
const QM=[['gm','กำไรขั้นต้นสูงกว่า','ขายของ 100 บาท เหลือกำไรก่อนหักค่าใช้จ่ายอื่นเท่าไร ยิ่งสูงยิ่งตั้งราคาได้ดี',v=>v.toFixed(0)+'%'],
  ['nm','กำไรสุทธิต่อยอดขายสูงกว่า','ขาย 100 บาท เหลือเป็นกำไรจริงหลังหักทุกอย่างกี่บาท',v=>v.toFixed(1)+'%'],
  ['div','จ่ายปันผลสูงกว่า','ถือหุ้น 100 บาท ได้เงินปันผลต่อปีกี่บาท',v=>v.toFixed(2)+'%'],
  ['g','รายได้โตเร็วกว่า','ยอดขายปีนี้โตขึ้นจากปีก่อนกี่ %',v=>(v>=0?'+':'')+v.toFixed(1)+'%'],
  ['mc','บริษัทใหญ่กว่า (มูลค่าบริษัท)','ราคาหุ้น × จำนวนหุ้นทั้งหมด = ถ้าซื้อทั้งบริษัทต้องจ่ายเท่าไร',v=>'$'+(v/1e9).toFixed(0)+' พันล้าน']];
function quizToday(){ const r=rng('quiz'+TODAY); for(let k=0;k<40;k++){ const m=QM[Math.floor(r()*QM.length)], secs=[...new Set(DATA.map(d=>d.sec))], sec=secs[Math.floor(r()*secs.length)];
    const pool=DATA.filter(d=>d.sec===sec&&d[m[0]]!=null&&isFinite(d[m[0]])&&d.mc).sort((a,b)=>b.mc-a.mc).slice(0,14); if(pool.length<2) continue;
    const a=pool[Math.floor(r()*pool.length)]; let b=pool[Math.floor(r()*pool.length)]; if(a===b||Math.abs(a[m[0]]-b[m[0]])<1e-9) continue; return {m,a,b}; } return null; }
function openQuiz(){ const q=quizToday(), st=LSget('quiz',{}); if(!q){ xToast('วันนี้ยังไม่มีคำถาม'); return; } const done=st.day===TODAY;
  const card=(d,i)=>'<button class="btn alt qz" data-i="'+i+'" style="flex:1;display:flex;flex-direction:column;align-items:center;padding:8px 4px;height:auto"'+(done?' disabled':'')+'><div style="width:96px;height:96px">'+charSVG(d)+'</div><b style="font-size:13px">'+roleOf(d)+'</b><small>'+d.n+'</small>'+(done?'<b style="font-size:15px;margin-top:4px">'+q.m[3](d[q.m[0]])+'</b>':'')+'</button>';
  pop('<div style="font-size:12px;color:#7a8396;font-weight:700">❓ ทายใจเมือง · วันละ 1 ข้อ</div><h2 style="margin:4px 0 8px;font-size:18px">ใคร<u>'+q.m[1]+'</u>?</h2><div style="display:flex;gap:8px">'+card(q.a,0)+card(q.b,1)+'</div>'
    +'<div id="qzr" style="font-size:13.5px;line-height:1.6;margin-top:10px;background:#f4f6fb;border-radius:12px;padding:9px 12px">'+(done?(st.ok?'✅ วันนี้ตอบถูกแล้ว':'❌ วันนี้ตอบไปแล้ว')+' · พรุ่งนี้มาใหม่นะ<br>💡 '+q.m[2]:'💡 ใบ้: '+q.m[2])+'</div><div class="acts"><button class="btn alt" data-close><i>✕</i>ปิด</button></div>');
  if(done) return;
  document.querySelectorAll('.qz').forEach(b=>b.onclick=()=>{ const pick=+b.dataset.i, va=q.a[q.m[0]], vb=q.b[q.m[0]], win=va>vb?0:1, ok=pick===win;
    onbHit('quiz'); LSset('quiz',{day:TODAY,ok,n:(st.n||0)+1,c:(st.c||0)+(ok?1:0)}); if(typeof sfx==='function') sfx(ok?'ok':'no');
    const w=[q.a,q.b][win], l=[q.a,q.b][1-win];
    $('#qzr').innerHTML=(ok?'✅ <b>ถูกต้อง!</b>':'❌ <b>ยังไม่ใช่</b>')+' '+roleOf(w)+' ('+w.t+') '+q.m[3](w[q.m[0]])+' · '+roleOf(l)+' ('+l.t+') '+q.m[3](l[q.m[0]])+'<br>💡 '+q.m[2];
    document.querySelectorAll('.qz').forEach((x,i)=>{ x.disabled=true; x.insertAdjacentHTML('beforeend','<b style="font-size:15px;margin-top:4px">'+q.m[3]([q.a,q.b][i][q.m[0]])+'</b>'); x.style.outline=i===win?'3px solid #15965a':''; });
    COIN.add(ok?10:2,ok?'ตอบถูก':'ลองตอบ'); if(ok&&typeof fx3dConfetti==='function') fx3dConfetti(innerWidth/2,innerHeight/2); }); }
/* ----- 🏫 โรงเรียนหุ้น (บทละ 1 นาที ตัวอย่างเป็นบริษัทจริงจากข้อมูลวันนี้) ----- */
const big=k=>DATA.filter(d=>d[k]!=null&&d.mc).sort((a,b)=>b.mc-a.mc);
const LESSONS=[
 ['🏢','หุ้นคืออะไร',()=>{ const d=big('mc')[0]; return 'หุ้นคือ <b>ส่วนเป็นเจ้าของบริษัท</b> ชิ้นเล็กๆ ซื้อหุ้นก็เหมือนได้เป็นหุ้นส่วนนิดหนึ่ง<br><br>ตัวอย่าง: '+roleOf(d)+' ('+d.n+') ทั้งบริษัทมีมูลค่าราว <b>$'+(d.mc/1e12).toFixed(2)+' ล้านล้าน</b> ซื้อ 1 หุ้นราคา $'+d.px.toFixed(2)+' ก็ได้เป็นเจ้าของส่วนเล็กจิ๋วของบริษัทนี้'; }],
 ['📈','ราคาหุ้นขึ้นลงเพราะอะไร',()=>{ const d=DATA.filter(x=>x.chg!=null).sort((a,b)=>Math.abs(b.chg)-Math.abs(a.chg))[0]; return 'ราคาเปลี่ยนเพราะ <b>คนอยากซื้อ vs อยากขาย</b> ข่าวดี คนแห่ซื้อ ราคาขึ้น ข่าวร้าย คนแห่ขาย ราคาลง<br><br>ตัวอย่างเมื่อวาน: '+roleOf(d)+' ('+d.t+') ขยับ <b>'+fmtP(d.chg)+'</b>'+(d.nw&&d.nw.t?' มีข่าว “'+d.nw.t.slice(0,90)+'”':''); }],
 ['💌','ปันผล: เงินที่บริษัทแบ่งให้',()=>{ const d=big('div').filter(x=>x.div>=2)[0]||big('div')[0]; return 'บริษัทที่มีกำไรบางแห่ง <b>แบ่งกำไรเป็นเงินสด</b> ให้ผู้ถือหุ้นทุกปี เรียกว่าปันผล<br><br>ตัวอย่าง: '+roleOf(d)+' ('+d.t+') ปันผลราว <b>'+d.div.toFixed(2)+'% ต่อปี</b> ถือหุ้นมูลค่า $1,000 จะได้ประมาณ <b>$'+(10*d.div).toFixed(0)+' ต่อปี</b> (ก่อนหักภาษี)'; }],
 ['🧮','กำไรขั้นต้น vs กำไรสุทธิ',()=>{ const d=big('gm').filter(x=>x.nm!=null)[2]; return '<b>กำไรขั้นต้น</b> = ขายได้ − ต้นทุนของ · <b>กำไรสุทธิ</b> = เหลือจริงหลังจ่ายเงินเดือน ค่าโฆษณา ภาษี ทุกอย่าง<br><br>ตัวอย่าง: '+roleOf(d)+' ('+d.t+') ขาย 100 บาท เหลือกำไรขั้นต้น <b>'+d.gm.toFixed(0)+' บาท</b> สุดท้ายเหลือกำไรจริง <b>'+d.nm.toFixed(0)+' บาท</b>'; }],
 ['🏷️','P/E: หุ้นแพงหรือถูก',()=>{ const L=big('pe').filter(x=>x.pe>0); const a=L[0], b=L.filter(x=>x.pe<L[0].pe/2)[0]||L[1]; return '<b>P/E</b> = ราคาหุ้น ÷ กำไรต่อหุ้น แปลว่า “ถ้ากำไรเท่าเดิม ต้องรอกี่ปีถึงคืนทุน” ตัวเลขสูง = คนคาดหวังว่าจะโตมาก (หรือแพง)<br><br>ตัวอย่าง: '+roleOf(a)+' ('+a.t+') P/E <b>'+a.pe.toFixed(0)+'</b> · '+roleOf(b)+' ('+b.t+') P/E <b>'+b.pe.toFixed(0)+'</b>'; }],
 ['🌱','การเติบโตของรายได้',()=>{ const d=big('g').filter(x=>x.g>15)[0]||big('g')[0]; return 'บริษัทที่ <b>ยอดขายโตต่อเนื่อง</b> มักมีอนาคตดี แต่ถ้าราคาแพงไปแล้วก็ต้องระวัง<br><br>ตัวอย่าง: '+roleOf(d)+' ('+d.t+') ยอดขายโต <b>'+fmtP(d.g)+'</b> จากปีก่อน'; }],
 ['🧺','กระจายความเสี่ยง',()=>{ const sec={}; DATA.forEach(d=>{ if(d.chg!=null)(sec[d.sec]=sec[d.sec]||[]).push(d.chg); }); const e=Object.entries(sec).map(([k,a])=>[k,a.reduce((s,v)=>s+v,0)/a.length]).sort((a,b)=>b[1]-a[1]); return 'ไม่ใส่ไข่ไว้ตะกร้าเดียว: ถือหุ้น <b>หลายกลุ่มธุรกิจ</b> ถ้ากลุ่มหนึ่งร่วง อีกกลุ่มอาจช่วยพยุง<br><br>ตัวอย่างเมื่อวาน: กลุ่ม'+e[0][0]+' เฉลี่ย <b>'+fmtP(e[0][1])+'</b> แต่กลุ่ม'+e[e.length-1][0]+' <b>'+fmtP(e[e.length-1][1])+'</b>'; }],
 ['🧭','ดัชนี S&P 500 และการลงทุนระยะยาว',()=>{ const s=((J.macro||{}).num||{}).spx||{}; return '<b>S&P 500</b> คือค่าเฉลี่ยของ 500 บริษัทใหญ่ในอเมริกา ใช้วัดว่า “ตลาดโดยรวม” เป็นยังไง หลายคนเลือกซื้อกองทุนที่ตามดัชนีนี้แทนการเลือกหุ้นรายตัว<br><br>ตอนนี้ S&P 500 อยู่ที่ <b>'+(s.v?s.v.toLocaleString('en-US'):'—')+'</b> จุด · 5 วันที่ผ่านมา <b>'+(s.d5!=null?fmtP(s.d5):'—')+'</b>'; }],
 ['🛡️','ด่านรับ: ราคามักหยุดลงตรงไหน',()=>{ const L=window.LVL&&LVL.D, d=(L&&DATA.filter(x=>L[x.t]&&(L[x.t].sup||[]).some(z=>z[2]>=3)).sort((a,b)=>(b.mc||0)-(a.mc||0))[0])||big('mc')[0], z=L&&L[d.t]&&(L[d.t].sup||[])[0];
   return '<b>ด่านรับ</b> คือระดับราคาที่ในอดีต<b>เคยมีคนซื้อเยอะ</b> จนราคาหยุดลงหรือเด้งกลับ เราหาได้หลายวิธี: จุดต่ำที่เคยเด้ง · เส้นค่าเฉลี่ย 50/200 วัน · โซนที่มีการซื้อขายหนาแน่น<br><br>ถ้าหลายวิธีชี้ราคาใกล้กัน ด่านนั้นจะ <b>"แข็ง"</b> กว่า'
     +(z?'<br><br>ตัวอย่าง: '+roleOf(d)+' ('+d.t+') ราคาตอนนี้ $'+d.px.toFixed(2)+' ด่านรับแรกอยู่แถว <b>$'+z[0].toFixed(2)+(z[1]!==z[0]?'–'+z[1].toFixed(2):'')+'</b>':'')
     +'<br><br>⚠️ ด่านรับ<b>หลุดได้เสมอ</b> ถ้ามีข่าวร้ายแรง มันคือข้อมูลจากกราฟ ไม่ใช่จุดซื้อที่รับประกัน · ดูด่านรับได้ในหน้ารายละเอียดหุ้น (🛡️)'; }],
 ['⚖️','นับสัญญาณสองฝั่งก่อนตัดสินใจ',()=>{ const L=window.LVL&&LVL.D, D2=L?DATA.filter(d=>L[d.t]&&L[d.t].sc):[], up=D2.slice().sort((a,b)=>LVL.scaleDiff(b.t)-LVL.scaleDiff(a.t))[0], dn=D2.slice().sort((a,b)=>LVL.scaleDiff(a.t)-LVL.scaleDiff(b.t))[0];
   const tx=d=>{ const s=L[d.t].sc; return roleOf(d)+' ('+d.t+') ขาขึ้น '+s.u.length+' : ขาลง '+s.d.length; };
   return 'เส้น 200 วันเส้นเดียวบอกอะไรได้ไม่มาก เทรดเดอร์มืออาชีพหลายคนใช้วิธี<b>นับสัญญาณทั้งสองฝั่ง</b> แล้วดูว่าฝั่งไหนมากกว่าชัดๆ<br><br>'
     +'หัวข้อที่นิยมนับ: <b>แนวโน้ม</b> (จุดสูง/ต่ำยกตัวไหม) · <b>volume</b> (วันขึ้นหรือวันลงคนซื้อขายมากกว่า) · <b>เส้น 10/20/50 วัน</b> · <b>รูปแบบกราฟ</b> · <b>จุดสูง/ต่ำเดิม</b> · <b>เส้น 200 วัน</b><br><br>'
     +'อีกข้อสำคัญคือ ถ้าหลายเส้นมา<b>กองที่ราคาเดียวกัน</b> ระดับนั้นมักมีความหมายกว่าเส้นเดียว และวางเส้นถอยไว้ใต้โซนนั้นได้ใกล้ๆ จึงเหลือที่ให้ตั้งเป้าแบบ "กำไรหลายเท่าของความเสี่ยง"'
     +(up&&dn?'<br><br>ตัวอย่างวันนี้: '+tx(up)+' · ส่วน '+tx(dn):'')
     +'<br><br>⚠️ วิธีนี้<b>ไม่ได้ชนะทุกครั้ง</b> หุ้นที่สัญญาณขาขึ้นเยอะก็ลงต่อได้ถ้ามีข่าวร้าย ตัวอย่างที่เห็นในโซเชียลมักถูกเลือกมาหลังรู้ผลแล้ว · ดูได้ที่ ⚖️ ตาชั่งกราฟ ในหน้ารายละเอียดหุ้น (ไม่ใช่คำแนะนำการลงทุน)'; }],
 ['🎯','ด่านเก็บกำไร: แบ่งขายแบบมีแผน',()=>{ const d=DATA.filter(x=>x.tech&&x.tech.r3m!=null).sort((a,b)=>b.tech.r3m-a.tech.r3m)[0];
   return 'มือใหม่มักเจอ 2 แบบ: <b>ขายเร็วไป</b> แล้วหุ้นวิ่งต่อ หรือ <b>ไม่ยอมขาย</b> จนกำไรหายหมด วิธีแก้คือตั้ง "ด่าน" ไว้ก่อนซื้อ แล้วแบ่งขายทีละส่วน<br><br>'
     +'สูตรยอดนิยม: <b>ขั้นบันได</b> (+20% แบ่ง 1/3, +40% แบ่ง 1/3) · <b>แบ่งครึ่งเมื่อขึ้นเท่าตัว</b> (ได้ทุนคืน) · <b>หน่วย R</b> (วัดกำไรเป็นเท่าของความเสี่ยง) · <b>เพดานสัดส่วนพอร์ต</b><br><br>'
     +'หุ้นต่างประเภทเหมาะกับสูตรต่างกัน เช่น 🚀 หุ้นซิ่งขึ้นลงแรง ด่านต้องห่างกว่า 💌 หุ้นปันผล'
     +(d?'<br><br>ตัวอย่างจริง: '+roleOf(d)+' ('+d.t+') ขึ้นมา <b>'+fmtP(d.tech.r3m)+'</b> ใน 3 เดือน ถ้าใช้ขั้นบันได ส่วนหนึ่งจะถูกแบ่งเก็บไปตั้งแต่ด่านแรกๆ':'')
     +'<br><br>ในพอร์ตของฉัน แตะหุ้นที่ถือ แล้วเลือกสูตรเอง เว็บคำนวณด่านจากทุนจริงและตั้งแจ้งเตือนให้ (ไม่ใช่คำแนะนำการลงทุน)'; }],
];
function schoolState(){ return LSget('school',{read:[],last:null}); }
function lessonOpen(i){ const st=schoolState(); return i===0||(st.read.includes(i-1)&&(st.last!==TODAY||st.read.includes(i))); }
function openSchool(i){ feedData(); const st=schoolState();
  if(i==null){ pop('<h2 style="margin:0 0 4px">🏫 โรงเรียนหุ้น</h2><p style="font-size:13px;color:var(--sv-muted);margin:0 0 10px">บทละ 1 นาที ตัวอย่างเป็นบริษัทจริงจากข้อมูลวันนี้ · ปลดล็อกวันละบท · อ่านจบได้ 🪙 15</p>'
      +LESSONS.map((L,k)=>{ const ok=lessonOpen(k), rd=st.read.includes(k); return '<button class="btn alt ls" data-i="'+k+'" style="width:100%;margin-bottom:6px;justify-content:flex-start;text-align:left;display:flex;gap:8px;align-items:center"'+(ok?'':' disabled')+'><span style="font-size:20px">'+(ok?L[0]:'🔒')+'</span><span style="flex:1">บทที่ '+(k+1)+' · '+L[1]+'</span>'+(rd?'✅':'')+'</button>'; }).join('')
      +'<div class="acts"><button class="btn alt" data-close><i>✕</i>ปิด</button></div>'); document.querySelectorAll('.ls').forEach(b=>b.onclick=()=>openSchool(+b.dataset.i)); return; }
  const L=LESSONS[i]; let body=''; try{ body=L[2](); }catch(e){ body='(ข้อมูลตัวอย่างยังไม่พร้อม)'; }
  pop('<div style="font-size:12px;color:#7a8396;font-weight:700">🏫 บทที่ '+(i+1)+'/'+LESSONS.length+'</div><h2 style="margin:4px 0 8px">'+L[0]+' '+L[1]+'</h2><div style="font-size:14.5px;line-height:1.7">'+body+'</div><div class="acts"><button class="btn alt" id="lsb"><i>📚</i>สารบัญ</button><button class="btn" id="lsd"><i>✅</i>เข้าใจแล้ว</button></div>');
  $('#lsb').onclick=()=>openSchool(); $('#lsd').onclick=()=>{ const s=schoolState(); if(!s.read.includes(i)){ s.read.push(i); s.last=TODAY; LSset('school',s); onbHit('school'); COIN.add(15,'เรียนจบบทที่ '+(i+1)); } openSchool(); }; }
/* ----- 🛍️ ร้านแต่งบ้าน (ของวางในสนามหน้าบ้าน) ----- */
const SHOP=[{k:'bush',e:'🌿',n:'พุ่มไม้',p:15},{k:'rock',e:'🪨',n:'ก้อนหิน',p:10},{k:'pot',e:'🪴',n:'กระถางต้นไม้',p:20},{k:'pumpkin',e:'🎃',n:'ฟักทอง',p:25},{k:'tree',e:'🌳',n:'ต้นไม้',p:35},{k:'flowers',e:'🌷',n:'แปลงดอกไม้',p:30},{k:'lamp',e:'💡',n:'โคมไฟสวน',p:40},{k:'bench',e:'🪑',n:'ม้านั่ง',p:50},{k:'gnome',e:'🧙',n:'ตุ๊กตาแคระ',p:60},{k:'flag',e:'🚩',n:'เสาธง',p:70},
  {k:'swing',e:'🛝',n:'ชิงช้า',p:90},{k:'fountain',e:'⛲',n:'น้ำพุ',p:120},{k:'bull',e:'🐂',n:'รูปปั้นกระทิง',p:150},{k:'wheel',e:'🎡',n:'ชิงช้าสวรรค์จิ๋ว',p:220},{k:'cup',e:'🏆',n:'ถ้วยแชมป์ลีก',p:0,only:'ชนะลีกเดือนกับเพื่อน'}];
const DECOR_AT={flowers:[2.2,6.6],lamp:[7.2,6.2],bench:[4.6,6.9],gnome:[1.2,8.6],flag:[11.2,2.6],swing:[11,5.6],fountain:[6.4,10.6],bull:[9.4,9.6],wheel:[11.2,11.2],cup:[1.4,11.3]};
window.decorDraw=(k,x,y,N)=>{ let s=''; { const sh='<ellipse cx="'+x+'" cy="'+y+'" rx="30" ry="11" fill="#000" opacity=".15"/>', Kc='#2b2840';
    if(k==='flowers') s+='<ellipse cx="'+x+'" cy="'+y+'" rx="44" ry="17" fill="#8a5a3a" stroke="'+Kc+'" stroke-width="2"/>'+[-30,-15,0,15,30].map((dx,i)=>'<path d="M'+(x+dx)+' '+(y-2)+' v-14" stroke="#3f8a3a" stroke-width="3"/><circle cx="'+(x+dx)+'" cy="'+(y-18)+'" r="7" fill="'+['#ff5c7a','#ffd23f','#ff8fbd','#c27df0','#ff8a3a'][i]+'" stroke="'+Kc+'" stroke-width="1.5"/>').join('');
    else if(k==='lamp') s+=sh+'<rect x="'+(x-4)+'" y="'+(y-90)+'" width="8" height="90" fill="#3b4252" stroke="'+Kc+'" stroke-width="1.5"/><rect x="'+(x-13)+'" y="'+(y-112)+'" width="26" height="24" rx="5" fill="'+(N?'#ffe08a':'#fff6c4')+'" stroke="'+Kc+'" stroke-width="2"/>'+(N?'<circle cx="'+x+'" cy="'+(y-100)+'" r="40" fill="#ffe08a" opacity=".25"/>':'');
    else if(k==='bench') s+=sh+'<path d="M'+(x-40)+' '+(y-14)+' l80 -20 v8 l-80 20z" fill="#b8763f" stroke="'+Kc+'" stroke-width="2"/><path d="M'+(x-40)+' '+(y-30)+' l80 -20 v10 l-80 20z" fill="#c98a4f" stroke="'+Kc+'" stroke-width="2"/><path d="M'+(x-34)+' '+(y-4)+' v-12 M'+(x+34)+' '+(y-21)+' v-12" stroke="'+Kc+'" stroke-width="3"/>';
    else if(k==='gnome') s+=sh+'<ellipse cx="'+x+'" cy="'+(y-16)+'" rx="14" ry="16" fill="#5fa2f5" stroke="'+Kc+'" stroke-width="2"/><circle cx="'+x+'" cy="'+(y-36)+'" r="10" fill="#f2c9a0" stroke="'+Kc+'" stroke-width="2"/><path d="M'+(x-9)+' '+(y-30)+' q9 16 18 0z" fill="#fff" stroke="'+Kc+'" stroke-width="1.5"/><path d="M'+(x-12)+' '+(y-42)+' L'+x+' '+(y-74)+' L'+(x+12)+' '+(y-42)+'z" fill="#e2455f" stroke="'+Kc+'" stroke-width="2"/>';
    else if(k==='flag') s+=sh+'<path d="M'+x+' '+y+' V'+(y-130)+'" stroke="#c8d0dc" stroke-width="5"/><path d="M'+x+' '+(y-128)+' q24 -8 46 4 q-22 8 -46 22z" fill="#e2455f" stroke="'+Kc+'" stroke-width="2"/><text x="'+(x+16)+'" y="'+(y-108)+'" font-size="14">🏡</text>';
    else if(k==='swing') s+=sh+'<path d="M'+(x-36)+' '+y+' L'+(x-26)+' '+(y-96)+' L'+(x+26)+' '+(y-106)+' L'+(x+36)+' '+(y-10)+'" fill="none" stroke="#8a5a3a" stroke-width="6" stroke-linejoin="round"/><path d="M'+(x-6)+' '+(y-100)+' v66 M'+(x+12)+' '+(y-104)+' v66" stroke="'+Kc+'" stroke-width="1.5"/><rect x="'+(x-10)+'" y="'+(y-38)+'" width="26" height="7" rx="2" fill="#ffd23f" stroke="'+Kc+'" stroke-width="1.5"/>';
    else if(k==='fountain') s+='<ellipse cx="'+x+'" cy="'+y+'" rx="52" ry="22" fill="#c8d3df" stroke="'+Kc+'" stroke-width="2.5"/><ellipse cx="'+x+'" cy="'+(y-4)+'" rx="42" ry="16" fill="'+(N?'#2a5c86':'#6ec6f0')+'"/><rect x="'+(x-6)+'" y="'+(y-44)+'" width="12" height="40" fill="#c8d3df" stroke="'+Kc+'" stroke-width="2"/><ellipse cx="'+x+'" cy="'+(y-44)+'" rx="20" ry="7" fill="#c8d3df" stroke="'+Kc+'" stroke-width="2"/><path d="M'+x+' '+(y-46)+' q-18 -30 -30 6 M'+x+' '+(y-46)+' q18 -30 30 6" stroke="#bfe9ff" stroke-width="4" fill="none"/>';
    else if(k==='bull') s+=sh+'<rect x="'+(x-30)+'" y="'+(y-16)+'" width="60" height="14" rx="3" fill="#9aa3b5" stroke="'+Kc+'" stroke-width="2"/><path d="M'+(x-26)+' '+(y-18)+' q0 -34 34 -34 q22 0 26 14 l10 -6 l-4 14 q-2 12 -14 12 v0 h-8 v-8 h-30 v8 h-8z" fill="#b8892f" stroke="'+Kc+'" stroke-width="2"/><path d="M'+(x+30)+' '+(y-40)+' q8 -12 16 -10 M'+(x+22)+' '+(y-42)+' q4 -14 12 -14" stroke="#f3e2b8" stroke-width="3" fill="none"/>';
    else if(k==='wheel') s+=sh+'<path d="M'+(x-24)+' '+y+' L'+x+' '+(y-70)+' L'+(x+24)+' '+y+'" stroke="#5c6b80" stroke-width="5" fill="none"/><circle cx="'+x+'" cy="'+(y-74)+'" r="44" fill="none" stroke="#ff5c7a" stroke-width="4"/>'+[0,1,2,3,4,5].map(i=>{ const a=i/6*6.28; return '<path d="M'+x+' '+(y-74)+' l'+(Math.cos(a)*44).toFixed(0)+' '+(Math.sin(a)*44).toFixed(0)+'" stroke="#ff8fbd" stroke-width="2"/><rect x="'+(x+Math.cos(a)*44-7).toFixed(0)+'" y="'+(y-74+Math.sin(a)*44-6).toFixed(0)+'" width="14" height="12" rx="3" fill="'+['#ffd23f','#5fa2f5','#3fd07a'][i%3]+'" stroke="'+Kc+'" stroke-width="1.5"/>'; }).join('');
    else if(k==='cup') s+=sh+'<rect x="'+(x-22)+'" y="'+(y-18)+'" width="44" height="16" rx="3" fill="#7a4a1f" stroke="'+Kc+'" stroke-width="2"/><path d="M'+(x-24)+' '+(y-80)+' h48 q-2 36 -24 44 q-22 -8 -24 -44z" fill="#ffd23f" stroke="'+Kc+'" stroke-width="2.5"/><path d="M'+(x-24)+' '+(y-72)+' q-16 4 -6 20 M'+(x+24)+' '+(y-72)+' q16 4 6 20" stroke="#e8a400" stroke-width="4" fill="none"/><rect x="'+(x-5)+'" y="'+(y-36)+'" width="10" height="18" fill="#e8a400" stroke="'+Kc+'" stroke-width="1.5"/>';
      else if(k==='tree') s+=sh+'<rect x="'+(x-5)+'" y="'+(y-40)+'" width="10" height="40" fill="#8a5a3a" stroke="'+Kc+'" stroke-width="2"/><circle cx="'+x+'" cy="'+(y-62)+'" r="34" fill="'+(N?'#2f6b45':'#46a84f')+'" stroke="'+Kc+'" stroke-width="2"/><circle cx="'+(x-12)+'" cy="'+(y-72)+'" r="16" fill="'+(N?'#3c8456':'#68c463')+'"/>';
    else if(k==='bush') s+=sh+[[-18,-12,18],[0,-20,22],[18,-12,18]].map(([dx,dy,r])=>'<circle cx="'+(x+dx)+'" cy="'+(y+dy)+'" r="'+r+'" fill="'+(N?'#2f6b45':'#4fb35a')+'" stroke="'+Kc+'" stroke-width="2"/>').join('')+'<circle cx="'+(x-6)+'" cy="'+(y-26)+'" r="4" fill="#ff8fbd"/><circle cx="'+(x+12)+'" cy="'+(y-18)+'" r="4" fill="#ffd23f"/>';
    else if(k==='rock') s+=sh+'<path d="M'+(x-30)+' '+y+' l8 -24 l20 -10 l22 8 l10 24z" fill="#a3abb8" stroke="'+Kc+'" stroke-width="2"/><path d="M'+(x-14)+' '+(y-26)+' l12 -4" stroke="#fff" stroke-width="3" opacity=".5"/>';
    else if(k==='pot') s+=sh+'<path d="M'+(x-16)+' '+(y-30)+' h32 l-5 30 h-22z" fill="#d97a4a" stroke="'+Kc+'" stroke-width="2"/><path d="M'+x+' '+(y-30)+' q-14 -26 -20 -30 M'+x+' '+(y-30)+' q4 -34 0 -44 M'+x+' '+(y-30)+' q16 -24 22 -28" stroke="#3f8a3a" stroke-width="4" fill="none" stroke-linecap="round"/>';
    else if(k==='pumpkin') s+=sh+'<ellipse cx="'+x+'" cy="'+(y-16)+'" rx="26" ry="18" fill="#ff8a3a" stroke="'+Kc+'" stroke-width="2"/><path d="M'+(x-9)+' '+(y-32)+' q-6 16 0 32 M'+(x+9)+' '+(y-32)+' q6 16 0 32" stroke="#d9652a" stroke-width="2" fill="none"/><path d="M'+x+' '+(y-34)+' q2 -8 8 -10" stroke="#3f8a3a" stroke-width="4" fill="none"/>';
  } return s; };

function weekHit(k){ const n=window.WEEK&&WEEK.hit(k); if(n) xToast('🎯 '+n+' ครบแล้ว'+(WEEK.left()?' รับรางวัลได้ที่ 🪙':'')); }
function openShop(){ if(TW_ON&&window.TWSHOP){ window.track&&track('twshop'); if(map!=='home') show('home'); TWSHOP.open({box:$('#modal'),close:closeP,change:(i,b)=>{ if(typeof sfx==='function') sfx(b?'coin':'pop'); hudPill(); towerShow(sceneBox('other')); if(b) xToast('🛍️ ได้'+i.n+'แล้ว'); }}); return; }
  const own=LSget('decor',[]), c=COIN.get(), cups=+(localStorage.getItem('cups')||0);
  pop('<h2 style="margin:0 0 4px">🛍️ ร้านแต่งบ้าน</h2><p style="font-size:13px;color:var(--sv-muted);margin:0 0 10px">ใช้ 🪙 เหรียญในเกม (ได้จากเช็กอิน ทายใจ เรียน ภารกิจ ทายพรุ่งนี้) · ไม่ใช่เงินจริง · ของจะไปวางในสนามหน้าบ้าน<br>มีอยู่ <b style="font-size:16px">🪙 '+c+'</b></p>'
    +'<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">'+SHOP.map(x=>{ const has=x.k==='cup'&&cups>0, nb=(yardSt().buys||[]).filter(b=>b.k===x.k).length; return '<button class="btn alt shb" data-k="'+x.k+'" style="display:flex;align-items:center;gap:2px;flex-direction:column;height:auto;padding:8px"'+(x.only||c<x.p?' disabled':'')+'><span style="font-size:26px">'+x.e+'</span><b style="font-size:12.5px">'+x.n+'</b><small>'+(has?'✅ มีแล้ว':x.only?x.only:'🪙 '+x.p+(nb?' · มี '+nb:''))+'</small></button>'; }).join('')+'</div><div class="acts"><button class="btn alt" data-close><i>✕</i>ปิด</button></div>');
  document.querySelectorAll('.shb').forEach(b=>b.onclick=()=>{ const it=SHOP.find(x=>x.k===b.dataset.k); if(COIN.get()<it.p) return; localStorage.setItem('coins',String(COIN.get()-it.p)); const D=LSget('decor',[]); D.push(it.k); LSset('decor',D); const y=yardSt(), sp=yardFree(), id='b:'+it.k+':'+Date.now(); y.buys.push({id,k:it.k,gx:sp[0],gy:sp[1]}); LSset('yard',y);
    if(typeof sfx==='function') sfx('pop'); xToast(it.e+' '+it.n+' · ลากไปวางตรงไหนก็ได้ แล้วกด ✅ เสร็จ'); closeP(); const go=()=>yardEdit(true,id); if(map!=='home'){ show('home'); setTimeout(go,400); } else go(); }); }
/* ===== 🧱 จัดบ้านแบบ Hay Day: ลากย้ายของ · เก็บเข้าคลัง · กลับด้าน · ซื้อของวางเพิ่ม ===== */
function yardSt(){ let y=LSget('yard',null); if(!y||!y.pos){ y={pos:{},inv:[],buys:[]}; LSget('decor',[]).forEach(k=>{ if(DECOR_AT[k]&&!y.buys.some(b=>b.k===k)) y.buys.push({id:'b:'+k+':0',k,gx:DECOR_AT[k][0],gy:DECOR_AT[k][1]}); }); LSset('yard',y); } return y; }
window.yardPos=()=>yardSt().pos; window.yardStored=()=>new Set(yardSt().inv);
window.yardBuys=()=>{ const L=yardSt().buys.slice(); if(+(localStorage.getItem('cups')||0)>0&&!L.some(b=>b.k==='cup')) L.push({id:'b:cup:0',k:'cup',gx:1.4,gy:11.3}); return L; };
const YNAME=id=>id==='pond'?'💧 บ่อน้ำ':id==='sign'?'🪧 ป้ายชื่อบ้าน':id==='mail'?'📮 ตู้จดหมาย':/^tree/.test(id)?'🌳 ต้นไม้':/^stk:/.test(id)?'🎁 ของจากลูกบ้าน':(x=>x?x.e+' '+x.n:'ของแต่ง')(SHOP.find(x=>x.k===id.split(':')[1]));
const YG2=12, yToG=(x,y)=>{ const a=(x-800)/60, b=(y-170)/30; return [(a+b)/2,(b-a)/2]; };
function yardSpots(skip){ return [...document.querySelectorAll('#sc-other .yo')].filter(g=>g.dataset.id!==skip&&g.dataset.id!=='pond').map(g=>[+g.dataset.gx,+g.dataset.gy]); }
function yardOk(gx,gy,skip){ const F=HOME_STYLE&&HOME_STYLE.foot; if(gx<.4||gy<.4||gx>YG2-.4||gy>YG2-.4) return false;
  if(F&&gx>F.x-.4&&gx<F.x+F.w+.4&&gy>F.y-.4&&gy<F.y+F.d+.6) return false; return yardSpots(skip).every(([a,b])=>Math.hypot(a-gx,b-gy)>=.75); }
function yardFree(){ for(let r=0;r<8;r+=.5) for(let k=0;k<16;k++){ const a=k/16*6.283, gx=Math.round((6.5+Math.cos(a)*r)*2)/2, gy=Math.round((9+Math.sin(a)*r)*2)/2; if(yardOk(gx,gy)) return [gx,gy]; } return [6,9]; }
let YSEL=null;
function rerenderHome(){ if(map!=='home'||document.documentElement.classList.contains('tower-on')) return; sceneBox('other').innerHTML=homeScene(walkers.map(w=>w.d)); houseHotspot('home'); if(window.YEDIT) yardBind(); }
function yardEdit(on,sel){ if(window.VIEW) return; window.YEDIT=!!on; document.body.classList.toggle('yedit',!!on); YSEL=on?(sel||null):null; if(map==='home') rerenderHome(); yardBar(); yardBtnUpd(); }
function yardBar(){ let b=document.getElementById('ybar'); if(!window.YEDIT){ if(b) b.remove(); return; } if(!b){ b=document.createElement('div'); b.id='ybar'; b.className='glass'; document.body.appendChild(b); }
  const y=yardSt(), n=y.inv.length;
  b.innerHTML=YSEL?'<b class="ysn">'+YNAME(YSEL)+'</b><button type="button" class="btn alt" data-y="flip"><i>↔️</i>กลับด้าน</button>'+(YSEL!=='mail'?'<button type="button" class="btn alt" data-y="store"><i>📦</i>เก็บเข้าคลัง</button>':'')+'<button type="button" class="btn alt" data-y="unsel" aria-label="เลิกเลือก"><i>✕</i></button><button type="button" class="btn" data-y="done"><i>✅</i>เสร็จ</button>'
    :'<span class="ytip">✋ ลากของเพื่อย้าย · แตะของเพื่อเลือก</span><button type="button" class="btn alt" data-y="shop"><i>🛍️</i>ร้าน</button><button type="button" class="btn alt" data-y="inv"><i>📦</i>คลัง'+(n?' ('+n+')':'')+'</button><button type="button" class="btn" data-y="done"><i>✅</i>เสร็จ</button>';
  b.querySelectorAll('[data-y]').forEach(x=>x.onclick=()=>{ const a=x.dataset.y, y=yardSt();
    if(a==='done') yardEdit(false); else if(a==='shop') openShop(); else if(a==='inv') yardInv(); else if(a==='unsel'){ YSEL=null; yardBind(); yardBar(); }
    else if(a==='flip'){ const p=y.pos[YSEL]||yardCur(YSEL); y.pos[YSEL]=[p[0],p[1],p[2]?0:1]; LSset('yard',y); rerenderHome(); yardBar(); }
    else if(a==='store'){ if(!y.inv.includes(YSEL)) y.inv.push(YSEL); LSset('yard',y); if(typeof sfx==='function') sfx('pop'); YSEL=null; rerenderHome(); yardBar(); } }); }
const yardCur=id=>{ const g=document.querySelector('#sc-other .yo[data-id="'+id+'"]'); return g?[+g.dataset.gx,+g.dataset.gy,0]:[6,9,0]; };
function yardInv(){ const y=yardSt();
  pop('<h2 style="margin:0 0 6px">📦 คลังของ</h2><p style="font-size:13px;color:var(--sv-muted);margin:0 0 10px">ของที่เก็บไว้ แตะเพื่อเอาออกมาวางในสนาม</p>'+(y.inv.length?'<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">'+y.inv.map(id=>'<button type="button" class="btn alt yiv" data-id="'+id+'" style="height:auto;padding:10px">'+YNAME(id)+'</button>').join('')+'</div>':'<p style="text-align:center;color:var(--sv-faint)">คลังว่าง · เลือกของในสนามแล้วกด 📦 เก็บเข้าคลัง</p>')+'<div class="acts"><button class="btn alt" data-close><i>✕</i>ปิด</button></div>');
  document.querySelectorAll('.yiv').forEach(b=>b.onclick=()=>{ const y=yardSt(), id=b.dataset.id; y.inv=y.inv.filter(x=>x!==id); const sp=yardFree(); y.pos[id]=[sp[0],sp[1],(y.pos[id]||[])[2]||0]; LSset('yard',y); closeP(); YSEL=id; rerenderHome(); yardBar(); }); }
function yardBind(){ const svg=document.querySelector('#sc-other svg'); if(!svg) return; const pt=svg.createSVGPoint();
  const toSvg=e=>{ pt.x=e.clientX; pt.y=e.clientY; const q=pt.matrixTransform(svg.getScreenCTM().inverse()); return [q.x,q.y]; };
  svg.querySelectorAll('.yo').forEach(g=>{ g.classList.toggle('sel',g.dataset.id===YSEL);
    g.onpointerdown=e=>{ e.preventDefault(); e.stopPropagation(); const id=g.dataset.id, gx0=+g.dataset.gx, gy0=+g.dataset.gy, s0=toSvg(e), g0=yToG(...s0), off=[g0[0]-gx0,g0[1]-gy0], bx=+g.dataset.bx, by=+g.dataset.by; let moved=false, nx=gx0, ny=gy0, ok=true;
      try{ g.setPointerCapture(e.pointerId); }catch(_){} g.classList.add('drag');
      g.onpointermove=ev=>{ const s1=toSvg(ev); if(!moved&&Math.hypot(s1[0]-s0[0],s1[1]-s0[1])<6) return; moved=true; const q=yToG(...s1); nx=Math.round((q[0]-off[0])*2)/2; ny=Math.round((q[1]-off[1])*2)/2;
        const p=[800+(nx-ny)*60,170+(nx+ny)*30]; g.style.transform='translate('+(p[0]-bx)+'px,'+(p[1]-by)+'px)'; ok=id==='pond'?(nx>1&&ny>1&&nx<YG2-1&&ny<YG2-1&&yardOk(nx,ny,id)):yardOk(nx,ny,id); g.classList.toggle('bad',!ok); };
      g.onpointerup=g.onpointercancel=ev=>{ g.onpointermove=g.onpointerup=g.onpointercancel=null; g.classList.remove('drag');
        if(!moved){ YSEL=id; yardBind(); yardBar(); return; }
        if(ok){ const y=yardSt(), f=(y.pos[id]||[])[2]||0; y.pos[id]=[nx,ny,f]; LSset('yard',y); if(typeof sfx==='function') sfx('pop'); }
        else xToast('วางตรงนั้นไม่ได้ (ทับบ้านหรือชิดของอื่นเกินไป)');
        YSEL=id; rerenderHome(); yardBar(); }; }; }); }
function yardBtnUpd(){ let b=document.getElementById('yardBtn'); const sh=false;   // จัดบ้านอยู่ในแอป 🏡 บ้าน ในมือถือ (หน้าจอเมืองให้โล่ง)
  if(!b){ b=document.createElement('button'); b.type='button'; b.id='yardBtn'; b.innerHTML='✏️ จัดบ้าน'; b.onclick=()=>yardEdit(true); document.body.appendChild(b); } b.hidden=!sh; }

/* ----- 🎖️ เหรียญลูกบ้าน: ถือนานขึ้น ได้เหรียญติดอก ----- */
const MEDAL=[[1095,'เพชร','#9fe8ff','#2a8fb8'],[365,'ทอง','#ffd23f','#b8860b'],[180,'เงิน','#e6ebf2','#7a8494'],[30,'ทองแดง','#e8a46a','#9a5a2a']];
function heldDays(t){ const h=PF.held(t); if(!h||!h.open||!h.open.length) return 0; return PF.days(h.open[0].dt,TODAY); }
function medalOf(t){ const n=heldDays(t); return MEDAL.find(m=>n>=m[0])||null; }
{ const _cs=charSVG; charSVG=function(d){ const s=_cs(d); if(window.VIEW||!d||typeof s!=='string') return s; const m=medalOf(d.t); if(!m) return s;
    const md='<g transform="translate(14 74)"><path d="M4 0 L10 12 L16 0" fill="#5fa2f5" stroke="#2b2840" stroke-width="1.4"/><circle cx="10" cy="17" r="8" fill="'+m[2]+'" stroke="'+m[3]+'" stroke-width="2.4"/><path d="M10 12.5 l1.5 3 3.3.4 -2.4 2.2 .6 3.2 -3 -1.6 -3 1.6 .6 -3.2 -2.4 -2.2 3.3 -.4z" fill="#fff" opacity=".9"/></g>';
    return s.replace(/<\/g><\/svg>$/,md+'</g></svg>'); }; }
/* ----- ⚔️ คู่ปรับ/เพื่อนซี้ ในบ้านเดียวกัน คุยกันด้วยตัวเลขจริง ----- */
function housePairScene(){ if(map!=='home'||window.VIEW) return; const W=walkers.filter(w=>!w.sleep&&!busy(w)&&w.d.chg!=null), pairs=[];
  W.forEach(a=>W.forEach(b=>{ if(a.d.t<b.d.t){ const r=relOf(a.d.t,b.d.t); if(r) pairs.push([a,b,r]); } })); if(!pairs.length) return;
  const [a,b,r]=pick(pairs), A=area(); b.tx=Math.min(Math.max(a.x+60,A.x0),A.x1); b.ty=a.y; b.wait=0;
  const ca=a.d.chg, cb=b.d.chg, rival=r.type==='r';
  setTimeout(()=>{ if(map!=='home') return; let t;
    if(rival) t=ca*cb<0?[[ca>cb?0:1,'เมื่อวานฉัน '+fmtP(Math.max(ca,cb))+' นะ 😏'],[ca>cb?1:0,fmtP(Math.min(ca,cb))+'… อย่าเพิ่งเยาะ พรุ่งนี้เอาคืน!'],[ca>cb?0:1,'อยู่บ้านเดียวกันก็ต้องแข่งกันหน่อย 😆']]
      :ca>0?[[0,'เราขึ้นทั้งคู่เลย '+fmtP(ca)+' กับ '+fmtP(cb)],[1,'สงบศึกวันนึงก็ได้ 🤝']]:[[0,'ลงทั้งคู่เลย '+fmtP(ca)+' 😓'],[1,'ไว้ค่อยแข่งกันใหม่วันที่ตลาดดีนะ']];
    else t=ca>0&&cb>0?[[0,'เพื่อนซี้ขึ้นพร้อมกัน '+fmtP(ca)+' 🎉'],[1,fmtP(cb)+' ไปฉลองกัน!']]:[[0,'เมื่อวาน '+fmtP(ca)+' เป็นไงบ้าง'],[1,fmtP(cb)+' อยู่ด้วยกันแบบนี้อุ่นใจดี 🫶']];
    converse(a,b,t); },2600); }
setInterval(housePairScene,40000);
/* ----- ⏳ ย้อนเวลาเมือง ----- */
async function openTime(back){ back=back||'3M'; const days={'1M':30,'3M':91,'6M':182,'1Y':365}[back];
  pop('<h2 style="margin:0 0 6px">⏳ ย้อนเวลาเมือง</h2><div style="display:flex;gap:4px;margin-bottom:8px">'+['1M','3M','6M','1Y'].map(k=>'<button class="btn '+(k===back?'':'alt')+' tm" data-k="'+k+'" style="flex:1">'+{'1M':'1 เดือน','3M':'3 เดือน','6M':'6 เดือน','1Y':'1 ปี'}[k]+'</button>').join('')+'</div><div id="tmb" style="font-size:13px;color:#7a8396">กำลังย้อนเวลา… (โหลดราคาย้อนหลังทั้งเมือง)</div><div class="acts"><button class="btn alt" data-close><i>✕</i>ปิด</button></div>');
  document.querySelectorAll('.tm').forEach(b=>b.onclick=()=>openTime(b.dataset.k));
  const tgt=(()=>{ const x=new Date(); x.setDate(x.getDate()-days); return x.toISOString().slice(0,10); })();
  const letters=[...new Set(DATA.map(d=>d.t[0].toUpperCase()))]; await Promise.all(letters.map(l=>bundleGet('hb',l+'xx').catch(()=>null)));
  const res=[]; await Promise.all(DATA.map(async d=>{ const h=await bundleGet('hb',d.t.replace('.','-')); if(!h) return; const D=h.ld||h.d, C=h.lc||h.c; if(!D||D[0]>tgt) return; let i=D.findIndex(x=>x>=tgt); if(i<0) return; res.push({d,r:(d.px/C[i]-1)*100,from:C[i],day:D[i]}); }));
  const box=$('#tmb'); if(!box) return; if(res.length<20){ box.textContent='ยังมีราคาย้อนหลังไม่ถึงช่วงนี้ (จะครบหลังรอบอัปเดตถัดไป) ลองช่วงที่สั้นกว่า'; return; }
  res.sort((a,b)=>b.r-a.r); const avg=res.reduce((s,x)=>s+x.r,0)/res.length, city={};
  res.forEach(x=>{ const H=HQ_AT[x.d.t]; if(!H) return; const ck=H.c?H.c.city:H.city; const c=city[ck]=city[ck]||[]; c.push(x.r); });
  const cs=Object.entries(city).map(([k,a])=>[k,a.reduce((s,v)=>s+v,0)/a.length]).sort((a,b)=>b[1]-a[1]), mx=Math.max(...cs.map(c=>Math.abs(c[1])),1);
  const row=x=>'<div style="display:flex;align-items:center;gap:6px;padding:3px 0"><div style="width:34px;height:34px">'+charSVG(x.d)+'</div><span style="flex:1;font-size:12.5px"><b>'+x.d.t+'</b> '+roleOf(x.d)+'<br><small>$'+x.from.toFixed(2)+' → $'+x.d.px.toFixed(2)+'</small></span><b class="'+(x.r>=0?'up':'dn')+'">'+fmtP(x.r)+'</b></div>';
  box.style.color='inherit'; box.innerHTML='<div style="background:#f4f1ff;border-radius:12px;padding:9px 12px;margin-bottom:8px;font-size:13.5px">ตั้งแต่ '+res[0].day.split('-').reverse().join('/')+' ถ้าซื้อทุกบริษัทในเมืองเท่าๆ กัน ตอนนี้จะได้ <b class="'+(avg>=0?'up':'dn')+'">'+fmtP(avg)+'</b></div>'
    +'<b>🏙️ เมืองไหนรุ่งสุด</b>'+cs.map(([k,v])=>'<div style="display:flex;align-items:center;gap:6px;font-size:12.5px;margin:3px 0"><span style="width:96px">'+CITIES[k].n+'</span><div style="flex:1;height:10px;background:#eef0f6;border-radius:9px;overflow:hidden"><i style="display:block;height:100%;width:'+(Math.abs(v)/mx*100).toFixed(0)+'%;background:'+(v>=0?'#3fbf6a':'#e2455f')+'"></i></div><b class="'+(v>=0?'up':'dn')+'" style="width:62px;text-align:right">'+fmtP(v)+'</b></div>').join('')
    +'<div style="margin-top:8px"><b>🚀 รุ่งที่สุด</b>'+res.slice(0,5).map(row).join('')+'</div><div style="margin-top:8px"><b>🥀 ร่วงที่สุด</b>'+res.slice(-5).reverse().map(row).join('')+'</div>'; }
/* ----- 🎉 สมาชิกใหม่ / 👋 อำลา ดัชนี ----- */
function indexChanges(){ const L=(J.idx||[]).filter(x=>PF.days(x.d,TODAY)<=7); if(!L.length) return; const seen=LSget('idxSeen',[]), mine=map==='city'?null:MY_T(), fresh=L.filter(x=>!seen.includes(x.a+x.t+x.d)&&(!mine||mine.has(x.t)));   // ในตึก: แจ้งเฉพาะหุ้นที่เกี่ยวกับเรา
  fresh.forEach((x,i)=>setTimeout(()=>{ if(x.a==='in'){ const d=DATA.find(y=>y.t===x.t); xToast('🎉 ยินดีต้อนรับ '+(d?roleOf(d):x.n)+' ('+x.t+') สมาชิกใหม่ของดัชนี!'); if(map==='city'&&HQ_AT[x.t]){ const H=HQ_AT[x.t], p=gridToScreen(H.c.gx+1,H.c.gy+1); if(typeof fx3dConfetti==='function') fx3dConfetti(p.x,p.y-60); } }
    else xToast('👋 '+x.n+' ('+x.t+') ออกจากดัชนีแล้ว ตึกของเขาปิดลง ขอบคุณที่อยู่ด้วยกันมา'); },3000+i*3500));
  LSset('idxSeen',[...seen,...fresh.map(x=>x.a+x.t+x.d)].slice(-200)); }
/* ----- 🎒 เมนูรวม (ลดปุ่มบนจอ) ----- */
function menuTodo(){ const s=LSget('streak',{}), q=LSget('quiz',{}), sc=schoolState(); const nextL=LESSONS.findIndex((_,i)=>!sc.read.includes(i));
  return {quiz:q.day!==TODAY, drama:LSget('dramaDay','')!==TODAY, school:nextL>=0&&lessonOpen(nextL)}; }
function menuDot(){ const b=$('#menuBtn'); if(!b) return; const t=menuTodo(), n=Object.values(t).filter(Boolean).length; b.innerHTML='<i>🎒</i><span class="lbl">เมนู</span>'+(n?'<b class="cnt red">'+n+'</b>':''); }
function openMenu(){ const t=menuTodo(), c=COIN.get(), s=LSget('streak',{n:0}), snd=typeof SND!=='undefined'?SND.mode:'off';
  const tile=(id,e,n,sub,dot)=>'<button class="btn alt mt" data-id="'+id+'" style="display:flex;align-items:center;gap:2px;flex-direction:column;height:auto;padding:10px 4px;position:relative"><span style="font-size:24px">'+e+'</span><b style="font-size:12.5px">'+n+'</b>'+(sub?'<small style="font-size:10.5px;opacity:.75">'+sub+'</small>':'')+(dot?'<i style="position:absolute;top:6px;right:8px;width:9px;height:9px;border-radius:50%;background:var(--sv-accent)"></i>':'')+'</button>';
  const sec=(h,items)=>'<div style="font-size:12px;font-weight:800;color:#7a8396;margin:10px 0 4px">'+h+'</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">'+items.join('')+'</div>';
  pop('<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🎒 เมนู</h2><span style="font-weight:800">🪙 '+c+' · 🔥 '+(s.n||0)+' วัน</span></div>'
    +sec('วันนี้',[tile('quiz','❓','ทายใจเมือง','วันละข้อ',t.quiz),tile('drama','📺','ข่าวเช้า','รายการข่าวการ์ตูน',t.drama),tile('deck','🃏','การ์ดของฉัน','หุ้นที่ติดดาว/ถือ',0),tile('paper','🗞️','หนังสือพิมพ์','ออกทุกเสาร์',0),tile('quest','🎯','ภารกิจ','',0)])
    +sec('เรียนรู้ & เมือง',[tile('school','🏫','โรงเรียนหุ้น','บทละ 1 นาที',t.school),tile('time','⏳','ย้อนเวลาเมือง','ใครรุ่งใครร่วง',0),tile('market','📈','ภาพรวมตลาด','ดัชนี น้ำมัน ทอง',0),tile('heatmode','🌡️','สีวันนี้บนแผนที่','ตึกเขียวขึ้น แดงลง',0),tile('tour','❓','วิธีเล่น','',0)])
    +sec('บ้าน & เพื่อน',[tile('shop','🛍️','ร้านแต่งบ้าน','ใช้เหรียญ',0),tile('friend','👥','เพื่อน','ลีก/ไปบ้านเพื่อน',0),tile('ledger','📒','พอร์ตของฉัน','',0)])
    +sec('ตั้งค่า',[tile('sound',snd==='off'?'🔇':snd==='all'?'🎵':'🔉','เสียง',snd==='off'?'ปิด':snd==='all'?'เสียง+เพลง':'เสียงกดเท่านั้น',0),tile('lang','🌐','ภาษาข่าว',(typeof NEWS_LANG!=='undefined'&&NEWS_LANG==='en')?'English':'ไทย (แปลอัตโนมัติ)',0),tile('app','📲','ติดตั้งแอป',window.PWA&&PWA.standalone()?'ติดตั้งแล้ว':'',0),tile('notify','🔔','แจ้งเตือนมือถือ',window.PWA&&PWA.notifyOn()?'เปิดอยู่':'',0),tile('cards','🎴','โหมดการ์ด','',0),tile('table','📊','ตาราง','',0)])
    +'<div class="acts"><button class="btn alt" data-close><i>✕</i>ปิด</button></div>');
  document.querySelectorAll('.mt').forEach(b=>b.onclick=async()=>{ const id=b.dataset.id; closeP(); menuAct(id); }); }
function menuAct(id){ window.track&&track('menu-'+id); return ({heatmode:()=>{ if(typeof closeMenu==='function') try{ closeMenu(); }catch(e){} heatToggle(); },arena:()=>{ const pr=arenaPair(); if(pr) openFight(pr[0].t,pr[1].t); },wrap:()=>openWrapped(),feed:()=>openPhone('feed'),story:()=>openPhone('feed'),quiz:openQuiz,drama:()=>playNews(),deck:()=>$('#deckBtn').click(),morn:()=>{ const m=$('#mornBtn'); if(m) m.click(); },paper:()=>openPaper(),quest:openQuest,school:()=>openSchool(),time:()=>openTime(),market:()=>{ const it=macroBannerItems(J.macro); pop('<h2 style="margin:0 0 8px">📈 ภาพรวมตลาด</h2>'+(it.length?it.map(x=>'<div style="display:flex;justify-content:space-between;padding:7px 4px;border-bottom:1px solid #eef0f6;font-size:14px"><b>'+x.lab+'</b><span class="'+(x.v>=0?'up':'dn')+'">'+x.txt+'</span></div>').join(''):'<p>ยังไม่มีข้อมูล</p>')+'<p style="font-size:12px;color:#7a8396">ข้อมูลอัปเดต '+new Date(J.updated_at).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'})+'</p><div class="acts"><button class="btn alt" data-close><i>✕</i>ปิด</button></div>'); },tour:()=>coachStart(),shop:openShop,news:()=>openPhone('feednews'),learn:()=>openPhone('hub:learn'),house:()=>openPhone('hub:house'),more:()=>openPhone('hub:more'),intro:()=>openPhone('hub:intro'),mail:()=>goMailbox(),chat:()=>openPhone('chats'),me:()=>openPhone('me'),doctor:()=>openPhone('doctor'),rival:()=>openPhone('rival'),yard:()=>{ if(map!=='home'){ show('home'); setTimeout(()=>yardEdit(true),400); } else yardEdit(true); },friend:openFriends,
      ledger:()=>location.href='portfolio.html',cards:()=>location.href='cards.html',table:()=>location.href='./',
      lang:()=>{ if(typeof setNewsLang==='function') setNewsLang(NEWS_LANG==='en'?'th':'en'); },sound:()=>{ const nx={off:'sfx',sfx:'all',all:'off'}[SND.mode]; sndSetMode(nx); sndScene(map); xToast({off:'🔇 ปิดเสียง',sfx:'🔉 เสียงกดอย่างเดียว',all:'🎵 เปิดเสียงและเพลง'}[nx]); },
      app:async()=>{ if(PWA.standalone()){ xToast('📲 ติดตั้งเป็นแอปอยู่แล้ว'); return; } const r=await PWA.install(); if(r==='ios') pop('<h2 style="margin:0 0 6px">📲 ติดตั้งบน iPhone/iPad</h2><p style="font-size:14px;line-height:1.7">1. กดปุ่ม <b>แชร์</b> (สี่เหลี่ยมมีลูกศรชี้ขึ้น) ใน Safari<br>2. เลือก <b>เพิ่มไปยังหน้าจอโฮม</b><br>3. กด <b>เพิ่ม</b> · ไอคอนหมู่บ้านหุ้นจะอยู่บนหน้าจอเหมือนแอป</p><div class="acts"><button class="btn" data-close><i>👍</i>เข้าใจแล้ว</button></div>'); else if(r==='none') xToast('เบราว์เซอร์นี้ติดตั้งไม่ได้ ลองเปิดด้วย Chrome หรือ Safari'); else if(r==='ok') xToast('📲 ติดตั้งแล้ว!'); },
      notify:async()=>{ const r=await PWA.notify(); pwaSync(); xToast(r==='bg'?'🔔 เปิดแล้ว · ปิดแอปอยู่ก็แจ้งเตือนได้':r==='open'?'🔔 เปิดแล้ว · เครื่องนี้แจ้งเตือนได้ตอนเปิดแอป (ติดตั้งเป็นแอปบน Android จะเตือนได้แม้ปิดแอป)':r==='denied'?'ยังไม่ได้อนุญาตการแจ้งเตือน ไปเปิดในการตั้งค่าเบราว์เซอร์':'เครื่องนี้ยังไม่รองรับการแจ้งเตือน'); }
    })[id](); }
function pwaSync(){ if(!window.PWA) return; PWA.saveState({alerts:PF.alerts(),held:PF_HELD(),wl:[...getW()]}); if(PWA.notifyOn()) PWA.checkNow(); }
/* ================= 📱 มือถือในเกม: รวมเมนูทั้งหมด + แจ้งเตือน (แทนปุ่มด้านบน) ================= */
function mktState(){ try{ const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date()), g=k=>(f.find(x=>x.type===k)||{}).value;
    const W=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], wd=W.indexOf(g('weekday')), mins=(+g('hour')%24)*60+(+g('minute')), wk=d=>d>=1&&d<=5;
    if(wk(wd)&&mins>=570&&mins<960) return {open:1,t:'🟢 ตลาดเปิด',sub:'ปิดอีก '+fmtLeft(960-mins)};
    for(let k=0;k<8;k++){ const d=(wd+k)%7; if(!wk(d)) continue; const left=k*1440+570-mins; if(left>0) return {open:0,t:'🌙 ตลาดปิด',sub:'เปิดอีก '+fmtLeft(left)}; }
    return {open:0,t:'🌙 ตลาดปิด',sub:''}; }catch(e){ return {open:0,t:'',sub:''}; } }
function fmtLeft(m){ const h=Math.floor(m/60), mm=m%60; return h>=24?Math.floor(h/24)+' วัน '+(h%24)+' ชม.':h?h+' ชม. '+(mm?mm+' นาที':''):mm+' นาที'; }
function phoneNotes(all){ const N=[], t=menuTodo(), o=onbState();
  const un=mailUnread(); if(un) N.push({id:'mail:'+un+':'+((MAIL[0]||{}).id||''),e:'📬',t:'จดหมายใหม่ '+un+' ฉบับ',s:'ไปเปิดที่ตู้จดหมายหน้าบ้าน',go:goMailbox,urg:1});
  try{ const W=getW(), fp=socPosts().filter(p=>W.has(p.d.t)), al=window.WORLD?WORLD.alerts(DATA.filter(d=>W.has(d.t)),window.EVENTS||{}):[], n=fp.length+al.length; if(n) N.push({id:'follow:'+TODAY+':'+n,e:'⭐',t:'ตัวที่ติดดาวมีเรื่องใหม่ '+n+' เรื่อง',s:[...new Set(al.concat(fp).map(p=>p.t||p.d.t))].slice(0,4).join(', '),go:()=>openPhone('feedmine')}); }catch(e){}
  try{ const my=MY_T(), tz=socPosts().filter(p=>my.has(p.d.t)).map(p=>({p,r:(p.rp||[]).find(r=>relType(p.d.t,r.d.t)==='r'&&r.t)})).filter(x=>x.r);
    if(tz.length){ const x=tz[0]; N.push({id:'tease:'+TODAY+':'+tz.map(x=>x.p.k).join(','),e:'😏',t:x.r.d.t+' แซว '+x.p.d.t+' ของคุณ'+(tz.length>1?' (และอีก '+(tz.length-1)+')':''),s:'“'+x.r.t+'”',go:()=>openPhone('post:'+x.p.k)}); } }catch(e){}
  try{ const R=chatRooms(), un=R.reduce((s,r)=>s+chatUnread(r),0), g=R.find(r=>r.kind==='g'&&r.mine&&chatUnread(r))||R.find(r=>chatUnread(r)); if(un&&g) N.push({id:'chat:'+TODAY,e:'💬',t:'แชทมีข้อความใหม่ '+un+' ข้อความ',s:g.kind==='g'?'กลุ่ม '+g.name+' กำลังเม้าท์กันอยู่':g.name+' คุยกันอยู่',go:()=>openPhone('chats')}); }catch(e){}
  if(t.drama) N.push({id:'drama:'+TODAY,e:'📺',t:'ข่าวเช้าวันนี้ยังไม่ได้ดู',s:'รายการข่าวการ์ตูน 1 นาที',go:()=>playNews()});
  if(t.quiz) N.push({id:'quiz:'+TODAY,e:'❓',t:'ทายใจเมืองวันนี้',s:'ตอบ 1 ข้อ ได้เหรียญ',go:openQuiz});
  try{ const q=qState(), Q=questDefs(), n=Q.filter(x=>q.done[x.id]).length; if(n<Q.length) N.push({id:'quest:'+TODAY,e:'🎯',t:'ภารกิจวันนี้ '+n+'/'+Q.length,s:'ทำครบรับรางวัล',go:openQuest}); }catch(e){}
  try{ const wi=paperWeekInfo(); if(wi.full&&!paperArc().some(a=>a.id===wi.fri)) N.push({id:'paper:'+wi.fri,e:'🗞️',t:'หนังสือพิมพ์ฉบับใหม่มาแล้ว',s:'ฉบับวันเสาร์ · บก.นกพิราบ',go:()=>openPaper()}); }catch(e){}
  if(t.school) N.push({id:'school:'+schoolState().read.length,e:'🏫',t:'บทเรียนใหม่เปิดแล้ว',s:'โรงเรียนหุ้น บทละ 1 นาที',go:()=>openSchool()});
  if(!o.done&&!window.VIEW) N.push({id:'onb:'+ONB.filter(x=>o.s[x[0]]).length,e:'🧭',t:'เริ่มต้น '+ONB.filter(x=>o.s[x[0]]).length+'/5',s:'ทำครบได้ 🪙 50',go:openOnb});
  if(all) return N; const dis=phDis(); return N.filter(n=>!dis.includes(n.id)); }
/* แจ้งเตือนที่ปัดทิ้ง: จำไว้ตามรหัส (ถ้าเรื่องเปลี่ยน เช่นจดหมายเพิ่ม รหัสเปลี่ยน ก็เด้งใหม่) */
function phDis(){ try{ return JSON.parse(localStorage.getItem('phDis')||'[]'); }catch(e){ return []; } }
function phDismiss(id){ const a=phDis().concat([id]).slice(-60); try{ localStorage.setItem('phDis',JSON.stringify(a)); }catch(e){} }
function phoneBadge(){ chatDot(); const b=document.getElementById('phoneBtn'); let N=[]; try{ N=phoneNotes(); }catch(e){} { const bl=document.querySelector('#hudpill .bell i'); if(bl){ bl.textContent=N.length>9?'9+':N.length; bl.hidden=!N.length; } } if(b){ const c=b.querySelector('.cnt'); if(c){ c.textContent=N.length; c.hidden=!N.length; } const pn=b.querySelector('.pkn'); if(pn) pn.innerHTML=N.slice(0,2).map(n=>'<i>'+n.e+'</i>').join('')+(N.length>2?'<i>+'+(N.length-2)+'</i>':''); }
  // แจ้งเตือนใหม่ที่ไม่เคยเห็น: เด้งแบนเนอร์จากขอบบน (ไม่เด้งตอนมือถือเปิดอยู่ / มีหน้าต่างอื่นเปิด)
  let seen=[]; try{ seen=JSON.parse(localStorage.getItem('phSeen')||'[]'); }catch(e){}
  const fresh=N.filter(n=>!seen.includes(n.id)); if(!fresh.length) return;
  try{ localStorage.setItem('phSeen',JSON.stringify(seen.concat(fresh.map(n=>n.id)).slice(-80))); }catch(e){}
  if(!PH_BOOT){ return; }   // ครั้งแรกที่เปิดเว็บ: ไม่เด้งรัวๆ ให้เห็นในตัวเลขแทน
  fresh.slice(0,2).forEach((n,i)=>setTimeout(()=>phBanner(n),i*4500)); }
let PH_BOOT=false; setTimeout(()=>{ PH_BOOT=true; },9000);
function phBanner(n){ if(phOn()||document.querySelector('#modal.on')) return; document.querySelectorAll('.phban').forEach(e=>e.remove());
  const b=document.createElement('button'); b.type='button'; b.className='phban'; b.innerHTML='<span class="e">'+n.e+'</span><span class="tx"><small>📱 มือถือ · เมื่อสักครู่</small><b>'+n.t+'</b><small>'+n.s+'</small></span>';
  document.body.appendChild(b); requestAnimationFrame(()=>b.classList.add('on')); if(typeof sfx==='function') sfx('pop'); try{ navigator.vibrate&&navigator.vibrate(25); }catch(e){}
  const pb=document.getElementById('phoneBtn'); if(pb){ pb.classList.remove('buzz','lit'); void pb.offsetWidth; pb.classList.add('buzz','lit'); setTimeout(()=>pb.classList.remove('lit'),5000); }
  const kill=()=>{ b.classList.remove('on'); setTimeout(()=>b.remove(),300); }; const T=setTimeout(kill,4800);
  let y0=null; b.onpointerdown=e=>{ y0=e.clientY; }; b.onpointerup=e=>{ if(y0!=null&&y0-e.clientY>25){ clearTimeout(T); kill(); y0=null; return; } y0=null; clearTimeout(T); kill(); n.go(); }; }
/* ปัดซ้าย/ขวาเพื่อลบ (ใช้กับการ์ดแจ้งเตือน) · แตะเฉยๆ = เปิด */
function swipeAway(el,onDel,onTap){ let x0=null,y0=null,dx=0,drag=false;
  el.addEventListener('pointerdown',e=>{ x0=e.clientX; y0=e.clientY; dx=0; drag=false; el.setPointerCapture&&el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove',e=>{ if(x0==null) return; dx=e.clientX-x0; const dy=e.clientY-y0; if(!drag&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)) drag=true; if(drag){ el.style.transition='none'; el.style.transform='translateX('+dx+'px)'; el.style.opacity=String(Math.max(.2,1-Math.abs(dx)/260)); } });
  const end=()=>{ if(x0==null) return; x0=null; el.style.transition=''; if(drag&&Math.abs(dx)>90){ el.style.transform='translateX('+(dx>0?120:-120)+'%)'; el.style.opacity='0'; el.style.height=el.offsetHeight+'px'; setTimeout(()=>{ el.classList.add('gone'); setTimeout(()=>{ el.remove(); onDel(); },220); },200); }
    else { el.style.transform=''; el.style.opacity=''; if(!drag) onTap(); } };
  el.addEventListener('pointerup',end); el.addEventListener('pointercancel',()=>{ x0=null; el.style.transform=''; el.style.opacity=''; }); }
/* ================= 🐦 ฟีดเมือง + 📸 สตอรี่ : หุ้นแต่ละตัวโพสต์เอง (จากข้อมูลจริงเท่านั้น · เป็นคำพูดตัวการ์ตูน ไม่ใช่คำพูดผู้บริหาร) ================= */
const SOC_UP=['วันนี้พุ่ง {p} 🚀 ขอบคุณทุกคนที่เชื่อใจ!','{p} แล้วจ้า ใครถือไว้ยกมือหน่อย 🙌','ตื่นมาเจอ {p} ดีใจจนเต้น 💃','{p} วันนี้! เลี้ยงชานมทั้งออฟฟิศ 🧋'];
const SOC_DN=['วันนี้ร่วง {p} 😭 ขอกินไอติมทำใจก่อน 🍦','{p}... เป็นวันที่ยาวนาน 🌧️ พรุ่งนี้เอาใหม่','โดนเทขาย {p} ใจเย็นๆ นะทุกคน 🫠','{p} เจ็บแต่ไม่จบ 💪'];
/* สติกเกอร์ของเมืองเราเอง (ไม่ใช้ GIF/มีมของคนอื่น) */
const STK={moon:['🚀🌕','To the moon!'],ice:['🍦😭','กินไอติมทำใจ'],fine:['🔥☕','ทุกอย่างโอเค'],smug:['😏💅','ว่าแล้ว'],hug:['🫂💛','กอดๆ'],clap:['👏✨','ปรบมือ'],pop:['🍿👀','ขอนั่งดู'],gem:['💎🙌','ถือยาว'],cry:['😭🌧️','เสียใจด้วย (มั้ง)'],flex:['💪😤','รอดูพรุ่งนี้']};
/* 🤖 บทที่ AI เขียนวันละครั้ง (data/aifeed.json จาก scripts/aifeed.py) · ไม่มีไฟล์ = ใช้คลังคำตอบเดิม */
window.AIFEED=null; fetch('data/aifeed.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>{ window.AIFEED=o; SOC_CACHE=null; }).catch(()=>{});
const escT=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function aiMerge(out,my,N,likes){ const A=window.AIFEED; if(!A||!A.posts||!A.posts.length) return;
  if(!/[?&]ai=1/.test(location.search)&&A.date!==feedSession()) return;   // ใช้เฉพาะบทของรอบตลาดล่าสุด (ทดสอบ: ?ai=1)
  const now=Date.now()/1000;
  A.posts.forEach((a,i)=>{ const d=N.BY[a.t]; if(!d) return; const rp=(a.replies||[]).map(r=>({d:N.BY[r.t],t:escT(r.text),s:r.gif||null,to:r.to&&r.to!==a.t?r.to:null})).filter(r=>r.d);
    const k=a.kind==='sector'?null:d.t+':m:'+TODAY, ex=k&&out.find(p=>p.k===k);
    if(ex){ ex.txt=escT(a.text); ex.ai=rp; return; }
    const mine=my.has(d.t); out.push({k:d.t+':ai:'+i,d,ts:now-3600*(2+i%9),mine,v:a.chg,w:Math.abs(a.chg||0)+(mine?20:0)+.5,txt:escT(a.text),likes:likes(d),ai:rp,tags:[a.kind==='sector'?'#ทั้งกลุ่ม'+String(a.sec||'').replace(/\s/g,''):(a.chg>=0?'#พุ่งแรง':'#ร่วงแรง')]}); }); }
let GIFS=null; fetch('data/gifs.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{ GIFS=j&&j.gifs||null; }).catch(()=>{});
/* คอมเมนต์แซว: ถ้ามี GIF จริงจาก GIPHY ใช้ GIF (ต้องแสดง Powered By GIPHY) ไม่งั้นใช้สติกเกอร์อีโมจิ */
const stkHTML=(k,seed)=>{ const G=GIFS&&GIFS[k]; if(G&&G.length&&seed){ const g=G[Math.abs(hqSeed(seed))%G.length], h=Math.round(120*g.h/Math.max(1,g.w));
    return '<span class="sgif"><img src="'+g.u+'" width="120" height="'+h+'" alt="'+(STK[k]?STK[k][1]:'GIF')+'" loading="lazy" decoding="async"><small>Powered By GIPHY</small></span>'; }
  return STK[k]?'<span class="sstk"><b>'+STK[k][0]+'</b><small>'+STK[k][1]+'</small></span>':''; };
/* เครือข่าย: ใครตามใคร = คู่หู/คู่ค้า + คู่แข่ง (ตามดูเชิงกลยุทธ์) + บริษัทใหญ่ในกลุ่มเดียวกัน */
let SOC_NET=null;
function socNet(){ if(SOC_NET) return SOC_NET; const BY={}, fol={}, fan={}; DATA.forEach(d=>{ BY[d.t]=d; fol[d.t]=new Set(); fan[d.t]=new Set(); });
  const bySec={}; DATA.forEach(d=>{ (bySec[d.sec]=bySec[d.sec]||[]).push(d); }); Object.values(bySec).forEach(a=>a.sort((x,y)=>(y.mc||0)-(x.mc||0)));
  DATA.forEach(d=>{ relsFor(d.t).forEach(r=>{ if(BY[r.other]) fol[d.t].add(r.other); }); (bySec[d.sec]||[]).slice(0,6).forEach(o=>{ if(o.t!==d.t) fol[d.t].add(o.t); }); });
  Object.entries(fol).forEach(([a,set])=>set.forEach(b=>fan[b]&&fan[b].add(a)));
  return SOC_NET={BY,fol,fan}; }
const relType=(a,b)=>{ const r=relsFor(a).find(x=>x.other===b); return r?r.type:null; };
/* อารมณ์วันนี้ (จากราคาจริง + คู่แข่ง) */
function socMood(d){ const c=d.chg; if(c==null) return {k:'calm',e:'😐',t:'เฉยๆ'}; const N=socNet(), riv=relsFor(d.t).filter(r=>r.type==='r').map(r=>N.BY[r.other]).filter(o=>o&&o.chg!=null);
  if(c<0&&riv.some(o=>o.chg>=2)) return {k:'jealous',e:'😤',t:'อิจฉาคู่แข่ง'}; if(c>=2&&riv.some(o=>o.chg<=-1)) return {k:'smug',e:'😏',t:'ยิ้มเยาะ'};
  return c>=3?{k:'party',e:'🥳',t:'ปาร์ตี้'}:c>=.8?{k:'happy',e:'😄',t:'อารมณ์ดี'}:c<=-3?{k:'cry',e:'😭',t:'เศร้ามาก'}:c<=-.8?{k:'sad',e:'😔',t:'ซึม'}:{k:'calm',e:'😌',t:'ชิลๆ'}; }
const pk=(arr,k)=>arr[Math.abs(hqSeed(k+TODAY))%arr.length];
/* คอมเมนต์ของตัวละคร: ใครตอบ ขึ้นกับความสัมพันธ์ + อารมณ์จริงของทั้งสองฝั่ง */
function socThread(p){ const N=socNet(), d=p.d, up=(p.v!=null?p.v:(d.chg||0))>=0, P=v=>(v>=0?'+':'')+v.toFixed(1)+'%';
  const oc=o=>p.wk?((o.tech&&o.tech.r5)||0):o.chg;   // วันหยุด: เทียบกันด้วยผลทั้งสัปดาห์
  const kk=p.k.split(':'), kind=p.wk?'w':kk[0]==='sc'?kk[1]:kk[1], used=new Set(), H=x=>Math.abs(hqSeed(x));
  // คนตอบ: ผู้ติดตามจริง (คู่หู/คู่แข่ง/กลุ่มเดียวกัน) + คนผ่านมา 0-2 ตัว · ลำดับสุ่มคงที่ต่อวัน
  let fans=[...N.fan[d.t]].map(t=>N.BY[t]).filter(o=>o&&o.chg!=null);
  const n=3+H(p.k+'n'+TODAY)%6, out=[];
  const pass=DATA.filter(o=>o.chg!=null&&o.t!==d.t&&!N.fan[d.t].has(o.t)&&((o.mc||0)>60||o.sec===d.sec));
  for(let i=0;fans.length<n+1+H(p.k+'px')%2&&i<20&&pass.length;i++) fans.push(pass[H(p.k+'p'+i+TODAY)%pass.length]);   // คนผ่านมา/คนในกลุ่มเดียวกันเติมให้ครบ
  fans=[...new Set(fans)].sort((a,b)=>H(p.k+a.t+TODAY)-H(p.k+b.t+TODAY));
  fans.forEach(o=>{ if(out.length>=n) return; const rt=relType(d.t,o.t), oup=oc(o)>=0;
    const role=rt==='f'?'f':rt==='r'?'r':o.sec===d.sec?(oup===up?'ss':'so'):'x';
    if(role==='r'&&up&&!oup&&H(o.t+p.k)%2) return;   // คู่แข่งที่ตัวเองก็ลง บางทีก็เงียบ
    const g=replyGen({post:p.k,me:o.t,h:d.t,day:TODAY,role,up,kind,used,p:P(p.v!=null?p.v:(d.chg||0)),mp:P(oc(o)),sec:d.sec,note:''});
    out.push({d:o,t:g.t,s:g.s,back:g.back}); });
  return out; }
/* ใครกดใจ: ผู้ติดตามที่อารมณ์ตรงกับโพสต์ (คู่หูกดเสมอ · คู่แข่งกดเฉพาะตอนเราลง 😏) */
function socLikers(p){ const N=socNet(), d=p.d, up=(p.v!=null?p.v:(d.chg||0))>=0;
  return [...N.fan[d.t]].map(t=>N.BY[t]).filter(o=>{ if(!o) return false; const rt=relType(d.t,o.t); if(rt==='f') return true; if(rt==='r') return !up; return up?(o.chg||0)>=0:(o.chg||0)<0; }).sort((a,b)=>(b.mc||0)-(a.mc||0)); }
function socPosts(){ if(SOC_CACHE) return SOC_CACHE; const out=[], my=MY_T(), E=window.EVENTS||{}, now=Date.now()/1000, N=socNet(), P=v=>(v>=0?'+':'')+v.toFixed(1)+'%';
  const likes=(d,w)=>Math.round((Math.log10(Math.max(1,(d.mc||1)*10))*120+Math.abs(d.chg||0)*90)*(w||1));
  DATA.forEach(d=>{ const x=newsOf(d), mine=my.has(d.t);
    if(x&&x.ts&&now-x.ts<=3*86400&&(x.imp==null||Math.abs(x.imp)>=1.5||mine)){ const tp=(typeof TOPIC_TH!=='undefined'&&TOPIC_TH[x.tp]&&x.tp!=='gen')?TOPIC_TH[x.tp]:'';
      out.push({k:d.t+':n:'+x.ts,d,ts:x.ts,mine,v:x.imp,w:Math.abs(x.imp||0)+(mine?20:0),txt:(x.imp!=null?(x.imp>=0?'ข่าว'+(tp?'เรื่อง'+tp:'')+'ของผมออกแล้ว ตลาดชอบ '+P(x.imp)+' 🎉':'มีข่าว'+(tp?'เรื่อง'+tp:'')+'ออกมา ราคา '+P(x.imp)+' 😬'):'มีข่าว'+(tp?'เรื่อง'+tp:'')+'ใหม่ รอตลาดเปิดดูกัน 👀'),link:x,likes:likes(d,1.2)}); return; }
    if(d.chg!=null&&(Math.abs(d.chg)>=3||(mine&&Math.abs(d.chg)>=1))){ const up=d.chg>=0; out.push({k:d.t+':m:'+TODAY,d,ts:now-3600*(4+Math.abs(hqSeed(d.t))%8),mine,v:d.chg,w:Math.abs(d.chg)+(mine?20:0),txt:pk(up?SOC_UP:SOC_DN,d.t).replace('{p}',P(d.chg)),likes:likes(d)}); }
    const e=E[d.t]; if(e&&e.e){ const n=Math.round((new Date(e.e+'T12:00:00')-new Date(TODAY+'T12:00:00'))/864e5); if(n>=0&&n<=3&&(mine||(d.mc||0)>200)) out.push({k:d.t+':e:'+e.e,d,ts:now-1800,mine,v:null,w:(mine?15:3)+(3-n),txt:(n===0?'วันนี้':n===1?'พรุ่งนี้':'อีก '+n+' วัน')+'ผมประกาศงบ 📊 ลุ้นไปด้วยกันนะ',likes:likes(d,.6)}); } });
  (J.idx||[]).filter(x=>x.a==='in'&&PF.days(x.d,TODAY)<=5&&N.BY[x.t]).forEach(x=>out.push({k:x.t+':i:'+x.d,d:N.BY[x.t],ts:now-7200,mine:my.has(x.t),v:1,w:12,txt:'เพิ่งย้ายเข้าดัชนีใหญ่ 🎉 ฝากเนื้อฝากตัวด้วยนะชาวเมือง',likes:likes(N.BY[x.t],1.5)}));
  const tg=v=>'#'+String(v).replace(/[\/\s]/g,'');
  out.forEach(p=>{ const kk=p.k.split(':')[1]; p.tags=kk==='n'?(p.link&&p.link.tp&&p.link.tp!=='gen'&&TOPIC_TH[p.link.tp]?[tg(TOPIC_TH[p.link.tp])]:['#ข่าวใหม่']):kk==='m'?[Math.abs(p.v)>=3?(p.v>=0?'#พุ่งแรง':'#ร่วงแรง'):(p.v>=0?'#วันดีๆ':'#วันแย่ๆ')]:kk==='e'?['#งบการเงิน']:kk==='i'?['#เข้าดัชนี']:[]; });
  const WK=feedWeekend();
  if(WK){ for(let i=out.length-1;i>=0;i--) if(out[i].k.split(':')[1]==='m') out.splice(i,1); weekendPosts(my).forEach(o=>out.push(o)); }
  else { feedScenes(out,my); aiMerge(out,my,N,likes); }
  feedFollowups(out,my);
  out.forEach(p=>{ if(p.sc&&!p.tags.includes(SCN_TAG[p.sc.k])&&SCN_TAG[p.sc.k]) p.tags.push(SCN_TAG[p.sc.k]); });
  /* 🏠 ชีวิตลูกบ้าน (lifefeed.js) สลับกับข่าว ฟีดจะได้ไม่มีแต่ตัวเลข */
  let LP=[]; if(window.LIFEFEED&&window.TWSCHED&&!window.VIEW) try{ const own=window.TW_DEMO?[]:(window.TW_LIST||[]), oS=new Set(own.map(d=>d.t)), city=DATA.filter(d=>d.mc!=null&&!oS.has(d.t)&&!/^(GOOG|FOXA|NWS)$/.test(d.t)).sort((a,b)=>b.mc-a.mc).slice(0,14); LP=LIFEFEED.posts({now:new Date(),mineL:own,cityL:city,likes:d=>likes(d,.7)}); }catch(e){} if(window.LIFEFEED) LIFEFEED.last=LP;
  out.sort((a,b)=>b.w-a.w); const L=LP.length?LIFEFEED.mix(out.slice(0,34),LP).slice(0,48):out.slice(0,40); L.forEach(p=>{ p.rp=p.ai||socThread(p); }); return SOC_CACHE=L; }
/* 🎁 สรุปปีหมู่บ้านหุ้น (Wrapped) · ช่วง 1 ธ.ค.–15 ม.ค. (ทดสอบ: ?wrap=1) · ใช้ข้อมูลจริงในเครื่องผู้ใช้ + ราคาจริงเท่านั้น */
const WRAP_Y=(()=>{ const n=new Date(); return n.getMonth()===0?n.getFullYear()-1:n.getFullYear(); })();
function wrapSeason(){ if(window.VIEW) return false; if(/[?&]wrap=1/.test(location.search)) return true; const n=new Date(), m=n.getMonth(); return m===11||(m===0&&n.getDate()<=15); }
function viewHit(t){ if(window.VIEW||!t) return; try{ const y=String(new Date().getFullYear()), v=LSget('views',{}); if(v.y!==y){ v.y=y; v.c={}; } v.c=v.c||{}; v.c[t]=(v.c[t]||0)+1; LSset('views',v); }catch(e){} }
const WRAP_TITLE={'เทคโนโลยี':['ชาวเมืองสายชิปร้อน','💻'],'การเงิน':['สายนับเงินไม่พัก','💰'],'เฮลท์แคร์':['สายหมอเม้าท์มอย','💊'],'สินค้าฟุ่มเฟือย':['สายช้อปเปย์ไม่ยั้ง','🛍️'],'สินค้าจำเป็น':['สายตลาดนัดใจเย็น','🛒'],'พลังงาน':['สายปั๊มหัวร้อน','⛽'],'อุตสาหกรรม':['สายช่างเหล็กกล้ามโต','🏗️'],'สาธารณูปโภค':['สายชิลไฟไม่เคยดับ','💡'],'อสังหาริมทรัพย์':['สายเสี่ยเก็บค่าเช่า','🏢'],'วัสดุ':['สายขุดแร่ขุดทอง','⛏️'],'สื่อสาร':['สายเน็ตไอดอล','📱']};
let YTD=null;
async function ytdLoad(){ if(YTD) return YTD; try{ const r=await fetch('data/ytd.json',{cache:'no-cache'}); if(r.ok){ const j=await r.json(); if(j&&j.y==WRAP_Y) YTD=j.v||{}; } }catch(e){} return YTD=YTD||{}; }
async function ytdOf(t){ const Y=await ytdLoad(); if(Y[t]!=null) return Y[t];
  try{ const h=await bundleGet('hb',t.replace('.','-')); const D=h&&(h.ld||h.d), C=h&&(h.lc||h.c); if(!D||!C) return null; const i=D.findIndex(x=>x>=WRAP_Y+'-01-01'); if(i<1) return null; const b=C[i-1], e=C[C.length-1]; return b&&e?(e/b-1)*100:null; }catch(e){ return null; } }
async function wrapData(){ const my=[...MY_T()].map(t=>DATA.find(d=>d.t===t)).filter(Boolean), st=LSget('streak',{}), v=(LSget('views',{}).c)||{}, held=window.VIEW?[]:PF_HELD();
  const out={n:my.length,days:st.days||0,best:st.best||0,ach:0};
  try{ const s=profStats(myProfileData()); out.ach=ACH.filter(a=>{ const [c,n]=a[3](s); return c>=n; }).length; }catch(e){}
  if(!my.length){ const Y=await ytdLoad(), arr=Object.entries(Y).filter(([t])=>DATA.find(d=>d.t===t)).sort((a,b)=>b[1]-a[1]);
    let top=arr.length?DATA.find(d=>d.t===arr[0][0]):DATA.filter(d=>d.tech&&d.tech.r3m!=null).sort((a,b)=>b.tech.r3m-a.tech.r3m)[0];
    return Object.assign(out,{newbie:1,title:'นักสำรวจหน้าใหม่แห่งหมู่บ้านหุ้น',emo:'🧭',top,why:'ดาวเด่นของเมืองปีนี้',ytd:arr.length?arr[0][1]:null,ytdLab:arr.length?'ตั้งแต่ต้นปี '+WRAP_Y:'3 เดือนล่าสุด',ytdAlt:arr.length?null:top&&top.tech.r3m}); }
  const cnt={}; my.forEach(d=>cnt[d.sec]=(cnt[d.sec]||0)+1); const sec=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0], T=WRAP_TITLE[sec]||['ชาวเมืองสายหลากหลาย','🌈'];
  const divAvg=my.reduce((a,d)=>a+(d.div||0),0)/my.length;
  const title=divAvg>=2.5?'สายปันผลใจเย็น':T[0], emo=divAvg>=2.5?'💌':T[1];
  let top=held.length?DATA.find(d=>d.t===held[0]):null, why='หุ้นที่ถือมูลค่ามากที่สุด';
  if(!top){ const vv=my.filter(d=>v[d.t]).sort((a,b)=>v[b.t]-v[a.t]); top=vv[0]||my.slice().sort((a,b)=>(b.mc||0)-(a.mc||0))[0]; why=vv[0]?'แวะไปดูบ่อยที่สุด '+v[vv[0].t]+' ครั้ง':'ตัวใหญ่สุดที่คุณติดตาม'; }
  return Object.assign(out,{title,emo,sec,secN:cnt[sec],nsec:Object.keys(cnt).length,top,why,ytd:await ytdOf(top.t),ytdLab:'ตั้งแต่ต้นปี '+WRAP_Y}); }
async function openWrapped(){ LSset('wrapSeen',1); window.track&&track('wrapped'); closeP&&closeP(); closePhone(1); const W=await wrapData(), d=W.top, P=x=>x==null?'–':(x>=0?'+':'')+x.toFixed(1)+'%', yv=W.ytd!=null?W.ytd:W.ytdAlt;
  const el=document.createElement('div'); el.id='wrap'; document.body.appendChild(el); let i=0;
  const S=[
    '<div class="wps"><small>ปี '+WRAP_Y+' ของคุณในหมู่บ้านหุ้น</small><div class="wemo">'+W.emo+'</div><h2>'+W.title+'</h2>'+(W.newbie?'<p>ยังไม่ได้ติดดาวหุ้นสักตัว ปีหน้ามาสำรวจเมืองด้วยกันนะ</p>':'<p>ติดตาม <b>'+W.n+'</b> ตัว จาก <b>'+W.nsec+'</b> กลุ่ม<br>กลุ่ม'+W.sec+'มากที่สุด <b>'+W.secN+'</b> ตัว</p>')+'</div>',
    d?'<div class="wps"><small>'+(W.newbie?'ดาวเด่นประจำปีของเมือง':'ลูกรักประจำปี')+'</small><div class="wch" id="wch">'+charSVG(d)+'</div><h2>'+roleOf(d)+'</h2><p>@'+d.t.toLowerCase()+' · '+W.why+'</p><div class="wytd '+((yv||0)>=0?'up':'dn')+'">'+P(yv)+'<small>'+W.ytdLab+'</small></div></div>':'',
    '<div class="wps"><small>สรุปปี '+WRAP_Y+'</small><div class="wcard"><div class="wemo s">'+W.emo+'</div><b>'+W.title+'</b>'+(d?'<div class="wch s" id="wch3">'+charSVG(d)+'</div><div>'+(W.newbie?'ดาวเด่นของเมือง':'ลูกรัก')+': <b>'+roleOf(d)+'</b> '+P(yv)+'</div>':'')+'<div class="wst"><span><b>'+W.days+'</b>วันที่เข้าเมือง</span><span><b>'+W.best+'</b>วันติดสูงสุด 🔥</span><span><b>'+W.ach+'</b>เหรียญ</span></div></div><button type="button" class="btn wsh">📤 แชร์การ์ดนี้ (9:16)</button></div>'
  ].filter(Boolean);
  const close=()=>{ el.remove(); };
  const show=()=>{ el.innerHTML='<div class="wbg"></div><div class="wwrap"><div class="stbars">'+S.map((_,j)=>'<i><b style="width:'+(j<=i?100:0)+'%"></b></i>').join('')+'</div><button type="button" class="stx" aria-label="ปิด">✕</button>'+S[i]+'<div class="wtap l"></div><div class="wtap r"></div><div class="wnote">ข้อมูลจริงจากการใช้งานในเครื่องนี้และราคาจริง · ไม่ใช่คำแนะนำการลงทุน</div></div>';
    el.querySelector('.stx').onclick=close; el.querySelector('.wtap.l').onclick=()=>{ if(i>0){ i--; show(); } }; el.querySelector('.wtap.r').onclick=()=>{ if(i<S.length-1){ i++; show(); } else close(); };
    const sh=el.querySelector('.wsh'); if(sh) sh.onclick=e=>{ e.stopPropagation(); window.shareImg&&shareImg({scene:el.querySelector('#wch3'),title:'สรุปปี '+WRAP_Y+' ของฉัน',sub:W.emo+' '+W.title,badge:d&&yv!=null?{t:d.t+' '+P(yv)+' ('+W.ytdLab+')',up:yv>=0}:null,lines:[(W.newbie?'ดาวเด่นของเมือง: ':'ลูกรักประจำปี: ')+(d?roleOf(d)+' @'+d.t.toLowerCase():'–'),'เข้าเมือง '+W.days+' วัน · ติดกันสูงสุด '+W.best+' วัน 🔥 · '+W.ach+' เหรียญ'],cap:'มาดูว่าคุณเป็นชาวเมืองสายไหน ที่หมู่บ้านหุ้น',bg:['#2a1250','#d4467a'],boxH:1000,name:'wrapped-'+WRAP_Y}); }; };
  show(); }
function wrapPinHTML(){ return '<button type="button" class="wpin" data-wrap="1"><b>🎁 สรุปปี '+WRAP_Y+' ของคุณมาแล้ว</b><small>ดูว่าคุณเป็นชาวเมืองสายไหน แล้วแชร์การ์ดได้</small><em>›</em></button>'; }
/* 🔔 หุ้นของฉันวันนี้ (world.js) · ข้อมูลเสริมโหลดเงียบๆ แล้ววาดฟีดใหม่ถ้าเปิดอยู่ */
function myStocks(){ const m=MY_T(); return DATA.filter(d=>m.has(d.t)); }
function myAlerts(){ return window.WORLD?WORLD.alerts(myStocks(),window.EVENTS||{}):[]; }
/* ข้อมูลที่ใช้เฉพาะในมือถือ/ฟีด/การ์ดหุ้น/บทเรียน (data/levels.json + data/fed.json) และฉากมีม (memes.js):
   ไม่โหลดตอนเปิดหน้า · โหลดตอนเปิดครั้งแรก แล้วล้างแคชฟีด + วาดหน้าที่เปิดอยู่ใหม่ */
let FD_P=null, MEME_P=null;
function phRefresh(){ try{ if(!phOn()) return; const p=document.querySelector('#phone .phscr').dataset.p; if(/^(feed|feedmine|feednews|alerts|world)$/.test(p||'')) openPhone(p); }catch(e){} }
function feedData(){ return FD_P||(FD_P=Promise.all([window.PLACEVIEW?null:svLoad('placeview.js').catch(()=>null),window.LVL?LVL.load():null,window.WORLD?WORLD.loadFed():null]).then(()=>{ SOC_CACHE=null; STORY_CACHE=null; phRefresh(); })); }
function memesLoad(){ if(window.MEME_HAS) return Promise.resolve(); return MEME_P||(MEME_P=svLoad('memes.js').then(()=>{ SOC_CACHE=null; STORY_CACHE=null; phRefresh(); },e=>{ MEME_P=null; throw e; })); }
/* การ์ดพิเศษในฟีด: โชว์เต็มทีละใบตามความสำคัญของวันนั้น ใบอื่นยุบเป็นปุ่มเล็ก */
function feedSpecialHTML(){ const S=[], AL=window.VIEW||!window.WORLD?[]:myAlerts(), hot=AL.some(a=>a.sev>=3), wrapSeen=!!LSget('wrapSeen',0);
  if(AL.length&&hot) S.push({k:'alerts',html:WORLD.alertsHTML(AL,3),chip:'🔔 หุ้นของฉัน '+AL.length+' เรื่อง'});
  if(feedWeekend()) S.push({k:'arena',html:arenaHTML(),chip:'🥊 ศึกสุดสัปดาห์'});
  if(wrapSeason()&&!wrapSeen) S.push({k:'wrap',html:wrapPinHTML(),chip:'🎁 สรุปปี '+WRAP_Y});
  if(AL.length&&!hot) S.push({k:'alerts',html:WORLD.alertsHTML(AL,3),chip:'🔔 หุ้นของฉัน '+AL.length+' เรื่อง'});
  if(wrapSeason()&&wrapSeen) S.push({k:'wrap',html:wrapPinHTML(),chip:'🎁 สรุปปี '+WRAP_Y});
  if(!S.length) return ''; const rest=S.slice(1);
  return S[0].html+(rest.length?'<div class="fspc">'+rest.map(x=>'<button type="button" data-fsp="'+x.k+'">'+x.chip+' ›</button>').join('')+'</div>':''); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-fsp]'); if(!b) return; e.preventDefault(); const k=b.dataset.fsp;
  if(k==='alerts') openPhone('alerts'); else if(k==='wrap') openWrapped(); else if(k==='arena'){ const pr=arenaPair(); if(pr) openFight(pr[0].t,pr[1].t); } });
function alertsFeedHTML(){ if(window.VIEW||!window.WORLD) return ''; const L=myAlerts(); return L.length?WORLD.alertsHTML(L,3):''; }
/* 🌡️ โหมดสีวันนี้: ระบายพื้นใต้ตึกทุกหลังตาม % วันนี้ (ชั้นซ้อนบนแผนที่ ไม่วาดเมืองใหม่) */
window.HEAT_ON=false;
function heatOverlay(){ const fx=$('#fxl'); if(!fx) return; let s=fx.querySelector('#heatov'); if(s) s.remove(); if(!window.HEAT_ON) return;
  const NS='http://www.w3.org/2000/svg'; s=document.createElementNS(NS,'svg'); s.id='heatov'; s.setAttribute('viewBox','0 0 '+CW+' '+CH); s.style.cssText='position:absolute;left:0;top:0;width:'+CW+'px;height:'+CH+'px;overflow:visible;pointer-events:none';
  const BY={}; DATA.forEach(d=>BY[d.t]=d); let h='';
  const col=v=>{ const k=Math.max(-1,Math.min(1,v/3)), a=Math.abs(k); return k>=0?'rgba(22,170,90,'+(0.25+0.55*a).toFixed(2)+')':'rgba(225,55,55,'+(0.25+0.55*a).toFixed(2)+')'; };
  Object.keys(HQ_AT).forEach(t=>{ const d=BY[t], q=HQ_AT[t]; if(!d||d.chg==null||!q||!q.c) return; const c=q.c, P=[iso(c.gx,c.gy),iso(c.gx+c.W,c.gy),iso(c.gx+c.W,c.gy+c.D),iso(c.gx,c.gy+c.D)];
    h+='<polygon points="'+P.map(p=>p[0].toFixed(0)+','+p[1].toFixed(0)).join(' ')+'" fill="'+col(d.chg)+'"/>';
    if(q.open){ const m=iso(c.gx+c.W/2,c.gy+c.D/2,0), txt=(d.chg>0?'+':'')+d.chg.toFixed(1)+'%', w=txt.length*15+22;
      h+='<g transform="translate('+m[0].toFixed(0)+','+(m[1]+28).toFixed(0)+')"><rect x="'+(-w/2)+'" y="-17" width="'+w+'" height="34" rx="17" fill="'+(d.chg>=0?'#138a4c':'#c62f2f')+'"/><text y="7" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">'+txt+'</text></g>'; } });
  s.innerHTML=h; fx.appendChild(s); }
function heatToggle(){ window.HEAT_ON=!window.HEAT_ON; heatOverlay(); { const f=$('#heatFab'); if(f){ f.classList.toggle('on',!!window.HEAT_ON); f.setAttribute('aria-pressed',!!window.HEAT_ON); } } const b=$('#heatBtn'); if(b){ b.setAttribute('aria-pressed',window.HEAT_ON); b.classList.toggle('on',window.HEAT_ON); }
  if(window.HEAT_ON){ const m='🌡️ สีวันนี้: เขียว = ขึ้น · แดง = ลง (ยิ่งเข้มยิ่งแรง)'; if(window.UIQ) UIQ.toast(m); } window.track&&track('heatmode'); }
/* 🥊 ศึกสุดสัปดาห์: ตลาดปิด (เสาร์-อาทิตย์ตามเวลานิวยอร์ก) จับคู่ปรับจริง 1 คู่ต่อสัปดาห์ ชกด้วยตัวเลขพื้นฐานจากราคาปิดวันศุกร์ */
function arenaPair(){ const my=MY_T(), wk=(()=>{ const d=new Date(feedSession()+'T12:00:00Z'); return Math.floor(d/6048e5); })(), BY=socNet().BY, L=[];
  (typeof RELS!=='undefined'?RELS:[]).forEach(r=>{ if(r[2]!=='r') return; const a=BY[r[0]], b=BY[r[1]]; if(!a||!b||a.mc==null||b.mc==null) return; L.push([a,b,(my.has(a.t)||my.has(b.t))?1:0]); });
  if(!L.length) return null; const M=L.filter(x=>x[2]), P=M.length?M:L; const x=P[Math.abs(hqSeed('arena'+wk))%P.length]; return [x[0],x[1]]; }
function arenaHTML(){ const pr=arenaPair(); if(!pr) return ''; const [a,b]=pr, P=v=>v==null?'–':(v>=0?'+':'')+v.toFixed(1)+'%', r5=d=>d.tech&&d.tech.r5;
  return '<div class="arena"><div class="arh"><b>🥊 ศึกสุดสัปดาห์</b><small>ตลาดปิด · คู่ปรับตัวจริง ชกด้วยตัวเลขจากราคาปิดวันศุกร์</small></div><div class="arv"><div>'+socAv(a,46)+'<b>'+a.t+'</b><small>'+roleOf(a)+'</small><i class="'+((r5(a)||0)>=0?'up':'dn')+'">สัปดาห์นี้ '+P(r5(a))+'</i></div><em>VS</em><div>'+socAv(b,46)+'<b>'+b.t+'</b><small>'+roleOf(b)+'</small><i class="'+((r5(b)||0)>=0?'up':'dn')+'">สัปดาห์นี้ '+P(r5(b))+'</i></div></div><button type="button" class="btn arbtn" data-arena="'+a.t+','+b.t+'">🔔 เริ่มชก</button></div>'; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-arena]'); if(b){ e.preventDefault(); const [x,y]=b.dataset.arena.split(','); openFight(x,y); return; }
  const w=e.target.closest&&e.target.closest('[data-wrap]'); if(w){ e.preventDefault(); openWrapped(); } });
const SCN_TAG={deal:'#ดีลธุรกิจ',bench:'#คู่หู',tug:'#ศึกคู่แข่ง',selfie:'#ขึ้นยกแผง',flex:'#เขียวคนเดียว',night:'#คิดถึงราคาเก่า',stage:'#งบการเงิน',truck:'#เข้าดัชนี',mail:'#ปันผล',party:'#พุ่งแรง',rain:'#ร่วงแรง',laptop:'#ข่าวใหม่',space:'#วันหยุด',beach:'#วันหยุด',couch:'#วันหยุด',fish:'#วันหยุด',void:'#วันหยุด'};
/* เสาร์-อาทิตย์ (เวลาอเมริกา) ตลาดปิด · ทดสอบได้ด้วย ?wkend=1 */
function feedWeekend(){ if(/[?&]wkend=1/.test(location.search)) return true; if(/[?&]wkend=0/.test(location.search)) return false; try{ const w=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short'}).format(new Date()); return w==='Sat'||w==='Sun'; }catch(e){ return false; } }
/* วันที่ของราคาปิดล่าสุด (เหมือนบอท) */
function feedSession(){ try{ const f=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'numeric',hour12:false}).formatToParts(new Date()), g=k=>(f.find(x=>x.type===k)||{}).value;
    const d=new Date(g('year')+'-'+g('month')+'-'+g('day')+'T12:00:00Z'); if(+g('hour')%24<16) d.setUTCDate(d.getUTCDate()-1); while(d.getUTCDay()===0||d.getUTCDay()===6) d.setUTCDate(d.getUTCDate()-1); return d.toISOString().slice(0,10); }catch(e){ return US_DAY; } }
const fdd=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5);
/* 🏖️ วันหยุด: หุ้นไปพักผ่อนตามผลงานจริงทั้งสัปดาห์ (r5) · มุกแนวไซไฟเพี้ยนๆ ตัวละครของเราเอง */
function weekendPosts(my){ const P=v=>(v>=0?'+':'')+v.toFixed(1)+'%', now=Date.now()/1000, res=[], r5=d=>d.tech.r5;
  const C=DATA.filter(d=>d.tech&&d.tech.r5!=null&&d.px), big=(a,b)=>(b.mc||0)-(a.mc||0);
  const G=C.filter(d=>r5(d)>=2&&!my.has(d.t)).sort((a,b)=>r5(b)-r5(a)).slice(0,5), Lo=C.filter(d=>r5(d)<=-2&&!my.has(d.t)).sort((a,b)=>r5(a)-r5(b)).slice(0,4), F=C.filter(d=>Math.abs(r5(d))<2&&!my.has(d.t)).sort(big).slice(0,2);
  const mix=[], gi=[...G], li=[...Lo], fi=[...F]; C.filter(d=>my.has(d.t)).forEach(d=>mix.push(d));
  for(let i=0;i<8;i++){ [gi,li,gi,fi][i%4].length&&mix.push([gi,li,gi,fi][i%4].shift()); } [...gi,...li,...fi].forEach(d=>mix.push(d));
  const UPK=['space','beach','party','beach','space'], DNK=['void','fish','rain','fish']; let ui=0, di=0;
  const TX={space:['ทั้งสัปดาห์ {p} 🚀 ตลาดปิดแล้ว ขอขับยานไปเที่ยวดาวข้างๆ จันทร์เจอกัน','สัปดาห์นี้ {p} 🛸 ขอฉลองนอกโลกหน่อย ใครจะไปด้วยยกมือ'],
    beach:['สัปดาห์นี้ {p} 🍦 กำลังดี ขอไปนั่งกินไอติมริมทะเล','ทั้งสัปดาห์ {p} ☀️ เหนื่อยมาทั้งอาทิตย์ ขอพักร้อนแป๊บ'],
    party:['ปิดสัปดาห์ {p} 🎉 คืนนี้เลี้ยงทั้งซอย','สัปดาห์นี้ {p} 🪩 เปิดเพลงดังๆ ได้เลย'],
    couch:['สัปดาห์นี้ {p} ไม่ขึ้นไม่ลง 😴 ขอนอนดูทีวีทั้งวัน','ทั้งสัปดาห์ {p} … เงียบๆ แบบนี้ก็ดี ขอนอนก่อน'],
    fish:['สัปดาห์นี้ {p} 🎣 ไปตกปลาทำใจ ได้รองเท้ามาข้างนึง','ทั้งสัปดาห์ {p} ขอไปนั่งริมบึงเงียบๆ'],
    rain:['สัปดาห์นี้ {p} 🌧️ ฝนตกทั้งอาทิตย์ ขอไอติมสักโคน','ทั้งสัปดาห์ {p} … กอดหมอนรอวันจันทร์'],
    void:['สัปดาห์นี้ {p} … ขอลอยไปไกลๆ สักพัก 🌌','ทั้งสัปดาห์ {p} … ในจักรวาลคู่ขนาน ผมคงเขียวอยู่']};
  const MM={space:['สัปดาห์นี้ {p}','ขอขับยานไปเที่ยวดาวข้างๆ 🛸'],beach:['สัปดาห์นี้ {p} 🍦','เสาร์นี้ขอไปทะเล'],party:['ปิดสัปดาห์ {p}','คืนนี้เลี้ยงทั้งซอย 🎉'],couch:['สัปดาห์นี้ {p}','ไม่ขึ้นไม่ลง… ขอนอนดูทีวี'],
    fish:['สัปดาห์นี้ {p}','ไปตกปลา ได้รองเท้ามา 1 ข้าง'],rain:['สัปดาห์นี้ {p}','ฝนตกทั้งอาทิตย์ 🍦'],void:['สัปดาห์นี้ {p} …','ในจักรวาลคู่ขนาน ผมคงเขียวอยู่']};
  mix.slice(0,14).forEach((d,i)=>{ const r=r5(d), k=r>=2?UPK[ui++%UPK.length]:r<=-2?(r<=-8&&di===0?(di++,'void'):DNK[di++%DNK.length]):'couch', f=x=>x.replace('{p}',P(r)), mine=my.has(d.t);
    res.push({k:d.t+':w:'+TODAY,d,ts:now-3600*(1+i%9),mine,v:r,wk:1,w:(mine?80:60)-i,txt:f(pk(TX[k],d.t)),tags:['#วันหยุด'],likes:Math.round((Math.log10(Math.max(1,(d.mc||1)*10))*120+Math.abs(r)*60)),
      sc:{k,a:d,top:f(MM[k][0]),bot:f(MM[k][1]),cap:d.t+' ทั้งสัปดาห์ '+P(r)+' · ราคาปิดล่าสุด $'+d.px.toFixed(2),st:''}}); });
  return res; }
/* รวมฉาก (เดิมคือสตอรี่) เข้าไปในโพสต์: ฉากของหุ้นตัวเดียวติดเป็นรูปในโพสต์ของตัวนั้น · ฉากคู่/กลุ่มเป็นโพสต์ร่วม */
function feedScenes(out,my){ const L=storyList(), P=v=>(v>=0?'+':'')+v.toFixed(1)+'%', now=Date.now()/1000, DUO=['deal','bench','tug','selfie','point3','nope','peek','split','yell','giant','chase','distract','twins'];
  L.forEach((o,i)=>{ const mine=my.has(o.a.t)||(o.b&&my.has(o.b.t)), cap=String(o.cap||''), isNews=cap.indexOf('📰')===0, x=newsOf(o.a);
    if(!DUO.includes(o.k)){ const p=out.find(q=>q.d.t===o.a.t&&!q.sc&&!q.co); if(p){ p.sc=o; p.w+=6; return; } }
    out.push({k:'sc:'+o.k+':'+o.a.t+(o.b?':'+o.b.t:''),d:o.a,co:[o.b,o.c].filter(Boolean),ts:now-3600*(2+i%7),mine,v:o.a.chg,w:(mine?24:9)+Math.abs(o.a.chg||0)+(DUO.includes(o.k)?3:0),
      txt:((o.top||o.bot)?'<b>'+o.top+' '+o.bot+'</b>'+(isNews?'':'<br>'):'')+(isNews?'':cap)+(o.st&&DUO.includes(o.k)?'<br><small>'+o.st+'</small>':''),link:isNews&&x?x:null,sc:o,tags:[],likes:Math.round(Math.log10(Math.max(1,(o.a.mc||1)*10))*140+Math.abs(o.a.chg||0)*90)}); }); }
/* 🔁 ภาคต่อ: อ้างถึงโพสต์เดิม (จากบันทึกของบอท feedlog.json เก็บ 45 วัน) */
function feedFollowups(out,my){ const LOG=(window.FEEDLOG&&FEEDLOG.log)||[], S=feedSession(), P=v=>(v>=0?'+':'')+v.toFixed(1)+'%', now=Date.now()/1000, BY=socNet().BY, seen=new Set();
  const ago=d=>{ const n=fdd(d,S); return n<=0?'วันนี้':n===1?'เมื่อวาน':n+' วันก่อน'; };
  const qts=d=>new Date(d+'T20:00:00Z').getTime()/1000;
  LOG.filter(x=>x.k==='e'&&x.e<S&&fdd(x.e,S)<=3).sort((a,b)=>a.d<b.d?-1:1).forEach(x=>{ const d=BY[x.t]; if(!d||!d.px||seen.has('e'+x.t)) return; if(!(my.has(d.t)||(d.mc||0)>200)) return; seen.add('e'+x.t);
    const ch=(d.px/x.px-1)*100, n=fdd(x.d,x.e), mine=my.has(d.t);
    out.push({k:d.t+':fe:'+x.e,d,ts:now-1200,mine,v:ch,w:(mine?26:12)+Math.abs(ch),txt:'ประกาศงบไปแล้ว! ตั้งแต่โพสต์ลุ้น'+ago(x.d)+' ราคา '+P(ch)+(ch>=0?' 🎉 ขอบคุณที่ลุ้นไปด้วยกัน':' 😅 ไม่เป็นไร ไตรมาสหน้าเอาใหม่'),
      quote:{d,ts:qts(x.d),txt:(n<=0?'วันนี้':n===1?'พรุ่งนี้':'อีก '+n+' วัน')+'ผมประกาศงบ 📊 ลุ้นไปด้วยกันนะ'},tags:['#งบการเงิน','#ภาคต่อ'],likes:Math.round(Math.log10(Math.max(1,(d.mc||1)*10))*130+Math.abs(ch)*90)}); });
  const TD=feedWeekend()?'วันศุกร์':'วันนี้';
  LOG.filter(x=>x.k==='m'&&x.d<S&&fdd(x.d,S)<=3).sort((a,b)=>a.d>b.d?-1:1).forEach(x=>{ const d=BY[x.t]; if(!d||!d.px||d.chg==null||seen.has('m'+x.t)) return; seen.add('m'+x.t);
    if(Math.abs(d.chg)<2) return; const up=d.chg>=0, same=(x.chg>=0)===up, tot=(d.px/x.px-1)*100, mine=my.has(d.t);
    const i=out.findIndex(q=>q.k===d.t+':m:'+TODAY); if(i>=0) out.splice(i,1);
    const arr=x.chg>=0?SOC_UP:SOC_DN, q=arr[Math.abs(hqSeed(x.t+x.d))%arr.length].replace('{p}',P(x.chg));
    out.push({k:d.t+':fm:'+x.d,d,ts:now-2400,mine,v:d.chg,w:(mine?24:6)+Math.abs(d.chg)+4,txt:(same?(up?'ต่อเนื่องอีกวัน! '+TD+' '+P(d.chg)+' 🚀':'ยังไม่จบ… '+TD+'อีก '+P(d.chg)+' 😵'):(up?'ฟื้นแล้ว! '+TD+' '+P(d.chg)+' 💪':'ย่อลงมาบ้าง '+TD+' '+P(d.chg)+' 😮‍💨'))+' · รวมตั้งแต่'+ago(x.d)+' '+P(tot),
      quote:{d,ts:qts(x.d),txt:q},tags:[up?'#พุ่งแรง':'#ร่วงแรง','#ภาคต่อ'],likes:Math.round(Math.log10(Math.max(1,(d.mc||1)*10))*120+Math.abs(d.chg)*90)}); }); }
/* 🏛️ โพสต์ปักหมุดจากเทศบาล: สรุปตลาดสั้นๆ จากตัวเลขจริง */
let SOC_CACHE=null;
/* ===== 💬 แชทเมือง ===== */
let CHAT_CACHE=null;
function chatRooms(){ if(CHAT_CACHE&&CHAT_CACHE.day===TODAY) return CHAT_CACHE.r; let r=[]; try{ r=typeof chatBuild==='function'?chatBuild({DATA,my:MY_T(),today:TODAY,wk:feedWeekend(),macro:(J.macro&&J.macro.num)||{},events:window.EVENTS||{},rels:relsFor,news:d=>newsOf(d)}):[]; }catch(e){ r=[]; } CHAT_CACHE={day:TODAY,r}; return r; }
/* จุดแดงบนไอคอนแชทมุมขวาบนของฟีด */
function chatDot(){ const i=document.querySelector('.phct i'); if(!i) return; let n=0; try{ n=chatRooms().reduce((a,r)=>a+chatUnread(r),0); }catch(e){} i.textContent=n>9?'9+':n||''; }
function chatSeen(){ const o=LSget('chatSeen',{}); return o.day===TODAY?o:{day:TODAY,ids:{}}; }
const chatUnread=R=>Math.max(0,R.msgs.length-(chatSeen().ids[R.id]||0));
const chatTime=ts=>new Date(ts*1000).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Bangkok'});
function chatsHTML(){ const R=chatRooms(); if(!R.length) return '<div class="phempty">ยังไม่มีแชทวันนี้</div>';
  return '<div class="chlist">'+R.map(r=>{ const m=r.msgs[r.msgs.length-1], u=chatUnread(r);
    const av=r.kind==='g'?'<span class="chgav">'+r.emo+'</span>':'<span class="chduo">'+socAv(r.a,34)+socAv(r.b,24)+'</span>';
    return '<button type="button" class="chrow'+(u?' un':'')+'" data-c="'+r.id+'">'+av+'<span class="chmid"><b>'+(r.kind==='g'?r.name+' <small>('+r.mem.length+')</small>':r.name+(r.rel.type==='r'?' <small>⚔️ คู่แข่ง</small>':' <small>🤝 คู่หู</small>'))+'</b><span>'+(r.kind==='g'?m.d.t+': ':'')+(m.t||(m.s?'ส่ง GIF':''))+'</span></span><span class="chend"><small>'+chatTime(m.ts)+'</small>'+(u?'<i>'+u+'</i>':'')+'</span></button>'; }).join('')+'</div><div class="snote">แชทของตัวละครหุ้น สร้างจากราคา ข่าว และความสัมพันธ์จริงของวันนี้ · เป็นคำพูดตัวการ์ตูน ไม่ใช่คำพูดของบริษัท</div>'; }
function chatRoomHTML(id){ const r=chatRooms().find(x=>x.id===id); if(!r) return '<div class="phempty">แชทนี้หายไปแล้ว</div>';
  const o=chatSeen(); o.ids[id]=r.msgs.length; LSset('chatSeen',o);
  let prev=null; const body=r.msgs.map((m,i)=>{ const right=r.kind==='d'&&m.d===r.b, same=prev===m.d; prev=m.d;
    return '<div class="chm'+(right?' r':'')+(same?' same':'')+'">'+(right||same?'<span class="chsp"></span>':socAv(m.d,30,1))+'<div class="chb">'+(!right&&!same&&r.kind==='g'?'<small class="tap" data-u="'+m.d.t+'">'+roleOf(m.d)+' · '+m.d.t+'</small>':'')+(m.t?'<div class="chtx">'+m.t+'</div>':'')+(m.s?stkHTML(m.s,id+i):'')+'<em>'+chatTime(m.ts)+'</em></div></div>'; }).join('');
  const head=r.kind==='g'?'<div class="chhead"><span class="chgav sm">'+r.emo+'</span><div><b>'+r.name+'</b><small>ย่าน'+r.sec+' · วันนี้เฉลี่ย '+(r.avg>=0?'+':'')+r.avg.toFixed(1)+'%</small></div></div><div class="chmem">'+r.mem.map(d=>socAv(d,26,1)).join('')+'</div>'
    :'<div class="chhead"><span class="chduo">'+socAv(r.a,30,1)+socAv(r.b,22,1)+'</span><div><b>'+r.name+'</b><small>'+(r.rel.type==='r'?'⚔️ คู่แข่ง':'🤝 คู่หู')+(r.rel.note?' · '+r.rel.note:'')+'</small></div></div>';
  return head+'<div class="chbody">'+body+'</div><div class="chfoot">🔒 คุณกำลังแอบอ่าน · พิมพ์ตอบไม่ได้</div>'; }
const socAgo=ts=>{ const s=Date.now()/1000-ts; return s<3600?Math.max(1,Math.round(s/60))+' นาที':s<86400?Math.round(s/3600)+' ชม.':Math.round(s/86400)+' วัน'; };
const socAv=(d,k,tap)=>'<span class="sav'+(tap?' tap':'')+'" data-u="'+d.t+'" style="width:'+k+'px;height:'+k+'px">'+charSVG(d)+'</span>';
const socName=d=>'<b class="tap" data-u="'+d.t+'">'+roleOf(d)+'</b>';
function socLiked(){ try{ return JSON.parse(localStorage.getItem('socLike')||'[]'); }catch(e){ return []; } }
function postHTML(p,full){ const L=socLiked(), on=L.includes(p.k), lk=socLikers(p), nm=lk.slice(0,2).map(o=>o.t).join(', ');
  const co=p.co&&p.co.length?p.co:null;
  return '<article class="spost'+(p.mine?' mine':'')+'" data-k="'+p.k+'">'+socAv(p.d,40,1)+'<div class="sbody"><div class="shead">'+socName(p.d)+(co?' <i class="sco">กับ</i> '+co.map(o=>'<b class="tap" data-u="'+o.t+'">@'+o.t.toLowerCase()+'</b>').join(' '):'')+' <span>'+(co?'':'@'+p.d.t.toLowerCase()+' · ')+socAgo(p.ts)+'</span></div><div class="stxt">'+p.txt+'</div>'
    +(p.quote?'<div class="squote">'+socAv(p.quote.d,20)+'<div><b>@'+p.quote.d.t.toLowerCase()+'</b> <span>· '+socAgo(p.quote.ts)+'</span><div>'+p.quote.txt+'</div></div></div>':'')
    +(p.sc&&(full||p._img)?'<button type="button" class="spimg'+(p.sc.pl?' lfv':'')+'" data-k="'+p.k+'" aria-label="ดูภาพเต็มจอ"><div class="spv'+(p.sc.pl?' lfv':'')+'" style="background:'+(window.MEME_HAS&&MEME_HAS(p.sc.k)?'#101218':(SCN_BG[p.sc.k]||SCN_BG.plain))+'">'+sceneHTML(p.sc)+'<div class="mtop">'+p.sc.top+'</div><div class="mbot">'+p.sc.bot+'</div></div></button>':'')
    +(p.poll?LIFEFEED.pollHTML(p):'')
    +(p.tags&&p.tags.length?'<div class="stags">'+p.tags.map(t=>'<button type="button" class="stag" data-g="'+t.slice(1)+'">'+t+'</button>').join('')+'</div>':'')
    +(p.link?'<a class="slink" href="'+newsEsc(p.link.u||'#')+'" target="_blank" rel="noopener noreferrer"><b>'+newsEsc(p.link.t)+'</b><small>'+newsEsc(p.link.p||'')+' ↗</small></a>':'')
    +(p.d.chg!=null&&!p.life?'<div class="schips">'+[p.d].concat(co||[]).map(o=>'<div class="schip '+((p.wk?o.tech.r5:o.chg)>=0?'up':'dn')+'">'+(co?o.t+' ':'')+'$'+(o.px||0).toFixed(2)+' · '+(p.wk?sgn(o.tech.r5)+' สัปดาห์นี้':sgn(o.chg))+'</div>').join('')+'</div>':'')
    +(lk.length?'<button type="button" class="slikers" data-k="'+p.k+'">❤️ ถูกใจโดย <b>'+nm+'</b>'+(lk.length>2||p.likes>2?' และอีก '+(p.likes+lk.length-2).toLocaleString('en-US'):'')+'</button>':'')
    +(full?(p.rp.length?'<div class="sreps full">'+p.rp.map(r=>'<div class="srep">'+socAv(r.d,30,1)+'<div class="srb"><div>'+socName(r.d)+' <span>@'+r.d.t.toLowerCase()+(r.to?' · ตอบกลับ @'+r.to.toLowerCase():'')+'</span></div><div>'+r.t+'</div>'+stkHTML(r.s,p.k+r.d.t)+'</div></div>'+(r.back?'<div class="srep sub">'+socAv(p.d,26,1)+'<div class="srb"><div>'+socName(p.d)+' <span>ตอบกลับ @'+r.d.t.toLowerCase()+'</span></div><div>'+r.back+'</div></div></div>':'')).join('')+'</div>':'<div class="snote">ยังไม่มีใครคอมเมนต์</div>')
      :(p.rp.length?'<div class="sreps">'+p.rp.slice(0,1).map(r=>'<div class="srep">'+socAv(r.d,24,1)+'<span><b>@'+r.d.t.toLowerCase()+'</b> '+r.t+' '+(STK[r.s]?STK[r.s][0]:'')+'</span></div>').join('')+(p.rp.length>1?'<button type="button" class="smore" data-k="'+p.k+'">ดูคอมเมนต์ทั้งหมด '+p.rp.length+' รายการ</button>':'')+'</div>':''))
    +'<div class="sact"><button type="button" class="scm" data-k="'+p.k+'">💬 '+p.rp.length+'</button><button type="button" class="slike'+(on?' on':'')+'" data-k="'+p.k+'" data-l="'+p.likes+'">'+(on?'❤️':'🤍')+' '+(p.likes+lk.length+(on?1:0)).toLocaleString('en-US')+'</button></div></div></article>'; }
/* ข้อมูลจริงที่ส่งให้เพจข่าว (newspages.js) */
function npCtx(){ const M=(J.macro&&J.macro.num)||{}, WK=feedWeekend(), sec={}; DATA.forEach(d=>{ if(d.chg!=null) (sec[d.sec]=sec[d.sec]||[]).push(d.chg); }); const mv=M.spx?M.spx.d1:null, q=quizToday();
  return {data:DATA,news:newsOf,av:(d,k)=>socAv(d,k),updated:J.updated_at,today:US_DAY,events:window.EVENTS||{},star:getW(),macro:macroBannerItems(J.macro),paper:paperWeekInfo().full,quiz:q?{q:q.m[1],a:q.a,b:q.b,done:LSget('quiz',{}).day===TODAY}:null,
    sectors:Object.entries(sec).filter(([k,a])=>a.length>=5).map(([k,a])=>[k,a.reduce((x,v)=>x+v,0)/a.length]).sort((a,b)=>b[1]-a[1]),
    mood:WK?'🏖️ ตลาดปิด สรุปวันทำการล่าสุด':mv==null?'สรุปวันทำการล่าสุด':mv>=1?'🚀 ทั้งเมืองยิ้ม ตลาดขึ้นแรง':mv<=-1?'🌧️ วันที่ตลาดลงแรง':mv>=0?'🌤️ ตลาดบวกเบาๆ':'🌥️ ตลาดลบเบาๆ'}; }
if(window.NEWSPG){ NEWSPG.open=id=>openPhone('page:'+id); NEWSPG.act=a=>{ window.track&&track('np-'+a.split(':')[0]); if(a[0]==='s'&&a[1]===':') openPhone('prof:'+a.slice(2)); else if(a==='world'||a==='heat') openPhone(a); else phLaunch(()=>menuAct(a)); }; }
const segHTML=k=>'<div class="sseg">'+[['all','ทั้งเมือง'],['mine','⭐ ที่ติดดาว'],['news','📰 เพจข่าว']].map(x=>'<button type="button" data-f="'+x[0]+'" aria-pressed="'+(x[0]===k)+'">'+x[1]+'</button>').join('')+'</div>';
/* เรื่องของตัวที่ติดดาว (งบ ปันผล ราคาขยับแรง) อยู่บนสุดของแท็บ ⭐ */
function starTopHTML(){ if(!window.WORLD||window.VIEW) return ''; const W=getW(), L=WORLD.alerts(DATA.filter(d=>W.has(d.t)),window.EVENTS||{}); return L.length?WORLD.alertsHTML(L,5).replace('🔔 หุ้นของฉันวันนี้','⭐ เรื่องของตัวที่ติดดาว').replace(/<button type="button" class="wmore"[^]*?<\/button>/,''):''; }
function feedHTML(mineOnly,tag){ const W=getW(); let P=socPosts().filter(p=>!mineOnly||W.has(p.d.t)||(p.co||[]).some(o=>W.has(o.t))); if(tag) P=P.filter(p=>p.tags&&p.tags.includes('#'+tag));
  let n=0, last=null; P.forEach(p=>{ p._img=p.sc&&n<14&&p.sc.k!==last?(n++,1):0; last=p._img?p.sc.k:null; });   // รูปฉากไม่เกิน 10 โพสต์ (กันหน่วง) · ฉากแบบเดียวกันไม่ติดกัน
  const cnt={}; socPosts().forEach(p=>(p.tags||[]).forEach(t=>cnt[t]=(cnt[t]||0)+1)); const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const sv=storySeen(), SR=P.filter(p=>p.sc).slice(0,20).map(p=>{ p.sc._k=p.k; p.sc._co=p.co; return p.sc; }), seenK=o=>sv.includes(o._k);
  FEED_ST=SR.filter(o=>!seenK(o)).concat(SR.filter(seenK));   // ยังไม่อ่านขึ้นก่อน
  const ring=FEED_ST.length?'<div class="sstories">'+FEED_ST.map((o,i)=>{ const b=o._co&&o._co[0]; return '<button type="button" class="sring'+(seenK(o)?' seen':'')+(b?' duo':'')+'" data-i="'+i+'" data-k="'+o._k+'">'+socAv(o.a,52)+(b?socAv(b,26):'')+'<small>'+o.a.t+(b?'+'+b.t:'')+'</small></button>'; }).join('')+'</div>':'';
  return ring+(tag?'':segHTML(mineOnly?'mine':'all'))
   +(top.length&&!mineOnly?'<div class="strend">'+(tag?'':'<span>🔥 กำลังมา</span>')+top.map(([t,c])=>'<button type="button" class="stag'+(tag&&t==='#'+tag?' on':'')+'" data-g="'+t.slice(1)+'">'+t+' <small>'+c+'</small></button>').join('')+'</div>':'')
   +(mineOnly?starTopHTML():tag?'':feedSpecialHTML())
   +(P.length?(!mineOnly&&!tag&&window.NEWSPG?NEWSPG.weave(P.map(p=>postHTML(p,false)),npCtx(),socAgo):P.map(p=>postHTML(p,false)).join('')):'<div class="phempty" style="color:var(--sv-faint)">'+(mineOnly?(W.size?'วันนี้ตัวที่ติดดาวยังไม่มีโพสต์ใหม่':'⭐ ยังไม่ได้ติดดาวตัวไหน<br><small>กดดาวที่หุ้นที่สนใจ แล้วเรื่องของตัวนั้นจะมารวมอยู่ตรงนี้</small>'):'ยังไม่มีโพสต์')+'</div>')
   +'<div class="snote">โพสต์ รูปการ์ตูน คอมเมนต์ และการกดใจของตัวละคร สร้างจากราคา/ข่าวจริงและความสัมพันธ์จริงของบริษัท (คู่แข่ง/คู่ค้า) เขียนเป็นคำพูดตัวการ์ตูน ไม่ใช่คำพูดของบริษัทหรือผู้บริหาร</div>'; }
/* โปรไฟล์หุ้น (ในมือถือ) · ติดตาม = ติดดาว */
function profHTML(t,tab){ const N=socNet(), d=N.BY[t]; if(!d) return '<div class="phempty">ไม่พบ</div>'; const m=socMood(d), W=getW(), fol=[...N.fol[t]].map(x=>N.BY[x]).filter(Boolean), fan=[...N.fan[t]].map(x=>N.BY[x]).filter(Boolean), me=W.has(t);
  const mutual=fan.filter(o=>W.has(o.t)), H=HQ_AT[t], city=H&&CITIES[H.c.city], posts=socPosts().filter(p=>p.d.t===t);
  const cap=d.mc?(d.mc>=1000?(d.mc/1000).toFixed(1)+' ล้านล้าน$':Math.round(d.mc)+' พันล้าน$'):'';   // mc ในข้อมูลเป็นหน่วยพันล้านดอลลาร์
  const list=a=>a.length?a.sort((x,y)=>(y.mc||0)-(x.mc||0)).map(o=>{ const rt=relType(t,o.t); return '<div class="srow tap" data-u="'+o.t+'">'+socAv(o,40)+'<div><b>'+roleOf(o)+'</b><small>@'+o.t.toLowerCase()+(rt==='f'?' · 🤝 คู่หู':rt==='r'?' · ⚔️ คู่แข่ง':o.sec===d.sec?' · กลุ่มเดียวกัน':'')+'</small></div><span class="'+((o.chg||0)>=0?'up':'dn')+'">'+(o.chg!=null?sgn(o.chg):'')+'</span></div>'; }).join(''):'<div class="snote">—</div>';
  return '<div class="sprof"><div class="spbig">'+charSVG(d)+'</div><h3>'+roleOf(d)+'</h3><div class="sphandle">@'+t.toLowerCase()+' · '+newsEsc(d.n||'')+'</div>'
    +'<div class="spbio">🏢 กลุ่ม'+d.sec+(city?' · 📍 '+city.n:'')+(cap?' · 💰 '+cap:'')+'<br>วันนี้รู้สึก: <b>'+m.e+' '+m.t+'</b>'+(d.chg!=null?' (<span class="'+(d.chg>=0?'up':'dn')+'">'+sgn(d.chg)+'</span>)':'')+'</div>'
    +'<div class="spstat"><button type="button" data-tab="posts"><b>'+posts.length+'</b><small>โพสต์</small></button><button type="button" data-tab="fan"><b>'+(fan.length+(me?1:0))+'</b><small>ผู้ติดตาม</small></button><button type="button" data-tab="fol"><b>'+fol.length+'</b><small>กำลังติดตาม</small></button></div>'
    +(mutual.length?'<div class="spmut">ตามโดย '+mutual.slice(0,2).map(o=>o.t).join(', ')+(mutual.length>2?' และอีก '+(mutual.length-2):'')+' ที่คุณติดตาม</div>':'')
    +'<div class="spbtns"><button type="button" class="spfollow'+(me?' on':'')+'" data-t="'+t+'">'+(me?'✓ กำลังติดตาม':'⭐ ติดตาม')+'</button><button type="button" class="spgo" data-t="'+t+'">ดูตัวละคร</button></div><div class="spbtns"><button type="button" class="spintro" data-t="'+t+'">🎙️ แนะนำตัว 1 นาที</button><button type="button" class="spfight" data-t="'+t+'">🥊 ท้าชกคู่แข่ง</button></div>'
    +'<div class="sptab">'+(tab==='fan'?'<h4>ผู้ติดตาม</h4>'+(me?'<div class="srow"><span class="sav" style="width:40px;height:40px;font-size:22px">🙂</span><div><b>คุณ</b><small>ติดดาวไว้</small></div></div>':'')+list(fan):tab==='fol'?'<h4>กำลังติดตาม</h4>'+list(fol):(posts.length?posts.map(p=>postHTML(p,false)).join(''):'<div class="snote">วันนี้ยังไม่ได้โพสต์</div>'))+'</div></div>'; }
/* ===== 📸 สตอรี่แบบฉาก: เลือกฉากตามเหตุการณ์จริง (ไม่ใช่แค่ตัวเลข) =====
   bench=คู่หูขึ้นพร้อมกัน · deal=ข่าวที่เอ่ยถึง 2 บริษัท · tug=คู่แข่งสวนทางกัน · stage=วันประกาศงบ · rain=ร่วงแรง · party=พุ่งแรง
   selfie=ทั้งกลุ่มขึ้นยกแผง · truck=ย้ายเข้าดัชนี · mail=ใกล้วัน XD ของหุ้นที่ติดตาม · plain=อื่นๆ */
function coMention(d,x){ const h=' '+((x&&(x.en||x.t))||'')+' '; if(h.length<5) return null; const N=socNet();
  // ต้องเป็นข่าวความร่วมมือจริง (มีคำว่า partner/deal/acquire/merge/stake/team/joint...) และเอ่ยชื่อเฉพาะของอีกบริษัท (ไม่ใช่คำทั่วไปอย่าง Capital/Home/Energy)
  if(!/\b(partner|partners|partnership|deal|agreement|agrees|acquire|acquires|acquisition|merger|merge|buys|stake|team|teams|collaborat\w*|joint|alliance|supply|contract)\b/i.test(h)) return null;
  const COMMON=/^(The|American|General|United|First|National|International|Global|Capital|Home|Energy|Health|Bank|Digital|Micro|Applied|Advanced|Union|Waste|Public|Realty|Booking|Southern|Northern|Western|Eastern|Royal|Equity|Universal|Electronic|Air|Texas|Pacific|Atlantic|Federal|Gilead|Live|Super|Smart|Keystone|Prudential|Progressive|Constellation|Arch|Ross|Dollar|Best|Target|Ball|Fox|News|Match|Corning|Mid|Old|Regency|Essex|Citizens|Fifth|Regions|Truist|State|Cardinal|Quest|Insulet|Moderna|Block|Discover|Copart|Republic|Delta|Sherwin|Carrier|Lennox|Domino|Analog|Marathon|Valero|Phillips|Simon)$/i;
  const short=o=>{ const w=(o.n||'').replace(/[,.]/g,'').split(' ')[0]; return w.length>=5&&!COMMON.test(w)?w:null; };
  for(const o of DATA){ if(o.t===d.t) continue; const w=short(o); if((w&&new RegExp('\\b'+w+'\\b').test(h))||new RegExp('\\(\\s*'+o.t+'\\s*\\)').test(h)) return N.BY[o.t]; } return null; }
function storyList(){ if(STORY_CACHE) return STORY_CACHE; const my=MY_T(), N=socNet(), used=new Set(), out=[], P=v=>(v>=0?'+':'')+v.toFixed(1)+'%', E=window.EVENTS||{};
  const add=(o)=>{ if(used.has(o.a.t)) return; used.add(o.a.t); if(o.b) used.add(o.b.t); out.push(o); };
  const sh=d=>roleOf(d).length<=10?roleOf(d):d.t;
  const movers=DATA.filter(d=>d.chg!=null), rank=d=>(my.has(d.t)?100:0)+Math.abs(d.chg||0);
  // ดีลจริง: ข่าวประเภทดีลที่พาดหัวเอ่ยถึงอีกบริษัท
  let nDeal=0; movers.filter(d=>{ const x=newsOf(d); return x&&(x.tp==='deal'||x.tp==='gen'); }).sort((a,b)=>rank(b)-rank(a)).forEach(d=>{ if(nDeal>=3) return; const x=newsOf(d), o=coMention(d,x); if(o&&o.chg!=null&&++nDeal) add({k:'deal',a:d,b:o,top:d.t+' 🤝 '+o.t,bot:(d.chg>=0&&o.chg>=0)?'ดีลนี้เขียวทั้งคู่':'ดีลใหม่มาแล้ว',cap:'📰 '+newsEsc(x.t),st:P(d.chg)+' / '+P(o.chg)}); });
  // คู่หูขึ้นพร้อมกัน → นั่งม้านั่งกอดคอ · คู่แข่งสวนทาง → ชักเย่อ
  const pairs=[]; DATA.forEach(d=>relsFor(d.t).forEach(r=>{ const o=N.BY[r.other]; if(o&&d.t<o.t&&d.chg!=null&&o.chg!=null) pairs.push({a:d,b:o,r}); }));
  pairs.filter(p=>p.r.type==='f'&&p.a.chg>=1&&p.b.chg>=1).sort((x,y)=>(rank(y.a)+rank(y.b))-(rank(x.a)+rank(x.b))).slice(0,3).forEach(p=>add({k:'bench',a:p.a,b:p.b,top:'เพื่อนแท้คือ…',bot:'คนที่ขึ้นไปด้วยกัน',cap:'ขึ้นพร้อมกันวันนี้ เพราะ'+p.r.note,st:p.a.t+' '+P(p.a.chg)+' · '+p.b.t+' '+P(p.b.chg)}));
  pairs.filter(p=>p.r.type==='r'&&p.a.chg*p.b.chg<0&&Math.abs(p.a.chg-p.b.chg)>=3).sort((x,y)=>Math.abs(y.a.chg-y.b.chg)-Math.abs(x.a.chg-x.b.chg)).slice(0,3).forEach(p=>{ const w=p.a.chg>p.b.chg?p.a:p.b, l=w===p.a?p.b:p.a; add({k:'tug',a:w,b:l,top:w.t+' vs '+l.t,bot:w.t+' ลากชนะไปเลย',cap:'ศึกคู่แข่ง: '+p.r.note,st:w.t+' '+P(w.chg)+' · '+l.t+' '+P(l.chg)}); });
  // ทั้งกลุ่มขึ้นยกแผง → เซลฟี่หมู่
  const sec={}; movers.forEach(d=>{ (sec[d.sec]=sec[d.sec]||[]).push(d); }); Object.entries(sec).forEach(([k,a])=>{ const avg=a.reduce((s,d)=>s+d.chg,0)/a.length; if(a.length>=5&&avg>=1.2){ const top=a.filter(d=>d.chg>0).sort((x,y)=>(y.mc||0)-(x.mc||0)).slice(0,3); if(top.length>=2&&!used.has(top[0].t)) add({k:'selfie',a:top[0],b:top[1],c:top[2],top:'กลุ่ม'+k,bot:'ขึ้นยกแผง! ถ่ายรูปหมู่หน่อย',cap:'ทั้งกลุ่มเฉลี่ย '+P(avg)+' วันนี้',st:'📸 '+top.map(x=>x.t+' '+P(x.chg)).join(' · ')}); } });
  // วันประกาศงบ (วันนี้/พรุ่งนี้) ของหุ้นที่ติดตามหรือบริษัทใหญ่
  movers.forEach(d=>{ const e=E[d.t]; if(!e||!e.e) return; const n=Math.round((new Date(e.e+'T12:00:00')-new Date(TODAY+'T12:00:00'))/864e5); if(n>=0&&n<=1&&(my.has(d.t)||(d.mc||0)>300)) add({k:'stage',a:d,top:(n?'พรุ่งนี้':'คืนนี้')+'ประกาศงบ',bot:'ใจเต้นตึกตัก 💓',cap:d.t+' ประกาศงบวันที่ '+e.e+' (เวลาอเมริกา)',st:'🎤 '+d.t}); });
  // ย้ายเข้าดัชนี
  (J.idx||[]).filter(x=>x.a==='in'&&PF.days(x.d,TODAY)<=5&&N.BY[x.t]).forEach(x=>add({k:'truck',a:N.BY[x.t],top:'บ้านใหม่!',bot:'ย้ายเข้าดัชนีใหญ่แล้ว',cap:x.t+' เป็นสมาชิกใหม่ของดัชนี ฝากตัวด้วยนะ',st:'🏠 '+x.t}));
  // XD ของหุ้นที่ติดตาม
  DATA.filter(d=>my.has(d.t)).forEach(d=>{ const e=E[d.t]; if(!e||!e.xd) return; const n=Math.round((new Date(e.xd+'T12:00:00')-new Date(TODAY+'T12:00:00'))/864e5); if(n>=0&&n<=3) add({k:'mail',a:d,top:'ใครอยากได้ซอง',bot:'ถือก่อน '+e.xd,cap:d.t+' ขึ้นเครื่องหมาย XD วันที่ '+e.xd+(e.pay?' · จ่ายวันที่ '+e.pay:''),st:'💌 ปันผล'}); });
  // 💪 แขนล่ำ: ตัวเดียวที่เขียวในกลุ่มที่แดงทั้งแผง
  Object.entries(sec).forEach(([k,a])=>{ const avg=a.reduce((s,d)=>s+d.chg,0)/a.length; if(a.length>=5&&avg<=-.6){ const h=a.filter(d=>d.chg>=1).sort((x,y)=>rank(y)-rank(x))[0]; if(h) add({k:'flex',a:h,top:'ทั้งกลุ่ม'+k+'แดง…',bot:'ยกเว้นฉัน 💪 '+P(h.chg),cap:'กลุ่ม'+k+'เฉลี่ย '+P(avg)+' แต่ '+h.t+' ยังเขียว '+P(h.chg),st:''}); } });
  // 🖼️ กอดรูปตอนดึก: ราคาต่ำกว่า 3 เดือนก่อนมาก (ราคาตอนนั้นคำนวณจากผลตอบแทน 3 เดือนจริง)
  movers.filter(d=>d.tech&&d.tech.r3m!=null&&d.tech.r3m<=-25&&d.px).sort((a,b)=>(my.has(b.t)?1:0)-(my.has(a.t)?1:0)||a.tech.r3m-b.tech.r3m).slice(0,2).forEach(d=>{ const old=d.px/(1+d.tech.r3m/100); add({k:'night',a:d,old,top:'ตีสองคืนนี้…',bot:'คิดถึงตอน $'+old.toFixed(0),cap:d.t+' ราคา 3 เดือนก่อนราว $'+old.toFixed(2)+' ตอนนี้ $'+d.px.toFixed(2)+' ('+P(d.tech.r3m)+')',st:''}); });
  // 💻 อ่านข่าวตัวเองบนแล็ปท็อป
  movers.filter(d=>{ const x=newsOf(d); return x&&x.t&&x.ts&&Date.now()/1000-x.ts<=2*86400; }).sort((a,b)=>rank(b)-rank(a)).slice(0,6).forEach(d=>{ if(out.filter(o=>o.k==='laptop').length>=2) return; const x=newsOf(d); add({k:'laptop',a:d,news:x.t,top:'ตอน '+d.t+' เสิร์ชชื่อตัวเอง',bot:d.chg>=0?'😎 '+P(d.chg):'😳 '+P(d.chg),cap:'📰 '+newsEsc(x.t),st:''}); });
  // ===== สถานการณ์เพิ่ม (แม่แบบมีม) ทั้งหมดจากตัวเลขจริง =====
  const SA=Object.entries(sec).filter(([k,a])=>a.length>=5).map(([k,a])=>({k,a,avg:a.reduce((s,d)=>s+d.chg,0)/a.length}));
  SA.filter(x=>x.avg>=1).forEach(x=>{ const d=x.a.filter(d=>d.chg<=-2).sort((p,q)=>rank(q)-rank(p))[0]; if(d) add({k:'lonely',a:d,top:'ทั้งกลุ่ม'+x.k+'เขียว '+P(x.avg),bot:'ยกเว้นผม '+P(d.chg)+' 🥲',cap:'กลุ่ม'+x.k+'เฉลี่ย '+P(x.avg)+' แต่ '+d.t+' '+P(d.chg),st:''}); });
  SA.filter(x=>x.avg<=-1.2).forEach(x=>{ const d=x.a.filter(d=>Math.abs(d.chg)<=.25).sort((p,q)=>(my.has(q.t)?1e6:0)+(q.mc||0)-((my.has(p.t)?1e6:0)+(p.mc||0)))[0]; if(d) add({k:'zen',a:d,top:'ทั้งกลุ่ม'+x.k+' '+P(x.avg),bot:'ผม '+P(d.chg)+' … นิ่งมาก 🧘',cap:'กลุ่ม'+x.k+'เฉลี่ย '+P(x.avg)+' ส่วน '+d.t+' แทบไม่ขยับ',st:''}); });
  movers.filter(d=>d.tech&&d.tech.r1m!=null&&d.tech.r1m<=-15&&d.chg>=4).sort((a,b)=>rank(b)-rank(a)).slice(0,2).forEach(d=>add({k:'comeback',a:d,top:'ทั้งเดือน '+P(d.tech.r1m),bot:'วันนี้ '+P(d.chg)+' ยังไม่ตาย!',cap:d.t+' 1 เดือนที่ผ่านมา '+P(d.tech.r1m)+' แต่วันนี้เด้ง '+P(d.chg),st:''}));
  movers.filter(d=>d.tech&&d.tech.r3m!=null&&d.tech.r3m>=40&&d.tech.a200===1&&d.chg>=0).sort((a,b)=>(my.has(b.t)?1e3:0)+b.tech.r3m-((my.has(a.t)?1e3:0)+a.tech.r3m)).slice(0,2).forEach(d=>add({k:'peak',a:d,top:'3 เดือน '+P(d.tech.r3m),bot:'ถึงยอดเขาแล้ว ⛰️',cap:d.t+' ขึ้น '+P(d.tech.r3m)+' ใน 3 เดือน และยืนเหนือเส้นค่าเฉลี่ย 200 วัน',st:''}));
  { let tw=null; Object.values(sec).forEach(a=>{ if(tw) return; const L=a.filter(d=>Math.abs(d.chg)>=1.5&&!used.has(d.t)).sort((p,q)=>(q.mc||0)-(p.mc||0)); for(let i=0;i<L.length&&!tw;i++) for(let j=i+1;j<L.length;j++) if(L[i].chg.toFixed(1)===L[j].chg.toFixed(1)){ tw=[L[i],L[j]]; break; } });
    if(tw) add({k:'twins',a:tw[0],b:tw[1],top:tw[0].t+' '+P(tw[0].chg)+' · '+tw[1].t+' '+P(tw[1].chg),bot:'แฝดกันเหรอ? 🪞',cap:'กลุ่ม'+tw[0].sec+'เหมือนกัน ขยับเท่ากันเป๊ะวันนี้',st:''}); }
  (J.idx||[]).filter(x=>x.a==='out'&&PF.days(x.d,TODAY)<=5&&N.BY[x.t]).forEach(x=>add({k:'idxout',a:N.BY[x.t],top:'ลาก่อนดัชนีใหญ่ 📦',bot:'ย้ายออกวันที่ '+x.d,cap:x.t+' ถูกย้ายออกจากดัชนี',st:''}));
  movers.filter(d=>d.pe>0&&d.pe<12&&d.chg>=2&&(d.mc||0)>=20).sort((a,b)=>rank(b)-rank(a)).slice(0,1).forEach(d=>add({k:'sale',a:d,pe:d.pe,top:'P/E แค่ '+d.pe.toFixed(1),bot:'ของดีราคาถูก? วันนี้ '+P(d.chg),cap:d.t+' P/E '+d.pe.toFixed(1)+' (กำไร 1 ปี เทียบราคา) · ตัวเลขต่ำไม่ได้แปลว่าดีเสมอ',st:''}));
  movers.filter(d=>(d.div||0)>=4&&d.chg>=.5).sort((a,b)=>(my.has(b.t)?100:0)+b.div-((my.has(a.t)?100:0)+a.div)).slice(0,1).forEach(d=>add({k:'divtree',a:d,top:'ปันผล '+d.div.toFixed(1)+'% ต่อปี',bot:'ต้นไม้ออกเงินอีกแล้ว 🌳',cap:d.t+' อัตราปันผลราว '+d.div.toFixed(1)+'% ต่อปี · วันนี้ '+P(d.chg),st:''}));
  { const M=(J.macro&&J.macro.num)||{};
    if(M.oil&&M.oil.d1>=2) movers.filter(d=>d.sec==='พลังงาน'&&d.chg>=1.5).sort((a,b)=>rank(b)-rank(a)).slice(0,1).forEach(d=>add({k:'oil',a:d,top:'น้ำมัน '+P(M.oil.d1),bot:d.t+' ก็ '+P(d.chg)+' ⛽',cap:'ราคาน้ำมันดิบ WTI '+P(M.oil.d1)+' ไปอยู่ $'+M.oil.v.toFixed(2),st:''}));
    if(M.btc&&Math.abs(M.btc.d1)>=3) movers.filter(d=>['MSTR','COIN','HOOD'].includes(d.t)&&d.chg*M.btc.d1>0&&Math.abs(d.chg)>=2).sort((a,b)=>Math.abs(b.chg)-Math.abs(a.chg)).slice(0,1).forEach(d=>add({k:'btc',a:d,m:M.btc.d1,top:'บิตคอยน์ '+P(M.btc.d1),bot:d.t+' '+P(d.chg)+(d.chg>=0?' 🚀':' 😵'),cap:'บิตคอยน์ '+P(M.btc.d1)+' ไปอยู่ $'+Math.round(M.btc.v).toLocaleString('en-US'),st:''})); }
  // ===== รูปแบบมีมยอดนิยม: เงื่อนไขจากข้อมูลจริงทั้งหมด =====
  const free=d=>d&&!used.has(d.t);
  // 👉 สามตัวกลุ่มเดียวกันขยับเท่ากัน
  { let tr=null; Object.values(sec).forEach(a=>{ if(tr) return; const L=a.filter(d=>Math.abs(d.chg)>=1.5&&free(d)).sort((p,q)=>p.chg-q.chg); for(let i=0;i+2<L.length;i++) if(L[i+2].chg-L[i].chg<=.15&&Math.sign(L[i].chg)===Math.sign(L[i+2].chg)){ tr=L.slice(i,i+3); break; } });
    if(tr) add({k:'point3',a:tr[0],b:tr[1],c:tr[2],top:tr.map(d=>d.t).join(' · ')+' '+P(tr[1].chg),bot:'ใครเลียนแบบใคร? 👉',cap:'กลุ่ม'+tr[0].sec+' สามตัวขยับเกือบเท่ากัน: '+tr.map(d=>d.t+' '+P(d.chg)).join(', '),st:''}); }
  // 🙅 ไม่เอา/เอา: ในกลุ่มเดียวกัน ตัวขึ้นสุด vs ลงสุด
  SA.slice().sort((x,y)=>{ const r=a=>Math.max(...a.a.map(d=>d.chg))-Math.min(...a.a.map(d=>d.chg)); return r(y)-r(x); }).slice(0,1).forEach(x=>{ const b=x.a.slice().sort((p,q)=>q.chg-p.chg), w=b[0], l=b[b.length-1]; if(free(w)&&free(l)&&w.chg-l.chg>=6&&w.chg>0&&l.chg<0) add({k:'nope',a:w,b:l,top:'กลุ่ม'+x.k+'วันนี้',bot:'',cap:'กลุ่มเดียวกันแต่คนละทาง: '+w.t+' '+P(w.chg)+' · '+l.t+' '+P(l.chg),st:''}); });
  // 🧠 ขึ้นทุกช่วงเวลา
  movers.filter(d=>free(d)&&d.tech&&d.chg>0&&d.tech.r5>d.chg&&d.tech.r1m>d.tech.r5&&d.tech.r3m>d.tech.r1m&&d.tech.r3m>=25).sort((a,b)=>rank(b)-rank(a)).slice(0,1).forEach(d=>add({k:'brain',a:d,rows:[['วันนี้',P(d.chg)],['ทั้งสัปดาห์',P(d.tech.r5)],['1 เดือน',P(d.tech.r1m)],['3 เดือน',P(d.tech.r3m)]],top:'',bot:'',cap:d.t+' ขึ้นทุกช่วงเวลา: วันนี้ '+P(d.chg)+' · สัปดาห์ '+P(d.tech.r5)+' · เดือน '+P(d.tech.r1m)+' · 3 เดือน '+P(d.tech.r3m),st:''}));
  // ⏪ ทั้งสัปดาห์ลง แต่วันนี้เด้ง
  movers.filter(d=>free(d)&&d.tech&&d.tech.r5!=null&&d.tech.r5-d.chg<=-6&&d.chg>=3).sort((a,b)=>rank(b)-rank(a)).slice(0,1).forEach(d=>{ const before=((1+d.tech.r5/100)/(1+d.chg/100)-1)*100; add({k:'ba',a:d,l1:['4 วันก่อนหน้า',P(before)],l2:['วันนี้',P(d.chg)],top:'',bot:'',cap:d.t+' ช่วงก่อนหน้าในสัปดาห์ '+P(before)+' แต่วันนี้ '+P(d.chg),st:''}); });
  // 🎈 คาดหวัง vs ความจริง (หลังประกาศงบ จากบันทึก feedlog)
  { const LOG=(window.FEEDLOG&&FEEDLOG.log)||[], S=feedSession(); LOG.filter(x=>x.k==='e'&&x.e<S&&fdd(x.e,S)<=3).forEach(x=>{ const d=N.BY[x.t]; if(!free(d)||!d.px) return; const ch=(d.px/x.px-1)*100; if(Math.abs(ch)<5) return; const up=ch>0;
    add({k:'expect',a:d,up,l1:up?'คิดว่างบคงธรรมดา…':'งบต้องปังแน่ 🎉',l2:P(ch),top:d.t+' หลังประกาศงบ',bot:'',cap:d.t+' ประกาศงบวันที่ '+x.e+' ราคาเปลี่ยน '+P(ch)+' นับจากก่อนประกาศ',st:''}); }); }
  // ✨ 3 เดือนก่อน vs ตอนนี้
  movers.filter(d=>free(d)&&d.tech&&d.tech.r3m>=50&&d.px).sort((a,b)=>(my.has(b.t)?1e3:0)+b.tech.r3m-((my.has(a.t)?1e3:0)+a.tech.r3m)).slice(0,1).forEach(d=>add({k:'glowup',a:d,old:d.px/(1+d.tech.r3m/100),top:'',bot:'เปลี่ยนไปเยอะเลยนะ ✨',cap:d.t+' 3 เดือน '+P(d.tech.r3m),st:''}));
  // 👀 แอบดูคู่แข่งร่วง · 💔 เพื่อนแต่วันนี้คนละทาง · 😡 คู่แข่งสวนทางเล็กน้อย
  pairs.filter(p=>p.r.type==='r'&&free(p.a)&&free(p.b)).forEach(p=>{ const [dn,me]=p.a.chg<=-3?[p.a,p.b]:p.b.chg<=-3?[p.b,p.a]:[null,null]; if(dn&&me.chg>-.5&&me.chg<1.5&&free(dn)&&free(me)) add({k:'peek',a:me,b:dn,top:'ตอนคู่แข่ง '+dn.t+' '+P(dn.chg),bot:'แอบดูเงียบๆ 👀',cap:'คู่แข่ง: '+p.r.note,st:''}); });
  pairs.filter(p=>p.r.type==='f'&&free(p.a)&&free(p.b)&&p.a.chg*p.b.chg<0&&Math.abs(p.a.chg)>=2&&Math.abs(p.b.chg)>=2).slice(0,1).forEach(p=>{ const u=p.a.chg>0?p.a:p.b, d=u===p.a?p.b:p.a; add({k:'split',a:u,b:d,top:'เพื่อนกันแท้ๆ…',bot:'วันนี้คนละอารมณ์',cap:'คู่หู: '+p.r.note,st:''}); });
  pairs.filter(p=>p.r.type==='r'&&free(p.a)&&free(p.b)&&p.a.chg*p.b.chg<0&&Math.abs(p.a.chg-p.b.chg)>=1.5&&Math.abs(p.a.chg-p.b.chg)<3).slice(0,1).forEach(p=>{ const u=p.a.chg>0?p.a:p.b, d=u===p.a?p.b:p.a; add({k:'yell',a:u,b:d,top:'',bot:'',cap:'คู่แข่ง: '+p.r.note,st:''}); });
  // 🐘 ยักษ์ vs ตัวเล็กใจใหญ่ · 🏃 ไล่ตามมูลค่า
  SA.forEach(x=>{ if(out.some(o=>o.k==='giant')) return; const big=x.a.slice().sort((p,q)=>(q.mc||0)-(p.mc||0))[0]; if(!free(big)||big.chg<.5) return; const sm=x.a.filter(d=>free(d)&&(d.mc||0)<(big.mc||0)/20&&d.chg>=Math.max(3,big.chg*2)).sort((p,q)=>q.chg-p.chg)[0]; if(sm) add({k:'giant',a:sm,b:big,top:'ยักษ์ใหญ่ '+big.t+' '+P(big.chg),bot:'ตัวเล็ก '+sm.t+' '+P(sm.chg)+' 💪',cap:'มูลค่า '+big.t+' ใหญ่กว่า '+sm.t+' ราว '+Math.round(big.mc/sm.mc)+' เท่า',st:''}); });
  Object.values(sec).forEach(a=>{ if(out.some(o=>o.k==='chase')) return; const L=a.filter(d=>d.mc).sort((p,q)=>q.mc-p.mc); for(let i=0;i+1<L.length;i++){ const b=L[i], s2=L[i+1]; if(free(b)&&free(s2)&&s2.mc>=b.mc*.95&&s2.chg-b.chg>=1&&b.mc>=20){ add({k:'chase',a:s2,b,gap:(b.mc/s2.mc-1)*100,top:s2.t+' กำลังไล่ '+b.t,bot:'อีกนิดเดียว! 🏃',cap:'มูลค่าบริษัท '+b.t+' $'+Math.round(b.mc)+' พันล้าน · '+s2.t+' $'+Math.round(s2.mc)+' พันล้าน',st:''}); break; } } });
  // 😍 วอกแวก: คู่หูเดินกันอยู่ แต่หันไปมองตัวที่พุ่งในกลุ่มเดียวกัน
  pairs.filter(p=>p.r.type==='f'&&free(p.a)&&free(p.b)).some(p=>{ const hot=(sec[p.a.sec]||[]).filter(d=>free(d)&&d.t!==p.b.t&&d.chg>=5).sort((x,y)=>y.chg-x.chg)[0]; if(!hot) return false; add({k:'distract',a:p.a,b:p.b,c:hot,top:'เดินกับ '+p.b.t+' อยู่ดีๆ',bot:'แต่ '+hot.t+' '+P(hot.chg)+' 😍',cap:hot.t+' กลุ่มเดียวกันพุ่ง '+P(hot.chg)+' วันนี้',st:''}); return true; });
  // 📈 ขึ้นแรงแบบไม่มีข่าว
  movers.filter(d=>free(d)&&d.chg>=5&&!(newsOf(d)&&newsOf(d).ts&&Date.now()/1000-newsOf(d).ts<=3*86400)).sort((a,b)=>rank(b)-rank(a)).slice(0,1).forEach(d=>add({k:'stonks',a:d,top:'วันนี้ '+P(d.chg),bot:'หุ้นขึ้น 📈',cap:d.t+' ขึ้น '+P(d.chg)+' โดยไม่มีข่าวใหม่ใน 3 วัน',st:''}));
  // 🙂 ยิ้มสู้: หุ้นของเราลง
  movers.filter(d=>free(d)&&my.has(d.t)&&d.chg<=-2).sort((a,b)=>a.chg-b.chg).slice(0,1).forEach(d=>add({k:'smile',a:d,top:'หุ้นของฉันวันนี้ '+P(d.chg),bot:'ยิ้มไว้ก่อน 🙂',cap:d.t+' '+P(d.chg)+' · ราคา $'+d.px.toFixed(2),st:''}));
  // 😱 PANIK / 😌 KALM / 😱 PANIK
  movers.filter(d=>free(d)&&d.tech&&d.tech.r5!=null&&d.chg>=2&&d.tech.r5<=-3).sort((a,b)=>a.tech.r5-b.tech.r5).slice(0,1).forEach(d=>{ const before=((1+d.tech.r5/100)/(1+d.chg/100)-1)*100; add({k:'panik',a:d,rows:[['ต้นสัปดาห์',P(before)+' 😱'],['วันนี้เด้ง',P(d.chg)+' 😌'],['รวมทั้งสัปดาห์',P(d.tech.r5)+' 😱']],top:'',bot:'',cap:d.t+' สัปดาห์นี้รวม '+P(d.tech.r5)+' แม้วันนี้ '+P(d.chg),st:''}); });
  // พุ่ง/ร่วงแรง (หุ้นที่ติดตามก่อน) · แรงมากเป็นจรวด/วิญญาณออกจากร่าง
  movers.slice().sort((a,b)=>rank(b)-rank(a)).forEach(d=>{ if(out.length>=34) return; if(d.chg>=10) add({k:'rocket',a:d,top:'วันนี้ '+P(d.chg),bot:'ไปดวงจันทร์แล้วจ้า 🚀',cap:(newsOf(d)&&newsOf(d).t?'📰 '+newsEsc(newsOf(d).t):d.t+' พุ่ง '+P(d.chg)+' ในวันเดียว'),st:''});
    else if(d.chg<=-10) add({k:'faint',a:d,top:P(d.chg)+' ในวันเดียว',bot:'วิญญาณออกจากร่างแป๊บ 👻',cap:(newsOf(d)&&newsOf(d).t?'📰 '+newsEsc(newsOf(d).t):d.t+' ร่วง '+P(d.chg)+' ในวันเดียว'),st:''});
    else if(d.chg>=3||(my.has(d.t)&&d.chg>=1)) add({k:'party',a:d,top:'ตอนเปิดแอปเช้านี้',bot:'🚀 '+P(d.chg)+' !!!',cap:(newsOf(d)&&newsOf(d).t?'📰 '+newsEsc(newsOf(d).t):pk(SOC_UP,d.t).replace('{p}',P(d.chg))),st:''});
    else if(d.chg<=-3||(my.has(d.t)&&d.chg<=-1)) add({k:'rain',a:d,top:'ตอนเปิดพอร์ตเช้านี้',bot:P(d.chg)+' … ไม่เป็นไร 🍦',cap:(newsOf(d)&&newsOf(d).t?'📰 '+newsEsc(newsOf(d).t):pk(SOC_DN,d.t).replace('{p}',P(d.chg))),st:''}); });
  const mine=o=>my.has(o.a.t)||(o.b&&my.has(o.b.t)); let pool=out.slice().sort((x,y)=>(mine(y)?1:0)-(mine(x)?1:0)), res=[];
  const kUse={};   // วนครบทุกแบบก่อนค่อยซ้ำ · ห้ามซ้ำ 2 ฉากล่าสุด · แต่ละแบบไม่เกิน 3
  while(pool.length&&res.length<30){ const rec=res.slice(-2).map(o=>o.k); let best=-1,bs=1e9;
    pool.forEach((o,i)=>{ const u=kUse[o.k]||0; if(u>=2) return; const sc=u*10+(rec.includes(o.k)?100:0)+(mine(o)?0:1)+i*.001; if(sc<bs){bs=sc;best=i;} });
    if(best<0) break; const o=pool.splice(best,1)[0]; kUse[o.k]=(kUse[o.k]||0)+1; res.push(o); }
  return STORY_CACHE=res; }
let STORY_CACHE=null, FEED_ST=[];
function storySeen(){ try{ const g=JSON.parse(localStorage.getItem('storySeen')||'null'); return g&&g.day===TODAY?g.t:[]; }catch(e){ return []; } }
const SCN_BG={bench:'linear-gradient(#7fc8ff,#c9ecff 58%,#7cc96b 58%)',deal:'linear-gradient(#efe6d8 0 64%,#8a5a3a 64%)',tug:'linear-gradient(#6fbfff,#cdeeff 60%,#8fd16a 60%)',stage:'radial-gradient(ellipse at 50% 30%,#ffe9a8 0,#5a3d7a 38%,#1d1530 72%)',
  rain:'linear-gradient(#4b5566,#6b7a8f 55%,#3d4757)',party:'linear-gradient(160deg,#ff6fb5,#7a4bff 55%,#2b1d5c)',selfie:'linear-gradient(160deg,#ffd36b,#ff8a5c)',truck:'linear-gradient(#7fc8ff,#cdeeff 60%,#9aa3b5 60% 68%,#8fd16a 68%)',mail:'linear-gradient(160deg,#ffe0ec,#ffb3cf)',
  flex:'linear-gradient(#ffcf6b,#ff9a4a 60%,#d9773a 60%)',night:'#1a1d33',space:'radial-gradient(circle at 75% 18%,#5a3fa0 0,#24164f 35%,#0c0820 75%)',void:'radial-gradient(circle at 30% 70%,#3a2466 0,#140d2e 45%,#05030d 80%)',beach:'linear-gradient(#6fcfff,#d4f2ff 50%,#3fa9e0 50% 60%,#f1d896 60%)',couch:'linear-gradient(#f3dcc0 0 62%,#b5835a 62%)',fish:'linear-gradient(#5d6b80,#8d9bb0 48%,#4a6584 48%)',laptop:'linear-gradient(#c9b8e8 0 66%,#7d6bb0 66%)',plain:'linear-gradient(160deg,#5c8dd6,#9b7bff)'};
const ARM_SVG='<svg viewBox="0 0 200 220" class="arm"><path d="M10 150 C40 150 70 150 92 140 C96 100 80 70 98 44 C108 30 136 26 150 40 C166 56 160 82 150 96 C176 92 196 110 190 140 C182 178 140 196 100 190 C70 186 40 182 10 180 Z" fill="#fff" stroke="#1d2230" stroke-width="7" stroke-linejoin="round"/><path d="M104 150 C120 130 150 128 168 140" fill="none" stroke="#1d2230" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M118 52 C126 60 132 70 130 84" fill="none" stroke="#1d2230" stroke-width="4" stroke-linecap="round" opacity=".5"/></svg>';
function sceneHTML(o){ if(o.pl) return window.PLACEVIEW?PLACEVIEW.photo(o):'<div class="scc">'+charSVG(o.a)+'</div>'; if(window.MEME_HAS&&MEME_HAS(o.k)) return memeHTML(o); const ch=(d,cls)=>'<div class="scc '+(cls||'')+'">'+charSVG(d)+'</div>', k=o.k, H=HQ_AT[o.a.t], city=H&&CITIES[H.c.city];
  const outdoor=['bench','tug','truck','flex','selfie'].includes(k);
  const sky=outdoor?'<div class="sp sun">'+(NIGHT_C?'🌙':'☀️')+'</div><div class="sp cloud c1">☁️</div><div class="sp cloud c2">☁️</div><div class="sp skyline"></div>':'';
  const props={bench:'<div class="sp lights">💡💡💡💡💡💡</div><div class="sp bench"></div><div class="sp tree l">🌳</div><div class="sp tree r">🌳</div><div class="sp heart">💛</div><div class="sp birds">🐦 🐦</div>',
    deal:'<div class="sp office"><div class="win">🏙️</div><div class="clock">🕑</div><div class="plant">🪴</div></div><div class="sp table"></div><div class="sp paper">📄✍️</div><div class="sp shake">🤝</div><div class="sp flashes">📸 ✨ 📸</div>',
    tug:'<div class="sp crowd2">🙌🙌🙌🙌🙌🙌🙌</div><div class="sp rope"></div><div class="sp flag">🚩</div><div class="sp dust">💨</div>',
    stage:'<div class="sp curtain l"></div><div class="sp curtain r"></div><div class="sp spot"></div><div class="sp banner">📊 EARNINGS NIGHT</div><div class="sp mic">🎤</div><div class="sp floor"></div><div class="sp crowd">👏👏👏👏👏👏</div>',
    rain:'<div class="sp storm">⛈️</div><div class="sp drops"></div><div class="sp umb">☂️</div><div class="sp ice">🍦</div><div class="sp puddle"></div>',
    party:'<div class="sp conf"></div><div class="sp ball">🪩</div><div class="sp balloons">🎈🎉🎈</div><div class="sp cork">🍾</div>',
    selfie:'<div class="sp camui"><i>● REC</i><b></b></div><div class="sp flash"></div>',truck:'<div class="sp truck">🚚</div><div class="sp box">📦📦</div><div class="sp house">🏠</div>',mail:'<div class="sp env e1">💌</div><div class="sp env e2">💌</div><div class="sp env e3">💌</div><div class="sp env e4">💸</div>',
    flex:'<div class="sp sweat">💦</div><div class="sp spark">✨</div>',
    space:'<div class="sp stars"></div><div class="sp planet p1">🪐</div><div class="sp planet p2">🌍</div><div class="sp comet">☄️</div><div class="sp ufo">🛸</div><div class="sp alien">👽</div>',
    void:'<div class="sp stars"></div><div class="sp chunk c1">📉</div><div class="sp chunk c2">🧾</div><div class="sp chunk c3">💸</div><div class="sp vlab">จักรวาลคู่ขนาน ✨</div>',
    beach:'<div class="sp bsun">☀️</div><div class="sp waves"></div><div class="sp palm">🌴</div><div class="sp umb2">⛱️</div><div class="sp crab">🦀</div><div class="sp ice2">🍦</div>',
    couch:'<div class="sp tv"><i></i></div><div class="sp lamp2">🛋️</div><div class="sp sofa"></div><div class="sp pop2">🍿</div><div class="sp cat">🐈</div><div class="sp zz2">Zz</div>',
    fish:'<div class="sp drops"></div><div class="sp reeds">🌾🌾</div><div class="sp dock"></div><div class="sp rod">🎣</div><div class="sp boot">👢</div><div class="sp ripple"></div>',
    laptop:'<div class="sp poster">📈</div><div class="sp shelf">📚 🏆</div><div class="sp bed"></div><div class="sp lap"><div class="scr"><small>🔎 '+o.a.t+'</small><b>'+newsEsc(o.news||'')+'</b></div><div class="kb"></div></div>'}[k]||'';
  if(k==='night'){ const mini='<svg viewBox="0 0 100 50" class="mchart"><polyline points="2,46 18,38 30,40 44,24 58,28 72,10 86,6 98,4" fill="none" stroke="#3fd07a" stroke-width="4" stroke-linejoin="round"/></svg>';
    return '<div class="scene s-night"><div class="panel p1"><div class="lamp">💡</div>'+ch(o.a,'lie')+'<div class="frame sm">'+mini+'</div></div><div class="panel p2"><div class="frame big">'+mini+'<b>$'+o.old.toFixed(0)+'</b><small>3 เดือนก่อน</small></div><div class="tear">💧</div></div><div class="panel p3"><div class="lamp">💡</div>'+ch(o.a,'lie sad')+'<div class="zz">… $'+o.a.px.toFixed(0)+'</div></div></div>'; }
  const cast=k==='bench'?ch(o.a,'pl sit')+ch(o.b,'pr sit'):k==='deal'?ch(o.a,'pl face')+ch(o.b,'pr face'):k==='tug'?ch(o.a,'pl pull')+ch(o.b,'pr slip'):k==='selfie'?ch(o.a,'pm')+ch(o.b,'pl2')+(o.c?ch(o.c,'pr2'):''):k==='rain'?ch(o.a,'pc sad'):k==='party'?ch(o.a,'pc jump'):k==='flex'?'<div class="flexwrap">'+ch(o.a,'pfx')+ARM_SVG+'</div>':k==='laptop'?ch(o.a,'plap'):k==='void'?ch(o.a,'pfl')+ch(o.a,'pgh'):k==='space'?ch(o.a,'pride'):k==='couch'?ch(o.a,'psofa'):k==='fish'?ch(o.a,'pfish sad'):k==='beach'?ch(o.a,'pbeach'):ch(o.a,'pc');
  return '<div class="scene s-'+k+(outdoor?' out':'')+'">'+sky+props+cast+(city&&outdoor?'<div class="sp cityname">📍 '+city.n+'</div>':'')+'</div>'; }
function openStories(start,L0){ if(!window.MEME_HAS&&!openStories.tried){ openStories.tried=1; const go=()=>openStories(start,L0); memesLoad().then(go,go); feedData(); return; }   // ฉากมีมโหลดตอนเปิดสตอรี่ครั้งแรก
  const L=L0||storyList(); if(!L.length) return; let i=start||0, T=null, t0=0; const DUR=5500;
  document.getElementById('story')&&document.getElementById('story').remove();
  const el=document.createElement('div'); el.id='story'; document.body.appendChild(el);
  const mark=t=>{ const s=storySeen(); if(!s.includes(t)) try{ localStorage.setItem('storySeen',JSON.stringify({day:TODAY,t:s.concat([t])})); }catch(e){} };
  const close=()=>{ clearInterval(T); el.classList.add('out'); setTimeout(()=>el.remove(),200); const sv=storySeen(); document.querySelectorAll('.phscr .sring[data-k]').forEach(b=>b.classList.toggle('seen',sv.includes(b.dataset.k))); };
  const show=()=>{ if(i<0) i=0; if(i>=L.length){ close(); return; } const o=L[i], d=o.a, H=HQ_AT[d.t], city=H&&CITIES[H.c.city]; mark(o._k||d.t);
    el.innerHTML='<div class="stwrap'+(window.MEME_HAS&&MEME_HAS(o.k)?' ismeme':'')+'" style="background:'+(window.MEME_HAS&&MEME_HAS(o.k)?'#101218':(SCN_BG[o.k]||SCN_BG.plain))+'"><div class="stbars">'+L.map((_,j)=>'<i><b style="width:'+(j<i?100:0)+'%"></b></i>').join('')+'</div>'
      +'<div class="sthead">'+socAv(d,34)+'<b>'+roleOf(d)+(o.b?' & '+o.b.t:'')+'</b><span>@'+d.t.toLowerCase()+(city?' · 📍 '+city.n:'')+'</span><button type="button" class="stsh" aria-label="แชร์รูป 9:16">📤</button><button type="button" class="stx" aria-label="ปิด">✕</button></div>'
      +sceneHTML(o)+(o.top?'<div class="mtop">'+o.top+'</div>':'')+(o.bot?'<div class="mbot">'+o.bot+'</div>':'')+(o.st?'<div class="ststk2">'+o.st+'</div>':'')+'<div class="stcap">'+o.cap+'</div><div class="sttap l"></div><div class="sttap r"></div></div>';
    el.querySelector('.stx').onclick=e=>{ e.stopPropagation(); close(); };
    el.querySelector('.stsh').onclick=e=>{ e.stopPropagation(); clearInterval(T); shareScene(el,o); };
    el.querySelector('.sttap.l').onclick=()=>{ i--; show(); }; el.querySelector('.sttap.r').onclick=()=>{ i++; show(); };
    clearInterval(T); t0=Date.now(); const bar=el.querySelectorAll('.stbars b')[i]; T=setInterval(()=>{ const p=Math.min(1,(Date.now()-t0)/DUR); if(bar) bar.style.width=(p*100)+'%'; if(p>=1){ i++; show(); } },50); };
  requestAnimationFrame(()=>el.classList.add('on')); show(); }
const PH_APPS=[['feed','🐦','ฟีด'],['news','📰','เพจข่าว'],['chat','💬','แชท'],['learn','📖','เรียน'],['me','🏆','โปรไฟล์'],['house','🏡','บ้าน'],['more','🗂️','เพิ่มเติม']];
/* แอปรวม (minimal): หน้าแรกมี 6 แอป + โฟลเดอร์ ของที่เหลืออยู่ข้างใน */
const HUBS={news:['📰 ข่าว','สรุปข่าวหลายแบบ เลือกแบบที่ชอบ',[['drama','📺','รายการข่าวเช้า','สรุปข่าววันนี้แบบรายการทีวี'],['deck','🃏','การ์ดข่าวของฉัน','เฉพาะหุ้นที่คุณถือหรือติดดาว'],['paper','🗞️','หนังสือพิมพ์','สรุปทั้งสัปดาห์แบบการ์ตูน'],['market','📈','ตลาดวันนี้','S&P · น้ำมัน · ทอง · บิตคอยน์']]],
  learn:['📖 เรียน','เข้าใจหุ้นทีละนิด',[['school','🏫','โรงเรียนหุ้น','บทเรียนสั้นจากตัวเลขจริง'],['intro','🎙️','หุ้นแนะนำตัว','ให้หุ้นเล่าเองว่าทำธุรกิจอะไร'],['quiz','❓','ทายใจ','ควิซสั้นวันละข้อ'],['rival','🥊','ศึกคู่แข่ง & ท้าชก','เทียบตัวเลขแบบเกมต่อสู้'],['time','⏳','ย้อนเวลา','ถ้าซื้อตอนนั้นจะเป็นยังไง']]],
  house:['🏡 บ้าน','แต่งบ้านและสวนของคุณ',[['yard','✏️','จัดบ้าน','ลากย้ายของ วางของใหม่'],['shop','🛍️','ร้านแต่งบ้าน','ซื้อของด้วยเหรียญ'],['mail','📮','ตู้จดหมาย','จดหมายจากเพื่อนบ้าน']]],
  more:['🗂️ เพิ่มเติม','',[['doctor','🩺','หมอพอร์ต','ตรวจโครงสร้างพอร์ต'],['quest','🎯','ภารกิจ','ทำแล้วได้เหรียญ'],['friend','👥','เพื่อน','รหัสเพื่อน ลีก เยี่ยมบ้าน'],['cards','🎴','การ์ดหุ้น','ดูหุ้นแบบการ์ดสะสม'],['tour','💡','ไกด์มือใหม่','ให้ไกด์พาเดินเมืองอีกรอบ']]]};
if(typeof feedWeekend==='function'&&feedWeekend()) HUBS.news[2].unshift(['arena','🥊','ศึกสุดสัปดาห์','ตลาดปิด มาดูคู่ปรับชกกันด้วยตัวเลขจริง']);
HUBS.news[2].unshift(['alerts','🔔','หุ้นของฉันวันนี้','หลุดเลขกลม · ขยับแรง · จุดสูง/ต่ำใหม่ · ใกล้ประกาศงบ'],['world','🌍','ภาพรวมโลกวันนี้','ดอกเบี้ย Fed · ทอง · น้ำมัน · ดอลลาร์ · กระทบหุ้นเราไหม'],['heat','🗺️','แผนที่ร้อน-หนาว','ทั้งตลาดในภาพเดียว ใครร้อนใครหนาว'],['heatmode','🌡️','ระบายสีตึกในเมืองตาม % วันนี้','ปิดมือถือแล้วดูเมืองเป็นแผนที่ร้อน-หนาว']);
{ const L=HUBS.news[2], by={}; L.forEach(x=>by[x[0]]=x); const today=['arena','alerts','world','heat','heatmode'].filter(k=>by[k]).map(k=>by[k]), rest=L.filter(x=>!today.includes(x));
  HUBS.news[2]=[['-','📍 วันนี้']].concat(today,[['-','📚 อ่านเล่น']],rest); }
const PH_LOCK={};   // เดิมล็อก แชต/เรียน/ฉัน 2-4 วัน แต่กดปลดเองได้ทันที = แตะเพิ่มเปล่าๆ จึงเปิดให้ใช้เลย
const phUnlocked=a=>!PH_LOCK[a]||(LSget('streak',{}).days||0)>=PH_LOCK[a]||LSget('unlk',[]).includes(a);
function phOpenApp(a){ window.track&&track('app-'+a); if(!phUnlocked(a)){ const n=PH_LOCK[a], d=LSget('streak',{}).days||0, ap=PH_APPS.find(x=>x[0]===a);
    pop('<div style="text-align:center"><div style="font-size:44px">🔒</div><h2 style="margin:4px 0 6px">'+ap[1]+' '+ap[2]+'</h2><p style="font-size:14px;color:var(--sv-muted)">ปลดล็อกเมื่อเข้าเล่นครบ '+n+' วัน (ตอนนี้ '+d+' วัน)<br><small>ค่อยๆ เปิดทีละอย่าง จะได้ไม่งง · แต่ถ้าอยากลองเลยก็กดได้</small></p></div><div class="acts"><button class="btn" id="unlk"><i>🔓</i>ปลดล็อกเลย</button><button class="btn alt" data-close><i>✕</i>ไว้ก่อน</button></div>');
    $('#unlk').onclick=()=>{ const u=LSget('unlk',[]); u.push(a); LSset('unlk',u); closeP(); openPhone('home'); }; return; }
  if(a==='feed') openPhone('feed'); else if(a==='chat') openPhone('chats'); else if(a==='me') openPhone('me'); else if(a==='news') openPhone('feednews'); else openPhone('hub:'+a); }
function hubHTML(k){ if(k==='intro'){ const my=[...MY_T()], L=(my.length?my.map(t=>DATA.find(d=>d.t===t)):DATA.slice().sort((a,b)=>(b.mc||0)-(a.mc||0)).slice(0,12)).filter(Boolean);
    return '<div class="hub"><p>เลือกหุ้นที่อยากให้แนะนำตัว'+(my.length?' (หุ้นของคุณ)':' (บริษัทใหญ่)')+'</p>'+L.map(d=>'<button type="button" class="hubi" data-intro="'+d.t+'">'+socAv(d,40)+'<span><b>'+roleOf(d)+'</b><small>'+d.t+' · '+newsEsc(d.n||'')+'</small></span><em>▶</em></button>').join('')+'</div>'; }
  const H=HUBS[k]; if(!H) return ''; return '<div class="hub">'+(H[1]?'<p>'+H[1]+'</p>':'')+H[2].map(x=>x[0]==='-'?'<div class="hubh">'+x[1]+'</div>':'<button type="button" class="hubi" data-a="'+x[0]+'"><i>'+x[1]+'</i><span><b>'+x[2]+'</b>'+(x[3]?'<small>'+x[3]+'</small>':'')+'</span><em>›</em></button>').join('')+'</div>'; }
const PH_DOCK=[['ledger','📒','พอร์ตของฉัน'],['table','📊','ตาราง'],['settings','⚙️','ตั้งค่า']];
let PH_STACK=[], PH_SCROLL={};
/* มือถือในเกมเป็นองค์ประกอบถาวร: ปิด = ซ่อน (ไม่ลบทิ้ง) · กดเปิด-ปิดรัวๆ จึงไม่มีจังหวะที่ตัวมันหายไปกลางทาง */
let PH_CT=0, PH_DOM={};
function phOn(){ const el=document.getElementById('phone'); return !!(el&&!el.hidden&&!el.classList.contains('out')); }
/* แคชหน้าฟีด: ถ้าข้อมูลฟีดเดิม (SOC_CACHE ตัวเดิม + หุ้นที่ติดดาวชุดเดิม) กดกลับมาก็สลับโชว์ของเดิมทันที ไม่สร้างใหม่ทั้งหน้า */
function phFeedKey(){ return SOC_CACHE?{soc:SOC_CACHE,w:[...getW()].sort().join(',')+'|'+(window.NEWSPG?NEWSPG.key():'')+'|'+(LSget('quiz',{}).day||'')}:null; }
function phStash(scr){ const p=scr&&scr.dataset.p, node=scr&&scr.querySelector(':scope > .phfeed'); if(!node||!/^feed(mine)?$/.test(p||'')||!scr._ck) return; PH_DOM[p]={key:scr._ck,node,st:FEED_ST}; }
function phCacheOk(page){ const C=PH_DOM[page], k=phFeedKey(); return !!(C&&k&&C.key.soc===k.soc&&C.key.w===k.w); }
/* เปิดแอปจากมือถือ → ปิดแอปแล้วกลับมาที่มือถือหน้าเดิม (เหมือนกดสลับแอปในมือถือจริง) */
let PH_RET=null;
const phBusy=()=>!!(document.querySelector('#modal.on')||document.getElementById('story')||document.getElementById('nsv'));
function phLaunch(fn,stay){ const stack=PH_STACK.slice(), id={}; PH_RET=id; closePhone(); setTimeout(()=>{ fn(); if(stay===false) { PH_RET=null; return; }
    let seen=0, t0=Date.now(); const tick=()=>{ if(PH_RET!==id) return; if(document.hidden){ setTimeout(tick,400); return; } const b=phBusy(); if(b) seen=1;
      if(seen&&!b||!seen&&Date.now()-t0>700){ PH_RET=null; if(phOn()) return; const pg=stack[stack.length-1]||'home'; openPhone(pg==='lock'?'home':pg); PH_STACK=stack.slice(0,-1).concat(PH_STACK.slice(-1)); return; }
      setTimeout(tick,seen?250:120); }; setTimeout(tick,150); },200); }
/* page: 'lock' (หน้าจอล็อก + แจ้งเตือน) · 'home' (หน้าแอป) · 'set' (ตั้งค่า) · 'feed' / 'prof:T' / 'post:K' / 'likes:K' */
/* จอคอม: ฟีด แชท และแอปเป็นหน้าเว็บเต็มจอ มีเมนูซ้ายและหุ้นในตึกด้านขวา (มือถือยังเหมือนเดิม) */
const DESK=()=>matchMedia('(min-width:1000px)').matches, COACHING=()=>!!document.getElementById('coach');
const phStock=d=>DESK()?openP(d):phLaunch(()=>openP(d),true);
function deskSide(el,page){ if(!DESK()) return; let L=el.querySelector('.phrail'), R=el.querySelector('.phside'); const go=p=>{ if(p===''){ PH_RET=null; closePhone(); return; } if(PH_STACK[PH_STACK.length-1]===p){ const s=el.querySelector('.sfscroll'); if(s) s.scrollTo({top:0,behavior:'smooth'}); return; } PH_STACK=[]; openPhone(p); };
  if(!L){ L=document.createElement('nav'); L.className='phrail'; L.setAttribute('aria-label','เมนูฟีด'); L.innerHTML=[['','‹','กลับไปตึก'],['feed','🐦','ฟีดเมือง'],['feedmine','⭐','ที่ติดดาว'],['feednews','📰','เพจข่าว'],['chats','💬','แชท'],['notes','🔔','แจ้งเตือน'],['alerts','📌','หุ้นของฉันวันนี้'],['me','🏆','โปรไฟล์'],['home','🗂️','แอปทั้งหมด']].map(x=>'<button type="button" data-p="'+x[0]+'"><i>'+x[1]+'</i>'+x[2]+'<em></em></button>').join('');
    R=document.createElement('aside'); R.className='phside'; el.querySelector('.phdev').append(L,R); L.onclick=e=>{ const b=e.target.closest('button'); if(b) go(b.dataset.p); }; R.onclick=e=>{ const b=e.target.closest('[data-t]'), d=b&&DATA.find(x=>x.t===b.dataset.t); if(d) openP(d); }; }
  const k=/^chat/.test(page)?'chats':/^(page:|feednews|world|heat)/.test(page)?'feednews':page==='feedmine'?page:/^(feed|post:|tag:|likes:|prof:)/.test(page)?'feed':/^(hub:|set|doctor|rival)/.test(page)?'home':page; L.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.p===k?'page':'false'));
  const n=(p,f)=>{ let v=0; try{ v=f(); }catch(e){} L.querySelector('[data-p='+p+'] em').textContent=v>9?'9+':v||''; }; n('chats',()=>chatRooms().reduce((a,r)=>a+chatUnread(r),0)); n('notes',()=>phoneNotes().length);
  const my=myStocks(), T=(my.length?my:DATA).filter(d=>d.chg!=null).sort((a,b)=>Math.abs(b.chg)-Math.abs(a.chg)).slice(0,8);
  R.innerHTML='<h3>'+(my.length?'หุ้นในตึกของคุณ':'วันนี้ใครขยับแรง')+'</h3>'+T.map(d=>'<button type="button" data-t="'+d.t+'">'+socAv(d,40)+'<span><b>'+d.t+'</b><small>'+String(d.n||'').replace(/[<>&]/g,'')+'</small></span><em class="'+(d.chg>=0?'up':'dn')+'">'+(d.chg>=0?'+':'')+d.chg.toFixed(2)+'%</em></button>').join('')+'<p>% เทียบวันก่อนหน้า · ไม่ใช่คำแนะนำซื้อขาย</p>'; }
function openPhone(page){ if(!page&&DESK()&&!COACHING()) page='feed'; feedData(); if(/^(feed|feedmine|post:|tag:|prof:|likes:)/.test(page||'')) memesLoad().catch(()=>{}); const T=typeof THEME!=='undefined'&&THEME, now=new Date(), mk=mktState(), wp=T?'linear-gradient(165deg,'+(T.c1||'#5c4aa8')+','+(T.c2||'#9b7bff')+')':'linear-gradient(165deg,#4a78c8,#9b7bff)';
  page=page||'home'; let el=document.getElementById('phone'); const fresh=!phOn();   // ค่าเริ่มต้นเป็นหน้าแอป (ไม่ต้องปัดปลดล็อกทุกครั้ง)
  { const sc0=el&&el.querySelector('.phscr .sfscroll'), p0=el&&el.querySelector('.phscr').dataset.p; if(sc0&&p0) PH_SCROLL[p0]=sc0.scrollTop; if(el) phStash(el.querySelector('.phscr')); }   // จำตำแหน่งเลื่อนก่อนเปลี่ยนหน้า
  if(fresh||page==='lock'||page==='home'){ PH_STACK=[]; PH_SCROLL={}; } if(PH_STACK[PH_STACK.length-1]!==page) PH_STACK.push(page); if(PH_STACK.length>30) PH_STACK.shift(); bkLater();
  if(!el){ el=document.createElement('div'); el.id='phone'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','มือถือ'); el.innerHTML='<div class="phbg"></div><div class="phdev"><div class="phnotch"></div><div class="phscr"></div></div>'; el.hidden=true; document.body.appendChild(el);
    el.querySelector('.phbg').onclick=()=>{ PH_RET=null; closePhone(); }; }
  clearTimeout(PH_CT); el.hidden=false; el.classList.remove('out');   // ยกเลิกตัวจับเวลาซ่อนของการปิดรอบก่อนเสมอ
  if(fresh){ void el.offsetWidth; requestAnimationFrame(()=>el.classList.add('on')); if(typeof sfx==='function') sfx('pop'); } else el.classList.add('on');
  const scr=el.querySelector('.phscr'); scr.style.background=wp; scr.dataset.p=page; el.classList.toggle('root',PH_STACK.length<2&&!COACHING()); deskSide(el,page); if(window.SVNAV) SVNAV.active(/^(feed|page:|post:|tag:|likes:|prof:|chat|world|heat|notes)/.test(page)?'feed':page==='alerts'?'my':'home'); document.body.classList.add('phopen');
  const tm=now.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'}), coin=COIN.get(), st=LSget('streak',{n:0});
  const bar='<div class="phstat"><b>'+tm+'</b><span>🪙 '+coin+' · 🔥 '+(st.n||0)+'</span></div><button type="button" class="phx" aria-label="ปิด">✕</button>';
  if(page==='lock'||page==='notes'){ const N=phoneNotes(), NT=page==='notes';
    scr.innerHTML=bar+(NT?'<div class="phfeed"><div class="sfhead"><button type="button" class="phback">‹</button><b>🔔 การแจ้งเตือน</b><span></span></div><div class="sfscroll">':'')+(NT?'':'<div class="phlock">')+(NT?'':(T?'<button type="button" class="phth" id="phth">'+(T.e||'🎉')+' '+(T.n||'')+'</button>':'')+'<div class="phclock">'+tm+'</div><div class="phdate">'+now.toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long'})+'</div>'
      +(mk.sub?'<div class="phmk">'+mk.t+' · '+mk.sub+'</div>':''))
      +'<div class="phnotes">'+(N.length?(N.length>1?'<div class="phnh"><span>การแจ้งเตือน '+N.length+'</span><button type="button" id="phclr">ล้างทั้งหมด</button></div>':'')+N.map((n,i)=>'<div class="phn'+(n.urg?' urg':'')+'" data-n="'+i+'" role="button" tabindex="0"><span class="e">'+n.e+'</span><span class="tx"><b>'+n.t+'</b><small>'+n.s+'</small></span><span class="go">›</span></div>').join('')
        :'<div class="phempty">✨ ไม่มีการแจ้งเตือน</div>')+'</div>'
      +(NT?'</div></div>':'<div class="phswipe" id="phswipe"><span>⌃</span>ปัดขึ้นเพื่อปลดล็อก</div></div>');
    if(NT) scr.querySelector('.phback').onclick=()=>{ PH_STACK.pop(); openPhone(PH_STACK.pop()||'home'); };
    scr.querySelectorAll('.phn').forEach(c=>{ const n=N[+c.dataset.n]; swipeAway(c,()=>{ phDismiss(n.id); phoneBadge(); const h=scr.querySelector('.phnh span'); const left=scr.querySelectorAll('.phn').length; if(h) h.textContent='การแจ้งเตือน '+left; if(!left) openPhone(page); },()=>phLaunch(n.go,n.id.startsWith('mail')?false:undefined)); });
    const clr=scr.querySelector('#phclr'); if(clr) clr.onclick=()=>{ N.forEach(n=>phDismiss(n.id)); phoneBadge(); scr.querySelectorAll('.phn').forEach((c,i)=>setTimeout(()=>{ c.style.transform='translateX(110%)'; c.style.opacity='0'; },i*60)); setTimeout(()=>openPhone(page),N.length*60+300); };
    // ปัดขึ้น (หรือแตะ) เพื่อปลดล็อก
    if(!NT){ const sw=scr.querySelector('#phswipe'), lk=scr.querySelector('.phlock'); let y0=null;
    const unlock=()=>{ lk.classList.add('up'); setTimeout(()=>openPhone('home'),260); };
    sw.onclick=unlock; lk.addEventListener('pointerdown',e=>{ if(e.target.closest('.phn,button')) return; y0=e.clientY; });
    lk.addEventListener('pointermove',e=>{ if(y0==null) return; const d=Math.min(0,e.clientY-y0); lk.style.transition='none'; lk.style.transform='translateY('+d+'px)'; lk.style.opacity=String(1+d/400); });
    lk.addEventListener('pointerup',e=>{ if(y0==null) return; const d=e.clientY-y0; y0=null; lk.style.transition=''; if(d<-70) unlock(); else { lk.style.transform=''; lk.style.opacity=''; } }); }
  } else if(page==='home'){ const N=phoneNotes().length;
    const ico=a=>'<button type="button" class="pha'+(phUnlocked(a[0])?'':' lock')+'" data-a="'+a[0]+'"><span>'+a[1]+'</span><small>'+a[2]+'</small></button>';
    scr.innerHTML=bar+'<div class="phhome">'
      +'<button type="button" class="phwid" id="phwid"><b>'+(mk.t||'')+'</b><small>'+(mk.sub||'')+'</small><span>🔔 '+N+' แจ้งเตือน ›</span></button>'
      +'<div class="phapps">'+PH_APPS.filter(a=>!PH_DOCK.some(d=>d[0]===a[0])).map(ico).join('')+'</div>'
      +'<div class="phdock">'+PH_DOCK.map(ico).join('')+'</div></div>';
    scr.querySelector('#phwid').onclick=()=>openPhone('notes');
    scr.querySelectorAll('.pha').forEach(b=>b.onclick=()=>{ const a=b.dataset.a; if(a==='settings') openPhone('set'); else if(PH_APPS.some(x=>x[0]===a)) phOpenApp(a); else { b.classList.add('tap'); phLaunch(()=>menuAct(a),!['ledger','cards','table','heatmode'].includes(a)); } });
  } else if(/^(feed|feedmine|prof:|post:|likes:|tag:|chats|chat:|doctor|me|user:|rival|hub:|page:|world|alerts|heat)/.test(page)){
    const [kind,arg,tab]=page.split(':'), back=PH_STACK.length>1?PH_STACK[PH_STACK.length-2]:'home';
    if(/^feed(mine)?$/.test(page)&&phCacheOk(page)){ const C=PH_DOM[page];   // ⚡ ฟีดเดิม: สลับโชว์ทันที
      scr.textContent=''; scr.insertAdjacentHTML('beforeend',bar); scr.appendChild(C.node); scr._ck=C.key; FEED_ST=C.st||FEED_ST;
      { const sc=scr.querySelector('.sfscroll'), y=PH_SCROLL[page]; if(sc&&y){ sc.scrollTop=y; requestAnimationFrame(()=>{ sc.scrollTop=y; }); } }
      scr.querySelector('.phx').onclick=()=>{ PH_RET=null; closePhone(); }; phoneBadge(); return; }
    let title='🐦 ฟีดเมือง', html='';
    if(kind==='feed'||kind==='feedmine') html=feedHTML(kind==='feedmine');
    else if(kind==='feednews'){ weekHit('news'); html=segHTML('news')+NEWSPG.tab(npCtx(),socAgo); }
    else if(kind==='page'){ title=(NEWSPG.PG.find(x=>x[0]===arg)||['','','เพจ'])[2]; html=NEWSPG.page(arg,npCtx(),socAgo); }
    else if(kind==='chats'){ title='💬 แชท'; html=chatsHTML(); }
    else if(kind==='hub'){ title=arg==='intro'?'🎙️ หุ้นแนะนำตัว':(HUBS[arg]||[''])[0]; html=hubHTML(arg); }
    else if(kind==='world'){ title='🌍 ภาพรวมโลกวันนี้'; html=window.WORLD?WORLD.overviewHTML({mac:(J.macro&&J.macro.num)||{},my:myStocks(),all:J.stocks}):''; }
    else if(kind==='alerts'){ title='🔔 หุ้นของฉันวันนี้'; html=window.WORLD?WORLD.alertsHTML(myAlerts(),0,{none:!myStocks().length,cta:'<button type="button" onclick="SVHOME.go(\'home\');addStock()">＋ เพิ่มหุ้นเข้าตึก</button>'}):''; }
    else if(kind==='heat'){ title='🗺️ แผนที่ร้อน-หนาว'; html='<div id="hmph" style="padding:8px 10px"></div><button type="button" class="btn" id="hmsh" style="margin:0 10px 12px">📤 แชร์แผนที่ (9:16)</button>'; }
    else if(kind==='doctor'){ title='🩺 หมอพอร์ต'; html=doctorHTML(DATA,(J.macro&&J.macro.num)||{}); }
    else if(kind==='me'){ title='🏆 โปรไฟล์'; html='<div class="hubrow">'+[['quest','🎯','ภารกิจ'],['friend','👥','เพื่อน']].concat(wrapSeason()?[['wrap','🎁','สรุปปี '+WRAP_Y]]:[]).map(x=>'<button type="button" class="hubi sm" data-a="'+x[0]+'"><i>'+x[1]+'</i><b>'+x[2]+'</b></button>').join('')+'</div>'+profileHTML(myProfileData(),LSget('myName','')||(window.SBAPI&&window.SBAPI.name)||'ฉัน',1); }
    else if(kind==='user'){ title='🏆 โปรไฟล์เพื่อน'; html='<div class="phempty">⏳ กำลังโหลด…</div>'; const uid=arg; (async()=>{ const o=window.SBAPI&&await window.SBAPI.friend(uid); const sc=document.querySelector('#phone .sfscroll'); if(sc&&PH_STACK[PH_STACK.length-1]===page){ sc.innerHTML=o&&o.raw?profileHTML(o.raw,o.name,0):'<div class="phempty">🔒 เพื่อนยังไม่ได้เปิดแชร์</div>'; sc.querySelectorAll('[data-u]').forEach(x=>x.onclick=()=>openPhone('prof:'+x.dataset.u)); } })(); }
    else if(kind==='rival'){ title='⚔️ ศึกคู่แข่งเดือนนี้'; html=rivalHTML(window.RIVAL_C||null); if(!window.RIVAL_C) rivalMonth().then(R=>{ window.RIVAL_C=R; if(PH_STACK[PH_STACK.length-1]==='rival'){ PH_STACK.pop(); openPhone('rival'); } }); }
    else if(kind==='chat'){ const r=chatRooms().find(x=>x.id===page.slice(5)); title=r?(r.kind==='g'?r.emo+' '+r.name:'💬 '+r.name):'แชท'; html=chatRoomHTML(page.slice(5)); }
    else if(kind==='tag'){ title='#'+arg; html=feedHTML(false,arg); }
    else if(kind==='prof'){ const d=socNet().BY[arg]; title=d?roleOf(d):''; html=profHTML(arg,tab||'posts'); }
    else if(kind==='post'){ const p=socPosts().find(x=>x.k===page.slice(5)); title='โพสต์'; html=p?postHTML(p,true):'<div class="phempty">โพสต์หายไปแล้ว</div>'; }
    else if(kind==='likes'){ const p=socPosts().find(x=>x.k===page.slice(6)); title='ถูกใจ'; const lk=p?socLikers(p):[]; html='<div class="sptab"><h4>❤️ ตัวละครที่กดใจ ('+lk.length+')</h4>'+lk.map(o=>{ const rt=p?relType(p.d.t,o.t):null; return '<div class="srow tap" data-u="'+o.t+'">'+socAv(o,40)+'<div><b>'+roleOf(o)+'</b><small>@'+o.t.toLowerCase()+(rt==='f'?' · 🤝 คู่หู':rt==='r'?' · ⚔️ คู่แข่ง (กดใจตอนคุณลง 😏)':'')+'</small></div><span>'+socMood(o).e+'</span></div>'; }).join('')+(p?'<div class="snote">และชาวเมืองอีก '+p.likes.toLocaleString('en-US')+' (ตัวเลขในเกม)</div>':'')+'</div>'; }
    const isFd=/^feed/.test(kind); scr.innerHTML=bar+'<div class="phfeed'+(isFd?' fdh':'')+'"><div class="sfhead"><button type="button" class="phback">‹</button><b>'+title+'</b><span></span></div>'+(isFd?'<button type="button" class="phct" aria-label="เปิดแชท"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-5 0-9 3.300-9 7.500 0 2.300 1.200 4.300 3.100 5.700L5.500 20.500l4-2.200c.8.2 1.600.3 2.500.3 5 0 9-3.300 9-7.600s-4-7.500-9-7.500z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 11h.01M12 11h.01M16 11h.01" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg><i></i></button>':'')+'<div class="sfscroll">'+html+'</div></div>'; { const ct=scr.querySelector('.phct'); if(ct){ ct.onclick=()=>{ window.track&&track('feed-chat'); openPhone('chats'); }; chatDot(); } }
    scr._ck=/^feed(mine)?$/.test(page)?phFeedKey():null;   // ใช้ตอนเก็บแคช
    scr.querySelector('.phback').onclick=()=>{ PH_STACK.pop(); openPhone(PH_STACK.pop()||'home'); };
    { const sc=scr.querySelector('.sfscroll'), y=PH_SCROLL[page]; if(sc&&y){ sc.scrollTop=y; requestAnimationFrame(()=>{ sc.scrollTop=y; }); } }   // กลับมาแล้วอยู่ตำแหน่งเดิม
    const nav=pg=>openPhone(pg);
    if(['world','alerts','heat','doctor','rival','chats','feed','feednews','feedmine'].includes(kind)) window.track&&track('page-'+kind);
    if(kind==='world'&&window.WORLD) WORLD.bind(scr,myStocks());
    if(kind==='heat'&&window.HEAT){ const hb=scr.querySelector('#hmph'); if(hb){ const H=HEAT.mount(hb,{data:DATA,mine:MY_T(),onPick:t=>{ const d=DATA.find(x=>x.t===t); if(d) phStock(d); }});
      const sh=scr.querySelector('#hmsh'); if(sh) sh.onclick=()=>{ const P=HEAT.PER.find(p=>p[0]===H.state.p); window.shareImg&&shareImg({canvas:H.canvas,title:'แผนที่ร้อน-หนาวของตลาด',sub:(P?P[1]:'')+(H.state.sec?' · '+H.state.sec:''),cap:'ขนาด = มูลค่าบริษัท · สี = % ขึ้นลงจริง',name:'heatmap'}); }; } }
    scr.querySelectorAll('[data-wall]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); nav('alerts'); });
    scr.querySelectorAll('.chrow').forEach(b=>b.onclick=()=>nav('chat:'+b.dataset.c));
    scr.querySelectorAll('.rvfight').forEach(b=>b.onclick=()=>openFight(b.dataset.a,b.dataset.b));
    scr.querySelectorAll('.hubi[data-intro]').forEach(b=>b.onclick=()=>openIntro(b.dataset.intro));
    scr.querySelectorAll('.hubi[data-a]').forEach(b=>b.onclick=()=>{ const a=b.dataset.a; if(a==='doctor'||a==='rival'||a==='world'||a==='alerts'||a==='heat') nav(a); else if(a==='intro') nav('hub:intro'); else if(a==='mail') phLaunch(()=>goMailbox(),false); else phLaunch(()=>menuAct(a),!['ledger','cards','table','heatmode'].includes(a)); });
    scr.querySelectorAll('.spintro').forEach(b=>b.onclick=()=>openIntro(b.dataset.t));
    scr.querySelectorAll('.spfight').forEach(b=>b.onclick=()=>{ const t=b.dataset.t, r=relsFor(t).find(x=>x.type==='r'&&DATA.some(d=>d.t===x.other)), d=DATA.find(x=>x.t===t), o=r?r.other:(DATA.filter(x=>x.sec===d.sec&&x.t!==t).sort((a,b)=>(b.mc||0)-(a.mc||0))[0]||{}).t; if(o) openFight(t,o); });
    if(kind==='chat'){ const sc=scr.querySelector('.sfscroll'); if(sc&&!PH_SCROLL[page]) sc.scrollTop=sc.scrollHeight; }
    scr.querySelectorAll('.stag').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const g=b.dataset.g; if(kind==='tag'){ PH_STACK.pop(); if(g===arg){ nav('feed'); return; } } nav('tag:'+g); });
    { const imgs=[...scr.querySelectorAll('.spimg')], LS=imgs.map(b=>{ const p=socPosts().find(x=>x.k===b.dataset.k); return p&&p.sc; }).filter(Boolean);
      imgs.forEach(b=>b.onclick=e=>{ e.stopPropagation(); const k=b.dataset.k; if(kind==='post') memeZoom(socPosts().find(x=>x.k===k)); else nav('post:'+k); });   // ในฟีด = เข้าโพสต์ · ในโพสต์ = ซูมรูป
      scr.querySelectorAll('.sring').forEach(b=>b.onclick=()=>openStories(+b.dataset.i,FEED_ST)); const fit=()=>{ const w=imgs[0]&&imgs[0].clientWidth; if(w) scr.style.setProperty('--spv',(w/360).toFixed(4)); }; fit(); requestAnimationFrame(fit); }
    scr.querySelectorAll('.sseg button').forEach(b=>b.onclick=()=>{ PH_STACK.pop(); nav({mine:'feedmine',news:'feednews'}[b.dataset.f]||'feed'); });
    scr.querySelectorAll('.tap[data-u]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); nav('prof:'+b.dataset.u); });
    scr.querySelectorAll('.scm,.smore').forEach(b=>b.onclick=()=>nav('post:'+b.dataset.k));
    scr.querySelectorAll('.slikers').forEach(b=>b.onclick=()=>nav('likes:'+b.dataset.k));
    scr.querySelectorAll('.spstat button').forEach(b=>b.onclick=()=>{ PH_STACK.pop(); nav('prof:'+arg+':'+b.dataset.tab); });
    scr.querySelectorAll('.spfollow').forEach(b=>b.onclick=()=>{ const t=b.dataset.t, w=getW(), on=w.has(t); on?w.delete(t):w.add(t); setW(w); SOC_CACHE=null; if(typeof sfx==='function') sfx(on?'pop':'star'); xToast(on?'เลิกติดตาม '+t+' (เอาดาวออก)':'⭐ ติดดาว '+t+' แล้ว ดูเรื่องของเขาได้ที่แท็บ ที่ติดดาว'); PH_STACK.pop(); nav(page); });
    scr.querySelectorAll('.spgo').forEach(b=>b.onclick=()=>{ const d=DATA.find(x=>x.t===b.dataset.t); if(!d) return; phStock(d); });
    scr.querySelectorAll('.slike').forEach(b=>b.onclick=()=>{ const k=b.dataset.k, L=socLiked(), on=L.includes(k), p=socPosts().find(x=>x.k===k), base=p?p.likes+socLikers(p).length:+b.dataset.l; const L2=on?L.filter(x=>x!==k):L.concat([k]).slice(-300); try{ localStorage.setItem('socLike',JSON.stringify(L2)); }catch(e){} b.classList.toggle('on',!on); b.innerHTML=(!on?'❤️':'🤍')+' '+(base+(!on?1:0)).toLocaleString('en-US'); if(!on){ if(typeof sfx==='function') sfx('pop'); b.classList.add('pop'); setTimeout(()=>b.classList.remove('pop'),400); } });
  } else { const snd=typeof SND!=='undefined'?SND.mode:'off', ab=document.getElementById('authBtn');
    const row=(id,e,t,v)=>'<button type="button" class="phrow" data-s="'+id+'"><span>'+e+'</span><b>'+t+'</b><small>'+v+'</small><i>›</i></button>';
    scr.innerHTML=bar+'<div class="phset"><button type="button" class="phback">‹ หน้าหลัก</button><h3>⚙️ ตั้งค่า</h3>'
      +(window.SB_USER?row('acct','👤','บัญชี Google',ab?ab.textContent.trim()+' · แตะเพื่อออก':'เข้าสู่ระบบแล้ว'):row('acct','👤','เข้าสู่ระบบด้วย Google','เก็บพอร์ตข้ามเครื่อง'))
      +row('sound',snd==='off'?'🔇':snd==='all'?'🎵':'🔉','เสียง',snd==='off'?'ปิด':snd==='all'?'เสียง+เพลง':'เสียงกดเท่านั้น')
      +row('lang','🌐','ภาษาข่าว',(typeof NEWS_LANG!=='undefined'&&NEWS_LANG==='en')?'English':'ไทย (แปลอัตโนมัติ)')
      +row('notify','🔔','แจ้งเตือนนอกแอป',window.PWA&&PWA.notifyOn&&PWA.notifyOn()?'เปิดอยู่':'ปิด')
      +row('app','📲','ติดตั้งเป็นแอป',window.PWA&&PWA.standalone()?'ติดตั้งแล้ว':'เพิ่มไปหน้าจอหลัก')
      +row('big','🔠','ตัวอักษรใหญ่',window.UIBig&&UIBig.on()?'เปิดอยู่':'ปิด')
      +row('lite','🪶','โหมดประหยัด (ปิดหิมะ/พลุ/เอฟเฟกต์ 3D)',window.LITE?'เปิดอยู่':'ปิด · เปิดเองถ้าเครื่องช้า')
      +row('undis','🔁','แสดงแจ้งเตือนที่ล้างไปแล้ว','วันนี้')+'</div>';
    scr.querySelector('.phback').onclick=()=>openPhone('home');
    scr.querySelectorAll('.phrow').forEach(b=>b.onclick=()=>{ const k=b.dataset.s;
      if(k==='acct'){ if(!window.SB_USER){ if(window.SBLOGIN) SBLOGIN(); return; } if(!b.dataset.sure){ b.dataset.sure='1'; b.querySelector('small').textContent='แตะอีกครั้งเพื่อออกจากระบบ'; return; } SBLOGOUT(); return; }
      if(k==='undis'){ try{ localStorage.removeItem('phDis'); }catch(e){} phoneBadge(); openPhone('notes'); return; }
      if(k==='big'){ window.UIBig&&UIBig.toggle(); openPhone('set'); return; }
      if(k==='lite'){ window.LITE=!window.LITE; document.documentElement.classList.toggle('lite',window.LITE); try{ localStorage.setItem('lite',window.LITE?'1':'0'); }catch(e){} openPhone('set'); return; }
      if(k==='sound'){ menuAct(k); setTimeout(()=>openPhone('set'),50); return; } if(k==='lang'){ menuAct(k); return; }
      phLaunch(()=>menuAct(k),!['ledger','cards','table'].includes(k)); }); }
  scr.querySelector('.phx').onclick=()=>{ PH_RET=null; closePhone(); };
  const th=scr.querySelector('#phth'); if(th) th.onclick=()=>{ const c=document.querySelector('.th-chip'); if(c) phLaunch(()=>c.click()); };
  phoneBadge(); }
/* ◀️ ปุ่มย้อนกลับของมือถือ/เบราว์เซอร์: ย้อนทีละชั้นภายในเกม (โพสต์ → ฟีด → หน้าแรกมือถือ → ปิดมือถือ) ไม่หลุดออกไปหน้าอื่น
   วิธี: นับจำนวน "ชั้น" ที่เปิดอยู่ แล้วให้ประวัติของเบราว์เซอร์มีรายการเท่ากันเสมอ */
var BK={n:0,ign:0,busy:false}, BK_T=null; window.__BK=BK;
function bkDepth(){ let n=(window.SVNAV&&SVNAV.isOn())?1:0; ['wrap','fight','mzoom','story'].forEach(id=>{ const e=document.getElementById(id); if(e&&!e.classList.contains('out')) n++; });
  if($('#modal')&&$('#modal').classList.contains('on')) n++;
  if(phOn()) n+=Math.max(1,PH_STACK.length); return n; }
function bkSync(){ if(BK.busy) return; if(BK.ign>0){ bkLater(); return; } const d=bkDepth();
  while(BK.n<d){ try{ history.pushState({bk:BK.n+1},''); }catch(e){ break; } BK.n++; BK.pd=null; }
  if(BK.n>d){ if(BK.pd!==d){ BK.pd=d; bkLater(); return; }   // ชั้นลดลง: รอให้นิ่งอีกรอบก่อนย้อนประวัติ (กันชนกับจังหวะที่กดเปิดมือถือซ้ำทันที)
    BK.pd=null; const k=BK.n-d; BK.n=d; BK.ign+=1; try{ history.go(-k); }catch(e){ BK.ign--; } } }
function bkLater(){ clearTimeout(BK_T); BK_T=setTimeout(bkSync,80); }
new MutationObserver(bkLater).observe(document.body,{childList:true}); addEventListener('svnav',bkLater);
new MutationObserver(bkLater).observe($('#modal'),{attributes:true,attributeFilter:['class']});
window.addEventListener('popstate',()=>{ if(BK.ign>0){ BK.ign--; bkLater(); return; } if(BK.n<=0) return; BK.n--; BK.busy=true;
  const q=s=>document.querySelector(s), click=s=>{ const b=q(s); if(b){ b.click(); return true; } return false; };
  const ph=phOn()?q('#phone'):null, mOn=$('#modal').classList.contains('on'), phTop=ph&&(!mOn||+getComputedStyle(ph).zIndex>=+getComputedStyle($('#modal')).zIndex);
  if(window.SVNAV&&SVNAV.isOn()){ SVNAV.close(); setTimeout(()=>{ BK.busy=false; BK.n=Math.min(BK.n,bkDepth()); bkSync(); },200); return; }
  const ok=(q('#wrap')&&click('#wrap .stx'))||(q('#fight')&&click('#fight .itx'))||(q('#mzoom')&&click('#mzoom .mzx'))||(q('#story')&&click('#story .stx'));
  if(!ok){ if(phTop){ if(PH_STACK.length>1){ PH_STACK.pop(); const prev=PH_STACK.pop(); openPhone(prev||'home'); } else { PH_RET=null; closePhone(); } } else if(mOn) closeP(); else if(ph) closePhone(); }
  setTimeout(()=>{ BK.busy=false; BK.n=Math.min(BK.n,bkDepth()); bkSync(); },260); });
function closePhone(now){ const el=document.getElementById('phone'); if(!el||(!phOn()&&!now)) return; if(window.SVNAV) SVNAV.active('home'); document.body.classList.remove('phopen');
  { const sc=el.querySelector('.phscr .sfscroll'), p=el.querySelector('.phscr').dataset.p; if(sc&&p) PH_SCROLL[p]=sc.scrollTop; phStash(el.querySelector('.phscr')); }
  clearTimeout(PH_CT); el.classList.remove('on'); el.classList.add('out'); bkLater();
  if(now){ el.hidden=true; return; } PH_CT=setTimeout(()=>{ el.hidden=true; },220); }
addEventListener('keydown',e=>{ if(e.key!=='Escape') return; const st=DESK()&&document.querySelector('#story .stx'); if(st) st.click(); else if(!(DESK()&&phBusy())) closePhone(); });
/* 📱 มือถือโผล่จากมุมขวาล่าง (แตะ/ปัดขึ้นเพื่อยกขึ้นมา) + 🪙 แถบสถานะมุมขวาบน */
(function(){ const pk=document.createElement('button'); pk.type='button'; pk.id='phoneBtn'; pk.className='phpeek'; pk.setAttribute('aria-label','มือถือ (เมนูและแจ้งเตือน)');
  pk.innerHTML='<span class="pkbody"><span class="pkscr"><b class="pkt"></b><small class="pkd"></small><span class="pkn"></span></span></span><b class="cnt red" hidden>0</b>';
  document.body.appendChild(pk); document.body.classList.add('haspeek');
  let y0=null; pk.addEventListener('pointerdown',e=>{ y0=e.clientY; }); pk.addEventListener('pointerup',e=>{ y0=null; openPhone(); });
  const tick=()=>{ const d=new Date(); pk.querySelector('.pkt').textContent=d.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'}); pk.querySelector('.pkd').textContent=d.toLocaleDateString('th-TH',{weekday:'short',day:'numeric',month:'short'}); };
  tick(); setInterval(tick,30000);
  const L=document.querySelector('.links'); if(L){ const pill=document.createElement('div'); pill.className='hudpill'; pill.id='hudpill';
    pill.innerHTML='<button type="button" class="hp coin" title="เหรียญ (ร้านแต่งบ้าน)">🪙 <b>0</b></button><button type="button" class="hp fire" title="เข้าเล่นติดกัน">🔥 <b>0</b></button><button type="button" class="hp bell" title="การแจ้งเตือน" aria-label="การแจ้งเตือน">🔔<i hidden>0</i></button><button type="button" class="hp me" title="บัญชีและตั้งค่า"><span class="av">👤</span></button>';
    L.appendChild(pill); pill.querySelector('.coin').onclick=()=>menuAct('shop'); pill.querySelector('.fire').onclick=()=>openPhone('notes'); pill.querySelector('.me').onclick=()=>openPhone('set'); pill.querySelector('.bell').onclick=()=>openPhone('notes'); }
  setTimeout(phoneBadge,2500); setInterval(phoneBadge,20000); setTimeout(hudPill,1800); setInterval(hudPill,5000); })();
function hudPill(){ const p=document.getElementById('hudpill'); if(!p) return; p.querySelector('.coin b').textContent=COIN.get(); p.querySelector('.fire b').textContent=(LSget('streak',{n:0}).n||0);
  const av=p.querySelector('.av'), u=window.SB_USER, m=u&&(u.user_metadata||{}), pic=m&&(m.avatar_url||m.picture); const want=pic?'<img src="'+pic+'" alt="" referrerpolicy="no-referrer">':(u?'🙂':'👤'); if(av.dataset.k!==want){ av.dataset.k=want; av.innerHTML=want; } }
/* ----- 🧭 เริ่มต้น 5 ขั้น (วันแรก) ----- */
const ONB=[['tap','👆','แตะตัวละครหรือตึกสักตัว','ดูว่าบริษัทนี้ทำอะไร วันนี้รู้สึกยังไง'],['quiz','❓','ตอบ "ทายใจเมือง" 1 ข้อ','เทียบ 2 บริษัทแบบง่ายๆ ได้เหรียญด้วย'],['star','⭐','ติดดาวหุ้นที่สนใจ 1 ตัว','ตึกบริษัทนั้นจะเปิดในเมือง'],['house','🎮','ลองพอร์ตซ้อม (เงินปลอม) หรือจดหุ้นที่ซื้อจริง','หุ้นที่ถือจะย้ายมาเป็นลูกบ้าน'],['school','🏫','เรียนบทแรกในโรงเรียนหุ้น','1 นาที เข้าใจว่าหุ้นคืออะไร']];
function onbState(){ const o=LSget('onb',{s:{}}); o.s=o.s||{}; if(!o.s.house&&PF.load().ports.some(p=>p.lots.length)) o.s.house=1; return o; }
function onbHit(k){ if(window.VIEW) return; const o=onbState(); if(o.done||o.s[k]) return; o.s[k]=1; LSset('onb',o); const n=ONB.filter(x=>o.s[x[0]]).length;
  if(n>=ONB.length){ o.done=1; LSset('onb',o); setTimeout(()=>{ xToast('🎉 ครบ 5 ขั้นแล้ว! เป็นชาวเมืองเต็มตัว'); COIN.add(50,'เริ่มต้นครบ'); if(typeof fx3dConfetti==='function') fx3dConfetti(innerWidth/2,innerHeight*.4,200); },700); }
  else setTimeout(()=>xToast('🧭 เริ่มต้น '+n+'/5 · '+ONB.find(x=>x[0]===k)[1]+' เสร็จแล้ว'),400); onbPill(); }
function onbPill(){ let b=$('#onbBtn'); const o=onbState(); if(o.done||window.VIEW){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement('button'); b.className='hudbtn onbpill'; b.id='onbBtn'; b.type='button'; b.onclick=()=>openOnb(); const L=$('.links'); L.insertBefore(b,$('#menuBtn')); }
  b.innerHTML='<i>🧭</i><span class="lbl">เริ่มต้น</span><b class="cnt">'+ONB.filter(x=>o.s[x[0]]).length+'/5</b>'; }
function openOnb(){ const o=onbState(); LSset('onb',Object.assign(o,{seen:1}));
  pop('<h2 style="margin:0 0 4px">🧭 เริ่มต้นใช้งาน 5 ขั้น</h2><p style="font-size:13px;color:var(--sv-muted);margin:0 0 10px">ทำครบได้ 🪙 50 · ทำตอนไหนก็ได้ ไม่ต้องรีบ</p>'
    +ONB.map(([k,e,t,sub],i)=>'<div class="onbrow" style="display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:12px;margin-bottom:6px;background:'+(o.s[k]?'#e9f8ef':'#f4f6fb')+';animation-delay:'+(i*60)+'ms"><span style="font-size:22px">'+(o.s[k]?'✅':e)+'</span><span style="flex:1;font-size:13.5px;line-height:1.4"><b>'+t+'</b><br><small style="color:#7a8396">'+sub+'</small></span>'+(o.s[k]?'':'<button class="btn" data-go="'+k+'" style="padding:7px 10px;font-size:12px">ไปทำ</button>')+'</div>').join('')
    +'<div class="acts"><button class="btn alt" data-close><i>✕</i>ไว้ทีหลัง</button></div>');
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{ const k=b.dataset.go; closeP(); setTimeout(()=>({
    tap:()=>{ if(map!=='city') show('city'); xToast('👆 แตะตัวละครหรือตึกตัวไหนก็ได้ในเมือง'); },
    quiz:()=>openQuiz(), star:()=>{ const d=DATA.filter(x=>x.pw!=null&&!getW().has(x.t)).sort((a,b)=>b.pw-a.pw)[0]; if(d){ openP(d); setTimeout(()=>xToast('⭐ กด "ติดดาว" ด้านล่างได้เลย'),500); } },
    house:()=>location.href='portfolio.html?doll=1', school:()=>openSchool(0) })[k](),200); }); }
function onbStart(n){ if(window.VIEW) return; const o=onbState(); LSset('onb',o); onbPill(); if(o.done||o.seen||!localStorage.getItem('tour1')) return; if(window.UIQ){ UIQ.later(()=>{ const o2=onbState(); if(!o2.seen&&!o2.done) openOnb(); }); return; } if($('#modal').classList.contains('on')){ if((n||0)<20) setTimeout(()=>onbStart((n||0)+1),1500); return; } openOnb(); }
/* ---------- ทัวร์แนะนำ (ครั้งแรก) ---------- */
const TOUR=[['🏙️','ยินดีต้อนรับสู่เมืองหุ้น!','เมืองนี้ช่วยให้คุณ<b>เข้าใจว่าหุ้นอเมริกาที่ถือหรือสนใจ เกิดอะไรขึ้นวันนี้</b> แบบสนุก<br>ตัวละครแต่ละตัวคือ <b>บริษัทจริงในอเมริกา</b> เช่น บริษัททำชิป บัตรเครดิต หรือน้ำมัน หน้าตาของแต่ละตัวมาจากสิ่งที่บริษัทนั้นทำ'],
 ['📍','ทุกอย่างเกิดจากเรื่องจริง','ตัวละครไปไหน รู้สึกยังไง มาจาก<b>ผลงานจริงของบริษัทเมื่อวาน</b> เช่น ราคาหุ้นพุ่งก็ไปปาร์ตี้ ราคาตกก็ไปกินไอติมทำใจ ข้อมูลอัปเดตทุกเช้า'],
 ['👆','แตะตัวละครเพื่อทำความรู้จัก','จะเห็นว่าบริษัททำธุรกิจอะไร วันนี้เป็นยังไง และ<b>สุขภาพบริษัท 4 ด้าน</b> 💰 เงิน ❤️ สุขภาพ 🎓 การเติบโต 😊 ความสุข'],
 ['🔑','บ้านของคุณ = หุ้นที่ซื้อจริง','บ้านเริ่มจาก<b>บ้านว่าง</b> · ซื้อหุ้นจริงแล้วจดใน <b>📒 พอร์ตของฉัน</b> ตัวนั้นจะได้กุญแจย้ายเข้ามา บ้านโตตามจำนวนหุ้นและมูลค่าพอร์ต · ยังไม่ได้ซื้อ กด ☆ ติดดาวไว้ (ตึกบริษัทจะเปิดในเมือง) หรือลอง 🎮 พอร์ตซ้อม · ล็อกอิน Google เพื่อเก็บไว้ทุกเครื่อง']];
function openTour(i){ i=i||0; const t=TOUR[i], last=i===TOUR.length-1;
  $('#modal').innerHTML='<div class="glass pop" style="text-align:center"><div style="font-size:56px;line-height:1.1;margin:6px 0">'+t[0]+'</div><h2 style="margin:4px 0 8px;font-size:20px">'+t[1]+'</h2><p style="font-size:14.5px;line-height:1.6;margin:0 0 12px">'+t[2]+'</p>'
   +'<div style="display:flex;justify-content:center;gap:6px;margin:0 0 12px">'+TOUR.map((_,j)=>'<i style="width:8px;height:8px;border-radius:50%;background:'+(j===i?'#5c4aa8':'#d6dbe6')+'"></i>').join('')+'</div>'
   +'<div style="display:flex;gap:8px"><button class="btn alt" id="tskip" style="flex:1">'+(last?'ดูอีกรอบ':'ข้าม')+'</button><button class="btn" id="tnext" style="flex:2">'+(last?'เริ่มเล่นเลย!':'ต่อไป →')+'</button></div></div>';
  $('#modal').classList.add('on'); $('#tnext').focus();
  const done=()=>{ try{ localStorage.setItem('tour1','1'); }catch(e){} closeP(); };
  $('#tnext').onclick=()=>last?done():openTour(i+1); $('#tskip').onclick=()=>last?openTour(0):done(); }
function openSearch(){ const nav=$('#citynav select'), opts=nav?[...nav.options].filter(o=>o.value):[];
  $('#modal').innerHTML='<div class="glass pop svsearch"><h2 style="margin:0 0 8px;font-size:18px">🔍 ค้นหาในหมู่บ้าน</h2>'
   +'<input id="sq" type="search" autocomplete="off" placeholder="ชื่อหุ้นหรือบริษัท เช่น NVDA" aria-label="ค้นหาหุ้น">'
   +'<div id="sres" class="sres"></div>'
   +(opts.length?'<h3 style="margin:12px 0 6px;font-size:13px;color:var(--sv-muted)">📍 ไปที่เมือง</h3><div class="scity">'+opts.map(o=>'<button type="button" data-v="'+o.value+'">'+o.textContent+'</button>').join('')+'</div>':'')
   +'<div class="acts"><button class="btn alt" id="px"><i>✕</i>ปิด</button></div></div>';
  $('#modal').classList.add('on'); $('#px').onclick=closeP;
  const q=$('#sq'), R=$('#sres');
  const draw=()=>{ const v=q.value.trim().toUpperCase(); if(!v){ R.innerHTML='<div class="shint">พิมพ์อย่างน้อย 1 ตัวอักษร · แตะผลลัพธ์เพื่อเปิดการ์ดหุ้น</div>'; return; }
    const L=DATA.map(d=>{ const P0=personaOf(d), nm=(d.n||'').toUpperCase(), rl=((P0&&P0.role)||'').toUpperCase(); const sc=d.t===v?0:d.t.startsWith(v)?1:nm.startsWith(v)?2:(nm.includes(v)||rl.includes(v))?3:9; return [sc,d,P0]; }).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||(b[1].mc||0)-(a[1].mc||0)).slice(0,8);
    R.innerHTML=L.length?L.map(([,d,P0])=>'<button type="button" class="sr" data-t="'+d.t+'"><b>'+d.t+'</b><span>'+(P0?P0.role+' · ':'')+d.n+'</span>'+(d.chg==null?'':'<em class="'+(d.chg>=0?'up':'dn')+'">'+(d.chg>=0?'+':'')+d.chg.toFixed(2)+'%</em>')+'</button>').join(''):'<div class="shint">ไม่เจอหุ้นที่ตรงกับ "'+q.value.replace(/[<>&"]/g,'')+'"</div>';
    R.querySelectorAll('.sr').forEach(b=>b.onclick=()=>{ const d=DATA.find(x=>x.t===b.dataset.t); if(d) openP(d); }); };
  q.oninput=draw; draw(); setTimeout(()=>{ try{ q.focus({preventScroll:true}); }catch(e){} },250);
  $('#modal').querySelectorAll('.scity button').forEach(b=>b.onclick=()=>{ closeP(); if(map!=='city') show('city'); setTimeout(()=>{ const s=$('#citynav select'); if(s){ s.value=b.dataset.v; s.onchange({target:s}); } },map==='city'?180:600); }); }
/* แผ่นสไลด์จากล่างบนมือถือ: ปัดลงที่หัวการ์ดเพื่อปิด */
new MutationObserver(()=>{ const m=$('#modal'), p=m.firstElementChild; if(!m.classList.contains('on')||!p||p.dataset.sw||!window.SVNAV||innerWidth>700) return; p.dataset.sw=1; SVNAV.dragClose(p,()=>{ const x=p.querySelector('#px'); if(x) x.click(); else closeP(); }); }).observe($('#modal'),{attributes:true,attributeFilter:['class'],childList:true});
function closeP(){ const m=$('#modal'); if(!m.classList.contains('on')||m.classList.contains('out')) return; const el=m.firstElementChild; m.classList.add('out'); setTimeout(()=>{ m.classList.remove('out'); if(m.firstElementChild===el) m.classList.remove('on'); },170); }   // ปิดแบบนุ่ม (ถ้ามีหน้าต่างใหม่เปิดต่อทันที จะไม่ปิดทับ)
$('#modal').onclick=e=>{ if(e.target.id==='modal') closeP(); };
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeP(); });

$('#deckBtn').onclick=()=>{ if(!openMorning()) myCardsEmpty(); };
function myCardsEmpty(){ const n=MY_T().size; $('#modal').innerHTML='<div class="glass pop" style="text-align:center"><div style="font-size:46px">'+(n?'😌':'⭐')+'</div><h2 style="margin:4px 0 6px">'+(n?'วันนี้หุ้นของคุณไม่มีเรื่องใหม่':'ยังไม่มีหุ้นของคุณ')+'</h2><p style="font-size:14px">'+(n?'การ์ดจะขึ้นเมื่อหุ้นที่คุณติดดาวหรือถือ มีข่าว ขยับแรง หรือใกล้วันประกาศงบ/ปันผล · ข่าวทั้งตลาดดูได้ใน 📺 รายการข่าวและในเมือง':'ติดดาวหุ้นที่สนใจ หรือจดหุ้นที่ซื้อในพอร์ตของฉัน แล้วการ์ดเรื่องของหุ้นเหล่านั้นจะมาที่นี่')+'</p><div class="acts"><button class="btn alt" id="px">ปิด</button></div></div>'; $('#modal').classList.add('on'); $('#px').onclick=closeP; }
$('#tourBtn').onclick=()=>coachStart();
$('#mailBtn').onclick=openMail; $('#menuBtn').onclick=openMenu; setTimeout(()=>{ menuDot(); checkIn(); indexChanges(); pwaSync(); },1600); setTimeout(setupMail,1200);
$('#questBtn').onclick=openQuest; $('#paperBtn').onclick=()=>openPaper(); $('#friendBtn').onclick=openFriends;
$('#mtitle').style.cursor='pointer'; $('#mtitle').title='แตะเพื่อตั้งชื่อเมือง'; $('#mtitle').onclick=()=>{ if(map==='city') renameCity(); };
predResolve();

/* =====================================================================
   🩺 หมอตรวจพอร์ต · 🏆 โปรไฟล์ความสำเร็จ · ⚔️ ศึกคู่แข่งประจำเดือน · 🎙️ หุ้นแนะนำตัว · 🥊 ท้าชก
   ทุกอย่างคำนวณด้วยกฎตายตัวบนเครื่องผู้ใช้ ไม่เรียก AI ไม่มีค่าใช้จ่ายต่อครั้ง
   ===================================================================== */
const pctS=v=>(v>=0?'+':'')+(+v).toFixed(1)+'%';
const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 🩺 หมอตรวจพอร์ต ย้ายไป doctor.js (ใช้ร่วมกับหน้าพอร์ตของฉัน) */
/* ---------- 🏆 โปรไฟล์ความสำเร็จ (แบบหน้าโปรไฟล์เกม) ---------- */
const jget=(o,k,d)=>{ try{ const v=o[k]; if(v==null) return d; return typeof v==='string'?(v[0]==='{'||v[0]==='['?JSON.parse(v):v):v; }catch(e){ return d; } };
function profStats(o){ const st=jget(o,'streak',{}), sc=jget(o,'school',{}), qz=jget(o,'quiz',{}), pr=jget(o,'pred',{}), pf=jget(o,'pfPct',null)||{}, fr=jget(o,'friends',[]), wl=jget(o,'wl',[]), yd=jget(o,'yard',{}), dc=jget(o,'decor',[]);
  return {days:st.days||0,best:st.best||0,now:st.n||0,lessons:(sc.read||[]).length,quiz:qz.c||0,quizN:qz.n||0,predW:pr.win||0,predN:pr.n||0,predBest:pr.best||0,friends:(fr||[]).length,stars:(wl||[]).length,
    hold:(pf.h||[]).length,ret:pf.t!=null?+pf.t:null,secs:new Set((pf.h||[]).map(t=>(DATA.find(d=>d.t===t)||{}).sec).filter(Boolean)).size,decor:Math.max((yd.buys||[]).length,(dc||[]).length),
    coach:o.coach==='1',cups:+(o.cups||0),trophy:+(o.trophy||0),coins:+(o.coins||0),city:!!o.cityName,sim:pf.s!=null}; }
const ACH=[['🌱','ก้าวแรก','เข้าเมืองครั้งแรก',s=>[Math.min(1,s.days),1]],['🔥','ไฟติด','เช็กอินติดกัน 3 วัน',s=>[s.best,3]],['🔥','ไฟลุก','เช็กอินติดกัน 7 วัน',s=>[s.best,7]],['☄️','ไฟไม่มีวันมอด','เช็กอินติดกัน 30 วัน',s=>[s.best,30]],
  ['📅','ขาประจำ','เข้าเล่นรวม 30 วัน',s=>[s.days,30]],['🏛️','ชาวเมืองถาวร','เข้าเล่นรวม 100 วัน',s=>[s.days,100]],['📖','นักเรียนใหม่','อ่านบทเรียน 1 บท',s=>[s.lessons,1]],['🎓','เด็กเรียน','อ่านบทเรียน 5 บท',s=>[s.lessons,5]],
  ['🧠','ศาสตราจารย์','อ่านบทเรียนครบ 12 บท',s=>[s.lessons,12]],['✅','ตอบถูก 10','ควิซถูก 10 ข้อ',s=>[s.quiz,10]],['🏅','ตอบถูก 50','ควิซถูก 50 ข้อ',s=>[s.quiz,50]],['🔮','หมอดูมือใหม่','ทายถูก 5 ครั้ง',s=>[s.predW,5]],
  ['🎯','ตาแม่น','ทายถูกติดกัน 3 ครั้ง',s=>[s.predBest,3]],['🤝','มีเพื่อนแล้ว','เพิ่มเพื่อน 1 คน',s=>[s.friends,1]],['🎉','แก๊งใหญ่','เพื่อน 5 คน',s=>[s.friends,5]],['⭐','นักสะสมดาว','ติดดาวหุ้น 10 ตัว',s=>[s.stars,10]],
  ['🔑','มีลูกบ้าน','จดหุ้นในพอร์ตของฉัน 1 ตัว',s=>[s.hold,1]],['🏘️','บ้านหลายห้อง','ลูกบ้าน 10 ตัว',s=>[s.hold,10]],['🌈','กระจายเก่ง','ลูกบ้านจาก 5 ย่าน',s=>[s.secs,5]],['🎮','นักซ้อม','เล่นพอร์ตซ้อม',s=>[s.sim?1:0,1]],
  ['🪴','นักจัดสวน','มีของแต่งบ้าน 5 ชิ้น',s=>[s.decor,5]],['🏡','บ้านในฝัน','ของแต่งบ้าน 15 ชิ้น',s=>[s.decor,15]],['🏙️','ตั้งชื่อเมือง','ตั้งชื่อเมืองของตัวเอง',s=>[s.city?1:0,1]],['🏆','ล่าถ้วย','ได้ถ้วยภารกิจ 5 ใบ',s=>[s.trophy,5]],
  ['🪙','เศรษฐีเหรียญ','สะสม 1,000 เหรียญ',s=>[s.coins,1000]],['🎓','ผ่านการฝึก','เดินตามไกด์มือใหม่จนจบ',s=>[s.coach?1:0,1]]];
const lvOf=s=>{ const xp=s.days*10+s.lessons*25+s.quiz*6+s.predW*12+s.friends*15+s.trophy*20+s.decor*5+s.hold*8; let lv=1; while(xp>=50*lv*(lv+1)/2*2) lv++; const need=50*lv*(lv+1), prev=50*(lv-1)*lv; return {lv,xp,pct:Math.max(0,Math.min(100,(xp-prev)/(need-prev)*100))}; };
function profileHTML(o,name,me){ const s=profStats(o), L=lvOf(s), A=ACH.map(a=>{ const [c,n]=a[3](s); return {e:a[0],n:a[1],d:a[2],c:Math.min(c,n),need:n,ok:c>=n}; }), got=A.filter(a=>a.ok);
  const fav=(jget(o,'pfPct',null)||{}).h||[], favD=fav.map(t=>DATA.find(d=>d.t===t)).filter(Boolean).sort((a,b)=>(b.mc||0)-(a.mc||0));
  const bg=L.lv>=20?'linear-gradient(135deg,#3a1f6a,#c23d9c)':L.lv>=10?'linear-gradient(135deg,#1d3a6e,#3a8be0)':L.lv>=5?'linear-gradient(135deg,#1f4d3a,#3fae5a)':'linear-gradient(135deg,#3a3f4e,#6b7488)';
  return '<div class="stm"><div class="stmban" style="background:'+bg+'"><div class="stmav">'+(favD[0]?charSVG(favD[0]):'🙂')+'</div><div class="stmid"><b>'+escH(name||'ชาวเมือง')+'</b><small>'+(me?'โปรไฟล์ของฉัน':'เพื่อนบ้าน')+(s.city&&o.cityName?' · 🏙️ '+escH(o.cityName):'')+'</small><div class="stmlv"><span>LV <b>'+L.lv+'</b></span><i><u style="width:'+L.pct.toFixed(0)+'%"></u></i><small>'+L.xp+' XP</small></div></div></div>'
   +'<div class="stmshow"><h4>🏅 เหรียญที่โชว์ ('+got.length+'/'+A.length+')</h4><div class="stmbad">'+(got.length?got.slice(-6).reverse().map(a=>'<span title="'+a.d+'"><i>'+a.e+'</i>'+a.n+'</span>').join(''):'<em>ยังไม่มีเหรียญ เริ่มจากเช็กอินทุกวัน</em>')+'</div></div>'
   +'<div class="stmstat">'+[['🔥',s.now,'วันติดกัน'],['📅',s.days,'วันที่เล่น'],['📖',s.lessons,'บทเรียน'],['✅',s.quiz,'ควิซถูก'],['🔮',s.predN?Math.round(s.predW/s.predN*100)+'%':'–','ทายถูก'],['🏘️',s.hold,'ลูกบ้าน'],['🤝',s.friends,'เพื่อน'],['📈',s.ret!=null?pctS(s.ret):'–','ผลพอร์ต']].map(x=>'<div><span>'+x[0]+'</span><b>'+x[1]+'</b><small>'+x[2]+'</small></div>').join('')+'</div>'
   +(favD.length?'<div class="stmshow"><h4>🏠 ลูกบ้านเด่น</h4><div class="stmfav">'+favD.slice(0,6).map(d=>'<span class="tap" data-u="'+d.t+'">'+socAv(d,40)+'<small>'+d.t+'</small></span>').join('')+'</div></div>':'')
   +'<div class="stmshow"><h4>🏆 ความสำเร็จทั้งหมด</h4><div class="stmach">'+A.sort((a,b)=>b.ok-a.ok||(b.c/b.need)-(a.c/a.need)).map(a=>'<div class="'+(a.ok?'ok':'')+'"><i>'+a.e+'</i><div><b>'+a.n+'</b><small>'+a.d+'</small>'+(a.ok?'':'<u><s style="width:'+(a.c/a.need*100).toFixed(0)+'%"></s></u><em>'+a.c+'/'+a.need+'</em>')+'</div></div>').join('')+'</div></div></div>'; }
function myProfileData(){ const o={}; ['streak','school','quiz','pred','pfPct','friends','wl','yard','decor','cups','trophy','coins','cityName','coach'].forEach(k=>{ const v=localStorage.getItem(k); if(v!=null) o[k]=v; }); try{ PF.publish(); o.pfPct=localStorage.getItem('pfPct'); }catch(e){} return o; }
/* ---------- ⚔️ ศึกคู่แข่งประจำเดือน (หลอดเลือดแบบตีบอส) ---------- */
const HIST={}; const histOf=t=>HIST[t]||(HIST[t]=(typeof bundleGet==='function'?bundleGet('hb',t.replace('.','-')):Promise.resolve(null)).then(h=>h||fetch('history/'+t.replace('.','-')+'.json').then(r=>r.ok?r.json():null)).catch(()=>null));
function rivalPairs(){ const my=MY_T(), BY={}, L=[], seen=new Set(); DATA.forEach(d=>BY[d.t]=d);
  DATA.forEach(d=>relsFor(d.t).forEach(r=>{ if(r.type!=='r') return; const o=BY[r.other]; if(!o) return; const k=[d.t,o.t].sort().join('|'); if(seen.has(k)) return; seen.add(k); L.push({a:d,b:o,note:r.note,w:(my.has(d.t)||my.has(o.t)?1e6:0)+(d.mc||0)+(o.mc||0)}); }));
  return L.sort((x,y)=>y.w-x.w).slice(0,10); }
async function rivalMonth(){ const P=rivalPairs(), mo=(window.PF_DATE||TODAY).slice(0,7);
  const res=await Promise.all(P.map(async p=>{ const [A,B]=await Promise.all([histOf(p.a.t),histOf(p.b.t)]); if(!A||!B||!A.c||!B.c) return null;
    const m=(H)=>{ const o={}; H.d.forEach((d,i)=>{ if(i>0) o[d]=[H.c[i]/H.c[i-1]-1,d.slice(0,7)===mo]; }); return o; }, ma=m(A), mb=m(B);
    const days=Object.keys(ma).filter(d=>ma[d][1]&&mb[d]).sort(); let wa=0, wb=0, hpA=100, hpB=100; const log=[];
    days.forEach(d=>{ const x=ma[d][0]*100, y=mb[d][0]*100, dmg=Math.min(14,4+Math.abs(x-y)*2.5); if(x>y){ wa++; hpB=Math.max(0,hpB-dmg); log.push('a'); } else if(y>x){ wb++; hpA=Math.max(0,hpA-dmg); log.push('b'); } });
    const ia=A.d.findIndex(d=>d.slice(0,7)===mo), ib=B.d.findIndex(d=>d.slice(0,7)===mo), ra=ia>0?(A.c[A.c.length-1]/A.c[ia-1]-1)*100:0, rb=ib>0?(B.c[B.c.length-1]/B.c[ib-1]-1)*100:0;
    return Object.assign({},p,{wa,wb,hpA,hpB,days:days.length,ra,rb,log}); }));
  return {mo,L:res.filter(Boolean)}; }
function rivalHTML(R){ if(!R) return '<div class="phempty">⏳ กำลังนับคะแนน…</div>'; if(!R.L.length) return '<div class="phempty">ยังไม่มีข้อมูลเดือนนี้</div>';
  const TH=['','ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'], mn=TH[+R.mo.slice(5)]+' '+(+R.mo.slice(0,4)+543);
  const champ=R.L.slice().sort((x,y)=>Math.abs(y.wa-y.wb)-Math.abs(x.wa-x.wb))[0], cw=champ&&(champ.wa>=champ.wb?champ.a:champ.b);
  return '<div class="rvtop"><b>⚔️ ศึกคู่แข่ง '+mn+'</b><small>วันไหนใครขึ้นมากกว่า = ต่อยอีกฝั่ง 1 ที · ห่างกันมาก ดาเมจแรง</small>'+(cw?'<div class="rvchamp">👑 ผู้นำห่างสุดตอนนี้: <b>'+cw.t+'</b> ('+Math.max(champ.wa,champ.wb)+'–'+Math.min(champ.wa,champ.wb)+')</div>':'')+'</div>'
   +R.L.map(p=>{ const lead=p.wa===p.wb?0:p.wa>p.wb?1:-1, bar=(hp,r)=>'<div class="rvhp'+(r?' r':'')+'"><i style="width:'+hp.toFixed(0)+'%;background:'+(hp>50?'#3fd07a':hp>25?'#ffb02e':'#ef4b5f')+'"></i></div>';
     return '<div class="rvcard"><div class="rvrow"><span class="tap" data-u="'+p.a.t+'">'+socAv(p.a,40)+'</span><div class="rvmid"><div class="rvbars">'+bar(p.hpA,0)+'<em>VS</em>'+bar(p.hpB,1)+'</div><div class="rvnum"><b class="'+(lead>0?'w':'')+'">'+p.a.t+' '+p.wa+'</b><small>'+p.days+' วัน</small><b class="'+(lead<0?'w':'')+'">'+p.wb+' '+p.b.t+'</b></div></div><span class="tap" data-u="'+p.b.t+'">'+socAv(p.b,40)+'</span></div>'
      +'<div class="rvlog">'+p.log.map(x=>'<i class="'+x+'"></i>').join('')+'</div><div class="rvfoot"><span>เดือนนี้ '+p.a.t+' <b class="'+(p.ra>=0?'up':'dn')+'">'+pctS(p.ra)+'</b></span><span>'+escH(p.note||'')+'</span><span>'+p.b.t+' <b class="'+(p.rb>=0?'up':'dn')+'">'+pctS(p.rb)+'</b></span></div>'
      +'<button type="button" class="rvfight" data-a="'+p.a.t+'" data-b="'+p.b.t+'">🥊 ดูท้าชกตัวเลข</button></div>'; }).join('')
   +'<div class="snote">นับจากราคาปิดรายวันจริงของเดือนนี้ · เป็นเกมสนุกจากตัวเลข ไม่ได้บอกว่าตัวไหนดีกว่า</div>'; }
/* 🔍 ซูมรูปมีมในโพสต์ (ขยับเหมือนสตอรี่ แต่ไม่ใช่สตอรี่) */
function memeZoom(p){ if(!p||!p.sc) return; if(!window.MEME_HAS&&!memeZoom.tried){ memeZoom.tried=1; const go=()=>memeZoom(p); memesLoad().then(go,go); return; } const o=p.sc; const el=document.createElement('div'); el.id='mzoom';
  el.innerHTML='<div class="mzbg"></div><div class="stwrap ismeme mzw">'+sceneHTML(o)+(o.top?'<div class="mtop">'+o.top+'</div>':'')+(o.bot?'<div class="mbot">'+o.bot+'</div>':'')+'<button type="button" class="mzx" aria-label="ปิด">✕</button></div><button type="button" class="btn mzsh">📤 แชร์รูป (9:16)</button>';
  document.body.appendChild(el); const close=()=>el.remove(); el.querySelector('.mzbg').onclick=close; el.querySelector('.mzx').onclick=close; el.querySelector('.mzw').onclick=e=>{ if(e.target.closest('.mzx')) return; close(); };
  el.querySelector('.mzsh').onclick=e=>{ e.stopPropagation(); shareScene(el,o); }; }
/* 📤 แชร์มีมเป็นรูป 9:16 (share.js) · ตัวเลขบนป้ายคือ % จริงของวันนั้น */
function shareScene(root,o){ if(!window.shareImg) return; const d=o.a, v=d.chg, P=x=>(x>=0?'+':'')+x.toFixed(1)+'%';
  shareImg({scene:root.querySelector('.scene')||root.querySelector('.stwrap'),title:roleOf(d)+(o.b?' & '+roleOf(o.b):''),sub:'@'+d.t.toLowerCase()+(o.b?' · @'+o.b.t.toLowerCase():''),badge:v!=null&&!o.pl?{t:d.t+' '+P(v)+' วันนี้',up:v>=0}:null,top:o.top,bot:o.bot,cap:o.cap,name:(o.pl?'life-':'meme-')+d.t}); }
/* ---------- 🎙️ หุ้นแนะนำตัว 1 นาที ---------- */
function introSlides(d){ const p=typeof personaOf==='function'?personaOf(d):null, same=DATA.filter(x=>x.sec===d.sec&&x.mc).sort((a,b)=>b.mc-a.mc), rk=same.findIndex(x=>x.t===d.t)+1, R=relsFor(d.t), BY={}; DATA.forEach(x=>BY[x.t]=x);
  const fr=R.filter(r=>r.type==='f').map(r=>r.other).filter(t=>BY[t]).slice(0,3), rv=R.filter(r=>r.type==='r').map(r=>r.other).filter(t=>BY[t]).slice(0,3), cap=d.mc>=1000?(d.mc/1000).toFixed(2)+' ล้านล้านดอลลาร์':Math.round(d.mc)+' พันล้านดอลลาร์';
  const S=[['👋','สวัสดีครับ! ผมคือ '+(d.n||d.t)+' ชื่อย่อ '+d.t+' อยู่ย่าน'+d.sec+'ของเมืองหุ้น']];
  if(p&&p.desc) S.push(['🛠️','งานของผมคือ '+p.desc]);
  if(d.mc) S.push(['🏢','บริษัทผมมีมูลค่าราว '+cap+(rk?' ใหญ่เป็นอันดับ '+rk+' จาก '+same.length+' บริษัทในย่าน'+d.sec:'')]);
  if(d.rev) S.push(['💵','ปีหนึ่งผมขายของได้ราว '+(d.rev>=1?d.rev.toFixed(0)+' พันล้านดอลลาร์':(d.rev*1000).toFixed(0)+' ล้านดอลลาร์')+(d.nm!=null?' ขายได้ 100 บาท เหลือเป็นกำไร '+d.nm.toFixed(0)+' บาท':'')]);
  if(d.g!=null) S.push([d.g>=0?'🌱':'🍂',d.g>=0?'ยอดขายผมโตจากปีก่อน '+d.g.toFixed(0)+'%':'ยอดขายผมลดจากปีก่อน '+Math.abs(d.g).toFixed(0)+'%']);
  S.push(['💌',(d.div||0)>0?'ผมแบ่งกำไรเป็นปันผลราว '+d.div.toFixed(2)+'% ต่อปี':'ผมยังไม่จ่ายปันผล เอาเงินไปลงทุนต่อเพื่อโตแทน']);
  if(fr.length||rv.length) S.push(['🤝',(fr.length?'เพื่อนคู่หูของผม: '+fr.join(', '):'')+(fr.length&&rv.length?' · ':'')+(rv.length?'คู่แข่งตลอดกาล: '+rv.join(', '):'')]);
  if(d.pe>0) S.push(['🏷️','ตอนนี้ราคาหุ้นผมเป็น '+d.pe.toFixed(0)+' เท่าของกำไร 1 ปี (เรียกว่า P/E) ยิ่งสูง แปลว่าคนคาดหวังกับผมเยอะ']);
  if(d.tech&&d.tech.r3m!=null) S.push([d.tech.r3m>=0?'📈':'📉','3 เดือนที่ผ่านมาราคาผม '+pctS(d.tech.r3m)+(d.chg!=null?' วันนี้ '+pctS(d.chg):'')]);
  S.push(['🙏','ฝากตัวด้วยนะครับ! (เป็นการแนะนำจากตัวเลขจริง ไม่ใช่คำแนะนำให้ซื้อขาย)']);
  return S; }
function openIntro(t){ const d=DATA.find(x=>x.t===t); if(!d) return; const S=introSlides(d); let i=0, T=null, talk=LSget('introVoice','0')==='1';
  const el=document.createElement('div'); el.id='intro'; document.body.appendChild(el);
  const say=txt=>{ try{ speechSynthesis.cancel(); if(!talk) return; const u=new SpeechSynthesisUtterance(txt); u.lang='th-TH'; u.rate=1.05; speechSynthesis.speak(u); }catch(e){} };
  const close=()=>{ clearTimeout(T); try{ speechSynthesis.cancel(); }catch(e){} el.remove(); };
  const draw=()=>{ const s=S[i]; el.innerHTML='<div class="itbg"></div><div class="itwrap"><div class="stbars">'+S.map((_,k)=>'<i class="'+(k<i?'done':k===i?'on':'')+'"></i>').join('')+'</div><button type="button" class="itx" aria-label="ปิด">✕</button><button type="button" class="itv">'+(talk?'🔊':'🔇')+'</button>'
    +'<div class="itch">'+charSVG(d)+'</div><div class="itbub"><span>'+s[0]+'</span><p>'+escH(s[1])+'</p></div><div class="itnm">'+roleOf(d)+' · '+d.t+'</div><button type="button" class="ittap l" aria-label="ก่อนหน้า"></button><button type="button" class="ittap r" aria-label="ถัดไป"></button></div>';
    el.querySelector('.itx').onclick=close; el.querySelector('.itv').onclick=()=>{ talk=!talk; LSset('introVoice',talk?'1':'0'); draw(); };
    el.querySelector('.ittap.l').onclick=()=>{ if(i>0){ i--; draw(); } }; el.querySelector('.ittap.r').onclick=()=>{ if(i<S.length-1){ i++; draw(); } else close(); };
    say(s[1]); clearTimeout(T); T=setTimeout(()=>{ if(i<S.length-1){ i++; draw(); } else close(); },Math.max(4500,s[1].length*95)); };
  draw(); }
/* ---------- 🥊 ท้าชก: เทียบตัวเลขเป็นยก ๆ ---------- */
const ROUNDS=[['💪','ยกที่ 1 · น้ำหนักตัว','มูลค่าบริษัท',d=>d.mc,1,v=>v>=1000?(v/1000).toFixed(1)+' ล้านล้าน$':Math.round(v)+' พันล้าน$'],['🚀','ยกที่ 2 · ความไว','ยอดขายโตจากปีก่อน',d=>d.g,1,v=>v.toFixed(0)+'%'],
  ['💰','ยกที่ 3 · หมัดหนัก','กำไรสุทธิต่อยอดขาย',d=>d.nm,1,v=>v.toFixed(0)+'%'],['🏷️','ยกที่ 4 · ราคาคุ้ม','Fwd P/E (ต่ำ = ถูกกว่าเทียบกำไรที่คาด)',d=>d.fpe>0?d.fpe:null,-1,v=>v.toFixed(1)],
  ['🔥','ยกที่ 5 · แรงส่ง','ราคา 3 เดือน',d=>d.tech&&d.tech.r3m,1,v=>pctS(v)],['💌','ยกที่ 6 · ใจดี','ปันผลต่อปี',d=>d.div||0,1,v=>v.toFixed(2)+'%'],['🛡️','ยกที่ 7 · ร่างกายแข็งแรง','หนี้ต่อทุน (ต่ำ = หนี้น้อย)',d=>d.de!=null&&d.de>=0?d.de:null,-1,v=>v.toFixed(2)]];
function openFight(ta,tb){ const A=DATA.find(x=>x.t===ta), B=DATA.find(x=>x.t===tb); if(!A||!B) return;
  const R=ROUNDS.map(r=>{ const a=r[3](A), b=r[3](B); if(a==null||b==null||a===b) return {r,a,b,w:0}; return {r,a,b,w:(a>b)===(r[4]>0)?1:-1}; }).filter(x=>x.a!=null&&x.b!=null);
  let hpA=100, hpB=100, i=-1, T=null; const el=document.createElement('div'); el.id='fight'; document.body.appendChild(el);
  const close=()=>{ clearTimeout(T); el.remove(); };
  el.innerHTML='<div class="fgbg"></div><div class="fgwrap"><button type="button" class="itx" aria-label="ปิด">✕</button><div class="fgtop"><div><b>'+A.t+'</b><div class="fghp"><i id="fha"></i></div></div><em>VS</em><div><b>'+B.t+'</b><div class="fghp r"><i id="fhb"></i></div></div></div>'
    +'<div class="fgring"><div class="fgrope"></div><div class="fgc a" id="fca">'+charSVG(A)+'</div><div class="fgc b" id="fcb">'+charSVG(B)+'</div><div class="fgfx" id="ffx"></div></div><div class="fgcard" id="fcard"><b>🔔 ยกแรกกำลังจะเริ่ม…</b><small>'+roleOf(A)+' ปะทะ '+roleOf(B)+'</small></div><div class="fgnote">เทียบตัวเลขพื้นฐานจริงทีละยก · เป็นเกม ไม่ใช่คำแนะนำลงทุน</div></div>';
  el.querySelector('.itx').onclick=close;
  const step=()=>{ i++; const ca=el.querySelector('#fca'), cb=el.querySelector('#fcb'), card=el.querySelector('#fcard'), fx=el.querySelector('#ffx');
    if(i>=R.length){ const wa=R.filter(x=>x.w>0).length, wb=R.filter(x=>x.w<0).length, ko=hpA<=0||hpB<=0, one=(wa===R.length||wb===R.length)&&R.length>=4, win=wa===wb?null:wa>wb?A:B;
      card.innerHTML=win?'<b>'+(one?'💥 หมัดเดียวจอด!':ko?'🥊 น็อกเอาต์!':'🏆 ชนะคะแนน')+' '+win.t+'</b><small>ชนะ '+Math.max(wa,wb)+' ยก จาก '+R.length+' ยก'+(one?' แบบไม่เสียยกเลย':'')+'</small>':'<b>🤝 เสมอกัน '+wa+'–'+wb+'</b><small>ตัวเลขสูสีจนกรรมการเลือกไม่ได้</small>';
      card.innerHTML+='<div class="fgsum">'+R.map(x=>'<span class="'+(x.w>0?'a':x.w<0?'b':'')+'">'+x.r[0]+'</span>').join('')+'</div><button type="button" class="btn" id="fagain">🔁 ดูอีกรอบ</button>';
      if(win){ (win===A?ca:cb).classList.add('win'); (win===A?cb:ca).classList.add('lose'); } el.querySelector('#fagain').onclick=()=>{ close(); openFight(ta,tb); }; return; }
    const x=R[i], r=x.r; card.innerHTML='<b>'+r[0]+' '+r[1]+'</b><small>'+r[2]+'</small><div class="fgvs"><span class="'+(x.w>0?'w':'')+'">'+A.t+' '+r[5](x.a)+'</span><span class="'+(x.w<0?'w':'')+'">'+B.t+' '+r[5](x.b)+'</span></div>';
    ca.className='fgc a'; cb.className='fgc b'; void ca.offsetWidth;
    if(x.w){ const big=Math.abs(x.a-x.b)/Math.max(1e-6,Math.abs(x.a)+Math.abs(x.b)), dmg=Math.round(10+big*24); if(x.w>0){ ca.classList.add('punch'); cb.classList.add('hit'); hpB=Math.max(0,hpB-dmg); } else { cb.classList.add('punch'); ca.classList.add('hit'); hpA=Math.max(0,hpA-dmg); }
      fx.innerHTML='<span class="'+(x.w>0?'r':'l')+'">'+['💥','POW!','ตุ้บ!','💢','BAM!'][i%5]+'</span>'; } else fx.innerHTML='<span class="m">🤝</span>';
    el.querySelector('#fha').style.width=hpA+'%'; el.querySelector('#fhb').style.width=hpB+'%'; if(typeof sfx==='function') sfx(x.w?'pop':'tick');
    T=setTimeout(step,2300); };
  T=setTimeout(step,1200); }

/* ===== 🤝 ไกด์จับมือผู้เล่นใหม่: ส่องไฟที่ปุ่ม ชี้นิ้ว ต้องกดจริงถึงไปต่อ · ข้ามได้ทุกขั้น ===== */
let COACH=null;
function coachStart(){ if(window.VIEW) return; closeP(); closePhone(1); if(window.YEDIT) yardEdit(false); if(map!=='city') show('city');
  const W=getW(); let T=null, wk=null;
  const pickW=()=>{ const cx=innerWidth/2, cy=innerHeight/2; let best=null, bd=1e9; walkers.forEach(w=>{ const r=w.el.getBoundingClientRect(); if(r.width<10||r.right<40||r.left>innerWidth-40||r.top<90||r.bottom>innerHeight-120) return; const d=Math.hypot(r.left+r.width/2-cx,r.top+r.height/2-cy); if(d<bd&&!W.has(w.d.t)){ bd=d; best=w; } }); return best; };
  const guide=DATA.filter(d=>d.tier==='S+').sort((a,b)=>(b.mc||0)-(a.mc||0))[0]||DATA[0];
  const S=[
   {txt:()=>'สวัสดี! ผมจะพาเดินเมืองหุ้นแป๊บเดียว (ราว 2 นาที)<br>ตัวละครแต่ละตัวในเมืองนี้คือ <b>บริษัทจริงในอเมริกา</b> เมืองนี้ช่วยให้คุณรู้ว่าหุ้นที่สนใจเกิดอะไรขึ้นวันนี้',btn:'เริ่มเลย'},
   {prep:()=>{ wk=pickW(); if(!wk){ panCity(0,0); wk=walkers.find(w=>!W.has(w.d.t)); } T=wk&&wk.d; }, el:()=>wk&&wk.el, hold:()=>{ if(wk){ wk.wait=999; wk.tx=wk.x; wk.ty=wk.y; } }, txt:()=>'แตะตัวละครตัวนี้ดู 👆<br>นี่คือ <b>'+(T?roleOf(T)+' ('+T.t+')':'บริษัทหนึ่ง')+'</b>', done:()=>$('#modal').classList.contains('on')&&!!$('#pf')},
   {el:()=>$('#modal .pop'), txt:()=>'นี่คือการ์ดบริษัท: ราคาวันนี้ ขึ้นหรือลงกี่ % ทำธุรกิจอะไร และข่าวล่าสุด', btn:'เข้าใจแล้ว', skipIf:()=>!$('#modal').classList.contains('on')},
   {el:()=>$('#pf'), txt:()=>'กด <b>☆ ติดดาว</b> เพื่อเก็บบริษัทนี้ไว้ติดตาม', done:()=>T&&getW().has(T.t), skipIf:()=>!$('#pf')||(T&&getW().has(T.t))},
   {prep:()=>closeP(), txt:()=>'เยี่ยม! ⭐ ตึกของ <b>'+(T?T.t:'บริษัทนี้')+'</b> จะเปิดในเมือง และเขาจะโพสต์เล่าเรื่องในฟีดให้คุณเห็นทุกวัน', btn:'ต่อไป'},
   {el:()=>$('#phoneBtn'), txt:()=>'นี่คือมือถือของคุณ ทุกอย่างอยู่ในนี้ กดเปิดเลย', done:()=>!!document.getElementById('phone')},
   {el:()=>$('#phone #phswipe')||$('#phone .phdev'), txt:()=>'ปัดหน้าจอขึ้น หรือแตะตรงนี้ เพื่อปลดล็อก (เหมือนมือถือจริง)', done:()=>!!$('#phone .pha'), skipIf:()=>!!$('#phone .pha')},
   {el:()=>$('#phone .pha[data-a=feed]'), txt:()=>'เข้า <b>🐦 ฟีด</b> ดูว่าหุ้นในเมืองโพสต์อะไรกันวันนี้', done:()=>PH_STACK[PH_STACK.length-1]==='feed'&&!!$('#phone .sfscroll')},
   {el:()=>$('#phone .spost[data-k]'), txt:()=>'ทุกโพสต์มาจาก<b>ราคาและข่าวจริง</b>ของวันนี้ แตะเข้าไปอ่านคอมเมนต์หรือดูรูปได้', btn:'ต่อไป'},
   {el:()=>$('#phone .phback'), txt:()=>'กลับหน้าแรกของมือถือ', done:()=>!!$('#phone .pha')},
   {el:()=>$('#phone .pha[data-a=news]'), txt:()=>'<b>📰 เพจข่าว</b> รวมข่าวทุกแบบไว้ที่เดียว', done:()=>PH_STACK[PH_STACK.length-1]==='feednews'},
   {el:()=>$('#phone .hubi[data-a=deck]'), txt:()=>'<b>การ์ดข่าวของฉัน</b> = ข่าวเฉพาะหุ้นที่คุณติดดาวหรือถือ ลองเปิดดู', done:()=>!document.getElementById('phone')&&$('#modal').classList.contains('on')},
   {el:()=>$('#modal .pop')||$('#modal'), txt:()=>'นี่คือข่าวของหุ้นที่คุณสนใจ อ่านจบแล้วปิดได้เลย', btn:'ต่อไป', skipIf:()=>!$('#modal').classList.contains('on')},
   {prep:()=>{ closeP(); setTimeout(()=>{ closePhone(1); },700); }, el:()=>$('.maps button[data-m=home]'), txt:()=>'สุดท้าย ไปดู <b>🏡 บ้านของคุณ</b>', done:()=>map==='home'},
   {txt:()=>'ถ้าคุณ<b>ถือหุ้นจริง</b> จดไว้ที่ 📒 พอร์ตของฉัน หุ้นจะย้ายมาเป็นลูกบ้านที่นี่<br>ยังไม่มีหุ้น? ลอง <b>พอร์ตซ้อมด้วยเงินปลอม</b> ก่อนก็ได้', btn:'จบไกด์ 🎉', alt:['📒 ไปพอร์ตของฉัน',()=>{ location.href='portfolio.html'; }]}
  ];
  COACH={S,i:-1,guide}; coachNext(); }
function coachEnd(skip){ const c=COACH; COACH=null; const el=document.getElementById('coach'); if(el) el.remove(); clearInterval(window.COACH_T);
  try{ localStorage.setItem('tour1','1'); }catch(e){} const o=onbState(); o.done=1; LSset('onb',o); onbPill();
  if(!skip&&c&&localStorage.getItem('coach')!=='1'){ localStorage.setItem('coach','1'); COIN.add(50,'ผ่านไกด์มือใหม่'); if(typeof fx3dConfetti==='function') fx3dConfetti(innerWidth/2,innerHeight/2); xToast('🎓 ได้เหรียญความสำเร็จ "ผ่านการฝึก"'); }
  else if(skip) localStorage.setItem('coach',localStorage.getItem('coach')||'skip'); }
function coachNext(){ const c=COACH; if(!c) return; c.i++; const s=c.S[c.i]; if(!s){ coachEnd(false); return; }
  if(s.prep) s.prep(); setTimeout(()=>{ if(!COACH) return; if(s.skipIf&&s.skipIf()){ coachNext(); return; } coachDraw(s); },s.prep?450:120); }
function coachDraw(s){ let el=document.getElementById('coach'); if(!el){ el=document.createElement('div'); el.id='coach'; document.body.appendChild(el); }
  const c=COACH, n=c.S.length;
  el.innerHTML='<div class="cob t"></div><div class="cob b"></div><div class="cob l"></div><div class="cob r"></div><div class="cohole"></div><div class="cofinger">👆</div>'
   +'<div class="cobub"><div class="coav">'+charSVG(c.guide)+'</div><div class="cotx"><p>'+s.txt()+'</p><div class="coacts">'+(s.alt?'<button type="button" class="btn alt" id="coalt">'+s.alt[0]+'</button>':'')+(s.btn?'<button type="button" class="btn" id="cogo">'+s.btn+'</button>':'')+'<button type="button" class="coskip" id="coskip">ข้ามไกด์</button><small>'+(c.i+1)+'/'+n+'</small></div></div></div>';
  el.querySelector('#coskip').onclick=()=>coachEnd(true); const go=el.querySelector('#cogo'); if(go) go.onclick=()=>coachNext(); const al=el.querySelector('#coalt'); if(al) al.onclick=()=>{ coachEnd(false); s.alt[1](); };
  clearInterval(window.COACH_T);
  const place=()=>{ if(!COACH||COACH.S[COACH.i]!==s) return; if(s.hold) s.hold(); const t=s.el&&s.el(), r=t&&t.getBoundingClientRect(), on=r&&r.width>0&&r.height>0;
    const P=6, x0=on?r.left-P:innerWidth/2, y0=on?r.top-P:innerHeight/2, x1=on?r.right+P:innerWidth/2, y1=on?r.bottom+P:innerHeight/2, q=k=>el.querySelector(k);
    q('.cob.t').style.cssText='left:0;top:0;right:0;height:'+Math.max(0,y0)+'px'; q('.cob.b').style.cssText='left:0;top:'+y1+'px;right:0;bottom:0';
    q('.cob.l').style.cssText='left:0;top:'+y0+'px;width:'+Math.max(0,x0)+'px;height:'+(y1-y0)+'px'; q('.cob.r').style.cssText='left:'+x1+'px;top:'+y0+'px;right:0;height:'+(y1-y0)+'px';
    q('.cohole').style.cssText=on?'left:'+x0+'px;top:'+y0+'px;width:'+(x1-x0)+'px;height:'+(y1-y0)+'px':'display:none';
    const fg=q('.cofinger'); fg.style.display=on&&!s.btn?'block':'none'; if(on){ fg.style.left=(r.left+r.width/2-16)+'px'; fg.style.top=(r.bottom+4)+'px'; }
    const bub=q('.cobub'), bh=bub.offsetHeight, below=on&&r.bottom+bh+60<innerHeight, above=on&&r.top-bh-20>0;
    bub.style.top=(on?(below?r.bottom+52:above?r.top-bh-16:Math.max(12,innerHeight-bh-16)):Math.max(12,innerHeight/2-bh/2))+'px';
    if(s.done&&s.done()){ clearInterval(window.COACH_T); coachNext(); } };
  place(); window.COACH_T=setInterval(place,200); }

{ const q=new URLSearchParams(location.search); if(q.get('add')){ const t=q.get('add').toUpperCase(); if(DATA.some(d=>d.t===t)) setTimeout(()=>{ history.replaceState(null,'',location.pathname+'#home'); addStock({t,had:!!(window.QADD&&QADD.held(t,window.TW_SIM)),sim:!!window.TW_SIM}); },700); } if(q.get('friend')) setTimeout(()=>visitFriend(q.get('friend')),900); else if(q.get('gift')) setTimeout(()=>giftOffer(q.get('gift')),1200); }
/* ครั้งแรก: ไม่เด้งไกด์สอนเล่นทับฉาก ให้หมู่บ้านนำสายตาเอง (ฟองคำพูดหุ้นเด่น + Wrapped) · ไกด์ยังเปิดได้จาก เพิ่มเติม › วิธีเล่น */
setTimeout(heroStart,2800);   // หลังป้ายเช็กอินรายวันหายไป จะได้ไม่ทับกัน
$('#roomBtn').onclick=()=>openRoom(0);
$('#mornBtn').onclick=()=>{ if(!openMorning()){ myCardsEmpty(); return; } weekHit('news'); if(false){ $('#modal').innerHTML='<div class="glass pop"><h2 style="margin:0 0 6px">📰 ข่าวเช้า</h2><p>ยังไม่มีข่าวของหุ้นในบ้าน ลองกด ⭐ เพิ่มหุ้นก่อน</p><button class="btn alt" id="px">ปิด</button></div>'; $('#modal').classList.add('on'); $('#px').onclick=closeP; } };
setInterval(showToast,75000); setTimeout(showToast,12000);
function applySky(){ SKY=applyTint(); const el=document.getElementById('skytint'); if(el) el.style.zIndex='1';
  const ct={dawn:'sepia(.18) saturate(1.15) hue-rotate(-8deg)',evening:'sepia(.32) saturate(1.25) hue-rotate(-12deg) brightness(.98)',dusk:'sepia(.2) brightness(.85) saturate(.9)',night:'brightness(.82) saturate(.85)',day:'none'}[SKY.phase];
  document.documentElement.style.setProperty('--ct',ct); const ttl=document.getElementById('msub'); if(ttl&&!/🕒/.test(ttl.textContent)) ttl.textContent+=' · 🕒 '+SKY.label; }
applySky(); setInterval(()=>{ applySky(); },60000);
setInterval(()=>{ const m=map; if(m==='city'){ /* เมืองไม่เปลี่ยนตามเวลา ไม่ต้องวาดใหม่ */ } else if(m==='home'){ rerenderHome(); } else sceneBox('other').innerHTML=hallScene(); },300000);
const SV_H0=window.SV_HASH0||location.hash.slice(1);   // hash ตอนเปิดหน้า (nav.js จำไว้ก่อนเกมเปลี่ยน)
show(location.hash==='#hall'?'hall':location.hash==='#city'||!TW_ON&&location.hash!=='#home'?'city':'home');   // หน้าแรก = ตึกของฉัน (แผนที่เมืองวาดเมื่อเข้า #city เท่านั้น)
/* 🧭 ทางเข้าจากแท็บด้านล่าง (nav.js) และลิงก์ home.html#feed / #my / … จากหน้าอื่น */
window.SVHOME={ go(k){ const ph=()=>{ const m=$('#modal'); if(m.classList.contains('on')) closeP(); };
  const A={ city:()=>{ ph(); closePhone(); if(map!=='city') show('city'); },
    home:()=>{ ph(); closePhone(); if(map!=='home') show('home'); }, hall:()=>{ ph(); closePhone(); show('hall'); },
    feed:()=>{ ph(); openPhone('feed'); }, my:()=>{ ph(); openPhone('alerts'); }, world:()=>{ ph(); openPhone('world'); }, set:()=>{ ph(); openPhone('set'); },
    wrap:()=>{ ph(); openWrapped(); }, school:()=>{ ph(); phOpenApp('learn'); }, tour:()=>{ ph(); coachStart(); }, search:()=>openSearch() };
  if(!A[k]) return false; window.track&&track('tab-'+k); A[k](); return true; } };
function svHash(ms,h){ h=h||location.hash.slice(1); if(/^(feed|my|world|wrap|school|tour|set)$/.test(h)){ try{ if(location.hash.slice(1)===h) history.replaceState(null,'',location.pathname+location.search+'#'+(map||'home')); }catch(e){} setTimeout(()=>SVHOME.go(h),ms); } }
svHash(900,SV_H0); addEventListener('hashchange',()=>svHash(0));
{ const sp=document.getElementById('splash'); if(sp){ sp.classList.add('bye'); setTimeout(()=>sp.remove(),600); } }
setTimeout(onbStart,2600);
loop();
setTimeout(()=>{ if(window.themePrime) themePrime(DATA); },8000);   // วัดหัวตัวละครสำหรับหมวกเทศกาลล่วงหน้าตอนเครื่องว่าง
/* มือถือรุ่นเริ่มต้น/โหมดประหยัด: หยุดแอนิเมชันวนซ้ำภายใน SVG ของตัวละครที่ยืนนิ่ง (เด้งตัว กะพริบตา ประกาย)
   trace: แอนิเมชันบนชิ้นส่วนใน SVG ไม่ถูกส่งไปทำบนการ์ดจอ ต้องคำนวณ layout + วาดใหม่ทุกเฟรม (ตัวการหลักของ layout ~57 ครั้ง/วิ ตอนเมืองนิ่ง) */
const animLo=()=>document.documentElement.classList.toggle('anim-lo',!!(window.LITE||window.LOWEND)); animLo();
addEventListener('sv-auth',()=>{ if(window.TW_DEMO&&map==='home'&&ownTower()) towerShow(sceneBox('other')); });   // ล็อกอินแล้ว: เลิกโชว์ตึกตัวอย่าง
addEventListener('sv-auth',()=>{ try{ if(phOn()&&document.querySelector('#phone .phscr').dataset.p==='set') openPhone('set'); }catch(e){} });   // สถานะบัญชีเปลี่ยน: อัปเดตหน้าตั้งค่าที่เปิดอยู่
addEventListener('sv-lite',()=>{ animLo(); if(map==='city'&&CFX.on) setupWeather(); });   // โหมดประหยัดเปิด/ปิดกลางทาง: สลับอากาศครั้งเดียว
/* บันทึกรหัสเพื่อนลงบัญชีอัตโนมัติหลังล็อกอิน เพื่อให้คนอื่นค้นเจอ */
[4000,20000].forEach(ms=>setTimeout(()=>{ try{ const u=window.SB_USER&&window.SB_USER.id; if(u){ const c=friendCode(u); if(localStorage.getItem('fcode')!==JSON.stringify(c)&&localStorage.getItem('fcode')!==c) LSset('fcode',c); } }catch(e){} },ms));
})();
