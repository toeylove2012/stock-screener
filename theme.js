/* ธีมตามเทศกาลจริง: ตัวละครทุกตัวแต่งตัว + ของประดับในเมือง + สีเว็บ เปลี่ยนเองตามวันที่
   ดูตัวอย่างธีมอื่นได้ด้วย ?theme=halloween (christmas newyear cny valentine songkran july4 halloween loykrathong thanksgiving) */
const THEME=(()=>{
  const now=new Date(), y=now.getFullYear(), md=(m,d)=>m*100+d, today=md(now.getMonth()+1,now.getDate());
  const inR=(a,b)=>a<=b?today>=a&&today<=b:today>=a||today<=b;
  // วันที่ขึ้นกับปฏิทินจันทรคติ (ตรวจจากแหล่งข่าว/ปฏิทินแล้ว)
  const CNY={2026:[2,17],2027:[2,6],2028:[1,26],2029:[2,13],2030:[2,3]}[y], LOY={2026:[11,25],2027:[11,14],2028:[11,2],2029:[11,21],2030:[11,10]}[y];
  const near=(p,b,a)=>{ if(!p) return false; const t=new Date(y,p[0]-1,p[1]), d=(new Date(y,now.getMonth(),now.getDate())-t)/864e5; return d>=-b&&d<=a; };
  const tg=(()=>{ const d=new Date(y,10,1), off=(4-d.getDay()+7)%7; return new Date(y,10,1+off+21); })();   // พฤหัสที่ 4 ของ พ.ย.
  const isTG=Math.abs((new Date(y,now.getMonth(),now.getDate())-tg)/864e5)<=2;
  const q=(location.search.match(/[?&]theme=([a-z0-9]+)/)||[])[1];
  const k=q||(inR(md(12,27),md(1,3))?'newyear':inR(md(12,1),md(12,26))?'christmas':near(CNY,3,4)?'cny':inR(md(2,12),md(2,14))?'valentine':inR(md(4,12),md(4,16))?'songkran'
    :inR(md(7,1),md(7,4))?'july4':inR(md(10,24),md(10,31))?'halloween':near(LOY,2,1)?'loykrathong':isTG?'thanksgiving':null);
  const T={
    christmas:{n:'คริสต์มาส',e:'🎄',c1:'#d6303f',c2:'#1f8a4c',g:'🎄❄️🎁⭐🔔',msg:'ทุกคนใส่หมวกซานต้ารับคริสต์มาส'},
    newyear:{n:'ปีใหม่',e:'🎆',c1:'#e8a400',c2:'#2b3a8c',g:'🎆🥳✨🎉🎊',msg:'ทุกคนใส่หมวกปาร์ตี้ฉลองปีใหม่'},
    cny:{n:'ตรุษจีน',e:'🧧',c1:'#d0202e',c2:'#e8a400',g:'🧧🏮🍊✨🐉',msg:'ทุกคนใส่หมวกจีนถือซองแดง'},
    valentine:{n:'วาเลนไทน์',e:'💘',c1:'#ff4f8b',c2:'#c2185b',g:'💘🌹💌💕🍫',msg:'ทุกคนใส่ที่คาดผมหัวใจ'},
    songkran:{n:'สงกรานต์',e:'💦',c1:'#1e9be8',c2:'#ff8a3a',g:'💦🌸🔫🌼💧',msg:'ทุกคนใส่มาลัยดอกไม้ถือปืนฉีดน้ำ'},
    july4:{n:'วันชาติอเมริกา',e:'🇺🇸',c1:'#c8283a',c2:'#2a4a9c',g:'🎆⭐🎇🗽✨',msg:'ทุกคนใส่หมวกทรงสูงลายดาว'},
    halloween:{n:'ฮาโลวีน',e:'🎃',c1:'#f07a1a',c2:'#5b2a86',g:'🎃🦇👻🕸️🍬',msg:'ทุกคนใส่หมวกแม่มดถือถังขนม'},
    loykrathong:{n:'ลอยกระทง',e:'🪷',c1:'#e8a400',c2:'#2a6fb0',g:'🪷🕯️🌕✨🏮',msg:'ทุกคนถือกระทงมาลอยด้วยกัน'},
    thanksgiving:{n:'วันขอบคุณพระเจ้า',e:'🦃',c1:'#b8631d',c2:'#7a4a1f',g:'🦃🥧🍂🌽🍁',msg:'ทุกคนใส่หมวกขอบคุณพระเจ้าถือพาย'},
  }[k];
  return T?Object.assign({k},T):null;
})();
/* ---------- ของสวมบนหัว / ถือข้างตัว (วาดเองทั้งหมด พิกัดกล่อง 40x40 ฐานหมวกอยู่ที่ y=40) ---------- */
const TK='#2b2840';
const HATS={
  christmas:'<path d="M4 34 Q14 4 34 6 Q40 7 38 14 Q30 12 26 20 L36 34Z" fill="#d6303f" stroke="'+TK+'" stroke-width="2"/><rect x="0" y="31" width="40" height="9" rx="4.5" fill="#fff" stroke="'+TK+'" stroke-width="2"/><circle cx="37" cy="15" r="5" fill="#fff" stroke="'+TK+'" stroke-width="2"/>',
  newyear:'<path d="M9 38 L20 2 L31 38Z" fill="#ffd23f" stroke="'+TK+'" stroke-width="2"/><path d="M13 26 L27 26 M16 16 L24 16" stroke="#5fa2f5" stroke-width="4"/><circle cx="20" cy="3" r="4" fill="#ff5c7a" stroke="'+TK+'" stroke-width="1.6"/>',
  cny:'<path d="M3 38 Q4 18 20 16 Q36 18 37 38Z" fill="#d0202e" stroke="'+TK+'" stroke-width="2"/><path d="M4 33 H36" stroke="#e8a400" stroke-width="4"/><circle cx="20" cy="13" r="4.5" fill="#e8a400" stroke="'+TK+'" stroke-width="1.6"/>',
  valentine:'<path d="M2 38 Q20 26 38 38" fill="none" stroke="#c2185b" stroke-width="3.5"/><path d="M10 33 L8 14 M30 33 L32 14" stroke="'+TK+'" stroke-width="1.6"/><path d="M8 16 C2 10 6 3 10 7 C14 3 18 10 8 16Z M32 16 C26 10 30 3 34 7 C38 3 42 10 32 16Z" fill="#ff4f8b" stroke="'+TK+'" stroke-width="1.5"/>',
  songkran:[0,1,2,3,4,5,6].map(i=>'<circle cx="'+(3+i*5.7)+'" cy="'+(36-Math.sin(i/6*Math.PI)*6)+'" r="4.6" fill="'+['#ff8fbd','#ffd23f','#fff','#ff8a3a','#c27df0','#fff','#ff8fbd'][i]+'" stroke="'+TK+'" stroke-width="1.3"/>').join(''),
  july4:'<rect x="9" y="6" width="22" height="28" rx="2" fill="#fff" stroke="'+TK+'" stroke-width="2"/><path d="M13 7 V33 M20 7 V33 M27 7 V33" stroke="#c8283a" stroke-width="3"/><rect x="9" y="25" width="22" height="7" fill="#2a4a9c"/><path d="M15 28.5 h1 M20 28.5 h1 M25 28.5 h1" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="1" y="33" width="38" height="6" rx="3" fill="#2a4a9c" stroke="'+TK+'" stroke-width="2"/>',
  halloween:'<path d="M12 33 L22 2 Q24 -1 26 4 L30 10 L28 12 L28 33Z" fill="#3b2357" stroke="'+TK+'" stroke-width="2" stroke-linejoin="round"/><path d="M12 28 H28 V33 H12Z" fill="#f07a1a"/><ellipse cx="20" cy="35" rx="20" ry="5" fill="#3b2357" stroke="'+TK+'" stroke-width="2"/>',
  loykrathong:'<path d="M4 34 Q20 22 36 34" fill="#e8a400" stroke="'+TK+'" stroke-width="1.6"/>'+[0,1,2,3,4].map(i=>'<path d="M'+(8+i*6)+' 33 Q'+(11+i*6)+' 22 '+(14+i*6)+' 33Z" fill="#ff9ec4" stroke="'+TK+'" stroke-width="1.2"/>').join(''),
  thanksgiving:'<rect x="9" y="8" width="22" height="26" rx="2" fill="#2b2b33" stroke="'+TK+'" stroke-width="2"/><rect x="9" y="25" width="22" height="5" fill="#7a4a1f"/><rect x="16" y="24" width="8" height="7" fill="none" stroke="#ffd23f" stroke-width="2"/><rect x="1" y="33" width="38" height="6" rx="3" fill="#2b2b33" stroke="'+TK+'" stroke-width="2"/>',
};
const ITEMS={   // ของถือ วางมุมล่างขวาของตัว (กล่อง 24x24 ฐานที่ y=24)
  christmas:'<rect x="3" y="9" width="18" height="15" rx="2" fill="#1f8a4c" stroke="'+TK+'" stroke-width="1.8"/><path d="M12 9 V24 M3 15 H21" stroke="#ffd23f" stroke-width="3"/><path d="M12 9 C6 2 4 8 12 9 C20 8 18 2 12 9Z" fill="#ffd23f" stroke="'+TK+'" stroke-width="1.2"/>',
  newyear:'<path d="M6 24 L14 8" stroke="'+TK+'" stroke-width="2"/><g stroke="#ffd23f" stroke-width="2">'+[0,1,2,3,4,5].map(i=>{ const a=i/6*6.28; return '<path d="M14 8 l'+(Math.cos(a)*7).toFixed(1)+' '+(Math.sin(a)*7).toFixed(1)+'"/>'; }).join('')+'</g>',
  cny:'<rect x="5" y="4" width="14" height="20" rx="2" fill="#d0202e" stroke="'+TK+'" stroke-width="1.8"/><circle cx="12" cy="12" r="3.5" fill="#e8a400"/>',
  valentine:'<path d="M12 22 C0 12 4 2 12 8 C20 2 24 12 12 22Z" fill="#ff4f8b" stroke="'+TK+'" stroke-width="1.8"/>',
  songkran:'<path d="M2 12 H16 L20 9 V15 L16 14 H8 L6 22 H2Z" fill="#1e9be8" stroke="'+TK+'" stroke-width="1.6" stroke-linejoin="round"/><circle cx="22" cy="12" r="1.5" fill="#7fd3ff"/>',
  july4:'<path d="M5 24 V2" stroke="'+TK+'" stroke-width="1.8"/><rect x="5" y="2" width="16" height="11" fill="#fff" stroke="'+TK+'" stroke-width="1.3"/><path d="M5 5 H21 M5 9 H21" stroke="#c8283a" stroke-width="2"/><rect x="5" y="2" width="7" height="6" fill="#2a4a9c"/>',
  halloween:'<ellipse cx="12" cy="16" rx="10" ry="8" fill="#f07a1a" stroke="'+TK+'" stroke-width="1.8"/><path d="M7 14 l2 -2 l2 2 M13 14 l2 -2 l2 2 M8 19 Q12 22 16 19" stroke="'+TK+'" stroke-width="1.5" fill="none"/><path d="M4 12 Q12 0 20 12" fill="none" stroke="'+TK+'" stroke-width="1.5"/>',
  loykrathong:'<path d="M1 18 Q12 26 23 18 Z" fill="#6aa84f" stroke="'+TK+'" stroke-width="1.5"/>'+[0,1,2].map(i=>'<path d="M'+(5+i*5)+' 18 Q'+(7.5+i*5)+' 10 '+(10+i*5)+' 18Z" fill="#ff9ec4" stroke="'+TK+'" stroke-width="1"/>').join('')+'<path d="M12 12 V5" stroke="#fff3c4" stroke-width="2"/><path d="M12 5 q-2 -3 0 -5 q2 2 0 5" fill="#ffb02e"/>',
  thanksgiving:'<path d="M1 16 H23 L20 23 H4Z" fill="#c98a3c" stroke="'+TK+'" stroke-width="1.6"/><path d="M2 16 Q12 8 22 16" fill="#e8b25c" stroke="'+TK+'" stroke-width="1.6"/>',
};
/* ตำแหน่งกล่องตัวละครที่วัดไว้ล่วงหน้าสำหรับทุก prop (129 แบบ) และ archetype (12 แบบ) — 0 DOM layout!
   (fallback เป็น batched thMeasureMany เฉพาะกรณีเจอ prop ใหม่ที่ไม่อยู่ในตาราง) */
