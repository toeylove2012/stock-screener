/* หมุนสีใน SVG ด้วย JS แทน CSS filter:hue-rotate (filter ทำให้ทุกเฟรมต้องวาดใหม่ หนักมากบนมือถือ)
   แก้เฉพาะสี #RGB/#RRGGBB · สีชื่อ, rgb(), var(...) ผ่านไปเหมือนเดิม · จำผลไว้ */
const HUE_MEMO=new Map();
function hueHex(h,deg){ if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; let r=parseInt(h.slice(0,2),16)/255,g=parseInt(h.slice(2,4),16)/255,b=parseInt(h.slice(4,6),16)/255;
  // ใช้เมทริกซ์เดียวกับ CSS hue-rotate() ให้สีออกมาใกล้ของเดิม
  const a=deg*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  const m=[.213+c*.787-s*.213,.715-c*.715-s*.715,.072-c*.072+s*.928,.213-c*.213+s*.143,.715+c*.285+s*.140,.072-c*.072-s*.283,.213-c*.213-s*.787,.715-c*.715+s*.715,.072+c*.928+s*.072];
  const cl=v=>Math.round(Math.min(1,Math.max(0,v))*255).toString(16).padStart(2,'0');
  return '#'+cl(m[0]*r+m[1]*g+m[2]*b)+cl(m[3]*r+m[4]*g+m[5]*b)+cl(m[6]*r+m[7]*g+m[8]*b); }
