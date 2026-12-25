// กระเป๋าเงินกลาง: ยอดเงิน ซื้อ ขาย ลบ และการรวมข้อมูลตอนล็อกอินครั้งแรก
const fs=require('fs'), A=require('assert'); const store={}; global.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}; global.window={};
const PF=eval(fs.readFileSync(__dirname+'/../pf.js','utf8')+';PF');
const near=(a,b)=>A(Math.abs(a-b)<.005,a+' != '+b);
let o=PF.load(); near(PF.cash(o),0); A(!PF.cashUsed(o));
o.ports[0].lots.push({id:'old',t:'KO',s:'b',q:10,px:60,dt:'2026-01-01'}); near(PF.cash(o),0);            // ล็อตเก่าไม่แตะกระเป๋า
PF.cashAdd(o,1000,{th:34000,fx:34}); near(PF.cash(o),1000);
o.ports[0].lots.push({id:'b1',t:'AAPL',s:'b',q:2,px:300,dt:'2026-12-25',w:1}); near(PF.cash(o),400);
o.ports.push({id:'p2',name:'สอง',lots:[{id:'s1',t:'MSFT',s:'s',q:1,px:250,dt:'2026-12-25',w:1}]}); near(PF.cash(o),650);   // กลางทุกพอร์ต
o.ports.push({id:'sm',name:'ซ้อม',sim:true,cash0:10000,lots:[{id:'x',t:'KO',s:'b',q:1,px:60,dt:'2026-12-25'}]}); near(PF.cash(o),650); near(PF.simCash(o.ports[2]),9940);
PF.save(o); near(PF.cash(),650); o.ports[0].lots=o.ports[0].lots.filter(l=>l.id!=='b1'); near(PF.cash(o),1250);   // ลบรายการซื้อ = เงินคืน
const m=eval('('+fs.readFileSync(__dirname+'/../auth.js','utf8').match(/function mergePf\(a,b\)\{[^]*?\n[^]*?\}\n/)[0].trim()+')');
const a=PF.load(), b=JSON.parse(JSON.stringify(a)); b.wal.push({id:'n',a:5,dt:'2026-12-25'}); b.ports[0].lots.push({id:'z',t:'KO',s:'b',q:1,px:1,dt:'2026-12-25',w:1});
const r=JSON.parse(m(JSON.stringify(a),JSON.stringify(b))); near(PF.cash(r),654); A.equal(r.wal.length,2); A.equal(r.ports.length,3); A(r.ports.find(p=>p.id==='sm').sim&&r.ports.find(p=>p.id==='sm').cash0===10000);
A(!('wal' in JSON.parse(m('{"ports":[{"id":"p1","name":"a","lots":[]}],"cur":"p1"}','{"ports":[{"id":"p1","name":"a","lots":[]}],"cur":"p1"}'))));
console.log('wallet ok');
