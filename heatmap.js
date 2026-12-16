/* 🗺️ แผนที่ร้อน-หนาวของเมือง (treemap) · วาดด้วย canvas ครั้งเดียว ไม่สร้างกล่อง HTML ทีละตัว
   ขนาดกล่อง = มูลค่าบริษัท · จัดเป็นย่านตามกลุ่มอุตสาหกรรม · สี = % ขึ้นลงจริงของช่วงที่เลือก
   HEAT.mount(el,{data,mine:Set,onPick(t),title}) */
(function(){
const PER=[['d','วันนี้',d=>d.chg,3],['w','5 วัน',d=>d.tech&&d.tech.r5,6],['m','1 เดือน',d=>d.tech&&d.tech.r1m,10],['q','3 เดือน',d=>d.tech&&d.tech.r3m,20],['y','ตั้งแต่ต้นปี',d=>YTD&&YTD[d.t],40]];
let YTD=null, YP=null;
const ytdLoad=()=>YP||(YP=fetch('data/ytd.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>{ YTD=(o&&o.v)||{}; }).catch(()=>{ YTD={}; }));
function squarify(items,x,y,w,h){ const out=[], tot=items.reduce((s,i)=>s+i.v,0); if(!tot||w<=0||h<=0) return out;
  const sc=w*h/tot; let rest=items.map(i=>Object.assign({},i,{a:i.v*sc})).sort((a,b)=>b.a-a.a), X=x,Y=y,Wd=w,Ht=h;
  const worst=(row,len)=>{ const s=row.reduce((t,r)=>t+r.a,0); let mx=0,mn=1e18; row.forEach(r=>{ mx=Math.max(mx,r.a); mn=Math.min(mn,r.a); }); return Math.max(len*len*mx/(s*s),(s*s)/(len*len*mn)); };
  while(rest.length){ const len=Math.min(Wd,Ht); let row=[rest[0]], i=1;
    while(i<rest.length&&worst(row.concat(rest[i]),len)<=worst(row,len)){ row.push(rest[i]); i++; }
    const s=row.reduce((t,r)=>t+r.a,0);
    if(Wd>=Ht){ const cw=s/Ht; let yy=Y; row.forEach(r=>{ const hh=r.a/cw; out.push(Object.assign(r,{x:X,y:yy,w:cw,h:hh})); yy+=hh; }); X+=cw; Wd-=cw; }
    else { const ch=s/Wd; let xx=X; row.forEach(r=>{ const ww=r.a/ch; out.push(Object.assign(r,{x:xx,y:Y,w:ww,h:ch})); xx+=ww; }); Y+=ch; Ht-=ch; }
    rest=rest.slice(i); }
  return out; }
function col(v,cap){ if(v==null||isNaN(v)) return '#c9cdd8'; const k=Math.max(-1,Math.min(1,v/cap)), a=Math.abs(k);
  const base=[226,229,236], to=k>=0?[22,150,82]:[214,58,58]; return 'rgb('+base.map((b,i)=>Math.round(b+(to[i]-b)*Math.pow(a,0.8))).join(',')+')'; }
function lum(c){ const m=c.match(/\d+/g).map(Number); return (0.299*m[0]+0.587*m[1]+0.114*m[2]); }
const pc=v=>v==null||isNaN(v)?'–':(v>0?'+':'')+v.toFixed(1)+'%';
const SEC_SHORT={'เทคโนโลยี':'💻 เทค','การเงิน':'💰 การเงิน','เฮลท์แคร์':'💊 สุขภาพ','สินค้าฟุ่มเฟือย':'🛍️ ฟุ่มเฟือย','สินค้าจำเป็น':'🛒 ของจำเป็น','พลังงาน':'⛽ พลังงาน','อุตสาหกรรม':'🏗️ อุตสาหกรรม','สาธารณูปโภค':'💡 สาธารณูปโภค','อสังหาริมทรัพย์':'🏢 อสังหา','วัสดุ':'⛏️ วัสดุ','สื่อสาร':'📱 สื่อสาร'};

window.HEAT={ PER, ytdLoad, mount(el,o){
  const st={p:'d',mine:false,sec:null}; const FONT=()=>{ try{ return getComputedStyle(document.body).fontFamily; }catch(e){ return 'sans-serif'; } };
  el.innerHTML='<div class="hmbar"><div class="hmper">'+PER.map(p=>'<button type="button" data-p="'+p[0]+'"'+(p[0]==='d'?' aria-pressed="true"':'')+'>'+p[1]+'</button>').join('')+'</div>'
    +'<label class="hmmine"><input type="checkbox"> เฉพาะหุ้นของฉัน</label></div><div class="hmsub"></div><canvas class="hmcv"></canvas><div class="hmleg"></div>';
  const cv=el.querySelector('canvas'), sub=el.querySelector('.hmsub'), leg=el.querySelector('.hmleg'); let boxes=[], secs=[];
  function draw(){ const P=PER.find(p=>p[0]===st.p), D=(o.data||[]).filter(d=>d.mc>0&&d.px!=null&&(!st.sec||d.sec===st.sec)), mine=o.mine||new Set();
    const cs=getComputedStyle(el), W=Math.max(260,(el.clientWidth||320)-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0)), H=Math.round(Math.min(620,Math.max(300,W*(st.sec?0.9:0.78)))), dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=W*dpr; cv.height=H*dpr; cv.style.width=W+'px'; cv.style.height=H+'px'; const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H);
    const g={}; D.forEach(d=>{ (g[d.sec]=g[d.sec]||[]).push(d); });
    const S=Object.keys(g).map(k=>({k,v:g[k].reduce((s,d)=>s+d.mc,0)})); secs=squarify(S,0,0,W,H); boxes=[];
    const hdr=st.sec?0:16;
    secs.forEach(s=>{ const items=g[s.k].map(d=>({d,v:d.mc})); const inner=squarify(items,s.x+1,s.y+hdr+1,s.w-2,s.h-hdr-2);
      inner.forEach(b=>{ const v=P[2](b.d), fill=col(v,P[3]), on=!st.mine||mine.has(b.d.t);
        c.globalAlpha=on?1:0.22; c.fillStyle=fill; c.fillRect(b.x+0.5,b.y+0.5,Math.max(0,b.w-1),Math.max(0,b.h-1));
        if(st.mine&&mine.has(b.d.t)){ c.globalAlpha=1; c.strokeStyle='#3a3fbf'; c.lineWidth=2; c.strokeRect(b.x+1.5,b.y+1.5,b.w-3,b.h-3); }
        c.globalAlpha=on?1:0.35; const tc=lum(fill)<150?'#fff':'#1b1f33';
        if(b.w>34&&b.h>20){ const fs=Math.max(10,Math.min(22,Math.sqrt(b.w*b.h)/5.2)); c.fillStyle=tc; c.textAlign='center'; c.textBaseline='middle';
          c.font='800 '+fs+'px '+FONT(); c.fillText(b.d.t,b.x+b.w/2,b.y+b.h/2-(b.h>fs*2.4?fs*0.45:0));
          if(b.h>fs*2.4){ c.font='600 '+Math.max(9,fs*0.62)+'px '+FONT(); c.fillText(pc(v),b.x+b.w/2,b.y+b.h/2+fs*0.6); } }
        c.globalAlpha=1; boxes.push(Object.assign(b,{v})); });
      if(hdr){ c.fillStyle='rgba(27,31,51,.82)'; c.fillRect(s.x,s.y,s.w,hdr); c.fillStyle='#fff'; c.font='700 10.5px '+FONT(); c.textAlign='left'; c.textBaseline='middle';
        const avg=g[s.k].reduce((t,d)=>t+(P[2](d)||0)*d.mc,0)/s.v; const lab=(SEC_SHORT[s.k]||s.k)+' '+pc(avg);
        c.save(); c.beginPath(); c.rect(s.x,s.y,s.w,hdr); c.clip(); c.fillText(lab,s.x+4,s.y+hdr/2+0.5); c.restore(); }
      c.strokeStyle='#fff'; c.lineWidth=2; c.strokeRect(s.x,s.y,s.w,s.h); });
    if(st.mine&&!mine.size){ sub.innerHTML='<span>ยังไม่มีหุ้นของฉัน · ติดดาวหุ้นก่อน แล้วติ๊กอีกครั้ง</span>'; } else
    sub.innerHTML=st.sec?'<button type="button" class="hmback">← ทั้งตลาด</button> <b>'+(SEC_SHORT[st.sec]||st.sec)+'</b>':'<span>แตะย่านเพื่อซูม · แตะหุ้นเพื่อดูรายละเอียด · ขนาด = มูลค่าบริษัท</span>';
    const b=sub.querySelector('.hmback'); if(b) b.onclick=()=>{ st.sec=null; draw(); };
    leg.innerHTML='<span style="background:'+col(-P[3],P[3])+'"></span>'+pc(-P[3])+'<span style="background:'+col(0,P[3])+'"></span>0%<span style="background:'+col(P[3],P[3])+'"></span>'+pc(P[3])+'<em>ข้อมูลจริง · ไม่ใช่คำแนะนำการลงทุน</em>'; }
  cv.addEventListener('click',e=>{ const r=cv.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
    if(!st.sec){ const s=secs.find(s=>x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h); const bx=boxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
      if(bx&&bx.w>60&&bx.h>40&&o.onPick){ o.onPick(bx.d.t); return; } if(s){ st.sec=s.k; draw(); } return; }
    const bx=boxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h); if(bx&&o.onPick) o.onPick(bx.d.t); });
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ st.p=b.dataset.p; el.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false')); if(st.p==='y'&&!YTD) ytdLoad().then(draw); draw(); });
  el.querySelector('.hmmine input').onchange=e=>{ st.mine=e.target.checked; draw(); };
  let rt=null; const ro=()=>{ clearTimeout(rt); rt=setTimeout(draw,120); }; window.addEventListener('resize',ro);
  draw(); return {draw,canvas:cv,state:st}; } };
const css='.hmbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin:0 0 6px}.hmper{display:flex;flex-wrap:wrap;gap:4px}'
+'.hmper button{font:inherit;font-size:12px;padding:5px 9px;border-radius:999px;border:1px solid var(--sv-line);background:#fff;color:var(--sv-ink);cursor:pointer}.hmper button[aria-pressed=true]{background:var(--sv-accent);border-color:var(--sv-accent);color:#fff;font-weight:700}'
+'.hmmine{font-size:12.5px;display:flex;align-items:center;gap:5px;cursor:pointer}.hmsub{font-size:12px;color:var(--sv-muted);margin:0 0 6px;min-height:20px}.hmsub b{color:var(--sv-ink)}'
+'.hmback{font:inherit;font-size:12px;padding:3px 9px;border-radius:8px;border:1px solid var(--sv-line);background:#fff;cursor:pointer}.hmcv{display:block;border-radius:10px;cursor:pointer;touch-action:manipulation}'
+'.hmleg{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:12px;color:var(--sv-muted);margin-top:6px}.hmleg span{display:inline-block;width:14px;height:10px;border-radius:3px}.hmleg em{margin-left:auto;font-style:normal}';
try{ const s=document.createElement('style'); s.textContent=css; document.head.appendChild(s); }catch(e){}
})();
