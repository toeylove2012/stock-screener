/* ติดตั้งเป็นแอปบนมือถือ + แจ้งเตือน (ใช้ร่วมทุกหน้า) */
(function(){
  const H=document.head, add=(tag,attrs)=>{ const e=document.createElement(tag); Object.assign(e,attrs); H.appendChild(e); };
  add('link',{rel:'manifest',href:'manifest.webmanifest'}); add('link',{rel:'apple-touch-icon',href:'icons/apple-180.png'});
  add('meta',{name:'theme-color',content:'#5c4aa8'}); add('meta',{name:'apple-mobile-web-app-capable',content:'yes'}); add('meta',{name:'mobile-web-app-capable',content:'yes'});
  let deferred=null, reg=null;
  const PWA=window.PWA={
    standalone:()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,
    ios:()=>/iphone|ipad|ipod/i.test(navigator.userAgent),
    canInstall:()=>!!deferred,
    async install(){ if(deferred){ deferred.prompt(); const r=await deferred.userChoice; deferred=null; return r&&r.outcome==='accepted'?'ok':'no'; } return PWA.ios()?'ios':'none'; },
    notifySupported:()=>'Notification' in window&&'serviceWorker' in navigator,
    async notify(){ if(!PWA.notifySupported()) return 'unsupported'; const p=await Notification.requestPermission(); if(p!=='granted') return 'denied';
      reg=reg||await navigator.serviceWorker.ready; let bg=false;
      try{ if('periodicSync' in reg){ const st=await navigator.permissions.query({name:'periodic-background-sync'}); if(st.state==='granted'){ await reg.periodicSync.register('daily-check',{minInterval:12*3600*1000}); bg=true; } } }catch(e){}
      localStorage.setItem('notifyOn','1'); return bg?'bg':'open'; },
    notifyOn:()=>localStorage.getItem('notifyOn')==='1'&&'Notification' in window&&Notification.permission==='granted',
    /* ส่งรายการที่ต้องเฝ้า (แจ้งเตือนราคา/ชื่อหุ้นลูกบ้าน) ให้ตัวช่วยเบื้องหลัง เก็บในเครื่องเท่านั้น */
    async saveState(s){ try{ const c=await caches.open('sv-state'), old=await c.match('/__state'), o=old?await old.json():{}; await c.put('/__state',new Response(JSON.stringify(Object.assign(o,s)),{headers:{'content-type':'application/json'}})); }catch(e){} },
    async checkNow(){ try{ reg=reg||await navigator.serviceWorker.ready; reg.active&&reg.active.postMessage('check'); }catch(e){} },
  };
  addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); deferred=e; document.dispatchEvent(new Event('pwa-installable')); });
  if('serviceWorker' in navigator&&location.protocol!=='file:') addEventListener('load',()=>{ navigator.serviceWorker.register('sw.js').then(r=>{ reg=r; }).catch(()=>{}); });
})();
