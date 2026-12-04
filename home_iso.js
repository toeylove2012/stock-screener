/* บ้านของฉัน แบบมุมเฉียง (isometric) ให้เข้าชุดกับเมือง: สนามหน้าบ้าน + ห้องในบ้าน
   ใช้ข้อมูลเดิมจาก decor.js (ของตกแต่งจากหุ้นในบ้าน) และ interior.js (รายชื่อห้อง/ของในห้อง) — วาดใหม่ทั้งหมด */
const HK='#2b2840';
const hf=v=>Math.round(v*10)/10;
const hpath=(pts,fill,st)=>'<path d="M'+pts.map(p=>hf(p[0])+' '+hf(p[1])).join('L')+'Z" fill="'+fill+'"'+(st===0?'':' stroke="'+HK+'" stroke-width="'+(st||2)+'" stroke-linejoin="round"')+'/>';
const hmix=(a,b,t)=>mixC(a,b,t);
function isoKit(OX,OY,TW,TH){
  const P=(gx,gy,z)=>[OX+(gx-gy)*TW/2, OY+(gx+gy)*TH/2-(z||0)];
  const quad=(gx,gy,w,d,z,fill,st)=>hpath([P(gx,gy,z),P(gx+w,gy,z),P(gx+w,gy+d,z),P(gx,gy+d,z)],fill,st);
  const box=(gx,gy,w,d,h,col,z0,top)=>{ z0=z0||0; return hpath([P(gx,gy+d,z0),P(gx+w,gy+d,z0),P(gx+w,gy+d,z0+h),P(gx,gy+d,z0+h)],col)
    +hpath([P(gx+w,gy,z0),P(gx+w,gy+d,z0),P(gx+w,gy+d,z0+h),P(gx+w,gy,z0+h)],hmix(col,HK,.22))+quad(gx,gy,w,d,z0+h,top||hmix(col,'#ffffff',.25)); };
  const wins=(gx,gy,w,d,z0,h,side,rows,cols,col)=>{ let s=''; const len=side==='L'?w:d;
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){ const u0=(i+.25)*len/cols, u1=(i+.75)*len/cols, za=z0+(j+.28)*h/rows, zb=z0+(j+.78)*h/rows, Q=(u,z)=>side==='L'?P(gx+u,gy+d,z):P(gx+w,gy+u,z);
      s+=hpath([Q(u0,za),Q(u1,za),Q(u1,zb),Q(u0,zb)],col,1.5); } return s; };
  const gable=(gx,gy,w,d,z,rh,col)=>{ const m=gy+d/2; return hpath([P(gx,gy,z),P(gx+w,gy,z),P(gx+w,m,z+rh),P(gx,m,z+rh)],hmix(col,HK,.1))
    +hpath([P(gx,gy+d,z),P(gx+w,gy+d,z),P(gx+w,m,z+rh),P(gx,m,z+rh)],col)+hpath([P(gx+w,gy,z),P(gx+w,gy+d,z),P(gx+w,m,z+rh)],hmix(col,HK,.3)); };
  const tree=(gx,gy,s,N,palm)=>{ const p=P(gx,gy), x=hf(p[0]), y=hf(p[1]), g1=N?'#2f6b45':'#46a84f', g2=N?'#3c8456':'#68c463';
    if(palm) return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+16*s+'" ry="'+7*s+'" fill="#000" opacity=".15"/><path d="M'+x+' '+y+' q'+6*s+' '+(-30*s)+' '+2*s+' '+(-62*s)+'" stroke="#9a6b43" stroke-width="'+6*s+'" fill="none" stroke-linecap="round"/>'+[[-34,-4],[34,-2],[-22,14],[24,16],[0,-22]].map(([dx,dy])=>'<path d="M'+hf(+x+2*s)+' '+hf(y-62*s)+' q'+hf(dx*s*.5)+' '+hf((dy-18)*s)+' '+hf(dx*s)+' '+hf(dy*s+12*s)+' q'+hf(-dx*s*.35)+' '+hf(-12*s)+' '+hf(-dx*s)+' '+hf(-dy*s-12*s)+'" fill="'+g2+'" stroke="'+HK+'" stroke-width="1.3"/>').join('');
    return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+20*s+'" ry="'+9*s+'" fill="#000" opacity=".15"/><rect x="'+hf(x-3*s)+'" y="'+hf(y-22*s)+'" width="'+hf(6*s)+'" height="'+hf(22*s)+'" fill="#8a5a3a" stroke="'+HK+'" stroke-width="1.2"/><circle cx="'+x+'" cy="'+hf(y-40*s)+'" r="'+hf(23*s)+'" fill="'+g1+'" stroke="'+HK+'" stroke-width="1.6"/><circle cx="'+hf(x-7*s)+'" cy="'+hf(y-47*s)+'" r="'+hf(13*s)+'" fill="'+g2+'"/>'; };
  return {P,quad,box,wins,gable,tree};
}
/* ---------------- สนามหน้าบ้าน ---------------- */
const YG=12; // แปลงที่ดิน 12x12 ช่อง
const YK=isoKit(800,170,120,60);
const YSLOT={drive:[[8.6,4.1],[10.6,4.1]],back:[[7.4,.8],[9.2,.8],[11,.8],[.8,7.6],[.8,9.6]],yard:[[3,8.6],[5.3,7.9],[6.9,9.7],[3.7,10.9],[8.3,10.7],[5.7,11.2],[10.7,11],[1.9,10.3]],sky:[[1040,110],[640,80],[1330,95]],pond:[[10.3,7.9]]};
function homeIsoScene(list,N){
  const r=rng('home-iso'), K=YK, P=K.P, win=N?'#ffe08a':'#bfe6ff';
  // 🧱 ของที่ย้ายได้ (แบบ Hay Day): ตำแหน่งที่ผู้ใช้จัดเอง (game.js เก็บใน localStorage 'yard')
  const YP=(!window.VIEW&&typeof window.yardPos==='function')?window.yardPos():{}, ST=(!window.VIEW&&typeof window.yardStored==='function')?window.yardStored():new Set(), ED=!!window.YEDIT;
  const at=(id,gx,gy)=>YP[id]?[YP[id][0],YP[id][1],YP[id][2]||0]:[gx,gy,0];
  const mvG=(id,gx,gy,flip,inner)=>{ const p=P(gx,gy); return '<g class="yo" data-id="'+id+'" data-gx="'+gx+'" data-gy="'+gy+'" data-bx="'+hf(p[0])+'" data-by="'+hf(p[1])+'">'+(flip?'<g transform="translate('+hf(2*p[0])+' 0) scale(-1 1)">'+inner+'</g>':inner)+'</g>'; };
  const S=skyState(); let s='<rect width="1600" height="900" fill="'+(N?'#3f7a5c':'#86d47f')+'"/><rect width="1600" height="330" fill="url(#hs)"/>'+skySVG(S,'hs',330);
  if(S.phase!=='night') s+=Array.from({length:4},(_,i)=>'<g class="drift" style="animation-delay:-'+(i*13)+'s;animation-duration:'+(60+i*9)+'s"><g transform="translate(0,'+(40+i*40)+')" fill="#fff" opacity=".9"><ellipse rx="60" ry="22"/><ellipse cx="34" cy="-12" rx="38" ry="26"/><ellipse cx="-34" cy="-5" rx="30" ry="18"/></g></g>').join('');
  // เนินไกล + ทุ่งหญ้า
  s+='<path d="M0 330 Q200 250 420 300 T860 280 T1300 290 T1600 270 V420 H0Z" fill="'+(N?'#2d5a4a':'#6cc064')+'"/><path d="M0 360 Q300 300 620 350 T1200 330 T1600 340 V900 H0Z" fill="'+(N?'#35684f':'#7ccb6f')+'"/>';
  // แปลงที่ดิน (ยกขอบ)
  s+=hpath([P(0,YG),P(YG,YG),P(YG,YG,-22),P(0,YG,-22)],N?'#6b5a44':'#b8946a',0)+hpath([P(YG,0),P(YG,YG),P(YG,YG,-22),P(YG,0,-22)],N?'#5e4f3c':'#a07a52',0);
  s+=K.quad(0,0,YG,YG,0,N?'#3d7a4c':'#93d36e',0);
  for(let i=0;i<YG;i++) for(let j=0;j<YG;j++) if((i+j)%2) s+=K.quad(i,j,1,1,0,N?'#3a744a':'#8bcc66',0);
  const h=houseStyleOf(list), sz=h.size, hw=[3.2,4,5][sz-1], hd=[3,3.4,4][sz-1], hx=1.4, hy=1.4, floors=sz, H=floors*58+16;
  // ทางรถ + ทางเดิน + บ่อ
  s+=K.quad(hx+hw+.4,3.2,YG-hx-hw-.4,1.8,0,N?'#4a5060':'#8f97a6',0);
  for(let i=0;i<7;i++){ const gy=hy+hd+.3+i*1.05; if(gy>YG-.6) break; s+=K.quad(hx+hw/2-.45,gy,.9,.75,0,N?'#a68b6a':'#efe0c2',1.2); }
  let gnd=''; if(!ST.has('pond')){ const pa=at('pond',10.3,7.9), pc=P(pa[0],pa[1]); gnd+=mvG('pond',pa[0],pa[1],0,'<ellipse cx="'+hf(pc[0])+'" cy="'+hf(pc[1])+'" rx="150" ry="75" fill="'+(N?'#6b5a44':'#d9c49a')+'"/><ellipse cx="'+hf(pc[0])+'" cy="'+hf(pc[1])+'" rx="134" ry="65" fill="'+(N?'#2a4f7a':'#6ec6f0')+'" stroke="'+HK+'" stroke-width="2"/><ellipse cx="'+hf(pc[0]-30)+'" cy="'+hf(pc[1]-12)+'" rx="50" ry="12" fill="#fff" opacity=".35"/>'); }
  if(ED){ s+='<g id="ygrid" opacity=".35">'; for(let i=0;i<=YG;i++) s+='<path d="M'+P(i,0).map(hf).join(' ')+' L'+P(i,YG).map(hf).join(' ')+' M'+P(0,i).map(hf).join(' ')+' L'+P(YG,i).map(hf).join(' ')+'" stroke="#fff" stroke-width="1.5"/>'; s+='</g>'; }
  s+=gnd;
  // รั้วด้านหลัง
  const obj=[]; const add=(d,str)=>obj.push([d,str]);
  for(let i=0;i<=YG*2;i++){ const u=i/2; [[u,0],[0,u]].forEach(([gx,gy],k)=>{ if(k===1&&u===0) return; const p=P(gx,gy); add(gx+gy-.5,'<path d="M'+hf(p[0]-4)+' '+hf(p[1])+' v-30 l4 -6 l4 6 v30Z" fill="'+(N?'#cfc3b0':'#ffffff')+'" stroke="'+HK+'" stroke-width="1.2"/>'); }); }
  add(-1,'<path d="M'+P(0,0,18).map(hf).join(' ')+' L'+P(YG,0,18).map(hf).join(' ')+' M'+P(0,0,18).map(hf).join(' ')+' L'+P(0,YG,18).map(hf).join(' ')+'" stroke="'+(N?'#cfc3b0':'#ffffff')+'" stroke-width="5"/>');
  // บ้าน
  const pal={modern:['#e8eef5','#2a2f3a'],classic:['#fff6da','#8a6a3a'],brick:['#c0603a','#5c3a2a'],clinic:['#ffffff','#2f7de1'],pop:['#ffb3d1','#7a5cff'],farmhouse:['#fff1c9','#3fa34d'],cottage:['#ffe2c4','#e2553f']}[h.style]||['#ffe2c4','#e2553f'];
  let hs=K.box(hx,hy,hw,hd,H,N?hmix(pal[0],'#2b3050',.35):pal[0]);
  if(h.style==='brick') for(let k=1;k<H/14;k++){ const z=k*14; hs+='<path d="M'+P(hx,hy+hd,z).map(hf).join(' ')+' L'+P(hx+hw,hy+hd,z).map(hf).join(' ')+' L'+P(hx+hw,hy,z).map(hf).join(' ')+'" stroke="#8a3a2a" stroke-width="1" fill="none" opacity=".5"/>'; }
  hs+=K.wins(hx,hy,hw,hd,0,H,'L',floors,Math.round(hw*1.2),h.style==='modern'?'#9fd8ff':win)+K.wins(hx,hy,hw,hd,0,H,'R',floors,Math.round(hd*1.1),h.style==='modern'?'#9fd8ff':win);
  if(h.style==='classic') for(let i=0;i<5;i++){ const u=hx+.3+i*(hw-.6)/4; hs+=hpath([P(u-.07,hy+hd+.05,0),P(u+.07,hy+hd+.05,0),P(u+.07,hy+hd+.05,H-8),P(u-.07,hy+hd+.05,H-8)],'#f6ecd2',1.2); }
  // ประตู (หน้าซ้าย)
  const dx=hx+hw/2; hs+=hpath([P(dx-.35,hy+hd+.01,0),P(dx+.35,hy+hd+.01,0),P(dx+.35,hy+hd+.01,48),P(dx-.35,hy+hd+.01,48)],'#8a5a3c',1.8)+'<circle cx="'+hf(P(dx+.22,hy+hd,24)[0])+'" cy="'+hf(P(dx+.22,hy+hd,24)[1])+'" r="3" fill="#ffd86b"/>';
  hs+=K.box(dx-.6,hy+hd,1.2,.35,6,'#d9d2c4');
  // หลังคา
  if(h.style==='modern') hs+=K.box(hx-.15,hy-.15,hw+.3,hd+.3,10,pal[1],H);
  else hs+=K.gable(hx-.2,hy-.2,hw+.4,hd+.4,H,62+sz*8,pal[1]);
  if(h.style==='brick'||h.style==='cottage') hs+=K.box(hx+hw*.7,hy+.4,.45,.45,90+sz*10,h.style==='brick'?'#5c3a2a':'#b5523b',H-20);
  if(h.style==='clinic'){ const p=P(dx,hy+hd/2,H+70); hs+='<rect x="'+hf(p[0]-10)+'" y="'+hf(p[1]-30)+'" width="20" height="50" fill="#e2455f"/><rect x="'+hf(p[0]-25)+'" y="'+hf(p[1]-15)+'" width="50" height="20" fill="#e2455f"/>'; }
  const topZ=H+(h.style==='modern'?10:0);
  // ของตกแต่ง (จากหุ้นในบ้าน ไม่บอกว่ามาจากตัวไหน)
  const used={}, byK={}, roof=[];
  list.slice(0,20).forEach(d=>{ const Pp=typeof personaOf==='function'?personaOf(d):null; if(!Pp) return; const k=DECOR_OF[Pp.prop]; if(!k||byK[k]) return; byK[k]=1;
    const sl=DECOR_SLOT[k]||'yard', i=used[sl]||0; used[sl]=i+1;
    if(sl==='roof'){ if(i<3){ const p=P(hx+.8+i*(hw-1.6)/2,hy+hd/2,topZ+(h.style==='modern'?0:20)); roof.push(decoSVG(k,hf(p[0]),hf(p[1]),N)); } return; }
    if(sl==='sky'){ const q=YSLOT.sky[i]; if(q) s+=decoSVG(k,q[0],q[1],N); return; }
    const q0=YSLOT[sl]&&YSLOT[sl][i]; if(!q0) return; const id='stk:'+k; if(ST.has(id)) return; const q=at(id,q0[0],q0[1]), p=P(q[0],q[1]);
    add(q[0]+q[1],mvG(id,q[0],q[1],q[2],'<ellipse cx="'+hf(p[0])+'" cy="'+hf(p[1])+'" rx="44" ry="14" fill="#000" opacity=".12"/>'+decoSVG(k,hf(p[0]),hf(p[1]),N))); });
  add(hx+hw+hy+hd,'<g id="myhouse">'+hs+roof.join('')+'</g>');
  // ต้นไม้ + ดอกไม้
  [[.9,4.4,1,0],[.9,6,.8,1],[11.2,2.2,1,0],[6.6,1,.8,0],[11.3,6.2,.9,1],[1,11.2,.9,1],[11.4,11.4,1,0]].forEach(([gx,gy,k,p],i)=>{ const id='tree'+i; if(ST.has(id)) return; const q=at(id,gx,gy); add(q[0]+q[1],mvG(id,q[0],q[1],q[2],K.tree(q[0],q[1],k,N,p))); });
  // ของที่ซื้อจากร้าน (ซื้อซ้ำได้หลายชิ้น)
  if(!window.VIEW&&typeof window.yardBuys==='function'&&typeof window.decorDraw==='function') window.yardBuys().forEach(b=>{ if(ST.has(b.id)) return; const q=at(b.id,b.gx,b.gy), p=P(q[0],q[1]); add(q[0]+q[1],mvG(b.id,q[0],q[1],q[2],window.decorDraw(b.k,Math.round(p[0]),Math.round(p[1]),N))); });
  for(let i=0;i<60;i++){ const gx=.4+r()*(YG-.8), gy=.4+r()*(YG-.8); if(gx>hx-.5&&gx<hx+hw+.5&&gy>hy-.5&&gy<hy+hd+.5) continue; const p=P(gx,gy), c=['#ff8fbd','#ffd36b','#ffffff','#c9b6ff'][i%4]; add(gx+gy-.3,'<circle cx="'+hf(p[0])+'" cy="'+hf(p[1])+'" r="4" fill="'+c+'"/><circle cx="'+hf(p[0])+'" cy="'+hf(p[1])+'" r="1.6" fill="#ffb020"/>'); }
  // ป้ายชื่อบ้าน
  const lab={modern:'บ้านกระจกไฮเทค',classic:'คฤหาสน์เสาโรมัน',brick:'บ้านโรงงานอิฐ',clinic:'บ้านขาวสะอาด',pop:'บ้านสีลูกกวาด',farmhouse:'บ้านไร่อบอุ่น',cottage:'บ้านกระท่อมน่ารัก'}[h.style]||'บ้านของฉัน';
  const sa=at('sign',dx+.9,YG-.4), lp=P(sa[0],sa[1]); if(!ST.has('sign')) add(sa[0]+sa[1],mvG('sign',sa[0],sa[1],0,'<g transform="translate('+hf(lp[0])+' '+hf(lp[1])+')"><rect x="-4" y="-40" width="8" height="40" fill="#8a5a3a"/><rect x="-90" y="-74" width="180" height="38" rx="8" fill="#fff6dc" stroke="'+HK+'" stroke-width="2.5"/><text y="-49" text-anchor="middle" font-size="17" font-weight="800" fill="#6b4a2a" font-family="system-ui,sans-serif">'+lab+'</text>'+(window.HOME_SIGN&&!window.VIEW?'<rect x="-78" y="-112" width="156" height="32" rx="7" fill="#fff" stroke="'+HK+'" stroke-width="2.5"/><text y="-90" text-anchor="middle" font-size="16" font-weight="800" fill="'+window.HOME_SIGN.c+'" font-family="system-ui,sans-serif">'+window.HOME_SIGN.t+'</text>':'')+'</g>'));
  if(N) for(let i=0;i<16;i++) s+='<circle class="flt" style="animation-delay:-'+(r()*9).toFixed(1)+'s" cx="'+hf(r()*1600)+'" cy="'+hf(420+r()*440)+'" r="2.5" fill="#fff59b"/>';
  if(ED){ const ma2=at('mail',hx+hw/2-1.1,YG-.45), m2=P(ma2[0],ma2[1]), x=hf(m2[0]), y=hf(m2[1]); add(ma2[0]+ma2[1],mvG('mail',ma2[0],ma2[1],0,'<g transform="translate('+(x-40)+' '+(y-115)+') scale(1.25)"><rect x="26" y="44" width="8" height="44" fill="#8a5a3a" stroke="#1d2230" stroke-width="2"/><path d="M8 46 V26 a16 16 0 0 1 32 0 V46 Z" fill="#3d7ad6" stroke="#1d2230" stroke-width="2.5"/></g>')); }
  obj.sort((a,b)=>a[0]-b[0]); s+='<g id="yobj">'+obj.map(o=>o[1]).join('')+'</g>';
  // กรอบบ้าน (พิกัดภาพ) สำหรับปุ่มเข้าบ้าน
  const c1=P(hx,hy+hd,0), c2=P(hx+hw,hy,0), c3=P(hx,hy,topZ+80), bot=P(hx+hw,hy+hd,0);
  const box={x:c1[0],y:c3[1],w:c2[0]-c1[0],h:bot[1]-c3[1]};
  const ma=at('mail',dx-1.1,YG-.45), mp=P(ma[0],ma[1]);   // ตำแหน่งตู้จดหมายหน้าบ้าน (ปุ่มจริงวาดทับใน game.js เพื่อให้ธงขยับตามจดหมายใหม่)
  return {svg:'<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>',box,mail:(ED||ST.has('mail'))?null:{x:mp[0],y:mp[1]},foot:{x:hx,y:hy,w:hw,d:hd},style:h,n:Object.keys(byK).length,label:(sz===3?'คฤหาสน์ · ':sz===2?'2 ชั้น · ':'')+lab+(h.sec?' (สายหลัก: '+h.sec+')':'')};
}
/* ---------------- ห้องในบ้าน ---------------- */
const RW=7, RD=6, RH=250;
const RK=isoKit(475,290,96,48);
/* ช่องวางของในห้อง: f=พื้น [gx,gy,สเกล] · R/L=ผนังขวา/ซ้าย [ตำแหน่ง,ความสูง,สเกล] · t=บนโต๊ะ/ชั้น [gx,gy,z,สเกล] · c=แขวนเพดาน [gx,gy,สเกล] */
const ISL={
 living:{tv:[['R',2.6,118,.8]],wall:[['L',4.7,150,1],['R',.9,165,.9]],floor:[['f',1.3,2.4,1],['f',4.3,2.9,1],['f',2.6,5.1,1],['f',5.9,4.6,1],['f',6.3,2.6,.9]],ceiling:[['c',2.8,2.8,1],['c',5.2,4.4,1]],shelf:[['t',5.6,.55,128,.9],['t',5.6,.55,78,.9],['t',5.6,.55,28,.9]]},
 kitchen:{counter:[['t',2.6,.5,62,1.2],['t',3.9,.5,62,1.2],['t',5.2,.5,62,1.2]],fridge:[['f',.9,2,1.1]],wall:[['R',4,175,1]],floor:[['f',2.4,3.9,1.1],['f',4.6,4.3,1.1]],window:[['L',2.9,105,1.1]]},
 office:{desk:[['t',4.1,2.7,48,1.3]],shelf:[['t',.55,4,128,1],['t',.55,4.2,78,1],['t',.55,4.4,28,1]],wall:[['R',2,160,1.2],['R',5.8,150,1]],floor:[['f',5.9,4.7,1.2],['f',2,5.2,1.1]],window:[['L',1.6,110,1.1]]},
 bedroom:{floor:[['f',1.5,4.7,1.1],['f',1.6,2.2,1],['f',5.2,4.8,1.1]],shelf:[['t',2.6,.55,34,1]],ceiling:[['c',3.6,3,1.1]],wall:[['L',3.6,150,1]]},
 bath:{shelf:[['R',5.6,150,1.1],['R',6.4,150,1.1]],floor:[['f',3.2,4.4,1.1]]},
 garage:{bay:[['f',2.4,3.3,2.6],['f',5,3.6,2.6]],wall:[['R',5.6,150,1.2],['R',1.6,150,1]],floor:[['f',6.2,5.2,1.3],['f',3.6,5.4,1.1],['f',1,5.3,1.1]]}};