function hueSVG(svg,deg){ const k=deg+'|'+svg; let v=HUE_MEMO.get(k); if(v) return v; v=svg.replace(/((?:fill|stroke|stop-color|flood-color|color)\s*[=:]\s*["']?)#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F\w])/g,(m,pre,h)=>pre+hueHex(h,deg)); if(HUE_MEMO.size>800) HUE_MEMO.clear(); HUE_MEMO.set(k,v); return v; }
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
/* แต่ละหมวดมีร่างของตัวเอง; หน้าตา/สีสุ่มจากชื่อหุ้น; อารมณ์ตาม % วันล่าสุด; ของประดับตามเทียร์ */
const ARCH={'เทคโนโลยี':'robot','การเงิน':'banker','เฮลท์แคร์':'doctor','สื่อสาร':'tv','สินค้าฟุ่มเฟือย':'bag','สินค้าจำเป็น':'fruit','อุตสาหกรรม':'gear','สาธารณูปโภค':'bulb','อสังหาริมทรัพย์':'house','วัสดุ':'crystal','พลังงาน':'battery'};
const ARCH_NAME={robot:'หุ่นยนต์',banker:'นายธนาคาร',doctor:'คุณหมอ',tv:'ทีวีจอมเม้าท์',bag:'ถุงช้อปปิ้ง',fruit:'ผลไม้สดใส',gear:'เฟืองขยัน',bulb:'หลอดไฟ',house:'บ้านน้อย',crystal:'คริสตัลโกเลม',battery:'แบตเตอรี่',blob:'ก้อนนุ่มนิ่ม'};
function charSVG(d){
  if(typeof personaOf==='function'){ const P=personaOf(d); if(P&&P.svg) return mascotSVG(d,P); }
  const r=rng(d.t), th=TH[d.sec]||TH.all, col=th.cols[Math.floor(r()*th.cols.length)], dk=shade(col,.6), lt=shade(col,1.12);
  const id='g'+d.t.replace(/[^A-Za-z0-9]/g,''), A=ARCH[d.sec]||'blob', crownTier=d.tier==='S+';
  const EX=window.CH_EX||null;   // อารมณ์บังคับ (ใช้ในฉากมีม)
  let mood = d.chg==null?0 : d.chg>=1.5?1 : d.chg<=-1.5?-1 : 0;
  let eyeT = mood===1?2 : mood===-1?4 : Math.floor(r()*3); const mouthT=Math.floor(r()*3), v=r();
  if(EX){ mood=(EX==='happy'||EX==='love')?1:(EX==='cry'||EX==='sad')?-1:0; eyeT=mood===1?2:EX==='shock'?1:(EX==='sleep'||EX==='zen')?5:3; }
  const K='#1d2230';
  // face: cx, eye y, spacing, screen style (LED)
  const face=(cx,ey,sp,scr)=>{
    let f='', ex=[cx-sp,cx+sp], ink=scr?col:K;
    f+='<g class="'+(eyeT===2?'':'blink')+'" style="transform-origin:'+cx+'px '+ey+'px">';
    ex.forEach(x=>{
      if(eyeT===5){ f+='<path d="M'+(x-5)+' '+ey+' Q'+x+' '+(ey+4)+' '+(x+5)+' '+ey+'" fill="none" stroke="'+ink+'" stroke-width="3" stroke-linecap="round"/>'; return; }
      if(scr){
        if(eyeT===2) f+='<path d="M'+(x-5)+' '+(ey+2)+' L'+x+' '+(ey-4)+' L'+(x+5)+' '+(ey+2)+'" fill="none" stroke="'+ink+'" stroke-width="3" stroke-linecap="square"/>';
        else if(eyeT===4) f+='<path d="M'+(x-5)+' '+(ey-4)+' L'+(x+5)+' '+(ey+2)+'" stroke="'+ink+'" stroke-width="3"/><rect x="'+(x-3)+'" y="'+(ey+1)+'" width="6" height="4" fill="'+ink+'"/>';
        else f+='<rect x="'+(x-4)+'" y="'+(ey-5)+'" width="8" height="'+(eyeT===1?10:8)+'" rx="1.5" fill="'+ink+'"/>';
        return;
      }
      if(eyeT===0) f+='<circle cx="'+x+'" cy="'+ey+'" r="4.6" fill="'+K+'"/><circle cx="'+(x+1.5)+'" cy="'+(ey-1.7)+'" r="1.5" fill="#fff"/>';
      else if(eyeT===1) f+='<ellipse cx="'+x+'" cy="'+ey+'" rx="6.5" ry="7.5" fill="#fff" stroke="'+K+'" stroke-width="2"/><circle cx="'+x+'" cy="'+(ey+1)+'" r="4.2" fill="'+K+'"/><circle cx="'+(x+1.4)+'" cy="'+(ey-1)+'" r="1.5" fill="#fff"/>';
      else if(eyeT===2) f+='<path d="M'+(x-5.5)+' '+(ey+2)+' Q'+x+' '+(ey-6.5)+' '+(x+5.5)+' '+(ey+2)+'" fill="none" stroke="'+K+'" stroke-width="3" stroke-linecap="round"/>';
      else f+='<circle cx="'+x+'" cy="'+ey+'" r="4.2" fill="'+K+'"/><path d="M'+(x-6)+' '+(ey-10+(x<cx?-2:2))+' L'+(x+6)+' '+(ey-10+(x<cx?2:-2))+'" stroke="'+K+'" stroke-width="2.4" stroke-linecap="round"/>';
    });
    f+='</g>';
    const my=ey+11;
    if(EX==='strain') f+='<path d="M'+(cx-sp-5)+' '+(ey-11)+' L'+(cx-3)+' '+(ey-6)+' M'+(cx+sp+5)+' '+(ey-11)+' L'+(cx+3)+' '+(ey-6)+'" stroke="'+ink+'" stroke-width="3" stroke-linecap="round"/><path d="M'+(cx+sp+10)+' '+(ey-12)+' q3 5 0 8 q-3 -3 0 -8Z" fill="#8fd3ff" stroke="#3a7fb0" stroke-width="1.2"/>';
    if(EX==='cry') f+='<path d="M'+(cx-sp-3)+' '+(ey+4)+' v18 M'+(cx+sp+3)+' '+(ey+4)+' v18" stroke="#6cc4ff" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>';
    if(EX==='strain'){ f+='<rect x="'+(cx-8)+'" y="'+(my-3)+'" width="16" height="8" rx="2" fill="#fff" stroke="'+K+'" stroke-width="2"/><path d="M'+(cx-8)+' '+(my+1)+' h16 M'+(cx-3)+' '+(my-3)+' v8 M'+(cx+3)+' '+(my-3)+' v8" stroke="'+K+'" stroke-width="1.4"/>'; return f; }
    if(EX==='shock'){ f+='<ellipse cx="'+cx+'" cy="'+(my+2)+'" rx="4.5" ry="6" fill="#7a2a3a" stroke="'+K+'" stroke-width="2"/>'; return f; }
    if(scr){ f+= mood===1?'<path d="M'+(cx-7)+' '+(my-2)+' h3 v3 h8 v-3 h3" fill="none" stroke="'+ink+'" stroke-width="2.5"/>' : mood===-1?'<path d="M'+(cx-7)+' '+(my+1)+' h3 v-3 h8 v3 h3" fill="none" stroke="'+ink+'" stroke-width="2.5"/>' : '<rect x="'+(cx-6)+'" y="'+(my-1)+'" width="12" height="3" fill="'+ink+'"/>'; return f; }
    f+='<ellipse cx="'+(cx-sp-8)+'" cy="'+(ey+10)+'" rx="5.5" ry="3.2" fill="#ff7aa2" opacity=".45"/><ellipse cx="'+(cx+sp+8)+'" cy="'+(ey+10)+'" rx="5.5" ry="3.2" fill="#ff7aa2" opacity=".45"/>';
    if(mood===1) f+='<path d="M'+(cx-7)+' '+my+' Q'+cx+' '+(my+10)+' '+(cx+7)+' '+my+'Z" fill="#7a2a3a" stroke="'+K+'" stroke-width="2" stroke-linejoin="round"/>';
    else if(mood===-1) f+='<path d="M'+(cx-6)+' '+(my+5)+' Q'+cx+' '+(my-1)+' '+(cx+6)+' '+(my+5)+'" fill="none" stroke="'+K+'" stroke-width="2.4" stroke-linecap="round"/>';
    else f+=['<path d="M'+(cx-6)+' '+my+' Q'+cx+' '+(my+6)+' '+(cx+6)+' '+my+'" fill="none" stroke="'+K+'" stroke-width="2.4" stroke-linecap="round"/>','<path d="M'+(cx-7)+' '+my+' q3.5 4 7 0 q3.5 4 7 0" fill="none" stroke="'+K+'" stroke-width="2.4" stroke-linecap="round"/>','<ellipse cx="'+cx+'" cy="'+(my+2)+'" rx="3.3" ry="3.8" fill="#7a2a3a"/>'][mouthT];
    return f;
  };
  const arms=(lx,rx,y,c,st)=> mood===1
    ? '<ellipse cx="'+(lx-3)+'" cy="'+(y-20)+'" rx="6.5" ry="10.5" fill="'+c+'" stroke="'+st+'" stroke-width="2.5" transform="rotate(-30 '+(lx-3)+' '+(y-20)+')"/><ellipse cx="'+(rx+3)+'" cy="'+(y-20)+'" rx="6.5" ry="10.5" fill="'+c+'" stroke="'+st+'" stroke-width="2.5" transform="rotate(30 '+(rx+3)+' '+(y-20)+')"/>'
    : '<ellipse cx="'+lx+'" cy="'+y+'" rx="6.5" ry="9.5" fill="'+c+'" stroke="'+st+'" stroke-width="2.5"/><ellipse cx="'+rx+'" cy="'+y+'" rx="6.5" ry="9.5" fill="'+c+'" stroke="'+st+'" stroke-width="2.5"/>';
  const feet=(c)=>'<ellipse cx="45" cy="105" rx="10" ry="5.5" fill="'+c+'"/><ellipse cx="75" cy="105" rx="10" ry="5.5" fill="'+c+'"/>';
  let s='<svg class="ch" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="'+id+'" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="'+lt+'"/><stop offset="1" stop-color="'+col+'"/></radialGradient></defs>';
  s+='<ellipse cx="60" cy="110" rx="30" ry="5" fill="#000" opacity=".12"/><g class="bob" style="animation-delay:-'+(r()*2.6).toFixed(2)+'s">';
  if(crownTier) s+='<circle cx="60" cy="68" r="50" fill="#fff3b0" opacity=".35"/>';
  let top=36, cx=60, b='';
  const G='url(#'+id+')';
  if(A==='robot'){
    const metal='#e4eaf2', edge='#5c6b80';
    b+='<rect x="42" y="92" width="10" height="13" rx="2" fill="'+edge+'"/><rect x="68" y="92" width="10" height="13" rx="2" fill="'+edge+'"/><rect x="38" y="102" width="18" height="6" rx="3" fill="'+edge+'"/><rect x="64" y="102" width="18" height="6" rx="3" fill="'+edge+'"/>';
    b+=arms(24,96,76,metal,edge);
    b+='<rect x="28" y="60" width="64" height="36" rx="10" fill="'+G+'" stroke="'+dk+'" stroke-width="3"/>';
    b+='<rect x="36" y="66" width="12" height="8" rx="2" fill="'+metal+'"/><circle class="spk" cx="76" cy="70" r="3" fill="#ff5c7a"/><circle class="spk" style="animation-delay:.6s" cx="84" cy="70" r="3" fill="#7dffc8"/>';
    b+='<rect x="30" y="20" width="60" height="42" rx="13" fill="'+metal+'" stroke="'+edge+'" stroke-width="3"/><circle cx="29" cy="41" r="5" fill="'+edge+'"/><circle cx="91" cy="41" r="5" fill="'+edge+'"/>';
    b+='<rect x="36" y="27" width="48" height="28" rx="8" fill="#16203a"/>';
    if(!crownTier) b+= v<.5 ? '<path d="M60 20 V9" stroke="'+edge+'" stroke-width="3"/><circle class="spk" cx="60" cy="7" r="4.5" fill="'+col+'" stroke="'+edge+'" stroke-width="2"/>' : '<path d="M42 20 L36 8 M78 20 L84 8" stroke="'+edge+'" stroke-width="3"/><circle cx="36" cy="7" r="3.5" fill="'+col+'"/><circle cx="84" cy="7" r="3.5" fill="'+col+'"/>';
    b+=face(60,39,10,true); top=20;
  } else if(A==='banker'){
    b+=feet('#2b3550');
    b+=arms(23,97,78,'#2b3550','#1a2236');
    b+='<ellipse cx="60" cy="70" rx="36" ry="35" fill="'+G+'" stroke="'+dk+'" stroke-width="3"/>';
    b+='<path d="M26 80 Q28 104 60 105 Q92 104 94 80 L73 72 L60 96 L47 72Z" fill="#2b3550"/><path d="M47 72 L60 96 L73 72Z" fill="#fff"/>';
    const tie=['#d6304f','#e0a800','#2f7de1'][Math.floor(v*3)];
    b+='<path d="M57 73 h6 l2 4 l-3 15 h-4 l-3 -15Z" fill="'+tie+'"/>';
    b+=face(60,60,12,false);
    b+='<path d="M50 69 q5 -4 10 0 q5 -4 10 0 q-5 4 -10 1 q-5 3 -10 -1Z" fill="#4a3426"/>'; // mustache
    if(v>.6) b+='<circle cx="72" cy="60" r="8" fill="none" stroke="#c9a24a" stroke-width="2"/><path d="M80 61 q4 10 0 20" fill="none" stroke="#c9a24a" stroke-width="1.5"/>';
    if(!crownTier) b+='<rect x="42" y="12" width="36" height="26" rx="3" fill="#1d2230"/><rect x="34" y="34" width="52" height="6" rx="3" fill="#1d2230"/><rect x="42" y="28" width="36" height="5" fill="#ffd86b"/>';
  } else if(A==='doctor'){
    b+=feet(dk);
    b+=arms(23,97,78,'#fff',dk);
    b+='<ellipse cx="60" cy="70" rx="36" ry="35" fill="'+G+'" stroke="'+dk+'" stroke-width="3"/>';
    b+='<path d="M27 82 Q30 104 60 105 Q90 104 93 82 L76 74 L60 104 L44 74Z" fill="#fff" stroke="#c8d3df" stroke-width="2"/>';
    b+='<path d="M46 74 Q46 92 60 92 Q74 92 74 74" fill="none" stroke="#5c6b80" stroke-width="2.5"/><circle cx="74" cy="94" r="5" fill="#c8d3df" stroke="#5c6b80" stroke-width="2"/>';
    b+='<rect x="76" y="80" width="10" height="3" rx="1" fill="#ff5c7a"/><rect x="79.5" y="76.5" width="3" height="10" rx="1" fill="#ff5c7a"/>';
    b+=face(60,62,12,false);
    if(!crownTier) b+= v<.5 ? '<circle cx="60" cy="40" r="9" fill="#e8eef5" stroke="#8a96a8" stroke-width="2"/><circle cx="60" cy="40" r="4" fill="#fff"/><path d="M30 44 Q60 30 90 44" fill="none" stroke="#8a96a8" stroke-width="2"/>'
      : '<path d="M40 40 Q40 22 60 22 Q80 22 80 40Z" fill="#fff" stroke="#c8d3df" stroke-width="2"/><rect x="57" y="25" width="6" height="12" fill="#ff5c7a"/><rect x="54" y="28" width="12" height="6" fill="#ff5c7a"/>';
  } else if(A==='tv'){
    b+='<rect x="38" y="94" width="8" height="12" fill="'+dk+'"/><rect x="74" y="94" width="8" height="12" fill="'+dk+'"/>';
    b+=arms(20,100,74,col,dk);
    b+='<rect x="22" y="40" width="76" height="58" rx="13" fill="'+G+'" stroke="'+dk+'" stroke-width="3"/>';
    b+='<rect x="30" y="48" width="50" height="40" rx="9" fill="#16203a"/><path d="M33 52 h12" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/>';
    b+='<circle cx="89" cy="58" r="4" fill="'+dk+'"/><circle cx="89" cy="72" r="4" fill="'+dk+'"/><rect x="85" y="82" width="8" height="2" fill="'+dk+'"/>';
    if(!crownTier) b+='<path d="M52 40 L40 16 M68 40 L80 16" stroke="'+dk+'" stroke-width="3"/><circle cx="40" cy="15" r="4" fill="'+col+'" stroke="'+dk+'" stroke-width="2"/><circle cx="80" cy="15" r="4" fill="'+col+'" stroke="'+dk+'" stroke-width="2"/>';
    b+=face(55,64,9,true); top=40;
    b+='<g fill="#7dffc8" opacity=".8"><rect x="68" y="80" width="2" height="4"/><rect x="71" y="78" width="2" height="6"/><rect x="74" y="76" width="2" height="8"/></g>';
  } else if(A==='bag'){
    b+=feet(dk);
    b+=arms(22,98,78,col,dk);
    b+='<path d="M42 50 Q42 28 60 28 Q78 28 78 50" fill="none" stroke="'+dk+'" stroke-width="5"/>';
    b+='<path d="M28 48 H92 L97 104 H23Z" fill="'+G+'" stroke="'+dk+'" stroke-width="3" stroke-linejoin="round"/><path d="M28 48 L34 56 H86 L92 48" fill="'+shade(col,.88)+'"/>';
    b+='<circle cx="42" cy="52" r="2.5" fill="'+dk+'"/><circle cx="78" cy="52" r="2.5" fill="'+dk+'"/>';
    if(v<.5) b+='<path d="M60 84 l-5 -5 a3.5 3.5 0 0 1 5 -5 a3.5 3.5 0 0 1 5 5Z" fill="#ff5c7a" opacity=".8"/>'; else b+='<path d="M26 60 h4 M90 64 h4" stroke="#fff" stroke-width="3"/><rect x="74" y="78" width="14" height="8" rx="2" fill="#fff" transform="rotate(-12 81 82)"/><text x="81" y="85" font-size="6" text-anchor="middle" fill="#d6304f" font-weight="800" transform="rotate(-12 81 82)">SALE</text>';
    b+=face(60,68,12,false); top=30;
  } else if(A==='fruit'){
    const fr=[['#ff5c5c','#b8282f'],['#ffa53a','#c06a00'],['#ffe14d','#b09400'],['#9be05c','#4f8f22']][Math.floor(v*4)];
    b+=feet(shade(fr[0],.6));
    b+=arms(22,98,80,fr[0],fr[1]);
    b+='<path d="M60 40 C40 28 20 42 22 68 C24 96 44 106 60 100 C76 106 96 96 98 68 C100 42 80 28 60 40Z" fill="'+fr[0]+'" stroke="'+fr[1]+'" stroke-width="3"/><ellipse cx="42" cy="54" rx="8" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 42 54)"/>';
    if(!crownTier) b+='<path d="M60 40 Q60 30 64 24" stroke="#6b4a2a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M63 28 Q76 16 86 24 Q76 34 63 28Z" fill="#5fbf4a" stroke="#3f8f2f" stroke-width="2"/>';
    b+=face(60,66,12,false); top=38;
  } else if(A==='gear'){
    b+=feet('#5c6b80');
    b+=arms(20,100,80,col,dk);
    let teeth=''; for(let k=0;k<10;k++) teeth+='<rect x="54" y="30" width="12" height="14" rx="2" transform="rotate('+(k*36)+' 60 70)"/>';
    b+='<g fill="'+dk+'">'+teeth+'</g><circle cx="60" cy="70" r="34" fill="'+G+'" stroke="'+dk+'" stroke-width="3"/><circle cx="60" cy="70" r="26" fill="'+lt+'" opacity=".55"/>';
    if(!crownTier) b+='<path d="M34 46 Q34 22 60 22 Q86 22 86 46Z" fill="#ffc93c" stroke="#a87a12" stroke-width="2"/><rect x="28" y="44" width="64" height="6" rx="3" fill="#ffb21e" stroke="#a87a12" stroke-width="2"/><rect x="56" y="24" width="8" height="20" rx="2" fill="#ffdd6b"/>';
    b+=face(60,68,11,false); top=30;
    if(v>.5) b+='<g transform="rotate(30 100 92)"><rect x="96" y="80" width="6" height="22" rx="2" fill="#8a96a8"/><path d="M93 80 a6 6 0 1 1 12 0 h-3 v-4 h-6 v4Z" fill="#8a96a8"/></g>';
  } else if(A==='bulb'){
    const on = mood!==-1;
    b+='<rect x="44" y="94" width="8" height="12" fill="#5c6b80"/><rect x="68" y="94" width="8" height="12" fill="#5c6b80"/>';
    b+=arms(24,96,72,on?'#fff6b0':'#e4e4d0','#a89412');
    if(on) b+='<circle cx="60" cy="56" r="44" fill="#fff36b" opacity=".18"/>';
    b+='<path d="M60 20 C38 20 26 36 28 54 C30 68 42 74 44 84 H76 C78 74 90 68 92 54 C94 36 82 20 60 20Z" fill="'+(on?'#fff6a8':'#e8e8d8')+'" stroke="#a89412" stroke-width="3"/>';
    b+='<path d="M50 80 Q55 70 60 78 Q65 70 70 80" fill="none" stroke="#e0a800" stroke-width="2"/>';
    b+='<rect x="44" y="84" width="32" height="6" rx="2" fill="#a3acba"/><rect x="45" y="90" width="30" height="5" rx="2" fill="#8a96a8"/><rect x="48" y="95" width="24" height="5" rx="2" fill="#a3acba"/>';
    b+='<ellipse cx="45" cy="36" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-35 45 36)"/>';
    b+=face(60,52,11,false); top=22;
  } else if(A==='house'){
    b+=feet(dk);
    b+=arms(24,96,82,col,dk);
    b+='<rect x="30" y="56" width="60" height="48" rx="4" fill="'+G+'" stroke="'+dk+'" stroke-width="3"/>';
    if(!crownTier) b+='<rect x="74" y="28" width="9" height="20" fill="#8f3b3b"/>';
    b+='<path d="M22 60 L60 26 L98 60Z" fill="'+(v<.5?'#e2553f':'#6c8fd6')+'" stroke="'+dk+'" stroke-width="3" stroke-linejoin="round"/>';
    b+='<circle cx="60" cy="46" r="6" fill="#bfe6ff" stroke="#fff" stroke-width="2"/>';
    b+='<rect x="54" y="88" width="12" height="16" rx="6" fill="#8a5a3c"/>';
    b+=face(60,68,12,false); top=28;
  } else if(A==='crystal'){
    b+=feet(dk);
    b+='<path d="M28 74 l-10 4 l4 12 l10 -4Z M92 74 l10 4 l-4 12 l-10 -4Z" fill="'+dk+'"/>';
    b+='<path d="M60 26 L94 48 L94 88 L60 106 L26 88 L26 48Z" fill="'+G+'" stroke="'+dk+'" stroke-width="3" stroke-linejoin="round"/>';
    b+='<path d="M60 26 L60 50 L94 48 M60 50 L26 48 M60 50 L46 106 M60 50 L74 106" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>';
    b+='<path class="spk" d="M84 40 l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2Z" fill="#fff"/>';
    b+=face(60,68,12,false); top=28;
  } else if(A==='battery'){
    const lv=Math.max(0,Math.min(100,d.pp&&d.pp.mom!=null?d.pp.mom:50)), lc=lv>=66?'#3fd07a':lv>=33?'#ffc93c':'#ff5c5c';
    b+=feet('#3a4256');
    b+=arms(24,96,76,col,dk);
    if(!crownTier) b+='<rect x="48" y="22" width="24" height="10" rx="3" fill="#8a96a8" stroke="#5c6b80" stroke-width="2"/>';
    b+='<rect x="30" y="30" width="60" height="74" rx="13" fill="'+G+'" stroke="'+dk+'" stroke-width="3"/>';
    b+='<rect x="38" y="74" width="44" height="11" rx="3" fill="#fff" opacity=".85"/><rect x="40" y="76" width="'+(40*lv/100).toFixed(1)+'" height="7" rx="2" fill="'+lc+'"/>';
    b+='<path d="M80 38 l-6 9 h4 l-3 8 l8 -10 h-4 l3 -7Z" fill="#fff" opacity=".9"/>';
    b+=face(60,52,11,false); top=30;
  } else {
    b+=feet(dk); b+=arms(21,99,78,col,dk);
    b+='<ellipse cx="60" cy="72" rx="38" ry="34" fill="'+G+'" stroke="'+dk+'" stroke-width="3"/>';
    b+=face(60,66,13,false);
  }
  s+=b;
  if(mood===-1 && A!=='robot' && A!=='tv') s+='<path d="M92 '+(top+16)+' q4 7 0 10 q-4 -3 0 -10Z" fill="#8fd3ff" stroke="#3a7fb0" stroke-width="1.5"/>';
  // ของประจำตัวตามธุรกิจ (persona.js)
  const PS = (typeof personaOf==='function') ? personaOf(d) : null;
  if(PS && PS.svg) s+='<g transform="translate(83,61)"><circle cx="16" cy="16" r="17.5" fill="#fff" stroke="'+dk+'" stroke-width="2"/><g transform="translate(3.5 3.5) scale(.78)">'+PS.svg+'</g></g>';
  // belly tag
  const tl=d.t.length, ty=A==='bulb'?60:88; s+='<rect x="'+(60-tl*4.2-5)+'" y="'+(A==='battery'?88:ty)+'" width="'+(tl*8.4+10)+'" height="13" rx="6.5" fill="#fff" opacity=".88"/><text x="60" y="'+((A==='battery'?88:ty)+10)+'" font-size="10" font-weight="800" text-anchor="middle" fill="'+dk+'" font-family="system-ui,sans-serif">'+d.t+'</text>';
  // tier deco
  const ty0=top-36;
  if(crownTier) s+='<g transform="translate(0,'+ty0+')"><path d="M40 34 L44 16 L52 26 L60 10 L68 26 L76 16 L80 34Z" fill="#ffd23f" stroke="#b07a00" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="24" r="3" fill="#ff4f7a"/></g>'
     +[[14,30],[104,26],[16,96],[106,92]].map(([x,y],i)=>'<path class="spk" style="animation-delay:'+(i*.4)+'s" d="M'+x+' '+(y-6)+' l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2Z" fill="#ffd23f"/>').join('');
  else if(d.tier==='S') s+='<path d="M104 '+(top)+' l3 6 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1Z" fill="#c27df0" stroke="#6c2c91" stroke-width="1.5"/>';
  else if(d.tier==='A') s+='<g transform="translate(16,'+(top+6)+')"><path d="M0 0 l8 -5 v10Z M0 0 l-8 -5 v10Z" fill="#5fa2f5" stroke="#1f5fbf" stroke-width="1.5"/><circle r="2.5" fill="#1f5fbf"/></g>';
  return s+'</g></svg>';
}

/* ---------- มาสคอตสิ่งของ: ตัวละครคือสินค้า/ธุรกิจของบริษัทนั้นเอง ---------- */
/* จุดวางหน้าของแต่ละสิ่งของ (พิกัดในกรอบ 32x32) ถ้าไม่ระบุใช้กลางภาพ */
const FACE_AT={coffee:[14,19],pizza:[16,12],burger:[16,15],soda:[16,20],bottle:[16,22],can:[16,15],beer:[13,19],cereal:[16,19],box:[13,19],cart:[16,12],car:[16,17],evplug:[16,19],truck:[11,15],train:[16,10],plane:[14,15],ship:[16,16],bed:[16,19],tower:[16,22],pin:[16,12],umbrella:[16,10],bell:[16,14],briefcase:[16,21],building:[16,13],apartment:[16,19],warehouse:[16,22],mall:[16,22],hospital:[16,15],house2:[16,21],build:[16,20],flask:[16,24],syringe:[16,16],pill:[16,16],heart:[16,13],tooth:[16,12],shoe:[14,20],shirt:[16,19],handbag:[16,22],lipstick:[16,24],paint:[13,22],drop:[16,21],flame:[16,22],bolt:[16,15],barrel:[16,20],fuel:[12,21],cylinder:[16,15],gold:[16,20],copper:[13,17],steel:[16,16],locker:[16,18],key:[10,12],laptop:[16,13],phone:[16,15],server:[16,17],cloud:[16,18],chip:[16,16],cpu:[16,16],memory:[16,16],wafer:[16,16],shield:[16,13],shieldplus:[16,14],compass:[11,16],code:[16,16],database:[16,17],network:[16,22],storage:[16,15],chartup:[16,12],card:[16,17],coin:[16,10],vault:[16,16],crypto:[16,16],dna:[16,16],microscope:[13,21],hospital2:[16,16],paw:[16,21],robotarm:[9,15],play:[16,16],gamepad:[16,18],megaphone:[15,15],news:[16,10],search:[13,13],chat:[16,14],ticket:[16,16],burrito:[16,16],chicken:[16,11],dice:[16,16],hammer:[16,16],wrench:[16,16],toy:[16,9],watch:[16,16],meat:[16,14],candy:[16,16],soap:[16,20],grain:[16,17],leaf:[14,17],excavator:[11,18],tractor:[16,12],rocket:[16,15],jet:[16,15],badge:[16,11],fan:[16,16],bin:[16,19],elevator:[16,16],paycheck:[16,16],tools:[16,16],wind:[16,13],solar:[16,20],atom:[16,16],vaultbox:[16,16],casino:[16,16],sprout:[16,24],cardbox:[16,20],rock:[16,19],tree:[16,16],pumpjack:[16,22],pipe:[16,18],drill:[12,15],map:[16,16],calc:[16,10],people:[16,23],scale:[16,18],scanner:[16,16],bulb2:[16,11],gauge:[16,15],lock:[16,21],laser:[9,16],cable:[16,16],glass:[16,10],film:[16,20],wrestle:[16,22],bandaid:[16,16]};
let PROP_USE=null, PROP_RANK=null;
function propRank(t,prop){
  if(!PROP_USE){ PROP_USE={}; PROP_RANK={}; Object.keys(PERSONA).forEach(k=>{ const p=PERSONA[k][0]; (PROP_USE[p]=PROP_USE[p]||[]).push(k); }); Object.values(PROP_USE).forEach(a=>a.forEach((k,i)=>PROP_RANK[k]=i)); }
  return PROP_RANK[t]||0;
}
function mascotSVG(d,P){
  const r=rng(d.t+'#m'), crownTier=d.tier==='S+';
  const mood = d.chg==null?0 : d.chg>=1.5?1 : d.chg<=-1.5?-1 : 0;
  const K='#1d2230', rank=propRank(d.t,P.prop);
  const hue=[0,40,-40,80,-80,140,-140,180,110,-110,60,-60][rank%12];
  const S=2.25, X=60-16*S, Y=100-30*S, BOT=Y+30*S-6;
  const fa=FACE_AT[P.prop]||[16,16], fx=X+fa[0]*S, fy=Y+fa[1]*S;
  const eyeT=Math.floor(r()*2), mouthT=Math.floor(r()*3), base=mood===1?'h':mood===-1?'s':'n';
  const ay=Y+18*S, sL=X+4, sR=X+32*S-4;
  let s='<svg class="ch mas x-'+base+'" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">';
  s+='<ellipse class="shadow" cx="60" cy="110" rx="30" ry="5" fill="#000" opacity=".12"/><g class="bob" style="animation-delay:-'+(r()*2.6).toFixed(2)+'s">';
  if(crownTier) s+='<circle cx="60" cy="64" r="52" fill="#fff3b0" opacity=".4"/>';
  // ขา (หมุนที่สะโพก)
  const leg=(cls,hx,fxx)=>'<g class="'+cls+'" style="transform-origin:'+hx+'px '+BOT+'px"><path d="M'+hx+' '+BOT+' L'+hx+' 104" stroke="'+K+'" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="'+fxx+'" cy="106" rx="7" ry="3.6" fill="'+K+'"/></g>';
  s+=leg('legL',50,47)+leg('legR',70,73);
  // แขน (หมุนที่ไหล่) ท่าพื้นฐานห้อยลง ถ้าอารมณ์ดีจะชูขึ้นด้วย CSS
  // ฉากมีม (CH_POSE): แขนยาวขึ้นและวาดไว้หน้าตัว เพื่อจับของ/ดึงเชือกได้จริง
  const AF=!!window.CH_POSE, af=AF?1.35:1;
  const arm=(cls,sx,dir)=>'<g class="'+cls+'" style="transform-origin:'+sx+'px '+ay+'px"><path d="M'+sx+' '+ay+' q'+(-11*dir*af)+' '+(5*af)+' '+(-10*dir*af)+' '+(17*af)+'" stroke="'+K+'" stroke-width="'+(AF?4:3.4)+'" fill="none" stroke-linecap="round"/><circle cx="'+(sx-10*dir*af)+'" cy="'+(ay+18*af)+'" r="'+(AF?5:4.4)+'" fill="#fff" stroke="'+K+'" stroke-width="2"/></g>';
  if(!AF) s+=arm('armL',sL,1)+arm('armR',sR,-1);
  // ตัว = สิ่งของ
  s+='<g class="torso" style="transform-origin:60px '+BOT+'px"><g transform="translate('+X+' '+Y+') scale('+S+')"'+'>'+(hue?hueSVG(P.svg,hue):P.svg)+'</g>';
  if(['tower','wind','robotarm','compass','pin','microscope','pumpjack','scale','drill','hammer','wrench','tools','laser','cable','dna','grain','syringe','excavator','jet','atom','tree','bulb2','sprout','rocket','pipe','paint','chicken','leaf','copper','plane'].includes(P.prop))
    s+='<circle cx="'+fx+'" cy="'+(fy+1)+'" r="14" fill="#fff" stroke="'+K+'" stroke-width="2"/>';
  // ---------- หน้า หลายอารมณ์ (สลับด้วย class x-? บน svg) ----------
  const ex=[fx-8,fx+8], ey=fy-2, my=fy+6;
  const halo=(dd,w)=>'<path d="'+dd+'" fill="none" stroke="#fff" stroke-width="'+(w||5)+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+dd+'" fill="none" stroke="'+K+'" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>';
  const brow=(x,tilt)=>halo('M'+(x-5)+' '+(ey-7-tilt*(x<fx?1:-1))+' L'+(x+5)+' '+(ey-7+tilt*(x<fx?1:-1)),4.5);
  const pupilEye=(x,rr)=>'<circle cx="'+x+'" cy="'+ey+'" r="'+(rr||5)+'" fill="#fff" stroke="'+K+'" stroke-width="1.5"/><g class="pup"><circle cx="'+x+'" cy="'+(ey+.5)+'" r="'+((rr||5)*.6)+'" fill="'+K+'"/><circle cx="'+(x+1.4)+'" cy="'+(ey-1)+'" r="1.1" fill="#fff"/></g>';
  const arcEye=x=>halo('M'+(x-4.5)+' '+(ey+1.5)+' Q'+x+' '+(ey-5)+' '+(x+4.5)+' '+(ey+1.5));
  const cheeks=(op)=>'<ellipse cx="'+(fx-13)+'" cy="'+(fy+5)+'" rx="3.6" ry="2.2" fill="#ff7aa2" opacity="'+(op||.55)+'"/><ellipse cx="'+(fx+13)+'" cy="'+(fy+5)+'" rx="3.6" ry="2.2" fill="#ff7aa2" opacity="'+(op||.55)+'"/>';
  const heart=(x)=>'<path d="M'+x+' '+(ey+4)+' l-5 -5 a3 3 0 0 1 5 -4 a3 3 0 0 1 5 4Z" fill="#ff4f7a" stroke="#fff" stroke-width="1.2"/>';
  const X_={
   n: ex.map(x=>eyeT===0?pupilEye(x):'<ellipse cx="'+x+'" cy="'+ey+'" rx="4" ry="5" fill="'+K+'" stroke="#fff" stroke-width="1.8"/><circle cx="'+(x+1.3)+'" cy="'+(ey-1.6)+'" r="1.4" fill="#fff"/>').join('')+cheeks()
      +[halo('M'+(fx-5)+' '+my+' Q'+fx+' '+(my+5)+' '+(fx+5)+' '+my),halo('M'+(fx-6)+' '+my+' q3 3.5 6 0 q3 3.5 6 0'),'<ellipse cx="'+fx+'" cy="'+(my+1.5)+'" rx="2.8" ry="3.2" fill="#7a2a3a" stroke="#fff" stroke-width="1.5"/>'][mouthT],
   h: ex.map(arcEye).join('')+cheeks(.8)+'<path d="M'+(fx-6)+' '+my+' Q'+fx+' '+(my+9)+' '+(fx+6)+' '+my+'Z" fill="#7a2a3a" stroke="#fff" stroke-width="1.6"/><path d="M'+(fx-3)+' '+(my+4)+' q3 2 6 0" fill="#ff8fa8"/>',
   s: ex.map(x=>pupilEye(x,4.4)+brow(x,-2.2)).join('')+halo('M'+(fx-5)+' '+(my+4)+' Q'+fx+' '+(my-1)+' '+(fx+5)+' '+(my+4))+'<path class="tear" d="M'+(fx-9)+' '+(ey+5)+' q2 5 0 7 q-2 -2 0 -7Z" fill="#8fd3ff" stroke="#3a7fb0" stroke-width="1"/>',
   a: ex.map(x=>pupilEye(x,4.2)+brow(x,2.6)).join('')+'<ellipse cx="'+(fx-13)+'" cy="'+(fy+5)+'" rx="4.2" ry="2.6" fill="#ff3b3b" opacity=".55"/><ellipse cx="'+(fx+13)+'" cy="'+(fy+5)+'" rx="4.2" ry="2.6" fill="#ff3b3b" opacity=".55"/>'+halo('M'+(fx-5)+' '+(my+2)+' L'+(fx+5)+' '+(my+2)),
   o: ex.map(x=>pupilEye(x,6.2)+brow(x,0)).join('')+'<ellipse cx="'+fx+'" cy="'+(my+2.5)+'" rx="3.6" ry="4.6" fill="#7a2a3a" stroke="#fff" stroke-width="1.6"/>',
   l: ex.map(x=>heart(x)).join('')+cheeks(.9)+halo('M'+(fx-5)+' '+my+' Q'+fx+' '+(my+6)+' '+(fx+5)+' '+my),
   z: ex.map(x=>halo('M'+(x-4.5)+' '+ey+' Q'+x+' '+(ey+3.5)+' '+(x+4.5)+' '+ey)).join('')+cheeks(.4)+'<ellipse cx="'+fx+'" cy="'+(my+2)+'" rx="2" ry="2.4" fill="#7a2a3a" stroke="#fff" stroke-width="1.2"/>',
  };
  Object.keys(X_).forEach(k=>{ s+='<g class="xp xp-'+k+'">'+X_[k]+'</g>'; });
  s+='<g class="mo"><ellipse cx="'+fx+'" cy="'+(my+2)+'" rx="4.2" ry="3.8" fill="#7a2a3a" stroke="#fff" stroke-width="1.6"/></g>';
  s+='</g>'; // torso
  if(AF) s+=arm('armL',sL,1)+arm('armR',sR,-1);
  // ของแต่งตัว
  const acc=(rank+Math.floor(r()*3))%6, top=Y;
  if(!crownTier){
    if(acc===1) s+='<g><circle cx="'+(fx-8)+'" cy="'+(fy-2)+'" r="7" fill="none" stroke="'+K+'" stroke-width="2"/><circle cx="'+(fx+8)+'" cy="'+(fy-2)+'" r="7" fill="none" stroke="'+K+'" stroke-width="2"/><path d="M'+(fx-1)+' '+(fy-2)+'h2" stroke="'+K+'" stroke-width="2"/></g>';
    else if(acc===2) s+='<path d="M52 '+(top-2)+' l8 5 l8 -5 v10 l-8 -5 l-8 5Z" fill="#ff5c7a" stroke="'+K+'" stroke-width="1.5"/><circle cx="60" cy="'+(top+3)+'" r="2.5" fill="#ffd23f"/>';
    else if(acc===3) s+='<path d="M44 '+(top+2)+' Q44 '+(top-12)+' 60 '+(top-12)+' Q76 '+(top-12)+' 76 '+(top+2)+'Z" fill="#5fa2f5" stroke="'+K+'" stroke-width="1.5"/><path d="M72 '+top+' h14" stroke="'+K+'" stroke-width="3" stroke-linecap="round"/>';
    else if(acc===4) s+='<g transform="translate(74 '+(top-6)+')"><circle r="4" fill="#ff8fbd"/><circle cx="6" r="4" fill="#ff8fbd"/><circle cx="3" cy="-5" r="4" fill="#ff8fbd"/><circle cx="3" cy="4" r="4" fill="#ff8fbd"/><circle cx="3" r="2.6" fill="#ffd23f"/></g>';
    else if(acc===5) s+='<path d="M'+(X+6)+' '+(Y+30*S-4)+' q'+(16*S-6)+' 8 '+(32*S-12)+' 0" stroke="#d6304f" stroke-width="5" fill="none" stroke-linecap="round"/>';
  }
  const tl=d.t.length; s+='<rect x="'+(60-tl*4.2-5)+'" y="'+(Y+30*S-9)+'" width="'+(tl*8.4+10)+'" height="13" rx="6.5" fill="#fff" stroke="'+K+'" stroke-width="1"/><text x="60" y="'+(Y+30*S+1)+'" font-size="10" font-weight="800" text-anchor="middle" fill="'+K+'" font-family="system-ui,sans-serif">'+d.t+'</text>';
  if(crownTier) s+='<g transform="translate(0,'+(top-40)+')"><path d="M42 34 L46 18 L53 27 L60 13 L67 27 L74 18 L78 34Z" fill="#ffd23f" stroke="#b07a00" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="26" r="3" fill="#ff4f7a"/></g>'
     +[[12,30],[106,26],[14,90],[108,86]].map(([x,y],i)=>'<path class="spk" style="animation-delay:'+(i*.4)+'s" d="M'+x+' '+(y-6)+' l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2Z" fill="#ffd23f"/>').join('');
  else if(d.tier==='S') s+='<path d="M104 '+(top-4)+' l3 6 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1Z" fill="#c27df0" stroke="#6c2c91" stroke-width="1.5"/>';
  else if(d.tier==='A') s+='<g transform="translate(15,'+(top+2)+')"><path d="M0 0 l8 -5 v10Z M0 0 l-8 -5 v10Z" fill="#5fa2f5" stroke="#1f5fbf" stroke-width="1.5"/><circle r="2.5" fill="#1f5fbf"/></g>';
  return s+'</g></svg>';
}
/* CSS ของโครงตัวละคร (ใส่ครั้งเดียว ใช้ได้ทุกหน้า) */
(function(){ try{ const st=document.createElement('style'); st.textContent=`
.mas .xp,.mas .mo{display:none}.mas.x-n .xp-n,.mas.x-h .xp-h,.mas.x-s .xp-s,.mas.x-a .xp-a,.mas.x-o .xp-o,.mas.x-l .xp-l,.mas.x-z .xp-z{display:inline}
.mas .armL,.mas .armR,.mas .legL,.mas .legR,.mas .torso{transition:transform .35s ease}
.mas.x-h .armL{transform:rotate(115deg)}.mas.x-h .armR{transform:rotate(-115deg)}
.mas.x-s .armL{transform:rotate(-12deg)}.mas.x-s .armR{transform:rotate(12deg)}.mas.x-s .torso{transform:scale(1,.96) translateY(2px)}
.mas .pup{transition:transform .3s}.look-l .mas .pup{transform:translateX(-1.6px)}.look-r .mas .pup{transform:translateX(1.6px)}.look-u .mas .pup{transform:translateY(-1.6px)}
.talking .mas .mo{display:inline;animation:mTalk .32s steps(2,jump-none) infinite}@keyframes mTalk{0%{opacity:1}100%{opacity:0}}
.moving .mas .legL{animation:lSw .38s ease-in-out infinite alternate}.moving .mas .legR{animation:lSw .38s ease-in-out infinite alternate-reverse}
.moving .mas .armL{animation:aSwL .38s ease-in-out infinite alternate-reverse}.moving .mas .armR{animation:aSwR .38s ease-in-out infinite alternate}
@keyframes lSw{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}@keyframes aSwL{from{transform:rotate(-20deg)}to{transform:rotate(25deg)}}@keyframes aSwR{from{transform:rotate(20deg)}to{transform:rotate(-25deg)}}
.g-wave .mas .armR{animation:gWave .45s ease-in-out infinite alternate}@keyframes gWave{from{transform:rotate(-120deg)}to{transform:rotate(-160deg)}}
.g-cheer .mas .armL{animation:gChL .3s ease-in-out infinite alternate}.g-cheer .mas .armR{animation:gChR .3s ease-in-out infinite alternate}.g-cheer .mas .legL{transform:rotate(-14deg)}.g-cheer .mas .legR{transform:rotate(14deg)}
@keyframes gChL{from{transform:rotate(100deg)}to{transform:rotate(150deg)}}@keyframes gChR{from{transform:rotate(-100deg)}to{transform:rotate(-150deg)}}
.g-droop .mas .armL{transform:rotate(-20deg)}.g-droop .mas .armR{transform:rotate(20deg)}.g-droop .mas .torso{transform:rotate(6deg) translateY(3px)}
.g-angry .mas .armL{animation:gAnL .16s linear infinite alternate}.g-angry .mas .armR{animation:gAnR .16s linear infinite alternate}.g-angry .mas .torso{animation:gShake .12s linear infinite alternate}
@keyframes gAnL{from{transform:rotate(60deg)}to{transform:rotate(80deg)}}@keyframes gAnR{from{transform:rotate(-60deg)}to{transform:rotate(-80deg)}}@keyframes gShake{from{transform:translateX(-1.2px)}to{transform:translateX(1.2px)}}
.g-jump .mas{animation:gJump .5s ease-out}@keyframes gJump{0%{transform:none}40%{transform:translateY(-16px)}100%{transform:none}}.g-jump .mas .armL{transform:rotate(90deg)}.g-jump .mas .armR{transform:rotate(-90deg)}
.g-think .mas .armR{transform:rotate(-150deg)}.g-think .mas .torso{transform:rotate(-5deg)}
.g-shrug .mas .armL{transform:rotate(70deg)}.g-shrug .mas .armR{transform:rotate(-70deg)}.g-shrug .mas .torso{transform:translateY(-2px)}
.g-hug .mas .armL{transform:rotate(80deg)}.g-hug .mas .armR{transform:rotate(-80deg)}
.g-stretch .mas .armL{transform:rotate(160deg)}.g-stretch .mas .armR{transform:rotate(-160deg)}.g-stretch .mas .torso{transform:scale(.97,1.05)}
.g-tap .mas .legR{animation:gTap .22s ease-in-out infinite alternate}@keyframes gTap{from{transform:rotate(0)}to{transform:rotate(-18deg)}}
.g-scratch .mas .armR{animation:gScr .2s ease-in-out infinite alternate}@keyframes gScr{from{transform:rotate(-140deg)}to{transform:rotate(-160deg)}}
.g-dance .mas .armL{animation:gChL .35s ease-in-out infinite alternate}.g-dance .mas .armR{animation:gAnR .35s ease-in-out infinite alternate}.g-dance .mas .legL{animation:lSw .35s infinite alternate}.g-dance .mas .torso{animation:gSway .7s ease-in-out infinite alternate}
@keyframes gSway{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
.card:hover .mas .armR,.pod:hover .mas .armR{animation:gWave .45s ease-in-out infinite alternate}
@media (prefers-reduced-motion:reduce){.mas *{animation:none!important;transition:none!important}}`; document.head.appendChild(st); }catch(e){} })();
