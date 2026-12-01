/* ห้องในบ้าน มุมมองตรง (แบบเดิม) วาดละเอียดขึ้น + เส้นสั่นเหมือนวาดมือ · ใช้ช่องวางของ RSLOT/allocItems เดิมจาก interior.js */
const RA='#3a2a22';
const rr=(x,y,w,h,f,o)=>{ o=o||{}; return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(o.rx?' rx="'+o.rx+'"':'')+' fill="'+f+'" stroke="'+(o.st||RA)+'" stroke-width="'+(o.sw||3)+'"/>'; };
const rp=(d,f,o)=>{ o=o||{}; return '<path d="'+d+'" fill="'+(f||'none')+'" stroke="'+(o.st||RA)+'" stroke-width="'+(o.sw||3)+'" stroke-linecap="round" stroke-linejoin="round"'+(o.op?' opacity="'+o.op+'"':'')+'/>'; };
const rhandle=(x,y,v)=>v?rp('M'+x+' '+y+'v14',null,{sw:4}):rp('M'+x+' '+y+'h16',null,{sw:4});
function rbooks(x,y,w,h,seed){ let s='', cx=x; const cols=['#5a4a8a','#c0603a','#3f7a5c','#2f5ea8','#d9a33a','#8a3a4a','#e8dcc0','#4a6a8a']; let i=seed||0;
  while(cx<x+w-8){ const bw=8+(i*7)%9, bh=h-((i*5)%14); if(cx+bw>x+w) break; s+=rr(cx,y+h-bh,bw,bh,cols[i%cols.length],{sw:2}); if(i%3===0) s+=rp('M'+(cx+2)+' '+(y+h-bh+8)+'h'+(bw-4),null,{sw:1.5,st:'#ffffff',op:.6}); cx+=bw; i++; }
  if(cx<x+w-14) s+=rp('M'+cx+' '+(y+h)+'l14 -'+(h-4)+'l8 2l-14 '+(h-6)+'z','#c9a24a',{sw:2}); return s; }
function rplant(x,y0,k){ k=k||1; const y=y0-40*k; const g=(a,l,c)=>{ const ex=x+a*k, ey=y-l*k; return rp('M'+x+' '+y+' Q'+(x+a*1.25*k)+' '+(y-l*.3*k)+' '+ex+' '+ey+' Q'+(x+a*.05*k)+' '+(y-l*.55*k)+' '+x+' '+y+'Z',c,{sw:2})+rp('M'+x+' '+y+' Q'+(x+a*.7*k)+' '+(y-l*.45*k)+' '+ex+' '+ey,null,{sw:1.2,op:.5}); };
  return g(-40,70,'#5fb35a')+g(36,80,'#4fa34a')+g(-14,96,'#6cc064')+g(20,60,'#7cd06a')+g(-28,50,'#4fa34a')+rp('M'+(x-26*k)+' '+y+'h'+52*k+'l-8 '+40*k+'h-'+36*k+'z','#d2694a')+rp('M'+(x-28*k)+' '+y+'h'+56*k,null,{sw:4}); }
