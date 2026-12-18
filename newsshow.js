/* 📺 ข่าวเช้าหมู่บ้านหุ้น — รายการข่าวการ์ตูนแนวตั้ง 9:16 (ตัวเลขทุกตัวมาจากข้อมูลจริงเมื่อวาน)
   โครง: เปิดรายการ → ผู้ประกาศ → รายงานสด (จรวด/ลิฟต์) → พยากรณ์อากาศตลาด → ปิดรายการ
   แตะ = ข้ามช่วง · ปุ่ม ✕ = ปิด · ตัวละครพูดเป็นเสียงจิ๊บๆ (เปิด/ปิดตามปุ่มเสียงของเกม) */
(function(){
const NS={};
const css=`
#nsv{position:fixed;inset:0;z-index:120;background:#0b0f1d;display:flex;align-items:center;justify-content:center;animation:nsIn .35s ease}
@keyframes nsIn{from{opacity:0}}
#nsv .stage{position:relative;width:min(100vw,calc(100vh*9/16));height:min(100vh,calc(100vw*16/9));overflow:hidden;background:#1d2440;font-family:inherit;color:var(--sv-ink);user-select:none;-webkit-user-select:none}
#nsv .bars{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:4px;z-index:20}
#nsv .bars i{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.3);overflow:hidden}#nsv .bars i b{display:block;height:100%;width:0;background:#fff}
#nsv .x{position:absolute;top:18px;right:10px;z-index:21;border:0;background:rgba(0,0,0,.35);color:#fff;width:34px;height:34px;border-radius:50%;font-size:16px;cursor:pointer}
#nsv .seg{position:absolute;inset:0;animation:nsCut .28s ease}
@keyframes nsCut{0%{filter:brightness(3) contrast(.4);transform:scale(1.04)}100%{filter:none;transform:none}}
#nsv .u{position:absolute}
#nsv .bub{position:absolute;background:#fff;border:3px solid var(--sv-ink);border-radius:16px;padding:8px 12px;font-size:clamp(13px,3.9vmin,17px);font-weight:700;line-height:1.45;box-shadow:0 4px 0 var(--sv-ink);max-width:78%;min-height:1.4em}
#nsv .bub:after{content:'';position:absolute;bottom:-12px;left:28px;border:8px solid transparent;border-top-color:var(--sv-ink)}
#nsv .lower{position:absolute;left:0;right:0;bottom:12%;padding:8px 14px;background:linear-gradient(90deg,#d62839,#a01628);color:#fff;font-weight:800;font-size:clamp(13px,4vmin,18px);transform:translateX(-105%);transition:transform .45s cubic-bezier(.2,1.2,.4,1);z-index:8}
#nsv .lower.on{transform:none}#nsv .lower small{display:block;font-weight:600;font-size:.75em;opacity:.9}
#nsv .live{position:absolute;top:30px;left:12px;background:#d62839;color:#fff;font-weight:800;font-size:12px;padding:3px 8px;border-radius:6px;z-index:9;animation:nsBlink 1s steps(2) infinite}@keyframes nsBlink{50%{opacity:.55}}
#nsv .ticker{position:absolute;left:0;right:0;bottom:0;height:7%;background:#101631;color:#fff;font-weight:800;font-size:clamp(12px,3.6vmin,16px);display:flex;align-items:center;overflow:hidden;white-space:nowrap;z-index:7}
#nsv .ticker span{display:inline-block;padding-left:100%;animation:nsTk 14s linear infinite}@keyframes nsTk{to{transform:translateX(-100%)}}
#nsv .ticker .up{color:#5ee08a}#nsv .ticker .dn{color:#ff7b8a}
#nsv .tap{position:absolute;bottom:9%;left:0;right:0;text-align:center;color:rgba(255,255,255,.55);font-size:11px;z-index:6}
#nsv .shake{animation:nsSh .12s linear infinite}@keyframes nsSh{0%{transform:translate(1px,0)}25%{transform:translate(-2px,1px)}50%{transform:translate(1px,-1px)}75%{transform:translate(-1px,2px)}}
#nsv .bob{animation:nsBob 1.6s ease-in-out infinite}@keyframes nsBob{50%{transform:translateY(-6px)}}
#nsv .talk .beak{animation:nsBeak .18s steps(2) infinite}@keyframes nsBeak{50%{transform:scaleY(.35)}}
#nsv .stars{position:absolute;inset:-100% 0 0;background-image:radial-gradient(2px 2px at 20% 30%,#fff 60%,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#fff 60%,transparent),radial-gradient(2px 2px at 45% 85%,#fff 60%,transparent),radial-gradient(1px 1px at 85% 15%,#fff 60%,transparent),radial-gradient(1.5px 1.5px at 10% 70%,#fff 60%,transparent);background-size:120px 160px;animation:nsStar .6s linear infinite}
@keyframes nsStar{to{transform:translateY(160px)}}
#nsv .floors{position:absolute;inset:0;background:repeating-linear-gradient(180deg,#4a5068 0 6px,#2e3347 6px 120px);animation:nsFloor .35s linear infinite}@keyframes nsFloor{to{background-position:0 -120px}}
@media (prefers-reduced-motion:reduce){#nsv *{animation-duration:0s!important;animation-iteration-count:1!important}}
`;
/* ---------- ผู้ประกาศข่าว: นกฮูก "คุณฮูก" ใส่สูท (ตัวละครของรายการ ไม่ใช่หุ้นตัวไหน) ---------- */
const OWL=`<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg"><g stroke="#1d2230" stroke-width="4" stroke-linejoin="round">
<path d="M40 210 Q36 120 100 112 Q164 120 160 210Z" fill="#2c3e6b"/><path d="M84 116 L100 160 L116 116Z" fill="#fff"/><path d="M92 122 L100 132 L108 122 L100 116Z" fill="#d62839"/>
<ellipse cx="100" cy="80" rx="64" ry="58" fill="#b07a4f"/><path d="M44 40 L56 12 L74 34Z M156 40 L144 12 L126 34Z" fill="#8a5a36"/>
<ellipse cx="100" cy="92" rx="44" ry="34" fill="#e8c9a0"/><circle cx="76" cy="74" r="20" fill="#fff"/><circle cx="124" cy="74" r="20" fill="#fff"/>
<circle class="eye" cx="78" cy="76" r="8" fill="#1d2230" stroke="none"/><circle class="eye" cx="122" cy="76" r="8" fill="#1d2230" stroke="none"/>
<circle cx="76" cy="74" r="25" fill="none" stroke-width="3"/><circle cx="124" cy="74" r="25" fill="none" stroke-width="3"/><path d="M101 74 h-2" stroke-width="3"/>
<g class="beak" style="transform-origin:100px 96px"><path d="M90 92 L100 112 L110 92Z" fill="#ffb02e"/></g></g></svg>`;
const thDate=()=>new Date().toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const pct=v=>Math.abs(v)<.005?'0.00%':(v>=0?'+':'−')+Math.abs(v).toFixed(2)+'%';
/* ---------- เสียงจิ๊บๆ (สร้างสด) ---------- */
function voiceOf(key){ let h=0; for(const c of String(key)) h=(h*31+c.charCodeAt(0))>>>0; return {f:180+(h%260),type:['square','triangle','sawtooth','sine'][h%4]}; }
function blip(v,ch){ if(typeof SND==='undefined'||SND.mode==='off'||typeof sndCtx!=='function') return; const c=sndCtx(); if(!c) return; const t=c.currentTime, o=c.createOscillator(), g=c.createGain(); const k=ch.charCodeAt(0)%7;
  o.type=v.type; o.frequency.setValueAtTime(v.f*(1+k*.06),t); o.frequency.exponentialRampToValueAtTime(v.f*(1.12+k*.05),t+.05); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v.type==='sawtooth'?.035:.06,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+.07); o.connect(g); g.connect(SND.master); o.start(t); o.stop(t+.09); }
/* ---------- ตัวคุมเวลา (กดข้ามได้) ---------- */
let RUN=null;
const wait=(ms,tk)=>new Promise(r=>{ const id=setTimeout(r,ms); tk.on(()=>{ clearTimeout(id); r(); }); });
function token(){ const fs=[]; return {dead:false,on(f){ fs.push(f); },kill(){ this.dead=true; fs.splice(0).forEach(f=>f()); }}; }
async function type(el,text,voice,tk,speed){ el.textContent=''; const owner=el.closest('.seg'); const sp=owner&&owner.querySelector('.speaker'); if(sp) sp.classList.add('talk');
  const chars=[...text]; for(let i=0;i<chars.length;i++){ if(tk.dead){ el.textContent=text; break; } el.textContent+=chars[i]; if(i%2===0&&chars[i].trim()) blip(voice,chars[i]); await wait(speed||38,tk); }
  if(sp) sp.classList.remove('talk'); }
const el=(h)=>{ const d=document.createElement('div'); d.innerHTML=h.trim(); return d.firstElementChild; };
/* ---------- ฉากต่างๆ ---------- */
function tickerHTML(J){ const n=(J.macro||{}).num||{}; return ['spx','ndx','oil','gold','btc'].filter(k=>n[k]&&n[k].d1!=null).map(k=>n[k].n+' <b class="'+(n[k].d1>=0?'up':'dn')+'">'+pct(n[k].d1)+'</b>').join(' · ')+' · ข้อมูลจริงจากตลาดเมื่อวาน · '; }
const SEG={
  open:(S,C)=>({dur:3600,html:`<div class="seg" style="background:radial-gradient(circle at 50% 40%,#3b4fa0,#141a36)">
     <div class="u" style="left:0;right:0;top:30%;text-align:center;color:#fff"><div style="font-size:clamp(46px,16vmin,72px);animation:nsSpin 1.2s cubic-bezier(.2,1.4,.4,1)">📺</div>
     <div style="font-size:clamp(26px,8.5vmin,40px);font-weight:900;letter-spacing:-.5px;text-shadow:0 4px 0 #0b0f1d">ข่าวเช้าหมู่บ้านหุ้น</div><div style="font-size:clamp(13px,4vmin,17px);opacity:.85;margin-top:6px">${thDate()}</div></div>
     <style>@keyframes nsSpin{from{transform:scale(0) rotate(-200deg)}}</style></div>`,run:async(seg,tk)=>{ if(typeof sfx==='function') sfx('pop'); await wait(3400,tk); }}),
  anchor:(S,C)=>{ const spx=C.n.spx, mood=spx&&spx.d1>=0?'ขึ้น':'ลง';
    const line=spx?`สวัสดีครับ เมื่อวานตลาดหุ้นอเมริกา${mood} ${pct(spx.d1)} ${spx.d1>=1?'ทั้งเมืองเฮกันลั่น!':spx.d1<=-1?'ทั้งเมืองเงียบกริบ…':'เป็นวันที่ค่อนข้างชิลล์ครับ'} ไปดูข่าวกันเลย`:'สวัสดีครับ ไปดูข่าวเมื่อวานกันเลย';
    return {dur:7500,html:`<div class="seg" style="background:linear-gradient(#2a3a78,#16204a)">
      <div class="u" style="left:8%;right:8%;top:10%;height:22%;border:4px solid #0b0f1d;border-radius:14px;background:linear-gradient(135deg,#5ab0ff,#2a6fd0);display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff;box-shadow:inset 0 0 30px rgba(0,0,0,.3)">
        <div style="font-size:clamp(14px,4.2vmin,18px);font-weight:700;opacity:.9">S&P 500 เมื่อวาน</div><div style="font-size:clamp(44px,15vmin,68px);font-weight:900;color:${spx&&spx.d1>=0?'#7dffaa':'#ffb3bd'};text-shadow:0 4px 0 #0b0f1d">${spx?pct(spx.d1):'—'}</div></div>
      <div class="u speaker bob" style="left:46%;width:50%;top:36%">${OWL}</div>
      <div class="u" style="left:4%;right:4%;top:68%;height:20%;background:linear-gradient(#e9eef8,#c8d2e6);border:4px solid #0b0f1d;border-radius:12px 12px 0 0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:clamp(18px,6vmin,26px);color:#2c3e6b">📺 หุ้นทีวี</div>
      <div class="bub" style="left:5%;top:37%;max-width:50%"></div>
      <div class="lower"><span>🦉 คุณฮูก · ผู้ประกาศข่าว</span><small>ข่าวเช้าหมู่บ้านหุ้น</small></div>
      <div class="ticker"><span>${tickerHTML(C.J)}</span></div></div>`,run:async(seg,tk)=>{ setTimeout(()=>seg.querySelector('.lower').classList.add('on'),300); await wait(500,tk); await type(seg.querySelector('.bub'),line,{f:150,type:'triangle'},tk); await wait(1800,tk); }}; },
  rocket:(S,C)=>{ const d=C.up; if(!d) return null; const nm=C.role(d);
    return {dur:9000,html:`<div class="seg" style="background:linear-gradient(#05061a,#1a1f5c 70%,#3a4fb0)">
      <div class="stars"></div><div class="live">🔴 สด</div>
      <div class="u earth" style="left:15%;right:15%;bottom:-30%;height:40%;border-radius:50%;background:radial-gradient(circle at 40% 30%,#7fd3ff,#2a7fd0);border:4px solid #0b0f1d;transition:transform 6s ease-in,opacity 6s"></div>
      <div class="u rk shake" style="left:27%;width:46%;bottom:-75%;transition:bottom 5.5s cubic-bezier(.4,0,.2,1)">
        <div style="width:92%;margin:0 auto -26%;position:relative;z-index:1">${C.char(d)}</div>
        <svg viewBox="0 0 100 190" style="width:100%"><g stroke="#1d2230" stroke-width="4" stroke-linejoin="round"><path d="M50 4 Q82 40 78 120 H22 Q18 40 50 4Z" fill="#f2f4f8"/><circle cx="50" cy="64" r="14" fill="#7fd3ff"/><path d="M22 96 L4 140 L24 128Z M78 96 L96 140 L76 128Z" fill="#d62839"/><path d="M30 120 H70 L64 134 H36Z" fill="#9aa3b5"/></g>
        <path d="M38 136 Q50 190 62 136Z" fill="#ffb02e"><animate attributeName="d" values="M38 136 Q50 190 62 136Z;M38 136 Q50 170 62 136Z;M38 136 Q50 190 62 136Z" dur=".2s" repeatCount="indefinite"/></path></svg></div>
      <div class="bub" style="left:6%;top:9%"></div>
      <div class="lower"><span>🚀 ${d.t} พุ่ง ${pct(d.chg)}</span><small>${nm} · ดาวเด่นเมื่อวาน</small></div><div class="ticker"><span>${tickerHTML(C.J)}</span></div></div>`,
      run:async(seg,tk)=>{ if(typeof sfx==='function') sfx('whoosh'); requestAnimationFrame(()=>{ seg.querySelector('.rk').style.bottom='16%'; seg.querySelector('.earth').style.transform='translateY(60%) scale(.5)'; }); setTimeout(()=>seg.querySelector('.lower').classList.add('on'),700);
        await wait(1600,tk); await type(seg.querySelector('.bub'),`เมื่อวานผมพุ่ง ${pct(d.chg)}! ลาก่อนชาวโลก~ 👋`,voiceOf(d.t),tk);
        if(d.nw&&d.nw.t){ await wait(900,tk); await type(seg.querySelector('.bub'),'ข่าวที่ทำให้พุ่ง: '+d.nw.t.slice(0,70)+(d.nw.t.length>70?'…':''),voiceOf(d.t),tk,22); } await wait(1600,tk); }}; },
  elevator:(S,C)=>{ const d=C.dn; if(!d) return null; const nm=C.role(d);
    return {dur:9000,html:`<div class="seg" style="background:#232838">
      <div class="floors"></div><div class="live">🔴 สด</div>
      <div class="u" style="left:50%;top:9%;transform:translateX(-50%);background:#0b0f1d;color:#ff5c6c;font-family:monospace;font-weight:900;font-size:clamp(26px,9vmin,40px);padding:6px 16px;border-radius:10px;border:3px solid #444;letter-spacing:2px"><span class="fl">0.00%</span> ▼</div>
      <div class="u car shake" style="left:16%;right:16%;top:27%;height:38%;background:linear-gradient(#c9cfdc,#9aa3b5);border:5px solid var(--sv-ink);border-radius:10px">
        <div style="position:absolute;left:12%;right:12%;top:8%;bottom:0;background:#fff8e1;border:3px solid var(--sv-ink);border-bottom:0"></div><div style="position:absolute;left:12%;width:76%;bottom:1%">${C.char(d)}</div>
        <div style="position:absolute;left:50%;top:-40%;width:5px;height:40%;background:var(--sv-ink)"></div></div>
      <div class="bub" style="left:8%;top:68%"></div>
      <div class="lower"><span>🛗 ${d.t} ร่วง ${pct(d.chg)}</span><small>${nm} · วันแย่ของใครบางคน</small></div><div class="ticker"><span>${tickerHTML(C.J)}</span></div></div>`,
      run:async(seg,tk)=>{ setTimeout(()=>seg.querySelector('.lower').classList.add('on'),600); const fl=seg.querySelector('.fl'), t0=performance.now();
        await new Promise(r=>{ const f=now=>{ const p=Math.min(1,(now-t0)/2600); fl.textContent=(d.chg*p).toFixed(2)+'%'; if(p<1&&!tk.dead) requestAnimationFrame(f); else { fl.textContent=d.chg.toFixed(2)+'%'; r(); } }; requestAnimationFrame(f); });
        seg.querySelector('.floors').style.animation='none'; seg.querySelector('.car').classList.remove('shake'); if(typeof sfx==='function') sfx('no');
        await type(seg.querySelector('.bub'),`ดิ้ง! …ชั้น ${d.chg.toFixed(2)}% ขอนั่งทำใจแป๊บนะ 😵‍💫`,voiceOf(d.t),tk); await wait(1800,tk); }}; },
  weather:(S,C)=>{ const cs=C.cities; if(!cs.length) return null; const best=cs[0], worst=cs[cs.length-1];
    const pins=cs.map(c=>`<div class="u" style="left:${c.x}%;top:${c.y}%;transform:translate(-50%,-50%);text-align:center;font-size:clamp(9px,2.8vmin,12px);font-weight:800;color:var(--sv-ink)"><div style="font-size:clamp(20px,7vmin,30px)">${c.v>=1?'☀️':c.v>-.005?'🌤️':c.v>-1?'🌧️':'⛈️'}</div>${c.n}<br><span style="color:${c.v>=0?'#15965a':'#d23b4a'}">${pct(c.v)}</span></div>`).join('');
    return {dur:8500,html:`<div class="seg" style="background:linear-gradient(#8fd0ff,#cfeeff)">
      <div class="u" style="left:5%;right:5%;top:12%;height:52%;background:#8fd27a;border:4px solid var(--sv-ink);border-radius:40% 30% 35% 45%/40% 45% 35% 40%;box-shadow:0 6px 0 var(--sv-ink)">${pins}</div>
      <div class="u speaker" style="left:58%;width:40%;top:60%">${OWL}</div>
      <div class="bub" style="left:5%;top:62%;max-width:56%"></div>
      <div class="lower"><span>☀️ พยากรณ์อากาศตลาด</span><small>แต่ละเมืองเฉลี่ยจากหุ้นที่ตั้งอยู่ในเมืองนั้น</small></div><div class="ticker"><span>${tickerHTML(C.J)}</span></div></div>`,
      run:async(seg,tk)=>{ setTimeout(()=>seg.querySelector('.lower').classList.add('on'),300); await wait(500,tk);
        await type(seg.querySelector('.bub'),`เมื่อวาน${best.n}แดดจัด ${pct(best.v)} ส่วน${worst.n}${worst.v<0?'ฝนตก':'เมฆครึ้ม'} ${pct(worst.v)} พกร่มไปด้วยนะครับ ☂️`,{f:150,type:'triangle'},tk); await wait(2200,tk); }}; },
  close:(S,C)=>{ const nx=C.next; const line=nx.length?`พรุ่งนี้ติดตาม: ${nx.map(x=>x.t).join(', ')} ประกาศงบ! แล้วพบกันใหม่ครับ`:'แล้วพบกันใหม่พรุ่งนี้เช้า สวัสดีครับ 👋';
    return {dur:6000,html:`<div class="seg" style="background:radial-gradient(circle at 50% 40%,#3b4fa0,#141a36)">
      <div class="u speaker bob" style="left:25%;width:50%;top:22%">${OWL}</div><div class="bub" style="left:8%;top:62%;max-width:84%"></div>
      <div class="u" style="left:0;right:0;bottom:10%;text-align:center;color:rgba(255,255,255,.7);font-size:12px">📼 ดูข่าวย้อนหลังได้ใน 🎒 เมนู (เร็วๆ นี้)</div></div>`,
      run:async(seg,tk)=>{ await type(seg.querySelector('.bub'),line,{f:150,type:'triangle'},tk); await wait(2600,tk); }}; },
};
/* ---------- เตรียมข้อมูลจากของจริง ---------- */
function prep(ctx){ const D=ctx.DATA.filter(d=>d.chg!=null&&d.px!=null), big=D.filter(d=>d.mc).sort((a,b)=>b.mc-a.mc).slice(0,250);
  const pool=big.length>20?big:D, up=pool.slice().sort((a,b)=>b.chg-a.chg)[0], dn=pool.slice().sort((a,b)=>a.chg-b.chg)[0];
  const n=((ctx.J.macro||{}).num)||{};
  // พยากรณ์อากาศ: ตำแหน่งเมืองจากแผนที่เกม (ย่อลงกรอบ) + ค่าเฉลี่ย % ของหุ้นในเมือง
  let cities=[]; try{ const by={}; D.forEach(d=>{ const H=ctx.HQ&&ctx.HQ[d.t], ck=H&&(H.c?H.c.city:H.city); if(ck)(by[ck]=by[ck]||[]).push(d.chg); });
    const pts=Object.entries(CITIES).filter(([k])=>by[k]&&by[k].length>=3).map(([k,c])=>{ const p=iso(c.ox+c.bw,c.oy+c.bh); return {k,n:c.n,px:p[0],py:p[1],v:by[k].reduce((s,v)=>s+v,0)/by[k].length}; });
    const x0=Math.min(...pts.map(p=>p.px)),x1=Math.max(...pts.map(p=>p.px)),y0=Math.min(...pts.map(p=>p.py)),y1=Math.max(...pts.map(p=>p.py));
    cities=pts.map(p=>Object.assign(p,{x:10+(p.px-x0)/(x1-x0||1)*80,y:12+(p.py-y0)/(y1-y0||1)*76})).sort((a,b)=>b.v-a.v); }catch(e){}
  const E=ctx.events||{}, tmr=new Date(Date.now()+864e5).toISOString().slice(0,10), next=big.filter(d=>E[d.t]&&E[d.t].e&&E[d.t].e>=ctx.usDay&&E[d.t].e<=tmr).slice(0,3);
  return {J:ctx.J,n,up,dn,cities,next,role:ctx.role,char:ctx.char}; }
/* ---------- เล่นรายการ ---------- */
NS.play=function(ctx){ if(RUN) return; if(!document.getElementById('nsvCSS')){ const st=document.createElement('style'); st.id='nsvCSS'; st.textContent=css; document.head.appendChild(st); }
  const C=prep(ctx), order=['open','anchor','rocket','elevator','weather','close'].map(k=>SEG[k](null,C)).filter(Boolean);
  const wrap=el(`<div id="nsv" role="dialog" aria-label="ข่าวเช้าหมู่บ้านหุ้น"><div class="stage"><div class="bars">${order.map(()=>'<i><b></b></i>').join('')}</div><button class="x" aria-label="ปิด">✕</button><div class="tap">แตะเพื่อข้าม</div></div></div>`);
  document.body.appendChild(wrap); const stage=wrap.querySelector('.stage'), bars=[...wrap.querySelectorAll('.bars b')];
  let i=0, tk=null, closed=false; RUN=true;
  const close=()=>{ if(closed) return; closed=true; RUN=null; tk&&tk.kill(); wrap.style.transition='opacity .25s'; wrap.style.opacity='0'; setTimeout(()=>wrap.remove(),260); ctx.onClose&&ctx.onClose(); };
  wrap.querySelector('.x').onclick=e=>{ e.stopPropagation(); close(); };
  stage.addEventListener('click',()=>{ tk&&tk.kill(); });
  addEventListener('keydown',function k(e){ if(closed){ removeEventListener('keydown',k); return; } if(e.key==='Escape') close(); else if(e.key===' '||e.key==='ArrowRight'){ e.preventDefault(); tk&&tk.kill(); } });
  (async()=>{ for(;i<order.length&&!closed;i++){ const s=order[i]; const old=stage.querySelector('.seg'); if(old) old.remove(); const seg=el(s.html); stage.insertBefore(seg,stage.querySelector('.tap'));
      bars.forEach((b,j)=>{ b.style.transition='none'; b.style.width=j<i?'100%':'0'; }); void bars[i].offsetWidth; bars[i].style.transition='width '+s.dur+'ms linear'; bars[i].style.width='100%';
      tk=token(); await Promise.race([s.run(seg,tk),new Promise(r=>tk.on(r))]); }
    close(); })(); };
window.NewsShow=NS;
})();
