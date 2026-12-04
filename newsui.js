/* ข้อมูลรายหุ้นถูกรวมเป็นก้อนตามตัวอักษรแรก (hb/A.json, nb/A.json) โหลดก้อนเดียวใช้ได้หลายตัว */
const BUNDLES={};
function bundleGet(dir,k){ const g=dir+'/'+k[0].toUpperCase(); if(!BUNDLES[g]) BUNDLES[g]=fetch(g+'.json').then(r=>r.ok?r.json():null).catch(()=>null); return BUNDLES[g].then(o=>o&&o[k]||null); }
/* แสดงข่าวล่าสุดต่อหุ้น (ไฟล์ news/<T>.json ที่บอทดึงทุกวัน) ใช้ร่วมกันทุกหน้า */
const NEWS_POS=/\b(beat|beats|surge|surges|soar|soars|jump|jumps|rall(y|ies)|record|upgrade[sd]?|raises?|boost|wins?|won|strong|profit|growth|bullish|outperform|buy rating|tops|higher|gains?|approval|approved|partnership|deal)\b/i;
const NEWS_NEG=/\b(miss|misses|fall|falls|drop|drops|plunge|plunges|slump|sink|sinks|tumble|downgrade[sd]?|cut|cuts|lawsuit|sue[sd]?|probe|investigation|recall|loss|losses|weak|bearish|layoffs?|fine[sd]?|warn(s|ing)?|lower|decline[sd]?|crash|fraud|delay(s|ed)?|halt)\b/i;
function newsMood(title){ if(title&&typeof title==='object') title=title.en||title.t; const p=NEWS_POS.test(title), n=NEWS_NEG.test(title); return p&&!n?1 : n&&!p?-1 : 0; }
function newsAgo(ts){ if(!ts) return ''; const s=Date.now()/1000-ts; if(s<3600) return Math.max(1,Math.round(s/60))+' นาทีที่แล้ว'; if(s<86400) return Math.round(s/3600)+' ชม.ที่แล้ว'; return Math.round(s/86400)+' วันที่แล้ว'; }
const newsEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ภาษาข่าว: 'th' (ค่าเริ่มต้น ใช้คำแปลที่บอทแปลไว้) หรือ 'en' (ต้นฉบับ)
   สลับพาดหัวที่ต้นทาง: x.t = ภาษาที่เลือก, x.en = ต้นฉบับเสมอ (ใช้วิเคราะห์ข่าวดี/ร้าย) → ทุกจุดที่แสดงข่าว รวมคำพูดตัวละคร เปลี่ยนตามเอง */