function rposter(x,y,w,h,kind){ let s=rr(x,y,w,h,'#f4e6c8',{sw:3})+rp('M'+(x+6)+' '+(y+4)+'l-3 -5 M'+(x+w-6)+' '+(y+4)+'l3 -5',null,{sw:2});
  if(kind===0) s+='<rect x="'+(x+8)+'" y="'+(y+8)+'" width="'+(w-16)+'" height="'+(h-30)+'" fill="#7cc6ff"/>'+rp('M'+(x+10)+' '+(y+h-26)+'l'+(w*.3)+' -'+(h*.35)+' l'+(w*.15)+' '+(h*.15)+' l'+(w*.25)+' -'+(h*.25)+' l'+(w*.2)+' '+(h*.45)+'z','#3f7a5c',{sw:2})+'<circle cx="'+(x+w-20)+'" cy="'+(y+22)+'" r="8" fill="#ffd23f"/>'+'<text x="'+(x+w/2)+'" y="'+(y+h-8)+'" text-anchor="middle" font-size="13" font-weight="900" fill="#c0603a" font-family="system-ui">TO THE MOON</text>';
  else if(kind===1) s+='<rect x="'+(x+8)+'" y="'+(y+8)+'" width="'+(w-16)+'" height="'+(h-16)+'" fill="#1d2230"/>'+rp('M'+(x+14)+' '+(y+h-24)+'l'+(w*.18)+' -'+(h*.2)+' l'+(w*.14)+' '+(h*.1)+' l'+(w*.2)+' -'+(h*.35)+' l'+(w*.18)+' '+(h*.08),null,{st:'#3fd07a',sw:4})+'<text x="'+(x+w/2)+'" y="'+(y+26)+'" text-anchor="middle" font-size="14" font-weight="900" fill="#ffd23f" font-family="system-ui">BULL RUN</text>';
  else s+='<rect x="'+(x+8)+'" y="'+(y+8)+'" width="'+(w-16)+'" height="'+(h-16)+'" fill="#ffb3d1"/><circle cx="'+(x+w/2)+'" cy="'+(y+h/2)+'" r="'+(w*.25)+'" fill="#fff6c4" stroke="'+RA+'" stroke-width="2"/><text x="'+(x+w/2)+'" y="'+(y+h/2+7)+'" text-anchor="middle" font-size="18" font-family="system-ui">😎</text>';
  return s; }
