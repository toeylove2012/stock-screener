/* เมืองหุ้น: แผนที่ (วาดใหม่ทั้งหมด) + สถานที่ + กฎว่าใครไปไหน จากข้อมูลจริง */
const CW=1600, CH=900;
/* spot = จุดยืนหน้าตึก (พิกัดแผนที่) */
const PLACES={
 exchange:{n:'ตลาดหลักทรัพย์',e:'📈',x:800,y:150,ly:-84,spot:[800,238]},
 home:{n:'ย่านที่พัก',e:'🏠',x:470,y:150,ly:-70,spot:[470,238]},
 gym:{n:'ยิม',e:'💪',x:1130,y:160,ly:-66,spot:[1130,238]},
 party:{n:'สวนสนุก',e:'🎡',x:1430,y:230,ly:108,spot:[1400,300]},
 hospital:{n:'โรงพยาบาล',e:'🏥',x:220,y:390,ly:118,spot:[250,470]},
 park:{n:'สวนสาธารณะ',e:'🌳',x:800,y:390,ly:-10,spot:[800,470]},
 bank:{n:'ธนาคาร',e:'🏦',x:1140,y:390,ly:100,spot:[1140,472]},
 fed:{n:'ธนาคารกลาง',e:'🏛️',x:1440,y:470,ly:130,spot:[1440,560]},
 news:{n:'สถานีข่าว',e:'📺',x:210,y:640,ly:120,spot:[260,715]},
 univ:{n:'มหาวิทยาลัย',e:'🎓',x:520,y:630,ly:140,spot:[520,715]},
 office:{n:'ย่านออฟฟิศ',e:'🏢',x:1080,y:630,ly:200,spot:[1080,715]},
};
const NIGHT_C=(()=>{ const S=skyState(); return S.phase==='night'; })();
/* ตัดสินว่าจะไปไหน (เหตุผลเป็นตัวเลขจริง) คืน [[place, เหตุผล], ...] เรียงตามความสำคัญ */
function placesFor(d,M){
  const L=d.life||{}, out=[], P=v=>(v>=0?'+':'')+v.toFixed(1)+'%', x=(typeof newsOf==='function')?newsOf(d):null;
  if(d.chg!=null&&d.chg<=-3) out.push(['hospital','ไปพักฟื้น ราคาร่วง '+P(d.chg)+' เมื่อวาน 🤕']);
  else if(L.happy!=null&&L.happy<=12) out.push(['hospital','ความสุขเหลือแค่ '+Math.round(L.happy)+' ขอไปพักใจ 🩹']);
  if(x&&x.imp!=null&&Math.abs(x.imp)>=2&&x.ts&&Date.now()/1000-x.ts<=3*86400) out.push(['news','ไปให้สัมภาษณ์ข่าว ราคาขยับ '+P(x.imp)+' 🎤']);
  if(d.chg!=null&&d.chg>=3) out.push(['party','ไปฉลอง! เมื่อวาน '+P(d.chg)+' 🎉']);
  if(L.edu!=null&&L.edu>=85&&d.g!=null) out.push(['univ','ไปเรียนต่อ รายได้โต '+P(d.g)+' 🎓']);
  if(L.cash!=null&&L.cash>=85&&d.fm!=null) out.push(['bank','ไปฝากเงินสด FCF margin '+d.fm.toFixed(0)+'% 💰']);
  else if(d.div!=null&&d.div>=3) out.push(['bank','ไปรับปันผล '+d.div.toFixed(1)+'% ต่อปี 💵']);
  if(L.health!=null&&L.health>=85&&d.gm!=null) out.push(['gym','ไปออกกำลังกาย มาร์จินขั้นต้น '+d.gm.toFixed(0)+'% 💪']);
  if(M&&(M.news||[]).some(n=>n.tp==='fed')&&(d.sec==='การเงิน'||d.sec==='อสังหาริมทรัพย์')) out.push(['fed','ไปฟังข่าวเฟด ดอกเบี้ยกระทบผมเต็มๆ 🏛️']);
  if(d.nw&&d.nw.tp==='earn'&&d.nw.rel) out.push(['exchange','ไปรายงานงบที่ตลาดหลักทรัพย์ 📊']);
  if(NIGHT_C) out.push(['home','ดึกแล้ว กลับบ้านพักผ่อน 🌙']);
  else out.push(['office','ไปทำงานตามปกติ 💼']);
  out.push(['park','แวะเดินเล่นในสวน 🌳']);
  return out;
}
/* ---------- วาดเมือง ---------- */
/* ตึกบริษัท: ตัวที่ไม่ได้อยู่บ้านเรา มีสำนักงานของตัวเองในเมือง (วาดใหม่เอง ไม่ใช้โลโก้จริง) */
/* จุดตั้งสำนักงาน จัดเป็นกลุ่มตามทำเล (ตึกในกลุ่มเดียวกันอยู่ติดกัน) */
const HQ_CL={
 fin:[[990,224],[1320,226],[1550,214],[1355,345],[1560,345]],          // ข้างตลาดหลักทรัพย์ ธนาคาร ธนาคารกลาง
 tech:[[700,650],[900,650],[610,858],[700,858],[900,858]],              // กลางเมือง รอบหอนาฬิกา
 ind:[[1225,745],[1330,660],[1440,660],[1340,858],[1430,858],[1520,858]],// ข้างตึกสูงและฐานจรวด
 ind2:[[990,858],[1080,858],[1170,858]],
 med:[[60,410],[420,400]],                                              // ข้างโรงพยาบาล
 shop:[[60,640],[60,745],[90,858],[180,858],[270,858],[420,858],[510,858]],
 res:[[95,214],[180,214],[260,214],[610,224]],                           // ข้างย่านที่พัก
};
const HQ_SLOTS=Object.values(HQ_CL).flat();
const SEC_Z={ 'การเงิน':['💰','#f2c14e',['fin','tech','res','shop','ind2','ind','med']], 'อสังหาริมทรัพย์':['🏘️','#e8956b',['fin','res','shop','tech','ind2','ind','med']],
 'เทคโนโลยี':['💻','#5fa2f5',['tech','ind2','fin','res','shop','ind','med']], 'สื่อสาร':['📡','#c27df0',['tech','res','shop','ind2','fin','ind','med']],
 'เฮลท์แคร์':['🩺','#4fc3a1',['med','shop','res','tech','ind2','fin','ind']], 'อุตสาหกรรม':['🏭','#9aa6b8',['ind','ind2','tech','shop','fin','res','med']],
 'พลังงาน':['⛽','#e2553f',['ind','ind2','shop','tech','fin','res','med']], 'วัสดุ':['🧱','#b08968',['ind','ind2','shop','tech','fin','res','med']],
 'สาธารณูปโภค':['💡','#7fc8e8',['ind2','ind','shop','tech','fin','res','med']], 'สินค้าฟุ่มเฟือย':['🛍️','#ff8fbd',['shop','res','tech','ind2','fin','ind','med']],
 'สินค้าจำเป็น':['🛒','#8fd77c',['shop','res','ind2','tech','fin','ind','med']] };
