/* คัดหุ้น 4 ด่าน (value.html) · ตัวคำนวณ ใช้ข้อมูลจริงจาก data.json รอบล่าสุด ไม่มีตัวเลขพิมพ์ค้าง
   ด่าน 1 เข้าใจธุรกิจ = ผู้ใช้ตอบเอง (คอมตอบแทนไม่ได้)
   ด่าน 2 ธุรกิจแกร่ง  = ROE และกำไรดำเนินงานสูง ยอดขายไม่หด (ตัวแทนของ "คูเมือง" ไม่ใช่การวัดคูเมืองตรงๆ)
   ด่าน 3 การเงินมั่นคง = หนี้ไม่เกินทุน และเหลือเงินสดจริง
   ด่าน 4 ราคามีส่วนลด = P/E เทียบ P/E เหมาะสมแบบเกรแฮม (8.5 + 2×โต) × 4.4 ÷ ดอกเบี้ย
   ผลคือ "ผ่านเกณฑ์/ไม่ผ่านเกณฑ์" เท่านั้น ไม่ใช่คำแนะนำซื้อขาย */
(function(){
  const R={roe:15,om:15,bankRoe:12,bankNm:15,de:1,fm:5,mos:15,gcap:10,aaa:.8};
  const ok=v=>typeof v==='number'&&isFinite(v), cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  function grade(d,tnx){
    const o={t:d.t,d,warn:[],skip:''}, y=(ok(tnx)&&tnx>0?tnx:4.5)+R.aaa;
    const reit=(d.th||[]).includes('REITs')||d.sec==='อสังหาริมทรัพย์', bank=d.sec==='การเงิน'&&(!ok(d.fcf)||!ok(d.de));
    o.bank=bank; o.fm=ok(d.fcf)&&d.rev>0?d.fcf/d.rev*100:null;
    if(reit) o.skip='กลุ่มอสังหาฯ ต้องดูกระแสเงินสด (FFO) แทน P/E สูตรนี้จึงใช้ไม่ได้';
    else if(!ok(d.pe)||d.pe<=0||!ok(d.fpe)||d.fpe<=0) o.skip='ยังขาดทุน หรือไม่มี P/E ให้เทียบราคา';
    else if(!ok(d.roe)||!ok(d.g)||!ok(bank?d.nm:d.om)) o.skip='ข้อมูลไม่ครบ';
    /* 2 */ o.q=!o.skip&&d.g>=0&&(bank?d.roe>=R.bankRoe:d.roe>=R.roe&&d.om>=R.om);
    /* 3 */ o.h=!o.skip&&(bank?d.nm>=R.bankNm:ok(d.de)&&d.de<=R.de&&ok(o.fm)&&o.fm>=R.fm);
    /* 4: ใช้ P/E ตัวที่แพงกว่าระหว่างย้อนหลังกับคาดการณ์ จะได้ไม่หลงกับกำไรพิเศษหรือคาดการณ์สวยเกิน */
    o.p=o.skip?null:Math.max(d.pe,d.fpe);
    o.fair=o.skip?null:(8.5+2*cl(d.g,0,R.gcap))*4.4/y;
    o.mos=o.skip?null:(1-o.p/o.fair)*100; o.m=!o.skip&&o.mos>=R.mos;
    if(!o.skip){
      if(d.old) o.warn.push('ราคาตัวนี้ยังเป็นของวันก่อน รอข้อมูลรอบใหม่');
      if(!bank&&ok(d.nm)&&d.nm>d.om*1.05) o.warn.push('กำไรสุทธิสูงกว่ากำไรจากการขายของ อาจมีกำไรพิเศษครั้งเดียว');
      if(d.sec==='พลังงาน'||d.sec==='วัสดุ'||(d.th||[]).includes('เซมิคอนดักเตอร์')) o.warn.push('ธุรกิจขึ้นลงเป็นรอบ P/E ต่ำอาจแปลว่ากำไรอยู่จุดสูงสุด');
      if(d.g>40) o.warn.push('ยอดขายโต '+Math.round(d.g)+'% ซึ่งแรงผิดปกติ อาจมาจากการซื้อกิจการหรือไม่ยั่งยืน');
      if(d.pe<d.fpe*.75) o.warn.push('ตลาดคาดว่ากำไรปีหน้าจะลดลง');
      const q=bank?cl(d.roe/20,0,1):cl(d.roe/30,0,1)*.5+cl(d.om/35,0,1)*.5, h=bank?cl(d.nm/30,0,1):(ok(d.de)?cl(1-d.de/2,0,1):0)*.5+(ok(o.fm)?cl(o.fm/25,0,1):0)*.5;
      o.score=Math.round(q*35+h*25+cl((o.mos+20)/60,0,1)*40);
    } else o.score=null;
    o.n=(o.q?1:0)+(o.h?1:0)+(o.m?1:0); o.pass=o.n===3; o.trap=o.pass&&o.warn.length>0;   // ถูกแต่มีสัญญาณเตือน = แยกไว้อีกกอง ไม่อยู่ในรายชื่อหลัก
    return o; }
  /* คัด: ผ่านครบ 3 ด่านที่วัดได้ ไม่มีสัญญาณเตือน เรียงคะแนน ไม่เกิน 2 ตัวต่อหมวด (กันกระจุก) */
  const base=d=>String(d.n||d.t).replace(/\s*\(Class [A-Z]\)/i,'').replace(/,?\s+(Inc|Corp|Corporation)\.?$/i,'').trim();   // GOOG/GOOGL, FOX/FOXA = บริษัทเดียวกัน นับตัวเดียว
  function picks(G,n,inIdx){ const c={}, out=[], co=new Set(); G.filter(o=>o.pass&&!o.trap&&(!inIdx||(o.d.th||[]).includes(inIdx))).sort((a,b)=>b.score-a.score||(b.d.mc||0)-(a.d.mc||0)).forEach(o=>{ if(co.has(base(o.d))) return; if(out.length<n&&(c[o.d.sec]=(c[o.d.sec]||0)+1)<=2){ out.push(o); co.add(base(o.d)); } }); return out; }
  const V={R,grade,picks}; if(typeof module!=='undefined') module.exports=V; else window.VALUE=V;
})();
