/* เมืองหุ้น v4: แผนที่สหรัฐอเมริกา มุมเฉียง · หุ้นทุกตัวมีสำนักงานถาวรในเมืองตามหมวด
   ตัวที่ติดท็อป/ติดดาว = เปิดบริษัท · ตัวอื่น = ตึกปิด · วาดใหม่ทั้งหมด ไม่ใช้โลโก้จริง */
const TW=128, ITH=64, K='#2b2840';
const OX=8500, OY=980, CW=21900, CH=11100;
const iso=(gx,gy,z)=>[OX+(gx-gy)*TW/2, OY+(gx+gy)*ITH/2-(z||0)];
/* เมือง: ox,oy มุมบนของถนน · bw,bh จำนวนบล็อก (บล็อกละ 4x4 ช่อง ถนนทุก 5 ช่อง) · secs = หมวดที่ตั้งในเมืองนี้ ตามลำดับ (จำนวนช่อง) */
const CITIES={
 nyc:{n:'นิวยอร์ก',en:'NEW YORK',ox:136,oy:40,bw:7,bh:5,secs:[['การเงิน',95],['อสังหาริมทรัพย์',99]]},
 dc:{n:'วอชิงตัน ดี.ซี.',en:'WASHINGTON D.C.',ox:150,oy:68,bw:1,bh:1,secs:[]},
 bos:{n:'บอสตัน',en:'BOSTON',ox:146,oy:17,bw:6,bh:4,secs:[['เฮลท์แคร์',99]]},
 sf:{n:'ซิลิคอนวัลลีย์',en:'SILICON VALLEY',ox:12,oy:32,bw:6,bh:5,secs:[['เทคโนโลยี',999]]},
 la:{n:'ลอสแอนเจลิส',en:'LOS ANGELES',ox:25,oy:64,bw:4,bh:2,secs:[['สื่อสาร',999]]},
 lv:{n:'ลาสเวกัส',en:'LAS VEGAS',ox:47,oy:38,bw:4,bh:4,secs:[['สินค้าฟุ่มเฟือย',999]]},
 hou:{n:'ฮิวสตัน',en:'HOUSTON',ox:80,oy:78,bw:4,bh:2,secs:[['พลังงาน',999]]},
 chi:{n:'ชิคาโก',en:'CHICAGO',ox:100,oy:24,bw:7,bh:4,secs:[['อุตสาหกรรม',999]]},
 az:{n:'แอริโซนา',en:'ARIZONA',ox:50,oy:60,bw:5,bh:4,secs:[['สาธารณูปโภค',40],['วัสดุ',999]]},
 ks:{n:'แคนซัส (บ้านเรา)',en:'KANSAS',ox:78,oy:40,bw:4,bh:3,secs:[['สินค้าจำเป็น',999]]},
 mia:{n:'ไมอามี',en:'MIAMI',ox:127,oy:94,bw:2,bh:2,secs:[['*',999]]},
};
Object.entries(CITIES).forEach(([id,C])=>{ C.id=id; C.RX=Array.from({length:C.bw+1},(_,i)=>C.ox+i*5); C.RY=Array.from({length:C.bh+1},(_,i)=>C.oy+i*5);
  C.gate=[C.RX[Math.ceil(C.bw/2)],C.RY[C.bh]]; C.mid=[C.ox+C.bw*2.5,C.oy+C.bh*2.5]; });
const cellRect=(city,bi,bj,cx,cy,w,h)=>{ const C=CITIES[city]; return {city, gx:C.RX[bi]+.5+cx*2, gy:C.RY[bj]+.5+cy*2, W:(w||1)*2, D:(h||1)*2, bi,bj,cx,cy,w:w||1,h:h||1}; };
function frontOf(c){ const C=CITIES[c.city];
  if(c.cy+c.h===2) return {city:c.city, door:[c.gx+c.W/2,c.gy+c.D], road:[c.gx+c.W/2,C.RY[c.bj+1]]};
  if(c.cx+c.w===2) return {city:c.city, door:[c.gx+c.W,c.gy+c.D/2], road:[C.RX[c.bi+1],c.gy+c.D/2]};
  if(c.cy===0) return {city:c.city, door:[c.gx+c.W/2,c.gy], road:[c.gx+c.W/2,C.RY[c.bj]]};
  return {city:c.city, door:[c.gx,c.gy+c.D/2], road:[C.RX[c.bi],c.gy+c.D/2]}; }
const PLACES={
 exchange:{n:'ตลาดหลักทรัพย์',e:'📈',c:cellRect('nyc',0,0,0,0,1,2)},
 bank:{n:'ธนาคาร',e:'🏦',c:cellRect('nyc',1,0,0,1)},
 park:{n:'สวนสาธารณะ',e:'🌳',c:cellRect('nyc',3,2,0,0,2,2)},
 fed:{n:'ธนาคารกลาง',e:'🏛️',c:cellRect('dc',0,0,0,1,2,1)},
 hospital:{n:'โรงพยาบาล',e:'🏥',c:cellRect('bos',0,0,0,0,1,2)},
 univ:{n:'มหาวิทยาลัย',e:'🎓',c:cellRect('bos',1,0,0,0,2,1)},
 news:{n:'สถานีข่าว',e:'📺',c:cellRect('la',0,0,0,0,2,1)},
 party:{n:'สวนสนุก',e:'🎡',c:cellRect('lv',0,0,0,0,1,2)},
 loan:{n:'ร้านไฟแนนซ์',e:'💸',c:cellRect('lv',1,0,0,1)},
 tutor:{n:'โรงเรียนกวดวิชา',e:'📚',c:cellRect('bos',1,0,0,1)},
 icecream:{n:'ร้านไอติมริมหาด',e:'🍦',c:cellRect('mia',0,0,0,1)},
 home:{n:'ย่านที่พัก',e:'🏠',c:cellRect('ks',0,0,0,0,2,2)},
};
Object.values(PLACES).forEach(P=>Object.assign(P,frontOf(P.c)));
const RESERVED={'nyc,4,1,0,0':1,'nyc,3,1,0,1':1,'nyc,3,1,1,1':1,'dc,0,0,0,0':1,'dc,0,0,1,0':1,'hou,3,1,0,1':1,'hou,3,1,1,1':1};
const NIGHT_C=(()=>{ const S=skyState(); return S.phase==='night'; })();
/* ตัดสินว่าจะไปไหน (เหตุผลเป็นตัวเลขจริง) คืน [[place, เหตุผล], ...] เรียงตามความสำคัญ */
/* ตัดสินว่าวันนี้ไปไหน (จากตัวเลขจริง) คืน [[place, เหตุผล], ...] เรียงตามความสำคัญ
   หลัก: ของใช้ทุกวัน (ทำงาน วิ่ง เดินเล่น กลับบ้าน) อยู่ในเมืองตัวเอง · เรื่องใหญ่นานๆ ครั้งถึงบินข้ามเมือง
   ทุกค่ามีที่ไปทั้งด้านดีและด้านร้าย · การไปไหนไม่เปลี่ยนค่าใดๆ (ค่ามาจากข้อมูลจริงอย่างเดียว) */
function placesFor(d,M,fav){
  const L=d.life||{}, out=[], P=v=>(v>=0?'+':'')+v.toFixed(1)+'%', x=(typeof newsOf==='function')?newsOf(d):null, t1=(d.tech||{}).r1m, own='hq:'+d.t;
  if(NIGHT_C) return [[fav?'home':own, fav?'ดึกแล้ว กลับบ้านคุณ 🌙':'ดึกแล้ว กลับที่พัก 🌙']];
  const cty=fav?'ks':(typeof HQ_AT!=='undefined'&&HQ_AT[d.t]?HQ_AT[d.t].city:null), loc=t=>localOf(t,cty), at=k=>PLACES[k]?PLACES[k].n:'';
  // 🏖️ ตลาดหุ้นอเมริกาปิด (วันหยุดจริง/เสาร์-อาทิตย์) → ทุกคนพักผ่อนในเมือง
  if(typeof window!=='undefined'&&window.MARKET_OFF){ const o=[]; if(loc('fun')) o.push([loc('fun'),'ตลาดหุ้นปิด ('+window.MARKET_OFF+') ไปเที่ยวพักผ่อน '+PLACES[loc('fun')].e]); if(loc('cafe')) o.push([loc('cafe'),'วันหยุด นั่งจิบกาแฟชิลๆ ☕']); o.push(['walk','เดินเล่นวันหยุด 🚶']); return o; }
  // 📢 วันนี้ประกาศงบ (ปฏิทินบริษัทจริง) → ขึ้นเวทีที่ตลาดหลักทรัพย์
  { const ev=typeof window!=='undefined'&&window.EVENTS&&window.EVENTS[d.t]; if(ev&&ev.e&&ev.e===window.US_DAY) out.push(['exchange','วันนี้ขึ้นเวทีประกาศงบ! 📢']); }
  // 😊 ด้านร้าย: ราคาร่วง → แวะคาเฟ่ใกล้ๆ ทำใจ (ร่วงหนักมากค่อยลาพักร้อนบินไปทะเล)
  if(d.chg!=null&&d.chg<=-3){ if(d.chg<=-8||!loc('cafe')) out.push(['icecream','โดนเทขายหนัก '+P(d.chg)+' ขอลาพักร้อนไปนั่งกินไอติมริมหาด 🏖️']); else out.push([loc('cafe'),'เมื่อวานโดนเทขาย '+P(d.chg)+' ขอแวะคาเฟ่ใกล้ๆ นั่งทำใจ ☕']); }
  else if(L.happy!=null&&L.happy<=12) out.push([loc('cafe')||'icecream','ราคาเดือนนี้ '+(t1==null?'ลงต่อเนื่อง':P(t1))+' ใจห่อเหี่ยว ไปนั่งคาเฟ่เงียบๆ ☕']);
  // ข่าวใหญ่ (เรื่องใหญ่ระดับประเทศ ถึงจะบินไป)
  if(x&&x.imp!=null&&Math.abs(x.imp)>=5&&x.ts&&Date.now()/1000-x.ts<=3*86400) out.push(['news','ไปให้สัมภาษณ์ข่าว ราคาขยับ '+P(x.imp)+' 🎤']);
  if(d.nw&&d.nw.tp==='earn'&&d.nw.rel) out.push(['exchange','ไปรายงานงบที่ตลาดหลักทรัพย์ 📊']);
  if(M&&(M.news||[]).some(n=>n.tp==='fed')&&(d.sec==='การเงิน'||d.sec==='อสังหาริมทรัพย์')&&d.chg!=null&&Math.abs(d.chg)>=2) out.push(['fed','ไปฟังข่าวเฟด ดอกเบี้ยกระทบผมเต็มๆ 🏛️']);
  // 😊 ด้านดี: ราคาพุ่ง → ฉลองในเมือง (พุ่งแรงมากค่อยบินไปฉลองใหญ่ที่เวกัส)
  if(d.chg!=null&&d.chg>=3){ if(d.chg>=8||!loc('fun')) out.push(['party','พุ่งแรง '+P(d.chg)+' ต้องฉลองใหญ่ที่สวนสนุก! 🎡']); else out.push([loc('fun'),'ไปฉลองที่'+at(loc('fun'))+' เมื่อวาน '+P(d.chg)+' '+PLACES[loc('fun')].e]); }
  // ❤️ ธุรกิจป่วย → คลินิกใกล้บริษัท (ป่วยหนักค่อยไปโรงพยาบาลใหญ่)
  if(d.fm!=null&&d.fm<-25) out.push(['hospital','ป่วยหนัก เงินสดไหลออกแรง (FCF margin '+d.fm.toFixed(1)+'%) ต้องไปโรงพยาบาลใหญ่ 🏥']);
  else if(d.fm!=null&&d.fm<0) out.push([loc('clinic')||'hospital','ธุรกิจป่วย เงินสดไหลออก (FCF margin '+d.fm.toFixed(1)+'%) ไปหาหมอที่คลินิก 🩺']);
  else if(L.health!=null&&L.health<=10&&d.gm!=null) out.push([loc('clinic')||'hospital','สุขภาพธุรกิจอ่อนแอ กำไรขั้นต้นแค่ '+d.gm.toFixed(0)+'% ไปตรวจสุขภาพ 🩺']);
  // 🎓 รายได้หด → ห้องสมุด · รายได้โตแรงมาก → มหาวิทยาลัย
  if(d.g!=null&&d.g<0) out.push([loc('lib')||'tutor','รายได้หด '+P(d.g)+' ต้องไปนั่งอ่านหนังสือทบทวน 📚']);
  else if(L.edu!=null&&L.edu>=95&&d.g!=null) out.push(['univ','ไปเรียนต่อ รายได้โต '+P(d.g)+' 🎓']);
  // 💰 เงินเหลือ → ธนาคารสาขาใกล้บริษัท · หนี้เยอะ → ไฟแนนซ์ (ไม่นับหุ้นการเงิน ที่หนี้สูงเป็นธรรมชาติของธุรกิจ)
  if(L.cash!=null&&L.cash>=85&&d.fm!=null) out.push([loc('branch')||'bank','ไปฝากเงินสด FCF margin '+d.fm.toFixed(0)+'% 💰']);
  else if(d.div!=null&&d.div>=3) out.push([loc('branch')||'bank','ไปโอนปันผลให้ผู้ถือหุ้น '+d.div.toFixed(1)+'% ต่อปี 💵']);
  if(d.de!=null&&d.de>2&&d.de<=5&&d.sec!=='การเงิน'&&loc('branch')) out.push([loc('branch'),'หนี้ต่อทุน '+d.de.toFixed(1)+' เท่า แวะคุยเรื่องเงินกู้กับธนาคาร 💸']);
  else if(d.de!=null&&d.de>2&&d.sec!=='การเงิน') out.push(['loan','หนี้ต่อทุน '+d.de.toFixed(1)+' เท่า ต้องไปคุยกับไฟแนนซ์ 💸']);
  // ของใช้ทุกวัน (ในเมืองตัวเอง)
  if(L.health!=null&&L.health>=85&&d.gm!=null) out.push(['jog','ธุรกิจแข็งแรง กำไรขั้นต้น '+d.gm.toFixed(0)+'% ออกไปวิ่งรอบบริษัท 💪']);
  out.push([own,'เข้าบริษัททำงานตามปกติ 💼']);
  out.push(['walk','เดินเล่นแถวบริษัท 🚶']);
  return out;
}
/* สีและไอคอนของแต่ละหมวด */
const SEC_Z={ 'การเงิน':['💰','#f2c14e'], 'อสังหาริมทรัพย์':['🏘️','#e8956b'], 'เทคโนโลยี':['💻','#5fa2f5'], 'สื่อสาร':['📡','#c27df0'],
 'เฮลท์แคร์':['🩺','#4fc3a1'], 'อุตสาหกรรม':['🏭','#9aa6b8'], 'พลังงาน':['⛽','#e2553f'], 'วัสดุ':['🧱','#b08968'],
 'สาธารณูปโภค':['💡','#7fc8e8'], 'สินค้าฟุ่มเฟือย':['🛍️','#ff8fbd'], 'สินค้าจำเป็น':['🛒','#8fd77c'] };
const secZ=s=>SEC_Z[s]||['🏢','#c8d3df'];
const hqHue=t=>{ let h=0; for(const ch of t) h=(h*31+ch.charCodeAt(0))%360; return h; };
/* ช่องตั้งสำนักงานของแต่ละหมวด (สร้างจากผังเมือง ข้ามช่องที่เป็นสถานที่) */
const SEC_SLOTS={};
(function(){ const used=Object.assign({},RESERVED); Object.values(PLACES).forEach(P=>{ const c=P.c; for(let i=0;i<c.w;i++) for(let j=0;j<c.h;j++) used[[c.city,c.bi,c.bj,c.cx+i,c.cy+j].join(',')]=1; });
  Object.values(CITIES).forEach(C=>{ const cells=[]; for(let bj=0;bj<C.bh;bj++) for(let bi=0;bi<C.bw;bi++) for(let cy=0;cy<2;cy++) for(let cx=0;cx<2;cx++){ const k=[C.id,bi,bj,cx,cy].join(','); if(!used[k]) cells.push([C.id,bi,bj,cx,cy]); }
    let i=0; C.secs.forEach(([s,n])=>{ (SEC_SLOTS[s]=SEC_SLOTS[s]||[]).push(...cells.slice(i,i+n)); i+=n; }); }); })();
/* สถานที่ประจำเมือง: ทุกเมืองมีคาเฟ่ ที่เที่ยว คลินิก ห้องสมุด ธนาคารสาขา ของตัวเอง ชีวิตประจำวันไม่ต้องบินข้ามประเทศ
   (ตั้งบนช่องว่างที่ไม่มีสำนักงาน และกันไว้ก่อนจัดที่ตั้ง จึงไม่ทำให้ตึกบริษัทเดิมย้ายที่) */
const LOCAL_CELLS={"nyc":[[0,0,1,0],[4,0,0,1],[1,1,0,1],[0,2,0,1],[2,4,0,1]],"bos":[[0,0,1,0],[2,1,1,1],[5,1,0,1],[2,2,0,0],[2,3,1,1]],"sf":[[0,0,1,0],[5,0,1,1],[3,1,1,1],[3,2,0,0],[0,4,1,0]],"la":[[3,0,1,1],[0,1,0,0],[1,1,1,0],[1,1,1,1],[3,1,1,0]],"lv":[[3,0,1,0],[1,1,1,1],[2,2,1,1],[1,3,0,0],[2,3,1,1]],"hou":[[0,0,0,0],[0,0,0,1],[1,0,0,1],[2,0,1,0],[0,1,1,0]],"chi":[[2,0,1,1],[0,1,0,0],[6,1,0,0],[0,2,1,0],[2,2,0,1]],"az":[[0,0,1,0],[3,0,1,1],[3,2,0,0],[0,3,0,1],[3,3,0,0]],"ks":[[1,0,0,0],[2,1,1,1],[0,2,0,0],[0,2,1,1],[1,2,1,0]],"mia":[[0,1,0,1],[0,1,1,1],[1,1,0,0],[1,1,1,0],[1,1,0,1]]};
const LOCAL_T=[['cafe','คาเฟ่','☕'],['fun',null,null],['clinic','คลินิก','🩺'],['lib','ห้องสมุด','📚'],['branch','ธนาคารสาขา','🏦']];
const FUN={nyc:['โรงละครบรอดเวย์','🎭'],bos:['โบว์ลิ่ง','🎳'],sf:['เกมเซ็นเตอร์','🕹️'],la:['โรงหนัง','🎬'],lv:['คาราโอเกะ','🎤'],hou:['ร้านบาร์บีคิว','🍖'],chi:['แจ๊สคลับ','🎷'],az:['ลานโบว์ลิ่ง','🎳'],ks:['งานออกร้านประจำเมือง','🎪'],mia:['บีชคลับ','🏖️']};
const LOCAL_TAKEN={};
Object.entries(LOCAL_CELLS).forEach(([id,cells])=>cells.forEach((cl,i)=>{ const T=LOCAL_T[i]; if(!T) return; const ne=T[0]==='fun'?FUN[id]:[T[1],T[2]], c=cellRect(id,...cl);
  PLACES[T[0]+'_'+id]=Object.assign({n:ne[0],e:ne[1],c,local:T[0]},frontOf(c)); LOCAL_TAKEN[[id,...cl].join(',')]=1; }));
