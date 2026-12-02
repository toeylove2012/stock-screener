/* แท็บด้านล่างบนมือถือ ใช้ร่วมกับหน้าตาราง / โหมดการ์ด / บัญชีบ้าน (หน้าเมืองมีแท็บของตัวเองอยู่แล้ว) */
(function(){
  const here=location.pathname.split('/').pop()||'index.html';
  const T=[['home.html','🏙️','เมือง'],['home.html#home','🏡','บ้านของฉัน'],['portfolio.html','📒','บัญชีบ้าน'],['./','📊','ตาราง'],['cards.html','🎴','การ์ด']];
  const cur=here==='portfolio.html'?2:here==='cards.html'?4:(here==='index.html'||here==='')?3:-1;
  const css='.btab{display:none}@media (max-width:700px){'
    +'.btab{position:fixed;left:0;right:0;bottom:0;z-index:90;display:flex;justify-content:space-around;gap:2px;padding:5px 6px calc(5px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);border-radius:18px 18px 0 0;box-shadow:0 -6px 20px rgba(20,30,60,.15);font-family:inherit}'
    +'.btab a{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:10.5px;font-weight:700;padding:5px 2px;border-radius:12px;text-decoration:none;color:#1d2230;transition:transform .12s}.btab a:active{transform:scale(.94)}'
    +'.btab a b{font-size:21px;line-height:1.1;font-weight:400}.btab a.on{background:#1d2230;color:#fff}body.th-on .btab a.on{background:var(--th1)}'
    +'body{padding-bottom:calc(72px + env(safe-area-inset-bottom))!important}'
    +'header.top .nav>a.nv,.glass.top>span,header .links>a{display:none!important}'   // ลิงก์บนหัวหน้า ซ้ำกับแท็บ ซ่อนบนมือถือ
    +'}';
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  const mount=()=>{ const n=document.createElement('nav'); n.className='btab'; n.setAttribute('aria-label','ไปหน้าอื่น');
    n.innerHTML=T.map(([h,e,t],i)=>'<a href="'+h+'"'+(i===cur?' class="on" aria-current="page"':'')+'><b>'+e+'</b>'+t+'</a>').join(''); document.body.appendChild(n); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
})();
