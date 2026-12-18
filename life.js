/* 4 เสาหลักชีวิตของหุ้น (ใช้ในโหมดการ์ดและหมู่บ้าน) — คิดจากตัวเลขจริงทั้งหมด เทียบกับหุ้นทุกตัวในเว็บ (0–100)
   💰 เงิน = FCF margin (60%) + หนี้ต่ำ (40%)   ❤️ สุขภาพ = Gross margin + FCF margin (= ด้านคุณภาพของ Power Score)
   🎓 การศึกษา = อัตราโตรายได้               😊 ความสุข = ราคา 1 เดือน (60%) + ราคาเมื่อวาน (40%) ± ผลของข่าวจริงล่าสุด */
const LIFE=[['cash','💰','เงิน','#e0a800'],['health','❤️','สุขภาพ','#e2455f'],['edu','🎓','การศึกษา','#2f7de1'],['happy','😊','ความสุข','#1aa39a']];
function computeLife(DATA){
  const rk=(f,inv)=>{ const a=DATA.map(f).filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y), n=a.length;
    return d=>{ const v=f(d); if(v==null||!isFinite(v)||n<2) return null; let lo=0,hi=n; while(lo<hi){const m=(lo+hi)>>1; if(a[m]<v) lo=m+1; else hi=m;} const p=lo/(n-1)*100; return inv?100-p:p; }; };
  const rFm=rk(d=>d.fm), rDe=rk(d=>d.de,true), rR1=rk(d=>d.tech&&d.tech.r1m), rChg=rk(d=>d.chg);
  const wavg=a=>{ let s=0,w=0; a.forEach(([v,k])=>{ if(v!=null){ s+=v*k; w+=k; } }); return w?s/w:null; };
  DATA.forEach(d=>{
    const nx=(typeof newsOf==='function')?newsOf(d):null;
    const newsAdj = nx&&nx.imp!=null ? Math.max(-25,Math.min(25,Math.round(nx.imp*3))) : 0;
    let happy=wavg([[rR1(d),.6],[rChg(d),.4]]);
    if(happy!=null) happy=Math.max(0,Math.min(100,happy+newsAdj));
    d.life={cash:wavg([[rFm(d),.6],[rDe(d),.4]]), health:d.pp?d.pp.qua:null, edu:d.pp?d.pp.gro:null, happy, newsAdj};
    const v=LIFE.map(([k])=>d.life[k]).filter(x=>x!=null);
    d.life.score=v.length>=3?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null;
  });
}
const LIFE_WHY={cash:d=>'FCF margin '+(d.fm==null?'—':d.fm.toFixed(1)+'%')+' · หนี้/ทุน '+(d.de==null?'—':d.de.toFixed(2)+' เท่า'),
 health:d=>'Gross margin '+(d.gm==null?'—':d.gm.toFixed(1)+'%')+' · FCF margin '+(d.fm==null?'—':d.fm.toFixed(1)+'%'),
 edu:d=>'โตรายได้ '+(d.g==null?'—':d.g.toFixed(1)+'%'),
 happy:d=>{ const t=d.tech||{}; return 'ราคา 1 เดือน '+(t.r1m==null?'—':(t.r1m>=0?'+':'')+t.r1m.toFixed(1)+'%')+' · เมื่อวาน '+(d.chg==null?'—':(d.chg>=0?'+':'')+d.chg.toFixed(2)+'%')+(d.life&&d.life.newsAdj?' · ข่าว '+(d.life.newsAdj>0?'+':'')+d.life.newsAdj:''); }};

