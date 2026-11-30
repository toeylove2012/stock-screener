/* เมืองหุ้น v2: แผนที่มุมเฉียง (isometric) ขนาดใหญ่ เลื่อน/ซูมได้ · วาดใหม่ทั้งหมด ไม่ใช้โลโก้จริง
   พิกัดในเมืองเป็น "ช่องตาราง" (gx,gy) แล้วค่อยแปลงเป็นพิกัดภาพด้วย iso() */
const G=22, TW=128, ITH=64, RX=[1,6,11,16,21], RY=[-4,1,6,11,16,21], R=RX;
const CW=3750, CH=2200, OX=1760, OY=560;
const iso=(gx,gy,z)=>[OX+(gx-gy)*TW/2, OY+(gx+gy)*ITH/2-(z||0)];
const K='#2b2840';
/* บล็อก (bi 0..3, bj 0..4 · แถว bj=0 คือเขตอุตสาหกรรมชานเมือง) · ในบล็อกมี 2x2 ช่องย่อย (cx,cy) แต่ละช่อง = 2x2 ช่องตาราง */
const cellRect=(bi,bj,cx,cy,w,h)=>({gx:RX[bi]+.5+cx*2, gy:RY[bj]+.5+cy*2, W:(w||1)*2, D:(h||1)*2, bi,bj,cx,cy,w:w||1,h:h||1});
/* ประตู + จุดบนถนนหน้าตึก: เลือกด้านที่ติดถนนและหันหน้าเข้าหากล้องก่อน */
function frontOf(c){
  if(c.cy+c.h===2) return {door:[c.gx+c.W/2,c.gy+c.D], road:[c.gx+c.W/2,RY[c.bj+1]]};
  if(c.cx+c.w===2) return {door:[c.gx+c.W,c.gy+c.D/2], road:[RX[c.bi+1],c.gy+c.D/2]};
  if(c.cy===0) return {door:[c.gx+c.W/2,c.gy], road:[c.gx+c.W/2,RY[c.bj]]};
  return {door:[c.gx,c.gy+c.D/2], road:[RX[c.bi],c.gy+c.D/2]};
}
const PLACES={
 exchange:{n:'ตลาดหลักทรัพย์',e:'📈',c:cellRect(1,1,0,0,1,2)},
 home:{n:'ย่านที่พัก',e:'🏠',c:cellRect(0,1,0,0,2,2)},
 gym:{n:'ยิม',e:'💪',c:cellRect(2,2,0,0)},
 party:{n:'สวนสนุก',e:'🎡',c:cellRect(3,2,1,0,1,2)},
 hospital:{n:'โรงพยาบาล',e:'🏥',c:cellRect(0,2,0,0,1,2)},
 park:{n:'สวนสาธารณะ',e:'🌳',c:cellRect(1,2,0,0,2,2)},
 bank:{n:'ธนาคาร',e:'🏦',c:cellRect(2,1,0,1)},
 fed:{n:'ธนาคารกลาง',e:'🏛️',c:cellRect(3,1,0,1,2,1)},
 news:{n:'สถานีข่าว',e:'📺',c:cellRect(0,3,0,0,2,1)},
 univ:{n:'มหาวิทยาลัย',e:'🎓',c:cellRect(1,3,0,0,2,1)},
 office:{n:'ย่านออฟฟิศ',e:'🏢',c:cellRect(1,4,0,0,2,1)},
};
Object.values(PLACES).forEach(P=>Object.assign(P,frontOf(P.c)));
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
/* ช่องตั้งสำนักงาน แบ่งเป็นย่าน (ตึกในย่านเดียวกันอยู่ติดกัน) */
const HQ_CL={
 oil:[[0,0,0,0],[0,0,1,0],[0,0,0,1],[0,0,1,1]],     // เขตโรงกลั่นน้ำมัน
 fac:[[1,0,0,0],[1,0,1,0],[1,0,0,1],[1,0,1,1]],     // เขตโรงงาน
 mine:[[2,0,0,0],[2,0,1,0],[2,0,0,1],[2,0,1,1]],    // เขตเหมือง
 power:[[3,0,0,0],[3,0,1,0],[3,0,0,1],[3,0,1,1]],   // เขตโรงไฟฟ้า
 fin:[[1,1,1,0],[1,1,1,1],[2,1,0,0],[2,1,1,0],[2,1,1,1],[3,1,0,0],[3,1,1,0]],   // รอบตลาดหลักทรัพย์ ธนาคาร ธนาคารกลาง
 med:[[0,2,1,0],[0,2,1,1]],                                                   // ข้างโรงพยาบาล
 shop:[[2,2,1,0],[2,2,0,1],[2,2,1,1],[0,4,0,0],[0,4,1,0],[0,4,0,1],[0,4,1,1]],  // ย่านร้านค้า
 tech:[[1,3,0,1],[1,3,1,1],[2,3,0,0],[2,3,1,0],[2,3,0,1],[2,3,1,1]],            // ย่านเทค ข้างมหาวิทยาลัย
 ind:[[3,3,0,0],[3,3,1,0],[3,3,0,1],[3,3,1,1],[2,4,0,0],[2,4,1,0]],             // นิคมอุตสาหกรรม ข้างฐานจรวด
 ind2:[[1,4,0,1],[1,4,1,1],[3,2,0,0],[3,2,0,1]],
 res:[[0,3,0,1],[0,3,1,1]],
};
const SEC_Z={ 'การเงิน':['💰','#f2c14e',['fin','tech','res','shop','ind2','ind','med']], 'อสังหาริมทรัพย์':['🏘️','#e8956b',['fin','res','shop','tech','ind2','ind','med']],
 'เทคโนโลยี':['💻','#5fa2f5',['tech','ind2','fin','res','shop','ind','med']], 'สื่อสาร':['📡','#c27df0',['tech','res','shop','ind2','fin','ind','med']],
 'เฮลท์แคร์':['🩺','#4fc3a1',['med','shop','res','tech','ind2','fin','ind']], 'อุตสาหกรรม':['🏭','#9aa6b8',['fac','ind','ind2','tech','shop','fin','res','med']],
 'พลังงาน':['⛽','#e2553f',['oil','ind','ind2','shop','tech','fin','res','med']], 'วัสดุ':['🧱','#b08968',['mine','ind','ind2','shop','tech','fin','res','med']],
 'สาธารณูปโภค':['💡','#7fc8e8',['power','ind2','ind','shop','tech','fin','res','med']], 'สินค้าฟุ่มเฟือย':['🛍️','#ff8fbd',['shop','res','tech','ind2','fin','ind','med']],
 'สินค้าจำเป็น':['🛒','#8fd77c',['shop','res','ind2','tech','fin','ind','med']] };