const localOf=(type,city)=>city&&PLACES[type+'_'+city]?type+'_'+city:null;
/* จัดที่ตั้งถาวร: แต่ละหุ้นได้ช่องจากการแฮชชื่อ (ชื่อเดิม = ที่เดิม) ชนกันค่อยขยับช่องถัดไป */
function hqAssignAll(all){ const taken=Object.assign({},LOCAL_TAKEN), out=[], by={}; all.forEach(d=>(by[d.sec]=by[d.sec]||[]).push(d));
  Object.keys(by).sort().forEach(s=>{ const own=SEC_SLOTS[s]||[], pool=own.concat(SEC_SLOTS['*']||[]), n=pool.length;
    by[s].sort((a,b)=>a.t<b.t?-1:1).forEach(d=>{ const st=hqSeed(d.t)%Math.max(1,own.length||n); for(let k=0;k<n;k++){ const c=pool[(st+k)%n], key=c.join(','); if(!taken[key]){ taken[key]=1; out.push([d,c]); return; } } }); });
  const free=[]; Object.entries(SEC_SLOTS).forEach(([s,v])=>v.forEach(c=>{ if(!taken[c.join(',')]) free.push(c); })); return {out,free}; }
let HQ_AT={}, CITY_HQ_LIST=[];
/* ---------- เครื่องมือวาดแบบมุมเฉียง ---------- */
const f1=v=>Math.round(v*10)/10;
const pth=(pts,fill,st)=>'<path d="M'+pts.map(p=>f1(p[0])+' '+f1(p[1])).join('L')+'Z" fill="'+fill+'"'+(st===0?'':' stroke="'+K+'" stroke-width="'+(st||2)+'" stroke-linejoin="round"')+'/>';
const quad=(gx,gy,w,d,z,fill,st)=>pth([iso(gx,gy,z),iso(gx+w,gy,z),iso(gx+w,gy+d,z),iso(gx,gy+d,z)],fill,st);
const ishade=(c,t)=>mixC(c,K,t), itint=(c,t)=>mixC(c,'#ffffff',t);
/* กล่อง 3 มิติ: หน้าซ้าย (ด้าน gy สูงสุด) หน้าขวา (ด้าน gx สูงสุด) และหลังคา */
function box3(gx,gy,w,d,h,col,z0,top){ z0=z0||0;
  return pth([iso(gx,gy+d,z0),iso(gx+w,gy+d,z0),iso(gx+w,gy+d,z0+h),iso(gx,gy+d,z0+h)],col)
   +pth([iso(gx+w,gy,z0),iso(gx+w,gy+d,z0),iso(gx+w,gy+d,z0+h),iso(gx+w,gy,z0+h)],ishade(col,.25))
   +quad(gx,gy,w,d,z0+h,top||itint(col,.25)); }
/* หน้าต่างบนผนัง: side 'L' = หน้าซ้าย, 'R' = หน้าขวา */
function wins(gx,gy,w,d,z0,h,side,rows,cols,col){ let s=''; const len=side==='L'?w:d;
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){
    const u0=(i+.28)*len/cols, u1=(i+.72)*len/cols, za=z0+(j+.3)*h/rows, zb=z0+(j+.75)*h/rows;
    const P=(u,z)=>side==='L'?iso(gx+u,gy+d,z):iso(gx+w,gy+u,z);
    s+=pth([P(u0,za),P(u1,za),P(u1,zb),P(u0,zb)],typeof col==='function'?col(i,j):col,1.2); }
  return s; }
/* หลังคาจั่ว (สันตามแกน gx) */
function gable(gx,gy,w,d,z,rh,col){ const m=gy+d/2;
  return pth([iso(gx,gy,z),iso(gx+w,gy,z),iso(gx+w,m,z+rh),iso(gx,m,z+rh)],ishade(col,.1))
   +pth([iso(gx,gy+d,z),iso(gx+w,gy+d,z),iso(gx+w,m,z+rh),iso(gx,m,z+rh)],col)
   +pth([iso(gx+w,gy,z),iso(gx+w,gy+d,z),iso(gx+w,m,z+rh)],ishade(col,.3)); }
/* ป้ายบนผนังซ้าย (ตัวอักษรเอียงตามผนัง) */
function wallSign(gx,gy,w,d,z,txt,bg,fg,size){ const p=iso(gx+w/2,gy+d,z), L=txt.length*(size*.62)+14;
  return '<g transform="translate('+f1(p[0])+' '+f1(p[1])+') skewY(26.565)"><rect x="'+f1(-L/2)+'" y="'+(-size-5)+'" width="'+f1(L)+'" height="'+(size+8)+'" rx="4" fill="'+bg+'" stroke="'+K+'" stroke-width="1.5"/><text x="0" y="-2" text-anchor="middle" font-size="'+size+'" font-weight="900" fill="'+fg+'" font-family="system-ui,sans-serif">'+txt+'</text></g>'; }
/* ของชิ้นใหญ่บนหลังคา (ภาพ 32x32 ขยาย) */
function roofProp(gx,gy,z,size,inner){ const p=iso(gx,gy,z);
  return '<ellipse cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" rx="'+f1(size*.42)+'" ry="'+f1(size*.18)+'" fill="#000" opacity=".18"/><g transform="translate('+f1(p[0]-size/2)+' '+f1(p[1]-size*.92)+') scale('+f1(size/32*100)/100+')">'+inner+'</g>'; }
const ICON={
 dumbbell:'<rect x="7" y="14" width="18" height="4" rx="2" fill="#9aa6b8" stroke="'+K+'" stroke-width="1.2"/><rect x="4" y="7" width="5" height="18" rx="2" fill="#4b5568" stroke="'+K+'" stroke-width="1.2"/><rect x="23" y="7" width="5" height="18" rx="2" fill="#4b5568" stroke="'+K+'" stroke-width="1.2"/><rect x="1" y="11" width="3.5" height="10" rx="1.5" fill="#6b7689" stroke="'+K+'" stroke-width="1.2"/><rect x="27.5" y="11" width="3.5" height="10" rx="1.5" fill="#6b7689" stroke="'+K+'" stroke-width="1.2"/>',
 pig:'<circle cx="16" cy="5" r="4" fill="#ffd23f" stroke="'+K+'" stroke-width="1.2"/><path d="M14.5 5h3" stroke="#b8860b" stroke-width="1.2"/><ellipse cx="15" cy="19" rx="12" ry="9" fill="#ff9ec4" stroke="'+K+'" stroke-width="1.3"/><circle cx="26" cy="19" r="4" fill="#ffb8d6" stroke="'+K+'" stroke-width="1.2"/><circle cx="25" cy="18.6" r=".8" fill="'+K+'"/><circle cx="27.2" cy="18.6" r=".8" fill="'+K+'"/><path d="M8 12l1.5-5l4 3.5z" fill="#ff9ec4" stroke="'+K+'" stroke-width="1.2"/><rect x="11" y="10.6" width="7" height="1.8" rx=".9" fill="'+K+'"/><circle cx="20.5" cy="15.5" r="1.3" fill="'+K+'"/><rect x="7" y="25.5" width="4" height="5" rx="1" fill="#ff9ec4" stroke="'+K+'" stroke-width="1.1"/><rect x="18" y="25.5" width="4" height="5" rx="1" fill="#ff9ec4" stroke="'+K+'" stroke-width="1.1"/>',
 cross:'<rect x="4" y="4" width="24" height="24" rx="5" fill="#fff" stroke="'+K+'" stroke-width="1.4"/><path d="M13 8h6v5h5v6h-5v5h-6v-5H8v-6h5z" fill="#e2455f" stroke="'+K+'" stroke-width="1"/>',
 tv:'<path d="M10 9L6 2M22 9l4-7" stroke="'+K+'" stroke-width="1.4"/><circle cx="6" cy="2" r="1.6" fill="#ffd23f"/><circle cx="26" cy="2" r="1.6" fill="#ffd23f"/><rect x="2" y="9" width="28" height="20" rx="4" fill="#ff7a3d" stroke="'+K+'" stroke-width="1.4"/><rect x="5" y="12" width="18" height="14" rx="2" fill="#1d2230"/><text x="14" y="21.5" text-anchor="middle" font-size="5.5" font-weight="900" fill="#ffd23f" font-family="system-ui">NEWS</text><circle cx="26.5" cy="15" r="1.6" fill="'+K+'"/><circle cx="26.5" cy="21" r="1.6" fill="'+K+'"/>',
 cap:'<path d="M16 6L31 13L16 20L1 13Z" fill="#2c3350" stroke="'+K+'" stroke-width="1.3"/><path d="M7 16v6c0 3 18 3 18 0v-6l-9 4z" fill="#3a4266" stroke="'+K+'" stroke-width="1.3"/><path d="M27 14v9" stroke="#ffd23f" stroke-width="1.5"/><circle cx="27" cy="24" r="1.8" fill="#ffd23f"/>',
 chart:'<rect x="2" y="4" width="28" height="20" rx="3" fill="#1d2230" stroke="'+K+'" stroke-width="1.4"/><path d="M5 20l6-6 4 3 6-8 5 3" stroke="#3fd07a" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="M23 7h4v4" stroke="#3fd07a" stroke-width="2" fill="none"/><rect x="14" y="24" width="4" height="6" fill="#6b7689" stroke="'+K+'" stroke-width="1"/>',
 eagle:'<path d="M16 6c3 0 5 2 5 5l9-3-5 8 4 1-8 4-5 7-5-7-8-4 4-1-5-8 9 3c0-3 2-5 5-5z" fill="#ffd23f" stroke="'+K+'" stroke-width="1.2"/><circle cx="16" cy="10" r="1" fill="'+K+'"/>',
 cone:'<path d="M10 14 L16 31 L22 14Z" fill="#e0a35a" stroke="'+K+'" stroke-width="1.3"/><path d="M12 18l8 0M13 22l6 0" stroke="#b47a3a" stroke-width="1"/><circle cx="12" cy="11" r="5" fill="#ff9ec4" stroke="'+K+'" stroke-width="1.2"/><circle cx="20" cy="11" r="5" fill="#bfe9c0" stroke="'+K+'" stroke-width="1.2"/><circle cx="16" cy="6" r="5" fill="#fff1c9" stroke="'+K+'" stroke-width="1.2"/><circle cx="16" cy="1.5" r="1.6" fill="#e2455f"/>',
 book:'<path d="M3 8 Q10 5 16 9 Q22 5 29 8 V27 Q22 24 16 28 Q10 24 3 27Z" fill="#fff" stroke="'+K+'" stroke-width="1.4"/><path d="M16 9V28" stroke="'+K+'" stroke-width="1.2"/><path d="M6 13h7M6 17h7M19 13h7M19 17h7" stroke="#5fa2f5" stroke-width="1.2"/><path d="M24 2l5 5-9 9-6 1 1-6z" fill="#ffd23f" stroke="'+K+'" stroke-width="1.2"/>',
 moneybag:'<path d="M12 6h8l-2 4h-4z" fill="#c9a24a" stroke="'+K+'" stroke-width="1.2"/><path d="M14 10C5 13 3 22 6 27h20c3-5 1-14-8-17z" fill="#d9b56a" stroke="'+K+'" stroke-width="1.3"/><text x="16" y="24" text-anchor="middle" font-size="11" font-weight="900" fill="#2f6b2f" font-family="system-ui">$</text><path d="M22 18c4 1 6 3 6 6" stroke="#8a919c" stroke-width="2" stroke-dasharray="2 2" fill="none"/>',
 rocket:'<path d="M16 1c6 5 7 13 5 23h-10C9 14 10 6 16 1z" fill="#fff" stroke="'+K+'" stroke-width="1.3"/><circle cx="16" cy="11" r="3" fill="#5fa2f5" stroke="'+K+'" stroke-width="1.1"/><path d="M11 18l-5 8h5zM21 18l5 8h-5z" fill="#e2455f" stroke="'+K+'" stroke-width="1.1"/><path d="M13 24l3 7 3-7z" fill="#ffb03a"/>',
};
/* ต้นไม้ */
function tree(gx,gy,sz,N,kind){ const p=iso(gx,gy), x=f1(p[0]), y=f1(p[1]), s=sz||1, g1=N?'#2f6b45':'#46a84f', g2=N?'#3c8456':'#68c463', g3=N?'#4a9662':'#8fdc7a';
  if(kind==='palm') return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(16*s)+'" ry="'+(7*s)+'" fill="#000" opacity=".15"/><path d="M'+x+' '+y+' q'+(6*s)+' '+(-30*s)+' '+(2*s)+' '+(-62*s)+'" stroke="#9a6b43" stroke-width="'+(6*s)+'" fill="none" stroke-linecap="round"/>'
    +[[-34,-4],[34,-2],[-22,14],[24,16],[0,-22]].map(([dx,dy])=>'<path d="M'+f1(+x+2*s)+' '+f1(y-62*s)+' q'+f1(dx*s*.5)+' '+f1((dy-18)*s)+' '+f1(dx*s)+' '+f1(dy*s+12*s)+' q'+f1(-dx*s*.35)+' '+f1(-12*s)+' '+f1(-dx*s)+' '+f1(-dy*s-12*s)+'" fill="'+g2+'" stroke="'+K+'" stroke-width="1.3"/>').join('');
  return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(20*s)+'" ry="'+(9*s)+'" fill="#000" opacity=".15"/><rect x="'+f1(x-3*s)+'" y="'+f1(y-22*s)+'" width="'+f1(6*s)+'" height="'+f1(22*s)+'" fill="#8a5a3a" stroke="'+K+'" stroke-width="1.2"/><circle cx="'+x+'" cy="'+f1(y-38*s)+'" r="'+f1(21*s)+'" fill="'+g1+'" stroke="'+K+'" stroke-width="1.6"/><circle cx="'+f1(x-6*s)+'" cy="'+f1(y-44*s)+'" r="'+f1(12*s)+'" fill="'+g2+'"/><circle cx="'+f1(x-9*s)+'" cy="'+f1(y-48*s)+'" r="'+f1(5*s)+'" fill="'+g3+'"/>'; }
/* บ้านเล็ก */
function ihouse(gx,gy,w,d,N,win,r){ const wall=['#fff1d6','#ffe2c4','#f4f6fb','#fde6ef','#e6f4ff'][Math.floor(r()*5)], roof=['#e8693f','#d4573a','#f08a4b','#c96a3f','#5f86c9'][Math.floor(r()*5)], h=30+r()*14;
  return box3(gx,gy,w,d,h,wall)+wins(gx,gy,w,d,0,h,'L',1,2,win)+wins(gx,gy,w,d,0,h,'R',1,1,win)+gable(gx-.08,gy-.08,w+.16,d+.16,h,26,roof); }
/* ---------- ตึกบริษัทแยกตามหมวด (แบบ City Skylines) ---------- */
/* ถังทรงกระบอก (r เป็นช่องตาราง) */
function cyl(gx,gy,r,h,col,z0){ const p=iso(gx,gy,z0||0), x=f1(p[0]), y=f1(p[1]), rx=f1(r*90), ry=f1(r*45);
  return '<path d="M'+f1(x-rx)+' '+y+' v'+(-h)+' A'+rx+' '+ry+' 0 0 0 '+f1(+x+ +rx)+' '+f1(y-h)+' v'+h+' A'+rx+' '+ry+' 0 0 1 '+f1(x-rx)+' '+y+'Z" fill="'+col+'" stroke="'+K+'" stroke-width="2"/>'
   +'<path d="M'+f1(x-rx)+' '+f1(y-h*.55)+' A'+rx+' '+ry+' 0 0 0 '+f1(+x+ +rx)+' '+f1(y-h*.55)+'" stroke="'+ishade(col,.25)+'" stroke-width="3" fill="none"/>'
   +'<ellipse cx="'+x+'" cy="'+f1(y-h)+'" rx="'+rx+'" ry="'+ry+'" fill="'+itint(col,.3)+'" stroke="'+K+'" stroke-width="2"/>'; }
/* ปล่อง + ควัน / เปลวไฟ */
function stack(gx,gy,z,h,col,fx){ const p=iso(gx,gy,z), x=f1(p[0]), y=f1(p[1]);
  let s='<path d="M'+f1(x-9)+' '+y+' l3 '+(-h)+' h12 l3 '+h+'Z" fill="'+col+'" stroke="'+K+'" stroke-width="2"/><rect x="'+f1(x-7)+'" y="'+f1(y-h*.75)+'" width="14" height="6" fill="#e2455f"/>';
  if(fx==='fire') s+='<g transform="translate('+x+' '+f1(y-h)+')"><path class="flame" d="M0 0 C-10 -10 -6 -22 0 -34 C6 -22 10 -10 0 0Z" fill="#ffb03a" stroke="#e2553f" stroke-width="2"/></g>';
  else s+='<g transform="translate('+x+' '+f1(y-h-6)+')"><circle class="smoke" r="10" fill="#e8ecf2"/><circle class="smoke s2" r="13" fill="#dfe4ec"/><circle class="smoke s3" r="9" fill="#eef1f6"/></g>';
  return s; }