const THEME_PROP_BB={chip:[28.5,37,63,63],cpu:[28.5,37,63,63],wafer:[30.8,39.3,58.5,58.5],memory:[28.5,52.8,63,38.3],phone:[42,37,36,63],laptop:[28.5,46,63,47.3],cloud:[28.5,45,65.4,41.5],shield:[33,37,54,63],compass:[30.8,34.8,60.8,63],code:[28.5,43.8,63,49.5],database:[35.3,39.3,49.5,58.5],network:[30.8,43.3,58.5,50],server:[37.5,37,45,63],storage:[33,41.5,54,54],chartup:[28.5,39.3,63,58.5],card:[28.5,48.3,63,42.8],coin:[35.3,39.3,49.5,58.5],vault:[30.8,39.3,58.5,58.5],bell:[37.5,37,45,60.8],umbrella:[28.5,41.5,63,56.3],briefcase:[30.8,41.5,58.5,54],crypto:[30.8,39.3,58.5,58.5],pill:[29.6,38.6,67.6,57.7],syringe:[30.1,41.4,59.8,54.3],heart:[30.6,40.2,58.8,55.3],dna:[43.4,37,33.2,63],microscope:[36.7,37.1,48.1,58.4],flask:[34.6,39.3,50.8,58.5],tooth:[30.8,41.5,51.7,54.2],hospital:[33,50.5,54,47.3],shieldplus:[33,37,54,63],paw:[34.6,40.8,50.9,54.7],robotarm:[27.6,43.8,57.1,56.3],play:[28.5,43.8,63,49.5],gamepad:[26.3,55,67.5,35.5],megaphone:[33,43.8,52.9,49.5],tower:[41.8,39.3,36.3,60.8],news:[30.8,41.5,58.5,54],search:[33,41.5,56.3,56.3],chat:[28.5,46,63,49.5],ticket:[30.8,52.8,58.5,31.5],car:[33,57.2,54,38.3],evplug:[33,34.8,54,60.8],burger:[30.2,43.8,59.6,47.8],coffee:[35.3,37,51.8,56.3],pizza:[30.8,38.2,58.5,59.6],burrito:[27.9,45.8,65,47.5],chicken:[40.3,39,42.6,61.5],cart:[28.5,41.5,58.5,50.2],box:[30.8,41.5,58.5,58.5],shoe:[30.8,57.3,58.5,36],shirt:[30.8,39.3,58.5,58.5],handbag:[35.3,48.3,49.5,47.3],bed:[30.8,40,58.5,53.2],ship:[28.5,39.3,63,59.6],plane:[28.5,48.3,63.8,47.3],globe:[30.8,39.3,58.5,58.5],dice:[33,41.5,54,54],hammer:[29.3,41.1,52.3,56.9],wrench:[32.3,39.3,59.2,59.2],toy:[30.8,39.3,58.5,54],build:[30.8,37,60.8,58.5],lipstick:[43.4,37,33.2,63],watch:[39.8,34.8,40.5,67.5],soda:[42,34.8,36,65.3],can:[42,39.3,36,58.5],bottle:[42,34.8,36,65.3],beer:[33,39.1,54,58.6],cereal:[37.5,39.3,45,58.5],meat:[32.8,42.7,51.7,50.6],candy:[30.8,50.5,58.5,36],soap:[42,40.6,48.2,57.2],grain:[40.1,33.6,39.7,66.4],leaf:[34.6,39.3,52.4,56.3],truck:[28.5,52.8,63,40.5],train:[30.8,39.3,58.5,60.8],excavator:[28.5,46,65.3,49.5],tractor:[33,48.3,55.1,49.5],rocket:[39.8,37,40.5,63],jet:[30.8,37,58.5,63],badge:[37.5,37,45,65.3],fan:[28.5,41.5,63,54],bin:[35.3,39.3,49.5,58.5],elevator:[33,39.3,54,58.5],paycheck:[28.5,50.5,63,38.3],pin:[37.5,37,45,63],tools:[29.7,41.5,57.3,59.5],bolt:[37.5,37,45,63],drop:[37.5,37,45,65.3],flame:[39.8,37,40.5,58.5],wind:[35.3,37,45,63],solar:[30.8,37,58.5,63],atom:[30.8,37.5,58.5,61.9],key:[29.9,43.8,57.1,51.8],building:[39.8,39.3,40.5,60.8],apartment:[33,41.5,54,56.3],warehouse:[28.5,43.8,63,54],locker:[30.8,43.8,58.5,51.8],mall:[28.5,43.8,63,54],vaultbox:[33,46,54,49.5],casino:[30.8,39.3,58.5,58.5],paint:[35.3,38.7,59,58.3],gold:[30.8,52.8,58.5,38.3],steel:[30.8,52.8,58.5,31.5],copper:[30.8,39.3,58.5,58.5],sprout:[37.5,37,45,64.5],cardbox:[33,41.5,54,54],rock:[30.8,55,58.5,36],tree:[35.3,37,49.5,63],cylinder:[43.4,37,33.2,63],barrel:[39.8,39.3,40.5,58.5],pumpjack:[30.8,52.8,58.5,45],pipe:[28.5,46,54,54],fuel:[34.4,46,48.1,51.8],drill:[33,52.8,60.8,47.3],map:[30.8,41.5,58.5,54],calc:[37.5,37,45,63],people:[30.8,46,58.5,49],scale:[26.3,41.5,69.8,54],scanner:[28.5,46,63,45],bulb2:[41.2,37,37.7,58.5],gauge:[30.8,52.8,58.5,33.8],lock:[37.5,39.3,45,58.5],laser:[27.6,55,63.8,28.5],cable:[26.3,37,65.3,65.3],glass:[42,39.3,36,58.5],film:[30.8,41.5,58.5,54],bandaid:[27.7,41.2,65.8,56.4],wrestle:[39.8,43.8,40.5,51.8]};
const THEME_ARCH_BB={robot:[28,20,64,86],banker:[24,12,72,94],doctor:[24,22,72,84],tv:[22,15,76,91],bag:[23,28,74,78],fruit:[22,24,76,82],gear:[26,22,68,84],bulb:[28,20,64,86],house:[22,26,76,80],crystal:[26,26,68,80],battery:[30,22,60,84],blob:[22,38,76,68]};
const THEME_BB={}, THBB_KEY='thBB1:'+(THEME?THEME.k:'');
let THBB_LS=null, THBB_T=0;
const thHash=s=>{ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); };
function thLS(){ if(THBB_LS) return THBB_LS; try{ THBB_LS=JSON.parse(localStorage.getItem(THBB_KEY)||'{}')||{}; }catch(e){ THBB_LS={}; } return THBB_LS; }
function thSave(){ clearTimeout(THBB_T); THBB_T=setTimeout(()=>{ try{ const o=thLS(), k=Object.keys(o); if(k.length>900) k.slice(0,k.length-900).forEach(x=>delete o[x]); localStorage.setItem(THBB_KEY,JSON.stringify(o)); }catch(e){} },1500); }
function thHost(){ let host=document.getElementById('thMeasure'); if(!host){ host=document.createElement('div'); host.id='thMeasure'; host.style.cssText='position:absolute;left:-9999px;top:0;width:120px;height:120px;visibility:hidden;pointer-events:none;contain:strict'; document.body.appendChild(host); } return host; }
function thKeep(t,h,b){ if(!b||!(b.w>0)) return; THEME_BB[t]=b; thLS()[t]=[h,+b.x.toFixed(2),+b.y.toFixed(2),+b.w.toFixed(2),+b.h.toFixed(2)]; thSave(); }
function thFromLS(t,h){ const v=thLS()[t]; if(v&&v[0]===h){ const b={x:v[1],y:v[2],w:v[3],h:v[4]}; THEME_BB[t]=b; return b; } return null; }
function themeStaticBox(d){
  if(!d) return null;
  if(typeof personaOf==='function'){ const P=personaOf(d); if(P&&P.svg){ const v=P.prop&&THEME_PROP_BB[P.prop]; return v?{x:v[0],y:v[1],w:v[2],h:v[3]}:null; } }
  if(typeof ARCH!=='undefined'){ const a=ARCH[d.sec]||'blob', v=THEME_ARCH_BB[a]||THEME_ARCH_BB.blob; if(v) return {x:v[0],y:v[1],w:v[2],h:v[3]}; }
  return null;
}
/* วัดหลายตัวพร้อมกัน: ใส่ทุกตัวลงกล่องซ่อนก่อน แล้วอ่าน getBBox ต่อกันรวดเดียว (layout ครั้งเดียว) */
function thMeasureMany(items){ if(!items.length||!document.body) return; const host=thHost();
  host.innerHTML=items.map(it=>'<div style="position:absolute;left:0;top:0;width:120px;height:120px">'+it.svg+'</div>').join('');
  const kids=host.children;
  for(let i=0;i<items.length;i++){ const k=kids[i], el=k&&(k.querySelector('.torso')||k.querySelector('.bob')); let b=null; try{ const r=el.getBBox(); b={x:r.x,y:r.y,w:r.width,h:r.height}; }catch(e){} thKeep(items[i].t,items[i].h,b); }
  host.innerHTML=''; }