const secZ=s=>SEC_Z[s]||['🏢','#c8d3df',['shop','res','tech','ind2','fin','ind','med']];
const hqHue=t=>{ let h=0; for(const ch of t) h=(h*31+ch.charCodeAt(0))%360; return h; };
function hqAssign(hq){ const free={}; Object.entries(HQ_CL).forEach(([k,v])=>free[k]=v.slice()); const out=[];
  const g={}; hq.forEach(d=>(g[d.sec]=g[d.sec]||[]).push(d));
  Object.entries(g).sort((a,b)=>b[1].length-a[1].length).forEach(([s,ds])=>{ const pref=secZ(s)[2];
    const best=pref.find(k=>free[k].length>=ds.length); const order=best?[best,...pref.filter(k=>k!==best)]:pref;
    ds.forEach(d=>{ const k=order.find(k=>free[k].length); if(k) out.push([d,free[k].shift()]); }); });
  return {out,free:Object.entries(free).flatMap(([k,v])=>v.map(c=>[k,c]))}; }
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
function hqBody(d,c,win){ const z=secZ(d.sec), hh=hqHue(d.t), v=(hh%5)*.07, col=mixC(z[1],'#ffffff',.3+v), sec=d.sec;
  const gx=c.gx+.3, gy=c.gy+.3, w=c.W-.6, dd=c.D-.6; let s='', top, sg;
  const office=(x,y,ww,de,h,cc)=>{ s+=box3(x,y,ww,de,h,cc,0,itint(cc,.45))+wins(x,y,ww,de,0,h,'L',Math.max(1,Math.round(h/30)),Math.max(1,Math.round(ww*1.6)),win)+wins(x,y,ww,de,0,h,'R',Math.max(1,Math.round(h/30)),Math.max(1,Math.round(de*1.6)),win); top=[x+ww/2,y+de/2,h]; sg=[x,y,ww,de,h]; };
  if(sec==='การเงิน'){ const h=105+(hh%4)*18, g=mixC('#9fc6e8',z[1],.25); s+=box3(gx+.15,gy+.15,w-.3,dd-.3,h,g,0,itint(g,.4))+wins(gx+.15,gy+.15,w-.3,dd-.3,0,h,'L',Math.round(h/16),4,(i,j)=>j%3?'#d8ecff':'#bfe0ff')+wins(gx+.15,gy+.15,w-.3,dd-.3,0,h,'R',Math.round(h/16),4,'#a9d2f5')+box3(gx+.45,gy+.45,w-.9,dd-.9,16,ishade(g,.1),h); top=[gx+w/2,gy+dd/2,h+16]; sg=[gx+.15,gy+.15,w-.3,dd-.3,h]; }
  else if(sec==='อสังหาริมทรัพย์'){ const h=120+(hh%3)*24; s+=box3(gx+.2,gy+.2,w-.4,dd-.4,h,col)+wins(gx+.2,gy+.2,w-.4,dd-.4,0,h,'L',Math.round(h/22),3,win)+wins(gx+.2,gy+.2,w-.4,dd-.4,0,h,'R',Math.round(h/22),3,win);
    for(let j=1;j<Math.round(h/22);j++){ const zz=j*h/Math.round(h/22); s+=pth([iso(gx+.2,gy+dd-.2,zz),iso(gx+w-.2,gy+dd-.2,zz),iso(gx+w-.2,gy+dd,zz),iso(gx+.2,gy+dd,zz)],'#f4f6fb',1.2); }
    top=[gx+w/2,gy+dd/2,h]; sg=[gx+.2,gy+.2,w-.4,dd-.4,h]; }
  else if(sec==='เทคโนโลยี'){ office(gx,gy+.3,w,dd-.3,70,col); s+=pth([iso(gx+.1,gy+dd,12),iso(gx+w-.1,gy+dd,12),iso(gx+w-.1,gy+dd,58),iso(gx+.1,gy+dd,58)],'#7fd3ff',1.5);
    const p=iso(gx+w-.4,gy+.7,70); s+='<path d="M'+f1(p[0])+' '+f1(p[1])+' v-14" stroke="'+K+'" stroke-width="3"/><ellipse cx="'+f1(p[0])+'" cy="'+f1(p[1]-22)+'" rx="18" ry="10" fill="#f4f6fb" stroke="'+K+'" stroke-width="2" transform="rotate(-25 '+f1(p[0])+' '+f1(p[1]-22)+')"/>'; }
  else if(sec==='สื่อสาร'){ office(gx,gy,w,dd,64,col); const p=iso(gx+w*.3,gy+dd*.3,64), x=f1(p[0]), y=f1(p[1]); s+='<path d="M'+(x-14)+' '+y+' L'+x+' '+(y-110)+' L'+(+x+14)+' '+y+' M'+(x-10)+' '+(y-30)+' L'+(+x+10)+' '+(y-30)+' M'+(x-6)+' '+(y-65)+' L'+(+x+6)+' '+(y-65)+' M'+(x-10)+' '+(y-30)+' L'+(+x+6)+' '+(y-65)+'" stroke="#e2455f" stroke-width="3" fill="none"/><circle class="blink" cx="'+x+'" cy="'+(y-112)+'" r="5" fill="#ff5c7a"/>'; top=[gx+w*.7,gy+dd*.7,64]; }
  else if(sec==='เฮลท์แคร์'){ office(gx,gy,w,dd,84,'#f7fbff'); s+=box3(gx,gy+dd-.04,w,.04,10,'#4fc3a1',60)+box3(gx+w-.04,gy,.04,dd,10,ishade('#4fc3a1',.1),60); }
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
  else office(gx,gy,w,dd,58+(hh%4)*16,col);
  if(!top){ top=[gx+w/2,gy+dd/2,58]; }
  if(!sg) sg=[gx,gy,w,dd,top[2]];
  return {s,top,sg}; }