/* กังหันลม (หมุน) */
function turbine(gx,gy,h){ const p=iso(gx,gy), x=f1(p[0]), y=f1(p[1]), L=52;
  return '<ellipse cx="'+x+'" cy="'+y+'" rx="14" ry="6" fill="#000" opacity=".15"/><path d="M'+f1(x-4)+' '+y+' L'+f1(x-1.5)+' '+f1(y-h)+' h3 L'+f1(+x+4)+' '+y+'Z" fill="#f4f6fb" stroke="'+K+'" stroke-width="1.5"/>'
   +'<g transform="translate('+x+' '+f1(y-h)+')"><g class="spinb"><circle r="'+L+'" fill="none"/>'+[0,120,240].map(a=>'<path d="M0 0 L-4 -6 L-2 -'+L+' L3 -'+L*.6+' L4 -6Z" fill="#fff" stroke="'+K+'" stroke-width="1.3" transform="rotate('+a+')"/>').join('')+'</g><circle r="5" fill="#c8d0dc" stroke="'+K+'" stroke-width="1.5"/></g>'; }
function solar(gx,gy,w,d){ let s=''; for(let i=0;i<w;i++) for(let j=0;j<d;j++){ const a=gx+i*.55, b=gy+j*.55; s+=pth([iso(a,b,10),iso(a+.45,b,10),iso(a+.45,b+.45,22),iso(a,b+.45,22)],'#2f5ea8',1.3)+'<path d="M'+iso(a+.22,b,10).map(f1).join(' ')+' L'+iso(a+.22,b+.45,22).map(f1).join(' ')+'" stroke="#8fb8ff" stroke-width="1"/>'; } return s; }
/* แบบตึกต่อหมวด · คืน {s, top:[gx,gy,z]} ตำแหน่งวางของบนหลังคา และป้าย */
/* ทำให้ตึกแต่ละตัวไม่ซ้ำกัน: สีผสม + สีเน้น + ทรงยอดตึก ขึ้นกับชื่อหุ้น */
const ACC=['#e2455f','#ff7a3d','#ffd23f','#3fa34d','#2bb3a3','#5fa2f5','#7a5cf0','#c27df0','#ff8fbd','#8a5a3a','#1d2230','#9aa6b8'];
const hqSeed=t=>{ let h=7; for(const ch of t) h=(h*131+ch.charCodeAt(0))>>>0; return h; };
function crown(x,y,ww,de,h,col,acc,v){ const cx=x+ww/2, cy=y+de/2; let s='', top=h;
  if(v===1){ s+=box3(x+ww*.2,y+de*.2,ww*.6,de*.6,28,col,h,itint(col,.45)); top=h+28; }
  else if(v===2){ const a=iso(cx,cy,h+46); s+=pth([iso(x,y+de,h),iso(x+ww,y+de,h),a],acc)+pth([iso(x+ww,y,h),iso(x+ww,y+de,h),a],ishade(acc,.25)); top=h+46; }
  else if(v===3){ const p=iso(cx,cy,h), r=Math.min(ww,de)*58; s+='<path d="M'+f1(p[0]-r)+' '+f1(p[1])+' A'+f1(r)+' '+f1(r*.9)+' 0 0 1 '+f1(p[0]+r)+' '+f1(p[1])+'Z" fill="'+acc+'" stroke="'+K+'" stroke-width="2"/>'; top=h+r*.8; }
  else if(v===4){ const p=iso(cx+ww*.3,cy-de*.3,h); s+='<path d="M'+f1(p[0])+' '+f1(p[1])+' v-70" stroke="'+K+'" stroke-width="4"/><circle class="blink" cx="'+f1(p[0])+'" cy="'+f1(p[1]-72)+'" r="6" fill="#ff5c7a"/>'; }
  else if(v===5){ const p=iso(cx,cy,h); s+='<ellipse cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" rx="'+f1(ww*40)+'" ry="'+f1(ww*20)+'" fill="#4b5568" stroke="#fff" stroke-width="3"/><text x="'+f1(p[0])+'" y="'+f1(p[1]+8)+'" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="system-ui">H</text>'; }
  else if(v===6){ s+=quad(x+.1,y+.1,ww-.2,de-.2,h,'#79c25d',1.5)+tree(x+.3,y+de-.3,.45,false)+tree(x+ww-.3,y+.3,.45,false); }
  s+=box3(x,y+de-.03,ww,.03,7,acc,h-12)+box3(x+ww-.03,y,.03,de,7,ishade(acc,.15),h-12);
  return {s,top}; }
function hqBody(d,c,win){ const z=secZ(d.sec), hh=hqHue(d.t), sd=hqSeed(d.t), acc=ACC[sd%ACC.length], v=(hh%5)*.07, col=mixC(mixC(z[1],acc,.38),'#ffffff',.26+v), sec=d.sec, cv=(sd>>>4)%7;
  const gx=c.gx+.3, gy=c.gy+.3, w=c.W-.6, dd=c.D-.6; let s='', top, sg;
  const office=(x,y,ww,de,h,cc)=>{ const wc=(sd>>>8)%2?(i,j)=>(i+j)%3?win:'#fff6d8':win; s+=box3(x,y,ww,de,h,cc,0,itint(cc,.45))+wins(x,y,ww,de,0,h,'L',Math.max(1,Math.round(h/30)),Math.max(1,Math.round(ww*1.6)),wc)+wins(x,y,ww,de,0,h,'R',Math.max(1,Math.round(h/30)),Math.max(1,Math.round(de*1.6)),wc); const cr=h>45?crown(x,y,ww,de,h,cc,acc,cv):{s:'',top:h}; s+=cr.s; top=[x+ww/2,y+de/2,cr.top]; sg=[x,y,ww,de,h]; };
  let big=0;
  /* 8 ทรงตึก เลือกจากชื่อหุ้น */
  const varied=(x,y,ww,de,H,cc)=>{ const f=(sd>>>12)%8, wc=(sd>>>8)%2?(i,j)=>(i+j)%3?win:'#fff6d8':win, W2=(a,b,c2,d2,z0,h)=>wins(a,b,c2,d2,z0,h,'L',Math.max(1,Math.round(h/30)),Math.max(1,Math.round(c2*1.6)),wc)+wins(a,b,c2,d2,z0,h,'R',Math.max(1,Math.round(h/30)),Math.max(1,Math.round(d2*1.6)),wc);
    if(f===0){ office(x,y,ww,de,H,cc); return; }
    if(f===1){ s+=box3(x,y,ww,de,26,ishade(cc,.08))+W2(x,y,ww,de,0,26); const tx=x+ww*.2, ty=y+de*.2, tw=ww*.6, td=de*.6, h=H*1.45; s+=box3(tx,ty,tw,td,h,cc,26,itint(cc,.45))+W2(tx,ty,tw,td,26,h); const cr=crown(tx,ty,tw,td,26+h,cc,acc,cv); s+=cr.s; top=[tx+tw/2,ty+td/2,cr.top]; sg=[x,y,ww,de,26]; return; }
    if(f===2){ const tw=ww*.4, h1=H*1.3, h2=H*1.05; s+=box3(x,y,tw,de,h1,cc,0,itint(cc,.45))+W2(x,y,tw,de,0,h1)+box3(x+ww*.42,y+de*.25,ww*.18,de*.3,14,acc,h2*.6)+box3(x+ww-tw,y,tw,de,h2,mixC(cc,acc,.2),0,itint(cc,.4))+W2(x+ww-tw,y,tw,de,0,h2); top=[x+tw/2,y+de/2,h1]; sg=[x+ww-tw,y,tw,de,h2]; return; }
    if(f===3){ let z0=0, X=x, Y=y, Wd=ww, Dd=de; for(let k=0;k<3;k++){ const h=H*.42; s+=box3(X,Y,Wd,Dd,h,k%2?mixC(cc,acc,.25):cc,z0,itint(cc,.45))+W2(X,Y,Wd,Dd,z0,h); z0+=h; X+=Wd*.15; Y+=Dd*.15; Wd*=.7; Dd*=.7; } top=[x+ww/2,y+de/2,z0]; sg=[x,y,ww,de,H*.42]; return; }
    if(f===4){ const r=Math.min(ww,de)*.46, h=H*1.3, cx=x+ww/2, cy=y+de/2; s+=cyl(cx,cy,r,h,cc); const p=iso(cx,cy); for(let k=1;k<Math.round(h/22);k++){ const yy=f1(p[1]-k*22); s+='<path d="M'+f1(p[0]-r*90)+' '+yy+' A'+f1(r*90)+' '+f1(r*45)+' 0 0 0 '+f1(p[0]+r*90)+' '+yy+'" stroke="'+win+'" stroke-width="5" fill="none"/>'; } top=[cx,cy,h]; sg=[x,y,ww,de,24]; s+=box3(x+ww*.2,y+de-.05,ww*.6,.05,22,acc); return; }
    if(f===5){ const h1=H, h2=H*.6; s+=box3(x,y,ww*.5,de,h1,cc,0,itint(cc,.45))+W2(x,y,ww*.5,de,0,h1)+box3(x+ww*.5,y+de*.45,ww*.5,de*.55,h2,mixC(cc,acc,.3),0,itint(cc,.4))+W2(x+ww*.5,y+de*.45,ww*.5,de*.55,0,h2); top=[x+ww*.25,y+de/2,h1]; sg=[x+ww*.5,y+de*.45,ww*.5,de*.55,h2]; return; }
    if(f===6){ const h=H; s+=box3(x,y,ww,de,h,cc,0,itint(cc,.4))+W2(x,y,ww,de,0,h)+pth([iso(x,y,h),iso(x+ww,y,h),iso(x+ww,y+de,h+40),iso(x,y+de,h+40)],acc)+pth([iso(x+ww,y,h),iso(x+ww,y+de,h),iso(x+ww,y+de,h+40)],ishade(acc,.25))+pth([iso(x,y+de,h),iso(x+ww,y+de,h),iso(x+ww,y+de,h+40),iso(x,y+de,h+40)],ishade(cc,.05)); top=[x+ww/2,y+de/2,h+20]; sg=[x,y,ww,de,h]; return; }
    // f===7 ตึกเป็นของประจำตัวยักษ์ (แบบ Walk of Life)
    s+=box3(x,y,ww,de,30,cc,0,itint(cc,.4))+W2(x,y,ww,de,0,30); top=[x+ww/2,y+de/2,30]; sg=[x,y,ww,de,30]; big=175; };
  if(sec==='การเงิน'){ varied(gx+.1,gy+.1,w-.2,dd-.2,110+(hh%4)*20,mixC('#9fc6e8',col,.45)); }
  else if(sec==='อสังหาริมทรัพย์'){ varied(gx+.15,gy+.15,w-.3,dd-.3,100+(hh%3)*20,col); }
  else if(sec==='เทคโนโลยี'){ varied(gx,gy,w,dd,72,col);
    const p=iso(gx+w-.4,gy+.5,top[2]); s+='<path d="M'+f1(p[0])+' '+f1(p[1])+' v-14" stroke="'+K+'" stroke-width="3"/><ellipse cx="'+f1(p[0])+'" cy="'+f1(p[1]-22)+'" rx="18" ry="10" fill="#f4f6fb" stroke="'+K+'" stroke-width="2" transform="rotate(-25 '+f1(p[0])+' '+f1(p[1]-22)+')"/>'; }
  else if(sec==='สื่อสาร'){ varied(gx,gy,w,dd,66,col); const p=iso(top[0]-.4,top[1]-.4,top[2]), x=f1(p[0]), y=f1(p[1]); s+='<path d="M'+(x-14)+' '+y+' L'+x+' '+(y-110)+' L'+(+x+14)+' '+y+' M'+(x-10)+' '+(y-30)+' L'+(+x+10)+' '+(y-30)+' M'+(x-6)+' '+(y-65)+' L'+(+x+6)+' '+(y-65)+' M'+(x-10)+' '+(y-30)+' L'+(+x+6)+' '+(y-65)+'" stroke="#e2455f" stroke-width="3" fill="none"/><circle class="blink" cx="'+x+'" cy="'+(y-112)+'" r="5" fill="#ff5c7a"/>'; }
  else if(sec==='เฮลท์แคร์'){ varied(gx,gy,w,dd,80,mixC('#f7fbff',col,.35)); }
  else if(sec==='สินค้าฟุ่มเฟือย'||sec==='สินค้าจำเป็น'){ // ร้านค้า + ลานจอดรถ
    s+=quad(c.gx+.2,c.gy+c.D-1.1,c.W-.4,.9,0,'#9aa3b2',0); for(let i=0;i<5;i++){ const a=c.gx+.5+i*.68; s+='<path d="M'+iso(a,c.gy+c.D-1.05).map(f1).join(' ')+' L'+iso(a,c.gy+c.D-.35).map(f1).join(' ')+'" stroke="#fff" stroke-width="2"/>'; }
    const sy=gy, sd=dd-1.05, h=40; s+=box3(gx,sy,w,sd,h,col)+pth([iso(gx+.2,sy+sd,6),iso(gx+w-.2,sy+sd,6),iso(gx+w-.2,sy+sd,26),iso(gx+.2,sy+sd,26)],'#bfe6ff',1.5);
    const st=sec==='สินค้าจำเป็น'?'#3fa34d':'#e2455f'; for(let i=0;i<6;i++){ const a=gx+i*w/6, b=a+w/6; s+=pth([iso(a,sy+sd,30),iso(b,sy+sd,30),iso(b,sy+sd+.35,22),iso(a,sy+sd+.35,22)],i%2?'#fff':st,1.2); }
    top=[gx+w/2,sy+sd/2,h]; sg=[gx,sy,w,sd,h+14]; }
  else if(sec==='พลังงาน'){ // โรงกลั่น
    s+=cyl(gx+.55,gy+.55,.45,54,'#e8ecf2')+cyl(gx+1.45,gy+.5,.38,44,'#dfe4ec')+stack(gx+1.6,gy+1.3,0,120,'#c8d0dc','fire');
    s+='<path d="M'+iso(gx+.55,gy+.9,30).map(f1).join(' ')+' L'+iso(gx+1.3,gy+1.4,30).map(f1).join(' ')+'" stroke="#a3acba" stroke-width="5"/>';
    office(gx+.1,gy+1.1,.9,.6,34,col); }
  else if(sec==='อุตสาหกรรม'){ // โรงงานหลังคาฟันเลื่อย + ปล่องควัน
    const h=50, ww=w, de=dd-.2; s+=box3(gx,gy+.2,ww,de,h,col)+wins(gx,gy+.2,ww,de,0,h,'R',1,3,win);
    for(let i=0;i<4;i++){ const a=gx+i*ww/4, b=a+ww/4; s+=pth([iso(a,gy+.2,h),iso(a,gy+.2+de,h),iso(b,gy+.2+de,h+28),iso(b,gy+.2,h+28)],i%2?ishade(col,.15):itint(col,.2),1.5)+pth([iso(b,gy+.2,h),iso(b,gy+.2+de,h),iso(b,gy+.2+de,h+28),iso(b,gy+.2,h+28)],'#bfe6ff',1.2); }
    s+=stack(gx+.35,gy+.5,h,70,'#9aa6b8','smoke'); top=[gx+ww*.62,gy+.2+de/2,h+28]; sg=[gx,gy+.2,ww,de,h]; }
  else if(sec==='วัสดุ'){ // เหมืองขั้นบันได
    for(let i=0;i<4;i++){ const o=.15+i*.28; s+=quad(gx+o,gy+o,w-2*o,dd-2*o,-i*10,mixC('#c9a27a','#6e4f36',i*.22),1.3); }
    s+='<path d="M'+iso(gx+1.1,gy+1.1,-30).map(f1).join(' ')+' L'+iso(gx+w,gy+.3,40).map(f1).join(' ')+'" stroke="#5c6b80" stroke-width="5"/>';
    [[.35,.3],[.8,.25]].forEach(([u,v])=>{ const p=iso(gx+u,gy+v); s+='<path d="M'+f1(p[0]-22)+' '+f1(p[1])+' Q'+f1(p[0])+' '+f1(p[1]-30)+' '+f1(p[0]+22)+' '+f1(p[1])+'Z" fill="#8a7a6a" stroke="'+K+'" stroke-width="1.5"/>'; });
    office(gx+w-.8,gy+dd-.7,.7,.6,30,col); }
  else if(sec==='สาธารณูปโภค'){ s+=solar(gx+.05,gy+.05,2,2)+turbine(gx+1.45,gy+.35,110)+turbine(gx+.4,gy+1.45,96); office(gx+1,gy+1.05,.75,.6,32,col); }
  else varied(gx,gy,w,dd,58+(hh%4)*16,col);
  if(!top){ top=[gx+w/2,gy+dd/2,58]; }
  if(!sg) sg=[gx,gy,w,dd,top[2]];
  return {s,top,sg,big}; }
/* ที่ดินว่างที่จองไว้ (ยังไม่เปิดบริษัท): ดินเปล่า + ป้ายปักชื่อหุ้น */
/* ตึกธรรมดาของเมือง (ยังไม่เปิดบริษัท): ไม่มีชื่อ ไม่มีของบนหลังคา หน้าตาตามแต่ละเมือง */
function bands(gx,gy,w,d,h,n,col,z0){ z0=z0||0; let s=''; for(let k=1;k<=n;k++){ const za=z0+k*h/(n+1)-5, zb=za+9;
  s+=pth([iso(gx+.1,gy+d,za),iso(gx+w-.1,gy+d,za),iso(gx+w-.1,gy+d,zb),iso(gx+.1,gy+d,zb)],col,0)+pth([iso(gx+w,gy+.1,za),iso(gx+w,gy+d-.1,za),iso(gx+w,gy+d-.1,zb),iso(gx+w,gy+.1,zb)],ishade(col,.2),0); } return s; }
