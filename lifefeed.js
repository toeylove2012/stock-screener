/* lifefeed.js — โพสต์ชีวิตลูกบ้านในฟีดและสตอรี่: เซลฟี่จากที่ที่ไปจริงตามตาราง (towersched.js) โพล รีวิวร้าน ประกาศในตึก
   ภาพประกอบวาดโดย placeview.js · ไม่มี % ไม่มีราคา ไม่ชวนซื้อขาย · เรื่องแต่งทั้งหมด (ติดแท็ก #ชีวิตลูกบ้าน) */
(function(){
/* สำนวนอัปเดต ธ.ค. 2026 (อิงศัพท์ฮิตปี 2569) · คำฮิตหมดอายุไว ถ้าเริ่มเชยให้แก้ที่ V H Q ตรงนี้ · ไม่ใช้คำหยาบหรือคำที่พาดพิงคนจริง
   [แบบภาพ, แคปชัน(a,b), คอมเมนต์จากเพื่อนที่ไปด้วย, คอมเมนต์จากคนอื่น] */
const V={
gym:[['mirror','วันแรกที่ฟิตเนส ถ่ายไป 47 รูป ยกเวตไป 1 ที 💪 ชีเสิร์ฟ','ใช้เครื่องอยู่ป่ะ ยืนรอ 20 นาทีละ','แสงดีจัด กล้ามอยู่ไหนอะ'],['selfie','วิ่ง 5 โลจ้า (นับตอนยืนพักด้วย ลู่มันยังหมุนอยู่) 🏃','ยืนพักไป 4 โล เห็นกับตา','พรุ่งนี้ไปด้วย (พูดงี้ทุกวันอะ)'],['fail','ให้เพื่อนถ่ายตอนยกเวต ได้มางี้ ขอบคุณมาก 🙃','มันคืออาร์ต ไม่เข้าใจก็ผ่าน','ตีเก๊ เวตโฟมแน่นอน']],
noodle:[['food','ก๋วยเตี๋ยวเจ๊กราฟ 2/10 ไม่อร่อยเลย ไม่ต้องมานะ (คิวฉัน) 🍜','2/10 แต่ซดหมดชามที่สาม','เค้ามาต่อคิวข้างหลังเธอละ 555'],['selfie','พริก 5 ช้อน ไม่เผ็ดอะ น้ำตานี่คือเหงื่อ 🌶️🥲','น้ำหมดไป 9 แก้ว','ควันออกหูติดมาในรูปด้วย'],['duo','เลี้ยงข้าว 1 มื้อ แลกกับฟังเพื่อนบ่น 2 ชั่วโมง อ่อมกว่าเส้นอีก','บ่นแค่ชั่วโมงครึ่งเองง','ครั้งหน้าชวนด้วย เรื่องบ่นเยอะ']],
cafe:[['selfie','มานั่งทำงานคาเฟ่ ☕ (งาน = เลือกฟิลเตอร์)','เลือกมา 40 นาทีละแม่','ติดแกลมมาก งานเสร็จยัง'],['food','บอกบาริสต้าขอลาเต้อาร์ตหัวใจ ได้หมูมา 🐷 ก็น่ารักดี','หมูก็มีหัวใจนะ','ตีเก๊ นั่นมันเมฆ'],['duo','เม้าท์จนร้านยกเก้าอี้ขึ้นโต๊ะรอบตัวแล้ว ขออีกเรื่องเดียว','เหลือเรื่องลิฟต์','เล่าในกลุ่มด้วยดิ ช็อตฟีลมาก']],
karaoke:[['selfie','ซ้อมคอนเสิร์ตใหญ่ คนดู 1 คน หลับไปแล้ว 🎤','หลับตาอินเฉยๆ','ได้ยินถึงตึกเลยนะ จะบอกให้'],['duo','แย่งไมค์กันจนร้องคนละเพลงพร้อมกัน เสียงฉ่ำมาก 🎶','เพลงฉันถูกแล้วนะ','คะแนนเท่าไหร่ อยากรู้'],['fail','รูปสุดท้ายก่อนเครื่องให้ 12 เต็ม 100','เครื่องใจดีละ','12 นี่รวมโบนัสยัง']],
cinema:[['selfie','ป๊อปคอร์นถังใหญ่ แบ่งกันกิน (ไม่ได้แบ่ง) 🍿','ได้มา 3 เม็ด นอยด์อยู่','สนุกป่ะ ห้ามสปอยล์นะ'],['dark','ถ่ายในโรงหนัง สวยป่ะ 🌚','เห็นแต่ฟัน','เห็นอนาคตตัวเองเลยอะ'],['duo','ร้องไห้ทั้งคู่ ออกมาเพิ่งรู้ว่าเป็นหนังตลก 😭','ก็ตอนกล้วยลื่นมันซึ้งอะ','ขอเบอร์ผู้กำกับหน่อย']],
park:[['selfie','ธรรมชาติบำบัด 🌳 แต่เป็ดข้างหลังมองแปลกๆ อยู่','หันไป ช้าๆ อย่าสบตา','ตัวนั้นมีคดี'],['fail','รูปสุดท้ายก่อนวิ่ง 🦆💨','ฉันวิ่งก่อนอีก','ไว้อาลัยให้ขนมปัง 1 ก้อน'],['sleep','แอบถ่าย มีคนบอกจะมาวิ่ง สภาพพพ','ลบเดี๋ยวนี้!!','พักก่อนวิ่ง ถูกหลักแล้ว']]};
/* โพสต์จากในตึก ไม่มีภาพ · [ข้อความ, คอมเมนต์1, คอมเมนต์2] หรือโพล {q,o} */
const H=[
 ['📢 ใครเอาพุดดิ้งในตู้เย็นล็อบบี้ไป สลิ้งแตกแล้วนะ ขอถ้วยคืนก็ยังดี','พุดดิ้งไรอะ (ปากมีคาราเมล)','ขอใช้สิทธิ์ไม่ให้การ'],
 ['ขายลู่วิ่งมือสอง ใช้ครั้งเดียว ตอนนี้เป็นราวตากผ้าอยู่ สภาพนางฟ้า 🏷️','ตากได้กี่ตัวอะ','ลดได้ป่ะ ผ้าเยอะ'],
 ['รีวิวลิฟต์ตึกเรา 2/10 ช้า แต่ได้ฟังข่าวลือครบทุกชั้น','ข่าวลือ 10/10','ชั้น 3 มีเรื่องใหม่นะ แวะมา'],
 ['ตั้งใจออกไปซื้อน้ำเปล่า กลับมาพร้อมหม้อทอด แพ้เสียงในหัวอีกละ 🛍️','หม้อที่ 4 แล้วนะ','น้ำล่ะ'],
 ['ตื่นตีห้ามาวิ่งทุกวัน ชีวิตเปลี่ยน (โพสต์นี้ตั้งเวลาไว้ ตอนนี้นอนอยู่) 😴','กรนทะลุผนังมาเลยจ้า','ตีเก๊ค่ะ'],
 ['ทำกับข้าวเองครั้งแรก สัญญาณไฟไหม้ร้องเชียร์ดังมาก 🔥','ขอสูตร จะได้หลบ','คนไทยคนแรกที่ทำน้ำเปล่าไหม้'],
 ['รดน้ำต้นไม้มา 3 เดือน เพิ่งรู้ว่าเป็นพลาสติก 🪴','ถึงว่าไม่โตซักที','ต้นไม้ก็อึดอัดนะ แค่ไม่กล้าบอก'],
 ['ใครกดลิฟต์แล้วเดินหนี เลี้ยงชานมทั้งตึก 1 อาทิตย์ ตกลงตามนี้ 🧋','งั้นล้มละลายละ','ย้อนหลังได้ป่ะ'],
 ['วันศุกร์นี้ใครว่าง ปาร์ตี้ล็อบบี้ ธีมชุดนอน สาดไปสมาชิก 🪩','ชุดนอนฉันคือเสื้อตัวนี้แหละ','ไปจ้า เอาหมอนไปด้วย'],
 ['อาบน้ำเสร็จแล้วนั่งเปลือยใจ (และผ้าขนหนู) ไถมือถือไป 2 ชั่วโมง','ตัวแห้งเองแล้วมั้ง','รู้มื้อมาก ทำเหมือนกันเป๊ะ'],
 ['เข้าประชุมออนไลน์ พูดคนเดียว 10 นาที ลืมเปิดไมค์ อ่อมมม','เห็นปากขยับ นึกว่าร้องเพลง','พูดใหม่ดิ เมื่อกี้หลับ']];
const Q=[['เย็นนี้กินไรดี คิดไม่ออก 🍽️',['ก๋วยเตี๋ยวเจ๊กราฟ','ชาบู','มาม่าในห้อง','ลมหายใจ']],['ใครเต้นชีเสิร์ฟสุดในตึก 🕺',['ตัวที่ร้อนตลอดเวลา','ตัวที่ยืนกอดอก','หมาในล็อบบี้','ลิฟต์']],['ห้องข้างๆ ร้องเพลงตอนตีสอง ทำไงดี 🎤',['เคาะผนัง','ร้องคู่ไปเลย','ให้ 2/10','ย้ายประเทศ']],['ลิฟต์ค้าง 1 ชั่วโมง อยากค้างกับใคร 🛗',['คนพกขนม','คนไม่พูด','ช่างลิฟต์','เป็ดจากสวน']],['พุดดิ้งหาย ใครเอาไป 🍮',['คนที่ถามนั่นแหละ','ผีลิฟต์','ทุกคน คนละคำ','ขอคุยกับทนาย']],['ตื่นมาทำไรอย่างแรก ⏰',['ไถมือถือ','เลื่อนปลุก','ไถมือถือแล้วเลื่อนปลุก','ยังไม่ตื่น']]];
/* now = Date · mineL = ลูกบ้านเรา · cityL = ชาวเมืองดังๆ · likes(d) */
function posts(o){ const S=window.TWSCHED; if(!S) return []; const out=[], used=new Set(), by={}; [...o.mineL,...o.cityL].forEach(d=>by[d.t]=d);
  const add=(L,D,mine,max)=>{ if(!L.length) return; const today=D.toDateString()===o.now.toDateString(), h=today?S.hr(o.now):24, base=new Date(D); base.setHours(0,0,0,0);
    S.day(L,D).filter(e=>e.a+.15<=h).reverse().slice(0,max).forEach(e=>{ const R=S.hash(e.who.join()+e.k+base.getTime()), vs=V[e.k].filter(v=>e.who.length>1||!['duo','sleep'].includes(v[0])); let v=vs[R%vs.length]; const a=by[e.who[0]], b=by[e.who[1]]; if(!a) return; const key=e.k+v[0]+v[1]; if(used.has(key)){ v=vs.find(x=>!used.has(e.k+x[0]+x[1])); if(!v) return; } used.add(e.k+v[0]+v[1]);
      const pool=L.filter(d=>!e.who.includes(d.t)), c=pool.length?pool[R%pool.length]:null, ts=base.getTime()/1000+(e.a+.15)*3600, I=S.PL[e.k], rp=[]; if(b) rp.push({d:b,t:v[2],s:null,back:['จำไว้เลย 😤','ลบคอมเมนต์ได้ไหม 🥲','เพื่อนรักหักเหลี่ยม 😂'][R%3]}); if(c) rp.push({d:c,t:v[3],s:null});
      out.push({k:a.t+':z:'+e.k+Math.round(ts),d:a,ts,mine,v:null,w:mine?14:6,life:1,txt:v[1],likes:Math.round(o.likes(a)*.8)+7,co:b?[b]:null,ai:rp,tags:['#ชีวิตลูกบ้าน','#'+I.n],sc:{k:'life_'+e.k,pl:e.k,shot:v[0],a,b:b||null,top:'',bot:'',st:'📍 '+I.n+' · '+S.hm(e.a+.15)+' น.',cap:v[1]}}); }); };
  const yd=new Date(o.now); yd.setDate(yd.getDate()-1); add(o.mineL,o.now,1,4); if(out.length<3) add(o.mineL,yd,1,3-out.length); const n0=out.length; add(o.cityL,o.now,0,3); if(out.length-n0<2) add(o.cityL,yd,0,2);
  /* ในตึก: วันละ 2 ประกาศ + 1 โพล */
  const L=o.mineL.length?o.mineL:o.cityL, dk=S.hash(o.now.toDateString()+L.map(d=>d.t).join()), now=o.now.getTime()/1000; if(L.length){ const g=i=>L[(dk+i)%L.length]; [0,1].forEach(i=>{ const t=H[(dk+i*3)%H.length], a=g(i); out.push({k:a.t+':z:h'+i+o.now.getDate(),d:a,ts:now-3600*(1.4+i*3.3),mine:!!o.mineL.length,v:null,w:9,life:1,txt:t[0],likes:Math.round(o.likes(a)*.5)+5,ai:L.length>1?[{d:g(i+1),t:t[1],s:null},...(L.length>2?[{d:g(i+2),t:t[2],s:null}]:[])]:[],tags:['#ชีวิตลูกบ้าน']}); });
    const q=Q[dk%Q.length], a=g(2); out.push({k:a.t+':z:q'+o.now.getDate(),d:a,ts:now-3600*2.2,mine:!!o.mineL.length,v:null,w:11,life:1,txt:'📊 '+q[0],likes:Math.round(o.likes(a)*.4)+9,ai:[],tags:['#ชีวิตลูกบ้าน','#โพลตึก'],poll:{o:q[1],n:q[1].map((x,i)=>9+(S.hash(q[0]+x+o.now.getDate())%60))}}); }
  return out; }
/* สลับโพสต์ชีวิตกับข่าว: ชีวิต 1 ข่าว 1 ช่วงต้น แล้วห่างลง */
function mix(news,life){ const N=[...news], L=[...life].sort((a,b)=>(b.mine-a.mine)||b.ts-a.ts), out=[]; let i=0; const pics=L.filter(p=>p.sc), txt=L.filter(p=>!p.sc); while(N.length||pics.length||txt.length){ if(i%5===0||i%5===2){ if(pics.length) out.push(pics.shift()); } else if(i%5===4&&txt.length) out.push(txt.shift()); else if(N.length) out.push(N.shift()); else if(pics.length) out.push(pics.shift()); else if(txt.length) out.push(txt.shift()); i++; if(i>200) break; } return out; }
const voted=k=>{ try{ const o=JSON.parse(localStorage.getItem('pollV')||'{}'); return o[k]; }catch(e){ return undefined; } };
function pollHTML(p){ const v=voted(p.k), T=p.poll.n.reduce((a,b)=>a+b,0)+(v!=null?1:0); return '<div class="lpoll">'+p.poll.o.map((x,i)=>{ const c=p.poll.n[i]+(v===i?1:0), pc=Math.round(c/T*100); return '<button type="button" data-pk="'+p.k+'" data-pi="'+i+'"'+(v!=null?' disabled':'')+' class="'+(v===i?'my':'')+'">'+(v!=null?'<u style="width:'+pc+'%"></u>':'')+'<span>'+x+(v===i?' ✓':'')+'</span>'+(v!=null?'<b>'+pc+'%</b>':'')+'</button>'; }).join('')+'<small>'+(v!=null?T+' โหวต':'แตะเพื่อโหวต')+'</small></div>'; }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-pk]'); if(!b||b.disabled) return; e.stopPropagation(); let o={}; try{ o=JSON.parse(localStorage.getItem('pollV')||'{}'); }catch(x){} const ks=Object.keys(o); if(ks.length>20) delete o[ks[0]]; o[b.dataset.pk]=+b.dataset.pi; try{ localStorage.setItem('pollV',JSON.stringify(o)); }catch(x){} window.track&&track('poll'); const w=b.closest('.lpoll'), p=(window.LIFEFEED.last||[]).find(x=>x.k===b.dataset.pk); if(w&&p) w.outerHTML=pollHTML(p); },true);
window.LIFEFEED={posts,mix,pollHTML,V,last:[]};
})();
