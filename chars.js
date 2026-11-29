/* ตัวละคร 2D, ธีมหมวด และฉากหลัง ใช้ร่วมกันใน cards.html และ home.html */
/* ---------- themes ---------- */
const TH = {
 all:{name:'ทั้งหมด',e:'🏰',title:'Stock Kingdom',sub:'อาณาจักรหุ้นทั้งหมด',ink:'#1d2230',cols:['#ffb3c7','#9fd8ff','#c6b5ff','#ffd88a']},
 'เทคโนโลยี':{e:'💻',title:'Cyber City',sub:'เมืองไซเบอร์ของสายเทค',ink:'#eaf6ff',cols:['#7af0ff','#b49bff','#7dffc8','#ff9be7'],acc:'antenna'},
 'สื่อสาร':{e:'📡',title:'Signal Sky',sub:'ท้องฟ้าคลื่นสัญญาณ',ink:'#fff',cols:['#c9a7ff','#ffb0d9','#8fd3ff','#ffe08a'],acc:'headset'},
 'การเงิน':{e:'💰',title:'Golden Vault',sub:'ห้องนิรภัยทองคำ',ink:'#fff8e1',cols:['#9be8a8','#ffd86b','#7fd1b9','#c8f08f'],acc:'tophat'},
 'เฮลท์แคร์':{e:'🩺',title:'Mint Lab',sub:'ห้องแล็บสีมิ้นต์',ink:'#16343a',cols:['#9ff0dc','#ffc2d1','#b8e1ff','#e2f7a8'],acc:'nurse'},
 'สินค้าฟุ่มเฟือย':{e:'🛍️',title:'Candy Mall',sub:'ห้างขนมหวาน',ink:'#4a1d3a',cols:['#ffb3d1','#ffd1a1','#c9b6ff','#9ee6ff'],acc:'bag'},
 'สินค้าจำเป็น':{e:'🌾',title:'Sunny Farm',sub:'ฟาร์มแดดอุ่น',ink:'#23380f',cols:['#ffe07a','#b8e986','#ffc4a3','#a7e3ff'],acc:'sprout'},
 'อุตสาหกรรม':{e:'⚙️',title:'Gear Works',sub:'โรงงานเฟืองยักษ์',ink:'#fff3e6',cols:['#ffb26b','#9fc3d9','#ffd36b','#c7d3dd'],acc:'hardhat'},
 'สาธารณูปโภค':{e:'💡',title:'Power Grid',sub:'สถานีพลังงานยามค่ำ',ink:'#fffbe0',cols:['#ffe66b','#8fd3ff','#b5f5a0','#ffc48a'],acc:'bulb'},
 'อสังหาริมทรัพย์':{e:'🏙️',title:'Sunset Town',sub:'เมืองยามเย็น',ink:'#3a1f12',cols:['#ffb38a','#ffd6a5','#c3b1ff','#9fd6ff'],acc:'roof'},
 'วัสดุ':{e:'💎',title:'Crystal Cave',sub:'ถ้ำคริสตัล',ink:'#e9fbff',cols:['#8ff0ff','#c3a6ff','#9fffd2','#ffb3e6'],acc:'crystal'},
 'พลังงาน':{e:'⚡',title:'Solar Ridge',sub:'ทุ่งพลังงานยามอาทิตย์ตก',ink:'#fff4e0',cols:['#ffcf5c','#ff9f7a','#ffe28a','#9fe0ff'],acc:'bolt'},
};
function sceneSVG(k){
  const W=1600,H=900, r=rng(k==='all'?'kingdom':k);
  const sky=(a,b)=>'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="'+W+'" height="'+H+'" fill="url(#sky)"/>';
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const parts={
   all:()=>sky('#a9d8ff','#ffe3f1')+rep(6,i=>'<g class="drift" style="animation-delay:-'+(i*10)+'s;animation-duration:'+(50+i*8)+'s"><g transform="translate(0,'+(60+i*55)+')" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="70" ry="26"/><ellipse cx="40" cy="-14" rx="44" ry="30"/><ellipse cx="-40" cy="-6" rx="36" ry="22"/></g></g>')
     +'<path d="M0 760 Q300 680 600 740 T1200 720 T1600 740 V900 H0Z" fill="#9be3a8"/><path d="M0 820 Q400 760 800 810 T1600 800 V900 H0Z" fill="#6fcf8a"/>'
     +'<g transform="translate(1180,520)"><rect x="0" y="80" width="220" height="180" fill="#f4d9ff"/><rect x="-30" y="20" width="60" height="240" fill="#e8c4ff"/><rect x="190" y="20" width="60" height="240" fill="#e8c4ff"/><path d="M-36 24 L0 -40 L36 24Z M184 24 L220 -40 L256 24Z" fill="#ff8fb8"/><rect x="85" y="170" width="50" height="90" rx="25" fill="#b483d9"/><path d="M226 -40 v-40 l30 12 l-30 12" fill="#ffcf5c" stroke="#b483d9" stroke-width="3"/></g>',
   'เทคโนโลยี':()=>sky('#0b1030','#2a1458')+'<g stroke="#3ad7ff" stroke-opacity=".18" stroke-width="2" fill="none">'+rep(16,i=>'<path d="M'+(i*110)+' 900 V'+(600-r()*300)+' h'+(40+r()*60)+' v-'+(40+r()*80)+'"/>')+'</g>'
     +rep(14,i=>{const x=i*120+r()*40,h=180+r()*320;return '<rect x="'+x+'" y="'+(900-h)+'" width="'+(70+r()*40)+'" height="'+h+'" fill="#151a45"/>'+rep(6,j=>'<rect x="'+(x+10+(j%2)*30)+'" y="'+(920-h+j*28)+'" width="16" height="8" fill="'+(r()>.5?'#7af0ff':'#ff6fd8')+'" opacity=".7"/>');})
     +rep(30,i=>'<circle class="flt" style="animation-delay:-'+(r()*9).toFixed(1)+'s" cx="'+(r()*W)+'" cy="'+(r()*600)+'" r="'+(1+r()*2.5)+'" fill="#7af0ff" opacity=".8"/>'),
   'สื่อสาร':()=>sky('#3b1f6e','#ff8fc6')+'<g fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3">'+rep(8,i=>'<circle cx="1300" cy="300" r="'+(60+i*70)+'"/>')+'</g><g transform="translate(1290,300)"><rect x="-6" y="0" width="12" height="600" fill="#2a1450"/><circle r="22" fill="#ffe08a"/></g>'
     +'<path d="M0 780 Q400 700 800 760 T1600 740 V900 H0Z" fill="#2a1450"/>'+rep(20,i=>'<text class="flt" style="animation-delay:-'+(r()*9).toFixed(1)+'s" x="'+(r()*W)+'" y="'+(100+r()*500)+'" font-size="'+(16+r()*16)+'" fill="#fff" opacity=".5">'+['♪','✦','💬','·'][i%4]+'</text>'),
   'การเงิน':()=>sky('#0f3b2c','#1f7a52')+rep(9,i=>'<rect x="'+(i*190-20)+'" y="120" width="34" height="900" fill="#0b2e22" opacity=".6"/>')
     +rep(26,i=>{const x=r()*W,y=r()*820;return '<g class="flt" style="animation-delay:-'+(r()*9).toFixed(1)+'s"><circle cx="'+x+'" cy="'+y+'" r="'+(12+r()*16)+'" fill="#ffd86b" stroke="#c99a1e" stroke-width="3"/><text x="'+x+'" y="'+(y+6)+'" font-size="16" text-anchor="middle" fill="#a87a12" font-weight="800">$</text></g>';})
     +'<g transform="translate(1250,560)"><circle r="170" fill="#c9a24a"/><circle r="140" fill="#e2bf63"/><circle r="40" fill="#a8822e"/>'+rep(6,i=>'<rect x="-8" y="-130" width="16" height="70" fill="#a8822e" transform="rotate('+(i*60)+')"/>')+'</g>',
   'เฮลท์แคร์':()=>sky('#e6fff8','#bdf0e4')+rep(22,i=>'<circle class="flt" style="animation-delay:-'+(r()*9).toFixed(1)+'s" cx="'+(r()*W)+'" cy="'+(r()*800)+'" r="'+(10+r()*40)+'" fill="#fff" stroke="#8ee3cc" stroke-width="3" opacity=".8"/>')
     +rep(8,i=>{const x=100+i*200,y=120+r()*500;return '<g opacity=".35" transform="translate('+x+','+y+')"><rect x="-10" y="-30" width="20" height="60" rx="4" fill="#ff8fa8"/><rect x="-30" y="-10" width="60" height="20" rx="4" fill="#ff8fa8"/></g>';})
     +'<rect y="780" width="1600" height="120" fill="#a6e7d6"/>',
   'สินค้าฟุ่มเฟือย':()=>sky('#ffe1ef','#ffd3b0')+rep(10,i=>'<g transform="translate('+(i*170)+',0)"><path d="M0 0 h170 v40 q-21 25 -42 0 q-21 25 -42 0 q-21 25 -43 0 q-21 25 -43 0Z" fill="'+(i%2?'#ff8fbd':'#fff')+'"/></g>')
     +rep(18,i=>{const x=r()*W,y=150+r()*600,c=['#ff8fbd','#9ee6ff','#ffd36b','#c9b6ff'][i%4];return '<g class="flt" style="animation-delay:-'+(r()*9).toFixed(1)+'s"><circle cx="'+x+'" cy="'+y+'" r="18" fill="'+c+'"/><path d="M'+(x-18)+' '+y+' l-14 -10 v20Z M'+(x+18)+' '+y+' l14 -10 v20Z" fill="'+c+'"/></g>';})
     +'<rect y="800" width="1600" height="100" fill="#ffc2dc"/>',
   'สินค้าจำเป็น':()=>sky('#bfe9ff','#fff6c9')+'<circle cx="1350" cy="150" r="80" fill="#ffd94a"/>'+'<path d="M0 640 Q400 560 800 630 T1600 600 V900 H0Z" fill="#a7dd6e"/><path d="M0 740 Q500 660 1000 720 T1600 700 V900 H0Z" fill="#7cc24f"/>'
     +rep(40,i=>{const x=r()*W,y=650+r()*230;return '<path d="M'+x+' '+y+' q-6 -18 0 -30 q6 12 0 30" fill="#e8c34a"/>';})
     +'<g transform="translate(180,520)"><rect width="200" height="140" fill="#e2553f"/><path d="M-20 0 L100 -80 L220 0Z" fill="#b8372a"/><rect x="80" y="70" width="40" height="70" fill="#fff"/></g>',
   'อุตสาหกรรม':()=>sky('#3c4a5c','#f0a35b')+rep(6,i=>'<rect x="'+(i*280)+'" y="'+(420+r()*120)+'" width="200" height="600" fill="#2b3644"/><rect x="'+(i*280+140)+'" y="'+(260+r()*100)+'" width="30" height="400" fill="#2b3644"/>')
     +rep(5,i=>{const x=200+i*300,y=200+r()*300,R=40+r()*50;return '<g transform="translate('+x+','+y+')" opacity=".35"><g class="gear" style="animation:spin '+(10+i*3)+'s linear infinite"><circle r="'+R+'" fill="none" stroke="#ffd36b" stroke-width="16" stroke-dasharray="14 10"/><circle r="'+(R*.4)+'" fill="#ffd36b"/></g></g>';})
     +'<style>@keyframes spin{to{transform:rotate(360deg)}}</style>',
   'สาธารณูปโภค':()=>sky('#0e1a3a','#2c4a7a')+rep(60,i=>'<circle cx="'+(r()*W)+'" cy="'+(r()*500)+'" r="'+(r()*1.8+.4)+'" fill="#fff" opacity="'+(.3+r()*.6).toFixed(2)+'"/>')+'<circle cx="250" cy="160" r="50" fill="#fff6c4"/>'
     +rep(5,i=>{const x=150+i*330;return '<g transform="translate('+x+',480)" stroke="#5c7099" stroke-width="8" fill="none"><path d="M-50 420 L0 0 L50 420 M-35 120 h70 M-60 60 h120"/></g>';})
     +'<path d="M150 540 Q315 600 480 540 T810 540 T1140 540 T1470 540" stroke="#ffe66b" stroke-width="3" fill="none" opacity=".7"/>'+'<rect y="820" width="1600" height="80" fill="#14244a"/>',
   'อสังหาริมทรัพย์':()=>sky('#ff9a6b','#ffe0b0')+'<circle cx="800" cy="620" r="160" fill="#ffd36b" opacity=".9"/>'
     +rep(18,i=>{const x=i*92,h=160+r()*360,c=['#7a4a8f','#9b5d8a','#5d4a8f'][i%3];return '<rect x="'+x+'" y="'+(900-h)+'" width="86" height="'+h+'" fill="'+c+'"/>'+rep(Math.floor(h/40),j=>'<rect x="'+(x+12+(j%3)*24)+'" y="'+(920-h+Math.floor(j/1)*34)+'" width="12" height="12" fill="#ffe0a0" opacity="'+(r()>.4?.9:.2)+'"/>');}),
   'วัสดุ':()=>sky('#0f2a3a','#244f6a')+rep(16,i=>{const x=r()*W,s=40+r()*120,c=['#8ff0ff','#c3a6ff','#9fffd2','#ffb3e6'][i%4];return '<path class="flt" style="animation-delay:-'+(r()*9).toFixed(1)+'s" d="M'+x+' '+(900-s*2.2)+' l'+(s*.5)+' '+(s*.9)+' l-'+(s*.5)+' '+(s*1.3)+' l-'+(s*.5)+' -'+(s*1.3)+'Z" fill="'+c+'" opacity=".55"/>';})
     +'<path d="M0 0 H1600 V140 Q1400 220 1200 130 T800 160 T400 120 T0 170Z" fill="#0a1d29"/><path d="M0 900 V780 Q300 700 600 790 T1200 760 T1600 800 V900Z" fill="#0a1d29"/>',
   'พลังงาน':()=>sky('#ff7a59','#ffd36b')+'<circle cx="1200" cy="560" r="150" fill="#ffef9a"/>'+'<path d="M0 700 Q400 620 800 690 T1600 660 V900 H0Z" fill="#c8553d"/>'
     +rep(4,i=>'<g transform="translate('+(150+i*260)+',540)" fill="#5a2a1e"><rect x="-6" y="0" width="12" height="180"/><path d="M-60 40 L60 0 L60 14 L-60 54Z"/><circle cx="-60" cy="47" r="12"/></g>')
     +rep(6,i=>'<g transform="translate('+(1000+i*95)+',760)"><rect x="-40" y="-30" width="80" height="44" fill="#1f3c6e" stroke="#9fe0ff" stroke-width="3" transform="skewX(-12)"/><rect x="-3" y="12" width="6" height="40" fill="#5a2a1e"/></g>'),
  };
  return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+(parts[k]||parts.all)()+'</svg>';
}

