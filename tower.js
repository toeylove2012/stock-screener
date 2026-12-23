/* tower.js — 🏢 ตึกของฉัน (มุมผ่าครึ่งตึก สีสดใส)
   หุ้นที่ถือจริง = ลูกบ้าน มีห้องของตัวเอง (ประเภทห้องตามกลุ่มธุรกิจ, บรรยากาศตามราคาวันนี้)
   ตัวละครเดินในห้อง ออกมากดลิฟต์ ขึ้นลงไปหาเพื่อน คุยกัน ทำกิจกรรมตามเวลาจริง
   ล็อบบี้ = หุ้นที่ติดดาว (แขกรอเข้าพัก) · ขยับทุกอย่างด้วย transform (ลื่นบนมือถือรุ่นเล็ก) · หยุดเองเมื่อออกจากหน้านี้/สลับแท็บ */
(function(){
const SEC={
  'เทคโนโลยี':{r:'แล็บเทค',w:'#d4ecff',f:'#8ec0f0',p:['💻','🖥️','🤖'],a:'#3d8bff'},
  'การเงิน':{r:'ห้องนิรภัย',w:'#fff3c4',f:'#e9c46a',p:['💰','🏦','📈'],a:'#e0a100'},
  'เฮลท์แคร์':{r:'คลินิก',w:'#dcfbef',f:'#8fdcbc',p:['🩺','💊','🧪'],a:'#16a37a'},
  'อุตสาหกรรม':{r:'โรงช่าง',w:'#ffe3cc',f:'#f0a96b',p:['🔧','⚙️','🏗️'],a:'#e8742c'},
  'สินค้าฟุ่มเฟือย':{r:'ร้านเท่',w:'#ffe0f0',f:'#f3a3c8',p:['🛍️','👟','🎧'],a:'#e0468a'},
  'สินค้าจำเป็น':{r:'ครัว',w:'#fff1dc',f:'#f3c58b',p:['🍞','🥛','🛒'],a:'#d98a1f'},
  'อสังหาริมทรัพย์':{r:'ออฟฟิศนายหน้า',w:'#ece3ff',f:'#bba3f0',p:['🏠','🔑','🪴'],a:'#7b55e0'},
  'สาธารณูปโภค':{r:'ห้องไฟฟ้า',w:'#e6f7ff',f:'#9fd3ea',p:['💡','🔌','🚰'],a:'#1f98c9'},
  'วัสดุ':{r:'ห้องแร่',w:'#efe8dc',f:'#c9b28c',p:['⛏️','🧱','💎'],a:'#9b7b45'},
  'สื่อสาร':{r:'สตูดิโอ',w:'#ffe6e3',f:'#f2a59b',p:['🎙️','📡','🎬'],a:'#e0533f'},
  'พลังงาน':{r:'ห้องเครื่องปั่นไฟ',w:'#fff0d6',f:'#f5b85c',p:['🛢️','⚡','🔋'],a:'#e07b00'}};
const DEF={r:'ห้องพัก',w:'#fff0dd',f:'#e8c595',p:['🪴','📚','☕'],a:'#ff9f43'};
const SKY={morning:['#ffe0b2','#a5dcff'],day:['#79c7ff','#d2f0ff'],evening:['#ff9e70','#ffd59a'],night:['#4a5bb0','#8f9be0']};
const phase=()=>{ const h=new Date().getHours(); return h<6?'night':h<11?'morning':h<17?'day':h<20?'evening':'night'; };
const mktOpen=()=>{ const n=new Date(), h=n.getHours()+n.getMinutes()/60, w=n.getDay(); return (h>=21.5&&w>=1&&w<=5)||(h<4&&w>=2&&w<=6); };   // ตลาดสหรัฐฯ ตามเวลาไทย (โดยประมาณ)
const pick=a=>a[Math.floor(Math.random()*a.length)], rnd=(a,b)=>a+Math.random()*(b-a);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pct=v=>v==null||!isFinite(v)?'':(v>=0?'+':'')+(+v).toFixed(2)+'%';
const ACT={morning:['☕ ชงกาแฟ','🥐 มื้อเช้า','🧘 ยืดเส้น'],day:['📊 ดูกราฟ','📞 ประชุม','📝 จดโน้ต'],evening:['🎮 เล่นเกม','📺 ดูซีรีส์','🍜 หาอะไรกิน'],night:['💤','💤','🌙 นอนไม่หลับ']};
const TALK={up:[['วันนี้เขียวสวยเลย 🎉','ฉลองกันไหม 🍰'],['ขึ้นแรงมาก 🚀','อย่าเพิ่งลอยนะ 😆']],dn:[['แดงอีกแล้ว 😢','เดี๋ยวก็ฟื้น 🤝'],['ใจไม่ดีเลย 😵','กอดหน่อย 🫂']],
  any:[['กาแฟไหม ☕','เอาสักแก้ว 😋'],['ข่าวเช้านี้เห็นยัง 📰','เห็นแล้ว ตื่นเต้น 👀'],['ลิฟต์ช้าจัง 😅','ตึกเราดังนะ 😂'],['ห้องเธอสวยนะ ✨','ขอบใจ แต่งเองเลย 🪴']]};

/* บทพูดตามนิสัยหุ้น (towertalk.js) · ไม่มีไฟล์ = ใช้บทสั้นในไฟล์นี้ */
function line(d,cat,o){ const TT=window.TOWER_TALK, ty=TT&&window.towerType?towerType(d):null, P=ty&&TT[ty]&&TT[ty][cat];
  if(!P||!P.length) return null; return pick(P).replace(/\{t\}/g,d.t).replace(/\{o\}/g,o?o.t:'เพื่อน'); }
let T=null, GEN=0;
const alive=g=>T&&g===GEN&&T.root.isConnected&&!document.hidden&&T.root.getClientRects().length>0;

function css(){ if(document.getElementById('twcss')) return; const s=document.createElement('style'); s.id='twcss'; s.textContent=`
html.tower-on #world{display:none}html.tower-on #foot{display:none!important}
.tw-wrap{position:fixed;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y;z-index:1;padding:150px 0 110px;box-sizing:border-box}
.tw-cloud{position:absolute;font-size:46px;opacity:.85;pointer-events:none}
.tw-bld{position:relative;margin:0 auto;width:min(94vw,720px);background:#fff;border-radius:18px 18px 6px 6px;box-shadow:0 10px 30px rgba(20,40,80,.25),0 0 0 5px #fff}
.tw-roof{position:relative;height:74px;background:linear-gradient(#ff8fa3,#ff6b8b);border-radius:18px 18px 0 0;display:flex;align-items:center;justify-content:center;color:#fff;font:800 17px/1.2 system-ui,sans-serif;text-shadow:0 2px 0 rgba(0,0,0,.15)}
.tw-roof small{display:block;font-weight:600;font-size:11.5px;opacity:.9}.tw-roof .tw-flag{position:absolute;right:18px;top:-22px;font-size:26px}
.tw-fl{position:relative;display:flex;height:var(--fh);border-top:6px solid #fff}
.tw-rm{position:relative;flex:1 1 0;min-width:0;overflow:hidden;background:linear-gradient(var(--w),#fff 160%);cursor:pointer}
.tw-rm:before{content:'';position:absolute;left:0;right:0;bottom:0;height:16px;background:var(--f);box-shadow:inset 0 3px 0 rgba(0,0,0,.08)}
.tw-win{position:absolute;top:14px;left:12px;width:46px;height:40px;border:4px solid #fff;border-radius:8px;background:linear-gradient(var(--s1),var(--s2));box-shadow:0 2px 0 rgba(0,0,0,.08)}
.tw-rm.r .tw-win{left:auto;right:12px}
.tw-pr{position:absolute;bottom:12px;font-size:24px;line-height:1;pointer-events:none}
.tw-lamp{position:absolute;top:0;width:2px;height:16px;background:#999}.tw-lamp:after{content:'';position:absolute;left:-9px;top:14px;width:20px;height:10px;border-radius:10px 10px 3px 3px;background:var(--a)}
.tw-tag{position:absolute;top:8px;left:50%;transform:translateX(-50%);background:#fff;border-radius:999px;padding:2px 9px;font:800 11.5px/1.5 system-ui,sans-serif;color:#26324a;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.15)}
.tw-tag i{font-style:normal;margin-left:4px}.tw-tag .u{color:#10a36b}.tw-tag .d{color:#e5484d}
.tw-tag small{display:block;font-weight:600;font-size:10px;color:#6a7690;text-align:center;line-height:1.2}
.tw-rm.up{box-shadow:inset 0 0 40px rgba(255,214,90,.55)}.tw-rm.dn{filter:saturate(.75) brightness(.93)}
.tw-rm.dn .tw-win{background:linear-gradient(#8b98b5,#b9c3d6)}
.tw-rm.tw-empty{background:repeating-linear-gradient(45deg,#eef3fb 0 12px,#e3eaf6 12px 24px);cursor:default}
.tw-rm.tw-empty .tw-tag{color:#8a96ad;white-space:normal;text-align:center;max-width:88%}
.tw-sh{position:relative;width:var(--sh);flex:none;background:linear-gradient(90deg,#d9dfeb,#eef2f8 50%,#d9dfeb)}
.tw-sh:before{content:'';position:absolute;left:50%;top:0;bottom:0;width:2px;background:#c5ccda}
.tw-door{position:absolute;bottom:0;left:6px;right:6px;height:62px;border:3px solid #b8c1d3;border-bottom:0;border-radius:6px 6px 0 0;background:rgba(255,255,255,.35)}
.tw-lob{height:var(--lh);border-top:6px solid #fff;position:relative;background:linear-gradient(#fff6e8,#ffe9c9);overflow:hidden}
.tw-lob:before{content:'';position:absolute;left:0;right:0;bottom:0;height:20px;background:repeating-linear-gradient(90deg,#f1cf9c 0 30px,#e9c189 30px 60px)}
.tw-lob .tw-tag{top:10px}.tw-sofa{position:absolute;bottom:16px;height:26px;width:120px;border-radius:12px 12px 4px 4px;background:#ff9fb2;box-shadow:inset 0 -6px 0 rgba(0,0,0,.08)}
.tw-ent{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:84px;height:76px;border:5px solid #fff;border-bottom:0;border-radius:40px 40px 0 0;background:linear-gradient(#bfe6ff,#e9f6ff)}
.tw-car{position:absolute;top:0;width:calc(var(--sh) - 10px);height:66px;border-radius:7px;background:#ffd166;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.2);transition:transform var(--ld,.9s) cubic-bezier(.45,.05,.35,1);will-change:transform;z-index:3}
.tw-car:after{content:'';position:absolute;left:50%;top:6px;bottom:6px;width:2px;background:rgba(0,0,0,.15)}
.tw-car.busy{background:#ffb347}
.tw-ch{position:absolute;left:0;top:0;width:var(--cw);z-index:4;transition:transform var(--wd,1s) linear,opacity .3s;will-change:transform;cursor:pointer}
.tw-ch svg{width:100%;height:auto;display:block;transform-origin:50% 100%}
.tw-ch.flip svg{transform:scaleX(-1)}
.tw-ch.walk svg{animation:twbob .38s ease-in-out infinite alternate}
.tw-ch.flip.walk svg{animation-name:twbobf}
@keyframes twbob{from{transform:translateY(0)}to{transform:translateY(-4px)}}@keyframes twbobf{from{transform:scaleX(-1) translateY(0)}to{transform:scaleX(-1) translateY(-4px)}}
.tw-ch.gone{opacity:0;pointer-events:none}
.tw-bb{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);margin-bottom:2px;background:#fff;border-radius:12px;padding:3px 8px;font:700 11.5px/1.35 system-ui,sans-serif;color:#26324a;white-space:normal;width:max-content;max-width:min(170px,52vw);text-align:center;z-index:5;box-shadow:0 2px 6px rgba(0,0,0,.18);animation:twpop .25s ease-out}
.tw-bb:after{content:'';position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:#fff}
@keyframes twpop{from{transform:translateX(-50%) scale(.6);opacity:0}}
.tw-ch.flip .tw-bb{transform:translateX(-50%)}
.tw-help{margin:14px auto 0;width:min(94vw,720px);text-align:center;font:600 12px/1.5 system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}
@media (prefers-reduced-motion:reduce){.tw-ch,.tw-car{transition-duration:.01s!important}.tw-ch.walk svg{animation:none}}
`; document.head.appendChild(s); }

function roomHTML(d,side){
  if(!d) return '<div class="tw-rm tw-empty '+side+'"><div class="tw-tag">ห้องว่าง<small>ซื้อหุ้นเพื่อเปิดห้องใหม่</small></div></div>';
  const S=SEC[d.sec]||DEF, c=d.chg, mood=c>=2?' up':c<=-2?' dn':'';
  const props=S.p.map((e,i)=>'<span class="tw-pr" style="left:'+(side==='r'?14+i*27:'auto')+'px;'+(side==='r'?'':'right:'+(14+i*27)+'px')+'">'+e+'</span>').join('');
  return '<div class="tw-rm '+side+mood+'" data-t="'+esc(d.t)+'" style="--w:'+S.w+';--f:'+S.f+';--a:'+S.a+'"><div class="tw-win"></div><div class="tw-lamp" style="left:'+(side==='r'?'38%':'62%')+'"></div>'
    +'<div class="tw-tag">'+esc(d.t)+'<i class="'+(c>=0?'u':'d')+'">'+pct(c)+'</i><small>'+esc(S.r)+(c>=2?' · 🎉':c<=-2?' · 💧':'')+'</small></div>'+props+'</div>'; }

/* วาดตึก · list = หุ้นที่ถือ (เรียงแล้ว) · guests = หุ้นที่ติดดาวแต่ยังไม่ได้ถือ · ctx.open(d) เปิดการ์ดหุ้น */
function render(box,list,guests,ctx){
  css(); GEN++; const g=GEN; document.documentElement.classList.add('tower-on');
  const mob=innerWidth<600, FH=mob?150:178, SH=mob?50:64, LH=mob?150:178, CW=mob?54:64, ph=phase(), sk=SKY[ph];
  const rooms=list.slice(); if(rooms.length%2||!rooms.length) rooms.push(null); if(!list.length) rooms.push(null);
  const F=rooms.length/2, name=ctx&&ctx.owner?ctx.owner:'ฉัน';
  let h='<div class="tw-wrap" style="--fh:'+FH+'px;--sh:'+SH+'px;--lh:'+LH+'px;--cw:'+CW+'px;--s1:'+sk[0]+';--s2:'+sk[1]+';background:linear-gradient('+sk[0]+','+sk[1]+')">'
    +'<span class="tw-cloud" style="top:150px;left:4%">☁️</span><span class="tw-cloud" style="top:420px;right:3%">☁️</span>'+(ph==='night'?'<span class="tw-cloud" style="top:120px;right:12%;font-size:34px">🌙</span>':'')
    +'<div class="tw-bld"><div class="tw-roof"><span class="tw-flag">🚩</span><div>🏢 ตึกของ'+esc(name)+'<small>ลูกบ้าน '+list.length+' ตัว · '+(mktOpen()?'🔔 ตลาดเปิดอยู่':'ตลาดปิด')+'</small></div></div>';
  for(let i=0;i<F;i++){ const L=rooms[i*2], R=rooms[i*2+1];
    h+='<div class="tw-fl">'+roomHTML(L,'l')+'<div class="tw-sh"><div class="tw-door"></div></div>'+roomHTML(R,'r')+'</div>'; }
  h+='<div class="tw-lob"><div class="tw-tag">🛎️ ล็อบบี้<small>'+(guests.length?'หุ้นที่ติดดาว · แขกรอเข้าพัก':'ติดดาวหุ้นไว้ แล้วจะมีแขกมารอที่นี่')+'</small></div><div class="tw-sofa" style="left:6%"></div><div class="tw-sofa" style="right:6%"></div><div class="tw-ent"></div></div>'
    +'<div class="tw-car" style="left:calc(50% - var(--sh)/2 + 5px)"></div></div><div class="tw-help">แตะห้องหรือตัวละครเพื่อดูหุ้น · ตัวละครเดินไปหาเพื่อนเองได้</div></div>';
  box.innerHTML=h;
  const root=box.querySelector('.tw-wrap'), bld=root.querySelector('.tw-bld'), car=bld.querySelector('.tw-car');
  ['pointerdown','touchstart','wheel','mousedown'].forEach(ev=>root.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
  const BW=bld.clientWidth, RW=(BW-SH)/2, top0=74+6;
  const flY=i=>top0+i*(FH+6)+FH-16, lobY=top0+F*(FH+6)+LH-20;   // เส้นพื้นของแต่ละชั้น
  T={root,bld,car,FH,SH,CW,BW,RW,F,flY,lobY,chars:[],lift:Promise.resolve(),carFl:F,ctx};
  carTo(F,true);
  const open=d=>{ if(ctx&&ctx.open&&d) ctx.open(d); };
  bld.querySelectorAll('.tw-rm[data-t]').forEach(el=>el.addEventListener('click',()=>open(list.find(d=>d.t===el.dataset.t))));
  const mk=(d,fl,side,guest)=>{ const el=document.createElement('div'); el.className='tw-ch'; el.innerHTML=typeof charSVG==='function'?charSVG(d):'🙂'; el.setAttribute('role','button'); el.setAttribute('aria-label',d.t);
    el.addEventListener('click',e=>{ e.stopPropagation(); open(d); }); bld.appendChild(el);
    const c={d,el,fl,side,home:{fl,side},guest,x:0,y:0}; c.x=guest?rnd(BW*.08,BW*.3)+(side==='r'?BW*.6:0):roomX(side,.25,.75); c.y=(guest?lobY:flY(fl))-chH(c); place(c,0); T.chars.push(c); return c; };
  rooms.forEach((d,i)=>{ if(d) mk(d,Math.floor(i/2),i%2?'r':'l',false); });
  guests.slice(0,mob?3:5).forEach((d,i)=>mk(d,F,i%2?'r':'l',true));
  T.chars.forEach((c,i)=>setTimeout(()=>life(c,g),800+i*450));
}
const chH=c=>c.el.offsetHeight||T.CW*1.15;
const roomX=(side,a,b)=>{ const x0=side==='l'?0:T.RW+T.SH; return x0+rnd(T.RW*a,T.RW*b)-T.CW/2; };
const shaftX=()=>T.BW/2-T.CW/2;
function place(c,dur){ c.el.style.setProperty('--wd',dur+'s'); c.el.style.transform='translate('+c.x+'px,'+c.y+'px)'; }
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function walk(c,x){ const dx=x-c.x, d=Math.abs(dx); if(d<2) return; c.el.classList.toggle('flip',dx<0); c.el.classList.add('walk'); const s=d/(innerWidth<600?42:56); c.x=x; place(c,s); await wait(s*1000); c.el.classList.remove('walk'); }
function say(c,t,ms){ const o=c.el.querySelector('.tw-bb'); if(o) o.remove(); const b=document.createElement('div'); b.className='tw-bb'; b.textContent=t; c.el.appendChild(b); setTimeout(()=>b.remove(),ms||2600); }
function carTo(fl,now){ const y=(fl>=T.F?T.lobY:T.flY(fl))-66+2, d=now?0:Math.max(.6,Math.abs(fl-T.carFl)*.55); T.car.style.setProperty('--ld',d+'s'); T.car.style.transform='translateY('+y+'px)'; T.carFl=fl; return wait(d*1000+120); }
/* ใช้ลิฟต์ทีละคน (เข้าคิว) */
function ride(c,to){ const job=T.lift.then(async()=>{ await carTo(c.fl); c.el.classList.add('gone'); T.car.classList.add('busy'); await carTo(to); T.car.classList.remove('busy');
  c.fl=to; c.y=(to>=T.F?T.lobY:T.flY(to))-chH(c); place(c,0); await wait(60); c.el.classList.remove('gone'); }); T.lift=job.catch(()=>{}); return job; }
const sideRange=s=>s==='l'?[.12,.85]:[.15,.88];
async function life(c,g){
  if(!T||g!==GEN) return; if(!alive(g)){ setTimeout(()=>life(c,g),1500); return; }
  const ph=phase(), r=Math.random();
  try{
    if(c.guest){ if(r<.5) await walk(c,c.x+rnd(-40,40)); else say(c,pick(['รอห้องว่างอยู่ 🧳','ตึกนี้น่าอยู่จัง ✨','ซื้อฉันสิ 🥺','แค่แวะมาดู 👀'])); }
    else if(ph==='night'&&r<.7){ say(c,'💤',3200); }
    else if(r<.55){ const [a,b]=sideRange(c.home.side); await walk(c,roomX(c.home.side,a,b)); }
    else if(r<.75){ const ch=c.d.chg, cat=mktOpen()&&r<.6?'open':ch>=2&&r<.68?'up':ch<=-2&&r<.68?'dn':r<.7?'idle':null;
      say(c,(cat&&line(c.d,cat))||(cat==='open'?'💻 ตลาดเปิดแล้ว!':pick(ACT[ph])),3200); }
    else await visit(c,g);
  }catch(e){}
  if(g===GEN) setTimeout(()=>life(c,g),rnd(2200,5200)); }
async function visit(c,g){
  const others=T.chars.filter(o=>o!==c&&!o.guest&&!o.busy&&o.fl===o.home.fl); if(!others.length||c.busy) return; c.busy=true;
  const same=others.filter(o=>o.d.sec===c.d.sec), o=pick(same.length&&Math.random()<.6?same:others); o.busy=true;
  try{
    await walk(c,shaftX());
    if(o.fl!==c.fl) await ride(c,o.fl);
    if(!alive(g)) return;
    const tx=o.x+(o.home.side==='l'?T.CW*.9:-T.CW*.9); await walk(c,tx); c.el.classList.toggle('flip',o.x<c.x); o.el.classList.toggle('flip',c.x<o.x);
    const k=(c.d.chg>=1.5&&o.d.chg>=0)?'up':(c.d.chg<=-1.5)?'dn':'any', P=pick(TALK[k]);
    const a1=(k==='any'||Math.random()<.4)&&line(c.d,'chat',o.d)||(k!=='any'&&line(c.d,k))||P[0], a2=line(o.d,'reply',c.d)||P[1];
    say(c,a1,2900); await wait(2400); say(o,a2,2900); await wait(3000);
    await walk(c,shaftX()); if(c.fl!==c.home.fl) await ride(c,c.home.fl);
    const [a,b]=sideRange(c.home.side); await walk(c,roomX(c.home.side,a,b));
  } finally { c.busy=false; o.busy=false; } }
function stop(){ GEN++; T=null; document.documentElement.classList.remove('tower-on'); }
document.addEventListener('visibilitychange',()=>{});   // ลูปเช็ก document.hidden เองทุกก้าว
window.TOWER={render,stop};
})();