function rfish(x,y){ return '<ellipse cx="'+x+'" cy="'+y+'" rx="34" ry="28" fill="#cdefff" stroke="'+RA+'" stroke-width="3"/><path d="M'+(x-30)+' '+(y-6)+'q30 -8 60 0" stroke="#5fb4e8" stroke-width="2" fill="none"/><rect x="'+(x-30)+'" y="'+(y+12)+'" width="60" height="10" fill="#e8d49a"/><path d="M'+(x-6)+' '+(y+4)+'q8 -8 14 0q-6 8 -14 0zM'+(x+8)+' '+(y+4)+'l6 -5v10z" fill="#ff8a3a" stroke="'+RA+'" stroke-width="1.5"/><path d="M'+(x-20)+' '+(y+12)+'v-12h8v12M'+(x-16)+' '+(y)+'v-6" stroke="#6a8a5a" stroke-width="3" fill="none"/>'; }
const RPAL=L=>({wall:['#d9c79a','#e8d79f','#f1dfae','#eaf2ff','#fff1dc'][L],side:['#c9b47f','#d8c48a','#e1cd98','#d6e2f5','#f2e0c4'][L],floor:['#9a6a3e','#a87446','#b88050','#c48c58','#8a5a3c'][L]});
function rshell(L,o){ o=o||{}; const C=RPAL(L), wall=o.wall||C.wall, side=o.side||C.side, floor=o.floor||C.floor; let s='';
  s+='<rect width="1000" height="560" fill="'+wall+'"/>';
  if(L>=3&&!o.tiles&&!o.concrete) for(let x=190;x<1000;x+=34) s+='<path d="M'+x+' 72V428" stroke="'+mixC(wall,'#c9a24a',.25)+'" stroke-width="10" opacity=".35"/>';
  if(o.tiles) for(let y=96;y<430;y+=34) s+='<path d="M170 '+y+'H1000" stroke="#fff" stroke-width="2" opacity=".7"/>'+Array.from({length:25},(_,i)=>'<path d="M'+(170+i*34+((y/34|0)%2)*17)+' '+(y-34)+'v34" stroke="#fff" stroke-width="2" opacity=".5"/>').join('');
  // ผนังซ้าย
  s+=rp('M0 0L170 70V430L0 560Z',side);
  // พื้นไม้
  s+=rp('M0 560L170 430H1000V560Z',floor);
  if(o.concrete){ s+='<ellipse cx="520" cy="520" rx="120" ry="18" fill="#6a6a62" opacity=".35"/>'; }
  else if(o.floorTiles){ for(let y=452;y<560;y+=28) s+=rp('M'+(170-(y-430)*1.3)+' '+y+'H1000',null,{sw:2,st:'#ffffff',op:.6}); for(let i=0;i<14;i++) s+=rp('M'+(170+i*66)+' 430L'+(i*80-60)+' 560',null,{sw:2,st:'#ffffff',op:.6}); }
  else { for(let y=448;y<560;y+=22) s+=rp('M'+(170-(y-430)*1.3)+' '+y+'H1000',null,{sw:2,op:.35}); for(let i=0;i<40;i++){ const y=440+((i*37)%110), x=60+((i*211)%940); s+=rp('M'+x+' '+y+'v'+(y<500?18:20),null,{sw:2,op:.3}); } }
  // บัว + ปลั๊ก
  s+=rp('M170 430H1000',null,{sw:4})+rr(170,418,830,12,mixC(wall,'#3a2a22',.25),{sw:2})+rp('M170 70H1000',null,{sw:3});
  if(L>=4) s+=rr(170,62,830,12,'#d9b04a',{sw:2});
  s+=rr(o.plugX||940,384,22,26,'#f4f6fb',{sw:2,rx:3})+'<circle cx="'+((o.plugX||940)+8)+'" cy="397" r="2" fill="'+RA+'"/><circle cx="'+((o.plugX||940)+14)+'" cy="397" r="2" fill="'+RA+'"/>';
  // หน้าต่างผนังซ้าย
  if(!o.nowin){ s+=rp('M44 196L126 172V328L44 352Z','#9fdcff')+rp('M85 184V340M44 274L126 250',null,{sw:3});
    s+=rp('M50 214l60 -18 M56 236l28 -8',null,{st:'#ffffff',sw:3,op:.8});
    if(L===0) s+=rp('M60 300l18 -30 6 14 14 -24',null,{sw:2});
    if(L>=1) s+=rp('M34 176L134 148V170L34 200Z',L>=3?'#b5523b':'#c0605a');
    if(L>=2) s+=rp('M34 196Q22 280 40 372L58 366Q46 282 52 190Z','#c0605a')+rp('M134 168Q146 252 130 346L114 340Q124 258 118 172Z','#c0605a');
  }
  // ความโทรมตามเลเวล
  if(L===0) s+=rp('M380 80l12 30-16 24 18 34 -10 20',null,{sw:2.5})+rp('M240 96h40v24h-40zM270 120h40v24h-40z',mixC('#b5523b','#d9c79a',.2),{sw:2})+'<path d="M640 260q-30 30 -10 80q20 40 -10 80" fill="none" stroke="#7a6a3a" stroke-width="26" opacity=".2"/>'+rp('M0 0l60 40M0 0l20 70M0 0l50 60',null,{sw:1,st:'#ffffff',op:.7})+rp('M820 480q30 -10 50 6',null,{sw:2,op:.4});
  if(L===1) s+=rr(372,96,46,46,mixC(wall,'#ffffff',.2),{sw:2,st:'#b0a080'})+rp('M372 96l46 46',null,{sw:1,st:'#b0a080'});
  // ไฟเพดาน
  const lx=o.lampX||600;
  if(L<=1) s+=rp('M'+lx+' 0v58',null,{sw:2})+rr(lx-5,56,10,8,'#888',{sw:1.5})+'<circle cx="'+lx+'" cy="72" r="10" fill="#fff6a0" stroke="'+RA+'" stroke-width="2"/>';
  else if(L>=4&&!o.noChand) s+=rp('M'+lx+' 0v34',null,{st:'#c9a24a',sw:3})+rp('M'+(lx-60)+' 50q60 34 120 0',null,{st:'#c9a24a',sw:5})+[-54,-26,0,26,54].map(x=>rp('M'+(lx+x)+' 52l-6 18h12z','#fff6c4',{st:'#c9a24a',sw:2})).join('');
  else s+=rp('M'+(lx-70)+' 4q70 40 140 0z','#ffb3c8')+rp('M'+(lx-16)+' 26q16 10 32 0',null,{sw:2});
  return s; }