function hqSVG(d,c,win){ const p=(typeof personaOf==='function')?personaOf(d):null, B=hqBody(d,c,win), big=['พลังงาน','วัสดุ','สาธารณูปโภค'].includes(d.sec)?72:92;
  return B.s+wallSign(B.sg[0],B.sg[1],B.sg[2],B.sg[3],Math.max(18,B.sg[4]-6),d.t,'#fff',K,20)+roofProp(B.top[0],B.top[1],B.top[2],big,p&&p.svg?p.svg:ICON.chart); }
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
  else if(k==='home'){ [[.4,.4],[2.4,.4],[.4,2.4],[2.4,2.4]].forEach(([x,y])=>{ s+=ihouse(c.gx+x,c.gy+y,1.3,1.2,N,win,r); }); }
  return s; }
function cityScene(hq){
  if(hq) CITY_HQ_LIST=hq; hq=CITY_HQ_LIST||[];
  const N=NIGHT_C, r=rng('city2'), win=N?'#ffe08a':'#bfe6ff', grass=N?'#3d7a4c':'#8fd16a', grass2=N?'#356c43':'#7fc75c', walk=N?'#9b927f':'#eadcbf', asphalt=N?'#4a5060':'#6b7180', sea=N?'#1f4f7a':'#5cc3ee';
  const SK=skyState(); let s='<defs><linearGradient id="seag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sea+'"/><stop offset="1" stop-color="'+(N?'#16385c':'#3aa6e0')+'"/></linearGradient></defs>';
  s+='<rect y="0" width="'+CW+'" height="900" fill="url(#cs)"/><g transform="translate('+((CW-1600)/2)+' 0)">'+skySVG(SK,'cs',700)+'</g>';
  // ทะเล
  s+='<rect y="760" width="'+CW+'" height="'+(CH-760)+'" fill="url(#seag)"/>';
  // เนินเขาไกลๆ ด้านหลัง
  for(let i=0;i<18;i++){ const x=i*(CW/17), y=560+Math.abs(i-8.5)*34; s+='<ellipse cx="'+f1(x)+'" cy="'+f1(y)+'" rx="'+f1(260+r()*80)+'" ry="'+f1(150+r()*40)+'" fill="'+(N?'#2b5a3d':(i%2?'#5fb35a':'#6cc064'))+'"/>'; }
  // หาด + แผ่นดิน
  const ring=(xa,ya,xb,yb,fill,st)=>pth([iso(xa,ya),iso(xb,ya),iso(xb,yb),iso(xa,yb)],fill,st);
  s+=ring(-5,-9,G+2.2,G+2.2,N?'#a8956a':'#f3d99b',0)+ring(-5,-9,G+1.2,G+1.2,N?'#2f6a42':'#79c25d',0)+ring(-.2,RY[0]-.7,G+.2,G+.2,walk,0);
  // คลื่น
  for(let i=0;i<40;i++){ const t=r(), side=r()<.5; const p=side?iso(G+2.6+r()*4,-4+t*(G+8)):iso(-4+t*(G+8),G+2.6+r()*4); s+='<path d="M'+f1(p[0])+' '+f1(p[1])+' q12 -8 24 0 q12 8 24 0" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>'; }
  // ถนน + บล็อก
  s+=pth([iso(RX[0]-.5,RY[0]-.5),iso(RX[4]+.5,RY[0]-.5),iso(RX[4]+.5,RY[5]+.5),iso(RX[0]-.5,RY[5]+.5)],asphalt,0);
  const hqCells=new Map(); const HA=hqAssign(hq); HQ_AT={};
  const conc=N?'#8a8f98':'#c9ccd2';
  HA.out.forEach(([d,cl])=>{ const c=cellRect(cl[0],cl[1],cl[2],cl[3]); hqCells.set(cl.join(','),d); HQ_AT[d.t]=Object.assign({c,sec:d.sec},frontOf(c)); });
  for(let bi=0;bi<4;bi++) for(let bj=0;bj<5;bj++){ const x0=RX[bi]+.5, y0=RY[bj]+.5, ind=bj===0;
    s+=quad(x0,y0,4,4,0,ind?ishade(conc,.12):walk,0)+quad(x0+.18,y0+.18,3.64,3.64,0,ind?conc:(bi+bj)%2?grass:grass2,0);
    for(let cx=0;cx<2;cx++) for(let cy=0;cy<2;cy++){ const d=hqCells.get([bi,bj,cx,cy].join(',')); if(d) s+=quad(x0+cx*2+.25,y0+cy*2+.25,1.5,1.5,0,mixC(secZ(d.sec)[1],ind?conc:grass,.55),0); } }
  // เส้นถนน + ทางม้าลาย
  const dash=(A,B)=>'<path d="M'+iso(...A).map(f1).join(' ')+' L'+iso(...B).map(f1).join(' ')+'" stroke="#ffd23f" stroke-width="3" stroke-dasharray="16 14" opacity=".9"/>';
  RX.forEach(v=>{ for(let i=0;i<RY.length-1;i++) s+=dash([v,RY[i]+.9],[v,RY[i+1]-.9]); });
  RY.forEach(v=>{ for(let i=0;i<RX.length-1;i++) s+=dash([RX[i]+.9,v],[RX[i+1]-.9,v]); RX.forEach(u=>{ for(let k=0;k<5;k++){ const o=-.36+k*.18; s+=pth([iso(u+o-.05,v+.55),iso(u+o+.05,v+.55),iso(u+o+.05,v+.8),iso(u+o-.05,v+.8)],'#f4f6fb',0); } }); });
  // วัตถุทั้งหมด เรียงตามระยะ (ไกลก่อน)
  const obj=[]; const add=(depth,str)=>obj.push([depth,str]);
  // ป่าและบ้านบนเนินรอบนอก (ด้านบนของเกาะ)
  for(let i=0;i<190;i++){ const side=r()<.5; const gx=side?-4.6+r()*4.3:-4.6+r()*(G+6.2), gy=side?-8.6+r()*(G+9.4):-8.6+r()*3.9; if(gx>G+.8||gy>G+.8) continue;
    if(r()<.13) add(gx+gy+1.2,ihouse(gx,gy,1,.9,N,win,r)); else add(gx+gy,tree(gx,gy,.8+r()*.5,N,r()<.25?'palm':'round')); }
  // ปาล์มริมหาด
  for(let i=0;i<34;i++){ const t=-3+r()*(G+5); const side=r()<.5; const [gx,gy]=side?[G+.6+r()*.8,t]:[t,G+.6+r()*.8]; add(gx+gy,tree(gx,gy,.9+r()*.3,N,'palm')); }
  // สถานที่
  Object.keys(PLACES).forEach(k=>{ const c=PLACES[k].c; add(c.gx+c.W+c.gy+c.D-(k==='park'?6:0),'<g class="pl" data-pl="'+k+'">'+placeSVG(k,N,win,r)+'</g>'); });
  // สำนักงาน
  HA.out.forEach(([d,cl])=>{ const c=HQ_AT[d.t].c; add(c.gx+c.gy+c.W+c.D,'<g class="pl" data-pl="hq:'+d.t+'">'+hqSVG(d,c,win)+'</g>'); });
  // ช่องว่าง: บ้าน + ต้นไม้
  HA.free.forEach(([key,cl])=>{ const c=cellRect(cl[0],cl[1],cl[2],cl[3]); add(c.gx+c.gy+3,districtFill(key,c,N,win,r)); });
  [['oil','⛽ เขตโรงกลั่น'],['fac','🏭 เขตโรงงาน'],['mine','⛏️ เขตเหมือง'],['power','⚡ เขตพลังงาน']].forEach(([k,t],i)=>{ const p=iso(RX[i]+2.5,RY[1]-.25); add(RX[i]+RY[1]+2.2,'<g transform="translate('+f1(p[0])+' '+f1(p[1])+')"><rect x="-4" y="-34" width="8" height="34" fill="#5c6b80"/><rect x="-74" y="-66" width="148" height="34" rx="8" fill="#ffd23f" stroke="'+K+'" stroke-width="2.5"/><text y="-43" text-anchor="middle" font-size="19" font-weight="900" fill="'+K+'" font-family="system-ui,sans-serif">'+t+'</text></g>'); });
  // ต้นไม้ริมทางในบล็อก
  for(let bi=0;bi<4;bi++) for(let bj=1;bj<5;bj++){ const x0=RX[bi]+.5, y0=RY[bj]+.5; [[.3,.3],[3.7,.3],[.3,3.7],[3.7,3.7]].forEach(([u,v],i)=>{ if(r()<.55) add(x0+u+y0+v,tree(x0+u,y0+v,.62,N,r()<.4?'palm':'round')); }); }
  // สวน: ต้นไม้รอบบ่อ
  const pk=PLACES.park.c; for(let i=0;i<10;i++){ const a=i/10*Math.PI*2, gx=pk.gx+2+Math.cos(a)*1.55, gy=pk.gy+2+Math.sin(a)*1.55; add(gx+gy,tree(gx,gy,.85,N,i%3?'round':'palm')); }
  // ฐานจรวด + หอนาฬิกา (วันที่จริง)
  const rk=cellRect(2,4,0,1,2,1); add(rk.gx+rk.gy+4.5,box3(rk.gx+.5,rk.gy+.5,3,1,10,'#9aa6b8')+roofProp(rk.gx+2,rk.gy+1,10,170,ICON.rocket));
  const ct=cellRect(3,4,0,0); const dt=new Date().toLocaleDateString('th-TH',{day:'numeric',month:'short'});
  add(ct.gx+ct.gy+3,box3(ct.gx+.6,ct.gy+.6,.9,.9,150,'#c0503a')+gable(ct.gx+.5,ct.gy+.5,1.1,1.1,150,40,'#7a2e22')+(()=>{ const p=iso(ct.gx+1.05,ct.gy+1.5,112); return '<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="20" fill="#fff" stroke="'+K+'" stroke-width="2"/><path d="M'+f1(p[0])+' '+f1(p[1])+' v-13 M'+f1(p[0])+' '+f1(p[1])+' l9 5" stroke="'+K+'" stroke-width="2.5"/>'; })()+wallSign(ct.gx+.6,ct.gy+.6,.9,.9,70,dt,'#fff',K,13));
  [[3,4,1,0],[3,4,0,1],[3,4,1,1]].forEach(cl=>{ const c=cellRect(...cl); add(c.gx+c.gy+3,ihouse(c.gx+.35,c.gy+.4,1.2,1.1,N,win,r)); add(c.gx+c.gy+3.5,tree(c.gx+1.6,c.gy+1.6,.8,N,'palm')); });
  obj.sort((a,b)=>a[0]-b[0]); s+=obj.map(o=>o[1]).join('');
  s+='<style>@keyframes spin{to{transform:rotate(360deg)}}.spinb{transform-box:fill-box;transform-origin:center;animation:spin 6s linear infinite}.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flk .5s ease-in-out infinite alternate}@keyframes flk{from{transform:scale(.85,.8)}to{transform:scale(1.1,1.15)}}.smoke{animation:smk 4s linear infinite;opacity:0}.smoke.s2{animation-delay:-1.3s}.smoke.s3{animation-delay:-2.6s}@keyframes smk{0%{transform:translate(0,0) scale(.6);opacity:.9}100%{transform:translate(26px,-80px) scale(1.8);opacity:0}}.blink{animation:blk 1.2s steps(2) infinite}@keyframes blk{50%{opacity:.2}}</style>';
  return '<svg id="citysvg" viewBox="0 0 '+CW+' '+CH+'" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute">'+s+'</svg>';
}
/* ---------- ขนาด/ตำแหน่งบนจอ: ซูมได้ (CITY_Z) เลื่อนได้ (CITY_PX/PY) ---------- */
let CITY_PX=0, CITY_PY=0, CITY_Z=1;
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
const CITY_C=iso(11,9);
function cityFit(){ const W=innerWidth,H=innerHeight, wide=W/H>=1.25, top=wide?70:150, avH=H-top;
  const s=(wide?clampN(W/2300,.5,.85):.42)*CITY_Z, mw=CW*s, mh=CH*s; let ox,oy;
  const c=W/2-CITY_C[0]*s; if(mw>W+1){ CITY_PX=clampN(CITY_PX,W-mw-c,-c); ox=c+CITY_PX; } else { CITY_PX=0; ox=(W-mw)/2; }
  const cy=top+avH/2-CITY_C[1]*s; if(mh>avH+1){ CITY_PY=clampN(CITY_PY,H-mh-cy,top-cy); oy=cy+CITY_PY; } else { CITY_PY=0; oy=top+(avH-mh)/2; }
  return {s,slice:wide,ox,oy}; }
