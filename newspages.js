/* newspages.js — เพจข่าวในฟีด: รวมข่าวทุกแบบไว้ที่เดียว แต่ละแบบเป็นเพจที่โพสต์เอง กดติดตาม/เลิกติดตามได้
   ตัวเลขและข่าวมาจากข้อมูลจริงของเว็บเท่านั้น · npOff = เพจที่เลิกติดตาม (เริ่มต้นติดตามทุกเพจ) · ไม่ใช่คำแนะนำซื้อขาย */
(function(){
const PG=[
 ['news','📰','ข่าวเด่น','#2f6fde','ข่าวจริงของบริษัทที่ราคาขยับแรงสุด พร้อมลิงก์ต้นฉบับ'],
 ['mkt','📈','ตลาดวันนี้','#1a8f5a','ภาพรวมตลาด ดัชนี น้ำมัน ทอง สรุปให้ในโพสต์เดียว'],
 ['move','🎢','ขึ้นแรงลงแรง','#d9541e','ใครขึ้นและลงแรงที่สุดในวันทำการล่าสุด'],
 ['cal','📅','ปฏิทินงบ','#7a4fd0','บริษัทไหนจะประกาศงบเมื่อไหร่'],
 ['tv','📺','ข่าวเช้าหมู่บ้าน','#c92f5c','รายการข่าวการ์ตูน ดูจบใน 1 นาที'],
 ['paper','🗞️','หนังสือพิมพ์','#5b6270','สรุปทั้งสัปดาห์แบบการ์ตูน ออกทุกเสาร์'],
 ['quiz','❓','ทายใจเมือง','#b7791f','คำถามวันละข้อ ตอบแล้วได้เหรียญ']];
const by=Object.fromEntries(PG.map(p=>[p[0],p]));
const nm=d=>String(d.n||'').replace(/,?\s*(Class [A-Z]\b.*|Common Stock.*)$/i,'');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const off=()=>{ try{ const a=JSON.parse(localStorage.getItem('npOff')||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } };
const on=id=>!off().includes(id);
const pc=v=>(v>=0?'+':'')+(+v).toFixed(1)+'%', cls=v=>v>=0?'up':'dn';
const ava=(p,k)=>'<span class="npa" style="width:'+k+'px;height:'+k+'px;font-size:'+Math.round(k*.5)+'px;background:'+p[3]+'">'+p[1]+'</span>';
const btn=(a,t)=>'<button type="button" class="npb" data-npa="'+a+'">'+t+'</button>';
const TM=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'], day=s=>+s.slice(8)+' '+TM[+s.slice(5,7)-1];
/* โพสต์ของแต่ละเพจจากข้อมูลจริง · ไม่มีข้อมูล = ไม่โพสต์ */
function build(c){ const out=[], ts=Date.parse(c.updated)/1000||Date.now()/1000, add=(id,k,h,b,o)=>out.push(Object.assign({id,k,h,b,ts},o||{})), row=d=>'<button type="button" class="npr" data-npa="s:'+esc(d.t)+'">'+c.av(d,34)+'<span><b>'+esc(d.t)+'</b><small>'+esc(nm(d))+'</small></span><em class="'+cls(d.chg)+'">'+pc(d.chg)+'</em></button>';
  /* พาดหัวชวนซื้อขายไม่เอามาลง */
  const now=Date.now()/1000, skip=/\b(buy|sell|should you|upside|price target|stocks? to)\b/i, sc=d=>{ const x=c.news(d); return Math.abs((x.imp||0)-(x.mk||0))*Math.log10((d.mc||1)+10)+(x.tp!=='gen'?2:0)-(now-x.ts)/86400*4; };
  const seen=new Set(); c.data.filter(d=>{ const x=c.news(d); return x&&x.t&&x.u&&now-x.ts<3*86400&&!skip.test(x.t); }).sort((a,b)=>sc(b)-sc(a)).filter(d=>{ const u=c.news(d).u; return !seen.has(u)&&seen.add(u); }).slice(0,3).forEach((d,i)=>{ const x=c.news(d); add('news',i,esc(x.th||x.t),'',{ts:x.ts,link:x,d}); });
  if(c.macro.length){ const S=c.sectors, a=S[0], z=S[S.length-1]; add('mkt',0,c.mood,'<div class="npg">'+c.macro.slice(0,6).map(m=>'<div><small>'+esc(m.lab)+'</small><b class="'+(m.v>=0?'up':'dn')+'">'+esc(m.txt)+'</b></div>').join('')+'</div>'+(a&&z&&a!==z?'<p>กลุ่มที่ขึ้นมากสุด <b class="up">'+esc(a[0])+' '+pc(a[1])+'</b><br>กลุ่มที่แย่สุด <b class="dn">'+esc(z[0])+' '+pc(z[1])+'</b></p>':''),{act:btn('world','🌍 กระทบหุ้นเราไหม')+btn('heat','🗺️ ดูทั้งตลาดเป็นภาพ')}); }
  const M=c.data.filter(d=>d.chg!=null&&!d.old).sort((a,b)=>b.chg-a.chg); if(M.length>6) add('move',0,'ใครขึ้นแรงสุด ใครลงแรงสุด','<div class="npl"><b class="npt up">▲ ขึ้นแรงสุด</b>'+M.slice(0,3).map(row).join('')+'<b class="npt dn">▼ ลงแรงสุด</b>'+M.slice(-3).reverse().map(row).join('')+'</div>');
  const E={}; c.data.forEach(d=>{ const e=c.events[d.t]; if(e&&e.e&&e.e>=c.today) (E[e.e]=E[e.e]||[]).push(d); }); const K=Object.keys(E).sort().slice(0,3);
  if(K.length) add('cal',0,K[0]===c.today?'วันนี้มีบริษัทประกาศงบ':'รอบประกาศงบถัดไป','<div class="npl">'+K.map(k=>{ const L=E[k].sort((a,b)=>(b.mc||0)-(a.mc||0)); return '<div class="npd"><b>'+day(k)+'</b><span>'+L.slice(0,4).map(d=>'<button type="button" class="npc" data-npa="s:'+esc(d.t)+'">'+esc(d.t)+(c.star.has(d.t)?' ⭐':'')+'</button>').join('')+(L.length>4?'<small>และอีก '+(L.length-4)+' บริษัท</small>':'')+'</span></div>'; }).join('')+'</div><p>ช่วงประกาศงบราคามักแกว่งแรงกว่าปกติ วันที่อาจเลื่อนได้</p>');
  add('tv',0,'ข่าวเช้าวันนี้พร้อมฉายแล้ว','<p>สรุปเรื่องเด่นของเมืองหุ้นแบบรายการทีวี</p>',{act:btn('drama','▶ ดูเลย 1 นาที')});
  if(c.paper) add('paper',0,'ฉบับล่าสุดวางแผงแล้ว','<p>สรุปทั้งสัปดาห์แบบหนังสือพิมพ์การ์ตูน</p>',{act:btn('paper','🗞️ เปิดอ่าน')});
  if(c.quiz) add('quiz',0,'ใคร'+esc(c.quiz.q)+'?','<div class="npv">'+[c.quiz.a,c.quiz.b].map(d=>'<div>'+c.av(d,64)+'<b>'+esc(d.t)+'</b><small>'+esc(nm(d))+'</small></div>').join('<i>หรือ</i>')+'</div>',{act:btn('quiz',c.quiz.done?'ดูเฉลย':'ตอบเลย รับเหรียญ')});
  return out; }
const fol=id=>'<button type="button" class="npf'+(on(id)?' on':'')+'" data-npf="'+id+'">'+(on(id)?'ติดตามอยู่':'+ ติดตาม')+'</button>';
const post=(p,ago)=>{ const g=by[p.id]; return '<article class="spost np" data-np="'+p.id+'"><button type="button" class="nph" data-npg="'+p.id+'" aria-label="เปิดเพจ '+g[2]+'">'+ava(g,40)+'</button><div class="sbody"><div class="shead"><button type="button" class="npn" data-npg="'+p.id+'">'+g[2]+'</button> <span>เพจ · '+ago(p.ts)+'</span>'+(on(p.id)?'':fol(p.id))+'</div><div class="nphd">'+p.h+'</div>'+(p.b||'')
   +(p.link?'<div class="npl"><button type="button" class="npc" data-npa="s:'+esc(p.d.t)+'">'+esc(p.d.t)+(p.d.chg!=null?' <em class="'+cls(p.d.chg)+'">'+pc(p.d.chg)+'</em>':'')+'</button></div><a class="slink" href="'+esc(/^https?:/.test(p.link.u)?p.link.u:'#')+'" target="_blank" rel="noopener noreferrer"><b>อ่านต้นฉบับ</b><small>'+esc(p.link.p||'')+' ↗</small></a>':'')+(p.act?'<div class="npact">'+p.act+'</div>':'')+'</div></article>'; };
const rowHTML=()=>'<div class="nprow">'+PG.map(p=>'<button type="button" class="npi'+(on(p[0])?'':' off')+'" data-npg="'+p[0]+'">'+ava(p,54)+'<small>'+p[2]+'</small></button>').join('')+'</div>';
const NOTE='<div class="snote">เพจเหล่านี้เป็นของเกม ไม่ใช่สำนักข่าวจริง · ตัวเลขและลิงก์ข่าวมาจากข้อมูลจริง · ไม่ใช่คำแนะนำซื้อขาย</div>';
const css=document.createElement('style'); css.textContent='.npa{display:grid;place-items:center;border-radius:50%;flex:none}.nph,.npn{border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer;align-self:start}.npn{font-weight:800;padding:9px 0;margin:-9px 0}.nphd{font-size:16px;font-weight:700;line-height:1.45;margin:2px 0 6px}.np p{margin:6px 0;font-size:14.5px;line-height:1.6}.np .up,.nprow .up{color:var(--sv-up)}.np .dn{color:var(--sv-dn)}'
 +'.npg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0}.npg div{background:var(--sv-bg);border-radius:12px;padding:8px 12px}.npg small{display:block;font-size:12.5px;color:var(--sv-muted)}.npg b{font-size:15px}.npt{display:block;font-size:13.5px;margin:8px 0 2px}.npr{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;border:0;border-bottom:1px solid var(--sv-line);background:none;font:inherit;color:inherit;text-align:left;padding:4px 0;cursor:pointer}.npr span:nth-child(2){flex:1;min-width:0}.npr small{display:block;font-size:12.5px;color:var(--sv-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.npr em,.npc em{font-style:normal;font-weight:800}'
 +'.npd{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid var(--sv-line)}.npd>b{width:58px;flex:none;padding-top:7px}.npd>span{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.npd small{font-size:12.5px;color:var(--sv-muted)}.npc{border:0;border-radius:10px;background:var(--sv-accent-2);color:var(--sv-ink);font:inherit;font-size:14px;font-weight:700;min-height:40px;min-width:48px;padding:4px 12px;cursor:pointer}'
 +'.npv{display:flex;align-items:center;justify-content:space-evenly;text-align:center;margin:6px 0}.npv div{display:grid;justify-items:center;max-width:45%}.npv small{font-size:12.5px;color:var(--sv-muted)}.npv i{font-style:normal;color:var(--sv-muted)}.npact{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 2px}.npb{flex:1 1 auto;min-height:44px;border:0;border-radius:12px;background:var(--sv-accent);color:#fff;font:inherit;font-size:15px;font-weight:700;padding:8px 14px;cursor:pointer}.npb+.npb{background:var(--sv-accent-2);color:var(--sv-accent-ink,var(--sv-accent))}'
 +'.npf{border:0;border-radius:10px;background:var(--sv-ink);color:#fff;font:inherit;font-size:13.5px;font-weight:700;min-height:36px;padding:4px 14px;cursor:pointer}.npf.on{background:var(--sv-bg);color:var(--sv-ink)}.shead .npf{margin-left:8px}.nprow{display:flex;gap:6px;overflow-x:auto;padding:14px 12px 10px;border-bottom:1px solid var(--sv-line);scrollbar-width:none}.npi{flex:0 0 78px;display:grid;justify-items:center;gap:5px;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.npi small{font-size:12px;line-height:1.3;text-align:center}.npi.off{opacity:.45}@media(min-width:1000px){.nprow{justify-content:space-between}}'
 +'.npp{display:flex;gap:14px;align-items:center;padding:18px 16px;border-bottom:1px solid var(--sv-line)}.npp div{flex:1;min-width:0}.npp h2{margin:0;font-size:19px}.npp p{margin:3px 0 0;font-size:14px;line-height:1.5;color:var(--sv-muted)}.npn:focus-visible,.nph:focus-visible,.npi:focus-visible,.npr:focus-visible,.npc:focus-visible,.npb:focus-visible,.npf:focus-visible{outline:3px solid #7aa7ff;outline-offset:1px}';
document.head.appendChild(css);
const N=window.NEWSPG={PG,off,on,act:null,open:null,
 posts:c=>build(c), key:()=>off().join(),
 /* แทรกโพสต์เพจที่ติดตามลงในฟีดเมือง: ใบแรกหลังโพสต์ที่ 1 แล้วเว้นทุก 4 โพสต์ (เพจละ 1 โพสต์) */
 weave(list,c,ago){ const s=new Set(), P=build(c).filter(p=>on(p.id)&&!s.has(p.id)&&s.add(p.id)).map(p=>post(p,ago)), out=[]; list.forEach((h,i)=>{ out.push(h); if(i%4===0&&P.length) out.push(P.shift()); }); return out.concat(list.length?[]:P).join(''); },
 tab(c,ago){ const P=build(c), n=P.filter(p=>on(p.id)); return rowHTML()+(n.length?n.map(p=>post(p,ago)).join(''):'<div class="phempty" style="color:var(--sv-faint)">ยังไม่ได้ติดตามเพจไหน<br><small>แตะเพจด้านบนเพื่อเปิดดูและกดติดตาม</small></div>')+NOTE; },
 page(id,c,ago){ const g=by[id]; if(!g) return '<div class="phempty">ไม่พบเพจ</div>'; const P=build(c).filter(p=>p.id===id); return '<div class="npp">'+ava(g,64)+'<div><h2>'+g[2]+'</h2><p>'+g[4]+'</p></div>'+fol(id)+'</div>'+(P.length?P.map(p=>post(p,ago)).join(''):'<div class="phempty" style="color:var(--sv-faint)">'+(id==='paper'?'ฉบับใหม่ออกวันเสาร์':'วันนี้ยังไม่มีโพสต์')+'</div>')+NOTE; }};
document.addEventListener('click',e=>{ const b=e.target.closest('[data-npa],[data-npg],[data-npf]'); if(!b) return; const D=b.dataset;
  if(D.npf){ const o=off(), x=o.includes(D.npf); try{ localStorage.setItem('npOff',JSON.stringify(x?o.filter(k=>k!==D.npf):o.concat(D.npf))); }catch(_){} document.querySelectorAll('#phone [data-npf="'+D.npf+'"]').forEach(y=>y.outerHTML=fol(D.npf)); window.track&&track('page-follow'); }
  else if(D.npg){ if(N.open) N.open(D.npg); } else if(N.act) N.act(D.npa); });
if(typeof module!=='undefined') module.exports=N;
})();