const LSn=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } };
const TROPHY=()=>+(LSn('trophy')||0), LMSEEN=()=>{ try{ return JSON.parse(LSn('lmSeen')||'[]').length; }catch(e){ return 0; } };
/* ตู้ถ้วยรางวัล (จากภารกิจที่ทำครบ) */
function trophyShelf(x,y){ const n=Math.min(TROPHY(),8); if(!n) return ''; let s=rr(x,y,150,92,'#8a5a36')+rr(x+6,y+6,138,80,'#bfe6ff',{sw:2})+rr(x,y+44,150,6,'#9a6a3c',{sw:2});
  for(let i=0;i<n;i++){ const cx=x+22+(i%4)*34, cy=y+(i<4?42:86); s+=rp('M'+(cx-10)+' '+(cy-30)+'h20q0 16 -10 18q-10 -2 -10 -18z','#ffd23f',{sw:2})+rp('M'+(cx-10)+' '+(cy-26)+'q-7 0 -6 6q1 5 6 4M'+(cx+10)+' '+(cy-26)+'q7 0 6 6q-1 5 -6 4',null,{sw:2,st:'#c9a24a'})+rr(cx-2,cy-12,4,6,'#c9a24a',{sw:1})+rr(cx-8,cy-6,16,6,'#8a5a36',{sw:1.5}); }
  return s+'<text x="'+(x+75)+'" y="'+(y-6)+'" text-anchor="middle" font-size="13" font-weight="800" fill="'+RA+'" font-family="system-ui">🏆 '+TROPHY()+'</text>'; }
