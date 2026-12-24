/* towersched.js — ตารางชีวิตลูกบ้านในตึก: วันนี้ใครไปไหน กับใคร กี่โมง และค่าพลังงาน/อิ่ม/อารมณ์ตามเวลา
   คำนวณจากวันที่ + รายชื่อลูกบ้านล้วนๆ (ไม่เก็บอะไร เปิดกี่เครื่องก็เห็นเหมือนกัน) · ป้ายหน้าห้อง การ์ดชีวิต ข้างในร้าน และไดอารี่ อ่านจากที่นี่ที่เดียว
   ❤️ สุขภาพ 💰 เงิน มาจากตัวเลขจริงของบริษัท (life.js) · ที่เหลือเป็นเรื่องแต่งในเกม */
(function(){
const hash=s=>{ let h=2166136261; for(const c of String(s)) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };
const rng=s=>()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const PL={gym:{n:'ฟิตเนส',e:'💪'},noodle:{n:'ร้านก๋วยเตี๋ยว',e:'🍜'},cafe:{n:'คาเฟ่',e:'☕'},karaoke:{n:'คาราโอเกะ',e:'🎤'},cinema:{n:'โรงหนัง',e:'🎬'},park:{n:'สวนสาธารณะ',e:'🌳'}};
/* [ออก, กลับ, ที่ไป] ชั่วโมงแบบทศนิยมตามนาฬิกาเครื่อง */
const WIN=[[6.3,7.6,['park','gym']],[8,9.2,['cafe','cafe','gym']],[10,11.1,['cafe','park']],[11.7,13.3,['noodle','noodle','cafe']],[14.4,15.7,['cafe','park']],[16.8,18.4,['gym','gym','park']],[18.6,20,['noodle','karaoke']],[20.2,22,['karaoke','cinema']],[22.2,23.4,['noodle','cinema']]];
const LOVE={NKE:'gym',KO:'noodle',PEP:'cinema',MCD:'noodle',SBUX:'cafe',DIS:'cinema',NFLX:'cinema',SPOT:'karaoke',AAPL:'cafe',LLY:'gym',JNJ:'park'};
const dkey=D=>D.getFullYear()+'-'+(D.getMonth()+1)+'-'+D.getDate(), hr=D=>D.getHours()+D.getMinutes()/60+D.getSeconds()/3600;
const hm=h=>{ const m=Math.round(h*60); return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); };
let CK='', CV=null;
/* ทั้งวันของทั้งตึก → [{a,b,k,who:[ชื่อย่อ]}] · ออกพร้อมกันไม่เกิน 4 ใน 10 ของตึก */
function day(list,D){ const L=[...new Set(list.map(d=>d.t))].sort(), key=dkey(D)+'|'+L.join(); if(key===CK) return CV; const R=rng(hash(key)), out=[], n=L.length; let last=new Set();
  WIN.forEach(w=>{ if(!n) return; let k=n===1?(R()<.5?1:0):Math.max(1,Math.min(6,Math.floor(n*.4))); let pool=L.filter(t=>!last.has(t)||n<3); const go=[]; while(k-->0&&pool.length) go.push(pool.splice(Math.floor(R()*pool.length),1)[0]); last=new Set(go);
    while(go.length){ const g=go.splice(0,go.length===4?2:Math.min(3,go.length)), love=g.map(t=>LOVE[t]).find(x=>w[2].includes(x)), pk=love||w[2][Math.floor(R()*w[2].length)], a=w[0]+R()*.18, b=n===1?a+.45:w[1]-R()*.2; out.push({a,b,k:pk,who:g}); } });
  CK=key; CV=out; return out; }
const at=(list,t,D)=>{ D=D||new Date(); const h=hr(D); return day(list,D).find(o=>h>=o.a&&h<o.b&&o.who.includes(t))||null; };
const inside=(list,k,D)=>{ D=D||new Date(); const h=hr(D); return day(list,D).filter(o=>o.k===k&&h>=o.a&&h<o.b).flatMap(o=>o.who); };
const HOME=[[0,6.2,'😴','นอนหลับ'],[6.2,8,'🪥','อาบน้ำ กินมื้อเช้า'],[8,12,'💻','ทำงานในห้อง'],[12,13,'🍱','กินข้าวในห้อง'],[13,17,'📊','ทำงานต่อ (แอบงีบ)'],[17,19,'🧺','ซักผ้า รดน้ำต้นไม้'],[19,20.5,'🍲','ทำมื้อเย็น'],[20.5,23.3,'📺','ดูซีรีส์'],[23.3,24,'🌙','เข้านอน']];
/* ตารางทั้งวันของตัวเดียว เรียงเวลา */
function plan(list,t,D){ D=D||new Date(); const O=day(list,D).filter(o=>o.who.includes(t)).sort((x,y)=>x.a-y.a), S=[]; HOME.forEach(x=>{ let a=x[0]; O.forEach(o=>{ if(o.b<=a||o.a>=x[1]) return; if(o.a-a>.3) S.push({a,b:o.a,e:x[2],n:x[3]}); a=Math.max(a,o.b); }); if(x[1]-a>.3) S.push({a,b:x[1],e:x[2],n:x[3]}); }); O.forEach(o=>S.push({a:o.a,b:o.b,e:PL[o.k].e,n:PL[o.k].n,k:o.k,w:o.who.filter(x=>x!==t)})); return S.sort((x,y)=>x.a-y.a); }
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ค่าสถานะตอนนี้ (0-100) */
function stat(list,d,D){ D=D||new Date(); const h=hr(D), O=day(list,D).filter(o=>o.who.includes(d.t)&&o.a<=h), L=d.life||{}, part=o=>cl((h-o.a)/(o.b-o.a),0,1), q=hash(d.t)%9;
  let en=h<6.2?55+h/6.2*45:100-(h-6.2)*4.1-q; O.forEach(o=>{ en+=({gym:-12,park:-4,cafe:12,noodle:4,cinema:3,karaoke:-7})[o.k]*part(o); });
  const meals=[7.3,12.5,19.3], ate=Math.max(...meals.filter(m=>m<=h),...O.filter(o=>o.k==='noodle').map(o=>Math.min(h,o.b)),-4.7), fu=100-(h-ate)*(h<6.2?5:13)-q;
  const base=L.happy==null?55:25+L.happy*.55; let mo=base; O.forEach(o=>{ mo+=(o.who.length>1?9:5)*part(o); });
  return [['🔋','พลังงาน',cl(en,6,100),'#f0a202'],['🍚','อิ่มท้อง',cl(fu,5,100),'#ff7a59'],['😊','อารมณ์',cl(mo,5,100),'#1aa39a'],['❤️','สุขภาพ',L.health,'#e2455f',1],['💰','เงิน',L.cash,'#c79200',1]].map(x=>({e:x[0],n:x[1],v:x[2]==null?null:Math.round(x[2]),c:x[3],real:!!x[4]})); }
/* ป้ายหน้าห้อง */
const NOTE={gym:['ไปฟิตเนส เดี๋ยวมีกล้าม 💪','ไปวิ่ง (บนลู่ ไม่ได้ไปไหนหรอก) 🏃','โดนเพื่อนลากไปฟิต ช่วยด้วย 🫠'],noodle:['ไปกินข้าว เดี๋ยวมา 🍜','หิวจนคิดเลขผิด ไปก๋วยเตี๋ยวแป๊บ 🍜','เพื่อนบอกเลี้ยง วิ่งก่อนนะ 💨'],cafe:['ไปคาเฟ่ สั่งแก้วเดียวนั่งยาว ☕','ไปเติมกาแฟ แบตเหลือ 2% ☕','ไปเม้าท์ ไม่ได้ไปทำงาน 🤫'],karaoke:['ไปร้องเพลง ห้องข้างๆ ดีใจได้ 🎤','ซ้อมคอนเสิร์ต บัตรหมดแล้ว (ไม่ได้ขาย) 🎤','สาดไปสมาชิก คืนนี้ยาว 🎶'],cinema:['ไปดูหนัง ห้ามสปอยล์ 🎬','ไปกินป๊อปคอร์น (มีหนังแถม) 🍿','ปิดมือถือ 2 ชั่วโมง คิดถึงกันได้ 🌚'],park:['ไปเดินเล่น ให้อาหารเป็ด 🦆','ไปงีบใต้ต้นไม้ อย่าตาม 🌳','ไปแตะหญ้าตามที่หมอบอก 🌱']};
const OWN={JPM:o=>'ออกไปพบลูกค้า กลับ '+hm(o.b)+' ตรง 🕴️',TSLA:()=>'เดี๋ยวกลับ (ปีหน้า) 🚗',COST:()=>'ไปซื้อทิชชู่ แวะแป๊บเดียว 🧻',NVDA:()=>'พัดลมพัง ออกไปรับลม 🥵',UBER:()=>'อีก 3 นาทีถึง 🚗','BRK.B':()=>'ไม่รีบ เดี๋ยวก็กลับ 👴'};
const note=(o,t)=>OWN[t]&&hash(t+Math.floor(o.a))%2?OWN[t](o):NOTE[o.k][(hash(o.k+o.who[0]+Math.floor(o.a))+Math.max(0,o.who.indexOf(t)))%3];
/* เรื่องในไดอารี่จากการออกไปข้างนอกจริง */
const LOG={gym:[(a,b)=>a+' กับ '+b+' แข่งวิ่งบนลู่ ไม่มีใครถึงเส้นชัย',(a,b)=>b+' ช่วยนับให้ '+a+' ยกเวต นับข้ามจาก 3 ไป 9'],noodle:[(a,b)=>a+' ท้า '+b+' ใส่พริก 5 ช้อน ร้านต้องปิดพักเพราะน้ำหมด',(a,b)=>a+' กับ '+b+' แย่งกันจ่ายค่าก๋วยเตี๋ยวจนเส้นอืด'],cafe:[(a,b)=>a+' กับ '+b+' สั่งกาแฟแก้วเดียว นั่งจนร้านกวาดพื้นรอบโต๊ะ',(a,b)=>a+' ถ่ายรูปกาแฟให้ '+b+' 40 รูป กาแฟเย็นหมดแล้ว'],karaoke:[(a,b)=>a+' แย่งไมค์ '+b+' ตอนท่อนฮุก ตอนนี้ยังไม่คุยกัน',(a,b)=>b+' หลับบนโซฟาทั้งที่ '+a+' ร้องเสียงสูงสุดในชีวิต'],cinema:[(a,b)=>a+' กินป๊อปคอร์นของ '+b+' หมดก่อนหนังเริ่ม',(a,b)=>a+' สปอยล์ตอนจบให้ '+b+' ปรากฏว่าดูคนละเรื่อง'],park:[(a,b)=>a+' กับ '+b+' โดนเป็ดไล่รอบสระ',(a,b)=>a+' งีบใต้ต้นไม้ '+b+' เอาใบไม้มาคลุมให้จนมิด']};
const SOLO={gym:a=>a+' ไปฟิตเนส ถ่ายรูปหน้ากระจก 20 นาที ออกกำลัง 2 นาที',noodle:a=>a+' ไปกินก๋วยเตี๋ยวคนเดียว 3 ชาม บอกเจ้าของร้านว่าเพื่อนกำลังมา',cafe:a=>a+' ไปนั่งคาเฟ่ เปิดคอมแล้วเล่นเกมเรียงไพ่',karaoke:a=>a+' เช่าห้องคาราโอเกะคนเดียว ปรบมือให้ตัวเอง',cinema:a=>a+' ดูหนังคนเดียว ร้องไห้ตั้งแต่ตัวอย่างหนัง',park:a=>a+' ไปสวน ทะเลาะกับเป็ดแล้วแพ้'};
function log(list,D,upto){ return day(list,D).filter(o=>o.a<=upto).map(o=>{ const B=t=>'<b>'+String(t).replace(/[&<>"]/g,'')+'</b>', w=o.who; return [hm(o.a),w.length>1?LOG[o.k][hash(w.join()+dkey(D)+o.k)%2](B(w[0]),B(w[1])):SOLO[o.k](B(w[0]))]; }); }
window.TWSCHED={PL,day,at,inside,plan,stat,note,log,hr,hm,rng,hash};
if(typeof module!=='undefined') module.exports=window.TWSCHED;
})();
