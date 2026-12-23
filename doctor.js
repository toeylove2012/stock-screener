/* ===== 🩺 หมอตรวจพอร์ต (ใช้ร่วมกัน: มือถือในหมู่บ้าน + หน้าพอร์ตของฉัน) · กฎตายตัว คำนวณบนเครื่อง ไม่เรียก AI ===== */
(function(){
const pctS=v=>(v>=0?'+':'')+(+v).toFixed(1)+'%';
const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEFENSIVE=['สินค้าจำเป็น','สาธารณูปโภค','เฮลท์แคร์'];
function doctorCheck(DATA,MAC){ let S; try{ S=PF.summary(PF.realLots(),DATA,window.PF_DATE); }catch(e){ return null; }
  const pos=S.pos.filter(p=>p.q>1e-9&&p.d&&p.val>0).sort((a,b)=>b.val-a.val); if(!pos.length) return {empty:1};
  const tot=pos.reduce((s,p)=>s+p.val,0), w=p=>p.val/tot*100, R=[]; const add=(lv,ic,h,txt,ex)=>R.push({lv,ic,h,txt,ex});
  const n=pos.length; n<=2?add(2,'🥚','ลูกบ้านน้อยมาก ('+n+' ตัว)','เหมือนใส่ไข่ไว้ตะกร้าเดียว ถ้าตัวใดตัวหนึ่งมีข่าวร้าย พอร์ตทั้งพอร์ตจะสะเทือนแรง','การกระจายหลายบริษัท ช่วยให้ความเสี่ยงของแต่ละบริษัทเฉลี่ยกันไป'):n<=5?add(1,'🧺','ลูกบ้าน '+n+' ตัว ยังค่อนข้างน้อย','ตัวใหญ่สุดยังมีผลกับพอร์ตมาก','ไม่มีตัวเลขที่ถูกเสมอ แต่มือใหม่ส่วนใหญ่สบายใจขึ้นเมื่อมีหลายบริษัทหลายย่าน'):add(0,'👍','ลูกบ้าน '+n+' ตัว','จำนวนบริษัทกระจายพอสมควร','');
  const top=pos[0], tw=w(top); tw>40?add(2,'⚖️',''+top.t+' หนักถึง '+tw.toFixed(0)+'% ของพอร์ต','ถ้า '+top.t+' ลง 20% พอร์ตทั้งหมดจะลงราว '+(tw*0.2).toFixed(1)+'% จากตัวเดียว','เรียกว่า "กระจุกตัว" ยิ่งน้ำหนักตัวเดียวสูง ผลของตัวนั้นยิ่งกลายเป็นผลของทั้งพอร์ต'):tw>25?add(1,'⚖️',''+top.t+' หนัก '+tw.toFixed(0)+'%','ตัวใหญ่สุดมีอิทธิพลกับพอร์ตพอสมควร',''):add(0,'⚖️','ไม่มีตัวไหนหนักเกิน 25%','น้ำหนักแต่ละตัวเฉลี่ยกันดี','');
  const sec={}; pos.forEach(p=>sec[p.d.sec]=(sec[p.d.sec]||0)+w(p)); const SE=Object.entries(sec).sort((a,b)=>b[1]-a[1]);
  SE[0][1]>60?add(2,'🏘️','ย่าน'+SE[0][0]+' '+SE[0][1].toFixed(0)+'%','หุ้นในย่านเดียวกันมักขึ้นลงพร้อมกัน วันที่ย่านนี้แย่ พอร์ตจะแย่ทั้งก้อน','ดูวันที่ทั้งย่านแดงในแชทกลุ่มได้ จะเห็นว่าขยับไปพร้อมกันจริง'):SE[0][1]>40?add(1,'🏘️','ย่าน'+SE[0][0]+' '+SE[0][1].toFixed(0)+'%','ค่อนข้างเอียงไปทางย่านเดียว',''):add(0,'🏘️','กระจาย '+SE.length+' ย่าน','ไม่มีย่านไหนเกิน 40%','');
  const df=DEFENSIVE.reduce((s,k)=>s+(sec[k]||0),0); df<1?add(1,'🛡️','ไม่มีย่านกันชนเลย','ย่านสินค้าจำเป็น สาธารณูปโภค และเฮลท์แคร์ มักนิ่งกว่าเวลาตลาดผันผวน เพราะคนยังต้องกินต้องใช้ไฟต้องหาหมอ','ไม่ได้แปลว่าต้องมี แค่ให้รู้ว่าพอร์ตอาจแกว่งแรงในวันที่ตลาดตกใจ'):add(0,'🛡️','มีย่านกันชน '+df.toFixed(0)+'%','','');
  const hot=pos.filter(p=>p.d.tech&&Math.abs(p.d.tech.r3m||0)>=40).reduce((s,p)=>s+w(p),0); hot>50?add(1,'🎢','หุ้นซิ่ง '+hot.toFixed(0)+'%','ครึ่งพอร์ตเป็นตัวที่ 3 เดือนขยับเกิน 40% (ขึ้นหรือลง) ใจต้องแข็งหน่อย','ตัวที่ขึ้นเร็วมักลงเร็วได้เหมือนกัน'):add(0,'🎢','ความซิ่งปานกลาง','ส่วนที่แกว่งแรงไม่เกินครึ่งพอร์ต','');
  const peL=pos.filter(p=>p.d.pe>0), pe=peL.length?peL.reduce((s,p)=>s+p.d.pe*w(p),0)/peL.reduce((s,p)=>s+w(p),0):null, mkt=(()=>{ const a=DATA.map(d=>d.pe).filter(v=>v>0).sort((a,b)=>a-b); return a[a.length>>1]; })();
  if(pe) add(pe>mkt*1.6?1:0,'🏷️','P/E เฉลี่ยพอร์ต '+pe.toFixed(0)+' (ตลาดกลางๆ '+mkt.toFixed(0)+')',pe>mkt*1.6?'ตลาดให้ราคาหุ้นในพอร์ตไว้สูง เพราะคาดหวังการเติบโต ถ้าผลงานไม่ตามคาด ราคาอาจปรับแรง':'ระดับราคาเทียบกำไรไม่ต่างจากตลาดมาก','P/E = ราคาหุ้นเป็นกี่เท่าของกำไร 1 ปี');
  const deep=pos.filter(p=>p.cost>0&&p.gain/p.cost<=-.3); if(deep.length) add(1,'🩹','ติดลบเกิน 30%: '+deep.map(p=>p.t).join(', '),'ลองกลับไปอ่านเหตุผลที่ซื้อ ว่ายังเป็นจริงอยู่ไหม (ราคาลงอย่างเดียวไม่ได้บอกว่าควรทำอะไร)','');
  const dv=pos.reduce((s,p)=>s+(p.d.div||0)*w(p),0)/100; add(0,'💌','ปันผลเฉลี่ยราว '+dv.toFixed(2)+'% ต่อปี',dv<.3?'พอร์ตเน้นบริษัทที่เอาเงินไปลงทุนต่อมากกว่าจ่ายปันผล':'มีกระแสเงินปันผลไหลเข้าบ้าง','');
  const tb=(MAC&&MAC.thb)||null; add(0,'💱','ทั้งพอร์ตเป็นเงินดอลลาร์',tb&&tb.d5!=null?'สัปดาห์นี้ค่าเงินบาท/ดอลลาร์ขยับ '+pctS(tb.d5)+' ตรงนี้ก็มีผลกับกำไรเป็นเงินบาทด้วย':'ค่าเงินบาทเปลี่ยน กำไรเป็นเงินบาทก็เปลี่ยนตาม แม้ราคาหุ้นจะเท่าเดิม','');
  const sc=Math.max(5,100-R.filter(x=>x.lv===2).length*18-R.filter(x=>x.lv===1).length*8);
  return {sc,R,SE,n,tot}; }
window.doctorHTML=function(DATA,MAC,inPage){ const C=doctorCheck(DATA,MAC); if(!C) return '<div class="phempty">หมอยังเปิดแฟ้มไม่ได้</div>';
  if(C.empty) return '<div class="dochead"><div class="docdoc">🩺</div><div><b>หมอพอร์ต</b><small>ยังไม่มีหุ้นในพอร์ตของฉัน</small></div></div><div class="phempty">จดหุ้นที่ซื้อใน 📒 พอร์ตของฉันก่อน แล้วหมอจะตรวจให้</div>';
  const v=C.sc>=85?['😄','แข็งแรงดี','#2fbf6a']:C.sc>=65?['🙂','มีจุดให้ระวังนิดหน่อย','#ffb02e']:['😷','ควรใส่ใจเป็นพิเศษ','#ef4b5f'];
  const SC=['#5fd3ff','#a06bff','#ff8a3d','#3fd07a','#ff5fa2','#ffd23f','#7d8bd6','#4fae5a','#c98f5a','#ef4b5f','#8a93a6'];
  return '<div class="dochead"><div class="docdoc">🩺</div><div><b>หมอพอร์ต</b><small>ตรวจจากหุ้น '+C.n+' ตัวในพอร์ตของฉัน</small></div><div class="docsc" style="--c:'+v[2]+'"><b>'+C.sc+'</b><small>/100</small></div></div>'
   +'<div class="docv" style="border-color:'+v[2]+'">'+v[0]+' ผลตรวจ: <b>'+v[1]+'</b></div>'
   +'<div class="docbar">'+C.SE.map(([k,p],i)=>'<i style="width:'+p.toFixed(1)+'%;background:'+SC[i%SC.length]+'" title="'+k+' '+p.toFixed(0)+'%"></i>').join('')+'</div><div class="doclg">'+C.SE.map(([k,p],i)=>'<span><i style="background:'+SC[i%SC.length]+'"></i>'+k+' '+p.toFixed(0)+'%</span>').join('')+'</div>'
   +C.R.sort((a,b)=>b.lv-a.lv).map(x=>'<details class="docr l'+x.lv+'"'+(x.lv?' open':'')+'><summary><span>'+x.ic+'</span><b>'+escH(x.h)+'</b><em>'+['ปกติ','ระวัง','ใส่ใจ'][x.lv]+'</em></summary>'+(x.txt?'<p>'+escH(x.txt)+'</p>':'')+(x.ex?'<p class="docex">💡 '+escH(x.ex)+'</p>':'')+'</details>').join('')
   +'<div class="snote">หมอดูแค่ "โครงสร้าง" ของพอร์ตจากตัวเลขจริง ไม่ใช่คำแนะนำให้ซื้อหรือขาย · ตรวจบนเครื่องคุณเท่านั้น ไม่ส่งข้อมูลไปไหน</div>'; };
})();