function themeBox(svg,d){ const t=typeof d==='string'?d:(d&&d.t); if(t&&THEME_BB[t]) return THEME_BB[t];
  if(d&&typeof d==='object'){ const sb=themeStaticBox(d); if(sb){ if(t) THEME_BB[t]=sb; return sb; } }
  if(!document.body||!t) return null;
  const h=thHash(svg), c=thFromLS(t,h); if(c) return c;
  thMeasureMany([{t,h,svg}]); return THEME_BB[t]||null; }
/* เตรียมกล่องหัวแบบ batch เดียวก่อนเรนเดอร์ชุดใหญ่ (fallback เฉพาะตัวที่ไม่อยู่ในตาราง static) */
window.themePrepare=function(list){ if(!THEME||!HATS[THEME.k]||typeof window.CHAR_RAW!=='function'||!Array.isArray(list)||!document.body) return;
  const batch=[], seen=new Set();
  for(let i=0;i<list.length;i++){ const d=list[i]; if(!d||!d.t||THEME_BB[d.t]||seen.has(d.t)) continue; seen.add(d.t);
    const sb=themeStaticBox(d); if(sb){ THEME_BB[d.t]=sb; continue; }
    let svg; try{ svg=window.CHAR_RAW(d); }catch(e){ continue; } if(typeof svg!=='string') continue;
    const h=thHash(svg); if(!thFromLS(d.t,h)) batch.push({t:d.t,h,svg}); }
  if(batch.length) thMeasureMany(batch); };
