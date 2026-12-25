/* แท็บด้านล่างบนมือถือ (≤700px) ใช้ชุดเดียวกันทุกหน้า: หมู่บ้าน · ฟีด · ตาราง · หุ้นของฉัน · เพิ่มเติม
   - หน้าเมือง (home.html) จะเรียกฟังก์ชันในเกมตรงๆ ผ่าน window.SVHOME (ไม่ต้องโหลดหน้าใหม่)
   - หน้าอื่นลิงก์ไป home.html#feed / #my / #home … แล้วเกมเปิดหน้าที่ตรงกันให้
   - "เพิ่มเติม" เป็นแผ่นสไลด์จากล่าง (bottom sheet) รวมฟีเจอร์รองทั้งหมด · นับเป็น 1 ชั้นของปุ่มย้อนกลับ */
(function(){
  window.SV_HASH0=location.hash.slice(1);   // จำ hash ตอนเปิดหน้า (เกมจะเปลี่ยนเป็น #city ภายหลัง)
  const pg=location.pathname.split('/').pop()||'index.html', here=pg.includes('.')?pg:pg+'.html',   // Vercel ตัด .html ออกจากที่อยู่ (/home)
     onHome=here==='home.html';
  const TABS=[['home','home.html','🏢','ตึก'],['feed','home.html#feed','🐦','ฟีด'],['table','./','🔍','หุ้น'],['port','portfolio.html','📒','พอร์ต'],['more','#','☰','เพิ่มเติม']];
  const cur=onHome?'home':(here==='index.html'||here==='')?'table':here==='portfolio.html'?'port':'more';
  /* เมนูเดียวของทั้งเว็บ: ฟีด/ข่าว/แชทอยู่ในแท็บฟีดแล้ว จึงไม่ซ้ำที่นี่ */
  const MORE=[
    ['ดูหุ้นแบบอื่น',[
     ['value','value.html','🧭','คัดหุ้น 4 ด่าน','วันนี้ตัวไหนผ่านเกณฑ์'],
     ['cards','cards.html','🎴','การ์ดหุ้น','ดูหุ้นแบบการ์ดสะสม'],
     ['hall','home.html#hall','👑','หอเกียรติยศ','อันดับหุ้นเด่น']]],
    ['ของฉัน',[
     ['me','home.html#me','🏆','โปรไฟล์','ภารกิจ เพื่อน เหรียญรางวัล'],
     ['shop','home.html#shop','🛍️','ร้านแต่งตึก','ซื้อของด้วยเหรียญ'],
     ['mail','home.html#mail','📮','ตู้จดหมาย','เรื่องของตึกและเพื่อน'],
     ['wallet','home.html#wallet','👛','กระเป๋าเงิน','เงินพักไว้ซื้อหุ้น'],
     ['wrap','home.html#wrap','🎁','Wrapped 2026','สรุปปีของคุณ'],
     ['set','home.html#set','⚙️','ตั้งค่า','บัญชี เสียง ภาษา แจ้งเตือน']]],
    ['เที่ยวและเรียน',[
     ['city','home.html#city','🏙️','แผนที่เมือง','เดินดูเมืองและตึกบริษัท'],
     ['school','home.html#school','📖','เรียนเรื่องหุ้น','บทเรียน เทียบคู่แข่ง ย้อนเวลา'],
     ['tour','home.html#tour','❓','วิธีเล่น','พาเดินดูสั้นๆ']]]];
  const css='.snav .svmo{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 14px;border:0;border-radius:10px;background:none;font:inherit;font-weight:700;font-size:13.5px;line-height:1;color:var(--sv-muted);white-space:nowrap;cursor:pointer}.snav .svmo:hover{background:var(--sv-bg);color:var(--sv-ink)}@media(max-width:1180px){.snav a,.snav .svmo{padding:8px 9px}}.btab{display:none}@media (max-width:700px){'
    +'.btab{position:fixed;left:0;right:0;bottom:0;z-index:90;display:flex;justify-content:space-around;gap:2px;padding:6px 6px calc(6px + var(--sv-safe-b,0px));background:#fff;border-radius:var(--sv-r-lg,20px) var(--sv-r-lg,20px) 0 0;box-shadow:var(--sv-shadow-lg);font-family:inherit;transform:translateZ(0)}'   // ไม่ใช้ backdrop-filter: ทำภาพกระพริบบน Chrome Android เมื่อทับฉากที่ขยับตลอด
    +'.btab a{flex:1;position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;min-height:48px;justify-content:center;font-size:12px;font-weight:700;padding:4px 2px;border-radius:12px;text-decoration:none;color:var(--sv-muted);transition:transform .12s;-webkit-tap-highlight-color:transparent}.btab a:active{transform:scale(.94)}.btab a:focus{outline:0}.btab a:focus-visible{outline:2px solid var(--sv-accent);outline-offset:-2px}'
    +'.btab a b{font-size:21px;line-height:1.1;font-weight:400}.btab a.on{background:var(--sv-accent-2);color:var(--sv-accent)}'
    +'.btab a i{position:absolute;top:2px;right:calc(50% - 22px);min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--sv-accent);color:#fff;font:800 10px/16px inherit;font-style:normal;text-align:center;box-shadow:0 0 0 2px #fff}.btab a i:empty{display:none}'
    +'body{padding-bottom:calc(72px + var(--sv-safe-b,0px))!important}'
    +'header.top .nav>a.nv,.glass.top>span,header .links>a,.snav{display:none!important}'   // ลิงก์บนหัวหน้า ซ้ำกับแท็บ ซ่อนบนมือถือ
    +'}'
    +'.svmore{display:block;position:fixed;inset:0;z-index:120;pointer-events:none}.svmore.on{pointer-events:auto}'
    +'.svmore .bg{position:absolute;inset:0;background:rgba(15,20,40,.35);opacity:0;transition:opacity .2s}.svmore.on .bg{opacity:1}'
    +'.svmore .sh{position:absolute;left:0;right:0;bottom:0;max-height:86vh;overflow:auto;background:var(--sv-surface);border-radius:var(--sv-r-lg) var(--sv-r-lg) 0 0;box-shadow:var(--sv-shadow-lg);padding:6px 14px calc(16px + var(--sv-safe-b,0px));transform:translateY(105%);transition:transform .24s cubic-bezier(.2,.9,.3,1)}.svmore.on .sh{transform:none}'
    +'.svgrab{display:block;width:40px;height:5px;border-radius:3px;background:var(--sv-line);margin:6px auto 10px}'
    +'.svmore h2{margin:0 0 10px;font-size:16px;color:var(--sv-ink)}.svmore .gr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}'
    +'.svmore .gr a{display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;padding:10px 4px;border-radius:var(--sv-radius);background:var(--sv-card);border:1px solid var(--sv-line);text-decoration:none;color:var(--sv-ink);font-size:12.5px;font-weight:700;min-height:88px;justify-content:center}'
    +'.svmore .gr a b{font-size:24px;font-weight:400}.svmore .gr a small{font-size:12px;font-weight:500;color:var(--sv-muted);line-height:1.3}'
    +'.svmore .opt{display:flex;gap:8px;margin-top:12px}.svmore .opt button{flex:1;font:inherit;font-size:13px;font-weight:700;padding:11px 8px;border-radius:var(--sv-r-sm);border:1px solid var(--sv-line);background:var(--sv-surface);color:var(--sv-ink);cursor:pointer}'
    +'.svmore .opt button[aria-pressed=true]{background:var(--sv-accent-2);border-color:var(--sv-accent);color:var(--sv-accent)}'
    +'.svmore h3{margin:14px 2px 8px;font-size:14px;color:var(--sv-muted)}.svmore h3:first-of-type{margin-top:0}.svmore a:focus-visible,.svmore button:focus-visible{outline:3px solid #7aa7ff;outline-offset:1px}.svmcx{display:none}'
    +'@media(min-width:701px){.svmore{display:grid;place-items:center}.svmore:not(.on){visibility:hidden}.svmore .sh{position:relative;left:auto;right:auto;bottom:auto;width:min(600px,92vw);max-height:90vh;border-radius:22px;padding:20px 24px 24px;transform:translateY(14px);opacity:0;transition:transform .18s,opacity .15s;box-sizing:border-box}.svmore.on .sh{opacity:1}.svgrab{display:none}.svmore h2{font-size:20px}.svmore .gr a:hover{background:var(--sv-accent-2)}.svmcx{display:block;position:absolute;top:14px;right:16px;width:44px;height:44px;border:0;border-radius:50%;background:var(--sv-bg);font:700 17px/1 inherit;cursor:pointer}}';
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  let sheet=null;
  const isOn=()=>!!(sheet&&sheet.classList.contains('on'));
  function close(){ if(sheet&&sheet.classList.contains('on')){ sheet.classList.remove('on'); dispatchEvent(new Event('svnav')); } }
  function act(k,href){ close(); if(onHome&&window.SVHOME&&SVHOME.go(k)!==false) return; location.href=href; }
  function open(){
    if(!sheet){ sheet=document.createElement('div'); sheet.className='svmore'; sheet.id='svmore'; sheet.setAttribute('role','dialog'); sheet.setAttribute('aria-label','เมนูเพิ่มเติม');
      document.body.appendChild(sheet); }
    const lite=document.documentElement.classList.contains('lite'), big=window.UIBig&&UIBig.on();
    sheet.innerHTML='<div class="bg"></div><div class="sh"><span class="svgrab" aria-hidden="true"></span><h2>เพิ่มเติม</h2><button type="button" class="svmcx" aria-label="ปิด">✕</button>'
      +MORE.map(g=>'<h3>'+g[0]+'</h3><div class="gr">'+g[1].map(m=>'<a href="'+m[1]+'" data-k="'+m[0]+'"><b>'+m[2]+'</b>'+m[3]+'<small>'+m[4]+'</small></a>').join('')+'</div>').join('')
      +'<div class="opt"><button type="button" id="svBig" aria-pressed="'+!!big+'">🔠 ตัวหนังสือใหญ่</button><button type="button" id="svLite" aria-pressed="'+lite+'">🪶 โหมดประหยัด</button></div></div>';
    sheet.querySelector('.bg').onclick=close; sheet.querySelector('.svmcx').onclick=close;
    sheet.querySelectorAll('.gr a').forEach(a=>a.onclick=e=>{ e.preventDefault(); act(a.dataset.k,a.getAttribute('href')); });
    sheet.querySelector('#svBig').onclick=e=>{ const v=window.UIBig?UIBig.toggle():false; e.currentTarget.setAttribute('aria-pressed',v); };
    sheet.querySelector('#svLite').onclick=e=>{ const v=!document.documentElement.classList.contains('lite'); document.documentElement.classList.toggle('lite',v); window.LITE=v; if(!v) window.LOWEND=false; try{ localStorage.setItem('lite',v?'1':'0'); }catch(x){} dispatchEvent(new Event('sv-lite')); e.currentTarget.setAttribute('aria-pressed',v); };
    dragClose(sheet.querySelector('.sh'),close);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ sheet.classList.add('on'); dispatchEvent(new Event('svnav')); }));
    window.track&&track('more-open'); }
  /* ปัดลงเพื่อปิด (ใช้ได้กับแผ่นสไลด์ทุกอัน) · เริ่มลากได้จากหัวแผ่น ~72px บนสุด ไม่ชนกับกราฟหรือปุ่มในเนื้อหา */
  function dragClose(el,onClose){ let y0=null, dy=0;
    el.addEventListener('pointerdown',e=>{ const r=el.getBoundingClientRect(); if(el.scrollTop>0||e.clientY-r.top>72||e.target.closest('button,a,input,select,textarea')) return; y0=e.clientY; dy=0; });   // จับได้เฉพาะแถบหัวแผ่น
    el.addEventListener('pointermove',e=>{ if(y0==null) return; dy=Math.max(0,e.clientY-y0); if(dy>4){ el.style.transition='none'; el.style.transform='translateY('+dy+'px)'; } });
    const end=()=>{ if(y0==null) return; y0=null; el.style.transition=''; el.style.transform=''; if(dy>80) onClose(); dy=0; };
    el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end); }
  function badge(k,n){ const a=document.querySelector('.btab a[data-k="'+k+'"] i'), t=n>0?(n>9?'9+':String(n)):''; if(a&&a.textContent!==t) a.textContent=t; }   // แตะ DOM เฉพาะตอนเลขเปลี่ยน
  function mount(){ const n=document.createElement('nav'); n.className='btab'; n.setAttribute('aria-label','เมนูหลัก');
    n.innerHTML=TABS.map(([k,h,e,t])=>'<a href="'+h+'" data-k="'+k+'"'+(k===cur?' class="on" aria-current="page"':'')+'><b>'+e+'</b>'+t+'<i></i></a>').join('');
    n.querySelectorAll('a').forEach(a=>a.onclick=e=>{ const k=a.dataset.k; if(k==='more'){ e.preventDefault(); isOn()?close():open(); return; }
      if(onHome&&window.SVHOME){ e.preventDefault(); act(k,a.getAttribute('href')); } });
    document.body.appendChild(n); document.querySelectorAll('.svmo').forEach(b=>b.onclick=open); }
  function active(k){ document.querySelectorAll('.btab a').forEach(a=>{ const on=a.dataset.k===(k||cur); if(a.classList.contains('on')===on) return; a.classList.toggle('on',on); if(on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); }); }
  if(!onHome) document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&isOn()) close(); });
  window.SVNAV={ open, close, isOn, badge, dragClose, active };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
})();