function allocIso(list){
  const out={}, used={}, byK={}; ROOMS.forEach(r=>out[r.id]=[]);
  const place=(it,room)=>{ for(const sl of (ITEM_SLOTS[it.k]||['floor'])){ const S=ISL[room][sl]; if(!S) continue; const key=room+':'+sl, i=used[key]||0; if(i<S.length){ used[key]=i+1; it.pos=S[i]; it.room=room; out[room].push(it); return true; } } return false; };
  list.forEach(d=>{ const Pp=typeof personaOf==='function'?personaOf(d):null; if(!Pp) return; const k=DECOR_OF[Pp.prop]; if(!k||!IN_ITEM[k]) return;
    if(byK[k]){ byK[k].who.push(d.t); return; } const it={k,who:[d.t],name:IN_ITEM[k][0]}; byK[k]=it;
    if(!place(it,ROOM_OF[k]||'living')) place(it,'living')||place(it,'bedroom')||place(it,'office'); });
  return out; }
function roomShell(L,room){
  const K=RK, P=K.P; const W={wall:['#cbbd9f','#e8dcc0','#f4ead8','#eaf2ff','#fff6e8'][L],floor:['#9a6f4a','#b98656','#c99766','#d0a070','#8a5a3c'][L]};
  if(room==='bath'){ W.wall=L>=2?'#dff5f5':'#cfc8b0'; W.floor=L>=2?'#e8f4f6':'#bfb59a'; }
  if(room==='garage'){ W.wall='#c8ccd4'; W.floor=L>=2?'#a3a9b4':'#8f8f86'; }
  if(room==='kitchen'&&L>=2) W.floor='#e8e0d0';
  let s='<rect width="1000" height="620" fill="#2b3040"/>';
  // ผนังขวา (ตาม gx) และซ้าย (ตาม gy)
  s+=hpath([P(0,0,0),P(RW,0,0),P(RW,0,RH),P(0,0,RH)],W.wall,2.5)+hpath([P(0,0,0),P(0,RD,0),P(0,RD,RH),P(0,0,RH)],hmix(W.wall,HK,.12),2.5);
  if(L>=4||(L>=3&&room==='bedroom')) for(let i=1;i<RW*3;i++){ const u=i/3; s+='<path d="M'+P(u,0,8).map(hf).join(' ')+' L'+P(u,0,RH-4).map(hf).join(' ')+'" stroke="'+hmix(W.wall,'#c9a24a',.35)+'" stroke-width="2" opacity=".5"/>'; }
  if(room==='bath') for(let k=1;k<9;k++){ const z=k*26; s+='<path d="M'+P(0,RD,z).map(hf).join(' ')+' L'+P(0,0,z).map(hf).join(' ')+' L'+P(RW,0,z).map(hf).join(' ')+'" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>'; }
  // พื้น
  s+=K.quad(0,0,RW,RD,0,W.floor,2.5);
  if(room==='bath'||(room==='kitchen'&&L>=2)) { for(let i=1;i<RW;i++) s+='<path d="M'+P(i,0).map(hf).join(' ')+' L'+P(i,RD).map(hf).join(' ')+'" stroke="#fff" stroke-width="1.5" opacity=".6"/>'; for(let j=1;j<RD;j++) s+='<path d="M'+P(0,j).map(hf).join(' ')+' L'+P(RW,j).map(hf).join(' ')+'" stroke="#fff" stroke-width="1.5" opacity=".6"/>'; }
  else if(room!=='garage') for(let j=1;j<RD*2;j++) s+='<path d="M'+P(0,j/2).map(hf).join(' ')+' L'+P(RW,j/2).map(hf).join(' ')+'" stroke="'+HK+'" stroke-width="1" opacity=".18"/>';
  // บัวพื้น / คิ้วเพดาน
  s+='<path d="M'+P(0,RD,8).map(hf).join(' ')+' L'+P(0,0,8).map(hf).join(' ')+' L'+P(RW,0,8).map(hf).join(' ')+'" stroke="'+hmix(W.wall,HK,.35)+'" stroke-width="5" fill="none"/>';
  if(L>=4) s+='<path d="M'+P(0,RD,RH-6).map(hf).join(' ')+' L'+P(0,0,RH-6).map(hf).join(' ')+' L'+P(RW,0,RH-6).map(hf).join(' ')+'" stroke="#c9a24a" stroke-width="7" fill="none"/>';
  // หน้าต่างผนังซ้าย
  if(room!=='garage'){ const a=1.9, b=3.5; s+=hpath([P(0,a,80),P(0,b,80),P(0,b,190),P(0,a,190)],L===0?'#9ab8c8':'#9bd8ff',3)+'<path d="M'+P(0,(a+b)/2,80).map(hf).join(' ')+' L'+P(0,(a+b)/2,190).map(hf).join(' ')+' M'+P(0,a,135).map(hf).join(' ')+' L'+P(0,b,135).map(hf).join(' ')+'" stroke="'+HK+'" stroke-width="2"/>';
    s+=hpath([P(.02,a+.2,78),P(.02,b-.2,78),P(1.6,b-.2,0),P(1.6,a+.2,0)],'#fff6c4',0).replace('/>',' opacity=".18"/>');
    if(L>=2) s+='<path d="M'+P(0,a-.2,200).map(hf).join(' ')+' Q'+P(0,a-.1,130).map(hf).join(' ')+' '+P(0,a-.15,70).map(hf).join(' ')+' M'+P(0,b+.2,200).map(hf).join(' ')+' Q'+P(0,b+.1,130).map(hf).join(' ')+' '+P(0,b+.15,70).map(hf).join(' ')+'" stroke="#7a5cff" stroke-width="12" fill="none" opacity=".85"/>'; }
  // สภาพตามเลเวล
  if(L===0) s+='<path d="M'+P(3,0,200).map(hf).join(' ')+' l8 24 -12 18 14 26" stroke="#6a5a3a" stroke-width="3" fill="none"/><path d="M'+P(0,0,RH).map(hf).join(' ')+' l40 10 M'+P(0,0,RH).map(hf).join(' ')+' l10 36 M'+P(0,0,RH).map(hf).join(' ')+' l30 28" stroke="#fff" stroke-width="1" opacity=".7"/>'+'<ellipse cx="'+hf(P(4,4)[0])+'" cy="'+hf(P(4,4)[1])+'" rx="50" ry="14" fill="#5a4a2a" opacity=".25"/>';
  if(L>=2&&room!=='bath'&&room!=='garage'){ const c=P(room==='office'?3.6:room==='bedroom'?2.4:2.9,room==='living'?2.9:3.4); s+='<ellipse cx="'+hf(c[0])+'" cy="'+hf(c[1])+'" rx="150" ry="75" fill="'+(L>=4?'#a8202f':'#e2455f')+'" opacity=".85"/><ellipse cx="'+hf(c[0])+'" cy="'+hf(c[1])+'" rx="126" ry="62" fill="none" stroke="#ffd23f" stroke-width="3" stroke-dasharray="10 8"/>'; }
  return s; }
