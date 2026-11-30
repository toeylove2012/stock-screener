/* แสดงข่าวล่าสุดต่อหุ้น (ไฟล์ news/<T>.json ที่บอทดึงทุกวัน) ใช้ร่วมกันทุกหน้า */
const NEWS_POS=/\b(beat|beats|surge|surges|soar|soars|jump|jumps|rall(y|ies)|record|upgrade[sd]?|raises?|boost|wins?|won|strong|profit|growth|bullish|outperform|buy rating|tops|higher|gains?|approval|approved|partnership|deal)\b/i;
const NEWS_NEG=/\b(miss|misses|fall|falls|drop|drops|plunge|plunges|slump|sink|sinks|tumble|downgrade[sd]?|cut|cuts|lawsuit|sue[sd]?|probe|investigation|recall|loss|losses|weak|bearish|layoffs?|fine[sd]?|warn(s|ing)?|lower|decline[sd]?|crash|fraud|delay(s|ed)?|halt)\b/i;
function newsMood(title){ const p=NEWS_POS.test(title), n=NEWS_NEG.test(title); return p&&!n?1 : n&&!p?-1 : 0; }
function newsAgo(ts){ if(!ts) return ''; const s=Date.now()/1000-ts; if(s<3600) return Math.max(1,Math.round(s/60))+' นาทีที่แล้ว'; if(s<86400) return Math.round(s/3600)+' ชม.ที่แล้ว'; return Math.round(s/86400)+' วันที่แล้ว'; }
const newsEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NEWS_CACHE={};
async function loadNews(t){
  if(NEWS_CACHE[t]) return NEWS_CACHE[t];
  try{ const r=await fetch('news/'+t.replace('.','-')+'.json'); if(!r.ok) throw 0; return NEWS_CACHE[t]=await r.json(); }catch(e){ return NEWS_CACHE[t]=null; }
}
function newsListHTML(items,max){
  if(items==null) return '<div class="nwempty">ยังไม่มีไฟล์ข่าวของหุ้นตัวนี้ (จะมีหลังรอบอัปเดตถัดไป)</div>';
  if(!items.length) return '<div class="nwempty">ไม่มีข่าวใน 14 วันที่ผ่านมา</div>';
  return '<ul class="nwlist">'+items.slice(0,max||8).map(x=>{ const m=newsMood(x.t);
    return '<li><a href="'+newsEsc(x.u)+'" target="_blank" rel="noopener noreferrer">'+(m>0?'<span class="nwm pos" title="หัวข้อดูเป็นบวก">▲</span>':m<0?'<span class="nwm neg" title="หัวข้อดูเป็นลบ">▼</span>':'<span class="nwm">•</span>')+newsEsc(x.t)+'</a><small>'+newsEsc(x.p||'')+(x.ts?' · '+newsAgo(x.ts):'')+'</small></li>'; }).join('')+'</ul>'
   +'<div class="nwnote">หัวข้อข่าวภาษาอังกฤษจาก Yahoo Finance · ▲▼ เดาจากคำในหัวข้อเท่านั้น ไม่ใช่การวิเคราะห์ · กดเพื่ออ่านต้นฉบับ</div>';
}
const NEWS_CSS='.nwlist{list-style:none;margin:0;padding:0}.nwlist li{padding:7px 0;border-bottom:1px solid rgba(128,128,128,.2)}.nwlist a{color:inherit;text-decoration:none;font-size:13px;line-height:1.45;display:block}.nwlist a:hover{text-decoration:underline}.nwlist small{display:block;font-size:11px;opacity:.65;margin-top:2px}.nwm{display:inline-block;width:16px;font-size:11px;opacity:.7}.nwm.pos{color:#1a9a55;opacity:1}.nwm.neg{color:#c43b30;opacity:1}.nwempty,.nwnote{font-size:11px;opacity:.65;margin-top:6px}';
(function(){ try{ const st=document.createElement('style'); st.textContent=NEWS_CSS; document.head.appendChild(st); }catch(e){} })();
