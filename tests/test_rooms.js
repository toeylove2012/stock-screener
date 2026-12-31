// node tests/test_rooms.js — ของแต่งห้อง: วาดได้ทุกหุ้น ไม่มีค่าเพี้ยน และข้อมูลของแต่งจากบัญชีคนอื่นแทรกโค้ดไม่ได้
const fs=require('fs'),vm=require('vm'),assert=require('assert'),st={};
const g={console,JSON,Math,Set,Object,Array,String,encodeURIComponent,localStorage:{getItem:k=>k in st?st[k]:null,setItem:(k,v)=>st[k]=v}}; g.window=g; vm.createContext(g);
for(const f of ['towerart.js','coart.js','towershop.js']) vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),g);
const L=JSON.parse(fs.readFileSync(__dirname+'/../data.json','utf8')).stocks, S={w:'#fff',f:'#ddd',a:'#38f'}; let kit=0;
for(const d of L){ const h=g.TWART.room(d,178,S,{mood:'',dc:{s:1,neon:1,wp:'night'}}); assert(!/undefined|NaN|\[object/.test(h),d.t); assert(g.COART.of(d).sn,d.t); if(g.COART.of(d).big) kit++; }
const n=g.TWSHOP.norm({own:['cat'],on:['cat'],rm:{'<b>':{own:['s'],s:1},KO:{own:['s','zz'],s:1,wp:'night"><i>',neon:1}}});
assert.equal(JSON.stringify(n),'{"own":["cat"],"on":["cat"],"rm":{"KO":{"own":["s"],"s":1}}}');
assert.equal(JSON.stringify(g.TWSHOP.norm('พัง').rm),'{}');
console.log('ok',L.length,'หุ้น · มีของชิ้นใหญ่เฉพาะตัว',kit);