/* ---------- deterministic random ---------- */
function rng(seed){ let h=2166136261; for(const c of seed){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return ()=>{ h^=h<<13; h^=h>>>17; h^=h<<5; return ((h>>>0)%10000)/10000; }; }
const shade=(hex,f)=>{ const n=parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255; r=Math.round(r*f);g=Math.round(g*f);b=Math.round(b*f); return '#'+[r,g,b].map(x=>Math.max(0,Math.min(255,x)).toString(16).padStart(2,'0')).join(''); };

/* ---------- character ---------- */
function charSVG(d){
  const r=rng(d.t), th=TH[d.sec]||TH.all, col=th.cols[Math.floor(r()*th.cols.length)], dk=shade(col,.62), lt=shade(col,1.12);
  const shape=Math.floor(r()*4), id='g'+d.t.replace(/[^A-Za-z0-9]/g,'');
  const mood = d.chg==null?0 : d.chg>=1.5?1 : d.chg<=-1.5?-1 : 0;
  const bodies=[
    '<ellipse cx="60" cy="72" rx="38" ry="34"/>',
    '<rect x="22" y="38" width="76" height="68" rx="30"/>',
    '<path d="M24 102 Q24 36 60 36 Q96 36 96 102 Q87 94 78 102 Q69 94 60 102 Q51 94 42 102 Q33 94 24 102Z"/>',
    '<path d="M60 30 C86 56 98 70 98 82 A38 26 0 0 1 22 82 C22 70 34 56 60 30Z"/>'];
  let s='<svg class="ch" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="'+id+'" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="'+lt+'"/><stop offset="1" stop-color="'+col+'"/></radialGradient></defs>';
  s+='<ellipse cx="60" cy="110" rx="30" ry="5" fill="#000" opacity=".12"/><g class="bob" style="animation-delay:-'+(r()*2.6).toFixed(2)+'s">';
  // tier aura
  if(d.tier==='S+') s+='<circle cx="60" cy="68" r="50" fill="#fff3b0" opacity=".35"/>';
  // feet & arms
  if(shape!==2) s+='<ellipse cx="44" cy="104" rx="10" ry="6" fill="'+dk+'"/><ellipse cx="76" cy="104" rx="10" ry="6" fill="'+dk+'"/>';
  const armUp = mood===1;
  s+= armUp ? '<ellipse cx="18" cy="56" rx="7" ry="11" fill="'+col+'" stroke="'+dk+'" stroke-width="2.5" transform="rotate(-30 18 56)"/><ellipse cx="102" cy="56" rx="7" ry="11" fill="'+col+'" stroke="'+dk+'" stroke-width="2.5" transform="rotate(30 102 56)"/>'
            : '<ellipse cx="21" cy="78" rx="7" ry="10" fill="'+col+'" stroke="'+dk+'" stroke-width="2.5"/><ellipse cx="99" cy="78" rx="7" ry="10" fill="'+col+'" stroke="'+dk+'" stroke-width="2.5"/>';
  s+='<g fill="url(#'+id+')" stroke="'+dk+'" stroke-width="3">'+bodies[shape]+'</g>';
  // accessory by sector
  const A={
   antenna:'<path d="M60 38 V18" stroke="'+dk+'" stroke-width="3"/><circle class="spk" cx="60" cy="15" r="5" fill="#7af0ff" stroke="'+dk+'" stroke-width="2"/>',
   headset:'<path d="M28 62 Q28 26 60 26 Q92 26 92 62" fill="none" stroke="#3b2a5c" stroke-width="5"/><rect x="22" y="56" width="10" height="16" rx="4" fill="#3b2a5c"/><rect x="88" y="56" width="10" height="16" rx="4" fill="#3b2a5c"/>',
   tophat:'<rect x="44" y="14" width="32" height="24" rx="3" fill="#24302a"/><rect x="36" y="34" width="48" height="6" rx="3" fill="#24302a"/><rect x="44" y="28" width="32" height="5" fill="#ffd86b"/>',
   nurse:'<path d="M40 40 Q40 22 60 22 Q80 22 80 40Z" fill="#fff" stroke="'+dk+'" stroke-width="2"/><rect x="57" y="26" width="6" height="12" fill="#ff5c7a"/><rect x="54" y="29" width="12" height="6" fill="#ff5c7a"/>',
   bag:'<path d="M88 60 h18 l-2 24 h-14Z" fill="#ff8fbd" stroke="'+dk+'" stroke-width="2"/><path d="M92 60 q5 -9 10 0" fill="none" stroke="'+dk+'" stroke-width="2"/><path d="M46 38 Q60 28 74 38" fill="#ffd36b" stroke="'+dk+'" stroke-width="2"/>',
   sprout:'<path d="M60 40 V26" stroke="#3f8f2f" stroke-width="3"/><path d="M60 28 Q48 16 40 24 Q50 32 60 28Z M60 26 Q72 12 82 20 Q72 30 60 26Z" fill="#7cc24f" stroke="#3f8f2f" stroke-width="2"/>',
   hardhat:'<path d="M34 42 Q34 18 60 18 Q86 18 86 42Z" fill="#ffc93c" stroke="#a87a12" stroke-width="2"/><rect x="28" y="40" width="64" height="6" rx="3" fill="#ffb21e" stroke="#a87a12" stroke-width="2"/>',
   bulb:'<circle class="spk" cx="60" cy="18" r="11" fill="#fff36b" stroke="#a89412" stroke-width="2"/><rect x="55" y="28" width="10" height="8" fill="#8a8f98"/>',
   roof:'<path d="M32 40 L60 16 L88 40Z" fill="#e2553f" stroke="#8f2c1f" stroke-width="2"/><rect x="74" y="20" width="6" height="12" fill="#8f2c1f"/>',
   crystal:'<path d="M60 12 l9 14 l-9 14 l-9 -14Z" fill="#c3a6ff" stroke="'+dk+'" stroke-width="2"/><path class="spk" d="M76 20 l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2Z" fill="#fff"/>',
   bolt:'<path d="M64 12 L50 32 H60 L54 46 L72 24 H62Z" fill="#ffcf5c" stroke="#a8641e" stroke-width="2"/>',
  };
  if(th.acc && !(d.tier==='S+')) s+=A[th.acc];
  // face
  const ey=66, ex=[47,73];
  const eyeType = mood===1 ? 2 : mood===-1 ? 4 : Math.floor(r()*3);
  s+='<g class="'+(eyeType===2?'':'blink')+'">';
  ex.forEach(x=>{
    if(eyeType===0) s+='<circle cx="'+x+'" cy="'+ey+'" r="5" fill="#1d2230"/><circle cx="'+(x+1.6)+'" cy="'+(ey-1.8)+'" r="1.6" fill="#fff"/>';
    else if(eyeType===1) s+='<ellipse cx="'+x+'" cy="'+ey+'" rx="7" ry="8" fill="#fff" stroke="#1d2230" stroke-width="2"/><circle cx="'+x+'" cy="'+(ey+1)+'" r="4.5" fill="#1d2230"/><circle cx="'+(x+1.5)+'" cy="'+(ey-1)+'" r="1.6" fill="#fff"/>';
    else if(eyeType===2) s+='<path d="M'+(x-6)+' '+(ey+2)+' Q'+x+' '+(ey-7)+' '+(x+6)+' '+(ey+2)+'" fill="none" stroke="#1d2230" stroke-width="3" stroke-linecap="round"/>';
    else s+='<circle cx="'+x+'" cy="'+ey+'" r="4.5" fill="#1d2230"/><path d="M'+(x-7)+' '+(ey-11+(x<60?-2:2))+' L'+(x+7)+' '+(ey-11+(x<60?2:-2))+'" stroke="#1d2230" stroke-width="2.5" stroke-linecap="round"/>';
  });
  s+='</g><ellipse cx="38" cy="78" rx="6" ry="3.5" fill="#ff7aa2" opacity=".45"/><ellipse cx="82" cy="78" rx="6" ry="3.5" fill="#ff7aa2" opacity=".45"/>';
  if(mood===1) s+='<path d="M52 77 Q60 88 68 77Z" fill="#7a2a3a" stroke="#1d2230" stroke-width="2" stroke-linejoin="round"/>';
  else if(mood===-1) s+='<path d="M53 83 Q60 77 67 83" fill="none" stroke="#1d2230" stroke-width="2.5" stroke-linecap="round"/><path d="M88 50 q4 7 0 10 q-4 -3 0 -10Z" fill="#8fd3ff" stroke="#3a7fb0" stroke-width="1.5"/>';
  else s+=['<path d="M54 78 Q60 84 66 78" fill="none" stroke="#1d2230" stroke-width="2.5" stroke-linecap="round"/>','<path d="M53 78 q3.5 4 7 0 q3.5 4 7 0" fill="none" stroke="#1d2230" stroke-width="2.5" stroke-linecap="round"/>','<ellipse cx="60" cy="80" rx="3.5" ry="4" fill="#7a2a3a"/>'][Math.floor(r()*3)];
  // belly tag
  const tl=d.t.length; s+='<rect x="'+(60-tl*4.2-5)+'" y="88" width="'+(tl*8.4+10)+'" height="13" rx="6.5" fill="#fff" opacity=".85"/><text x="60" y="98" font-size="10" font-weight="800" text-anchor="middle" fill="'+dk+'" font-family="system-ui,sans-serif">'+d.t+'</text>';
  // tier deco
  if(d.tier==='S+') s+='<path d="M40 34 L44 16 L52 26 L60 10 L68 26 L76 16 L80 34Z" fill="#ffd23f" stroke="#b07a00" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="24" r="3" fill="#ff4f7a"/>'
     +[[14,30],[104,26],[16,96],[106,92]].map(([x,y],i)=>'<path class="spk" style="animation-delay:'+(i*.4)+'s" d="M'+x+' '+(y-6)+' l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2Z" fill="#ffd23f"/>').join('');
  else if(d.tier==='S') s+='<path d="M96 36 l3 6 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1Z" fill="#c27df0" stroke="#6c2c91" stroke-width="1.5"/>';
  else if(d.tier==='A') s+='<path d="M86 42 l8 -5 v10Z M86 42 l-8 -5 v10Z" fill="#5fa2f5" stroke="#1f5fbf" stroke-width="1.5"/><circle cx="86" cy="42" r="2.5" fill="#1f5fbf"/>';
  return s+'</g></svg>';
}