/* ที่ดินของบริษัทที่ยังไม่โผล่ (ไม่ใช่ S+ / ไม่ได้ติดดาว / ไม่ได้ถือ): สวน สนามกีฬา ลานจอดรถ ฯลฯ แบบเมืองอเมริกา */
function hqLot(d,c,N){ const sd=hqSeed(d.t), R=(k,n)=>((sd>>>k)%n), city=c.city, gx=c.gx+.15, gy=c.gy+.15, w=c.W-.3, dd=c.D-.3, cx=c.gx+c.W/2, cy=c.gy+c.D/2;
  const grass=N?'#3f7d4f':'#86d06f', grassD=N?'#356c43':'#74c25e', sand=N?'#8f7f5c':'#e8cf96', ln='#ffffff';
  const line=(a,b,st,col)=>'<path d="M'+iso(...a).map(f1).join(' ')+' L'+iso(...b).map(f1).join(' ')+'" stroke="'+(col||ln)+'" stroke-width="'+(st||2)+'" fill="none" opacity=".9"/>';
  if(city==='ks') return R(3,3)?field(gx+.1,gy+.1,w-.2,dd-.2,N,[N?'#8a8a3a':'#e6c74a',N?'#5f7a3a':'#9fd36a',N?'#7a6a3a':'#d9b56a'][R(5,3)]):quad(gx,gy,w,dd,0,grass,0)+tree(cx,cy,.7,N);
  if(city==='az'){ let s=quad(gx,gy,w,dd,0,sand,0)+cactus(gx+.5+R(4,3)*.3,gy+.6); if(R(7,2)) s+=cactus(gx+w-.5,gy+dd-.5); return s; }
  const palm=city==='la'||city==='mia'||city==='lv'||city==='sf'?'palm':'round', k=R(9,8);
  if(k===0){ let s=quad(gx,gy,w,dd,0,grass,0)+line([gx+.2,cy],[gx+w-.2,cy],6,sand); s+=tree(gx+.45,gy+.45,.6,N,palm)+tree(gx+w-.45,gy+.5,.55,N)+tree(gx+.5,gy+dd-.4,.6,N)+tree(gx+w-.5,gy+dd-.45,.65,N,palm); return s; }   // สวนเล็ก
  if(k===1){ let s=quad(gx,gy,w,dd,0,grass,0); const m=.3; s+=pth([iso(cx,gy+m),iso(gx+w-m,cy),iso(cx,gy+dd-m),iso(gx+m,cy)],sand,0)+pth([iso(cx,gy+m+.35),iso(gx+w-m-.35,cy),iso(cx,gy+dd-m-.35),iso(gx+m+.35,cy)],grassD,0); [[cx,gy+m],[gx+w-m,cy],[gx+m,cy]].forEach(q=>{ s+=quad(q[0]-.06,q[1]-.06,.12,.12,0,'#fff',0); }); return s; }   // สนามเบสบอล
  if(k===2){ let s=quad(gx,gy,w,dd,0,grass,0)+quad(gx+.25,gy+.3,w-.5,dd-.6,0,N?'#7a5a48':'#d98b5f',1.2); s+=line([gx+.25,cy],[gx+w-.25,cy])+line([gx+.25,gy+.3],[gx+w-.25,gy+.3])+line([gx+.25,gy+dd-.3],[gx+w-.25,gy+dd-.3]); const p=iso(gx+.35,cy,0); s+='<path d="M'+f1(p[0])+' '+f1(p[1])+' v-34" stroke="#5c6474" stroke-width="3"/><rect x="'+f1(p[0]-2)+'" y="'+f1(p[1]-44)+'" width="14" height="10" fill="#fff" stroke="#5c6474" stroke-width="1.5"/>'; return s; }   // สนามบาส
  if(k===3){ let s=quad(gx,gy,w,dd,0,'#8f97a6',0); for(let i=1;i<5;i++){ const a2=gx+i*w/5; s+=line([a2,gy+.15],[a2,gy+dd*.38])+line([a2,gy+dd*.62],[a2,gy+dd-.15]); } return s+tree(gx+.2,gy+.2,.45,N); }   // ลานจอดรถ
  if(k===4){ const p=iso(cx,cy); return quad(gx,gy,w,dd,0,grass,0)+'<ellipse cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" rx="42" ry="21" fill="'+(N?'#2a5c86':'#7fd3ff')+'" stroke="#5b9fc4" stroke-width="2"/>'+tree(gx+.3,gy+.35,.55,N)+tree(gx+w-.3,gy+dd-.3,.6,N,palm)+tree(gx+w-.35,gy+.35,.5,N); }   // บ่อน้ำ
  if(k===5){ let s=quad(gx,gy,w,dd,0,grass,0)+quad(gx+.3,gy+.3,.8,.8,0,sand,1); const p=iso(gx+1.4,gy+.7,0); s+='<path d="M'+f1(p[0]-14)+' '+f1(p[1])+' v-26 h10 l20 26" stroke="#e85d75" stroke-width="4" fill="none" stroke-linejoin="round"/>'+'<path d="M'+f1(p[0]+20)+' '+f1(p[1]+14)+' v-30 h22 v30 M'+f1(p[0]+26)+' '+f1(p[1]-16)+' v18 M'+f1(p[0]+36)+' '+f1(p[1]-16)+' v18" stroke="#3d7ad6" stroke-width="3" fill="none"/>'; return s+tree(gx+w-.4,gy+dd-.4,.6,N); }   // สนามเด็กเล่น
  if(k===6){ let s=quad(gx,gy,w,dd,0,N?'#6b5a44':'#b9926a',0); for(let i=0;i<3;i++) for(let j=0;j<2;j++) s+=quad(gx+.2+i*(w-.4)/3,gy+.2+j*(dd-.4)/2,(w-.4)/3-.12,(dd-.4)/2-.12,0,[N?'#3c6a3c':'#6fbf5a',N?'#5a6a2f':'#a8c95a',N?'#4a7a4a':'#8fd16a'][(i+j)%3],0); return s; }   // สวนผักชุมชน
  return quad(gx,gy,w,dd,0,(sd&1)?grass:grassD,0)+(R(12,2)?tree(gx+.6+R(14,3)*.3,gy+.7,.55,N,palm):'');   // ที่ว่างหญ้าโล่ง
}
/* บล็อกว่างทั้งบล็อก (4x4) */
function blockLot(id,x0,y0,N,r,ind){ const grass=N?'#3f7d4f':'#86d06f', sand=N?'#8f7f5c':'#e8cf96', g=x0+.18, h=y0+.18, W=3.64, cx=x0+2, cy=y0+2, ln='#ffffff', palm=id==='la'||id==='lv'||id==='sf';
  const line=(a,b,st,col)=>'<path d="M'+iso(...a).map(f1).join(' ')+' L'+iso(...b).map(f1).join(' ')+'" stroke="'+(col||ln)+'" stroke-width="'+(st||2)+'" fill="none" opacity=".9"/>';
  const trees=n=>{ let s=''; const pts=[]; for(let i=0;i<n;i++){ const p=[g+.4+r()*(W-.8),h+.4+r()*(W-.8)]; pts.push(p); } pts.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(p=>{ s+=tree(p[0],p[1],.55+r()*.35,N,palm&&r()<.6?'palm':'round'); }); return s; };
  if(id==='ks') return field(g+.1,h+.1,W-.2,W-.2,N,[N?'#8a8a3a':'#e6c74a',N?'#5f7a3a':'#9fd36a',N?'#7a6a3a':'#d9b56a'][Math.floor(r()*3)]);
  if(id==='az'){ let s=''; for(let i=0;i<3;i++) s+=cactus(g+.5+r()*(W-1),h+.5+r()*(W-1)); return s; }
  if(ind){ const q=r(); if(q<.55) return quad(g+.3,h+.3,W-.6,W-.6,0,N?'#4f6a45':'#a9c98a',0)+trees(1+Math.floor(r()*3)); if(q<.68) return cyl(g+1.2,h+1.4,.45,30,'#e8ecf2')+cyl(g+2.4,h+2.4,.45,30,'#dde3ea'); return quad(g+.4,h+.4,W-.8,W-.8,0,N?'#6b6253':'#cbbf9f',0); }
  const dense=id==='nyc'||id==='chi'||id==='bos'||id==='sf', k=r();
  if(k<.08){ let s=quad(g+.1,h+.1,W-.2,W-.2,0,'#8f97a6',0); for(let i=1;i<8;i++){ const a=g+.1+i*(W-.2)/8; s+=line([a,h+.3],[a,h+1.4])+line([a,h+W-1.4],[a,h+W-.3]); } return s+tree(g+.2,h+W/2,.5,N)+tree(g+W-.2,h+W/2,.5,N); }   // ลานจอดรถใหญ่
  if(k<.22&&!dense){ let s=''; const m=.5; s+=pth([iso(cx,h+m),iso(g+W-m,cy),iso(cx,h+W-m),iso(g+m,cy)],sand,0)+pth([iso(cx,h+m+.7),iso(g+W-m-.7,cy),iso(cx,h+W-m-.7),iso(g+m+.7,cy)],N?'#356c43':'#74c25e',0); [[cx,h+m],[g+W-m,cy],[g+m,cy],[cx,h+W-m]].forEach(q=>{ s+=quad(q[0]-.08,q[1]-.08,.16,.16,0,'#fff',0); }); return s+tree(g+.3,h+.3,.6,N)+tree(g+W-.3,h+W-.3,.6,N); }   // สนามเบสบอล
  if(k<.38){ const p=iso(cx+.3,cy+.2); let s=line([g+.2,h+.2],[g+W-.2,h+W-.2],7,sand)+line([g+W-.2,h+.2],[g+.2,h+W-.2],7,sand)+'<ellipse cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" rx="70" ry="34" fill="'+(N?'#2a5c86':'#7fd3ff')+'" stroke="#5b9fc4" stroke-width="2"/>'; return s+trees(7); }   // สวนสาธารณะใหญ่
  return trees(2+Math.floor(r()*4));   // ที่ดินหญ้าโล่ง มีต้นไม้กระจาย
}
function hqClosed(d,c,N){ const sd=hqSeed(d.t), R=(k,n)=>((sd>>>k)%n), city=c.city, win=N?'#ffe08a':'#bfe6ff', pick=(a,k)=>a[R(k||3,a.length)];
  const cx=c.gx+c.W/2, cy=c.gy+c.D/2;
  // ~1 ใน 7: ที่โล่ง (ลาน/ลานจอดรถ/สวน)
  const open=R(20,7);
  if(open===0&&city!=='ks'&&city!=='az'){ const k=R(23,3), gx=c.gx+.2, gy=c.gy+.2, w=c.W-.4, dd=c.D-.4;
    if(k===0){ const p=iso(cx,cy); return quad(gx,gy,w,dd,0,N?'#8f8a7c':'#e6dccb',0)+'<ellipse cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" rx="40" ry="20" fill="'+(N?'#2a5c86':'#7fd3ff')+'" stroke="'+K+'" stroke-width="1.5"/>'+tree(gx+.3,gy+.3,.55,N)+tree(gx+w-.3,gy+dd-.3,.55,N); }
    if(k===1){ let s=quad(gx,gy,w,dd,0,'#8f97a6',0); for(let i=1;i<5;i++){ const a2=gx+i*w/5; s+='<path d="M'+iso(a2,gy+.2).map(f1).join(' ')+' L'+iso(a2,gy+dd*.4).map(f1).join(' ')+'M'+iso(a2,gy+dd*.6).map(f1).join(' ')+' L'+iso(a2,gy+dd-.2).map(f1).join(' ')+'" stroke="#fff" stroke-width="2"/>'; } return s; }
    return quad(gx,gy,w,dd,0,N?'#3f7d4f':'#7cd06a',0)+tree(gx+.4,gy+.5,.7,N)+tree(gx+w-.5,gy+.6,.6,N)+tree(gx+.7,gy+dd-.4,.65,N,'palm'); }
  if(city==='ks') return R(5,2)?ihouse(c.gx+.4,c.gy+.4,1.1+R(8,3)*.15,1+R(9,3)*.12,N,win,()=>((sd>>>11)%100)/100)+tree(c.gx+1.7,c.gy+1.7,.6,N):field(c.gx+.2,c.gy+.2,1.6,1.6,N,pick(N?['#8a8a3a','#5f7a3a']:['#e6c74a','#9fd36a','#d9b56a']))+(R(7,2)?silo(c.gx+1.5,c.gy+.5):'');
  if(city==='az'){ const col=pick(['#e3b98a','#d9a36f','#eccaa0','#c98f5c']); const w=.9+R(6,4)*.2, dd=.8+R(9,4)*.2; return box3(c.gx+.3,c.gy+.4,w,dd,22+R(11,3)*8,col)+bands(c.gx+.3,c.gy+.4,w,dd,26,1,'#7a5a3a')+cactus(c.gx+1.6,c.gy+1.5); }
  // ขนาดฐานต่างกัน + ตำแหน่งเยื้อง
  const ww=c.W-.6-R(6,3)*.25, de=c.D-.6-R(8,3)*.25, x=c.gx+.3+R(10,2)*.2, y=c.gy+.3+R(12,2)*.2;
  const PAL={nyc:['#c8ced8','#d9c9a8','#a9bcd3','#b9b3c9','#e4dccb','#9fb0c4','#c9a48a','#8fa3b8','#dcd3c2'],bos:['#b5523b','#a8573f','#c96f4a','#9a4a36','#d9c9a8','#c8ced8'],lv:['#ffe2c4','#f7d0e4','#d4e9ff','#fff1c9','#e5d4ff','#ffd2a8'],chi:['#a9b4c4','#c9b8a0','#9fb0c4','#b8a48a','#c8ced8'],hou:['#c8b89a','#b9c1cc','#d6c7a8','#a9b4c4']};
  const col=pick(PAL[city]||['#f4f6fb','#e6f4ff','#fde6ef','#fff1d6','#e7f7ec','#e8e0ff','#ffe9d6']), acc=pick(['#8a919c','#5c6474','#b08968','#6b7a99','#a3acba','#7a8a6a'],15);
  const HB={nyc:[90,240],bos:[50,100],lv:[70,160],chi:[40,190],hou:[30,110]}[city]||[30,90];
  let H=HB[0]+((sd>>>17)%100)/100*(HB[1]-HB[0]);
  if((city==='chi'||city==='hou')&&R(5,2)){ const h=28+R(14,3)*6; return box3(c.gx+.25,c.gy+.35,c.W-.5,c.D-.7,h,pick(['#c8b89a','#b9c1cc','#d6c7a8']))+bands(c.gx+.25,c.gy+.35,c.W-.5,c.D-.7,h,1,'#8a919c')+(city==='hou'&&R(16,2)?cyl(c.gx+c.W-.6,c.gy+.6,.32,34,'#e8ecf2'):''); }
  if(!PAL[city]&&R(5,3)===0) return ihouse(c.gx+.4,c.gy+.4,1.2,1.1,N,win,()=>((sd>>>11)%100)/100)+tree(c.gx+1.7,c.gy+1.7,.65,N,city==='sf'?'round':'palm');
  const f=R(25,7), nb=h=>Math.max(1,Math.round(h/19)); let s='', top=H, tx=x+ww/2, ty=y+de/2;
  if(f===1){ s+=box3(x,y,ww,de,22,ishade(col,.08))+bands(x,y,ww,de,22,1,win); const a2=x+ww*.2, b2=y+de*.2; s+=box3(a2,b2,ww*.6,de*.6,H,col,22,itint(col,.3))+bands(a2,b2,ww*.6,de*.6,H,nb(H),win,22); top=H+22; }
  else if(f===2){ const t=ww*.42, h2=H*.75; s+=box3(x,y,t,de,H,col,0,itint(col,.3))+bands(x,y,t,de,H,nb(H),win)+box3(x+ww-t,y,t,de,h2,mixC(col,acc,.2),0,itint(col,.3))+bands(x+ww-t,y,t,de,h2,nb(h2),win); tx=x+t/2; }
  else if(f===3){ let z=0,X=x,Y=y,W2=ww,D2=de; for(let k=0;k<3;k++){ const h=H*.4; s+=box3(X,Y,W2,D2,h,k%2?mixC(col,acc,.15):col,z,itint(col,.3))+bands(X,Y,W2,D2,h,nb(h),win,z); z+=h; X+=W2*.14; Y+=D2*.14; W2*=.72; D2*=.72; } top=z; }
  else if(f===4){ const r=Math.min(ww,de)*.45, p=iso(tx,ty); s+=cyl(tx,ty,r,H,col); for(let k=1;k<nb(H);k++){ const yy=f1(p[1]-k*19); s+='<path d="M'+f1(p[0]-r*90)+' '+yy+' A'+f1(r*90)+' '+f1(r*45)+' 0 0 0 '+f1(p[0]+r*90)+' '+yy+'" stroke="'+win+'" stroke-width="5" fill="none"/>'; } }
  else if(f===5){ const h2=H*.55; s+=box3(x,y,ww*.5,de,H,col,0,itint(col,.3))+bands(x,y,ww*.5,de,H,nb(H),win)+box3(x+ww*.5,y+de*.4,ww*.5,de*.6,h2,mixC(col,acc,.2),0,itint(col,.3))+bands(x+ww*.5,y+de*.4,ww*.5,de*.6,h2,nb(h2),win); tx=x+ww*.25; }
  else if(f===6){ s+=box3(x,y,ww,de,H,col,0,itint(col,.3))+bands(x,y,ww,de,H,nb(H),win)+gable(x-.05,y-.05,ww+.1,de+.1,H,22+R(27,3)*8,pick(['#5c4a44','#7a3b2a','#4b5568','#6b7a99'],27)); top=H+20; }
  else { s+=box3(x,y,ww,de,H,col,0,itint(col,.3))+bands(x,y,ww,de,H,nb(H),win); }
  // ของบนดาดฟ้า
  const rd=R(28,4), q=iso(tx,ty,top), X0=f1(q[0]), Y0=f1(q[1]);
  if(f!==4&&f!==6){ if(rd===0&&(city==='nyc'||city==='chi'||city==='bos')) s+=cyl(tx+.15,ty-.1,.16,22,'#9a6b43',top)+'<path d="M'+f1(q[0]-6)+' '+f1(q[1]+8)+' v12 M'+f1(q[0]+10)+' '+f1(q[1]+4)+' v12" stroke="'+K+'" stroke-width="2"/>';
    else if(rd===1) s+=box3(tx-.25,ty-.2,.3,.25,10,'#c8d0dc',top)+box3(tx+.1,ty+.05,.25,.2,8,'#b9c1cc',top);
    else if(rd===2) s+='<path d="M'+X0+' '+Y0+' v-'+(30+R(30,3)*15)+'" stroke="'+K+'" stroke-width="3"/>'; }
  return s; }
