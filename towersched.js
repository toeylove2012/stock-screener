/* towersched.js — ลูกบ้านอยู่ที่ไหน เพราะอะไร: คิดจากตัวเลขจริงของบริษัทอย่างเดียว ไม่เก็บอะไร
   ป้ายหน้าห้อง การ์ดลูกบ้าน ข้างในร้าน ไดอารี่ และฟีด อ่านจากที่นี่ที่เดียว · ไม่ใช่คำแนะนำซื้อขาย */
(function(){
const hash=s=>{ let h=2166136261; for(const c of String(s)) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };
const rng=s=>()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const PL={gym:{n:'ฟิตเนส',e:'💪'},noodle:{n:'ร้านก๋วยเตี๋ยว',e:'🍜'},cafe:{n:'คาเฟ่',e:'☕'},karaoke:{n:'คาราโอเกะ',e:'🎤'},cinema:{n:'โรงหนัง',e:'🎬'},park:{n:'สวนสาธารณะ',e:'🌳'}};
const dkey=D=>D.getFullYear()+'-'+(D.getMonth()+1)+'-'+D.getDate(), hr=D=>D.getHours()+D.getMinutes()/60+D.getSeconds()/3600;
const hm=h=>{ const m=Math.round(h*60); return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); };
/* กติกาเดียวของทั้งตึก: ตัวเลขจริงแย่เรื่องไหน ก็ไปอยู่ที่นั่นจนกว่าจะดี · ผ่านทุกข้อ = อยู่ห้อง
   c = สิ่งที่เช็กในการ์ด · เรียงจากหนักไปเบา ติดหลายข้อไปที่ข้อแรก */
const ok=v=>typeof v==='number'&&isFinite(v), n0=v=>Math.abs(v)<10?String(+Math.abs(v).toFixed(1)):String(Math.round(Math.abs(v)));
const RULE=[
 {k:'gym',c:'กำไรและหนี้',bad:d=>ok(d.nm)&&(d.nm<0||(d.nm<5&&ok(d.de)&&d.de>1&&d.sec!=='การเงิน')),has:d=>ok(d.nm),say:d=>d.nm<0?'ยังขาดทุน ขาย 100 บาท ขาดทุน '+n0(d.nm)+' บาท':'ขาย 100 บาท เหลือกำไร '+n0(d.nm)+' บาท'+(ok(d.de)&&d.sec!=='การเงิน'?' หนี้ '+(+d.de.toFixed(1))+' เท่าของทุน':''),why:'สุขภาพไม่ค่อยดี',till:'กำไรดีขึ้นหรือหนี้ลดลง'},
 {k:'noodle',c:'เงินสด',bad:d=>ok(d.fcf)&&d.fcf<0&&d.sec!=='การเงิน',has:d=>ok(d.fcf)&&d.rev>0&&d.sec!=='การเงิน',say:d=>d.fcf<0?'เงินสดไหลออก ขาย 100 บาท ควักเพิ่ม '+n0(d.fcf/d.rev*100)+' บาท':'ขาย 100 บาท เหลือเงินสด '+n0(d.fcf/d.rev*100)+' บาท',why:'หิว เงินสดไม่พอ',till:'เงินสดกลับมาเป็นบวก'},
 {k:'park',c:'ยอดขาย',bad:d=>ok(d.g)&&d.g<0,has:d=>ok(d.g),say:d=>'ยอดขาย'+(d.g<0?'ลดลง ':'โตขึ้น ')+n0(d.g)+'% จากปีก่อน',why:'ยอดขายตก ออกมาเดินคิดทางใหม่',till:'ยอดขายกลับมาโต'},
 {k:'cafe',c:'ราคาเดือนนี้',bad:d=>ok((d.tech||{}).r1m)&&d.tech.r1m<=-10,has:d=>ok((d.tech||{}).r1m),say:d=>'ราคา 1 เดือน '+(d.tech.r1m<0?'ลง ':'ขึ้น ')+n0(d.tech.r1m)+'%',why:'ราคาตกแรง มานั่งทำใจ',till:'ราคาเดือนนี้ติดลบไม่ถึง 10%'},
 {k:'karaoke',bad:d=>ok((d.tech||{}).r1m)&&d.tech.r1m>=15,say:d=>'ราคา 1 เดือน ขึ้น '+n0(d.tech.r1m)+'%',why:'ราคาขึ้นแรง ฉลองไม่หยุด',till:'ราคาเดือนนี้ขึ้นไม่ถึง 15%'}];
const why=d=>{ const r=RULE.find(x=>x.bad(d)); return r?{k:r.k,why:r.why,say:r.say(d),till:r.till}:null; };
/* หลอด 0-100 · ขีด 35 = เส้นผ่าน: ต่ำกว่าเส้น = ด้อยข้อนั้น (ตรงกับกติกาข้างบนเสมอ) */
const seg=(v,lo,mid,hi)=>Math.max(4,Math.min(100,v<mid?35-(mid-v)/(mid-lo)*31:35+(v-mid)/(hi-mid)*65));
const BAR={gym:['❤️','สุขภาพ',d=>seg(d.nm,-20,5,30)],noodle:['🍚','อิ่มท้อง',d=>seg(d.fcf/d.rev*100,-20,0,25)],park:['🌱','การเติบโต',d=>seg(d.g,-20,0,25)],cafe:['😊','อารมณ์',d=>seg(d.tech.r1m,-30,-10,15)]};
const check=d=>RULE.filter(r=>r.c).map(r=>{ const B=BAR[r.k], has=r.has(d), bad=has&&r.bad(d); let v=has?B[2](d):null; if(v!=null) v=bad?Math.min(v,30):Math.max(v,r.k==='gym'?36:36); return {k:r.k,e:B[0],n:B[1],c:r.c,ok:has?!bad:null,v,say:has?r.say(d):'ไม่มีข้อมูลข้อนี้ให้เทียบ'}; });
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* หลอดชุดเดียวที่ใช้ทุกหน้า: การ์ดลูกบ้าน หน้าหุ้น หน้าการ์ด */
function bars(d){ if(!document.getElementById('cbcss')){ const e=document.createElement('style'); e.id='cbcss'; e.textContent='.cb{padding:9px 0}.cb .t{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700}.cb .t em{margin-left:auto;font-style:normal;font-size:13.5px;font-weight:700;color:var(--sv-up)}.cb .t q{quotes:none;font-size:15px;font-weight:800;min-width:24px;text-align:right;font-variant-numeric:tabular-nums}.cb .r{position:relative;height:12px;border-radius:7px;background:var(--sv-line);margin:5px 0 4px;overflow:hidden}.cb .r u{display:block;height:100%;border-radius:7px;background:#2fa56c}.cb .r:after{content:"";position:absolute;left:35%;top:0;bottom:0;width:2px;background:rgba(43,35,80,.45)}.cb small{display:block;font-size:13.5px;line-height:1.45;color:var(--sv-muted)}.cb.n{background:var(--sv-dn-bg);border-radius:12px;padding:9px 12px;margin:4px 0}.cb.n .r{background:#fff}.cb.n .r u{background:#d8433f}.cb.n .t em{color:var(--sv-dn)}.cb.n small{color:#7a2a22}.cb.na{opacity:.7}.cb.na .t em{color:var(--sv-muted)}'; document.head.appendChild(e); }
  return check(d).map(x=>'<div class="cb '+(x.ok===null?'na':x.ok?'y':'n')+'"><div class="t"><span aria-hidden="true">'+x.e+'</span>'+x.n+'<em>'+(x.ok===null?'ไม่มีข้อมูล':x.ok?(x.v>=70?'ดีมาก':'ผ่าน'):'ด้อยข้อนี้ · ไป'+PL[x.k].n+' '+PL[x.k].e)+'</em>'+(x.v==null?'':'<q>'+Math.round(x.v)+'</q>')+'</div><div class="r"><u style="width:'+(x.v==null?0:x.v.toFixed(0))+'%"></u></div><small>'+esc(x.say)+'</small></div>').join(''); }
/* ใครอยู่ข้างนอกตอนนี้ → [{k,who,a}] · เหลือคนในตึกอย่างน้อยครึ่งหนึ่งเสมอ (เรียงตามความหนักของอาการ) */
let CK='', CV=null;
function day(list,D){ D=D||new Date(); const by={}, L=list.filter(d=>!by[d.t]&&(by[d.t]=1)), key=dkey(D)+'|'+L.map(d=>{ const w=why(d); return d.t+(w?w.k:''); }).join(); if(key===CK) return CV; const sick=L.map(d=>({d,i:RULE.findIndex(r=>r.bad(d))})).filter(x=>x.i>=0).sort((a,b)=>a.i-b.i||(a.d.t<b.d.t?-1:1)).slice(0,Math.floor(L.length/2)), out=[];
  RULE.forEach(r=>{ const g=sick.filter(x=>RULE[x.i]===r).map(x=>x.d.t); for(let i=0;i<g.length;i+=3){ const who=g.slice(i,i+3), R=rng(hash(dkey(D)+who.join()+r.k)); out.push({k:r.k,who,a:7+R()*12,b:24}); } }); CK=key; CV=out; return out; }
const at=(list,t)=>day(list).find(o=>o.who.includes(t))||null;
const inside=(list,k)=>day(list).filter(o=>o.k===k).flatMap(o=>o.who);
/* ป้ายหน้าห้อง */
const NOTE={gym:['อยู่ฟิตเนส ฟิตจนกว่าจะหาย 💪','หมอสั่งให้ออกกำลัง 🏃'],noodle:['หิวมาก อยู่ร้านก๋วยเตี๋ยว 🍜','กินจนกว่าจะอิ่ม 🍜'],park:['ออกไปเดินคิดงาน 🌳','ไปหาไอเดียที่สวน 🦆'],cafe:['ขอไปนั่งทำใจแป๊บ ☕','นั่งเงียบๆ อยู่คาเฟ่ ☕'],karaoke:['ฉลองอยู่ ยังไม่กลับ 🎤','ร้องเพลงฉลอง 🎶']};
const note=(o,t)=>NOTE[o.k][hash(t+o.k)%2];
/* เรื่องในไดอารี่จากการออกไปข้างนอกจริง */
const LOG={gym:[(a,b)=>a+' กับ '+b+' แข่งวิ่งบนลู่ ไม่มีใครถึงเส้นชัย',(a,b)=>b+' ช่วยนับให้ '+a+' ยกเวต นับข้ามจาก 3 ไป 9'],noodle:[(a,b)=>a+' ท้า '+b+' ใส่พริก 5 ช้อน ร้านต้องปิดพักเพราะน้ำหมด',(a,b)=>a+' กับ '+b+' แย่งกันจ่ายค่าก๋วยเตี๋ยวจนเส้นอืด'],cafe:[(a,b)=>a+' กับ '+b+' สั่งกาแฟแก้วเดียว นั่งจนร้านกวาดพื้นรอบโต๊ะ',(a,b)=>a+' ถ่ายรูปกาแฟให้ '+b+' 40 รูป กาแฟเย็นหมดแล้ว'],karaoke:[(a,b)=>a+' แย่งไมค์ '+b+' ตอนท่อนฮุก ตอนนี้ยังไม่คุยกัน',(a,b)=>b+' หลับบนโซฟาทั้งที่ '+a+' ร้องเสียงสูงสุดในชีวิต'],cinema:[(a,b)=>a+' กินป๊อปคอร์นของ '+b+' หมดก่อนหนังเริ่ม',(a,b)=>a+' สปอยล์ตอนจบให้ '+b+' ปรากฏว่าดูคนละเรื่อง'],park:[(a,b)=>a+' กับ '+b+' โดนเป็ดไล่รอบสระ',(a,b)=>a+' งีบใต้ต้นไม้ '+b+' เอาใบไม้มาคลุมให้จนมิด']};
const SOLO={gym:a=>a+' ไปฟิตเนส ถ่ายรูปหน้ากระจก 20 นาที ออกกำลัง 2 นาที',noodle:a=>a+' ไปกินก๋วยเตี๋ยวคนเดียว 3 ชาม บอกเจ้าของร้านว่าเพื่อนกำลังมา',cafe:a=>a+' ไปนั่งคาเฟ่ เปิดคอมแล้วเล่นเกมเรียงไพ่',karaoke:a=>a+' เช่าห้องคาราโอเกะคนเดียว ปรบมือให้ตัวเอง',cinema:a=>a+' ดูหนังคนเดียว ร้องไห้ตั้งแต่ตัวอย่างหนัง',park:a=>a+' ไปสวน ทะเลาะกับเป็ดแล้วแพ้'};
function log(list,D,upto){ return day(list,D).filter(o=>o.a<=upto).map(o=>{ const B=t=>'<b>'+String(t).replace(/[&<>"]/g,'')+'</b>', w=o.who; return [hm(o.a),w.length>1?LOG[o.k][hash(w.join()+dkey(D)+o.k)%2](B(w[0]),B(w[1])):SOLO[o.k](B(w[0]))]; }); }
window.TWSCHED={PL,day,at,inside,why,check,bars,note,log,hr,hm,rng,hash};
if(typeof module!=='undefined') module.exports=window.TWSCHED;
})();