const secZ=s=>SEC_Z[s]||['🏢','#c8d3df',['shop','res','tech','ind2','fin','ind','med']];
/* จัดตึก: หมวดเดียวกันลงกลุ่มเดียวกัน (กลุ่มใหญ่ได้เลือกก่อน) ถ้าเต็มค่อยล้นไปกลุ่มถัดไป */
function hqAssign(hq){ const free={}; Object.entries(HQ_CL).forEach(([k,v])=>free[k]=v.slice()); const out=[];
  const g={}; hq.forEach(d=>(g[d.sec]=g[d.sec]||[]).push(d));
  Object.entries(g).sort((a,b)=>b[1].length-a[1].length).forEach(([s,ds])=>{ const pref=secZ(s)[2];
    const best=pref.find(k=>free[k].length>=ds.length); const order=best?[best,...pref.filter(k=>k!==best)]:pref;
    ds.forEach(d=>{ const k=order.find(k=>free[k].length); if(k) out.push([d,free[k].shift()]); }); });
  return {out,free:Object.values(free).flat()}; }
let HQ_AT={}, CITY_HQ_LIST=[];
const hqHue=t=>{ let h=0; for(const ch of t) h=(h*31+ch.charCodeAt(0))%360; return h; };
function hqSVG(d,x,y,win){ const z=secZ(d.sec), v=(hqHue(d.t)%5)*.06, c=mixC(z[1],'#ffffff',.42+v), dk=mixC(z[1],'#1d2230',.25), p=(typeof personaOf==='function')?personaOf(d):null, w=58, h=70, L=x-w/2, T=y-h;
  let s='<g class="pl" data-pl="hq:'+d.t+'"><rect x="'+L+'" y="'+T+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="#1d2230" stroke-width="2"/><rect x="'+(L-3)+'" y="'+(T-6)+'" width="'+(w+6)+'" height="8" fill="'+dk+'" stroke="#1d2230" stroke-width="2"/>';
  for(let i=0;i<4;i++) s+='<rect x="'+(L+7+(i%2)*28)+'" y="'+(T+8+Math.floor(i/2)*18)+'" width="16" height="11" fill="'+win+'" stroke="#1d2230" stroke-width="1"/>';
  s+='<rect x="'+(x-9)+'" y="'+(y-20)+'" width="18" height="20" fill="'+dk+'" stroke="#1d2230" stroke-width="1.5"/>';
  s+='<rect x="'+(x-24)+'" y="'+(T+44)+'" width="48" height="12" rx="3" fill="#fff" stroke="#1d2230" stroke-width="1.2"/><text x="'+x+'" y="'+(T+53.5)+'" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1d2230" font-family="system-ui,sans-serif">'+d.t+'</text>';
  s+='<g transform="translate('+(x-17)+' '+(T-44)+')"><circle cx="17" cy="17" r="18" fill="#fff" stroke="#1d2230" stroke-width="2"/>'+(p&&p.svg?'<g transform="translate(3 3) scale(.875)">'+p.svg+'</g>':'<text x="17" y="22" text-anchor="middle" font-size="14">🏢</text>')+'</g><path d="M'+x+' '+(T-8)+' v-1" stroke="#1d2230" stroke-width="3"/>';
  return s+'</g>'; }