function hqSVG(d,c,win,fav){ const p=(typeof personaOf==='function')?personaOf(d):null, B=hqBody(d,c,win), big=B.big||(['พลังงาน','วัสดุ','สาธารณูปโภค'].includes(d.sec)?72:92);
  const flag=fav?(()=>{ const q=iso(B.sg[0]+.15,B.sg[1]+.15,B.top[2]); return '<path d="M'+f1(q[0])+' '+f1(q[1])+' v-86" stroke="'+K+'" stroke-width="4"/><path class="wave" d="M'+f1(q[0])+' '+f1(q[1]-86)+' h50 l-10 16 l10 16 h-50Z" fill="#ffd23f" stroke="'+K+'" stroke-width="2.5"/><text x="'+f1(q[0]+20)+'" y="'+f1(q[1]-62)+'" text-anchor="middle" font-size="20">⭐</text>'; })():'';
  const ch=d.chg; let mood='';
  if(ch!=null&&ch>=3){ const a=iso(B.sg[0],B.sg[1]+B.sg[3],B.sg[4]+4), b=iso(B.sg[0]+B.sg[2],B.sg[1]+B.sg[3],B.sg[4]+4), m=[(a[0]+b[0])/2,(a[1]+b[1])/2+22]; mood+='<path d="M'+f1(a[0])+' '+f1(a[1])+' Q'+f1(m[0])+' '+f1(m[1])+' '+f1(b[0])+' '+f1(b[1])+'" stroke="'+K+'" stroke-width="1.5" fill="none"/>'+Array.from({length:7},(_,i)=>{ const t=(i+.5)/7, x=(1-t)*(1-t)*a[0]+2*t*(1-t)*m[0]+t*t*b[0], y=(1-t)*(1-t)*a[1]+2*t*(1-t)*m[1]+t*t*b[1]; return '<path d="M'+f1(x-6)+' '+f1(y)+' h12 l-6 12z" fill="'+['#ff5c7a','#ffd23f','#5fa2f5','#3fd07a'][i%4]+'" stroke="'+K+'" stroke-width="1"/>'; }).join(''); }
  const dim=ch!=null&&ch<=-3;
  return (dim?'<g style="filter:brightness(.72) saturate(.55)">':'')+B.s+(dim?'</g>':'')+mood+flag+wallSign(B.sg[0],B.sg[1],B.sg[2],B.sg[3],Math.max(18,B.sg[4]-6),d.t,'#fff',K,20)+roofProp(B.top[0],B.top[1],B.top[2],big,p&&p.svg?p.svg:ICON.chart); }
/* ช่องว่างในเขตอุตสาหกรรม: ของประกอบฉากตามเขต */
function districtFill(key,c,N,win,r){ const gx=c.gx+.3, gy=c.gy+.3;
  if(key==='oil') return cyl(gx+.6,gy+.6,.5,46,'#e8ecf2')+cyl(gx+1.5,gy+1.4,.45,40,'#dfe4ec')+stack(gx+1.6,gy+.4,0,100,'#c8d0dc','fire');
  if(key==='fac') return box3(gx,gy+.4,1.4,1,36,'#c8b89a')+stack(gx+1.7,gy+.6,0,90,'#9aa6b8','smoke')+[0,1,2].map(i=>box3(gx+.1+i*.5,gy+1.6,.4,.25,18,['#e2553f','#5fa2f5','#3fa34d'][i])).join('');
  if(key==='mine'){ let s=''; for(let i=0;i<3;i++){ const o=.2+i*.3; s+=quad(gx+o,gy+o,1.4-o,1.4-o,-i*9,mixC('#c9a27a','#6e4f36',i*.25),1.2); } return s+'<path d="M'+f1(iso(gx+1.6,gy+1.6)[0]-30)+' '+f1(iso(gx+1.6,gy+1.6)[1])+' q30 -40 60 0Z" fill="#8a7a6a" stroke="'+K+'" stroke-width="1.5"/>'; }
  if(key==='power') return solar(gx,gy,3,2)+turbine(gx+1.2,gy+1.5,100);
  return ihouse(c.gx+.35,c.gy+.4,1.2,1.1,N,win,r)+tree(c.gx+1.7,c.gy+1.7,.9,N); }
/* ---------- รถบนถนน (ภาพเล็ก 2 ทิศ) ---------- */
function carSVG(axis,col,kind){ const li=(a,b,z)=>[(a-b)*64,(a+b)*32-(z||0)], P=pts=>pts.map(p=>f1(p[0])+' '+f1(p[1])).join('L');
  const L=kind==='truck'?.95:.6, W=.32, H=kind==='truck'?20:13; const [w,d]=axis==='x'?[L,W]:[W,L]; const x0=-w/2, y0=-d/2;
  const bx=(x,y,ww,dd,z0,h,c)=>'<path d="M'+P([li(x,y+dd,z0),li(x+ww,y+dd,z0),li(x+ww,y+dd,z0+h),li(x,y+dd,z0+h)])+'Z" fill="'+c+'" stroke="'+K+'" stroke-width="1.5"/><path d="M'+P([li(x+ww,y,z0),li(x+ww,y+dd,z0),li(x+ww,y+dd,z0+h),li(x+ww,y,z0+h)])+'Z" fill="'+ishade(c,.25)+'" stroke="'+K+'" stroke-width="1.5"/><path d="M'+P([li(x,y,z0+h),li(x+ww,y,z0+h),li(x+ww,y+dd,z0+h),li(x,y+dd,z0+h)])+'Z" fill="'+itint(c,.25)+'" stroke="'+K+'" stroke-width="1.5"/>';
  let s='<ellipse cx="0" cy="4" rx="'+(kind==='truck'?40:28)+'" ry="10" fill="#000" opacity=".18"/>'+bx(x0,y0,w,d,3,H,col);
  if(kind==='tanker'){ const cw=axis==='x'?[x0+w*.35,y0,w*.62,d]:[x0,y0+d*.35,w,d*.62]; s+=bx(cw[0],cw[1],cw[2],cw[3],3+H,12,'#e8ecf2'); }
  else if(kind==='truck'){ const cw=axis==='x'?[x0+w*.3,y0,w*.7,d]:[x0,y0+d*.3,w,d*.7]; s+=bx(cw[0],cw[1],cw[2],cw[3],3+H,16,'#f4f6fb'); }
  else { const cw=axis==='x'?[x0+w*.25,y0+.03,w*.5,d-.06]:[x0+.03,y0+d*.25,w-.06,d*.5]; s+=bx(cw[0],cw[1],cw[2],cw[3],3+H,10,'#bfe6ff'); }
  return '<svg viewBox="-70 -60 140 100" width="140" height="100" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>'; }
const city_tree=id=>['mia','la','lv','az','hou'].includes(id)?'palm':'round';
function placeSVG(k,N,win,r){ const P=PLACES[k], c=P.c; let s='';
  const B=(i,h,col)=>({gx:c.gx+i,gy:c.gy+i,w:c.W-2*i,d:c.D-2*i,h,col});
  if(k==='exchange'){ const b=B(.25,92,'#f4f6fb'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col,0,'#e8eef5');
    for(let i=0;i<6;i++){ const u=b.gx+.25+i*(b.w-.5)/5; s+=pth([iso(u-.07,b.gy+b.d,8),iso(u+.07,b.gy+b.d,8),iso(u+.07,b.gy+b.d,b.h-14),iso(u-.07,b.gy+b.d,b.h-14)],'#dfe6ef',1.2); }
    for(let i=0;i<8;i++){ const u=b.gy+.3+i*(b.d-.6)/7; s+=pth([iso(b.gx+b.w,u-.07,8),iso(b.gx+b.w,u+.07,8),iso(b.gx+b.w,u+.07,b.h-14),iso(b.gx+b.w,u-.07,b.h-14)],'#cfd7e3',1.2); }
    s+=gable(b.gx-.1,b.gy-.1,b.w+.2,b.d+.2,b.h,34,'#e8eef5')+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h+20,130,ICON.chart); }
  else if(k==='bank'){ const b=B(.3,70,'#ffe7a3'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col)+wins(b.gx,b.gy,b.w,b.d,0,b.h,'L',2,3,'#fff7d6')+wins(b.gx,b.gy,b.w,b.d,0,b.h,'R',2,3,'#fff7d6')+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h,120,ICON.pig); }
  else if(k==='fed'){ const b=B(.3,64,'#d9dee8'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col)+wins(b.gx,b.gy,b.w,b.d,0,b.h,'L',2,7,'#eef2f8')+wins(b.gx,b.gy,b.w,b.d,0,b.h,'R',2,3,'#eef2f8');
    const p=iso(b.gx+b.w/2,b.gy+b.d/2,b.h); s+='<path d="M'+f1(p[0]-70)+' '+f1(p[1])+' A70 62 0 0 1 '+f1(p[0]+70)+' '+f1(p[1])+'Z" fill="#a3acba" stroke="'+K+'" stroke-width="2"/><path d="M'+f1(p[0]-40)+' '+f1(p[1]-40)+' Q'+f1(p[0])+' '+f1(p[1]-75)+' '+f1(p[0]+40)+' '+f1(p[1]-40)+'" stroke="#c8d0dc" stroke-width="5" fill="none"/>'+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h+58,70,ICON.eagle); }
  else if(k==='hospital'){ const b=B(.3,110,'#ffffff'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col,0,'#eef3f8')+wins(b.gx,b.gy,b.w,b.d,0,b.h,'L',4,3,'#bfe6ff')+wins(b.gx,b.gy,b.w,b.d,0,b.h,'R',4,6,'#bfe6ff')+box3(b.gx+.3,b.gy+b.d-.05,b.w-.6,.05,8,'#e2455f',b.h-4)+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h,110,ICON.cross); }
  else if(k==='gym'){ const b=B(.3,62,'#ff8fbd'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col)+wins(b.gx,b.gy,b.w,b.d,0,b.h,'L',1,2,'#cfeaff')+wins(b.gx,b.gy,b.w,b.d,0,b.h,'R',1,2,'#cfeaff')+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h,120,ICON.dumbbell); }
  else if(k==='news'){ const b=B(.3,56,'#ffb37a'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col)+wins(b.gx,b.gy,b.w,b.d,0,b.h,'L',2,6,'#bfe6ff')+wins(b.gx,b.gy,b.w,b.d,0,b.h,'R',2,3,'#bfe6ff')+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h,130,ICON.tv); }
  else if(k==='univ'){ const b=B(.3,70,'#d9895f'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col)+wins(b.gx,b.gy,b.w,b.d,0,b.h,'L',2,7,'#fff4d6')+wins(b.gx,b.gy,b.w,b.d,0,b.h,'R',2,3,'#fff4d6')+gable(b.gx-.1,b.gy-.1,b.w+.2,b.d+.2,b.h,30,'#7a3b2a')+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h+30,120,ICON.cap); }
  else if(k==='office'){ [[.3,.4,1.4,1.2,190,'#8fb3d9'],[1.9,.3,1.3,1.4,240,'#a9c4e3'],[2.9,2.0,0.9,0.9,130,'#7fa3cc']].forEach(([x,y,w,d,h,col])=>{ s+=box3(c.gx+x,c.gy+y,w,d,h,col)+wins(c.gx+x,c.gy+y,w,d,0,h,'L',Math.round(h/24),3,win)+wins(c.gx+x,c.gy+y,w,d,0,h,'R',Math.round(h/24),3,win); }); }
  else if(k==='party'){ const b=B(.4,30,'#ffd23f'); s+=box3(b.gx,b.gy+2.2,b.w,b.d-2.2,b.h,'#c27df0');
    const p=iso(c.gx+1,c.gy+1.6,0), x=f1(p[0]), y=f1(p[1]);
    s+='<path d="M'+(x-50)+' '+y+' L'+x+' '+(y-150)+' L'+(+x+50)+' '+y+'" stroke="#5c6b80" stroke-width="8" fill="none"/><g transform="translate('+x+' '+(y-150)+')"><g class="wheel" style="transform-box:fill-box;transform-origin:center;animation:spin 22s linear infinite"><circle r="120" fill="none" stroke="#ff5c7a" stroke-width="7"/><circle r="104" fill="none" stroke="#ff8fbd" stroke-width="2"/>'
      +Array.from({length:10},(_,i)=>{ const a=i/10*Math.PI*2; return '<path d="M0 0 L'+f1(Math.cos(a)*120)+' '+f1(Math.sin(a)*120)+'" stroke="#ff8fbd" stroke-width="2.5"/><rect x="'+f1(Math.cos(a)*120-15)+'" y="'+f1(Math.sin(a)*120-11)+'" width="30" height="22" rx="6" fill="'+['#ffd23f','#5fa2f5','#3fd07a','#c27df0','#ff7a3d'][i%5]+'" stroke="'+K+'" stroke-width="2"/>'; }).join('')+'</g><circle r="12" fill="'+K+'"/></g>'; }
  else if(k==='park'){ s+=quad(c.gx+.2,c.gy+.2,c.W-.4,c.D-.4,0,N?'#3f7d4f':'#7cd06a',0);
    s+=pth([iso(c.gx+.2,c.gy+c.D/2-.25),iso(c.gx+c.W-.2,c.gy+c.D/2-.25),iso(c.gx+c.W-.2,c.gy+c.D/2+.25),iso(c.gx+.2,c.gy+c.D/2+.25)],'#eadcbf',0)
     +pth([iso(c.gx+c.W/2-.25,c.gy+.2),iso(c.gx+c.W/2+.25,c.gy+.2),iso(c.gx+c.W/2+.25,c.gy+c.D-.2),iso(c.gx+c.W/2-.25,c.gy+c.D-.2)],'#eadcbf',0);
    const m=iso(c.gx+c.W/2,c.gy+c.D/2); s+='<ellipse cx="'+f1(m[0])+'" cy="'+f1(m[1])+'" rx="150" ry="75" fill="#eadcbf"/><ellipse cx="'+f1(m[0])+'" cy="'+f1(m[1])+'" rx="120" ry="60" fill="'+(N?'#2a5c86':'#6ec6f0')+'" stroke="'+K+'" stroke-width="2"/><ellipse cx="'+f1(m[0]-20)+'" cy="'+f1(m[1]-8)+'" rx="50" ry="14" fill="#bfe9ff" opacity=".6"/>'
      +'<ellipse cx="'+f1(m[0])+'" cy="'+f1(m[1])+'" rx="34" ry="16" fill="#c8d3df" stroke="'+K+'" stroke-width="2"/><rect x="'+f1(m[0]-6)+'" y="'+f1(m[1]-40)+'" width="12" height="40" fill="#a3acba" stroke="'+K+'" stroke-width="1.5"/><circle class="flt" cx="'+f1(m[0])+'" cy="'+f1(m[1]-50)+'" r="10" fill="#8fd3ff" opacity=".85"/>'; }
  else if(k==='loan'){ const b=B(.35,40,'#f2e6c9'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col)+pth([iso(b.gx+.15,b.gy+b.d,6),iso(b.gx+b.w-.15,b.gy+b.d,6),iso(b.gx+b.w-.15,b.gy+b.d,26),iso(b.gx+.15,b.gy+b.d,26)],'#bfe6ff',1.5)+wallSign(b.gx,b.gy,b.w,b.d,b.h-4,'LOAN $','#2f6b2f','#fff',15)+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h,100,ICON.moneybag); }
  else if(k==='tutor'){ const b=B(.35,52,'#ffe9a8'); s+=box3(b.gx,b.gy,b.w,b.d,b.h,b.col)+wins(b.gx,b.gy,b.w,b.d,0,b.h,'L',2,3,'#bfe6ff')+wins(b.gx,b.gy,b.w,b.d,0,b.h,'R',2,3,'#bfe6ff')+roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h,100,ICON.book); }
  else if(k==='icecream'){ const b=B(.45,30,'#fde6ef'); s+=quad(c.gx+.1,c.gy+.1,c.W-.2,c.D-.2,0,'#f3d99b',0)+box3(b.gx,b.gy,b.w,b.d,b.h,b.col);
    for(let i=0;i<5;i++){ const a2=b.gx+i*b.w/5, b2=a2+b.w/5; s+=pth([iso(a2,b.gy+b.d,b.h-4),iso(b2,b.gy+b.d,b.h-4),iso(b2,b.gy+b.d+.3,b.h-12),iso(a2,b.gy+b.d+.3,b.h-12)],i%2?'#fff':'#ff8fbd',1.2); }
    s+=roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h,120,ICON.cone)+tree(c.gx+.3,c.gy+c.D-.3,.7,N,'palm'); }
  else if(P.local){ const emo=e=>'<text x="16" y="27" font-size="25" text-anchor="middle">'+e+'</text>', T=P.local;
    const col={cafe:'#f6d7b0',fun:'#c9a7ff',clinic:'#ffffff',lib:'#d9b38c',branch:'#ffe7a3'}[T], h={cafe:32,fun:46,clinic:48,lib:44,branch:52}[T], b=B(.4,h,col);
    s+=quad(c.gx+.1,c.gy+.1,c.W-.2,c.D-.2,0,N?'#5b6170':'#d8dde6',0)+box3(b.gx,b.gy,b.w,b.d,b.h,col,0,T==='clinic'?'#eef3f8':null);
    if(T==='cafe'||T==='fun') for(let i=0;i<4;i++){ const a2=b.gx+i*b.w/4, b2=a2+b.w/4; s+=pth([iso(a2,b.gy+b.d,b.h-4),iso(b2,b.gy+b.d,b.h-4),iso(b2,b.gy+b.d+.3,b.h-12),iso(a2,b.gy+b.d+.3,b.h-12)],i%2?'#fff':(T==='cafe'?'#3fa34d':'#ff5c7a'),1.2); }
    else s+=wins(b.gx,b.gy,b.w,b.d,0,b.h,'L',2,2,win)+wins(b.gx,b.gy,b.w,b.d,0,b.h,'R',2,2,win);
    if(T==='clinic') s+=box3(b.gx+.2,b.gy+b.d-.05,b.w-.4,.05,6,'#e2455f',b.h-4);
    if(T==='lib') s+=gable(b.gx-.1,b.gy-.1,b.w+.2,b.d+.2,b.h,22,'#7a3b2a');
    if(T==='cafe') s+=tree(c.gx+c.W-.35,c.gy+.35,.45,N,city_tree(P.city));
    s+=roofProp(b.gx+b.w/2,b.gy+b.d/2,b.h+(T==='lib'?22:0),70,emo(P.e)); }
  else if(k==='home'){ [[.4,.4],[2.4,.4],[.4,2.4],[2.4,2.4]].forEach(([x,y])=>{ s+=ihouse(c.gx+x,c.gy+y,1.3,1.2,N,win,r); }); }
  return s; }
