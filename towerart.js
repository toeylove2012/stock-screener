/* towerart.js — ภาพวาดห้องในตึก (tower.js) · SVG เส้นหนาสีสด เข้าชุดกับตัวละคร
   พิกัด: ห้องสูง 150 หน่วย พื้นอยู่ที่ y=132 · เฟอร์นิเจอร์ชุดหลักกว้าง ~92 · ชุดเสริมกว้าง ~74 (ใช้ในห้องใหญ่)
   ภาพนิ่งทั้งหมด (ไม่มีแอนิเมชันใน SVG เพราะทำให้มือถือวาดใหม่ทุกเฟรม) */
(function(){
const K='#2b2350';
/* กล่อง: พื้นสี + เงาด้านล่าง/ขวา + แสงด้านบน (ทำให้ทุกชิ้นดูมีมิติ) · ชิ้นเล็กไม่ใส่ */
const r=(x,y,w,h,f,q)=>{ x=+x; y=+y; const R=q==null?3:q, o='" rx="'+R+'"'; if(w<12||h<12||f==='none') return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+o+' fill="'+f+'"/>'; const e=Math.min(R,4), b=Math.min(7,h*.2), v=Math.min(6,w*.13);
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+o+' fill="'+f+'" stroke="none"/><g stroke="none"><path d="M'+x+' '+(y+h-b)+'H'+(x+w-v)+'V'+(y+e)+'H'+(x+w)+'V'+(y+h-e)+'Q'+(x+w)+' '+(y+h)+' '+(x+w-e)+' '+(y+h)+'H'+(x+e)+'Q'+x+' '+(y+h)+' '+x+' '+(y+h-e)+'z" fill="#2b2350" opacity=".13"/><rect x="'+(x+2.4)+'" y="'+(y+2.2)+'" width="'+(w-v-5)+'" height="2.2" rx="1.1" fill="#fff" opacity=".55"/></g><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+o+' fill="none"/>'; };
const n=(x,y,w,h,f,q)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(q||0)+'" fill="'+f+'" stroke="none"/>';
const c=(x,y,q,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+q+'" fill="'+f+'"/>'+(q>=6&&f!=='none'?'<g stroke="none"><path d="M'+(x+q*.94)+' '+y+'A'+q*.94+' '+q*.94+' 0 0 1 '+(x-q*.66)+' '+(y+q*.66)+'A'+q*1.25+' '+q*1.25+' 0 0 0 '+(x+q*.94)+' '+y+'z" fill="#2b2350" opacity=".14"/><ellipse cx="'+(x-q*.38)+'" cy="'+(y-q*.46)+'" rx="'+q*.26+'" ry="'+q*.17+'" fill="#fff" opacity=".7"/></g>':'');
const d0=(x,y,q,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+q+'" fill="'+f+'" stroke="none"/>';
const p=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
const l=(d,s,w)=>'<path d="'+d+'" fill="none" stroke="'+(s||K)+'" stroke-width="'+(w||2)+'"/>';
const at=(x,s)=>'<g transform="translate('+x+',0)">'+s+'</g>';
const tx=(x,y,t,s,f)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-weight="800" text-anchor="middle" fill="'+(f||K)+'" stroke="none" font-family="system-ui,sans-serif">'+t+'</text>';
const pot=(x,s,col)=>{ const y=132-s*.42; return l('M'+(x+s*.3)+' '+y+'V'+(y-s*.5))+p('M'+(x+s*.3)+' '+(y-s*.1)+'q'+(-s*.6)+' '+(-s*.1)+' '+(-s*.45)+' '+(-s*.7)+'q'+(s*.45)+' '+(s*.1)+' '+(s*.45)+' '+(s*.7)+'z','#57c785')+p('M'+(x+s*.3)+' '+(y-s*.2)+'q'+(s*.6)+' '+(-s*.05)+' '+(s*.5)+' '+(-s*.75)+'q'+(-s*.5)+' '+(s*.1)+' '+(-s*.5)+' '+(s*.75)+'z','#3fae70')
  +p('M'+x+' '+y+'h'+(s*.6)+'l'+(-s*.09)+' '+(s*.42)+'h'+(-s*.42)+'z',col||'#ff8a5c'); };
const MAIN={
'เทคโนโลยี':()=>r(64,62,28,70,'#4b57a8')+[0,1,2,3,4].map(i=>n(68,67+i*12.5,20,8,'#6f7ed8',2)+d0(72,71+i*12.5,1.8,'#7dffb2')+d0(77,71+i*12.5,1.8,i%2?'#ffd84d':'#7dffb2')).join('')
  +l('M6 110V132M52 110V132')+r(0,104,58,7,'#f0a868')+r(3,74,27,21,'#23284f')+l('M7 90l5-5 4 3 9-9','#5dffa5',2.4)+l('M16 95v9')+r(33,70,23,25,'#23284f')+n(37,75,15,3,'#6fc3ff',1)+n(37,81,11,3,'#ff9fd0',1)+n(37,87,13,3,'#ffd84d',1)+l('M44 95v9')+r(12,100,22,4,'#fff',1),
'การเงิน':()=>r(0,58,66,74,'#c9d3ea',5)+c(33,95,28,'#8ea0c9')+c(33,95,20,'#dfe7f7')+l('M33 79V111M17 95H49M22 84L44 106M44 84L22 106','#5b6a94',3)+c(33,95,6,'#ffd34d')+[[70,122],[82,122],[76,112]].map(([x,y])=>p('M'+(x+2)+' '+y+'h9l3 10h-15z','#ffd34d')).join('')+c(82,101,6,'#ffe27a')+tx(82,104.5,'$',9,'#b07a00'),
'เฮลท์แคร์':()=>r(18,58,24,24,'#fff',5)+p('M27 62h6v5h5v6h-5v5h-6v-5h-5v-6h5z','#ff6b7f')+l('M4 116V132M54 116V132')+r(0,106,58,10,'#8fe0c8')+r(2,98,17,9,'#fff',4)+p('M20 106q18-9 38 0z','#5cc9ab')+l('M84 132V66M76 132h16M84 66h-9')+r(68,68,12,16,'#cfeeff',3)+r(66,90,24,18,'#23284f')+l('M69 100h5l2-6 4 11 2-5h5','#5dffa5',2),
'อุตสาหกรรม':()=>r(2,58,52,32,'#ffd9a8')+l('M10 64l10 18M20 64l-10 18',K,3)+l('M30 64v18M26 66h9',K,3)+c(45,72,6,'#ff8a5c')+c(45,72,2,'#fff')+l('M6 111V132M54 111V132')+r(0,104,60,8,'#c9773a')+r(8,112,20,13,'#ff8a5c',2)+r(38,94,14,10,'#7f8fb8',2)+l('M45 94v-6h9')
  +[0,45,90,135].map(a=>'<rect x="75.500" y="99" width="5" height="34" rx="2" fill="#ffc23d" transform="rotate('+a+' 78 116)"/>').join('')+c(78,116,12,'#ffc23d')+c(78,116,5,'#fff'),
'สินค้าฟุ่มเฟือย':()=>l('M2 132V66H56V132M-3 132h12M50 132h12',K,3)+[['#ff6fa8',6],['#7ec8ff',18],['#ffd34d',30],['#9b7bff',42]].map(([f,x])=>p('M'+x+' 72l5-4 5 4 3 8-4 1v22h-9v-22l-4-1z',f)).join('')+'<ellipse cx="78" cy="94" rx="13" ry="30" fill="#e2f6ff"/>'+l('M72 82l10-10M72 92l14-14','#fff',3)+l('M78 124v8M70 132h16')+r(8,120,18,12,'#fff',2)+r(28,120,18,12,'#ffb3d1',2),
'สินค้าจำเป็น':()=>r(0,66,28,66,'#8fd6ff',5)+l('M0 90H28M23 74v9M23 97v14',K,2.4)+l('M34 82H92',K,3)+c(42,76,5,'#ff8a5c')+r(52,69,9,12,'#fff',2)+r(65,71,9,10,'#ffd34d',2)+r(78,68,10,13,'#9be3b0',2)+r(32,102,60,30,'#ffcf8f')+n(34,104,56,4,'#fff',1)+r(38,113,20,15,'#ff9d7a',2)+r(66,113,20,15,'#fff',2)+p('M42 102v-9h16v9z','#ff6b7f')+l('M39 95h22')+l('M47 88q3-4 0-7M53 88q3-4 0-7','#fff',2.4),
'อสังหาริมทรัพย์':()=>r(2,58,40,28,'#b98cff')+[10,20,30].map((x,i)=>c(x+1,68,3.2,['#ffd34d','#7dffb2','#ff9fd0'][i])+l('M'+(x+1)+' 71v9h3',K,2)).join('')+l('M6 112V132M62 112V132')+r(0,106,68,7,'#f0a868')+r(16,86,30,20,'#fff',2)+p('M11 87L31 70 51 87z','#ff6b7f')+r(27,94,8,12,'#7b55e0',1)+r(19,91,6,6,'#8fd6ff',1)+r(38,91,6,6,'#8fd6ff',1)+c(57,101,5,'#57c785')+pot(74,46,'#ffd34d'),
'สาธารณูปโภค':()=>l('M-4 66H60V84','#6fb7e8',7)+l('M-4 66H60V84',K,1)+r(0,78,42,54,'#ffd34d',4)+c(13,92,7,'#fff')+l('M13 92l4-4')+c(30,92,7,'#fff')+l('M30 92l-3-5')+p('M23 104l-9 13h7l-3 11 11-15h-7l4-9z','#ff8a5c')+r(52,84,38,48,'#7ed0f5',9)+n(56,102,30,26,'#3fa9e8',5)+l('M58 104q5-4 9 0t9 0 8 0','#fff',2.4)+c(71,72,9,'#fff3a6')+r(67,79,8,6,'#9aa6c4',1),
'วัสดุ':()=>p('M0 132l6-26 14-10 12 8 6 28z','#a99bc9')+p('M20 96l12 8 6 28H22z','#8b7bb0')+l('M48 60l34 22M50 74q-2-12 12-16',K,3.4)+p('M44 100h48l-6 24H50z','#7f8fb8')+p('M52 100l3-18 7-6 6 7 1 17z','#6fe3e0')+p('M66 100l4-23 7-6 7 9 0 20z','#b78cff')+p('M60 100l3-11 6-4 4 15z','#ff9fd0')+c(58,127,6,'#ffd34d')+c(78,127,6,'#ffd34d')+c(14,118,3,'#ffd34d')+c(28,114,2.4,'#6fe3e0'),
'สื่อสาร':()=>r(4,58,42,17,'#ff4d6a',5)+tx(25,70.500,'ON AIR',10,'#fff')+r(0,104,46,28,'#ff9d8a')+n(4,109,38,5,'#fff',2)+l('M22 104V92')+r(16,78,12,16,'#4b57a8',6)+l('M18 84h8M18 88h8','#fff',1.6)+l('M74 104L62 132M74 104l12 28M74 104v26',K,3)+r(58,82,28,20,'#4b57a8',4)+p('M58 88l-9-5v18l9-5z','#8fd6ff')+c(66,76,6,'#ffd34d')+c(80,76,6,'#ffd34d')+d0(80,88,2.4,'#ff4d6a'),
'พลังงาน':()=>r(0,80,24,52,'#ff8a5c',5)+l('M0 95H24M0 115H24')+r(24,92,22,40,'#4aa8ff',5)+l('M24 104H46M24 120H46')+p('M12 98q7 8 0 13q-7-5 0-13z','#fff')+r(52,86,40,46,'#ffc23d',5)+c(64,99,7,'#fff')+l('M64 99l4-4')+n(76,94,11,4,'#2b2350',1)+n(76,101,11,4,'#2b2350',1)+p('M74 109l-8 11h6l-3 9 10-13h-6l4-7z','#fff')+l('M80 86V66H70',K,4)+p('M70 66q-9-3-4-13 2 5 4 3 4-4 1-9 10 9 5 17-2 3-6 2z','#ff6b3d')};
const DEFA=()=>r(0,62,40,70,'#d99a5c')+[72,92,112].map((y,i)=>[0,1,2,3].map(k=>r(4+k*8,y-6,7,16,['#ff6fa8','#7ec8ff','#ffd34d','#57c785'][(k+i)%4],1)).join('')+l('M0 '+(y+11)+'H40')).join('')+r(50,96,40,26,'#ff9fb2',8)+r(46,106,10,20,'#ff7f98',5)+r(84,106,10,20,'#ff7f98',5)+l('M54 126v6M86 126v6');
const EXTRA=[
 a=>r(8,58,30,22,'#fff')+p('M10 78l8-11 6 6 5-7 7 12z',a)+d0(31,64,3,'#ffd34d')+r(4,98,56,22,a,9)+r(0,106,12,20,a,6)+r(52,106,12,20,a,6)+n(14,101,17,4,'rgba(255,255,255,.45)',2)+l('M8 126v6M56 126v6')+pot(66,32),
 a=>r(0,72,34,60,'#7b55e0',5)+r(4,78,26,20,'#23284f')+c(12,90,3,'#ffd34d')+d0(20,88,1.8,'#fff')+d0(25,88,1.8,'#fff')+l('M10 110v-6')+c(10,103,3,'#ff4d6a')+c(22,108,2.4,'#7dffb2')+c(28,108,2.4,'#ffd34d')+r(42,98,30,34,'#ffcf8f')+r(46,84,22,14,'#cfefff')+p('M50 91l6-3v6z M54 91a5 3 0 1 0 8 0 5 3 0 1 0-8 0','#ff8a5c'),
 a=>r(0,104,72,14,a)+r(2,94,20,11,'#fff',5)+p('M22 104q22-11 50 0z','#fff')+l('M4 118v14M68 118v14')+r(20,56,34,24,'#fff')+c(37,68,7,'#ffb0c8')+l('M26 76h22','#b9c2d6',2),
 a=>r(4,62,56,30,'#23284f')+l('M9 84l10-8 8 5 12-13 8 5 8-7','#5dffa5',2.6)+r(8,108,50,24,'#f0a868')+l('M33 108v24M20 118h6M40 118h6')+pot(20,26,a)+c(48,103,5,'#fff')+l('M53 101q5 1 1 5','#2b2350',2)];
const hash=s=>{ let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; };
const G=s=>'<g stroke="'+K+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+s+'</g>';
function win(x,sky,mood,night){ let s='<rect x="'+x+'" y="44" width="38" height="42" rx="7" fill="url(#twsky)"/>';
  if(mood==='dn') s='<rect x="'+x+'" y="44" width="38" height="42" rx="7" fill="#8fa3cc"/>'+l([7,15,24,32].map(i=>'M'+(x+i)+' '+(52+i%3*5)+'l-3 9').join(''),'#dff0ff',2);
  else if(night) s+=d0(x+27,56,6,'#fff6c9')+[[9,54],[17,66],[12,76],[31,74]].map(q=>d0(x+q[0],q[1],1.4,'#fff')).join('');
  else s+=d0(x+12,57,6,'#ffe066')+'<path d="M'+(x+16)+' 76q-1-7 6-6 3-6 8-1 6-1 5 7z" fill="#fff" stroke="none"/>';
  return s+l('M'+(x+19)+' 44v42M'+x+' 65h38','#fff',3)+'<rect x="'+x+'" y="44" width="38" height="42" rx="7" fill="none"/>'+r(x-3,85,44,5,'#fff',2); }
/* ห้อง 1 ห้อง · w = ความกว้างเป็นหน่วยภาพ (สูง 150) · o.dc = ของที่แต่งไว้ {wp,s,neon} (roomshop.js) */
const PAL={sky:['#cfe9ff','#8fc4f0'],mint:['#cdf3e1','#7fcfae'],peach:['#ffe0cf','#eeaa88'],grape:['#e4d8ff','#ab93e6'],lemon:['#fff1bd','#e6c25c'],night:['#4a5192','#2f3568']};
const shd=(x,w)=>'<ellipse cx="'+x+'" cy="133.500" rx="'+w+'" ry="4.500" fill="#2b2350" opacity=".2" stroke="none"/>';
function wall(id,w,pat,bg,ln){ const M=[
  '<pattern id="'+id+'" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="13" height="26" fill="#fff" opacity=".3"/></pattern>',
  '<pattern id="'+id+'" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.800" fill="#fff" opacity=".75"/><path d="M22 18l1.500 3 3.300.4-2.400 2.300.6 3.300-3-1.600-3 1.600.6-3.300-2.400-2.300 3.300-.4z" fill="#fff" opacity=".7"/></pattern>',
  '<pattern id="'+id+'" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M7 14q0-8 7-8 0 8-7 8zM7 14q0-7-6-7 0 7 6 7zM21 28q0-8 7-8 0 8-7 8zM21 28q0-7-6-7 0 7 6 7z" fill="#fff" opacity=".55"/></pattern>'];
  return '<rect width="'+w+'" height="150" fill="'+bg+'"/>'+M[pat]+'<rect width="'+w+'" height="130" fill="url(#'+id+')"/><rect width="'+w+'" height="9" fill="#2b2350" opacity=".1"/><path d="M'+(w*.5)+' 0L'+w+' 0V118H'+(w*.82)+'z" fill="#fff" opacity=".1"/>'
   +'<rect y="98" width="'+w+'" height="26" fill="'+ln+'" opacity=".34"/><rect y="96" width="'+w+'" height="3" fill="#fff" opacity=".8"/>'; }
function floor(w,h,f){ let s='<rect y="124" width="'+w+'" height="26" fill="'+f+'"/><rect y="124" width="'+w+'" height="5" fill="#2b2350" opacity=".12"/>', k=h%2;
  if(k) for(let x=-20,i=0;x<w+30;x+=26,i++) s+='<path d="M'+x+' 129h13l-9 21h-13z" fill="#fff" opacity=".3"/>';
  else { s+='<path d="M0 137H'+w+'" stroke="#2b2350" stroke-width="1" opacity=".16"/>'; for(let x=(h%20)+4,i=0;x<w+20;x+=24,i++) s+='<path d="M'+(x+(i%2?10:0))+' '+(i%2?137:129)+'l-'+(i%2?6:4)+' '+(i%2?13:8)+'" stroke="#2b2350" stroke-width="1.200" opacity=".2"/>'; }
  return s+'<rect y="120.500" width="'+w+'" height="4.500" fill="#fff"/><path d="M0 125H'+w+'M0 120.500H'+w+'" stroke="'+K+'" stroke-width="1.600"/>'; }
function room(d,w,S,o){ const h=hash(d.t), D=o.dc||{}, P=PAL[D.wp], id='twp'+h.toString(36)+(D.wp||''), C=window.COART?COART.of(d):null, big=C&&C.big; w=Math.round(w);
  let s=wall(id,w,h%3,P?P[0]:S.w,P?P[1]:S.a)+floor(w,h,S.f);
  let g='', x=54;
  if(o.mood==='up') s+='<circle cx="'+(w*.55)+'" cy="20" r="'+(w*.5)+'" fill="#fff3a0" opacity=".36"/>';
  s+='<ellipse cx="'+(x+46)+'" cy="140" rx="58" ry="7.500" fill="'+S.a+'" opacity=".75"/><ellipse cx="'+(x+46)+'" cy="140" rx="50" ry="5.500" fill="none" stroke="#fff" stroke-width="1.500" opacity=".8"/>'+shd(x+46,48);
  g+=win(9,o.sky,o.mood,o.night);
  if(D.s&&C) g+=shd(25,17)+'<g transform="translate(5,0)">'+C.s()+'</g>'; else if(w>=200) g+=shd(24,11)+pot(14,28,S.a);
  g+=at(x,big?big():(MAIN[d.sec]||DEFA)()); x+=98;
  if(D.neon&&window.COART) g+='<g transform="translate(54,32)">'+COART.neon(d.t,92)+'</g>';
  for(let i=0;x+74<=w-4&&i<3;i++){ const m=i===0&&big&&x+94<=w-4; g+=shd(x+(m?46:36),m?46:36)+at(x,m?(MAIN[d.sec]||DEFA)():EXTRA[(h+i)%EXTRA.length](S.a)); x+=m?100:88; }
  if(o.mood==='up'){ const cs=['#ff6b7f','#ffd34d','#5dd6a0','#6fc3ff','#b78cff']; let b=''; for(let i=0,bx=2;bx<w;bx+=16,i++) b+='<path d="M'+bx+' '+(29+Math.sin(i)*2)+'h13l-6.500 11z" fill="'+cs[i%5]+'" stroke-width="1.500"/>'; g+=l('M0 29H'+w,K,1.6)+b; }
  if(o.mood==='dn') g+=p('M'+(w-20)+' 40q4 6 0 9-4-3 0-9z','#6fc3ff')+p('M'+(w-22)+' 66q4 6 0 9-4-3 0-9z','#6fc3ff')+p('M'+(w-32)+' 120h20l-3 12h-14z','#9aa6c4');
  return '<svg viewBox="0 0 '+w+' 150" preserveAspectRatio="none" aria-hidden="true">'+s+G(g)+'</svg>'; }
/* ล็อบบี้ */
function lobby(w,xmas,x0){ w=Math.round(w); let s='<rect width="'+w+'" height="150" fill="#ffe9bf"/>'; for(let x=0;x<w;x+=30) s+='<rect x="'+x+'" width="15" height="130" fill="#fff" opacity=".3"/>';
  for(let x=0,i=0;x<w;x+=22,i++) s+='<rect x="'+x+'" y="130" width="22" height="20" fill="'+(i%2?'#fff6e2':'#ff9f7a')+'"/>';
  s+='<path d="M0 130H'+w+'" stroke="'+K+'" stroke-width="2"/>'; const m=(w+x0)/2+(w<400?14:0);
  let g='<g transform="translate('+Math.round(x0)+',0)">'+[0,1,2].map(i=>[0,1].map(j=>r(12+i*15,50+j*14,13,12,['#ff9fb2','#8fd6ff','#ffd34d','#9be3b0','#c9b2ff','#ffb37a'][i*2+j],2)+d0(18.500+i*15,57+j*14,1.4,K)).join('')).join('')
    +r(8,100,54,32,'#7b55e0',4)+r(4,94,62,8,'#ffcf8f',3)+p('M44 94a7 7 0 0 1 14 0z','#ffd34d')+c(51,86,1.800,'#ffd34d')+n(16,108,38,5,'#b79bff',2)+'</g>'
    +p('M'+(m-32)+' 132V80a32 32 0 0 1 64 0v52z','#bfeaff')+l('M'+m+' 49V132M'+(m-32)+' 84h64','#fff',4)+p('M'+(m-32)+' 132V80a32 32 0 0 1 64 0v52','none')+c(m-6,106,2,'#ffd34d')+c(m+6,106,2,'#ffd34d');
  if(xmas){ const x=w-34; g+=r(x-5,120,10,12,'#a9713c',1)+p('M'+x+' 50l17 26h-9l14 22h-9l13 23h-52l13-23h-9l14-22h-9z','#3fae70')+[[0,72,'#ffd34d'],[-9,92,'#ff6b7f'],[8,94,'#6fc3ff'],[-14,113,'#ffd34d'],[2,111,'#ff9fd0'],[16,114,'#ff6b7f']].map(q=>c(x+q[0],q[1],3.2,q[2])).join('')+p('M'+x+' 40l2.800 6.500 7 .6-5.300 4.600 1.600 6.800-6.100-3.600-6.100 3.600 1.600-6.800-5.300-4.600 7-.6z','#ffe066')+r(x-30,120,13,12,'#ff6b7f',1)+l('M'+(x-23.500)+' 120v12','#ffe066',3); }
  else g+=pot(w-30,52);
  if(w>330) g+=at(m+52,EXTRA[0]('#ff9fb2'));
  if(w>620) g+=at(m-150,EXTRA[1]('#6fc3ff'))+at(m+170,EXTRA[3]('#ffd34d'));
  return '<svg viewBox="0 0 '+w+' 150" preserveAspectRatio="none" aria-hidden="true">'+s+G(g)+'</svg>'; }
/* ดาดฟ้า */
/* ของแต่งจากร้าน (towershop.js) · box=1 = ภาพในร้าน */
const DECO={
 flag:()=>l('M18 54V8',K,3)+p('M19 9h34l-8 11 8 11H19z','#7b45e0')+c(18,7,3,'#ffd34d')+d0(32,20,4,'#ffd34d'),
 lights:()=>l('M4 12Q32 34 60 12',K,2)+[[10,17,'#ff6b7f'],[21,23,'#ffd34d'],[32,25,'#5dd6a0'],[43,23,'#6fc3ff'],[54,17,'#b78cff']].map(q=>c(q[0],q[1]+4,4.5,q[2])).join(''),
 scope:()=>l('M32 34L20 54M32 34l12 20M32 34v20',K,3)+'<g transform="rotate(-32 32 28)">'+r(12,21,38,13,'#6f7ed8',4)+r(48,18,9,19,'#ffd34d',3)+r(6,24,8,7,'#4b57a8',2)+'</g>',
 pool:()=>r(4,34,56,20,'#6fc3ff',9)+l('M10 42q5-4 10 0t10 0 10 0 10 0','#fff',2.4)+c(33,26,8,'#ffd34d')+p('M22 36q0-7 11-6 13-5 13 3 0 6-12 6t-12-3z','#ffd34d')+p('M40 25l8 2-8 3z','#ff8a3d')+d0(35,24,1.6,K),
 balloon:()=>p('M32 3c15 0 21 11 19 20-2 9-11 15-13 18H26c-2-3-11-9-13-18C11 14 17 3 32 3z','#ff6b7f')+p('M32 3c6 6 7 14 6 21-1 8-2 13-3 17h-6c-1-4-2-9-3-17-1-7 0-15 6-21z','#ffe066')+l('M27 41v5M37 41v5')+r(25,46,14,9,'#c9773a',2),
 cat:()=>p('M46 44q12-2 10-14','none')+p('M16 52V36q0-9 14-9 17 0 17 14v11h-7v-6H24v6z','#ffa64d')+p('M8 14l3-9 7 5h8l7-5 3 9v8q0 9-14 9T8 22z','#ffa64d')+l('M20 10v5M24 10v5','#d97a1f',2)+d0(17,19,2,K)+d0(27,19,2,K)+p('M20.500 23h3l-1.500 2z','#ff6b7f')+l('M4 21l7 1M4 26l7-1M40 21l-7 1M40 26l-7-1',K,1.4),
 dog:()=>p('M46 38q10-2 9-11','none')+p('M16 52V37q0-9 14-9 17 0 17 13v11h-7v-6H24v6z','#e8c39a')+p('M10 14q0-8 12-8t12 8v8q0 9-12 9T10 22z','#fff3e0')+p('M10 11q-8 1-6 14 5 2 7-4zM34 11q8 1 6 14-5 2-7-4z','#a9713c')+d0(18,17,2,K)+d0(27,17,2,K)+p('M19.500 21h6l-3 3.500z',K)+l('M22.500 25q-3 3-5 1M22.500 25q3 3 5 1',K,1.6)+p('M20 30h10l-2 4h-6z','#ff4d6a'),
 penguin:()=>p('M14 30q0-26 17-26t17 26q0 22-17 22T14 30z','#3b4470')+p('M20 32q0-15 11-15t11 15q0 16-11 16T20 32z','#fff')+d0(26,19,2.200,K)+d0(36,19,2.200,K)+p('M27 23h8l-4 5z','#ffb52e')+p('M20 51h9l-1 4h-9zM33 51h9l1 4h-9z','#ffb52e')+p('M14 28q-8 6-7 14 6-1 9-6zM48 28q8 6 7 14-6-1-9-6z','#3b4470')};
const deco=(k,box)=>DECO[k]?'<svg viewBox="0 0 64 '+(box?56:56)+'" aria-hidden="true">'+G(DECO[k]())+'</svg>':'';
function roof(w,on){ on=on||[]; w=Math.round(w); let g=r(10,58,34,30,'#c9d3ea',4)+p('M6 60L27 46 48 60z','#ff8a5c')+l('M14 88v12M40 88v12',K,3)+l('M'+(w-26)+' 100V56',K,3)+p('M'+(w-44)+' 52a19 19 0 0 0 34-9z','#e2e9f7')+c(w-29,40,3,'#ff4d6a')+l('M'+(w-27)+' 50l-2-8');
  if(w>300) g+=[60,w-88].filter((x,i)=>!on.includes(i?'scope':'pool')).map(x=>r(x,86,32,14,'#c9773a',2)+c(x+7,82,7,'#57c785')+c(x+17,79,8,'#3fae70')+c(x+26,83,6,'#57c785')+d0(x+10,80,2,'#ff9fd0')+d0(x+21,77,2,'#ffd34d')).join('');
  if(on.includes('pool')) g+='<g transform="translate(50,'+(w>640?26:58)+') scale('+(w>640?1.35:.77)+')">'+DECO.pool()+'</g>'; if(on.includes('scope')) g+='<g transform="translate('+(w-(w>640?128:92))+','+(w>640?24:55)+') scale('+(w>640?1.35:.82)+')">'+DECO.scope()+'</g>';
  if(on.includes('flag')) g+=at(w>640?Math.round(w*.3):61,l('M0 100V30',K,3)+p('M1 31h34l-8 10 8 10H1z','#7b45e0')+c(0,29,3,'#ffd34d')+d0(13,41,4,'#ffd34d'));
  if(on.includes('lights')){ const cs=['#ff6b7f','#ffd34d','#5dd6a0','#6fc3ff','#b78cff'], N=Math.max(4,Math.round(w/90)), s=w/N; let q=''; for(let i=0;i<N;i++){ q+=l('M'+(i*s+4)+' 46Q'+(i*s+s/2)+' 74 '+((i+1)*s-4)+' 46',K,1.6); [.2,.4,.6,.8].forEach((t,j)=>q+=c(i*s+4+(s-8)*t,46+56*t*(1-t)+3,3.4,cs[(i+j)%5])); } g=q+[0,N].map(i=>l('M'+Math.min(w-4,i*s+4)+' 44V100',K,3)).join('')+g; }
  if(w>640) g+=at(130+(on.includes('pool')?30:0),p('M0 74q28-24 56 0z','#ff6b7f')+l('M28 62V100',K,3)+r(40,90,34,8,'#8fd6ff',3))+at(w-210,p('M0 74q28-24 56 0z','#6fc3ff')+l('M28 62V100',K,3)+r(-18,90,34,8,'#ffd34d',3));
  return '<svg viewBox="0 0 '+w+' 100" preserveAspectRatio="none" aria-hidden="true">'+G(g)+'</svg>'; }
/* เส้นขอบฟ้าเมืองด้านหลัง (ภาพพื้นหลังนิ่ง ใช้เป็น background-image) */
function skyline(col,lit){ let s='', x=0, i=0; const H=[70,110,86,140,96,60,124,80,150,100,72,118]; while(x<720){ const w=44+(i*17)%26, h=H[i%12]; s+='<rect x="'+x+'" y="'+(170-h)+'" width="'+w+'" height="'+h+'" rx="4" fill="'+col+'"/>'; if(lit) for(let k=0;k<4;k++) s+='<rect x="'+(x+8+(k%2)*16)+'" y="'+(180-h+(k>>1)*18)+'" width="7" height="8" rx="1.500" fill="'+lit+'"/>'; x+=w+4; i++; }
  return "url('data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 170">'+s+'</svg>')+"')"; }
const SKYDEF=(a,b)=>'<svg style="position:absolute;left:0;top:0;width:0;height:0" aria-hidden="true"><linearGradient id="twsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></svg>';
window.TWART={H:{r,n,c,d0,p,l,tx,K},PAL,deco,room,lobby,roof,skyline,SKYDEF};
})();
