/* 🧩 ของกลางด้าน UI ที่ใช้ร่วมกันทุกหน้า
   1) UIQ: คิวป๊อปอัปอัตโนมัติ (ป๊อปอัปที่ผู้ใช้ไม่ได้กดเอง) ขึ้นได้ทีละอัน · ไม่ขึ้นตอนกำลังแตะ/เลื่อนจอ หรือมีหน้าต่างอื่นเปิดอยู่
      + คิวข้อความแจ้งสั้น (toast) ทีละข้อความ ไม่ซ้อนกัน
   2) ตัวอักษรใหญ่ (localStorage 'bigtext') · 3) โหมดประหยัด (เครื่องช้า → ปิดเอฟเฟกต์หนัก)
   4) track(): นับการใช้งานแบบไม่เก็บข้อมูลส่วนตัว (ส่งเฉพาะชื่อเหตุการณ์ ไปที่ GoatCounter ถ้าตั้ง window.GC_CODE ไว้ · ไม่ตั้ง = ไม่ส่งอะไรเลย) */
(function(){
let lastTouch=0; ['pointerdown','touchstart','wheel','keydown'].forEach(ev=>addEventListener(ev,()=>{ lastTouch=Date.now(); },{passive:true,capture:true}));
const open=id=>{ const e=document.getElementById(id); return !!(e&&!e.classList.contains('out')); };
function busy(){ const m=document.getElementById('modal'); if(m&&m.classList.contains('on')) return true;
  if(['phone','wrap','story','mzoom','fight','coach','tourbox'].some(open)) return true;
  if(document.querySelector('.hqfx,.coachsp,.coachtip')) return true;
  return Date.now()-lastTouch<1500; }
const Q=[]; let T=null;
function pump(){ clearTimeout(T); if(!Q.length) return; if(busy()){ T=setTimeout(pump,800); return; } const f=Q.shift(); try{ f(); }catch(e){} if(Q.length) T=setTimeout(pump,1500); }
const TQ=[]; let tBusy=false;
function tnext(){ if(tBusy||!TQ.length) return; tBusy=true; const [html,cls,ms]=TQ.shift(); const e=document.createElement('div'); e.className=cls||'shtoast';
  if(cls==='hqfx'){ e.classList.add('tst'); e.style.left='50%'; e.style.top='140px'; e.innerHTML='<b>'+html+'</b>'; } else e.textContent=html;
  document.body.appendChild(e); setTimeout(()=>{ e.remove(); tBusy=false; tnext(); },ms||2600); }
window.UIQ={ busy, later(f){ Q.push(f); pump(); },
  idle(){ return new Promise(r=>{ const c=()=>{ const m=document.getElementById('modal'); if((m&&m.classList.contains('on'))||['phone','wrap','story','mzoom','fight'].some(open)) setTimeout(c,700); else r(); }; c(); }); },
  toast(html,cls,ms){ if(TQ.some(x=>x[0]===html)) return; TQ.push([html,cls,ms]); tnext(); } };

/* ตัวอักษรใหญ่: ขยายเฉพาะส่วนที่เป็นเนื้อหา (มือถือในเกม ป๊อปอัป ตาราง การ์ด) */
const big=()=>{ try{ return localStorage.getItem('bigtext')==='1'; }catch(e){ return false; } };
function applyBig(){ document.documentElement.classList.toggle('bigtext',big()); }
window.UIBig={ on:big, toggle(){ try{ localStorage.setItem('bigtext',big()?'0':'1'); }catch(e){} applyBig(); window.track&&track('bigtext-'+(big()?'on':'off')); return big(); } };
applyBig();

/* โหมดประหยัด: เครื่องสเปกต่ำ หรือเฟรมเรตช่วงแรกต่ำ → body.lite (ปิดหิมะ พลุ เอฟเฟกต์ 3D) · บังคับเปิด/ปิดได้ด้วย ?lite=1 / ?lite=0 */
(function(){ const q=/[?&]lite=([01])/.exec(location.search); const set=v=>{ const was=!!window.LITE; document.documentElement.classList.toggle('lite',v); window.LITE=v; if(v!==was) dispatchEvent(new Event('sv-lite')); };
  /* มือถือรุ่นเริ่มต้น (เช่น Galaxy A0x: RAM ≤4GB หรือ Android ≤4 คอร์): ไม่โหลด three.js/หิมะ 3D ใช้อากาศแบบ CSS แทน
     (ไม่เปิดโหมดประหยัดทั้งหน้า) · ?lite=0 หรือผู้ใช้ปิดโหมดประหยัดเอง = ใช้เต็มรูปแบบ */
  const UA=navigator.userAgent, dm=navigator.deviceMemory, hc=navigator.hardwareConcurrency;
  window.LOWEND=/Android|Mobi/i.test(UA)&&(!!(dm&&dm<=4)||(/Android/i.test(UA)&&!!(hc&&hc<=4)));
  if(q){ set(q[1]==='1'); if(q[1]==='0') window.LOWEND=false; return; }
  try{ const v=localStorage.getItem('lite'); if(v==='1'||v==='0'){ set(v==='1'); if(v==='0') window.LOWEND=false; return; } }catch(e){}
  const low=(navigator.deviceMemory&&navigator.deviceMemory<=3)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4&&/Android/i.test(navigator.userAgent));
  if(low){ set(true); return; }
  let n=0, t0=0, slow=0; const f=t=>{ if(!t0) t0=t; else { if(t-t0>50) slow++; t0=t; } if(++n<150) requestAnimationFrame(f); else if(slow>25) set(true); };
  setTimeout(()=>requestAnimationFrame(f),3000); })();

/* นับการใช้งาน: ชื่อเหตุการณ์อย่างเดียว ไม่มีข้อมูลผู้ใช้ ไม่มีคุกกี้ */
/* "หุ้นของฉัน" = ติดดาว + ถืออยู่ (จาก localStorage ของพอร์ตของฉัน) · ใช้ในหน้าที่ไม่ได้โหลด pf.js */
window.MY_HELD=function(){ const q={}; try{ const st=JSON.parse(localStorage.getItem('pf')||'null'); (st&&st.ports||[]).filter(p=>!p.sim).forEach(p=>(p.lots||[]).forEach(l=>{ q[l.t]=(q[l.t]||0)+(l.s==='s'?-1:1)*(+l.q||0); })); }catch(e){}
  return Object.keys(q).filter(t=>q[t]>1e-9); };
window.GC_CODE=window.GC_CODE||'';   // ← ใส่รหัสเว็บของ GoatCounter ตรงนี้ (ไม่ใช่รหัสลับ) เช่น 'mouban' · ว่าง = ไม่นับ
window.track=function(name){ try{ if(!window.GC_CODE||!name) return; const u='https://'+window.GC_CODE+'.goatcounter.com/count?p='+encodeURIComponent('/ev/'+name)+'&e=true&rnd='+Math.random().toString(36).slice(2);
  if(navigator.sendBeacon) navigator.sendBeacon(u); else fetch(u,{mode:'no-cors',keepalive:true}); }catch(e){} };

setTimeout(()=>{ const p=(location.pathname.split('/').pop()||'index.html').replace('.html',''); window.track&&track('view-'+p); },2000);
const css='' /* ชุดสีกลางย้ายไปอยู่ใน sv.css */
 +'html.bigtext #phone .phscr,html.bigtext #modal .glass,html.bigtext #wrap .wwrap,html.bigtext .lvbox,html.bigtext .lvplan,html.bigtext .wbox{zoom:1.12}'
 +'html.bigtext .tbl,html.bigtext table,html.bigtext .card{font-size:1.08em}'
 +'html.lite #wx .snow,html.lite #wx .rain,html.lite #fx3d,html.lite .hqfx i{display:none!important}'
 +'.uiempty{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:14px 10px;color:var(--sv-muted);font-size:13px}.uiempty b{color:var(--sv-ink);font-size:14px}'
 +'.uiempty button,.uiempty a{font:inherit;font-weight:700;padding:8px 14px;border-radius:10px;border:0;background:var(--sv-accent);color:#fff;cursor:pointer;text-decoration:none}';
try{ const s=document.createElement('style'); s.textContent=css; document.head.appendChild(s); }catch(e){}
})();
/* svLoad(src): โหลดสคริปต์ทีหลังเมื่อจำเป็น (ไลบรารีใหญ่ที่ไม่ต้องใช้ในวินาทีแรก) · เรียกซ้ำได้ คืน Promise เดิม
   ไฟล์ของเราเองเขียนเป็น svLoad('ชื่อ.js') ตรงๆ เพื่อให้ขั้นส่งเว็บต่อ ?v=<hash เนื้อไฟล์> ให้ */
(function(){ const P={};
  window.svLoad=function(src){ return P[src]||(P[src]=new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src; s.async=true;
    s.onload=()=>res(); s.onerror=()=>{ delete P[src]; s.remove(); rej(new Error('load '+src)); }; (document.head||document.documentElement).appendChild(s); })); };
})();