/* ---------- ภูมิประเทศสหรัฐฯ (ย่อแบบการ์ตูน) ---------- */
const USA=[[1,3],[93,0],[104,0],[112,5],[120,7],[127,12],[132,18],[142,20],[154,8],[166,3],[180,6],[183,18],[179,30],[177,44],[176,58],[171,68],[163,75],[156,80],[150,84],[146,88],[141,94],[143,103],[138,113],[129,110],[123,101],[124,90],[112,88],[108,93],[96,92],[87,98],[85.6,107],[79,100],[68,93],[57,81],[43,83],[31.6,78],[24.4,77],[19,71],[13.6,67],[7,54],[3,40],[1.6,28]];
const pip=(p,poly)=>{ let c=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const a=poly[i],b=poly[j]; if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]) c=!c; } return c; };
const LAKES=[[114,7,9,3],[128,15,2.4,7],[137,15,3,5],[140,31,4.5,1.8]];
const inLake=p=>LAKES.some(([x,y,a,b])=>((p[0]-x)/a)**2+((p[1]-y)/b)**2<1.3);
const inCity=(p,m)=>Object.values(CITIES).some(C=>p[0]>C.ox-(m||1.5)&&p[0]<C.ox+C.bw*5+(m||1.5)&&p[1]>C.oy-(m||1.5)&&p[1]<C.oy+C.bh*5+(m||1.5));
const DESERT=[[19,60],[72,54],[76,88],[57,81],[43,83],[31.6,78],[24.4,77],[19,71]];
const PLAINS=[[70,6],[104,2],[112,28],[108,68],[96,88],[76,88],[72,54]];
const HWY=[['sf','la'],['sf','lv'],['la','lv'],['la','az'],['lv','ks'],['az','hou'],['ks','hou'],['ks','chi'],['chi','nyc'],['nyc','bos'],['nyc','dc'],['dc','mia'],['hou','mia']];
const hwyPts=(a,b)=>{ const A=CITIES[a].gate, B=CITIES[b].gate; return [A,[B[0],A[1]],B]; };
const mapPoly=(pts,fill,st)=>pth(pts.map(p=>iso(p[0],p[1])),fill,st);
function mountain(gx,gy,s,N){ const p=iso(gx,gy), x=f1(p[0]), y=f1(p[1]), h=90*s, w=80*s;
  return '<path d="M'+f1(x-w)+' '+y+' L'+x+' '+f1(y-h)+' L'+f1(+x+w)+' '+y+'Z" fill="'+(N?'#5d5a6e':'#8d8aa3')+'" stroke="'+K+'" stroke-width="2"/><path d="M'+x+' '+f1(y-h)+' L'+f1(+x+w)+' '+y+' L'+f1(+x+w*.2)+' '+y+'Z" fill="'+(N?'#4a475a':'#726f88')+'"/><path d="M'+f1(x-w*.3)+' '+f1(y-h*.7)+' L'+x+' '+f1(y-h)+' L'+f1(+x+w*.3)+' '+f1(y-h*.7)+' l-'+f1(w*.12)+' '+f1(h*.08)+' l-'+f1(w*.1)+' -'+f1(h*.06)+' l-'+f1(w*.1)+' '+f1(h*.07)+'Z" fill="#fff" stroke="'+K+'" stroke-width="1.5"/>'; }
function cactus(gx,gy){ const p=iso(gx,gy), x=f1(p[0]), y=f1(p[1]); return '<path d="M'+x+' '+y+' v-40 M'+x+' '+f1(y-24)+' h-12 v-12 M'+x+' '+f1(y-18)+' h11 v-14" stroke="#3f8f4a" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M'+x+' '+y+' v-40" stroke="#5fb35a" stroke-width="3" stroke-linecap="round"/>'; }
function pumpjack(gx,gy){ const p=iso(gx,gy), x=f1(p[0]), y=f1(p[1]); return '<path d="M'+f1(x-14)+' '+y+' L'+x+' '+f1(y-34)+' L'+f1(+x+14)+' '+y+'" stroke="#5c6b80" stroke-width="4" fill="none"/><g transform="translate('+x+' '+f1(y-34)+')"><g class="nod"><path d="M-34 0 H26" stroke="#ffb03a" stroke-width="7" stroke-linecap="round"/><path d="M-40 -8 q-8 8 0 18" stroke="#ffb03a" stroke-width="7" fill="none"/></g></g>'; }
function field(gx,gy,w,d,N,col){ let s=quad(gx,gy,w,d,0,col,1.2); for(let i=1;i<6;i++){ const a=gx+i*w/6; s+='<path d="M'+iso(a,gy).map(f1).join(' ')+' L'+iso(a,gy+d).map(f1).join(' ')+'" stroke="'+mixC(col,K,.18)+'" stroke-width="2"/>'; } return s; }
function silo(gx,gy){ return cyl(gx,gy,.3,70,'#c8d0dc')+'<path d="M'+iso(gx,gy,70).map((v,i)=>f1(v+(i?0:-27))).join(' ')+' q27 -26 54 0" fill="#9aa6b8" stroke="'+K+'" stroke-width="2"/>'; }
function districtFill2(key,c,N,win,r){ const gx=c.gx+.3, gy=c.gy+.3;
  if(key==='fin'||key==='res'||c.city==='nyc'){ const h=130+r()*110, col=['#9fc6e8','#c8d3df','#e8d9b8','#b9c7d9'][Math.floor(r()*4)]; return box3(gx+.2,gy+.2,c.W-1,c.D-1,h,col,0,itint(col,.4))+wins(gx+.2,gy+.2,c.W-1,c.D-1,0,h,'L',Math.round(h/18),3,win)+wins(gx+.2,gy+.2,c.W-1,c.D-1,0,h,'R',Math.round(h/18),3,win); }
  if(key==='farm') return field(c.gx+.2,c.gy+.2,1.6,1.6,N,N?'#8a8a3a':'#e6c74a')+silo(c.gx+1.5,c.gy+.6);
  if(key==='mia'||key==='comm'||key==='shop'||key==='med'||key==='tech') return ihouse(c.gx+.35,c.gy+.4,1.2,1.1,N,win,r)+tree(c.gx+1.7,c.gy+1.7,.9,N,'palm');
  return districtFill(key,c,N,win,r); }
let CITY_FAV=new Set();
/* ---------- สถานที่สำคัญของอเมริกา (วาดเองแบบการ์ตูน ไม่ใช้โลโก้/เครื่องหมายการค้า) ---------- */
const LANDMARKS={
 times:{n:'ไทม์สแควร์',e:'🌃',d:'ลานป้ายไฟกลางนิวยอร์ก ป้ายในเกมแสดงตัวเลขตลาดจริงจากข้อมูลรอบล่าสุด'},
 deco:{n:'ตึกระฟ้ายอดแหลม',e:'🏙️',d:'ตึกสูงสไตล์อาร์ตเดโคแบบยุค 1930 สัญลักษณ์เส้นขอบฟ้านิวยอร์ก'},
 brooklyn:{n:'สะพานบรูคลิน',e:'🌉',d:'สะพานแขวนหอคอยหินโค้งแบบโกธิก ข้ามแม่น้ำอีสต์ในนิวยอร์ก'},
 whitehouse:{n:'ทำเนียบขาว',e:'🏛️',d:'ที่ทำการของประธานาธิบดีสหรัฐฯ ในวอชิงตัน ดี.ซี.'},
 capitol:{n:'อาคารรัฐสภา',e:'🏛️',d:'ที่ประชุมสภาคองเกรส ผู้ออกกฎหมายของสหรัฐฯ (รวมถึงกฎหมายภาษีที่กระทบหุ้น)'},
 niagara:{n:'น้ำตกไนแองการา',e:'💦',d:'น้ำตกขนาดใหญ่บนพรมแดนสหรัฐฯ–แคนาดา ระหว่างทะเลสาบอีรีและออนแทรีโอ'},
 canyon:{n:'แกรนด์แคนยอน',e:'🏜️',d:'หุบเขาหินผาสีแดงขนาดมหึมาในรัฐแอริโซนา กัดเซาะโดยแม่น้ำโคโลราโด'},
 geyser:{n:'เยลโลว์สโตน',e:'♨️',d:'อุทยานแห่งชาติแห่งแรกของโลก มีน้ำพุร้อนพ่นน้ำ (กีย์เซอร์) และบ่อน้ำร้อนสีรุ้ง'},
 yosemite:{n:'โยเซมิตี',e:'⛰️',d:'อุทยานในแคลิฟอร์เนีย หน้าผาหินแกรนิตโดมครึ่งลูกและน้ำตกสูง'},
 hawaii:{n:'ฮาวาย',e:'🌺',d:'หมู่เกาะกลางมหาสมุทรแปซิฟิก หาดทรายขาวและภูเขาไฟที่ยังมีพลัง'},
 alcatraz:{n:'เกาะอัลคาทราซ',e:'🏝️',d:'เกาะคุกเก่ากลางอ่าวซานฟรานซิสโก ปัจจุบันเป็นพิพิธภัณฑ์'},
 observ:{n:'หอดูดาวบนเนินเขา',e:'🔭',d:'หอดูดาวโดมสีขาวบนเนินเขาเหนือลอสแอนเจลิส มองเห็นทั้งเมือง'},
 needle:{n:'หอคอยลาสเวกัส',e:'🗼',d:'หอคอยสูงริมถนนสายบันเทิงของลาสเวกัส ไฟสว่างทั้งคืน'},
};
const LM_POS={geyser:[60,22],yosemite:[24,26],canyon:[38,60],niagara:[144,36],hawaii:[-4,96],alcatraz:[2,48],observ:[23,61],needle:[70,44],whitehouse:[157,69.5],capitol:[157,73],brooklyn:[178,52.5],deco:[157,46.5],times:[154,47]};
const LM_ZONES=[[24,26,5],[36,58,8],[44,58,6],[60,22,4],[144,37,3],[-6,94,9],[2,48,3],[23,61,3],[70,44,3],[157,71,4],[178,52,5]];
const nearLM=p=>LM_ZONES.some(([x,y,r])=>Math.hypot(p[0]-x,p[1]-y)<r);
function lmSVG(k,N,M){ const P=(a,b,z)=>iso(a,b,z), sea=N?'#1f4f7a':'#5cc3ee'; let s='';
  if(k==='geyser'){ const c=P(60,22); [[170,'#e8a43c'],[136,'#ffd23f'],[104,'#7fd3a0'],[72,'#2f9fd8']].forEach(([r,col],i)=>{ s+='<ellipse cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" rx="'+r+'" ry="'+r/2+'" fill="'+col+'"'+(i===3?' stroke="'+K+'" stroke-width="2"':'')+'/>'; });
    [[63.5,19.5],[57,24.5]].forEach(([x,y],i)=>{ const g=P(x,y), H=i?140:230; s+='<ellipse cx="'+f1(g[0])+'" cy="'+f1(g[1])+'" rx="40" ry="16" fill="#d9d2c4" stroke="'+K+'" stroke-width="2"/><path d="M'+f1(g[0]-12)+' '+f1(g[1])+' Q'+f1(g[0]-4)+' '+f1(g[1]-H)+' '+f1(g[0])+' '+f1(g[1]-H-10)+' Q'+f1(g[0]+4)+' '+f1(g[1]-H)+' '+f1(g[0]+12)+' '+f1(g[1])+'Z" fill="#dff4ff" stroke="#9fd8ff" stroke-width="2"/><g transform="translate('+f1(g[0])+' '+f1(g[1]-H)+')"><circle class="smoke" r="26" fill="#fff"/><circle class="smoke s2" r="34" fill="#f4f6fb"/><circle class="smoke s3" r="22" fill="#fff"/><circle r="24" fill="#fff" opacity=".85"/></g>'; }); }
  if(k==='yosemite'){ const b=P(24,26); s+='<path d="M'+f1(b[0]-230)+' '+f1(b[1]+30)+' Q'+f1(b[0]-210)+' '+f1(b[1]-330)+' '+f1(b[0]+20)+' '+f1(b[1]-340)+' L'+f1(b[0]+30)+' '+f1(b[1]+30)+'Z" fill="'+(N?'#6b6a7a':'#b9b5c4')+'" stroke="'+K+'" stroke-width="3"/><path d="M'+f1(b[0]+20)+' '+f1(b[1]-340)+' L'+f1(b[0]+30)+' '+f1(b[1]+30)+'" stroke="'+K+'" stroke-width="3"/><path d="M'+f1(b[0]-120)+' '+f1(b[1]-150)+' q30 -40 90 -40" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>';
    const w=P(21,28); s+='<path d="M'+f1(w[0]+60)+' '+f1(w[1]-150)+' L'+f1(w[0]+60)+' '+f1(w[1])+'" stroke="#bfe6ff" stroke-width="10"/><ellipse cx="'+f1(w[0]+60)+'" cy="'+f1(w[1]+4)+'" rx="24" ry="8" fill="#fff" opacity=".8"/>'; }
  if(k==='canyon'){ const pts=t=>{ const L=[],R=[]; for(let i=0;i<=16;i++){ const u=i/16, x=30+u*16, y=59+Math.sin(u*9)*1.1+Math.sin(u*3.7)*.8, w=(1.9+Math.sin(u*13)*.5)*Math.sin(Math.PI*Math.min(1,u*1.15+.05))*t; L.push([x,y-w]); R.push([x,y+w]); } return L.concat(R.reverse()); };
    s+=mapPoly(pts(1.25),'#e0874f',2.5); ['#cf6a3c','#b8552f','#9a4528','#7a3620'].forEach((col,i)=>{ s+=pth(pts(1-.22*i).map(p=>iso(p[0],p[1],0)),col,1.6); });
    const rv=[]; for(let i=0;i<=16;i++){ const u=i/16; rv.push(iso(30+u*16,59+Math.sin(u*9)*1.1+Math.sin(u*3.7)*.8,0)); } s+='<path d="M'+rv.map(p=>f1(p[0])+' '+f1(p[1])).join(' L')+'" stroke="#3aa0d8" stroke-width="7" fill="none" stroke-linecap="round"/>'; }
  if(k==='niagara'){ const a=P(141.5,34.5), b=P(146.5,34.5), mx=(a[0]+b[0])/2, my=a[1]+55;
    s+='<path d="M'+f1(a[0]-30)+' '+f1(a[1]+10)+' Q'+f1(mx)+' '+f1(my+20)+' '+f1(b[0]+30)+' '+f1(b[1]+10)+' l0 100 Q'+f1(mx)+' '+f1(my+130)+' '+f1(a[0]-30)+' '+f1(a[1]+110)+'Z" fill="#8a7a6a" stroke="'+K+'" stroke-width="2"/>';
    s+='<path d="M'+f1(a[0])+' '+f1(a[1])+' Q'+f1(mx)+' '+f1(my)+' '+f1(b[0])+' '+f1(b[1])+' l0 90 Q'+f1(mx)+' '+f1(my+92)+' '+f1(a[0])+' '+f1(a[1]+90)+'Z" fill="#9fdcff" stroke="'+K+'" stroke-width="2"/>';
    for(let i=0;i<14;i++){ const t=(i+.5)/14, x=(1-t)*(1-t)*a[0]+2*t*(1-t)*mx+t*t*b[0], y=(1-t)*(1-t)*a[1]+2*t*(1-t)*my+t*t*b[1]; s+='<path d="M'+f1(x)+' '+f1(y+4)+' v'+(70+(i%3)*10)+'" stroke="#fff" stroke-width="'+(2+i%2)+'" opacity=".9"/>'; }
    s+='<ellipse cx="'+f1(mx)+'" cy="'+f1(my+96)+'" rx="140" ry="30" fill="#fff" opacity=".75"/><ellipse cx="'+f1(mx-40)+'" cy="'+f1(my+86)+'" rx="60" ry="18" fill="#fff" opacity=".6"/>'; }
  if(k==='hawaii'){ [[-12,90,3],[-6,94,2.2],[0,98,2.8],[5,102,1.6]].forEach(([x,y,r],i)=>{ s+=mapPoly(Array.from({length:18},(_,j)=>[x+Math.cos(j/18*6.283)*r*1.25,y+Math.sin(j/18*6.283)*r]),'#f3d99b',2)+mapPoly(Array.from({length:18},(_,j)=>[x+Math.cos(j/18*6.283)*r,y+Math.sin(j/18*6.283)*r*.75]),N?'#2f6a42':'#6cc064',0); });
    const v=P(0,98); s+='<path d="M'+f1(v[0]-90)+' '+f1(v[1]+10)+' L'+f1(v[0]-20)+' '+f1(v[1]-110)+' h40 L'+f1(v[0]+90)+' '+f1(v[1]+10)+'Z" fill="#6b5a4a" stroke="'+K+'" stroke-width="2.5"/><path d="M'+f1(v[0]-20)+' '+f1(v[1]-110)+' h40 l-6 30 -8 -14 -8 20 -6 -16z" fill="#ff7a3d"/><g transform="translate('+f1(v[0])+' '+f1(v[1]-120)+')"><circle class="smoke" r="20" fill="#d8dce3"/><circle class="smoke s2" r="26" fill="#c8ccd4"/></g>'; }
  if(k==='alcatraz'){ s+=mapPoly(Array.from({length:14},(_,j)=>[2+Math.cos(j/14*6.283)*1.6,48+Math.sin(j/14*6.283)*1.1]),'#a3a08a',2)+box3(1.2,47.4,1.6,.8,30,'#e8e0cc')+wins(1.2,47.4,1.6,.8,0,30,'L',1,5,'#5c6474')+box3(2.9,48,.3,.3,60,'#f4f6fb'); }
  if(k==='observ'){ const h=P(23,61); s+='<path d="M'+f1(h[0]-150)+' '+f1(h[1]+30)+' Q'+f1(h[0])+' '+f1(h[1]-90)+' '+f1(h[0]+150)+' '+f1(h[1]+30)+'Z" fill="'+(N?'#5c5040':'#c9a77c')+'" stroke="'+K+'" stroke-width="2"/>'+box3(22.4,60.4,1.2,.5,26,'#f4f6fb',60); [[22.6,60.5],[23.6,60.5],[23.1,60.6]].forEach(([x,y],i)=>{ const p=iso(x,y,86); const r=i===2?20:13; s+='<path d="M'+f1(p[0]-r)+' '+f1(p[1])+' A'+r+' '+r+' 0 0 1 '+f1(p[0]+r)+' '+f1(p[1])+'Z" fill="#3a4256" stroke="'+K+'" stroke-width="2"/>'; }); }
  if(k==='needle'){ const p=P(70,44); s+='<path d="M'+f1(p[0]-10)+' '+f1(p[1])+' L'+f1(p[0]-4)+' '+f1(p[1]-300)+' h8 L'+f1(p[0]+10)+' '+f1(p[1])+'Z" fill="#e8eef5" stroke="'+K+'" stroke-width="2"/><ellipse cx="'+f1(p[0])+'" cy="'+f1(p[1]-300)+'" rx="34" ry="14" fill="#c27df0" stroke="'+K+'" stroke-width="2"/><rect x="'+f1(p[0]-24)+'" y="'+f1(p[1]-324)+'" width="48" height="24" rx="8" fill="#ffd23f" stroke="'+K+'" stroke-width="2"/><path d="M'+f1(p[0])+' '+f1(p[1]-324)+' v-60" stroke="'+K+'" stroke-width="3"/><circle class="blink" cx="'+f1(p[0])+'" cy="'+f1(p[1]-386)+'" r="5" fill="#ff5c7a"/>'; }
  if(k==='whitehouse'){ s+=box3(155.6,68.4,2.6,1.4,40,'#ffffff',0,'#eef2f8')+wins(155.6,68.4,2.6,1.4,0,40,'L',2,6,'#cfe2f5'); for(let i=0;i<6;i++){ const u=156.5+i*.16; s+=box3(u,69.85,.06,.06,34,'#ffffff'); } s+=box3(156.4,69.7,1,.25,6,'#ffffff',34); const p=iso(156.9,69.1,52); s+='<path d="M'+f1(p[0])+' '+f1(p[1])+' v-40" stroke="'+K+'" stroke-width="2.5"/><path d="M'+f1(p[0])+' '+f1(p[1]-40)+' h26 v16 h-26z" fill="#e2455f" stroke="'+K+'" stroke-width="1.5"/><path d="M'+f1(p[0])+' '+f1(p[1]-40)+' h11 v8 h-11z" fill="#2f5ea8"/>'; }
  if(k==='capitol'){ s+=box3(155.4,71.8,3,1.4,38,'#f4f6fb')+wins(155.4,71.8,3,1.4,0,38,'L',1,8,'#d8dce3'); const p=iso(156.9,72.5,38); s+=box3(156.4,72.1,1,.8,22,'#ffffff',38)+'<path d="M'+f1(p[0]-46)+' '+f1(p[1]-22)+' A46 50 0 0 1 '+f1(p[0]+46)+' '+f1(p[1]-22)+'Z" fill="#ffffff" stroke="'+K+'" stroke-width="2.5"/><path d="M'+f1(p[0])+' '+f1(p[1]-72)+' v-24" stroke="'+K+'" stroke-width="3"/><circle cx="'+f1(p[0])+'" cy="'+f1(p[1]-98)+'" r="6" fill="#ffffff" stroke="'+K+'" stroke-width="2"/>'; }
  if(k==='brooklyn'){ s+=mapPoly([[179,48],[184,48],[184,57],[179,57]],N?'#2f6a42':'#79c25d',2); const a=iso(173.5,52.5), b=iso(180,52.5); s+='<path d="M'+f1(a[0])+' '+f1(a[1]-20)+' L'+f1(b[0])+' '+f1(b[1]-20)+'" stroke="#8a7a6a" stroke-width="10"/>';
    [[175.3,52.5],[178.2,52.5]].forEach(([x,y])=>{ const t=iso(x,y); s+='<path d="M'+f1(t[0]-14)+' '+f1(t[1])+' v-130 h28 v130z" fill="#c9a77c" stroke="'+K+'" stroke-width="2"/><path d="M'+f1(t[0]-8)+' '+f1(t[1]-50)+' v-40 q8 -12 16 0 v40z" fill="'+sea+'" stroke="'+K+'" stroke-width="1.5"/>'; });
    const t1=iso(175.3,52.5), t2=iso(178.2,52.5); s+='<path d="M'+f1(a[0])+' '+f1(a[1]-20)+' Q'+f1((a[0]+t1[0])/2)+' '+f1(t1[1]-40)+' '+f1(t1[0])+' '+f1(t1[1]-125)+' Q'+f1((t1[0]+t2[0])/2)+' '+f1(t1[1]-30)+' '+f1(t2[0])+' '+f1(t2[1]-125)+' Q'+f1((t2[0]+b[0])/2)+' '+f1(t2[1]-40)+' '+f1(b[0])+' '+f1(b[1]-20)+'" stroke="#5c4a3a" stroke-width="3" fill="none"/>'; }
  if(k==='deco'){ const c=cellRect('nyc',4,1,0,0), x=c.gx+.5, y=c.gy+.5, h1=200, h2=120, h3=70; s+=box3(x,y,1.2,1.2,h1,'#d9cfb8',0,'#e8e0cc')+wins(x,y,1.2,1.2,0,h1,'L',12,3,'#bfe6ff')+wins(x,y,1.2,1.2,0,h1,'R',12,3,'#a9d2f5')+box3(x+.2,y+.2,.8,.8,h2,'#cfc4a8',h1)+box3(x+.38,y+.38,.44,.44,h3,'#c4b896',h1+h2); const p=iso(x+.6,y+.6,h1+h2+h3); s+='<path d="M'+f1(p[0])+' '+f1(p[1])+' v-110" stroke="'+K+'" stroke-width="4"/><circle class="blink" cx="'+f1(p[0])+'" cy="'+f1(p[1]-112)+'" r="6" fill="#ff5c7a"/>'; }
  if(k==='times'){ const c=cellRect('nyc',3,1,0,1,2,1), m=(M&&M.num)||{}, val=(id,lab)=>{ const v=m[id]; return v&&v.d1!=null?lab+' '+(v.d1>=0?'▲':'▼')+Math.abs(v.d1).toFixed(1)+'%':lab; };
    const txt=[val('spx','S&P 500'),val('ndx','NASDAQ'),val('oil','OIL'),val('gold','GOLD')];
    [[0,0,'#ff5c7a'],[1.4,0,'#5fa2f5'],[2.8,0,'#c27df0']].forEach(([dx,dy,col],i)=>{ const x=c.gx+.3+dx, y=c.gy+.3, h=160+i*30; s+=box3(x,y,1.1,1.1,h,'#3a4256',0,'#4b5568');
      [[.25,.75],[.55,.95]].forEach(([a,b],j)=>{ const z1=h*a, z2=h*b; s+=pth([iso(x+.08,y+1.1,z1),iso(x+1.02,y+1.1,z1),iso(x+1.02,y+1.1,z2-6),iso(x+.08,y+1.1,z2-6)],j?col:'#ffd23f',1.5); });
      const q=iso(x+.55,y+1.1,h*.5); s+='<g transform="translate('+f1(q[0])+' '+f1(q[1])+') skewY(26.565)"><text text-anchor="middle" font-size="15" font-weight="900" fill="'+K+'" font-family="system-ui">'+txt[i]+'</text></g>'; });
    const top=(CITY_ALL||[]).filter(d=>d.nwx&&d.nwx.imp!=null).sort((a,b)=>Math.abs(b.nwx.imp)-Math.abs(a.nwx.imp))[0], hl=top?'BREAKING: '+top.t+' '+(top.nwx.imp>=0?'▲':'▼')+Math.abs(top.nwx.imp).toFixed(1)+'% ON NEWS':txt.join(' · ');
    const q=iso(c.gx+2.3,c.gy+1.75,24); s+='<g transform="translate('+f1(q[0])+' '+f1(q[1])+') skewY(26.565)"><rect x="-150" y="-16" width="300" height="22" fill="#1d2230" stroke="'+K+'" stroke-width="2"/><text y="0" text-anchor="middle" font-size="13" font-weight="800" fill="'+(top&&top.nwx.imp<0?'#ff7a8a':'#3fd07a')+'" font-family="monospace">'+hl+'</text></g>'; }
  return s; }