function cityScene(hq){
  if(hq) CITY_HQ_LIST=hq; hq=CITY_HQ_LIST||[];
  const N=NIGHT_C, r=rng('city'), rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const g=N?'#3d6f53':'#8fd77c', g2=N?'#356349':'#7fcb6c', road=N?'#4c5566':'#8f98a8', sky=N?['#16224a','#2c3d73']:['#9bd8ff','#e4f6ff'];
  const win=N?'#ffe08a':'#cfeaff';
  const SK=skyState(); let s=skySVG(SK,'cs',95);
  s+='<path d="M0 90 Q200 20 420 70 T860 50 T1300 60 T1600 40 V900 H0Z" fill="'+(N?'#2f5a44':'#a5e08e')+'"/>';
  s+='<rect y="95" width="1600" height="805" fill="'+g+'"/>';
  // ถนน
  const rd=(d)=>'<path d="'+d+'" stroke="'+road+'" stroke-width="34" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" stroke="#fff" stroke-width="2" stroke-dasharray="14 12" fill="none" opacity=".7"/>';
  s+=rd('M40 255 H1560')+rd('M40 525 H1560')+rd('M40 770 H1560')+rd('M340 120 V880')+rd('M1270 120 V880')+rd('M800 255 V320')+rd('M800 460 V880');
  s+='<ellipse cx="800" cy="390" rx="300" ry="112" fill="none" stroke="'+road+'" stroke-width="34"/>';
  // สวนกลางเมือง
  s+='<g class="pl" data-pl="park">';
  s+='<ellipse cx="800" cy="390" rx="282" ry="96" fill="'+g2+'"/><ellipse cx="860" cy="395" rx="110" ry="48" fill="'+(N?'#2a5c86':'#6ec6f0')+'"/><ellipse cx="840" cy="385" rx="40" ry="10" fill="#fff" opacity=".35"/>';
  s+='<g transform="translate(690 395)"><ellipse rx="26" ry="10" fill="#c8d3df"/><rect x="-4" y="-26" width="8" height="26" fill="#a3acba"/><circle class="flt" cy="-34" r="7" fill="#8fd3ff" opacity=".8"/></g>';
  s+=rep(14,i=>{ const a=i/14*Math.PI*2, x=800+Math.cos(a)*240, y=390+Math.sin(a)*74; return '<g transform="translate('+x+' '+y+')"><circle r="13" fill="'+(N?'#2a6044':'#3fa34d')+'"/><circle cx="-5" cy="-4" r="7" fill="'+(N?'#357552':'#5fc46a')+'"/></g>'; });
  s+='</g>';
  // ตึกทั่วไปประกอบฉาก
  const box=(x,y,w,h,c,rf)=>'<g><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="#1d2230" stroke-width="2"/>'+(rf?'<path d="M'+(x-4)+' '+y+' L'+(x+w/2)+' '+(y-h*.35)+' L'+(x+w+4)+' '+y+'Z" fill="'+rf+'" stroke="#1d2230" stroke-width="2"/>':'')+rep(Math.max(1,Math.floor(w/22))*Math.max(1,Math.floor(h/26)),i=>{ const cols=Math.max(1,Math.floor(w/22)); return '<rect x="'+(x+6+(i%cols)*22)+'" y="'+(y+7+Math.floor(i/cols)*26)+'" width="11" height="12" fill="'+win+'" opacity="'+(N&&r()<.4?.25:1)+'"/>'; })+'</g>';
  HQ_AT={}; const HA=hqAssign(hq);
  HA.out.forEach(([d,sl])=>{ s+='<rect x="'+(sl[0]-46)+'" y="'+(sl[1]-80)+'" width="92" height="90" rx="18" fill="'+secZ(d.sec)[1]+'" opacity="'+(N?.22:.3)+'"/>'; });
  HA.out.forEach(([d,sl])=>{ HQ_AT[d.t]={x:sl[0],y:sl[1],sec:d.sec}; s+=hqSVG(d,sl[0],sl[1],win); });
  HA.free.forEach((sl,i)=>{ if(i%2===0) s+=box(sl[0]-26,sl[1]-48,52,48,['#ffd2a8','#fff1c9','#e8eef5','#ffe2c4'][i%4],'#e2553f'); });
  // ป้ายชื่อ
  const sign=(x,y,t,e)=>''; const _sign=(x,y,t,e)=>'<g transform="translate('+x+' '+y+')"><rect x="'+(-t.length*6.2-20)+'" y="-13" width="'+(t.length*12.4+40)+'" height="26" rx="13" fill="#fff" stroke="#1d2230" stroke-width="2"/><text x="0" y="6" text-anchor="middle" font-size="15" font-weight="800" fill="#1d2230" font-family="system-ui,sans-serif">'+e+' '+t+'</text></g>';
  const P=PLACES;
  // ตลาดหลักทรัพย์
  s+='<g class="pl" data-pl="exchange">';
  s+='<g transform="translate(800 150)"><path d="M-110 -40 L0 -95 L110 -40Z" fill="#e8eef5" stroke="#1d2230" stroke-width="2.5"/><rect x="-105" y="-40" width="210" height="90" fill="#f4f6fb" stroke="#1d2230" stroke-width="2.5"/>'+rep(6,i=>'<rect x="'+(-90+i*34)+'" y="-32" width="12" height="76" fill="#dfe6ef" stroke="#1d2230" stroke-width="1.5"/>')+'<rect x="-120" y="48" width="240" height="10" fill="#c8d3df" stroke="#1d2230" stroke-width="2"/><rect x="-50" y="-88" width="100" height="22" rx="4" fill="#1d2230"/><path class="tick" d="M-44 -72 l12 -6 l10 4 l14 -10 l12 6 l14 -8 l12 2" stroke="#3fd07a" stroke-width="2.5" fill="none"/></g>'+sign(800,82,P.exchange.n,P.exchange.e);
  s+='</g>';
  // ย่านที่พัก
  s+='<g class="pl" data-pl="home">';
  s+=rep(3,i=>box(400+i*48,120,42,58,['#ffd2a8','#c9e9ff','#fff1c9'][i],'#e2553f'))+sign(470,92,P.home.n,P.home.e);
  s+='</g>';
  // ยิม
  s+='<g class="pl" data-pl="gym">';
  s+='<g transform="translate(1130 160)"><rect x="-80" y="-40" width="160" height="80" rx="8" fill="#ff8fbd" stroke="#1d2230" stroke-width="2.5"/><rect x="-70" y="-10" width="140" height="40" fill="'+win+'" stroke="#1d2230" stroke-width="1.5"/><g transform="translate(0 -62)"><rect x="-36" y="-5" width="72" height="10" rx="4" fill="#5c6b80"/><rect x="-48" y="-16" width="14" height="32" rx="4" fill="#1d2230"/><rect x="34" y="-16" width="14" height="32" rx="4" fill="#1d2230"/></g></g>'+sign(1130,214,P.gym.n,P.gym.e).replace('translate(1130 214)','translate(1130 92)');
  s+='</g>';
  // สวนสนุก ชิงช้าสวรรค์
  s+='<g class="pl" data-pl="party">';
  s+='<g transform="translate(1430 190)"><path d="M-40 70 L0 0 L40 70" stroke="#5c6b80" stroke-width="6" fill="none"/><g class="wheel" style="transform-box:fill-box;transform-origin:center;animation:spin 18s linear infinite"><circle r="62" fill="none" stroke="#ff5c7a" stroke-width="5"/>'+rep(8,i=>{ const a=i/8*Math.PI*2; return '<path d="M0 0 L'+(Math.cos(a)*62)+' '+(Math.sin(a)*62)+'" stroke="#ff8fbd" stroke-width="2"/><rect x="'+(Math.cos(a)*62-9)+'" y="'+(Math.sin(a)*62-7)+'" width="18" height="14" rx="4" fill="'+['#ffd23f','#5fa2f5','#3fd07a','#c27df0'][i%4]+'" stroke="#1d2230" stroke-width="1.5"/>'; })+'</g><circle r="7" fill="#1d2230"/></g>'+sign(1430,92,P.party.n,P.party.e).replace('translate(1430 92)','translate(1430 105)');
  s+='</g>';
  // โรงพยาบาล
  s+='<g class="pl" data-pl="hospital">';
  s+='<g transform="translate(220 390)"><rect x="-95" y="-55" width="190" height="110" fill="#fff" stroke="#1d2230" stroke-width="2.5"/>'+rep(12,i=>'<rect x="'+(-82+(i%6)*30)+'" y="'+(-44+Math.floor(i/6)*30)+'" width="16" height="16" fill="'+win+'"/>')+'<rect x="-20" y="-95" width="40" height="40" fill="#fff" stroke="#1d2230" stroke-width="2.5"/><rect x="-5" y="-89" width="10" height="28" fill="#e2455f"/><rect x="-14" y="-80" width="28" height="10" fill="#e2455f"/><rect x="-22" y="20" width="44" height="35" fill="#8fd3ff" stroke="#1d2230" stroke-width="2"/></g>'+sign(220,280,P.hospital.n,P.hospital.e);
  s+='</g>';
  // ธนาคาร
  s+='<g class="pl" data-pl="bank">';
  s+='<g transform="translate(1140 390)"><path d="M-95 -30 L0 -80 L95 -30Z" fill="#ffd86b" stroke="#1d2230" stroke-width="2.5"/><rect x="-90" y="-30" width="180" height="85" fill="#fff6da" stroke="#1d2230" stroke-width="2.5"/>'+rep(5,i=>'<rect x="'+(-78+i*36)+'" y="-22" width="12" height="70" fill="#f1d9a8" stroke="#1d2230" stroke-width="1.5"/>')+'<circle cy="-48" r="15" fill="#ffd23f" stroke="#a87a12" stroke-width="2.5"/><text y="-42" text-anchor="middle" font-size="18" font-weight="900" fill="#a87a12">$</text></g>'+sign(1140,290,P.bank.n,P.bank.e);
  s+='</g>';
  // ธนาคารกลาง (โดม)
  s+='<g class="pl" data-pl="fed">';
  s+='<g transform="translate(1440 470)"><path d="M-70 -30 A70 60 0 0 1 70 -30Z" fill="#a3acba" stroke="#1d2230" stroke-width="2.5"/><rect x="-6" y="-104" width="12" height="16" fill="#1d2230"/><rect x="-95" y="-30" width="190" height="80" fill="#e8eef5" stroke="#1d2230" stroke-width="2.5"/>'+rep(6,i=>'<rect x="'+(-84+i*32)+'" y="-22" width="10" height="66" fill="#c8d3df" stroke="#1d2230" stroke-width="1.5"/>')+'<path d="M0 -104 v-14 l16 5 l-16 5" fill="#3fa34d" stroke="#1d2230" stroke-width="1.5"/></g>'+sign(1440,370,P.fed.n,P.fed.e).replace('translate(1440 370)','translate(1440 375)');
  s+='</g>';
  // สถานีข่าว
  s+='<g class="pl" data-pl="news">';
  s+='<g transform="translate(210 640)"><rect x="-90" y="-40" width="180" height="90" rx="14" fill="#ff7a3d" stroke="#1d2230" stroke-width="2.5"/><rect x="-74" y="-28" width="120" height="66" rx="8" fill="#16203a"/><text x="-14" y="2" text-anchor="middle" font-size="15" font-weight="900" fill="#ffd23f" font-family="system-ui,sans-serif">NEWS</text><text x="-14" y="22" text-anchor="middle" font-size="11" fill="#7dffc8" font-family="system-ui,sans-serif" class="flt">LIVE ●</text><circle cx="68" cy="-10" r="7" fill="#1d2230"/><circle cx="68" cy="14" r="7" fill="#1d2230"/><path d="M-30 -40 L-56 -96 M30 -40 L56 -96" stroke="#1d2230" stroke-width="4"/><circle cx="-56" cy="-98" r="6" fill="#ffd23f"/><circle cx="56" cy="-98" r="6" fill="#ffd23f"/></g>'+sign(210,560,P.news.n,P.news.e).replace('translate(210 560)','translate(210 548)');
  s+='</g>';
  // มหาวิทยาลัย
  s+='<g class="pl" data-pl="univ">';
  s+='<g transform="translate(520 630)"><rect x="-110" y="-45" width="220" height="95" fill="#d9a57a" stroke="#1d2230" stroke-width="2.5"/>'+rep(14,i=>'<rect x="'+(-98+(i%7)*30)+'" y="'+(-34+Math.floor(i/7)*34)+'" width="14" height="20" rx="7" fill="'+win+'"/>')+'<rect x="-30" y="-110" width="60" height="70" fill="#d9a57a" stroke="#1d2230" stroke-width="2.5"/><circle cy="-80" r="18" fill="#fff" stroke="#1d2230" stroke-width="2"/><path d="M0 -80 V-92 M0 -80 H9" stroke="#1d2230" stroke-width="2"/><path d="M-36 -110 L0 -128 L36 -110Z" fill="#8a3a2a" stroke="#1d2230" stroke-width="2"/></g>'+sign(520,540,P.univ.n,P.univ.e).replace('translate(520 540)','translate(520 495)');
  s+='</g>';
  // ย่านออฟฟิศ ตึกสูง
  s+='<g class="pl" data-pl="office">';
  s+=box(990,520,60,150,'#8fb3d9',null)+box(1060,470,70,200,'#a9c4e3',null)+box(1140,550,55,120,'#7fa3cc',null)+sign(1080,445,P.office.n,P.office.e);
  s+='</g>';
  // ท่าเรือ
  s+='<path d="M0 860 Q60 820 0 790Z" fill="'+(N?'#2a5c86':'#6ec6f0')+'"/><rect x="0" y="860" width="1600" height="40" fill="'+(N?'#2a5c86':'#6ec6f0')+'"/><path d="M200 875 l40 0 l-8 12 h-24Z" fill="#fff" stroke="#1d2230" stroke-width="1.5"/><path d="M220 875 V850 l14 20Z" fill="#ff5c7a"/>';
  // ฐานจรวด
  s+='<g transform="translate(1530 640)"><rect x="-30" y="60" width="60" height="12" fill="#5c6b80"/><path d="M0 -40 C14 -26 16 0 12 60 H-12 C-16 0 -14 -26 0 -40Z" fill="#fff" stroke="#1d2230" stroke-width="2.5"/><circle cy="-6" r="6" fill="#5fa2f5" stroke="#1d2230" stroke-width="1.5"/><path d="M-12 40 l-12 22 h12Z M12 40 l12 22 h-12Z" fill="#e2455f" stroke="#1d2230" stroke-width="1.5"/><rect x="26" y="-30" width="8" height="90" fill="#a3acba"/></g>';
  // หอนาฬิกา (วันที่จริง)
  const dt=new Date().toLocaleDateString('th-TH',{day:'numeric',month:'short'});
  s+='<g transform="translate(800 790)"><rect x="-40" y="-70" width="80" height="120" fill="#c0503a" stroke="#1d2230" stroke-width="2.5"/><path d="M-50 -70 L0 -120 L50 -70Z" fill="#8a3a2a" stroke="#1d2230" stroke-width="2.5"/><circle cy="-34" r="24" fill="#fff" stroke="#1d2230" stroke-width="2.5"/><path d="M0 -34 V-50 M0 -34 L10 -28" stroke="#1d2230" stroke-width="2.5"/><rect x="-32" y="0" width="64" height="20" rx="3" fill="#fff" stroke="#1d2230" stroke-width="1.5"/><text y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#1d2230" font-family="system-ui,sans-serif">'+dt+'</text></g>';
  s+='<style>@keyframes spin{to{transform:rotate(360deg)}}</style>';
  return '<svg id="citysvg" viewBox="0 0 1600 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute">'+s+'</svg>';
}
/* ขนาด/ตำแหน่งแผนที่บนจอ: จอกว้างใช้เต็มจอ (slice) จอแคบให้เห็นทั้งเมือง (meet) */
/* จอกว้าง: เต็มจอ · จอแคบ (มือถือ): เมืองสูง ~64% ของจอ แล้วลากนิ้วเลื่อนซ้าย-ขวาได้ */
let CITY_PX=0, CITY_PY=0;
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
function cityFit(){ const W=innerWidth,H=innerHeight, wide=W/H>=1.25, top=wide?70:150, avH=H-top;
  const s=wide?Math.max(W/CW,avH/CH)*1.3:Math.max(W/CW,(H*.64)/CH), mw=CW*s, mh=CH*s; let ox,oy;
  if(mw>W+1){ const c=(W-mw)/2; CITY_PX=clampN(CITY_PX,W-mw-c,-c); ox=c+CITY_PX; } else { CITY_PX=0; ox=(W-mw)/2; }
  if(mh>avH+1){ const c=top+(avH-mh)/2; CITY_PY=clampN(CITY_PY,H-mh-c,top-c); oy=c+CITY_PY; } else { CITY_PY=0; oy=wide?top+(avH-mh)/2:Math.max(150,(H-mh)/2+10); }
  return {s,slice:wide,ox,oy}; }
function positionCity(){ const e=document.getElementById('citysvg'); if(!e) return; const f=cityFit(); e.style.left=f.ox+'px'; e.style.top=f.oy+'px'; e.style.width=(CW*f.s)+'px'; e.style.height=(CH*f.s)+'px'; }
function cityToScreen(x,y){ const f=cityFit(); return {x:f.ox+x*f.s,y:f.oy+y*f.s,s:f.s}; }