function zoomCity(f,mx,my){ const a=cityFit(), wx=(mx-a.ox)/a.s, wy=(my-a.oy)/a.s; CITY_Z=clampN(CITY_Z*f,.55,2.2); const b=cityFit();
  CITY_PX+=(mx-wx*b.s)-b.ox; CITY_PY+=(my-wy*b.s)-b.oy; positionCity(); }
function positionCity(){ const e=document.getElementById('citysvg'); if(!e) return; const f=cityFit(); e.style.left=f.ox+'px'; e.style.top=f.oy+'px'; e.style.width=(CW*f.s)+'px'; e.style.height=(CH*f.s)+'px'; }
function cityToScreen(x,y){ const f=cityFit(); return {x:f.ox+x*f.s,y:f.oy+y*f.s,s:f.s}; }
function gridToScreen(gx,gy){ const p=iso(gx,gy); return cityToScreen(p[0],p[1]); }
/* ---------- เดินตามถนน ---------- */
const onV=p=>RX.some(v=>Math.abs(p[0]-v)<1e-3)&&p[1]>=RY[0]-1e-3&&p[1]<=RY[5]+1e-3, onH=p=>RY.some(v=>Math.abs(p[1]-v)<1e-3)&&p[0]>=RX[0]-1e-3&&p[0]<=RX[4]+1e-3;
const bestR=(L,f)=>L.reduce((a,b)=>f(b)<f(a)?b:a);
function route(A,B){
  if(onV(A)&&onV(B)){ if(Math.abs(A[0]-B[0])<1e-3) return [B]; const v=bestR(RY,v=>Math.abs(A[1]-v)+Math.abs(B[1]-v)); return [[A[0],v],[B[0],v],B]; }
  if(onV(A)&&onH(B)) return [[A[0],B[1]],B];
  if(onH(A)&&onV(B)) return [[B[0],A[1]],B];
  if(Math.abs(A[1]-B[1])<1e-3) return [B]; const v=bestR(RX,v=>Math.abs(A[0]-v)+Math.abs(B[0]-v)); return [[v,A[1]],[v,B[1]],B]; }
function placeOf(k){ if(k&&k.startsWith('hq:')) return HQ_AT[k.slice(3)]||PLACES.home; return PLACES[k]||PLACES.home; }