function roomFurniture(L,room){
  const K=RK, P=K.P, o=[]; const add=(d,s)=>o.push([d,s]); const wood=L>=3?'#a06a3c':'#8a5a3c';
  if(room==='living'){ add(5.6,K.box(5,.05,1.3,.6,170,wood)+[40,90,140].map(z=>K.box(5,.05,1.3,.6,4,hmix(wood,HK,.2),z)).join(''));
    add(6.5,K.box(1.6,4.3,2.8,.9,34,L>=2?'#3fa3a3':'#8a7a6a')+K.box(1.6,5,2.8,.25,64,L>=2?'#2f8a8a':'#7a6a5a')+K.box(1.4,4.3,.25,.95,46,L>=2?'#2f8a8a':'#7a6a5a')+K.box(4.4,4.3,.25,.95,46,L>=2?'#2f8a8a':'#7a6a5a'));
    add(3.6,K.box(1.8,.1,1.4,.45,32,wood)); if(L>=3) add(1.2,K.box(.25,1,.5,.5,26,'#c0603a')+K.tree(.5,1.25,.55,false)); }
  if(room==='kitchen'){ add(3.5,K.box(2,.05,4.8,.85,60,L>=3?'#f4f6fb':wood,0,L>=3?'#e8eef5':'#c8b898')+K.wins(2,.05,4.8,.85,8,46,'L',1,5,L>=3?'#dfe6ef':hmix(wood,'#ffffff',.15)));
    add(.5,K.box(2,.05,4.8,.5,60,L>=3?'#f4f6fb':wood,140)); add(1.4,K.box(.3,1.3,1.1,1.1,150,'#e8eef5')+K.wins(.3,1.3,1.1,1.1,10,130,'L',2,1,'#cfd6e0')); if(L>=2) add(4.5,K.box(3,2.6,1.6,1.1,52,wood,0,L>=3?'#e8eef5':'#c8b898')); }
  if(room==='office'){ add(5.5,K.box(3.3,2.2,2,1,48,wood,0,hmix(wood,'#ffffff',.2))); add(5.8,K.box(3.9,3.4,.8,.7,50,L>=2?'#2a2f3a':'#6a5a4a')); add(4.4,K.box(.05,3.6,.6,1.4,170,wood)+[40,90,140].map(z=>K.box(.05,3.6,.6,1.4,4,hmix(wood,HK,.2),z)).join('')); }
  if(room==='bedroom'){ add(3.4,K.box(3.4,.1,2.8,.35,90,wood)); add(4.5,K.box(3.4,.4,2.8,2.4,36,L>=3?'#ffffff':'#e8dcc0')+K.box(3.5,.5,.9,2.2,10,'#ffffff',36)+K.box(4.5,.5,1.6,2.2,8,L>=2?'#7a5cff':'#b8a888',36)); add(2.9,K.box(2.4,.15,.8,.7,34,wood)); if(L>=3){ const p=P(2.8,.5,34); add(3,'<path d="M'+hf(p[0])+' '+hf(p[1]-40)+' l-14 -26 h28Z" fill="#ffe08a" stroke="'+HK+'" stroke-width="2"/><rect x="'+hf(p[0]-3)+'" y="'+hf(p[1]-40)+'" width="6" height="40" fill="'+HK+'"/>'); } }
  if(room==='bath'){ add(2.1,K.box(.15,.15,2.6,1.2,40,'#ffffff',0,'#bfe6ff')); add(4.8,K.box(4.3,.2,.8,.7,30,'#ffffff')+K.box(4.3,.1,.8,.25,60,'#ffffff')); add(6.6,K.box(5.8,.1,1,.6,62,L>=2?'#ffffff':'#e8dcc0',0,'#bfe6ff')); add(.5,hpath([P(6.3,0,110),P(6.3,0,200),P(5.9,0,200),P(5.9,0,110)],'#bfe6ff',3)); }
  if(room==='garage'){ add(-1,hpath([P(0,1,0),P(0,5,0),P(0,5,190),P(0,1,190)],'#e8eef5',3)+Array.from({length:9},(_,i)=>'<path d="M'+P(0,1,i*20+12).map(hf).join(' ')+' L'+P(0,5,i*20+12).map(hf).join(' ')+'" stroke="#a3acba" stroke-width="3"/>').join(''));
    if(L>=2) [2.4,5].forEach(x=>add(-.5,'<path d="M'+P(x-1.1,1.6).map(hf).join(' ')+' L'+P(x-1.1,5.4).map(hf).join(' ')+' M'+P(x+1.1,1.6).map(hf).join(' ')+' L'+P(x+1.1,5.4).map(hf).join(' ')+'" stroke="#ffd23f" stroke-width="5" stroke-dasharray="18 12"/>'));
    add(1,K.box(6,.1,.9,.5,110,'#c0603a')); }
  // ไฟเพดาน
  const lp=P(room==='kitchen'?4:3.5,3,RH);
  if(L<=1) add(99,'<path d="M'+hf(lp[0])+' '+hf(lp[1])+' v60" stroke="'+HK+'" stroke-width="2"/><circle cx="'+hf(lp[0])+'" cy="'+hf(lp[1]+66)+'" r="9" fill="#fff6c4" stroke="'+HK+'" stroke-width="1.5"/>');
  else if(L>=4&&room!=='garage') add(99,'<path d="M'+hf(lp[0])+' '+hf(lp[1])+' v40" stroke="#c9a24a" stroke-width="3"/><path d="M'+hf(lp[0]-40)+' '+hf(lp[1]+50)+' q40 30 80 0" stroke="#c9a24a" stroke-width="5" fill="none"/>'+[-36,-12,12,36].map(x=>'<path d="M'+hf(lp[0]+x)+' '+hf(lp[1]+50)+' l-5 16 h10z" fill="#fff6c4" stroke="#c9a24a" stroke-width="1.5"/>').join(''));
  else add(99,'<path d="M'+hf(lp[0])+' '+hf(lp[1])+' v34" stroke="'+HK+'" stroke-width="2"/><path d="M'+hf(lp[0]-26)+' '+hf(lp[1]+56)+' l10 -22 h32 l10 22z" fill="#ffd23f" stroke="'+HK+'" stroke-width="2"/>');
  if(L>=3&&room==='living'){ const p=P(0,5.7,150); add(-.4,'<g transform="translate('+hf(p[0]+0)+' '+hf(p[1])+') skewY(-26.565)"><rect x="10" y="-40" width="64" height="48" fill="#fff" stroke="#c9a24a" stroke-width="6"/><path d="M16 2l18-20 14 10 12-14 10 24z" fill="#5fa2f5"/></g>'); }
  return o; }
