/* tower.js — 🏢 ตึกของฉัน (มุมผ่าครึ่งตึก สีสดใส) · ภาพห้องอยู่ใน towerart.js · บทพูดอยู่ใน towertalk.js
   หุ้นที่ถือจริง = ลูกบ้าน มีห้องตามกลุ่มธุรกิจ · ห้องกว้างตามสัดส่วนในพอร์ต (≥25% ได้ห้องคู่) · บรรยากาศตามราคาวันนี้
   ลิฟต์อยู่ริมซ้าย ตัวละครเดินผ่านประตูห้องไปขึ้นลิฟต์ หาเพื่อนชั้นอื่น แล้วคุยกัน
   ยังไม่ถือหุ้น = เห็น "ตึกตัวอย่าง" ที่มีชีวิตเหมือนกัน · ล็อบบี้ = หุ้นที่ติดดาว
   ขยับทุกอย่างด้วย transform · ชั้นที่อยู่นอกจอหยุดเล่น · หยุดเองเมื่อออกจากหน้านี้/สลับแท็บ */
(function(){
const SEC={
  'เทคโนโลยี':{r:'แล็บเทค',w:'#d4ecff',f:'#8ec0f0',a:'#3d8bff'},
  'การเงิน':{r:'ห้องนิรภัย',w:'#fff3c4',f:'#e9c46a',a:'#e0a100'},
  'เฮลท์แคร์':{r:'คลินิก',w:'#dcfbef',f:'#8fdcbc',a:'#16a37a'},
  'อุตสาหกรรม':{r:'โรงช่าง',w:'#ffe3cc',f:'#f0a96b',a:'#e8742c'},
  'สินค้าฟุ่มเฟือย':{r:'ร้านเท่',w:'#ffe0f0',f:'#f3a3c8',a:'#e0468a'},
  'สินค้าจำเป็น':{r:'ครัว',w:'#fff1dc',f:'#f3c58b',a:'#d98a1f'},
  'อสังหาริมทรัพย์':{r:'ออฟฟิศนายหน้า',w:'#ece3ff',f:'#bba3f0',a:'#7b55e0'},
  'สาธารณูปโภค':{r:'ห้องไฟฟ้า',w:'#e6f7ff',f:'#9fd3ea',a:'#1f98c9'},
  'วัสดุ':{r:'ห้องแร่',w:'#efe8dc',f:'#c9b28c',a:'#9b7b45'},
  'สื่อสาร':{r:'สตูดิโอ',w:'#ffe6e3',f:'#f2a59b',a:'#e0533f'},
  'พลังงาน':{r:'ห้องเครื่องปั่นไฟ',w:'#fff0d6',f:'#f5b85c',a:'#e07b00'}};
const DEF={r:'ห้องพัก',w:'#fff0dd',f:'#e8c595',a:'#ff9f43'};
const SKY={morning:['#ffd9b0','#a9e2ff'],day:['#5cc0ff','#d4f3ff'],evening:['#ff8f7a','#ffd79a'],night:['#3a4bb0','#8c9bf0']};
const FAR={morning:'#8fd0ee',day:'#8ed3f7',evening:'#f08f8f',night:'#2c3a94'};
const hour=()=>typeof bkkHour==='function'?bkkHour():new Date().getHours();
const phase=()=>{ const h=hour(); return h<5.5||h>=19?'night':h<10?'morning':h<16.8?'day':'evening'; };
/* ตลาดหุ้นสหรัฐฯ: 9:30–16:00 เวลานิวยอร์ก (ปรับเวลาออมแสงเอง) เว้นเสาร์อาทิตย์และวันหยุด NYSE */
const HOL=['2026-12-25','2027-01-01','2027-01-18','2027-02-15','2027-03-26','2027-05-31','2027-06-18','2027-07-05','2027-09-06','2027-11-25','2027-12-24'], HALF=['2026-12-24','2027-11-26'];
function mktOpen(now){ try{ const P={}; new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(now||new Date()).forEach(x=>P[x.type]=x.value);
  const k=P.year+'-'+P.month+'-'+P.day, m=(+P.hour)*60+(+P.minute); return !/Sat|Sun/.test(P.weekday)&&!HOL.includes(k)&&m>=570&&m<(HALF.includes(k)?780:960); }catch(e){ return false; } }
const pick=a=>a[Math.floor(Math.random()*a.length)], rnd=(a,b)=>a+Math.random()*(b-a);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>v!=null&&isFinite(v), pct=v=>num(v)?(v>=0?'+':'')+(+v).toFixed(2)+'%':'—';
const ACT={morning:['☕ ชงกาแฟ','🥐 มื้อเช้า','🧘 ยืดเส้น'],day:['📊 ดูกราฟ','📞 ประชุม','📝 จดโน้ต'],evening:['🎮 เล่นเกม','📺 ดูซีรีส์','🍜 หาอะไรกิน'],night:['🍿 หนังรอบดึก','🎧 ฟังเพลง','🌙 ยังไม่ง่วง','🛁 แช่น้ำอุ่น']};
const TALK={up:[['วันนี้เขียวสวยเลย 🎉','ฉลองกันไหม 🍰'],['ขึ้นแรงมาก 🚀','อย่าเพิ่งลอยนะ 😆']],dn:[['แดงอีกแล้ว 😢','เดี๋ยวก็ฟื้น 🤝'],['ใจไม่ดีเลย 😵','กอดหน่อย 🫂']],
  any:[['กาแฟไหม ☕','เอาสักแก้ว 😋'],['ข่าวเช้านี้เห็นยัง 📰','เห็นแล้ว ตื่นเต้น 👀'],['ลิฟต์ช้าจัง 😅','ตึกเราดังนะ 😂'],['ห้องเธอสวยนะ ✨','ขอบใจ แต่งเองเลย 🪴']]};

/* บทพูดตามนิสัยหุ้น (towertalk.js) · ไม่มีไฟล์ = ใช้บทสั้นในไฟล์นี้ */
function line(d,cat,o){ const TT=window.TOWER_TALK, ty=TT&&window.towerType?towerType(d):null, P=ty&&TT[ty]&&TT[ty][cat];
  if(!P||!P.length) return null; return pick(P).replace(/\{t\}/g,d.t).replace(/\{o\}/g,o?o.t:'เพื่อน'); }
let T=null, GEN=0;
const alive=g=>T&&g===GEN&&T.root.isConnected&&!document.hidden&&T.root.getClientRects().length>0;

function css(){ if(document.getElementById('twcss')) return; const s=document.createElement('style'); s.id='twcss'; s.textContent=`
html.tower-on #world,html.tower-on #skytint,html.tower-on #emptyBox:empty{display:none!important}html.tower-on #foot{display:none!important}
.tw-wrap{--k:#2b2350;position:fixed;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;z-index:1;padding:76px 0 0;box-sizing:border-box;font-family:inherit;color:var(--k)}
.tw-sky{position:absolute;pointer-events:none;height:auto!important}.tw-wrap{display:flex;flex-direction:column}.tw-wrap>*{flex:none}
.tw-cta{position:relative;z-index:6;margin:0 auto 14px;width:min(94vw,560px);box-sizing:border-box;background:#fff;border:3px solid var(--k);border-radius:18px;padding:12px 14px;box-shadow:0 4px 0 var(--k);text-align:center}
.tw-cta b{display:block;font-size:16px;font-weight:800;line-height:1.35}.tw-cta p{margin:3px 0 10px;font-size:13px;line-height:1.5;color:#56507a}
.tw-cta div{display:flex;gap:8px}.tw-cta button{font:inherit;cursor:pointer;flex:1;display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:12px;border:2.5px solid var(--k);font-size:15px;font-weight:800;text-decoration:none;color:var(--k);background:#fff;line-height:1.25;padding:4px 6px}.tw-cta button.p{background:#ffd34d}.tw-cta button.tw-clr{display:block;width:100%;min-height:44px;margin-top:6px;border:0;background:none;font-size:14px;font-weight:700;color:#56507a;text-decoration:underline}.tw-fab{position:fixed;z-index:20;right:12px;bottom:calc(86px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:6px;min-height:52px;padding:0 20px;border:3px solid var(--k);border-radius:999px;background:#ffd34d;color:var(--k);font:inherit;font-size:16px;font-weight:800;box-shadow:0 4px 0 var(--k);cursor:pointer}.tw-rent{position:fixed;z-index:20;left:12px;bottom:calc(86px + env(safe-area-inset-bottom,0px));min-height:52px;padding:0 18px;border:3px solid var(--k);border-radius:999px;background:#fff;color:var(--k);font:inherit;font-size:16px;font-weight:800;box-shadow:0 4px 0 var(--k);cursor:pointer}@media (min-width:701px){.tw-rent{left:24px;bottom:92px}}
.tw-coin{position:absolute;z-index:5;right:8px;top:40px;font-size:24px;line-height:44px;width:44px;height:44px;text-align:center;border-radius:50%;background:rgba(255,255,255,.85);animation:twcoin 1.1s ease-in-out infinite alternate}@keyframes twcoin{to{transform:translateY(-6px)}}.tw-got .tw-coin{animation:twfly .7s ease-in forwards}@keyframes twfly{to{transform:translateY(-120px) scale(.4);opacity:0}}.tw-got .tw-rent{display:none}
.tw-bal{position:absolute;z-index:0;width:64px;pointer-events:none;animation:twbal 9s ease-in-out infinite alternate}@keyframes twbal{to{transform:translate(26px,-22px)}}
.tw-fab:active{transform:translateY(3px);box-shadow:0 1px 0 var(--k)}@media (min-width:701px){.tw-fab{right:auto;left:24px;bottom:24px}}
.tw-bld{position:relative;margin:auto auto 0;width:var(--bw)}
.tw-roof{position:relative;height:var(--rh)}.tw-roof>svg{position:absolute;left:0;bottom:0;width:100%;height:100px;display:block}
.tw-sign{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);min-width:138px;text-align:center;background:var(--sgn,#ff5f7e);color:#fff;border:3px solid var(--k);border-radius:14px;padding:6px 14px 7px;text-decoration:none;box-shadow:0 4px 0 var(--k);white-space:nowrap}
.tw-sign:before,.tw-sign:after{content:'';position:absolute;top:100%;width:5px;height:16px;background:var(--k)}.tw-sign:before{left:24px}.tw-sign:after{right:24px}
.tw-sign b{display:block;font-size:16px;font-weight:800;line-height:1.3;max-width:200px;overflow:hidden;text-overflow:ellipsis}.tw-sign span{display:block;font-size:12.5px;font-weight:700;line-height:1.35}
.tw-body{position:relative;border:4px solid var(--k);border-radius:10px 10px 0 0;background:#fff;overflow:hidden;box-shadow:0 0 0 7px var(--fac,#fff),0 0 0 10px var(--k)}
.tw-fl{position:relative;display:flex;height:var(--fh);box-sizing:border-box;border-bottom:5px solid var(--k);content-visibility:auto;contain-intrinsic-size:auto var(--fh)}
.tw-rm{position:relative;flex:none;height:100%;overflow:hidden;padding:0;margin:0;border:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer;display:block;-webkit-tap-highlight-color:transparent}
.tw-rm>svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.tw-rm:after{content:'';position:absolute;left:0;top:0;width:4px;height:45%;background:var(--k);border-radius:0 0 3px 3px}
.tw-rm:focus-visible{outline:3px solid #ffb800;outline-offset:-5px}
@media (hover:hover){.tw-rm[data-t]:hover .tw-tag{background:#ffd34d}}
.tw-tag{position:absolute;z-index:1;top:6px;left:10px;max-width:calc(100% - 18px);box-sizing:border-box;background:#fff;border:2px solid var(--k);border-radius:9px;padding:1px 8px 2px;font-size:12.5px;font-weight:800;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tw-tag i{font-style:normal;margin-left:5px;font-variant-numeric:tabular-nums}.tw-tag .u{color:#0a8a57}.tw-tag .d{color:#d92d45}.tw-tag small{margin-left:6px;font-size:12px;font-weight:600;color:#6a6390}
.tw-none{background:repeating-linear-gradient(135deg,#e7ecff 0 14px,#dbe2ff 14px 28px)}
.tw-none span{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;font-size:12.5px;font-weight:700;line-height:1.4;padding:8px;color:#4d5796}.tw-none span b{font-size:24px;line-height:1.1}
.tw-sh{position:relative;width:var(--sh);flex:none;background:linear-gradient(90deg,var(--f1,#aeb9e6),var(--f2,#cfd7f7) 45%,var(--f1,#aeb9e6))}
.tw-sh:before{content:'';position:absolute;left:50%;top:0;bottom:0;width:2px;background:#7d8ac4}
.tw-sh b{position:absolute;top:7px;left:50%;transform:translateX(-50%);background:var(--k);color:#ffd34d;border-radius:6px;font-size:12px;font-weight:800;padding:0 6px;line-height:1.55}
.tw-lob>svg{position:absolute;inset:0;width:100%;height:100%}.tw-lob .tw-tag{left:calc(var(--sh) + 10px)}
.tw-car{position:absolute;left:3px;top:0;width:calc(var(--sh) - 6px);height:var(--ch);box-sizing:border-box;border:3px solid var(--k);border-radius:8px;background:linear-gradient(#fff3a8 0 22%,#ffc23d 22%);transition:transform var(--ld,.9s) cubic-bezier(.45,.05,.35,1);z-index:3}
.tw-ch{position:absolute;left:0;top:0;width:var(--cw);z-index:4;transition:transform var(--wd,1s) var(--we,linear);cursor:pointer;-webkit-tap-highlight-color:transparent}
.tw-ch svg{width:100%;height:auto;display:block;transform-origin:50% 100%;pointer-events:none}
/* แอนิเมชันบนชิ้นส่วนใน SVG ทำให้คำนวณ layout ทุกเฟรม: ปิด แล้วขยับทั้งตัวด้วย transform แทน */.tw-ch svg *{animation:none!important}.tw-ch>svg,.tw-ch>*>svg{animation:twidle 1.7s ease-in-out infinite alternate}@keyframes twidle{from{transform:scale(1,1)}to{transform:scale(1.025,.965)}}.tw-ch.walk svg{animation:twbob .34s ease-in-out infinite alternate}
.tw-pet{width:calc(var(--cw)*.8)}.tw-ch.off{visibility:hidden}.tw-ch.off *,.tw-ch.off svg{animation:none!important}
@keyframes twbob{from{transform:translateY(0) rotate(-2deg)}to{transform:translateY(-4px) rotate(2deg)}}
.tw-bb{position:absolute;left:calc(50% + var(--bx,0px));bottom:100%;transform:translateX(-50%);margin-bottom:4px;background:#fff;border:2px solid var(--k);border-radius:12px;padding:3px 9px;font-size:12px;font-weight:700;line-height:1.4;width:max-content;max-width:176px;text-align:center;pointer-events:none;animation:twpop .22s ease-out}
.tw-bb:after{content:'';position:absolute;left:calc(50% - var(--bx,0px));top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:var(--k)}
.tw-ch.talk{z-index:6}@keyframes twpop{from{transform:translateX(-50%) scale(.6);opacity:0}}
.tw-gnd{position:relative;margin-top:-1px;height:calc(150px + env(safe-area-inset-bottom,0px));background:linear-gradient(#8a86a8 0 16px,#5b5780 16px 20px,#6d6994 20px 58px,#6fcf7f 58px);border-top:4px solid #2b2350}
.tw-gnd:before{content:'';position:absolute;left:0;right:0;top:37px;height:4px;background:repeating-linear-gradient(90deg,#ffe27a 0 26px,transparent 26px 52px)}
.tw-help{position:absolute;left:0;right:0;top:66px;text-align:center;font-size:12px;font-weight:700;color:#14532d;padding:0 16px}
@media (min-width:701px){.tw-wrap{padding-top:112px}}@media (min-width:701px) and (max-width:1100px){.tw-wrap{padding-top:158px}}@media (min-width:701px){.tw-tag{font-size:13.5px}.tw-tag small{font-size:12px}.tw-bb{font-size:13px;max-width:220px}.tw-sign b{font-size:19px}}
.tw-shr{position:fixed;z-index:20;right:12px;bottom:calc(150px + env(safe-area-inset-bottom,0px));width:52px;height:52px;border:3px solid var(--k);border-radius:50%;background:#fff;color:var(--k);font:inherit;font-size:21px;line-height:1;box-shadow:0 4px 0 var(--k);cursor:pointer;padding:0}.tw-shr span{display:none}.tw-shr:focus-visible{outline:3px solid #ffb800;outline-offset:2px}
.tw-dia{position:fixed;z-index:20;left:12px;bottom:calc(150px + env(safe-area-inset-bottom,0px));width:52px;height:52px;border:3px solid var(--k);border-radius:50%;background:#fff;color:var(--k);font:inherit;font-size:21px;line-height:1;box-shadow:0 4px 0 var(--k);cursor:pointer;padding:0}.tw-dia span{display:none}.tw-dia i{position:absolute;top:-3px;right:-3px;width:14px;height:14px;border-radius:50%;background:#ff4d6a;border:2.5px solid #fff}.tw-dia:focus-visible{outline:3px solid #ffb800;outline-offset:2px}
.tw-rm.away>svg{filter:brightness(.66) saturate(.75)}.tw-note{position:absolute;z-index:5;border:2.5px solid var(--k);border-radius:6px;background:#fff6b8;color:var(--k);font:inherit;text-align:center;padding:9px 8px 6px;transform:rotate(-2deg);cursor:pointer;box-shadow:2px 3px 0 rgba(43,35,80,.35)}.tw-note:before{content:'';position:absolute;left:50%;top:-8px;width:40px;height:14px;margin-left:-20px;background:rgba(255,95,126,.75);transform:rotate(3deg)}.tw-note span{display:block;font-size:13px;font-weight:700;line-height:1.35}.tw-note b{display:block;font-size:13px;color:#5a46d6;margin-top:2px;min-height:24px;line-height:24px}.tw-note:focus-visible{outline:3px solid #ffb800}
@media (min-width:701px){.tw-dia{left:336px;bottom:24px;width:auto;border-radius:999px;padding:0 18px;font-size:16px;font-weight:800}.tw-dia span{display:inline;margin-left:7px}}
@media (min-width:701px){.tw-shr{right:auto;left:178px;bottom:24px;width:auto;border-radius:999px;padding:0 18px;font-size:16px;font-weight:800}.tw-shr span{display:inline;margin-left:7px}}
@media (prefers-reduced-motion:reduce){.tw-ch,.tw-car{transition-duration:.01s!important}.tw-ch svg,.tw-bb{animation:none!important}}
`; document.head.appendChild(s); }

/* จัดห้องลงชั้น: ชั้นละ U ช่อง ห้องคู่กิน 2 ช่อง · ช่องที่เหลือดึงห้องเล็กตัวถัดไปมาเติม เหลือจริงๆ ค่อยเป็นห้องว่าง */
function plan(list,W,U){ const q=list.map((d,i)=>({d,u:U>1&&(W?(W[d.t]||0)>=25:i===0&&list.length>1)?2:1})), F=[];
  while(q.length){ const f=[]; let left=U; for(let i=0;i<q.length&&left>0;){ if(q[i].u<=left){ left-=q[i].u; f.push(q.splice(i,1)[0]); } else i++; } while(left-->0) f.push({d:null,u:1}); F.push(f); }
  return F; }
function roomHTML(it,w,FH,o){ const d=it.d; const coin=o.rent?'<span class="tw-coin" data-rent="1" aria-hidden="true">🪙</span>':'';
  if(!d) return o.add?'<button type="button" class="tw-rm tw-none" data-add="1" style="width:'+w+'px"><span><b>＋</b>เพิ่มหุ้น'+(o.miss.length?'<br><small>ตึกนี้ยังไม่มี'+esc((SEC[o.miss.shift()]||DEF).r)+'</small>':'')+'</span></button>':'<div class="tw-rm tw-none" style="width:'+w+'px"><span>ห้องว่าง</span></div>';
  const S=SEC[d.sec]||DEF, c=d.chg, mood=num(c)&&c>=2?'up':num(c)&&c<=-2?'dn':'';
  return '<button type="button" class="tw-rm" data-t="'+esc(d.t)+'" aria-label="ห้องของ '+esc(d.t)+' '+esc(S.r)+' วันนี้ '+pct(c)+'" style="width:'+w+'px">'+TWART.room(d,w*150/FH,S,{mood,sky:o.sky,night:o.night,dc:o.rm&&o.rm[d.t]})
    +'<div class="tw-tag">'+esc(d.t)+'<i class="'+(num(c)?c>=0?'u':'d':'')+'">'+pct(c)+'</i>'+(it.u>1||w>210?'<small>'+esc(S.r)+(o.w&&o.w[d.t]?' · ถือ '+Math.round(o.w[d.t])+'%':'')+'</small>':'')+'</div>'+coin+'</button>'; }

/* วาดตึก · list = ลูกบ้าน (เรียงจากถือมากไปน้อย) · guests = หุ้นติดดาวที่ยังไม่ได้ถือ
   ctx: open(d) เปิดการ์ดหุ้น · owner ชื่อเจ้าของ (ตึกเพื่อน) · w {ชื่อย่อ:% ในพอร์ต} · day % วันนี้ทั้งพอร์ต · demo ตึกตัวอย่าง */
function render(box,list,guests,ctx){
  css(); GEN++; const g=GEN; ctx=ctx||{}; document.documentElement.classList.add('tower-on'); { const sc=box.closest('[aria-hidden]'); if(sc) sc.removeAttribute('aria-hidden'); }   // ห้องเป็นปุ่มจริง ให้โปรแกรมอ่านหน้าจอเข้าถึงได้
  const vw=document.documentElement.clientWidth||innerWidth, mob=vw<=700, FH=mob?150:176, SH=mob?56:74, CW=mob?58:76, CH=mob?76:92, BW=Math.floor(Math.min(vw*.95-(mob?0:12),1180)/2)*2-(mob?6:0), U=BW>=940?4:BW>=640?3:2;
  const IW=BW-8, ph=phase(), sk=SKY[ph], night=ph==='night', cell=Math.floor((IW-SH)/U), F=list.length?plan(list,ctx.w,U):[0,1].map(()=>Array.from({length:U},()=>({d:null,u:1}))), N=F.length, have=new Set(list.map(d=>d.sec));
  const deco=ctx.deco||{on:[]}, fc=window.TWSHOP?TWSHOP.fac(deco.on):null;
  const o={sky:sk,night,add:!!ctx.add,rent:ctx.rent||0,rm:deco.rm||null,w:ctx.demo?null:ctx.w,miss:list.length?Object.keys(SEC).filter(k=>!have.has(k)):[]}, RH=mob?118:134, LH=FH, open=mktOpen();
  const xmas=typeof THEME!=='undefined'&&THEME&&/christmas|newyear/.test(THEME.k);
  let h='<div class="tw-wrap" style="--fh:'+FH+'px;--sh:'+SH+'px;--cw:'+CW+'px;--ch:'+CH+'px;--bw:'+BW+'px;--rh:'+RH+'px;'+(fc?'--fac:'+fc[0]+';--f1:'+fc[1]+';--f2:'+fc[2]+';--sgn:'+fc[3]+';':'')+'background:'+TWART.skyline(FAR[ph],night?'#ffe27a':'')+' repeat-x center bottom/'+(mob?'560px':'980px')+' auto,linear-gradient('+sk[0]+','+sk[1]+')">'+TWART.SKYDEF(sk[0],sk[1])
    +'<svg class="tw-sky" style="right:7%;top:70px;width:64px" width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#fff" opacity=".25"/><circle cx="32" cy="32" r="21" fill="'+(night?'#fff6c9':ph==='evening'?'#ffb14d':'#ffe066')+'"/></svg>'
    +[['4%','150px',84],['78%','330px',70],['10%','620px',64]].map(q=>'<svg class="tw-sky" style="left:'+q[0]+';top:'+q[1]+';width:'+q[2]+'px" viewBox="0 0 84 40" aria-hidden="true"><path d="M12 38a12 12 0 0 1 2-24 18 18 0 0 1 34-6 15 15 0 0 1 22 12 9 9 0 0 1 1 18z" fill="#fff" opacity="'+(night?.3:.9)+'"/></svg>').join('')
    +(ctx.demo?'<div class="tw-cta"><b>สร้างตึกของคุณ</b><p>เลือกหุ้นที่ถืออยู่ แล้วมันจะย้ายเข้ามามีห้องในตึก<br>ตอนนี้กำลังดูตึกตัวอย่าง</p><div><button type="button" class="p" data-add="0">เลือกหุ้นที่ถือ</button><button type="button" data-add="sim">ลองเงินปลอม</button></div><button type="button" class="tw-clr" data-clear="1">ล้างตัวอย่าง เริ่มจากตึกว่าง</button></div>':!list.length&&ctx.add?'<div class="tw-cta"><b>ตึกของคุณยังว่าง</b><p>เพิ่มหุ้นตัวแรก แล้วมันจะย้ายเข้ามาอยู่ในตึก</p><div><button type="button" class="p" data-add="0">เลือกหุ้นที่ถือ</button><button type="button" data-add="sim">ลองเงินปลอม</button></div></div>':'')
    +(deco.on.includes('balloon')?TWART.deco('balloon').replace('<svg ','<svg class="tw-sky tw-bal" style="width:64px;left:'+(mob?'50%':'24%')+';top:'+(mob?'58px':'104px')+'" '):'')
    +'<div class="tw-bld"><div class="tw-roof">'+TWART.roof(BW,deco.on)+'<a class="tw-sign" href="'+(ctx.owner?'home.html#home':ctx.sim?'portfolio.html?doll=1':'portfolio.html')+'"><b>'+(ctx.demo?'ตึกตัวอย่าง':ctx.owner?'ตึกของ'+esc(ctx.owner):ctx.sim?'ตึกเงินปลอม':'ตึกของฉัน')+'</b><span>'+(num(ctx.day)&&!ctx.demo?'พอร์ตวันนี้ '+pct(ctx.day):'ลูกบ้าน '+list.length+' ตัว')+' · '+(open?'ตลาดเปิด':'ตลาดปิด')+'</span></a></div><div class="tw-body">';
  F.forEach((f,i)=>{ h+='<div class="tw-fl" data-f="'+i+'"><div class="tw-sh"><b>'+(N-i+1)+'</b></div>'+f.map((it,j)=>roomHTML(it,j===f.length-1?IW-SH-cell*(U-it.u):cell*it.u,FH,o)).join('')+'</div>'; });
  h+='<div class="tw-fl tw-lob" data-f="'+N+'" style="border-bottom:0">'+TWART.lobby(IW*150/LH,xmas,SH*150/LH).replace('<svg ','<svg style="left:0" ')+'<div class="tw-sh"><b>1</b></div><div class="tw-tag">ล็อบบี้<small>'+(guests.length?'หุ้นติดดาวแวะมาเยี่ยม':'ติดดาวหุ้น แล้วจะมีแขกมา')+'</small></div></div>'
    +'<div class="tw-car"></div></div></div><div class="tw-gnd"><div class="tw-help">แตะเพื่อดูข้อมูลหุ้น · แตะค้างที่ตัวละครให้เต้น · ข้อมูลเพื่อการศึกษา ไม่ใช่คำแนะนำซื้อขาย</div></div>'+(ctx.add&&list.length&&!ctx.demo?'<button type="button" class="tw-fab" data-add="1"><b>＋</b>เพิ่มหุ้น</button>':'')+(ctx.diary&&list.length?'<button type="button" class="tw-dia" data-diary="1" aria-label="ไดอารี่ตึก">📔<span>ไดอารี่ตึก</span>'+(ctx.diaryNew?'<i></i>':'')+'</button>':'')+(ctx.share&&list.length?'<button type="button" class="tw-shr" data-share="1" aria-label="แชร์รูปตึก">📤<span>แชร์ตึก</span></button>':'')+(ctx.rent?'<button type="button" class="tw-rent" data-rent="1">🪙 เก็บค่าเช่า +'+ctx.rent+'</button>':'')+'</div>';
  box.innerHTML=h;
  const root=box.querySelector('.tw-wrap'), body=root.querySelector('.tw-body'), car=root.querySelector('.tw-car');
  ['pointerdown','touchstart','wheel','mousedown'].forEach(ev=>root.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
  T={root,body,car,FH,SH,CW,CH,IW,N,cell,flY:i=>i*FH+Math.round(FH*(i>=N?.955:.945))-(i>=N?0:4),chars:[],lift:Promise.resolve(),carFl:N,ctx,visits:0,fun:0};
  carTo(N,true);
  const go=d=>{ if(ctx.open&&d) ctx.open(d); }, by={}; list.concat(guests).forEach(d=>by[d.t]=d);
  /* แตะค้างที่ตัวละคร = เต้น (และชวนทั้งชั้น) */
  { let tm=0, sx=0, sy=0, held=0; const off=()=>{ clearTimeout(tm); tm=0; };
    root.addEventListener('pointerdown',e=>{ held=0; const el=e.target.closest('.tw-ch'); if(!el||!window.TWLIFE||e.button) return; const c=T&&T.chars.find(x=>x.el===el); if(!c||c.pet) return; sx=e.clientX; sy=e.clientY; off(); tm=setTimeout(()=>{ tm=0; if(g!==GEN) return; held=1; try{ localStorage.setItem('twHold','1'); }catch(x){} window.track&&track('tower-dance'); TWLIFE.hold(c,lifeApi(g)); },420); });
    root.addEventListener('pointermove',e=>{ if(tm&&Math.hypot(e.clientX-sx,e.clientY-sy)>12) off(); },{passive:true}); ['pointerup','pointercancel','pointerleave'].forEach(k=>root.addEventListener(k,off));
    root.addEventListener('contextmenu',e=>{ if(e.target.closest('.tw-ch')) e.preventDefault(); });
    root.addEventListener('click',e=>{ if(held){ held=0; e.stopImmediatePropagation(); e.preventDefault(); } },true); }
  root.addEventListener('click',e=>{ { const n=e.target.closest('[data-go]'); if(n){ if(ctx.follow) ctx.follow(n.dataset.go,list); return; } } if(e.target.closest('[data-diary]')){ if(ctx.diary) ctx.diary(list); return; } if(e.target.closest('[data-share]')){ if(ctx.share) ctx.share(list); return; } if(e.target.closest('[data-rent]')){ if(ctx.rent){ ctx.rent=0; root.classList.add('tw-got'); setTimeout(()=>root.querySelectorAll('.tw-coin').forEach(x=>x.remove()),750); if(ctx.collect) ctx.collect(); T&&T.chars.filter(c=>!c.guest&&T.vis.has(c.fl)).slice(0,3).forEach(c=>say(c,pick(['ค่าเช่าจ้า 🪙','จ่ายแล้วนะ 😄','เดือนนี้ไม่ค้าง 👍']),2000)); } return; } if(e.target.closest('[data-clear]')){ if(ctx.clear) ctx.clear(); return; } const a=e.target.closest('[data-add]'); if(a){ if(ctx.add) ctx.add({sim:a.dataset.add==='sim'?true:a.dataset.add==='0'?false:!!ctx.sim}); return; } const c=e.target.closest('.tw-ch,.tw-rm[data-t]'); if(c&&c.dataset.pet){ const P=T&&T.chars.find(x=>x.el===c); if(P) say(P,pick(PET[P.pet]),1800); return; } if(c&&c.classList.contains('tw-ch')&&ctx.life&&list.some(d=>d.t===c.dataset.t)){ ctx.life(c.dataset.t,list); return; } if(c) go(by[c.dataset.t]); });
  const mk=(d,fl,x0,w,guest)=>{ const el=document.createElement('div'); el.className='tw-ch off'; el.dataset.t=d.t; el.innerHTML=typeof charSVG==='function'?charSVG(d):'🙂'; body.appendChild(el);
    const c={d,el,fl,home:{fl,x0,w},guest,x:0,y:0}; c.x=spot(c.home); T.chars.push(c); };
  F.forEach((f,i)=>{ let x=SH; f.forEach(it=>{ if(it.d) mk(it.d,i,x,cell*it.u,false); x+=cell*it.u; }); });
  const gs=guests.slice(0,mob?3:6), gw=(IW-SH-20)/Math.max(1,gs.length); gs.forEach((d,i)=>mk(d,N,SH+10+gw*i,gw,true));
  deco.on.filter(k=>PET[k]).forEach((k,i)=>{ const el=document.createElement('div'); el.className='tw-ch tw-pet off'; el.dataset.pet=k; el.innerHTML=TWART.deco(k); body.appendChild(el); const c={d:{t:''},el,fl:N,home:{fl:N,x0:SH+10,w:IW-SH-20},guest:true,pet:k,x:0,y:0}; c.x=spot(c.home); T.chars.push(c); });
  const hs=T.chars.map(c=>c.el.offsetHeight||CW*1.15); T.chars.forEach((c,i)=>{ c.h=hs[i]; c.y=T.flY(c.fl)-c.h; place(c,0); });   // อ่านขนาดครั้งเดียวก่อน แล้วค่อยเขียน
  /* ตัวละครบนชั้นที่ไม่อยู่ในจอ: ซ่อนและหยุดแอนิเมชัน */
  /* ใครออกไปข้างนอกอยู่ (towersched.js): ห้องว่าง ไฟหรี่ มีป้ายแปะ */
  if(window.TWSCHED&&list.length){ T.list=list; let was=null; try{ was=JSON.parse(localStorage.getItem('twOut')||'null'); }catch(e){} const nowO={}; T.chars.forEach(c=>{ if(c.guest) return; const o=TWSCHED.at(list,c.d.t), pv=!ctx.demo&&!ctx.owner&&was&&was[c.d.t]; nowO[c.d.t]=o?o.k:0; if(pv===0&&o||c.d.t===ctx.arrive) return; const s=o||(pv&&{k:pv,who:[c.d.t]}); if(s){ c.out=1; signOn(c,s); } }); if(!ctx.demo&&!ctx.owner) try{ localStorage.setItem('twOut',JSON.stringify(nowO)); }catch(e){} setTimeout(()=>tick(g),4000); }
  T.vis=new Set(); const io=T.io=new IntersectionObserver(es=>{ if(g!==GEN||!T) return; es.forEach(e=>T.vis[e.isIntersecting?'add':'delete'](+e.target.dataset.f)); T.chars.forEach(seen); },{root,rootMargin:'60px 0px'});
  body.querySelectorAll('.tw-fl').forEach(f=>io.observe(f));
  const nc=ctx.arrive&&T.chars.find(c=>!c.guest&&c.d.t===ctx.arrive); if(nc) moveIn(nc,g);
  T.chars.forEach((c,i)=>setTimeout(()=>life(c,g),500+i*380));
}
const PET={cat:['เหมียว 🐟','ง่วว 😴','เมี้ยว~'],dog:['โฮ่ง! 🦴','ขอขนมหน่อย','หางส่ายๆ 🐾'],penguin:['แคว้ก 🐧','หนาวไปอีก ❄️','เดินเตาะแตะ']};
const seen=c=>c.el.classList.toggle('off',!!c.out||(!c.ride&&!T.vis.has(c.fl)));
const spot=h=>h.x0+rnd(Math.min(10,h.w*.05),Math.max(12,h.w-T.CW-8));
const shaftX=()=>(T.SH-T.CW)/2;
function place(c,dur,ease){ c.el.style.setProperty('--wd',dur+'s'); c.el.style.setProperty('--we',ease||'linear'); c.el.style.transform='translate('+c.x.toFixed(1)+'px,'+c.y.toFixed(1)+'px)'; }
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function walk(c,x){ const dx=x-c.x, d=Math.abs(dx); if(d<2) return; c.el.classList.add('walk'); const s=d/(T.CW*(T.vis.has(c.fl)?1:3)); c.x=x; place(c,s); await wait(s*1000); c.el.classList.remove('walk'); }
function say(c,t,ms){ if(!T||c.el.classList.contains('off')) return; const o=c.el.querySelector('.tw-bb'); if(o) o.remove(); const b=document.createElement('div'); b.className='tw-bb'; b.textContent=t; c.el.appendChild(b); c.el.classList.add('talk');
  const hw=b.offsetWidth/2, mid=c.x+T.CW/2, sh=mid-hw<5?5-(mid-hw):mid+hw>T.IW-5?T.IW-5-(mid+hw):0; if(sh) b.style.setProperty('--bx',sh.toFixed(0)+'px');   // กันคำพูดตกขอบตึก
  setTimeout(()=>{ b.remove(); if(!c.el.querySelector('.tw-bb')) c.el.classList.remove('talk'); },ms||2600); }
const carEase='cubic-bezier(.45,.05,.35,1)', carT=fl=>Math.max(.6,Math.abs(fl-T.carFl)*.5);
function carTo(fl,now){ const d=now||fl===T.carFl?0:carT(fl); T.car.style.setProperty('--ld',d+'s'); T.car.style.transform='translateY('+(T.flY(fl)-T.CH+4)+'px)'; T.carFl=fl; return wait(d*1000+80); }
/* ใช้ลิฟต์ทีละคน (เข้าคิว) · ตัวละครยืนในลิฟต์แล้วเลื่อนไปพร้อมกัน */
function ride(c,to,g){ const job=T.lift.then(async()=>{ if(g!==GEN) return; await carTo(c.fl); if(g!==GEN) return; await walk(c,shaftX()); if(g!==GEN) return; const d=carT(to); c.ride=1; seen(c); c.fl=to; c.y=T.flY(to)-c.h; place(c,d,carEase); await carTo(to); c.ride=0; if(g===GEN) seen(c); }); T.lift=job.catch(()=>{}); return job; }
async function life(c,g){
  if(!T||g!==GEN) return; if(!alive(g)||document.querySelector('#modal.on')){ setTimeout(()=>life(c,g),1500); return; }
  const h=hour(), sleep=h>=1&&h<5.5, r=Math.random();
  try{ if(c.busy||c.out){}
    else if(!c.guest&&window.TWLIFE&&!(sleep&&r<.7)&&T.vis.has(c.fl)&&(!T.wow||Math.random()<.4)&&(T.wow=1)&&await TWLIFE.act(c,lifeApi(g))){}
    else if(c.pet){ if(r<.7) await walk(c,spot(c.home)); else say(c,pick(PET[c.pet]),1800); }
    else if(c.guest){ if(r<.55) await walk(c,spot(c.home)); else say(c,pick(['มารอห้องว่าง 🧳','ตึกนี้น่าอยู่จัง ✨','แวะมาเยี่ยมเฉยๆ 👋','ลิฟต์ไปชั้นไหนบ้างนะ 👀'])); }
    else if(sleep&&r<.7) say(c,'💤',3200);
    else if(r<.48) await walk(c,spot(c.home));
    else if(r<.74){ const ch=c.d.chg, cat=r<.55&&mktOpen()?'open':r<.64&&ch>=2?'up':r<.64&&ch<=-2?'dn':r<.7?'idle':null; say(c,(cat&&line(c.d,cat))||pick(ACT[phase()]),3400); }
    else await visit(c,g);
  }catch(e){}
  if(g===GEN) setTimeout(()=>life(c,g),rnd(1800,4600)); }
function signOn(c,o){ signOff(c); const n=document.createElement('button'); n.type='button'; n.className='tw-note'; n.dataset.go=c.d.t; const w=Math.min(168,c.home.w-14); n.style.cssText='left:'+(c.home.x0+(c.home.w-w)/2).toFixed(0)+'px;top:'+(c.home.fl*T.FH+T.FH*.33).toFixed(0)+'px;width:'+w.toFixed(0)+'px'; n.innerHTML='<span>'+esc(TWSCHED.note(o,c.d.t))+'</span><b>ตามไปดู ›</b>'; T.body.appendChild(n); c.sign=n; const r=T.body.querySelector('.tw-rm[data-t="'+CSS.escape(c.d.t)+'"]'); if(r) r.classList.add('away'); }
function signOff(c){ if(c.sign){ c.sign.remove(); c.sign=null; } const r=T&&T.body.querySelector('.tw-rm[data-t="'+CSS.escape(c.d.t)+'"]'); if(r) r.classList.remove('away'); }
/* ตัวเลขจริงเปลี่ยนจนต้องออกหรือหายแล้ว ก็เดินผ่านล็อบบี้ให้เห็น (ชั้นที่ไม่ได้มองอยู่ข้ามท่าเดินไปเลย) */
const doorX=()=>(T.IW+T.SH)/2-T.CW/2;
function tick(g){ if(g!==GEN||!T||!T.root.isConnected) return; let due=0; if(alive(g)&&!document.querySelector('#modal.on')) T.chars.filter(c=>!c.guest).forEach(c=>{ const o=TWSCHED.at(T.list,c.d.t); if(!!o===!!c.out) return; if(c.busy){ due=1; return; } if(o) leave(c,o,g); else comeHome(c,g); }); setTimeout(()=>tick(g),due?700:15000); }   /* กำลังเล่นท่าอยู่: กลับมาเช็กใหม่ไวๆ */
async function leave(c,o,g){ c.busy=true; try{ const see=()=>T.vis.has(c.fl)||T.vis.has(T.N); if(see()){ const m=o.who.find(x=>x!==c.d.t); say(c,o.who[0]===c.d.t&&m?m+' ไป'+TWSCHED.PL[o.k].n+'กัน! '+TWSCHED.PL[o.k].e:pick(['ไปๆ รอด้วย! 🏃','ไปก่อนนะ เดี๋ยวมา '+TWSCHED.PL[o.k].e]),2200); await wait(1900); if(g!==GEN) return; signOn(c,o); await walk(c,T.SH+4); if(g!==GEN) return; await ride(c,T.N,g); if(g!==GEN) return; await walk(c,doorX()); if(g!==GEN) return; } else signOn(c,o); c.out=1; c.fl=c.home.fl; c.x=spot(c.home); c.y=T.flY(c.fl)-c.h; seen(c); place(c,0); } finally { c.busy=false; } }
async function comeHome(c,g){ c.busy=true; try{ if(T.vis.has(c.home.fl)||T.vis.has(T.N)){ c.fl=T.N; c.x=doorX(); c.y=T.flY(T.N)-c.h; place(c,0); c.out=0; seen(c); await wait(300); if(g!==GEN) return; say(c,pick(['หายดีแล้ว กลับห้อง! 🎉','ดีขึ้นแล้ว คิดถึงห้องจัง 🏠']),2200); await walk(c,T.SH+4); if(g!==GEN) return; signOff(c); await ride(c,c.home.fl,g); if(g!==GEN) return; await walk(c,spot(c.home)); } else { c.out=0; signOff(c); seen(c); } } finally { c.busy=false; } }
/* ลูกบ้านใหม่: เดินเข้าประตูล็อบบี้ ขึ้นลิฟต์ไปห้องตัวเอง จอเลื่อนตามไปด้วย */
async function moveIn(c,g){ c.busy=true; const R=T.root, home=c.home, f=T.body.querySelector('.tw-fl[data-f="'+home.fl+'"]'); c.fl=T.N; c.x=(T.IW+T.SH)/2-T.CW/2; c.y=T.flY(T.N)-c.h; place(c,0); T.vis.add(T.N); c.el.classList.remove('off'); R.scrollTop=R.scrollHeight;
  try{ await wait(700); if(g!==GEN) return; say(c,'มาอยู่ด้วยคนนะ 🧳',2000); await wait(1700); if(g!==GEN) return; await walk(c,T.SH+4); const p=ride(c,home.fl,g); setTimeout(()=>{ if(g===GEN&&f) f.scrollIntoView({block:'center',behavior:'smooth'}); },500); await p; if(g!==GEN) return; await walk(c,home.x0+Math.max(8,(home.w-T.CW)/2)); say(c,'ห้องสวยมาก ✨',2400); } finally { c.busy=false; } }
/* เครื่องมือให้ towerlife.js ใช้: เดิน พูด ขึ้นลิฟต์ โดยเลิกเองเมื่อตึกถูกวาดใหม่ */
function lifeApi(g){ const ok=()=>g===GEN&&!!T, free=c=>T.chars.filter(o=>o!==c&&!o.out&&!o.guest&&!o.pet&&!o.busy&&o.fl===o.home.fl&&T.vis.has(o.fl));
  const side=(c,o)=>Math.max(T.SH*.4,o.x+T.CW*1.95<T.IW&&(c.x>o.x||o.x<T.SH+T.CW)?o.x+T.CW*.95:o.x-T.CW*.95);
  /* ไฟเวทีทั้งชั้น: disco ไฟดิสโก้ · spot ไฟส่องนักร้อง · sad ฝนตกในใจ */
  const stage=(c,k)=>{ if(!ok()||matchMedia('(prefers-reduced-motion:reduce)').matches) return ()=>{}; const e=document.createElement('div'); e.className='tw-stg '+k; e.style.cssText='left:'+T.SH+'px;top:'+(c.fl*T.FH)+'px;width:'+(T.IW-T.SH)+'px;height:'+(T.FH-5)+'px;--sx:'+(c.x+T.CW/2-T.SH).toFixed(0)+'px'; e.innerHTML=k==='disco'?'<i></i><i></i><i></i><b>🪩</b>':k==='sad'?'<b>🌧️</b>':''; T.body.appendChild(e); requestAnimationFrame(()=>e.classList.add('on')); return ()=>{ e.classList.remove('on'); setTimeout(()=>e.remove(),350); }; };
  return {T,stage,cw:T.CW,ok,say:(c,t,m)=>{ if(ok()) say(c,t,m); },wait,walk:async(c,x)=>{ if(ok()) await walk(c,Math.max(T.SH*.3,Math.min(T.IW-T.CW-4,x))); },others:free,near:c=>free(c).filter(o=>o.fl===c.fl).sort((a,b)=>Math.abs(a.x-c.x)-Math.abs(b.x-c.x)),side,lift:()=>T.visits<2,
    go:async(c,o)=>{ T.visits++; try{ if(o.fl!==c.fl){ await walk(c,T.SH+4); if(!ok()) return false; await ride(c,o.fl,g); } if(!ok()) return false; await walk(c,side(c,o)); return ok(); } finally { if(ok()) T.visits--; } },
    back:async c=>{ if(c.fl!==c.home.fl){ await walk(c,T.SH+4); if(!ok()) return; await ride(c,c.home.fl,g); } if(ok()) await walk(c,spot(c.home)); }}; }
async function visit(c,g){
  if(T.visits>1) return; const free=T.chars.filter(o=>o!==c&&!o.out&&!o.guest&&!o.busy&&o.fl===o.home.fl), near=free.filter(o=>T.vis.has(o.fl)), others=near.length?near:free; if(!others.length) return;
  const same=others.filter(o=>o.d.sec===c.d.sec), o=pick(same.length&&Math.random()<.5?same:others); c.busy=o.busy=true; T.visits++;
  try{
    if(o.fl!==c.fl){ await walk(c,T.SH+4); await ride(c,o.fl,g); }
    if(g!==GEN) return;
    const right=o.x+T.CW*1.95<T.IW, tx=right&&(c.x>o.x||o.x<T.SH+T.CW)?o.x+T.CW*.95:o.x-T.CW*.95; await walk(c,Math.max(T.SH*.4,tx)); if(g!==GEN) return;
    const k=(c.d.chg>=1.5&&o.d.chg>=0)?'up':(c.d.chg<=-1.5)?'dn':'any', P=pick(TALK[k]);
    const a1=(k==='any'||Math.random()<.4)&&line(c.d,'chat',o.d)||(k!=='any'&&line(c.d,k))||P[0], a2=line(o.d,'reply',c.d)||P[1];
    say(c,a1,2500); await wait(2600); if(g!==GEN) return; say(o,a2,2500); await wait(2600); if(g!==GEN) return;
    if(c.fl!==c.home.fl){ await walk(c,T.SH+4); await ride(c,c.home.fl,g); }
    if(g===GEN) await walk(c,spot(c.home));
  } finally { c.busy=o.busy=false; if(g===GEN&&T) T.visits--; } }
function stop(){ GEN++; if(T&&T.io) T.io.disconnect(); T=null; document.documentElement.classList.remove('tower-on'); const sc=document.getElementById('scene'); if(sc) sc.setAttribute('aria-hidden','true'); }
/* หมุนจอ/ย่อหน้าต่าง: จัดห้องใหม่ */
let RZ=0, RW0=innerWidth; addEventListener('resize',()=>{ if(!T||innerWidth===RW0) return; RW0=innerWidth; clearTimeout(RZ); RZ=setTimeout(()=>{ if(T&&T.ctx.again) T.ctx.again(); },250); });
/* ใช้ทดสอบ: สั่งให้ตัวละครเล่นเรื่องที่ระบุ */
const play=async(k,t)=>{ const c=T&&T.chars.find(x=>x.d.t===t); if(!c||!window.TWLIFE) return false; c.busy=true; T.fun++; try{ return await TWLIFE.S[k](c,lifeApi(GEN)); } finally { c.busy=false; if(T) T.fun--; } };
window.TOWER={play,render,stop,plan,mktOpen,SEC,DEF,SKY,FAR,phase};
})();
