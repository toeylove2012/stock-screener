/* 🎯 เป้าหมายรายสัปดาห์ (เริ่มใหม่ทุกวันจันทร์) · ให้รางวัลจากการเรียนรู้และกลับมาดูแลตึก ไม่มีข้อไหนให้ซื้อหรือขายหุ้น
   เก็บที่ localStorage 'wk' = {w:'วันจันทร์ของสัปดาห์',rent:[วัน],news:[วัน],game:0|1,got:0|1} */
(function(){
const LS=()=>{ try{ const o=JSON.parse(localStorage.getItem('wk')||'null'); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } };
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const monday=()=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-(d.getDay()+6)%7); return iso(d); };
const days=a=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'))]:[];
const PAY=60, G=[{k:'rent',e:'🪙',n:'เก็บค่าเช่า 4 วัน',m:4},{k:'news',e:'📰',n:'อ่านข่าวเช้า 3 วัน',m:3},{k:'game',e:'🎮',n:'เล่นเกมฝึกใจจบ 1 รอบ',m:1,h:'value.html#game'}];
function state(){ const o=LS(), w=monday(); return o.w===w?{w,rent:days(o.rent),news:days(o.news),game:o.game?1:0,got:o.got?1:0}:{w,rent:[],news:[],game:0,got:0}; }
const cnt=(s,g)=>Math.min(g.m,g.k==='game'?s.game:s[g.k].length), done=s=>G.filter(g=>cnt(s,g)>=g.m).length;
/* คืนชื่อเป้าหมายที่เพิ่งครบ (ไว้ขึ้นข้อความ) */
function hit(k){ const s=state(), a=done(s); if(k==='game') s.game=1; else if(k==='rent'||k==='news'){ const t=iso(new Date()); if(!s[k].includes(t)) s[k].push(t); } else return ''; localStorage.setItem('wk',JSON.stringify(s)); return done(s)>a?G.find(g=>g.k===k).n:''; }
function claim(){ const s=state(); if(s.got||done(s)<G.length) return null; s.got=1; localStorage.setItem('wk',JSON.stringify(s)); return PAY; }
function html(){ const s=state(), n=done(s); return '<div class="wkb"><h3>🎯 เป้าหมายสัปดาห์นี้ <span>'+n+'/'+G.length+'</span></h3>'+G.map(g=>{ const c=cnt(s,g), ok=c>=g.m; return '<div class="wkr'+(ok?' ok':'')+'"><i>'+(ok?'✓':g.e)+'</i><b>'+g.n+'</b>'+(g.h&&!ok?'<a href="'+g.h+'">ไปเล่น ›</a>':'<em>'+c+'/'+g.m+'</em>')+'</div>'; }).join('')
  +(s.got?'<p>รับรางวัลแล้ว เริ่มใหม่วันจันทร์</p>':n>=G.length?'<button type="button" class="wkg">รับ '+PAY+' 🪙 และธงประจำตึก</button>':'<p>ครบทั้ง '+G.length+' ข้อ ได้ '+PAY+' 🪙 และธงประจำตึก</p>')+'</div>'; }
window.WEEK={state,hit,claim,html,left:()=>{ const s=state(); return s.got?0:done(s)>=G.length?1:0; }};
})();
