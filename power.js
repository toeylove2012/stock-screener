/* สร้างอัตโนมัติจากส่วนคำนวณใน index.html: ใช้ในหน้าโหมดการ์ด (cards.html) ให้ได้คะแนนตรงกัน */
function computePower(DATA){
/* ---- derive ---- */
DATA.forEach(d=>{
  d.evgp = (d.ev!=null && d.gp>0) ? d.ev/d.gp : null;
  d.fm = (d.fcf!=null && d.rev>0) ? d.fcf/d.rev*100 : null;
  d.denom = (d.g!=null && d.fm!=null) ? (d.g + d.fm)/100 : null;
  d.score = null; d.why = '';
  if (d.noscore) d.why = 'ข้อมูลของหุ้นนี้ไม่สอดคล้องกัน จึงไม่คำนวณ';
  else if (d.evgp==null) d.why = 'ไม่มีกำไรขั้นต้น (เช่น ธนาคาร) จึงใช้สูตรนี้ไม่ได้';
  else if (d.denom==null) d.why = 'ขาดข้อมูลการเติบโตหรือ FCF';
  else if (d.denom<=0) d.why = 'การเติบโต + FCF margin ติดลบ สูตรให้ค่าไม่มีความหมาย';
  else d.score = d.evgp/d.denom;
  { const v = d.mc!=null ? d.mc : d.ev; d.size = v==null?'ไม่ทราบขนาด':v>=1000?'ยักษ์ใหญ่ (≥$1T)':v>=300?'ใหญ่ ($300B–1T)':v>=100?'กลาง ($100–300B)':'เล็ก (<$100B)'; }
  d.th = d.th.slice(); if (d.div!=null && d.div>=2.5) d.th.push('ปันผลสูง (≥2.5%)');
  const gm=d.gm, fm=d.fm;
  d.sty = (d.g!=null && d.g>=20) ? 'โตเร็ว'
    : (d.div!=null && d.div>=2.5) ? 'ปันผล'
    : (d.fpe!=null && d.fpe<15) ? 'ราคาถูก'
    : (gm!=null && gm>=50 && fm!=null && fm>=20) ? 'คุณภาพสูง'
    : 'หลักทั่วไป';
});
const scores = DATA.map(d=>d.score).filter(x=>x!=null).sort((a,b)=>a-b);
const q33 = scores[Math.floor(scores.length/3)], q66 = scores[Math.floor(scores.length*2/3)];
const scoreClass = s => s==null ? 'na' : s<=q33 ? 'cheap' : s<=q66 ? 'mid' : 'rich';
const scoreLabel = s => s==null ? 'ใช้ไม่ได้' : s<=q33 ? 'ถูก' : s<=q66 ? 'กลาง' : 'แพง';
/* ---- power score ---- */
const ranker=(f,inv)=>{ const a=DATA.map(f).filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y), n=a.length;
  const lb=v=>{let lo=0,hi=n;while(lo<hi){const m=(lo+hi)>>1; if(a[m]<v) lo=m+1; else hi=m;} return lo;}, ub=v=>{let lo=0,hi=n;while(lo<hi){const m=(lo+hi)>>1; if(a[m]<=v) lo=m+1; else hi=m;} return lo;};
  return d=>{ const v=f(d); if(v==null||!isFinite(v)||n<2) return null; const p=((lb(v)+ub(v)-1)/2)/(n-1)*100; return inv?100-p:p; }; };
const T_ = d=>d.tech||{};
const rScore=ranker(d=>d.score,true), rFpe=ranker(d=>d.fpe>0?d.fpe:null,true), rG=ranker(d=>d.g), rGM=ranker(d=>d.gm), rFM=ranker(d=>d.fm),
      rR3=ranker(d=>T_(d).r3m), rR1=ranker(d=>T_(d).r1m);
const avgN=a=>{ const b=a.filter(x=>x!=null); return b.length?b.reduce((x,y)=>x+y,0)/b.length:null; };
const PILLARS=[['val','มูลค่า',30,'ถูกเมื่อเทียบการเติบโต (คะแนนสูตรของคุณ ถ้าใช้ไม่ได้ใช้ Forward P/E)'],['gro','การเติบโต',25,'อัตราโตรายได้'],['qua','คุณภาพ',25,'Gross margin และ FCF margin'],['mom','โมเมนตัม',20,'ผลตอบแทน 1 และ 3 เดือน + ราคาเหนือ EMA200 + EMA50 เหนือ EMA200']];
DATA.forEach(d=>{
  const t=T_(d);
  const val = d.score!=null ? rScore(d) : (d.evgp!=null&&d.denom!=null&&d.denom<=0) ? 0 : rFpe(d);
  const trend = t.a200==null ? null : ((t.a200||0)+(t.gx==null?t.a50||0:t.gx))/2*100;
  const r3=rR3(d), r1=rR1(d);
  const mom = r3==null&&trend==null ? null : (r3!=null?0.5*r3:0)+(r1!=null?0.2*r1:0)+(trend!=null?0.3*trend:0) / 1;
  const momW = (r3!=null?0.5:0)+(r1!=null?0.2:0)+(trend!=null?0.3:0);
  d.pp={val, gro:rG(d), qua:avgN([rGM(d),rFM(d)]), mom: momW? mom/momW : null};
  let sw=0, sv=0, k=0; PILLARS.forEach(([id,,w])=>{ const v=d.pp[id]; if(v!=null){ sw+=w; sv+=v*w; k++; } });
  d.pw = k>=3 ? Math.round(sv/sw) : null;
});
{ const rP=ranker(d=>d.pw), arr=DATA.filter(d=>d.pw!=null);
  arr.sort((a,b)=>b.pw-a.pw).forEach((d,i)=>{ d.pwRank=i+1; const top=(i+1)/arr.length;
    d.tier = top<=0.05?'S+':top<=0.15?'S':top<=0.35?'A':top<=0.65?'B':'C'; });
  DATA.forEach(d=>{ if(d.pw==null) d.tier='—'; });
  window.__PWN=arr.length; }
const TIERS=['S+','S','A','B','C','—'];
const TIER_HELP={'S+':'ท็อป 5%','S':'ท็อป 5–15%','A':'ท็อป 15–35%','B':'กลาง 35–65%','C':'ล่าง 35%','—':'ข้อมูลไม่พอ'};
const tierBadge=(d,big)=>'<span class="tier t'+(d.tier==='S+'?'sp':d.tier==='—'?'na':d.tier)+(big?' big':'')+'" title="'+TIER_HELP[d.tier]+'">'+d.tier+'</span>'+(d.pw!=null?'<span class="pwn num">'+d.pw+'</span>':'');

return {PILLARS,TIER_HELP,PWN:window.__PWN};
}
