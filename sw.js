/* ตัวช่วยของแอป (service worker)
   - เปิดเร็ว/เปิดได้แม้เน็ตหลุด: เก็บหน้าเว็บกับข้อมูลล่าสุดไว้ในเครื่อง
   - แจ้งเตือนเข้ามือถือ (เครื่องที่รองรับการเช็กเบื้องหลัง เช่น Android ที่ติดตั้งแอปแล้ว):
     ราคาถึงที่ตั้งเตือน / ลูกบ้านจะประกาศงบพรุ่งนี้ / วันนี้ลูกบ้านจ่ายปันผล  ข้อมูลอ่านจากเว็บเราเท่านั้น */
const CACHE='sv-v1', STATE='sv-state';
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['home.html','portfolio.html','index.html','cards.html','value.html','manifest.webmanifest']).catch(()=>{}))); });
self.addEventListener('activate',e=>{ e.waitUntil((async()=>{ const ks=await caches.keys(); await Promise.all(ks.filter(k=>k!==CACHE&&k!==STATE).map(k=>caches.delete(k))); await self.clients.claim(); })()); });
self.addEventListener('fetch',e=>{ const r=e.request, u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin) return;
  const fresh=/\.(json|html)$/.test(u.pathname)||u.pathname.endsWith('/')||r.mode==='navigate';
  if(fresh){ // ข้อมูล/หน้าเว็บ: เอาของใหม่จากเน็ตก่อน หลุดค่อยใช้ของที่เก็บไว้
    e.respondWith(fetch(r).then(res=>{ if(res.ok){ const c=res.clone(); caches.open(CACHE).then(x=>x.put(r,c)); } return res; }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('home.html'))));
  } else if(u.searchParams.has('v')){ // ไฟล์โค้ดที่มี ?v=<hash เนื้อไฟล์>: เนื้อไม่มีวันเปลี่ยน ใช้ของในเครื่องได้เลย · มีรุ่นใหม่ = เก็บรุ่นใหม่แล้วลบรุ่นเก่าของไฟล์เดียวกัน
    e.respondWith(caches.open(CACHE).then(async x=>{ const m=await x.match(r); if(m) return m;
      try{ const res=await fetch(r); if(res.ok){ const c=res.clone(); e.waitUntil((async()=>{ await x.put(r,c); for(const k of await x.keys()){ const q=new URL(k.url); if(q.pathname===u.pathname&&q.search!==u.search) await x.delete(k); } })().catch(()=>{})); } return res; }
      catch(err){ const old=await x.match(r,{ignoreSearch:true}); if(old) return old; throw err; } }));
  } else { // ไฟล์โปรแกรม/รูป: ใช้ของในเครื่องก่อน แล้วอัปเดตเบื้องหลัง
    e.respondWith(caches.match(r).then(m=>{ const net=fetch(r).then(res=>{ if(res.ok){ const c=res.clone(); caches.open(CACHE).then(x=>x.put(r,c)); } return res; }).catch(()=>m); return m||net; }));
  } });
async function getState(){ try{ const c=await caches.open(STATE), m=await c.match('/__state'); return m?await m.json():null; }catch(e){ return null; } }
async function putState(s){ const c=await caches.open(STATE); await c.put('/__state',new Response(JSON.stringify(s),{headers:{'content-type':'application/json'}})); }
const usDate=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date());
async function check(){
  const st=await getState(); if(!st) return; st.sent=st.sent||[];
  const base=self.registration.scope; let D,E;
  try{ D=await (await fetch(base+'data.json',{cache:'no-store'})).json(); }catch(e){ return; }
  try{ E=(await (await fetch(base+'events.json',{cache:'no-store'})).json()).ev||{}; }catch(e){ E={}; }
  const BY={}; (D.stocks||[]).forEach(d=>BY[d.t]=d); const today=usDate(), tm=new Date(Date.now()+864e5), tmr=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(tm), out=[];
  (st.alerts||[]).forEach(a=>{ const d=BY[a.t]; if(a.done||!d||d.px==null) return; if(a.op==='>'?d.px>=a.px:d.px<=a.px) out.push({id:'al:'+a.id,t:'🔔 '+a.t+' ถึงราคาที่ตั้งไว้แล้ว',b:'ตอนนี้ $'+d.px.toFixed(2)+' (ตั้งไว้ '+(a.op==='>'?'ขึ้นถึง':'ลงถึง')+' $'+(+a.px).toFixed(2)+')'}); });
  (st.held||[]).forEach(t=>{ const e=E[t]; if(!e) return; if(e.e===tmr) out.push({id:'e:'+t+e.e,t:'📢 พรุ่งนี้ '+t+' ประกาศงบ',b:'ลูกบ้านของคุณจะขึ้นเวทีประกาศผลประกอบการ ลุ้นไปด้วยกัน!'}); if(e.pay===today) out.push({id:'p:'+t+e.pay,t:'💌 '+t+' จ่ายปันผลวันนี้',b:'ลูกบ้านของคุณโอนปันผลให้แล้ว เปิดพอร์ตของฉันดูได้เลย'}); });
  for(const n of out){ if(st.sent.includes(n.id)) continue; await self.registration.showNotification(n.t,{body:n.b,icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:n.id,data:{url:base+'home.html#home'}}); st.sent.push(n.id); }
  st.sent=st.sent.slice(-200); await putState(st);
}
self.addEventListener('periodicsync',e=>{ if(e.tag==='daily-check') e.waitUntil(check()); });
self.addEventListener('message',e=>{ if(e.data==='check') e.waitUntil(check()); });
self.addEventListener('notificationclick',e=>{ e.notification.close(); const url=(e.notification.data&&e.notification.data.url)||self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window'}).then(ws=>{ const w=ws.find(x=>x.url.startsWith(self.registration.scope)); if(w){ w.focus(); return w.navigate(url); } return self.clients.openWindow(url); })); });