let CITY_ALL=[], CITY_M=null;
function cityScene(hq,fav,all,M){ if(M) CITY_M=M;
  if(hq) CITY_HQ_LIST=hq; hq=CITY_HQ_LIST||[]; if(fav) CITY_FAV=fav; if(all) CITY_ALL=all; const FAV=CITY_FAV;
  const N=NIGHT_C, r=rng('usa'), win=N?'#ffe08a':'#bfe6ff', grass=N?'#3d7a4c':'#8fd16a', grass2=N?'#356c43':'#7fc75c', walk=N?'#9b927f':'#eadcbf', asphalt=N?'#4a5060':'#6b7180', sea=N?'#1f4f7a':'#5cc3ee', conc=N?'#8a8f98':'#c9ccd2';
  let s='<defs><linearGradient id="seag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sea+'"/><stop offset="1" stop-color="'+(N?'#16385c':'#3aa6e0')+'"/></linearGradient></defs><rect width="'+CW+'" height="'+CH+'" fill="url(#seag)"/>';
  // แคนาดา + เม็กซิโก (สีจาง)
  const north=USA.slice(0,11);
  // แคนาดาเต็มขอบบนของแผนที่ ชายฝั่งหยักๆ (ไม่ใช่แถบตรงๆ) + ป่าสน/ภูเขา
  s+=mapPoly([[-70,-120],[270,-120],[270,-8],[256,-2],[246,4],[236,0],[226,8],[214,5],[204,11],[194,8],[184,4],...north.slice().reverse(),[-6,6],[-18,1],[-30,8],[-44,3],[-58,9],[-70,5]],N?'#4f6b55':'#a9cf98',0);
  { const rc=rng('canada'); for(let i=0;i<70;i++){ const gx=-10+rc()*210, gy=-28+rc()*26; if(gx+gy<-26) continue; s+=rc()<.18?mountain(gx,gy,.55+rc()*.3,N):tree(gx,gy,.75,N,'round'); } }
  const sIdx=USA.findIndex(p=>p[0]===85.6), wIdx=USA.findIndex(p=>p[0]===24.4);
  s+=mapPoly([...USA.slice(sIdx,wIdx+1),[18,92],[12,112],[22,140],[36,176],[60,200],[96,206],[112,184],[106,150],[100,112]],N?'#6b5f48':'#e8d29c',0);
  // แผ่นดินหลัก + หาด
  s+=mapPoly(USA,N?'#a8956a':'#f3d99b',12)+mapPoly(USA,N?'#2f6a42':'#79c25d',0);
  s+=mapPoly(DESERT,N?'#8a7a52':'#ecd49a',0)+mapPoly(PLAINS,N?'#5f7a3a':'#cfe08a',0);
  // ทะเลสาบใหญ่ (Great Lakes): ขอบหยักแบบธรรมชาติ + หาด + น้ำตื้นขอบ + คลื่น
  LAKES.forEach(([x,y,a,b],li)=>{ const lr=rng('lake'+li), ph=[lr()*6,lr()*6,lr()*6], n=48;
    const shape=k=>Array.from({length:n},(_,i)=>{ const t=i/n*6.283, w=1+.13*Math.sin(3*t+ph[0])+.08*Math.sin(5*t+ph[1])+.05*Math.sin(9*t+ph[2]); return [x+Math.cos(t)*(a*w+k),y+Math.sin(t)*(b*w+k)]; });
    s+=mapPoly(shape(.55),N?'#8f8a6c':'#e9d9a6',0)+mapPoly(shape(.2),N?'#2f6c8f':'#8fd8f2',0)+mapPoly(shape(-.25),N?'#255a82':'#5cc3ee',1.2);
    for(let i=0;i<Math.round(a*b/3);i++){ const t=lr()*6.283, rr=Math.sqrt(lr())*.6, q=iso(x+Math.cos(t)*a*rr,y+Math.sin(t)*b*rr); s+='<path d="M'+f1(q[0])+' '+f1(q[1])+' q10 -6 20 0 q10 6 20 0" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>'; } });
  s+='<path d="M'+[[106,4],[108,24],[112,46],[110,64],[106,80],[109,90]].map(p=>iso(p[0],p[1]).map(f1).join(' ')).join(' L')+'" stroke="'+sea+'" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  // ป้ายประเทศ
  [['แคนาดา',60,-12],['เม็กซิโก',56,104],['มหาสมุทรแปซิฟิก',-14,68],['มหาสมุทรแอตแลนติก',190,60],['อ่าวเม็กซิโก',112,104]].forEach(([t,x,y])=>{ const p=iso(x,y); s+='<text x="'+f1(p[0])+'" y="'+f1(p[1])+'" text-anchor="middle" font-size="180" font-weight="900" fill="#fff" opacity=".45" font-family="system-ui,sans-serif">'+t+'</text>'; });
  // คลื่น
  for(let i=0;i<420;i++){ const p0=[-20+r()*224,-12+r()*140]; if(pip(p0,USA)||p0[1]<5&&p0[0]<184) continue; const p=iso(p0[0],p0[1]); s+='<path d="M'+f1(p[0])+' '+f1(p[1])+' q16 -10 32 0 q16 10 32 0" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>'; }
  // ไร่ในที่ราบ
  for(let i=0;i<160;i++){ const p0=[70+r()*42,2+r()*86]; if(!pip(p0,PLAINS)||inCity(p0,3)) continue; s+=field(p0[0],p0[1],2+r()*3,1.6+r()*2.4,N,[N?'#8a8a3a':'#e6c74a',N?'#5f7a3a':'#9fd36a',N?'#7a6a3a':'#d9b56a'][i%3]); }
  // ทางหลวง
  HWY.forEach(([a,b])=>{ const P=hwyPts(a,b).map(p=>iso(p[0],p[1]).map(f1).join(' ')).join(' L'); s+='<path d="M'+P+'" stroke="'+asphalt+'" stroke-width="40" fill="none" stroke-linejoin="round"/><path d="M'+P+'" stroke="#fff" stroke-width="3" stroke-dasharray="22 18" fill="none" opacity=".8"/>'; });
  // เมือง: พื้นถนน + บล็อก
  const hqCells=new Map(), HA=hqAssignAll(CITY_ALL.length?CITY_ALL:hq), ACT=(typeof window!=='undefined'&&window.CITY_OPEN)||new Set(hq.map(d=>d.t)); HQ_AT={};
  HA.out.forEach(([d,cl])=>{ const c=cellRect(...cl); hqCells.set(cl.join(','),d); HQ_AT[d.t]=Object.assign({c,sec:d.sec,open:ACT.has(d.t)},frontOf(c)); });
  const indCity={hou:1,az:1,chi:1};
  Object.values(CITIES).forEach(C=>{ const X0=C.RX[0],Y0=C.RY[0],X1=C.RX[C.bw],Y1=C.RY[C.bh];
    s+=pth([iso(X0-.5,Y0-.5),iso(X1+.5,Y0-.5),iso(X1+.5,Y1+.5),iso(X0-.5,Y1+.5)],asphalt,0);
    for(let bi=0;bi<C.bw;bi++) for(let bj=0;bj<C.bh;bj++){ const x0=C.RX[bi]+.5, y0=C.RY[bj]+.5, ind=indCity[C.id]&&!(C.id==='chi'&&bi===0);
      s+=quad(x0,y0,4,4,0,ind?ishade(conc,.12):walk,0)+quad(x0+.18,y0+.18,3.64,3.64,0,ind?conc:C.id==='lv'||C.id==='az'?(N?'#8a7a52':'#e8cf96'):(bi+bj)%2?grass:grass2,0);
      for(let cx=0;cx<2;cx++) for(let cy=0;cy<2;cy++){ const d=hqCells.get([C.id,bi,bj,cx,cy].join(',')); if(d&&ACT.has(d.t)) s+=quad(x0+cx*2+.25,y0+cy*2+.25,1.5,1.5,0,mixC(secZ(d.sec)[1],ind?conc:grass,.55),0); } }
    const dash=(A,B)=>'<path d="M'+iso(...A).map(f1).join(' ')+' L'+iso(...B).map(f1).join(' ')+'" stroke="#ffd23f" stroke-width="3" stroke-dasharray="16 14" opacity=".9"/>';
    C.RX.forEach(v=>{ for(let i=0;i<C.bh;i++) s+=dash([v,C.RY[i]+.9],[v,C.RY[i+1]-.9]); });
    C.RY.forEach(v=>{ for(let i=0;i<C.bw;i++) s+=dash([C.RX[i]+.9,v],[C.RX[i+1]-.9,v]); C.RX.forEach(u=>{ for(let k=0;k<5;k++){ const o=-.36+k*.18; s+=pth([iso(u+o-.05,v+.55),iso(u+o+.05,v+.55),iso(u+o+.05,v+.8),iso(u+o-.05,v+.8)],'#f4f6fb',0); } }); }); });
  // วัตถุ เรียงตามระยะ
  const obj=[]; const add=(dp,str)=>obj.push([dp,str]);
  // ภูเขาร็อกกี้ / ต้นไม้ / กระบองเพชร / ปั๊มน้ำมัน / กังหันลม
  for(let i=0;i<220;i++){ const p=[30+r()*40,6+r()*52]; if(!pip(p,USA)||inCity(p,2.5)||nearLM(p)) continue; add(p[0]+p[1],mountain(p[0],p[1],.8+r()*.9,N)); }
  for(let i=0;i<900;i++){ const p=r()<.3?[r()*32,2+r()*44]:[114+r()*66,4+r()*88]; if(!pip(p,USA)||inLake(p)||inCity(p,1.2)||pip(p,PLAINS)||nearLM(p)) continue; add(p[0]+p[1],tree(p[0],p[1],.8+r()*.6,N,p[1]>72||r()<.15?'palm':'round')); }
  for(let i=0;i<220;i++){ const p=[19+r()*57,54+r()*34]; if(!pip(p,DESERT)||inCity(p,1.5)||nearLM(p)) continue; add(p[0]+p[1],cactus(p[0],p[1])); }
  for(let i=0;i<50;i++){ const p=[62+r()*20,76+r()*14]; if(!pip(p,USA)||inCity(p,1.5)) continue; add(p[0]+p[1],pumpjack(p[0],p[1])); }
  for(let i=0;i<50;i++){ const p=[72+r()*36,3+r()*80]; if(!pip(p,PLAINS)||inCity(p,2)) continue; add(p[0]+p[1],turbine(p[0],p[1],120)); }
  for(let i=0;i<110;i++){ const p=[2+r()*176,4+r()*88]; if(!pip(p,USA)||inLake(p)||inCity(p,2)||nearLM(p)) continue; add(p[0]+p[1]+1,ihouse(p[0],p[1],1,.9,N,win,r)); }
  // แท่นขุดเจาะกลางอ่าว
  [[94,100],[104,98],[99,104]].forEach(([x,y])=>add(x+y,box3(x,y,.8,.8,26,'#9aa6b8')+stack(x+.4,y+.4,26,60,'#c8d0dc','fire')));
  // สะพานแดงที่อ่าวซิลิคอนวัลลีย์ + เทพีถือคบเพลิงหน้าเมืองนิวยอร์ก
  (()=>{ const a=iso(2.2,45), b=iso(2.2,51); let g='<path d="M'+f1(a[0])+' '+f1(a[1])+' L'+f1(b[0])+' '+f1(b[1])+'" stroke="#d2543a" stroke-width="12"/>'; [a,b].forEach(p=>{ g+='<rect x="'+f1(p[0]-7)+'" y="'+f1(p[1]-130)+'" width="14" height="130" fill="#d2543a" stroke="'+K+'" stroke-width="2"/>'; }); g+='<path d="M'+f1(a[0])+' '+f1(a[1]-128)+' Q'+f1((a[0]+b[0])/2)+' '+f1((a[1]+b[1])/2-20)+' '+f1(b[0])+' '+f1(b[1]-128)+'" stroke="#d2543a" stroke-width="4" fill="none"/>'; add(23,g); })();
  (()=>{ const p=iso(178.5,64), x=f1(p[0]), y=f1(p[1]); add(242,'<ellipse cx="'+x+'" cy="'+y+'" rx="60" ry="26" fill="#79c25d" stroke="'+K+'" stroke-width="2"/><rect x="'+(x-18)+'" y="'+(y-40)+'" width="36" height="40" fill="#c8b89a" stroke="'+K+'" stroke-width="2"/><path d="M'+(x-12)+' '+(y-40)+' q-4 -50 8 -80 q14 20 10 80Z" fill="#6fbfa3" stroke="'+K+'" stroke-width="2"/><circle cx="'+(x+2)+'" cy="'+(y-128)+'" r="10" fill="#6fbfa3" stroke="'+K+'" stroke-width="2"/><path d="M'+(x+10)+' '+(y-110)+' l14 -40" stroke="#6fbfa3" stroke-width="7" stroke-linecap="round"/><path class="flame" d="M'+(x+24)+' '+(y-152)+' c-8 -6 -4 -16 2 -24 c6 8 8 18 -2 24Z" fill="#ffb03a" stroke="#e2553f" stroke-width="2"/>'); })();
  // สถานที่ + สำนักงาน + ช่องว่าง
  Object.keys(PLACES).forEach(k=>{ const c=PLACES[k].c; add(c.gx+c.W+c.gy+c.D-(k==='park'?6:0),'<g class="pl" data-pl="'+k+'">'+placeSVG(k,N,win,r)+'</g>'); });
  HA.out.forEach(([d,cl])=>{ if(!ACT.has(d.t)) return; const c=HQ_AT[d.t].c; add(c.gx+c.gy+c.W+c.D,'<g class="pl'+(FAV.has(d.t)?' fav':'')+'" data-pl="hq:'+d.t+'">'+hqSVG(d,c,win,FAV.has(d.t))+'</g>'); });
  // ที่ดินว่าง: คิดเป็นทั้งบล็อก (ไม่ใช่สวนจิ๋วทุกแปลง) — บล็อกที่มีตึกอยู่ = สนามหญ้าเรียบๆ, บล็อกว่างทั้งบล็อก = ของชิ้นใหญ่ชิ้นเดียว
  const hidK=new Set(); HA.out.forEach(([d,cl])=>{ if(!ACT.has(d.t)) hidK.add(cl.slice(0,5).join(',')); }); HA.free.forEach(cl=>hidK.add(cl.slice(0,5).join(',')));
  const emptyBlk=new Set(), indC={hou:1,az:1,chi:1};
  Object.values(CITIES).forEach(C=>{ for(let bi=0;bi<C.bw;bi++) for(let bj=0;bj<C.bh;bj++){ const ks=[0,1].flatMap(a=>[0,1].map(b=>[C.id,bi,bj,a,b].join(','))), hid=ks.filter(k=>hidK.has(k)), x0=C.RX[bi]+.5, y0=C.RY[bj]+.5, R2=(()=>{ const q=rng('blk'+C.id+'#'+(bi*7919+bj*104729)); for(let i=0;i<4;i++) q(); return q; })(), ind=indC[C.id]&&!(C.id==='chi'&&bi===0);
      if(hid.length===4){ emptyBlk.add(C.id+','+bi+','+bj); add(x0+y0+4,blockLot(C.id,x0,y0,N,R2,ind)); }
      else hid.forEach(k=>{ const [,,,a,b]=k.split(','); if(!ind&&R2()<.45) add(x0+(+a)*2+y0+(+b)*2+2,C.id==='az'?cactus(x0+(+a)*2+.6+R2()*.8,y0+(+b)*2+.7+R2()*.6):tree(x0+(+a)*2+.5+R2(),y0+(+b)*2+.5+R2(),.55+R2()*.2,N,(C.id==='la'||C.id==='lv')&&R2()<.6?'palm':'round')); }); } });
  HA.free.forEach(cl=>{ const bk=cl.slice(0,3).join(','); if(emptyBlk.has(bk)) return; const c=cellRect(...cl), th=typeof THEME!=='undefined'&&THEME&&typeof themeCityProp==='function'; if(th&&r()<.45) add(c.gx+c.gy+3,themeCityProp(c.gx+1,c.gy+1,N)); else if(r()<.5) add(c.gx+c.gy+3,tree(c.gx+1,c.gy+1,.8,N,r()<.3?'palm':'round')); });   // ช่วงเทศกาล: ช่องว่างบางช่องเป็นของประดับตามธีม
  // ของเฉพาะเมือง
  (()=>{ const c=cellRect('dc',0,0,0,0,2,1), p=iso(c.gx+2,c.gy+1); add(c.gx+c.gy+3,quad(c.gx+.5,c.gy+.6,3,.8,0,sea,2)+'<path d="M'+f1(p[0]-12)+' '+f1(p[1])+' L'+f1(p[0]-5)+' '+f1(p[1]-180)+' L'+p[0].toFixed(1)+' '+f1(p[1]-196)+' L'+f1(p[0]+5)+' '+f1(p[1]-180)+' L'+f1(p[0]+12)+' '+f1(p[1])+'Z" fill="#f4f6fb" stroke="'+K+'" stroke-width="2"/>'); })();
  (()=>{ const rk=cellRect('hou',3,1,0,1,2,1); add(rk.gx+rk.gy+4.5,box3(rk.gx+.5,rk.gy+.5,3,1,10,'#9aa6b8')+roofProp(rk.gx+2,rk.gy+1,10,170,ICON.rocket)); })();
  [['ks',0,1],['ks',2,-1],['ks',-1,3],['ks',4,6],['ks',24,2],['ks',22,9],['ks',8,19]].forEach(([id,u,v])=>{ const C=CITIES[id]; add(C.ox+u+C.oy+v-8,field(C.ox+u-6,C.oy+v-1,3,2,N,N?'#8a8a3a':'#e6c74a')); });
  // สถานที่สำคัญ
  Object.keys(LANDMARKS).forEach(k=>{ const z=LM_POS[k]; add(k==='canyon'||k==='hawaii'?z[0]+z[1]-8:z[0]+z[1]+2,'<g class="pl" data-pl="lm:'+k+'">'+lmSVG(k,N,CITY_M)+'</g>'); });
  // ป้ายชื่อเมือง
  Object.values(CITIES).forEach(C=>{ const p=iso(C.ox-1.2,C.oy-1.2), x=f1(p[0]), y=f1(p[1]), L=Math.max(C.n.length*26,C.en.length*16)+60;
    add(C.ox+C.oy-2,'<g transform="translate('+x+' '+y+')"><rect x="-5" y="-60" width="10" height="60" fill="#5c6b80"/><rect x="'+f1(-L/2)+'" y="-134" width="'+f1(L)+'" height="82" rx="14" fill="#1f6f4a" stroke="#fff" stroke-width="5"/><text y="-94" text-anchor="middle" font-size="38" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">'+C.n+'</text><text y="-64" text-anchor="middle" font-size="22" font-weight="800" fill="#cfe9da" letter-spacing="3" font-family="system-ui,sans-serif">'+C.en+'</text></g>'); });
  obj.sort((a,b)=>a[0]-b[0]); s+=obj.map(o=>o[1]).join('');
  s+='<style>@keyframes spin{to{transform:rotate(360deg)}}.spinb{transform-box:fill-box;transform-origin:center;animation:spin 6s linear infinite}.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flk .5s ease-in-out infinite alternate}@keyframes flk{from{transform:scale(.85,.8)}to{transform:scale(1.1,1.15)}}.smoke{animation:smk 4s linear infinite;opacity:0}.smoke.s2{animation-delay:-1.3s}.smoke.s3{animation-delay:-2.6s}@keyframes smk{0%{transform:translate(0,0) scale(.6);opacity:.9}100%{transform:translate(26px,-80px) scale(1.8);opacity:0}}.blink{animation:blk 1.2s steps(2) infinite}@keyframes blk{50%{opacity:.2}}.nod{animation:nod 2.4s ease-in-out infinite alternate}@keyframes nod{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}.wave{transform-box:fill-box;transform-origin:0 50%;animation:wav 1.4s ease-in-out infinite alternate}@keyframes wav{from{transform:skewY(-6deg)}to{transform:skewY(6deg)}}.hqpop{transform-box:fill-box;transform-origin:50% 100%;animation:hqpop 1.4s cubic-bezier(.25,1.7,.5,1)}@keyframes hqpop{0%{transform:scale(1,0);opacity:0}15%{opacity:1}100%{transform:scale(1,1)}}</style>';
  return '<svg id="citysvg" viewBox="0 0 '+CW+' '+CH+'" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute">'+s+'</svg>';
}
/* ---------- กล้อง: ซูม (CITY_Z) เลื่อน (CITY_PX/PY) ---------- */
let CITY_PX=0, CITY_PY=0, CITY_Z=.8;
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const CITY_C=iso(88,48);
function cityFit(){ if(!isFinite(CITY_PX)) CITY_PX=0; if(!isFinite(CITY_PY)) CITY_PY=0; if(!isFinite(CITY_Z)) CITY_Z=.8; const W=innerWidth,H=innerHeight, wide=W/H>=1.25, top=wide?70:150, avH=H-top;
  const base=wide?clampN(W/2300,.5,.85):.42, zmin=Math.max(W/(CW*base),H/(CH*base)); if(CITY_Z<zmin) CITY_Z=zmin;   // ซูมออกได้สุดแค่แผนที่เต็มจอ (ไม่เห็นขอบแผนที่)
  const s=base*CITY_Z, mw=CW*s, mh=CH*s; let ox,oy;
  const c=W/2-CITY_C[0]*s; if(mw>W+1){ CITY_PX=clampN(CITY_PX,W-mw-c,-c); ox=c+CITY_PX; } else { CITY_PX=0; ox=(W-mw)/2; }
  const cy=top+avH/2-CITY_C[1]*s; if(mh>avH+1){ CITY_PY=clampN(CITY_PY,H-mh-cy,(mh>=H?0:top)-cy); oy=cy+CITY_PY; } else { CITY_PY=0; oy=top+(avH-mh)/2; }
  return {s,slice:wide,ox,oy}; }
