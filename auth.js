/* ล็อกอินด้วย Google (Supabase) + เก็บหุ้นติดดาว/ความคืบหน้าขึ้นบัญชี ใช้ข้ามเครื่องได้
   ไม่ล็อกอินก็ใช้เว็บได้ตามปกติ (เก็บในเบราว์เซอร์เหมือนเดิม) */
(function(){
  const SB_URL='https://wccklznlpjrnrwlcmhoh.supabase.co', SB_KEY='sb_publishable_kD4CzODC9P6vCI1ehdIWWQ_AjBDHfar';
  const SYNC=['plans','views','wl','hqSeen2','lmSeen','trophy','quest','tour1','share','cityName','pred','friends','pfPct','coins','streak','quiz','school','decor','yard','unlk','coach','cups','leagueSave','dramaDay','onb','fcode','twDeco','rent','twOwn','wk','npOff'];
  const PRIV=['pf','pfHide','alerts'];   // พอร์ตจริง (จำนวนเงิน) เก็บแยกตาราง user_private ที่อ่านได้เฉพาะเจ้าของ เพื่อนอ่านไม่ได้            // คีย์ที่เก็บขึ้นบัญชี
  /* โหลด supabase.js (218 KB) เฉพาะเมื่อจำเป็น: มี session ในเครื่อง / กลับจาก Google (?code=) / ลิงก์เพื่อน (?friend=)
     / กดปุ่มเข้าสู่ระบบ / มีฟีเจอร์เรียก SBAPI · คนที่ไม่ได้ล็อกอินเปิดหน้าเว็บไม่ต้องโหลดเลย */
  const SB_TOKEN='sb-wccklznlpjrnrwlcmhoh-auth-token', SB_SRC='vendor/supabase.js';
  let sb=null, sbP=null, authRes=null; const AUTH0=new Promise(r=>authRes=r);
  const hasSess=()=>{ try{ return !!localStorage.getItem(SB_TOKEN); }catch(e){ return false; } };
  const js=src=>window.svLoad?svLoad(src):new Promise((res,rej)=>{ const e=document.createElement('script'); e.src=src; e.onload=res; e.onerror=rej; document.head.appendChild(e); });
  function loadSB(){ if(sbP) return sbP;
    sbP=(window.supabase&&window.supabase.createClient?Promise.resolve():js(SB_SRC)).then(()=>{
      if(!sb){ sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,detectSessionInUrl:true,flowType:'pkce'}}); window.SB=sb; sb.auth.onAuthStateChange(onAuth); setTimeout(authRes,5000); }
      return sb; }).catch(e=>{ sbP=null; throw e; });
    return sbP; }
  window.SBLOAD=loadSB;
  // ฟีเจอร์ที่ต้องเป็นตัวเรา (สติกเกอร์): ไม่มี session ในเครื่อง = ยังไม่ล็อกอิน ไม่ต้องโหลดไลบรารี · ฟีเจอร์อ่านบ้านเพื่อน: โหลดเมื่อถูกเรียก
  async function ready(needUser){ if(needUser&&!user&&!hasSess()) return false; try{ await loadSB(); if(needUser) await AUTH0; }catch(e){ return false; } return needUser?!!user:true; }
  const SAFE=v=>String(v==null?'':v).replace(/[<>"'`&]/g,'').trim().slice(0,40);
  const deLT=o=>{ try{ return JSON.parse(JSON.stringify(o).replace(/[<>]/g,'')); }catch(e){ return {}; } };
  window.SBAPI={
    // สติกเกอร์ฝากไว้ที่บ้านเพื่อน (ตาราง house_msgs: เขียนได้เฉพาะในนามตัวเอง อ่านได้เฉพาะผู้รับ/ผู้ส่ง)
    sticker: async (to,st)=>{ if(!await ready(true)) return 'login'; const m=user.user_metadata||{}; const { error }=await sb.from('house_msgs').insert({from_id:user.id,to_id:to,sticker:st,from_name:(m.full_name||m.name||'เพื่อน').split(' ')[0]}); return error?(/relation|does not exist|schema/i.test(error.message)?'notable':'err'):'ok'; },
    /* ข้อมูลจากบัญชีคนอื่น (ชื่อ/สติกเกอร์/ข้อมูลบ้านเพื่อน) ถูกนำไปต่อเป็น HTML หลายจุด → ล้างอักขระ HTML ที่นี่จุดเดียว กันฝังสคริปต์ (stored XSS) */
    stickers: async ()=>{ if(!await ready(true)) return []; const { data, error }=await sb.from('house_msgs').select('id,sticker,from_name,created_at').eq('to_id',user.id).order('created_at',{ascending:false}).limit(20); return error?[]:(data||[]).map(m=>({id:+m.id||0,sticker:SAFE(m.sticker).slice(0,8)||'💌',from_name:SAFE(m.from_name),created_at:m.created_at})); },
    // หาเพื่อนจากรหัส 6 ตัว (เห็นได้เฉพาะบ้านที่เปิดแชร์)
    byCode: async code=>{ if(!await ready()) return null; const C=String(code).toUpperCase().replace(/[^A-Z0-9]/g,''); if(C.length!==6) return null; const { data, error }=await sb.from('user_state').select('user_id,data').like('data->>fcode','%'+C+'%').limit(5); if(error||!data) return null; const r=data.find(x=>String((x.data||{}).fcode||'').replace(/"/g,'')===C); return r?{uid:r.user_id,name:SAFE((r.data||{}).name)||'เพื่อน'}:null; },
    friend: async uid=>{ if(!await ready()) return null; const { data, error }=await sb.from('user_state').select('data').eq('user_id',uid).maybeSingle(); if(error||!data||!data.data) return null; const o=deLT(data.data); let w=[]; try{ w=JSON.parse(o.wl||'[]'); }catch(e){} let pf=null; try{ pf=o.pfPct?JSON.parse(o.pfPct):null; }catch(e){} return {name:SAFE(o.name),w:new Set(w),pf,raw:o}; } };
  let user=null, pushT=0, privT=0, applying=false, privOK=true;
  const LS=window.localStorage, protoSet=Storage.prototype.setItem, rawSet=(k,v)=>protoSet.call(LS,k,v);
  const normShare=v=>v==null?v:String(v).replace(/"/g,'')==='1'?'1':'0';   // เก็บเป็น '1' ตรงๆ ให้กฎฐานข้อมูลอ่านออก (เดิมเป็น "1" มีเครื่องหมายคำพูด เพื่อนเลยเข้าบ้านไม่ได้)
  const readLocal=()=>{ const o={}; SYNC.forEach(k=>{ const v=LS.getItem(k); if(v!=null) o[k]=k==='share'?normShare(v):v; }); return o; };
  const arr=v=>{ try{ const a=JSON.parse(v||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } };
  // ทุกครั้งที่หน้าเว็บบันทึกคีย์ที่ต้องซิงก์ → ส่งขึ้นบัญชี (หน่วง 1.2 วิ รวมหลายครั้งเป็นครั้งเดียว)
  Storage.prototype.setItem=function(k,v){ protoSet.call(this,k,v); if(this===LS&&user&&!applying&&SYNC.includes(k)){ protoSet.call(LS,'sbDirty','1'); clearTimeout(pushT); pushT=setTimeout(push,1200); } if(this===LS&&user&&!applying&&privOK&&PRIV.includes(k)){ protoSet.call(LS,'sbDirtyP','1'); clearTimeout(privT); privT=setTimeout(pushPriv,1200); } };
  // ปิด/เปลี่ยนหน้าก่อนส่งขึ้นบัญชีทัน: ส่งทันที (ของที่ยังไม่ส่ง จะถูกเก็บไว้เป็นของใหม่กว่า ไม่โดนข้อมูลเก่าในบัญชีทับ)
  addEventListener('pagehide',()=>{ if(user){ if(LS.getItem('sbDirty')) push(); if(LS.getItem('sbDirtyP')) pushPriv(); } });
  const readPriv=()=>{ const o={}; PRIV.forEach(k=>{ const v=LS.getItem(k); if(v!=null) o[k]=v; }); return o; };
  function syncToast(){ if(document.getElementById('sbtoast')) return; const t=document.createElement('div'); t.id='sbtoast'; t.setAttribute('role','status');
  t.style.cssText='position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;background:var(--sv-ink);color:#fff;font-family:inherit;font-weight:700;font-size:14px;line-height:1.3;padding:11px 14px;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.3);display:flex;gap:10px;align-items:center;max-width:92vw;cursor:pointer';
  t.innerHTML='<span>🔄 พบข้อมูลอัปเดตจากบัญชี — แตะเพื่อรีเฟรช</span><button type="button" aria-label="ปิด" style="border:0;background:none;color:#aab;font-size:16px;cursor:pointer">✕</button>';
  t.onclick=e=>{ if(e.target.tagName==='BUTTON'){ t.remove(); return; } sessionStorage.setItem('sbReloaded','1'); sessionStorage.setItem('sbReloadAt',String(Date.now())); location.reload(); };
  sessionStorage.setItem('sbReloadAt',String(Date.now())); (document.body||document.documentElement).appendChild(t); }
async function pushPriv(){ if(!user||!privOK) return; const { error }=await sb.from('user_private').upsert({user_id:user.id,data:readPriv(),updated_at:new Date().toISOString()}); if(error){ privOK=false; console.warn('private sync',error.message); } else LS.removeItem('sbDirtyP'); }
  function mergePf(a,b){ let A,B; try{ A=JSON.parse(a||'null'); }catch(e){} try{ B=JSON.parse(b||'null'); }catch(e){} if(!A||!A.ports) return b; if(!B||!B.ports) return a;
    const P={}; [...A.ports,...B.ports].forEach(p=>{ const q=P[p.id]||(P[p.id]=Object.assign({},p,{lots:[]})); const ids=new Set(q.lots.map(l=>l.id)); p.lots.forEach(l=>{ if(!ids.has(l.id)) q.lots.push(l); }); }); const wal=[], wi=new Set(); [...(A.wal||[]),...(B.wal||[])].forEach(m=>{ if(m&&!wi.has(m.id)){ wi.add(m.id); wal.push(m); } }); return JSON.stringify(Object.assign({ports:Object.values(P),cur:A.cur},wal.length?{wal}:{})); }
  async function pullPriv(first){ const { data, error }=await sb.from('user_private').select('data').eq('user_id',user.id).maybeSingle(); if(error){ privOK=false; console.warn('private sync',error.message); return false; }
    const remote=(data&&data.data)||{}, local=readPriv(), dirtyP=!!LS.getItem('sbDirtyP'), m=dirtyP?Object.assign({},remote,local):Object.assign({},local,remote); if(first&&local.pf&&remote.pf) m.pf=mergePf(remote.pf,local.pf);
    let ch=false; applying=true; PRIV.forEach(k=>{ if(m[k]!=null&&m[k]!==LS.getItem(k)){ rawSet(k,m[k]); ch=true; } }); applying=false;
    if(dirtyP||JSON.stringify(remote)!==JSON.stringify(m)) await pushPriv(); return ch; }
  async function push(){ if(!user) return; const m=user.user_metadata||{}, data=Object.assign(readLocal(),{name:(m.full_name||m.name||'').split(' ')[0]||'เพื่อน'}); const { error }=await sb.from('user_state').upsert({user_id:user.id,data,updated_at:new Date().toISOString()}); if(error) console.warn('sync',error.message); else LS.removeItem('sbDirty'); }
  async function pull(){
    const { data, error }=await sb.from('user_state').select('data').eq('user_id',user.id).maybeSingle();
    if(error){ console.warn('sync',error.message); toast('⚠️ ซิงก์ไม่สำเร็จ ใช้ข้อมูลในเครื่องไปก่อน'); return; }
    const remote=Object.assign({},(data&&data.data)||{}), local=readLocal(), first=!LS.getItem('sbMerged:'+user.id); const rawShare=remote.share; if(remote.share!=null) remote.share=normShare(remote.share);
    const dirty=!!LS.getItem('sbDirty');   // มีของที่แก้ในเครื่องแต่ยังไม่ได้ส่งขึ้นบัญชี → ของในเครื่องใหม่กว่า
    let merged=dirty?Object.assign({},remote,local):Object.assign({},local,remote); if(local.pfPct!=null) merged.pfPct=local.pfPct;   // ค่านี้คำนวณจากพอร์ตในเครื่องเสมอ ไม่ดึงทับ
    if(first){ // เครื่องนี้ล็อกอินครั้งแรก: รวมดาวในเครื่องกับในบัญชีเข้าด้วยกัน ไม่ทิ้งของใคร
      SYNC.forEach(k=>{ if(k==='trophy'||k==='coins'||k==='cups'){ const m=Math.max(+remote[k]||0,+local[k]||0); if(m) merged[k]=String(m); return; }
        if(['quest','tour1','share','cityName','pred','pfPct','streak','quiz','leagueSave','dramaDay','onb','twDeco','rent','twOwn','wk','npOff'].includes(k)||(k==='school'&&remote[k])) return; if(k==='friends'){ const m={}; [...arr(remote[k]),...arr(local[k])].forEach(f=>m[f.uid]=f); const u=Object.values(m); if(u.length) merged[k]=JSON.stringify(u); return; } const u=[...new Set([...arr(remote[k]),...arr(local[k])])]; if(u.length) merged[k]=JSON.stringify(u); });
      rawSet('sbMerged:'+user.id,'1'); }
    let changed=await pullPriv(first); applying=true; SYNC.forEach(k=>{ if(merged[k]!=null&&merged[k]!==LS.getItem(k)&&!(k==='share'&&normShare(LS.getItem(k))===merged[k])){ rawSet(k,merged[k]); changed=true; } }); applying=false;
    if(dirty||first||JSON.stringify(remote)!==JSON.stringify(merged)||rawShare!==remote.share) await push();
    // มีข้อมูลใหม่จากบัญชี: แสดงปุ่มให้แตะรีเฟรช (เตือนไม่เกิน 1 ครั้งต่อ 2 นาที)
    const last=+sessionStorage.getItem('sbReloadAt')||0;
    if(changed&&!back&&Date.now()-last>120000) syncToast();   // ไม่รีเฟรชเอง (เคยทำหน้ากระพริบ/ค้าง) ให้ผู้ใช้แตะเองเมื่อพร้อม
  }
  function toast(t){ const e=document.createElement('div'); e.textContent=t; e.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;background:var(--sv-ink);color:#fff;font:700 13px system-ui,sans-serif;padding:8px 14px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.25)'; document.body.appendChild(e); setTimeout(()=>e.remove(),3200); }
  // ปุ่มล็อกอิน
  const btn=document.createElement('button'); btn.type='button'; btn.id='authBtn';
  btn.style.cssText='font:inherit;font-size:12px;font-weight:700;border:0;cursor:pointer;padding:6px 12px 6px 8px;border-radius:999px;background:#fff;color:var(--sv-ink);box-shadow:0 2px 10px rgba(20,30,60,.15);display:inline-flex;align-items:center;gap:6px;white-space:nowrap';
  const G='<svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.5c-.5-1.4-.8-2.9-.8-4.5s.3-3.1.8-4.5l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
  function render(){ if(user){ const m=user.user_metadata||{}, pic=m.avatar_url||m.picture, nm=(m.full_name||m.name||user.email||'').split(' ')[0];
      btn.innerHTML=(pic?'<img src="'+pic+'" alt="" referrerpolicy="no-referrer" style="width:20px;height:20px;border-radius:50%">':'👤')+'<span>'+nm.replace(/[<>&]/g,'')+'</span>'; btn.title='ล็อกอินอยู่ · กดเพื่อออกจากระบบ'; }
    else { btn.innerHTML=G+'<span>เข้าสู่ระบบ</span>'; btn.title='เข้าสู่ระบบด้วย Google เพื่อเก็บหุ้นติดดาวข้ามเครื่อง'; } }
  btn.onclick=()=>{ if(user){ if(confirmOut()) logout(); return; } login(); };
  /* ---------- เข้าสู่ระบบ: ทุกปุ่มในเว็บเรียก SBLOGIN() ตัวเดียวกัน แตะครั้งเดียวจบ ----------
     แตะ → ม่าน "กำลังพาไปหน้า Google" ทันที → กลับมา → ม่าน "กำลังเข้าสู่ระบบ" ค้างไว้จนดึงข้อมูลเสร็จ → กลับหน้าเดิมพร้อมข้อมูลครบ (ไม่ต้องกดรีเฟรชเอง) */
  const RET='sbRet', DONE='sbDone', ss=(k,v)=>{ try{ if(v===undefined) return sessionStorage.getItem(k); v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v); }catch(e){} return null; };
  let going=false;
  function veil(html,btns){ let v=document.getElementById('sbveil'); if(!v){ v=document.createElement('div'); v.id='sbveil'; v.setAttribute('role','alertdialog'); v.setAttribute('aria-live','assertive');
      v.style.cssText='position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(20,24,56,.72);font-family:inherit'; (document.body||document.documentElement).appendChild(v); }
    v.innerHTML='<style>@keyframes sbsp{to{transform:rotate(360deg)}}#sbveil .sp{width:34px;height:34px;margin:0 auto 12px;border-radius:50%;border:4px solid #dfe3ff;border-top-color:#4f46e5;animation:sbsp .8s linear infinite}#sbveil button{font:inherit;font-size:15px;font-weight:700;min-height:46px;border-radius:12px;border:0;cursor:pointer;width:100%;margin-top:8px;background:#eef0ff;color:#23284f}#sbveil button.p{background:#4f46e5;color:#fff}</style>'
      +'<div style="background:#fff;color:#1d2240;border-radius:18px;padding:22px 20px;width:min(330px,100%);box-sizing:border-box;text-align:center;font-size:15px;line-height:1.55">'+html+'</div>';
    const box=v.lastElementChild; (btns||[]).forEach(([t,f,p])=>{ const b=document.createElement('button'); b.type='button'; b.textContent=t; if(p) b.className='p'; b.onclick=f; box.appendChild(b); }); return v; }
  const unveil=()=>{ const v=document.getElementById('sbveil'); if(v) v.remove(); };
  const SPIN='<div class="sp"></div>', fail=t=>veil('<b style="font-size:17px">เข้าสู่ระบบไม่สำเร็จ</b><br>'+t,[['ลองอีกครั้ง',()=>{ unveil(); login(); },1],['ปิด',unveil]]);
  /* เบราว์เซอร์ในแอปแชต (Messenger/LINE/Facebook/IG): Google ไม่ยอมให้ล็อกอิน ต้องเปิดใน Chrome/Safari */
  const INAPP=/FBAN|FBAV|FB_IAB|Messenger|Instagram|\bLine\/|TikTok|musical_ly|Twitter/i.test(navigator.userAgent), AND=/Android/i.test(navigator.userAgent);
  function inApp(){ const url=location.href, copy=async e=>{ try{ await navigator.clipboard.writeText(url); e.target.textContent='คัดลอกแล้ว ไปวางใน '+(AND?'Chrome':'Safari'); }catch(x){ prompt('คัดลอกลิงก์นี้',url); } };
    const B=[]; if(AND) B.push(['เปิดใน Chrome',()=>{ location.href='intent://'+location.host+location.pathname+location.search+'#Intent;scheme=https;package=com.android.chrome;end'; },1]); B.push(['คัดลอกลิงก์',copy,!AND],['ปิด',unveil]);
    veil('<b style="font-size:17px">เปิดใน '+(AND?'Chrome':'Safari')+' ก่อนนะ</b><br>Google ไม่ให้เข้าสู่ระบบจากหน้าเว็บในแอปแชต',B); }
  async function login(){ if(going||user) return; if(INAPP){ inApp(); return; } going=true; veil(SPIN+'<b>กำลังพาไปหน้า Google…</b>');
    try{ await loadSB(); if(hasSess()) await AUTH0;   // มี session ค้างในเครื่องที่ยังตรวจไม่เสร็จ: รอผลก่อน ไม่พาไปล็อกอินซ้ำ
      if(user){ going=false; unveil(); toast('✅ เข้าสู่ระบบอยู่แล้ว'); return; }
      ss(RET,location.pathname+location.search+location.hash);
      const { error }=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}}); if(error) throw error;
      setTimeout(()=>{ if(going&&document.getElementById('sbveil')){ going=false; fail('หน้า Google ไม่เปิด ลองเช็กอินเทอร์เน็ตแล้วแตะอีกครั้ง'); } },15000);
    }catch(e){ console.warn('login',e&&e.message); going=false; fail('เชื่อมต่อระบบไม่ได้ ลองเช็กอินเทอร์เน็ต'); } }
  async function logout(){ try{ await loadSB(); await sb.auth.signOut(); }catch(e){} user=null; window.SB_USER=null; render(); toast('ออกจากระบบแล้ว (หุ้นติดดาวในเครื่องนี้ยังอยู่)'); dispatchEvent(new Event('sv-auth')); }
  window.SBLOGIN=login; window.SBLOGOUT=logout;
  addEventListener('pageshow',e=>{ if(e.persisted){ going=false; unveil(); } });   // กดย้อนกลับจากหน้า Google: เอาม่านออก
  /* ขากลับจาก Google */
  const Q=new URLSearchParams(location.search), HASHERR=/(^|[#&])error=/.test(location.hash), back=Q.has('code')||Q.has('error')||HASHERR;
  const home=()=>{ const r=ss(RET); ss(RET,null); return r&&r[0]==='/'&&r[1]!=='/'?r:location.pathname; };
  function finish(){ if(!back||finish.done) return; finish.done=true; const to=home(), nm=((user.user_metadata||{}).full_name||(user.user_metadata||{}).name||'').split(' ')[0];
    ss(DONE,nm||'1'); ss('sbReloaded','1'); ss('sbReloadAt',String(Date.now())); const u=new URL(to,location.origin);
    if(u.pathname===location.pathname){ history.replaceState(null,'',u.pathname+u.search+u.hash); location.reload(); } else location.replace(u.href); }
  if(back){ const clean=()=>{ const u=new URL(home(),location.origin); if(u.pathname===location.pathname) history.replaceState(null,'',u.pathname+u.search+u.hash); else location.replace(u.href); };
    if(!Q.has('code')){ clean(); setTimeout(()=>toast('ยกเลิกการเข้าสู่ระบบแล้ว'),300); }
    else { veil(SPIN+'<b>กำลังเข้าสู่ระบบ…</b><br>กำลังดึงพอร์ตและหุ้นติดดาวของคุณ'); setTimeout(()=>{ if(finish.done) return; if(user){ finish(); return; } clean(); fail('ใช้เวลานานเกินไป แตะลองใหม่ได้เลย'); },15000); } }
  { const d=ss(DONE); if(d&&!back){ ss(DONE,null); setTimeout(()=>toast('✅ เข้าสู่ระบบแล้ว'+(d!=='1'?' สวัสดี '+d:'')),900); } }
  function confirmOut(){ return btn.dataset.sure==='1' ? true : (btn.dataset.sure='1', btn.innerHTML='<span>กดอีกครั้งเพื่อออก</span>', setTimeout(()=>{ btn.dataset.sure=''; render(); },2500), false); }
  function mount(){ const slot=document.querySelector('.links')||document.querySelector('header .nav')||document.querySelector('a.back')?.parentNode; if(slot) slot.appendChild(btn); else { btn.style.position='fixed'; btn.style.right='12px'; btn.style.top='12px'; btn.style.zIndex='60'; document.body.appendChild(btn); } render(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
  function onAuth(ev,s){ const nu=s&&s.user||null, was=user; user=nu; window.SB_USER=nu; if(nu) rawSet('twOwn','1'); render(); authRes(); dispatchEvent(new Event('sv-auth'));
    if(nu&&(!was||was.id!==nu.id)){ sessionStorage.removeItem('sbReloaded'); setTimeout(()=>pull().catch(e=>console.warn('sync',e&&e.message)).then(finish),0); } }   // setTimeout: ห้ามเรียก supabase ซ้อนใน callback นี้ (ล็อกค้าง)
  if(hasSess()||/[?&](code|friend)=/.test(location.search)) loadSB().catch(e=>console.warn('auth',e.message));
})();
