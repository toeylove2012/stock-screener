/* node tests/test_picks.js · ทดสอบตัวจดผลคัดหุ้น */
const A=require('assert'), {step,splitF}=require('../scripts/picks.js');
const S=(t,px,x)=>Object.assign({t,n:t,sec:'สื่อสาร',th:['S&P 500'],px,chg:0,mc:50,pe:10,fpe:10,roe:30,om:30,nm:20,de:.2,fcf:2,rev:10,g:8},x);
const D=(at,spx,st)=>({updated_at:at,macro:{num:{spx:{v:spx},tnx:{v:4.5}}},stocks:st});
let L=step(D('2026-12-23T16:30-05:00',100,[S('A',100),S('B',50)]),null).L;
A.deepStrictEqual(L.days[0],{d:'2026-12-23',s:100,p:{A:100,B:50}});
L=step(D('2026-12-23T17:30-05:00',101,[S('A',101),S('B',50)]),L).L; A.equal(L.days.length,1); A.equal(L.days[0].p.A,101);              // วันเดียวกัน = ทับ
A.equal(step(D('2026-12-24T08:00-05:00',101,[S('A',1)]),L).L.days.length,1);                                                      // ก่อนตลาดเปิด
A.equal(step(D('2026-12-26T12:00-05:00',105,[S('A',1)]),L).L.days.length,1);                                                      // เสาร์
A.equal(step(D('2026-12-25T12:00-05:00',101,[S('A',101)]),L).L.days.length,1);                                                    // วันหยุด ดัชนีเท่าเดิม
L=step(D('2026-12-28T16:30-05:00',102,[S('A',50.5,{chg:0}),S('B',55,{chg:10})]),L).L; A.equal(L.days[0].p.A,50.5);                 // แตก 2:1
A.equal(L.days[0].p.B,50);
A.equal(splitF(80,-20,100),1); A.equal(splitF(70,0,100),1);                                                                       // ร่วงจริงไม่ใช่แตกหุ้น
L=step(D('2027-01-22T16:30-05:00',111.1,[S('A',60.6)]),L).L;                                                                      // ครบ 30 วัน · B หลุดดัชนี ใช้ราคาล่าสุดที่รู้ (55)
A.deepStrictEqual(L.days[0].r,[15,10]); const r=JSON.stringify(L.days[0]);
L=step(D('2027-01-25T16:30-05:00',90,[S('A',10)]),L).L; A.equal(JSON.stringify(L.days[0]),r);                                      // ล็อกแล้วไม่เปลี่ยน
console.log('picks ok');