function zoomCity(f,mx,my){ const a=cityFit(), wx=(mx-a.ox)/a.s, wy=(my-a.oy)/a.s; CITY_Z=clampN(CITY_Z*f,.09,2.4); const b=cityFit();
  CITY_PX+=(mx-wx*b.s)-b.ox; CITY_PY+=(my-wy*b.s)-b.oy; positionCity(); }
/* เลื่อนกล้องไปที่เมือง (นุ่มๆ) */
function flyCam(id,z){ const C=CITIES[id]; if(!C) return; return flyCamTo(C.mid[0],C.mid[1],z); }
function flyCamTo(gx,gy,z){ if(!isFinite(gx)||!isFinite(gy)) return Promise.resolve(); if(z) CITY_Z=z; const f0=cityFit(), tgt=iso(gx,gy), sx=CITY_PX, sy=CITY_PY, ex=(CITY_C[0]-tgt[0])*f0.s, ey=(CITY_C[1]-tgt[1])*f0.s; let n=0;
  const far=Math.hypot(ex-sx,ey-sy)>Math.max(innerWidth,innerHeight)*1.5;
  if(far&&typeof fx3dClouds==='function'){ const pr=fx3dClouds(()=>{ CITY_PX=ex; CITY_PY=ey; positionCity(); if(typeof placeLabel==='function') placeLabel(); },{dur:1100,night:NIGHT_C}); if(pr) return pr; }   // บินผ่านเมฆ (three.js)
  if(far){ // ระยะไกล: กระโดดทีเดียวพร้อมจางภาพ (ไม่ให้เครื่องต้องวาดแผนที่ระหว่างทางทั้งหมด ซึ่งทำให้มือถือค้าง)
    let fd=document.getElementById('camfade'); if(!fd){ fd=document.createElement('div'); fd.id='camfade'; fd.style.cssText='position:fixed;inset:0;background:#cfe8ff;z-index:40;pointer-events:none;opacity:0;transition:opacity .18s'; document.body.appendChild(fd); }
    return new Promise(res=>{ fd.style.opacity='1'; setTimeout(()=>{ CITY_PX=ex; CITY_PY=ey; positionCity(); if(typeof placeLabel==='function') placeLabel(); requestAnimationFrame(()=>requestAnimationFrame(()=>{ fd.style.opacity='0'; res(); })); },190); }); }
  return new Promise(res=>{ const step=()=>{ n++; const t=Math.min(1,n/40), e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2; CITY_PX=sx+(ex-sx)*e; CITY_PY=sy+(ey-sy)*e; positionCity(); if(typeof placeLabel==='function') placeLabel(); if(t<1) requestAnimationFrame(step); else res(); }; step(); }); }
/* เลื่อนแผนที่ด้วย transform (การ์ดจอเลื่อนภาพเดิม ไม่ต้องวาดใหม่) · เปลี่ยนขนาดเฉพาะตอนซูม */
let PAN_T=0;
function positionCity(){ const e=document.getElementById('citysvg'); if(!e) return; const f=cityFit();
  // ระหว่างเลื่อน/ซูม: พักแอนิเมชันเล็กๆ ไว้ชั่วคราว ให้เครื่องเอาแรงไปที่ภาพแผนที่ก่อน
  if(document.body){ document.body.classList.add('panning'); clearTimeout(PAN_T); PAN_T=setTimeout(()=>document.body.classList.remove('panning'),160); }
  const tiles=typeof CT!=='undefined'&&CT.on; if(tiles) ctDraw();
  if(tiles&&CT.ready){ const fx=document.getElementById('fxl'); if(fx) fx.style.transform='translate3d('+f.ox.toFixed(1)+'px,'+f.oy.toFixed(1)+'px,0) scale('+f.s.toFixed(4)+')'; return; }   // แผนที่เป็นแผ่นภาพแล้ว ไม่ต้องขยับ SVG ที่ซ่อนอยู่
  if(e._s!==f.s){ e._s=f.s; e.style.left='0'; e.style.top='0'; e.style.willChange='transform'; e.style.width=(CW*f.s)+'px'; e.style.height=(CH*f.s)+'px'; }
  e.style.transform='translate3d('+f.ox.toFixed(1)+'px,'+f.oy.toFixed(1)+'px,0)';
  const fx=document.getElementById('fxl'); if(fx) fx.style.transform='translate3d('+f.ox.toFixed(1)+'px,'+f.oy.toFixed(1)+'px,0) scale('+f.s.toFixed(4)+')'; }
function cityToScreen(x,y){ const f=cityFit(); return {x:f.ox+x*f.s,y:f.oy+y*f.s,s:f.s}; }
function gridToScreen(gx,gy){ const p=iso(gx,gy); return cityToScreen(p[0],p[1]); }
/* ---------- เดินตามถนนในเมือง ---------- */
const onV=(C,p)=>C.RX.some(v=>Math.abs(p[0]-v)<1e-3)&&p[1]>=C.RY[0]-1e-3&&p[1]<=C.RY[C.bh]+1e-3;
const onH=(C,p)=>C.RY.some(v=>Math.abs(p[1]-v)<1e-3)&&p[0]>=C.RX[0]-1e-3&&p[0]<=C.RX[C.bw]+1e-3;
const bestR=(L,f)=>L.reduce((a,b)=>f(b)<f(a)?b:a);
function route(C,A,B){
  if(onV(C,A)&&onV(C,B)){ if(Math.abs(A[0]-B[0])<1e-3) return [B]; const v=bestR(C.RY,v=>Math.abs(A[1]-v)+Math.abs(B[1]-v)); return [[A[0],v],[B[0],v],B]; }
  if(onV(C,A)&&onH(C,B)) return [[A[0],B[1]],B];
  if(onH(C,A)&&onV(C,B)) return [[B[0],A[1]],B];
  if(Math.abs(A[1]-B[1])<1e-3) return [B]; const v=bestR(C.RX,v=>Math.abs(A[0]-v)+Math.abs(B[0]-v)); return [[v,A[1]],[v,B[1]],B]; }
/* ชื่อที่ไปสำหรับแสดงผล */
function plName(k){ if(PLACES[k]) return PLACES[k].e+' '+PLACES[k].n+' ('+CITIES[PLACES[k].city].n+')'; if(k==='jog') return '💪 วิ่งรอบบริษัท'; if(k==='walk') return '🚶 เดินเล่นแถวบริษัท'; if(k&&k.startsWith('hq:')) return '🏢 บริษัทตัวเอง'; return k; }
function placeOf(k){ if(k&&k.startsWith('hq:')) return HQ_AT[k.slice(3)]||PLACES.home; return PLACES[k]||PLACES.home; }