const NEWS_LANG=(()=>{ try{ return localStorage.getItem('newsLang')||'th'; }catch(e){ return 'th'; } })();
function newsLoc(x){ if(!x||typeof x!=='object'||x._loc) return x; x._loc=1; if(x.en==null) x.en=x.t; if(NEWS_LANG==='th'&&x.th) x.t=x.th; return x; }
function newsLocData(J){ try{ (J.stocks||[]).forEach(d=>{ newsLoc(d.nw); newsLoc(d.nwx); }); ((J.macro&&J.macro.news)||[]).forEach(newsLoc); }catch(e){} return J; }
function setNewsLang(l){ try{ localStorage.setItem('newsLang',l); }catch(e){} location.reload(); }
const newsTrUrl=u=>'https://translate.google.com/translate?sl=auto&tl=th&u='+encodeURIComponent(u);
const NEWS_CACHE={};
async function loadNews(t){
  if(NEWS_CACHE[t]) return NEWS_CACHE[t];
  try{ const k=t.replace('.','-'), b=await bundleGet('nb',k); if(b){ b.forEach(newsLoc); return NEWS_CACHE[t]=b; } const r=await fetch('news/'+k+'.json'); if(!r.ok) throw 0; const a=await r.json(); (a||[]).forEach(newsLoc); return NEWS_CACHE[t]=a; }catch(e){ return NEWS_CACHE[t]=null; }
}
const TOPIC_TH={earn:'งบการเงิน',guide:'ประมาณการ',rate:'นักวิเคราะห์',legal:'คดี/สอบสวน',deal:'ดีลธุรกิจ',exec:'ผู้บริหาร',cash:'ปันผล/ซื้อคืน',china:'จีน/ภาษีนำเข้า',drug:'ยา/FDA',ai:'AI/ชิป',jobs:'ปลดพนักงาน',prod:'สินค้า/บริการ',gen:'ทั่วไป'};
const fmtP=v=>(v>=0?'+':'')+v.toFixed(2)+'%';
function impHTML(x){
  if(x.imp==null) return '<span class="impw">รอตลาดเปิด ยังไม่มีผลต่อราคา</span>';
  const ab=x.mk!=null?x.imp-x.mk:null;
  return '<span class="imp '+(x.imp>=0?'pos':'neg')+'">หุ้น '+fmtP(x.imp)+'</span>'+(x.mk!=null?'<span class="impm">ตลาด '+fmtP(x.mk)+'</span><span class="impm">ส่วนต่าง <b class="'+(ab>=0?'pos':'neg')+'">'+fmtP(ab)+'</b></span>':'')+'<span class="impm">วันที่ '+x.day+'</span>';
}
function newsListHTML(items,max,compact){
  if(items==null) return '<div class="nwempty">ยังไม่มีไฟล์ข่าวของหุ้นตัวนี้ (จะมีหลังรอบอัปเดตถัดไป)</div>';
  if(!items.length) return '<div class="nwempty">ไม่มีข่าวใน 14 วันที่ผ่านมา</div>';
  return '<ul class="nwlist">'+items.slice(0,max||8).map(x=>'<li'+(x.rel===0?' class="nwoff"':'')+'><a href="'+newsEsc(x.u)+'" target="_blank" rel="noopener noreferrer">'+(x.rel===0?'<span class="tpc off">ข่าวที่เกี่ยวข้องทางอ้อม</span>':'')+(x.tp&&x.rel!==0?'<span class="tpc">'+(TOPIC_TH[x.tp]||'')+'</span>':'')+newsEsc(x.t)+'</a><small>'+newsEsc(x.p||'')+(x.ts?' · '+newsAgo(x.ts):'')+(x.u?' · <a class="nwtr" href="'+newsEsc(newsTrUrl(x.u))+'" target="_blank" rel="noopener noreferrer">อ่านทั้งข่าวแปลไทย ↗</a>':'')+(NEWS_LANG==='th'&&x.th&&x.en?'<br><span class="nwen">'+newsEsc(x.en)+'</span>':'')+'</small>'+(compact?'':'<div class="impl">'+impHTML(x)+'</div>')+'</li>').join('')+'</ul>'
   +'<div class="nwnote">'+(NEWS_LANG==='th'?'หัวข้อข่าวจาก Yahoo Finance แปลไทยอัตโนมัติ (อาจคลาดเคลื่อน ตัวเล็กคือต้นฉบับ)':'หัวข้อข่าวภาษาอังกฤษจาก Yahoo Finance')+' · ตัวเลขคือราคาปิดวันที่ตลาดรับข่าว เทียบวันก่อนหน้า (ข่าวหลัง 16:00 เวลานิวยอร์กนับเป็นวันถัดไป) · ตลาด = กองทุน SPY · ราคาวันนั้นอาจขยับจากหลายเหตุผล ไม่ใช่จากข่าวนี้ข่าวเดียว · ข่าวสีจาง = Yahoo แปะมาแต่หัวข้อไม่ได้พูดถึงบริษัทนี้ตรงๆ</div>';
}
/* บทพูดภาษาไทยสั้นๆ สำหรับตัวละคร: สร้างจากประเภทข่าว + % ที่ราคาขยับจริง (ไม่แต่งเนื้อหาข่าวเพิ่ม) */
const FLAV={earn:['งบออกมาไม่ปังเลย','งบออกมาปังมาก'],guide:['คาดการณ์ปีหน้าออกมาอ่อน','คาดการณ์ปีหน้าสดใส'],rate:['โดนนักวิเคราะห์หั่นมุมมอง','นักวิเคราะห์อวยยศให้'],legal:['เรื่องคดีกับการสอบสวนอีกแล้ว ไม่น่าเลย','เรื่องคดีคลี่คลาย โล่งอก'],deal:['ดีลนี้ตลาดไม่ชอบ','มีดีลใหญ่เข้ามา'],exec:['ดราม่าผู้บริหารอีกแล้ว','เรื่องผู้บริหารเป็นข่าวดี'],cash:['เรื่องปันผลไม่ถูกใจตลาด','แจกปันผลหรือซื้อหุ้นคืน'],china:['เรื่องจีนกับภาษีนำเข้าอีกแล้ว ปวดหัว','เรื่องจีนคลี่คลาย'],drug:['ผลทดลองยาไม่สวย','ยาผ่านฉลุย'],ai:['กระแส AI ไม่ช่วยรอบนี้','กระแส AI พาบิน'],jobs:['ต้องปลดพนักงาน เศร้า','ปรับโครงสร้างแล้วตลาดชอบ'],prod:['สินค้าใหม่ตลาดไม่ปลื้ม','สินค้าใหม่ตลาดชอบ'],gen:['มีข่าวไม่ค่อยดี','มีข่าวดีเข้ามา']};
function newsOf(d){ return d.nwx||(d.nw&&d.nw.rel!==0?d.nw:null)||null; }
function newsSelfLines(d){
  const x=newsOf(d); if(!x) return [];
  const tp=TOPIC_TH[x.tp]||'ทั่วไป', q='“'+(x.t.length>50?x.t.slice(0,48)+'…':x.t)+'”';
  const tpx=x.tp==='gen'?'':(/^[A-Za-z]/.test(tp)?' ':'')+tp;
  if(x.imp==null) return ['มีข่าว'+tpx+'ของผมออกมา รอลุ้นตลาดเปิด 👀 '+q];
  const v=x.imp, f=FLAV[x.tp]||FLAV.gen;
  if(v<=-5) return [f[0]+' ร่วง '+fmtP(v)+' วันเดียว T-T', f[0]+'… '+fmtP(v)+' เจ็บจัง 😭'];
  if(v<=-2) return [f[0]+' ย่อไป '+fmtP(v)+' 😓', 'ข่าว'+(/^[A-Za-z]/.test(tp)?' ':'')+tp+'ทำผม '+fmtP(v)+' 😓 '+q];
  if(v>=5) return [f[1]+' บินไป '+fmtP(v)+' วันเดียว 🚀🚀', 'ใครอ่านข่าวผมยัง '+fmtP(v)+' 😎'];
  if(v>=2) return [f[1]+' ขึ้นไป '+fmtP(v)+' 😎', 'ข่าว'+(/^[A-Za-z]/.test(tp)?' ':'')+tp+'ดันผม '+fmtP(v)+' '+q];
  return ['มีข่าว'+tpx+' แต่ราคาแทบไม่ขยับ ('+fmtP(v)+') 😐 '+q];
}
function newsBanter(a,b){
  const x=newsOf(b); if(!x||x.imp==null||Math.abs(x.imp)<2) return null;
  const tp=TOPIC_TH[x.tp]||'ทั่วไป', f=FLAV[x.tp]||FLAV.gen;
  if(x.imp<0) return [pickN(['อ่าว ว่าไง '+b.t+' ข่าว'+tp+'มาแรงเลยนะ 👀','เห็นข่าว'+tp+'ของนายแล้ว '+fmtP(x.imp)+' เลยเหรอ 😳','ร่วง '+fmtP(x.imp)+' วันเดียว ไหวไหมเพื่อน 🫠']), f[0]+' T-T'];
  return [pickN(['ข่าว'+(/^[A-Za-z]/.test(tp)?' ':'')+tp+'ดันนาย '+fmtP(x.imp)+' อิจฉาจัง 😤','เห็นข่าวนายแล้ว '+fmtP(x.imp)+' เลี้ยงข้าวด้วย 🍜']), f[1]+' 😎'];
}
const pickN=a=>a[Math.floor(Math.random()*a.length)];
const NEWS_CSS='.nwlist{list-style:none;margin:0;padding:0}.nwlist li{padding:7px 0;border-bottom:1px solid rgba(128,128,128,.2)}.nwlist a{color:inherit;text-decoration:none;font-size:13px;line-height:1.45;display:block}.nwlist a:hover{text-decoration:underline}.nwlist small{display:block;font-size:11px;opacity:.65;margin-top:2px}.nwm{display:inline-block;width:16px;font-size:11px;opacity:.7}.nwm.pos{color:#1a9a55;opacity:1}.nwm.neg{color:#c43b30;opacity:1}.nwempty,.nwnote{font-size:11px;opacity:.65;margin-top:6px}.tpc{display:inline-block;font-size:10px;font-weight:700;padding:0 6px;margin-right:6px;border-radius:6px;background:rgba(47,125,225,.12);color:#1f5fbf;vertical-align:1px}.impl{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:4px;font-size:11px;align-items:center}.imp{font-weight:800;padding:1px 7px;border-radius:6px;color:#fff}.imp.pos{background:#1a9a55}.imp.neg{background:#c43b30}.impm{opacity:.75}.impm b.pos{color:#1a9a55}.impm b.neg{color:#c43b30}.impw{opacity:.6}.nwoff{opacity:.55}.tpc.off{background:rgba(128,128,128,.15);color:inherit}';
(function(){ try{ const st=document.createElement('style'); st.textContent=NEWS_CSS; document.head.appendChild(st); }catch(e){} })();
