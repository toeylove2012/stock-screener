/* ท้องฟ้าตามเวลาจริงของกรุงเทพ: พระอาทิตย์ขึ้น-ตก แดดเช้า แดดส้มตอนเย็น และกลางคืน
   ทดสอบได้ด้วย ?t=HH:MM (เช่น ?t=17:40) หรือ ?t=day / ?t=night */
const SUN_BKK=[[6.68,17.93],[6.7,18.17],[6.53,18.27],[6.2,18.33],[6.0,18.4],[5.95,18.55],[6.05,18.65],[6.15,18.5],[6.17,18.2],[6.2,17.98],[6.3,17.82],[6.5,17.85]]; // [ขึ้น, ตก] เป็นชั่วโมง รายเดือน (โดยประมาณ)
function bkkHour(){
  const q=new URLSearchParams(location.search).get('t');
  if(q==='day') return 12; if(q==='night') return 22;
  if(q&&/^\d{1,2}:\d{2}$/.test(q)){ const [h,m]=q.split(':').map(Number); return h+m/60; }
  const s=new Date().toLocaleString('en-US',{timeZone:'Asia/Bangkok',hour12:false,hour:'2-digit',minute:'2-digit'});
  const [h,m]=s.split(':').map(Number); return (h%24)+m/60;
}
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const mixC=(a,b,t)=>{ const A=hx(a),B=hx(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
function skyState(){
  const h=bkkHour(), mo=new Date().getMonth(), [rise,set]=SUN_BKK[mo];
  // จุดสี: [ชั่วโมง, ฟ้าบน, ฟ้าล่าง, สีแสงทับ, ความเข้มแสงทับ]
  const K=[[0,'#0e1838','#24315f','#0b1230',.34],[rise-.7,'#1b2550','#3a3f7a','#1b1f4a',.28],[rise,'#ff9a7a','#ffd3a5','#ff8c5a',.16],[rise+.9,'#8fd3ff','#e6f6ff','#ffffff',0],
     [set-1.6,'#8fd3ff','#e6f6ff','#ffffff',0],[set-.8,'#ffb470','#ffe3b3','#ffa040',.14],[set,'#ff6f4a','#ffbf7a','#ff6a2a',.24],[set+.5,'#5a3a7a','#d9776b','#4a2a6a',.26],[set+1.1,'#16224a','#2c3d73','#0b1230',.32],[24,'#0e1838','#24315f','#0b1230',.34]];
  let i=0; while(i<K.length-2&&h>=K[i+1][0]) i++;
  const a=K[i], b=K[i+1], t=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0]||1)));
  const top=mixC(a[1],b[1],t), bot=mixC(a[2],b[2],t), tint=mixC(a[3],b[3],t), op=a[4]+(b[4]-a[4])*t;
  const day=h>=rise&&h<=set, p=day?(h-rise)/(set-rise):((h>=set?h-set:h+24-set)/(24-(set-rise)));
  const elev=Math.sin(Math.PI*p); // 0 ขอบฟ้า → 1 สูงสุด
  const sun={x:150+1300*p, y:330-260*elev, r:day?58-10*elev:44, col:day?mixC('#ff6a3d','#ffe066',Math.min(1,elev*1.6)):'#fff6c4', day};
  const phase=day?(h<rise+.9?'dawn':h>set-1.6?'evening':'day'):(h<set+1.1&&h>set?'dusk':'night');
  const lights=!(h>=rise+.3&&h<=set+.2);
  const label={dawn:'🌅 เช้าตรู่',day:'☀️ กลางวัน',evening:'🌇 แดดเย็น',dusk:'🌆 พลบค่ำ',night:'🌙 กลางคืน'}[phase];
  return {h,top,bot,tint,op,sun,phase,lights,label,stars:!day&&phase!=='dusk'?1:phase==='dusk'?.4:0,rise,set};
}
/* วาดฟ้า + พระอาทิตย์/พระจันทร์ ลงในฉาก (W=1600) */
function skySVG(S,id,horizonY){
  let s='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+S.top+'"/><stop offset="1" stop-color="'+S.bot+'"/></linearGradient><radialGradient id="'+id+'g"><stop offset="0" stop-color="'+S.sun.col+'" stop-opacity=".55"/><stop offset="1" stop-color="'+S.sun.col+'" stop-opacity="0"/></radialGradient></defs><rect width="1600" height="900" fill="url(#'+id+')"/>';
  if(S.stars){ const r=rng('stars'); for(let i=0;i<70;i++) s+='<circle cx="'+(r()*1600)+'" cy="'+(r()*(horizonY||330))+'" r="'+(r()*1.7+.4)+'" fill="#fff" opacity="'+((.3+r()*.7)*S.stars).toFixed(2)+'"/>'; }
  const y=Math.min(S.sun.y,(horizonY||420)-10);
  s+='<circle cx="'+S.sun.x+'" cy="'+y+'" r="'+(S.sun.r*2.6)+'" fill="url(#'+id+'g)"/>';
  if(S.sun.day) s+='<circle cx="'+S.sun.x+'" cy="'+y+'" r="'+S.sun.r+'" fill="'+S.sun.col+'"/>';
  else s+='<circle cx="'+S.sun.x+'" cy="'+y+'" r="'+S.sun.r+'" fill="#fff6c4"/><circle cx="'+(S.sun.x+18)+'" cy="'+(y-10)+'" r="'+(S.sun.r*.85)+'" fill="'+S.top+'"/>';
  return s;
}
/* แสงทับทั้งฉาก (รวมตัวละคร) */
function applyTint(){
  const S=skyState(); let el=document.getElementById('skytint');
  if(!el){ el=document.createElement('div'); el.id='skytint'; el.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;mix-blend-mode:multiply;transition:background 2s,opacity 2s'; document.body.appendChild(el); }
  el.style.background=S.phase==='evening'||S.phase==='dawn'?'linear-gradient(180deg,'+S.tint+'00 0%,'+S.tint+' 100%)':S.tint; el.style.opacity=S.op*(S.phase==='evening'||S.phase==='dawn'?1.6:1); el.style.display=(S.op||0)<0.02?'none':'';  // กลางวันไม่ต้องผสมสีทั้งจอ (ประหยัดเครื่อง)
  return S;
}
