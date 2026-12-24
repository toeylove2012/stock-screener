/* จดผลหน้าคัดหุ้นทุกวันทำการ (data/picks.json) เพื่อวัดภายหลังว่าเกณฑ์ใช้ได้จริงไหม · เรียกจาก update.yml
   - วันละ 1 บรรทัด ใช้ราคาล่าสุดของวันนั้น (เวลานิวยอร์ก) รันซ้ำในวันเดียวกัน = ทับด้วยราคาใหม่กว่า
   - ครบ 30 วัน คิดผลเฉลี่ยเทียบ S&P 500 แล้วล็อกไว้ ไม่แก้ย้อนหลัง ไม่ลบวันที่แพ้
   - ไม่เติมวันก่อนที่หน้านี้เปิดใช้ (จะกลายเป็นเลือกเกณฑ์จากอดีต) · ไม่รวมปันผล */
const fs=require('fs'), path=require('path'), V=require('../value.js');
const HOLD=30, N=9;
const SPL=[2,3,4,5,6,8,10,15,20,25,30,40,50,1.5];
function splitF(px,chg,last){ if(!(px>0&&last>0)) return 1; const f=px/(1+(chg||0)/100)/last; for(const s of SPL){ if(Math.abs(f*s-1)<.04) return 1/s; if(Math.abs(f/s-1)<.04) return s; } return 1; }
const age=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
function step(D,L){
  L=L&&Array.isArray(L.days)?L:{v:1,hold:HOLD,days:[],last:{}}; const num=(D.macro||{}).num||{}, spx=num.spx&&num.spx.v, tnx=num.tnx&&num.tnx.v, t=new Date(D.updated_at);
  if(!(spx>0)||isNaN(t)) return {L,msg:'ไม่มีดัชนีหรือเวลา ข้าม'};
  const P={}; new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short'}).formatToParts(t).forEach(x=>P[x.type]=x.value);
  const d=P.year+'-'+P.month+'-'+P.day, hm=+P.hour*60+ +P.minute; if(P.weekday==='Sat'||P.weekday==='Sun'||hm<585) return {L,msg:'ตลาดยังไม่เปิดของวันนี้ ข้าม'};
  const BY={}; D.stocks.forEach(s=>{ if(s.px>0) BY[s.t]=s; });
  const prev=L.days[L.days.length-1]; if(prev&&prev.d!==d&&prev.s===spx) return {L,msg:'ราคาเท่าวันก่อน (วันหยุดตลาด) ข้าม'};
  /* แตกหุ้น: ปรับราคาเก่าให้เทียบกันได้ · กันรันซ้ำวันเดียวกัน: เทียบกับราคาที่จำไว้ของวันก่อน */
  if(!L.lastD||L.lastD!==d){ Object.keys(L.last).forEach(k=>{ const s=BY[k]; if(!s) return; const f=splitF(s.px,s.chg,L.last[k]); if(f!==1) L.days.forEach(x=>{ if(x.p[k]&&!x.r) x.p[k]=+(x.p[k]*f).toFixed(4); }); }); }
  const top=V.picks(D.stocks.filter(s=>s.px!=null).map(s=>V.grade(s,tnx)),N), e={d,s:spx,p:{}}; top.forEach(o=>e.p[o.t]=o.d.px);
  if(prev&&prev.d===d) L.days[L.days.length-1]=e; else L.days.push(e);
  let done=0; L.days.forEach(x=>{ if(x.r||age(x.d,d)<HOLD) return; const K=Object.keys(x.p); if(!K.length){ x.r=[null,null]; return; } const g=K.map(k=>((BY[k]?BY[k].px:L.last[k]||x.p[k])/x.p[k]-1)*100); x.r=[+(g.reduce((a,b)=>a+b,0)/g.length).toFixed(2),+((spx/x.s-1)*100).toFixed(2)]; x.e=d; done++; });
  const need=new Set(); L.days.forEach(x=>{ if(!x.r) Object.keys(x.p).forEach(k=>need.add(k)); }); const last={}; need.forEach(k=>{ const v=BY[k]?BY[k].px:L.last[k]; if(v) last[k]=v; }); L.last=last; L.lastD=d; L.days=L.days.slice(-520);
  return {L,msg:'จด '+d+' · '+top.map(o=>o.t).join(' ')+' · สรุปผลเพิ่ม '+done+' วัน · รวม '+L.days.length+' วัน'}; }
module.exports={step,splitF};
if(require.main===module){ const R=path.join(__dirname,'..'), F=path.join(R,'data','picks.json'); let L=null; try{ L=JSON.parse(fs.readFileSync(F,'utf8')); }catch(e){ if(fs.existsSync(F)){ console.log('picks.json อ่านไม่ได้ ไม่เขียนทับ'); process.exit(0); } }
  const o=step(JSON.parse(fs.readFileSync(process.argv[2]||path.join(R,'data.json'),'utf8')),L); console.log('picks:',o.msg); if(o.L.days.length) fs.writeFileSync(F,JSON.stringify(o.L)); }