function roomSVG(list,roomId){
  const L=roomLevel(list.length), A=allocIso(list), items=(A[roomId]||[]).slice(), K=RK, P=K.P;
  let s=roomShell(L,roomId); const obj=roomFurniture(L,roomId);
  items.forEach((it,i)=>{ const q=it.pos, k=q[0]; let g, dp;
    if(k==='R'){ const p=P(q[1],0,q[2]); g='<g transform="translate('+hf(p[0])+' '+hf(p[1])+') skewY(26.565) scale('+q[3]+')">'+itemSVG(it.k)+'</g>'; dp=q[1]*.1-2; }
    else if(k==='L'){ const p=P(0,q[1],q[2]); g='<g transform="translate('+hf(p[0])+' '+hf(p[1])+') skewY(-26.565) scale('+q[3]+')">'+itemSVG(it.k)+'</g>'; dp=q[1]*.1-2; }
    else if(k==='t'){ const p=P(q[1],q[2],q[3]); g='<g transform="translate('+hf(p[0])+' '+hf(p[1])+') scale('+q[4]+')">'+itemSVG(it.k)+'</g>'; dp=q[1]+q[2]+.6; }
    else if(k==='c'){ const p=P(q[1],q[2],RH-20); g='<g transform="translate('+hf(p[0])+' '+hf(p[1]+40)+') scale('+q[3]+')">'+itemSVG(it.k)+'</g>'; dp=50; }
    else { const p=P(q[1],q[2]); g='<ellipse cx="'+hf(p[0])+'" cy="'+hf(p[1]+2)+'" rx="'+hf(34*q[3])+'" ry="'+hf(12*q[3])+'" fill="#000" opacity=".15"/><g transform="translate('+hf(p[0])+' '+hf(p[1])+') scale('+q[3]+')">'+itemSVG(it.k)+'</g>'; dp=q[1]+q[2]; }
    obj.push([dp,'<g class="ritem" data-i="'+i+'" style="cursor:pointer">'+g+'</g>']); });
  if(ED){ const ma2=at('mail',hx+hw/2-1.1,YG-.45), m2=P(ma2[0],ma2[1]), x=hf(m2[0]), y=hf(m2[1]); add(ma2[0]+ma2[1],mvG('mail',ma2[0],ma2[1],0,'<g transform="translate('+(x-40)+' '+(y-115)+') scale(1.25)"><rect x="26" y="44" width="8" height="44" fill="#8a5a3a" stroke="#1d2230" stroke-width="2"/><path d="M8 46 V26 a16 16 0 0 1 32 0 V46 Z" fill="#3d7ad6" stroke="#1d2230" stroke-width="2.5"/></g>')); }
  obj.sort((a,b)=>a[0]-b[0]); s+='<g id="yobj">'+obj.map(o=>o[1]).join('')+'</g>';
  s+='<rect x="440" y="10" width="70" height="30" rx="4" fill="#1a9a55" stroke="'+HK+'" stroke-width="2"/><text x="475" y="31" text-anchor="middle" font-size="16" fill="#fff">🏃➡</text>';
  return {svg:'<svg viewBox="0 0 1000 620" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">'+s+'</svg>', items, level:L, counts:Object.fromEntries(ROOMS.map(r=>[r.id,A[r.id].length]))};
}