/* ภาพวาดแกรนด์แคนยอน (ปลดล็อกเมื่อเยี่ยมสถานที่สำคัญครบ 5 แห่ง) */
function canyonArt(x,y){ return rr(x,y,100,72,'#fff',{sw:5,st:'#c9a24a'})+'<rect x="'+(x+6)+'" y="'+(y+6)+'" width="88" height="60" fill="#ffd9a0"/>'+rp('M'+(x+6)+' '+(y+40)+'l18 -16 14 10 16 -20 18 14 22 -6v44h-88z','#d9744a',{sw:1.5})+rp('M'+(x+6)+' '+(y+54)+'q44 -10 88 0v12h-88z','#b0502e',{sw:1.5})+'<circle cx="'+(x+80)+'" cy="'+(y+18)+'" r="6" fill="#fff6a0"/>'; }
const ROOM_ART={
 roof:L=>{ let s='<rect width="1000" height="560" fill="#9bd8ff"/><circle cx="840" cy="90" r="46" fill="#ffd23f" stroke="'+RA+'" stroke-width="3"/>';
   [[120,80],[420,60],[640,110]].forEach(([x,y])=>{ s+='<g fill="#fff" stroke="'+RA+'" stroke-width="2.5"><ellipse cx="'+x+'" cy="'+y+'" rx="52" ry="20"/><ellipse cx="'+(x+30)+'" cy="'+(y-12)+'" rx="30" ry="20"/></g>'; });
   s+='<path d="M0 300h1000v260H0z" fill="#8fb3d9"/>'; for(let i=0;i<14;i++){ const h2=60+((i*37)%120); s+=rr(i*74,300-h2,60,h2+10,['#c8ced8','#a9bcd3','#d9c9a8'][i%3],{sw:2}); }
   s+=rp('M0 380H1000V560H0Z','#c9a77c')+rp('M0 380H1000',null,{sw:4})+rr(0,370,1000,16,'#f4f6fb',{sw:3});
   for(let x=40;x<1000;x+=140){ s+=rr(x,470,90,40,'#8a5a36',{sw:2})+rplant(x+45,512,.7); }
   s+=rp('M250 470h120v-10h-120z','#3fb5a8')+rr(260,480,100,40,'#3fb5a8')+rp('M790 470l20 -60M830 470l-20 -60M800 440h20',null,{sw:4})+'<circle cx="810" cy="402" r="14" fill="#5c6474" stroke="'+RA+'" stroke-width="2"/>';
   s+='<path d="M560 540q30 -40 70 0" fill="#7cc6ff" stroke="'+RA+'" stroke-width="2"/>'; return s; },
 living:L=>{ let s=rshell(L,{lampX:600,wall:TROPHY()>=7?'#f6e7b4':undefined});
   if(LMSEEN()>=5) s+=canyonArt(250,120); else if(L>=1) s+=rposter(250,110,90,120,L>=3?1:0);
   s+=trophyShelf(700,120); if(L>=3) s+=rr(360,96,70,52,'#ffffff',{sw:5,st:'#c9a24a'})+'<path d="M366 142l20-22 14 10 12-14 12 26z" fill="#5fa2f5"/>';
   // ชั้นหนังสือ
   s+=rr(510,110,140,320,'#8a5a36')+rr(520,120,120,300,'#6a4226',{sw:2});
   [180,245,310,375].forEach(y=>{ s+=rr(516,y,128,8,'#9a6a3c',{sw:2}); });
   s+=rbooks(524,320,112,55,1)+rbooks(524,385,112,32,4);
   if(L>=2) s+=rfish(580,150);
   // ตู้วางทีวี
   s+=rr(220,330,250,100,'#8a5a36')+rp('M345 330V430M220 380H470',null,{sw:2})+rhandle(325,372,1)+rhandle(365,372,1)+rr(232,392,100,30,'#6a4226',{sw:2})+rr(360,392,98,30,'#6a4226',{sw:2});
   // อาร์มแชร์ + โต๊ะกลม
   const chair=L>=2?'#3fb5a8':'#8a9a8a'; s+=rp('M700 330q0 -60 60 -60h70q60 0 60 60v100H700Z',chair)+rp('M690 360q-10 0 -10 14v56h40v-60z',mixC(chair,RA,.15))+rp('M890 360q10 0 10 14v56h-40v-60z',mixC(chair,RA,.15))+rp('M720 360h160v50H720z',mixC(chair,'#ffffff',.15))+rp('M740 300q50 -14 100 0',null,{sw:2,op:.5});
   if(L>=2){ s+=rp('M440 470L860 470L900 540L400 540Z','#e2455f'); for(let i=0;i<6;i++) s+=rp('M'+(470+i*70)+' 470L'+(440+i*80)+' 540',null,{st:'#ffb3c8',sw:10,op:.9}); s+=rp('M400 540h500M440 470h420',null,{sw:3}); }
   if(L>=2) s+=rp('M560 496a70 18 0 1 0 140 0a70 18 0 1 0 -140 0','#9a6a3c')+rp('M590 500l-8 40M670 500l8 40M630 514v34',null,{sw:5})+rr(600,484,44,10,'#7cc6ff',{sw:2});
   if(L>=2) s+=rplant(960,545,1);
   if(L===0) s+=rr(620,470,60,40,'#c8a878',{sw:2})+rp('M620 470l30 -14 30 14',null,{sw:2});
   return s; },
 kitchen:L=>{ let s=rshell(L,{lampX:500,plugX:430});
   // ผนังกระเบื้องหลังเคาน์เตอร์
   s+='<rect x="480" y="190" width="440" height="128" fill="'+(L>=2?'#eef6f6':'#d8d0b8')+'"/>'; for(let y=206;y<318;y+=16) s+=rp('M480 '+y+'H920',null,{sw:1.5,st:'#b8c4c4'});
   // ตู้บน
   s+=rr(480,100,440,92,'#9a6a3c'); [0,1,2,3,4].forEach(i=>{ s+=rr(488+i*86,108,78,76,'#8a5a36',{sw:2})+rhandle(552+i*86,136,1); });
   if(L===0) s+=rp('M574 108l26 -10v78l-26 10z','#8a5a36',{sw:2});
   // เคาน์เตอร์ล่าง + ลิ้นชัก
   s+=rr(470,318,460,14,L>=3?'#e8eef5':'#c8b898',{sw:2})+rr(480,332,440,98,'#9a6a3c');
   [0,1,2,3,4].forEach(i=>{ s+=rr(488+i*86,342,78,40,'#8a5a36',{sw:2})+rhandle(518+i*86,362)+rr(488+i*86,386,78,38,'#8a5a36',{sw:2})+rhandle(518+i*86,404); });
   // อ่างล้างจาน + เตา
   s+=rr(752,306,80,14,'#a3acba',{sw:2})+rp('M800 306v-26h14',null,{sw:5,st:'#8a96a8'});
   if(L>=2) s+=rr(600,290,70,30,'#3a4256',{sw:2})+'<circle cx="618" cy="300" r="7" fill="#1d2230"/><circle cx="650" cy="300" r="7" fill="#1d2230"/>'+rp('M600 250h70l-10 -40h-50z','#c8d0dc');
   // ชั้นเครื่องเทศ + ของบนเคาน์เตอร์
   s+=rr(260,200,130,8,'#8a5a36',{sw:2})+rp('M270 208l10 18M380 208l-10 18',null,{sw:3})+['#d9a33a','#c0603a','#3f7a5c','#8a3a4a','#ffffff'].map((c,i)=>rr(268+i*24,174,16,26,c,{sw:2,rx:3})).join('');
   s+=rr(500,286,38,32,'#a3acba',{sw:2,rx:6})+rp('M508 286v-8M528 286v-8',null,{sw:3});
   if(L>=2) s+=rp('M880 318l6 -40 10 0 6 40z','#d9a33a')+rp('M884 278l-6 -24M892 278l0 -28M898 278l8 -22',null,{sw:3,st:'#8a96a8'});
   if(L>=3) s+=rr(250,270,120,70,'#e8eef5',{sw:3})+rr(260,280,72,50,'#1d2230',{sw:2})+'<circle cx="352" cy="292" r="4" fill="#3a4256"/>'+rr(236,340,148,9,'#8a5a36',{sw:2})+rp('M250 349l14 22M370 349l-14 22',null,{sw:3});
   if(L>=2) [300,340,380].forEach((x,i)=>{ s+=rp('M'+x+' 72v40',null,{sw:2})+rp('M'+(x-16)+' 116a16 8 0 0 0 32 0z',['#3a4256','#c0603a','#3a4256'][i]); });
   s+=rplant(140,520,.9);
   return s; },
 office:L=>{ let s=rshell(L,{lampX:640});
   s+=rr(190,110,150,320,'#8a5a36')+[170,240,310,380].map(y=>rr(196,y,138,8,'#9a6a3c',{sw:2})).join('')+rbooks(202,118,126,50,2)+rbooks(202,250,126,58,5)+rbooks(202,318,126,60,7);
   // กระดานไม้ก๊อก
   s+=rr(400,110,170,110,'#c9a06a',{sw:4})+[['#fff6a0',412,122],['#ffb3d1',470,130],['#bfe6ff',520,120],['#fff6a0',440,170],['#c9f2c9',500,166]].map(([c,x,y])=>rr(x,y,40,34,c,{sw:1.5})+'<circle cx="'+(x+20)+'" cy="'+(y+4)+'" r="3" fill="#e2455f"/>').join('')+rp('M432 146L490 150L540 140',null,{st:'#e2455f',sw:1.5});
   // นาฬิกา
   s+='<circle cx="900" cy="130" r="30" fill="#fff" stroke="'+RA+'" stroke-width="4"/>'+rp('M900 130v-18M900 130l12 6',null,{sw:3});
   // โต๊ะทำงาน + ตู้เอกสาร
   s+=rr(470,418,300,14,'#8a5a36')+rr(480,432,80,90,'#9a6a3c')+rr(486,440,68,36,'#8a5a36',{sw:2})+rhandle(512,458)+rr(486,480,68,36,'#8a5a36',{sw:2})+rhandle(512,498)+rp('M760 432v90',null,{sw:8});
   if(L>=2) s+=rp('M740 418l10 -46 h-24',null,{sw:4})+rp('M712 380l18 -14 16 10z','#ffd23f');
   s+=rp('M610 520v-30M590 488h70l6 -56q0 -14 -14 -14h-48q-14 0 -14 14z',L>=2?'#2a2f3a':'#6a5a4a')+rp('M600 520h40',null,{sw:5});
   if(L>=2) s+=rplant(940,520,.9);
   return s; },
 bedroom:L=>{ let s=rshell(L,{lampX:560});
   if(L>=1) s+=rposter(340,106,90,120,2); if(L>=2) s+=rposter(446,116,80,100,0);
   // ตู้เสื้อผ้า
   s+=rr(180,150,0,0,'none');
   // เตียง
   const sheet=L>=2?'#7a5cff':'#b8a888';
   s+=rr(560,250,380,96,'#8a5a36',{rx:10})+rr(574,262,352,24,'#9a6a3c',{sw:2});
   s+=rr(552,334,396,100,L>=3?'#ffffff':'#e8dcc0',{rx:12})+rp('M640 344h300v84H640z',sheet)+rp('M640 344q150 30 300 0',null,{sw:2,op:.5});
   s+=rr(572,316,80,34,'#ffffff',{rx:14,sw:2.5})+rr(660,322,72,30,'#fff6dc',{rx:14,sw:2.5});
   if(L>=2) for(let i=0;i<6;i++) s+='<circle cx="'+(670+i*46)+'" cy="'+(380+(i%2)*20)+'" r="6" fill="#ffd23f" opacity=".8"/>';
   // โต๊ะข้างเตียง + โคม
   s+=rr(430,340,90,90,'#9a6a3c')+rr(440,352,70,30,'#8a5a36',{sw:2})+rhandle(467,367)+rr(440,388,70,34,'#8a5a36',{sw:2})+rhandle(467,404);
   if(L>=2) s+=rp('M475 340v-34',null,{sw:4})+rp('M450 306l12 -34h26l12 34z','#ffe08a');
   if(L>=1) s+=rp('M600 520q10 -10 24 -4l-2 10h-22zM640 524q10 -10 24 -4l-2 10h-22z','#ff8fbd');
   if(L>=3) s+=rr(190,140,130,290,'#9a6a3c')+rp('M255 140V430',null,{sw:2})+rhandle(245,280,1)+rhandle(262,280,1)+rp('M200 180h46M200 200h46',null,{sw:1.5,op:.3});
   return s; },
 bath:L=>{ let s=rshell(L,{tiles:true,floorTiles:true,lampX:520,wall:L>=2?'#dff3f3':'#cfc8b0',side:L>=2?'#cde6e6':'#bfb8a0',floor:L>=2?'#e4f0f2':'#b8ae92',plugX:560});
   // อ่าง + ม่าน
   s+=rp('M190 380h320v40a40 40 0 0 1 -40 40H230a40 40 0 0 1 -40 -40z','#ffffff')+rr(182,370,336,16,'#e8eef5',{rx:8,sw:2})+rp('M470 370v-60h22',null,{sw:6,st:'#a3acba'})+rp('M182 110H520',null,{sw:5,st:'#a3acba'});
   if(L>=2) s+=rp('M190 112q20 120 0 250 l30 0q-14 -130 0 -250z','#7fd3ff')+rp('M228 112q20 110 8 250',null,{sw:2,op:.5});
   // ชักโครก
   s+=rr(576,280,60,62,'#ffffff',{rx:8})+rr(580,350,52,80,'#ffffff',{rx:12})+'<ellipse cx="606" cy="350" rx="38" ry="14" fill="#ffffff" stroke="'+RA+'" stroke-width="3"/>'+rp('M596 292h20',null,{sw:3});
   // อ่างล้างหน้า + กระจก
   s+=rr(730,320,180,110,L>=2?'#ffffff':'#e8dcc0')+'<ellipse cx="820" cy="324" rx="56" ry="10" fill="#bfe6ff" stroke="'+RA+'" stroke-width="2"/>'+rp('M820 314v-20h12',null,{sw:4,st:'#8a96a8'})+rhandle(780,370,1)+rhandle(860,370,1)+rp('M820 340v84',null,{sw:2});
   s+=rr(752,150,136,120,'#bfe6ff',{rx:8,sw:5})+rp('M772 172l30 -12M772 192l52 -22',null,{st:'#ffffff',sw:3});
   // ราวผ้าเช็ดตัว
   s+=rp('M930 220h56',null,{sw:5,st:'#a3acba'})+rp('M936 220v90h40v-90','#ff8fbd')+rp('M936 290h40',null,{sw:2,op:.5});
   if(L>=2) s+='<ellipse cx="420" cy="520" rx="80" ry="16" fill="#8fd3c8" stroke="'+RA+'" stroke-width="2"/>';
   if(L>=3) s+='<text x="214" y="366" font-size="26">🦆</text><text x="252" y="366" font-size="24">🧴</text>'+rplant(960,520,.7);
   if(L===0) s+='<path d="M300 200q14 30 -6 60" stroke="#6a8a5a" stroke-width="12" opacity=".3" fill="none"/>';
   return s; },
 garage:L=>{ let s=rshell(L,{concrete:true,nowin:true,noChand:true,lampX:520,wall:'#c8ccd4',side:'#b8bcc6',floor:L>=2?'#9aa0ab':'#8a8a80',plugX:960});
   s+=rr(250,120,620,310,'#e8eef5')+Array.from({length:10},(_,i)=>rp('M250 '+(150+i*28)+'H870',null,{sw:3,st:'#a3acba'})).join('')+rp('M250 120h620',null,{sw:10,st:'#5c6b80'})+rr(530,404,60,10,'#5c6b80',{sw:2});
   // แผงเครื่องมือ
   s+=rr(60,170,90,150,'#c9a06a',{sw:3});
   for(let i=0;i<5;i++) for(let j=0;j<6;j++) s+='<circle cx="'+(70+i*18)+'" cy="'+(180+j*24)+'" r="2" fill="#8a6a3a"/>';
   s+=rp('M80 190v50M80 190l-8 -8h16z','#8a96a8',{sw:3})+rp('M110 190v46',null,{sw:5,st:'#e2455f'})+rp('M106 186h8v10h-8z','#5c6b80',{sw:2})+rp('M132 196a10 10 0 1 0 1 0v40',null,{sw:3,st:'#5c6b80'});
   // ชั้นวาง + กล่อง + ถังสี
   s+=rr(900,220,90,8,'#8a5a36',{sw:2})+rr(900,300,90,8,'#8a5a36',{sw:2})+rr(906,180,40,40,'#d9b07a',{sw:2})+rr(950,190,34,30,'#c9a06a',{sw:2})+rr(910,262,28,38,'#3f7a5c',{sw:2,rx:3})+rr(944,266,28,34,'#c0603a',{sw:2,rx:3});
   // ยางซ้อน
   if(L>=1) s+=[0,1,2].map(i=>'<ellipse cx="130" cy="'+(520-i*22)+'" rx="44" ry="14" fill="#2a2f3a" stroke="'+RA+'" stroke-width="2"/><ellipse cx="130" cy="'+(520-i*22)+'" rx="18" ry="6" fill="#5c6474"/>').join('');
   if(L>=2) s+=rp('M300 545L380 445M720 545L640 445',null,{st:'#ffd23f',sw:6}).replace('stroke-linecap="round"','stroke-dasharray="20 14"');
   return s; }
};
/* แทนที่ roomSVG เดิม: ใช้ช่องวางของเดิม + ฟิลเตอร์เส้นสั่น */
function roomSVG(list,roomId){
  const L=window.HOUSE_LV||roomLevel(list.length), A=allocItems(list), items=(A[roomId]||[]).slice().sort((a,b)=>a.pos[1]-b.pos[1]);
  let s='<defs><filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/></filter></defs><g filter="url(#rough)">'+ROOM_ART[roomId](L);
  items.forEach((it,i)=>{ const sc=it.pos[2]||1; s+='<g class="ritem" data-i="'+i+'" transform="translate('+it.pos[0]+' '+it.pos[1]+') scale('+sc+')" style="cursor:pointer">'+itemSVG(it.k)+'</g>'; });
  s+='</g><rect x="440" y="14" width="76" height="34" rx="4" fill="#1a9a55" stroke="'+RA+'" stroke-width="3"/><text x="478" y="38" text-anchor="middle" font-size="18" fill="#fff">🏃➡</text>';
  return {svg:'<svg viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">'+s+'</svg>', items, level:L, counts:Object.fromEntries(ROOMS.map(r=>[r.id,A[r.id].length]))};
}