/* คง API themePrime ไว้เพื่อความเข้ากันได้ (ไม่สร้าง forced layout loop ตอน idle อีกต่อไป) */
window.themePrime=function(list){ window.themePrepare(list); };
function themeDress(svg,d){
  if(!THEME||!d||!HATS[THEME.k]||typeof svg!=='string'||svg.indexOf('</g></svg>')<0) return svg;
  const b=themeBox(svg,d); if(!b) return svg;
  const bot=(svg.match(/class="torso" style="transform-origin:60px ([\d.]+)px"/)||[])[1]||100;
  const hw=Math.max(24,Math.min(46,b.w*.62)), hs=hw/40, cx=b.x+b.w/2, top=b.y;
  const hat='<g transform="translate('+(cx-hw/2).toFixed(1)+' '+(top-hw+hw*.28).toFixed(1)+') rotate(-8 20 40) scale('+hs.toFixed(3)+')">'+HATS[THEME.k]+'</g>';
  const is=Math.max(18,Math.min(26,b.w*.34))/24, ix=Math.min(116-24*is,b.x+b.w-6), iy=Math.min(104,b.y+b.h)-24*is;
  const item=ITEMS[THEME.k]?'<g transform="translate('+ix.toFixed(1)+' '+iy.toFixed(1)+') scale('+is.toFixed(3)+')">'+ITEMS[THEME.k]+'</g>':'';
  return svg.replace(/<\/g><\/svg>$/,'<g class="torso th-acc" style="transform-origin:60px '+bot+'px">'+hat+'</g>'+item+'</g></svg>');
}
if(THEME&&typeof charSVG==='function'){ const _charSVG=charSVG; window.CHAR_RAW=_charSVG; charSVG=function(d){ return themeDress(_charSVG(d),d); }; }
/* ---------- ของประดับในเมือง (มุมเฉียง) ใช้กับช่องว่างในเมือง ---------- */
function themeCityProp(gx,gy,N){
  if(!THEME||typeof iso!=='function') return ''; const p=iso(gx,gy), x=Math.round(p[0]), y=Math.round(p[1]), k=THEME.k, S=(a)=>a;
  const sh='<ellipse cx="'+x+'" cy="'+y+'" rx="34" ry="13" fill="#000" opacity=".15"/>';
  if(k==='christmas'){ let s=sh+'<rect x="'+(x-6)+'" y="'+(y-18)+'" width="12" height="18" fill="#7a4a1f" stroke="'+TK+'" stroke-width="2"/>';
    [[0,60,18],[30,50,40],[58,38,62]].forEach(([w0,hw,h],i)=>{ s+='<path d="M'+(x-hw)+' '+(y-14-h+20)+' L'+x+' '+(y-14-h-34)+' L'+(x+hw)+' '+(y-14-h+20)+'Z" fill="'+['#1f8a4c','#24a05a','#2bb565'][i]+'" stroke="'+TK+'" stroke-width="2.5" stroke-linejoin="round"/>'; });
    [[-28,-40,'#ff5c7a'],[20,-48,'#ffd23f'],[-10,-70,'#5fa2f5'],[14,-88,'#ff5c7a'],[-18,-100,'#ffd23f'],[24,-30,'#5fa2f5']].forEach(([dx,dy,c])=>s+='<circle cx="'+(x+dx)+'" cy="'+(y+dy)+'" r="5" fill="'+c+'" stroke="'+TK+'" stroke-width="1.5"/>');
    return s+'<path d="M'+x+' '+(y-148)+' l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="#ffd23f" stroke="'+TK+'" stroke-width="2"/>'; }
  if(k==='halloween'||k==='thanksgiving') return sh+'<ellipse cx="'+x+'" cy="'+(y-26)+'" rx="40" ry="30" fill="#f07a1a" stroke="'+TK+'" stroke-width="3"/><path d="M'+(x-14)+' '+(y-52)+' Q'+x+' '+(y-20)+' '+(x+14)+' '+(y-52)+'" fill="none" stroke="#c9580f" stroke-width="2.5"/><rect x="'+(x-5)+'" y="'+(y-66)+'" width="10" height="14" rx="3" fill="#4a7a2a" stroke="'+TK+'" stroke-width="2"/>'
    +(k==='halloween'?'<path d="M'+(x-24)+' '+(y-34)+' l8 -9 8 9z M'+(x+8)+' '+(y-34)+' l8 -9 8 9z" fill="'+(N?'#ffe08a':'#3b1d0a')+'"/><path d="M'+(x-22)+' '+(y-18)+' q22 14 44 0 l-6 6 -6 -5 -6 5 -6 -5 -6 5 -6 -5z" fill="'+(N?'#ffe08a':'#3b1d0a')+'"/>':'<path d="M'+(x+30)+' '+(y-8)+' h34 v-22 h-34z" fill="#e8c35a" stroke="'+TK+'" stroke-width="2.5"/><path d="M'+(x+30)+' '+(y-19)+' h34" stroke="#c99a1e" stroke-width="2"/>');
  if(k==='cny'){ let s=sh+'<path d="M'+x+' '+y+' V'+(y-150)+'" stroke="#7a4a1f" stroke-width="7"/><path d="M'+(x-50)+' '+(y-140)+' Q'+x+' '+(y-120)+' '+(x+50)+' '+(y-140)+'" fill="none" stroke="'+TK+'" stroke-width="2"/>';
    [-40,0,40].forEach((dx,i)=>{ const ly=y-132+(i===1?14:6); s+='<path d="M'+(x+dx)+' '+(ly-6)+' v6" stroke="'+TK+'" stroke-width="2"/><ellipse cx="'+(x+dx)+'" cy="'+(ly+14)+'" rx="16" ry="14" fill="#d0202e" stroke="'+TK+'" stroke-width="2"/><rect x="'+(x+dx-8)+'" y="'+(ly-1)+'" width="16" height="4" fill="#e8a400"/><path d="M'+(x+dx)+' '+(ly+28)+' v10" stroke="#e8a400" stroke-width="3"/>'; }); return s; }
  if(k==='valentine'||k==='newyear'||k==='july4'){ let s=sh;
    [[-22,'#ff4f8b',150],[0,k==='july4'?'#fff':'#ffd23f',175],[22,k==='july4'?'#2a4a9c':'#c27df0',140]].forEach(([dx,c,h])=>{ const c2=k==='july4'&&dx<0?'#c8283a':c; s+='<path d="M'+x+' '+(y-6)+' Q'+(x+dx/2)+' '+(y-h/2)+' '+(x+dx)+' '+(y-h)+'" fill="none" stroke="'+TK+'" stroke-width="1.5"/>'
      +(k==='valentine'?'<path d="M'+(x+dx)+' '+(y-h+12)+' c-22 -16 -14 -34 0 -24 c14 -10 22 8 0 24z" fill="'+c+'" stroke="'+TK+'" stroke-width="2"/>':'<ellipse cx="'+(x+dx)+'" cy="'+(y-h-12)+'" rx="15" ry="19" fill="'+c2+'" stroke="'+TK+'" stroke-width="2"/>'); }); return s; }
  if(k==='songkran') return sh+'<ellipse cx="'+x+'" cy="'+(y-4)+'" rx="36" ry="14" fill="#7fd3ff" stroke="'+TK+'" stroke-width="2.5"/><path d="M'+(x-36)+' '+(y-4)+' v-26 a36 14 0 0 0 72 0 v26" fill="#1e9be8" stroke="'+TK+'" stroke-width="2.5"/><ellipse cx="'+x+'" cy="'+(y-30)+'" rx="36" ry="14" fill="#bfe9ff" stroke="'+TK+'" stroke-width="2.5"/><path d="M'+(x-10)+' '+(y-40)+' q-14 -30 -30 -24 M'+(x+8)+' '+(y-40)+' q14 -34 32 -26" stroke="#7fd3ff" stroke-width="5" fill="none" stroke-linecap="round"/>';
  if(k==='loykrathong') return '<ellipse cx="'+x+'" cy="'+y+'" rx="46" ry="20" fill="'+(N?'#2a5c86':'#6ec6f0')+'" stroke="'+TK+'" stroke-width="2"/><path d="M'+(x-26)+' '+(y-4)+' Q'+x+' '+(y+12)+' '+(x+26)+' '+(y-4)+'Z" fill="#6aa84f" stroke="'+TK+'" stroke-width="2"/>'
    +[-16,-6,4,14].map(dx=>'<path d="M'+(x+dx-5)+' '+(y-4)+' Q'+(x+dx)+' '+(y-22)+' '+(x+dx+5)+' '+(y-4)+'Z" fill="#ff9ec4" stroke="'+TK+'" stroke-width="1.5"/>').join('')+'<path d="M'+x+' '+(y-14)+' v-16" stroke="#fff3c4" stroke-width="3"/><path d="M'+x+' '+(y-30)+' q-4 -7 0 -12 q4 5 0 12" fill="#ffb02e"/>';
  return '';
}
/* ---------- สีเว็บ + ราวประดับ + ป้ายเทศกาล ---------- */
(function(){ if(!THEME) return; const T=THEME;
  const css='html[data-theme]{--th1:'+T.c1+';--th2:'+T.c2+'}'
   +'.th-garland{position:fixed;left:0;right:0;top:0;height:20px;z-index:70;pointer-events:none;overflow:hidden;white-space:nowrap;font-size:13px;line-height:20px;letter-spacing:6px;text-align:center;background:linear-gradient(90deg,var(--th1),var(--th2));box-shadow:0 2px 8px rgba(0,0,0,.15)}'
   +'.th-garland span{display:inline-block}'
   +'body.th-on{padding-top:0}body.th-on .hud{top:26px!important}body.th-on header{margin-top:16px}body.th-on header.top{margin-top:20px}'
   +'.th-chip{display:inline-flex;align-items:center;gap:6px;font:700 12px/1 inherit;padding:7px 12px;border-radius:999px;color:#fff;background:linear-gradient(135deg,var(--th1),var(--th2));box-shadow:0 4px 14px rgba(20,30,60,.18);white-space:nowrap}'
   +'.hudbtn,.links a,.btn,.nv,a.back{transition:background .3s}'  /* ธีมเทศกาลตกแต่งได้แค่ของประดับ ปุ่ม/แท็บ/หัวเรื่องใช้สีกลาง (กติกาสีความหมาย: เขียว-แดงไว้บอกราคาเท่านั้น) */
   +'';
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st); document.documentElement.dataset.theme=T.k;
  const mount=()=>{ document.body.classList.add('th-on'); const g=document.createElement('div'); g.className='th-garland'; g.setAttribute('aria-hidden','true'); const e=[...T.g].filter(c=>c.trim()); let h=''; for(let i=0;i<60;i++) h+='<span>'+e[i%e.length]+'</span>'; g.innerHTML=h; document.body.appendChild(g);
    const slot=document.querySelector('.links')||document.querySelector('header .nav')||document.querySelector('header .links'); if(slot){ const c=document.createElement('span'); c.className='th-chip'; c.title=T.msg; c.innerHTML='<i>'+T.e+'</i><span class="lbl"> '+T.n+'</span>'; slot.prepend(c); } };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
})();
