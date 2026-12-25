/* พอร์ตหุ้นจริงของผู้เล่น (แยกจาก ⭐ หุ้นติดดาว) ใช้ร่วมกันใน portfolio.html และ home.html
   เก็บเป็น "ล็อต" แบบ Google Finance: ซื้อ/ขายตัวไหน กี่หุ้น ราคาเท่าไร วันไหน
   localStorage 'pf' = {ports:[{id,name,lots:[{id,t,s:'b'|'s',q,px,dt,fx,w}]}],cur,wal:[{id,a,dt,n,th,fx}]}
   wal = เงินเข้า/ออกกระเป๋ากลาง (ดอลลาร์) · ล็อตที่มี w:1 = ซื้อโดยหักกระเป๋า / ขายแล้วเงินเข้ากระเป๋า */
const PF = {
  load(){
    try{ const o=JSON.parse(localStorage.getItem('pf')||'null'); if(o&&Array.isArray(o.ports)&&o.ports.length){ if(!o.ports.some(p=>p.id===o.cur)) o.cur=o.ports[0].id; return o; } }catch(e){}
    return {ports:[{id:'p1',name:'พอร์ตหลัก',lots:[]}],cur:'p1'};
  },
  save(o){ localStorage.setItem('pf',JSON.stringify(o)); PF.publish(o); },
  uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,6); },
  today(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); },
  days(a,b){ return Math.round((new Date(b)-new Date(a))/864e5); },
  /* รวมล็อตเป็นหุ้นที่ถืออยู่ (ขายแบบเข้าก่อนออกก่อน FIFO) */
  positions(lots){
    const by={};
    [...lots].sort((a,b)=>a.dt<b.dt?-1:a.dt>b.dt?1:(a.s==='b'?-1:1)).forEach(l=>{
      const P=by[l.t]||(by[l.t]={t:l.t,open:[],realized:0,soldCost:0,first:l.dt,sold:0});
      if(l.s==='s'){ let left=l.q; while(left>1e-9&&P.open.length){ const o=P.open[0], k=Math.min(left,o.q); P.realized+=k*(l.px-o.px); P.soldCost+=k*o.px; o.q-=k; left-=k; if(o.q<=1e-9) P.open.shift(); } P.sold+=l.q; }
      else P.open.push({id:l.id,q:+l.q,px:+l.px,dt:l.dt});
    });
    return Object.values(by).map(P=>{ P.q=P.open.reduce((s,o)=>s+o.q,0); P.cost=P.open.reduce((s,o)=>s+o.q*o.px,0); P.avg=P.q?P.cost/P.q:0; if(P.open.length) P.first=P.open[0].dt; return P; });
  },
  /* ตัวเลขสรุปของพอร์ต (ใช้ราคาล่าสุดจาก data.json) */
  summary(lots,DATA,dataDate){
    const M={}; DATA.forEach(d=>M[d.t]=d);
    const pos=PF.positions(lots).map(P=>{ const d=M[P.t]; if(!d||d.px==null) return Object.assign(P,{d,px:null,val:0,gain:0,day:0});
      const prev=d.chg!=null?d.px/(1+d.chg/100):d.px;
      const day=P.open.reduce((s,o)=>s+o.q*(d.px-(dataDate&&o.dt>=dataDate?o.px:prev)),0);
      return Object.assign(P,{d,px:d.px,val:P.q*d.px,gain:P.q*d.px-P.cost,day}); });
    const S={pos,val:0,cost:0,gain:0,day:0,realized:0,soldCost:0};
    pos.forEach(P=>{ S.val+=P.val; S.cost+=P.cost; S.gain+=P.gain; S.day+=P.day; S.realized+=P.realized; S.soldCost+=P.soldCost; });
    S.gainPct=S.cost?S.gain/S.cost*100:0;
    S.dayPct=S.val-S.day>0?S.day/(S.val-S.day)*100:0;
    S.totPct=(S.cost+S.soldCost)?(S.gain+S.realized)/(S.cost+S.soldCost)*100:0;
    pos.forEach(P=>P.w=S.val?P.val/S.val*100:0);
    return S;
  },
  /* เผยแพร่เฉพาะ "เปอร์เซ็นต์" ให้ลีกเพื่อน (ไม่มีจำนวนเงิน) */
  publish(o){
    try{ const D=window.PF_DATA; if(!D) return; o=o||PF.load(); const lots=PF.realLots(o), S=PF.summary(lots,D,window.PF_DATE), out={};
      if(S.pos.some(p=>p.q>0)||S.realized) Object.assign(out,{t:+S.totPct.toFixed(2),d:+S.dayPct.toFixed(2),n:S.pos.filter(p=>p.q>1e-9).length,h:S.pos.filter(p=>p.q>1e-9).map(p=>p.t)});  // h = ชื่อหุ้นลูกบ้าน (ไม่มีจำนวน/เงิน) ให้เพื่อนเห็นบ้าน
      const sim=o.ports.find(p=>p.sim); if(sim&&sim.lots.length){ const T=PF.simTotals(sim,D,window.PF_DATE); out.s=+T.ret.toFixed(2); }
      localStorage.setItem('pfPct', Object.keys(out).length?JSON.stringify(out):'');
    }catch(e){}
  },
  realLots(o){ return (o||PF.load()).ports.filter(p=>!p.sim).flatMap(p=>p.lots); },
  /* 👛 กระเป๋าเงินกลางของพอร์ตจริงทุกพอร์ต */
  wal(o){ return Array.isArray((o||(o=PF.load())).wal)?o.wal:[]; },
  cash(o){ o=o||PF.load(); const v=PF.wal(o).reduce((s,m)=>s+(+m.a||0),0)+PF.realLots(o).filter(l=>l.w).reduce((s,l)=>s+(l.s==='s'?1:-1)*l.q*l.px,0); return Math.abs(v)<.005?0:v; },
  cashUsed(o){ o=o||PF.load(); return PF.wal(o).length>0||PF.realLots(o).some(l=>l.w); },
  cashAdd(o,a,x){ o.wal=PF.wal(o).concat([Object.assign({id:PF.uid(),a:Math.round(a*1e6)/1e6,dt:PF.today()},x||{})]); return o; },
  held(t){ const lots=PF.realLots().filter(l=>l.t===t); return PF.positions(lots).find(p=>p.q>1e-9)||null; },
  /* พอร์ตซ้อม: เริ่มด้วยเงินสมมติ ซื้อขายได้แค่ราคาล่าสุด */
  simCash(P){ return P.cash0-P.lots.reduce((s,l)=>s+(l.s==='s'?-1:1)*l.q*l.px,0); },
  simTotals(P,D,dd){ const S=PF.summary(P.lots,D,dd), cash=PF.simCash(P), tot=S.val+cash; return {S,cash,tot,ret:(tot/P.cash0-1)*100}; },
  /* แจ้งเตือนราคา: localStorage 'alerts' = [{id,t,op:'>'|'<',px,done}] */
  alerts(){ try{ const a=JSON.parse(localStorage.getItem('alerts')||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } },
  saveAlerts(a){ localStorage.setItem('alerts',JSON.stringify(a)); },
  checkAlerts(D){ const M={}; D.forEach(d=>M[d.t]=d); const a=PF.alerts(), fired=[];
    a.forEach(x=>{ const d=M[x.t]; if(x.done||!d||d.px==null) return; if(x.op==='>'?d.px>=x.px:d.px<=x.px){ x.done=PF.today(); x.hit=d.px; fired.push({a:x,d}); } });
    if(fired.length) PF.saveAlerts(a); return fired; }
};