/* ---------- การ์ดเหตุการณ์จากข้อมูลจริงของวันนั้น ---------- */
function eventCards(DATA,M,focus){
  const cards=[], now=Date.now()/1000, P=v=>(v>=0?'+':'')+v.toFixed(2)+'%';
  DATA.forEach(d=>{
    const x=(typeof newsOf==='function')?newsOf(d):null;
    if(x&&x.imp!=null&&x.ts&&now-x.ts<=4*86400&&Math.abs(x.imp)>=2){
      const adj=Math.max(-25,Math.min(25,Math.round(x.imp*3)));
      cards.push({t:d.t,d,kind:'news',good:x.imp>0,icon:x.imp>0?'🍀':'⚡',title:(TOPIC_TH[x.tp]&&x.tp!=='gen'?'ข่าว'+(/^[A-Za-z]/.test(TOPIC_TH[x.tp])?' ':'')+TOPIC_TH[x.tp]:'ข่าว')+'ของ '+d.t,
        body:x.t,src:(x.p||'')+(x.day?' · ตลาดรับข่าว '+x.day:''),u:x.u,eff:'หุ้น '+P(x.imp)+(x.mk!=null?' (ตลาด '+P(x.mk)+')':''),life:'😊 ความสุข '+(adj>0?'+':'')+adj,w:Math.abs(x.imp-(x.mk||0))+(focus&&focus.has(d.t)?100:0)});
    } else if(d.chg!=null&&Math.abs(d.chg)>=4){
      cards.push({t:d.t,d,kind:'move',good:d.chg>0,icon:d.chg>0?'🚀':'🌧️',title:d.t+(d.chg>0?' พุ่งแรง':' ร่วงแรง')+'เมื่อวาน',body:'ยังไม่พบข่าวที่พูดถึงบริษัทนี้ตรงๆ ในหัวข้อข่าว',src:'',u:'',eff:'หุ้น '+P(d.chg),life:'😊 ความสุข '+(d.chg>0?'ขึ้น':'ลด'),w:Math.abs(d.chg)+(focus&&focus.has(d.t)?100:0)});
    }
  });
  if(typeof realEvents==='function') realEvents(M).forEach(e=>cards.push({t:null,kind:'macro',good:null,icon:'🌎',title:'เหตุการณ์เศรษฐกิจ',body:e.say[0],src:'ตัวเลขตลาด/ข่าวภาพรวมจาก Yahoo Finance',u:'',eff:'',life:'',src2:e.src,w:50}));
  return cards.sort((a,b)=>b.w-a.w).slice(0,24);
}
function eventCardHTML(c){
  const col=c.kind==='macro'?'#5c4aa8':c.good?'#1a9a55':'#c43b30';
  return '<div class="evc" style="--ec:'+col+'"><div class="evh"><span class="evi">'+c.icon+'</span><b>'+c.title+'</b></div>'
   +'<div class="evb">'+(typeof newsEsc==='function'?newsEsc(c.body):c.body)+'</div>'
   +(c.eff||c.life?'<div class="eve">'+(c.eff?'<span class="evp" style="background:'+col+'">'+c.eff+'</span>':'')+(c.life?'<span class="evl">'+c.life+'</span>':'')+'</div>':'')
   +'<div class="evs">'+(c.u?'<a href="'+newsEsc(c.u)+'" target="_blank" rel="noopener noreferrer">'+(c.src||'อ่านข่าว')+' ↗</a>':c.src)+'</div></div>';
}
const EVC_CSS='.evc{border-radius:16px;background:#fffdf6;border:3px solid var(--ec);box-shadow:0 6px 0 var(--ec),0 10px 24px rgba(0,0,0,.18);padding:12px 14px;color:var(--sv-ink);margin-bottom:14px}.evh{display:flex;gap:8px;align-items:center;font-size:15px}.evi{font-size:22px}.evb{font-size:13px;line-height:1.45;margin:8px 0}.eve{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.evp{color:#fff;font-weight:800;font-size:12px;padding:2px 8px;border-radius:8px}.evl{font-size:12px;font-weight:700}.evs{font-size:11px;opacity:.65;margin-top:6px}.evs a{color:inherit}'
 +'.lifebar{display:grid;grid-template-columns:18px 64px 1fr 26px;gap:6px;align-items:center;font-size:12px;margin:4px 0}.lifebar .tr{height:8px;border-radius:5px;background:#e4e8f0;overflow:hidden}.lifebar .tr i{display:block;height:100%;border-radius:5px}.lifebar .v{text-align:right;font-variant-numeric:tabular-nums}';
(function(){ try{ const st=document.createElement('style'); st.textContent=EVC_CSS; document.head.appendChild(st); }catch(e){} })();
function lifeBarsHTML(d,why){ return LIFE.map(([k,e,n,c])=>{ const v=d.life&&d.life[k]; return '<div class="lifebar" title="'+(LIFE_WHY[k]?LIFE_WHY[k](d):'')+'"><span>'+e+'</span><span>'+n+'</span><span class="tr"><i style="width:'+(v==null?0:v)+'%;background:'+c+'"></i></span><span class="v">'+(v==null?'—':Math.round(v))+'</span></div>'+(why?'<div style="font-size:11px;opacity:.65;margin:-2px 0 4px 24px">'+LIFE_WHY[k](d)+'</div>':''); }).join(''); }
